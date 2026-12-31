import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./native.css";
import { ThemeProvider } from "@/providers/theme-provider";
import { CampusSky } from "@/components/campus-sky";
import { LegacyLinks } from "@/components/legacy-links";

export const metadata: Metadata = {
  title: "BAV Connect · Soft Campus",
  description: "BAV Connect — Modern UI and 3D Pixel Campus Marketplace",
  icons: { icon: "/favicon.ico?v=48", apple: "/assets/logo.png?v=48" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

const themeScript = `try{var t=localStorage.getItem('bav-ui-theme')||'SYSTEM';document.body.classList.toggle('light',t==='LIGHT'||t==='SYSTEM'&&!matchMedia('(prefers-color-scheme: dark)').matches)}catch{document.body.classList.toggle('light',!matchMedia('(prefers-color-scheme: dark)').matches)}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body suppressHydrationWarning>
        <script>{themeScript}</script>
        <ThemeProvider>
          <CampusSky />
          <LegacyLinks />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
