/**
 * Password / secret key strength estimator (UI hint only, pure client-side).
 *
 * Estimates brute-force search space from character pool size and length,
 * down-weighting low-uniqueness repeated characters. Heuristic only — real
 * security still depends on unpredictability of both riddle and secret key.
 */
export type StrengthLevel = 'veryWeak' | 'weak' | 'fair' | 'strong' | 'veryStrong';

export interface PasswordStrength {
  score: 1 | 2 | 3 | 4;
  level: StrengthLevel;
  bits: number;
}

export function evaluatePasswordStrength(password: string): PasswordStrength | null {
  if (password === '') return null;

  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) {
    pool += /[^\x20-\x7e]/.test(password) ? 200 : 33;
  }
  if (pool === 0) pool = 10;

  let bits = password.length * Math.log2(pool);

  const unique = new Set(password).size;
  if (unique === 1) bits = Math.min(bits, 8);
  else if (unique <= 2 && password.length >= 8) bits *= 0.5;

  bits = Math.round(bits);

  if (bits < 28) return { score: 1, level: 'veryWeak', bits };
  if (bits < 40) return { score: 2, level: 'weak', bits };
  if (bits < 60) return { score: 3, level: 'fair', bits };
  if (bits < 80) return { score: 4, level: 'strong', bits };
  return { score: 4, level: 'veryStrong', bits };
}
