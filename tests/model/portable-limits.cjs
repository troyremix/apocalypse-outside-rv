'use strict';
// Read production source only. All fixtures and storage are local to this process.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const read=f=>fs.readFileSync(path.join(root,'src',f+'.js'),'utf8');
function part(f,start,end){
 const src=read(f),a=src.indexOf(start),b=src.indexOf(end,a+1);
 assert(a>=0&&b>a,'source boundary: '+f+' / '+start);return src.slice(a,b)
}
const modules={sideStoriesMod:'side-stories',narrativeMod:'narrative',rvModsMod:'rv-mods',
 memoryGameMod:'memory-game',settlementsMod:'settlements',chargingMod:'charging',
 dayPlanMod:'day-plan',workshopMod:'workshop',drinkMod:'drinks'};
const libs=Object.values(modules).map(n=>require(path.join(root,'src/systems',n+'.mjs')));
const code=[
 'const clamp=(n,l,h)=>Math.max(l,Math.min(h,n)),noop=()=>{};',
 'const flight={active:false},tour={active:false},coveView={originalShade:false},refreshRoad=noop;',
 'const player="desk",snowBay={serving:false},terrace={serving:false},atFront=()=>false;',
 'const body={classList:{add:noop,remove:noop}},cue=noop,ui=noop,msg=noop;',
 read('travel/roadside-stops'),
 ...['side-stories','narrative','rv-mods','memory-game','settlements','charging','day-plan','storm-watch','survival'].map(f=>read('systems/'+f)),
 part('systems/workshop','function newWorks()','function worksBin('),
 part('ui/journal','function syncRoadAgenda()','function refreshRoad('),
 part('ui/journal','function restoreRoadFields(','function roadAction('),
 part('cabin/interactions','const leftInCup=','function animateCup('),
 'slotKey="synthetic-only";activeTrip=1;',
 'return {newRoad,validateRoad,watchRun,coveRoutes,coveWork,sip,saveRoad,loadRoad,',
 ' get s(){return S},set s(s){S=s},edit:(act,arg="")=>applyRoadEdit(()=>transact(act,arg))};'
].join('\n');
const make=Function('localStorage',...Object.keys(modules),code);
const MAX=100000000,results=[];
const via=(action,arg)=>g=>g.edit(action,arg);
const named=(s,field)=>field.split('.').reduce((v,k)=>v?.[k],s);
function run(id,prepare,doIt,fields,expected){
 const io={text:null,writes:0,getItem(key){assert.equal(key,'synthetic-only');return this.text},
  setItem(key,value){assert.equal(key,'synthetic-only');this.text=value;this.writes++}};
 const g=make(io,...libs),base=g.newRoad();
 base.quiet=true;prepare(base,g);
 g.s=g.validateRoad(structuredClone(base));assert(g.saveRoad());
 const parse=()=>JSON.parse(io.text),raw=io.text,before=parse();
 assert.deepEqual(g.validateRoad(before),before,id+' initial validation');
 // Enter exactly the synthetic body as the real reader does; leave no state
 // from normalization in memory that differs from the serialized baseline.
 g.s=g.loadRoad(raw);assert.deepEqual(g.s,before,id+' initial read');
 io.writes=0;
 let reply,err='';
 try{reply=doIt(g)}catch(e){if(e.constructor!==Error)throw e;err=e.message}
 const after=parse(),written=io.writes;
 let reason='';
 try{g.validateRoad(after)}catch(e){if(e.constructor!==Error)throw e;reason=e.message}
 const reread=g.loadRoad(io.text);
 assert.equal(reread===null,!!reason,id+' reader and validator must agree');
 const result=reason?'invalid':written?'readable':'blocked';
 if(result==='blocked'){
  assert.equal(io.text,raw);assert.deepEqual(g.s,before,id+' failed rollback');
  assert(err||reply===false||reply?.ok===false||reply?.error,id+' unexpectedly did nothing')
 }else{
  assert(!err,id+' unexpected action error: '+err);
  assert.equal(written,1,id+' writes');assert.deepEqual(after,g.s,id+' saved body');
  if(result==='readable')assert.deepEqual(reread,after,id+' round trip')
 }
 if(expected)assert.equal(result,expected,id);
 const changes=Object.fromEntries(fields.map(k=>[k,[named(before,k),named(after,k)]]));
 results.push({id,result,written,changes,notice:reason||err||reply?.error||''});
 return {result,after}
}
// Each component of each reward gets an exact-limit control and a one-unit
// overflow case. The two endings must be checked separately from step 3.
const catalog=make({},...libs).coveRoutes;
for(const site of [1,2]){
 const route=catalog[site];
 for(let idx=0;idx<=3;idx++){
  const final=idx===3,verb=final?'final':'catch',award=final?{cash:18,rep:2}:route.items[idx][3];
  for(const [field,add] of Object.entries(award))for(const extra of [0,1]){
   const flag='cove.'+(final?route.end:route.task);
   const r=run([route.title,final?'终章':route.items[idx][0],field,extra?'超一':'刚好'].join('/'),s=>{
    s.site=site;s.visit|=1<<site;Object.assign(s.places[site],{marked:true,found:true,restored:true});
    s.cove[route.art]=true;s.cove[route.task]=final?7:(1<<idx)-1;
    s.bag[field]=MAX-add+extra
   },g=>g.coveWork(verb,idx),['bag.'+field,flag],extra?'blocked':'readable');
   if(!extra){
    assert.equal(r.after.bag[field],MAX);
    assert.equal(named(r.after,flag),final?true:(1<<(idx+1))-1)
   }
  }
 }
}
// The last paid action enters the boundary from a validated synthetic state.
const last=run('手摇发电进入上限',s=>{s.turn=MAX-1},via('power'),['turn','stamp'],'readable');
assert.equal(last.after.turn,MAX);
for(const n of [MAX-1,MAX]){
 const r=run('热饮首口/'+n,s=>{if(n===MAX)Object.assign(s,structuredClone(last.after));else s.turn=n},
  g=>g.sip(),['turn','stamp','sips','spirit'],n===MAX?'blocked':'readable');
 if(n<MAX)assert.equal(r.after.stamp,n+1)
}
function alert(s,g,steps,elapsed=0,ready=false){
 g.watchRun.start(s,7);
 s.day=4;s.hour=8+elapsed;s.vigil.steps=steps;s.vigil.ready=ready;
 s.event={kind:g.watchRun.forecast(s.vigil).kind,arrival:s.vigil.due};s.seen[s.event.kind]=1
}
for(const steps of [MAX-1,MAX])for(const auto of [false,true]){
 const r=run((auto?'硬核到期炖汤/':'硬核等待/')+steps,
  (s,g)=>alert(s,g,steps,auto?5:0,auto),auto?via('cook','stew'):via('respond','wait'),
  ['vigil.steps','vigil.failures','event.kind','cooked','bag.food'],steps===MAX?'blocked':'readable');
 if(steps<MAX)assert.equal(r.after.vigil.steps,MAX)
}
// Additional guards. Assert both memory and stored bytes unchanged on refusal.
const guard=(id,prepare,verb,arg,fields)=>run(id,prepare,via(verb,arg),fields,'blocked');
guard('普通险情+路票',s=>{s.event={kind:'storm'};s.bag.cash=MAX-5},'respond','wait',['rescues','bag.cash']);
guard('硬核期限+路票',(s,g)=>{alert(s,g,0,5,true);s.bag.cash=MAX-5},'cook','stew',['rescues','bag.cash','vigil.steps','cooked']);
guard('烹饪次数',s=>s.cooked=MAX,'cook','stew',['cooked','bag.food']);
guard('午夜炖汤',s=>{s.day=MAX;s.hour=23},'cook','stew',['day','bag.food']);
guard('寄干粮+路票',s=>{s.gear=['oven'];s.bag.green=1;s.bag.cash=MAX-25},'cook','ration',['bag.cash','bag.green']);
guard('窗台采收+鲜蔬',s=>{s.gear=['garden'];s.grow=3;s.bag.green=MAX-4},'plant','',['grow','bag.green','bag.water']);
guard('温室采收+鲜蔬',s=>{s.deck=s.expanded=true;s.crop=4;s.bag.green=MAX-5},'gardenPick','',['crop','bag.green']);
guard('等到次日',s=>{s.day=MAX;s.hour=21},'linger','day',['day','hour']);
run('硬核跨过预警边界',(s,g)=>{g.watchRun.start(s,7);s.day=3;s.hour=19},via('linger','night'),['day','hour'],'readable');
run('最后一天硬核应对',(s,g)=>{alert(s,g,0,0,true);s.day=MAX;s.vigil.due=s.event.arrival=(MAX-1)*24+8},via('respond','wait'),['day','hour','vigil.due'],'readable');
const counts=Object.fromEntries(['invalid','blocked','readable'].map(k=>[k,results.filter(x=>x.result===k).length]));
assert.deepEqual(counts,{invalid:0,blocked:23,readable:18});
console.log('PASS',results.length,'edits, storage and memory agree',counts);
