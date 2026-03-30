"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import { MapView } from "@/components/map-view";
import { SectionShell } from "@/components/section-shell";
import { apiFetch } from "@/lib/api";
import { isCustomerRole, useStoredAuth } from "@/lib/auth";
import { formatCurrency } from "@/lib/format";
import type { Order, Product } from "@/lib/types";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { auth } = useStoredAuth();
  const [quantity, setQuantity] = useState(1);
  const [shippingAddress, setShippingAddress] = useState("");
  const [pickupPoint, setPickupPoint] = useState("");
  const [pickupLocation, setPickupLocation] = useState<{
    latitude: number;
    longitude: number;
    address: string;
  } | null>(null);
  const [pickupSearchStatus, setPickupSearchStatus] = useState<"idle" | "searching" | "error">("idle");
  const [pickupSearchError, setPickupSearchError] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const productQuery = useQuery({
    queryKey: ["product", params.slug],
    queryFn: () => apiFetch<Product>(`/products/${params.slug}`),
  });

  const orderMutation = useMutation({
    mutationFn: () =>
      apiFetch<Order>("/orders", {
        method: "POST",
        token: auth?.accessToken,
        body: JSON.stringify({
          shippingAddress,
          shippingLat: undefined,
          shippingLng: undefined,
          pickupAddress: pickupLocation?.address,
          pickupLat: pickupLocation?.latitude,
          pickupLng: pickupLocation?.longitude,
          notes: notes || undefined,
          items: [{ productId: productQuery.data?.id, quantity }],
        }),
      }),
    onSuccess: (order) => {
      router.push(`/orders/${order.id}`);
    },
    onError: (mutationError) => {
      setError(mutationError.message);
    },
  });

  const product = productQuery.data;

  if (!product) {
    return <div className="px-6 py-12 text-sm text-slate-500">Барааны мэдээллийг ачаалж байна...</div>;
  }

  const canOrder = !!auth && isCustomerRole(auth.user.role);
  const canSubmitOrder = canOrder && shippingAddress.trim().length > 0 && pickupLocation !== null;

  const searchPickupPoint = async () => {
    if (!pickupPoint.trim()) {
      setPickupSearchError("Pickup point name is required.");
      return;
    }

    setPickupSearchStatus("searching");
    setPickupSearchError(null);

    try {
      const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

      if (!token) {
        throw new Error("Mapbox token is not configured.");
      }

      const normalizedQuery = await apiFetch<{ normalizedQuery: string }>("/ai/search", {
        method: "POST",
        body: JSON.stringify({ query: pickupPoint }),
      });

      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
          normalizedQuery.normalizedQuery,
        )}.json?access_token=${token}&country=mn&limit=1`,
      );

      if (!response.ok) {
        throw new Error("Failed to search pickup point.");
      }

      const data = await response.json();
      const match = data.features?.[0];

      if (!match || !match.center || match.center.length < 2) {
        throw new Error("Pickup location could not be found. Try a different name.");
      }

      setPickupLocation({
        latitude: match.center[1],
        longitude: match.center[0],
        address: match.place_name,
      });
      setPickupSearchStatus("idle");
    } catch (error) {
      setPickupSearchStatus("error");
      setPickupSearchError(error instanceof Error ? error.message : "Pickup point search failed.");
    }
  };

  return (
    <SectionShell
      eyebrow={product.category.replaceAll("_", " ")}
      title={product.name}
      description={product.description ?? "Тэнцвэртэй custom PC угсралтад зориулсан өндөр гүйцэтгэлтэй эд анги."}
      actions={
        <Link href="/shop" className="secondary-button">
          Дэлгүүр рүү буцах
        </Link>
      }
    >
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-panel rounded-[2rem] p-5">
          <div className="aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-slate-100">
            {product.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">Зураг алга</div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel rounded-[2rem] p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-600">
                  {product.brand ?? "Hurgelt Parts"}
                </div>
                <div className="mt-3 text-3xl font-semibold text-slate-950">{formatCurrency(product.priceCents)}</div>
              </div>
              <div
                className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${
                  product.stock > 0
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {product.stock > 0 ? "Бэлэн" : "Дууссан"}
              </div>
            </div>
            <div className="mt-4 text-sm leading-7 text-slate-600">
              <div>Барааны код (SKU): {product.sku}</div>
              <div>Үлдэгдэл: {product.stock}</div>
            </div>
          </div>

          <div className="glass-panel rounded-[2rem] p-6">
            <div className="text-lg font-semibold text-slate-950">Энэ барааг захиалах</div>
            {canOrder ? (
              <div className="mt-4 grid gap-4">
                <input
                  className="input-field"
                  type="number"
                  min={1}
                  max={Math.max(1, product.stock)}
                  value={quantity}
                  onChange={(event) => setQuantity(Number(event.target.value))}
                />
                <input
                  className="input-field"
                  type="text"
                  placeholder="Pickup point нэр"
                  value={pickupPoint}
                  onChange={(event) => setPickupPoint(event.target.value)}
                />
                <button
                  type="button"
                  onClick={searchPickupPoint}
                  className="secondary-button"
                  disabled={!pickupPoint.trim() || pickupSearchStatus === "searching"}
                >
                  {pickupSearchStatus === "searching" ? "Хайж байна..." : "Pickup point-ыг газрын зурагт харуулах"}
                </button>
                {pickupSearchError ? (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {pickupSearchError}
                  </div>
                ) : null}
                <textarea
                  className="input-field min-h-28"
                  placeholder="Хүргэлтийн хаяг"
                  value={shippingAddress}
                  onChange={(event) => setShippingAddress(event.target.value)}
                />
                <textarea
                  className="input-field min-h-24"
                  placeholder="Хүргэлтийн тэмдэглэл (заавал биш)"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
                {pickupLocation ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    Сонгогдсон pickup point: {pickupLocation.address}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    Pickup point-г газрын зураг дээрээс сонгосноор тухайн цэг харагдана.
                  </div>
                )}
                {error ? <div className="text-sm text-rose-600">{error}</div> : null}
                <button
                  onClick={() => orderMutation.mutate()}
                  disabled={!canSubmitOrder || product.stock < 1}
                  className="primary-button disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {orderMutation.isPending ? "Захиалж байна..." : "Захиалах"}
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <div>Энэ барааг захиалахын тулд хэрэглэгчийн эрхээр нэвтэрнэ үү.</div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/login" className="primary-button">
                    Хэрэглэгчээр нэвтрэх
                  </Link>
                  <Link href="/signup" className="secondary-button">
                    Бүртгүүлэх
                  </Link>
                </div>
              </div>
            )}
          </div>
          {pickupLocation ? (
            <div className="glass-panel rounded-[2rem] p-5">
              <MapView
                title="Pickup point газрын зураг"
                markers={[
                  {
                    id: "pickup-point",
                    label: "Pickup point",
                    latitude: pickupLocation.latitude,
                    longitude: pickupLocation.longitude,
                    color: "#f97316",
                  },
                ]}
              />
            </div>
          ) : null}
        </div>
      </div>
    </SectionShell>
  );
}

