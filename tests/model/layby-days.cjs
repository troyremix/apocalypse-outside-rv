'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {conditions,surfaceLevel,channel,lifeline,landingRise}=require('../../src/systems/layby-days.mjs');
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
test('snowbanks deepen once per calendar day and a buried plough never resets',()=>{
 for(const n of [2,4]){
  let prev=conditions(n,1);
  const story=new Set([prev.note]);
  assert.equal(prev.snow,0);assert.equal(prev.rime,0);
  for(let d=2;d<=103;d++){
   const next=conditions(n,d);
   story.add(next.note);assert.deepEqual(conditions(n,d),next);
   if(d<=100)assert(next.snow>prev.snow);
   for(const k of n===2?['post','snow','rime']:['split','snow','rime','iceLock']){
    assert(next[k]>=prev[k]&&next[k]<=1+1e-9,k+' on day '+d)
   }
   prev=next
  }
  assert.equal(story.size,5);
  const aged=conditions(n,100000);
  for(const k of ['rime','snow',n===2?'post':'split'])assert(Math.abs(aged[k]-1)<1e-9)
 }
});
test('both halves meet through day 31, then part irreversibly, clear of the abutments',()=>{
 let gap=0;
 for(let d=1;d<=100;d++){
  const {pitch,stretch,broken,iceLock}=conditions(4,d);
  assert.equal(iceLock===1,d>=27);
  assert.equal(broken,d>=32);
  const opening=12.66*(1-Math.cos(pitch)*stretch);
  assert(Math.sin(pitch)*6.33<5.58);
  assert(pitch<Math.PI/2);
  if(!broken)assert(Math.abs(opening)<1e-8);
  else{
   assert(opening>1&&opening>=gap&&opening<6.52);
   if(d<=91)assert(opening>gap);
   gap=opening
  }
 }
 assert(gap>6.34)
});
test('rain enters both parking areas by day, including dates skipped on the road',()=>{
 for(const n of [3,6]){
  const keys=n===3?['tear','sink','damp']:['sag','lean','fall','damp'];
  let last=conditions(n,1);
  const notes=new Set([last.note]);
  for(const k of keys)assert.equal(last[k],0);
  for(let day=2;day<=114;day++){
   const age=conditions(n,day);notes.add(age.note);
   for(const k of keys)assert(age[k]>=last[k]&&age[k]<=1.000001,k+' at '+day);
   if(day<=100)assert(age.damp>last.damp);
   if(n===6)assert.equal(age.fall>.7,day>=29);
   last=age
  }
  assert.equal(notes.size,5);
  for(const k of keys)assert(Math.abs(conditions(n,50000)[k]-1)<1e-9)
 }
});
test('drifting debris clears both souvenirs, the rescue box and adjacent objects',()=>{
 const p={},l={};
 for(const side of [1,-1])for(let i=0;i<2400;i++){
  const t=i/20,xs=[];
  for(let n=0;n<12;n++){
   channel(p,n,n*1.1605,t,side);
   assert(p.x>=-18&&p.x<18);xs.push(p.x);
   assert(Math.hypot(p.x+4.8,p.z+10.23)>2.22);
   assert(Math.hypot(p.x-3.2,p.z+9.92)>1.62);
   if(p.x*side>=1.59&&p.x*side<=4.97){
    assert(p.z< -6.28&&p.z> -6.52);
    assert(Math.abs(p.yaw)<.174)
   }
   if(p.x*side< -1.45)assert(p.z> -4.45);
   for(let j=0;j<=20;j++){
    lifeline(l,side,t,Math.max(0,1-j*.1),Math.max(0,j*.1-1));
    assert(Math.hypot(p.x-l.x,p.z-l.z)>1.64)
   }
  }
  xs.sort((a,b)=>a-b);xs.push(xs[0]+36);
  for(let j=1;j<=12;j++)assert(xs[j]-xs[j-1]>2.51)
 }
});
test('the gangway leaves its blocks once, follows the surge and lands on the same blocks',()=>{
 let prev=0;
 for(let i=-1350;i<=1350;i++){
  const sea=i/1000,rise=landingRise(sea);
  assert(rise>=prev);
  if(sea<=-.946)assert.equal(rise,0);
  if(sea>=-.826)assert(Math.abs(rise-.646-sea-.3)<1e-6);
  assert(rise-.646-sea>.26);
  prev=rise
 }
 assert.equal(landingRise(-1.31),0)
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
