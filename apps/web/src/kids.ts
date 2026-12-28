/* Children who signed in on this device before, so a child who cannot type yet only taps a face. Kept on this device only; no password. */
export interface Kid { username: string; name: string; avatar: string }
const KEY = 'emma-kids', MAX = 6;

export function rememberedKids(): Kid[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((k): k is Kid => typeof k?.username === 'string' && typeof k?.name === 'string' && typeof k?.avatar === 'string') : [];
  } catch { return []; }
}
export function rememberKid(kid: Kid) {
  try { localStorage.setItem(KEY, JSON.stringify([kid, ...rememberedKids().filter(k => k.username !== kid.username)].slice(0, MAX))); } catch { /* private browsing */ }
}
