/* Reads library/ and checks everything in it. Nothing is changed here. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { z } from 'zod';
import { checkLesson, LessonSet, parse, Program, Subject, taught, wordTable, type Issue, type Lesson } from '#content';
import { Art } from '#art';

const MAX_AUDIO_KB = 500;
export interface LoadedLesson { id: string; folder: string; lesson: Lesson | null; issues: Issue[]; words: { syllable: string; from: string }[] }
export interface Library {
  subjects: Subject[]; programs: { subject: string; program: Program }[]; sets: LessonSet[]; lessons: LoadedLesson[];
  /** Problems in a subject, program or set file. */
  problems: { file: string; issues: Issue[] }[];
}

const foldersIn = (dir: string) => readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory() && !/^[._]/.test(d.name)).map(d => d.name).sort();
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
  const skillOwner = new Map<string, string>(), seen = new Map<string, LoadedLesson>();
  for (const subjectId of foldersIn(root)) {
    const subjectFile = join(root, subjectId, 'subject.json'), subject = read(Subject, subjectFile, subjectId);
    for (const { id } of subject?.skills ?? []) {
      if (skillOwner.has(id)) library.problems.push({ file: subjectFile, issues: [{ where: 'skills', message: `Kỹ năng "${id}" đã khai báo ở môn ${skillOwner.get(id)}` }] });
      skillOwner.set(id, subjectId);
    }
    if (subject) library.subjects.push(subject);
    for (const programId of foldersIn(join(root, subjectId))) {
      const program = read(Program, join(root, subjectId, programId, 'program.json'), programId);
      if (subject && program) library.programs.push({ subject: subjectId, program });
      const learnt = new Map<string, string>(), orders = new Map<number, string>();
      const files = foldersIn(join(root, subjectId, programId)).map(id => {
        const folder = join(root, subjectId, programId, id), raw = readJson(join(folder, 'lesson.json'));
        return { id, folder, raw, order: Number((raw.data as { order?: unknown } | null)?.order) || 0 };
      }).sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));

      for (const { id, folder, raw, order } of files) {
        const entry: LoadedLesson = { id, folder, lesson: null, issues: raw.issues, words: [] };
        library.lessons.push(entry);
        const twin = seen.get(id);
        if (twin) for (const [a, b] of [[entry, twin], [twin, entry]] as const) a.issues.push({ where: 'id', message: `Mã bài "${id}" đang dùng ở cả ${b.folder}` });
        else seen.set(id, entry);
        if (!raw.data) continue;
        if (!subject || !program) { entry.issues.push({ where: 'cả bài', message: `Chưa kiểm tra được vì ${subject ? 'program.json' : 'subject.json'} đang có lỗi` }); continue; }

        const audioFolder = join(folder, 'audio'), audio = existsSync(audioFolder) ? readdirSync(audioFolder) : [];
        const { lesson, issues } = checkLesson(raw.data, { subject, program, ...drawn, learnt, audio: new Set(audio) });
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
        if (program.reading) entry.words = wordTable(lesson, learnt);
        // A child only learns words from lessons that reach the website.
        if (!entry.issues.length) for (const word of taught(lesson)) if (!learnt.has(word)) learnt.set(word, id);
      }
    }
  }
  return library;
}
