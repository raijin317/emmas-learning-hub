/* What the parent area knows, and small helpers for its forms. */
import type { AVATARS } from '#content'; // only the type: the checking library behind it needs eval, which our pages forbid
import type { Failure } from '../api.ts';
import type { SubjectInfo } from '../learn/data.ts';
import type { VoiceChoice } from '../learn/voice.ts';

export interface Kid { id: string; name: string; age: number; ageAt: number; avatar: string; username: string; status: 'active' | 'locked'; lessons: number; voice: VoiceChoice }

export interface ShelfSubject extends Omit<SubjectInfo, 'names'> { names: { vi: string; en: string }; skills: { id: string; name: string }[] }
export interface ShelfLesson { id: string; subject: string; program: string; set: string; title: string; description: string; cover: string; minutes: number; skills: string[]; /** First published less than two weeks ago. */ fresh: boolean; /** The children who have it. */ kids: string[]; /** The family has its own version. */ edited: boolean; /** The original was improved after the family changed it, and the parent has not chosen yet. */ updated: boolean }
export interface Shelf { subjects: ShelfSubject[]; programs: { subject: string; id: string; name: string }[]; sets: { id: string; name: string; createdAt: string; source: { type: 'file'; files: string[] } | { type: 'description'; text: string } }[]; lessons: ShelfLesson[]; /** What the family has removed, the latest first. */ removed: RemovedLesson[] }
export type RemovedLesson = Pick<ShelfLesson, 'id' | 'title' | 'subject' | 'program' | 'cover'>;

/** What the library shows. status: new, none (nobody has it), +child (has it), -child (does not have it yet). */
export interface Filters { subject: string; program: string; skill: string; set: string; status: string }
export const NO_FILTERS: Filters = { subject: '', program: '', skill: '', set: '', status: '' };
export function shownLessons(lessons: readonly ShelfLesson[], f: Filters): ShelfLesson[] {
  const fits = (l: ShelfLesson) => !f.status || (f.status === 'new' ? l.fresh : f.status === 'none' ? !l.kids.length : l.kids.includes(f.status.slice(1)) === (f.status[0] === '+'));
  return lessons.filter(l => (!f.subject || l.subject === f.subject) && (!f.program || l.program === f.program) && (!f.skill || l.skills.includes(f.skill)) && (!f.set || l.set === f.set) && fits(l)).sort((a, b) => Number(b.fresh) - Number(a.fresh));
}
/** Without the choices that no lesson of the chosen subject has any more, so a choice never leads to an empty page by itself. */
export function offered(lessons: readonly ShelfLesson[], f: Filters): Filters {
  const there = lessons.filter(l => !f.subject || l.subject === f.subject), keep = (key: 'program' | 'set' | 'skill', has: (l: ShelfLesson) => boolean) => (there.some(has) ? f[key] : '');
  return { ...f, program: keep('program', l => l.program === f.program), set: keep('set', l => l.set === f.set), skill: keep('skill', l => l.skills.includes(f.skill)) };
}
export const dayOf = (iso: string) => iso.split('-').reverse().join('/');
export const names = (list: readonly string[]) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} và ${list.at(-1)}`);

export const ANIMALS: Record<(typeof AVATARS)[number], string> = { turtle: 'Rùa', rabbit: 'Thỏ', duck: 'Vịt', frog: 'Ếch', elephant: 'Voi', cow: 'Bò sữa', pig: 'Heo', sheep: 'Cừu', hen: 'Gà', buffalo: 'Trâu', stork: 'Cò', butterfly: 'Bướm', dragonfly: 'Chuồn chuồn', fish: 'Cá' };

const random = (below: number) => { const box = new Uint32Array(1); crypto.getRandomValues(box); return box[0]! % below; };
/** Four figures are enough for a child: after five wrong tries the account waits 15 minutes. */
export function newPin(): string {
  const pin = String(random(10_000)).padStart(4, '0');
  return new Set(pin).size < 3 || '0123456789 9876543210'.includes(pin) ? newPin() : pin; // not 0000, 1212 or 1234
}
/** "Bảo Ngọc" -> "bao.ngoc27". The number makes a name that is still free likely. */
export const suggestUsername = (name: string, number: number) => { const plain = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '').slice(0, 24); return plain && `${plain}${number}`; };
export const luckyNumber = () => 10 + random(90);

const YEAR = 365 * 24 * 60 * 60_000;
export const ageIsOld = (kid: Kid, now = Date.now()) => now - kid.ageAt > YEAR;

/** What went wrong, for a parent. */
export function explain({ error, message, minutes }: Failure): string {
  switch (error) {
    case 'bad-input': return message || 'Có ô chưa điền đúng. Bạn xem lại nhé.';
    case 'username-taken': return 'Tên đăng nhập này đã có người dùng. Bạn chọn tên khác nhé.';
    case 'too-many-students': return 'Mỗi gia đình có tối đa 12 tài khoản học sinh.';
    case 'wrong-password': return 'Mật khẩu hiện tại chưa đúng.';
    case 'too-many': return `Đã thử sai nhiều lần. Vui lòng chờ ${minutes} phút rồi thử lại.`;
    case 'lesson-changed': case 'edited-elsewhere': return 'Bài vừa được đổi ở nơi khác. Bạn tải lại trang rồi chọn lại nhé.';
    case 'not-found': return 'Không tìm thấy mục này nữa. Bạn tải lại trang nhé.';
    case 'offline': return 'Không kết nối được. Vui lòng kiểm tra mạng rồi thử lại.';
    default: return 'Có lỗi ở máy chủ. Vui lòng thử lại sau.';
  }
}
