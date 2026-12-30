export interface DocSectionBlock {
  heading: { en: string; zh: string };
  paragraphs?: { en: string[]; zh: string[] };
  bullets?: { en: string[]; zh: string[] };
  code?: {
    label?: string;
    content: string;
  };
  callout?: {
    tone: "info" | "warning";
    en: string;
    zh: string;
  };
}

export interface OpenLedgerDoc {
  slug: string;
  group: { en: string; zh: string };
  title: { en: string; zh: string };
  summary: { en: string; zh: string };
  sections: DocSectionBlock[];
}

export const OPENLEDGER_DOCS: OpenLedgerDoc[] = [
  {
    slug: "introduction",
    group: { en: "Getting Started", zh: "快速开始" },
    title: { en: "Introduction", zh: "产品简介" },
    summary: {
      en: "What OpenLedger is, how the dual-end architecture works, and what it intentionally does not do.",
      zh: "OpenLedger 的产品定位、双端架构分工，以及明确的非目标边界。",
    },
    sections: [
      {
        heading: { en: "What is OpenLedger?", zh: "什么是 OpenLedger？" },
        paragraphs: {
          en: [
            "OpenLedger is an open-source, dual-end self-custody signing and multisig coordination stack. It turns a spare Android or iOS smartphone into a dual-protocol cold signer (Ledger Nano X-compatible BLE + Keystone BC-UR QR), paired with a strictly zero-key desktop multisig console (open-ledger-custody) for Safe and EOA workflows.",
            "Every transaction payload is independently parsed and verified inside the device's Rust / WASM L2 chain modules before clear-signing confirmation is shown on screen.",
          ],
          zh: [
            "OpenLedger 是一套开源双端自托管签名与多签协签基建：把一台闲置的 Android / iOS 手机变成双协议冷签名器（BLE 兼容 Ledger Nano X，QR 兼容 Keystone BC-UR），并配以严格零私钥的桌面多签协调台（open-ledger-custody），面向 Safe 多签与 EOA 提供本地独立解析与明签确认。",
            "所有待签名载荷均由设备端独立的 Rust / WASM L2 链模块本地解析复算，并在手机屏幕上展示结构化明签内容后，由用户人工批准释放签名。",
          ],
        },
      },
      {
        heading: { en: "Two Complementary Components", zh: "双端职责分工" },
        bullets: {
          en: [
            "open-ledger-app (Cold Signer / Root of Trust): Holds encrypted mnemonics, manages unlocked session keys in Rust Zeroizing memory, runs 7 independent chain modules, and outputs only addresses, public keys/xpubs, and user-approved signatures.",
            "open-ledger-custody (Desktop Coordinator / Untrusted Orchestrator): Manages multi-chain watch-only portfolios, Safe v1.5.0 deployment & proposals, offline co-signing bundles, and transaction execution. Strictly zero-key — never touches mnemonics, seeds, or private keys.",
            "blockchain-dev-tools.github.io (Public Web Suite): Hosts this documentation and offline-capable cryptographic utilities such as the Enigma deterministic phrase generator, keeping key derivation tools cleanly separated from Custody.",
          ],
          zh: [
            "open-ledger-app（设备端冷签名器 · 信任根）：持钥并加密落盘，解锁期在 Rust Zeroizing 内存托管会话密钥，运行 7 链独立沙箱模块，仅对外输出地址、公钥/xpub 与经人工确认的签名。",
            "open-ledger-custody（桌面多签协调台 · 不可信编排层）：提供资产台账、Safe v1.5.0 部署回读、提案构造、离线协签包与执行编排。严格零私钥，不接触、不派生、不存储任何助记词或私钥。",
            "blockchain-dev-tools.github.io（公开 Web 工具站）：承载 OpenLedger 官网、文档及 Enigma 暗语助记词等纯前端密码学工具，与 Custody 保持严格隔离。",
          ],
        },
      },
      {
        heading: { en: "Explicit Non-Goals", zh: "明确的非目标边界" },
        bullets: {
          en: [
            "The mobile device is not a hot wallet: no balance queries, no market prices, no RPC broadcasting, and no USB transport.",
            "Custody is not a hot wallet or centralized relayer: it never holds private keys and coordinates remote Safe co-signing via serverless offline proposal bundles.",
            "A general-purpose phone is not a dedicated Secure Element chip. Until independent third-party security audits are completed, prioritize Safe 1-of-N co-signing or risk-isolated tiers.",
          ],
          zh: [
            "设备端不做热钱包：无余额查询、无行情、无交易广播、不做 USB 传输。",
            "Custody 不做热钱包或中心化中继：绝不持私钥，异地协签通过无服务器离线提案包完成。",
            "通用手机不等价于专用安全芯片（Secure Element）。在第三方独立安全审计完成前，建议优先用于 Safe 1-of-N 零单点风险协签或风险隔离场景。",
          ],
        },
      },
    ],
  },
  {
    slug: "quick-start",
    group: { en: "Getting Started", zh: "快速开始" },
    title: { en: "Quick Start", zh: "快速上手" },
    summary: {
      en: "Initialize your spare phone as a cold signer and pair it with MetaMask, OKX, Rabby, Sparrow, or OpenLedger Custody.",
      zh: "将闲置手机初始化为冷签名器，并连接 MetaMask、OKX、Rabby、Sparrow 或 OpenLedger Custody。",
    },
    sections: [
      {
        heading: { en: "1. Prepare a Dedicated Spare Phone", zh: "1. 准备一台专用闲置手机" },
        bullets: {
          en: [
            "Factory-reset an Android device (iOS is currently an experimental scaffold with unsigned CI IPA).",
            "Install OpenLedger from verified GitHub Releases or build directly from source (Flutter + Rust).",
            "Keep the device offline (Airplane Mode on; enable Bluetooth only when signing over BLE, or keep fully air-gapped for Keystone QR).",
          ],
          zh: [
            "准备一台恢复出厂设置的 Android 闲置手机（iOS 目前为实验性脚手架，尚未完成端到端真机产品验证）。",
            "从 GitHub Releases 安装校验后的 APK，或直接从源码编译（Flutter + Rust）。",
            "保持设备断网（开启飞行模式；走 BLE 时仅开启蓝牙，走 Keystone QR 时可保持完全物理空口）。",
          ],
        },
      },
      {
        heading: { en: "2. Create or Import a Vault", zh: "2. 创建或导入金库" },
        bullets: {
          en: [
            "Entropy Mode: Collect 200 touch points -> SHA-256 -> 12-word BIP-39 mnemonic with optional passphrase.",
            "Enigma Deterministic Mode: Derive a 24-word English BIP-39 mnemonic deterministically from a secret phrase + key (verifiable with the web Enigma tool).",
            "Import Mode: Enter or scan an existing 12/24-word BIP-39 phrase, then set your 6-digit device PIN.",
          ],
          zh: [
            "熵创建模式：采集 200 个触摸点 → SHA-256 → 12 词 BIP-39 助记词（支持可选 passphrase）。",
            "Enigma 暗语模式：通过暗语 + 密钥确定性生成 24 词英文助记词（可在公开 Web 暗语工具独立复现验证）。",
            "导入模式：输入或扫码导入已有 12/24 词助记词，随后设置 6 位设备 PIN。",
          ],
        },
      },
      {
        heading: { en: "3. Connect & Clear-Sign", zh: "3. 连接宿主并明签确认" },
        paragraphs: {
          en: [
            "For BLE: Enable the BLE signer toggle in OpenLedger, then select 'Connect Ledger (Bluetooth)' in OKX Wallet, MetaMask, Rabby, Sparrow, Ledger Live, or OpenLedger Custody.",
            "For QR (Air-Gapped): Tap the Keystone QR floating button to export your account QR to MetaMask / OKX / Rabby, then scan unsigned UR requests and display the signed response QR.",
          ],
          zh: [
            "BLE 通道：在 OpenLedger 中开启 BLE 广播，在 OKX Wallet、MetaMask、Rabby、Sparrow、Ledger Live 或 OpenLedger Custody 中选择「连接 Ledger 蓝牙硬件钱包」。",
            "QR 空口通道：点击 Keystone QR 入口导出账户二维码供 MetaMask / OKX / Rabby 导入，签名时扫码审阅并回显签名二维码。",
          ],
        },
      },
    ],
  },
  {
    slug: "architecture",
    group: { en: "Architecture & Security", zh: "架构与安全" },
    title: { en: "Dual-End Trust Architecture", zh: "双端信任架构" },
    summary: {
      en: "How OpenLedger separates untrusted host orchestration from the Rust / WASM L2 signing root of trust.",
      zh: "OpenLedger 如何将不可信宿主编排层与设备端 Rust / WASM L2 签名信任根彻底解耦。",
    },
    sections: [
      {
        heading: { en: "Zero-Trust Host Boundary", zh: "宿主零信任边界" },
        code: {
          label: "Trust Model",
          content: `Host Wallets (OKX / MetaMask / Rabby / Sparrow / Ledger Live)
or OpenLedger Custody Desktop (Strictly Zero-Key, Safe v1.5.0 / EOA)
        │                                  │
        │ BLE GATT (Nano X UUID)           │ QR (Keystone BC-UR)
        ▼                                  ▼
┌────────────────────────────────────────────────────────────────┐
│  OpenLedger Device (open-ledger-app — Sole Root of Trust)      │
│  • Rust ChainHost (Native / WASM L2 Sandbox) + HostKeyService  │
│  • Read-only queries (version/address/xpub) -> direct reply    │
│  • Sign requests -> local parse -> ReviewDocument -> approve   │
└────────────────────────────────────────────────────────────────┘`,
        },
        paragraphs: {
          en: [
            "Every host wallet, BLE peer, QR payload, and even OpenLedger's own desktop Custody console is treated as untrusted input. The phone independently parses raw bytes, recomputes digests (such as SafeTx EIP-712 V1, BTC PSBTv2, and Sui BCS), and renders a strongly-typed ReviewDocument.",
          ],
          zh: [
            "任何第三方宿主钱包、BLE 对端、QR 载荷，甚至自有桌面端 open-ledger-custody 均被视为不可信输入源。设备端必须独立解析原始字节、复算哈希（如 SafeTx EIP-712 V1、BTC PSBTv2、Sui BCS），并生成强类型 ReviewDocument 交由用户审阅。",
          ],
        },
      },
      {
        heading: { en: "Modular Chain Host (Rust / WASM L2)", zh: "模块化链宿主（Rust / WASM L2）" },
        bullets: {
          en: [
            "7 isolated chain crates (Bitcoin, Ethereum, Solana, Tron, Sui, NEAR, TON) sit behind a unified ChainHost ABI.",
            "Session seeds and history encryption keys live exclusively inside Rust HostKeyService wrapped in Zeroizing buffers — never residing in Dart plaintext memory.",
            "Raw private key / raw signing C ABI entrypoints have been removed so UI bugs cannot extract secrets.",
          ],
          zh: [
            "7 个独立链模块（Bitcoin、Ethereum、Solana、Tron、Sui、NEAR、TON）运行在统一 ChainHost 边界之后。",
            "解锁期 seed 与历史记录加密密钥仅托管于 Rust HostKeyService（Zeroizing 内存），不常驻 Dart 明文层。",
            "已移除裸私钥与裸签名 C ABI 出口，防止 UI 层缺陷导致密钥泄露。",
          ],
        },
      },
    ],
  },
  {
    slug: "security-invariants",
    group: { en: "Architecture & Security", zh: "架构与安全" },
    title: { en: "Security Model & Invariants", zh: "安全模型与不变量" },
    summary: {
      en: "Hard MUST / MUST NOT guarantees enforced by architecture and automated tests across device and desktop.",
      zh: "由架构与自动化测试强制保障的设备端与桌面端核心安全不变量。",
    },
    sections: [
      {
        heading: { en: "Device-Side Invariants (open-ledger-app)", zh: "设备端不变量（open-ledger-app）" },
        bullets: {
          en: [
            "Mandatory Confirmation (I1): Every signing path (BLE or QR) must pass through Rust ChainHost parsing and explicit user approval. Unrecognized or blind-signing payloads are marked Critical or rejected.",
            "Three-State Closure (I2): Every request ends in exactly one terminal state — Approve (9000), Reject (6985), or 60s Timeout (6400) — releasing pending Rust review state cleanly.",
            "Encrypted at Rest (I4): Mnemonics and passphrases are encrypted with ChaCha20-Poly1305 using PBKDF2-HMAC-SHA256 (100,000 rounds + 16B device salt) backed by Android Keystore / iOS Keychain.",
            "PIN Lockout & Auto-Lock (I7, I8): 5 consecutive wrong PIN attempts permanently wipe/lock the vault. Idle timeout locks automatically after 5 minutes (foreground sliding window or background) and stops BLE advertising.",
            "Controlled Secret Export (I6, I13): Secrets never leave over BLE, QR responses, files, or clipboard. Backup export requires fresh PIN re-verification and renders a local QR that auto-hides in 60 seconds.",
          ],
          zh: [
            "签名必确认（I1）：所有签名入口（BLE / QR）必须经 Rust ChainHost 解析与人工批准；不可识别或盲签载荷显式标 Critical 风险或拒绝。",
            "三态闭环（I2）：每次签名必有唯一终态——批准（9000）、拒绝（6985）或 60 秒超时（6400），并同步释放 Rust 待审阅状态。",
            "静态加密与硬件绑定（I4）：助记词与 passphrase 使用 PBKDF2-HMAC-SHA256（100,000 轮 + 16B 设备盐）派生密钥经 ChaCha20-Poly1305 加密，落盘于 OS Keystore / Keychain。",
            "PIN 尝试上限与自动锁（I7 / I8）：连续 5 次输错 PIN 永久锁定仅可重置；前后台 5 分钟自动锁并停止 BLE 广播。",
            "秘密出口受控（I6 / I13）：秘密绝不经 BLE、QR 响应、文件或剪贴板外发；备份导出必须当场重验 PIN，仅以本地屏幕二维码展示并 60 秒自动隐藏。",
          ],
        },
      },
      {
        heading: { en: "Desktop Console Invariants (open-ledger-custody)", zh: "桌面协调台不变量（open-ledger-custody）" },
        bullets: {
          en: [
            "Strictly Zero-Key (C1): AppData, state.json, frontend state, logs, and toasts contain only addresses, proposals, signatures (r/s/v), and hashes.",
            "Single Hash Source & Deduplicated Threshold (C2): SafeTx hashes are computed solely via computeSafeTxHashes; signatures are sorted by owner address with deduplicated threshold checks.",
            "Pre-Sign Ownership Verification (C3): Before sending a BLE sign request, Custody verifies the connected device's derived address is an on-chain Safe owner (or the target EOA).",
            "Zero-Trust Offline Bundle Verification (C5): Imported offline proposal bundles are locally re-hashed and ecrecover-verified against on-chain owners and nonce before acceptance.",
          ],
          zh: [
            "严格零私钥（C1）：AppData、state.json、前端状态与日志仅允许地址、提案、签名（r/s/v）与哈希，严禁任何助记词/私钥/暗语派生逻辑进入 Custody。",
            "单一哈希与去重阈值（C2）：Safe 哈希唯一来源为 computeSafeTxHashes，签名按 owner 升序拼接，阈值走去重判定。",
            "签名前验身（C3）：发起 BLE 签名前校验设备派生地址确为链上 Safe owner（或目标 EOA），不匹配立即中止。",
            "离线包零信任校验（C5）：导入离线提案包时本地复算 10 字段 safeTxHash 并逐条 ecrecover 验签，核对链上 owners 与 nonce。",
          ],
        },
      },
    ],
  },
  {
    slug: "ble-apdu-protocol",
    group: { en: "Protocols & Chains", zh: "协议与链支持" },
    title: { en: "BLE GATT & APDU Protocol", zh: "BLE 与 APDU 协议" },
    summary: {
      en: "Ledger Nano X BLE GATT service compatibility, MTU framing, and standard APDU namespace discipline.",
      zh: "Ledger Nano X 兼容 BLE GATT 服务、MTU 分帧机制与标准 APDU 命名空间约定。",
    },
    sections: [
      {
        heading: { en: "Nano X GATT Profile", zh: "Nano X GATT 规范" },
        code: {
          label: "BLE UUIDs (Ledger Nano X Compatible)",
          content: `Service UUID:  13d63400-2c97-0004-0000-4c6564676572
Notify  UUID:  13d63400-2c97-0004-0001-4c6564676572
Write   UUID:  13d63400-2c97-0004-0002-4c6564676572`,
        },
        paragraphs: {
          en: [
            "OpenLedger advertises the standard Nano X GATT profile and implements Ledger's BLE framing layer (command tag 0x05, sequence index, length header, and MTU negotiation) so desktop and mobile host wallets recognize it without custom drivers.",
          ],
          zh: [
            "OpenLedger 广播标准 Ledger Nano X GATT 服务并实现完整的 BLE 分帧协议（0x05 帧头、序列号、长度前缀与 MTU 协商），使主流宿主钱包无需额外驱动即可直接识别连接。",
          ],
        },
      },
      {
        heading: { en: "Standard APDU Namespace Discipline", zh: "标准 APDU 命名空间原则" },
        paragraphs: {
          en: [
            "Standard Ledger CLA/INS codes strictly implement official host-compatible semantics (e.g., BTC app-bitcoin-new E1 04 SIGN_PSBT with 0xE000 multi-round client commands, Ethereum E0 02/04/08/0C with EIP-712 V1 streaming, Sui CLA 0x00 Block Protocol). Unsupported or locked commands return standard ISO-7816 status words such as 6D00 or 6985.",
          ],
          zh: [
            "标准命名空间严格只承载官方语义：例如 BTC 对齐官方 app-bitcoin-new（E1 05/00/04 SIGN_PSBT 与 0xE000 多轮反向请求）、ETH 覆盖 E0 02/04/08/0C 与 EIP-712 V1 流式、Sui 对齐官方 CLA 0x00 + Block Protocol。不支持或锁定态严格返回标准状态字（6D00 / 6985）。",
          ],
        },
      },
    ],
  },
  {
    slug: "keystone-qr",
    group: { en: "Protocols & Chains", zh: "协议与链支持" },
    title: { en: "Keystone BC-UR QR Channel", zh: "Keystone 二维码空口通道" },
    summary: {
      en: "Air-gapped signing via Keystone BC-UR animated QR codes for MetaMask, OKX, and Rabby.",
      zh: "通过 Keystone BC-UR 动态二维码实现物理空口签名，兼容 MetaMask、OKX 与 Rabby。",
    },
    sections: [
      {
        heading: { en: "Air-Gapped Dual Protocol", zh: "空口双协议支持" },
        paragraphs: {
          en: [
            "Alongside BLE, OpenLedger embeds a Rust bc-ur codec (open-ledger-ur) wired directly into ChainHost (Wire::Ur). Users can keep Bluetooth completely disabled and exchange account exports and signatures purely via camera and screen QR codes.",
          ],
          zh: [
            "除 BLE 外，OpenLedger 在 Rust 层内置 bc-ur 编解码器（open-ledger-ur）并接入统一的 ChainHost（Wire::Ur）。用户可完全关闭蓝牙，仅靠摄像头扫码与屏幕展示完成账户导出与交易签名。",
          ],
        },
      },
      {
        heading: { en: "QR Input Security Constraints (I15)", zh: "QR 输入安全约束（I15）" },
        bullets: {
          en: [
            "Verifies request address / xfp against the active derived key whenever provided.",
            "Enforces strict dCBOR decoding, text/CBOR payload size limits, request-id deduplication, and 60-second session timeouts.",
            "Locked devices require PIN unlock before releasing any signature; QR responses only ever emit signatures, addresses, or public keys/xpubs.",
          ],
          zh: [
            "载荷携带 address / xfp 时强制校验与当前派生密钥一致。",
            "解码前校验文本与 CBOR 体积上限、严格 dCBOR 解析、request-id 去重与 60 秒超时。",
            "锁定态签名前必经 PIN 解锁；QR 输出仅限签名、地址与公钥/xpub。",
          ],
        },
      },
    ],
  },
  {
    slug: "supported-chains",
    group: { en: "Protocols & Chains", zh: "协议与链支持" },
    title: { en: "Supported Chains", zh: "支持链与签名能力" },
    summary: {
      en: "Coverage matrix across all 7 Rust / WASM L2 chain modules.",
      zh: "7 条链独立 Rust / WASM L2 模块的协议与明签能力一览。",
    },
    sections: [
      {
        heading: { en: "7-Chain Rust Module Coverage", zh: "7 链 Rust 模块能力" },
        bullets: {
          en: [
            "Bitcoin (BTC): Official app-bitcoin-new PSBTv2 (E1 05 / E1 00 / E1 04), P2WPKH, P2SH-P2WPKH, P2PKH, P2TR Taproot, sat/vB fee estimation, RBF & locktime review. Verified against @ledgerhq/hw-app-btc and regtest.",
            "Ethereum & EVM (ETH): Legacy / EIP-2930 / EIP-1559 transactions, EIP-191 personal_sign, EIP-712 V1 streaming typed data with transparent SafeTx clear-signing, plus Keystone BC-UR QR channel.",
            "Solana (SOL): Official E0 04/05/06 configuration, address, and transaction signing.",
            "Tron (TRX): CLA 0xE0 raw protobuf transactions, TRC-10 TransferAssetContract, generic review for unknown contracts with risk grading, TIP-712, and ECDH.",
            "Sui (SUI): Official CLA 0x00 + Block Protocol BCS parsing with BLAKE2b-256 address derivation.",
            "NEAR & TON: Native Rust address derivation and transaction signing modules (NEAR 80 02/04/06, TON E0 03/04/05/06).",
          ],
          zh: [
            "Bitcoin（BTC）：官方 app-bitcoin-new PSBTv2（E1 05 / E1 00 / E1 04），覆盖 P2WPKH / P2SH-P2WPKH / P2PKH / P2TR，审阅展示 sat/vB、RBF 与 locktime，已通过官方 @ledgerhq/hw-app-btc 与 regtest 进块验证。",
            "Ethereum / EVM（ETH）：支持 Legacy / EIP-2930 / EIP-1559 交易、EIP-191 消息、EIP-712 V1 流式与 SafeTx 透明明签，同时支持 Keystone BC-UR 二维码通道。",
            "Solana（SOL）：支持官方 E0 04/05/06 配置查询、地址派生与交易签名。",
            "Tron（TRX）：支持 CLA 0xE0 原始 protobuf 交易、TRC-10 资产转账、未知合约通用审阅与风险分级、TIP-712 与 ECDH。",
            "Sui（SUI）：对齐官方 CLA 0x00 + Block Protocol 解析与 BLAKE2b-256 地址派生。",
            "NEAR & TON：独立 Rust 模块支持地址派生与交易签名（NEAR 80 02/04/06，TON E0 03/04/05/06）。",
          ],
        },
      },
    ],
  },
  {
    slug: "custody-console",
    group: { en: "Multisig & Privacy", zh: "多签与隐私" },
    title: { en: "Zero-Key Custody Console", zh: "零私钥桌面多签协调台" },
    summary: {
      en: "How open-ledger-custody orchestrates Safe v1.5.0 multisig and EOA operations without ever touching a private key.",
      zh: "open-ledger-custody 如何在严格零私钥前提下编排 Safe v1.5.0 多签与 EOA 交易。",
    },
    sections: [
      {
        heading: { en: "Safe v1.5.0 End-to-End Flow", zh: "Safe v1.5.0 端到端协签流程" },
        bullets: {
          en: [
            "Deploy or attach existing Safe v1.5.0 vaults and read on-chain owners, threshold, and nonce directly via RPC.",
            "Draft proposals locally and compute canonical safeTxHash using computeSafeTxHashes.",
            "Connect OpenLedger over BLE: Custody verifies device ownership on-chain, streams EIP-712 V1 frames, and the phone independently renders the SafeTx fields for clear-signing.",
            "For remote signers, export a serverless offline proposal bundle; importing verifies safeTxHash and ecrecover signatures against on-chain owners before assembling sorted signatures for execution.",
          ],
          zh: [
            "直接通过 RPC 部署或挂载已有 Safe v1.5.0 金库，实时回读链上 owners、threshold 与 nonce。",
            "本地构造交易提案，由单一真源函数 computeSafeTxHashes 计算标准 safeTxHash。",
            "通过 BLE 连接 OpenLedger 手机：Custody 先验身确认设备为链上 owner，再发送 EIP-712 V1 流式帧，手机端独立解析 SafeTx 明签确认。",
            "异地协签通过无服务器离线提案包传递，导入时自动复算 safeTxHash 并逐条 ecrecover 验签，达去重阈值后按 owner 升序拼接签名并执行。",
          ],
        },
      },
    ],
  },
  {
    slug: "standin-and-enigma",
    group: { en: "Multisig & Privacy", zh: "多签与隐私" },
    title: { en: "Stand-in Wallet & Enigma", zh: "马甲钱包与暗语派生" },
    summary: {
      en: "Plausible deniability via multi-layer PIN isolation, Android launcher disguise, and deterministic Enigma mnemonics.",
      zh: "通过多层级 PIN 隔离、Android 图标伪装与 Enigma 暗语确定性派生提升物理隐私与抗胁迫能力。",
    },
    sections: [
      {
        heading: { en: "Stand-in Wallet (Plausible Deniability)", zh: "马甲钱包（多层级隔离）" },
        paragraphs: {
          en: [
            "OpenLedger supports nested wallet layers unlocked by distinct 6-digit PINs. Unlocking a decoy layer presents an identical single-layer wallet UI while keeping shallower/main layers completely invisible and inaccessible. Android users can also disguise the launcher icon as a standard calculator.",
          ],
          zh: [
            "OpenLedger 支持通过不同 6 位 PIN 进入不同层级的金库会话。输入马甲 PIN 后呈现与普通单层钱包完全一致的交互界面，主金库完全不可见、不可枚举；Android 端还支持将桌面图标伪装为计算器。",
          ],
        },
      },
      {
        heading: { en: "Enigma Deterministic Secret Phrase", zh: "Enigma 暗语确定性钱包" },
        paragraphs: {
          en: [
            "Instead of writing 24 random words on paper, Enigma deterministically derives a standard 24-word English BIP-39 mnemonic from a memorable secret phrase + key under frozen parameters (D-019). Because the derivation is open and deterministic, you can independently verify or recover your wallet using the client-side Enigma v2 tool hosted right here on Blockchain Dev Tools.",
          ],
          zh: [
            "Enigma 模式基于冻结参数（D-019），通过一段易于记忆的暗语与密钥确定性派生出标准 24 词英文 BIP-39 助记词。由于算法完全公开且确定，你可以随时使用本站提供的纯前端 Enigma v2 工具离线复现校验或独立恢复。",
          ],
        },
        callout: {
          tone: "info",
          en: "Try the compatible client-side generator at /wallet/mnemonic-generator-v2 — all derivation runs strictly inside your browser.",
          zh: "可前往本站 /wallet/mnemonic-generator-v2 体验同源纯前端暗语生成器——所有派生计算仅在浏览器本地完成。",
        },
      },
    ],
  },
];

export function getDocBySlug(slug: string): OpenLedgerDoc | undefined {
  return OPENLEDGER_DOCS.find((doc) => doc.slug === slug);
}
