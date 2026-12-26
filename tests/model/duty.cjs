'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{model}=require('../helpers/freight-routes.cjs');
const kinds=['storm','ash','virus','horde','radiation','ice','flood','infection'];
test('three independent stations each stop after eight, replay for free, then run only requested rounds',()=>{
 const {g,act,fresh,roundtrip}=model();
 for(let i=0;i<3;i++){
  fresh(i);const here=()=>g.s.places[i],others=()=>g.s.places.filter((_,n)=>n!==i);
  assert.throws(()=>act('nextRound'));assert.throws(()=>act('warn','__proto__'));
  for(const kind of kinds){
   act('warn',kind);assert.throws(()=>act('nextRound'));assert.throws(()=>act('respond',''));
   act('respond','wait');roundtrip()
  }
  const paid=structuredClone(here()),rep=g.s.bag.rep;assert.equal(rep,8);
  assert.deepEqual([paid.salvage,...paid.backlog],kinds);assert.deepEqual(paid.duty,[]);
  for(let round=0;round<2;round++){
   for(let n=0;n<20;n++){act('power');assert(!g.s.event)}
   act('quiet');act('quiet');for(let n=0;n<8;n++)act('power');
   assert(!g.s.event);roundtrip();act('nextRound');roundtrip();
   const sequence=[...here().duty];assert.deepEqual(new Set(sequence),new Set(kinds));
   for(const [index,kind] of sequence.entries()){
    assert.throws(()=>act('nextRound'));
    const s=structuredClone(g.s);act('warn',kind);assert(!g.s.event.renewed);roundtrip();act('respond','wait');roundtrip();
    assert.deepEqual(g.s,s);
    for(let j=1;j<=6;j++){act('power');if(g.s.event){assert(j>=(index?4:3));break}}
    assert.deepEqual(g.s.event,{kind,renewed:true});roundtrip();
    const cash=g.s.bag.cash,turn=g.s.turn;act('respond','wait');roundtrip();
    assert.equal(g.s.bag.cash,cash+6);assert.equal(g.s.bag.rep,rep);assert.equal(g.s.turn,turn+1);
    assert.deepEqual(here().duty,sequence.slice(index+1));assert.deepEqual(here().settled,kinds);
    assert.deepEqual([here().salvage,...here().backlog],kinds);
    assert(others().every(p=>!p.duty.length&&!p.settled.length))
   }
  }
 }
});
test('regional service survives a return drive, legacy saves and paused monitoring',()=>{
 const {g,act,fresh,roundtrip}=model();fresh();
 g.s.places[0].settled=[...kinds];g.s.gear=['engine'];
 act('nextRound');act('quiet');const original=[...g.s.places[0].duty];
 act('go',1);for(let i=0;i<12;i++)act('power');assert(!g.s.event);
 act('go',0);roundtrip();assert.deepEqual(g.s.places[0].duty,original);act('quiet');
 for(let i=0;i<3;i++)act('power');assert.equal(g.s.event.kind,original[0]);roundtrip();
 const old=structuredClone(g.s);delete old.places[0].duty;
 assert.throws(()=>g.validateRoad(old));delete old.event.renewed;
 const legacy=g.validateRoad(old);assert.deepEqual(legacy.places[0].duty,[]);g.s=legacy;
 const start=g.s.turn;act('respond','wait');assert.equal(g.s.turn,start);
 for(const duty of ['bad',[false],['storm','storm'],['random']]){
  const invalid=structuredClone(g.s);invalid.places[0].duty=duty;assert.throws(()=>g.validateRoad(invalid))
 }
});
test('powered USB ports only settle explicitly or in the action transaction',()=>{
 const {g,act,fresh,roundtrip}=model();fresh();act('usb','buy:mini');act('usb','link:0:mac:soft');
 g.s.gear=['books','radio','quilt'];const base=structuredClone(g.s);
 for(let i=0;i<12;i++){act('read');act('music');act('style',String(i%3));roundtrip()}
 assert.deepEqual(g.s.bag,base.bag);assert.deepEqual(g.s.usb,base.usb);
 assert.equal(g.s.turn,0);assert.equal(g.s.hour,8);assert(!g.s.event);
 act('usb','boost');roundtrip();assert.equal(g.s.usb.battery.mac,21);assert.equal(g.s.bag.energy,81);assert.equal(g.s.turn,0);
 act('power');roundtrip();assert(g.s.usb.battery.mac>21);assert.equal(g.s.hour,10)
});
