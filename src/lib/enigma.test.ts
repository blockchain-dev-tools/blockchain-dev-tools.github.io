import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { bytesToHex } from '@noble/hashes/utils.js';

import {
  BIP39_WORDLISTS,
  MAX_ENIGMA_CAP,
  MAX_INDICES,
  deriveEntropy,
  enigmaGenerate,
  entropyHex,
  entropyToMnemonic,
  finalizeEntropy,
  indicesToBytes,
  matchCount,
  matchTokens,
  mnemonicFromEntropy,
  tokenize,
  tokensToIndices,
} from './enigma.ts';
import { evaluatePasswordStrength } from './strength.ts';

/**
 * Authoritative test vectors extracted directly from the Rust truth source:
 * `repos/open-ledger-app/crates/open-ledger-biz/src/enigma.rs` + `export.rs` (D-019 / ADR-011 §3).
 */
describe('Enigma D-019 byte-for-byte parity with open-ledger-app (Rust)', () => {
  it('freezes D-019 constants at 1024', () => {
    assert.equal(MAX_INDICES, 1024);
    assert.equal(MAX_ENIGMA_CAP, 1024);
  });

  it('step-by-step English vector (<=16 words): abandon ability about + test', () => {
    assert.deepEqual(tokenize('ABANDON  ability\tabout', 'en'), ['abandon', 'ability', 'about']);
    assert.deepEqual(matchTokens('abandon zzz about', 'en'), ['abandon', 'about']);

    const tokens = matchTokens('abandon ability about', 'en');
    assert.deepEqual(tokens, ['abandon', 'ability', 'about']);
    assert.equal(matchCount('abandon ability about', 'en'), 3);

    const indices = tokensToIndices(tokens, 'en');
    assert.deepEqual(indices, [0, 1, 3]);

    const bytes = indicesToBytes(indices);
    assert.equal(bytesToHex(bytes), '000000010003');

    const entropy = finalizeEntropy(bytes, 'test');
    assert.equal(
      bytesToHex(entropy),
      '2c62100bfb996b03f3379a5e0d796e6ed62a9f7657649780fb08fc3fde72cecb',
    );
    assert.equal(
      entropyToMnemonic(entropy, 'en'),
      'cluster awesome actual warm note limit smoke viable fun hint fortune tank glance exile sun uncle nurse amazing season wear worth defense depth idea',
    );
  });

  it('English <=16 full derivation + 5-chain addresses & ADR-011 private keys', async () => {
    const res = await enigmaGenerate('abandon ability about', 'en', 'test');
    assert.equal(res.matchedTokens, 3);
    assert.equal(res.maxTokens, 1024);
    assert.equal(
      res.entropyHex,
      '2c62100bfb996b03f3379a5e0d796e6ed62a9f7657649780fb08fc3fde72cecb',
    );
    assert.equal(
      res.mnemonic,
      'cluster awesome actual warm note limit smoke viable fun hint fortune tank glance exile sun uncle nurse amazing season wear worth defense depth idea',
    );
    assert.equal(
      res.mnemonicZh,
      '元 关 们 罩 禁 庭 梯 盈 孔 谁 汽 骗 纸 升 雕 呵 昌 经 胸 霞 饿 眼 育 希',
    );
    assert.equal(res.accounts.eth[0].address, '0xBFFC5C08479FC61238e5A7C9b296b7393e0085ec');
    assert.equal(
      res.accounts.eth[0].privateKey,
      '0xc0a80a5111c0a966390a4b247525aa03a1c302769920a5309fd16202d6c7e4ec',
    );
    assert.equal(res.accounts.btc[0].address, 'bc1q40lp9rxhc9q5fl85eavemt6mgch9pk9jju5arw');
    assert.equal(
      res.accounts.btc[0].privateKey,
      'L1sGJ7snQ576oKCdB6uJqYsgsD7AFck4gj98PrqCTDL3avsHNjQ2',
    );
    assert.equal(res.accounts.sol[0].address, 'GxuTTmuMpPZyibH8Tsnnem5vMTvPy3GpqDV2nhH3MmZW');
    assert.equal(
      res.accounts.sol[0].privateKey,
      '28CrVFFV3EimEuBXfmoMw9y91xqu4zY65qTeQMLJHvTQ63tt1TshWuoqfYbRpe68p4HqxFfumni89fCQAptSe2fN',
    );
    assert.equal(res.accounts.tron[0].address, 'TUq4K9Pk7MfZueAHfhPfDsbZFGUfWVyBcm');
    assert.equal(
      res.accounts.tron[0].privateKey,
      'e50b35dcef36a63fdac5aa235a8d59de8debf580c17e370a4bca3c8a03fa06b8',
    );
    assert.equal(
      res.accounts.sui[0].address,
      '0x121b12706843e6e4206900158ffbc9df6c14ab44948f0af0d47c667b9b3189e5',
    );
    assert.equal(
      res.accounts.sui[0].privateKey,
      'suiprivkey1qr4fce7qknt0hfgkvnjjvdurtzyzrehzksh5xfcxguxkquz4g8gwq58nvac',
    );
    assert.equal(res.accounts.eth[1].address, '0x56edFb298b8e043BC0ac80Bd5B96368D38222316');
    assert.equal(res.accounts.sol[1].address, '7JWjGGmYUWDAdYioVrbLN1jMGnetFGRg7tSeR8yL7EMK');
  });

  it('English empty salt omits salt hash (matches Rust)', async () => {
    const res = await enigmaGenerate('abandon ability about', 'en', '');
    assert.equal(res.saltProvided, false);
    assert.equal(
      res.entropyHex,
      '2f4f868eb3638f595f926931242a059cf619cbe03fa8f817d4007d8f2e4c7580',
    );
    assert.equal(
      res.mnemonic,
      'consider label photo grocery decline protect layer essay couple candy lift delay ghost tourist liberty vital way salt abandon wild very change stock border',
    );
    assert.equal(res.accounts.eth[0].address, '0x066F72e3836497A41D659F27BF2144148e54d19C');
    assert.equal(res.accounts.btc[0].address, 'bc1qm5ngen8w9mu33hnsa9w9muj8xhjs0jca956z5m');
    assert.equal(res.accounts.sol[0].address, 'ApWh1YJxFBQzjPbAoq59KchGwDpdviJeZZCTbd6Z4wrm');
    assert.equal(res.accounts.tron[0].address, 'TPR3NFnr49biHgHA7dwid62xCycNbjF2UR');
    assert.equal(
      res.accounts.sui[0].address,
      '0x11f89822c20f595afcb58ba88824cd81ae2b613b69d580bf414c983525353b95',
    );
  });

  it('Simplified Chinese <=16 words: 床前明月光 + 1234', async () => {
    const tokens = matchTokens('床前明月光', 'zh-Hans');
    assert.deepEqual(tokens, ['床', '前', '明', '月', '光']);
    assert.deepEqual(tokensToIndices(tokens, 'zh-Hans'), [1051, 114, 143, 168, 263]);
    assert.equal(bytesToHex(indicesToBytes([1051, 114, 143, 168, 263])), '041b0072008f00a80107');

    const res = await enigmaGenerate('床前明月光', 'zh-Hans', '1234');
    assert.equal(res.matchedTokens, 5);
    assert.equal(
      res.entropyHex,
      'd8b3a4adf26bcbdac6500e1d253dafaa096836a1d565c5a70986831091afe95e',
    );
    assert.equal(
      res.mnemonic,
      'suffer outdoor clock tooth royal uniform bone achieve brush clarify hip favorite notable brave mansion protect shield debate giant alert animal subject pistol seat',
    );
    assert.equal(res.accounts.eth[0].address, '0x4AE448095A52282CFd4b821EC880aa9718C2a9fC');
    assert.equal(res.accounts.btc[0].address, 'bc1qswzufgarxl8a8hfutr3h0kj6pk0ghdm565hr3u');
    assert.equal(res.accounts.sol[0].address, 'HCyNMMJtT4whnQqmMsFVVb1Ht7fAQRrMMKr5e6vCrHc6');
    assert.equal(res.accounts.tron[0].address, 'TJG4iyoXgaZ5e9ZqNDB9mcbtvvsEjBRcHs');
    assert.equal(
      res.accounts.sui[0].address,
      '0x7c1d1fb6096362fa0977573ddc9eacb301d61c84b530010570351256aba8d7b7',
    );
  });

  it('Simplified Chinese >16 words (19 hits, 《静夜思》) + passphrase parity', async () => {
    const riddle = '床前明月光，疑是地上霜。举头望明月，低头思故乡。';
    const tokens = matchTokens(riddle, 'zh-Hans');
    assert.equal(tokens.length, 19);
    assert.equal(tokens.join(''), '床前明月光疑是地上举头望明月低头思故乡');
    assert.deepEqual(tokensToIndices(tokens, 'zh-Hans'), [
      1051, 114, 143, 168, 263, 1357, 2, 27, 13, 528, 212, 522, 143, 168, 384, 212, 289, 611, 941,
    ]);

    const res = await enigmaGenerate(riddle, 'zh-Hans', '1234');
    assert.equal(res.matchedTokens, 19);
    assert.equal(
      res.entropyHex,
      '852be79f9f24282c0ec602efc0080625d088f09c3da2dc86b0c538ea4bc0f5ca',
    );
    assert.equal(
      res.mnemonic,
      'lunch game tree dinner dream bid deposit scare used able account entry ancient joke ill reform symptom culture course impact pigeon there strong expect',
    );
    assert.equal(res.accounts.eth[0].address, '0x8D214cFE263E362770d304bC01D1fA1F9485b6F5');
    assert.equal(res.accounts.btc[0].address, 'bc1qlfw5cl6zqvl3agy0degazf8mg4hmnh26lu4ksa');
    assert.equal(res.accounts.sol[0].address, '9QAjiuwasjYdNnaefgbcc2i5VfvrCMfsBHMshKyu9H1H');
    assert.equal(res.accounts.tron[0].address, 'TN8rQBNmKzFhDa9gC94MopNHcsY6WjAgn9');
    assert.equal(
      res.accounts.sui[0].address,
      '0xeb5da11b91c3ea7864eca716db5358c73a73a454577e6dabd74a2207042c2ac7',
    );

    // Must differ from the legacy 16-word truncation!
    const first16 = tokens.slice(0, 16).join('');
    assert.notEqual(entropyHex(riddle, 'zh-Hans', '1234'), entropyHex(first16, 'zh-Hans', '1234'));

    // With BIP-39 passphrase: mnemonic unchanged, all 5 chain addresses & keys change cleanly to Rust output
    const withPass = await enigmaGenerate(riddle, 'zh-Hans', '1234', 'openledger');
    assert.equal(withPass.mnemonic, res.mnemonic);
    assert.equal(withPass.accounts.eth[0].address, '0x66A55604B472378b06A9954D50F87E4246c63A6f');
    assert.equal(
      withPass.accounts.eth[0].privateKey,
      '0x022e0ed859e87cedc3c0fca1d8b7b87e27e7c70c91539e05f363d466631aad7f',
    );
    assert.equal(withPass.accounts.btc[0].address, 'bc1q62zjpegecgl97cjyas27qkvcsp582a5wmzuyre');
    assert.equal(
      withPass.accounts.btc[0].privateKey,
      'Kzsi56LWCpZYAyPt4nnk9ZanwTm9kNZqRwmqf74Z4abuqKQkzqkP',
    );
    assert.equal(withPass.accounts.sol[0].address, '3UxSLWqFJBca4xuH2hF452ePD2pDWNricJU2T27hZuem');
    assert.equal(withPass.accounts.tron[0].address, 'TCxBWf4DQ8CvSHg1uZR7JBfoin9doZRsn1');
    assert.equal(
      withPass.accounts.sui[0].address,
      '0x6cd42fc2b571af05914553604e909f3b591217c33c71808cfb66b422635b8a96',
    );
    assert.equal(withPass.accounts.eth[1].address, '0x98e136839412d1DFF1CE30cbB03279FD2712F976');
    assert.equal(withPass.accounts.sol[1].address, 'xBqCVBJ8AXZp5MG4MSgYcm4CgVz9CHL3Hb5Q6atJuz2');
  });

  it('Simplified Chinese >48 words (159 hits, 《将进酒》)', async () => {
    const riddle =
      '君不见黄河之水天上来，奔流到海不复回。君不见高堂明镜悲白发，朝如青丝暮成雪。人生得意须尽欢，莫使金樽空对月。天生我材必有用，千金散尽还复来。烹羊宰牛且为乐，会须一饮三百杯。岑夫子，丹丘生，将进酒，杯莫停。与君歌一曲，请君为我倾耳听。钟鼓馔玉不足贵，但愿长醉不复醒。古来圣贤皆寂寞，惟有饮者留其名。陈王昔时宴平乐，斗酒十千恣欢谑。主人何为言少钱，径须沽取对君酌。五花马，千金裘，呼儿将出换美酒，与尔同销万古愁。';

    const tokens = matchTokens(riddle, 'zh-Hans');
    assert.equal(tokens.length, 159);
    const first48 = tokens.slice(0, 48).join('');
    assert.notEqual(entropyHex(riddle, 'zh-Hans', '1234'), entropyHex(first48, 'zh-Hans', '1234'));

    const res = await enigmaGenerate(riddle, 'zh-Hans', '1234');
    assert.equal(res.matchedTokens, 159);
    assert.equal(
      res.entropyHex,
      '5dd9a7bb11f2a10f355b69774a17278a056e4a0aa8590aa0ffb5aa0b991bc8ce',
    );
    assert.equal(
      res.mnemonic,
      'fruit snake uphold catalog claw maple step honey jar expose size beef finger celery click arctic apple among uniform favorite ridge mistake case soda',
    );
    assert.equal(res.accounts.eth[0].address, '0x7C11E068a2423fC1DD365dba51944c77e6BF2e54');
    assert.equal(res.accounts.btc[0].address, 'bc1qqc88efmdl7vcw7erydp3ee722lgmu8zw63p03w');
    assert.equal(res.accounts.sol[0].address, 'EPNvZyxZWq6SjvQqQfmMg1hMyciU2EzAYzMhsLvXtG5');
    assert.equal(res.accounts.tron[0].address, 'TSiFmD2CM63vrvt2WWQJvhpqBP4bKC1t5r');
    assert.equal(
      res.accounts.sui[0].address,
      '0x9e7bc13ec07449bdeee53f388ac75c3591bd861fecfb85a9e9accbdf0db1f609',
    );
  });

  it('English >16 words (20 hits) and >48 words (60 hits)', async () => {
    const en20 = BIP39_WORDLISTS.en.slice(0, 20).join(' ');
    const r20 = await enigmaGenerate(en20, 'en', 'salt20');
    assert.equal(r20.matchedTokens, 20);
    assert.equal(
      r20.entropyHex,
      'feed569295e3ebce151af1aac5caa6d7c59b66653c6231e906a622c2477d720f',
    );
    assert.equal(
      r20.mnemonic,
      'year height pigeon cloth dirt train federal funny print comic predict question fluid rebel neutral middle cradle else praise easily caught salt sight urge',
    );
    assert.equal(r20.accounts.eth[0].address, '0x4dC9e43aD0221aD2f42DDd41f1Fc68E0843e13F1');
    assert.equal(r20.accounts.btc[0].address, 'bc1qlcdz8vgcycmu0vvwq6u53l8m0mvkpumnxu9pd3');

    const en60 = BIP39_WORDLISTS.en.slice(0, 60).join(' ');
    const r60 = await enigmaGenerate(en60, 'en', 'salt60');
    assert.equal(r60.matchedTokens, 60);
    assert.equal(
      r60.entropyHex,
      '77e21b59af8e255f626fa7eaae7da19ff7fcb0a30e3f5eb1f736ba0dffadd5f6',
    );
    assert.equal(
      r60.mnemonic,
      'jewel awkward stool gallery time quick meadow visual turkey initial half divide lemon flame method side gadget moral soap inject that street fit super',
    );
    assert.equal(r60.accounts.eth[0].address, '0xF6882647D46FEa50cfD9BA481D94d038Ec378F05');
    assert.equal(r60.accounts.sui[0].address, '0xdb229b882a0d7ab7c138180580319bbdc2f76d79a39a8dd9e48c6f590fef9755');
  });

  it('Traditional Chinese (zh-Hant) & Japanese (ja) CJK boundary parity', async () => {
    const resHant = await enigmaGenerate(
      '床前明月光，疑是地上霜。舉頭望明月，低頭思故鄉。',
      'zh-Hant',
      '1234',
    );
    assert.equal(resHant.matchedTokens, 19);
    assert.equal(
      resHant.entropyHex,
      '852be79f9f24282c0ec602efc0080625d088f09c3da2dc86b0c538ea4bc0f5ca',
    );
    assert.equal(
      resHant.mnemonicAlt,
      '遇 吧 錦 底 勢 最 狀 戲 揉 是 為 似 等 款 秋 埔 虧 市 際 亮 舍 盜 飲 抗',
    );
    assert.equal(resHant.accounts.eth[0].address, '0x8D214cFE263E362770d304bC01D1fA1F9485b6F5');

    // Japanese is tokenized per character in Rust `is_cjk(Japanese) = true`, and BIP-39 ja wordlist
    // contains only multi-char words -> 0 matched tokens, entropy determined solely by secret.
    const resJa = await enigmaGenerate('あいこくしん あいさつ', 'ja', '1234');
    assert.equal(resJa.matchedTokens, 0);
    assert.equal(
      resJa.entropyHex,
      'd578966cf186e31ff62f989dce3b42657d0de6a3e9cba3079739f90530147d34',
    );
    assert.equal(
      resJa.mnemonic,
      'step seven open toast hotel morning suffer vessel oven impact spatial slab speak viable moral defense perfect device solar velvet fantasy any visit miracle',
    );
    assert.equal(resJa.accounts.eth[0].address, '0x87D0445366fbe2FF3A44E3BAD6F96114259E9486');
    assert.equal(resJa.accounts.btc[0].address, 'bc1qdrf5s9qvqcmg32lefuk7e3pwslqt7jzfr2tzdy');
    assert.equal(resJa.accounts.sol[0].address, 'ASLLgS7CUHsnazTbJqqhNGSTmwTFzKAdttsGvz3atKJV');
    assert.equal(resJa.accounts.tron[0].address, 'TJFgpWPMP6Fcd4goUSpLFBK1SJeH1gV6at');
    assert.equal(
      resJa.accounts.sui[0].address,
      '0x4336ead132ca7c93d42d6f1764258d093074e2f97f3987489173d08cd683252a',
    );
    assert.equal(
      mnemonicFromEntropy(resJa.entropyHex, 'en'),
      resJa.mnemonic,
    );
  });

  it('caps at MAX_ENIGMA_CAP = 1024 and MAX_INDICES = 1024', async () => {
    const overCap = '床'.repeat(1100);
    const exactCap = '床'.repeat(1024);

    assert.equal(matchCount(overCap, 'zh-Hans'), 1024);
    assert.equal(
      bytesToHex(deriveEntropy(overCap, 'zh-Hans', '1234')),
      bytesToHex(deriveEntropy(exactCap, 'zh-Hans', '1234')),
    );

    const res = await enigmaGenerate(overCap, 'zh-Hans', '1234');
    assert.equal(
      res.entropyHex,
      'f382abd2fd372afa00f294da5d058488222c37b1f557e0d139c6fe67a1f70da2',
    );
    assert.equal(
      res.mnemonic,
      'vicious best visa whip increase laptop adult family surge trial gentle aware carpet bridge sick priority this mean immune wolf key wine custom fade',
    );
    assert.equal(res.accounts.eth[0].address, '0xe48E0e5B0389fd5A2eb3c4E99dD35d8C243e631e');
    assert.equal(res.accounts.btc[0].address, 'bc1q89r7wkdlcgslr42mvt0p6nvxftk6gqljcz8kxg');
  });
});

describe('Password strength heuristic', () => {
  it('evaluates empty, weak, repeated, and strong passwords', () => {
    assert.equal(evaluatePasswordStrength(''), null);
    assert.equal(evaluatePasswordStrength('1234')?.score, 1);
    const repeated = evaluatePasswordStrength('aaaaaaaaaaaa');
    assert.equal(repeated?.score, 1);
    assert.ok((repeated?.bits ?? 99) <= 8);
    const strong = evaluatePasswordStrength('Abcdefgh1234!@');
    assert.equal(strong?.score, 4);
    assert.ok((strong?.bits ?? 0) >= 80);
    assert.ok((evaluatePasswordStrength('山重水复疑无路')?.score ?? 0) >= 3);
  });
});
