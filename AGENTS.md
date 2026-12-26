# AGENTS.md

本仓是 **Open Ledger 的统一公开官网与 Web 工具承载仓**（Next.js App Router + 静态导出，部署于 GitHub Pages）。

## 1. 仓库定位与目录规划

本仓整合面向开发者与终端用户的纯前端静态 Web 能力，按路由分区演进：

- **当前已承载（Web 工具层）**：
  - `src/app/wallet/` — **暗语（Secret Phrase / Enigma）确定性助记词与五链派生工具**（`/wallet/mnemonic-generator` 与兼容入口 `/wallet/mnemonic-generator-v2` 均统一为 D-019 合规实现）；
  - `src/app/evm/` — EVM ABI 解码、交易解码、签名恢复、私钥转地址、RPC 调用；
  - `src/app/sol/`、`src/app/tron/`、`src/app/sui/` — 多链交易解码与 RPC 调试工具；
  - `src/lib/enigma.ts`、`src/lib/strength.ts` — 暗语派生核心与密码强度评估（纯客户端离线计算）。
- **后续迁移预留（Phase 3，由工作区 `T-043` 推进）**：
  - 将分批承接 `repos/open-ledger-website` 的产品门户首页、多语言技术文档（MDX）与硬件/BLE APDU 协议调试器；
  - 现有 `/wallet/*`、`/evm/*`、`/sol/*`、`/tron/*`、`/sui/*` 路由保持向后兼容，不破坏已有外部链接。

## 2. 不可违背的红线

1. **D-019 暗语派生参数冻结，严禁自行分叉。**
   - 算法唯一真源是设备端 Rust：`repos/open-ledger-app/crates/open-ledger-biz/src/enigma.rs`（以及导出编码 `export.rs` / ADR-011 §3）。
   - 冻结契约：`MAX_INDICES = 1024`、`MAX_ENIGMA_CAP = 1024`、CJK（简中/繁中/日文）逐非空白 Unicode 字符切分、非 CJK 按空白切分并转小写、索引固定 u16 大端 2 字节拼接（变长无填充）、`keccak256` 双重混合哈希（空盐省略盐哈希）、**固定输出 24 词英文 BIP-39 助记词**。
   - 严禁在本仓原地修改上述任何常量或切分/编码规则；改动算法前必须先在工作区立 ADR 并与设备端同步。
   - UI 必须展示词表命中数（`matchCount`），0 命中时明确警示「此暗语不贡献熵」。
   - 任何涉及 `src/lib/enigma.ts` 的改动必须全绿通过 `pnpm test` 中的设备真源标准向量（覆盖 `≤16`、`>16`、`>48`、`1024` 上限及中/英/日词表边界）。
2. **严禁密钥日志泄露与网络外发。**
   - 全仓禁止通过控制台日志（`console`）打印 `salt`、`riddle`、`entropy`、`mnemonic`、`seed` 或 `privateKey`。
   - 钱包/暗语派生页面必须 **100% 纯客户端离线计算**，不得向任何后端或第三方发送输入与派生结果，不得写入 `localStorage` / `sessionStorage` / Cookie。
   - 私钥默认掩码，仅在用户显式点击后显示。
3. **静态导出兼容。**
   - `next.config.ts` 启用 `output: 'export'`（GitHub Pages 静态部署），严禁引入依赖 Node 服务端运行时的 Route Handler 或 SSR-only 逻辑。

## 3. 常用命令

```bash
pnpm install     # 安装依赖
pnpm test        # 运行暗语 D-019 设备真源向量对齐与强度单测
pnpm build       # Next.js TypeScript 校验 + 静态导出至 out/
pnpm dev         # 本地开发服务器
pnpm lint        # ESLint 检查
```

## 4. Git 与提交身份守卫

- 本仓是**独立 Git 仓库**（与 `openledger-mono` 父仓及其他子仓互不跟踪），所有 git 命令须在本仓根目录执行。
- 显式 `git add <files>`，禁止 `git add .`。
- 提交前必须清除 Agent 环境注入的 committer 变量，保持 author/committer 与本仓 `.git/config` 一致：
  ```bash
  env -u GIT_COMMITTER_NAME -u GIT_COMMITTER_EMAIL git commit -m "..."
  ```
- 不提交 `node_modules/`、`.next/`、`out/`、`tsconfig.tsbuildinfo`。
