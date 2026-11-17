"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Newspaper, Target, Landmark, MessageCircle } from "lucide-react";

const tabs = [
  { href: "/", label: "Home", icon: Home },
  { href: "/brief", label: "Brief", icon: Newspaper },
  { href: "/targets", label: "Targets", icon: Target },
  { href: "/wealth", label: "Wealth", icon: Landmark },
  { href: "/ask", label: "Ask", icon: MessageCircle },
];

export function Nav() {
  const path = usePathname();
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-20 hidden border-b border-line bg-paper/90 backdrop-blur md:block">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <Wordmark />
          <nav aria-label="Main" className="flex gap-1">
            {tabs.map((t) => (
              <Link key={t.href} href={t.href} aria-current={path === t.href ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-sm font-medium ${path === t.href ? "bg-teal text-white" : "text-muted hover:text-ink"}`}>
                {t.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-surface md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        {tabs.map((t) => {
          const on = path === t.href;
          const Icon = t.icon;
          return (
            <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium ${on ? "text-teal" : "text-muted"}`}>
              <Icon size={22} strokeWidth={1.5} aria-hidden />
              {t.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
        <rect x="2" y="7" width="18" height="2.5" rx="1.25" fill="var(--teal)" />
        <rect x="2" y="13" width="12" height="2.5" rx="1.25" fill="var(--clay)" />
      </svg>
      <span className="num text-xl text-teal">Steady</span>
    </span>
  );
}
