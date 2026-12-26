// The upstairs table and the downstairs desk must share one persistent meal.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/winter-seat'));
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
 const book=p.locator('#book[open]'),room=1024,seat=2048;
 const action=(name,ref)=>book.locator('[data-do="'+name+'"]'+(ref?'[data-ref="'+ref+'"]':''));
 const seatCraft=action('rig','craft:winterseat'),go=action('winterSeatGo'),toggle=action('rig','toggle:winterroom');
 const toast=text=>p.locator('#toast.live').filter({hasText:text}).waitFor({state:'attached'});
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:90000});
  await wait(800);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function snap(name){
  await wait(500);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95});console.log(name)
 }
 async function view(name){
  await key('h');await p.locator('body.silent').waitFor({state:'attached'});await snap(name);
  await key('h');await p.locator('body.silent').waitFor({state:'detached'})
 }
 async function position(up,sitting){
  await p.locator('#loftBtn[aria-pressed="'+up+'"]').waitFor({state:'attached'});
  await p.locator('#seat').filter({hasText:sitting?'起身':'坐下'}).waitFor({state:'attached'})
 }
 async function workshop(){await key('2');await book.waitFor()}
 async function sit(button=go){
  await button.click();await book.waitFor({state:'hidden'});
  await position(true,true);await wait(500)
 }
 async function check(expected){
  const actual=await read();
  for(const k of ['rig','bag','day','hour','turn','cooked','dish'])assert.deepEqual(actual[k],expected[k],k);
  return actual
 }
 async function cook(before,up){
  await key('j');await action('cook','stew').click();await book.waitFor({state:'hidden'});
  await toast(up?/山野炖汤.*二层.*享用/:/山野炖汤.*窗边/);
  await position(up,true);await wait(500);
  return check({...before,dish:'stew',cooked:before.cooked+1,turn:before.turn+1,hour:before.hour+1,
   bag:{...before.bag,food:before.bag.food-2,water:before.bag.water-1}})
 }
 async function eat(before,click=false){
  if(click)await p.mouse.click(193,509);else await key('j');await toast(/山野炖汤.*饱腹/);await position(true,true);
  const s=await check({...before,dish:''});
  assert.equal(s.agenda.ate,true);assert.equal(s.hunger,Math.min(100,before.hunger+42));
  assert.equal(s.spirit,Math.min(100,before.spirit+12));return s
 }
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();await workshop();
  const start=await read();assert.equal(start.rig.owned,0);
  assert.equal(await seatCraft.count(),0,'a dining seat needs a winter room');
  await sit(action('rigPreview','winterseat'));await key('j');await toast(/试坐.*安装/);
  assert(!await book.isVisible(),'preview must not open cooking');await check(start);await snap('preview');
  await workshop();await action('rigPreviewExit').click();await position(false,false);await check(start);
  await action('rig','craft:winterroom').click();await seatCraft.waitFor();
  const cabin=await read();assert.equal(cabin.rig.equipped,room);
  await seatCraft.click();await go.waitFor();
  const {steel,wire,cloth}=cabin.bag;
  const built=await check({...cabin,rig:{...cabin.rig,owned:room|seat,equipped:room|seat},
   bag:{...cabin.bag,steel:steel-1,wire:wire-1,cloth:cloth-2}});
  await sit();const first=await cook(built,true);await view('soup');
  const eaten=await eat(first);await view('empty');
  await key('c');await position(true,false);await wait(500);
  await p.locator('#use').filter({hasText:'餐座'}).waitFor();
  await view('booth');await key('e');await position(true,true);await wait(500);
  await key('5');await position(false,false);await wait(500);
  // Carry a downstairs meal up, stow the entire room and restore it without repaying.
  const second=await cook(eaten,false);
  await workshop();await sit();await toast(/山野炖汤.*带上楼/);await check(second);
  await workshop();await toggle.click();await position(false,false);await go.waitFor({state:'detached'});
  const stowed=await read();assert.equal(stowed.rig.owned,room|seat);assert.equal(stowed.rig.equipped&room,0);
  await check({...second,rig:stowed.rig});
  const summary=async n=>assert((await book.innerText()).includes('已拥有 2 / 14　·　使用中 '+n));
  await summary(0);await snap('stowed');
  await p.reload();await enterGame(p);await ready();await workshop();await summary(0);await check(stowed);
  await toggle.click();await go.waitFor();await check(second);await summary(2);
  await p.reload();await enterGame(p);await ready();await check(second);
  await p.setViewportSize({width:390,height:844});await wait(500);
  await workshop();await sit();await view('portrait');await check(second);await eat(second,true);
  assert.deepEqual(errors,[]);
  console.log('PASS winter seat preview, prerequisite, crafting, upstairs and downstairs stew, stowing, reload and portrait.')
 }catch(e){await snap('failure');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
