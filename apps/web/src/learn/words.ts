/* Everything the website itself says to a child, in the language of the open subject. The words of a lesson live in library/. */
import type { StopKind } from '#content';

const VI = {
  hello: 'Chào', listen: 'Nghe', logout: 'Thoát', soundOn: 'Bật tiếng', soundOff: 'Tắt tiếng', subjects: 'Môn học', programs: 'Chương trình', wait: 'Con chờ một chút nhé.', retry: 'Thử lại',
  go: (t: string) => `Mình đi tới "${t}" nhé!`, allDone: 'Con đã đi hết đường rồi. Mình học lại bài nào nhé?', here: 'Học ở đây', status: (n: number, all: number) => `${n} trên ${all} chặng`,
  empty: 'Chưa có bài ở đây. Con nhờ bố mẹ thêm bài nhé!', offline: 'Chưa tải được bài. Con xem lại mạng rồi bấm thử lại nhé.', gone: 'Bài này không còn ở đây nữa. Mình chọn bài khác nhé!', silent: 'Bài này chưa có đủ giọng đọc. Con nhờ bố mẹ đọc cùng nhé.',
  cups: (stars: number, cups: number) => `Tủ cúp của con: ${stars} sao, ${cups} cúp`,
  kinds: { 'warm-up': 'Khởi động', learn: 'Học', practice: 'Luyện tập', read: 'Đọc', comprehension: 'Hiểu bài', game: 'Trò chơi', sheet: 'Phiếu', finish: 'Về đích' } as Record<StopKind, string>,
  home: 'Về trang chủ', toMap: 'Về bản đồ', hearAsk: 'Nghe hướng dẫn', stopName: (i: number, kind: string, title: string, done: boolean) => `Chặng ${i}, ${kind}: ${title}${done ? ', đã xong' : ''}`, stopOf: (i: number, n: number, title: string) => `Chặng ${i} trong ${n}: ${title}`,
  begin: 'Bắt đầu đi', goOn: 'Đi tiếp', restart: 'Đi lại từ đầu', nextQ: 'Câu tiếp', finish: 'Xong', later: 'Mình đi tới đây sau nhé. Bây giờ con chạm vào chặng đang sáng.',
  first: (n: number) => `Đường này có ${n} chặng. Mình đi từng chặng nhé!`, walkedAll: 'Con đã đi hết đường này rồi!', toPractice: 'Mình dừng lại luyện tập một chút nhé!', toGame: 'Đến giờ chơi rồi!', toFinish: 'Sắp về đích rồi!', nextIs: (title: string) => `Tiếp theo: ${title}.`,
  find: 'Chạm để tìm', spots: (n: number) => (n ? `Còn ${n} chỗ sáng` : 'Con tìm đủ rồi!'), prevWord: 'Từ trước', nextWord: 'Từ tiếp theo', hearWord: (w: string) => `Nghe từ ${w}`, hearSentence: 'Nghe câu', nextSentence: 'Câu tiếp', nextPart: 'Tiếp', sentenceOf: (i: number, n: number) => `Câu ${i} trong ${n}`, partOf: (i: number, n: number) => `${i} trong ${n}`,
  hearRhyme: (r: string) => `Nghe vần ${r}`, newRhyme: 'Chạm để nghe vần', spellFirst: 'Con đánh vần, rồi chạm để nghe', rhymeDone: (r: string) => `Con đã học xong vần "${r}"!`, pickOnset: 'Con chọn âm đầu', pickRhyme: 'Con chọn vần', pickTone: 'Con chọn dấu thanh', noTone: 'không dấu', toneName: (tone: string) => `dấu ${tone}`,
  thing: (n: number) => `Hình ${n}`, merge: 'Gộp hai rổ lại', jump: 'Nhảy 1 bước', emptySlot: 'Ô trống', counted: 'Con đếm đủ rồi!',
  hearAll: 'Nghe cả đoạn', alone: 'Con tự đọc', readTip: (news: boolean) => `Chạm vào một từ để nghe.${news ? ' Từ có gạch chân là từ mới.' : ''}`, aloneTip: 'Con đọc to cho bố mẹ nghe nhé. Bấm lại "Con tự đọc" khi cần trợ giúp.', talked: 'Con nói xong rồi', ideas: 'Gợi ý cho con',
  again: 'Nghe lại', picture: 'Hình', roundOf: (i: number, n: number) => `Lượt ${i} trong ${n}`, sail: 'Cho thuyền chạy', emptyBoat: 'Con chọn hàng để xếp lên thuyền nhé.', basket: (n: number, unit: string) => `Rổ ${n} ${unit}`,
  less: (n: number, need: number, unit: string) => `Trên thuyền có ${n} ${unit}. Còn thiếu ${need} nữa.`, more: (n: number, unit: string) => `Trên thuyền có ${n} ${unit}, nhiều quá rồi. Con thử đổi một rổ ít hơn.`, full: (sum: string) => `${sum}. Vừa đủ, thuyền chạy rồi!`, sailed: 'Đủ rồi, thuyền chạy thôi!',
  plankBack: 'Tấm ván này chưa đúng chỗ. Con xem lại tấm trước nhé.', crossed: 'Cầu xong rồi, mình qua sông thôi!', bridge: 'Cây cầu', right: 'Đúng rồi!', pair: 'Đúng rồi, một cặp!',
  give: 'Đưa hàng', myBasket: 'Giỏ hàng', emptyBasket: 'Con chạm vào món trên quầy để bỏ vào giỏ nhé.', basketFull: 'Giỏ đầy rồi. Con chạm vào món trong giỏ để bớt ra nhé.', notSold: 'Chưa đúng món khách cần.', sold: 'Đúng rồi, khách cảm ơn con!', toSort: (n: number) => `Còn ${n} thẻ`, allSorted: 'Xếp xong rồi!',
  addOne: (unit: string) => `Thêm 1 ${unit}`, takeOne: (unit: string) => `Bớt 1 ${unit}`, weigh: 'Cân thử', leftHeavy: 'Bên trái nặng hơn.', rightHeavy: 'Bên phải nặng hơn.', bothHave: (n: number, unit: string) => `Hai bên đều có ${n} ${unit}.`, level: 'Cân thăng bằng rồi!',
  treasure: 'Con tới kho báu rồi!', why: 'Vì sao khác nhỉ? Con chọn lý do nhé.', trainGoes: 'Đủ toa rồi, tàu chạy thôi!',
  walked: 'Đi hết đường', fixed: (n: number) => `Tự sửa được ${n} câu`, perfect: 'Đúng ngay lần đầu', newBadge: 'Huy hiệu mới', myBadge: 'Huy hiệu của con', toCup: (n: number, name: string) => `Còn ${n} huy hiệu nữa là được cúp ${name}`,
  cupNew: 'Con được cúp mới!', cupMine: 'Cúp của con', cupSay: (name: string, n: number, old: boolean) => `${old ? 'Đây là' : 'Con được'} cúp ${name}! Con đã học xong ${n} bài.`, lessonsDone: (n: number) => `Con đã học xong ${n} bài.`, great: 'Tuyệt vời!',
  /* Reviews and tests: worksheets in parts. test: the part of a test, otherwise a session of a review. */
  paper: {
    part: (n: number, test: boolean) => `${test ? 'Phần' : 'Buổi'} ${n}`, sheet: (n: number) => `Phiếu ${n}`, page: (i: number, n: number) => `tờ ${i}/${n}`, next: 'Tiếp', done: 'Xong phiếu', sheetName: (name: string, title: string, done: boolean) => `${name}: ${title}${done ? ', đã xong' : ''}`,
    first: (n: number, test: boolean) => (test ? `Bài này có ${n} phần. Mỗi ngày mình làm một phần nhé!` : `Tập phiếu này có ${n} buổi. Mình làm buổi 1 nhé!`), goOn: (part: string) => `Mình làm tiếp ${part.toLowerCase()} nhé!`, all: 'Con đã làm xong cả tập phiếu rồi!', later: 'Mình làm phiếu này sau nhé. Bây giờ con chạm vào phiếu đang sáng.',
    thenRest: (n: number) => (n > 1 ? `Xong ${n} phiếu thì nghỉ` : 'Xong thì nghỉ'), thenBadge: 'Xong thì nhận huy hiệu', partDone: 'Xong rồi!', toBadge: 'Nhận huy hiệu', myBadge: 'Xem huy hiệu',
    finished: 'Con làm xong phiếu này rồi!', allDone: 'Con đã làm xong cả tập phiếu. Mình nhận huy hiệu nhé!', restNow: (part: string) => `Xong ${part.toLowerCase()} rồi! Con nghỉ mắt một chút, lần sau mình làm tiếp nhé.`, oneMoreSheet: 'Con giỏi lắm! Mình làm tiếp phiếu sau nhé.', rest: 'Nghỉ một chút', nextSheet: 'Phiếu tiếp theo', nextPart: (part: string) => `Làm ${part.toLowerCase()}`,
    left: 'Cột A', right: 'Cột B', word: (w: string) => `Đúng rồi, ${w}!`, sentence: (s: string) => `Đúng rồi! ${s}`, lookBelow: 'Con nhìn hình vừa hiện ra ở dưới nhé.', memo: 'Nhớ nhé', blank: (n: number) => `Hình ${n}, còn thiếu chữ đầu`, filled: 'Con điền đúng hết rồi!',
    changed: (from: string, to: string) => `Đúng rồi, ${from} thành ${to}!`, otherWord: (w: string) => `Con vừa ghép được từ "${w}".`, lookAgain: 'Con nhìn lại hình thứ hai nhé.', second: 'Nghe từ của hình thứ hai',
    oneMoreTry: 'Chưa đúng. Con thử lại một lần nữa nhé.', answer: 'Đây là đáp án đúng.', careful: 'Làm bài thật chăm chú',
    moveOn: 'Mình đi tiếp nhé.', // shown after the answer but never read aloud, like every line that leads the way
  },
};
export type Words = typeof VI;
const EN: Words = {
  hello: 'Hello', listen: 'Listen', logout: 'Exit', soundOn: 'Sound on', soundOff: 'Sound off', subjects: 'Subjects', programs: 'Level', wait: 'Just a moment.', retry: 'Try again',
  go: t => `Let's go to "${t}"!`, allDone: 'You did them all. Which one shall we play again?', here: 'Start here', status: (n, all) => `${n} of ${all} steps`,
  empty: 'No lessons here yet. Ask your parents to add one!', offline: 'The lesson did not load. Check the network, then try again.', gone: 'This lesson is not here any more. Let\'s pick another one!', silent: 'Not all of this lesson is read out loud yet. Ask your parents to read it with you.',
  cups: (stars, cups) => `My trophies: ${stars} stars, ${cups} ${cups === 1 ? 'trophy' : 'trophies'}`,
  kinds: { 'warm-up': 'Warm up', learn: 'Learn', practice: 'Practice', read: 'Read', comprehension: 'Think', game: 'Play', sheet: 'Worksheet', finish: 'Finish' },
  home: 'Back home', toMap: 'Back to the map', hearAsk: 'Listen', stopName: (i, kind, title, done) => `Step ${i}, ${kind}: ${title}${done ? ', done' : ''}`, stopOf: (i, n, title) => `Step ${i} of ${n}: ${title}`,
  begin: 'Start', goOn: 'Go on', restart: 'Play again', nextQ: 'Next', finish: 'Done', later: 'We will go there later. Tap the shining step now.',
  first: n => `This road has ${n} steps. Let's go!`, walkedAll: 'You walked the whole road!', toPractice: "Let's stop and practice!", toGame: "It's time to play!", toFinish: 'You are almost there!', nextIs: title => `Next: ${title}.`,
  find: 'Tap to find', spots: n => (n ? `${n} more to find` : 'You found them all!'), prevWord: 'Word before', nextWord: 'Next word', hearWord: w => `Listen: ${w}`, hearSentence: 'Listen', nextSentence: 'Next', nextPart: 'Next', sentenceOf: (i, n) => `${i} of ${n}`, partOf: (i, n) => `${i} of ${n}`,
  hearRhyme: r => `Listen: ${r}`, newRhyme: 'Tap to listen', spellFirst: 'Spell it, then tap to listen', rhymeDone: r => `You learnt "${r}"!`, pickOnset: 'Pick the first letters', pickRhyme: 'Pick the rhyme', pickTone: 'Pick the tone', noTone: 'no mark', toneName: tone => tone,
  thing: n => `Picture ${n}`, merge: 'Put them together', jump: 'Jump 1 step', emptySlot: 'Empty box', counted: 'You counted them all!',
  hearAll: 'Listen to it all', alone: 'I can read it', readTip: news => `Tap a word to hear it.${news ? ' A line under a word means it is new.' : ''}`, aloneTip: 'Read it out loud. Tap "I can read it" again when you need help.', talked: 'I said it', ideas: 'Some ideas',
  again: 'Listen again', picture: 'Picture', roundOf: (i, n) => `Round ${i} of ${n}`, sail: 'Go, boat, go!', emptyBoat: 'Tap something to put it on the boat.', basket: (n, unit) => `Basket with ${n} ${unit}`,
  less: (n, need, unit) => `There are ${n} ${unit} on the boat. You need ${need} more.`, more: (n, unit) => `There are ${n} ${unit} on the boat. That is too many. Try a smaller basket.`, full: sum => `${sum}. Just right, the boat can go!`, sailed: 'Great! The boat can go now.',
  plankBack: 'This plank is not in the right place. Look at the one before it.', crossed: 'The bridge is ready. Let\'s cross!', bridge: 'The bridge', right: 'Yes!', pair: 'Yes, a pair!',
  give: 'Here you are', myBasket: 'My basket', emptyBasket: 'Tap the things on the stall to put them in the basket.', basketFull: 'The basket is full. Tap something in it to take it out.', notSold: 'That is not what I need yet.', sold: 'Yes! Thank you very much!', toSort: n => `${n} to go`, allSorted: 'All done!',
  addOne: unit => `Add 1 ${unit}`, takeOne: unit => `Take away 1 ${unit}`, weigh: 'Try the scale', leftHeavy: 'The left side is heavier.', rightHeavy: 'The right side is heavier.', bothHave: (n, unit) => `Both sides have ${n} ${unit}.`, level: 'The scale is level!',
  treasure: 'You found the treasure!', why: 'Why is it different? Pick a reason.', trainGoes: 'The train is ready. Let\'s go!',
  walked: 'You walked the whole road', fixed: n => `You fixed ${n} by yourself`, perfect: 'Right the first time', newBadge: 'New badge', myBadge: 'Your badge', toCup: (n, name) => `${n} more ${n === 1 ? 'badge' : 'badges'} for the ${name} trophy`,
  cupNew: 'You won a trophy!', cupMine: 'Your trophy', cupSay: (name, n, old) => `${old ? 'This is' : 'You won'} the ${name} trophy! You finished ${n} lessons.`, lessonsDone: n => `You finished ${n} lessons.`, great: 'Hooray!',
  paper: {
    part: n => `Part ${n}`, sheet: n => `Sheet ${n}`, page: (i, n) => `page ${i} of ${n}`, next: 'Next', done: 'Sheet done', sheetName: (name, title, done) => `${name}: ${title}${done ? ', done' : ''}`,
    first: n => `There are ${n} parts. Let's start with part 1!`, goOn: part => `Let's go on with ${part.toLowerCase()}!`, all: 'You did all the sheets!', later: 'We will do this sheet later. Tap the shining sheet now.',
    thenRest: n => (n > 1 ? `${n} sheets, then a break` : 'Then a break'), thenBadge: 'Then you get a badge', partDone: 'All done!', toBadge: 'Get the badge', myBadge: 'See the badge',
    finished: 'You finished this sheet!', allDone: 'You did all the sheets. Let\'s get your badge!', restNow: part => `${part} is done! Rest your eyes, we go on next time.`, oneMoreSheet: 'Well done! Let\'s do the next sheet.', rest: 'Take a break', nextSheet: 'Next sheet', nextPart: part => `Do ${part.toLowerCase()}`,
    left: 'Column A', right: 'Column B', word: w => `Yes, ${w}!`, sentence: s => `Yes! ${s}`, lookBelow: 'Look at the new picture below.', memo: 'Remember', blank: n => `Picture ${n}, the first letters are missing`, filled: 'You filled them all in!',
    changed: (from, to) => `Yes, ${from} becomes ${to}!`, otherWord: w => `You made the word "${w}".`, lookAgain: 'Look at the second picture again.', second: 'Listen to the word of the second picture',
    oneMoreTry: 'Not yet. Try one more time.', answer: 'This is the right answer.', moveOn: 'Let\'s go on.', careful: 'You worked carefully',
  },
};
export const WORDS: Record<'vi' | 'en', Words> = { vi: VI, en: EN };

/** The class names the approved styles use for each kind of stop. */
export const LOOK: Record<StopKind, string> = { 'warm-up': 'warm', learn: 'learn', practice: 'practice', read: 'read', comprehension: 'quiz', game: 'game', sheet: 'practice', finish: 'finish' };
