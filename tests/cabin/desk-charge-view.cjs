// Use the live saved battery and the projected card buttons, without game hooks.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/desk-charge-view'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(15000);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const snap=async name=>{await wait(250);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95})};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const toggle=p.locator('#deskCharge'),panel=p.locator('#deskReadout'),first=p.locator('#tiles button').first();
 const focused=()=>first.evaluate(el=>el===document.activeElement);
 const act=ref=>p.locator('#book[open] button[data-do="usbUI"][data-ref="'+ref+'"]').first().click();
 const shown=selector=>p.locator(selector).waitFor({state:'visible'});
 const balance=s=>s.bag.energy*90000+s.usb.reserve+s.usb.battery.mac*3600+s.usb.progress.mac;
 async function inspect(name){
  await shown('#pc[open].chargeView');await panel.waitFor();await wait(1050);
  // The projected wattage must agree with the saved connection.
  await p.waitForFunction(()=>{
   const s=JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'));
   const line=document.getElementById('deskReadout').innerText.replace(/\s/g,'');
   return /(?:^|\D)30W/i.test(line)&&line.includes(s.usb.battery.mac+'%')
  },null,{timeout:4500});
  for(const item of [toggle,panel]){
   const box=await item.boundingBox(),v=p.viewportSize();
   assert(box&&box.x>=-1&&box.y>=-1&&box.x+box.width<=v.width+1&&box.y+box.height<=v.height+1,name+' control clipped')
  }
  const b=await toggle.boundingBox(),r=await panel.boundingBox();
  assert(b.y+b.height+8<r.y,name+' return control overlaps meter');
  await snap(name);console.log(name,await panel.innerText())
 }
 async function restored(s,wide=false){
  await shown('#pc[open]:not(.chargeView)'+(wide?'.deskSky':':not(.deskSky)'));
  await toggle.waitFor();await wait(900);
  assert(await panel.isHidden());assert.deepEqual((await read()).table,s.table);
  if(!wide)assert(await first.evaluate(el=>el.classList.contains('open')&&!el.disabled))
 }
 try{
  await p.goto(pathToFileURL(game).href,{timeout:90000});await enterGame(p);
  await p.locator('#load.done').waitFor({state:'attached',timeout:60000});
  await wait(750);if(await p.isVisible('#soundLater'))await p.click('#soundLater');
  await key('p');await p.click('#startGame');await shown('#pc.deskScene');await wait(900);
  assert(await toggle.isHidden(),'no charging hardware');
  await p.click('#pcBack');await key('Escape');await key('4');
  await act('buy:mini');await act('plug:mac');await key('Escape');
  await key('p');await shown('#startGame');assert(await toggle.isHidden(),'ordinary terminal');
  await key('Space');await shown('#pc.deskSky');assert(await toggle.isHidden(),'window from terminal');
  await key('Space');await p.click('#startGame');await toggle.waitFor();await wait(1000);
  await key('ArrowRight');assert(await focused());await key('Enter');
  const start=await read();assert.equal(start.table.up,1);await snap('cards');
  await key('4');await inspect('captures');
  await key('h');await panel.waitFor({state:'hidden'});assert(await toggle.isHidden());await snap('clean');
  await key('h');await panel.waitFor();await key('4');await restored(start);
  assert(await focused(),'keyboard focus should return to the opened card');
  await key('4');await shown('#pc.chargeView');await wait(850);await key('Escape');await restored(start);
  // Brass clip on the actual left-hand power lead, at the default 16:9 camera.
  await p.mouse.click(30,632);await shown('#pc.chargeView');await key('Space');await restored(start);
  await key('4');await shown('#pc.chargeView');await key('q');await shown('#pc.byGlass:not(.chargeView)');
  await key('Space');await restored(start);
  await p.setViewportSize({width:390,height:844});await wait(800);
  await toggle.click();await inspect('portrait');await toggle.click();await restored(start);await snap('portrait-cards');
  await key('Space');await shown('#pc.deskSky');await wait(900);
  await toggle.click();await inspect('from-window');await toggle.click();await restored(start,true);
  await key('Space');await restored(start);
  const end=await read();assert.equal(balance(end),balance(start));
  assert.deepEqual(end.usb,start.usb);assert.equal(end.bag.energy,start.bag.energy);
  for(const k of ['turn','day','hour','sips','wins'])assert.equal(end[k],start[k],k);
  await key('4');await shown('#pc.chargeView');await key('t');await shown('#pc.deskSky:not(.chargeView)');
  await restored(start);assert.equal((await read()).sips,end.sips+1);
  await p.click('#pcBack');await shown('#startGame');assert(await toggle.isHidden());
  assert.deepEqual(errors,[]);console.log('PASS desk charging view, live meter, focus, Escape, portrait and window return.')
 }catch(e){await snap('failure');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
