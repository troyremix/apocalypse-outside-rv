const test=require('node:test');
const assert=require('node:assert/strict');
const {drinks,spots,clock,restore,degrees,available,change}=require('../../src/systems/drinks.mjs');

function fresh(){
 return {day:1,hour:23,bag:{cash:70,water:6,energy:82},spirit:89,drinks:restore(null,23)}
}
function reject(s,...args){
 const before=structuredClone(s);
 assert.equal(change(s,...args),false);
 assert.deepEqual(s,before)
}
function reload(s){
 const saved=JSON.parse(JSON.stringify(s.drinks));
 s.drinks=restore(saved,clock(s));
 assert.deepEqual(s.drinks,saved)
}

test('old saves start with six full sealed drinks and no occupied desk spots',()=>{
 assert.equal(drinks.length,6);
 assert.equal(spots.length,3);
 assert.deepEqual(drinks.map(d=>d.ml),[550,1500,330,500,250,300]);
 assert.deepEqual(drinks.map(d=>!!d.can),[false,false,true,false,false,false]);
 const full=drinks.map(d=>({ml:d.ml,cap:'sealed',at:72,spot:0}));
 for(const old of [undefined,null,false,'invalid',{},[],[null],{0:{ml:0}}]){
  assert.deepEqual(restore(old,72),full)
 }
 for(const ml of [-1,551,50.5,'55',null,NaN,Infinity]){
  assert.deepEqual(restore([{ml,cap:'open',at:8,spot:1}],72),full)
 }
});

test('restore repairs individual fields, keeps valid neighbours and resolves duplicated spots in order',()=>{
 const saved=[
  {ml:12,cap:'sealed',at:0,spot:1,held:true},
  {ml:100,cap:'closed',at:9,spot:1},
  {ml:0,cap:'closed',at:73,spot:2},
  {ml:499,cap:'broken',at:-1,spot:'2'},
  {ml:250,cap:'sealed',at:1.5,spot:spots.length},
  {ml:300,cap:'open',spot:-1},
  {ml:5,spot:1}
 ];
 const before=structuredClone(saved),fixed=restore(saved,72);
 assert.deepEqual(saved,before);
 assert.deepEqual(fixed,[
  {ml:12,cap:'open',at:0,spot:1},
  {ml:100,cap:'closed',at:9,spot:0},
  {ml:0,cap:'open',at:72,spot:2},
  {ml:499,cap:'open',at:72,spot:0},
  {ml:250,cap:'sealed',at:72,spot:0},
  {ml:300,cap:'open',at:72,spot:0}
 ]);
 assert.deepEqual(restore(fixed,72),fixed)
});

test('only game hours warm drinks, including across midnight and a reload',()=>{
 const s=fresh(),temperatures=()=>drinks.map((_,i)=>degrees(s,i));
 const cold=drinks.map(d=>d.cold);
 assert.equal(clock(s),23);
 assert.deepEqual(temperatures(),cold);
 const before=structuredClone(s);
 assert.deepEqual(temperatures(),cold);
 assert.deepEqual(s,before);
 s.hour=22;
 assert.deepEqual(temperatures(),cold);
 s.day=2;s.hour=1;
 assert.equal(clock(s),25);
 assert.equal(degrees(s,0),19);
 assert.equal(degrees(s,1),16);
 const warm=temperatures();
 reload(s);
 assert.deepEqual(temperatures(),warm);
 s.day=12;
 assert.deepEqual(temperatures(),drinks.map(()=>23))
});

test('desk spots are exclusive, the tray is shared and returning a bottle frees its place',()=>{
 const s=fresh();
 for(const spot of [undefined,-1,1.5,'1',spots.length]){
  assert.equal(available(s,0,spot),false);
  reject(s,0,'place',spot)
 }
 for(const i of [-1,drinks.length])reject(s,i,'open');
 reject(s,0,'unknown');
 assert.equal(change(s,0,'place',1),true);
 assert.equal(change(s,1,'place',2),true);
 reload(s);
 assert.equal(available(s,0,1),true);
 assert.equal(available(s,1,1),false);
 reject(s,1,'place',1);
 reject(s,2,'place',2);
 assert.equal(change(s,0,'place',0),true);
 assert.equal(available(s,1,1),true);
 assert.equal(change(s,1,'place',1),true);
 assert.equal(change(s,2,'place',2),true);
 assert.deepEqual(s.drinks.map(a=>a.spot),[0,1,2,0,0,0])
});

for(const [i,d] of drinks.entries())test(d.label+' opens, drains once and needs an explicit paid exchange',()=>{
 const s=fresh(),act=action=>assert.equal(change(s,i,action),true);
 assert.ok(Number.isInteger(d.sip)&&d.sip>0&&d.sip<d.ml);
 assert.ok(Number.isInteger(d.cost)&&d.cost>0);
 assert.equal(change(s,i,'place',2),true);
 reject(s,i,'sip');reject(s,i,'close');reject(s,i,'exchange');
 act('open');reject(s,i,'open');
 assert.equal(s.spirit,89);
 assert.equal(s.drinks[i].ml,d.ml);
 act('sip');
 assert.equal(s.spirit,91);
 assert.equal(s.drinks[i].ml,d.ml-d.sip);
 if(d.can)reject(s,i,'close');
 else{
  act('close');
  reload(s);
  assert.equal(s.drinks[i].cap,'closed');
  reject(s,i,'sip');reject(s,i,'close');
  act('open')
 }
 reload(s);
 reject(s,i,'exchange');
 for(let left=d.ml-d.sip;left>0;left-=d.sip){
  act('sip');
  assert.equal(s.drinks[i].ml,Math.max(0,left-d.sip));
  assert.equal(s.spirit,91)
 }
 assert.deepEqual(s.bag,{cash:70,water:6,energy:82});
 s.day=2;s.hour=7;
 reload(s);
 assert.deepEqual(s.drinks[i],{ml:0,cap:'open',at:23,spot:2});
 for(const action of ['sip','open','close'])reject(s,i,action);
 s.bag.cash=d.cost-1;
 reject(s,i,'exchange');
 s.bag.cash=d.cost;
 act('exchange');
 assert.equal(s.bag.cash,0);
 assert.equal(s.spirit,91);
 assert.deepEqual(s.drinks[i],{ml:d.ml,cap:'sealed',at:31,spot:2});
 assert.equal(degrees(s,i),d.cold);
 assert.deepEqual(s.drinks.filter((_,k)=>k!==i),fresh().drinks.filter((_,k)=>k!==i));
 reload(s);
 s.bag.cash=70;
 reject(s,i,'exchange');
 s.spirit=99;
 act('open');act('sip');
 assert.equal(s.spirit,100)
});
