'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {model}=require('../helpers/freight-routes.cjs');
const a=require('../../src/systems/home-prints.mjs'),w=require('../../src/systems/storm-watch.mjs');
const mock=(s,n=0,i=0)=>({...a.stamp(s,i,'松岭隘口','雪'),src:'data:image/webp;base64,UklGR'+String(n).padStart(3,'0')});
test('a fixed lens keeps the first reference even after a second trip and a hard fork',()=>{
 const {g,fresh,act,roundtrip}=model();fresh();
 const old=structuredClone(g.s);delete old.homePrints;
 assert.deepEqual(g.validateRoad(old),g.s);
 const add=(n,i)=>{g.s.homePrints=a.edit(g.s.homePrints,'keep',mock(g.s,n,i));g.updateRoad();roundtrip()};
 add(0,0);act('build','light');add(1,1);act('linger','night');add(2,0);
 const rows=g.s.homePrints;assert.deepEqual(rows.map(p=>p.anchor),[false,true,true]);
 assert.equal(rows[0].gear,1);assert.equal(rows[2].gear,0);
 assert.throws(()=>a.edit(rows,'keep',rows[0]));
 const memo='第一盏灯。 <input> ＆ " 松岭';
 g.s.homePrints=a.edit(a.edit(rows,'pin',null,0),'caption',memo,0);g.updateRoad();roundtrip();
 assert.equal(g.s.homePrints[0].note,memo);
 const hard=w.start(structuredClone(g.s),557);
 hard.homePrints=a.edit(hard.homePrints,'remove',null,0);assert.equal(hard.homePrints.length,2);
 assert(hard.homePrints[1].anchor);assert.equal(g.s.homePrints.length,3);assert(!g.s.homePrints[2].anchor);
 assert.deepEqual(g.validateRoad(hard),hard)
});
test('eight prints never evict existing photographs or break the backup size budget',()=>{
 const {g,fresh,roundtrip}=model();fresh();
 const s=g.s;
 s.photos=Array.from({length:6},()=>({caption:'旧相册',src:'data:image/jpeg;base64,/9j/'+'a'.repeat(279990)}));
 s.usb.wallpaper='data:image/jpeg;base64,/9j/'+'b'.repeat(95960);
 for(let i=0;i<a.limit;i++){
  const shot=mock(s,i,i%4);shot.src=shot.src.padEnd(a.bytes,'Q');s.homePrints=a.edit(s.homePrints,'keep',shot)
 }
 const full=JSON.stringify(s);assert(Buffer.byteLength(full)<3000000);
 assert.throws(()=>a.edit(s.homePrints,'keep',mock(s,9)),/八张/);
 assert.equal(JSON.stringify(s),full);g.updateRoad();roundtrip();
 assert.equal(g.s.photos.length,6);assert.equal(g.s.homePrints.length,8)
});
test('unknown fields, duplicate anchors, unsafe URLs and broken lenses cannot silently erase an album',()=>{
 const {g,fresh}=model();fresh();const s=g.s,p={...mock(s),anchor:true};
 for(const patch of [{frame:9},{day:0},{hour:24},{water:-1},{note:'a'.repeat(41)},{src:'https://invalid.example/fake'},{src:'data:image/svg+xml;base64,aaaa'},{src:'bad"'},{extra:null},{anchor:false}]){
  assert.throws(()=>g.validateRoad({...s,homePrints:[{...p,...patch}]}),/我们的家/)
 }
 for(const list of [[p,p],null,{},'bad',new Array(9).fill(p)])assert.throws(()=>a.restore(list));
 assert.equal(a.title('  🏠\n窗边  '),'🏠 窗边')
})
