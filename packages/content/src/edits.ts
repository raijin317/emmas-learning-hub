/* What a parent may change in a lesson, and how a change is laid over the original. The original is never touched.
   Used by the server and by the edit page, so it only takes types from the schema: the checking library must not reach the browser. */
import type { Activity, Lesson } from './schema.ts';

export type Value = string | number;
/** One thing a parent can change. */
export interface Field {
  /** Made of ids, never of places alone, so it still points at the same question after the lesson has been improved. */ key: string;
  /** Fields that belong together, one question for example: a change only fits while nothing in its group is different. */ group: string;
  /** The way to the value inside the lesson. */ at: (string | number)[];
  label: string; value: Value; kind: 'text' | 'long' | 'number' | 'pick';
  max?: number; min?: number; /** May be left empty. */ optional?: boolean;
  /** of: the field that holds the words of this option. */ options?: { value: string; label: string; images?: string[]; of?: string }[];
  /** The field with the written words that this one says out loud. */ reads?: string;
}
export interface Patch {
  /** Field key -> the words of the parent. */ changes: Record<string, Value>;
  /** The original of every field in the groups that were changed. */ base: Record<string, Value>;
  /** Activities the child does not see, as stop/activity. */ hidden: string[];
}
export const NO_PATCH: Patch = { changes: {}, base: {}, hidden: [] };
export const LONGEST = 300;

type At = (string | number)[];
type Text = { text: string; speech?: string | null; audio?: string | null };
const letter = (i: number) => 'ABCDEF'[i]!;

/** Everything that can be changed, in the order the child meets it. */
export function fieldsOf(lesson: Lesson): Field[] {
  const list: Field[] = [];
  const add = (group: string, name: string, at: At, label: string, value: Value | null | undefined, more: Partial<Field> = {}) => { list.push({ key: `${group}#${name}`, group, at, label, value: value ?? '', kind: typeof value === 'number' ? 'number' : 'text', ...(typeof value === 'number' ? {} : { max: LONGEST }), ...more }); };
  /* What is read out loud can differ from what is written. */
  const block = (group: string, name: string, at: At, label: string, b: Text, heard = false) => {
    add(group, name, [...at, 'text'], label, b.text, { kind: 'long' });
    if (heard) add(group, `${name}.speech`, [...at, 'speech'], 'Lời bé nghe', b.speech, { optional: !!b.audio });
    else if (b.speech) add(group, `${name}.speech`, [...at, 'speech'], `${label}: lời đọc`, b.speech, { optional: true, reads: `${group}#${name}` });
  };
  const lines = (group: string, name: string, at: At, label: string, all: readonly string[] | null | undefined) => all?.forEach((x, i) => add(group, `${name}.${i}`, [...at, i], all.length > 1 ? `${label} ${i + 1}` : label, x, { kind: 'long' }));
  const praise = (group: string, at: At, p: string | null | undefined) => { if (p) add(group, 'praise', [...at, 'praise'], 'Lời khen', p, { kind: 'long', optional: true }); };

  add('title', 'text', ['title'], 'Tên bài', lesson.title, { max: 40 });
  add('description', 'text', ['description'], 'Mô tả cho phụ huynh', lesson.description, { kind: 'long' });
  lesson.stops.forEach((stop, s) => stop.activities.forEach((a, k) => {
    const g = `${stop.id}/${a.id}`, at: At = ['stops', s, 'activities', k];
    block(g, 'instruction', [...at, 'instruction'], 'Lời hướng dẫn', a.instruction);
    switch (a.type) {
      case 'tap-count': add(g, 'count', [...at, 'count'], 'Số hình để đếm', a.count, { min: 1, max: 10 }); break;
      case 'merge-groups': add(g, 'a', [...at, 'a'], 'Nhóm thứ nhất', a.a, { min: 1, max: 10 }); add(g, 'b', [...at, 'b'], 'Nhóm thứ hai', a.b, { min: 1, max: 10 }); break;
      case 'number-line': add(g, 'from', [...at, 'from'], 'Bắt đầu từ số', a.from, { min: 0, max: a.max - 1 }); add(g, 'by', [...at, 'by'], 'Số bước nhảy', a.by, { min: 1, max: 10 }); break;
      case 'open-question': lines(g, 'suggestions', [...at, 'suggestions'], 'Gợi ý trả lời', a.suggestions); break;
    }
    if ('hints' in a) lines(g, 'hints', [...at, 'hints'], 'Gợi ý khi sai', a.hints);
    praise(g, at, a.praise);
    if ('items' in a) items(a, g, at);
  }));
  return list;

  function items(a: Extract<Activity, { items: unknown }>, activity: string, start: At) {
    a.items.forEach((q, n) => {
      const g = `${activity}/${q.id}`, at: At = [...start, 'items', n];
      if ('a' in q) { // a pair; a side with a picture shows no words
        for (const side of ['a', 'b'] as const) if (!q[side].image) { add(g, side, [...at, side, 'text'], side === 'a' ? 'Bên trái' : 'Bên phải', q[side].text); if (q[side].speech) add(g, `${side}.speech`, [...at, side, 'speech'], `${side === 'a' ? 'Bên trái' : 'Bên phải'}: lời đọc`, q[side].speech, { optional: true, reads: `${g}#${side}` }); }
        if (q.hint) add(g, 'hint', [...at, 'hint'], 'Gợi ý khi sai', q.hint, { kind: 'long', optional: true });
        praise(g, at, q.praise);
        return;
      }
      if ('mode' in q && q.mode === 'pick') return; // the sentence and the pictures belong together
      if (q.prompt) block(g, 'prompt', [...at, 'prompt'], 'Câu hỏi', q.prompt, a.type === 'listen-choose');
      if ('mode' in q) { add(g, 'goal', [...at, 'goal'], 'Số cần chở', q.goal, { min: 1, max: 100 }); q.choices.forEach((c, i) => add(g, `choices.${i}`, [...at, 'choices', i], `Rổ ${i + 1}`, c, { min: 1, max: 100 })); return; }
      if ('groups' in q) q.groups?.counts.forEach((c, i) => add(g, `groups.${i}`, [...at, 'groups', 'counts', i], `Số hình ở nhóm ${i + 1}`, c, { min: 1, max: 10 }));
      if ('options' in q) {
        q.options.forEach((o, i) => { if (o.text) add(g, `options.${o.id}`, [...at, 'options', i, 'text'], `Lựa chọn ${letter(i)}`, o.text); });
        add(g, 'answer', [...at, 'answer'], 'Đáp án đúng', q.answer, { kind: 'pick', options: q.options.map((o, i) => ({ value: o.id, label: letter(i), ...(o.images ? { images: o.images } : { of: `${g}#options.${o.id}` }) })) });
      }
      if ('before' in q) { add(g, 'before', [...at, 'before'], 'Trước ô trống', q.before, { optional: true }); add(g, 'after', [...at, 'after'], 'Sau ô trống', q.after, { optional: true }); }
      if ('pieces' in q) q.pieces.forEach((p, i) => add(g, `pieces.${i}`, [...at, 'pieces', i], 'before' in q ? `Lựa chọn ${letter(i)}` : `Mảnh ${i + 1}`, p));
      if ('before' in q) {
        add(g, 'answer', [...at, 'answer'], 'Đáp án đúng', String(q.pieces.indexOf(q.answer)), { kind: 'pick', options: q.pieces.map((_, i) => ({ value: String(i), label: letter(i), of: `${g}#pieces.${i}` })) });
        if (q.have != null && q.total != null) { add(g, 'have', [...at, 'have'], 'Số hình đã có trong khay', q.have, { min: 0, max: 30 }); add(g, 'total', [...at, 'total'], 'Số chỗ trong khay', q.total, { min: 1, max: 30 }); }
      }
      lines(g, 'hints', [...at, 'hints'], 'Gợi ý khi sai', q.hints);
      if ('praise' in q) praise(g, at, q.praise);
    });
  }
}

/* A value inside a lesson, by the way that leads to it. */
function put(root: unknown, at: At, value: unknown) {
  let here = root as Record<string | number, unknown>;
  for (const step of at.slice(0, -1)) here = here[step] as typeof here;
  if (value === undefined) delete here[at.at(-1)!]; else here[at.at(-1)!] = value;
}
const groupsOf = (keys: Iterable<string>) => new Set([...keys].map(k => k.split('#')[0]!));

/** The groups a parent changed that are different in this version of the original, or gone. */
export function conflictsOf(original: Lesson, patch: Patch): string[] {
  const now = new Map(fieldsOf(original).map(f => [f.key, f]));
  return [...groupsOf(Object.keys(patch.changes))].filter(g => {
    const then = Object.entries(patch.base).filter(([k]) => k.startsWith(`${g}#`));
    return then.length !== [...now.values()].filter(f => f.group === g).length || then.some(([k, v]) => now.get(k)?.value !== v);
  });
}

/** The lesson as the family sees it. Changes to a question that is different now are left out, because old words may not fit a new question. */
export function applyPatch(original: Lesson, patch: Patch): Lesson {
  const lesson = structuredClone(original), left = new Set(conflictsOf(original, patch)), fields = fieldsOf(original);
  const changed = fields.filter(f => Object.hasOwn(patch.changes, f.key) && !left.has(f.group)), value = (f: Field) => patch.changes[f.key]!;
  for (const f of changed) {
    if (f.kind === 'pick') continue;
    put(lesson, f.at, value(f) === '' && f.optional && !/#(before|after)$/.test(f.key) ? undefined : value(f));
    /* A recording says the old words. */
    if (/^(text|speech)$/.test(String(f.at.at(-1))) && f.at.length > 1) put(lesson, [...f.at.slice(0, -1), 'audio'], undefined);
  }
  /* The answer of a gap is one of the pieces, also after that piece was changed. */
  const touched = new Set(changed.map(f => f.group));
  for (const f of fields) if (f.kind === 'pick' && touched.has(f.group)) {
    const id = String(Object.hasOwn(patch.changes, f.key) ? value(f) : f.value), item = f.at.slice(0, -1).reduce<unknown>((x, step) => (x as Record<string | number, unknown>)[step], lesson) as { pieces?: string[] };
    put(lesson, f.at, item.pieces ? item.pieces[Number(id)] : id);
  }
  const stops = lesson.stops.map(s => ({ ...s, activities: s.activities.filter(a => a.type === 'finish' || !patch.hidden.includes(`${s.id}/${a.id}`)) })).filter(s => s.activities.length);
  return stops.length > 1 ? { ...lesson, stops } : lesson; // something has to be left to learn
}

/** Keeps only real changes, together with the original they were made for. */
export function makePatch(original: Lesson, changes: Record<string, Value>, hidden: readonly string[]): Patch {
  const fields = fieldsOf(original), clean = (v: Value) => (typeof v === 'string' ? v.normalize('NFC').trim() : v), real = fields.filter(f => Object.hasOwn(changes, f.key) && clean(changes[f.key]!) !== f.value), groups = new Set(real.map(f => f.group));
  const all = new Set(original.stops.flatMap(s => s.activities.flatMap(a => (a.type === 'finish' ? [] : [`${s.id}/${a.id}`]))));
  return { changes: Object.fromEntries(real.map(f => [f.key, clean(changes[f.key]!)])), base: Object.fromEntries(fields.filter(f => groups.has(f.group)).map(f => [f.key, f.value])), hidden: [...new Set(hidden)].filter(id => all.has(id)) };
}
export const isEmpty = (p: Patch) => !Object.keys(p.changes).length && !p.hidden.length;
/** At least one activity besides the finish line has to stay. */
export const hidesAll = (original: Lesson, hidden: readonly string[]) => original.stops.every(s => s.activities.every(a => a.type === 'finish' || hidden.includes(`${s.id}/${a.id}`)));

/** After the original was improved and the parent chose to keep the own version: every change is laid over the new original wherever its place still exists.
    passes: tells whether a lesson can still be solved. What does not fit any more is dropped and named. */
export function keepPatch(original: Lesson, patch: Patch, passes: (lesson: Lesson) => boolean): { patch: Patch; dropped: string[] } {
  const conflicts = conflictsOf(original, patch), known = new Set(fieldsOf(original).map(f => f.key)), dropped: string[] = [];
  const of = (group: string) => Object.entries(patch.changes).filter(([k]) => k.startsWith(`${group}#`));
  const changes = Object.fromEntries(Object.entries(patch.changes).filter(([k]) => !conflicts.includes(k.split('#')[0]!)));
  for (const g of conflicts) {
    const mine = of(g).filter(([k]) => known.has(k)), next = { ...changes, ...Object.fromEntries(mine) };
    if (mine.length === of(g).length && passes(applyPatch(original, makePatch(original, next, patch.hidden)))) Object.assign(changes, next); else dropped.push(g);
  }
  return { patch: makePatch(original, changes, patch.hidden), dropped };
}
