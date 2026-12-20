// Use the journal importer and physical layout controls in an offline, disposable trip.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/desk-placement'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(90000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v2')));
 const book=p.locator('#book[open]'),panel=p.locator('#arrange[open]');
 const click=(a,n)=>panel.locator('[data-'+a+'="'+n+'"]').click();
 const op=n=>click('op',n),prop=i=>click('prop',i);
 const home=[[0,0,0],[0,0,0]],pose=async()=> (await read()).deskPose;
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:65000});
  await wait(800);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function snap(name){
  await wait(330);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95});console.log(name)
 }
 async function fine(enabled){
  if(await panel.evaluate(el=>el.classList.contains('fine'))!==enabled)await op('fine');
  await p.locator('#arrange[open]'+(enabled?'.fine':':not(.fine)')).waitFor()
 }
 async function loadLegacy(){
  await key('b');await book.waitFor();
  const s=await read();delete s.deskPose;
  await book.locator('[data-do="tab"][data-ref="notes"]').first().click();
  await p.locator('#savein').setInputFiles({name:'slots.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(s))});
  await book.locator('[data-do="replace"][data-ref="read"]').click();
  await book.waitFor({state:'hidden'});await wait(1100);
  assert.deepEqual(await pose(),home,'an older trip restores its slots at zero offset')
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();await loadLegacy();
  const base=await read();assert.deepEqual(base.layout,[1,2,4,5,7,8]);
  await key('z');await panel.waitFor();await prop(0);await fine(true);
  const frame=await panel.locator('.focusView').boundingBox();
  const cx=Math.round(frame.width*.34),cy=Math.round(frame.height*.47);
  await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx,cy+27,{steps:3});
  assert.deepEqual(await pose(),home,'live drag does not write storage');
  await p.mouse.up();assert((await pose())[0][1]>0,'desk plane drag');
  await op('undo');assert.deepEqual(await pose(),home);
  await key('ArrowDown');assert.deepEqual(await pose(),[[0,1,0],home[1]]);
  await key('ArrowUp');assert.deepEqual(await pose(),home);
  for(let n=0;n<2;n++)await key('ArrowDown');
  const moved=await pose();assert.deepEqual(moved,[[0,2,0],home[1]]);
  await op('cw');const turned=await pose();
  assert.equal(turned[0][2],1,'one clockwise 15-degree detent');
  assert.deepEqual(turned[0].slice(0,2),moved[0].slice(0,2));
  await op('undo');assert.deepEqual(await pose(),moved);
  await fine(true);await op('cw');await op('ccw');assert.deepEqual(await pose(),moved);
  await op('cw');await op('resetPose');assert.deepEqual(await pose(),home);
  await op('undo');assert.deepEqual(await pose(),turned);
  await fine(true);await snap('journal');await fine(false);
  // A conventional slot exchange and a storage action must remain reversible.
  await click('slot',1);assert.deepEqual((await read()).layout,[2,1,4,5,7,8]);
  await op('undo');assert.deepEqual((await read()).layout,base.layout);assert.deepEqual(await pose(),turned);
  await op('store');assert.equal((await read()).layout[0],0);
  await op('undo');assert.deepEqual((await read()).layout,base.layout);assert.deepEqual(await pose(),turned);
  await prop(1);await fine(true);await key('ArrowRight');
  assert.deepEqual((await pose())[1],[1,0,0]);
  await key('ArrowLeft');assert.deepEqual(await pose(),turned);
  await p.setViewportSize({width:390,height:844});await wait(500);
  await op('cw');const both=await pose();
  assert.deepEqual(both[0],turned[0]);assert.deepEqual(both[1],[0,0,turned[0][2]]);
  assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'portrait controls overflow horizontally');
  await snap('portrait');await op('ccw');assert.deepEqual(await pose(),turned);
  await op('cw');await fine(false);await panel.locator('.finish[data-op="done"]').click();
  await panel.waitFor({state:'hidden'});
  await p.reload();await ready();assert.deepEqual(await pose(),both,'both individual poses survive reload');
  const end=await read();
  for(const k of ['layout','bag','gear','day','hour','turn','table','sips','photos'])assert.deepEqual(end[k],base[k],k);
  await p.setViewportSize({width:1440,height:810});await key('z');await panel.waitFor();
  await prop(1);await fine(true);await snap('camera');
  assert.deepEqual(errors,[]);
  console.log('PASS legacy layout, translation, rotation, reset, undo, swap, storage, portrait and reload.')
 }catch(e){await snap('failure');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
