/* What the student area knows: the home data from the server, plus what happened since it was loaded. */
import type { Lesson } from '#content';
import type { Round } from './round.ts';
import type { Badge } from './trophies.ts';
import type { VoiceChoice } from './voice.ts';

export interface SubjectInfo { id: string; names: { vi: string; en: string }; uiLanguage: 'vi' | 'en'; speechLanguage: string; color: string; icon: string; decor?: string[] }
export interface LessonInfo { id: string; subject: string; program: string; title: string; cover: string; badge: string; stops: number; /** Left out for an ordinary lesson. */ form?: Lesson['form'] | null }
export interface HomeData {
  /** The signed-in student. */ child: string; voice: VoiceChoice;
  subjects: SubjectInfo[]; programs: { subject: string; id: string; names: { vi: string; en: string } }[]; lessons: LessonInfo[]; badges: Badge[];
  /** Stops done in lessons that are under way, the newest last. */ open: Record<string, number>;
}
/** fixed: questions the child put right alone in the last finished round. */
export interface OpenedLesson { child: string; lesson: Lesson; version: number; finished: boolean; fixed: number; round: Round | null }

/** The home data after the child went on in a lesson, without asking the server again. */
export function withRound(home: HomeData, round: Round): HomeData {
  const open = Object.fromEntries(Object.entries(home.open).filter(([id]) => id !== round.lesson)), info = home.lessons.find(l => l.id === round.lesson);
  if (!round.finished) return { ...home, open: { ...open, [round.lesson]: round.done.length } };
  return { ...home, open, badges: !info || home.badges.some(b => b.id === round.lesson) ? home.badges : [...home.badges, { id: info.id, name: info.badge, cover: info.cover, subject: info.subject }] };
}
/** The lesson the guide proposes: the one begun last, else the one after the last finished lesson, else one that was passed over. -1 when all are done. It is only a proposal, the child may open any lesson. */
export function nextLesson(list: readonly LessonInfo[], { badges, open }: Pick<HomeData, 'badges' | 'open'>): number {
  const left = (l: LessonInfo) => !badges.some(b => b.id === l.id), place = (id: string) => list.findIndex(l => l.id === id);
  const begun = Object.keys(open).map(place).findLast(i => i >= 0 && left(list[i]!)); if (begun !== undefined) return begun;
  const last = badges.map(b => place(b.id)).findLast(i => i >= 0) ?? -1, after = list.findIndex((l, i) => i > last && left(l));
  return after < 0 ? list.findIndex(left) : after;
}
export const fixedIn = (round: Round) => round.answers.filter(a => a.retries > 0).length;
