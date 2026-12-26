'use client';

import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { enigmaGenerate } from '@/lib/enigma';
import type { Bip39Language, EnigmaResult } from '@/lib/enigma';
import { InputParametersCard } from './InputParametersCard';
import { DerivedWalletCard } from './DerivedWalletCard';
import { DEFAULT_LANG, SAMPLE_RIDDLE } from './constants';

interface MnemonicGeneratorV2Props {
  unifiedNotice?: boolean;
}

export default function MnemonicGeneratorV2({ unifiedNotice = false }: MnemonicGeneratorV2Props) {
  const [lang, setLang] = useState<Bip39Language>(DEFAULT_LANG);
  const [text, setText] = useState('');
  const [salt, setSalt] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EnigmaResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});

  const copy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const area = document.createElement('textarea');
      area.value = value;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1600);
  };

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleGenerate = async () => {
    if (!text.trim() && salt === '') {
      setError('Please enter a riddle text or secret key.');
      return;
    }
    setError(null);
    setResult(null);
    setRevealedKeys({});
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

  const handleFillExample = () => {
    setLang('zh-Hans');
    setText(SAMPLE_RIDDLE);
    setSalt('1234');
    setPassphrase('');
    setError(null);
  };

  const handleClear = () => {
    setText('');
    setSalt('');
    setPassphrase('');
    setResult(null);
    setError(null);
    setRevealedKeys({});
  };

  return (
    <div className="w-full p-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Secret Phrase (Enigma) Wallet Generator</h1>
        <p className="text-muted-foreground max-w-3xl">
          Deterministic 24-word English BIP-39 mnemonic and 5-chain × 5-account wallet derivation —
          byte-compatible with the Open Ledger hardware/mobile app (D-019, MAX_INDICES = 1024).
          Runs 100% locally in memory with zero network requests and zero storage.
        </p>
      </div>

      {unifiedNotice && (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/30 p-3.5 text-sm text-blue-950 dark:text-blue-100">
          <ShieldCheck className="size-4 shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
          <p>
            <strong>Unified to Open Ledger D-019:</strong> the deprecated legacy v1 generator has
            been retired and replaced by this unified, device-compatible Enigma implementation
            (u16 big-endian indices, up to 1024 matched tokens, zero console logging).
          </p>
        </div>
      )}

      <InputParametersCard
        lang={lang}
        onLangChange={setLang}
        text={text}
        onTextChange={setText}
        salt={salt}
        onSaltChange={setSalt}
        passphrase={passphrase}
        onPassphraseChange={setPassphrase}
        error={error}
        isGenerating={isGenerating}
        onGenerate={handleGenerate}
        onFillExample={handleFillExample}
        onClear={handleClear}
      />

      {result && (
        <DerivedWalletCard
          result={result}
          copiedKey={copiedKey}
          revealedKeys={revealedKeys}
          onCopy={copy}
          onToggleReveal={toggleReveal}
        />
      )}
    </div>
  );
}
