// Quote and order from the physical upstairs shelves in a fresh offline trip.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/winter-stock'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const desktop={width:1440,height:810},p=await browser.newPage({offline:true,viewport:desktop}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(90000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const book=p.locator('#book[open]'),panel=p.locator('#winterStock[open]');
 const action=(a,x)=>book.locator('[data-do="'+a+'"]'+(x?'[data-ref="'+x+'"]':'')).click();
 const buy=panel.locator('#winterBuy'),back=panel.locator('#winterBack'),greens=panel.locator('#winterGreens');
 const quote=panel.locator('#winterQuote'),status=panel.locator('#winterStatus');
 const shelf=p.locator('#use').filter({hasText:'库存'});
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:90000});
  await wait(800);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function snap(name){
  await wait(350);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95});console.log(name)
 }
 async function enter(preview=false){
  if(preview)await action('rigPreview','winterroom');else await action('winterGo');
  await book.waitFor({state:'hidden'});await shelf.waitFor();await wait(500)
 }
 async function open(){
  await shelf.waitFor();await key('e');await panel.waitFor();await quote.waitFor();
  assert.equal(await greens.isChecked(),false,'fresh order must not carry over extras')
 }
 async function choose(n,text,enabled=true){
  const button=panel.locator('[data-pots="'+n+'"]');
  await button.click();assert.equal(await button.getAttribute('aria-pressed'),'true');
  assert.match(await quote.innerText(),text);assert.equal(await buy.isEnabled(),enabled)
 }
 async function closed(expected,items={}){
  await panel.waitFor({state:'hidden'});await shelf.waitFor();
  const s=await read();assert.deepEqual(s.bag,{...expected.bag,...items});
  for(const k of ['rig','day','hour','turn','dish','cooked','hunger','spirit'])assert.deepEqual(s[k],expected[k],k);
  return s
 }
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();await key('2');await book.waitFor();
  const start=await read(),seven=/食材\s*7.*净水\s*1.*\b23\s*路票/;
  assert.deepEqual([start.bag.food,start.bag.water,start.bag.cash],[7,6,70]);
  await enter(true);await open();await choose(7,seven,false);
  assert.match(await status.innerText(),/试住/);await back.click();await closed(start);
  await key('2');await action('rigPreviewExit');await action('rig','craft:winterroom');
  await enter();const installed=await read();assert(installed.rig.equipped&1024);
  await open();await choose(4,/食材\s*1.*\b3\s*路票/);
  assert.doesNotMatch(await quote.innerText(),/净水/,'six waters already cover four pots');
  await choose(10,/食材\s*13.*净水\s*4.*\b47\s*路票/);
  await greens.check();await key('Escape');await closed(installed);
  await open();await choose(7,seven);await snap('offer');
  await p.evaluate(()=>{
   const raw=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    if(k==='weather.rover07.snowlight.v3'){
     Storage.prototype.setItem=raw;throw new DOMException('quota','QuotaExceededError')
    }
    return raw.call(this,k,v)
   }
  });
  await buy.click();assert.match(await status.innerText(),/已恢复/);
  assert.deepEqual(await read(),installed,'failed save must not spend tickets');
  assert.match(await panel.locator('#winterCash').innerText(),/70/);
  await buy.click();
  const filled=await closed(installed,{food:14,water:7,cash:47});
  await shelf.filter({hasText:/7\s*锅/}).waitFor();
  await open();await choose(7,/备足.*7\s*锅/,false);await snap('full');
  await back.click();await closed(filled);
  await p.reload();await enterGame(p);await ready();await key('2');await enter();await closed(filled);
  await open();await choose(7,/备足/,false);
  await choose(10,/食材\s*6.*净水\s*3.*\b24\s*路票/);
  await p.setViewportSize({width:390,height:844});await wait(450);
  await greens.check();assert.match(await quote.innerText(),/鲜蔬\s*2.*\b36\s*路票/);
  await snap('portrait');
  for(const control of [buy,back]){
   const b=await control.boundingBox();
   assert(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=391&&b.y+b.height<=845,'portrait action clipped')
  }
  await buy.click();const ten=await closed(filled,{food:20,water:10,green:2,cash:11});
  // A second optional crate costs 12 tickets. Reach the shortage without editing a save.
  await p.setViewportSize(desktop);await wait(400);await open();await choose(10,/备足/,false);
  await greens.check();assert.match(await quote.innerText(),/鲜蔬\s*2.*\b12\s*路票/);
  assert.match(await status.innerText(),/差\s*1\s*路票/);assert(await buy.isDisabled());
  await snap('short');await back.click();await closed(ten);
  await key('h');await snap('stocks');await key('h');
  assert.deepEqual(errors,[]);
  console.log('PASS preview, 4/7/10-pot quotes, cancellation, exact costs, full shelf, reload, portrait and shortage.')
 }catch(e){await snap('failure');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
