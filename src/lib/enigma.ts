/**
 * Enigma (Secret Phrase) deterministic mnemonic & multi-chain wallet derivation.
 *
 * Byte-compatible TypeScript implementation of the Open Ledger hardware/mobile
 * truth source: `repos/open-ledger-app/crates/open-ledger-biz/src/enigma.rs`
 * and private-key export encoding (`export.rs`, ADR-011 §3).
 *
 * Frozen protocol contract (D-019 — DO NOT fork or tune parameters in-place):
 *   1. Wordlist language governs tokenization & lookup only (CJK: per non-whitespace
 *      Unicode scalar; non-CJK: split by whitespace + lowercase). Output mnemonic is
 *      ALWAYS 24-word English BIP-39.
 *   2. Input riddle is truncated to `MAX_ENIGMA_CAP = 1024` Unicode scalar characters.
 *      Up to `MAX_INDICES = 1024` matched tokens contribute to entropy.
 *   3. Each matched wordlist index (0–2047) is encoded as fixed 2-byte big-endian u16
 *      and concatenated directly (variable byte length, no zero padding).
 *   4. Final 32-byte entropy:
 *        - empty secret:     keccak256(keccak256(entropyBytes))
 *        - non-empty secret: keccak256(keccak256(entropyBytes) || keccak256(utf8(secret)))
 *   5. Seed is derived from the English 24-word mnemonic + optional BIP-39 passphrase,
 *      then mapped to 5 chains × ACCOUNT_COUNT accounts.
 *
 * Security: pure client-side offline computation. Never log riddle, salt, entropy,
 * mnemonic, seed, or private keys.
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
import { bytesToHex, concatBytes, hexToBytes } from '@noble/hashes/utils.js';
import { secp256k1 } from '@noble/curves/secp256k1.js';
import { ed25519 } from '@noble/curves/ed25519.js';
import { base58, bech32 } from '@scure/base';
import { HDKey } from '@scure/bip32';

export type Bip39Language =
  | 'en'
  | 'zh-Hans'
  | 'zh-Hant'
  | 'cs'
  | 'fr'
  | 'it'
  | 'ja'
  | 'ko'
  | 'pt'
  | 'es';

/** All 10 BIP-39 wordlists matching `open-ledger-biz/src/mnemonic.rs`. */
export const BIP39_WORDLISTS: Record<Bip39Language, string[]> = {
  en: EN,
  'zh-Hans': ZH_SIMP,
  'zh-Hant': ZH_TRAD,
  cs: CS,
  fr: FR,
  it: IT,
  ja: JA,
  ko: KO,
  pt: PT,
  es: ES,
};

export const BIP39_LANGUAGE_LABELS: Record<Bip39Language, string> = {
  en: 'English',
  'zh-Hans': '简体中文',
  'zh-Hant': '繁體中文',
  ja: '日本語',
  ko: '한국어',
  fr: 'Français',
  es: 'Español',
  it: 'Italiano',
  cs: 'Čeština',
  pt: 'Português',
};

/** Bytes per wordlist index (u16 big-endian; BIP-39 indices 0–2047 fit in 11 bits). */
export const BYTES_PER_WORD = 2;
/** Maximum matched wordlist indices participating in entropy (frozen by D-019). */
export const MAX_INDICES = 1024;
/** Maximum riddle Unicode characters considered before tokenization (frozen by D-019). */
export const MAX_ENIGMA_CAP = 1024;

// CJK languages tokenize per non-whitespace character; others tokenize by whitespace + lowercase.
const CJK_LANGS = new Set<Bip39Language>(['zh-Hans', 'zh-Hant', 'ja']);

// Cached O(1) word -> index lookup per wordlist.
const _wordIndexCache = new Map<Bip39Language, Map<string, number>>();
function getWordIndex(lang: Bip39Language): Map<string, number> {
  let cache = _wordIndexCache.get(lang);
  if (!cache) {
    cache = new Map(BIP39_WORDLISTS[lang].map((w, i) => [w, i]));
    _wordIndexCache.set(lang, cache);
  }
  return cache;
}

/** Tokenize riddle text according to wordlist language (mirrors Rust `enigma::tokenize`). */
export function tokenize(text: string, lang: Bip39Language): string[] {
  if (CJK_LANGS.has(lang)) {
    return Array.from(text).filter((c) => c.trim() !== '');
  }
  return text
    .split(/\s+/)
    .filter((w) => w.length > 0)
    .map((w) => w.toLowerCase());
}

/** Step 1: riddle text -> matched wordlist tokens (mirrors Rust `enigma::match_tokens`). */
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

/** Count matched wordlist tokens for UI feedback (mirrors Rust `enigma::match_count`). */
export function matchCount(text: string, lang: Bip39Language): number {
  return matchTokens(text, lang).length;
}

/** Step 2: tokens -> u16 wordlist indices (mirrors Rust `enigma::tokens_to_indices`). */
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

/** Step 3: u16 indices -> big-endian byte sequence (mirrors Rust `enigma::indices_to_bytes`). */
export function indicesToBytes(indices: number[]): Uint8Array {
  const count = Math.min(indices.length, MAX_INDICES);
  const bytes = new Uint8Array(count * BYTES_PER_WORD);
  for (let i = 0; i < count; i++) {
    bytes[i * BYTES_PER_WORD] = (indices[i] >> 8) & 0xff;
    bytes[i * BYTES_PER_WORD + 1] = indices[i] & 0xff;
  }
  return bytes;
}

/** Step 4: entropy bytes + secret -> 32-byte final entropy (mirrors Rust `enigma::finalize_entropy`). */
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

/** Full entropy pipeline (mirrors Rust `enigma::derive_entropy`). */
export function deriveEntropy(text: string, lang: Bip39Language, salt: string): Uint8Array {
  const tokens = matchTokens(text, lang);
  const indices = tokensToIndices(tokens, lang);
  const bytes = indicesToBytes(indices);
  return finalizeEntropy(bytes, salt);
}

/** Hex-encoded 32-byte entropy (mirrors Rust `enigma::entropy_hex`). */
export function entropyHex(text: string, lang: Bip39Language, salt: string): string {
  return bytesToHex(deriveEntropy(text, lang, salt));
}

/** 32-byte entropy -> 24-word mnemonic in target BIP-39 language. */
export function entropyToMnemonic(entropy: Uint8Array, lang: Bip39Language = 'en'): string {
  return bip39.entropyToMnemonic(entropy, BIP39_WORDLISTS[lang]);
}

/** 64-char entropy hex -> 24-word mnemonic in target language (mirrors Rust `enigma::mnemonic_from_entropy`). */
export function mnemonicFromEntropy(hex: string, lang: Bip39Language): string {
  const bytes = hexToBytes(hex);
  if (bytes.length !== 32) {
    throw new Error('Entropy must be exactly 32 bytes (64 hex chars).');
  }
  return entropyToMnemonic(bytes, lang);
}

/** Mnemonic -> entropy bytes (decoded using its own wordlist). */
export function mnemonicToEntropy(mnemonic: string, lang: Bip39Language = 'en'): Uint8Array {
  return bip39.mnemonicToEntropy(mnemonic.trim(), BIP39_WORDLISTS[lang]);
}

/** Re-encode the same entropy in another BIP-39 wordlist for display only. */
export function reencodeMnemonic(
  mnemonic: string,
  fromLang: Bip39Language,
  toLang: Bip39Language,
): string {
  return entropyToMnemonic(mnemonicToEntropy(mnemonic, fromLang), toLang);
}

function parsePath(path: string): number[] {
  return path
    .split('/')
    .slice(1)
    .map((seg) => {
      const hardened = seg.endsWith("'");
      const index = parseInt(hardened ? seg.slice(0, -1) : seg, 10);
      return hardened ? (0x80000000 | index) >>> 0 : index;
    });
}

function pathToString(components: number[]): string {
  return (
    'm/' +
    components
      .map((c) => {
        const h = (c & 0x80000000) !== 0;
        const i = c & 0x7fffffff;
        return h ? `${i}'` : `${i}`;
      })
      .join('/')
  );
}

export type ChainKey = 'eth' | 'sol' | 'btc' | 'tron' | 'sui';

/** Number of accounts derived per chain (indices 0 .. ACCOUNT_COUNT-1). */
export const ACCOUNT_COUNT = 5;

/** Default BIP-44 / BIP-84 derivation paths matching Open Ledger device. */
export function chainPath(chain: ChainKey, index: number): number[] {
  switch (chain) {
    case 'eth':
      return parsePath(`m/44'/60'/0'/0/${index}`);
    case 'btc':
      return parsePath(`m/84'/0'/0'/0/${index}`);
    case 'tron':
      return parsePath(`m/44'/195'/0'/0/${index}`);
    case 'sol':
      return parsePath(`m/44'/501'/${index}'/0'`);
    case 'sui':
      return parsePath(`m/44'/784'/${index}'/0'/0'`);
  }
}

/** BIP-32 (secp256k1) private key derivation for ETH / BTC / TRON. */
function deriveSecp256k1PrivateKey(seed: Uint8Array, pathComponents: number[]): Uint8Array {
  const root = HDKey.fromMasterSeed(seed);
  const child = root.derive(pathToString(pathComponents));
  if (!child.privateKey) throw new Error('No private key derived');
  return child.privateKey;
}

const SLIP10_ED25519_KEY = new TextEncoder().encode('ed25519 seed');

/** SLIP-10 Ed25519 private key derivation for SOL / SUI (all-hardened paths only). */
function deriveSlip10Ed25519PrivateKey(seed: Uint8Array, pathComponents: number[]): Uint8Array {
  const master = hmac(sha512, SLIP10_ED25519_KEY, seed);
  let kL = master.slice(0, 32);
  let kR = master.slice(32);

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

function sha256d(data: Uint8Array): Uint8Array {
  return sha256(sha256(data));
}

function base58check(payload: Uint8Array): string {
  return base58.encode(concatBytes(payload, sha256d(payload).slice(0, 4)));
}

function eip55Checksum(address: string): string {
  const hashed = bytesToHex(keccak_256(new TextEncoder().encode(address)));
  return address
    .split('')
    .map((c, i) => (parseInt(hashed[i], 16) >= 8 ? c.toUpperCase() : c))
    .join('');
}

/** ETH: keccak256(uncompressedPubKey[1:]) last 20 bytes -> EIP-55 checksum address. */
function ethAddressFromPrivKey(privKey: Uint8Array): string {
  const pubKey = secp256k1.getPublicKey(privKey, false);
  const hash = keccak_256(pubKey.slice(1));
  const raw = bytesToHex(hash.slice(12));
  return '0x' + eip55Checksum(raw);
}

/** SOL: base58(ed25519 pubkey). */
function solanaAddressFromPrivKey(privKey: Uint8Array): string {
  return base58.encode(ed25519.getPublicKey(privKey));
}

/** BTC P2WPKH native SegWit: bech32('bc', [0, ...hash160(compressedPubKey)]). */
function btcP2wpkhAddressFromPrivKey(privKey: Uint8Array): string {
  const pubKey = secp256k1.getPublicKey(privKey, true);
  const pubKeyHash = ripemd160(sha256(pubKey));
  const words = bech32.toWords(pubKeyHash);
  return bech32.encode('bc', [0, ...words]);
}

/** TRON: 0x41 || keccak256(uncompressedPubKey[1:]) last 20 bytes -> base58check. */
function tronAddressFromPrivKey(privKey: Uint8Array): string {
  const pubUncompressed = secp256k1.getPublicKey(privKey, false);
  const hash = keccak_256(pubUncompressed.slice(1));
  return base58check(concatBytes(new Uint8Array([0x41]), hash.slice(12)));
}

/** SUI: blake2b-256(0x00 || ed25519 pubkey) -> "0x{hex}". */
function suiAddressFromPubKey(pubKey: Uint8Array): string {
  const bytes = new Uint8Array(33);
  bytes[0] = 0x00; // Ed25519 scheme flag
  bytes.set(pubKey, 1);
  return '0x' + bytesToHex(blake2b(bytes, { dkLen: 32 }));
}

/**
 * Chain-native wallet-importable private key encoding (matches ADR-011 §3
 * `open-ledger-biz/src/export.rs`).
 */
export function encodePrivateKey(
  chain: ChainKey,
  privKey: Uint8Array,
): { value: string; label: string } {
  switch (chain) {
    case 'eth':
      return { value: '0x' + bytesToHex(privKey), label: '0x hex' };
    case 'btc':
      return {
        value: base58check(concatBytes(new Uint8Array([0x80]), privKey, new Uint8Array([0x01]))),
        label: 'WIF',
      };
    case 'sol':
      return {
        value: base58.encode(concatBytes(privKey, ed25519.getPublicKey(privKey))),
        label: 'base58 · 64B',
      };
    case 'tron':
      return { value: bytesToHex(privKey), label: 'hex' };
    case 'sui':
      return {
        value: bech32.encode('suiprivkey', bech32.toWords(concatBytes(new Uint8Array([0x00]), privKey))),
        label: 'bech32',
      };
  }
}

export interface ChainAccountInfo {
  path: string;
  address: string;
  /** Wallet-importable private key (ETH 0x hex, BTC WIF, SOL base58 64B, TRON hex, SUI bech32). */
  privateKey: string;
  /** Short format label for UI display. */
  privateKeyLabel: string;
}

export interface EnigmaResult {
  lang: Bip39Language;
  langLabel: string;
  matchedTokens: number;
  maxTokens: number;
  saltProvided: boolean;
  passphraseProvided: boolean;
  entropyHex: string;
  mnemonic: string; // 24-word English BIP-39 mnemonic (canonical device output)
  mnemonicZh: string; // Simplified Chinese display-only encoding of the same entropy
  mnemonicAlt: string; // Selected wordlist display-only encoding of the same entropy
  accounts: {
    eth: ChainAccountInfo[];
    sol: ChainAccountInfo[];
    btc: ChainAccountInfo[];
    tron: ChainAccountInfo[];
    sui: ChainAccountInfo[];
  };
}

/**
 * Riddle + secret -> deterministic 24-word English mnemonic + 5 chains × ACCOUNT_COUNT accounts.
 * Byte-compatible with `open-ledger-app/crates/open-ledger-biz/src/enigma.rs` (D-019).
 */
export async function enigmaGenerate(
  text: string,
  lang: Bip39Language,
  salt: string,
  passphrase = '',
): Promise<EnigmaResult> {
  if (!text.trim() && salt === '') {
    throw new Error('Please enter a riddle text or secret key.');
  }

  const tokens = matchTokens(text, lang);
  const indices = tokensToIndices(tokens, lang);
  const finalEntropy = finalizeEntropy(indicesToBytes(indices), salt);
  const finalEntropyHex = bytesToHex(finalEntropy);

  // Canonical mnemonic is ALWAYS English (matches Rust `enigma::generate`).
  const mnemonic = entropyToMnemonic(finalEntropy, 'en');
  // Display-only re-encodings of the same 32-byte entropy (matches Rust `enigma::mnemonic_from_entropy`).
  const mnemonicZh = entropyToMnemonic(finalEntropy, 'zh-Hans');
  const mnemonicAlt = entropyToMnemonic(finalEntropy, lang);

  // Seed is ALWAYS derived from the English 24-word mnemonic.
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

    const ethEncoded = encodePrivateKey('eth', ethPriv);
    const solEncoded = encodePrivateKey('sol', solPriv);
    const btcEncoded = encodePrivateKey('btc', btcPriv);
    const tronEncoded = encodePrivateKey('tron', tronPriv);
    const suiEncoded = encodePrivateKey('sui', suiPriv);

    accounts.eth.push({
      path: pathToString(ethPath),
      address: ethAddressFromPrivKey(ethPriv),
      privateKey: ethEncoded.value,
      privateKeyLabel: ethEncoded.label,
    });
    accounts.sol.push({
      path: pathToString(solPath),
      address: solanaAddressFromPrivKey(solPriv),
      privateKey: solEncoded.value,
      privateKeyLabel: solEncoded.label,
    });
    accounts.btc.push({
      path: pathToString(btcPath),
      address: btcP2wpkhAddressFromPrivKey(btcPriv),
      privateKey: btcEncoded.value,
      privateKeyLabel: btcEncoded.label,
    });
    accounts.tron.push({
      path: pathToString(tronPath),
      address: tronAddressFromPrivKey(tronPriv),
      privateKey: tronEncoded.value,
      privateKeyLabel: tronEncoded.label,
    });
    accounts.sui.push({
      path: pathToString(suiPath),
      address: suiAddressFromPubKey(ed25519.getPublicKey(suiPriv)),
      privateKey: suiEncoded.value,
      privateKeyLabel: suiEncoded.label,
    });
  }

  return {
    lang,
    langLabel: BIP39_LANGUAGE_LABELS[lang],
    matchedTokens: tokens.length,
    maxTokens: MAX_INDICES,
    saltProvided: salt !== '',
    passphraseProvided: passphrase !== '',
    entropyHex: finalEntropyHex,
    mnemonic,
    mnemonicZh,
    mnemonicAlt,
    accounts,
  };
}
