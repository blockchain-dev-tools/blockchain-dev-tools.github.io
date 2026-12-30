# Agent Guidelines

This repository (`blockchain-dev-tools.github.io`) is the public GitHub Pages site for **Blockchain Dev Tools** and the official web home for **OpenLedger** under `/openledger`.

## Architecture & Route Groups

- `src/app/layout.tsx`: Pure root shell (fonts, `ThemeProvider`, `Toaster`). Do not couple the tools sidebar here.
- `src/app/(portal)/`: Organization portal homepage (`/`) highlighting OpenLedger and linking to all client-side tools.
- `src/app/(tools)/`: Client-side developer tools (`/evm/*`, `/sol/*`, `/sui/*`, `/tron/*`, `/wallet/*`) wrapped in the sidebar layout (`AppSidebar` + `SiteHeader`).
- `src/app/openledger/`: Standalone OpenLedger product website (`/openledger`) and bilingual docs (`/openledger/docs/*`) with its own header, footer, and EN/ZH toggle.

## Hard Rules

- **Static export only**: The site deploys to GitHub Pages via `output: "export"`. Every dynamic route must define `generateStaticParams()`. Do not introduce server-only runtime dependencies or API routes.
- **Zero server-side key handling**: All wallet, Enigma phrase, and cryptographic utilities must execute 100% client-side in the browser.
- **Product truth alignment**: OpenLedger positioning, chain coverage, and security invariants must stay aligned with `openledger-mono/product/contract.md`. Never overclaim Secure Element equivalence.
- **Verify before finishing**: Run `pnpm build` (produces `./out`) and `npx tsc --noEmit` from this repository root.
