'use strict';
// Offline Chrome, unmodified new game, aim at the actual brewer and stove.
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/cabin-rest'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.setDefaultTimeout(18000);p.setDefaultNavigationTimeout(100000);
 const read=()=>p.evaluate(()=>{
  const k=localStorage.getItem('weather.rover07.snowlight.v3')===null?'weather.rover07.snowlight.v2':'weather.rover07.snowlight.v3';
  const {spirit,turn,rig,bag}=JSON.parse(localStorage.getItem(k));return {spirit,turn,owned:rig.owned,bag}
 });
 const key=k=>p.keyboard.press(k),wait=t=>p.waitForTimeout(t);
 const book=p.locator('#book[open]'),act=(name,ref)=>book.locator('[data-do="'+name+'"]'+(ref?'[data-ref="'+ref+'"]':''));
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:90000});
  await wait(900);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function aim(id,name){
  await book.waitFor({state:'hidden'});await p.locator('#toast').filter({hasText:id==='skyloft'?/星空|登上/:/已步入车尾/}).waitFor({state:'attached'});await wait(700);
  const sky=id==='skyloft',dx=sky?201:-28,dy=sky?105:79;
  await p.mouse.move(560,300);await p.mouse.down();await p.mouse.move(560+dx,300+dy,{steps:5});await p.mouse.up();
  await p.locator('#use').filter({hasText:sky?'添一块柴':'手冲'}).waitFor();await key('e');await wait(370);
  const s=await read();console.log(name,s.spirit,s.turn,s.owned,await p.innerText('#toast'));
  await p.screenshot({path:path.join(out,name+'.jpg')});return s
 }
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();
  const gather=async()=>{await key('b');await act('tab','map').first().click();await act('gather','0').first().click();await key('Escape');await book.waitFor({state:'hidden'})};
  await gather();
  const start=await read();console.log('after one supply run',start.spirit,start.turn,start.owned);
  await key('2');await act('rigPreview','skyloft').click();const stove=await aim('skyloft','stove-preview');
  await key('2');await act('rigPreview','rearveranda').click();const coffee=await aim('rearveranda','coffee-preview');
  await key('2');await act('rigPreviewExit').click();await act('rig','craft:rearveranda').click();
  await act('verandaGo').click();const first=await aim('rearveranda','coffee-first');
  await key('e');await wait(250);const again=await read();
  await p.reload();await enterGame(p);await ready();await key('6');const reload=await aim('rearveranda','coffee-reload');
  await gather();const next=await read();await key('e');await wait(250);const restored=await read();
  console.log('next turn',next.spirit,restored.spirit);
  assert.deepEqual(stove,start);assert.deepEqual(coffee,start);assert.equal(first.spirit,start.spirit+6);
  assert.equal(first.turn,start.turn);assert.deepEqual(again,first);assert.deepEqual(reload,first);assert.deepEqual(errors,[]);
  assert.equal(next.turn,start.turn+1);assert.equal(restored.spirit,next.spirit+6);
  console.log('PASS preview isolation and one reward per turn across reload')
 }catch(e){await p.screenshot({path:path.join(out,'failure.jpg')});throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
