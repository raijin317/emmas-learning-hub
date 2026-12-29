/* Does the maths again, so a lesson with a wrong answer never reaches a child. Only looks at what is written in numbers and signs,
   and only speaks when it knows what is asked: every rule names the few ways of writing it understands and is silent about the rest.
   A right lesson that is refused does more harm than a wrong one that is missed, because the writer would "correct" it. */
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

const BLANK = /\?|…|\.{3}|_+|□/g, isSum = (text: string) => /\d\s*[-+−–×x÷:/]\s*[\d(]/.test(text), numbers = (text: string) => (text.match(/\d+/g) ?? []).map(Number);
/** One of these words, standing alone. */
const word = (list: string) => new RegExp(`(?<!\\p{L})(${list})(?!\\p{L})`, 'iu');
/* As much maths as stands together. A colon counts between two spaces only: in "Câu 3: 5 + 2" it is not a sign. */
const RUN = /(?:[-\d+−–×÷/=<>()?…_□]|[^\S\n]|(?<=\d)[.,:](?=\d)|(?<=\s):(?=\s)|\.{3}|(?<![\p{L}\d])x(?![\p{L}\d]))+/gu;
/* Words that carry a sum on: "5 quả thêm 3 + 1", "1/2 của 8 + 2", "10 + 5 = 1 chục". What stands next to them is only a part of it. */
const BEFORE = /(?<!phép\s)(?<!\p{L})(thêm|bớt|cộng|trừ|nhân|chia|gộp|lần|nhóm|nửa|đôi|(?<!(kết quả|giá trị) )của|plus|minus|times|more|less|of|half|double)(\s+(đi|vào|với|by))?\s*$/iu;
const AFTER = /^[\s("”']*(dư|chục|trăm|nghìn|triệu|đôi|tá|cặp|lần|nhóm|thêm|bớt|cộng|trừ|nhân|chia|(là )?sai|(là )?(chưa|không)|plus|minus|times|tens?|hundreds?|pairs?|groups?|dozens?|left|remainder|is (wrong|false|not)|%)(?!\p{L})/iu;
/* "2 giờ 5 > ...", "1m20 = ...": the number belongs to a measure that began earlier. */
const MEASURE = /\d\s*(?!(và|nên|thì|rồi|hay|vậy|mà|and|so|then)(?!\p{L}))\p{L}+\s*$/iu;
/* "8 > 5 và 3", "10 + 5 = 10 và 5": two numbers that belong together. */
const JOINED = /(?<!\p{L})(và|với|and|with)\s*$/iu, JOINS = /^\s*(và|với|and|with)\s+\d+(?!\s*[-+−–×x÷:/=<>\d])/iu;
const NAMED = /(?<!\p{L})(bài|câu|lượt|chuyến|rổ|hình|trang|tổ|bước|question|round|page|step)\s*$/iu;
interface Line { line: string; before: string; after: string }
function* lines(text: string): Generator<Line> {
  for (const m of text.matchAll(RUN)) {
    const before = text.slice(0, m.index), after = text.slice(m.index + m[0].length), glued = /\p{L}$/u.test(before); let line = m[0];
    if (glued && /^\d/.test(line)) continue;
    if (glued) line = line.replace(/^(\?|…|\.{3})+/, ''); // the end of the sentence before: "Là mấy? 5 + 2 = ?"
    line = line.replace(/^[\s)]+|[\s(]+$/g, '');
    if (NAMED.test(before)) line = line.replace(/^\d+\s*[-–:/)]\s*/, ''); else line = line.replace(/^\d+(\)\s*|\/\s+)(?=\d)/, ''); // "Bài 2 - 5 + 3 = 8", "1) 5 + 3 = 8"
    line = line.replace(/^\(([^()]*[=<>][^()]*)\)$/, '$1');
    if (!/\d/.test(line) || BEFORE.test(before) || AFTER.test(after) || MEASURE.test(before) || JOINS.test(after)) continue;
    if (JOINED.test(before) && !isSum(line.split(/[=<>]/)[0]!)) continue;
    yield { line, before, after };
  }
}
/** "17 : 5 = 3" is only wrong when nothing is left over, and what is left over may be told in another place. */
const leftOver = (line: string) => { const [a, b] = line.split('=').map(worth); return /[:÷]/.test(line) && a != null && b != null && (Math.floor(a) === b || Math.floor(b) === a); };
/** A whole line of maths that is not true. "3 = 8" says nothing: it is what is left of "5 thêm vào 3 = 8". */
const isWrong = (line: string) => holds(line) === false && (isSum(line) || !line.includes('=')) && !leftOver(line);

const CALL = /^\s*((con|em|bé|hãy|tính|nhẩm|what|is|how|much|calculate|work|out)[\s:,]*)*$/iu, SIGN: [string, string][] = [['cộng|plus', '+'], ['trừ|minus', '-'], ['nhân|times', '×'], ['chia|divided by', '÷']];
/** The line of maths a question asks about, with its one empty place written as "?". null when there is none, or more than one. */
function asked(text: string): string | null {
  let plain = text.replace(/\(\s*\)|\[\s*\]/g, '?').replace(/(…|\.{3}|_+|□)\s*\?/g, '?').replace(/(?<=[\d)])\s+(bằng|là|được)\s+(mấy|bao nhiêu)\s*\?*/giu, ' = ?');
  for (const [name, sign] of SIGN) plain = plain.replace(new RegExp(`(\\d)\\s+(${name})\\s+(?=\\d)`, 'giu'), `$1 ${sign} `);
  const found = [...lines(plain)].flatMap(({ line: whole, before, after }) => {
    const line = whole.replace(/(\d)\?+$/, '$1'), blanks = line.match(BLANK)?.length ?? 0;
    if (blanks === 1) return [line.replace(BLANK, '?')];
    if (!blanks && /=$/.test(line)) return [`${line} ?`];
    return !blanks && !/[=<>]/.test(line) && isSum(line) && CALL.test(before) && /^[\s?.!]*$/.test(after) ? [`${line} = ?`] : [];
  });
  return found.length === 1 ? found[0]! : null;
}
/** "7 quả", "6 quả" -> "7", "6", when all of them count the same thing. */
function bare(list: string[]): string[] {
  const found = list.map(t => /^\s*(\d+)\s+(\p{L}[\p{L} ]*?)\s*$/u.exec(t));
  return found.every(f => f && f[2] === found[0]![2] && !AFTER.test(f[2]!)) ? found.map(f => f![1]!) : list;
}
/** How many of the numbers that were told belong to the picture. 4 and 4 only count when 4 is said twice. */
const known = (told: readonly number[], real: readonly number[]) => { const left = [...real]; return told.filter(n => { const at = left.indexOf(n); if (at >= 0) left.splice(at, 1); return at >= 0; }).length; };
/** Whether these numbers stand in this order in the list, perhaps with others between them. */
const inOrder = (few: readonly number[], list: readonly number[]) => { let at = 0; return few.every(n => { at = list.indexOf(n, at) + 1; return at > 0; }); };

/* Somebody is wrong here on purpose, or it is only said, tried or denied. */
const MISTAKE = word('sai|nhầm|lỗi|sửa|wrong|mistakes?|incorrect|false'), MAYBE = word("nếu|không|chưa|thử|viết|nói|bảo|có phải|if|not|isn't|try|says?|said|wrote|writes");
const RIGHT_ONE = /^\s*(con\s+)?(hãy\s+)?((chọn|tìm|đâu là)\s+)?(phép tính|câu|which (sum|one))( nào)?( là| is)? (đúng|right|correct|true)( nhé)?[\s.?!:]*$/iu, WRONG_ONE = /^\s*(con\s+)?(hãy\s+)?((chọn|tìm|đâu là)\s+)?(phép tính|câu|which (sum|one))( nào)?( là| is)? (sai|wrong|false)( nhé)?[\s.?!:]*$/iu;
const YES = /^(đúng|true|right|correct)$/iu, NO = /^(sai|không đúng|chưa đúng|false|wrong|incorrect|not (right|true|correct))$/iu;
/** Nothing but "right or wrong?" stands around the sum. */
const onlyTruth = (rest: string) => !rest.replace(/hay (là )?(không|chưa) đúng/giu, '').replace(/(?<!\p{L})(phép|tính|câu|này|sau|là|đúng|hay|sai|con|chọn|nhé|right|or|wrong|true|false|is|this|it)(?!\p{L})/giu, '').replace(/[\s.?!:,"“”]/g, '');
/** The things in "Take the cow, the pig and the hen.", when the whole sentence is about nothing else. */
function toTake(text: string, names: readonly string[]): string[] | null {
  const m = /^\s*(please )?(take|bring|chở|con chở|con hãy chở) (.+?)( with you| on the boat| (lên|qua|sang) \p{L}+| please| nhé)?[\s.!]*$/iu.exec(text), said = m?.[3]!.split(/\s*,\s*(?:and |và )?|\s+(?:and|và)\s+/iu).map(t => t.replace(/^(the|an?)\s+/i, '').toLowerCase());
  return said && said.length === new Set(said).size && said.every(t => names.includes(t)) ? said : null;
}

/* The name of a basket, or what a path asks for, that says exactly which numbers belong there. */
const RULES: [RegExp, (n: number, than: number) => boolean][] = [
  [/^(các )?(số )?(bé hơn|nhỏ hơn|less than|smaller than|<) (\d+)$/iu, (n, than) => n < than], [/^(các )?(số )?(lớn hơn|more than|bigger than|greater than|>) (\d+)$/iu, (n, than) => n > than],
  [/^(các )?(ô |phép tính )?(có )?(kết quả )?(là |bằng |equals? |makes? |= )(\d+)$/iu, (n, than) => Math.abs(n - than) < 1e-9], [/^(các )?(số chẵn|even( numbers?)?)$/iu, n => n % 2 === 0], [/^(các )?(số lẻ|odd( numbers?)?)$/iu, n => n % 2 === 1],
];
/** "Bé hơn 5" -> a test for numbers. null when the words say anything else. */
function ruleOf(text: string): ((n: number) => boolean) | null {
  const plain = text.trim().replace(/^(con )?(hãy )?(đi (qua|theo) |follow |step on )(các ô (có )?|the )?/iu, '').replace(/( nhé)?[\s.!:]*$/iu, '');
  for (const [words, fits] of RULES) { const m = words.exec(plain); if (m) { const than = Number(/\d+/.exec(plain)?.[0]); return n => fits(n, than); } }
  return null;
}
const COUNT = ['', 'một|one|an?', 'hai|two', 'ba|three', 'bốn|four', 'năm|five', 'sáu|six', 'bảy|seven', 'tám|eight', 'chín|nine', 'mười|ten'];
const POLITE = /(?<!\p{L})(cho|bán|lấy|đưa|giúp|mua|muốn|cần|xin|với|và|nhé|nha|ạ|ơi|hãy|cô|bác|bà|ông|mẹ|bố|chú|cháu|con|bé|em|anh|chị|tôi|mình|chào|hello|hi|please|can|could|may|i|we|have|want|need|would|like|give|get|me|us|and|some|the|thank|thanks|you|to|buy)(?!\p{L})/giu;
/** What a customer asks for, when the whole sentence is nothing but an order: "Cho cô 3 quả cam và 2 quả dâu nhé." */
function ordered(text: string, goods: readonly string[]): Map<string, number> | null {
  if (/(?<!(can|could|may) )(?<!\p{L})(i|we)( already)? have(?!\p{L})/iu.test(text)) return null; // what is there already is not asked for
  const wants = new Map<string, number>(); let rest = ` ${text} `;
  for (const name of [...goods].sort((a, b) => b.length - a.length)) {
    const said = new RegExp(`(?<![\\p{L}\\d])(\\d+|${COUNT.filter(Boolean).join('|')})\\s+${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(es|s)?(?!\\p{L})`, 'giu'), found = [...rest.matchAll(said)];
    if (found.length > 1) return null;
    if (found[0]) { const word = found[0][1]!.toLowerCase(); wants.set(name, /\d/.test(word) ? Number(word) : COUNT.findIndex(c => c && new RegExp(`^(${c})$`).test(word))); }
    rest = rest.replace(said, ' ');
  }
  return wants.size && !/[\p{L}\d]/u.test(rest.replace(POLITE, ' ')) ? wants : null;
}
/** The number that carries on a row of equal steps: 2, 4, _, 8. null when the others do not make one, or are too few to tell. */
function between(cells: readonly (number | null)[], gap: number): number | null {
  const told = cells.flatMap((v, i) => (v !== null && i !== gap ? [[i, v] as const] : []));
  if (told.length < 3 || told.length !== cells.length - 1) return null;
  const [[i, v], [k, w]] = [told[0]!, told[1]!], step = (w - v) / (k - i);
  return Number.isInteger(step) && step && told.every(([n, x]) => x === v + (n - i) * step) ? v + (gap - i) * step : null;
}

export function checkSums(lesson: Lesson): Issue[] {
  const issues: Issue[] = [], say = (where: string, message: string) => { issues.push({ where, message }); };
  const answers = (where: string, ask: string, right: string, others: string[]) => {
    const line = asked(ask); if (!line) return;
    const [first, ...rest] = bare([right, ...others]), fill = (x: string) => line.replace('?', () => x), filled = fill(first!);
    if (!isSum(filled) && line.includes('=')) return; // "1/2 của 8 = ?"
    if (holds(filled) === false && !leftOver(filled)) say(where, `Đáp án "${right}" không đúng: ${filled}`);
    else if (holds(filled)) rest.forEach((x, i) => { if (holds(fill(x))) say(where, `"${others[i]}" cũng đúng, câu hỏi chỉ được có một đáp án: ${fill(x)}`); });
  };
  /* "Phép tính nào đúng?", and "5 + 2 = 8. Đúng hay sai?" With a picture or a story every sum may be true and only one fits. */
  const truth = (where: string, ask: string, around: string, right: string, others: string[], picture: boolean) => {
    const all = [right, ...others].map(holds), said = [...lines(ask)];
    if (!all.includes(null)) {
      const plain = !picture && !/\d/.test(around) && !word('hình|tranh|picture').test(around), mistake = MISTAKE.test(`${ask} ${around}`);
      if (!all[0] && !mistake && !MAYBE.test(`${ask} ${around}`) && !leftOver(right)) say(where, `Đáp án "${right}" là phép tính sai`);
      else if (all[0] && WRONG_ONE.test(ask)) say(where, `Đáp án "${right}" lại là phép tính đúng`);
      else if (plain && (RIGHT_ONE.test(ask) && !mistake || WRONG_ONE.test(ask))) others.forEach((o, i) => { if (all[i + 1] === all[0]) say(where, `"${o}" cũng ${all[0] ? 'đúng' : 'sai'}, câu hỏi chỉ được có một đáp án`); });
    } else if (said.length === 1 && (YES.test(right) || NO.test(right)) && onlyTruth(`${said[0]!.before} ${said[0]!.after}`)) {
      const { line } = said[0]!, is = holds(line);
      if (is !== null && (isSum(line) || !line.includes('=')) && !leftOver(line) && is !== YES.test(right)) say(where, `Đáp án "${right}" không đúng với phép tính trong đề`);
    }
  };
  /* A sum and its result. Two sums may belong together for another reason ("5 + 3" and "8 - 3"). */
  const pairs = (where: string, ask: string, items: { a: { text: string }; b: { text: string } }[]) => {
    if (word('hơn|kém|ngược|more|less|than|opposite').test(ask)) return;
    const value = (t: string) => worth(bare([t])[0]!), all = items.map(x => ({ x, a: value(x.a.text), b: value(x.b.text), sums: Number(isSum(x.a.text)) + Number(isSum(x.b.text)) })), same = (a: number | null, b: number | null) => a !== null && b !== null && Math.abs(a - b) < 1e-9;
    const off = all.filter(p => p.a !== null && p.b !== null && p.sums && !same(p.a, p.b));
    for (const { x, sums } of off) if (sums === 1 && !leftOver(`${x.a.text} = ${x.b.text}`)) say(where, `"${x.a.text}" không bằng "${x.b.text}"`);
    if (!off.length) all.forEach((p, i) => { all.slice(i + 1).forEach(o => { if ((p.sums || o.sums) && same(p.a, p.b) && same(p.a, o.b)) say(where, `"${p.x.a.text}" nối với "${o.x.b.text}" cũng đúng, bé sẽ không biết nối cặp nào`); }); });
  };
  const direction = (ask: string) => {
    const up = /từ (số )?(bé|nhỏ|ít)[\p{L}\s]* (đến|tới) (số )?(lớn|nhiều)|tăng dần|(small|few|low)\p{L}* to (big|large|great|most|high)/iu.test(ask), down = /từ (số )?(lớn|nhiều)[\p{L}\s]* (đến|tới) (số )?(bé|nhỏ|ít)|giảm dần|(big|large|great|most|high)\p{L}* to (small|few|low|least)/iu.test(ask);
    return up === down ? null : up ? 'up' as const : 'down' as const;
  };
  const sorted = (where: string, ask: string, pieces: string[]) => {
    const way = direction(ask), up = way === 'up', values = bare(pieces).map(worth);
    if (!way || values.includes(null)) return;
    if (!values.every((v, i) => !i || (up ? v! > values[i - 1]! : v! < values[i - 1]!))) say(where, `Đề yêu cầu xếp ${up ? 'từ bé đến lớn' : 'từ lớn đến bé'} nhưng các số là ${pieces.join(', ')}`);
  };
  /* A path of numbers: from small to big, or every tile with the same result. */
  const path = (where: string, ask: string, start: string | null, steps: { right: string; wrong: string[] }[]) => {
    const rule = ruleOf(ask), way = /đếm|kế tiếp|liền|count|next/iu.test(ask) ? null : direction(ask);
    if (rule) steps.forEach((s, k) => {
      const value = worth(s.right); if (value === null) return;
      if (!rule(value)) say(`${where}.steps.${k}`, `Ô đúng "${s.right}" không hợp với đề "${ask}"`);
      for (const w of s.wrong) { const other = worth(w); if (other !== null && rule(other)) say(`${where}.steps.${k}`, `Ô "${w}" cũng hợp với đề, bé sẽ không biết đi ô nào`); }
    });
    /* "Đếm thêm 3 số" and "Đếm lùi 10, 9, 8" name something else than the step, so only the plain ways to say it count. */
    const by = /(?<!\p{L})đếm (thêm|cách|bớt|lùi) (\d+)(?=\s*(?:$|[.!?:]|nhé|mỗi lần|(?:cho )?(?:tới|đến)(?! \d)))|count (?:up |on )?(?:by|in) (\d+)s?(?!\d)/iu.exec(ask), jump = by && Number(by[2] ?? by[3]) * (/bớt|lùi/iu.test(by[1] ?? '') ? -1 : 1);
    if (jump) [...(start ? [start] : []), ...steps.map(s => s.right)].map(worth).forEach((value, k, all) => { const before = all[k - 1]; if (value !== null && before != null && value !== before + jump) say(where, `Đề "${ask}" nhưng đường đi có ${before} rồi tới ${value}`); });
    if (!way) return;
    sorted(where, ask, [...(start ? [start] : []), ...steps.map(s => s.right)]);
    steps.forEach((s, k) => { const before = worth(k ? steps[k - 1]!.right : start ?? ''), after = worth(steps[k + 1]?.right ?? ''); if (before === null) return; for (const w of s.wrong) { const value = worth(w); if (value !== null && (way === 'up' ? value > before && (after === null || value < after) : value < before && (after === null || value > after))) say(`${where}.steps.${k}`, `Ô "${w}" cũng đúng thứ tự, bé sẽ không biết đi ô nào`); } });
  };
  const one = (a: Activity, at: string) => {
    const told = numbers(a.instruction.text);
    switch (a.type) {
      case 'choose': case 'listen-choose': a.items.forEach((q, n) => {
        const where = `${at}.items.${n}`, ask = q.prompt.text, right = q.options.find(o => o.id === q.answer)?.text ?? '', others = q.options.filter(o => o.id !== q.answer).map(o => o.text ?? '');
        answers(where, ask, right, others); truth(where, ask, `${a.instruction.text} ${q.prompt.speech ?? ''}`, right, others, !!q.groups);
        const line = asked(ask); if (!q.groups || !line) return;
        /* Baskets show one side of a sum, or both numbers of a comparison. With a "+" in the question every basket is added up on the screen.
           What is taken away may be drawn in any order, and more than 10 needs more than one basket. */
        const { counts } = q.groups, filled = line.replace('?', () => bare([right])[0]!), all = numbers(filled), shown = ask.includes('+') ? filled.split(/[=<>]/).some(side => inOrder(counts, numbers(side))) : /[-−–]/.test(ask) ? known(counts, all) === counts.length : inOrder(counts, all);
        if (holds(filled) && Math.max(...all) <= 10 && !shown) say(where, `Hình vẽ ${counts.join(', ')} nhưng đề ghi ${ask}`);
      }); break;
      case 'drag-drop': a.items.forEach((q, n) => {
        const where = `${at}.items.${n}`, ask = `${q.before} … ${q.after}`.trim();
        answers(where, ask, q.answer, q.pieces.filter(p => p !== q.answer));
        const plus = /^(\d+) \+ … = (\d+)$/.exec(ask);
        if (plus && q.have != null && (q.have !== Number(plus[1]) || q.total !== Number(plus[2]))) say(where, `Khay vẽ ${q.have} trên ${q.total} nhưng phép tính là ${ask}`);
      }); break;
      case 'match': pairs(at, a.instruction.text, a.items); break;
      case 'order': a.items.forEach((q, n) => { sorted(`${at}.items.${n}`, (q.prompt ?? a.instruction).text, q.pieces); }); break;
      case 'merge-groups': { const things = [...a.instruction.text.matchAll(/(\d+)\s+(?:quả|trái|con|cái|chiếc|bông|hoa|cây|củ|hạt|viên|quyển|que|bạn)(?!\p{L})/giu)].map(m => Number(m[1])); if (things.length > 1 && known(things, [a.a, a.b, a.a + a.b]) < 2) say(at, `Lời hướng dẫn nói ${things.join(', ')} nhưng hình là ${a.a} và ${a.b}`); break; }
      case 'number-line': {
        const text = a.instruction.text, end = a.from + a.by, from = /(?<!(?:của|nhà) )ếch\s+(?:đang\s+)?(?:đứng\s+)?ở\s+(?:lá sen\s+)?số\s+(\d+)/iu.exec(text), to = /nhảy\s+(?:thêm\s+\d+\s+bước\s+)?(?:tới|đến)\s+(?:lá sen\s+)?(?:số\s+)?(\d+)/iu.exec(text), by = word('lần|mỗi').test(text) ? null : /nhảy\s+(?:thêm\s+)?(\d+)\s+bước/iu.exec(text);
        if ([[from, a.from], [to, end], [by, a.by]].some(([said, real]) => said && Number((said as RegExpExecArray)[1]) !== real)) say(at, `Lời hướng dẫn nói ${told.join(', ')} nhưng ếch đi từ ${a.from}, nhảy ${a.by} bước tới ${end}`); break;
      }
      case 'game':
        if (a.template === 'lantern-pairs') pairs(at, a.instruction.text, a.items);
        if (a.template === 'bridge-builder') a.items.forEach((q, n) => { sorted(`${at}.items.${n}`, q.prompt.text, q.pieces); });
        if (a.template === 'load-the-boat') a.items.forEach((q, n) => {
          const where = `${at}.items.${n}`, ask = q.prompt.text;
          if (q.mode === 'sum') {
            const all = numbers(ask), exact = /(?:đúng|đủ|exactly)\s+(\d+)(?!\d|\s*(?:chục|tá|đôi|cặp|rổ|nhóm|lần|chuyến)(?!\p{L}))/iu.exec(ask);
            if (all.length === 1 && exact && all[0] !== q.goal) say(where, `Đề nói ${all[0]} nhưng thuyền chỉ chạy khi chở đúng ${q.goal}`);
          } else {
            const goal = q.goal.map(t => t.toLowerCase()), take = toTake(ask, q.choices.map(c => c.text.toLowerCase())); if (!take) return;
            for (const t of take) if (!goal.includes(t)) say(where, `Đề nhắc tới "${t}" nhưng "${t}" không nằm trong các món phải chở`);
            for (const t of goal) if (!take.includes(t)) say(where, `Thuyền phải chở cả "${t}" nhưng đề không nhắc tới`);
          }
        });
        if (a.template === 'market-stall') a.items.forEach((q, n) => {
          const wants = ordered(q.prompt.text, q.goods.map(g => g.text)); if (!wants) return;
          for (const g of q.goods) if ((wants.get(g.text) ?? 0) !== g.want) say(`${at}.items.${n}`, `Khách nói ${wants.get(g.text) ?? 0} "${g.text}" nhưng want ghi ${g.want}`);
        });
        if (a.template === 'sort-baskets') {
          const rules = a.baskets.map(b => ({ ...b, rule: ruleOf(b.text) }));
          a.items.forEach((q, n) => {
            const value = q.thing.image ? null : worth(q.thing.text), own = rules.find(b => b.id === q.basket); if (value === null || !own?.rule) return;
            if (!own.rule(value)) say(`${at}.items.${n}`, `"${q.thing.text}" không thuộc giỏ "${own.text}"`);
            else for (const b of rules) if (b !== own && b.rule?.(value)) say(`${at}.items.${n}`, `"${q.thing.text}" cũng hợp với giỏ "${b.text}"`);
          });
        }
        if (a.template === 'treasure-path') a.items.forEach((q, n) => { path(`${at}.items.${n}`, q.prompt.text, q.start?.text ?? null, q.steps.map(s => ({ right: s.right.text, wrong: s.wrong.map(w => w.text) }))); });
        if (a.template === 'missing-piece') a.items.forEach((q, n) => {
          const where = `${at}.items.${n}`, right = q.cells[q.gap]; if (!right || [...q.cells, ...q.others].some(c => c.image)) return;
          const others = q.others.map(o => o.text), next = between(q.cells.map(c => (/^\d+$/.test(c.text) ? Number(c.text) : null)), q.gap);
          answers(where, q.cells.map((c, i) => (i === q.gap ? '…' : c.text)).join(' '), right.text, others);
          if (next === null || next === Number(right.text)) return;
          if (others.includes(String(next))) say(where, `Dãy số đều nhau thì toa còn thiếu là ${next}, không phải "${right.text}"`);
          else if (q.gap && q.gap < q.cells.length - 1) say(where, `Toa đúng "${right.text}" không hợp với dãy số, phải là ${next}`);
        });
        if (a.template === 'catch-by-ear') a.items.forEach((q, n) => {
          const where = `${at}.items.${n}`, others = a.things.map(t => t.text).filter(t => t !== q.answer), said = q.prompt.text.toLowerCase();
          answers(where, q.prompt.text, q.answer, others);
          for (const o of others) if (o.toLowerCase() === said) say(where, `Máy đọc "${q.prompt.text}" nhưng đáp án là "${q.answer}"`);
        });
    }
  };
  lesson.stops.forEach((stop, s) => stop.activities.forEach((a, k) => { one(a, `stops.${s}.activities.${k}`); }));
  /* Praise, hints, cards and stories. A question and what a child has to choose from may be wrong on purpose. */
  for (const [where, value] of texts(lesson)) {
    if (/\.items\.\d+\.(prompt|options|before|after|pieces|choices|a|b|goods|thing|start|steps|things|odd|reasons?|cells|others)(\.|$)|\.(things|baskets)\.\d+\./.test(where) || MISTAKE.test(value)) continue;
    for (const sentence of value.split(/(?<=[\p{L}\d)"”][.?!]+)\s+/u)) if (!MAYBE.test(sentence) && !/\?\s*$/.test(sentence)) for (const { line } of lines(sentence)) if (isWrong(line)) say(where, `Phép tính sai: ${line}`);
  }
  return issues;
}
