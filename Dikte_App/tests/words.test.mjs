import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseWords } from '../src/lib/words.js';

test('the usual "der Tisch = میز" line', () => {
  assert.deepEqual(parseWords('der Tisch = میز', 'de'), [{ w: 'Tisch', a: 'der', fa: 'میز', full: 'der Tisch' }]);
});

test('other separators people type all work', () => {
  for (const line of ['der Tisch: میز', 'der Tisch - میز', 'der Tisch – میز', 'der Tisch\tمیز', 'der Tisch → میز'])
    assert.deepEqual(parseWords(line, 'de'), [{ w: 'Tisch', a: 'der', fa: 'میز', full: 'der Tisch' }], line);
});

test('meaning written first is turned around', () => {
  assert.deepEqual(parseWords('میز = der Tisch', 'de'), [{ w: 'Tisch', a: 'der', fa: 'میز', full: 'der Tisch' }]);
});

test('a hyphen inside a word is not a separator', () => {
  assert.deepEqual(parseWords('well-known', 'en'), [{ w: 'well-known', full: 'well-known' }]);
});

test('comma lists, duplicates and a lower-case noun', () => {
  assert.deepEqual(parseWords('die lampe, schnell, schnell', 'de').map((x) => x.full), ['die Lampe', 'schnell']);
});
