const test=require('node:test');
const assert=require('node:assert/strict');
const {drinks,spots,COLD,clock,restore,degrees,advance,available,change,canCool,coolShelf,
 restoreBlend,blendPlan,prepareBlend,cupName,cupSips,sipCup,swapCup,
 RESERVE_WIDTH,restoreReserve,reserveTotal,reservePrice,stock,reserveCost,expandReserve}=require('../../src/systems/drinks.mjs');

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
function elapse(s,h){
 const start=clock(s);
 advance(s,h);
 assert.equal(clock(s),start);
 s.day+=Math.floor((s.hour+h)/24);s.hour=(s.hour+h)%24
}
function rejectCooling(s){
 const before=structuredClone(s);
 assert.equal(canCool(s),false);
 assert.equal(coolShelf(s),false);
 assert.deepEqual(s,before)
}

test('old saves start with six full sealed drinks and no occupied desk spots',()=>{
 assert.equal(drinks.length,6);
 assert.equal(spots.length,4);
 assert.equal(COLD,3);
 assert.equal(spots[COLD],'冰箱');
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

test('the shelf accepts all six drinks, preserves their contents and frees desk spots',()=>{
 const s=fresh();
 assert.ok(change(s,0,'place',1));
 for(const action of ['open','sip','close'])assert.ok(change(s,0,action));
 for(const action of ['open','sip'])assert.ok(change(s,2,action));
 const contents=()=>s.drinks.map(a=>[a.ml,a.cap]),before=contents();
 for(const i of drinks.keys()){
  assert.equal(available(s,i,COLD),true);
  assert.ok(change(s,i,'place',COLD))
 }
 reload(s);
 assert.ok(s.drinks.every(a=>a.spot===COLD));
 assert.deepEqual(contents(),before);
 assert.ok(change(s,2,'place',1));
 reject(s,0,'place',1);
 assert.equal(s.drinks[0].spot,COLD);
 assert.ok(change(s,0,'place',0));
 assert.deepEqual(contents(),before)
});

test('passive cooling crosses midnight, then warming resumes from the actual bottle temperature',()=>{
 const s=fresh();
 elapse(s,24);
 for(const i of [0,1]){
  assert.equal(degrees(s,i),23);
  assert.ok(change(s,i,'place',COLD));
  assert.equal(degrees(s,i),23)
 }
 elapse(s,2);
 assert.equal(s.hour,1);
 const small=degrees(s,0),large=degrees(s,1);
 assert.ok(small>4&&small<large&&large<23);
 assert.equal(degrees(s,2),23);
 reload(s);
 for(let n=0;n<10;n++){
  assert.ok(change(s,0,'place',0));
  assert.equal(degrees(s,0),small);
  assert.ok(change(s,0,'place',COLD))
 }
 assert.ok(change(s,0,'place',2));
 reload(s);
 assert.equal(degrees(s,0),small);
 elapse(s,2);
 assert.ok(degrees(s,0)>small&&degrees(s,0)<23);
 assert.ok(degrees(s,1)<large);
 elapse(s,24);
 assert.deepEqual([degrees(s,0),degrees(s,1)],[23,4]);
 assert.deepEqual(s.bag,fresh().bag)
});

test('quick cooling charges the whole shelf once, never the tray or an empty shelf',()=>{
 const s=fresh();
 rejectCooling(s);
 for(const i of [0,2,5])assert.ok(change(s,i,'place',COLD));
 s.bag.energy=0;
 rejectCooling(s);
 s.bag.energy=2;
 const before=structuredClone(s);
 assert.equal(canCool(s),true);
 assert.equal(coolShelf(s),true);
 assert.deepEqual(s.bag,{...before.bag,energy:1});
 assert.equal(clock(s),clock(before));
 assert.equal(s.spirit,before.spirit);
 for(const [i,a] of s.drinks.entries()){
  if(a.spot===COLD)assert.equal(degrees(s,i),4);
  else assert.deepEqual(a,before.drinks[i])
 }
 reload(s);
 rejectCooling(s)
});

test('an outage warms the shelf more slowly than the desk and cannot change past intervals',()=>{
 const s=fresh();
 s.bag.energy=1;
 for(const i of [0,3])assert.ok(change(s,i,'place',COLD));
 assert.ok(coolShelf(s));
 assert.equal(s.bag.energy,0);
 assert.ok(change(s,3,'place',1));
 assert.deepEqual([degrees(s,0),degrees(s,3)],[4,4]);
 elapse(s,2);
 const warm=degrees(s,0);
 assert.ok(warm>4&&warm<degrees(s,3));
 rejectCooling(s);
 reload(s);
 s.bag.energy=1;
 assert.equal(degrees(s,0),warm);
 elapse(s,2);
 const cooled=degrees(s,0);
 assert.ok(cooled<warm);
 assert.equal(s.bag.energy,1);
 s.bag.energy=0;
 assert.equal(degrees(s,0),cooled);
 elapse(s,48);
 assert.equal(degrees(s,0),23)
});

test('draining a chilled can returns its empty package to the tray and frees the shelf',()=>{
 const s=fresh();
 assert.ok(change(s,2,'place',COLD));
 assert.ok(change(s,2,'open'));
 for(let ml=drinks[2].ml;ml>0;ml-=drinks[2].sip)assert.ok(change(s,2,'sip'));
 reload(s);
 const a=s.drinks[2];
 assert.deepEqual([a.ml,a.cap,a.spot],[0,'open',0]);
 assert.equal(available(s,2,COLD),false);
 reject(s,2,'place',COLD);
 rejectCooling(s);
 assert.equal(s.bag.cash,70);
 assert.ok(change(s,2,'exchange'));
 assert.equal(s.drinks[2].spot,0);
 assert.equal(degrees(s,2),drinks[2].cold)
});

test('restore repairs an invalid shelf temperature or empty package in isolation',()=>{
 const s=fresh();
 assert.ok(change(s,1,'place',COLD));elapse(s,2);
 const valid=structuredClone(s.drinks[1]);
 for(const temp of [null,'4',3.9,23.1,NaN,Infinity]){
  const bad=structuredClone(s.drinks);
  bad[0]={ml:475,cap:'closed',at:clock(s),spot:COLD,temp};
  bad[2]={ml:0,cap:'open',at:clock(s),spot:COLD,temp:4};
  s.drinks=restore(bad,clock(s));
  assert.equal(degrees(s,0),drinks[0].cold);
  assert.equal(s.drinks[0].spot,COLD);
  assert.equal(s.drinks[2].spot,0);
  assert.deepEqual(s.drinks[1],valid);
  reload(s)
 }
});

function refuse(s,fn,...args){
 const before=structuredClone(s);
 assert.equal(fn(s,...args),false);
 assert.deepEqual(s,before)
}

test('legacy trips get one empty row and bad counts cannot overflow the drawer',()=>{
 assert.equal(RESERVE_WIDTH,12);
 const empty={rows:1,counts:[0,0,0,0,0,0]};
 for(const raw of [undefined,null,false,{},[],{rows:9,counts:'abcdef'},{rows:'2',counts:[-1,13,'3',null,NaN,.25]}]){
  assert.deepEqual(restoreReserve(raw),empty)
 }
 const old={rows:2,counts:[7,null,25,8,10,2,1]},before=structuredClone(old);
 const repaired=restoreReserve(old);
 assert.deepEqual(repaired,{rows:2,counts:[7,0,0,8,9,0]});
 assert.deepEqual(restoreReserve(repaired),repaired);
 assert.deepEqual(old,before);
 assert.equal(reserveTotal(fresh()),0)
});

test('single packs, six-packs and mixed cases debit only their listed price and share capacity',()=>{
 const s=fresh(),before=structuredClone(s);
 for(const [i,d] of drinks.entries()){
  assert.equal(reservePrice(i,1),d.cost);
  assert.equal(reservePrice(i,6),5*d.cost)
 }
 assert.equal(reservePrice(-1,6),18);
 assert.ok(stock(s,-1,6));
 assert.deepEqual(s.reserve,{rows:1,counts:[1,1,1,1,1,1]});
 assert.ok(stock(s,2,6));
 assert.deepEqual(s.reserve.counts,[1,1,7,1,1,1]);
 assert.equal(reserveTotal(s),12);
 assert.deepEqual(s,{...before,bag:{...before.bag,cash:32},reserve:s.reserve});
 refuse(s,stock,0,1);
 refuse(s,stock,-1,6);
 assert.deepEqual(restoreReserve(JSON.parse(JSON.stringify(s.reserve))),s.reserve)
});

test('invalid purchases, incomplete funds or a partial row never consume tickets',()=>{
 const s=fresh();
 for(const [i,n] of [[-2,6],[-1,1],[6,1],[2.5,1],['2',1],['length',6],[null,1],[2,'6'],[1,0],[1,-1],[3,undefined],[3,2],[4,NaN]]){
  assert.equal(reservePrice(i,n),null);refuse(s,stock,i,n)
 }
 s.bag.cash=17;
 refuse(s,stock,-1,6);
 refuse(s,stock,5,6);
 assert.ok(stock(s,0,6));assert.ok(stock(s,0,1));
 assert.equal(s.bag.cash,5);assert.equal(reserveTotal(s),7);
 s.bag.cash=70;refuse(s,stock,0,6);refuse(s,stock,-1,6);
 s.bag.cash=1;refuse(s,stock,0,1)
});

test('two upgrades check every material, preserve stock and stop at 36 packages',()=>{
 const s=fresh();
 Object.assign(s.bag,{steel:5,cloth:0,wire:0,cash:60,energy:0});
 assert.deepEqual(reserveCost(s),{steel:2,cloth:1});
 refuse(s,expandReserve);
 s.bag.cloth=3;
 for(let rows=1;rows<=3;rows++){
  assert.ok(stock(s,0,6));assert.ok(stock(s,0,6));
  assert.equal(reserveTotal(s),12*rows);
  refuse(s,stock,0,1);
  if(rows===2){
   assert.deepEqual(reserveCost(s),{steel:3,cloth:2,wire:1});
   refuse(s,expandReserve);s.bag.wire=1
  }
  if(rows<3)assert.ok(expandReserve(s))
 }
 assert.equal(reserveCost(s),null);refuse(s,expandReserve);
 assert.deepEqual(s.bag,{steel:0,cloth:0,wire:0,cash:0,energy:0,water:6});
 assert.deepEqual(s.reserve,{rows:3,counts:[36,0,0,0,0,0]});
 assert.equal(clock(s),23)
});

test('empty packages draw a single matching room-temperature spare, even with no tickets or power',()=>{
 const s=fresh();
 s.bag.cash=8;s.bag.energy=0;
 assert.ok(stock(s,2,1));assert.ok(stock(s,3,1));
 assert.ok(change(s,2,'place',1));assert.ok(change(s,2,'open'));
 reject(s,2,'exchange');
 for(let i=0;i<6;i++)assert.ok(change(s,2,'sip'));
 assert.equal(reserveTotal(s),2);
 elapse(s,4);reload(s);
 s.reserve=restoreReserve(JSON.parse(JSON.stringify(s.reserve)));
 reject(s,'2','exchange');
 assert.ok(change(s,2,'exchange'));
 assert.deepEqual(s.drinks[2],{ml:330,cap:'sealed',at:27,spot:1,temp:23});
 assert.deepEqual(s.reserve.counts,[0,0,0,1,0,0]);
 reject(s,2,'exchange');
 assert.equal(s.bag.cash,0);assert.equal(s.bag.energy,0);
 assert.ok(change(s,2,'place',COLD));
 rejectCooling(s);elapse(s,2);assert.equal(degrees(s,2),23);
 s.bag.energy=1;assert.ok(coolShelf(s));assert.equal(degrees(s,2),4);
 assert.ok(change(s,2,'open'));
 for(let i=0;i<6;i++)assert.ok(change(s,2,'sip'));
 reject(s,2,'exchange');
 s.bag.cash=4;assert.ok(change(s,2,'exchange'));
 assert.equal(s.bag.cash,0);assert.equal(degrees(s,2),drinks[2].cold);
 assert.deepEqual(s.reserve.counts,[0,0,0,1,0,0])
});

function cafe(){
 return {...fresh(),drink:'咖啡',sips:2,hunger:83,reserve:restoreReserve(),blend:null}
}

test('legacy and malformed blends leave the regular drink and its fill level untouched',()=>{
 const s=cafe(),raw={base:5,milk:50,sips:2,served:false};
 for(const bad of [undefined,null,false,{},[],{...raw,base:4},{...raw,milk:'50'},
  {...raw,sips:-1},{...raw,sips:1.5},{...raw,sips:5},{...raw,served:1}]){
  assert.equal(restoreBlend(bad),null)
 }
 assert.deepEqual(restoreBlend({...raw,extra:true}),raw);
 assert.deepEqual([cupName(s),cupSips(s)],['咖啡',2]);
 refuse(s,swapCup);
 assert.ok(sipCup(s));assert.ok(sipCup(s));refuse(s,sipCup);
 assert.deepEqual(s,{...cafe(),sips:4})
});

test('each 200 ml recipe leaves sealed leftovers and awards only the first sip',()=>{
 for(const base of [3,5])for(const milk of [50,100,150]){
  const s=cafe(),before=structuredClone(s),spirit=(200-milk)/25,hunger=milk/25;
  assert.deepEqual(blendPlan(s,base,milk),{ok:true,reason:'',missing:-1,parts:[
   {i:base,ml:200-milk,stock:false},{i:4,ml:milk,stock:false}
  ],spirit,hunger});
  assert.deepEqual(s,before);
  assert.ok(prepareBlend(s,base,milk));
  assert.deepEqual(s.bag,{...before.bag,energy:81});
  assert.equal(clock(s),23);
  assert.deepEqual(s.blend,{base,milk,sips:0,served:true});
  assert.equal(cupName(s),base===3?'春涧奶绿':'热拿铁');
  for(const i of drinks.keys()){
   const used=i===base?200-milk:i===4?milk:0;
   assert.deepEqual(s.drinks[i],{...before.drinks[i],ml:drinks[i].ml-used,cap:used?'closed':'sealed'})
  }
  assert.deepEqual([s.spirit,s.hunger],[89,83]);
  for(let j=1;j<=4;j++){
   refuse(s,prepareBlend,base,milk);
   assert.ok(sipCup(s));assert.equal(cupSips(s),j);
   assert.deepEqual([s.spirit,s.hunger],[89+spirit,83+hunger]);
   s.blend=restoreBlend(JSON.parse(JSON.stringify(s.blend)))
  }
  refuse(s,sipCup);
  assert.ok(swapCup(s));assert.equal(s.blend,null);
  assert.deepEqual([cupName(s),cupSips(s)],['咖啡',2])
 }
});

test('a parked blend survives reload independently and can be remade only when empty',()=>{
 const s=cafe();
 s.spirit=s.hunger=99;
 assert.ok(prepareBlend(s,5,100));assert.ok(sipCup(s));
 assert.deepEqual([s.spirit,s.hunger],[100,100]);
 assert.ok(swapCup(s));assert.ok(sipCup(s));
 assert.deepEqual([cupName(s),cupSips(s)],['咖啡',3]);
 refuse(s,prepareBlend,3,50);
 s.blend=restoreBlend(JSON.parse(JSON.stringify(s.blend)));
 assert.ok(swapCup(s));assert.deepEqual([cupName(s),cupSips(s)],['热拿铁',1]);
 s.spirit=s.hunger=75;
 for(let i=0;i<3;i++)assert.ok(sipCup(s));
 assert.deepEqual([s.spirit,s.hunger],[75,75]);
 assert.ok(prepareBlend(s,3,100));
 assert.deepEqual([cupName(s),cupSips(s),s.sips],['春涧奶绿',0,3])
});

test('insufficient power, invalid ratios and ingredient shortages never consume stock or cash',()=>{
 const s=cafe();
 for(const args of [[5,0],[5,200],[3,'50'],['3',50],[4,50],[5,NaN]])refuse(s,prepareBlend,...args);
 s.bag.energy=0;refuse(s,prepareBlend,3,50);
 s.bag.energy=1;
 s.drinks[3].ml=45;s.drinks[4].ml=0;
 assert.equal(blendPlan(s,3,100).missing,3);
 assert.ok(stock(s,3,1));assert.equal(blendPlan(s,3,100).missing,4);
 refuse(s,prepareBlend,3,100);
 assert.ok(stock(s,4,1));s.bag.cash=0;
 assert.ok(blendPlan(s,3,100).parts.every(p=>p.stock));
 assert.ok(prepareBlend(s,3,100));
 assert.deepEqual([s.drinks[3].ml,s.drinks[4].ml],[445,150]);
 assert.deepEqual([reserveTotal(s),s.bag.energy,s.bag.cash],[0,0,0])
});

test('pouring keeps the active temperature and position, replaces only the shortfall and clears empties',()=>{
 const s=cafe();
 assert.ok(change(s,5,'place',COLD));assert.ok(change(s,4,'place',1));
 assert.ok(coolShelf(s));assert.ok(stock(s,4,1));assert.ok(stock(s,5,1));
 s.drinks[4].ml=100;s.drinks[5].ml=125;
 assert.ok(prepareBlend(s,5,100));reload(s);
 assert.deepEqual([s.drinks[4].ml,s.drinks[4].cap,s.drinks[4].spot],[0,'open',0]);
 assert.deepEqual([s.drinks[5].ml,degrees(s,5),s.drinks[5].spot],[25,4,COLD]);
 assert.equal(reserveTotal(s),2);
 for(let j=0;j<4;j++)assert.ok(sipCup(s));
 elapse(s,2);assert.ok(prepareBlend(s,5,100));reload(s);
 assert.deepEqual(s.drinks[5],{ml:225,cap:'closed',spot:COLD,temp:23,at:25});
 assert.equal(reserveTotal(s),0);elapse(s,2);
 assert.ok(degrees(s,5)<23);assert.equal(degrees(s,4),23)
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
