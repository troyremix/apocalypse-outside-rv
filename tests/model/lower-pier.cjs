'use strict';
const fs=require('node:fs'),path=require('node:path');
const test=require('node:test'),assert=require('node:assert/strict');
function model(){
 const base=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8');
 const setup=base.slice(base.indexOf('const dir='),base.indexOf('const report='));
 return new Function('require','__dirname','fs','path','assert',
  setup+'\nreturn {g,act,fresh,saved,roundtrip}')(require,__dirname,fs,path,assert)
}

test('lower pier migrates old trips with the kit still available, rejects corrupt status',()=>{
 const {g,fresh,saved}=model();fresh(1);
 const old=saved();delete old.pierTaken;
 for(const v of [2,3])assert.equal(g.validateRoad({...old,v}).pierTaken,false);
 for(const pierTaken of [1,'false',null,[],{}])assert.throws(()=>g.validateRoad({...old,pierTaken}));
});

test('lower pier rejects the wrong stop, alert, tide, recovery method and insufficient power without debits',()=>{
 const {g,act,fresh}=model();
 function denied(op,arg){
  const before=structuredClone(g.s);
  assert.throws(()=>act(op,arg));assert.deepEqual(g.s,before)
 }
 for(const [site,changes] of [[0,{}],[2,{}],[1,{detour:1}],[1,{event:{kind:'storm'}}]]){
  fresh(site);Object.assign(g.s,changes);
  denied('pierFlight','ebb');denied('pierRecover','drone');denied('pierRecover','auto')
 }
 fresh(1);g.s.bag.steel=1e8;
 denied('pierRecover','drone');denied('pierRecover','auto');
 fresh(1);
 denied('pierFlight','high');denied('pierRecover','ebb');
 g.s.bag.energy=5;
 denied('pierFlight','half');denied('pierRecover','drone');denied('pierRecover','auto')
});

test('one Northport repair kit shared across routes, tides, saves, and return trips',()=>{
 const {g,act,fresh,saved,roundtrip}=model();
 for(const mode of ['auto','drone']){
  fresh(1);g.s.bag.energy=6;g.s.quiet=true;
  const queue={settled:['storm','flood'],salvage:'storm',backlog:['flood'],marked:true};
  Object.assign(g.s.places[1],queue);g.updateRoad();roundtrip();
  const before=saved();
  for(const tide of ['ebb','half']){
   assert.equal(act('pierFlight',tide).tide,tide);assert.deepEqual(saved(),before)
  }
  act('pierRecover',mode);roundtrip();
  const after=saved();
  assert.equal(after.pierTaken,true);
  assert.deepEqual(after.bag,{...before.bag,energy:0,steel:before.bag.steel+3,wire:before.bag.wire+2,cloth:before.bag.cloth+2});
  assert.deepEqual(after.places,before.places);
  for(const [key,delta] of Object.entries({haul:1,turn:1,hour:2,hunger:-5,spirit:-6}))
   assert.equal(after[key],before[key]+delta,key);
  act('pierFlight','half');assert.deepEqual(saved(),after);
  g.s.bag.energy=30;act('go',0);act('go',1);roundtrip();
  const returned=structuredClone(g.s);
  for(const repeat of ['auto','drone'])assert.throws(()=>act('pierRecover',repeat));
  assert.deepEqual(g.s,returned);assert.deepEqual(g.s.places,before.places)
 }
});
