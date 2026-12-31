import type { Metadata, Viewport } from "next";
import Link from "next/link";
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
import { Contact } from "@/components/contact";

export const metadata: Metadata = {
  title: { default: "Wonder Tales Studio", template: "%s · Wonder Tales Studio" },
  description: "Make personalised illustrated storybooks for children. Open source, by Dawoud Labs.",
  applicationName: "Wonder Tales Studio",
};

export const viewport: Viewport = { themeColor: "#241a3f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-cream focus:p-3">Skip to content</a>
        <Nav />
        <main id="main" className="flex-1 pb-16">{children}</main>
        <footer className="border-t border-rule py-6 text-sm">
          <div className="wrap flex flex-wrap justify-between gap-3">
            <p>Wonder Tales Studio · Created by Dawoud Labs · MIT licence</p>
            <p>Contact: <Contact /></p>
            <p className="flex gap-4">
              <Link className="link" href="/privacy">Privacy</Link>
              <Link className="link" href="/terms">Terms</Link>
            </p>
          </div>
        </footer>
        <RegisterWorker />
      </body>
    </html>
  );
}
