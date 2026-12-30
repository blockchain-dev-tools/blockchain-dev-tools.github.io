"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRightLeft,
  ArrowUpRight,
  FileCode,
  Home,
  Key,
  Shield,
  SquareTerminal,
  Terminal,
  Wallet,
} from "lucide-react";

import { NavGroup } from "@/components/layout/nav-group";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

const data = {
  navWallet: {
    name: "Wallet & Crypto",
    items: [
      {
        title: "Secret Phrase (Enigma)",
        url: "#",
        icon: Wallet,
        isActive: true,
        items: [
          {
            title: "Enigma Generator v2",
            url: "/wallet/mnemonic-generator-v2",
          },
          {
            title: "Enigma Generator v1",
            url: "/wallet/mnemonic-generator",
          },
        ],
      },
    ],
  },
  navEvm: {
    name: "EVM",
    items: [
      {
        title: "RPC",
        url: "#",
        icon: SquareTerminal,
        isActive: true,
        items: [
          {
            title: "RPC Caller",
            url: "/evm/rpc-caller",
          },
        ],
      },
      {
        title: "Transaction",
        url: "#",
        icon: ArrowRightLeft,
        isActive: true,
        items: [
          {
            title: "Transaction Decoder",
            url: "/evm/tx-decoder",
          },
        ],
      },
      {
        title: "Contract",
        url: "#",
        icon: FileCode,
        isActive: true,
        items: [
          {
            title: "ABI Decoder",
            url: "/evm/abi-decoder",
          },
        ],
      },
      {
        title: "Crypto",
        url: "#",
        icon: Key,
        isActive: true,
        items: [
          {
            title: "Signature Recover",
            url: "/evm/recover",
          },
          {
            title: "Private Key to Address",
            url: "/evm/privatekey-to-address",
          },
        ],
      },
    ],
  },
  navSol: {
    name: "Solana",
    items: [
      {
        title: "RPC",
        url: "#",
        icon: SquareTerminal,
        isActive: true,
        items: [
          {
            title: "RPC Caller",
            url: "/sol/rpc-caller",
          },
        ],
      },
      {
        title: "Transaction",
        url: "#",
        icon: ArrowRightLeft,
        isActive: true,
        items: [
          {
            title: "Transaction Decoder",
            url: "/sol/tx-decoder",
          },
        ],
      },
    ],
  },
  navTron: {
    name: "Tron",
    items: [
      {
        title: "RPC",
        url: "#",
        icon: SquareTerminal,
        isActive: true,
        items: [
          {
            title: "RPC Caller",
            url: "/tron/rpc-caller",
          },
        ],
      },
    ],
  },
  navSui: {
    name: "Sui",
    items: [
      {
        title: "RPC",
        url: "#",
        icon: SquareTerminal,
        isActive: true,
        items: [
          {
            title: "RPC Caller",
            url: "/sui/rpc-caller",
          },
        ],
      },
    ],
  },
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="Blockchain Dev Tools">
              <Link href="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Terminal className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    Blockchain Dev Tools
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    Local-first Web3 Suite
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <div className="px-2 pt-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Portal Home">
                <Link href="/">
                  <Home className="size-4" />
                  <span>All Tools & Home</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                tooltip="OpenLedger"
                className="bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 hover:text-emerald-800 dark:text-emerald-300 dark:hover:text-emerald-200"
              >
                <Link href="/openledger">
                  <Shield className="size-4" />
                  <span className="font-medium">OpenLedger</span>
                  <ArrowUpRight className="ml-auto size-3.5 opacity-70" />
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>

        <NavGroup groupName={data.navWallet.name} items={data.navWallet.items} />
        <NavGroup groupName={data.navEvm.name} items={data.navEvm.items} />
        <NavGroup groupName={data.navSol.name} items={data.navSol.items} />
        <NavGroup groupName={data.navTron.name} items={data.navTron.items} />
        <NavGroup groupName={data.navSui.name} items={data.navSui.items} />
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <div className="px-2 py-1 text-[11px] text-muted-foreground group-data-[collapsible=icon]:hidden">
          All cryptographic ops run locally in your browser.
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
