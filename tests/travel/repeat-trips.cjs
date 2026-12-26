// From tests/ run node travel/repeat-trips.cjs; requires a local Chrome and Playwright.
// Exercise the normal game UI offline. No injected game code, timer changes,
// localStorage writes, URL flags, or altered asset paths. The two references
// are save files exported by the game, loaded again via its import dialog.
const {enterGame}=require('../helpers/enter-game.cjs');
const journey=require('../helpers/journey-import.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
process.chdir(require('node:path').join(__dirname,'..'));
const file=path.resolve(process.argv[2]||'../窗外是末日·雪幕.html'),uri=pathToFileURL(file).href;
assert(fs.statSync(file).size>0);
const tag=new Date().toISOString().replace(/[:.]/g,'-');
const dir=path.resolve('harborQA',path.parse(file).name+'-'+tag);
fs.mkdirSync(dir,{recursive:true});console.log('Travel QA',dir);
const out=name=>path.join(dir,name);
const stats={file,tag,passed:false,routes:[],issues:[],screens:[]};
function save(){fs.writeFileSync(out('summary.json'),JSON.stringify(stats,null,2))}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1440,height:864},offline:true,acceptDownloads:true});
 p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(40000);
 const issue=e=>{console.error(e);stats.issues.push(e);save()};
 p.on('pageerror',e=>issue(e.message));
 p.on('console',m=>{if(m.type()==='error')issue(m.text().slice(0,500))});
 const wait=t=>p.waitForTimeout(t),key=k=>p.keyboard.press(k),click=s=>p.locator(s).first().click(),read=s=>p.locator(s).innerText();
 const act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=t=>act('tab',t);
 const st=()=>journey.read(p);
 const ready=async()=>{await p.waitForSelector('#load.done',{state:'attached',timeout:48000});await wait(680)};
 const opened=()=>p.locator('#book[open]').count();
 const page=async t=>{if(!await opened()){await key('b');await p.waitForSelector('#book[open]')}await tab(t)};
 const snap=async name=>{
  await p.screenshot({path:out(name+'.jpg'),quality:94});stats.screens.push(name);save()
 };
 const checkpoint=async name=>{
  // The rain animation advances every 100 ms even while the book is open.
  // Hold it through the game's window controls so exported and local saves
  // are directly comparable, without excluding any fields from assertions.
  const q=await st();if(q.wet&&!q.skyHold){await page('window');await act('rainstep','hold')}
  await page('notes');const dl=p.waitForEvent('download');await act('export');await(await dl).saveAs(out(name+'.json'));
  const data=JSON.parse(fs.readFileSync(out(name+'.json'),'utf8'));assert.deepEqual(data,await st());return data
 };
 const load=async(name,expected)=>{
  await page('notes');await journey.importFile(p,out(name+'.json'));
  await p.waitForSelector('#book[open]',{state:'hidden'});await wait(950);assert.deepEqual(await st(),expected)
 };
 const readyBack=async()=>{
  await p.waitForSelector('#hud:not([hidden])',{state:'attached',timeout:95000});
  await p.waitForSelector('#runPanel[hidden]',{state:'attached'});
  await p.waitForSelector('#crossing[hidden]',{state:'attached'});
  await wait(340)
 };
 const phases=async(name,units)=>{
  for(const [text,id] of units){
   await p.waitForFunction(t=>!document.getElementById('runPanel').hidden&&document.getElementById('runPhase').textContent.includes(t),text,{timeout:75000});
   await wait(id==='tunnel'?2180:id==='bay'?2720:570);
   const phase=await read('#runPhase');assert(phase.includes(text),phase);
   assert((await read('#runView')).includes('驾驶座'));
   console.log(name,phase);await snap(name+'-'+id)
  }
 };
 async function trip(to,mode,label){
  await page('map');const before=await st();assert.notEqual(before.site,to);assert(!before.event);
  const scenic=before.site+to===1&&!before.express;
  assert.equal(scenic,mode!=='short');const at=Date.now();const price=before.gear.includes('engine')||(before.site===1&&before.cove.home)?1:2;
  const button=await read('#book button[data-do="go"][data-ref="'+to+'"]');
  assert(button.includes('燃料 '+price),'Wrong price '+button);
  await act('go',to);
  if(scenic){
   await p.waitForSelector('#runPanel:visible');
   assert((await read('#runName')).includes(to?'松岭隘口 → 北港码头':'北港码头 → 松岭隘口'));
   assert((await read('#runView')).includes('驾驶座'));
   if(mode==='full'){
    await phases(label,to?[['松岭检查站','check'],['隘口隧道','tunnel'],['沿海高架','bay'],['九号码头','dock'],['减速靠岸','lights']]:[['九号码头','dock'],['沿海高架','bay'],['隘口隧道','tunnel'],['松岭检查站','check'],['减速进站','station']])
   }else if(mode==='button')await click('#runSkip');
   else if(mode==='seats'){
    for(const [k,s] of [['2','书桌'],['3','沙发'],['1','驾驶座']]){
     await key(k);await p.waitForFunction(s=>document.querySelector('#runView').textContent.includes(s),s)
    }
    const held=await p.locator('#runStill').getAttribute('aria-pressed');
    await key('v');assert.notEqual(held,await p.locator('#runStill').getAttribute('aria-pressed'));await key('Escape')
   }else await key('Escape')
  }else await p.waitForSelector('#crossing:visible');
  await readyBack();const elapsed=(Date.now()-at)/1000,q=await st();
  if(mode==='full'){assert(elapsed>=44.8,'transition ended early');await snap(label+'-parked')}
  assert.equal(q.turn,before.turn+1);assert.equal(q.legs,before.legs+1);
  assert.equal(q.site,to);assert.equal(q.visit,before.visit|(1<<to));
  assert.equal(q.day*24+q.hour,before.day*24+before.hour+4);
  const expected=Object.assign({},before.bag,{fuel:before.bag.fuel-price,energy:Math.min(100,before.bag.energy+(before.gear.includes('engine')?16:0))});
  assert.deepEqual(q.bag,expected,'unexpected change in bag from '+before.site+' to '+to);
  assert.deepEqual(q.cove,before.cove);
  assert.equal(q.spirit,Math.max(0,before.spirit-9));assert.equal(q.hunger,Math.max(0,before.hunger-10));
  assert.equal(q.hull,before.hull);
  assert.deepEqual(q.places,before.places);assert.equal(q.aftermath,q.places[to].trace);
  assert.equal(q.travel,false);assert.equal(q.wet,to===1);assert(!q.event);
  const result={label,mode,from:before.site,to,elapsed,day:q.day,hour:q.hour,legs:q.legs,fuel:q.bag.fuel,price,before:before.bag,after:q.bag,engine:before.gear.includes('engine'),home:before.cove.home,town:before.cove.town};
  console.log(JSON.stringify(result));stats.routes.push(result);save();return q
 }
 const escape=async()=>{await key('Escape');await wait(460)};
 const mode=async s=>p.waitForSelector('#coveStation[open][data-mode="'+s+'"]',{timeout:17000});
 const restore=async n=>{
   const c=[null,['dock','nets','home'],['unit','circuits','town']][n];
   await page('window');await act('mark');await escape();
   await key('g');await wait(870);await click('#airView');await click('#airQuest');
   await p.waitForFunction(()=>document.querySelector('#airQuest')?.textContent.includes('已入舱'),null,{timeout:41000});
   await click('#airHome');await wait(1580);
   await page('window');await act('restore');await act('coveBuild');
   const before=await st();assert.equal(before.site,n);assert(before.cove[c[0]]);assert(before.places[n].restored);
   await act('coveView');
   for(let i=0;i<3;i++){
    await mode('tune');await click('#cvAssist');await click('#cvConfirm');await mode('busy');
    assert.equal((await st()).cove[c[1]],(1<<(i+1))-1);
   }
   await mode('ready');await click('#cvLaunch');await mode('film');await wait(1650);
   await click('#cvExit');await mode('done');await snap('unlocked-'+n);await click('#cvReturn');await wait(630);
   const after=await st();assert.equal(after.turn,before.turn);assert(after.cove[c[2]]);
   stats.unlocks.push({site:n,cove:after.cove,turn:after.turn,bag:after.bag});save();console.log('unlocked',n,JSON.stringify(after.cove));
 };
 const verifyBoth=async (label,site,lantern=false)=>{
   const s=await st();
   assert.equal(s.site,site);assert.deepEqual(s.cove,{dock:true,nets:7,home:true,unit:true,circuits:7,town:true,lantern});
   for(const i of [1,2])assert(s.places[i].found&&s.places[i].restored);
   await page('notes');const text=await read('#book');assert(text.includes('九号灯船靠岸了'));assert(text.includes('整座山都亮了灯'));
   await page('window');await act('coveShelf');await mode('shelf');
   assert(await p.isVisible('#cvChime'));assert(await p.isVisible('#cvLamp'));assert.match(await read('#cvLamp'),lantern?/熄灭/:/点亮/);
   await snap('keepsakes-'+label);await escape();
   assert.deepEqual((await st()).cove,s.cove);
   stats.checks.push({label,site,turn:s.turn,cove:s.cove});save();
 };
 try{
   stats.file=path.basename(file);stats.sha256=require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');
   stats.start=new Date().toISOString();stats.unlocks=[];stats.checks=[];stats.profiles={};
   await p.goto(uri);await enterGame(p);await ready();await page('danger');if(!(await st()).quiet)await act('quiet');
   await tab('map');if(!(await st()).express)await act('routeLength');
   for(const n of [3,3,3,0,0])await act('gather',n);
   let assets=await st();assert.equal(assets.bag.energy,42);assert.equal(assets.bag.fuel,14);
   await trip(1,'short','first-port');await restore(1);await trip(2,'short','depart-port');await restore(2);
   await verifyBoth('first-fir',2,true);
   await page('window');await act('coveLamp');await tab('map');
   const preGather=await st();await act('gather','0');const postGather=await st();
   assert.equal(postGather.bag.energy,preGather.bag.energy-4);stats.power={before:preGather.bag.energy,after:postGather.bag.energy};
   await trip(0,'short','fir-to-pine');await verifyBoth('pine',0);
   await trip(1,'short','pine-to-port');await verifyBoth('home',1);
   await page('map');await act('routeLength');const home=await checkpoint('home');assert(!home.express&&!home.gear.includes('engine'));
   assert(home.cove.home&&home.cove.town);await p.reload();await enterGame(p);await ready();assert.deepEqual(await st(),home);await verifyBoth('reloaded',1);
   const full=await trip(0,'full','harbor-to-pine');
   await load('home',home);const skip=await trip(0,'button','quick-skip');assert.deepEqual(skip,full);stats.profiles.button=true;
   await load('home',home);const still=await trip(0,'seats','view-skip');assert.deepEqual(still,full);stats.profiles.seats=true;
   await load('home',home);await page('map');await act('go',0);await p.waitForSelector('#runPanel:visible');await wait(2260);
   await snap('mid-journey');assert.deepEqual(await st(),full);await p.reload();await enterGame(p);await ready();
   assert.deepEqual(await st(),full);assert.equal(await p.isVisible('#runPanel'),false);stats.profiles.reloadDuringDrive=true;
   await verifyBoth('travelreload',0);await load('home',home);await page('map');await act('routeLength');
   const short=await trip(0,'short','fast-transfer');
   assert.deepEqual(short,{...full,express:true});stats.profiles.expressExceptSwitch=true;
   await trip(1,'short','return-port');
   await page('shop');await act('build','bench');await act('cat','工坊');await act('build','engine');assert((await st()).gear.includes('engine'));
   await trip(2,'short','engine-with-bonus');await verifyBoth('engine',2);
   const done=await checkpoint('done');
   await p.reload();await enterGame(p);await ready();assert.deepEqual(await st(),done);const reloaded=await checkpoint('reloaded');assert.deepEqual(reloaded,done);
   await load('done',done);await verifyBoth('imported',2);stats.profiles.finalImport=true;
   assert.deepEqual(stats.issues,[]);stats.passed=true;stats.end=new Date().toISOString();save();
   console.log('PASS: gameplay unlocks, power, fuel, mementos, rewards, reimport, mid-drive reload and arrival equivalence');

 }catch(e){
  console.error(e);stats.failure=e.stack;console.error('state',await st());process.exitCode=1;
  await snap('failure').catch(()=>{});
 }finally{save();await b.close()}
})().catch(e=>{console.error(e);stats.failure=e.stack;save();process.exitCode=1});
