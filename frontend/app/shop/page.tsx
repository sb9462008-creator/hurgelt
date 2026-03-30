"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { SectionShell } from "@/components/section-shell";
import { apiFetch } from "@/lib/api";
import { useStoredAuth } from "@/lib/auth";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ShopPage() {
  const { auth } = useStoredAuth();
  const productsQuery = useQuery({
    queryKey: ["products"],
    queryFn: () => apiFetch<Product[]>("/products"),
  });

  const products = productsQuery.data ?? [];

  return (
    <SectionShell
      eyebrow="Дэлгүүр"
      title="Компьютерийн сэлбэг"
      description="PC-ийн гол эд ангиудаа онлайнаар сонгож, захиалаад, хэрэглэгчийн хэсгээс хүргэлтийн явцаа хянаарай."
      actions={
        <div className="flex flex-wrap gap-3">
          {auth?.user.role === "CUSTOMER" ? (
            <Link href="/orders" className="primary-button">
              Миний захиалгууд
            </Link>
          ) : (
            <>
              <Link href="/login" className="primary-button">
                Хэрэглэгчээр нэвтрэх
              </Link>
              <Link href="/signup" className="secondary-button">
                Бүртгүүлэх
              </Link>
            </>
          )}
        </div>
      }
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <Link
            key={product.id}
            href={`/shop/${product.slug}`}
            className="glass-panel rounded-[2rem] p-5 transition-transform hover:-translate-y-1"
          >
            <div className="aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-slate-100">
              {product.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">Зураг алга</div>
              )}
            </div>
            <div className="mt-4 flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-orange-600">
                  {product.category.replaceAll("_", " ")}
                </div>
                <h2 className="mt-2 text-xl font-semibold text-slate-950">{product.name}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {product.description ?? "Орчин үеийн тоглоом болон бүтээлч ажлын системд тохирсон."}
                </p>
              </div>
              <div className="text-right">
                <div className="text-lg font-semibold text-slate-950">{formatCurrency(product.priceCents)}</div>
                <div className="mt-1 text-xs text-slate-500">{product.stock} ширхэг үлдсэн</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </SectionShell>
  );
}
