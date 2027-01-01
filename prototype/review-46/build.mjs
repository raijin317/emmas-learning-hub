/* Packs the prototype into one page that opens with a double click: node prototype/review-46/build.mjs */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import react from '@vitejs/plugin-react';
import { build } from 'vite';

const root = join(import.meta.dirname, '../..'), out = join(root, 'dist/review-46'), voice = JSON.parse(readFileSync(join(root, 'apps/web/public/voice.json'), 'utf8')), PUBLIC = '../../apps/web/public';
/* A page that is opened from the disk may not fetch files, but it may play them. */
const fromDisk = { name: 'voice-from-disk', enforce: 'pre', transform(code, id) {
  if (!id.replaceAll('\\', '/').endsWith('/learn/voice.ts')) return null;
  const swaps = [["fetch('/voice.json').then(r => r.json())", `Promise.resolve(${JSON.stringify(voice)})`], ['`/voice/${recorded.folder}', `\`${PUBLIC}/voice/\${recorded.folder}`], ["'/silence.wav'", `'${PUBLIC}/silence.wav'`], ['void fetch(next).catch(() => {})', 'void 0']];
  return swaps.reduce((text, [from, to]) => { if (!text.includes(from)) throw new Error(`voice.ts has changed: ${from}`); return text.replace(from, () => to); }, code);
} };
const { output } = [await build({ configFile: false, root: import.meta.dirname, logLevel: 'warn', plugins: [fromDisk, react()], define: { 'process.env.NODE_ENV': '"production"' }, build: { write: false, assetsInlineLimit: 1e9, cssCodeSplit: false, lib: { entry: 'main.tsx', formats: ['iife'], name: 'Review', fileName: 'review' } } })].flat()[0];
const js = output.find(o => o.type === 'chunk').code.replaceAll('</script', '<\\/script'), css = output.filter(o => o.fileName.endsWith('.css')).map(o => o.source).join('\n');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'index.html'), `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Bản mẫu Bài 46: Ôn tập</title><style>${css}</style></head>
<body><div id="app"></div><script>${js}</script></body></html>
`);
console.log(`dist/review-46/index.html, ${Math.round((js.length + css.length) / 1024)} KB`);
