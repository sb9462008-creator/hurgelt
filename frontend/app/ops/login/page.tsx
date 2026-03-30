"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import { getDefaultRouteForRole, persistAuth, useStoredAuth } from "@/lib/auth";
import type { AuthResponse } from "@/lib/types";

export default function AdminPortalLoginPage() {
  const router = useRouter();
  const { auth } = useStoredAuth();
  const [email, setEmail] = useState("admin@hurgelt.local");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (auth) {
      router.replace(getDefaultRouteForRole(auth.user.role));
    }
  }, [auth, router]);

  const loginMutation = useMutation({
    mutationFn: () =>
      apiFetch<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    onSuccess: (result) => {
      persistAuth(result);
      router.push(getDefaultRouteForRole(result.user.role));
    },
    onError: (mutationError) => {
      setError(mutationError.message);
    },
  });

  return (
    <main className="mx-auto flex min-h-[calc(100vh-84px)] max-w-3xl items-center px-6 py-12">
      <div className="glass-panel w-full rounded-[2rem] p-8">
        <h1 className="text-4xl font-semibold">Админаар нэвтрэх</h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          Хүргэлт, курьер, тайланг удирдах админ эрхээр нэвтэрнэ үү.
        </p>

        <div className="mt-6 grid gap-4">
          <input
            className="input-field"
            placeholder="И-мэйл"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <input
            className="input-field"
            type="password"
            placeholder="Нууц үг"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {error ? <div className="text-sm text-rose-600">{error}</div> : null}
          <button onClick={() => loginMutation.mutate()} className="primary-button">
            {loginMutation.isPending ? "Нэвтэрч байна..." : "Нэвтрэх"}
          </button>
        </div>

        <div className="mt-6 text-sm text-slate-500">
          Хэрэглэгчийн эрх хэрэгтэй юу?{" "}
          <Link href="/signup" className="font-semibold text-slate-900">
            Бүртгүүлэх
          </Link>
          {" · "}
          <Link href="/track" className="font-semibold text-orange-600">
            Нээлттэй хяналт ашиглах
          </Link>
        </div>
      </div>
    </main>
  );
}
