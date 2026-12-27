'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {model}=require('../helpers/freight-routes.cjs');
const m=require('../../src/systems/fridge-magnets.mjs'),a=require('../../src/systems/home-prints.mjs');
const all=[...m.home,...m.road,...Array.from({length:8},(_,i)=>101+i)];
const add=(s,id)=>s.magnets.push(m.suggest(s.magnets,id));
function shoot(s,n){
 s.homePrints=a.edit(s.homePrints,'keep',{...a.stamp(s,n%4,'松岭隘口','雪'),src:'data:image/webp;base64,UklGR00'+n})
}
test('old trips start with an empty door, existing finds earn one token each',()=>{
 const {g,fresh,act,roundtrip}=model();fresh();
 const old=structuredClone(g.s);delete old.magnets;
 assert.deepEqual(g.validateRoad(old),g.s);
 assert.deepEqual(all.filter(id=>m.earned(g.s,id)),[9]);
 add(g.s,9);act('build','light');assert(m.earned(g.s,10));add(g.s,10);
 act('cook','stew');assert(m.earned(g.s,11));add(g.s,11);
 Object.assign(g.s.bag,{fuel:35,food:33,steel:30,cloth:30,wire:30});
 for(const id of m.road){
  const n=m.stop(id);
  act('layby',n);act('layKit',n);assert(!m.earned(g.s,id));
  act('layFind',n);assert(m.earned(g.s,id));
  const before=structuredClone(g.s);add(g.s,id);
  assert.deepEqual({...g.s,magnets:before.magnets},before);
  g.updateRoad();roundtrip();assert.equal(g.s.magnets.length,n+3)
 }
});
test('all door defaults fit in any order, with obstacles, rotations, rounded corners and spacing',()=>{
 const {g,fresh,roundtrip}=model();fresh();
 const visited=(1<<m.road.length)-1;
 Object.assign(g.s,{gear:['light'],finds:visited,kits:visited,stops:visited,catHome:true,cooked:1});
 for(let i=0;i<8;i++)shoot(g.s,i);
 let seed=71;
 for(let j=0;j<38;j++){
  g.s.magnets=[];const items=all.slice();
  while(items.length){
   seed=Math.imul(seed,1664525)+1013904223>>>0;
   const [id]=items.splice(seed%items.length,1);
   assert(m.earned(g.s,id));add(g.s,id)
  }
  const set=g.s.magnets;
  assert.deepEqual(m.restore(g.s,set),set);assert.equal(set.length,all.length);
  for(const row of set)assert(m.contains(row,row.x,row.y))
 }
 g.updateRoad();roundtrip();assert.equal(g.s.magnets.length,all.length);
 const item=(x,y,r=0,id=9)=>({id,x,y,r});
 assert.match(m.issue([],item(-445,0)),/把手/);
 assert.match(m.issue([],item(0,212)),/库存单/);
 assert.match(m.issue([],item(418,495)),/铭牌/);
 assert.equal(m.issue([],item(477,-142)),'');
 assert.match(m.issue([],item(477,-142,18)),/铜边/);
 assert.match(m.issue([item(-100,-288,18)],item(42,-265,-18,10)),/别的/);
 const moved=g.s.magnets.slice(0,8).map(x=>({...x}));
 const next=m.suggest(moved,g.s.magnets[9].id);
 assert.deepEqual(moved,g.s.magnets.slice(0,8));assert(!m.issue(moved,next))
});
test('a new print never dislodges pinned photos and deletion never changes the picture under a pin',()=>{
 const {g,fresh,roundtrip}=model();fresh();const s=g.s;
 for(let i=0;i<8;i++){
  shoot(s,i);const id=m.photoId(s,0);assert.equal(id,101+i);
  if(i!==2)add(s,id)
 }
 const shown=state=>state.magnets.map(p=>[m.photo(state,p.id).src,p.x,p.y,p.r]);
 const photos=shown(s);
 for(const index of [0,3,5,7]){
  const copy=structuredClone(s),id=m.photoId(copy,index),taken=copy.homePrints[index].src;
  copy.magnets=m.detach(copy.magnets,id);copy.homePrints=a.edit(copy.homePrints,'remove',null,index);
  assert.deepEqual(shown(g.validateRoad(copy)),photos.filter(([src])=>src!==taken))
 }
 g.updateRoad();roundtrip();assert.deepEqual(shown(g.s),photos)
});
test('malformed, unearned, duplicate and obstructed magnets preserve the original trip',()=>{
 const {g,fresh}=model();fresh();
 const p=m.suggest([],9),initial=structuredClone(g.s);
 for(const data of [null,[null],[p,p],...[{id:0},{id:1},{id:'9'},{id:101},{id:10},{id:11},{x:.5},{x:-655},{r:22},{x:-42,y:190},{href:'no'}].map(o=>[{...p,...o}])]){
  assert.throws(()=>g.validateRoad({...g.s,magnets:data}),/冰箱门/);assert.deepEqual(g.s,initial)
 }
})
