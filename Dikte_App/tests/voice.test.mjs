import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { voiceKey, norm } from '../src/lib/voicekey.js';

const list = execFileSync(process.execPath, ['tools/voice-list.mjs'], { encoding: 'utf8' })
  .trim().split('\n').map((l) => JSON.parse(l));
const index = JSON.parse(readFileSync('src/lib/voice-index.json', 'utf8'));

test('voice keys ignore extra spaces and depend on the language', () => {
  assert.equal(voiceKey('de', ' Ich  heiße Sara. '), voiceKey('de', 'Ich heiße Sara.'));
  assert.notEqual(voiceKey('de', 'Name'), voiceKey('en', 'Name'));
  assert.equal(norm('a \n b'), 'a b');
});

test('every lesson text has one key', () => {
  assert.ok(list.length > 300);
  assert.equal(new Set(list.map((x) => x.key)).size, list.length);
  assert.ok(list.some((x) => x.text === 'Ich heiße Sara und komme aus dem Iran.'));
  assert.ok(list.some((x) => x.lang === 'en'));
});

// The recording job writes the index. Once it has run, the index and the clips must match the lessons.
test('recordings match the lessons', { skip: index.length === 0 && 'not recorded yet' }, () => {
  assert.deepEqual([...index].sort(), list.map((x) => x.key).sort());
  for (const k of index) assert.ok(existsSync('public/audio/' + k + '.mp3'), k);
});
