/* A small rhyme lesson for the tests. The website itself knows no lesson, so nothing here has to be in library/. */
import type { Lesson } from '#content';

type Stop = Lesson['stops'][number];
type Activities = Stop['activities'];
const t = (text: string, speech?: string) => ({ text, ...speech ? { speech } : {} });

/** Teaches "ao" and "âu"; before that only rhymes of one letter are known. */
export const RHYME_STOPS: Stop[] = [
  { id: 's1', kind: 'warm-up', title: 'Nhìn tranh', icon: 'lens', activities: [{ id: 'look', type: 'picture-explore', instruction: t('Con chạm vào các chỗ sáng nhé.'), scene: 'lake', praise: 'Lát nữa mình gặp con trâu và quả táo.', spots: [{ word: 'bà', x: 22, y: 44 }, { word: 'cá', x: 61, y: 61 }] }] },
  { id: 's2', kind: 'learn', title: 'Học vần', icon: 'book', activities: [{ id: 'rhymes', type: 'rhyme-cards', instruction: t('Con nghe vần, rồi tự đánh vần nhé.'), praise: 'Con đã học xong hai vần!', rhymes: [
    { text: 'ao', words: [{ text: 'táo', image: 'apple' }, { text: 'sao', image: 'star' }] },
    { text: 'âu', words: [{ text: 'trâu', image: 'buffalo' }, { text: 'gấu', image: 'teddy' }, { text: 'dâu', image: 'strawberry' }] }] }] },
  { id: 's3', kind: 'practice', title: 'Ghép tiếng', icon: 'star', activities: [
    { id: 'hear', type: 'listen-choose', instruction: t('Con nghe rồi chọn nhé.'), items: [{ id: 'hear-1', skill: 'vi-rhyme', prompt: t('Con nghe thấy vần nào?', 'âu'), options: [{ id: 'a', text: 'ao' }, { id: 'b', text: 'âu' }], answer: 'b', hints: ['Con nghe lại nhé.'] }] },
    { id: 'build', type: 'build-word', instruction: t('Con nghe rồi ghép tiếng nhé.'), items: [
      { id: 'build-1', skill: 'vi-rhyme', word: 'trâu', image: 'buffalo', onsets: ['tr', 'd'], rhymes: ['âu', 'ao'], hints: ['Con nghe lại nhé.'] },
      { id: 'build-2', skill: 'vi-rhyme', word: 'táo', image: 'apple', rhymes: ['ao', 'âu'], tones: ['ngang', 'sắc', 'huyền'], hints: ['Con nghe lại nhé.'], praise: 'Con ghép được tiếng táo rồi!' }] }] },
  { id: 's4', kind: 'learn', title: 'Đọc câu', icon: 'bubble', activities: [{ id: 'sentences', type: 'sentence-cards', instruction: t('Con tự đọc trước nhé.'), sentences: [{ text: 'dâu to', images: ['strawberry'] }, { text: 'Trâu và gấu có táo.', images: ['buffalo', 'teddy', 'apple'] }] }] },
  { id: 's5', kind: 'practice', title: 'Xếp câu', icon: 'star', activities: [{ id: 'order', type: 'order', instruction: t('Con xếp câu nhé.'), items: [{ id: 'order-1', skill: 'vi-sentence', pieces: ['Bé', 'có', 'táo'], hints: ['Con xem lại nhé.'] }] }] },
  { id: 's6', kind: 'finish', title: 'Về đích', icon: 'cup', activities: [{ id: 'end', type: 'finish', instruction: t('Con đã về đích rồi!'), effort: 'Học được hai vần', badge: 'Bạn của vần', cast: ['teddy'] }] },
];
export const rhymeLesson = (base: Lesson): Lesson => structuredClone({ ...base, id: 'vi-pre-rhyme', title: 'Vần ao, vần âu', skillTags: ['vi-rhyme', 'vi-sentence'], newWords: undefined, stops: RHYME_STOPS });

/** The longest things a rhyme lesson can hold. */
const hints = ['Con chạm vào hình để nghe lại thật chậm, rồi đánh vần từng phần một nhé.'];
export const FULLEST: Activities = [
  { id: 'rhymes', type: 'rhyme-cards', instruction: t('Con nghe vần mới. Sau đó con tự đánh vần từng từ, rồi chạm để nghe nhé.'), rhymes: [{ text: 'iêng', words: ['nghiêng nghiêng', 'cồng chiêng', 'sầu riêng', 'củ riềng', 'tháng giêng', 'nghiêng'].map((text, i) => ({ text, image: ['fish', 'buffalo', 'boat', 'apple', 'shirt', 'orangetree'][i]! })) }, { text: 'uynh', words: [{ text: 'phụ huynh', image: 'mum' }, { text: 'huỳnh huỵch', image: 'elephant' }] }] },
  { id: 'build', type: 'build-word', instruction: t('Con nghe cho thật kĩ, rồi ghép các phần lại thành một tiếng nhé.'), items: [{ id: 'build-1', skill: 'vi-rhyme', word: 'nghiễng', image: 'boat', onsets: ['ngh', 'ng', 'nh', 'gh'], rhymes: ['iêng', 'uynh', 'ương', 'oang'], tones: ['ngang', 'huyền', 'sắc', 'hỏi', 'ngã', 'nặng'], hints }] },
];
