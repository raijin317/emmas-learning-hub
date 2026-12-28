import { useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
const tell = () => listeners.forEach(run => run());
window.addEventListener('popstate', tell);

export function go(path: string, replace = false) {
  if (path === location.pathname) return;
  history[replace ? 'replaceState' : 'pushState'](null, '', path);
  window.scrollTo(0, 0);
  tell();
}
export const usePath = () => useSyncExternalStore(run => { listeners.add(run); return () => listeners.delete(run); }, () => location.pathname);
