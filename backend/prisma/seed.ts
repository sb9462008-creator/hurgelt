import "dotenv/config";

import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

import { env } from "../src/common/utils/env";

const prisma = new PrismaClient();

async function main() {
  const slug = "demo-company";
  const adminEmail = "admin@hurgelt.local";
  const customerEmail = "customer@hurgelt.local";
  const driverEmail = "driver@hurgelt.local";
  const trackingCode = "TRACK-DEMO-1001";
  const driverMissionTrackingCode = "TRACK-DRIVER-1002";

  const tenant = await prisma.tenant.upsert({
    where: { slug },
    update: {},
    create: {
      name: "Demo Company",
      slug,
    },
  });

  const existing = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existing) {
    await prisma.user.create({
      data: {
        tenantId: tenant.id,
        name: "Demo Admin",
        email: adminEmail,
        passwordHash: await bcrypt.hash("password123", 10),
        role: UserRole.COMPANY_ADMIN,
      },
    });
  }

  const existingCustomer = await prisma.user.findUnique({
    where: { email: customerEmail },
  });

  if (!existingCustomer) {
    await prisma.user.create({
      data: {
        tenantId: tenant.id,
        name: "Demo Customer",
        email: customerEmail,
        passwordHash: await bcrypt.hash("password123", 10),
        role: UserRole.CUSTOMER,
      },
    });
  }

  const existingDriver = await prisma.user.findUnique({
    where: { email: driverEmail },
  });

  if (!existingDriver) {
    await prisma.user.create({
      data: {
        tenantId: tenant.id,
        name: "Demo Driver",
        email: driverEmail,
        passwordHash: await bcrypt.hash("password123", 10),
        role: UserRole.DRIVER,
      },
    });
  }

  const admin = await prisma.user.findUniqueOrThrow({
    where: { email: adminEmail },
  });

  const driverUser = await prisma.user.findUniqueOrThrow({
    where: { email: driverEmail },
  });

  const products = [
    {
      sku: "CPU-RYZEN7-7800X3D",
      slug: "amd-ryzen-7-7800x3d",
      name: "AMD Ryzen 7 7800X3D",
      category: "CPU",
      brand: "AMD",
      description: "8-core gaming processor with strong efficiency and excellent gaming performance.",
      priceCents: 38900,
      stock: 12,
      imageUrl: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=900&q=80",
    },
    {
      sku: "GPU-RTX-4070-SUPER",
      slug: "nvidia-geforce-rtx-4070-super",
      name: "NVIDIA GeForce RTX 4070 SUPER",
      category: "GPU",
      brand: "NVIDIA",
      description: "High-end 1440p graphics card with ray tracing and DLSS support.",
      priceCents: 59900,
      stock: 8,
      imageUrl: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=900&q=80",
    },
    {
      sku: "MB-B650-TOMAHAWK",
      slug: "msi-mag-b650-tomahawk",
      name: "MSI MAG B650 Tomahawk WiFi",
      category: "MOTHERBOARD",
      brand: "MSI",
      description: "AM5 motherboard with Wi-Fi, strong VRM cooling, and modern I/O.",
      priceCents: 23900,
      stock: 10,
      imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
    },
    {
      sku: "RAM-DDR5-32GB-6000",
      slug: "corsair-ddr5-32gb-6000",
      name: "Corsair Vengeance DDR5 32GB 6000MHz",
      category: "RAM",
      brand: "Corsair",
      description: "32GB dual-channel DDR5 kit tuned for modern gaming and creator builds.",
      priceCents: 12900,
      stock: 16,
      imageUrl: "https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=900&q=80",
    },
    {
      sku: "SSD-990PRO-2TB",
      slug: "samsung-990-pro-2tb",
      name: "Samsung 990 PRO 2TB",
      category: "SSD",
      brand: "Samsung",
      description: "Fast PCIe 4.0 NVMe SSD for OS, games, and project storage.",
      priceCents: 17900,
      stock: 20,
      imageUrl: "https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=900&q=80",
    },
    {
      sku: "PSU-RM850X",
      slug: "corsair-rm850x",
      name: "Corsair RM850x",
      category: "POWER_SUPPLY",
      brand: "Corsair",
      description: "Reliable 850W fully modular PSU for performance systems.",
      priceCents: 14900,
      stock: 14,
      imageUrl: "https://images.unsplash.com/photo-1587202372616-b43abea06c2a?auto=format&fit=crop&w=900&q=80",
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: {
        tenantId_sku: {
          tenantId: tenant.id,
          sku: product.sku,
        },
      },
      update: product,
      create: {
        tenantId: tenant.id,
        ...product,
      },
    });
  }

  const driver = await prisma.driver.upsert({
    where: { id: "22222222-2222-4222-8222-222222222222" },
    update: {
      tenantId: tenant.id,
      userId: driverUser.id,
      name: "Bat Driver",
      phone: "+976-99112233",
      status: "BUSY",
    },
    create: {
      id: "22222222-2222-4222-8222-222222222222",
      tenantId: tenant.id,
      userId: driverUser.id,
      name: "Bat Driver",
      phone: "+976-99112233",
      status: "BUSY",
    },
  });

  const delivery = await prisma.delivery.upsert({
    where: { trackingCode },
    update: {
      tenantId: tenant.id,
      driverId: driver.id,
      createdById: admin.id,
      pickupAddress: env.WAREHOUSE_ADDRESS,
      pickupLat: env.WAREHOUSE_LAT,
      pickupLng: env.WAREHOUSE_LNG,
      dropoffAddress: "National Amusement Park, Ulaanbaatar",
      dropoffLat: 47.9056,
      dropoffLng: 106.9308,
      status: "IN_TRANSIT",
      assignedAt: new Date(),
      acceptedAt: new Date(),
      pickedUpAt: new Date(),
      eta: new Date(Date.now() + 45 * 60 * 1000),
      notes: "Seeded demo delivery for public tracking",
    },
    create: {
      tenantId: tenant.id,
      trackingCode,
      driverId: driver.id,
      createdById: admin.id,
      pickupAddress: env.WAREHOUSE_ADDRESS,
      pickupLat: env.WAREHOUSE_LAT,
      pickupLng: env.WAREHOUSE_LNG,
      dropoffAddress: "National Amusement Park, Ulaanbaatar",
      dropoffLat: 47.9056,
      dropoffLng: 106.9308,
      status: "IN_TRANSIT",
      assignedAt: new Date(),
      acceptedAt: new Date(),
      pickedUpAt: new Date(),
      eta: new Date(Date.now() + 45 * 60 * 1000),
      notes: "Seeded demo delivery for public tracking",
    },
  });

  const driverMission = await prisma.delivery.upsert({
    where: { trackingCode: driverMissionTrackingCode },
    update: {
      tenantId: tenant.id,
      driverId: driver.id,
      createdById: admin.id,
      pickupAddress: env.WAREHOUSE_ADDRESS,
      pickupLat: env.WAREHOUSE_LAT,
      pickupLng: env.WAREHOUSE_LNG,
      dropoffAddress: "Shangri-La Centre, Ulaanbaatar",
      dropoffLat: 47.9139,
      dropoffLng: 106.9176,
      status: "ASSIGNED",
      assignedAt: new Date(),
      acceptedAt: null,
      pickedUpAt: null,
      deliveredAt: null,
      eta: new Date(Date.now() + 30 * 60 * 1000),
      notes: "Seeded demo mission for driver acceptance flow",
    },
    create: {
      tenantId: tenant.id,
      trackingCode: driverMissionTrackingCode,
      driverId: driver.id,
      createdById: admin.id,
      pickupAddress: env.WAREHOUSE_ADDRESS,
      pickupLat: env.WAREHOUSE_LAT,
      pickupLng: env.WAREHOUSE_LNG,
      dropoffAddress: "Shangri-La Centre, Ulaanbaatar",
      dropoffLat: 47.9139,
      dropoffLng: 106.9176,
      status: "ASSIGNED",
      assignedAt: new Date(),
      eta: new Date(Date.now() + 30 * 60 * 1000),
      notes: "Seeded demo mission for driver acceptance flow",
    },
  });

  await prisma.trackingEvent.deleteMany({
    where: {
      deliveryId: delivery.id,
    },
  });

  await prisma.trackingEvent.createMany({
    data: [
      {
        tenantId: tenant.id,
        deliveryId: delivery.id,
        eventType: "CREATED",
        status: "PENDING",
        message: "Delivery created",
      },
      {
        tenantId: tenant.id,
        deliveryId: delivery.id,
        eventType: "ASSIGNED",
        status: "ASSIGNED",
        message: "Driver assigned",
      },
      {
        tenantId: tenant.id,
        deliveryId: delivery.id,
        eventType: "STATUS_UPDATED",
        status: "ACCEPTED",
        message: "Driver accepted delivery",
      },
      {
        tenantId: tenant.id,
        deliveryId: delivery.id,
        eventType: "STATUS_UPDATED",
        status: "PICKED_UP",
        message: "Parcel picked up",
      },
      {
        tenantId: tenant.id,
        deliveryId: delivery.id,
        eventType: "STATUS_UPDATED",
        status: "IN_TRANSIT",
        message: "Courier is on the way",
      },
    ],
  });

  await prisma.trackingEvent.deleteMany({
    where: {
      deliveryId: driverMission.id,
    },
  });

  await prisma.trackingEvent.createMany({
    data: [
      {
        tenantId: tenant.id,
        deliveryId: driverMission.id,
        eventType: "CREATED",
        status: "PENDING",
        message: "Delivery created",
      },
      {
        tenantId: tenant.id,
        deliveryId: driverMission.id,
        eventType: "ASSIGNED",
        status: "ASSIGNED",
        message: "Driver assigned and waiting for acceptance",
      },
    ],
  });

  const existingLocation = await prisma.driverLocation.findFirst({
    where: {
      driverId: driver.id,
    },
  });

  if (!existingLocation) {
    await prisma.driverLocation.create({
      data: {
        tenantId: tenant.id,
        driverId: driver.id,
        latitude: 47.9128,
        longitude: 106.9254,
      },
    });
  }

  console.log("Seed complete");
  console.log(`Admin login: ${adminEmail} / password123`);
  console.log(`Driver login: ${driverEmail} / password123`);
  console.log(`Customer login: ${customerEmail} / password123`);
  console.log(`Public tracking code: ${trackingCode}`);
  console.log(`Driver mission tracking code: ${driverMissionTrackingCode}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
