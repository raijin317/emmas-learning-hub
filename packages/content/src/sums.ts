/* Does the maths again, so a lesson with a wrong answer never reaches a child. Only looks at what is written in numbers and signs. */
import type { Activity, Lesson } from './schema.ts';
import type { Issue } from './check.ts';
import { texts } from './text.ts';

const SIGNS: Record<string, string> = { '−': '-', '–': '-', '×': '*', x: '*', '÷': '/', ':': '/' };
/** "3 + 2 × 4" -> 11. null for anything that is not a sum of whole numbers and fractions. */
export function worth(text: string): number | null {
  if (/\d[.,:]\d/.test(text)) return null; // 1.000, 0,5 and 7:30 are written differently in every language
  const list = text.match(/\d+|\S/g) ?? []; let at = 0;
  const sign = () => { const s = list[at] ?? ''; return SIGNS[s] ?? s; };
  const one = (): number => { if (sign() === '(') { at++; const v = sum(); if (sign() !== ')') return NaN; at++; return v; } const n = list[at++]; return n && /^\d+$/.test(n) ? Number(n) : NaN; };
  const product = (): number => { let v = one(); while (sign() === '*' || sign() === '/') v = list[at++] && SIGNS[list[at - 1]!] === '*' ? v * one() : v / one(); return v; };
  const sum = (): number => { let v = product(); while (sign() === '+' || sign() === '-') { const plus = sign() === '+'; at++; const next = product(); v = plus ? v + next : v - next; } return v; };
  const value = sum();
  return at === list.length && Number.isFinite(value) ? value : null;
}
/** Whether "5 + 2 = 7" or "3 < 8" is true. null when it is not a line of maths. */
export function holds(text: string): boolean | null {
  const parts = text.split(/([=<>])/), sides = parts.filter((_, i) => i % 2 === 0).map(worth);
  if (sides.length < 2 || sides.includes(null)) return null;
  return sides.slice(1).every((right, i) => { const left = sides[i]!, gap = left - right!, same = Math.abs(gap) < 1e-9; return parts[i * 2 + 1] === '=' ? same : !same && (parts[i * 2 + 1] === '<' ? gap < 0 : gap > 0); });
}

const BLANK = /\?|…|\.{3}|_+/g, isSum = (text: string) => /\d\s*[-+−–×x÷:/]\s*\d/.test(text), numbers = (text: string) => (text.match(/\d+/g) ?? []).map(Number);
/** 4 and 4 are only told when 4 is said twice. */
const both = (told: readonly number[], a: number, b: number) => told.includes(a) && told.toSpliced(told.indexOf(a), 1).includes(b);
const FILLED = /(?<![\d.,/:])\d+(?:\s*[-+−–×÷:/]\s*\d+)*\s*[=<>]\s*\d+(?:\s*[-+−–×÷:/]\s*\d+)*(?![\d/]|[.,:]\d|\s*[-+−–×÷:/=<>]\s*[\d?…_(])/g;

export function checkSums(lesson: Lesson): Issue[] {
  const issues: Issue[] = [], say = (where: string, message: string) => { issues.push({ where, message }); };
  /** fill: the line of maths when this answer is put in. */
  const answers = (where: string, right: string, others: string[], fill: (answer: string) => string) => {
    if (holds(fill(right)) === false) say(where, `Đáp án "${right}" không đúng: ${fill(right)}`);
    else if (holds(fill(right))) for (const o of others) if (holds(fill(o))) say(where, `"${o}" cũng đúng, câu hỏi chỉ được có một đáp án: ${fill(o)}`);
  };
  const pairs = (where: string, items: { a: { text: string }; b: { text: string } }[]) => items.forEach((x, i) => items.forEach((y, k) => {
    const left = worth(x.a.text), right = worth(y.b.text);
    if (left === null || right === null || !(isSum(x.a.text) || isSum(y.b.text))) return;
    const same = Math.abs(left - right) < 1e-9;
    if (i === k && !same) say(where, `"${x.a.text}" không bằng "${y.b.text}"`);
    if (i < k && same) say(where, `"${x.a.text}" nối với "${y.b.text}" cũng đúng, bé sẽ không biết nối cặp nào`);
  }));
  const sorted = (where: string, ask: string, pieces: string[]) => {
    const up = /từ (bé|nhỏ)[\p{L}\s]* (đến|tới) lớn|small\p{L}* to (big|large)/iu.test(ask), down = /từ lớn[\p{L}\s]* (đến|tới) (bé|nhỏ)|(big|large)\p{L}* to small/iu.test(ask), values = pieces.map(worth);
    if (up === down || values.includes(null)) return;
    if (!values.every((v, i) => !i || (up ? v! > values[i - 1]! : v! < values[i - 1]!))) say(where, `Đề yêu cầu xếp ${up ? 'từ bé đến lớn' : 'từ lớn đến bé'} nhưng các số là ${pieces.join(', ')}`);
  };
  const one = (a: Activity, at: string) => {
    switch (a.type) {
      case 'choose': case 'listen-choose': a.items.forEach((q, n) => {
        const where = `${at}.items.${n}`, ask = q.prompt.text, option = (id: string) => q.options.find(o => o.id === id)?.text ?? '';
        if (ask.match(BLANK)?.length !== 1 || /\p{L}{2}/u.test(ask)) return;
        answers(where, option(q.answer), q.options.filter(o => o.id !== q.answer).map(o => o.text ?? ''), x => ask.replace(BLANK, x));
        if (q.groups && q.groups.counts.some((c, i) => c !== numbers(ask)[i])) say(where, `Hình vẽ ${q.groups.counts.join(', ')} nhưng đề ghi ${ask}`);
      }); break;
      case 'drag-drop': a.items.forEach((q, n) => {
        const where = `${at}.items.${n}`, fill = (x: string) => `${q.before} ${x} ${q.after}`.trim();
        answers(where, q.answer, q.pieces.filter(p => p !== q.answer), fill);
        const plus = /^(\d+) \+ … = (\d+)$/.exec(fill('…'));
        if (plus && q.have != null && (q.have !== Number(plus[1]) || q.total !== Number(plus[2]))) say(where, `Khay vẽ ${q.have} trên ${q.total} nhưng phép tính là ${fill('…')}`);
      }); break;
      case 'match': pairs(at, a.items); break;
      case 'order': a.items.forEach((q, n) => { sorted(`${at}.items.${n}`, (q.prompt ?? a.instruction).text, q.pieces); }); break;
      case 'merge-groups': { const told = numbers(a.instruction.text); if (told.length && !both(told, a.a, a.b)) say(at, `Lời hướng dẫn nói ${told.join(', ')} nhưng hình là ${a.a} và ${a.b}`); break; }
      case 'number-line': { const told = numbers(a.instruction.text), end = a.from + a.by; if (told.length && !both(told, a.from, a.by) && !both(told, a.from, end)) say(at, `Lời hướng dẫn nói ${told.join(', ')} nhưng ếch đi từ ${a.from}, nhảy ${a.by} bước tới ${end}`); break; }
      case 'game':
        if (a.template === 'lantern-pairs') pairs(at, a.items);
        if (a.template === 'bridge-builder') a.items.forEach((q, n) => { sorted(`${at}.items.${n}`, q.prompt.text, q.pieces); });
    }
  };
  lesson.stops.forEach((stop, s) => stop.activities.forEach((a, k) => { one(a, `stops.${s}.activities.${k}`); }));
  /* Praise, hints and descriptions. */
  for (const [where, value] of texts(lesson)) for (const [line] of value.matchAll(FILLED)) if (holds(line) === false) say(where, `Phép tính sai: ${line}`);
  return issues;
}
