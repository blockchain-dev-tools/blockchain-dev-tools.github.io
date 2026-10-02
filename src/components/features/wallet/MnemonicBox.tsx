import { Button } from '@/components/ui/button';
import { Copy, Check } from 'lucide-react';

interface MnemonicBoxProps {
  title: string;
  subtitle?: string;
  words: string;
  onCopy: () => void;
  copied: boolean;
}

export function MnemonicBox({ title, subtitle, words, onCopy, copied }: MnemonicBoxProps) {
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
