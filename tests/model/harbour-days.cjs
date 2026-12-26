'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {pier:{harbour,cargo,outerBerth,hoist,bollard,tiers,tierHeight,shelfY}}=require('../../src/systems/day-plan.mjs');
test('Northport loses working lights in order and reconstructs a return visit without drift',()=>{
 const a=harbour(7);let prev=harbour(1);
 assert.equal(prev.rust,0);assert.equal(harbour(4).cranes[0].search,false);assert.equal(harbour(10).cranes[0].red,false);
 assert(harbour(14).cranes[1].lamp);assert(!harbour(15).cranes[1].lamp);
 for(let day=2;day<=104;day++){
  const now=harbour(day);
  for(const key of ['rust','outage'])assert(prev[key]<=now[key]&&now[key]<=1.000001);
  now.cranes.forEach((v,j)=>{
   assert(v.drop>=prev.cranes[j].drop&&v.angle<=prev.cranes[j].angle&&Math.abs(v.roll)<.43);
   assert(['search','lamp','red'].every(k=>!v[k]||prev.cranes[j][k]));
   assert(v.tear>=0&&v.tear<=1)
  });
  for(let i=0;i<8;i++){
   const lift=outerBerth(day,i);assert.equal(lift.light,day<6+i*7);
   assert(lift.drop>=outerBerth(day-1,i).drop&&Math.abs(lift.angle)<.38)
  }
  prev=now
 }
 assert.deepEqual(harbour(100).cranes,harbour(999999).cranes);
 assert.deepEqual(harbour(0).cranes,harbour(1).cranes);
 assert.deepEqual(harbour(7),a)
});
test('the west hook descends outboard of the tug lane and stays submerged past day 18',()=>{
 const {pivot,deck,reach,axle,rope}=hoist;
 for(let day=1;day<=100;day++){
  const {roll:r,drop,angle:a}=harbour(day).cranes[0];
  const x=-9+Math.cos(.32)*(pivot*Math.cos(r)-deck*Math.sin(r)+reach*Math.cos(a)-axle*Math.sin(a));
  const y=-5-drop+pivot*Math.sin(r)+deck*Math.cos(r)+reach*Math.sin(a)+axle*Math.cos(a)-rope;
  if(day===1)assert(y>3.5);
  if(y<3)assert(x< -2.56);
  if(day>=18)assert(y+.26< -1.46)
 }
});
test('contact between tiers, room between stacks and independent mooring posts over 100 days',()=>{
 const posts=[1,-1].map(bollard);
 for(let day=1;day<=100;day++){
  let edge=-Infinity;
  for(const i of [-4,-3,-2,-1,1,2,3,4]){
   const a=cargo(day,i),x=5.4*i+a.offset,c=Math.cos(a.roll),s=Math.sin(a.roll),height=tiers(i)*tierHeight;
   const lo=x-2.65*c-Math.max(0,s)*height,hi=x+2.65*c-Math.min(0,s)*height;
   assert(lo>edge,'latch at '+i+' day '+day);edge=hi;
   assert(i<0?hi< -2.2:lo>2.2);
   for(const post of posts){
    assert(Math.abs(x-post.x)>3||-16+.96+Math.max(0,Math.sin(a.pitch))*(height+Math.abs(s)*2.65)<post.z-.29)
   }
   assert.equal(shelfY(0),tierHeight/2);
   for(let j=1;j<tiers(i);j++)assert(Math.abs(shelfY(j)-shelfY(j-1)-tierHeight)<1e-12)
  }
 }
})
