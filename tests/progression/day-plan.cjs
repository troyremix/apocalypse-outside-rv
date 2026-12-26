// Play three days through the offline UI. No edits to the game state or save.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/day-plan'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await b.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(14000);p.setDefaultNavigationTimeout(80000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const snap=async name=>{await wait(240);await p.screenshot({path:path.join(out,name+'.jpg'),quality:92});console.log(name)};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const book=p.locator('#book[open]'),plan=p.locator('#book[open][data-page="start"] .dayPlan');
 const steps=plan.locator('.dayStep'),task=plan.locator('.dayTask');
 const button=(root,a,x='')=>root.locator('button[data-do="'+a+'"][data-ref="'+x+'"]').first();
 const tab=x=>button(book,'tab',x).click(),act=(a,x)=>button(task,a,x).click();
 const open=async()=>{await key('b');await plan.waitFor();assert.equal(await steps.count(),5);assert.equal(await task.count(),1)};
 let last;
 async function check(fields,changes={}){
  const s=await read();
  for(const [k,v] of Object.entries(fields))assert.deepEqual(s[k],v,k);
  for(const [k,v] of Object.entries(changes))assert.equal(s.bag[k],last.bag[k]+v,k);
  const cash=await book.isVisible()?book.locator('.bookhead .ticketBalance strong'):p.locator('#hudTickets strong');
  assert.equal(await cash.textContent(),String(s.bag.cash));
  last=s;return s
 }
 async function tomorrow(day,changes={}){
  await steps.nth(4).click();await act('linger','day');await book.waitFor({state:'hidden'});await wait(1600);
  await open();await check({day,hour:8},changes);await snap('morning'+day)
 }
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);
  await p.locator('#load.done').waitFor({state:'attached',timeout:60000});await wait(850);
  await open();await tab('danger');if(!(await read()).quiet)await button(book,'quiet').click();await tab('start');
  await button(book,'dayView','route').click();
  const fresh=await check({day:1,hour:8,turn:0,site:0,quiet:true});
  assert.equal(fresh.bag.cash,70);
  for(const [width,height] of [[1440,810],[390,844],[844,390]]){
   await p.setViewportSize({width,height});await wait(220);
   assert(await book.locator('.jScroll').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'horizontal overflow at '+width);
   await snap('morning1-'+width);
   await button(task,'mark').scrollIntoViewIfNeeded();
   assert(await button(task,'mark').isVisible());
   if(height<500)await snap('action-'+width)
  }
  await p.setViewportSize({width:1440,height:810});
  for(let i=0;i<5;i++){await steps.nth(i).click();assert.deepEqual(await read(),fresh,'preview changed save')}
  await button(task,'linger','day').waitFor();
  await key('b');await book.waitFor({state:'hidden'});await open();
  await act('mark');assert((await check({day:1,hour:8,haul:0},{energy:0})).places[0].marked);
  await snap('flight-plan');await act('drone');
  await p.locator('#airQuest').click();
  await p.locator('#airQuest').filter({hasText:'已入舱'}).waitFor({timeout:45000});
  await snap('air-cargo');await p.locator('#airHome').click();await p.locator('#hudTickets').waitFor();
  assert((await check({day:1,hour:10,haul:1},{energy:-6,cloth:3,wire:2})).places[0].found);
  await open();await snap('restore');await act('restore');
  assert((await check({site:0},{energy:-6,wire:-2,rep:2,cash:20})).places[0].restored);
  await steps.nth(3).click();await snap('dinner');await act('cook','stew');
  await book.waitFor({state:'hidden'});await wait(1600);assert.match(await p.locator('#seat').innerText(),/起身/);
  const served=await check({day:1,dish:'stew',cooked:1},{food:-2,water:-1});
  await snap('served');await key('j');
  await check({dish:'',hunger:Math.min(100,served.hunger+42),spirit:Math.min(100,served.spirit+12)},{food:0,water:0});
  await open();await tomorrow(2);
  await act('build','bench');await check({gear:['bench']},{steel:-3,wire:-1});
  await act('claim',0);await check({claimed:[0]},{cash:12,wire:2});
  await snap('filter');await act('build','filter');await check({gear:['bench','filter']},{steel:-2,wire:-2,cloth:-1});
  await tomorrow(3,{water:1});
  await act('buy','phone');await check({gear:['bench','filter','phone']},{cash:-38});
  await snap('job');await act('job');
  const job=await check({jobs:1},{food:-3,water:0,cash:30,rep:2}); // Filter replaces the water used.
  await snap('message');await act('phone');
  const done=await check({mail:1,battery:job.battery-15},{fuel:2,food:2,cash:0});
  assert.equal(done.bag.cash,94);await snap('delivered');
  await tomorrow(4,{water:1});
  await task.locator('.daySources summary').click();await snap('shortage');
  assert.match(await task.innerText(),/还差 1 金属/);assert.match(await task.innerText(),/路边仓库/);
  await act('gather',0);await check({hour:10},{steel:3,energy:-8});
  await act('build','frame');await check({day:4},{steel:-3,cloth:-1});
  await act('stock','steel');await check({hour:10},{cash:-17,steel:3});
  await act('build','shutter');await check({day:4},{steel:-5,wire:-2,cloth:-1});
  await act('until',14);await check({hour:14});
  await act('warn','storm');await wait(1600);await open();await snap('storm');
  await act('respond','device');await check({event:null,hour:16,hull:100},{cash:12,rep:2,energy:-8});
  await steps.nth(4).click();await act('until',22);await check({hour:22});await snap('late');
  await tab('map');await button(book,'gather',2).click();await check({day:5,hour:0},{energy:-8});
  await tab('start');await snap('midnight');assert.deepEqual(errors,[]);
  console.log('PASS four days, flight, meals, water, trade, messages, shortage, storm and midnight')
 }catch(e){await snap('failure').catch(()=>{});throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
