'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{model}=require('../helpers/freight-routes.cjs');
test('a walking circle clears the entire tub rim, pail shelf and both ends of the step',()=>{
 const {terraceEdge}=require('../../src/systems/rv-mods.mjs');
 for(let i=347;i<=2495;i++){
  const z=i/1000,x=terraceEdge(2,z);
  for(const [right,start,end] of [[-.59,.24,2.76],[-.5675,1.94,2.244],[-.39,.975,2.325]]){
   const d=Math.hypot(x-right,z-Math.max(start,Math.min(z,end)));
   assert(d>.221999&&x>right,'collision at '+z)
  }
  assert(x<=-.1679,'central aisle blocked at '+z);
  assert(terraceEdge(0,z)>.222-.87&&terraceEdge(0,z)<-.237)
 }
});
test('ladle passes the bucket, support fork and pool rim on the dip and return',()=>{
 const T=require('three'),{ladlePose}=require('../../src/systems/rv-mods.mjs');
 const ladle=new T.Object3D(),point=new T.Vector3();
 const ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
 let low=10,contact=10;
 function check(x,y,z,r=0){
  const p=point.set(x,y,z).applyQuaternion(ladle.quaternion).add(ladle.position);
  if(Math.abs(p.x)>.34-r)assert(p.y-r>=.598,'rim');
  if(Math.abs(Math.hypot(p.x-.42,p.z-.592)-.099)<.006+r)assert(p.y-r>=.769,'bucket');
  if(Math.abs(p.z-.326)<.01+r&&Math.abs(p.x-.42)<.024+r){
   contact=Math.min(contact,p.y-r-(Math.abs(p.x-.42)>.014?.795:.7754));
  }
 }
 for(let i=0;i<=800;i++){
  ladlePose(ladle,i/250,ease);
  low=Math.min(low,ladle.position.y);
  for(let j=0;j<32;j++){
   const a=j*Math.PI/16;
   check(.07*Math.sin(a),.078,.07*Math.cos(a));check(.061*Math.sin(a),0,.061*Math.cos(a))
  }
  for(let j=68;j<=444;j+=3)check(0,.055,-j/1000,.0126)
 }
 assert(low<.43&&low>.1,'cup reaches water');assert(Math.abs(contact)<.0001,'handle rests on fork');
 assert.deepEqual(ladle.position.toArray(),[.42,.733,.592])
});
test('legacy cedar bath, one optional closed loop and one rest per intentional action',()=>{
 const {g,act,fresh,roundtrip}=model();fresh();const base=structuredClone(g.s);
 delete base.bathFlow;assert.equal(g.validateRoad(base).bathFlow,0);
 assert.throws(()=>g.validateRoad({...base,bathFlow:2}));
 assert.throws(()=>act('springFit'));assert.throws(()=>act('springTurn'));
 Object.assign(g.s,{gear:['bench'],deck:true,expanded:true,spirit:20,quiet:true});
 assert.throws(()=>act('springFit'));act('rig','terrace:2');
 assert(g.cabinRest('onsen'));assert.equal(g.s.spirit,28);
 for(const bathFlow of [-1,.5,4,true,'3'])assert.throws(()=>g.validateRoad({...g.s,bathFlow}));
 g.s.bag.wire=1;const low=structuredClone(g.s);
 assert.throws(()=>act('springFit'));assert.deepEqual(g.s,low);
 g.s.bag.wire=2;act('springFit');
 assert.equal(g.s.bathFlow,2);assert.throws(()=>act('springFit'));
 assert.deepEqual(g.s.bag,{...low.bag,steel:low.bag.steel-2,cloth:low.bag.cloth-1,wire:0});
 assert.equal(g.cabinRest('onsen'),false);
 const ready=structuredClone(g.s);
 for(let i=0;i<9;i++){
  act('springTurn');roundtrip();assert.equal(g.s.bathFlow,[3,1,2][i%3]);
  assert.equal(g.cabinRest('onsen'),false)
 }
 assert.deepEqual(g.s,ready);
 act('power');const tired=g.s.spirit;assert(g.cabinRest('onsen'));assert.equal(g.s.spirit,tired+12);
 act('rig','terrace:1');roundtrip();assert.throws(()=>act('springTurn'));assert.equal(g.s.bathFlow,2);
 act('rig','terrace:2');g.s.expanded=false;assert.throws(()=>act('springTurn'));g.s.expanded=true;
 act('springTurn');act('springTurn');assert.equal(g.s.bathFlow,1);
 act('power');const after=g.s.spirit;assert(g.cabinRest('onsen'));assert.equal(g.s.spirit,after+8);
 act('power');g.s.spirit=97;assert(g.cabinRest('onsen'));assert.equal(g.s.spirit,100);
});
