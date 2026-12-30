import Link from "next/link";
import { Github, Shield, Terminal } from "lucide-react";
import { ModeToggle } from "@/components/layout/mode-toggle";

export default function PortalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-foreground text-background">
              <Terminal className="size-4" />
            </div>
            <span className="font-semibold tracking-tight">
              Blockchain Dev Tools
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <Link
              href="/openledger"
              className="inline-flex items-center gap-1.5 font-medium text-emerald-700 transition-colors hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              <Shield className="size-3.5" />
              OpenLedger
            </Link>
            <Link
              href="/#tools"
              className="transition-colors hover:text-foreground"
            >
              Developer Tools
            </Link>
            <Link
              href="/wallet/mnemonic-generator-v2"
              className="transition-colors hover:text-foreground"
            >
              Enigma Phrase
            </Link>
            <Link
              href="/openledger/docs"
              className="transition-colors hover:text-foreground"
            >
              Docs
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/blockchain-dev-tools"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex size-9 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Github className="size-4" />
            </a>
            <ModeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border/80 bg-muted/20">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2">
            <Terminal className="size-4 text-foreground" />
            <span>
              Blockchain Dev Tools · Open-source self-custody & Web3 utilities
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/openledger"
              className="transition-colors hover:text-foreground"
            >
              OpenLedger
            </Link>
            <Link
              href="/openledger/docs"
              className="transition-colors hover:text-foreground"
            >
              Documentation
            </Link>
            <a
              href="https://github.com/blockchain-dev-tools"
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
