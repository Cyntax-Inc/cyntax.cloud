"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  CreditCard,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Moon,
  Plus,
  Settings,
  Sun,
  X,
} from "lucide-react";
import clsx from "clsx";
import LogoutButton from "./LogoutButton";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/tickets", label: "Tickets", icon: LifeBuoy },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

function ThemeToggleButton() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === "dark";
  const label = !mounted
    ? "Change color theme"
    : isDark
      ? "Switch to light mode"
      : "Switch to dark mode";

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={!mounted}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="portal-btn portal-btn-secondary portal-btn-icon"
    >
      {mounted && !isDark ? (
        <Moon className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Sun className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}

function NavLinks({
  readOnly,
  pathname,
  onNavigate,
}: {
  pathname: string;
  readOnly: boolean;
  onNavigate?: () => void;
}) {
  return (
    <>
      <nav aria-label="Client portal" className="flex flex-1 flex-col gap-1">
        {!readOnly && (
          <Link href="/dashboard/tickets/new" onClick={onNavigate} aria-current={pathname === "/dashboard/tickets/new" ? "page" : undefined} className="portal-btn portal-btn-primary mb-4 w-full">
            <Plus className="h-4 w-4" aria-hidden="true" /> New ticket
          </Link>
        )}
        <p className="px-3 pb-2 text-xs font-semibold text-portal-subtle">Workspace</p>
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href === "/dashboard/tickets" && pathname.startsWith("/dashboard/tickets/") && pathname !== "/dashboard/tickets/new");
          return (
            <Link key={href} href={href} onClick={onNavigate} aria-current={active ? "page" : undefined}
              className={clsx(
                "flex min-h-10 items-center gap-3 rounded-md border-l-2 px-3 py-2 text-sm font-medium transition",
                active ? "border-portal-accent bg-portal-accent-soft text-portal-accent" : "border-transparent text-portal-muted hover:bg-portal-surface-hover hover:text-portal-foreground"
              )}>
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-portal-outline pt-4">
        {readOnly && (
          <p className="mb-3 rounded-md bg-portal-accent-soft px-3 py-2 text-xs font-medium text-portal-accent">
            View-only account
          </p>
        )}
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <LogoutButton />
          </div>
          <ThemeToggleButton />
        </div>
      </div>
    </>
  );
}

export default function DashboardNav({ readOnly }: { readOnly: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const brand = (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-portal-accent-soft text-sm font-bold text-portal-accent">CC</div>
      <div className="min-w-0">
        <p className="text-sm font-semibold tracking-tight text-portal-foreground">Cyntax Cloud</p>
        <p className="text-xs text-portal-subtle">Client portal</p>
      </div>
    </div>
  );

  return (
    <>
      <div className="relative border-b border-portal-outline bg-portal-surface lg:hidden" ref={menuRef}>
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {brand}
          <button type="button" aria-label={open ? "Close navigation menu" : "Open navigation menu"} aria-expanded={open} onClick={() => setOpen((prev) => !prev)} className="portal-btn portal-btn-secondary portal-btn-icon">
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
        {open && <div className="border-t border-portal-outline px-4 py-4 sm:px-6"><NavLinks pathname={pathname} readOnly={readOnly} onNavigate={() => setOpen(false)} /></div>}
      </div>
      <aside className="hidden border-r border-portal-outline bg-portal-surface lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:self-start lg:overflow-y-auto">
        <div className="border-b border-portal-outline px-4 py-5">{brand}</div>
        <div className="flex flex-1 flex-col px-3 py-5">
          <NavLinks pathname={pathname} readOnly={readOnly} />
        </div>
      </aside>
    </>
  );
}
