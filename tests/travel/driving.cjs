// From tests/ run node travel/driving.cjs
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
const dir=path.resolve('travelQA',path.parse(file).name+'-'+tag);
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
  const scenic=!before.express;
  assert.equal(scenic,mode!=='short');const at=Date.now();await act('go',to);
  if(scenic){
   await p.waitForSelector('#runPanel:visible');
   const titles=['松岭隘口','北港码头','枞林水电站'];
   assert((await read('#runName')).includes(titles[before.site]+' → '+titles[to]));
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
  assert.equal(q.bag.fuel,before.bag.fuel-(q.gear.includes('engine')?1:2));
  assert.deepEqual(q.places,before.places);assert.equal(q.aftermath,q.places[to].trace);
  assert.equal(q.travel,false);assert.equal(q.wet,to===1);assert(!q.event);
  const result={label,mode,from:before.site,to,elapsed,day:q.day,hour:q.hour,legs:q.legs,fuel:q.bag.fuel};
  console.log(JSON.stringify(result));stats.routes.push(result);save();return q
 }
 try{
  await p.goto(uri);await enterGame(p);await ready();await page('danger');if(!(await st()).quiet)await act('quiet');
  await tab('window');await act('mark');
  await tab('map');if((await st()).express)await act('routeLength');
  await act('gather',3); // 15:00 + 2 + 4 h = 21:00, harbour lights are on.
  const pine=await checkpoint('pine');assert(pine.places[0].marked);
  const toPort=await trip(1,'full','pine-to-port');await load('pine',pine);
  const skipPort=await trip(1,'button','pine-to-port-skip');
  assert.deepEqual(skipPort,toPort,'skipping outbound changed the saved result');
  await page('window');await act('mark');
  const port=await checkpoint('port');assert(port.places[1].marked);
  const toPine=await trip(0,'full','port-to-pine');await load('port',port);
  const skipPine=await trip(0,'escape','port-to-pine-skip');
  assert.deepEqual(skipPine,toPine,'skipping return changed the saved result');
  stats.equivalent=true;save();
  // All extra journeys are on this same save. Gather fuel through ordinary
  // actions; neither test checkpoints nor deleted trips count towards ten.
  await page('map');for(let i=0;i<8;i++)await act('gather',3);
  const start=await st();assert(start.bag.fuel>=20);
  const legs=[1,0,1,0,1,2,0,1,0,1];
  for(let i=0;i<legs.length;i++){
   const dest=legs[i],q=await st();
   if(i===7||i===8){await page('map');await act('routeLength')}
   const simple=(await st()).express;
   await trip(dest,simple?'short':i===0?'seats':i%2?'button':'escape','repeat-'+(i+1));
   if(dest===2){await page('window');await act('mark')}
  }
  const finish=await checkpoint('final');
  assert.equal(finish.legs,start.legs+legs.length);assert.equal(finish.visit,7);
  assert(finish.places.every(x=>x.marked));assert.deepEqual(finish.places.slice(0,2),port.places.slice(0,2));
  await p.reload();await enterGame(p);await ready();assert.deepEqual(await st(),finish);
  await page('map');assert((await read('#book')).includes('北港码头'));await snap('restored-map');
  const fresh=await checkpoint('reloaded');assert.deepEqual(fresh,finish);
  stats.verifiedSave=true;stats.repeated=legs.length;assert.deepEqual(stats.issues,[]);stats.passed=true;
  console.log('PASS: both real-time drives, both skip/save comparisons, 10 consecutive migrations, third site and reload.');
 }catch(e){
  console.error(e);stats.failure=e.stack;process.exitCode=1;
  await snap('failure').catch(()=>{});
 }finally{save();await b.close()}
})().catch(e=>{console.error(e);stats.failure=e.stack;save();process.exitCode=1});
