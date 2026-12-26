'use strict';
const play=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {model,initial,run}=require('../helpers/freight-routes.cjs');
play(async h=>{
 const {load,open,close,read,act,out,snap}=h,flight=require('../helpers/freight-flight.cjs')(h);
 const m=model(),evidence=[];
 for(const [need,stock] of [[8,'full'],[24,'cold'],[8,'empty']]){
  const seed=initial(m,{from:0,to:2,need,known:false,auto:false,stock});
  seed.prologue=true;
  let ref;
  for(const method of ['local','away','quick']){
   const expected=run(m,seed,2,need,method);
   await load(seed);const start=await read();
   if(!ref)ref=start;else assert.deepEqual(start,ref);
   assert.deepEqual(start.bag,seed.bag);
   for(const [verb,arg] of expected.steps){
    if(verb==='power')await flight.charge();
    if(verb==='gather'){await open('map');await act(verb,String(arg));await close()}
    if(verb==='go')await flight.go(arg);
    if(verb==='cargo')await flight.take(...['local',arg.expedition?'quest':'','wire'].filter(Boolean))
   }
   const end=await read();assert.equal(end.site,start.site);
   assert.equal((end.day-start.day)*24+end.hour-start.hour,expected.hours);
   assert.deepEqual(end.bag,expected.bag);assert.equal(end.legs,expected.legs);
   await open('map');await snap([need,stock,method].join('-'));await close();
   evidence.push({need,stock,method,start:start.bag,end:end.bag,hours:expected.hours,charge:expected.power,flights:expected.flights,used:expected.used,legs:expected.legs});
   fs.writeFileSync(path.join(out,'flight-runs.json'),JSON.stringify(evidence,null,2));
   console.log('MATCH',need,stock,method,'h',expected.hours,'energy',expected.used,'charge',expected.power,'wire',end.bag.wire,'fuel',end.bag.fuel)
  }
 }
}).catch(e=>{console.error(e);process.exitCode=1});
