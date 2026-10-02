/**
 * Enigma 确定性助记词派生 — iron-vault 算法的 web 字节级等价移植。
 *
 * 权威源: Rust `crates/iron-vault-biz/src/enigma.rs`(设备真源)+ TS 参考/测试向量
 * `packages/crypto/src/tests/riddle.test.ts`。确定性钱包的任何字节偏差都会静默产生
 * 不同钱包 —— 各步骤函数的溯源注释(对应哪个权威函数)用于保证同步,勿随意改动。
 *
 * 算法不变式(代码表面不可见,勿改):
 *   ① 词表语言只决定切分/查表,CJK 逐字、其他按词+小写;输出助记词始终为英文
 *   ② 最多 16 个命中词;索引固定 u16 大端 2 字节拼接成变长字节流(无填充)
 *   ③ 密钥为空时 final = keccak256(keccak256(熵字节)),非空再拼 keccak256(密钥 UTF-8)
 *   ④ 种子由英文助记词 + passphrase 推出 → 5 链派生(每链 ACCOUNT_COUNT 个账户)
 */

import * as bip39 from '@scure/bip39';
import { wordlist as EN } from '@scure/bip39/wordlists/english.js';
import { wordlist as ZH_SIMP } from '@scure/bip39/wordlists/simplified-chinese.js';
import { wordlist as ZH_TRAD } from '@scure/bip39/wordlists/traditional-chinese.js';
import { wordlist as CS } from '@scure/bip39/wordlists/czech.js';
import { wordlist as FR } from '@scure/bip39/wordlists/french.js';
import { wordlist as IT } from '@scure/bip39/wordlists/italian.js';
import { wordlist as JA } from '@scure/bip39/wordlists/japanese.js';
import { wordlist as KO } from '@scure/bip39/wordlists/korean.js';
import { wordlist as PT } from '@scure/bip39/wordlists/portuguese.js';
import { wordlist as ES } from '@scure/bip39/wordlists/spanish.js';

import { hmac } from '@noble/hashes/hmac.js';
import { sha512, sha256 } from '@noble/hashes/sha2.js';
import { ripemd160 } from '@noble/hashes/legacy.js';
import { keccak_256 } from '@noble/hashes/sha3.js';
import { blake2b } from '@noble/hashes/blake2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import { secp256k1 } from '@noble/curves/secp256k1.js';
import { ed25519 } from '@noble/curves/ed25519.js';
import { base58, bech32 } from '@scure/base';
import { HDKey } from '@scure/bip32';

export type Bip39Language =
  | 'en' | 'zh-Hans' | 'zh-Hant'
  | 'cs' | 'fr' | 'it' | 'ja' | 'ko' | 'pt' | 'es';

/** 与 iron-vault `packages/crypto/src/mnemonic.ts` 的 BIP39_WORDLISTS 一致 */
export const BIP39_WORDLISTS: Record<Bip39Language, string[]> = {
  en: EN, 'zh-Hans': ZH_SIMP, 'zh-Hant': ZH_TRAD,
  cs: CS, fr: FR, it: IT, ja: JA, ko: KO, pt: PT, es: ES,
};

export const BIP39_LANGUAGE_LABELS: Record<Bip39Language, string> = {
  en: 'English', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文',
  ja: '日本語', ko: '한국어', fr: 'Français', es: 'Español',
  it: 'Italiano', cs: 'Čeština', pt: 'Português',
};


/** 每个词表索引编码的字节数(u16 大端;BIP-39 索引 0–2047 天然装入) */
const BYTES_PER_WORD = 2;
/** 最多参与熵的命中词数(安全上限) */
const MAX_INDICES = 16;
/** 谜语文本长度上限(字符数),超出部分截断忽略 */
const MAX_ENIGMA_CAP = 1024;

// CJK 语言按「字」切分谜语,其他语言按「词」切分
const CJK_LANGS = new Set<Bip39Language>(['zh-Hans', 'zh-Hant', 'ja']);

// 词表缓存:word → index(O(1) 查找)
const _wordIndexCache = new Map<Bip39Language, Map<string, number>>();
function getWordIndex(lang: Bip39Language): Map<string, number> {
  if (!_wordIndexCache.has(lang)) {
    _wordIndexCache.set(lang, new Map(BIP39_WORDLISTS[lang].map((w, i) => [w, i])));
  }
  return _wordIndexCache.get(lang)!;
}

/** 按词表语言切分谜语文本(CJK 逐字;其他按空白切分并小写) */
export function tokenize(text: string, lang: Bip39Language): string[] {
  if (CJK_LANGS.has(lang)) {
    return Array.from(text).filter(c => c.trim() !== '');
  }
  return text.toLowerCase().split(/\s+/).filter(w => w.length > 0);
}

/** 步骤 1:谜语文本 → 命中的词数组(截断 + 切分 + 只保留词表命中,最多 MAX_INDICES) */
export function matchTokens(text: string, lang: Bip39Language): string[] {
  const truncated = Array.from(text).slice(0, MAX_ENIGMA_CAP).join('');
  const wordIndex = getWordIndex(lang);
  const matched: string[] = [];
  for (const token of tokenize(truncated, lang)) {
    if (matched.length >= MAX_INDICES) break;
    if (wordIndex.has(token)) matched.push(token);
  }
  return matched;
}

/** 步骤 2:词数组 → u16 索引数组(查词表,最多 MAX_INDICES) */
export function tokensToIndices(tokens: string[], lang: Bip39Language): number[] {
  const wordIndex = getWordIndex(lang);
  const indices: number[] = [];
  for (const token of tokens) {
    if (indices.length >= MAX_INDICES) break;
    const index = wordIndex.get(token);
    if (index !== undefined) indices.push(index);
  }
  return indices;
}

/** 步骤 3:u16 索引数组 → 字节序列(每词 2 字节大端,按顺序拼接,长度随词数变化) */
export function indicesToBytes(indices: number[]): Uint8Array {
  const count = Math.min(indices.length, MAX_INDICES);
  const bytes = new Uint8Array(count * BYTES_PER_WORD);
  for (let i = 0; i < count; i++) {
    bytes[i * BYTES_PER_WORD] = (indices[i] >> 8) & 0xff;
    bytes[i * BYTES_PER_WORD + 1] = indices[i] & 0xff;
  }
  return bytes;
}

/** 步骤 4:32 字节熵块 + 密钥 → 最终 32 字节熵(keccak;空盐省略盐哈希) */
export function finalizeEntropy(entropyBytes: Uint8Array, salt: string): Uint8Array {
  const entropyHash = keccak_256(entropyBytes);
  if (salt === '') {
    return keccak_256(entropyHash);
  }
  const saltHash = keccak_256(new TextEncoder().encode(salt));
  const combined = new Uint8Array(64);
  combined.set(entropyHash, 0);
  combined.set(saltHash, 32);
  return keccak_256(combined);
}

/** 与 Rust enigma.rs `derive_entropy` 一致:matchTokens → tokensToIndices → indicesToBytes → finalizeEntropy */
export function deriveEntropy(text: string, lang: Bip39Language, salt: string): Uint8Array {
  const tokens = matchTokens(text, lang);
  const indices = tokensToIndices(tokens, lang);
  const bytes = indicesToBytes(indices);
  return finalizeEntropy(bytes, salt);
}


/** 熵 → 指定语言 24 词助记词 */
export function entropyToMnemonic(entropy: Uint8Array, lang: Bip39Language = 'en'): string {
  return bip39.entropyToMnemonic(entropy, BIP39_WORDLISTS[lang]);
}

/** 助记词 → 熵(需按助记词本身语言解码) */
export function mnemonicToEntropy(mnemonic: string, lang: Bip39Language = 'en'): Uint8Array {
  return bip39.mnemonicToEntropy(mnemonic.trim(), BIP39_WORDLISTS[lang]);
}

/** 同一熵在不同词表间「重编码」展示(熵不变) */
export function reencodeMnemonic(mnemonic: string, fromLang: Bip39Language, toLang: Bip39Language): string {
  return entropyToMnemonic(mnemonicToEntropy(mnemonic, fromLang), toLang);
}


function parsePath(path: string): number[] {
  return path
    .split('/')
    .slice(1)
    .map(seg => {
      const hardened = seg.endsWith("'");
      const index = parseInt(hardened ? seg.slice(0, -1) : seg, 10);
      return hardened ? (0x80000000 | index) >>> 0 : index;
    });
}

function pathToString(components: number[]): string {
  return 'm/' + components.map(c => {
    const h = (c & 0x80000000) !== 0;
    const i = c & 0x7fffffff;
    return h ? `${i}'` : `${i}`;
  }).join('/');
}

export type ChainKey = 'eth' | 'sol' | 'btc' | 'tron' | 'sui';

/** 每条链派生的账户数量(账户索引 0 .. ACCOUNT_COUNT-1) */
export const ACCOUNT_COUNT = 5;

/** 账户索引 index 对应的链派生路径(ETH/BTC/TRON 为非硬化地址索引;SOL/SUI 为全硬化账户索引) */
export function chainPath(chain: ChainKey, index: number): number[] {
  switch (chain) {
    case 'eth':  return parsePath(`m/44'/60'/0'/0/${index}`);
    case 'btc':  return parsePath(`m/84'/0'/0'/0/${index}`);
    case 'tron': return parsePath(`m/44'/195'/0'/0/${index}`);
    case 'sol':  return parsePath(`m/44'/501'/${index}'/0'`);
    case 'sui':  return parsePath(`m/44'/784'/${index}'/0'/0'`);
  }
}


/** BIP-32(secp256k1)派生私钥 — ETH/BTC/TRON */
function deriveSecp256k1PrivateKey(seed: Uint8Array, pathComponents: number[]): Uint8Array {
  const root = HDKey.fromMasterSeed(seed);
  const child = root.derive(pathToString(pathComponents));
  if (!child.privateKey) throw new Error('No private key derived');
  return child.privateKey;
}

const SLIP10_ED25519_KEY = new TextEncoder().encode('ed25519 seed');

/** SLIP-10 Ed25519 派生私钥 — SOL/SUI(仅支持全硬化路径) */
function deriveSlip10Ed25519PrivateKey(seed: Uint8Array, pathComponents: number[]): Uint8Array {
  let I = hmac(sha512, SLIP10_ED25519_KEY, seed);
  let kL = I.slice(0, 32);
  let kR = I.slice(32);

  for (const component of pathComponents) {
    const hardened = (component & 0x80000000) !== 0;
    if (!hardened) throw new Error('SLIP-10 Ed25519 requires all-hardened paths');
    const index = component >>> 0;

    const data = new Uint8Array(37);
    data[0] = 0x00;
    data.set(kL, 1);
    data[33] = (index >>> 24) & 0xff;
    data[34] = (index >>> 16) & 0xff;
    data[35] = (index >>> 8) & 0xff;
    data[36] = index & 0xff;

    const child = hmac(sha512, kR, data);
    kL = child.slice(0, 32);
    kR = child.slice(32);
  }

  return kL;
}


function eip55Checksum(address: string): string {
  const hashed = bytesToHex(keccak_256(new TextEncoder().encode(address)));
  return address
    .split('')
    .map((c, i) => (parseInt(hashed[i], 16) >= 8 ? c.toUpperCase() : c))
    .join('');
}

/** ETH:keccak(未压缩公钥[1:]) 取末 20 字节 → EIP-55 校验和地址 */
function ethAddressFromPrivKey(privKey: Uint8Array): string {
  const pubKey = secp256k1.getPublicKey(privKey, false);
  const hash = keccak_256(pubKey.slice(1));
  const raw = bytesToHex(hash.slice(12));
  return '0x' + eip55Checksum(raw);
}

/** SOL:base58(ed25519 公钥) */
function solanaAddressFromPrivKey(privKey: Uint8Array): string {
  return base58.encode(ed25519.getPublicKey(privKey));
}

/** BTC P2WPKH native SegWit:bech32('bc', [0, ...hash160(压缩公钥)]) */
function btcP2wpkhAddressFromPrivKey(privKey: Uint8Array): string {
  const pubKey = secp256k1.getPublicKey(privKey, true);
  const pubKeyHash = ripemd160(sha256(pubKey));
  const words = bech32.toWords(pubKeyHash);
  return bech32.encode('bc', [0, ...words]);
}

/** TRON:0x41 ‖ keccak(未压缩公钥[1:]) 末 20 字节 → base58check */
function tronAddressFromPrivKey(privKey: Uint8Array): string {
  const pubUncompressed = secp256k1.getPublicKey(privKey, false);
  const pubBytes = pubUncompressed.slice(1);
  const hash = keccak_256(pubBytes);
  const last20 = hash.slice(12);

  const addrRaw = new Uint8Array(21);
  addrRaw[0] = 0x41;
  addrRaw.set(last20, 1);

  const checksum = sha256(sha256(addrRaw)).slice(0, 4);
  const full = new Uint8Array(25);
  full.set(addrRaw);
  full.set(checksum, 21);

  return base58.encode(full);
}

/** SUI:blake2b-256(0x00 ‖ ed25519 公钥) → "0x{hex}" */
function suiAddressFromPubKey(pubKey: Uint8Array): string {
  const bytes = new Uint8Array(33);
  bytes[0] = 0x00; // Ed25519 scheme flag
  bytes.set(pubKey, 1);
  return '0x' + bytesToHex(blake2b(bytes, { dkLen: 32 }));
}


export interface ChainAccountInfo {
  path: string;
  address: string;
  /** 账户私钥:0x + 32 字节十六进制 */
  privateKey: string;
}

export interface EnigmaResult {
  lang: Bip39Language;
  langLabel: string;
  matchedTokens: number;
  maxTokens: number;
  saltProvided: boolean;
  passphraseProvided: boolean;
  mnemonic: string;      // 24 词英文助记词(与设备一致)
  mnemonicZh: string;    // 简体中文展示版(同一熵重编码)
  accounts: {
    eth: ChainAccountInfo[];
    sol: ChainAccountInfo[];
    btc: ChainAccountInfo[];
    tron: ChainAccountInfo[];
    sui: ChainAccountInfo[];
  };
}

/**
 * 谜语 → 确定性钱包。
 * 与 iron-vault Rust `enigma.rs` generate() + Flutter 侧 5 链派生一致;
 * 每条链按账户索引 0..ACCOUNT_COUNT-1 派生出 ACCOUNT_COUNT 个地址。
 */
export async function enigmaGenerate(
  text: string,
  lang: Bip39Language,
  salt: string,
  passphrase = '',
): Promise<EnigmaResult> {
  if (!text.trim()) {
    throw new Error('谜语文本不能为空。');
  }

  const finalEntropy = deriveEntropy(text, lang, salt);
  // 主助记词固定英文(与 Rust enigma.rs generate() 一致)
  const mnemonic = entropyToMnemonic(finalEntropy, 'en');
  // 简体中文展示版(对应 Rust mnemonic_from_entropy)
  const mnemonicZh = reencodeMnemonic(mnemonic, 'en', 'zh-Hans');
  // 种子始终由英文助记词推导
  const seed = await bip39.mnemonicToSeed(mnemonic, passphrase);

  const accounts: EnigmaResult['accounts'] = { eth: [], sol: [], btc: [], tron: [], sui: [] };
  for (let i = 0; i < ACCOUNT_COUNT; i++) {
    const ethPath = chainPath('eth', i);
    const solPath = chainPath('sol', i);
    const btcPath = chainPath('btc', i);
    const tronPath = chainPath('tron', i);
    const suiPath = chainPath('sui', i);

    const ethPriv = deriveSecp256k1PrivateKey(seed, ethPath);
    const solPriv = deriveSlip10Ed25519PrivateKey(seed, solPath);
    const btcPriv = deriveSecp256k1PrivateKey(seed, btcPath);
    const tronPriv = deriveSecp256k1PrivateKey(seed, tronPath);
    const suiPriv = deriveSlip10Ed25519PrivateKey(seed, suiPath);

    accounts.eth.push({
      path: pathToString(ethPath),
      address: ethAddressFromPrivKey(ethPriv),
      privateKey: '0x' + bytesToHex(ethPriv),
    });
    accounts.sol.push({
      path: pathToString(solPath),
      address: solanaAddressFromPrivKey(solPriv),
      privateKey: '0x' + bytesToHex(solPriv),
    });
    accounts.btc.push({
      path: pathToString(btcPath),
      address: btcP2wpkhAddressFromPrivKey(btcPriv),
      privateKey: '0x' + bytesToHex(btcPriv),
    });
    accounts.tron.push({
      path: pathToString(tronPath),
      address: tronAddressFromPrivKey(tronPriv),
      privateKey: '0x' + bytesToHex(tronPriv),
    });
    accounts.sui.push({
      path: pathToString(suiPath),
      address: suiAddressFromPubKey(ed25519.getPublicKey(suiPriv)),
      privateKey: '0x' + bytesToHex(suiPriv),
    });
  }

  return {
    lang,
    langLabel: BIP39_LANGUAGE_LABELS[lang],
    matchedTokens: matchTokens(text, lang).length,
    maxTokens: MAX_INDICES,
    saltProvided: salt !== '',
    passphraseProvided: passphrase !== '',
    mnemonic,
    mnemonicZh,
    accounts,
  };
}
