import type { Metadata } from "next";
import { OpenLedgerLocaleProvider } from "@/components/openledger/locale-context";
import { OpenLedgerShell } from "@/components/openledger/openledger-shell";

export const metadata: Metadata = {
  title: {
    default: "OpenLedger — Open-Source Cold Signer & Multisig Custody",
    template: "%s | OpenLedger",
  },
  description:
    "Turn a spare Android/iOS phone into a Ledger Nano X BLE + Keystone QR dual-protocol cold signer, paired with a strictly zero-key desktop Safe multisig custody console.",
};

export default function OpenLedgerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <OpenLedgerLocaleProvider>
      <OpenLedgerShell>{children}</OpenLedgerShell>
    </OpenLedgerLocaleProvider>
  );
}
