'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {localSupplies}=require('../../src/systems/goal-supplies.mjs');
const {rigCatalog,rigPlan}=require('../../src/systems/rv-mods.mjs');
// Reuse the offline routes harness for actual region bonuses, pack prices,
// and transactions. No duplicate table of what each expedition brings home.
const harness=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8').split('const report={};')[0]
 .replace('return { cabinRest','return { offers,loot,discount,powerMax,cabinRest');
const {g,fresh}=Function('require','__dirname',harness+'return {g,fresh}')(require,__dirname);
function setup(site,gear=[],energy=0){
 fresh(site);Object.assign(g.s,{gear,quiet:true,hunger:0});
 Object.assign(g.s.bag,{steel:0,wire:0,cloth:0,green:0,cash:0,energy})
}
const yields=()=>[0,1,2,3].map(g.loot);
const quote=missing=>localSupplies(missing,g.s.bag,yields(),g.offers,g.discount,g.powerMax());
// Independent search over all four destinations, including the supermarket.
function possible(need,options,left){
 if(Object.values(need).every(n=>n<=0))return true;
 if(!left)return false;
 return options.some(row=>{
  const rest={...need};
  for(const key in rest)rest[key]-=row[key]||0;
  return possible(rest,options,left-1)
 })
}
test('all 14 goals have a shortest local itinerary and a valid whole-pack alternative in each region',()=>{
 assert.equal(rigCatalog.length,14);
 for(const item of rigCatalog)for(const site of [0,1,2])for(const cargo of [false,true])for(const pc of [false,true]){
  setup(site,[...(cargo?['cargo']:[]),...(pc?['computer']:[])],cargo?7:0);
  g.s.rigGoal=item.id;
  const {missing}=rigPlan(g.s,g.discount);
  const before=structuredClone(g.s),q=quote(missing);
  assert.deepEqual(g.s,before);
  assert.equal(q.runs,q.picks.reduce((a,b)=>a+b,0));
  assert.equal(q.picks[2],0);
  assert.equal(q.energy,8*q.runs);
  const need={...missing,cash:q.greenCash};delete need.green;
  assert(!possible(need,yields(),q.runs-1),item.id+' has a shorter route');
  // Play the quoted plan with low morale. No bonus tickets can be assumed.
  for(const [i,n] of q.picks.entries())for(let j=0;j<n;j++){
   if(g.s.bag.energy<8)g.transact('power');
   g.transact('gather',i)
  }
  assert.equal(g.s.hour+24*g.s.day-before.hour-24*before.day,q.hours);
  assert.equal(g.s.turn-before.turn,q.cranks+q.runs);
  const goods={};
  for(const k of ['steel','wire','cloth'])if(missing[k])goods[k]=g.s.bag[k];
  if(g.s.bag.cash)goods.cash=g.s.bag.cash;
  assert.deepEqual(q.goods,goods);
  if(q.greenCash)g.transact('stock','green');
  assert.deepEqual(rigPlan(g.s,g.discount).missing,{});
  g.s=before;g.s.bag.cash=q.cash;
  for(const order of q.orders){
   const old=g.s.bag.cash;
   for(let i=0;i<order.packs;i++)g.transact('stock',order.key);
   assert.equal(old-g.s.bag.cash,order.cash);
   assert.equal(g.s.bag[order.key],order.count);
   assert(order.count-g.offers[order.key][0]<missing[order.key])
  }
  assert.equal(g.s.bag.cash,0);assert.deepEqual(rigPlan(g.s,g.discount).missing,{})
 }
});
test('empty workshop plus folding bench uses 5 runs, exact crank thresholds and per-pack rounding',()=>{
 const kit={steel:12,wire:6,cloth:4};
 for(const [energy,cranks] of [[0,2],[3,2],[4,1],[7,1],[8,1],[39,1],[40,0],[160,0]]){
  setup(0,['computer','power'],energy);
  assert.deepEqual(quote(kit),{picks:[4,1,0,0],runs:5,cranks,hours:2*(5+cranks),energy:40,
   goods:{steel:13,wire:7,cloth:13,cash:5},orders:[
    {key:'steel',packs:4,count:12,cash:56},{key:'wire',packs:2,count:6,cash:36},
    {key:'cloth',packs:2,count:6,cash:24}],cash:116,greenCash:0})
 }
});
test('a meal bonus may expire, guaranteed repair tickets count toward greens, and no detours for a full bag',()=>{
 setup(0);g.s.hunger=33;
 const ivy={cloth:1,green:2},q=quote(ivy);
 assert.deepEqual(q.picks,[0,1,0,1]);assert.deepEqual(q.goods,{cloth:4,cash:13});
 assert.equal(q.greenCash,12);
 g.s.hunger=0;assert.deepEqual(quote(ivy),q);
 g.s.bag.cash=7;assert.deepEqual(quote(ivy).picks,[0,1,0,0]);
 g.s.bag.cash=12;assert.deepEqual(quote(ivy).picks,[1,0,0,0]);
 assert.equal(quote({green:1}).runs,0);
 assert.deepEqual(quote({}),{picks:[0,0,0,0],runs:0,cranks:0,hours:0,energy:0,goods:{},orders:[],cash:0,greenCash:0});
 assert.throws(()=>quote({steel:1e8}),/范围/)
});
