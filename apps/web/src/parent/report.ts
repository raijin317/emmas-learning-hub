/* What the numbers of a report mean for a parent. The server counts, these functions choose the words. */
import type { Badge } from '../learn/trophies.ts';
import { names, type Kid, type Shelf, type ShelfLesson } from './data.ts';

export type Level = 'few' | 'need' | 'mid' | 'strong';
export interface SkillReport { skill: string; right: number; all: number; level: Level; trend: 'up' | 'down' | null }
export interface RoundReport { lesson: string; title: string; cover: string; subject: string; at: number; finished: boolean; seconds: number; /** Right on the first try, of all. */ practice: [number, number]; game: [number, number]; retries: number }
export interface Report { skills: SkillReport[]; badges: Badge[]; /** Lessons begun and not finished yet. */ open: string[]; /** Hour since 1970 -> seconds. */ hours: Record<string, number>; /** The newest first. */ rounds: RoundReport[] }

export const LEVELS: Record<Level, { label: string; pic: string }> = { few: { label: 'Chưa đủ dữ liệu', pic: 'grow0' }, need: { label: 'Nên luyện thêm', pic: 'grow1' }, mid: { label: 'Đang tiến bộ', pic: 'grow2' }, strong: { label: 'Đang vững', pic: 'grow3' } };
const HOUR = 60 * 60_000, SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], LONG = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const two = (n: number) => String(n).padStart(2, '0');
/** A little is still something: never 0 minutes for a child who did study. */
export const minutes = (seconds: number) => (seconds > 0 ? Math.max(1, Math.round(seconds / 60)) : 0);
/** "Hôm nay", "Hôm qua" or "Thứ Hai, 22/12". */
export function dayName(at: number | Date, now = new Date()): string {
  const d = new Date(at), same = (back: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - back).toDateString() === d.toDateString();
  return same(0) ? 'Hôm nay' : same(1) ? 'Hôm qua' : `${LONG[d.getDay()]}, ${two(d.getDate())}/${two(d.getMonth() + 1)}`;
}
export interface Day { short: string; name: string; minutes: number }
/** The last seven days, today at the end, by the clock of this device. */
export function week(hours: Report['hours'], now = new Date()): Day[] {
  return Array.from({ length: 7 }, (_, i) => {
    const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i), to = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 5 + i);
    const seconds = Object.entries(hours).reduce((n, [hour, s]) => { const at = Number(hour) * HOUR; return at >= from.getTime() && at < to.getTime() ? n + s : n; }, 0);
    return { short: SHORT[from.getDay()]!, name: dayName(from, now), minutes: minutes(seconds) };
  });
}
export const total = (days: readonly Day[]) => days.reduce((n, d) => n + d.minutes, 0);

const share = (s: SkillReport) => s.right / s.all;
/** The skills of one level; what needs practice most comes first. */
export const at = (report: Report, level: Level) => report.skills.filter(s => s.level === level).sort((a, b) => (level === 'strong' ? share(b) - share(a) : share(a) - share(b)));
export const skillName = (shelf: Shelf, id: string) => shelf.subjects.flatMap(s => s.skills).find(s => s.id === id)?.name ?? id;
const low = (shelf: Shelf, skills: readonly SkillReport[]) => names(skills.map(s => { const n = skillName(shelf, s.skill); return n.charAt(0).toLowerCase() + n.slice(1); }));

/** The sentence at the top of a report. It never compares and never judges the child. */
export function summary(kid: Kid, report: Report, shelf: Shelf, now = new Date()): string {
  const days = week(report.hours, now), n = days.filter(d => d.minutes).length, strong = at(report, 'strong').slice(0, 3), need = at(report, 'need').slice(0, 3);
  if (!n && !report.rounds.length && !report.badges.length) return `${kid.name} chưa học bài nào. Báo cáo sẽ có ngay sau bài đầu tiên.`;
  return `${n ? `Trong 7 ngày qua, ${kid.name} học ${n} ngày, tổng cộng ${total(days)} phút.` : `Trong 7 ngày qua, ${kid.name} chưa vào học.`}${strong.length ? ` Con đang vững ${low(shelf, strong)}.` : ''}${need.length ? ` Tuần này nên luyện thêm ${low(shelf, need)}.` : ''}`;
}
/** Right on the first try, of all answers in the report; null while there are too few to say so. */
export function firstTry(report: Report): number | null {
  const all = report.skills.reduce((n, s) => n + s.all, 0);
  return all < 8 ? null : Math.round(report.skills.reduce((n, s) => n + s.right, 0) / all * 100);
}

/** Lessons the child does not have yet, from the programs it already studies, for the skills that need practice; after those the ones that are getting better. */
export function suggestions(kid: Kid, report: Report, shelf: Shelf, most = 2): { lesson: ShelfLesson; skill: string }[] {
  const did = new Set([...report.badges.map(b => b.id), ...report.rounds.map(r => r.lesson)]), known = new Set([...shelf.lessons.filter(l => l.kids.includes(kid.id) || did.has(l.id)), ...shelf.removed.filter(l => did.has(l.id))].map(l => `${l.subject}/${l.program}`));
  const free = shelf.lessons.filter(l => !l.kids.includes(kid.id) && !did.has(l.id) && known.has(`${l.subject}/${l.program}`)), found: { lesson: ShelfLesson; skill: string }[] = [];
  for (const { skill } of [...at(report, 'need'), ...at(report, 'mid')]) {
    const left = free.filter(l => !found.some(f => f.lesson === l)), lesson = left.find(l => l.skills[0] === skill) ?? left.find(l => l.skills.includes(skill));
    if (lesson) found.push({ lesson, skill });
  }
  return found.slice(0, most);
}
/** What the child will do next: a lesson that was begun, or else the first one that is waiting. */
export function upNext(kid: Kid, report: Report, shelf: Shelf): { next: ShelfLesson | undefined; waiting: number } {
  const done = new Set(report.badges.map(b => b.id)), todo = shelf.lessons.filter(l => l.kids.includes(kid.id) && !done.has(l.id));
  return { next: todo.find(l => report.open.includes(l.id)) ?? todo[0], waiting: Math.max(0, todo.length - 1) };
}
