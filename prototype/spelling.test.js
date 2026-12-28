/* Run: node --test prototype/spelling.test.js */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./js/spelling.js');

const EXPECTED = {
  'bà': 'bờ – a – ba – huyền – bà',
  'bàn': 'a – nờ – an; bờ – an – ban – huyền – bàn',
  'lan': 'a – nờ – an; lờ – an – lan',
  'ba': 'bờ – a – ba',
  'áo': 'a – o – ao; ao – sắc – áo',
  'ăn': 'á – nờ – ăn',
  'toán': 'o – a – nờ – oan; tờ – oan – toan – sắc – toán',
  'quà': 'quờ – a – qua – huyền – quà',
  'gì': 'giờ – i – gi – huyền – gì',
  'nghé': 'ngờ – e – nghe – sắc – nghé',
  'kẻ': 'cờ – e – ke – hỏi – kẻ'
};
for (const [word, expected] of Object.entries(EXPECTED)) {
  test(`đánh vần "${word}"`, () => assert.equal(S.readable(word), expected));
}

test('giếng: gi is the onset, iêng is the rime', () => {
  const r = S.parse('giếng');
  assert.deepEqual([r.onset, r.rime, r.tone, r.base], ['gi', 'iêng', 'sắc', 'giêng']);
});

test('stop endings show no tone but are voiced with sắc', () => {
  const [rime, whole] = S.spell('mát').groups;
  assert.deepEqual(rime.steps.at(-1), { show: 'at', say: 'át', part: 'rime', result: true });
  assert.equal(whole.steps[2].show, 'mat');
  assert.equal(whole.steps[2].say, 'mát');
  assert.equal(S.spell('đẹp').groups[1].steps[2].say, 'đép');
  assert.equal(S.spell('nước').groups[1].steps[2].say, 'nước');
  assert.equal(S.spell('sách').groups[1].steps[2].say, 'sách');
});

test('letter names never appear in any step', () => {
  const names = ['bê', 'xê', 'dê', 'đê', 'giê', 'hát', 'ca', 'e-lờ', 'em-mờ', 'en-nờ', 'pê', 'quy', 'tê', 'vê'];
  for (const [letters, sound] of Object.entries(S.ONSET_SOUND)) assert.ok(!names.includes(sound), letters);
});
