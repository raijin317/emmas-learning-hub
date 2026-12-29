/* Words for a lesson that teaches rhymes: which ones the child can spell by then, and which new rhyme each of them holds. */
import { namesOf, partsOf, syllables } from '#content';

/** fresh: the rhymes of the lesson, or none for a lesson that only repeats. Works for whole sentences too. */
export function sortWords(rhymes: { known: readonly string[]; order: readonly string[] }, fresh: readonly string[], words: readonly string[]): string {
  const strange = fresh.filter(r => !rhymes.order.includes(r)); if (strange.length) throw new Error(`Vần không có trong trình tự học vần: ${strange.join(', ')}`);
  const upTo = fresh.length ? Math.max(...fresh.map(r => rhymes.order.indexOf(r))) + 1 : rhymes.order.length, may = new Set([...rhymes.known, ...rhymes.order.slice(0, upTo)]);
  const good = new Map<string, string[]>(), bad: string[] = [], add = (rhyme: string, word: string) => good.set(rhyme, [...good.get(rhyme) ?? [], word]);
  for (const word of words) {
    const parts = syllables(word).filter(s => !/^\d+$/.test(s)).map(s => ({ s, names: ((p = partsOf(s)) => (p ? namesOf(p) : []))() })), wrong = parts.filter(p => !p.names.some(r => may.has(r)));
    if (wrong.length || !parts.length) { bad.push(`${word}: ${wrong.map(p => (p.names.length ? `"${p.s}" có vần ${p.names[0]}, lúc đó bé chưa học` : `"${p.s}" không tách được thành âm đầu và vần`)).join('; ') || 'không có tiếng nào'}`); continue; }
    const here = fresh.filter(r => parts.some(p => p.names.includes(r))); if (here.length) for (const r of here) add(r, word); else add('', word);
  }
  const lines = ['DÙNG ĐƯỢC', ...fresh.map(r => `  ${r} (${good.get(r)?.length ?? 0}): ${good.get(r)?.join(', ') ?? 'chưa có từ nào'}`)];
  if (good.has('')) lines.push(`  ${fresh.length ? 'chỉ có vần cũ' : 'mọi vần'}: ${good.get('')!.join(', ')}`);
  return [...lines, ...bad.length ? ['CHƯA DÙNG ĐƯỢC', ...bad.map(b => `  ${b}`)] : []].join('\n');
}
