// node tests/progression/usb-guard.cjs [offline HTML] [screenshot directory]
// The only imported fixtures are copies of this temporary browser's own new trip.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/usb-guard'));
const saveKey='weather.rover07.snowlight.v3';
assert(fs.existsSync(game),'Missing offline HTML');fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await b.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.setDefaultNavigationTimeout(100000);p.setDefaultTimeout(22000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey);
 const book=p.locator('#book[open]'),guard=book.locator('.usbGuard');
 const btn=ref=>book.locator('button[data-do="usbUI"][data-ref="'+ref+'"]').first();
 const act=ref=>btn(ref).click(),tab=id=>book.locator('.jNav [data-do="tab"][data-ref="'+id+'"]').click();
 const ready=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:95000});
  await wait(750);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 const open=async()=>{await key('4');await book.locator('.usbPage').waitFor()};
 const snap=async name=>{await wait(200);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95});console.log('Frame',name)};
 const charge=s=>3600*s.usb.battery.mac+s.usb.progress.mac;
 const balance=s=>s.bag.energy*90000+s.usb.reserve+charge(s);
 async function load(s){
  await tab('notes');
  await p.setInputFiles('#savein',{name:'usb-test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(s))});
  await book.locator('button[data-do="replace"][data-ref="read"]').click();
  await book.waitFor({state:'hidden'});await p.locator('#matte.black').waitFor({state:'detached'});
  await wait(650);await open()
 }
 async function state(floor,status,watts){
  const s=await read();assert.equal(s.usb.floor,floor);
  assert.equal(await guard.locator('[aria-pressed="true"]').count(),1);
  assert.equal(await btn('floor:'+floor).getAttribute('aria-pressed'),'true');
  assert.equal(await book.locator('[data-usb-stat]').innerText(),status);
  assert.equal(await book.locator('[data-usb-total]').innerText(),String(watts));
  assert.equal(await btn('boost').isDisabled(),!watts);
  return s
 }
 async function fit(width,height,name){
  await p.setViewportSize({width,height});await wait(300);await guard.scrollIntoViewIfNeeded();
  const result=await book.evaluate(el=>{
   const widths=['.jScroll','.usbPage','.usbGuard','.usbFloor'].map(q=>{
    const e=el.querySelector(q);return [q,e.scrollWidth-e.clientWidth]
   });
   const floors=[...el.querySelectorAll('.usbGuard button')].map(b=>{
    const r=b.getBoundingClientRect();
    return {id:b.dataset.ref,inside:r.width>0&&r.left>=-1&&r.right<=innerWidth+1,
     hit:b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
   });
   return {widths,floors}
  });
  for(const [id,delta] of result.widths)assert(delta<=1,id+' overflow '+delta+' at '+width);
  assert.deepEqual(result.floors.map(x=>x.id),['floor:0','floor:12','floor:24','floor:36']);
  for(const f of result.floors)assert(f.inside&&f.hit,f.id+' clipped or blocked at '+width);
  await snap(name)
 }
 // Use the real rendered buttons in one event-loop task so the foreground
 // one-minute charging tick cannot land between exact 10-minute simulations.
 const steps=refs=>p.evaluate(({refs,saveKey})=>refs.map(ref=>{
  const button=document.querySelector('#book[open] button[data-do="usbUI"][data-ref="'+ref+'"]');
  if(!button||!button.getClientRects().length||button.disabled)throw Error('Unavailable USB control '+ref);
  button.click();
  const s=JSON.parse(localStorage.getItem(saveKey)),text=field=>document.querySelector('#book [data-usb-'+field+']').textContent;
  return {energy:s.bag.energy,reserve:s.usb.reserve,mac:s.usb.battery.mac,partial:s.usb.progress.mac,
   status:text('stat'),budget:text('budget').replace(/\s/g,''),watts:Number(text('total'))}
 }),{refs,saveKey});
 async function crank(){
  await tab('camp');await book.locator('[data-do="power"]').first().click();await tab('usb')
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();await open();
  const fresh=await read();assert.equal(fresh.usb.hub,'');assert.equal(fresh.usb.floor,0);assert.equal(await guard.count(),0);
  const old=structuredClone(fresh);old.bag.energy=25;old.quiet=true;delete old.usb.floor;
  await load(old);assert.equal((await read()).usb.floor,0);assert.equal(await guard.count(),0);
  await act('buy:mini');await guard.waitFor();
  const bought=await state(0,'待接线',0);
  assert.equal(bought.bag.cash,old.bag.cash-16);assert.equal(bought.bag.energy,25);
  assert.equal(bought.usb.reserve,0);assert.equal(bought.usb.battery.mac,16);
  const legacy=structuredClone(bought);delete legacy.usb.floor;
  await load(legacy);assert.deepEqual((await state(0,'待接线',0)).usb,bought.usb);
  console.log('PASS default off with no hub and legacy USB saves with and without hardware');
  await act('floor:24');await state(24,'待接线',0);
  assert.match(await guard.locator('[data-usb-budget]').innerText(),/可用车电\s*1\D+0\s*Wh/);
  // Fail just this setting write and check both persisted and visible selection.
  await p.evaluate(k=>{
   const original=Storage.prototype.setItem;
   Storage.prototype.setItem=function(name,value){
    if(name===k){Storage.prototype.setItem=original;throw new DOMException('quota','QuotaExceededError')}
    return original.call(this,name,value)
   }
  },saveKey);
  await act('floor:36');await book.locator('.bookfoot.err').waitFor();
  assert.match(await book.innerText(),/未能保存/);await state(24,'待接线',0);
  const [plug,...ticks]=await steps(['plug:mac',...Array(5).fill('boost')]);
  assert.equal(plug.watts,30);assert.equal(plug.status,'正在充电');
  for(const [i,t] of ticks.entries()){
   const left=20-5*i;
   assert.deepEqual(t,{energy:24,reserve:left*3600,mac:21+5*i,partial:0,
    status:left?'使用余量':'留电待机',budget:'可用车电0·已付余量'+left+'Wh',watts:left?30:0})
  }
  const stopped=await state(24,'留电待机',0);
  assert.equal(balance(stopped),balance(bought));assert.deepEqual(stopped.bag,{...bought.bag,energy:24});
  for(const k of ['turn','hour','day','legs'])assert.equal(stopped[k],bought[k],k);
  await fit(1440,810,'desktop');await fit(1280,720,'compact');await fit(390,844,'portrait');await fit(844,390,'landscape');
  await p.setViewportSize({width:1440,height:810});await wait(1150);
  assert.deepEqual((await read()).usb,stopped.usb);
  await p.reload();await ready();await open();
  const reopened=await state(24,'留电待机',0);assert.deepEqual(reopened.usb,stopped.usb);assert.deepEqual(reopened.bag,stopped.bag);
  console.log('PASS one vehicle point for five 5 Wh boosts, prepaid reserve, standby, persistence and three layouts');
  const [lowered,boosted,paused]=await steps(['floor:12','boost','pause']);
  assert.equal(lowered.status,'正在充电');assert.equal(lowered.watts,30);
  assert.equal(boosted.energy,23);assert.equal(boosted.reserve,72000);assert.equal(boosted.mac,46);
  assert.equal(paused.status,'已暂停');assert.equal(paused.watts,0);
  await act('floor:36');const manual=await state(36,'已暂停',0);
  assert.equal(balance(manual),balance(stopped));await snap('paused');
  await crank();await wait(1250);
  const filled=await state(36,'已暂停',0);assert.deepEqual(filled.usb,manual.usb);
  assert.equal(filled.bag.energy,manual.bag.energy+36);assert.equal(filled.turn,manual.turn+1);
  await act('floor:0');await state(0,'已暂停',0);
  await act('pause');await state(0,'正在充电',30);
  await p.waitForFunction(({k,amount})=>JSON.parse(localStorage.getItem(k)).usb.reserve<amount,{k:saveKey,amount:filled.usb.reserve});
  assert.equal(balance(await read()),balance(filled));
  // A second branch starts in automatic standby, without a user pause.
  await load(stopped);await state(24,'留电待机',0);await crank();
  const resumed=await read();
  assert.equal(resumed.usb.floor,24);assert.equal(resumed.usb.paused,false);
  assert.equal(resumed.turn,stopped.turn+1);assert(charge(resumed)>charge(stopped));
  assert(resumed.bag.energy>=24&&resumed.bag.energy<stopped.bag.energy+36);
  assert.equal(balance(resumed),balance(stopped)+36*90000);
  await snap('recharged');assert.deepEqual(errors,[]);
  console.log('PASS lower floor, manual pause precedence, automatic restart after recharging and energy conservation')

  // In a real foreground session the last 4 Wh must run out, even below
  // the selected threshold. A side glance should agree with the bench.
  await load({...stopped,bag:{...stopped.bag,energy:22},usb:{...stopped.usb,reserve:14400}});
  await state(24,'使用余量',30);await snap('credit');
  await key('Escape');await key('p');await p.click('#startGame');
  await p.locator('#deskCharge').waitFor();await wait(900);await key('4');
  const panel=p.locator('#deskReadout');await panel.waitFor();
  await panel.filter({hasText:'留电待机'}).waitFor({timeout:35000});
  assert.match(await panel.innerText(),/0 W.*留电待机.*24/);
  const dry=await read();assert.equal(dry.usb.reserve,0);assert.equal(dry.bag.energy,22);
  assert.equal(charge(dry),charge(stopped)+14400);await snap('card-view');
  await p.setViewportSize({width:390,height:844});await wait(850);
  const area=await panel.boundingBox();assert(area.x>=0&&area.x+area.width<=391&&area.y+area.height<=845);
  await snap('card-phone');await p.setViewportSize({width:1920,height:1080});
  await key('4');await wait(1050);await key('Escape');await open();
  await state(24,'留电待机',0);await act('view');await wait(1700);
  await key('h');await wait(2300);await snap('stand');await key('h');
  const guest=async text=>{
   await key('y');
   await p.locator('#toast.live').filter({hasText:text}).waitFor({state:'attached'});
   await open()
  };
  await guest('满配参观');
  await act('buy:mini');await act('floor:36');await act('auto');await act('boost');
  assert.equal(await btn('floor:36').getAttribute('aria-pressed'),'true');
  assert.deepEqual((await read()).usb,dry.usb);
  await key('Escape');await guest('回到了自己的房车');
  assert.deepEqual((await state(24,'留电待机',0)).usb,dry.usb);
  assert.deepEqual(errors,[]);console.log('PASS real foreground credit, desk, 3D stand and guest isolation')
 }catch(e){await snap('failure').catch(()=>{});console.error(errors.slice(0,4));throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
