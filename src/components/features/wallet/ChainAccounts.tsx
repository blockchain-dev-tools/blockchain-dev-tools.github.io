import { Button } from '@/components/ui/button';
import { Copy, Check, Eye, EyeOff } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { EnigmaResult } from '@/lib/enigma';
import { CHAIN_META, CHAIN_ORDER } from './constants';

interface ChainAccountsProps {
  accounts: EnigmaResult['accounts'];
  copiedKey: string | null;
  revealedKeys: Record<string, boolean>;
  onCopy: (key: string, value: string) => void;
  onToggleReveal: (key: string) => void;
}

export function ChainAccounts({
  accounts,
  copiedKey,
  revealedKeys,
  onCopy,
  onToggleReveal,
}: ChainAccountsProps) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Chain Accounts</p>
      <div className="space-y-4">
        {CHAIN_ORDER.map((chain) => {
          const chainAccounts = accounts[chain];
          const meta = CHAIN_META[chain];
          return (
            <div key={chain} className="rounded-md border bg-muted/50 overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-3 py-2 border-b bg-muted/40">
                <p className="text-sm font-semibold text-foreground">{meta.name}</p>
                <p className="text-xs text-muted-foreground">
                  {chainAccounts.length} accounts · {meta.symbol}
                </p>
              </div>
              <div className="divide-y">
                {chainAccounts.map((account, index) => {
                  const key = `${chain}-${index}`;
                  const privCopyKey = `${key}-priv`;
                  const revealed = !!revealedKeys[key];
                  return (
                    <div key={key} className="p-3 space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                        <p className="w-8 shrink-0 text-xs font-mono text-muted-foreground">
                          #{index}
                        </p>
                        <p className="sm:w-48 shrink-0 text-xs font-mono text-muted-foreground break-all">
                          {account.path}
                        </p>
                        <p className="flex-1 font-mono text-sm break-all text-foreground">
                          {account.address}
                        </p>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onToggleReveal(key)}
                          aria-label={
                            revealed
                              ? `Hide ${meta.name} account #${index} private key`
                              : `Reveal ${meta.name} account #${index} private key`
                          }
                          className="shrink-0"
                        >
                          {revealed ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onCopy(key, account.address)}
                          aria-label={`Copy ${meta.name} account #${index} address`}
                          className="shrink-0"
                        >
                          {copiedKey === key ? (
                            <Check className="size-4 text-green-600" />
                          ) : (
                            <Copy className="size-4" />
                          )}
                        </Button>
                      </div>
                      {revealed && (
                        <div className="flex flex-col sm:flex-row gap-3 rounded-md bg-background/60 px-3 py-2">
                          <div className="flex-1 space-y-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs text-muted-foreground">
                                Private Key · {account.privateKeyLabel}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs gap-1"
                                onClick={() => onCopy(privCopyKey, account.privateKey)}
                              >
                                {copiedKey === privCopyKey ? (
                                  <Check className="size-3.5 text-green-600" />
                                ) : (
                                  <Copy className="size-3.5" />
                                )}
                                {copiedKey === privCopyKey ? 'Copied' : 'Copy key'}
                              </Button>
                            </div>
                            <p className="font-mono text-xs break-all text-destructive">
                              {account.privateKey}
                            </p>
                          </div>
                          <div
                            className="shrink-0 self-center rounded-md bg-white p-2"
                            title={`${meta.name} account #${index} private key QR code`}
                          >
                            <QRCodeSVG value={account.privateKey} size={112} level="M" />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
