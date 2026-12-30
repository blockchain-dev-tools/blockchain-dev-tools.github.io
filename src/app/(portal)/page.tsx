import Link from "next/link";
import {
  ArrowRight,
  ArrowRightLeft,
  BookOpen,
  Cpu,
  FileCode,
  Key,
  Lock,
  Radio,
  Shield,
  Smartphone,
  SquareTerminal,
  Wallet,
} from "lucide-react";

interface ToolItem {
  title: string;
  description: string;
  href: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface ToolGroup {
  category: string;
  subtitle: string;
  items: ToolItem[];
}

const TOOL_GROUPS: ToolGroup[] = [
  {
    category: "Wallet & Cryptography",
    subtitle: "Offline-capable BIP-39 & deterministic secret phrase utilities",
    items: [
      {
        title: "Secret Phrase (Enigma v2)",
        description:
          "Deterministically derive a 24-word BIP-39 mnemonic and multi-chain accounts from a secret phrase + key. Compatible with OpenLedger Enigma wallets.",
        href: "/wallet/mnemonic-generator-v2",
        badge: "OpenLedger Compatible",
        icon: Wallet,
      },
      {
        title: "Secret Phrase (Enigma v1)",
        description:
          "Legacy Enigma phrase-to-mnemonic generator retained for backward compatibility and verification.",
        href: "/wallet/mnemonic-generator",
        icon: Key,
      },
    ],
  },
  {
    category: "EVM",
    subtitle: "Ethereum and EVM-compatible chain inspection & debugging",
    items: [
      {
        title: "EVM RPC Caller",
        description:
          "Send JSON-RPC requests across Ethereum, L2s, and custom RPC endpoints with preset method templates.",
        href: "/evm/rpc-caller",
        icon: SquareTerminal,
      },
      {
        title: "Transaction Decoder",
        description:
          "Decode raw signed or unsigned RLP/EIP-1559/EIP-2930 transactions into readable fields.",
        href: "/evm/tx-decoder",
        icon: ArrowRightLeft,
      },
      {
        title: "ABI Decoder",
        description:
          "Decode calldata, function selectors, and event logs against contract ABIs.",
        href: "/evm/abi-decoder",
        icon: FileCode,
      },
      {
        title: "Signature Recover",
        description:
          "Recover the signer address from personal_sign / EIP-191 messages and hex signatures.",
        href: "/evm/recover",
        icon: Key,
      },
      {
        title: "Private Key to Address",
        description:
          "Derive public key and checksummed EVM address locally from a hex private key.",
        href: "/evm/privatekey-to-address",
        icon: Lock,
      },
    ],
  },
  {
    category: "Solana, Sui & Tron",
    subtitle: "Multi-chain transaction decoding and RPC diagnostics",
    items: [
      {
        title: "Solana Transaction Decoder",
        description:
          "Inspect raw Base58/Base64 Solana transactions, instructions, and account keys.",
        href: "/sol/tx-decoder",
        icon: ArrowRightLeft,
      },
      {
        title: "Solana RPC Caller",
        description:
          "Query Solana mainnet, devnet, or custom clusters with structured JSON-RPC presets.",
        href: "/sol/rpc-caller",
        icon: SquareTerminal,
      },
      {
        title: "Sui RPC Caller",
        description:
          "Execute Sui JSON-RPC calls for objects, transactions, and checkpoint inspection.",
        href: "/sui/rpc-caller",
        icon: SquareTerminal,
      },
      {
        title: "Tron RPC Caller",
        description:
          "Interact with Tron full-node endpoints for account, contract, and block queries.",
        href: "/tron/rpc-caller",
        icon: SquareTerminal,
      },
    ],
  },
];

export default function PortalHomePage() {
  return (
    <div className="relative">
      {/* Subtle top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.12),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.16),transparent_65%)]"
      />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 sm:pt-20">
        <div className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Open-Source Self-Custody &amp; Client-Side Web3 Utilities
          </div>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Security-first tools for builders and self-custody operators.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Home of{" "}
            <Link
              href="/openledger"
              className="font-medium text-foreground underline decoration-emerald-500/60 underline-offset-4 hover:decoration-emerald-500"
            >
              OpenLedger
            </Link>{" "}
            — our open-source dual-protocol cold signer and zero-key multisig
            custody suite — alongside local-first developer utilities for EVM,
            Solana, Sui, Tron, and deterministic BIP-39 derivation.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/openledger"
              className="inline-flex items-center gap-2 rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              <Shield className="size-4" />
              Explore OpenLedger
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/wallet/mnemonic-generator-v2"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
            >
              <Wallet className="size-4" />
              Open Enigma Phrase Tool
            </Link>
          </div>
        </div>
      </section>

      {/* Flagship Product Card: OpenLedger */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/[0.07] via-background to-background p-6 shadow-sm sm:p-9 dark:from-emerald-500/[0.12]">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <Shield className="size-3.5" />
                Flagship Project · /openledger
              </div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                OpenLedger — Turn a Spare Phone into a Dual-Protocol Cold Signer
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Open-source self-custody signing &amp; multisig infrastructure.
                Connect to OKX, MetaMask, Rabby, Sparrow, or our zero-key
                desktop Custody console via{" "}
                <strong className="font-medium text-foreground">
                  Ledger Nano X BLE
                </strong>{" "}
                or{" "}
                <strong className="font-medium text-foreground">
                  Keystone BC-UR QR
                </strong>
                . Powered by 7 independent Rust / WASM L2 chain modules with
                local clear-signing.
              </p>

              <div className="flex flex-wrap gap-2 pt-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background/80 px-2.5 py-1">
                  <Smartphone className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  Android / iOS Cold Signer
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background/80 px-2.5 py-1">
                  <Radio className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  BLE (Nano X) + QR (Keystone)
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background/80 px-2.5 py-1">
                  <Cpu className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  7 Chains · Rust / WASM L2
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background/80 px-2.5 py-1">
                  <Lock className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  Zero-Key Safe v1.5.0 Custody
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                href="/openledger"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
              >
                Visit OpenLedger
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/openledger/docs"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
              >
                <BookOpen className="size-4" />
                Read Documentation
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Developer Tools Directory */}
      <section
        id="tools"
        className="mx-auto max-w-6xl space-y-12 px-4 pb-20 sm:px-6"
      >
        <div className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Developer Tools
            </h2>
            <p className="text-sm text-muted-foreground">
              Client-side cryptographic, decoding, and RPC utilities — zero
              server-side key handling.
            </p>
          </div>
          <span className="text-xs font-mono text-muted-foreground">
            11 tools · 100% static
          </span>
        </div>

        {TOOL_GROUPS.map((group) => (
          <div key={group.category} className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold tracking-tight">
                {group.category}
              </h3>
              <p className="text-sm text-muted-foreground">{group.subtitle}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((tool) => {
                const Icon = tool.icon;
                return (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-all hover:border-foreground/30 hover:shadow-sm"
                  >
                    <div>
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <div className="flex size-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                          <Icon className="size-4" />
                        </div>
                        {tool.badge && (
                          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                      <h4 className="font-medium tracking-tight">
                        {tool.title}
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {tool.description}
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                      Open tool
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
