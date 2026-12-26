// Fresh offline game. Build both cabins, traverse the corridor on foot,
// take dinner upstairs, stow and refit, drive and import an exported backup.
const {enterGame}=require('../helpers/enter-game.cjs');
const journey=require('../helpers/journey-import.cjs');
const path=require('node:path');
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),url=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/living'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--mute-audio']});
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())});
 p.setDefaultNavigationTimeout(90000);p.setDefaultTimeout(24000);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const state=()=>journey.read(p);
 const snap=async n=>{await wait(440);await p.screenshot({path:path.join(out,n+'.jpg'),quality:92});console.log(n)};
 const act=(name,x='')=>p.locator('#book[open] [data-do="'+name+'"][data-ref="'+x+'"]').first().click();
 const rig=x=>act('rig',x),tab=x=>act('tab',x);
 const ready=async()=>{await p.locator('#load.done').waitFor({state:'attached',timeout:85000});await wait(1150);if(await p.isVisible('#soundLater'))await p.click('#soundLater')};
 const check=async(name,changes={})=>{
  Object.assign(expect,changes);const s=await state(),flat={...s,...s.bag,...s.rig};console.log(name,JSON.stringify(Object.fromEntries(Object.keys(expect).map(k=>[k,flat[k]]))));
  for(const [k,n] of Object.entries(expect))assert.equal(flat[k],n,k);return s
 };
 const expect={owned:0,equipped:0,day:1,hour:8,turn:0,site:0,legs:0,steel:7,cloth:5,wire:5,food:7,water:6,energy:82,fuel:5,cash:70,cooked:0,dish:''};
 const walk=async(key,t)=>{
  await p.keyboard.down(key);await p.evaluate(ms=>new Promise(done=>{let last=performance.now();function f(now){ms-=Math.min(65,now-last);last=now;if(ms>0)requestAnimationFrame(f);else done()}requestAnimationFrame(f)}),t);
  await p.keyboard.up(key);await wait(600)
 };
 try{
  await p.goto(url.pathToFileURL(game).href);await enterGame(p);await ready();await key('2');await check('new');
  await rig('buy:winterroom');await rig('craft:winterseat');
  await check('pantry',{owned:3072,equipped:3072,cash:22,steel:6,wire:4,cloth:3});
  await tab('danger');await act('quiet');await tab('rig');await act('rigGoal','skyloft');
  await act('kitRuns','skyloft');await check('batch',{cash:37,steel:15,wire:7,cloth:12,turn:3,hour:14,energy:58});
  await act('stock','wire');await rig('craft:skyloft');await check('built',{owned:3200,equipped:3200,cash:15,steel:1,cloth:6,wire:2});await tab('rig');
  await act('winterGo');const shelf=p.locator('#use').filter({hasText:'库存'});await shelf.waitFor();await wait(650);
  await p.mouse.move(710,345);await p.mouse.down();await p.mouse.move(644,345,{steps:4});await p.mouse.up();
  await walk('s',1300);await snap('sky');assert.equal(await shelf.isVisible(),false);
  await walk('w',1300);await shelf.waitFor();await snap('return');await key('e');
  await p.click('#winterStock [data-pots="4"]');await p.click('#winterBuy');await check('stock',{cash:12,food:8});
  await key('5');await wait(1450);await key('j');await act('cook','stew');await wait(1700);await check('stew',{food:6,water:5,hour:15,turn:4,cooked:1,dish:'stew'});
  await key('2');await act('winterSeatGo');await wait(1600);await snap('dinner');await key('j');await wait(600);await check('eaten',{dish:''});
  await key('c');await wait(1450);await key('2');await rig('toggle:winterroom');await check('stow',{equipped:2176});await wait(1400);await rig('toggle:winterroom');await check('back',{equipped:3200});
  await tab('map');await act('go','1');await p.locator('#runSkip').waitFor();await wait(2600);await key('Escape');await p.locator('#runSkip').waitFor({state:'hidden'});await wait(2000);
  const end=await check('harbor',{site:1,legs:1,turn:5,hour:19,fuel:3});await snap('harbor');
  await key('b');await tab('notes');const [f]=await Promise.all([p.waitForEvent('download'),act('export')]);const raw=fs.readFileSync(await f.path());
  assert.deepEqual(JSON.parse(raw).bag,end.bag);await journey.newTrip(p);assert.equal((await state()).rig.owned,0);
  await key('b');await tab('notes');await journey.importRoad(p,raw,'backup.json');
  await p.reload();await enterGame(p);await ready();await check('reload');assert.deepEqual(errors,[]);console.log('PASS')
 }catch(e){await snap('fail');throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
