"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ModeToggle } from "@/components/layout/mode-toggle";

const routeLabels: Record<string, { parent?: string; label: string }> = {
  "/wallet/mnemonic-generator": {
    parent: "Wallet",
    label: "Secret Phrase (Enigma v1)",
  },
  "/wallet/mnemonic-generator-v2": {
    parent: "Wallet",
    label: "Secret Phrase (Enigma v2)",
  },
  "/evm/rpc-caller": { parent: "EVM", label: "RPC Caller" },
  "/evm/tx-decoder": { parent: "EVM", label: "Transaction Decoder" },
  "/evm/abi-decoder": { parent: "EVM", label: "ABI Decoder" },
  "/evm/recover": { parent: "EVM", label: "Signature Recover" },
  "/evm/privatekey-to-address": {
    parent: "EVM",
    label: "Private Key to Address",
  },
  "/sol/rpc-caller": { parent: "Solana", label: "RPC Caller" },
  "/sol/tx-decoder": { parent: "Solana", label: "Transaction Decoder" },
  "/tron/rpc-caller": { parent: "Tron", label: "RPC Caller" },
  "/sui/rpc-caller": { parent: "Sui", label: "RPC Caller" },
};

export function SiteHeader() {
  const pathname = usePathname();
  const normalized = pathname.replace(/\/$/, "") || "/";
  const currentRoute = routeLabels[normalized] || { label: "Tool" };

  return (
    <header className="sticky top-0 z-50 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem className="hidden md:block">
            <BreadcrumbLink asChild>
              <Link href="/">Tools</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {currentRoute.parent && (
            <>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem className="hidden md:block">
                <span className="text-muted-foreground">
                  {currentRoute.parent}
                </span>
              </BreadcrumbItem>
            </>
          )}
          <BreadcrumbSeparator className="hidden md:block" />
          <BreadcrumbItem>
            <BreadcrumbPage>{currentRoute.label}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-2">
        <Link
          href="/openledger"
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
        >
          <Shield className="size-3.5" />
          OpenLedger
        </Link>
        <ModeToggle />
      </div>
    </header>
  );
}
