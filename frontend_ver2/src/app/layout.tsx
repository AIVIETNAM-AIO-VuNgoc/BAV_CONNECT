import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "BAV Connect · Soft Campus",
  description: "Không gian mua bán, trao đổi và kết nối dành cho sinh viên Học viện Ngân hàng.",
  icons: { icon: "/assets/logo.png" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <head>
        {/* Keep the order of the approved V35 styles. Public CSS retains its asset URLs. */}
        <link rel="stylesheet" href="/style.css" />
        <link rel="stylesheet" href="/ux.css" />
        <link rel="stylesheet" href="/about.css" />
        <link rel="stylesheet" href="/mobile.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
