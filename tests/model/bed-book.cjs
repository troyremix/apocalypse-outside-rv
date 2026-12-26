'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{model}=require('../helpers/freight-routes.cjs');
test('a single bookmark rolls over six illustrated spreads, no journey cost or bonus farming',()=>{
 const {g,act,fresh,roundtrip}=model();fresh();
 assert.throws(()=>act('read'));
 Object.assign(g.s,{hour:23,gear:['books','bench','filter','garden','charger'],spirit:39,charging:true,grow:2});
 act('ws_route','1');g.s.works.airTime[0]=3;
 const old=structuredClone(g.s);delete old.bookLeaf;
 for(let i=0;i<9;i++)assert.equal(g.validateRoad({...old,read:i}).bookLeaf,i%3);
 for(const bookLeaf of [-1,.5,6,'1',false])assert.throws(()=>g.validateRoad({...old,bookLeaf}));
 assert.throws(()=>act('read','10'));
 const initial=structuredClone(g.s);
 for(let i=1;i<=6;i++){
  act('read');roundtrip();assert.equal(g.s.bookLeaf,i%6);
  assert.equal(g.s.spirit,50)
 }
 for(let i=5;i>=0;i--){act('read','back');roundtrip();assert.equal(g.s.bookLeaf,i)}
 assert.deepEqual(g.s,{...initial,comfortMask:16,spirit:50,read:6});
 act('power');roundtrip();assert.equal(g.s.day,2);assert.equal(g.s.works.trips,1);
 const spirit=g.s.spirit;act('read','back');assert.equal(g.s.spirit,spirit);
 act('read');assert.equal(g.s.spirit,spirit+11);
 assert.equal(g.s.bookLeaf,0);assert.equal(g.s.hour,1)
});
test('reading during a blizzard leaves its cost and the equipment intact',()=>{
 const {g,act,fresh,roundtrip}=model();fresh();
 g.s.gear=['books','quilt','pillow'];act('warn','storm');
 const before=structuredClone(g.s);act('read');roundtrip();
 for(const k of ['event','turn','bag','hull','hunger','hour','gear','queue'])assert.deepEqual(g.s[k],before[k]);
 const hunger=g.s.hunger;act('sleep');roundtrip();assert.equal(g.s.hunger,hunger)
});
