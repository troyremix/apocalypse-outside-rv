'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {cabinDay}=require('../../src/systems/day-plan.mjs');
const start={site:0,detour:0,day:1,hour:8,gear:[],places:[{}],agenda:{ate:false}};
const home=patch=>cabinDay({...start,...patch});
test('home and expedition are separate from goals and never write new progress',()=>{
 for(const key of ['found','marked','restored']){
  const s={...start,places:[{[key]:true}],rigGoal:'fairy'};
  assert.equal(home(s),null);s.dayView='home';const before=structuredClone(s);
  assert.equal(home(s).focus,0);assert.deepEqual(s,before)
 }
 for(const patch of [{site:1},{site:2},{detour:1},{dayView:'route'}])assert.equal(home(patch),null)
});
test('read the current table, date and local hour even when an alert is active',()=>{
 const box={boxedDish:'bun',day:2,boxedDay:1,event:{kind:'storm'}};
 for(let hour=0;hour<24;hour++){
  assert.equal(home({...box,hour}).breakfast,hour>=6&&hour<11);
  assert.equal(home({...box,hour,dish:'bun'}).focus,3);
  assert.equal(home({...box,hour,boxedDay:2}).breakfast,false)
 }
 assert.equal(home(box).focus,2);assert.equal(home({hour:18}).focus,3);
 assert.equal(home({gear:['light'],hour:23}).focus,4);
 assert.equal(home({hour:21,agenda:{ate:true}}).focus,2)
});
