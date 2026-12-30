/* Shared by the commands that work with the copy on this computer. */
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { getPlatformProxy } from 'wrangler';
import type { Env } from '../apps/api/src/db.ts';
import { randomCode } from '../apps/api/src/passwords.ts';

export const WRANGLER = 'node_modules/wrangler/bin/wrangler.js', VITE = 'node_modules/vite/bin/vite.js', VITE_CONFIG = 'apps/web/vite.config.ts';
/** Where the local database lives. Tests point this at their own folder. */
export const STATE = process.env.LOCAL_STATE ?? '.wrangler/state';
const SECRETS = '.dev.vars';

/** Makes the secret for this computer once. It is never printed and git ignores the file. */
export function ensureSecret(): void {
  if (!existsSync(SECRETS)) writeFileSync(SECRETS, `AUTH_SECRET="${randomCode()}"\n`, { mode: 0o600 });
}

export function run(script: string, args: string[]): void {
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  if (r.status !== 0) { console.error(r.stdout, r.stderr); throw new Error(`Lệnh lỗi: ${args.join(' ')}`); }
}
/** Starts long-running tools. Stopping one, or this command, stops them all, including the helpers they start themselves. */
export function runTogether(...commands: { script: string; args: string[]; quiet?: boolean }[]): void {
  const running: ChildProcess[] = commands.map(c => spawn(process.execPath, [c.script, ...c.args], { stdio: ['ignore', c.quiet ? 'ignore' : 'inherit', 'inherit'] }));
  const stop = () => {
    for (const p of running) { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(p.pid), '/t', '/f'], { stdio: 'ignore' }); else p.kill(); }
    process.exit();
  };
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) process.on(signal, stop);
  running.forEach(p => p.on('exit', stop));
}
export const migrate = () => run(WRANGLER, ['d1', 'migrations', 'apply', 'emma-hub', '--local', '--persist-to', STATE]);
/** The lessons that go to Cloudflare with a deploy, read by apps/api/src/worker.ts. */
export function writeParcel(text: string): void { mkdirSync('dist', { recursive: true }); writeFileSync('dist/library.txt', text); }
/** The pages, for this computer: lessons come from library:sync here, so the server gets none to bring along. */
export const build = () => { run(VITE, ['build', '--config', VITE_CONFIG]); writeParcel(''); };

export async function openLocal() {
  ensureSecret();
  migrate();
  const proxy = await getPlatformProxy<Env>({ persist: { path: `${STATE}/v3` } });
  return { db: proxy.env.DB, secret: proxy.env.AUTH_SECRET, close: () => proxy.dispose() };
}
