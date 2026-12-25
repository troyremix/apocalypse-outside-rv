'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {craftBay:bay}=require('../../src/systems/rv-mods.mjs');

test('the workshop keeps the selected arrangement through storage without granting a new room',()=>{
 for(const owned of [0,8191]){
  assert.equal(bay.restore(undefined,{owned}),0);
  assert.equal(bay.restore(0,{owned}),0);
  assert.throws(()=>bay.restore(1,{owned}))
 }
 for(const equipped of [0,128,8320]){
  const rig={owned:8320,equipped};
  for(const n of [0,1])assert.equal(bay.restore(n,rig),n);
  for(const n of [false,true,null,-1,.5,2,'0','1',[],{}])assert.throws(()=>bay.restore(n,rig))
 }
 assert.deepEqual(bay.layout(0),{bench:[-.105,-3.55],rack:[1.54,-3.55]});
 assert.deepEqual(bay.layout(1),{bench:[1.105,-3.55],rack:[-.54,-3.55]})
});

test('both arrangements admit a round trip through the loft opening and keep the old floor elsewhere',()=>{
 for(const side of [0,1]){
  for(const x of [-2.1,-.54,-.12,.269,.831,1.84])assert.equal(bay.walk(side,x,-1.13,x,-1.17),null);
  for(const x of [.27,.55,.83]){
   let p=[x,-1.13];
   for(let i=0;i<21;i++)p=bay.walk(side,...p,x,p[1]-.04);
   assert(p[1]<-1.73);
   for(let i=0;i<20;i++)p=bay.walk(side,...p,x,p[1]+.04);
   assert.equal(bay.walk(side,...p,x,-1.12),null)
  }
  assert.deepEqual(bay.walk(side,.27,-1.32,.25,-1.27),[.27,-1.27]);
  assert.deepEqual(bay.walk(side,.83,-1.48,.89,-1.52),[.83,-1.52]);
  assert.deepEqual(bay.walk(side,1,-1.74,.97,-1.68),[.97,-1.73])
 }
});

test('movement slides along each real front and a swap near the shallower rack clears the bench',()=>{
 for(const side of [0,1]){
  const {bench:[bx],rack:[rx]}=bay.layout(side);
  assert.deepEqual(bay.walk(side,bx,-2.98,bx,-3.06),[bx,-3]);
  assert.deepEqual(bay.walk(side,rx,-3,rx,-3.08),[rx,-3.05]);
  const edge=side?.125:.875,step=side?.04:-.04;
  assert.deepEqual(bay.walk(side,edge,-3.05,edge+step,-3.03),[edge,-3.03]);
  assert.deepEqual(bay.walk(side,edge,-3,edge+step,-3.04),[edge+step,-3]);
  assert.deepEqual(bay.walk(1-side,rx,-3.05,rx,-3.05),[rx,-3])
 }
});

test('diagonal approaches cannot enter a jamb or a padded work surface',()=>{
 for(const side of [0,1]){
  const {bench:[bx]}=bay.layout(side);
  function clear(x,z){
   return x>=-1.03&&x<=2.03&&(z<=-1.73||x>=.27&&x<=.83)&&
    z>=-3.05&&(z>=-3||Math.abs(x-bx)>=.98-1e-10)
  }
  for(const x of [-1.03,-.54,-.105,.124,.125,.126,.269,.27,.28,.55,.82,.83,.831,.874,.875,.876,1.54,2.03]){
   for(const z of [-3.05,-3.01,-3,-2.99,-1.74,-1.73,-1.72,-1.45,-1.14]){
    if(!clear(x,z))continue;
    for(const dx of [-.061,0,.061])for(const dz of [-.061,0,.061]){
     const q=bay.walk(side,x,z,x+dx,z+dz);
     if(!q){assert(z+dz>=-1.13);continue}
     assert(clear(...q));assert(Math.hypot(q[0]-x,q[1]-z)<=Math.hypot(dx,dz)+1e-8)
    }
   }
  }
 }
});
