// node tests/cabin/bed-switch.cjs [offline HTML] [images]
// Fresh profile only. The trip is created in-game and edited via the file import UI.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/bed-switch'));
const saveKey='weather.rover07.snowlight.v3';
const defaults={lights:true,mood:0,dim:2,blinds:false,shade:false};
const personal={lights:true,mood:1,dim:1,blinds:true,shade:true};
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1600,height:900},hasTouch:true}),errors=[];
 p.setDefaultTimeout(19500);p.setDefaultNavigationTimeout(120000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 await p.addInitScript(saveKey=>{
  const set=Storage.prototype.setItem,fade=AudioParam.prototype.setTargetAtTime;
  Storage.prototype.setItem=function(k,...args){
   if(k===saveKey&&window.refuseWrite)throw new DOMException('quota','QuotaExceededError');
   return set.call(this,k,...args)
  };
  AudioParam.prototype.setTargetAtTime=function(value,t,tc){
   if(Math.abs(tc-.116)<1e-6&&value>10)window.glassHz=value;
   return fade.call(this,value,t,tc)
  }
 },saveKey);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey);
 const book=p.locator('#book[open]'),panel=p.locator('#nightPanel[open]');
 const act=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const choice=(a,n)=>panel.locator('[data-bed="'+a+'"][data-val="'+n+'"]');
 const set=(a,n)=>choice(a,n).click(),pressed=async id=>(await p.getAttribute('#'+id,'aria-pressed'))==='true';
 const selected=async(a,n)=>assert.equal(await choice(a,n).getAttribute('aria-pressed'),'true',a);
 const snap=async name=>{await wait(600);await p.screenshot({path:path.join(out,name+'.jpg'),quality:96})};
 const active=async yes=>p.locator('#nightToggle[aria-pressed="'+yes+'"]').waitFor();
 const prompt=async text=>p.locator('#use').filter({hasText:text}).waitFor();
 const sky='拉合卧室天窗遮光帘',closed='打开卧室星空天窗';
 const ready=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:95000});await wait(1400);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 const check=async(before,pref=before.bedPreset)=>{
  const after=await read();assert.deepEqual(after.bedPreset,pref);
  for(const k of ['bag','rig','gear','day','hour','turn','hunger','spirit','battery','hull','agenda','lights','readLow','blinds','skyShade','sunMin','event','log'])
   assert.deepEqual(after[k],before[k],k)
 };
 async function failure(on){await p.evaluate(v=>window.refuseWrite=v,on)}
 async function install(s){
  await key('b');await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(s))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1450)
 }
 async function fit(width,height,name){
  await p.setViewportSize({width,height});await wait(400);await snap(name);
  assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'editor overflows horizontally');
  for(const id of ['nightApply','nightClose','nightReset']){
   const el=p.locator('#'+id);await el.scrollIntoViewIfNeeded();
   const b=await el.boundingBox();
   assert(b&&b.x>=0&&b.x+b.width<=width+1&&b.y>=-1&&b.y+b.height<=height+1&&b.height>=30,id)
  }
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();
  await key('Shift+b');await active(true);await snap('starter');
  await p.mouse.click(1240,335);await active(false);
  await p.mouse.click(1240,480);await panel.waitFor();
  assert(await choice('view',2).isDisabled());
  for(const a of ['blinds','shade'])assert(await choice(a,1).isHidden());
  await set('dim',3);await selected('dim',3);
  await snap('no-upgrades');await key('Escape');await active(false);
  await key('c');await wait(950);assert(await p.isHidden('#nightBar'));
  assert.equal(await pressed('sound'),false);
  console.log('PASS base vehicle, rocker and dial picks, unavailable equipment and Esc');
  await key('2');const base=await read();
  await act('rigPreview','bedskylight');await prompt(sky);await wait(700);
  await key('e');await prompt(closed);await wait(1300);await snap('trial');
  await key('Shift+b');assert(await p.isHidden('#nightBar'));await check(base);
  await key('2');await act('rigPreviewExit');await key('2');await active(false);
  await key('2');await act('rig','craft:bedskylight');await act('bedSkyGo');await prompt(sky);
  await wait(1250);await snap('aim');await failure(true);await key('e');await wait(460);await prompt(sky);
  assert.equal((await read()).skyShade,false);
  await failure(false);await key('m');await wait(1600);assert(await pressed('sound'));
  const openHz=await p.evaluate(()=>window.glassHz);
  await key('e');await prompt(closed);await wait(2000);
  const shutHz=await p.evaluate(()=>window.glassHz);
  assert.equal((await read()).skyShade,true);
  assert(openHz>0&&Math.abs(shutHz/openHz-.68)<.015,JSON.stringify({openHz,shutHz}));
  console.log('PASS sky aim, trial isolation, storage failure, Web Audio open / shut Hz',openHz,shutHz);
  await key('m');await key('Shift+b');await active(true);await prompt(sky);
  await key('e');await prompt(closed);await key('e');await prompt(sky);
  await key('Shift+b');await active(false);await prompt(closed);
  assert.equal((await read()).skyShade,true);
  const old=await read();delete old.skyShade;delete old.bedPreset;
  Object.assign(old,{lights:false,gear:['shutter','pillow','quilt'],hour:22,quiet:true,skyHold:true,snowTime:386,sunMin:1320,wet:false,sunRun:false});
  Object.assign(old.rig,{mood:2,dim:0});await install(old);
  const s=await read();assert.deepEqual(s.bedPreset,defaults);assert.equal(s.skyShade,false);
  assert.equal(await pressed('lamp'),false);
  await key('b');await act('tab','home');await act('bedWatch');await active(true);await wait(1550);
  await snap('night');await key('h');await wait(2250);await snap('snow');await key('h');
  assert(await pressed('lamp'));await key('l');assert.equal(await pressed('lamp'),false);
  await key('v');await wait(1600);await check(s);
  await p.click('#nightSetup');await selected('dim',3);await selected('blinds',1);
  await p.click('#nightReset');await selected('blinds',0);await selected('dim',2);
  await p.click('#nightClose');await active(true);assert.equal(await pressed('lamp'),false);
  await p.click('#nightToggle');await active(false);await check(s);
  console.log('PASS old trip import, day lights off, temporary E / V / L, cancel from both states');
  await p.click('#nightSetup');await set('mood',1);await set('dim',1);await set('view',0);await snap('window');
  await set('blinds',1);await wait(1800);await snap('blinds');
  await set('view',2);await snap('sky');await set('shade',1);await wait(1300);await snap('shade');
  await failure(true);await p.click('#nightApply');await panel.locator('.error').waitFor();await snap('quota');await check(s);
  await failure(false);await p.click('#nightApply');await active(true);await check(s,personal);
  await key('c');await wait(1250);assert(await p.isHidden('#nightBar'));assert.equal(await pressed('lamp'),false);
  assert.equal(await pressed('sound'),false);
  console.log('PASS restore on standing, no game or inventory change, quota error and retry');
  await key('Shift+b');await active(true);await key('v');
  await p.reload();await ready();assert(await p.isHidden('#nightBar'));await check(s,personal);
  assert.equal(await pressed('lamp'),false);
  await key('2');await act('bedSkyGo');await prompt(sky);await wait(680);await key('Shift+b');await prompt(closed);
  await key('Shift+b');await prompt(sky);await key('e');await prompt(closed);
  const saved=await read();assert.equal(saved.skyShade,true);
  await key('c');await wait(1200);await key('b');await act('tab','home');await act('nightSetup');await panel.waitFor();
  await selected('mood',1);await selected('dim',1);await selected('blinds',1);await selected('shade',1);
  await fit(390,844,'portrait-menu');await choice('blinds',0).tap();await choice('shade',0).tap();
  await p.tap('#nightApply');await active(true);await wait(1450);await snap('portrait');
  await p.tap('#nightSetup');await fit(844,390,'landscape-menu');await p.tap('#nightClose');await active(true);await snap('landscape');
  await p.setViewportSize({width:1600,height:900});await key('Shift+b');await active(false);
  const pref={...personal,shade:false,blinds:false};await check(saved,pref);
  console.log('PASS reload with active preset, independent shade, touch at 390 x 844 and 844 x 390');
  await key('y');await p.locator('#toast').filter({hasText:'满配参观'}).waitFor({state:'attached',timeout:45000});await key('Shift+b');await active(true);await p.click('#nightSetup');
  await p.click('#nightReset');await p.click('#nightApply');await active(true);await snap('guest');
  await key('y');await p.locator('#toast').filter({hasText:'回到了自己的房车'}).waitFor({state:'attached',timeout:45000});await check(saved,pref);assert(await p.isHidden('#nightBar'));
  await key('2');await act('bedSkyGo');await prompt(closed);await wait(600);await key('Shift+b');await prompt(sky);
  await key('j');await wait(1400);const rested=await read();
  assert.equal(rested.hour,6);assert.equal(rested.day,s.day+1);assert.equal(rested.skyShade,true);
  assert.deepEqual(rested.bedPreset,pref);assert.equal(await pressed('nightToggle'),false);
  console.log('PASS guest isolation and explicit J sleep only',rested.day,rested.hour);
  await install({...old,sunRun:true});await key('Shift+b');await active(true);
  await key('Shift+l');const before=await read();await wait(2300);await key('Shift+l');const during=await read();
  assert.equal(before.sunMin,during.sunMin);assert.equal(before.hour,during.hour);
  assert.doesNotMatch(await p.innerText('#toast'),/L 开启/);
  await key('Shift+b');await active(false);await wait(2400);await key('Shift+l');const resumed=await read();
  assert(resumed.sunMin>during.sunMin);assert.equal(resumed.hour,before.hour);
  console.log('PASS running sky pauses and resumes',before.sunMin,during.sunMin,resumed.sunMin);
  assert.deepEqual(errors,[]);console.log('PASS no uncaught errors, console errors or network requests')
 }catch(e){
  await snap('failure').catch(()=>{});
  console.error('issues',errors,await p.innerText('#toast').catch(()=>''));throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
