import { useMemo, useState } from 'react';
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
import { AlertTriangle, Eye, EyeOff, KeyRound, Languages, Sparkles } from 'lucide-react';
import { MAX_ENIGMA_CAP, MAX_INDICES, matchCount } from '@/lib/enigma';
import type { Bip39Language } from '@/lib/enigma';
import { evaluatePasswordStrength } from '@/lib/strength';
import type { StrengthLevel } from '@/lib/strength';
import { LANGUAGE_OPTIONS, SAMPLE_RIDDLE } from './constants';

const STRENGTH_LABELS: Record<StrengthLevel, string> = {
  veryWeak: 'Very Weak (很弱)',
  weak: 'Weak (弱)',
  fair: 'Fair (中等)',
  strong: 'Strong (强)',
  veryStrong: 'Very Strong (很强)',
};

const STRENGTH_HINTS: Record<StrengthLevel, string> = {
  veryWeak: 'Easily brute-forced. Do not use a weak secret key for real assets.',
  weak: 'Still weak. The secret key is the main extra entropy alongside your riddle — make it longer.',
  fair: 'Moderate strength, acceptable for testing wallets.',
  strong: 'Strong secret key, assuming your riddle itself is also unpredictable.',
  veryStrong: 'Very strong secret key. Keep your riddle, wordlist language, and key safe.',
};

interface InputParametersCardProps {
  lang: Bip39Language;
  onLangChange: (lang: Bip39Language) => void;
  text: string;
  onTextChange: (text: string) => void;
  salt: string;
  onSaltChange: (salt: string) => void;
  passphrase: string;
  onPassphraseChange: (passphrase: string) => void;
  error: string | null;
  isGenerating: boolean;
  onGenerate: () => void;
  onFillExample: () => void;
  onClear: () => void;
}

export function InputParametersCard({
  lang,
  onLangChange,
  text,
  onTextChange,
  salt,
  onSaltChange,
  passphrase,
  onPassphraseChange,
  error,
  isGenerating,
  onGenerate,
  onFillExample,
  onClear,
}: InputParametersCardProps) {
  const [showSalt, setShowSalt] = useState(false);
  const [showPassphrase, setShowPassphrase] = useState(false);

  const matchedTokens = useMemo(() => matchCount(text, lang), [text, lang]);
  const strength = useMemo(() => evaluatePasswordStrength(salt), [salt]);
  const hasInput = text.trim() !== '' || salt !== '';
  const zeroMatchWarning = text.trim() !== '' && matchedTokens === 0;

  const strengthBarColor =
    strength && strength.score >= 3
      ? 'bg-emerald-500'
      : strength?.score === 2
        ? 'bg-amber-500'
        : 'bg-destructive';

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="size-5" />
          Input Parameters
        </CardTitle>
        <CardDescription>
          The wordlist language determines how the riddle is split (CJK: character by character;
          others: word by word, lowercased) and which BIP-39 wordlist is used for lookup. All
          derivation runs 100% offline in your browser.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-2">
          <Label htmlFor="riddle-lang" className="flex items-center gap-2 text-base font-medium">
            <Languages className="size-4" />
            Wordlist Language
          </Label>
          <Select value={lang} onValueChange={(v) => onLangChange(v as Bip39Language)}>
            <SelectTrigger id="riddle-lang" className="w-full sm:w-72">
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
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="content" className="flex items-center gap-2 text-base font-medium">
              <Sparkles className="size-4" />
              Riddle Text (暗语 / 谜语文本)
            </Label>
            <span className="font-mono text-xs text-muted-foreground">
              Matched: {matchedTokens} / {MAX_INDICES}
            </span>
          </div>
          <Textarea
            id="content"
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder={SAMPLE_RIDDLE}
            spellCheck={false}
            autoComplete="off"
            className="min-h-28 resize-none font-mono text-sm"
          />
          {zeroMatchWarning && (
            <div className="flex items-start gap-2 rounded-md border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 p-2.5 text-xs text-amber-900 dark:text-amber-100">
              <AlertTriangle className="size-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <span>
                <strong>0 matched tokens (此暗语不贡献熵):</strong> none of the tokens in the riddle
                matched the selected BIP-39 wordlist. Entropy will rely solely on your secret key.
              </span>
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            Only tokens present in the selected BIP-39 wordlist contribute. Up to {MAX_INDICES}{' '}
            matched items are used (first {MAX_ENIGMA_CAP} characters considered); punctuation and
            unmatched tokens are skipped (D-019).
          </p>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="salt" className="text-base font-medium">
            Secret Key / Salt (密钥, optional)
          </Label>
          <div className="flex gap-2">
            <Input
              id="salt"
              type={showSalt ? 'text' : 'password'}
              autoComplete="off"
              spellCheck={false}
              value={salt}
              onChange={(e) => onSaltChange(e.target.value)}
              placeholder="Optional secret key mixed into the derived entropy"
              className="font-mono"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setShowSalt((v) => !v)}
              aria-label={showSalt ? 'Hide secret key' : 'Show secret key'}
            >
              {showSalt ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </Button>
          </div>
          {strength && (
            <div className="space-y-1.5 pt-1">
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className={`h-1.5 rounded-full ${
                      level <= strength.score ? strengthBarColor : 'bg-muted'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Strength: {STRENGTH_LABELS[strength.level]}</span>
                <span className="font-mono">≈ {strength.bits} bits</span>
              </div>
              <p className="text-xs text-muted-foreground">{STRENGTH_HINTS[strength.level]}</p>
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            Same riddle + same secret key = same wallet. A different key produces a completely
            different wallet.
          </p>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="passphrase" className="text-base font-medium">
            BIP-39 Passphrase (optional)
          </Label>
          <div className="flex gap-2">
            <Input
              id="passphrase"
              type={showPassphrase ? 'text' : 'password'}
              autoComplete="off"
              spellCheck={false}
              value={passphrase}
              onChange={(e) => onPassphraseChange(e.target.value)}
              placeholder="Optional BIP-39 passphrase — changes derived seed & addresses, not the mnemonic"
              className="font-mono"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setShowPassphrase((v) => !v)}
              aria-label={showPassphrase ? 'Hide passphrase' : 'Show passphrase'}
            >
              {showPassphrase ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </Button>
          </div>
        </div>

        {error && (
          <div className="text-sm font-medium text-destructive p-2 bg-destructive/10 rounded-md">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button onClick={onGenerate} disabled={isGenerating || !hasInput} className="gap-2">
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
          <Button type="button" onClick={onFillExample} variant="secondary">
            Fill Example
          </Button>
          <Button type="button" onClick={onClear} variant="outline">
            Clear
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
