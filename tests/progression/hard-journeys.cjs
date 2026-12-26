'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/hard-journeys'));
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--no-first-run','--mute-audio']});
 const p=await browser.newPage({viewport:{width:1440,height:810},offline:true,acceptDownloads:true}),errors=[];
 p.setDefaultTimeout(23000);p.setDefaultNavigationTimeout(100000);
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,230))});
 const click=s=>p.locator(s).first().click(),key=k=>p.keyboard.press(k),wait=t=>p.waitForTimeout(t);
 const snap=async name=>{await wait(405);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95});console.log(name)};
 const prefix='weather.rover07.snowlight.v3',slot=i=>prefix+(i?'.slot'+i:'');
 const read=i=>p.evaluate(k=>localStorage.getItem(k),slot(i));
 const card=(i,k)=>'[data-slot="'+i+'"] [data-trip="'+k+'"]';
 const ready=async()=>{await p.locator('#load.done').waitFor({state:'attached',timeout:110000});await wait(1010);if(await p.isVisible('#soundLater'))await click('#soundLater')};
 const home=async()=>{await key('Escape');await click('#pauseHome');await p.locator('#homeScreen:visible').waitFor({timeout:85000})};
 try{
  await p.goto(pathToFileURL(file).href);await p.locator('#homeHard').waitFor({timeout:80000});
  await snap('title');await key('ArrowRight');assert.equal(await p.evaluate(()=>document.activeElement.id),'homeHard');
  await key('Enter');assert.equal(await p.getAttribute('[data-hard="true"]','aria-pressed'),'true');
  assert.equal(await read(0),null);
  for(const [width,height,name] of [[1440,810,'choose'],[375,812,'choice-mobile'],[844,390,'choice-small']]){
   await p.setViewportSize({width,height});await wait(340);
   await snap(name);
   for(const sel of ['#journeys','#tripModes','#tripModes [data-hard="true"]','#tripModes [data-hard="false"]'])
    assert(await p.locator(sel).evaluate(x=>x.scrollWidth<=x.clientWidth+1),sel+' '+width);
  }
  await click('[data-hard="false"]');assert.equal(await p.innerText('#tripConfirm'),'开始旅程');
  await click('#tripCancel');await click('#tripBack');await p.setViewportSize({width:1440,height:810});
  await click('#homeHard');await p.fill('#tripName','七号车 · 新雪');await click('#tripConfirm');await ready();
  const first=JSON.parse(await read(0));assert.equal(first.vigil.due,80);assert.equal(first.hour,8);assert.equal(first.day,1);
  assert.match(await p.innerText('#location'),/硬核/);await key('x');await snap('forecast');await key('Escape');await wait(500);
  await home();
  const originalHard=await read(0);
  const comfort={...first,day:12,hour:19,turn:37,gear:['bench','frame','radio','light','shutter','books'],lights:true,music:true,
   quiet:true,deck:true,expanded:true,crop:3,cropKind:2,nextCrop:1,event:{kind:'ice',called:true},bookLeaf:4,
   dish:'pie',boxedDish:'stew',style:1,rig:{...first.rig,terraceTheme:1},bag:{...first.bag,cloth:107,wire:16}};
  delete comfort.vigil;for(const x of comfort.places)delete x.duty;
  const put=(i,o)=>p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[slot(i),o]);
  await put(1,comfort);await click('#homeSlots');assert.equal(await p.locator(card(0,'fork')).count(),0);
  await click(card(1,'fork'));await snap('copy');await put(1,{...comfort,turn:38});await click('#tripConfirm');
  assert.match(await p.innerText('#tripStatus'),/其他页面/);assert.equal(await read(2),null);
  const origin=await read(1);await click(card(1,'fork'));await p.evaluate(k=>{
   const old=Storage.prototype.setItem;
   Storage.prototype.setItem=function(key,val){if(key===k){Storage.prototype.setItem=old;throw new DOMException('full','QuotaExceededError')}return old.call(this,key,val)}
  },slot(2));await click('#tripConfirm');assert.match(await p.innerText('#tripStatus'),/未能保存/);
  assert.equal(await read(2),null);assert.equal(await read(1),origin);
  await click('#tripConfirm');await ready();
  const fork=JSON.parse(await read(2));assert(fork.vigil);assert(!fork.event);assert(!fork.quiet);assert.equal(fork.vigil.due,11*24+19+72);
  for(const k of ['day','hour','gear','bag','deck','rig','style','expanded','crop','cropKind','nextCrop','bookLeaf','dish','boxedDish','lights','music'])assert.deepEqual(fork[k],comfort[k],k);
  assert.equal(fork.turn,38);assert.equal(await read(0),originalHard);assert.equal(await read(1),origin);
  await key('l');await wait(312);assert.equal(JSON.parse(await read(2)).lights,false);await home();await click('#homeSlots');
  await snap('independent');await p.setViewportSize({width:375,height:812});await snap('phone');
  assert(await p.locator('#tripList').evaluate(x=>x.scrollWidth<=x.clientWidth+1));
  const [down]=await Promise.all([p.waitForEvent('download'),click(card(2,'export'))]);
  const hard=await read(2);assert.equal(fs.readFileSync(await down.path(),'utf8'),hard);
  await p.locator('#tripFile').setInputFiles({name:'hard.json',mimeType:'application/json',buffer:Buffer.from(hard)});
  await p.locator('#tripEditor').waitFor();assert.match(await p.innerText('#tripInfo'),/硬核/);assert(!await p.isVisible('#tripModes'));
  await click('#tripConfirm');await ready();assert.deepEqual(JSON.parse(await read(3)).vigil,JSON.parse(hard).vigil);
  await home();await click('#homeSlots');await click(card(1,'load'));await ready();await wait(620);
  assert(!JSON.parse(await read(1)).vigil);assert.equal(JSON.parse(await read(1)).event.kind,'ice');assert.equal(await read(2),hard);
  assert.equal(await read(0),originalHard);
  await p.setViewportSize({width:1440,height:810});await key('Escape');await click('#pauseSlots');
  const current=await read(1);await click(card(1,'fork'));
  await Promise.all([p.waitForEvent('domcontentloaded',{timeout:110000}),click('#tripConfirm')]);await ready();
  assert.equal(await read(1),current);assert(JSON.parse(await read(4)).vigil);
  await put(5,comfort);await key('Escape');await click('#pauseSlots');await click(card(1,'fork'));
  assert.match(await p.innerText('#tripStatus'),/空位/);assert.equal(await read(1),current);assert.equal(await read(0),originalHard);
  await snap('full');assert.deepEqual(errors,[]);console.log('PASS hard new, fork twice, stale, quota, portable, full, source byte checks')
 }catch(e){await snap('failure').catch(()=>{});throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
