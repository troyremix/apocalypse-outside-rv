'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{model}=require('../helpers/freight-routes.cjs');
test('iron kettle stays on its axle with the stream below the spout and inside the cup',()=>{
 const T=require('three'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
 const src=fs.readFileSync(path.join(__dirname,'../../src/cabin/fireside.js'),'utf8');
 const start=src.indexOf(' const axle=V(');
 const code=src.slice(start,src.indexOf(';',start)+1)+
  src.slice(src.indexOf(' let lastFill='),src.indexOf(' // Layered fire,'))+'({kettle,axle})';
 const V=(...x)=>new T.Vector3(...x),pot=new T.Group(),pour=new T.Group(),tip=V();
 const {kettle,axle}=vm.runInNewContext(code,{pot,pour,tip,V,ease:(l,r,x)=>T.MathUtils.smoothstep(x,l,r),
  inMotion:false,button:{},cupAction:()=>'',cue:()=>{},restingCup:V()});
 let amount=0;
 for(let i=-1;i<=424;i++){
  kettle(i/200,true);
  assert(pot.localToWorld(V(0,.078,0)).distanceTo(axle)<1e-8);
  assert(pot.localToWorld(V(-.076,.001,0)).y>.423);
  if(!pour.visible)continue;
  amount++;
  const head=pour.localToWorld(V(0,.5,0)),end=pour.localToWorld(V(0,-.5,0));
  assert(head.distanceTo(tip)<1e-6&&head.y>.487);
  assert(Math.hypot(head.x-.564,head.z-.146)<.049);
  assert(Math.hypot(end.x-.564,end.z-.146)<.003);
  assert(end.y>=.36&&end.y<=.47)
 }
 assert(amount>155);assert.equal(pot.rotation.z,0)
});
test('firebox has a persistent draft control and shares the legacy rest bit',()=>{
 const {g,act,fresh,roundtrip}=model();fresh();
 const old=structuredClone(g.s);delete old.fireOpen;assert.equal(g.validateRoad(old).fireOpen,false);
 for(const fireOpen of [null,1,'true',true])assert.throws(()=>g.validateRoad({...old,fireOpen}));
 assert.throws(()=>act('fireAir'));
 Object.assign(g.s,{deck:true,expanded:true,gear:['bench'],spirit:41,quiet:true});
 assert.throws(()=>act('fireAir'));act('rig','terrace:1');assert.throws(()=>act('fireAir','x'));
 const original=structuredClone(g.s);
 act('fireAir','tend');assert(g.s.fireOpen);assert.equal(g.s.spirit,46);assert(!g.cabinRest('hearth'));
 act('fireAir','tend');assert(g.s.fireOpen);
 for(let i=0;i<9;i++){act('fireAir');roundtrip();assert.equal(g.s.fireOpen,i%2===1)}
 assert.deepEqual(g.s,{...original,spirit:46,comfortMask:4});
 act('power');const start=g.s.spirit;
 assert(g.cabinRest('hearth'));act('fireAir');assert.equal(g.s.spirit,start+5);
 act('rig','terrace:0');assert.throws(()=>act('fireAir'));roundtrip();
 act('rig','terrace:1');assert.equal(g.s.fireOpen,true);
 g.s.expanded=false;assert.throws(()=>act('fireAir'));g.s.expanded=true;
 act('power');g.s.spirit=99;act('fireAir');assert.equal(g.s.spirit,99);act('fireAir');assert.equal(g.s.spirit,100)
});
