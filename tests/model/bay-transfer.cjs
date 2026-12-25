'use strict';
const fs=require('node:fs'),path=require('node:path');
const test=require('node:test'),assert=require('node:assert/strict');
const mods=require('../../src/systems/rv-mods.mjs');
const {bay,rigRestore}=mods;
const winter=bay.winterCabinet,door=bay.findCabinet(bay.windowSeat);

test('only the reserved winter berth can be restored, including with boxed rooms',()=>{
 assert(Object.isFrozen(winter));assert.deepEqual(winter,[-180,-105,0]);
 const owned=128|1024|4096;
 for(const equipped of [0,128,1024,owned]){
  const rig=rigRestore({owned,equipped});
  const restored=bay.restoreCabinet(winter,rig,bay.windowSeat);
  assert.deepEqual(restored,winter);assert.notEqual(restored,winter);assert(bay.inWinter(restored))
 }
 for(const mask of [0,1024,128|4096]){
  assert.throws(()=>bay.restoreCabinet(winter,rigRestore({owned:mask}),null))
 }
 const rig=rigRestore({owned});
 for(const p of [null,undefined,[],door]){
  assert.equal(bay.inWinter(p),false);assert.deepEqual(bay.restoreCabinet(p,rig,null),p??null)
 }
 for(const p of [[-180,-105],[-180,-105,0,0],[-185,-105,0],[-180,-100,0],[-180,-105,1],
   ['-180',-105,0],[-180,-105,false],String(winter),{...winter,length:3}]){
  assert.equal(bay.inWinter(p),false);assert.throws(()=>bay.restoreCabinet(p,rig,null))
 }
});

test('fixed berth clears the sill, partition, dining booth and hatch even with the drawer open',()=>{
 const [l,r,b,f]=bay.cabinetBounds(winter);
 assert(l>-2.973+.679);assert(r<-1.35-.048);assert(b>-1.359+.088);
 assert(f+.14<.55-.751/2);
 assert(!bay.cabinetBlocked(winter,-1.864,.54));
 assert(!bay.cabinetBlocked(winter,-1.8,-.49));
 assert(!bay.cabinetBlocked(winter,-2.973+.26,.403));
 assert(bay.cabinetBlocked(winter,-1.8,-.66))
});

function journey(){
 const base=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8');
 const setup=base.slice(base.indexOf('const dir='),base.indexOf('const report='));
 const api=new Function('require','__dirname','fs','path','assert',
  setup+'\nreturn {g,act,fresh,saved,roundtrip}')(require,__dirname,fs,path,assert);
 const {g,fresh,act}=api;
 fresh();Object.assign(g.s.bag,{steel:22,wire:16,cloth:16});
 for(const id of ['skyloft','snowbay','winterroom'])act('rig','craft:'+id);
 Object.assign(g.s,{quiet:true,rocker:[...bay.windowSeat],teaTray:2,bayCabinet:[...door]});
 g.updateRoad();
 return api
}
// Exercise the actual transfer code with only the visual context stubbed.
function room(g,inStores=false,saveRoad=g.saveRoad,storedTrip=null){
 const src=fs.readFileSync(path.join(__dirname,'../../src/cabin/snow-bay.js'),'utf8');
 const logic=src.slice(src.indexOf('function layout()'),src.indexOf('const coaster='));
 return Function('S','mods','inStores','saveRoad','storedTrip',`
  const {bay:plan,rigHas,rigOwned}=mods,rigPreview=null,fieldTrial=null;
  const skyLoft={active:true},winterRoom={enabled:rigHas(S.rig,'winterroom')};
  const pos={x:inStores?-1.8:.12},player='walk',inside=()=>!inStores;
  let trial,trialSeat,trialCabinet;
  ${logic}
  return {storage,winterPlace,destination,transfer}
 `)(g.s,mods,inStores,saveRoad,storedTrip)
}

test('moves commit a single cabinet or leave the whole journey untouched',()=>{
 const {g,act,saved,roundtrip}=journey();
 const before=saved();
 assert.deepEqual(room(g).destination(),winter); // preview only
 assert(!room(g).transfer(null));
 assert(!room(g,false,()=>false).transfer(winter));
 assert(!room(g,false,g.saveRoad,{}).transfer(winter));
 assert.deepEqual(g.s,before);assert.deepEqual(saved(),before);
 assert(room(g).transfer(winter));roundtrip();
 assert.deepEqual(saved(),{...before,bayCabinet:winter});
 assert.deepEqual(room(g).storage(),[]);assert.deepEqual(room(g,true).winterPlace(),winter);
 assert(!room(g).transfer(door));
 assert(!room(g,true,()=>false).transfer(door));roundtrip();
 act('rig','toggle:skyloft');roundtrip();
 assert.match(room(g,true).destination(),/装回星空舱/);assert(!room(g,true).transfer(door));
 act('rig','toggle:skyloft');act('rig','toggle:winterroom');roundtrip();
 assert.equal(room(g).winterPlace(),null);assert(!room(g,true).transfer(door));
 act('rig','toggle:winterroom');roundtrip();
 const here=room(g,true),proposal=here.destination();
 g.s.rocker=[130,280,0];assert.match(here.destination(),/摇椅/);assert(!here.transfer(proposal));
 assert.deepEqual(g.s.bayCabinet,winter);
 g.s.rocker=[...bay.windowSeat];assert(here.transfer(proposal));roundtrip();
 assert.deepEqual(room(g).storage(),door);assert.equal(room(g).winterPlace(),null);
 assert.deepEqual(g.s.bag,before.bag);assert.equal(g.s.turn,before.turn);assert.equal(g.s.teaTray,2)
});
