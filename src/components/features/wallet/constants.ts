import type { Bip39Language, ChainKey } from '@/lib/enigma';

export const LANGUAGE_OPTIONS: { value: Bip39Language; label: string; note: string }[] = [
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

export const DEFAULT_LANG: Bip39Language = 'zh-Hans';

export const CHAIN_ORDER: ChainKey[] = ['eth', 'sol', 'btc', 'tron', 'sui'];

export const CHAIN_META: Record<ChainKey, { name: string; symbol: string }> = {
  eth: { name: 'Ethereum', symbol: 'ETH' },
  sol: { name: 'Solana', symbol: 'SOL' },
  btc: { name: 'Bitcoin', symbol: 'BTC' },
  tron: { name: 'Tron', symbol: 'TRX' },
  sui: { name: 'Sui', symbol: 'SUI' },
};

export const SAMPLE_RIDDLE = '床前明月光，疑是地上霜。举头望明月，低头思故乡。';
