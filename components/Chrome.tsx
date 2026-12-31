"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const LINKS = [
  ["/", "Explore Stories"], ["/create", "Create a Book"], ["/books", "My Books"], ["/characters", "Character Studio"],
  ["/editor", "Book Editor"], ["/connections", "AI Connections"], ["/settings", "Settings"],
];

export function Nav() {
  const path = usePathname();
  return (
    <header className="border-b border-rule bg-cream">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 py-2">
        <Link href="/" className="font-display text-xl font-bold">Wonder Tales</Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap gap-x-4 text-sm font-bold">
            {LINKS.map(([href, label]) => (
              <li key={href}>
                <Link href={href} aria-current={path === href ? "page" : undefined}
                  className={`inline-block py-2 ${path === href ? "text-bronze underline underline-offset-8" : "hover:underline"}`}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export function RegisterWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
