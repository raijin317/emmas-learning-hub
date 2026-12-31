/* A sign-in belongs to one visit. Closing the website ends the visit, also when the browser itself stays open or opens its old tabs again:
   whoever comes next has to sign in. The server cannot see that a tab was closed, so the page finds out when it starts. */
const HERE = 'emma-visit', /** Every open tab holds this lock; the browser lets go of it when the tab closes. */ OPEN = 'emma-open', /** Longer than any page needs to load again, in milliseconds. */ BLINK = 15_000;

/** The browser keeps this note for one tab. It says when the page in that tab was last left; 0 while the page is open. */
const leftAt = () => { try { const note = sessionStorage.getItem(HERE); return note === null ? null : Number(note); } catch { return null; } };
const write = (time: number) => { try { sessionStorage.setItem(HERE, String(time)); } catch { /* without storage every start is a new visit */ } };

/** False when the website was closed since somebody signed in: this tab is new or was opened again by the browser, and no other tab is open. */
async function goesOn(): Promise<boolean> {
  const left = leftAt(), how = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type;
  /* A browser that opens its old tabs again brings back this note and the cookie too, but it calls that going back in history. */
  if (left !== null && how !== 'back_forward' && (how === 'reload' || !left || Date.now() - left < BLINK)) return true;
  try {
    const open = async () => !!(await navigator.locks.query()).held?.some(l => l.name === OPEN);
    if (!(await open())) return false;
    await new Promise(r => setTimeout(r, 400)); return await open(); // a tab that has just been closed lets go a moment later
  } catch { return false; }
}
/** Asked once, when the page starts. */
export const sameVisit: Promise<boolean> = goesOn().then(same => {
  write(0);
  addEventListener('pagehide', () => write(Date.now())); addEventListener('pageshow', () => write(0));
  void navigator.locks?.request(OPEN, { mode: 'shared' }, () => new Promise(() => {})).catch(() => {});
  return same;
});
