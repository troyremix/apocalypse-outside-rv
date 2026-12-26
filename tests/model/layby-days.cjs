'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {conditions,surfaceLevel,channel}=require('../../src/systems/layby-days.mjs');
test('inland stops use no rise, each shore ages by calendar without a visit counter',()=>{
 for(const n of [0,2,3,4,6,7,8])assert.equal(conditions(n,100).rise,0);
 for(const n of [1,5]){
  let before=conditions(n,1);assert.equal(before.rise,0);
  const stories=new Set([before.note]);
  for(let day=2;day<=110;day++){
   const age=conditions(n,day);stories.add(age.note);
   assert.deepEqual(age,conditions(n,day));
   for(const k of ['rise','lean','loss','sag'])assert(age[k]>=before[k]&&age[k]<=1);
   if(day<=100)assert(age.rise>before.rise);
   before=age
  }
  assert.equal(stories.size,5);assert.equal(before.rise,n===1?.74:.66);
  assert.equal(conditions(n,10000).rise,before.rise)
 }
});
test('drifting debris clears both souvenirs, the rescue box and adjacent objects',()=>{
 const p={};
 for(let i=0;i<2400;i++){
  const t=i/20,xs=[];
  for(let n=0;n<12;n++){
   channel(p,n,n*1.1605,t);
   assert(p.x>=-18&&p.x<18);xs.push(p.x);
   assert(Math.hypot(p.x+4.8,p.z+10.23)>2.22);
   assert(Math.hypot(p.x-3.2,p.z+9.92)>1.62);
   if(p.x>=-1.81&&p.x<=4.88){
    assert(p.z< -8.11&&p.z> -8.24);
    assert(Math.abs(p.yaw)<.217)
   }
  }
  xs.sort((a,b)=>a-b);xs.push(xs[0]+36);
  for(let j=1;j<=12;j++)assert(xs[j]-xs[j-1]>2.51)
 }
});
test('the two shoreline datums converge in a flood without adding the tide again',()=>{
 for(const n of [1,5])for(const day of [1,17,26,47,85,100]){
  const {rise}=conditions(n,day);
  for(let i=0;i<128;i++){
   const t=i*.4282;
   assert(surfaceLevel(rise,0,t)<.43);
   assert.equal(surfaceLevel(rise,1,t),surfaceLevel(0,1,t));
   let prev=surfaceLevel(rise,0,t);
   for(let j=1;j<=20;j++){
    const curr=surfaceLevel(rise,j/20,t);
    assert(curr>=prev&&curr<=1.109);prev=curr
   }
  }
 }
})
