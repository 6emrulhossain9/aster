import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/jetbrains-mono";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ToastProvider } from "@/components/ui/toast";
import { getSessionUser } from "@/lib/session";
import { brand } from "@/lib/brand";
import { isSupabaseConfigured, supabaseUrl } from "@/lib/supabase/config";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || `https://${brand.domain}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Aster — Your people, in orbit.",
    template: "%s · Aster",
  },
  description: brand.description,
  applicationName: brand.name,
  authors: [{ name: "Aster" }],
  keywords: [
    "social network",
    "communities",
    "creators",
    "friends",
    "Aster",
  ],
  openGraph: {
    title: "Aster — Your people, in orbit.",
    description: brand.description,
    type: "website",
    siteName: "Aster",
    images: [{ url: "/demo/landing/hero.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aster — Your people, in orbit.",
    description: brand.description,
    images: ["/demo/landing/hero.jpg"],
  },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4efe5" },
    { media: "(prefers-color-scheme: dark)", color: "#16130f" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getSessionUser();
  const theme = user?.settings.theme ?? "system";
  const reduceMotion = user?.settings.reduceMotion ?? false;
  const themeScript = `(function(){try{var t=window.localStorage.getItem("aster-theme")||"${theme}";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";var r=window.localStorage.getItem("aster-reduce-motion");document.documentElement.dataset.reduceMotion=r===null?"${reduceMotion}":r;}catch(e){}})();`;

  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {isSupabaseConfigured() ? (
          <link rel="preconnect" href={supabaseUrl()} crossOrigin="" />
        ) : null}
      </head>
      <body className="antialiased">
        <ThemeProvider
          initialTheme={theme}
          initialReduceMotion={reduceMotion}
        >
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
