// node tests/cabin/lunch-box.cjs [offline HTML] [screenshot directory]
// Start a new trip in an isolated, temporary Chrome context. Import synthetic fixtures only.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/lunch-box'));
const saveKey='weather.rover07.snowlight.v3';
assert(fs.existsSync(game),'Missing offline HTML');fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1600,height:900},hasTouch:true}),errors=[];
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
 async function verify(dish,boxedDish){
  const current=await read();
  assert.deepEqual([current.dish,current.boxedDish],[dish,boxedDish]);
  return current
 }
 async function look(){
  await key('9');await shelf.waitFor();
  await p.click('#mealLook');await p.locator('#chiller.boxView').waitFor();await wait(1000)
 }
 async function fit(width,height,name){
  await p.setViewportSize({width,height});await wait(450);await snap(name);
  for(const sel of ['#mealLook','#mealTake','#coolExit']){
   const r=await p.locator(sel).boundingBox();
   assert(r.x>=-1&&r.y>=-1&&r.x+r.width<=width+1&&r.y+r.height<=height+1,sel+' clipped')
  }
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();await key('b');await tab('notes');
  const start=await read();
  async function load(id,food=12){
   const s={...start,quiet:true,boxedDish:id,bag:{...start.bag,food,energy:0,green:8,water:12}};
   if(!await book.count())await key('b');
   await tab('notes');await p.locator('#savein').setInputFiles({name:'meal.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(s))});
   await act('replace','read');await book.waitFor({state:'hidden'});await wait(1150);
   await verify('',id)
  }
  for(const [id,name] of [['stew','山野炖汤'],['pie','奶油蔬菜派'],['salad','温室沙拉'],['bun','黄油小面包']]){
   await load(id);await look();assert((await p.innerText('#coolMeals')).includes(name));await snap(id);
   await p.mouse.click(800,450);await shelf.waitFor({state:'hidden'});await wait(1000);
   const served=await verify(id,'');assert.equal(served.bag.energy,0);assert.equal(served.hour,start.hour);
   await key('Shift+j');await verify('',id);
   await key('b');await act('dayStep','3');
   assert((await book.innerText()).includes('取出'+name));
   await act('unpackMeal');await book.waitFor({state:'hidden'});await verify(id,'');
   await key('j');await verify('','')
  }
  console.log('PASS all four labels, actual box taps, cold storage without power and day-plan retrieval');
  await load('pie',11);await key('9');await shelf.waitFor();await p.click('#coolAll');await wait(1400);await snap('provisions');
  const cold=await verify('','pie');await p.click('#stewPrep');await wait(1550);await snap('tray');
  await p.click('#stewBack');await p.click('#coolExit');assert.deepEqual((await verify('','pie')).bag,cold.bag);
  await key('2');await act('rigPreview','winterseat');await book.waitFor({state:'hidden'});await wait(1600);
  await key('Shift+j');await verify('','pie');await key('2');await act('rigPreviewExit');
  console.log('PASS stocked fridge, prep and return, preview cannot remove a boxed meal');
  await act('rig','craft:winterroom');await act('rig','craft:winterseat');
  await act('winterSeatGo');await book.waitFor({state:'hidden'});await wait(1300);
  await key('Shift+j');const supper=await verify('pie','');
  await key('Shift+j');await verify('','pie');await look();
  await fit(844,390,'landscape');await fit(390,844,'portrait');
  await p.touchscreen.tap(195,422);await shelf.waitFor({state:'hidden'});await wait(850);
  const after=await verify('pie','');assert.deepEqual(after.bag,supper.bag);
  assert.match(await p.innerText('#hints'),/二层窗边餐座/);await snap('served');
  await key('j');await verify('','');
  assert.deepEqual(errors,[]);console.log('PASS upstairs, touch, seat retention, no duplicate debit, no network or runtime errors')
 }catch(e){await snap('failure').catch(()=>{});console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
