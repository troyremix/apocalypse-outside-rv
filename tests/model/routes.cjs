// Offline model checks. Same game code, with a stub for the renderer and browser I/O.
const path=require('node:path'), fs=require('node:fs'), assert=require('node:assert/strict');
const dir=path.resolve(__dirname,process.argv[2]||'../..');
const read=file=>fs.readFileSync(path.join(dir,file),'utf8');
const part=(file,a,b)=>{const str=read(file);let i=str.indexOf(a),j=b?str.indexOf(b,i):str.length;assert(i>=0&&j>i,'source '+a);return str.slice(i,j)};
const source=[
'const clamp=(n,l,h)=>Math.max(l,Math.min(n,h));let rain=false,lit=true,level=0,wet=0,high=true,inMotion=false,terminal=false,player,fridge=false,category, drink,fridgeStep=null,muted=true,guestQuality=null,touch=false,snapshotWanted=null,awakeTime=1; const flight={active:false},tour={active:false},northPier={replay(){},arrive(){}},firGrid={replay(){},arrive(){}},animators=[];',
'const ui=()=>{}, redraw=()=>{},audiomix=()=>{},cue=()=>{},msg=()=>{},coveSound=()=>{},release=()=>{},shuffle=()=>{},clear=()=>{},size=()=>{},place=()=>{},teleport=()=>{};',
'const mock=()=>({style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},click(){},append(){},appendChild(){},querySelectorAll(){return []},addEventListener(){},setAttribute(){},getContext(){return {drawImage(){},clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}}},toDataURL(){return "data:image/jpeg;base64,AAAAA"}}); const tau=2*Math.PI,destinations={},cam={aspect:1.5},canvas={width:960,height:600}, window=mock(),dom=new Map(),$=id=>{if(!dom.has(id))dom.set(id,mock());return dom.get(id)},document={createElement:t=>t==="dialog"?$("coveStation"):mock(),body:mock()};const modal=id=>{$(id).open=true;terminal=true},closeModal=()=>{$("coveStation").open=false;terminal=false},hiddenUI=()=>false;',
read('src/travel/roadside-stops.js'),
read('src/systems/side-stories.js'),
read('src/systems/narrative.js'),
read('src/systems/rv-mods.js'),
read('src/systems/memory-game.js'),
read('src/systems/settlements.js'),
read('src/systems/charging.js'),
read('src/systems/day-plan.js'),
read('src/systems/storm-watch.js'),
read('src/systems/survival.js'),'activateJourney(0);',
part('src/systems/workshop.js','function newWorks()','function worksBin('),
part('src/ui/journal.js','function updateRoad()','function sayRoad('),
part('src/ui/journal.js','function takePhoto()',"book.addEventListener('click'"),
part('src/ui/journal.js','function applyRoadQuality('),
read('src/ui/side-stories.js'),
read('src/ui/observation.js'),
part('src/core/controls.js',"$('quality').onclick=","$('reset').onclick="),
'return { cabinRest,hasFloatLamp,watchRating,get s(){return S},set s(k){S=k},get high(){return high},get captured(){return snapshotWanted},tour,flight, validateRoad,newRoad,saveRoad,transact,coveWork,viewGuest,previewCove,start:coveView.open,leave:()=>$("cvExit").onclick(),takePhoto,savePicture,quality:()=>$("quality").onclick(),tripCost,updateRoad,get(key){return localStorage.getItem(key)}}'
].join('\n');
const sideStoriesMod=require(path.join(dir,'src/systems/side-stories.mjs'));
const narrativeMod=require(path.join(dir,'src/systems/narrative.mjs'));
const rvModsMod=require(path.join(dir,'src/systems/rv-mods.mjs'));
const memoryGameMod=require(path.join(dir,'src/systems/memory-game.mjs'));
const settlementsMod=require(path.join(dir,'src/systems/settlements.mjs'));
const chargingMod=require(path.join(dir,'src/systems/charging.mjs'));
const drinkMod=require(path.join(dir,'src/systems/drinks.mjs'));
const dayPlanMod=require(path.join(dir,'src/systems/day-plan.mjs'));
const workshopMod=require(path.join(dir,'src/systems/workshop.mjs'));
const store=new Map(),g=Function('localStorage','sideStoriesMod','narrativeMod','rvModsMod','memoryGameMod','settlementsMod','chargingMod','dayPlanMod','workshopMod','drinkMod',source)({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},sideStoriesMod,narrativeMod,rvModsMod,memoryGameMod,settlementsMod,chargingMod,dayPlanMod,workshopMod,drinkMod);
const saved=()=>JSON.parse(g.get('weather.rover07.snowlight.v3'));
const act=(a,b)=>{let o=g.transact(a,b);g.updateRoad();return o};
const copy=o=>structuredClone(o);
const roundtrip=()=>{let s=copy(g.s),r=g.validateRoad(saved());assert.deepEqual(r,s);g.s=r};
const fresh=(site=0)=>{g.s=g.newRoad();g.s.site=site;g.s.visit|=1<<site;g.updateRoad()};
const toSite=site=>{act('go',site);act('mark');act('cargo',{goods:{},expedition:true});act('restore');g.coveWork('build')};
const report={};
// An uninstalled preview, another trip and a reload cannot claim a perk twice.
fresh();
const older=copy(g.s);delete older.comfortMask;
assert.equal(g.validateRoad(older).comfortMask,0);
for(const comfortMask of [-1,.5,32])assert.throws(()=>g.validateRoad({...older,comfortMask}));
assert.equal(g.cabinRest('coffee'),false);assert.equal(g.cabinRest('stove'),false);
assert.equal(g.s.comfortMask,0);assert.equal(g.s.spirit,89);
g.s.rig.owned=g.s.rig.equipped=rvModsMod.RIG_ALL_MASK;
g.s.spirit=12;
const restTrip=g.s;
g.viewGuest();assert.equal(g.cabinRest('coffee'),true);
g.viewGuest();assert.equal(g.s,restTrip);
for(const [kind,n] of [['coffee',6],['stove',5],['hearth',5],['onsen',8]]){
 const before=copy(g.s);
 assert.equal(g.cabinRest(kind),true);
 assert.equal(g.s.spirit,before.spirit+n);assert.equal(g.s.turn,before.turn);
 roundtrip();assert.equal(g.cabinRest(kind),false);
 assert.equal(g.s.spirit,before.spirit+n);
}
assert.equal(g.s.comfortMask,15);act('power');assert.equal(g.s.comfortMask,0);
assert.equal(g.cabinRest('coffee'),true);roundtrip();
report.cabinRest=4;
// The receiver is optional. Frequency lock, listening and replay never
// spend a turn or award incident loot. A saved reply survives a reload.
for(const [site,hz] of [916,1042,977].entries()){
 fresh(site);
 const reject=f=>{const was=copy(g.s);assert.throws(()=>act('replyBus',f));assert.deepEqual(g.s,was)};
 reject(hz);act('warn','virus');
 for(const bad of [hz-3,hz+3,NaN,String(hz),null])reject(bad);
 const before=copy(g.s);act('replyBus',hz+2);roundtrip();
 before.event.answered=true;assert.deepEqual(g.s,before);
 reject(hz);act('respond','wait');roundtrip();
 const settled=copy(g.s);
 act('warn','virus');assert.equal(g.s.event.answered,undefined);
 act('replyBus',hz-2);act('respond','wait');assert.deepEqual(g.s,settled);
 const edited=copy(settled);
 edited.event={kind:'ash',answered:true};assert.deepEqual(g.validateRoad(edited).event,{kind:'ash'});
 edited.event={kind:'virus',answered:'true'};assert.deepEqual(g.validateRoad(edited).event,{kind:'virus'})
}
report.coachStations=3;
// Test the two ways of powering the storm route on every main campsite.
// Use complete snapshots so a duplicate action cannot hide a resource change.
for(let site=0;site<3;site++){
 for(const response of ['wait','aid','device']){
  fresh(site);g.s.quiet=true;
  const guard=()=>{const before=copy(g.s);assert.throws(()=>act('relight'));assert.deepEqual(g.s,before)};
  guard();
  const invalid=copy(g.s);invalid.places[site].guide=true;
  assert.equal(g.validateRoad(invalid).places[site].guide,undefined);
  act('warn','storm');guard();
  if(response==='device'){
   const before=copy(g.s);
   assert.throws(()=>act('respond','device'));assert.deepEqual(g.s,before);
   g.s.gear.push('frame','shutter');
   const original=g.s.bag.energy;g.s.bag.energy=7;
   assert.throws(()=>act('respond','device'));assert.equal(g.s.places[site].guide,undefined);
   g.s.bag.energy=original;
  }
  const energy=g.s.bag.energy;
  act('respond',response);
  const place=g.s.places[site];
  assert.equal(place.trace,'storm');
  if(response==='device'){
   assert(g.s.blinds&&place.guide);assert.equal(g.s.bag.energy,energy-8)
  }else{
   assert.equal(place.guide,undefined);
   const supply=copy(g.s.bag);
   g.s.bag.energy=5;guard();g.s.bag.energy=6;g.s.bag.wire=0;guard();
   g.s.bag=copy(supply);act('relight');
   assert.deepEqual(g.s.bag,{...supply,energy:supply.energy-6,wire:supply.wire-1});
  }
  guard();roundtrip();
  assert.deepEqual(g.s.places.map(p=>!!p.guide),[0,1,2].map(i=>i===site));
  const settled=copy(g.s);act('warn','storm');act('respond','wait');assert.deepEqual(g.s,settled);
  act('warn','ice');act('respond','wait');roundtrip();
  assert.equal(g.s.places[site].trace,'ice');assert.equal(g.s.places[site].guide,true);guard();
 }
}
report.litRoutes=9;
// The cup warmer belongs to the RV, while a call belongs to one ice warning.
for(let site=0;site<3;site++){
 fresh(site);g.s.quiet=true;
 const guard=verb=>{const before=copy(g.s);assert.throws(()=>act(verb));assert.deepEqual(g.s,before)};
 guard('warmToggle');guard('heatCall');
 for(const key of ['steel','wire']){
  const n=g.s.bag[key];g.s.bag[key]=0;guard('warmBuild');g.s.bag[key]=n
 }
 const before=copy(g.s);act('warmBuild');guard('warmBuild');
 before.bag.steel--;before.bag.wire--;before.cupHeat=2;before.log=copy(g.s.log);
 assert.deepEqual(g.s,before);roundtrip();
 act('warmToggle');assert.deepEqual(g.s,{...before,cupHeat:1});roundtrip();
 act('warmToggle');assert.deepEqual(g.s,before);
 g.s.gear.push('frame','shutter');
 act('warn','ice');act('blinds');guard('heatCall');act('blinds');
 const bad=copy(g.s);bad.event.called=1;bad.cupHeat='2';
 assert.equal(g.validateRoad(bad).cupHeat,undefined);assert.equal(g.validateRoad(bad).event.called,undefined);
 const open=copy(g.s);act('heatCall');guard('heatCall');roundtrip();
 open.event.called=true;assert.deepEqual(g.s,open);
 act('respond','wait');guard('heatCall');roundtrip();
 const settled=copy(g.s);act('warn','ice');act('heatCall');act('respond','wait');assert.deepEqual(g.s,settled);
 act('warn','infection');guard('heatCall');
 const wrong=copy(g.s);wrong.event.called=true;assert.equal(g.validateRoad(wrong).event.called,undefined)
}
report.iceRoutes=3;
// The hand-sewn shade is portable. Only installation takes materials and
// a manual drag commits exactly one measured opening, including full panorama.
for(const kind of ['storm','ash','ice']){
 fresh();g.s.quiet=true;
 const guard=(verb,n)=>{const was=copy(g.s);assert.throws(()=>act(verb,n));assert.deepEqual(g.s,was)};
 guard('drawDrape',0);
 for(const value of [-1,101,12.5,'0',null,false,[]]){
  assert.equal(g.validateRoad({...g.s,drape:value}).drape,undefined)
 }
 const bag=copy(g.s.bag);
 for(const min of [{cloth:1},{steel:0}]){
  g.s.bag={...bag,...min};guard('hangDrape')
 }
 g.s.bag=bag;act('warn',kind);
 const expected=copy(g.s);act('hangDrape');guard('hangDrape');
 expected.bag.steel--;expected.bag.cloth-=2;expected.drape=74;
 assert.match(g.s.log[0],/听雨帘/);expected.log.unshift(g.s.log[0]);
 assert.deepEqual(g.s,expected);roundtrip();
 for(const value of [-1,101,7.5,'',false,undefined,null,['1'],'0.0',' 1','00'])guard('drawDrape',value);
 for(let i=0;i<=100;i++){
  act('drawDrape',i%2?i:String(i));assert.deepEqual(g.s,{...expected,drape:i});roundtrip()
 }
 act('warmBuild');act('respond','wait');roundtrip();
 assert.equal(g.s.drape,100);assert.equal(g.s.cupHeat,2);
 act('go',1);roundtrip();assert.equal(g.s.drape,100);
 fresh();g.s.quiet=true;act('warn',kind);act('respond','wait');act('warn',kind);guard('hangDrape')
}
report.drapePositions=303;
for(let site=0;site<3;site++){
 fresh(site);g.s.quiet=true;
 const reject=()=>{const was=copy(g.s);assert.throws(()=>act('readAsh'));assert.deepEqual(g.s,was)};
 reject();g.s.gear.push('frame','shutter');
 act('warn','storm');reject();
 const wrong=copy(g.s);wrong.event.notice=true;assert.equal(g.validateRoad(wrong).event.notice,undefined);
 act('respond','wait');act('warn','ash');act('blinds');reject();act('blinds');
 const before=copy(g.s);act('readAsh');act('readAsh');roundtrip();
 before.event.notice=true;assert.deepEqual(g.s,before);
 const bad=copy(g.s);bad.event.notice=1;assert.equal(g.validateRoad(bad).event.notice,undefined);
 act('respond','wait');reject();roundtrip();const after=copy(g.s);
 assert.deepEqual(g.s.places.map(p=>p.settled.includes('ash')),[0,1,2].map(i=>i===site));
 act('warn','ash');act('readAsh');act('respond','wait');assert.deepEqual(g.s,after)
}
report.notices=3;
// Each campsite supports immediate manual retrieval, automatic recovery
// with a sealed bay, or waiting for the same item on a later drone trip.
let floodRoutes=0;
for(let site=0;site<3;site++)for(const steps of [0,1,2])for(const way of ['wait','aid','device']){
 fresh(site);g.s.quiet=true;
 g.s.gear.push('bench','shutter');if(way==='device')g.s.gear.push('seal');
 const place=()=>g.s.places[site],got=()=>g.hasFloatLamp(place());
 const guard=arg=>{
  const was=copy(g.s);assert.throws(()=>act('floodLine',arg));assert.deepEqual(g.s,was)
 };
 guard('cast');act('warn','ice');guard('cast');act('respond','wait');
 const malformed=copy(g.s);malformed.places[site].floatLamp=true;
 malformed.event={kind:'flood',haul:'2'};
 assert.equal(g.validateRoad(malformed).places[site].floatLamp,undefined);
 assert.equal(g.validateRoad(malformed).event.haul,undefined);
 act('warn','flood');guard('reel');
 act('blinds');guard('cast');act('blinds');
 const before=copy(g.s);
 for(let k=0;k<steps;k++){
  const order=k?'reel':'cast';
  act('floodLine',order);guard(order);roundtrip();
  assert.deepEqual(g.s,{...before,event:{kind:'flood',haul:k+1}});
 }
 assert.equal(got(),false);act('respond',way);guard('cast');roundtrip();
 assert.equal(got(),way==='device'||steps===2);
 assert.equal(g.s.turn,before.turn+1);assert.equal(g.s.rescues,before.rescues+1);
 assert.deepEqual(place().backlog,['flood']);
 const settled=copy(g.s);act('warn','flood');act('floodLine','cast');roundtrip();
 act('floodLine','reel');act('respond','wait');assert.deepEqual(g.s,settled);
 act('cargo',{goods:{},salvage:true});assert.equal(place().salvage,'flood');
 assert.equal(got(),way==='device'||steps===2);
 act('cargo',{goods:{},salvage:true});roundtrip();assert.equal(got(),true);
 assert.deepEqual(g.s.places.map(g.hasFloatLamp),[0,1,2].map(i=>i===site));
 const empty=copy(g.s);assert.throws(()=>act('cargo',{goods:{},salvage:true}));assert.deepEqual(g.s,empty);
 floodRoutes++
}
report.floodRoutes=floodRoutes;
function permutations(list){return list.length===0?[[]]:list.flatMap(i=>permutations(list.filter(k=>k!==i)).map(a=>[i,...a]))}
let steps=0;
for(const sites of permutations([1,2])){
 for(const order1 of permutations([0,1,2]))for(const order2 of permutations([0,1,2])){
  fresh();
  for(const site of sites){
   toSite(site);roundtrip();
   for(const j of (site===1?order1:order2)){g.coveWork('catch',j);roundtrip();const before=copy(g.s);assert.throws(()=>g.coveWork('catch',j));assert.deepEqual(g.s,before);steps++}
   g.coveWork('final');roundtrip();const before=copy(g.s);assert.throws(()=>g.coveWork('final'));assert.deepEqual(g.s,before);
   g.viewGuest();g.previewCove(3-site);g.coveWork('catch',0);assert.deepEqual(saved(),before);g.leave();g.viewGuest();assert.deepEqual(saved(),before);
  }
 }
}
report.paths={completed:steps/6,catch:steps,fullRoundtripOK:true};
const old=JSON.parse(fs.readFileSync(path.join(dir,'tests','fixtures','legacy-save.json'),'utf8'));
for(const extra of [{v:4},{newCabin:{}},{rig:{owned:8192}},{rig:{equipped:8192}},{rig:{owned:4096}},{rig:{owned:2,equipped:4098}},{rig:{owned:1,tint:9}},{bag:{...old.bag,unknown:2}}])
 assert.throws(()=>g.validateRoad({...old,...extra}));
for(const mask of [1023,1152,3200,4095]){
 const migrated=g.validateRoad({...old,rig:{owned:mask,equipped:mask}});
 assert.equal(migrated.v,3);
 assert.equal(migrated.rig.equipped,mask);
 assert.deepEqual(g.validateRoad(migrated),migrated)
}
g.s=g.validateRoad(old);g.updateRoad();roundtrip();
assert.equal(g.s.cove.nets,0);assert.deepEqual(g.s.gear,old.gear);report.legacy='ok';
fresh();act('quiet');toSite(1);act('gather',0);act('build','frame');act('gather',0);act('gather',0);if(g.s.event)act('respond','wait');act('build','shutter');act('blinds');assert.equal(g.s.blinds,true);
let shadeBefore=saved().blinds;g.start();g.coveWork('catch',1);g.saveRoad();let reloaded=g.validateRoad(saved());g.leave();
report.shades={before:shadeBefore,afterReloadDuringTask:reloaded.blinds,afterNormalExit:saved().blinds,reloadedNets:reloaded.cove.nets};
fresh();const qualityBefore=g.high;g.viewGuest();g.quality();g.viewGuest();report.quality={before:qualityBefore,afterGuest:g.high,shouldBe:!g.s.fast};
fresh();g.viewGuest();g.takePhoto();g.viewGuest();assert(g.captured);g.savePicture();report.photo={officialGear:saved().gear,afterGuestSnapThenY:saved().photos.length};
fresh();toSite(1);for(let i=0;i<3;i++)g.coveWork('catch',i);g.coveWork('final');act('layby',3);let beforeFuel=g.s.bag.fuel;act('go',2);report.branch={home:true,route:'airport to dam',beforeFuel,afterFuel:g.s.bag.fuel};
const tab=()=>Function('localStorage','sideStoriesMod','narrativeMod','rvModsMod','memoryGameMod','settlementsMod','chargingMod','dayPlanMod','workshopMod','drinkMod',source)({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},sideStoriesMod,narrativeMod,rvModsMod,memoryGameMod,settlementsMod,chargingMod,dayPlanMod,workshopMod,drinkMod);
fresh();const b=tab();toSite(1);for(let i=0;i<3;i++)g.coveWork('catch',i);g.coveWork('final');
let ok=saved();b.saveRoad();let lost=saved();
report.secondTab={beforeStaleExit:ok.cove,afterStaleExit:lost.cove,siteWas:ok.site,siteNow:lost.site};
assert.equal(report.shades.afterReloadDuringTask,true);
assert.equal(report.shades.afterNormalExit,true);
assert.equal(report.quality.afterGuest,report.quality.before);
assert.equal(report.photo.afterGuestSnapThenY,0);
assert.equal(report.secondTab.afterStaleExit.home,true);
assert.equal(report.secondTab.siteNow,1);
// Verify legacy saves missing errands/whitebird/rig load cleanly and out-of-range errands are rejected.
const stripped=copy(old);delete stripped.errands;delete stripped.whitebird;delete stripped.rig;
const upgraded=g.validateRoad(stripped);
assert.equal(upgraded.errands,0);
assert.equal(upgraded.whitebird,false);
assert.deepEqual(upgraded.rig,{owned:0,equipped:0,beam:0,mood:0,dim:0,fabric:-1,terraceTheme:0});
assert.throws(()=>g.validateRoad({...upgraded,errands:8}));
// Inner cam is local to this journey and must never create an installation.
fresh();
assert.throws(()=>act('paneEcho'),/先安装/);
assert.equal(g.validateRoad({...g.s,paneEcho:true}).paneEcho,false);
act('build','frame');
const paneLegacy=copy(g.s);delete paneLegacy.paneEcho;
assert.equal(g.validateRoad(paneLegacy).paneEcho,false);
const paneBefore=copy(g.s);
act('paneEcho');roundtrip();assert.equal(g.s.paneEcho,true);
assert.throws(()=>act('buy','frame'),/已经安装/);
act('paneEcho');roundtrip();assert.deepEqual(g.s,paneBefore);
console.log(JSON.stringify(report,null,2));
