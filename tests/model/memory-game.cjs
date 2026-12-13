// Exhaustive input validation for the six-pair save, no clocks or browser needed.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=Function(fs.readFileSync(path.join(__dirname,'../..','src/systems/memory-game.js'),'utf8')+'\nreturn resumeCards;')();
const empty=read(null),keys=['snow','moon','rain','leaf','cup','peak'];
assert.deepEqual(empty,{order:[],solved:0,up:0});
for(const broken of [null,0,{},true,'x',[],keys,keys.concat(keys.slice(1),'X'),keys.concat(keys.slice(1),'__proto__'),Array(12).fill('cup'),Array(12),[...keys,...keys,...keys]])assert.deepEqual(read({order:broken,solved:4095,up:8}),empty);
const order=keys.concat(['leaf','moon','snow','peak','cup','rain']);
let valid=0;
for(let mask=0;mask<4096;mask++){
 const done=keys.filter(k=>order.every((n,i)=>n!==k||Boolean(mask&2**i)));
 const score=order.reduce((a,k,i)=>a+(done.includes(k)?2**i:0),0);
 for(let up=0;up<=12;up++){
  const o=read({order,solved:mask,up});
  assert.equal(o.solved,score);assert.equal(o.up,done.includes(order[up-1])?0:up);
  assert.notEqual(o.order,order);valid++;
 }
}
for(const n of [null,{},true,'1',-1,1.5,4096,1e7,NaN,Infinity]){
 const o=read({order,solved:n,up:n});assert.equal(o.solved,0);assert.equal(o.up,0);
}
console.log('Checked',valid,'mask/position states and rejected invalid card orders and invalid numeric fields.');
