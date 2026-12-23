import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { icons } from '../data/icons.ts';
import { stack } from '../data/stack.ts';

// Read as text because the pairs are private to the data file.
const source = readFileSync(new URL('../data/skills.ts', import.meta.url), 'utf8');
const ids = [...source.matchAll(/\{ id: '([\w-]+)', name/g)].map(match => match[1]);
const pairs = source.split('const pairs = `')[1].split('`')[0].split(',').map(pair => pair.trim().split(' '));

test('each skill appears once', () => assert.equal(new Set(ids).size, ids.length));
test('every pair names two known skills', () => pairs.forEach(pair => assert.ok(pair.length === 2 && pair.every(id => ids.includes(id)), pair.join(' '))));
test('no skill stands alone', () => assert.deepEqual(ids.filter(id => !pairs.flat().includes(id)), []));
test('every skill and stack tool has a drawing in the icon family', () => {
  const skills = [...source.matchAll(/\{ id: '([\w-]+)', name: (?:\{[^}]*\}|'[^']*')(?:, icon: '(\w+)')?/g)].map(match => match[2] ?? match[1]);
  assert.equal(skills.length, ids.length);
  const missing = [...skills, ...stack.map(tool => tool.logo)].filter(id => !Object.hasOwn(icons, id));
  assert.deepEqual(missing, []);
});
