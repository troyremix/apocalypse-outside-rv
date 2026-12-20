// Build a winter room, then import the same trip with a second upstairs cabin.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/winter-room'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(90000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const book=p.locator('#book[open]'),winter=1024,sky=128;
 const action=(name,ref)=>book.locator('[data-do="'+name+'"]'+(ref?'[data-ref="'+ref+'"]':''));
 const stock=p.locator('#use').filter({hasText:'库存'});
 const floor=up=>p.locator('#loftBtn[aria-pressed="'+up+'"]').waitFor({state:'attached'});
 const toast=text=>p.locator('#toast.live').filter({hasText:text}).waitFor({state:'attached'});
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:90000});
  await wait(800);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function snap(name){
  await wait(350);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95});console.log(name)
 }
 async function workshop(){await key('2');await book.waitFor()}
 async function enter(button){
  await button.click();await book.waitFor({state:'hidden'});
  await floor(true);await stock.waitFor();await wait(450)
 }
 async function down(){
  await key('5');await floor(false);await toast('一楼');await wait(300)
 }
 async function check(expected){
  const actual=await read();
  for(const k of ['rig','bag','day','hour','turn','cooked','dish'])assert.deepEqual(actual[k],expected[k],k)
 }
 async function importTrip(s){
  await key('b');await book.waitFor();
  await action('tab','notes').first().click();
  await p.locator('#savein').setInputFiles({name:'upstairs.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(s))});
  await action('replace','read').click();await book.waitFor({state:'hidden'});await wait(1100)
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();await workshop();
  const start=await read();assert.equal(start.rig.owned,0);
  await enter(action('rigPreview','winterroom'));await check(start);
  await workshop();await action('rigPreviewExit').click();
  await action('rigPreviewExit').waitFor({state:'detached'});await check(start);
  await action('rig','craft:winterroom').click();await action('winterGo').waitFor();
  const {steel,wire,cloth}=start.bag;
  const built={...start,rig:{...start.rig,owned:winter,equipped:winter},
   bag:{...start.bag,steel:steel-3,wire:wire-1,cloth:cloth-2}};
  await check(built);
  await enter(action('winterGo'));await key('h');await snap('room');await key('h');await stock.waitFor();
  await key('e');await p.locator('#winterStock[open]').waitFor();
  for(const word of ['食材','净水','锅'])assert((await p.innerText('#winterStock')).includes(word));
  await floor(true);await snap('stock');await check(built);await p.click('#winterBack');await down();
  await p.reload();await ready();await check(built);
  await workshop();await action('rig','toggle:winterroom').click();
  await action('winterGo').waitFor({state:'detached'});
  await check({...built,rig:{...built.rig,equipped:0}});
  await action('rig','toggle:winterroom').click();await action('winterGo').waitFor();await check(built);
  await key('2');await book.waitFor({state:'hidden'});
  // With no glass loft, the normal upstairs shortcut leads to the winter room.
  await key('5');await floor(true);await stock.waitFor();await wait(500);await down();
  const both=await read();both.rig.owned|=sky;both.rig.equipped|=sky;
  await importTrip(both);await check(both);
  await workshop();await action('skyloftGo').waitFor();await action('winterGo').waitFor();await snap('both');
  await action('skyloftGo').click();await book.waitFor({state:'hidden'});
  await floor(true);await toast('星空舱');await down();
  // Square up with the passage, back into the adjoining loft, then walk
  // through the same threshold from the other direction without teleporting.
  await workshop();await enter(action('winterGo'));
  await p.mouse.move(780,352);await p.mouse.down();await p.mouse.move(706,352,{steps:3});await p.mouse.up();
  await p.keyboard.down('s');await stock.waitFor({state:'hidden'});await wait(380);await p.keyboard.up('s');
  await floor(true);await key('h');await snap('passage');await key('h');
  await p.keyboard.down('w');await stock.waitFor();await wait(940);await p.keyboard.up('w');
  await floor(true);await snap('return');await down();
  await p.setViewportSize({width:390,height:844});await wait(450);await workshop();
  await enter(action('winterGo'));await stock.click();await p.locator('#winterStock[open]').waitFor();await snap('portrait');await p.click('#winterBack');
  await down();await check(both);assert.deepEqual(errors,[]);
  console.log('PASS winter preview, crafting, stock, return, reload, reinstall, dual cabins and portrait.')
 }catch(e){await snap('failure');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
