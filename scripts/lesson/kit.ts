/* Everything a person or Claude needs to know before writing a lesson for one program. Used by the create-lesson skill. */
import { GAMES, roads, structureOf, taught } from '#content';
import { Art } from '#art';
import type { Library } from '../library/load.ts';

/** Two games for each lesson, drawn by lot. The third one is there in case a drawn one cannot carry the lesson. */
export function drawGames(count: number, random: () => number = Math.random): (typeof GAMES)[number][][] {
  return Array.from({ length: count }, () => { const left = [...GAMES]; return Array.from({ length: GAMES.length }, () => left.splice(Math.floor(random() * left.length), 1)[0]!); });
}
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
      ...(r ? [`${r.words.join('–')} từ mới trên thẻ từ, mỗi từ tối đa ${r.wordSyllables} tiếng`, `đoạn văn ${r.syllables.join('–')} tiếng${r.sentences ? `, ${r.sentences.join('–')} câu` : ''}, tối đa ${r.maxNewWords} từ lạ có giải thích`, `phần Hiểu bài ${r.questions.join('–')} câu${r.pictureAnswers ? ', lựa chọn nào cũng phải có hình' : ''}`] : []));
    add('ĐƯỜNG ĐI, chọn một', ...roads(structureOf(subject, program)).map(kinds => kinds.join(' → ')));
  } else add(`CHƯƠNG TRÌNH ${programId}: CHƯA CÓ`, `Tạo library/${subjectId}/${programId}/program.json trước, theo mẫu trong references/programs.md của skill create-lesson.`, `Chương trình đang có của môn này: ${programs.map(p => p.id).join(', ') || 'chưa có'}`);

  const mine = library.lessons.flatMap(l => (l.lesson?.subject === subjectId && l.lesson.program === programId ? [{ ...l, lesson: l.lesson }] : [])).sort((a, b) => a.lesson.order - b.lesson.order);
  add('BÀI ĐÃ CÓ trong chương trình này', ...(mine.length ? mine.map(l => `${l.lesson.order}. ${l.id}: ${l.lesson.title} (${l.lesson.skillTags.join(', ')})${l.issues.length ? ' [chưa đạt]' : ''}`) : ['chưa có bài nào']));
  add('SỐ THỨ TỰ còn trống', freeOrders(mine.map(l => l.lesson.order), count + 2).join(', '));
  if (program?.reading) add('TỪ BÉ ĐÃ HỌC, theo thứ tự bài', ...(mine.length ? mine.map(l => `sau bài ${l.lesson.order}: ${taught(l.lesson).join(', ')}`) : ['chưa có từ nào']));
  add('MÃ BÀI đã dùng ở mọi môn', library.lessons.map(l => l.id).join(', '));
  add('BỘ BÀI đã có', ...library.sets.map(s => `${s.id}: ${s.name} (${s.createdAt})`));
  if (!program || roads(structureOf(subject, program)).some(r => r.includes('game'))) add('GAME đã bốc thăm', ...drawGames(count, random).map(([a, b, spare], i) => `bài ${i + 1}: ${a} và ${b} (dự phòng: ${spare})`));

  const covers = new Set(library.lessons.map(l => l.lesson?.cover));
  add('ẢNH BÌA', `chưa dùng: ${Art.covers.filter(c => !covers.has(c)).join(', ') || 'không còn'}`, `đã dùng: ${Art.covers.filter(c => covers.has(c)).join(', ')}`);
  add('CẢNH cho picture-explore và passage', Object.keys(Art.stage).join(', '));
  add('HÌNH', Object.keys(Art.book).join(', '));
  return out.join('\n').trimEnd();
}
