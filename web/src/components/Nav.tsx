"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Landmark, Target, Newspaper } from "lucide-react";
import { Show, UserButton } from "@clerk/nextjs";

const tabs = [
  { href: "/", label: "Home", icon: Home },
  { href: "/holdings", label: "Holdings", icon: Landmark },
  { href: "/targets", label: "Targets", icon: Target },
  { href: "/digest", label: "Digest", icon: Newspaper },
];

export function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Steady home">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
        <rect x="2" y="7" width="18" height="2.5" rx="1.25" fill="var(--teal)" />
        <rect x="2" y="13" width="12" height="2.5" rx="1.25" fill="var(--clay)" />
      </svg>
      <span className="num text-xl text-teal">Steady</span>
    </Link>
  );
}

export function Nav() {
  const path = usePathname();
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <Wordmark />
          <Show when="signed-in">
            <nav aria-label="Main" className="hidden gap-1 md:flex">
              {tabs.map((t) => (
                <Link key={t.href} href={t.href} aria-current={path === t.href ? "page" : undefined}
                  className={`rounded-full px-3 py-1.5 text-sm font-medium ${path === t.href ? "bg-teal text-white" : "text-muted hover:text-ink"}`}>
                  {t.label}
                </Link>
              ))}
            </nav>
            <UserButton />
          </Show>
          <Show when="signed-out">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Link href="/sign-in" className="rounded-full px-3 py-2 text-teal">Sign in</Link>
              <Link href="/sign-up" className="rounded-full bg-teal px-4 py-2 text-white">Sign up</Link>
            </div>
          </Show>
        </div>
      </header>
      <Show when="signed-in">
        <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-surface md:hidden"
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
      </Show>
    </>
  );
}
