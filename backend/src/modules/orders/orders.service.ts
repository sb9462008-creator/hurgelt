import { DeliveryStatus, OrderStatus, Prisma } from "@prisma/client";

import { env } from "../../common/utils/env";
import { syncDeliverySpatialColumns } from "../../common/utils/postgis";
import { prisma } from "../../prisma/client";
import { ApiError } from "../../common/utils/api-error";

const warehouse = {
  address: env.WAREHOUSE_ADDRESS,
  latitude: env.WAREHOUSE_LAT,
  longitude: env.WAREHOUSE_LNG,
};

const orderInclude = {
  items: {
    include: {
      product: true,
    },
  },
  delivery: {
    include: {
      events: {
        orderBy: { createdAt: "asc" },
      },
      proof: true,
    },
  },
} satisfies Prisma.OrderInclude;

type OrderWithRelations = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

function generateOrderNumber() {
  return `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function generateTrackingCode() {
  return `TRK-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

function presentOrderStatus(order: OrderWithRelations) {
  if (order.status === "CANCELLED") {
    return OrderStatus.CANCELLED;
  }

  const deliveryStatus = order.delivery?.status;

  if (!deliveryStatus) {
    return order.status;
  }

  if (deliveryStatus === "DELIVERED") {
    return OrderStatus.DELIVERED;
  }

  if (["ASSIGNED", "ACCEPTED", "PICKED_UP", "IN_TRANSIT", "NEAR_DESTINATION"].includes(deliveryStatus)) {
    return OrderStatus.SHIPPED;
  }

  return OrderStatus.PROCESSING;
}

function serializeOrder(order: OrderWithRelations) {
  return {
    ...order,
    status: presentOrderStatus(order),
  };
}

export class OrdersService {
  async create(input: {
    tenantId: string;
    customerId: string;
    shippingAddress: string;
    shippingLat?: number;
    shippingLng?: number;
    pickupAddress?: string;
    pickupLat?: number;
    pickupLng?: number;
    notes?: string;
    items: Array<{
      productId: string;
      quantity: number;
    }>;
  }) {
    const uniqueProductIds = [...new Set(input.items.map((item) => item.productId))];

    if (uniqueProductIds.length !== input.items.length) {
      throw new ApiError(400, "Each product may only appear once per order");
    }

    const products = await prisma.product.findMany({
      where: {
        tenantId: input.tenantId,
        id: { in: uniqueProductIds },
        isActive: true,
      },
    });

    if (products.length !== uniqueProductIds.length) {
      throw new ApiError(400, "One or more products are unavailable");
    }

    const productMap = new Map(products.map((product) => [product.id, product]));

    for (const item of input.items) {
      const product = productMap.get(item.productId);

      if (!product) {
        throw new ApiError(400, "One or more products are unavailable");
      }

      if (product.stock < item.quantity) {
        throw new ApiError(400, `${product.name} does not have enough stock`);
      }
    }

    const totalAmountCents = input.items.reduce((sum, item) => {
      const product = productMap.get(item.productId)!;
      return sum + product.priceCents * item.quantity;
    }, 0);

    const order = await prisma.$transaction(async (tx) => {
      const delivery = await tx.delivery.create({
        data: {
          tenantId: input.tenantId,
          createdById: input.customerId,
          trackingCode: generateTrackingCode(),
          pickupAddress: input.pickupAddress ?? warehouse.address,
          pickupLat: input.pickupLat ?? warehouse.latitude,
          pickupLng: input.pickupLng ?? warehouse.longitude,
          dropoffAddress: input.shippingAddress,
          dropoffLat: input.shippingLat ?? warehouse.latitude,
          dropoffLng: input.shippingLng ?? warehouse.longitude,
          status: DeliveryStatus.PENDING,
          notes: input.notes,
        },
      });
      await syncDeliverySpatialColumns(tx, delivery.id);

      await tx.trackingEvent.create({
        data: {
          tenantId: input.tenantId,
          deliveryId: delivery.id,
          eventType: "CREATED",
          status: DeliveryStatus.PENDING,
          message: "Delivery created for customer order",
        },
      });

      const createdOrder = await tx.order.create({
        data: {
          tenantId: input.tenantId,
          customerId: input.customerId,
          deliveryId: delivery.id,
          orderNumber: generateOrderNumber(),
          status: OrderStatus.PLACED,
          totalAmountCents,
          shippingAddress: input.shippingAddress,
          shippingLat: input.shippingLat,
          shippingLng: input.shippingLng,
          notes: input.notes,
          items: {
            create: input.items.map((item) => {
              const product = productMap.get(item.productId)!;

              return {
                productId: item.productId,
                quantity: item.quantity,
                unitPriceCents: product.priceCents,
              };
            }),
          },
        },
        include: orderInclude,
      });

      for (const item of input.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      return createdOrder;
    });

    return serializeOrder(order);
  }

  async listForCustomer(tenantId: string, customerId: string) {
    const orders = await prisma.order.findMany({
      where: {
        tenantId,
        customerId,
      },
      orderBy: { createdAt: "desc" },
      include: orderInclude,
    });

    return orders.map(serializeOrder);
  }

  async getForCustomer(tenantId: string, customerId: string, id: string) {
    const order = await prisma.order.findFirst({
      where: {
        id,
        tenantId,
        customerId,
      },
      include: orderInclude,
    });

    if (!order) {
      throw new ApiError(404, "Order not found");
    }

    return serializeOrder(order);
  }
}

export const ordersService = new OrdersService();
