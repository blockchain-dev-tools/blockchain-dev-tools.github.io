'use client';

import { useState } from 'react';
import { enigmaGenerate } from '@/lib/enigma';
import type { Bip39Language, EnigmaResult } from '@/lib/enigma';
import { InputParametersCard } from './InputParametersCard';
import { DerivedWalletCard } from './DerivedWalletCard';
import { DEFAULT_LANG } from './constants';

export default function MnemonicGeneratorV2() {
  const [lang, setLang] = useState<Bip39Language>(DEFAULT_LANG);
  const [text, setText] = useState('');
  const [salt, setSalt] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EnigmaResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});

  const copy = (key: string, value: string) => {
    navigator.clipboard.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError('Please enter a riddle text.');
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
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Mnemonic Generator V2</h1>
        <p className="text-muted-foreground max-w-3xl">
          Enigma (谜语) deterministic wallet — byte-compatible with the Iron Vault hardware wallet
          algorithm. A riddle text + optional secret key always derive the same 24-word English
          BIP-39 mnemonic and 5 chains × 5 account addresses.
        </p>
      </div>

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
