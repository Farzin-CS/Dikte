import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, grade, gradeOf, norm, splitSentences, articleRule } from '../assets/js/check.js';
import { LESSONS, wordsOf } from '../assets/js/lessons.js';

const DE = 'Der Tisch steht neben dem Bett.';

test('a correct German sentence loses nothing', () => {
  const r = check('Der Tisch steht neben dem Bett', DE, 'de');
  assert.equal(r.lost, 0);
  assert.equal(r.tips.length, 0);
});

test('wrong article (die for der) is one mistake of kind art', () => {
  const r = check('Die Tisch steht neben dem Bett', DE, 'de');
  assert.equal(r.lost, 1);
  assert.equal(r.fam.art, 1);
  assert.ok(r.words[0].art);
  assert.match(r.tips[0].m, /آرتیکل/);
});

test('wrong article inside the sentence (der for dem)', () => {
  const r = check('Der Tisch steht neben der Bett', DE, 'de');
  assert.equal(r.fam.art, 1);
  assert.equal(r.lost, 1);
});

test('a German noun written small costs half a point with a capital-letter tip', () => {
  const r = check('Der tisch steht neben dem Bett', DE, 'de');
  assert.equal(r.lost, 0.5);
  assert.equal(r.fam.case, 1);
  assert.match(r.tips[0].m, /حرف بزرگ/);
});

test('ae for ä and ss for ß cost half a point', () => {
  const a = check('Die Kueche ist klein', 'Die Küche ist klein.', 'de');
  assert.equal(a.lost, 0.5);
  assert.equal(a.fam.uml, 1);
  const b = check('Die Strasse ist lang', 'Die Straße ist lang.', 'de');
  assert.equal(b.lost, 0.5);
  assert.equal(b.fam.sz, 1);
});

test('missing umlaut (Kuche for Küche) is a full mistake of kind uml', () => {
  const r = check('Die Kuche ist klein', 'Die Küche ist klein.', 'de');
  assert.equal(r.lost, 1);
  assert.equal(r.fam.uml, 1);
  assert.deepEqual(r.wrong, [{ w: 'Küche', i: 1 }]);
});

test('missing double letter in German is kind dbl', () => {
  const r = check('Das Bet ist groß', 'Das Bett ist groß.', 'de');
  assert.equal(r.fam.dbl, 1);
});

test('ie / ei swap is kind ie', () => {
  const r = check('Ich lerne vel', 'Ich lerne viel.', 'de');
  assert.equal(r.lost, 1);
  const s = check('Ich lerne veil', 'Ich lerne viel.', 'de');
  assert.equal(s.fam.ie, 1);
});

test('missing and extra words each cost a point', () => {
  const r = check('Tisch steht neben dem Bett', DE, 'de');
  assert.equal(r.lost, 1);
  assert.equal(r.fam.art, 1);
  const x = check('Der Tisch steht neben dem dem Bett', DE, 'de');
  assert.equal(x.lost, 1);
  assert.equal(x.words.filter((w) => w.k === 'extra').length, 1);
});

test('English silent letter (now for know) is kind silent', () => {
  const r = check('I now the answer', 'I know the answer.', 'en');
  assert.equal(r.lost, 1);
  assert.equal(r.fam.silent, 1);
});

test('English lower-case i costs half a point', () => {
  const r = check('i know the answer', 'I know the answer.', 'en');
  assert.equal(r.lost, 0.5);
  assert.match(r.tips[0].m, /همیشه بزرگ/);
});

test('English apostrophes and curly quotes match', () => {
  const r = check('I can’t write it', "I can't write it.", 'en');
  assert.equal(r.lost, 0);
});

test('English double letter (necesary) is kind dbl', () => {
  const r = check('It is necesary', 'It is necessary.', 'en');
  assert.equal(r.fam.dbl, 1);
});

test('grades', () => {
  assert.equal(grade(0), 20);
  assert.equal(grade(2.5), 17.5);
  assert.equal(grade(30), 0);
  assert.equal(gradeOf(9, 12), 15);
  assert.equal(gradeOf(0, 0), 0);
});

test('norm drops punctuation, keeps letters', () => {
  assert.equal(norm('„Hallo“, sagt er!'), 'Hallo sagt er');
  assert.equal(splitSentences('Ich bin hier. Du bist dort!\nWir auch').length, 3);
});

test('article rules from noun endings', () => {
  assert.equal(articleRule('Prüfung').a, 'die');
  assert.equal(articleRule('Mädchen').a, 'das');
  assert.equal(articleRule('Tisch'), null);
});

test('every built-in lesson is checkable and every German noun has an article and meaning', () => {
  for (const l of LESSONS) {
    for (const s of l.s) assert.equal(check(s, s, l.lang).lost, 0, s);
    for (const w of l.w) {
      assert.ok(w.fa, l.id + ' ' + w.w);
      if (l.lang === 'de') assert.ok(['der', 'die', 'das'].includes(w.a), l.id + ' ' + w.w);
    }
  }
  const de = wordsOf('de');
  assert.equal(new Set(de.map((w) => w.key)).size, de.length, 'German card keys are unique');
  const en = wordsOf('en');
  assert.equal(new Set(en.map((w) => w.key)).size, en.length, 'English card keys are unique');
});

test('writing a card with the wrong article is an art mistake', () => {
  const r = check('der Küche', 'die Küche', 'de');
  assert.equal(r.fam.art, 1);
});
