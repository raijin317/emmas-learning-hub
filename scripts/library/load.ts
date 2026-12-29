/* Reads library/ and checks everything in it. Nothing is changed here. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, sep } from 'node:path';
import type { z } from 'zod';
import { checkLesson, LessonSet, parse, Program, rhymesOf, Subject, taught, wordTable, type Issue, type Lesson } from '#content';
import { Art } from '#art';

const MAX_AUDIO_KB = 500;
export interface LoadedLesson {
  /** Name of the folder. */ id: string;
  /** What the file calls itself. Different from the folder only by mistake. */ ownId: string | null;
  folder: string; lesson: Lesson | null; issues: Issue[]; words: { syllable: string; from: string }[];
}
export interface Library {
  subjects: Subject[]; programs: { subject: string; program: Program }[]; sets: LessonSet[]; lessons: LoadedLesson[];
  /** Problems in a subject, program or set file. */
  problems: { file: string; issues: Issue[] }[];
}

const foldersIn = (dir: string) => readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory() && !/^[._]/.test(d.name)).map(d => d.name).sort();
/** What a lesson file calls itself, even when the rest of it cannot be read. */
const ownIdOf = (file: string) => (existsSync(file) ? /"id"\s*:\s*"([^"]*)"/.exec(readFileSync(file, 'utf8'))?.[1] ?? null : null);
function readJson(file: string): { data: unknown; issues: Issue[] } {
  if (!existsSync(file)) return { data: null, issues: [{ where: 'cả file', message: 'Chưa có file này' }] };
  try { return { data: JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')), issues: [] }; }
  catch (error) { return { data: null, issues: [{ where: 'cả file', message: `File viết sai cú pháp JSON: ${(error as Error).message}` }] }; }
}

export function loadLibrary(root = 'library'): Library {
  if (!existsSync(root)) throw new Error(`Không thấy thư mục ${root}. Hãy chạy lệnh ở thư mục gốc của project.`);
  const library: Library = { subjects: [], programs: [], sets: [], lessons: [], problems: [] };
  const read = <T extends z.ZodType<{ id: string }>>(schema: T, file: string, name: string): z.output<T> | null => {
    const raw = readJson(file);
    const { data, issues } = raw.issues.length ? { data: null, issues: raw.issues } : parse(schema, raw.data);
    const wrong = data && data.id !== name ? [{ where: 'id', message: `Mã "${data.id}" phải giống tên thư mục hoặc tên file "${name}"` }] : issues;
    if (wrong.length) library.problems.push({ file, issues: wrong });
    return wrong.length ? null : data;
  };

  const setFolder = join(root, '_sets');
  for (const file of existsSync(setFolder) ? readdirSync(setFolder).filter(f => f.endsWith('.json')).sort() : []) {
    const set = read(LessonSet, join(setFolder, file), file.slice(0, -5));
    if (set) library.sets.push(set);
  }

  const drawn = { pictures: new Set(Object.keys(Art.book)), covers: new Set(Art.covers), scenes: new Set(Object.keys(Art.stage)) };
  const skillOwner = new Map<string, string>(), places = new Map<string, string[]>();
  for (const s of foldersIn(root)) for (const p of foldersIn(join(root, s))) for (const id of foldersIn(join(root, s, p))) places.set(id, [...places.get(id) ?? [], join(root, s, p, id)]);
  for (const subjectId of foldersIn(root)) {
    const subjectFile = join(root, subjectId, 'subject.json'), subject = read(Subject, subjectFile, subjectId);
    for (const { id } of subject?.skills ?? []) {
      if (skillOwner.has(id)) library.problems.push({ file: subjectFile, issues: [{ where: 'skills', message: `Kỹ năng "${id}" đã khai báo ở môn ${skillOwner.get(id)}` }] });
      skillOwner.set(id, subjectId);
    }
    for (const name of subject ? [subject.icon, ...subject.decor ?? []] : []) if (!drawn.pictures.has(name)) library.problems.push({ file: subjectFile, issues: [{ where: 'icon, decor', message: `Chưa có hình "${name}" trong bộ hình` }] });
    if (subject) library.subjects.push(subject);
    for (const programId of foldersIn(join(root, subjectId))) {
      const program = read(Program, join(root, subjectId, programId, 'program.json'), programId);
      if (subject && program) library.programs.push({ subject: subjectId, program });
      const learnt = new Map<string, string>(), rhymes = new Map<string, string>(), orders = new Map<number, string>();
      const files = foldersIn(join(root, subjectId, programId)).map(id => {
        const folder = join(root, subjectId, programId, id), raw = readJson(join(folder, 'lesson.json'));
        const { order, id: named } = (raw.data ?? {}) as { order?: unknown; id?: unknown };
        return { id, folder, raw, order: Number(order) || 0, ownId: typeof named === 'string' ? named : ownIdOf(join(folder, 'lesson.json')) };
      }).sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));

      for (const { id, folder, raw, order, ownId } of files) {
        const entry: LoadedLesson = { id, ownId, folder, lesson: null, issues: [...raw.issues], words: [] };
        library.lessons.push(entry);
        for (const other of places.get(id)!) if (other !== folder) entry.issues.push({ where: 'id', message: `Mã bài "${id}" đang dùng ở cả ${other}` });
        if (raw.issues.length) continue;
        if (!subject || !program) { entry.issues.push({ where: 'cả bài', message: `Chưa kiểm tra được vì ${subject ? 'program.json' : 'subject.json'} đang có lỗi` }); continue; }

        const audioFolder = join(folder, 'audio'), audio = existsSync(audioFolder) ? readdirSync(audioFolder) : [];
        const { lesson, issues } = checkLesson(raw.data, { subject, program, ...drawn, learnt, rhymes, audio: new Set(audio) });
        entry.issues.push(...issues);
        for (const file of audio) { const kb = statSync(join(audioFolder, file)).size / 1024; if (kb > MAX_AUDIO_KB) entry.issues.push({ where: `audio/${file}`, message: `File nặng ${Math.ceil(kb)} KB, tối đa ${MAX_AUDIO_KB} KB` }); }
        if (!lesson) continue;
        entry.lesson = lesson;
        if (lesson.id !== id) entry.issues.push({ where: 'id', message: `Mã "${lesson.id}" phải giống tên thư mục "${id}"` });
        if (lesson.subject !== subjectId) entry.issues.push({ where: 'subject', message: `Bài ghi môn "${lesson.subject}" nhưng nằm trong thư mục "${subjectId}"` });
        if (lesson.program !== programId) entry.issues.push({ where: 'program', message: `Bài ghi chương trình "${lesson.program}" nhưng nằm trong thư mục "${programId}"` });
        if (!library.sets.some(s => s.id === lesson.setId)) entry.issues.push({ where: 'setId', message: `Chưa có bộ bài "${lesson.setId}" trong _sets` });
        if (orders.has(order)) entry.issues.push({ where: 'order', message: `Số thứ tự ${order} đã dùng cho bài "${orders.get(order)}"` });
        orders.set(order, id);
        if (program.reading) entry.words = wordTable(lesson, learnt, rhymes);
        // A child only learns words from lessons that reach the website.
        if (entry.issues.length) continue;
        for (const word of taught(lesson)) if (!learnt.has(word)) learnt.set(word, id);
        for (const rhyme of rhymesOf(lesson)) if (!rhymes.has(rhyme)) rhymes.set(rhyme, id);
      }
    }
  }
  /* A lesson dragged to the wrong place is a mistake to report, not a lesson that was removed. */
  for (const file of readdirSync(root, { recursive: true, encoding: 'utf8' }).filter(f => basename(f) === 'lesson.json').sort()) {
    const steps = relative(root, join(root, dirname(file))).split(sep);
    if (steps.length === 3 || steps.some(step => /^[._]/.test(step))) continue;
    library.lessons.push({ id: basename(dirname(file)), ownId: ownIdOf(join(root, file)), folder: join(root, dirname(file)), lesson: null, words: [], issues: [{ where: 'thư mục', message: 'Bài nằm sai chỗ, phải là library/<môn>/<chương trình>/<mã bài>/lesson.json' }] });
  }
  return library;
}
