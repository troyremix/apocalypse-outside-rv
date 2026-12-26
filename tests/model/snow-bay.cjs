'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {rigStats,rigRestore,rigHas,rigPlan,bay}=require('../../src/systems/rv-mods.mjs');
const full=rigRestore({owned:4224,equipped:4224});
test('folding tray retains its hinge on a stored chair, and old journeys do not get a free upgrade',()=>{
 for(const rig of [full,{...full,equipped:0}]){
  for(const n of [0,1,2])assert.equal(bay.restoreTray(n,rig),n);
  for(const n of [3,false,1.2,-1,'1',null])assert.throws(()=>bay.restoreTray(n,rig))
 }
 const older=rigRestore({owned:4095,equipped:4095});
 assert.equal(bay.restoreTray(undefined,older),0);
 assert.equal(bay.restoreTray(0,older),0);
 assert.throws(()=>bay.restoreTray(1,older));
 assert.deepEqual(bay.trayCost,{steel:2,cloth:1})
});
test('snow bay respects both switches and never silently unlocks when migrating an older rig',()=>{
 for(let mask=0;mask<4096;mask++){
  const rig=rigRestore({owned:mask,equipped:mask});
  assert.equal(rig.equipped,mask);assert.equal(rigHas(rig,'snowbay'),false);
  assert.equal(bay.restore(undefined,rig),null)
 }
 for(const equipped of [0,128,4096,4224]){
  const rig={...full,equipped};
  assert.deepEqual(rigStats(rig),{armor:+!!(equipped&128),cozy:equipped===4224?6:(equipped&128)?4:0});
  const p=rigPlan({rig,rigGoal:'snowbay'},n=>n);
  assert.equal(p.cash,0);assert.equal(p.next?.id,!(equipped&128)?'skyloft':equipped===128?'snowbay':undefined)
 }
 for(const bad of [false,2,{},[],[120,280],[100,230,0,2],[95.5,280,0],[99,280,0],[130,280,4],[135,330,-1],[0,0,1],[120,null,0],[110,295,1]]){
  assert.throws(()=>bay.restore(bad,full))
 }
 assert.throws(()=>bay.restore(bay.windowSeat,rigRestore()))
});
test('every five-centimetre position preserves the exit, glazing gap and four possible orientations',()=>{
 let count=0;
 for(let x=0;x<=230;x+=5)for(let z=145;z<=415;z+=5)for(let t=0;t<4;t++){
  const place=[x,z,t],w=t%2?68:43,d=t%2?43:68;
  const good=x-w>=52&&x+w<=220&&z-d>=157&&z+d<=402;
  assert.equal(bay.valid(place),good);
  const near=bay.fit(place);
  assert(bay.valid(near));assert.equal(near[2],t);if(good)assert.deepEqual(near,place);
  if(!good)continue;
  count++;
  const copy=bay.restore(place,full);assert.deepEqual(copy,place);assert.notEqual(copy,place);
  const turned=bay.turnRight(place);assert(bay.valid(turned));assert.equal(turned[2],(t+3)%4);
  const [left]=bay.bounds(place);
  assert(!bay.blocked(place,left-.30,z/100));assert(bay.blocked(place,x/100,z/100));
  for(let i=107;i<=382;i+=5){
   const p=bay.walk(place,.12,i/100,.12,(i+5)/100);
   if(i>=109)assert.deepEqual(p,[.12,(i+5)/100]);
   assert(!bay.blocked(place,.12,i/100))
  }
 }
 assert.equal(count,2*(17*22+7*32));
});
test('diagonal approaches cannot enter solid partitions or clip the chair',()=>{
 assert.equal(bay.walk(null,.45,1.13,.45,1.2),null);
 assert.deepEqual(bay.walk(null,.45,1.73,.45,1.67),[.45,1.73]);
 assert.equal(bay.walk(null,.25,1.15,.25,1.1),null);
 for(const chair of [[95,225,0],[120,200,1],bay.sideSeat,bay.windowSeat,[175,330,2],[150,355,3]]){
  for(let i=-5;i<=41;i++)for(let j=23;j<=77;j++){
   const x=i/20,z=j/20;
   if(z<1.73&&(x<-.19||x>.39)||bay.blocked(chair,x,z))continue;
   for(const a of [-.061,0,.061])for(const b of [-.061,0,.061]){
    const out=bay.walk(chair,x,z,x+a,z+b);
    if(!out)continue;
    const [l,d]=out;
    assert(!bay.blocked(chair,l,d));assert(d>=1.73||l>=-.19&&l<=.39);
    assert(Math.hypot(x-l,z-d)<.09)
   }
  }
 }
});
test('an empty purchase, chair, boxed parent, reinstall and overnight trip all round-trip',()=>{
 const base=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8');
 const setup=base.slice(base.indexOf('const dir='),base.indexOf('const report='));
 const {g,act,fresh,saved,roundtrip}=new Function('require','__dirname','fs','path','assert',
  setup+'\nreturn {g,act,fresh,saved,roundtrip}')(require,__dirname,fs,path,assert);
 fresh();g.s.quiet=true;
 const old=saved();delete old.rocker;
 for(const v of [2,3])assert.equal(g.validateRoad({...old,v}).rocker,null);
 assert.throws(()=>g.validateRoad({...old,rocker:bay.windowSeat}));
 Object.assign(g.s.bag,{steel:23,wire:15,cloth:12});
 act('rig','craft:skyloft');act('rig','craft:snowbay');roundtrip();assert.equal(g.s.rocker,null);
 g.s.rocker=[135,260,3];g.updateRoad();roundtrip();
 const before=saved();
 for(const op of ['skyloft','skyloft','snowbay','skyloft','skyloft','snowbay']){
  act('rig','toggle:'+op);roundtrip();assert.deepEqual(g.s.rocker,before.rocker);
  assert.deepEqual(g.s.bag,before.bag);
  if(!rigHas(g.s.rig,'skyloft'))assert.throws(()=>act('rig','toggle:snowbay'))
 }
 act('linger','day');act('go',1);roundtrip();
 assert.deepEqual(g.s.rocker,before.rocker);assert(rigHas(g.s.rig,'snowbay'))
});
