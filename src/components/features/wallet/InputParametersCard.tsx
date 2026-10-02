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
import { KeyRound, Sparkles, Languages } from 'lucide-react';
import type { Bip39Language } from '@/lib/enigma';
import { LANGUAGE_OPTIONS, SAMPLE_RIDDLE } from './constants';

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
  onClear,
}: InputParametersCardProps) {
  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="size-5" />
          Input Parameters
        </CardTitle>
        <CardDescription>
          The wordlist language determines how the riddle is split (CJK: character by character;
          others: word by word) and which BIP-39 wordlist is used for lookup.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-2">
          <Label htmlFor="riddle" className="flex items-center gap-2 text-base font-medium">
            <Languages className="size-4" />
            Wordlist Language
          </Label>
          <Select value={lang} onValueChange={(v) => onLangChange(v as Bip39Language)}>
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
            onChange={(e) => onTextChange(e.target.value)}
            placeholder={SAMPLE_RIDDLE}
            className="min-h-28 resize-none font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground">
            Only characters present in the selected BIP-39 wordlist contribute. Up to 16 matched
            items are used (first 1024 characters considered); punctuation and unmatched words are
            skipped.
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
            onChange={(e) => onSaltChange(e.target.value)}
            placeholder="Optional secret key mixed into the derived entropy"
            className="font-mono"
          />
          <p className="text-xs text-muted-foreground">
            Same riddle + same secret key = same wallet. A different key produces a completely
            different wallet.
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
            onChange={(e) => onPassphraseChange(e.target.value)}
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
          <Button onClick={onGenerate} disabled={isGenerating || !text.trim()} className="gap-2">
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
          <Button onClick={onClear} variant="outline">
            Clear
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
