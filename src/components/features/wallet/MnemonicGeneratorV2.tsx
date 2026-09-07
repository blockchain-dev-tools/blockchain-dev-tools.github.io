'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Copy, Check, KeyRound, ShieldAlert, Sparkles, Languages } from 'lucide-react';
import { enigmaGenerate, BIP39_LANGUAGE_LABELS } from '@/lib/enigma';
import type { Bip39Language, EnigmaResult } from '@/lib/enigma';

const LANGUAGE_OPTIONS: { value: Bip39Language; label: string; note: string }[] = [
  { value: 'zh-Hans', label: '简体中文', note: '逐字匹配' },
  { value: 'zh-Hant', label: '繁體中文', note: '逐字匹配' },
  { value: 'ja', label: '日本語', note: '逐字匹配' },
  { value: 'en', label: 'English', note: '按词匹配' },
  { value: 'ko', label: '한국어', note: '按词匹配' },
  { value: 'fr', label: 'Français', note: '按词匹配' },
  { value: 'es', label: 'Español', note: '按词匹配' },
  { value: 'it', label: 'Italiano', note: '按词匹配' },
  { value: 'pt', label: 'Português', note: '按词匹配' },
  { value: 'cs', label: 'Čeština', note: '按词匹配' },
];

const DEFAULT_LANG: Bip39Language = 'zh-Hans';

const CHAIN_ORDER = ['eth', 'sol', 'btc', 'tron', 'sui'] as const;
const CHAIN_META: Record<(typeof CHAIN_ORDER)[number], { name: string; symbol: string }> = {
  eth: { name: 'Ethereum', symbol: 'ETH' },
  sol: { name: 'Solana', symbol: 'SOL' },
  btc: { name: 'Bitcoin', symbol: 'BTC' },
  tron: { name: 'Tron', symbol: 'TRX' },
  sui: { name: 'Sui', symbol: 'SUI' },
};

const SAMPLE_RIDDLE = '床前明月光，疑是地上霜。举头望明月，低头思故乡。';

function MnemonicBox({
  title,
  subtitle,
  words,
  onCopy,
  copied,
}: {
  title: string;
  subtitle?: string;
  words: string;
  onCopy: () => void;
  copied: boolean;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-foreground">{title}</p>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <Button variant="outline" size="sm" onClick={onCopy} className="gap-2 shrink-0">
          {copied ? <Check className="size-4 text-green-600" /> : <Copy className="size-4" />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <div className="rounded-md border bg-muted/50 p-4">
        <p className="font-mono text-sm leading-relaxed break-words text-foreground">{words}</p>
      </div>
    </div>
  );
}

export default function MnemonicGeneratorV2() {
  const [lang, setLang] = useState<Bip39Language>(DEFAULT_LANG);
  const [text, setText] = useState('');
  const [salt, setSalt] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EnigmaResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copy = (key: string, value: string) => {
    navigator.clipboard.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError('Please enter a riddle text.');
      return;
    }
    setError(null);
    setResult(null);
    setIsGenerating(true);
    try {
      const r = await enigmaGenerate(text, lang, salt, passphrase);
      setResult(r);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClear = () => {
    setText('');
    setSalt('');
    setPassphrase('');
    setResult(null);
    setError(null);
  };

  return (
    <div className="w-full p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Mnemonic Generator V2</h1>
        <p className="text-muted-foreground max-w-3xl">
          Enigma (谜语) deterministic wallet — byte-compatible with the Iron Vault hardware
          wallet algorithm. A riddle text + optional secret key always derive the same
          24-word English BIP-39 mnemonic and 5-chain addresses.
        </p>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="size-5" />
            Input Parameters
          </CardTitle>
          <CardDescription>
            The wordlist language determines how the riddle is split (CJK: character by
            character; others: word by word) and which BIP-39 wordlist is used for lookup.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-2">
            <Label htmlFor="riddle" className="flex items-center gap-2 text-base font-medium">
              <Languages className="size-4" />
              Wordlist Language
            </Label>
            <Select value={lang} onValueChange={(v) => setLang(v as Bip39Language)}>
              <SelectTrigger id="riddle" className="w-full sm:w-72">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                    <span className="ml-2 text-xs text-muted-foreground">{opt.note}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="content" className="flex items-center gap-2 text-base font-medium">
              <Sparkles className="size-4" />
              Riddle Text (谜语文本)
            </Label>
            <Textarea
              id="content"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={SAMPLE_RIDDLE}
              className="min-h-28 resize-none font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Only characters present in the selected BIP-39 wordlist contribute. Up to 16
              matched items are used (first 1024 characters considered); punctuation and
              unmatched words are skipped.
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="salt" className="text-base font-medium">
              Secret Key / Salt (密钥, optional)
            </Label>
            <Input
              id="salt"
              type="password"
              autoComplete="off"
              value={salt}
              onChange={(e) => setSalt(e.target.value)}
              placeholder="Optional secret key mixed into the derived entropy"
              className="font-mono"
            />
            <p className="text-xs text-muted-foreground">
              Same riddle + same secret key = same wallet. A different key produces a
              completely different wallet.
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="passphrase" className="text-base font-medium">
              Passphrase (optional)
            </Label>
            <Input
              id="passphrase"
              type="password"
              autoComplete="off"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="Optional BIP-39 passphrase — changes the seed but not the mnemonic"
              className="font-mono"
            />
          </div>

          {error && (
            <div className="text-sm font-medium text-destructive p-2 bg-destructive/10 rounded-md">
              {error}
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !text.trim()}
              className="gap-2"
            >
              {isGenerating ? (
                <>
                  <div className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                  Deriving…
                </>
              ) : (
                <>
                  <KeyRound className="size-4" />
                  Generate Wallet
                </>
              )}
            </Button>
            <Button onClick={handleClear} variant="outline">
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <KeyRound className="size-5" />
              Derived Wallet
            </CardTitle>
            <CardDescription>
              Wordlist: {BIP39_LANGUAGE_LABELS[result.lang]} · Matched:{' '}
              {result.matchedTokens}/{result.maxTokens}
              {result.saltProvided ? ' · Secret key: yes' : ' · Secret key: no'}
              {result.passphraseProvided ? ' · Passphrase: yes' : ''} — deterministic result
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <MnemonicBox
              title="Mnemonic Phrase (English)"
              subtitle="24 words · always English, recoverable in any standard wallet"
              words={result.mnemonic}
              onCopy={() => copy('en', result.mnemonic)}
              copied={copiedKey === 'en'}
            />
            <MnemonicBox
              title="简体中文 (display only)"
              subtitle="Same entropy re-encoded with the Simplified Chinese wordlist"
              words={result.mnemonicZh}
              onCopy={() => copy('zh', result.mnemonicZh)}
              copied={copiedKey === 'zh'}
            />

            <div className="space-y-2">
              <p className="text-sm font-medium">Chain Accounts</p>
              <div className="rounded-md border bg-muted/50 divide-y">
                {CHAIN_ORDER.map((chain) => {
                  const account = result.accounts[chain];
                  const meta = CHAIN_META[chain];
                  return (
                    <div
                      key={chain}
                      className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3"
                    >
                      <div className="w-36 shrink-0">
                        <p className="text-sm font-semibold text-foreground">{meta.name}</p>
                        <p className="text-xs font-mono text-muted-foreground">{account.path}</p>
                      </div>
                      <p className="flex-1 font-mono text-sm break-all text-foreground">
                        {account.address}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copy(chain, account.address)}
                        aria-label={`Copy ${meta.name} address`}
                        className="shrink-0"
                      >
                        {copiedKey === chain ? (
                          <Check className="size-4 text-green-600" />
                        ) : (
                          <Copy className="size-4" />
                        )}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg flex gap-3">
              <ShieldAlert className="size-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-900 dark:text-amber-100">
                <strong>Security warning:</strong> anyone who knows your riddle text and
                secret key can recreate this wallet. Never share them. The mnemonic grants
                full access — store it offline and treat it like the hardware wallet seed it
                represents.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
