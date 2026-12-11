import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import type { Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Script from "next/script";
import { SITE_URL } from "@/lib/site";
import { jsonLd } from "@/lib/utils";
import "./globals.css";

const body = Figtree({ subsets: ["latin"], variable: "--font-body" });
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
});

export const viewport: Viewport = {
  themeColor: "#0D0A0C",
};

// Metadatos para SEO
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Urulico - Plataforma de anuncios y servicios en Uruguay",
  description:
    "La plataforma líder en Uruguay para anuncios y servicios. Publica y encuentra lo que necesitas de manera rápida y sencilla.",
  keywords: [
    "Uruguay",
    "anuncios",
    "servicios",
    "publicidad",
    "plataforma digital",
    "clasificados Uruguay",
    "servicios profesionales",
    "anuncios gratis",
  ],

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // Configuración de íconos
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/logo-16.png", sizes: "16x16", type: "image/png" },
      { url: "/logo-32.png", sizes: "32x32", type: "image/png" },
      { url: "/logo-64.png", sizes: "64x64", type: "image/png" },
    ],
    shortcut: "/logo-196.png",
    apple: [{ url: "/logo-180.png", sizes: "180x180", type: "image/png" }],
    other: [{ rel: "apple-touch-icon-precomposed", url: "/logo-180.png" }],
  },

  // Configuración de manifest para PWA
  manifest: "/manifest.json",

  // Open Graph mejorado con imágenes
  openGraph: {
    title: "Urulico - Plataforma de anuncios y servicios en Uruguay",
    description:
      "La plataforma líder en Uruguay para anuncios y servicios. Publica y encuentra lo que necesitas de manera rápida y sencilla.",
    url: `${SITE_URL}/`,
    siteName: "Urulico",
    locale: "es_UY",
    type: "website",
    images: [
      {
        url: "/logo-512.png",
        width: 512,
        height: 512,
        alt: "Logo de Urulico",
      },
      {
        url: "/preview.png",
        width: 1200,
        height: 630,
        alt: "Vista previa de Urulico",
      },
    ],
  },

  // Twitter Cards mejorado
  twitter: {
    card: "summary_large_image",
    title: "Urulico - Plataforma de anuncios y servicios en Uruguay",
    description:
      "La plataforma líder en Uruguay para anuncios y servicios. Publica y encuentra lo que necesitas de manera rápida y sencilla.",
    images: ["/preview.png"],
    creator: "@urulico",
  },

  // Configuración de la aplicación web
  applicationName: "Urulico",
  appleWebApp: {
    capable: true,
    title: "Urulico",
    statusBarStyle: "black-translucent",
    startupImage: ["/logo-512.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Urulico",
              url: SITE_URL,
              logo: `${SITE_URL}/logo-512.png`,
              sameAs: ["https://twitter.com/urulico"],
            })}
        />
      </head>
      <body
        className={`${body.variable} ${display.variable} flex min-h-screen flex-col has-[[data-mobile-contact-bar]]:pb-[4.5rem] lg:has-[[data-mobile-contact-bar]]:pb-0`}
      >
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <Script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="BoJdAT2tVXWTBQhUBARptQ"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
