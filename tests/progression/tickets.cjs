// Real offline game, fresh Chrome profile. Only use player controls to change funds.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/tickets'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await b.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(12000);p.setDefaultNavigationTimeout(80000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const ready=async()=>{await p.locator('#load.done').waitFor({state:'attached',timeout:60000});await wait(800)};
 const snap=name=>p.screenshot({path:path.join(out,name+'.jpg'),quality:94});
 const resize=async(width,height)=>{await p.setViewportSize({width,height});await wait(220)};
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')).bag);
 const hud=p.locator('#hudTickets'),book=p.locator('#book[open]'),balance=book.locator('.bookhead .ticketBalance');
 const button=(a,x)=>book.locator('button[data-do="'+a+'"][data-ref="'+x+'"]').first();
 const act=(a,x='')=>button(a,x).click(),usb=x=>act('usbUI',x);
 async function check(target,amount,delta=''){
  await target.waitFor();
  assert.equal(await target.locator('strong').textContent(),String(amount));
  assert.deepEqual(await target.locator('.ticketChange').allTextContents(),delta?[delta]:[]);
  const r=await target.boundingBox(),v=p.viewportSize();
  assert(r.x>=0&&r.y>=0&&r.x+r.width<=v.width&&r.y+r.height<=v.height,'balance outside viewport');
  if(target===hud){
   const header=await p.locator('#hud header').boundingBox();
   assert(header.y+header.height<=r.y,'balance overlaps title or controls')
  }else{
   assert.equal((await saved()).cash,amount);
   assert(await book.locator('.bookhead').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'book header overflow')
  }
 }
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();
  await check(hud,70);await snap('cabin');
  await key('h');await hud.waitFor({state:'hidden'});await key('h');await hud.waitFor();
  for(const [w,h] of [[820,890],[844,390],[390,844]]){
   await resize(w,h);await check(hud,70);await snap('cabin'+w);
   await key('b');await check(balance,70);assert(!await hud.isVisible());
   if(w!==390)await key('Escape')
  }
  await act('tab','home');await act('suite');
  const studio=p.locator('#outfitter[open]'),ticket=studio.locator('.ticketBalance');
  await studio.locator('[data-finish="1"]').click();
  for(const [w,h] of [[844,390],[390,600]]){
   await resize(w,h);
   const top=(await ticket.boundingBox()).y;
   await studio.locator('[data-op="apply"]').scrollIntoViewIfNeeded();
   if(w===390)assert(await studio.locator('.fitScroll').evaluate(e=>e.scrollTop>0));
   assert.equal((await ticket.boundingBox()).y,top);
   assert.equal(await ticket.locator('strong').textContent(),'70');
   await snap('outfit'+w)
  }
  await studio.locator('[data-op="close"]').click();
  await resize(390,844);await check(hud,70);
  await key('b');await act('tab','trade');
  const left=(await balance.boundingBox()).x;
  assert(await book.locator('.supplies').evaluate(e=>{e.scrollLeft=e.scrollWidth;return e.scrollLeft>0}));
  assert.equal((await balance.boundingBox()).x,left);
  await act('stock','steel');await check(balance,53,'−17');await wait(220);await snap('debit');
  await act('sell','steel');await check(balance,64,'+11');await wait(220);await snap('credit');
  await key('Escape');await check(hud,64,'+11');
  await hud.locator('.ticketChange').waitFor({state:'detached',timeout:5000});
  await check(hud,64);
  await resize(1440,810);await key('4');await check(balance,64);
  await usb('buy:tower');await check(balance,14,'−50');await wait(220);await snap('charger');
  await usb('browse:shop');
  for(const [id,amount,price] of [['pro',8,6],['braid',4,4],['soft',2,2],['soft',0,2]]){
   await usb('buy:'+id);await check(balance,amount,'−'+price)
  }
  assert(await button('usbUI','buy:soft').isDisabled());await snap('zero');
  await usb('browse:bench');await usb('auto');await usb('boost');await usb('pause');
  const bag=await saved();assert(bag.energy<82);
  assert.equal(await book.locator('[data-store="energy"]').textContent(),String(bag.energy));
  await key('Escape');await key('y');await check(hud,490);
  await p.locator('#toast').filter({hasText:'满配参观'}).waitFor();
  await key('y');await check(hud,0);
  await p.locator('#toast').filter({hasText:'回到了自己的房车'}).waitFor();
  await p.reload();await enterGame(p);await ready();await check(hud,0);await key('b');await check(balance,0);
  await act('tab','trade');await act('stock','steel');await check(balance,0);
  assert(await book.locator('.bookfoot.err').isVisible());
  assert.deepEqual(errors,[]);
  console.log('PASS balances, receipts, viewport, hidden HUD, charging, guest and saved journey')
 }catch(e){await snap('failure').catch(()=>{});throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
