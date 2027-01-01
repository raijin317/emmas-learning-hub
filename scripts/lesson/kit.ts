/* Everything a person or Claude needs to know before writing a lesson for one program. Used by the create-lesson skill. */
import { DEFAULT_STRUCTURE, exercisesOf, GAMES, PRACTICES, RHYME_PRACTICES, rhymesOf, roads, structureOf, taught, type StopKind } from '#content';
import { Art } from '#art';
import type { Library } from '../library/load.ts';

/** Draws by lot, for every new lesson. What was used longest ago comes first, so the lessons take turns with everything they can use.
    before: what each earlier lesson used, the newest last. Returns all of them, in the order in which to take them. */
export function draw<T extends string>(pool: readonly T[], take: number, count: number, before: readonly (readonly string[])[] = [], random: () => number = Math.random): T[][] {
  const used = [...before];
  return Array.from({ length: count }, () => {
    const row = pool.map(x => ({ x, last: used.findLastIndex(u => u.includes(x)), lot: random() })).sort((a, b) => a.last - b.last || a.lot - b.lot).map(r => r.x);
    used.push(row.slice(0, take)); return row;
  });
}
/** How many kinds of practice a lesson needs next to its games, to have 4 or 5 kinds of exercise. */
export const practicesFor = (road: readonly StopKind[]) => (road.includes('game') ? 3 : 4);
/** The first number that is free, then the next ones. */
export const freeOrders = (used: readonly number[], count: number) => { const free: number[] = []; for (let n = 1; free.length < count; n++) if (!used.includes(n)) free.push(n); return free; };

export function kit(library: Library, subjectId: string, programId: string, count = 1, random?: () => number): string {
  const subject = library.subjects.find(s => s.id === subjectId), out: string[] = [], add = (title: string, ...lines: string[]) => { out.push(title, ...lines.map(l => `  ${l}`), ''); };
  if (!subject) throw new Error(`Chưa có môn "${subjectId}". Các môn đang có: ${library.subjects.map(s => s.id).join(', ')}`);
  const programs = library.programs.filter(p => p.subject === subjectId).map(p => p.program), program = programs.find(p => p.id === programId);
  add(`MÔN ${subject.names.vi} (${subject.id})`, `Lời trong bài: ${subject.uiLanguage === 'en' ? 'tiếng Anh, không có chữ tiếng Việt' : 'tiếng Việt'}. Giọng đọc: ${subject.speechLanguage}`, ...subject.skills.map(s => `kỹ năng ${s.id}: ${s.label.vi}`));
  if (program) {
    const r = program.reading;
    add(`CHƯƠNG TRÌNH ${program.names.vi} (${program.id})`, `${program.ages.join('–')} tuổi, mỗi bài tối đa ${program.maxMinutes} phút`,
      ...(r ? [`${r.words.join('–')} từ mới trên thẻ từ, mỗi từ tối đa ${r.wordSyllables} tiếng${r.rhymes ? '. Bài học vần: 1–3 vần, mỗi vần 2–6 từ, không cần thẻ từ' : ''}`, `đoạn văn ${r.syllables.join('–')} tiếng${r.sentences ? `, ${r.sentences.join('–')} câu` : ''}, tối đa ${r.maxNewWords} từ lạ có giải thích`, `phần Hiểu bài ${r.questions.join('–')} câu${r.pictureAnswers ? ', lựa chọn nào cũng phải có hình' : ''}`] : []));
    add('ĐƯỜNG ĐI, chọn một', ...roads(structureOf(subject, program)).map(kinds => kinds.join(' → ')));
  } else add(`CHƯƠNG TRÌNH ${programId}: CHƯA CÓ`, `Tạo library/${subjectId}/${programId}/program.json trước, theo mẫu trong references/programs.md của skill create-lesson.`, `Chương trình đang có của môn này: ${programs.map(p => p.id).join(', ') || 'chưa có'}`);

  const mine = library.lessons.flatMap(l => (l.lesson?.subject === subjectId && l.lesson.program === programId ? [{ ...l, lesson: l.lesson }] : [])).sort((a, b) => a.lesson.order - b.lesson.order);
  /* The place on the road is not the number in the title, because reviews stand between the lessons. */
  const nameOf = ({ title, order }: { title: string; order: number }) => (/^(Bài|Ôn tập) \d+/.exec(title)?.[0] ?? `bài ${order}`).toLowerCase();
  add('BÀI ĐÃ CÓ trong chương trình này', ...(mine.length ? mine.map(l => `${l.lesson.order}. ${l.id}: ${l.lesson.title} (${l.lesson.skillTags.join(', ')})${l.issues.length ? ' [chưa đạt]' : ''}`) : ['chưa có bài nào']));
  const free = freeOrders(mine.map(l => l.lesson.order), count + 2); add('SỐ THỨ TỰ còn trống', free.join(', '));
  if (program?.reading) add('TỪ BÉ ĐÃ HỌC, theo thứ tự bài', ...(mine.length ? mine.map(l => `sau ${nameOf(l.lesson)}: ${taught(l.lesson).join(', ')}`) : ['chưa có từ nào']));
  const rhymes = program?.reading?.rhymes, learnt = [...new Set(mine.flatMap(l => (l.issues.length ? [] : rhymesOf(l.lesson))))];
  if (rhymes) add('HỌC VẦN', `biết sẵn: ${rhymes.known.join(', ')}`, `đã học: ${mine.filter(l => !l.issues.length && rhymesOf(l.lesson).length).map(l => `${rhymesOf(l.lesson).join(', ')} (${nameOf(l.lesson)})`).join('; ') || 'chưa có vần nào'}`,
    rhymes.order.length ? `học tiếp theo trình tự: ${rhymes.order.filter(r => !learnt.includes(r) && !rhymes.known.includes(r)).slice(0, 3 * (count + 1)).join(', ') || 'đã hết trình tự'}` : 'trình tự: chưa có. Người dùng sẽ đưa danh sách; ghi vào reading.rhymes.order trong program.json');
  add('MÃ BÀI đã dùng ở mọi môn', library.lessons.map(l => l.id).join(', ') || 'chưa có');
  add('BỘ BÀI đã có', ...(library.sets.length ? library.sets.map(s => `${s.id}: ${s.name} (${s.createdAt})`) : ['chưa có']));
  const road = roads(program ? structureOf(subject, program) : subject.structure ?? DEFAULT_STRUCTURE)[0]!, before = mine.map(l => exercisesOf(l.lesson)), take = practicesFor(road);
  const practices = draw(rhymes ? RHYME_PRACTICES : PRACTICES, take, count, before, random), games = road.includes('game') ? draw(subject.games ?? GAMES, 2, count, before, random) : null;
  add('DẠNG BÀI đã bốc thăm, mỗi bài 4–5 loại, ưu tiên loại lâu chưa dùng', ...practices.map((p, i) => `bài số ${free[i]}: luyện tập ${p.slice(0, take).join(', ')}${games ? `; game ${games[i]!.slice(0, 2).join(' và ')}` : ''} (dự phòng: ${[...p.slice(take, take + 1), ...games ? [games[i]![2]!] : []].join(', ')})`));

  const covers = new Set(library.lessons.map(l => l.lesson?.cover));
  add('ẢNH BÌA', `chưa dùng: ${Art.covers.filter(c => !covers.has(c)).join(', ') || 'không còn'}`, `đã dùng: ${Art.covers.filter(c => covers.has(c)).join(', ')}`);
  add('CẢNH cho picture-explore và passage', Object.keys(Art.stage).join(', '));
  add('HÌNH', Object.keys(Art.book).join(', '));
  return out.join('\n').trimEnd();
}
