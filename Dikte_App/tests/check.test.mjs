import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, grade, norm, splitSentences } from '../assets/js/check.js';

const T1 = 'صبح زود برف سفیدی حیاط خانه را پوشانده بود.';

test('a correct sentence loses nothing', () => {
  const r = check('صبح زود برف سفیدی حیاط خانه را پوشانده بود', T1);
  assert.equal(r.lost, 0);
  assert.equal(r.tips.length, 0);
});

test('sound-alike letter: ت instead of ط is one mistake with a family tip', () => {
  const r = check('صبح زود برف سفیدی حیات خانه را پوشانده بود', T1);
  assert.equal(r.lost, 1);
  assert.equal(r.fam.t, 1);
  assert.match(r.tips[0].m, /یک صدا دارند/);
  assert.deepEqual(r.wrong, [{ w: 'حیاط', i: 3 }]);
});

test('two wrong words lose two points', () => {
  const r = check('سبح زود برف صفیدی حیاط خانه را پوشانده بود', T1);
  assert.equal(r.lost, 2);
  assert.equal(r.fam.s, 2);
});

test('half-space typed as a space costs half a point', () => {
  const r = check('ما کنار بخاری نشستیم و قصه های قدیمی گوش دادیم', 'ما کنار بخاری نشستیم و قصه‌های قدیمی گوش دادیم.');
  assert.equal(r.lost, 0.5);
  assert.equal(r.words.find((w) => w.k === 'half').t, 'قصه‌های');
});

test('a split compound costs half a point', () => {
  const r = check('خواهرم با عجله ظرف غذا را برای پدر بزرگ برد', 'خواهرم با عجله ظرف غذا را برای پدربزرگ برد.');
  assert.equal(r.lost, 0.5);
});

test('missing and extra words are one point each', () => {
  const miss = check('ما کنار بخاری نشستیم قصه‌های قدیمی گوش دادیم', 'ما کنار بخاری نشستیم و قصه‌های قدیمی گوش دادیم.');
  assert.equal(miss.lost, 1);
  assert.equal(miss.words.find((w) => w.k === 'miss').t, 'و');
  const extra = check('ما کنار بخاری گرم نشستیم و قصه‌های قدیمی گوش دادیم', 'ما کنار بخاری نشستیم و قصه‌های قدیمی گوش دادیم.');
  assert.equal(extra.lost, 1);
});

test('silent vav gets its own tip', () => {
  const r = check('خاهرم با عجله ظرف غذا را برای پدربزرگ برد', 'خواهرم با عجله ظرف غذا را برای پدربزرگ برد.');
  assert.equal(r.lost, 1);
  assert.match(r.tips[0].m, /خوانده نمی‌شود/);
});

test('Arabic ye and kaf, diacritics and punctuation are ignored', () => {
  assert.equal(norm('كتابِ علي!'), 'کتاب علی');
  assert.equal(check('كتاب علي', 'کتاب علی.').lost, 0);
});

test('grade is out of 20 and never below 0', () => {
  assert.equal(grade(0), 20);
  assert.equal(grade(2.5), 17.5);
  assert.equal(grade(40), 0);
});

test('sentences split on Persian and Latin stops and new lines', () => {
  assert.deepEqual(splitSentences('سلام. خوبی؟ بله\nممنون'), ['سلام.', 'خوبی؟', 'بله', 'ممنون']);
});
