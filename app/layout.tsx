import type { Metadata } from "next";
import { CartProvider } from "@/components/cart-provider";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "SoftKart — Everything Digital. Made Simple.", template: "%s | SoftKart" },
  description: "Thoughtful digital products, software, templates, e-books, design assets, and tools to help you do your best work.",
  applicationName: "SoftKart",
  openGraph: {
    type: "website",
    siteName: "SoftKart",
    title: "SoftKart — Everything Digital. Made Simple.",
    description: "A considered collection of digital tools for work and life."
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
