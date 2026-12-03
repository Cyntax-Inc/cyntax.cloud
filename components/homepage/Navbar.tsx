"use client";

import CyntaxLogo from "../CyntaxLogo";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, LogIn, Menu, X } from "lucide-react";

const navigation = [
  { label: "Solutions", href: "/#services" },
  { label: "AIOps & monitoring", href: "/#aiops" },
  { label: "Our approach", href: "/#approach" },
  { label: "Technology", href: "/#tooling" },
  { label: "Hosting plans", href: "/#pricing" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#090c14]/95 backdrop-blur-xl supports-[backdrop-filter]:bg-[#090c14]/85">
      <div className="mx-auto flex h-[78px] max-w-[1320px] items-center justify-between gap-5 px-5 sm:px-8 lg:px-10">
        <Link href="/" className="relative z-10 flex shrink-0 items-center gap-2.5 sm:gap-3" aria-label="Cyntax Cloud home" onClick={() => setMenuOpen(false)}>
          <CyntaxLogo className="w-[144px] sm:w-[176px]" priority />
          <span aria-hidden="true" className="border-l border-white/20 pl-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-300 sm:pl-3 sm:text-[11px]">
            
          </span>
        </Link>

        <nav className="hidden items-center gap-6 xl:gap-8 xl:flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[13px] font-medium text-slate-300 transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          <Link
            href="/#contact"
            className="cloud-button-secondary inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-[13px] font-medium transition-colors"
          >
            Contact us <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/?login=1"
            scroll={false}
            aria-haspopup="dialog"
            className="cloud-button-primary inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-[13px] font-semibold transition-colors"
          >
            Client login <LogIn className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          ref={menuToggleRef}
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="mobile-cloud-navigation"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-slate-200 transition hover:bg-white/10 xl:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-cloud-navigation"
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-[#0b0e17] px-5 pb-6 pt-3 sm:px-8 xl:hidden"
        >
          <div className="mx-auto flex max-w-[1320px] flex-col">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-white/[0.07] py-3.5 text-sm font-medium text-slate-200 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/#contact"
                onClick={() => setMenuOpen(false)}
                className="cloud-button-secondary inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-medium transition-colors"
              >
                Contact us <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/?login=1"
                scroll={false}
                aria-haspopup="dialog"
                onClick={() => {
                  setMenuOpen(false);
                  menuToggleRef.current?.focus({ preventScroll: true });
                }}
                className="cloud-button-primary inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-colors"
              >
                Client login <LogIn className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
