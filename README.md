# Blockchain Dev Tools · Open Ledger Web Portal & Tools

**Open Ledger 统一公开官网与 Web 开发者工具承载仓**（Next.js 16 App Router + 静态导出，部署于 GitHub Pages）。

## 定位与演进路线

本仓库当前承载多链开发者常用工具与 **Open Ledger 暗语（Secret Phrase / Enigma）离线助记词派生工具**，并预留为 Open Ledger 统一公开站点的承载仓，后续将分批承接产品门户、技术文档与硬件协议调试器迁移（见 Open Ledger 工作区 Phase 3 规划）。

## 当前功能模块

### 1. 暗语确定性钱包工具（对齐 D-019）

- 路由：`/wallet/mnemonic-generator`（`/wallet/mnemonic-generator-v2` 保持同源兼容不 404）
- **算法真源**：与 Open Ledger 设备端 Rust 实现 `crates/open-ledger-biz/src/enigma.rs` 及私钥导出规范 `export.rs`（ADR-011 §3）逐字节一致：
  - 支持全部 10 种 BIP-39 词表（CJK 逐字切分、非 CJK 按空白切分并小写）；
  - 冻结参数：`MAX_ENIGMA_CAP = 1024` 字符、`MAX_INDICES = 1024` 命中词上限、索引固定 2 字节 u16 大端拼接、`keccak256` 双重哈希、固定输出 24 词英文助记词；
  - 实时展示词表命中数（0 命中显式预警）与密钥强度估算；
  - 支持 5 条链（Ethereum、Solana、Bitcoin P2WPKH、Tron、Sui）× 5 个账户地址与各链原生可导入格式私钥（`0x hex`、`WIF`、`base58 · 64B`、`hex`、`bech32`）；
  - **纯客户端离线计算**：无网络请求、无本地持久化、无密钥日志输出。

### 2. 多链开发者工具

- **EVM**：ABI Decoder (`/evm/abi-decoder`)、Transaction Decoder (`/evm/tx-decoder`)、Signature Recover (`/evm/recover`)、Private Key to Address (`/evm/privatekey-to-address`)、RPC Caller (`/evm/rpc-caller`)
- **Solana**：Transaction Decoder (`/sol/tx-decoder`)、RPC Caller (`/sol/rpc-caller`)
- **Tron / Sui**：RPC Caller (`/tron/rpc-caller`、`/sui/rpc-caller`)

## 目录结构

```text
src/
  app/
    (home)/              站点首页（后续承接 Open Ledger 产品门户）
    wallet/              暗语确定性钱包工具（D-019 统一实现）
    evm/ sol/ tron/ sui/ 多链开发者调试工具
  components/
    features/wallet/     暗语输入、强度评估、助记词与五链账户展示组件
    features/evm|sol/    链上解码与验签组件
    layout/ ui/          布局与基础 UI 组件
  lib/
    enigma.ts            D-019 暗语派生与五链导出核心（与 Rust 真源字节级一致）
    enigma.test.ts       设备真源标准向量自动化单测（≤16 / >16 / >48 / 1024 / CJK）
    strength.ts          密码强度启发式评估
```

## 本地开发与验证

```bash
pnpm install
pnpm test    # 运行 D-019 设备真源向量对齐与强度单测
pnpm dev     # 启动本地开发服务
pnpm build   # TypeScript 校验并静态导出到 out/
```

## 安全与协议约束

- **禁止原地改动暗语算法参数**：所有派生规则以 Open Ledger 决策 `D-019` 及 `open-ledger-app` 的 `enigma.rs` 为唯一真源；详见 [AGENTS.md](AGENTS.md)。
- **禁止日志打印敏感信息**：全仓不得打印 `salt`、`mnemonic`、`seed`、`privateKey`。
