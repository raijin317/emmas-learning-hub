/* Password storage: HMAC-SHA256 with a random salt per account and the server's secret (docs/PLAN.md section 2).
   Runs in the Worker and in the Node scripts, so it only uses Web Crypto. */
const encoder = new TextEncoder();
const hex = (bytes: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');

export const randomCode = (bytes = 32) => hex(crypto.getRandomValues(new Uint8Array(bytes)));
export const sha256 = async (text: string) => hex(await crypto.subtle.digest('SHA-256', encoder.encode(text)));

/** For a site that was put online without a secret of its own. */
const BUILT_IN = 'emmas-learning-hub-built-in-secret-0001';
export async function hashPassword(own: string | undefined, salt: string, password: string): Promise<string> {
  const secret = own || BUILT_IN;
  if (secret.length < 32) throw new Error('AUTH_SECRET is shorter than 32 characters');
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, encoder.encode(`${salt}:${password.normalize('NFC')}`)));
}

/** Compares two hashes without stopping at the first difference. */
export function sameHash(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
