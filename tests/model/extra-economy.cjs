'use strict';
const fs=require('node:fs'),path=require('node:path');
const harness=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8').split('const report={};')[0]
 .replace('return { cabinRest','return { offers,discount,pantry,cabinRest');
const extra=String.raw`
const unchanged=(a,x)=>{
 const before=copy(g.s);assert.throws(()=>act(a,x));assert.deepEqual(g.s,before);
};
const model={offerPairs:0,mods:0,stocks:0};
for(const pc of [false,true]){
 fresh();if(pc)g.s.gear.push('computer');
 for(const [id,[size,price]] of Object.entries(g.offers)){
  const bag=copy(g.s.bag),cost=g.discount(price);
  act('stock',id);assert.deepEqual(g.s.bag,{...bag,[id]:bag[id]+size,cash:bag.cash-cost});
  act('sell',id);assert.deepEqual(g.s.bag,{...bag,cash:bag.cash-cost+Math.floor(.66*price)});
  assert(g.s.bag.cash<=bag.cash);roundtrip();model.offerPairs++;
 }
 g.s.bag.cash=0;for(const id of Object.keys(g.offers)){g.s.bag[id]=0;unchanged('stock',id);unchanged('sell',id)}
 for(const m of rvModsMod.rigCatalog){
  for(const method of ['craft','buy']){
   fresh();if(pc)g.s.gear.push('computer');
   for(const k of ['food','water','green','cash','steel','cloth','wire'])g.s.bag[k]=200;
   if(m.requires){unchanged('rig',method+':'+m.id);act('rig','craft:'+m.requires)}
   const heavy=['skyloft','rearveranda'].includes(m.id),parts={...m.parts};
   if(heavy){parts.steel+=9;parts.wire+=5;parts.cloth+=4}
   const before=copy(g.s.bag),expected=method==='craft'?parts:{cash:g.discount(m.cash+(heavy?108:0))};
   act('rig',method+':'+m.id);for(const [k,d] of Object.entries(expected))before[k]-=d;
   assert.deepEqual(g.s.bag,before);roundtrip();unchanged('rig','buy:'+m.id);unchanged('rig','craft:'+m.id);
   act('rig','toggle:'+m.id);roundtrip();assert(!rvModsMod.rigHas(g.s.rig,m.id));
   act('rig','toggle:'+m.id);roundtrip();assert(rvModsMod.rigHas(g.s.rig,m.id));
   assert.deepEqual(g.s.bag,before);model.mods++
  }
 }
 const rates={offers:g.offers,recipe:g.pantry.stew[1],discount:g.discount};
 for(const target of rvModsMod.stockTargets)for(const greens of [true,false])for(let food=0;food<=21;food++)for(let water=0;water<=11;water++){
  const bag={food,water,green:7,cash:200};
  const quote=rvModsMod.stockQuote(bag,target,greens,rates);
  const expected={food:Math.max(0,2*target-food),water:Math.max(0,target-water),green:greens?2:0};
  const price=Object.entries(expected).reduce((n,[k,q])=>n+Math.ceil(q*g.discount(g.offers[k][1])/g.offers[k][0]),0);
  assert.equal(quote.cash,price);for(const k of ['food','water','green'])assert.equal(quote.goods[k]||0,expected[k]);
  const trip={bag,rig:{equipped:1024}},receipt={target,greens,cash:price};
  if(!price)assert.throws(()=>rvModsMod.stockOrder(trip,receipt,rates));
  else{
   rvModsMod.stockOrder(trip,receipt,rates);
   assert.deepEqual(bag,{food:food+expected.food,water:water+expected.water,green:7+expected.green,cash:200-price});
  }
  model.stocks++
 }
}
fresh();act('build','bench');unchanged('build','bench');unchanged('buy','bench');act('claim',0);unchanged('claim',0);
g.s.quiet=true;for(let i=0;i<10;i++)act('gather',0);unchanged('gather',0);act('relief');unchanged('relief');roundtrip();
console.log('PASS',model,'milestone, duplicate craft, low power, single relief and reload');
`;
Function('require','__dirname',harness+extra)(require,__dirname);
