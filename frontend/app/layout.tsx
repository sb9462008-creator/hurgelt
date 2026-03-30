import type { Metadata } from "next";

import { AppHeader } from "@/components/app-header";

import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Хүргэлт",
  description: "Хэрэглэгч, курьер, админ зориулсан хүргэлтийн систем.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn">
      <body>
        <Providers>
          <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(249,115,22,0.18),_transparent_32%),linear-gradient(180deg,#f6f1e7_0%,#fffdf7_42%,#eef4f6_100%)] text-slate-900">
            <AppHeader />
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
