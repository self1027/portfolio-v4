import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readGlosses, readTranslation, sentences } from './vlibras.ts';

test('sentences are split and always closed', () => {
  assert.deepEqual(sentences('Bom dia! Tudo bem?  Eu gosto de café'), ['Bom dia!', 'Tudo bem?', 'Eu gosto de café.']);
  assert.deepEqual(sentences('São 9.30, vamos, '), ['São 9.30, vamos.']);
  assert.deepEqual(sentences(' ... !'), []);
});
test('the translation is read as text or JSON', () => {
  assert.equal(readTranslation('BOM_DIA [PONTO]\n'), 'BOM_DIA [PONTO]');
  assert.equal(readTranslation('{"traducao":"BOM_DIA"}'), 'BOM_DIA');
  assert.equal(readTranslation('9'), '9');
});
test('punctuation is hidden but keeps the sign positions', () => assert.deepEqual(
  readGlosses('BOM_DIA [EXCLAMAÇÃO] DADO&INFORMAÇÃO'), [{ word: 'BOM DIA', index: 0 }, { word: 'DADO', index: 2 }]));
