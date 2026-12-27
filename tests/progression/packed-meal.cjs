// node tests/progression/packed-meal.cjs [offline HTML] [screenshot directory]
// Start a new trip in an isolated, temporary Chrome context. No imported saves.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/packed-meal'));
const saveKey='weather.rover07.snowlight.v3';
assert(fs.existsSync(game),'Missing offline HTML');fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.setDefaultNavigationTimeout(100000);p.setDefaultTimeout(22000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey);
 const book=p.locator('#book[open]'),shelf=p.locator('#chiller[open]');
 const btn=(a,x='')=>book.locator('button[data-do="'+a+'"][data-ref="'+x+'"]').first();
 const act=(a,x)=>btn(a,x).click(),tab=x=>book.locator('.jNav [data-do=tab][data-ref="'+x+'"]').click();
 const snap=async name=>{await wait(350);await p.screenshot({path:path.join(out,name+'.jpg'),quality:94})};
 const ready=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:95000});
  await wait(850);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 async function desk(){
  await p.locator('dialog[open]').first().waitFor({state:'hidden'});
  await p.locator('#drinkOpen').waitFor({state:'attached'});
  await p.locator('#matte.black').waitFor({state:'detached'});await wait(450);
  assert.match(await p.innerText('#hints'),/享用山野炖汤/)
 }
 async function check(before,changes={}){
  const s=await read(),expected={...before,...changes};
  for(const k of ['bag','dish','boxedDish','cooked','day','hour','turn','hunger','spirit','agenda'])
   assert.deepEqual(s[k],expected[k],k);
  return s
 }
 async function cook(before){
  await act('cook','stew');await desk();
  const {bag,hour,turn,cooked,hunger,spirit}=before;
  return check(before,{bag:{...bag,food:bag.food-2,water:bag.water-1},dish:'stew',
   hour:hour+1,turn:turn+1,cooked:cooked+1,hunger:hunger-3,spirit:spirit-1})
 }
 async function eat(before){
  await key('j');
  const s=await check(before,{dish:'',hunger:Math.min(100,before.hunger+42),spirit:Math.min(100,before.spirit+12),
   agenda:{...before.agenda,ate:true}});
  assert.deepEqual(s.log.slice(1),before.log,'Exactly one meal entry');
  assert.match(s.log[0],/山野炖汤/);
  return s
 }
 // Refuse one write to this test profile only. Check storage and the restored UI
 // before retrying the action, so an in-memory move cannot hide behind old data.
 async function rejectWrite(action,before){
  await p.evaluate(k=>{
   const original=Storage.prototype.setItem;
   Storage.prototype.setItem=function(name,value){
    if(name===k){Storage.prototype.setItem=original;throw new DOMException('quota','QuotaExceededError')}
    return original.call(this,name,value)
   }
  },saveKey);
  await act(action);await book.locator('.bookfoot.err').filter({hasText:'未能保存'}).waitFor();
  const actual=await check(before);assert.deepEqual(actual.log,before.log);
  assert.equal(await btn('packMeal').count(),Number(!!before.dish));
  assert.equal(await btn('unpackMeal').count(),Number(!!before.boxedDish));
  assert(await btn(action).isEnabled())
 }
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();await key('b');await book.waitFor();
  const start=await read();assert.deepEqual([start.dish,start.boxedDish,start.cooked],['','',0]);
  // Leave enough room for the first bowl's full +42/+12 using ordinary controls.
  if(!start.quiet){await tab('danger');await act('quiet')}
  await tab('camp');for(let i=0;i<4;i++)await act('power');
  await tab('home');const prep=await read();
  const first=await cook(prep),packed={dish:'',boxedDish:'stew'};
  await key('b');await tab('home');await rejectWrite('packMeal',first);
  await act('packMeal');const box=await check(first,packed);
  await rejectWrite('unpackMeal',box);await act('unpackMeal');await desk();await check(first);
  await key('Shift+j');await check(box);await key('Shift+j');await check(first);
  await key('9');await shelf.locator('#mealStore').click();await shelf.waitFor();
  await check(box);assert(await shelf.locator('#mealTake').isEnabled());await wait(1100);await snap('fridge');
  await key('Escape');await shelf.waitFor({state:'hidden'});
  console.log('PASS journal, desk shortcut, fridge storage, failed moves and no duplicate costs');

  await key('j');const both=await cook(box);
  assert.deepEqual([both.dish,both.boxedDish,both.cooked],['stew','stew',2]);
  assert(both.hunger<=58&&both.spirit<=88,'Expected uncapped first meal');
  await key('Shift+j');await check(both);
  await key('b');await tab('home');
  for(const a of ['packMeal','unpackMeal'])assert(await btn(a).isDisabled(),a+' must not overwrite a meal');
  await snap('both');await rejectWrite('eat',both);
  await key('Escape');await book.waitFor({state:'hidden'});
  const eaten=await eat(both);assert.equal(eaten.boxedDish,'stew');
  // A rapid second J is the same gesture. The dedicated home key still
  // opens the journal immediately, before the spoon has returned.
  await key('j');assert(!await book.isVisible());
  await key('1');await act('linger','day');await book.waitFor({state:'hidden'});await wait(950);
  const morning=await check(eaten,{day:eaten.day+1,hour:8,turn:eaten.turn+1,
   spirit:Math.min(100,eaten.spirit+20),agenda:{...eaten.agenda,day:eaten.day+1,ate:false}});
  console.log('PASS two bowls, no overwrite, failed eating, full bonus once and overnight storage');

  await p.reload();await enterGame(p);await ready();await check(morning);
  await key('9');await shelf.locator('#mealTake').click();await desk();
  const served=await check(morning,{dish:'stew',boxedDish:''});await snap('morning');
  const done=await eat(served);
  assert.deepEqual([done.dish,done.boxedDish,done.hunger,done.spirit],['','',100,100]);
  await p.locator('body.tasting').waitFor({state:'detached'});
  await key('Shift+j');await key('j');await book.locator('[data-do=cook]').first().waitFor();
  for(const a of ['packMeal','unpackMeal','eat'])assert.equal(await btn(a).count(),0);
  await check(done);await p.reload();await enterGame(p);await ready();await check(done);
  assert.deepEqual(errors,[]);console.log('PASS reload, return to desk, capped meal bonus, no duplicate serving or reward')
 }catch(e){await snap('failure').catch(()=>{});console.error(errors.slice(0,4));throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
