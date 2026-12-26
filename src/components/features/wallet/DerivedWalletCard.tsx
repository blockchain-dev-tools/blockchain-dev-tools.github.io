import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, KeyRound, ShieldAlert } from 'lucide-react';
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
  const showAltSelectedLang = result.lang !== 'en' && result.lang !== 'zh-Hans';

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
          {result.passphraseProvided ? ' · Passphrase: yes' : ''} — deterministic result (D-019)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {result.matchedTokens === 0 && (
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 p-3 text-sm text-amber-900 dark:text-amber-100">
            <AlertTriangle className="size-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>
              <strong>0 matched tokens:</strong> the riddle contributed no wordlist indices to this
              wallet. Verify your wordlist language if that was unintended.
            </span>
          </div>
        )}

        <MnemonicBox
          title="Mnemonic Phrase (English)"
          subtitle="24 words · canonical Open Ledger output, recoverable in any BIP-39 wallet"
          words={result.mnemonic}
          onCopy={() => onCopy('en', result.mnemonic)}
          copied={copiedKey === 'en'}
        />

        {showAltSelectedLang && (
          <MnemonicBox
            title={`${BIP39_LANGUAGE_LABELS[result.lang]} (display only)`}
            subtitle={`Same 32-byte entropy re-encoded with the ${BIP39_LANGUAGE_LABELS[result.lang]} wordlist`}
            words={result.mnemonicAlt}
            onCopy={() => onCopy('alt', result.mnemonicAlt)}
            copied={copiedKey === 'alt'}
          />
        )}

        <MnemonicBox
          title="简体中文 (display only)"
          subtitle="Same 32-byte entropy re-encoded with the Simplified Chinese wordlist"
          words={result.mnemonicZh}
          onCopy={() => onCopy('zh', result.mnemonicZh)}
          copied={copiedKey === 'zh'}
        />

        <details className="rounded-md border bg-muted/30 px-4 py-3 text-xs">
          <summary className="cursor-pointer font-medium text-foreground">
            Derivation Details (32-byte Entropy &amp; Protocol)
          </summary>
          <div className="mt-3 space-y-1.5 text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">Entropy (hex):</span>{' '}
              <code className="font-mono break-all">{result.entropyHex}</code>
            </p>
            <p>
              <span className="font-medium text-foreground">Contract:</span> Open Ledger D-019 ·
              u16 big-endian indices · up to {result.maxTokens} matches · pure client-side memory
            </p>
          </div>
        </details>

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
