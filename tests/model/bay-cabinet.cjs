'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {bay,rigRestore}=require('../../src/systems/rv-mods.mjs');
const full=rigRestore({owned:4224,equipped:4224});
const chair=bay.windowSeat,door=[125,190,3],glass=[70,365,3];

test('cabinet save distinguishes the unmade, stored and placed states',()=>{
 assert.deepEqual(bay.cabinetCost,{steel:2,wire:1});
 for(const old of [null,undefined])assert.equal(bay.restoreCabinet(old,rigRestore(),chair),null);
 for(const p of [[],door,glass]){
  assert.throws(()=>bay.restoreCabinet(p,rigRestore(),null));
  for(const rig of [full,{...full,equipped:0}]){
   const restored=bay.restoreCabinet(p,rig,chair);
   assert.deepEqual(restored,p);assert.notEqual(restored,p)
  }
 }
 for(const bad of [false,0,'',{},[0],[70,190],[70,190,3,0],['70',190,3],[70,190,4],
   [70,190,-1],[71,190,3],[70,190.2,3],[70,190,null],[65,190,3],[70,375,3],chair]){
  assert.throws(()=>bay.restoreCabinet(bad,full,chair))
 }
});

test('cabinet turns, drawer clearance, walk-up space and rocker dismount are independent',()=>{
 for(let t=0;t<4;t++){
  const p=[135,280,t];
  assert.equal(bay.cabinetConflict(null,p),'');
  const rect=bay.cabinetBounds(p);
  assert.equal(Math.round((rect[1]-rect[0])*100),t%2?36:64);
  assert.equal(Math.round((rect[3]-rect[2])*100),t%2?64:36);
  for(const x of [0,235])for(const z of [135,410]){
   const q=bay.fitCabinet([x,z,t]),[l,r,b,f]=bay.cabinetBounds(q);
   assert(l>=.52&&r<=2.20&&b>=1.57&&f<=4.02);assert.equal(q[2],t)
  }
 }
 assert.match(bay.cabinetConflict(chair,chair),/椅脚/);
 assert.match(bay.cabinetConflict(chair,[85,205,0]),/抽屉/);
 assert.match(bay.cabinetConflict(chair,[70,295,3]),/起身/);
 assert.match(bay.cabinetConflict(null,[200,275,1]),/取物/);
 assert.match(bay.cabinetConflict(bay.sideSeat,[155,380,2]),/取物/);
 assert.deepEqual(bay.findCabinet(chair),door);
 assert.deepEqual(bay.findCabinet(chair,true),glass);
 const corner=bay.findCabinet(bay.sideSeat,true);
 assert.deepEqual(corner,[70,370,3]);
 assert.equal(bay.cabinetBounds(corner)[2],bay.bounds(bay.sideSeat)[3]);
 assert(!bay.blocked(bay.sideSeat,1.75,3.8)&&!bay.cabinetBlocked(corner,1.75,3.8));
 assert(!bay.canExit(bay.sideSeat,corner,1.75,3.8)); // boxed in without being inside either body
 assert(bay.canExit(bay.sideSeat,[],1.75,3.8));
});

test('every rocker placement leaves room to stand up and walk out after either preset',()=>{
 let seats=0,placed=0;
 for(let x=95;x<=175;x+=5)for(let z=200;z<=355;z+=5)for(let t=0;t<4;t++){
  const s=[x,z,t];if(!bay.valid(s))continue;
  seats++;
  for(const win of [false,true]){
   const p=bay.findCabinet(s,win);
   if(!p)continue;
   placed++;
   assert.equal(bay.cabinetConflict(s,p),'');
   const left=bay.bounds(s)[0]-.30;
   assert(bay.canExit(s,p,left,z/100));
   assert.deepEqual(bay.walk(s,left,z/100,.12,z/100,p),[.12,z/100]);
   assert.deepEqual(bay.walk(s,.12,z/100,.12,1.15,p),[.12,1.15]);
   assert.equal(bay.walk(s,.12,1.15,.12,1.10,p),null)
  }
 }
 assert.equal(seats,1196);assert(placed>1700)
});

test('diagonal movement cannot slide into a second piece of furniture or through the jamb',()=>{
 for(const [s,p] of [[null,[70,190,3]],[chair,door],[chair,glass],[bay.sideSeat,[70,370,3]]]){
  for(let i=-5;i<=41;i++)for(let j=23;j<=77;j++){
   const x=i/20,z=j/20;
   if(z<1.73&&(x<-.19||x>.39)||bay.blocked(s,x,z)||bay.cabinetBlocked(p,x,z))continue;
   for(const a of [-.061,0,.061])for(const b of [-.061,0,.061]){
    const out=bay.walk(s,x,z,x+a,z+b,p);if(!out)continue;
    const [u,v]=out;
    assert(!bay.blocked(s,u,v)&&!bay.cabinetBlocked(p,u,v));
    assert(v>=1.73||u>=-.19&&u<=.39);
    assert(Math.hypot(x-u,z-v)<.09)
   }
  }
 }
});

test('old journeys, boxed parents and overnight travel retain exactly one cabinet',()=>{
 const base=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8');
 const setup=base.slice(base.indexOf('const dir='),base.indexOf('const report='));
 const {g,act,fresh,saved,roundtrip}=new Function('require','__dirname','fs','path','assert',
  setup+'\nreturn {g,act,fresh,saved,roundtrip}')(require,__dirname,fs,path,assert);
 fresh();g.s.quiet=true;
 const old=saved();delete old.bayCabinet;
 for(const v of [2,3])assert.equal(g.validateRoad({...old,v}).bayCabinet,null);
 assert.throws(()=>g.validateRoad({...old,bayCabinet:[]}));
 Object.assign(g.s.bag,{steel:23,wire:15,cloth:12});
 act('rig','craft:skyloft');act('rig','craft:snowbay');
 g.s.rocker=chair;g.s.teaTray=2;g.s.bayCabinet=door;g.updateRoad();roundtrip();
 assert.throws(()=>g.validateRoad({...saved(),bayCabinet:chair}));
 for(const id of ['skyloft','skyloft','snowbay','snowbay']){
  act('rig','toggle:'+id);roundtrip();
  assert.deepEqual(g.s.bayCabinet,door);assert.deepEqual(g.s.rocker,chair);assert.equal(g.s.teaTray,2)
 }
 g.s.bayCabinet=[];act('linger','day');act('go',1);roundtrip();
 assert.deepEqual(g.s.bayCabinet,[])
});
