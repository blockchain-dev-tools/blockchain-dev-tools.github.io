"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  EyeOff,
  Github,
  KeyRound,
  Layers,
  Lock,
  Monitor,
  QrCode,
  Radio,
  Shield,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useOpenLedgerLocale } from "@/components/openledger/locale-context";

const CHAINS = [
  {
    name: "Bitcoin",
    symbol: "BTC",
    channels: "BLE (Nano X)",
    protocol: "app-bitcoin-new PSBTv2 (E1 05/00/04)",
    capabilities: {
      en: "P2WPKH, P2SH-P2WPKH, P2PKH, P2TR Taproot, sat/vB, RBF & locktime",
      zh: "P2WPKH / P2SH-P2WPKH / P2PKH / P2TR、sat/vB 费率、RBF 与 locktime 明签",
    },
    hosts: "Sparrow, Ledger Live, @ledgerhq/hw-app-btc",
  },
  {
    name: "Ethereum / EVM",
    symbol: "ETH",
    channels: "BLE + Keystone QR",
    protocol: "E0 02/04/08/0C + BC-UR",
    capabilities: {
      en: "Legacy / EIP-2930 / EIP-1559, EIP-191, EIP-712 V1 streaming & SafeTx clear-signing",
      zh: "Legacy / EIP-1559 交易、EIP-191、EIP-712 V1 流式与 SafeTx 透明明签",
    },
    hosts: "MetaMask, Rabby, OKX, OpenLedger Custody",
  },
  {
    name: "Solana",
    symbol: "SOL",
    channels: "BLE (Nano X)",
    protocol: "E0 04/05/06",
    capabilities: {
      en: "Official config query, Ed25519 address derivation & transaction signing",
      zh: "官方配置查询、Ed25519 地址派生与交易签名",
    },
    hosts: "OKX, Phantom / Ledger-compatible hosts",
  },
  {
    name: "Tron",
    symbol: "TRX",
    channels: "BLE (Nano X)",
    protocol: "CLA 0xE0",
    capabilities: {
      en: "Raw protobuf tx, TRC-10 TransferAsset, generic review with risk grading, TIP-712, ECDH",
      zh: "Protobuf 交易、TRC-10、未知合约通用审阅与风险分级、TIP-712、ECDH",
    },
    hosts: "OKX, Tron Ledger-compatible hosts",
  },
  {
    name: "Sui",
    symbol: "SUI",
    channels: "BLE (Nano X)",
    protocol: "CLA 0x00 + Block Protocol",
    capabilities: {
      en: "BLAKE2b-256 address derivation & BCS transaction parsing",
      zh: "BLAKE2b-256 地址派生与官方 Block Protocol BCS 解析",
    },
    hosts: "Sui Ledger-compatible hosts",
  },
  {
    name: "NEAR",
    symbol: "NEAR",
    channels: "BLE (Nano X)",
    protocol: "CLA 0x80 (02/04/06)",
    capabilities: {
      en: "Rust module address derivation & transaction signing",
      zh: "独立 Rust 模块地址派生与交易签名",
    },
    hosts: "Ledger-compatible NEAR hosts",
  },
  {
    name: "TON",
    symbol: "TON",
    channels: "BLE (Nano X)",
    protocol: "CLA 0xE0 (03/04/05/06)",
    capabilities: {
      en: "Rust module address derivation & transaction signing",
      zh: "独立 Rust 模块地址派生与交易签名",
    },
    hosts: "Ledger-compatible TON hosts",
  },
];

export function OpenLedgerLandingPage() {
  const { locale } = useOpenLedgerLocale();
  const isEn = locale === "en";

  const features = [
    {
      icon: Radio,
      title: isEn ? "Dual-Protocol Cold Signer" : "双协议冷签名通道",
      desc: isEn
        ? "Pairs over Bluetooth as a Ledger Nano X-compatible device, or stays 100% air-gapped using Keystone BC-UR animated QR codes."
        : "支持 BLE 兼容 Ledger Nano X 连接主流宿主，也可完全关闭蓝牙，通过 Keystone BC-UR 动态二维码进行纯物理空口签名。",
    },
    {
      icon: Cpu,
      title: isEn ? "7-Chain Rust / WASM L2 Engine" : "7 链独立 Rust / WASM L2 沙箱",
      desc: isEn
        ? "Every chain runs in its own Rust module behind a unified ChainHost boundary. Session seeds live in Rust Zeroizing memory — never in Dart plaintext."
        : "7 条链各自封装在独立 Rust 模块中运行于统一 ChainHost 边界之后；会话密钥仅托管在 Rust Zeroizing 内存，绝不常驻 Dart 明文层。",
    },
    {
      icon: Monitor,
      title: isEn ? "Zero-Key Safe v1.5.0 Custody" : "严格零私钥桌面多签协调台",
      desc: isEn
        ? "Desktop console for family offices & teams. Orchestrates Safe v1.5.0 proposals and serverless offline co-signing bundles without ever touching a private key."
        : "面向团队与家办的桌面协调台（open-ledger-custody）：Safe v1.5.0 提案构造、无服务器离线协签包与执行编排，严格不接触任何私钥。",
    },
    {
      icon: EyeOff,
      title: isEn ? "Stand-in Wallet & Disguise" : "马甲钱包与图标伪装",
      desc: isEn
        ? "Distinct 6-digit PINs unlock isolated decoy layers with identical UI behavior, paired with optional Android calculator icon disguise."
        : "不同 6 位 PIN 解锁完全隔离的马甲会话，主金库不可见、不可枚举；Android 端支持桌面图标伪装为标准计算器。",
    },
    {
      icon: KeyRound,
      title: isEn ? "Enigma Deterministic Phrase" : "Enigma 暗语确定性钱包",
      desc: isEn
        ? "Deterministically derive a standard 24-word English BIP-39 mnemonic from a secret phrase + key, independently verifiable in our browser tool."
        : "基于冻结参数由暗语与密钥确定性派生 24 词英文助记词，可随时在本站纯前端 Enigma 工具中离线复现与校验。",
    },
    {
      icon: ShieldCheck,
      title: isEn ? "Local Clear-Signing" : "设备端独立解析与明签",
      desc: isEn
        ? "The phone independently parses SafeTx EIP-712, BTC PSBTv2, and Sui BCS payloads. Unrecognized blind-sign data is flagged Critical or rejected."
        : "手机端独立复算 SafeTx EIP-712、BTC PSBTv2、Sui BCS 等原始载荷并展示结构化审阅；不可识别的盲签显式标高危或直接拒绝。",
    },
  ];

  const invariants = isEn
    ? [
        "Secrets never leave the device over BLE, QR responses, files, or clipboard.",
        "Mnemonics & passphrases encrypted at rest with ChaCha20-Poly1305 + PBKDF2-HMAC-SHA256 (100k rounds) backed by OS Keystore / Keychain.",
        "5 consecutive wrong PIN attempts permanently lock and require full reset.",
        "Automatic 5-minute idle lock (foreground sliding window & background) halts BLE advertising and zeroes session memory.",
        "Desktop Custody console is strictly zero-key and verifies on-chain Safe owners & ecrecover signatures locally.",
      ]
    : [
        "助记词、seed 与私钥绝不经 BLE、QR 响应、文件或剪贴板外发。",
        "静态加密采用 PBKDF2-HMAC-SHA256（10 万轮 + 设备盐）+ ChaCha20-Poly1305，依托 OS Keystore / Keychain 落盘。",
        "全层级共享单一 PIN 计数器，连续 5 次输错永久锁定，仅可销毁重置。",
        "前后台 5 分钟自动锁定、停止 BLE 广播并清零 Rust 会话密钥与历史内存。",
        "桌面 Custody 严格零私钥，签名前验身链上 owner，导入离线包本地复算 safeTxHash 并逐条 ecrecover 验签。",
      ];

  return (
    <div className="relative">
      {/* Subtle emerald atmospheric gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.14),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.18),transparent_65%)]"
      />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <Shield className="size-3.5" />
            {isEn
              ? "Open-Source Dual-End Self-Custody Infrastructure"
              : "开源双端自托管签名与多签协签基建"}
          </div>

          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            {isEn
              ? "Turn a spare phone into a dual-protocol cold signer."
              : "把闲置手机变成双协议冷签名器。"}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {isEn
              ? "OpenLedger combines an open-source mobile cold signer (Ledger Nano X BLE + Keystone BC-UR QR, 7 Rust chain modules) with a strictly zero-key desktop console for Safe v1.5.0 multisig & EOA clear-signing."
              : "OpenLedger 将开源手机冷签名器（兼容 Ledger Nano X BLE 与 Keystone BC-UR 二维码，7 链 Rust 沙箱）与严格零私钥的桌面多签协调台结合，为 Safe v1.5.0 多签与 EOA 提供本地独立解析与明签确认。"}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/openledger/docs"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              <BookOpen className="size-4" />
              {isEn ? "Read Documentation" : "阅读文档"}
              <ArrowRight className="size-4" />
            </Link>
            <a
              href="https://github.com/blockchain-dev-tools/open-ledger-app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
            >
              <Github className="size-4" />
              {isEn ? "View on GitHub" : "查看开源仓库"}
            </a>
            <Link
              href="/wallet/mnemonic-generator-v2"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <KeyRound className="size-4" />
              {isEn ? "Enigma Phrase Tool" : "Enigma 暗语工具"}
            </Link>
          </div>
        </div>

        {/* Key metrics strip */}
        <div className="mt-14 grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card/70 p-6 backdrop-blur sm:grid-cols-4">
          <div className="text-center">
            <div className="text-2xl font-semibold tracking-tight sm:text-3xl">
              7 Chains
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {isEn ? "Rust / WASM L2 Modules" : "独立 Rust / WASM 模块"}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold tracking-tight sm:text-3xl">
              BLE + QR
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {isEn ? "Nano X & Keystone BC-UR" : "Nano X 与 Keystone 双通道"}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold tracking-tight sm:text-3xl">
              0 Keys
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {isEn ? "In Desktop Custody Console" : "桌面协调台严格零私钥"}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold tracking-tight sm:text-3xl">
              100% OSS
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {isEn ? "Auditable & Self-Buildable" : "源码透明 · 可自行编译"}
            </div>
          </div>
        </div>
      </section>

      {/* Dual-End Trust Architecture */}
      <section
        id="architecture"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6"
      >
        <div className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            {isEn ? "Architecture" : "双端信任模型"}
          </div>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {isEn
              ? "Zero-trust hosts. One isolated root of trust."
              : "宿主零信任，设备为唯一信任根。"}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {isEn
              ? "Whether you sign from MetaMask, OKX, Sparrow, or our own desktop Custody console, the host is always treated as untrusted. The phone independently parses every transaction and verifies digests before asking for approval."
              : "无论发起方是 MetaMask、OKX、Sparrow，还是自有桌面端 open-ledger-custody，均被视为不可信输入。手机端独立解析原始字节并复算哈希，确认无误后才释放签名。"}
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Untrusted Host */}
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex size-10 items-center justify-center rounded-lg bg-muted text-foreground">
                <Monitor className="size-5" />
              </div>
              <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                {isEn ? "Untrusted Layer" : "不可信编排层"}
              </span>
            </div>
            <h3 className="font-semibold">
              {isEn ? "Host Wallets & Custody Desktop" : "第三方宿主与桌面 Custody"}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {isEn
                ? "OKX, MetaMask, Rabby, Sparrow, Ledger Live, or open-ledger-custody (Safe v1.5.0 & EOA). Handles RPC, watch-only balances, proposal drafting, and broadcasting — zero private keys."
                : "OKX / MetaMask / Rabby / Sparrow / Ledger Live 或自有桌面端 open-ledger-custody。负责 RPC、资产台账、Safe 提案构造与广播，严格零私钥。"}
            </p>
          </div>

          {/* Transport Bridge */}
          <div className="flex flex-col justify-center rounded-xl border border-dashed border-emerald-500/40 bg-emerald-500/[0.04] p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  <Radio className="size-4" />
                </div>
                <div>
                  <div className="text-sm font-medium">
                    BLE GATT (Ledger Nano X)
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {isEn
                      ? "Standard APDU framing over Nano X UUIDs — works out-of-the-box with major wallets."
                      : "标准 Nano X UUID 与 APDU 分帧，主流钱包免驱动即连。"}
                  </p>
                </div>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  <QrCode className="size-4" />
                </div>
                <div>
                  <div className="text-sm font-medium">
                    Keystone BC-UR QR (Air-Gapped)
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {isEn
                      ? "Strict dCBOR animated QR exchange — keep Bluetooth and Wi-Fi completely off."
                      : "严格 dCBOR 动态二维码交互，蓝牙与网络可全程物理关闭。"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Root of Trust */}
          <div className="rounded-xl border border-emerald-500/35 bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950">
                <Smartphone className="size-5" />
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                {isEn ? "Root of Trust" : "唯一信任根"}
              </span>
            </div>
            <h3 className="font-semibold">
              {isEn ? "OpenLedger Cold Signer" : "OpenLedger 手机冷签名器"}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {isEn
                ? "Rust ChainHost (Native / WASM L2) + HostKeyService (Zeroizing). Parses raw bytes, renders ReviewDocument on-device, and releases signatures only after explicit approval."
                : "Rust ChainHost（Native / WASM L2）+ HostKeyService（Zeroizing 内存）。独立解析原始载荷、屏幕明签审阅，人工批准后才释放签名。"}
            </p>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            {isEn ? "Capabilities" : "核心能力"}
          </div>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {isEn
              ? "Built for real multi-chain self-custody"
              : "为真实多链自托管与多签协作而生"}
          </h2>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-xl border border-border bg-card p-6"
              >
                <div className="mb-4 flex size-10 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground">
                  <Icon className="size-5" />
                </div>
                <h3 className="font-semibold tracking-tight">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Supported Chains Matrix */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              {isEn ? "Chain Matrix" : "多链兼容矩阵"}
            </div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              {isEn ? "7 Independent Rust Chain Modules" : "7 链原生 Rust 签名模块"}
            </h2>
          </div>
          <Link
            href="/openledger/docs/supported-chains"
            className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
          >
            {isEn ? "Protocol details" : "查看协议细节"}
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">
                  {isEn ? "Chain" : "链"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isEn ? "Channel" : "通道"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isEn ? "Protocol" : "协议口径"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isEn ? "Signing Capabilities" : "核心签名与明签能力"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {CHAINS.map((c) => (
                <tr key={c.symbol} className="hover:bg-muted/20">
                  <td className="whitespace-nowrap px-4 py-3.5 font-medium">
                    {c.name}{" "}
                    <span className="ml-1 font-mono text-xs text-muted-foreground">
                      {c.symbol}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                    {c.channels}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-muted-foreground">
                    {c.protocol}
                  </td>
                  <td className="px-4 py-3.5 text-muted-foreground">
                    {isEn ? c.capabilities.en : c.capabilities.zh}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Honest Security Model */}
      <section id="security" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-span-3">
            <div className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <Lock className="size-3.5" />
              {isEn ? "Security Invariants" : "架构级安全不变量"}
            </div>
            <h2 className="text-2xl font-semibold tracking-tight">
              {isEn
                ? "Enforced by architecture, verified by tests."
                : "写进契约、由架构与自动化测试强制保障。"}
            </h2>
            <ul className="mt-6 space-y-3.5 text-sm leading-relaxed text-muted-foreground">
              {invariants.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <Link
                href="/openledger/docs/security-invariants"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:underline"
              >
                {isEn
                  ? "Read full security invariants"
                  : "阅读完整安全不变量清单"}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] p-6 sm:p-8 lg:col-span-2">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                <AlertTriangle className="size-3.5" />
                {isEn ? "Honest Security Boundaries" : "诚实的安全边界"}
              </div>
              <h3 className="text-xl font-semibold tracking-tight">
                {isEn
                  ? "A spare phone is not a dedicated Secure Element."
                  : "通用手机 ≠ 专用安全芯片。"}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {isEn
                  ? "Protocol compatibility with Ledger Nano X and Keystone does not replicate the physical tamper-resistance of a dedicated Secure Element chip. Until independent third-party audits are completed, we recommend deploying OpenLedger as a 1-of-N Safe multisig co-signer (zero single-point failure) or for risk-isolated vaults."
                  : "兼容 Ledger Nano X 与 Keystone 协议并不等价于独立硬件钱包的物理防篡改边界。在第三方独立安全审计完成前，建议优先将 OpenLedger 用于 Safe 1-of-N 零单点风险协签，或按资金分层做风险隔离。"}
              </p>
            </div>
            <div className="mt-6 rounded-lg border border-amber-500/20 bg-background/70 p-3.5 text-xs leading-relaxed text-muted-foreground">
              <strong className="font-medium text-foreground">
                {isEn ? "Platform status: " : "平台现状："}
              </strong>
              {isEn
                ? "Android is E2E verified on physical hardware across all 7 chains. iOS is currently an experimental scaffold (unsigned CI IPA) pending full device QA."
                : "Android 已完成 7 链真机 E2E 验证；iOS 目前为实验性脚手架（含 CI 未签名 IPA），尚未完成端到端真机产品验证。"}
            </div>
          </div>
        </div>
      </section>

      {/* Open-Source Repositories CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
        <div className="rounded-2xl border border-border bg-muted/30 p-6 sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Layers className="size-3.5" />
                {isEn ? "Open-Source Ecosystem" : "开源生态仓库"}
              </div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                {isEn
                  ? "Inspect every line. Build from source."
                  : "每一行代码公开可审，支持完全自行编译。"}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {isEn
                  ? "Explore the mobile cold signer, deterministic Enigma phrase SDK, and documentation — or jump straight into the web utilities."
                  : "查看手机冷签名器、Enigma 暗语派生库与完整技术文档，或直接使用本站的离线密码学工具。"}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="https://github.com/blockchain-dev-tools/open-ledger-app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                <Github className="size-4" />
                open-ledger-app
              </a>
              <a
                href="https://github.com/blockchain-dev-tools/open-ledger-secret-phrase-wallet-manager"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
              >
                <Github className="size-4" />
                enigma-wallet-manager
              </a>
              <Link
                href="/openledger/docs/quick-start"
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
              >
                {isEn ? "Quick Start Guide" : "快速上手指南"}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
