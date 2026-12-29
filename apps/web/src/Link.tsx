import type { MouseEvent, ReactNode } from 'react';
import { go } from './router.ts';

/** A link inside the site. Opening it in a new tab still works. */
export function Link({ to, className, current, children }: { to: string; className?: string; current?: boolean; children: ReactNode }) {
  const open = (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(to); };
  return <a href={to} className={className} aria-current={current ? 'page' : undefined} onClick={open}>{children}</a>;
}
