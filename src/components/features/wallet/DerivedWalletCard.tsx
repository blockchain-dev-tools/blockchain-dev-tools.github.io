import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { KeyRound, ShieldAlert } from 'lucide-react';
import { BIP39_LANGUAGE_LABELS } from '@/lib/enigma';
import type { EnigmaResult } from '@/lib/enigma';
import { MnemonicBox } from './MnemonicBox';
import { ChainAccounts } from './ChainAccounts';

interface DerivedWalletCardProps {
  result: EnigmaResult;
  copiedKey: string | null;
  revealedKeys: Record<string, boolean>;
  onCopy: (key: string, value: string) => void;
  onToggleReveal: (key: string) => void;
}

export function DerivedWalletCard({
  result,
  copiedKey,
  revealedKeys,
  onCopy,
  onToggleReveal,
}: DerivedWalletCardProps) {
  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <KeyRound className="size-5" />
          Derived Wallet
        </CardTitle>
        <CardDescription>
          Wordlist: {BIP39_LANGUAGE_LABELS[result.lang]} · Matched: {result.matchedTokens}/
          {result.maxTokens}
          {result.saltProvided ? ' · Secret key: yes' : ' · Secret key: no'}
          {result.passphraseProvided ? ' · Passphrase: yes' : ''} — deterministic result
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <MnemonicBox
          title="Mnemonic Phrase (English)"
          subtitle="24 words · always English, recoverable in any standard wallet"
          words={result.mnemonic}
          onCopy={() => onCopy('en', result.mnemonic)}
          copied={copiedKey === 'en'}
        />
        <MnemonicBox
          title="简体中文 (display only)"
          subtitle="Same entropy re-encoded with the Simplified Chinese wordlist"
          words={result.mnemonicZh}
          onCopy={() => onCopy('zh', result.mnemonicZh)}
          copied={copiedKey === 'zh'}
        />

        <ChainAccounts
          accounts={result.accounts}
          copiedKey={copiedKey}
          revealedKeys={revealedKeys}
          onCopy={onCopy}
          onToggleReveal={onToggleReveal}
        />

        <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg flex gap-3">
          <ShieldAlert className="size-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-900 dark:text-amber-100">
            <strong>Security warning:</strong> anyone who knows your riddle text and secret key can
            recreate this wallet. Never share them. The mnemonic grants full access — store it
            offline and treat it like the hardware wallet seed it represents.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
