import SessionProvider from "@/components/SessionProvider";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Gary - Creative Portfolio",
  description: "Graphic Designer | Photographer | Videographer | Programmer - Explore my creative portfolio showcasing design, photography, videography, and programming projects.",
  keywords: ["graphic design", "photography", "videography", "programming", "portfolio", "creative"],
  authors: [{ name: "Gary" }],
  openGraph: {
    title: "Gary - Creative Portfolio",
    description: "Graphic Designer | Photographer | Videographer | Programmer",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Font Awesome CDN */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
          crossOrigin="anonymous"
        />
      </head>
      <body className={inter.className}>
        <SessionProvider>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
