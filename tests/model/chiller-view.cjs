'use strict';
// Verify the actual lens path against the swinging door, handle and magnets.
// The shape and hinge are expressed in metres in cabin/kitchen.js.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(path.join(__dirname,'../../src/cabin',n+'.js'),'utf8');
const chiller=read('chiller'),kitchen=read('kitchen');
const approach=Function(chiller.slice(chiller.indexOf(' function approach('),chiller.indexOf(' const view={}'))+';return approach')();
assert(kitchen.includes('door=group(decor,-(fx+.618),1.231,1.008,pi)'));
assert(kitchen.includes('box(door,-.618,0,0,1.219,1.311,.073'));
assert(kitchen.includes('cyl(door,-1.121,0,.114,.013,.682'));
const lens={},sweep=(x,z,angle)=>{
 const dx=x+1.913,dz=z-1.008,co=Math.cos(angle),si=Math.sin(angle);
 const u=dx*co-dz*si,v=dx*si+dz*co;
 const door=Math.hypot(Math.max(0,u-1.228,-u),Math.max(0,Math.abs(v)-.041));
 const handle=Math.hypot(Math.max(0,Math.abs(u-1.122)-.026),Math.max(0,Math.abs(v+.085)-.054));
 const magnets=Math.hypot(Math.max(0,Math.abs(u-.618)-.51),Math.max(0,Math.abs(v+.05)-.033));
 return Math.min(door,handle,magnets)
};
let min=5,original=5;
for(const aspect of [.32,390/844,.64,.74,1,1.08,1.25,1.6,16/9,844/390,21/9,32/9,4]){
 let last=4;
 for(let i=0;i<=3000;i++){
  const a=i/3000;
  approach(a,aspect,lens);
  assert(lens.distance<=last+1e-7&&lens.span>0&&lens.y>=1.46);
  const clearance=sweep(lens.x,1.128-lens.distance,a*1.64);
  min=Math.min(min,clearance);
  original=Math.min(original,sweep(-1.295,.168,a*1.64));
  last=lens.distance
 }
 assert.equal(lens.x,-1.295);assert.equal(lens.aim,lens.x);assert.equal(lens.span,Math.max(.38,.68/aspect));
 assert.equal(lens.distance,Math.max(.96,Math.min(1.64,1.04/aspect)))
}
assert.equal(original,0);assert(min>.22);
console.log('PASS minimum lens clearance',min,'m, old path',original)
