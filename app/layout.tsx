import type { Metadata, Viewport } from "next";
import "@fontsource/fraunces/400.css";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/700.css";
import "@fontsource/lora/400.css";
import "@fontsource/lora/700.css";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/700.css";
import "@fontsource/noto-naskh-arabic/400.css";
import "@fontsource/noto-naskh-arabic/700.css";
import "./globals.css";
import { Nav, RegisterWorker } from "@/components/Chrome";
import { SiteFooter } from "@/components/SiteFooter";
import { StorySky } from "@/components/StorySky";

export const metadata: Metadata = {
  title: { default: "Wonder Tales Studio", template: "%s · Wonder Tales Studio" },
  description: "Make personalised illustrated storybooks for children. Open source, by Dawoud Labs.",
  applicationName: "Wonder Tales Studio",
};

export const viewport: Viewport = { themeColor: "#2b1463" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-cream focus:p-3">Skip to content</a>
        <StorySky />
        <Nav />
        <main id="main" className="flex-1 pb-16">{children}</main>
        <SiteFooter />
        <RegisterWorker />
      </body>
    </html>
  );
}
