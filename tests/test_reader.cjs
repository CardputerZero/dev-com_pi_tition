const fs = require('node:fs');
const crypto = require('node:crypto');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync('scripts/gallery_reader.gs','utf8');
const digest = s => crypto.createHash('sha256').update(s).digest();
const id = 'a'.repeat(44);
const credential = id + '.' + 'b'.repeat(43);
const headers = 'Author / Team Name|GitHub Username|Project Name|Project Slug|Project Category|Project Link|Short Description|Cover Image URL|Project Description (Markdown)|Demo Video URL|status|slug_override'.split('|');
const rows = [headers, ...['approved','pending','hidden','rejected',''].map(status =>
  [status === 'approved' ? 'Team' : 'PRIVATE', 'tester','Example','demo','Hardware','https://example.org','Intro','https://example.org/image','## Text','',status,''])];
const input = process.argv.includes('--fixture') ? JSON.parse(fs.readFileSync(0,'utf8')) : null;
const columns = input || [[['Package Name'],['example-app']], rows.map(r=>r.slice(0,1)),
  rows.map(r=>[...r.slice(1,10),'PRIVATE',r[10]]),rows.map(r=>r.slice(-1))];
let reads = 0;
const context = {
  Utilities: {DigestAlgorithm: {SHA_256:'sha256'}, computeDigest: (_,s)=>Array.from(new Int8Array(digest(s)))},
  ContentService: {MimeType:{JSON:'json'},createTextOutput: data=>({setMimeType:()=>JSON.parse(data)})},
  SpreadsheetApp: {openById(key) {
    reads++;
    assert.equal(key,id);
    return {getSheetByName(track) {
      const apps = track==='Apps';
      return {getLastRow:()=>columns[apps?0:2].length,getRange(start,col,n,width){
        assert.equal(start,1);
        const [source,offset,size] = (apps ? {4:[0,0,1]} : {2:[1,0,1],4:[2,0,9],16:[3,0,1],14:[2,10,1]})[col];
        assert.equal(width,size);
        return {getDisplayValues:()=>Array.from({length:n},(_,i)=>Array.from({length:size},(_,j)=>columns[source][i]?.[offset+j]||''))};
      }};
    }};
  }}
};
assert.match(source,/const GALLERY_FINGERPRINT = '[a-f0-9]{64}';/);
vm.runInNewContext(source.replace(/'[a-f0-9]{64}'/,"'"+digest(credential).toString('hex')+"'"),context);
const post = contents=>context.doPost({postData:{contents}});
for(const bad of ['',undefined,credential+'z',credential.replace('a','c'),credential.replace('b','c')]) {
  assert.deepEqual(post(bad),{error:'Unavailable'});
}
assert.equal(reads,0);
const result = post(credential);
if(input) {
  process.stdout.write(JSON.stringify(result));
} else {
  assert.deepEqual(result,{version:1,apps:columns[0],projects:rows.slice(0,2)});
  assert(!JSON.stringify(result).includes('PRIVATE'));
  columns[2][0][0]='Email Address';
  assert.deepEqual(post(credential),{error:'Unavailable'});
}
