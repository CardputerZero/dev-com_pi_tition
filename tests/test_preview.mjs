import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { testForms } from '../site/assets/test-forms.js';
for(const bad of ['', 'foo', 'https://example.com', 'a'.repeat(64) + '.' + 'b'.repeat(64)]){
  assert.equal(await testForms(bad),null);
}
// A synthetic fixture exercises the allowlisted path without exposing real URLs.
const pair = 'c'.repeat(42) + '.' + 'd'.repeat(42);
const hash = createHash('sha256').update(pair).digest('hex');
const source = readFileSync('site/assets/test-forms.js', 'utf8').replace(/[a-f0-9]{64}/,hash);
const fixture = await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const result = await fixture.testForms(pair);
for(const [i,key] of ['app','project'].entries()){
  assert.equal(result[key],'https://docs.google.com/forms/d/e/'+pair.split('.')[i]+'/viewform');
}
