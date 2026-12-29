/* Made-up accounts that only exist in the throwaway test database. */
export const PARENT = { username: 'me.thu', password: 'chi-de-thu', name: 'Mẹ Thử' };
export const KID = { username: 'bi.thu', password: '4821', name: 'Bi' };
/** Has no lessons yet. */
export const NEW_KID = { username: 'ti.thu', password: '4821', name: 'Tí' };
export const LOCKED_KID = { username: 'na.thu', password: '4821', name: 'Na' };
/** One child for every test that studies, so tests never touch each other's progress. They live in a home of their own: the page of a parent draws every child, and a page with 87 of them is 80,000 pixels high. */
export const LEARNERS = Array.from({ length: 85 }, (_, i) => ({ username: `hoc${i}.thu`, password: '4821', name: 'Bông' }));
/** A family of its own for every test of the parent area. The children have no lessons yet. */
export const HOMES = Array.from({ length: 28 }, (_, i) => ({ parent: { username: `nha${i}.thu`, password: 'chi-de-thu', name: 'Mẹ Sen' }, kids: [{ username: `sen${i}.thu`, password: '4821', name: 'Sen', age: 6, avatar: 'butterfly' }, { username: `cuoi${i}.thu`, password: '4821', name: 'Cuội', age: 5, avatar: 'buffalo' }] as const }));
export const GUESSED_KID = { username: 'tom.thu', password: '4821', name: 'Tôm' };
/** The site of whole.spec.ts: it has a server, a database and a library of its own, because it changes the library while the site is running. */
export const WHOLE = { port: 8789, state: '.wrangler/whole', library: '.wrangler/whole/library' };
export const WHOLE_HOME = HOMES[0]!;
