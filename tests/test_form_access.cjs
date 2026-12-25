const assert = require('node:assert/strict');
const vm = require('node:vm');
const owner = 'owner@example.org';
const grant = {type:'user', role:'owner', emailAddress:owner};
const open = {type:'anyone', role:'reader', view:'published', id:'public'};
let removed = [];
const ctx = {Drive:{Permissions:{
  list(id, opts) {
    assert.equal(id,'new');
    assert.equal(opts.includePermissionsForView,'published');
    if (!opts.pageToken) return {permissions:[grant], nextPageToken:'2'};
    return {permissions:removed.length ? [] : [open]};
  },
  remove(id, pid) { removed.push([id,pid]); }
}}};
vm.runInNewContext(require('node:fs').readFileSync('scripts/create_forms.gs','utf8'),ctx);
const form = {getId:()=>'new', supportsAdvancedResponderPermissions:()=>true,isPublished:()=>false};
ctx.restrictNewTestForm_(form,owner);
assert.deepEqual(removed,[['new','public']]);
for (const type of ['domain','anyone','group','user']) {
  assert.throws(()=>ctx.assertTestOwner_([grant,{role:'reader',type,emailAddress:'other@example.org'}],owner));
}
assert.throws(()=>ctx.assertTestOwner_([],owner));
assert.throws(()=>ctx.assertTestOwner_([grant],'mismatch@example.org'));
assert.throws(()=>ctx.restrictNewTestForm_({...form,isPublished:()=>true},owner));
assert.throws(()=>ctx.restrictNewTestForm_({...form,supportsAdvancedResponderPermissions:()=>false},owner));
