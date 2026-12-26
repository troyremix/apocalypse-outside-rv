'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const rig=require('../../src/systems/rv-mods.mjs');
const harness=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8').split('const report={};')[0]
 .replace('return { cabinRest','return { buildList,discount,cabinRest');
const {g,act,fresh,roundtrip}=Function('require','__dirname',harness+'return {g,act,fresh,roundtrip}')(require,__dirname);
test('fresh funds cannot fit a pantry, dining seat and structural loft in any acquisition order',()=>{
 for(const order of [['skyloft','winterroom','winterseat'],['winterroom','skyloft','winterseat'],['winterroom','winterseat','skyloft']]){
  for(let mask=0;mask<8;mask++){
   fresh();
   for(const [i,id] of order.entries()){
    const start=structuredClone(g.s);
    try{act('rig',((mask>>i)&1?'buy:':'craft:')+id)}
    catch(e){assert.match(e.message,/差/);assert.deepEqual(g.s,start);break}
   }
   assert.notEqual(g.s.rig.owned,3200);assert.equal(g.s.turn,0)
  }
 }
});
test('a single retained support charge survives storage, old saves, mixed payments and discounts',()=>{
 for(const first of ['skyloft','rearveranda'])for(const pc of [false,true])for(const paid of ['craft','buy']){
  fresh();if(pc)g.s.gear=['computer'];
  const second=first==='skyloft'?'rearveranda':'skyloft';
  g.s.rigGoal=first;
  Object.assign(g.s.bag,{cash:500,steel:50,wire:50,cloth:50});
  const full=first==='skyloft'?{steel:14,wire:8,cloth:6}:{steel:13,wire:7,cloth:6};
  const tickets=g.discount(first==='skyloft'?196:186);
  assert.deepEqual(g.buildList().parts,full);assert.equal(g.buildList().cash,tickets);
  assert.equal(g.buildList().next.id,first);
  const bag=structuredClone(g.s.bag);act('rig',paid+':'+first);roundtrip();
  for(const [k,n] of Object.entries(paid==='craft'?full:{cash:tickets}))bag[k]-=n;
  assert.deepEqual(g.s.bag,bag);
  act('rig','toggle:'+first);roundtrip();
  assert(rig.carriesFrame(g.s.rig));g.s.rigGoal=second;
  const bill=rig.rigById(second);assert.deepEqual(g.buildList().parts,bill.parts);
  assert.equal(g.buildList().cash,g.discount(bill.cash));
  act('rig','craft:'+second);act('rig','toggle:'+first);roundtrip();
  for(const [k,n] of Object.entries(bill.parts))bag[k]-=n;
  assert.deepEqual(g.s.bag,bag);
  assert.equal(rig.upperFloor(g.s.rig).area,10.7)
 }
 const restore=mask=>rig.upperFloor(rig.rigRestore({owned:16383,equipped:mask}));
 assert.equal(restore(16383).area,37.7);assert.equal(restore(16383-128).area,9.6);
 assert.equal(restore(0).area,0);assert(restore(0).frame)
});
test('whole packs and three-action salvage use the ordinary economy, including power and midnight',()=>{
 for(const site of [0,1,2])for(const energy of [0,8,55])for(const goal of ['craftbay','rearveranda','skyloft','winterseat']){
  fresh(site);Object.assign(g.s,{quiet:true,hour:22,rigGoal:goal});
  Object.assign(g.s.bag,{steel:0,wire:0,cloth:0,cash:500,energy});
  const start=structuredClone(g.s),q=g.buildList().quote;
  assert.throws(()=>g.transact('kitOrder','other'));assert.deepEqual(g.s,start);
  act('kitOrder',goal);roundtrip();assert.equal(g.s.bag.cash,500-q.cash);assert.deepEqual(g.buildList().missing,{});
  const stocked=structuredClone(g.s);
  assert.throws(()=>g.transact('kitOrder',goal));assert.deepEqual(g.s,stocked);
  g.s=structuredClone(start);
  const batch=act('kitRuns',goal);assert.match(batch.line,/回收/);roundtrip();
  const grouped=structuredClone(g.s);g.s=structuredClone(start);
  for(let i=0;i<Math.min(3,q.runs+q.cranks);i++){
   const job=g.buildList().quote.picks.findIndex(n=>n>0);
   if(g.s.bag.energy<8)act('power');else act('gather',job)
  }
  assert.deepEqual(g.s,grouped)
 }
});
test('scheduled emergencies pause a batch before any further payment',()=>{
 fresh();Object.assign(g.s,{rigGoal:'craftbay',next:1});
 act('kitRuns','craftbay');assert(g.s.event);assert.equal(g.s.turn,1);assert.equal(g.s.haul,1);
 const state=structuredClone(g.s);
 assert.throws(()=>g.transact('kitRuns','craftbay'),/险情/);assert.deepEqual(g.s,state)
});
