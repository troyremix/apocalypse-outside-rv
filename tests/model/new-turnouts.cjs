'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {model}=require('../helpers/freight-routes.cjs');
const m=require('../../src/systems/fridge-magnets.mjs'),{conditions}=require('../../src/systems/layby-days.mjs');
test('a ninth ticket cannot substitute for a missing original, or spend an old milestone twice',()=>{
 for(const finds of [126,254,255]){
  const {g,act,fresh,roundtrip}=model();fresh();
  Object.assign(g.s,{quiet:true,stops:255,finds,kits:255,catHome:true,cooked:1,gear:['light']});
  for(const id of m.home)g.s.magnets.push(m.suggest(g.s.magnets,id));
  const pieces=structuredClone(g.s.magnets);
  g.updateRoad();roundtrip();
  if(finds===255)act('claim',14);
  act('layby',9);roundtrip();
  const reject=(a,b)=>{const prior=structuredClone(g.s);assert.throws(()=>act(a,b));assert.deepEqual(g.s,prior)};
  reject('layFind',9);act('layKit',9);roundtrip();reject('layKit',9);
  const before=structuredClone(g.s);act('layFind',9);roundtrip();
  const s=g.s;assert.equal(s.stops,511);assert.equal(s.finds,finds+256);
  assert.deepEqual(s.bag,{...before.bag,cloth:before.bag.cloth+2,rep:before.bag.rep+1});
  assert.deepEqual(s.magnets,pieces);assert(m.earned(s,12));assert(s.catHome);
  reject('layFind',9);reject('claim',14);
  for(const n of [1,8])if(!(g.s.finds&(1<<(n-1)))){act('layby',n);act('layFind',n);roundtrip()}
  if(finds!==255){act('claim',14);roundtrip()}
  assert(g.s.claimed.includes(14));reject('claim',14);
  assert.deepEqual(g.s.magnets,pieces)
 }
});
test('snow, ice and torn canvas depend only on the calendar',()=>{
 let prev=conditions(9,1);
 for(let day=2;day<=140;day++){
  const age=conditions(9,day);
  for(const k of ['rime','snow','torn'])assert(age[k]>=prev[k]&&age[k]<=1.0000001);
  if(day===25)assert(age.torn-prev.torn>.4);
  if(day>=100)for(const k of ['rime','snow','torn'])assert(Math.abs(age[k]-1)<1e-5);
  prev=age
 }
});
