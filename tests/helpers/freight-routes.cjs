'use strict';
// Same save, same order, actual transactions. Establish ONE primary
// requirement. Don't invent a ticket price for the remaining supplies.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
function model(){
 const folder=path.resolve(__dirname,'../model');
 const code=fs.readFileSync(path.join(folder,'routes.cjs'),'utf8').replace('process.argv[2]||','');
 return Function('require','__dirname','fs','path','assert',code.slice(code.indexOf('const dir='),code.indexOf('const report='))+
  '\nreturn {g,act,fresh,roundtrip,workshopMod}')(require,folder,fs,path,assert)
}
function initial(m,{from,to,stock,known,auto}){
 m.fresh(from);const s=m.g.s;
 Object.assign(s,{quiet:true,express:true,gear:auto?['bench']:[],visit:7});
 for(const p of s.places)p.marked=p.found=known;
 s.freight=known?7:0;
 Object.assign(s.bag,{cloth:0,steel:0,wire:0,energy:stock==='full'?82:0,fuel:stock==='empty'?0:5,cash:0});
 if(auto)m.act('ws_route',String(to+1));
 m.g.updateRoad();return structuredClone(m.g.s)
}
function run(m,base,to,need,method){
 const {g,act,workshopMod:{freight,crates}}=m;
 g.s=g.validateRoad(structuredClone(base));g.updateRoad();assert.deepEqual(g.s,base);
 const s=g.s,k=freight[to].key,cratesByKey=Object.fromEntries(crates);
 const steps=[],from=s.site;
 function record(verb,arg){
  act(verb,arg);steps.push([verb,arg]);
  assert(steps.length<60,'must be able to reach the order');m.roundtrip()
 }
 // roundtrip() changes identity. Always read the current bag and location.
 function power(n){if(g.s.bag.energy<n)record('power','')}
 function travel(i){
  if(g.s.bag.fuel<2){power(8);record('gather',3)}
  record('go',i)
 }
 if(method==='away')travel(to);
 while(g.s.bag[k]<need){
  if(method==='quick'){power(8);record('gather',to===2?1:0);continue}
  power(6);
  if(g.s.bag[k]>=need)break;
  record('cargo',{goods:{[k]:cratesByKey[k]},expedition:!g.s.places[g.s.site].found,localBox:true})
 }
 if(method==='away')travel(from);
 const r=g.s,count=v=>steps.filter(([verb])=>verb===v).length;
 assert.equal(r.site,from);assert(r.bag[k]>=need);
 return {method,hours:(r.day-base.day)*24+r.hour-base.hour,power:count('power'),flights:count('cargo'),fuel:base.bag.fuel-r.bag.fuel,legs:r.legs,used:base.bag.energy+36*count('power')-r.bag.energy,auto:r.works.trips,received:r.bag[k],bag:r.bag,steps}
}
function pairs(){
 const m=model(),all=[];
 for(const from of [0,1,2])for(const to of [0,1,2])if(from!==to)
 for(const need of [8,24])for(const stock of ['full','cold','empty'])for(const known of [false,true])for(const auto of [false,true]){
  const meta={from,to,need,stock,known,auto},start=initial(m,meta);
  const [quick,local,away]=['quick','local','away'].map(method=>run(m,start,to,need,method));
  all.push({...meta,quick,local,away})
 }
 return all
}
module.exports={model,initial,run,pairs};
if(require.main===module){
 const all=pairs();
 const result=all.map(row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,v?.steps?{...v,steps:undefined}:v])));
 if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(result));
 for(const need of [8,24])for(const stock of ['full','cold','empty']){
  const set=all.filter(s=>s.need===need&&s.stock===stock);
  const duration=set.map(s=>s.away.hours-Math.min(s.local.hours,s.quick.hours));
  console.log(need,stock,set.length,'away wins/ties',duration.filter(t=>t<0).length,duration.filter(t=>t===0).length,'hour range',Math.min(...duration),Math.max(...duration))
 }
}
