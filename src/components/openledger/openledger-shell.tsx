"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Github, Globe, Menu, X } from "lucide-react";
import * as React from "react";
import { ModeToggle } from "@/components/layout/mode-toggle";
import { useOpenLedgerLocale } from "@/components/openledger/locale-context";

export function OpenLedgerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale, toggleLocale } = useOpenLedgerLocale();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems = [
    {
      href: "/openledger",
      label: locale === "en" ? "Overview" : "概览",
      active: pathname === "/openledger" || pathname === "/openledger/",
    },
    {
      href: "/openledger#architecture",
      label: locale === "en" ? "Architecture" : "架构",
      active: false,
    },
    {
      href: "/openledger#security",
      label: locale === "en" ? "Security" : "安全模型",
      active: false,
    },
    {
      href: "/openledger/docs",
      label: locale === "en" ? "Docs" : "文档",
      active: pathname.startsWith("/openledger/docs"),
    },
    {
      href: "/wallet/mnemonic-generator-v2",
      label: locale === "en" ? "Enigma Tool" : "暗语工具",
      active: false,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/openledger" className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/openledger/shield-logo.svg"
                alt="OpenLedger"
                className="size-7"
              />
              <span className="text-base font-semibold tracking-tight">
                OpenLedger
              </span>
            </Link>
            <span className="hidden h-4 w-px bg-border sm:inline-block" />
            <Link
              href="/"
              className="hidden items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            >
              <ArrowLeft className="size-3" />
              Blockchain Dev Tools
            </Link>
          </div>

          <nav className="hidden items-center gap-6 text-sm md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  item.active
                    ? "font-medium text-foreground"
                    : "text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label="Toggle language"
            >
              <Globe className="size-3.5" />
              {locale === "en" ? "中文" : "EN"}
            </button>
            <a
              href="https://github.com/blockchain-dev-tools/open-ledger-app"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="OpenLedger GitHub"
              className="inline-flex size-9 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Github className="size-4" />
            </a>
            <ModeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex size-9 items-center justify-center rounded-md border border-border text-muted-foreground md:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? (
                <X className="size-4" />
              ) : (
                <Menu className="size-4" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-border bg-background px-4 py-3 md:hidden">
            <nav className="flex flex-col gap-2 text-sm">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-2 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="mt-1 border-t border-border pt-2 text-xs text-muted-foreground"
              >
                ← Back to Blockchain Dev Tools
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border/80 bg-muted/20">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/openledger/shield-logo.svg"
              alt="OpenLedger"
              className="size-5"
            />
            <span>
              {locale === "en"
                ? "OpenLedger · Open-source self-custody signing & multisig infrastructure"
                : "OpenLedger · 开源双端自托管签名与多签协签基建"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/" className="transition-colors hover:text-foreground">
              {locale === "en" ? "All Dev Tools" : "全部开发工具"}
            </Link>
            <Link
              href="/openledger/docs"
              className="transition-colors hover:text-foreground"
            >
              {locale === "en" ? "Documentation" : "文档"}
            </Link>
            <a
              href="https://github.com/blockchain-dev-tools/open-ledger-app"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
