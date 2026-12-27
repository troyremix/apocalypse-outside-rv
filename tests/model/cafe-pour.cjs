'use strict';
// Geometry and timing of the installed twin outlets. The volume curve is
// deterministic, even if pause, 20 Hz menus or high refresh skip an instant.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../../src/cabin/cafe-pour.js'),'utf8');
const {sample,done}=Function(src+';return cafePour')();
const {prepareBlend,restore,restoreReserve}=require('../../src/systems/drinks.mjs');
const approx=(a,b)=>assert(Math.abs(a-b)<1e-7,[a,b]);
for(const milk of [50,100,150]){
 for(const base of [3,5]){
  const s={day:1,hour:8,drinks:restore(null,8),reserve:restoreReserve(),bag:{energy:3}};
  const start=s.drinks.map(a=>a.ml);
  assert(prepareBlend(s,base,milk));
  assert.equal(start[4]-s.drinks[4].ml,milk);
  assert.equal(start[base]-s.drinks[base].ml,200-milk);
  assert.equal(s.bag.energy,2);assert(!prepareBlend(s,base,milk));
  assert.equal(s.bag.energy,2)
 }
 const stages=new Set(),marks=[0,0],end=sample(done,milk);
 let last=sample(0,milk),hits=0;
 for(let i=0;i<=4500;i++){
  const t=i/1000,p=sample(t,milk);
  stages.add(p.stage);assert(p.stage>=last.stage);
  assert(p.fraction>=last.fraction-1e-9&&p.fraction<=1);
  assert(p.pull>=last.pull&&p.pull<=1);
  assert(p.tail>=0&&p.tail<=p.front&&p.front<=p.depth);
  assert(p.height>=.027&&p.height<=.125);
  approx(.985+p.height+p.depth,p.white?1.156:1.162);
  if(p.front>p.tail){
   assert(p.radius>0&&p.radius<.006);assert(p.taper<=1&&p.taper>.65);marks[+p.white]++;
   assert.equal(p.pull,0)
  }
  if(!p.white)assert.equal(p.second,0);
  if(p.white&&p.second===0)approx(p.fraction*200,200-milk);
  if(p.drop>.001){assert(p.white);assert(p.dropY<=p.depth);assert.equal(p.pull,0)}
  if(p.age>=0&&last.age<0){hits++;assert(p.drop>.94);approx(sample(t-p.age,milk).height,.027+.098*.9979)}
  if(p.pull>0){assert(p.age>0);assert.equal(p.drop,0);assert.equal(p.fraction,1)}
  if(p.drop===1&&p.age<0&&t>=3.244)approx(p.dropY,.007+4.905*(t-3.244)**2);
  last=p
 }
 assert.deepEqual([...stages],[0,1,2,3,4]);assert.equal(hits,1);assert.equal(end.fraction,1);assert.equal(end.pull,1);
 assert(marks.every(n=>n>500));console.log(milk,'ml milk, visible jet ms',marks);
 for(const fps of [20,30,60,120,240]){
  const list=[];
  for(let i=0;i<Math.ceil(done*fps);i++){const p=sample(i/fps,milk);if(p.age>=0&&p.age<1/fps)list.push(p.stage)}
  assert.deepEqual(list,[2])
 }
}
console.log('PASS two outlets, flow, late milk bead and transfer')
