/* Made-up accounts that only exist in the throwaway test database. */
export const PARENT = { username: 'me.thu', password: 'chi-de-thu', name: 'Mẹ Thử' };
export const KID = { username: 'bi.thu', password: '4821', name: 'Bi' };
/** Has no lessons yet. */
export const NEW_KID = { username: 'ti.thu', password: '4821', name: 'Tí' };
export const LOCKED_KID = { username: 'na.thu', password: '4821', name: 'Na' };
/** One child for every test that studies, so tests never touch each other's progress. */
export const LEARNERS = Array.from({ length: 40 }, (_, i) => ({ username: `hoc${i}.thu`, password: '4821', name: 'Bông' }));
export const GUESSED_KID = { username: 'tom.thu', password: '4821', name: 'Tôm' };
