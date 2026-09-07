import type { Metadata } from 'next';
import MnemonicGeneratorV2 from '@/components/features/wallet/MnemonicGeneratorV2';

export const metadata: Metadata = {
  title: 'Mnemonic Generator V2 — Enigma (谜语) Deterministic Wallet',
  description:
    'Derive a deterministic 24-word English BIP-39 mnemonic and 5-chain addresses from a riddle text — byte-compatible with the Iron Vault hardware wallet.',
};

export default function Page() {
  return (
    <div className="flex flex-col items-center justify-items-center">
      <article className="w-full flex flex-col items-start">
        <MnemonicGeneratorV2 />
      </article>
    </div>
  );
}
