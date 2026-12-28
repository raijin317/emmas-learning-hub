/* Fake data for the prototype. Nothing here is real. */
const SUBJECTS = {
  math: { names: { vi: 'Toán', en: 'Maths' }, lang: 'vi', speech: 'vi-VN', tone: 'sky', icon: 'abacus', decor: ['orangetree', 'hen', 'tree', 'flower', 'buffalo', 'bush'] },
  vietnamese: { names: { vi: 'Tiếng Việt', en: 'Vietnamese' }, lang: 'vi', speech: 'vi-VN', tone: 'berry', icon: 'book', decor: ['bamboo', 'duck', 'lotus', 'tree', 'frog', 'flower'] },
  english: { names: { vi: 'Tiếng Anh', en: 'English' }, lang: 'en', speech: 'en-US', tone: 'grass', icon: 'abc', decor: ['barn', 'sheep', 'hay', 'tree', 'pig', 'daisy'] }
};
const PROGRAMS = {
  'pre-primary': { vi: 'Tiền tiểu học', en: 'Pre-primary' },
  'grade-1': { vi: 'Lớp 1', en: 'Grade 1' },
  'grade-1-advanced': { vi: 'Lớp 1 nâng cao', en: 'Grade 1 Plus' }
};
const SKILLS = {
  'vi-word': 'Đọc từ', 'vi-sentence': 'Đọc câu', 'vi-detail': 'Đọc hiểu chi tiết', 'vi-vocab': 'Vốn từ',
  'math-add': 'Cộng trong phạm vi 10', 'math-compare': 'So sánh số', 'math-count': 'Đếm đến 10', 'math-shape': 'Nhận biết hình', 'math-pattern': 'Quy luật',
  'en-vocab': 'Từ vựng tiếng Anh', 'en-listen': 'Nghe tiếng Anh'
};
const SETS = {
  s1: { name: 'Phiên chợ quê', date: '20/12/2026', from: 'Soạn từ mô tả' },
  s2: { name: 'Bên bờ hồ', date: '22/12/2026', from: 'Soạn từ tài liệu: tranh-ho-nuoc.jpg' },
  s3: { name: 'Sắp đến Tết', date: '27/12/2026', from: 'Soạn từ tài liệu: phieu-on-tap.docx, tu-vung.xlsx' }
};
/* Every lesson has its own animated cover: Art.cover(id), drawn in scenes.js. */
const L = (id, subject, program, set, title, about, skills, minutes, more) => ({ id, subject, program, set, title, about, skills, minutes, ...more });
const LESSONS = [
  L('math-g1-more', 'math', 'grade-1', 's1', 'Rổ nào nhiều hơn?', 'So sánh hai nhóm đồ vật.', ['math-compare'], 10),
  L('math-g1-market', 'math', 'grade-1', 's1', 'Phiên chợ của bà', 'Gộp hai nhóm quả để hiểu phép cộng trong phạm vi 10.', ['math-add'], 14, { built: true }),
  L('math-g1-ten', 'math', 'grade-1', 's1', 'Câu đủ 10 con cá', 'Tìm số còn thiếu để được 10.', ['math-add'], 12),
  L('math-g1-shape', 'math', 'grade-1', 's1', 'Đèn lồng hình gì?', 'Nhận ra hình tròn, vuông, tam giác quanh bé.', ['math-shape'], 12),
  L('math-pre-count', 'math', 'pre-primary', 's1', 'Đếm quả trong vườn', 'Đếm đến 10 bằng cách chạm từng quả.', ['math-count'], 7),
  L('math-g1-scale', 'math', 'grade-1', 's3', 'Cân hàng ngày Tết', 'So sánh hai số bằng chiếc cân.', ['math-compare'], 12, { isNew: true }),
  L('math-g1plus-pattern', 'math', 'grade-1-advanced', 's3', 'Hoa văn trên khăn', 'Tìm quy luật và đoán hình tiếp theo.', ['math-pattern'], 15, { isNew: true }),
  L('vi-pre-animals', 'vietnamese', 'pre-primary', 's2', 'Con gì trong sân?', 'Đọc 6 từ chỉ con vật quen thuộc.', ['vi-word', 'vi-vocab'], 7),
  L('vi-pre-ferry', 'vietnamese', 'pre-primary', 's2', 'Đi đò trên hồ', 'Đọc 7 từ, 3 câu, một đoạn 13 tiếng rồi trả lời câu hỏi.', ['vi-word', 'vi-sentence', 'vi-detail'], 9, { built: true }),
  L('vi-pre-rain', 'vietnamese', 'pre-primary', 's2', 'Mưa to, mưa nhỏ', 'Đọc từ và câu ngắn về mưa.', ['vi-word', 'vi-sentence'], 8),
  L('vi-g1-dinner', 'vietnamese', 'grade-1', 's2', 'Bữa cơm nhà Na', 'Đọc câu và đoạn văn 40 tiếng.', ['vi-sentence', 'vi-detail'], 14),
  L('vi-g1-kite', 'vietnamese', 'grade-1', 's3', 'Chiếc diều của Bin', 'Sắp xếp từ thành câu và đọc đoạn văn 45 tiếng.', ['vi-sentence', 'vi-detail'], 15, { isNew: true }),
  L('vi-pre-tet', 'vietnamese', 'pre-primary', 's3', 'Chợ hoa ngày Tết', 'Đọc 6 từ về ngày Tết.', ['vi-vocab'], 8, { isNew: true }),
  L('en-g1-farm', 'english', 'grade-1', 's1', 'Animals on the farm', 'Nghe và gọi tên 5 con vật.', ['en-vocab', 'en-listen'], 12, { built: true }),
  L('en-g1-toys', 'english', 'grade-1', 's1', 'My toys', 'Gọi tên 6 món đồ chơi.', ['en-vocab'], 12),
  L('en-g1-colours', 'english', 'grade-1', 's3', 'Colours of Tet', 'Tên 6 màu qua đồ vật ngày Tết.', ['en-vocab'], 12, { isNew: true })
];
const STUDENTS = {
  bi: {
    name: 'Bi', age: 6, avatar: 'turtle', tone: 'grass', minutes: [12, 0, 18, 15, 9, 22, 0],
    skills: { 'vi-word': [17, 20], 'vi-sentence': [11, 20], 'vi-vocab': [13, 18], 'vi-detail': [4, 6], 'math-add': [16, 20], 'math-compare': [7, 13], 'math-shape': [5, 6], 'en-vocab': [9, 14] },
    trend: { 'vi-word': 'up', 'math-add': 'up' },
    recent: [
      { lesson: 'math-g1-more', when: 'Hôm qua', minutes: 11, practice: [5, 8], retries: 4, game: [6, 9] },
      { lesson: 'vi-pre-animals', when: 'Thứ Sáu', minutes: 7, practice: [7, 8], retries: 1, game: [0, 0] },
      { lesson: 'en-g1-toys', when: 'Thứ Năm', minutes: 9, practice: [6, 8], retries: 2, game: [7, 8] },
      { lesson: 'math-g1-shape', when: 'Tuần trước', minutes: 10, practice: [5, 6], retries: 1, game: [6, 8] },
      { lesson: 'vi-pre-rain', when: 'Tuần trước', minutes: 8, practice: [6, 8], retries: 2, game: [0, 0] },
      { lesson: 'vi-g1-dinner', when: 'Tuần trước', minutes: 13, practice: [5, 7], retries: 2, game: [0, 0] }
    ]
  },
  na: {
    name: 'Na', age: 5, avatar: 'rabbit', tone: 'berry', minutes: [6, 8, 0, 7, 0, 5, 0],
    skills: { 'math-count': [10, 12], 'vi-word': [6, 9], 'vi-vocab': [3, 5] }, trend: {},
    recent: [{ lesson: 'math-pre-count', when: 'Hôm qua', minutes: 5, practice: [5, 6], retries: 1, game: [4, 5] }]
  }
};
/* Words the child sees or hears, per language of the open subject. */
const UI = {
  vi: {
    hello: 'Chào', listen: 'Nghe', logout: 'Thoát', soundOn: 'Bật tiếng', soundOff: 'Tắt tiếng', subjects: 'Môn học', programs: 'Chương trình',
    go: t => `Mình đi tới "${t}" nhé!`, allDone: 'Con đã đi hết đường rồi. Mình học lại bài nào nhé?', here: 'Học ở đây', status: (n, t) => `${n} trên ${t} chặng`,
    empty: 'Chưa có bài ở đây. Con nhờ bố mẹ thêm bài nhé!', notBuilt: 'Bài này chưa có trong bản mẫu.', cups: (s, c) => `Tủ cúp của con: ${s} sao, ${c} cúp`,
    kinds: { warm: 'Khởi động', learn: 'Học', practice: 'Luyện tập', read: 'Đọc', quiz: 'Hiểu bài', game: 'Trò chơi', finish: 'Về đích' },
    home: 'Về trang chủ', toMap: 'Về bản đồ', hearAsk: 'Nghe hướng dẫn', stopName: (i, kind, title, done) => `Chặng ${i}, ${kind}: ${title}${done ? ', đã xong' : ''}`, stopOf: (i, n, title) => `Chặng ${i} trong ${n}: ${title}`,
    begin: 'Bắt đầu đi', goOn: 'Đi tiếp', restart: 'Đi lại từ đầu', nextQ: 'Câu tiếp', finish: 'Xong', later: 'Mình đi tới đây sau nhé. Bây giờ con chạm vào chặng đang sáng.',
    line: (kind, title, n) => ({ all: 'Con đã đi hết đường này rồi!', first: `Đường này có ${n} chặng. Mình đi từng chặng nhé!`, practice: 'Mình dừng lại luyện tập một chút nhé!', game: 'Đến giờ chơi rồi!', finish: 'Sắp về đích rồi!' }[kind] || `Tiếp theo: ${title}.`),
    find: 'Chạm để tìm', spots: n => (n ? `Còn ${n} chỗ sáng` : 'Con tìm đủ rồi!'), prevWord: 'Từ trước', nextWord: 'Từ tiếp theo', hearWord: w => `Nghe từ ${w}`, hearSentence: 'Nghe câu', nextSentence: 'Câu tiếp', sentenceOf: (i, n) => `Câu ${i} trong ${n}`,
    again: 'Nghe lại', picture: 'Hình', roundOf: (i, n) => `Lượt ${i} trong ${n}`, sail: 'Cho thuyền chạy', emptyBoat: 'Con chọn hàng để xếp lên thuyền nhé.',
    walked: 'Đi hết đường', fixed: n => `Tự sửa được ${n} câu`, perfect: 'Đúng ngay lần đầu', newBadge: 'Huy hiệu mới', myBadge: 'Huy hiệu của con', toCup: (n, name) => `Còn ${n} huy hiệu nữa là được cúp ${name}`,
    cupNew: 'Con được cúp mới!', cupMine: 'Cúp của con', cupSay: (name, n, replay) => `${replay ? 'Đây là' : 'Con được'} cúp ${name}! Con đã học xong ${n} bài.`, lessonsDone: n => `Con đã học xong ${n} bài.`, great: 'Tuyệt vời!'
  },
  en: {
    hello: 'Hello', listen: 'Listen', logout: 'Exit', soundOn: 'Sound on', soundOff: 'Sound off', subjects: 'Subjects', programs: 'Level',
    go: t => `Let's go to "${t}"!`, allDone: 'You did them all. Which one shall we play again?', here: 'Start here', status: (n, t) => `${n} of ${t} steps`,
    empty: 'No lessons here yet. Ask your parents to add one!', notBuilt: 'This lesson is not in the sample yet.', cups: (s, c) => `My trophies: ${s} stars, ${c} ${c === 1 ? 'trophy' : 'trophies'}`,
    kinds: { warm: 'Warm up', learn: 'Learn', practice: 'Practice', read: 'Read', quiz: 'Think', game: 'Play', finish: 'Finish' },
    home: 'Back home', toMap: 'Back to the map', hearAsk: 'Listen', stopName: (i, kind, title, done) => `Step ${i}, ${kind}: ${title}${done ? ', done' : ''}`, stopOf: (i, n, title) => `Step ${i} of ${n}: ${title}`,
    begin: 'Start', goOn: 'Go on', restart: 'Play again', nextQ: 'Next', finish: 'Done', later: 'We will go there later. Tap the shining step now.',
    line: (kind, title, n) => ({ all: 'You walked the whole road!', first: `This road has ${n} steps. Let's go!`, practice: "Let's stop and practice!", game: "It's time to play!", finish: 'You are almost there!' }[kind] || `Next: ${title}.`),
    find: 'Tap to find', spots: n => (n ? `${n} more to find` : 'You found them all!'), prevWord: 'Word before', nextWord: 'Next word', hearWord: w => `Listen: ${w}`, hearSentence: 'Listen', nextSentence: 'Next', sentenceOf: (i, n) => `${i} of ${n}`,
    again: 'Listen again', picture: 'Picture', roundOf: (i, n) => `Round ${i} of ${n}`, sail: 'Go, boat, go!', emptyBoat: 'Tap an animal to put it on the boat.',
    walked: 'You walked the whole road', fixed: n => `You fixed ${n} by yourself`, perfect: 'Right the first time', newBadge: 'New badge', myBadge: 'Your badge', toCup: (n, name) => `${n} more ${n === 1 ? 'badge' : 'badges'} for the ${name} trophy`,
    cupNew: 'You won a trophy!', cupMine: 'Your trophy', cupSay: (name, n, replay) => `${replay ? 'This is' : 'You won'} the ${name} trophy! You finished ${n} lessons.`, lessonsDone: n => `You finished ${n} lessons.`, great: 'Hooray!'
  }
};

/* ---------- state kept in this browser only ---------- */
const DONE = { stop: 8, done: true, stars: 3 };
const DEFAULT_STATE = {
  assigned: {
    'math-g1-more': ['bi'], 'math-g1-market': ['bi'], 'math-g1-ten': ['bi'], 'math-g1-shape': ['bi'], 'math-pre-count': ['na'],
    'vi-pre-animals': ['bi', 'na'], 'vi-pre-ferry': ['bi', 'na'], 'vi-pre-rain': ['bi'], 'vi-g1-dinner': ['bi'], 'en-g1-farm': ['bi', 'na'], 'en-g1-toys': ['bi']
  },
  progress: { bi: { 'math-g1-more': DONE, 'math-g1-shape': DONE, 'vi-pre-animals': DONE, 'vi-pre-rain': DONE, 'vi-g1-dinner': DONE, 'en-g1-toys': DONE }, na: { 'math-pre-count': DONE } },
  finished: { bi: [], na: [] },
  voices: { bi: { rate: 0.9 }, na: { rate: 0.7 } }, muted: false, student: 'bi'
};
const Store = {
  key: 'emma-hub-prototype-v4',
  load() {
    try { this.data = JSON.parse(localStorage.getItem(this.key)); } catch (e) { this.data = null; }
    if (!this.data) this.data = JSON.parse(JSON.stringify(DEFAULT_STATE));
    return this.data;
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { /* private mode */ } },
  reset() { this.data = JSON.parse(JSON.stringify(DEFAULT_STATE)); this.save(); }
};
const state = Store.load();
const lessonById = id => LESSONS.find(l => l.id === id);
