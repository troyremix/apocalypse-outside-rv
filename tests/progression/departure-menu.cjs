// node tests/progression/departure-menu.cjs "offline-game.html" "../guide-proof"
// Fresh offline session. Only read the save, exercise all controls through the game.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const path=require('node:path'),{pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/menu')),file=x=>path.join(out,x);
fs.mkdirSync(out,{recursive:true});
const digest=()=>createHash('sha256').update(fs.readFileSync(game)).digest('hex');
const report={sha:digest(),pass:false,frames:[],checks:[],errors:[],network:[]};
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await b.newPage({offline:true,viewport:{width:1440,height:810}});
 p.on('pageerror',e=>report.errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))report.network.push(r.url())});
 p.setDefaultTimeout(14000);p.setDefaultNavigationTimeout(75000);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const book=p.locator('#book[open]');
 const button=(a,x='')=>book.locator('button[data-do="'+a+'"][data-ref="'+x+'"]');
 const open=async k=>{await key(k);await book.waitFor()};
 const act=async(a,x)=>{await button(a,x).first().click();await wait(125)};
 const pick=async label=>{await book.locator('.tripCard').filter({hasText:label}).click();await wait(130)};
 const explore=async()=>{
  await act('tab','explore');
  assert.equal(await book.getAttribute('data-page'),'explore');
  assert.equal(await book.locator('.tripCard').count(),4)
 };
 const shot=async n=>{await p.screenshot({path:file(n+'.jpg'),quality:92});report.frames.push(n)};
 const check=async label=>{
  const overflow=await book.locator('.jScroll').evaluate(e=>e.scrollWidth-e.clientWidth);
  assert(overflow<2,label+' overflows by '+overflow);report.checks.push(label);console.log(label)
 };
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);
  await p.locator('#load.done').waitFor({state:'attached',timeout:65000});await wait(900);
  assert.equal(await book.count(),0);await p.locator('#bookOpen').click();await book.waitFor();
  const fresh=await state();assert.equal(fresh.turn,0);assert.equal(fresh.day,1);assert.equal(fresh.hour,8);
  for(const [width,height] of [[1440,810],[390,844],[844,390],[1280,720]]){
   await p.setViewportSize({width,height});await wait(170);
   assert.equal(await book.getAttribute('data-page'),'start');
   await check('Today '+width);await shot('home'+width);
   await explore();await check('Explore '+width);
   const choices=await book.locator('.tripGrid').evaluate(el=>el.getBoundingClientRect().bottom<=el.closest('.jScroll').getBoundingClientRect().bottom+1);
   assert(choices,'hidden paths on '+width);await shot('explore'+width);
   await act('tab','start')
  }
  await explore();await pick('开车出发');await check('Routes');await shot('route');
  assert.equal(await button('go',1).count(),1);assert.equal(await button('go',2).count(),1);
  await act('tab','stops');assert.equal(await book.locator('.stopGrid article').count(),8);
  await explore();await pick('体验末日');assert.equal(await book.locator('[data-do=warn]').count(),8);await shot('weather');
  await explore();await pick('加固房车');await act('install','shutter');await check('Prerequisite');
  assert.deepEqual(await state(),fresh,'Browsing must not charge');
  await act('build','frame');await shot('materials');await check('Materials');
  assert.match(await book.innerText(),/金属还差 1/);assert.equal((await state()).bag.steel,4);
  await act('stock','steel');await act('build','shutter');
  let s=await state();assert.deepEqual(s.gear,['frame','shutter']);assert.equal(s.bag.steel,2);assert.equal(s.bag.cash,53);
  await explore();await pick('添置装备');await act('buy','phone');s=await state();assert(s.gear.includes('phone'));assert.equal(s.bag.cash,15);
  await explore();await pick('开车出发');await act('go',1);
  await p.locator('#runSkip').waitFor();await wait(1300);await p.locator('#runSkip').click();await wait(1050);
  s=await state();assert.equal(s.bag.fuel,3);assert.equal(s.site,1);assert.equal(s.day*24+s.hour,fresh.day*24+fresh.hour+4);
  await open('b');await explore();await pick('体验末日');await act('warn','storm');await wait(1180);
  await open('x');await act('tab','map');assert(await button('go',0).isDisabled());await check('Road closed');
  await act('tab','danger');await act('responses');await act('respond','wait');
  assert.equal((await state()).event,null);await explore();await pick('开车出发');await act('go',2);
  // The second leg uses the full road sequence. The journal is locked until arrival.
  await p.locator('#runSkip').waitFor();
  await p.locator('#runSkip').waitFor({state:'hidden',timeout:150000});
  s=await state();assert.equal(s.site,2);assert.equal(s.bag.fuel,1);
  assert.equal(s.day*24+s.hour,fresh.day*24+fresh.hour+10);
  await open('b');await explore();await pick('开车出发');assert(await button('go',1).isDisabled());await shot('fuel');
  await act('stock','fuel');assert(await button('go',1).isEnabled());await check('Refuel and resume');
  assert.deepEqual(report.network,[]);assert.deepEqual(report.errors,[]);assert.equal(digest(),report.sha);
  report.pass=true;console.log('PASS',report.sha)
 }catch(e){report.failure=e.stack;await shot('failure').catch(()=>{});throw e}
 finally{fs.writeFileSync(file('report.json'),JSON.stringify(report,null,2));await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
