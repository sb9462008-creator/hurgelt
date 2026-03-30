"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { canAccessDriverPortal, clearAuth, isAdminRole, isCustomerRole, useStoredAuth } from "@/lib/auth";

export function AppHeader() {
  const router = useRouter();
  const { auth } = useStoredAuth();

  return (
    <header className="border-b border-slate-900/10 bg-white/70 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-sm font-semibold text-white">
            XADE
          </div>
          <div>
            <div className="text-sm font-medium uppercase tracking-[0.3em] text-orange-600">
              Хүргэлт
            </div>
            <div className="text-lg font-semibold">Удирдлагын самбар</div>
          </div>
        </Link>

        <nav className="flex items-center gap-5 text-sm font-medium text-slate-600">
          {auth ? (
            <>
              {isCustomerRole(auth.user.role) ? (
                <>
                  <Link href="/shop">Дэлгүүр</Link>
                  <Link href="/orders">Захиалгууд</Link>
                </>
              ) : null}
              {isAdminRole(auth.user.role) ? (
                <>
                  <Link href="/admin/dashboard">Самбар</Link>
                  <Link href="/admin/deliveries">Хүргэлтүүд</Link>
                  <Link href="/admin/drivers">Курьерууд</Link>
                  <Link href="/admin/reports">Тайлан</Link>
                </>
              ) : null}
              {canAccessDriverPortal(auth.user.role) ? <Link href="/driver/deliveries">Курьер</Link> : null}
              <Link href="/track">Хайх</Link>
              <button
                type="button"
                onClick={() => {
                  clearAuth();
                  router.push("/shop");
                }}
                className="cursor-pointer"
              >
                Гарах
              </button>
            </>
          ) : (
            <>
              <Link href="/shop">Дэлгүүр</Link>
              <Link href="/login">Нэвтрэх</Link>
              <Link href="/signup">Бүртгүүлэх</Link>
              <Link href="/track">Хайх</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
