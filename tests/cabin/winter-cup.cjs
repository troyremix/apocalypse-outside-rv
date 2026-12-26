// One real cup across the desk, the winter room and the heated passenger seat.
// New offline browser context, public controls only. Never import a player's save.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--mute-audio','--disable-background-networking']});
 const p=await browser.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(20000);p.setDefaultNavigationTimeout(95000);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const book=p.locator('#book[open]'),hints=p.locator('#hints'),drinking=p.locator('body.drinking');
 const button=(a,x='')=>book.locator('button[data-do="'+a+'"][data-ref="'+x+'"]').first();
 const heat=p.locator('#seatHeat'),passengerSip=p.locator('#seatSip'),cafe=p.locator('#cafe[open]');
 const toast=text=>p.locator('#toast.live').filter({hasText:text}).waitFor({state:'attached'});
 const workshop=async()=>{await key('2');await p.locator('#book[open][data-page="rig"]').waitFor()};
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:90000});
  await wait(850);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function position(up,sitting){
  await p.locator('#loftBtn[aria-pressed="'+up+'"]').waitFor({state:'attached'});
  await p.locator('#seat').filter({hasText:sitting?'起身':'坐下'}).waitFor({state:'attached'});
  await wait(520)
 }
 async function upstairs(preview=false){
  if(preview)await button('rigPreview','winterseat').click();
  else await button('winterSeatGo').click();
  await book.waitFor({state:'hidden'});await position(true,true);
  assert.match(await hints.innerText(),/餐座/)
 }
 async function check(before,sips){
  const s=await read();assert.equal(s.sips,sips,'one shared sip counter');
  for(const k of ['drink','blend','drinks','reserve','bag','warmSeat','rig','dish','cooked','day','hour','turn','stamp','hunger','spirit','agenda'])
   assert.deepEqual(s[k],before[k],k);
  assert.equal(await cafe.count(),0,'T must not open the cafe');
  return s
 }
 async function sip(){
  await key('t');await drinking.waitFor({state:'attached'});
  await drinking.waitFor({state:'detached',timeout:45000});
  assert.equal(await cafe.count(),0)
 }
 async function silent(on){
  await key('h');await p.locator('body.silent').waitFor({state:on?'attached':'detached'})
 }
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();await workshop();
  const initial=await read();assert.equal(initial.sips,0);assert.equal(initial.rig.owned,0);
  await upstairs(true);await key('t');await toast(/试坐/);
  assert.equal(await drinking.count(),0);await check(initial,0);
  await silent(true);await key('t');await wait(250);assert.equal(await drinking.count(),0);
  await check(initial,0);await silent(false);
  await workshop();await button('rigPreviewExit').click();await position(false,false);
  await check(initial,0);
  console.log('PASS preview blocks T with and without HUD, no cafe or charge');

  // Pay tickets for the cabin so the starter cloth also covers a passenger blanket.
  await button('rig','buy:winterroom').click();await button('rig','craft:winterseat').click();
  await key('Escape');await book.waitFor({state:'hidden'});
  const built=await read(),bag=initial.bag;
  assert.equal(built.rig.equipped,3072);
  assert.deepEqual(built.bag,{...bag,cash:bag.cash-48,steel:bag.steel-1,wire:bag.wire-1,cloth:bag.cloth-2});
  await key('Shift+c');await p.locator('#seatFit').waitFor();await wait(500);await p.click('#seatFit');
  await heat.waitFor();await heat.click();await p.locator('#seatHeat:disabled').waitFor();
  const heated=await read();
  assert.deepEqual(heated.warmSeat,{style:0,until:(initial.day-1)*24+initial.hour+2});
  assert.deepEqual(heated.bag,{...built.bag,steel:built.bag.steel-1,wire:built.bag.wire-1,cloth:built.bag.cloth-2,energy:built.bag.energy-1});
  // Plain tea grants spirit once per turn. Moving seats and refilling must not reward it again.
  const hot={...heated,stamp:heated.turn+1,spirit:Math.min(100,heated.spirit+4)};
  await key('c');await position(false,false);await key('c');await position(false,true);
  assert.match(await hints.innerText(),/窗边书桌/);
  await sip();await check(hot,1);await sip();await check(hot,2);
  await workshop();await upstairs();await check(hot,2);assert.match(await hints.innerText(),/余\s*2\s*口/);
  await silent(true);await sip();await check(hot,3);
  assert.equal(await p.locator('body.silent').count(),1,'sip should leave the view unobstructed');
  await silent(false);assert.match(await hints.innerText(),/余\s*1\s*口/);
  await key('c');await position(true,false);await check(hot,3);
  console.log('PASS desk 2/4 to upstairs 1/4, hidden HUD sip and stand');

  await p.reload();await enterGame(p);await ready();await check(hot,3);
  await key('Shift+c');await heat.waitFor();await wait(500);
  assert(await heat.isDisabled());assert.match(await passengerSip.innerText(),/1\/4/);
  await sip();await check(hot,4);assert.match(await passengerSip.innerText(),/续/);
  await key('t');await toast(/重新倒满/);await check(hot,0);
  await passengerSip.filter({hasText:/4\/4/}).waitFor();
  await workshop();await upstairs();await check(hot,0);
  assert.match(await hints.innerText(),/余\s*4\s*口/);
  console.log('PASS reload, paid warmth, last sip and refill shared with upstairs');

  await key('y');await toast(/满配参观/);await workshop();await upstairs();
  await sip();assert.match(await hints.innerText(),/余\s*3\s*口/);await check(hot,0);
  await key('y');await toast(/回到了自己的房车/);await check(hot,0);
  await workshop();await upstairs();assert.match(await hints.innerText(),/余\s*4\s*口/);
  console.log('PASS guest sip isolated, original cup intact');

  // Keep three sips of plain tea while serving a special in the same mug.
  await sip();await check(hot,1);
  await key('Shift+t');await cafe.waitFor();
  await p.click('[data-milk="100"]');await p.click('#cafeMake');
  await cafe.locator('#cafeDesk:enabled').waitFor({timeout:45000});await p.click('#cafeExit');
  await cafe.waitFor({state:'hidden'});const made=await read();
  assert.deepEqual(made.blend,{base:5,milk:100,sips:0,served:true});
  assert.deepEqual(made.bag,{...hot.bag,energy:hot.bag.energy-1});
  await sip();await sip();const half=await read();
  assert.deepEqual(half.blend,{...made.blend,sips:2});assert.equal(half.sips,1);
  assert.equal(half.spirit,Math.min(100,made.spirit+4));assert.equal(half.hunger,Math.min(100,made.hunger+4));
  await p.reload();await enterGame(p);await ready();await workshop();await upstairs();await check(half,1);
  await sip();await sip();assert.match(await hints.innerText(),/换回/);
  await key('t');await toast(/换回了原来/);
  await check({...half,blend:null},1);assert.match(await hints.innerText(),/余\s*3\s*口/);
  assert.deepEqual(errors,[]);
  console.log('PASS latte survives reload, no bonus duplication and original drink restored, offline console clean')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
