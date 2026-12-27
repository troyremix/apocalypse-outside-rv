// node tests/progression/pause-menu.cjs [offline HTML] [screenshot directory]
// New Chrome contexts, disposable local copy and journeys created by this test only.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const repo=path.resolve(__dirname,'../..'),html=path.resolve(process.argv[2]||path.join(repo,'窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(repo,'tests/artifacts/pause-menu'));
const key='weather.rover07.snowlight.v3',second=key+'.slot1',menu='#pausePanel[open]',shelf='#journeys[open]';
const read=(p,k=key)=>p.evaluate(k=>localStorage.getItem(k),k);
const state=async(p,k)=>JSON.parse(await read(p,k));
const press=(p,k)=>p.keyboard.press(k);
const esc=p=>press(p,'Escape');
async function heldEscape(p){
 await p.keyboard.down('Escape');await p.waitForTimeout(380);
 for(let i=0;i<4;i++)await p.keyboard.down('Escape');
 await p.keyboard.up('Escape')
}
const visible=(p,s)=>p.locator(s).waitFor({state:'visible'});
const hidden=(p,s)=>p.locator(s).waitFor({state:'hidden'});
const shot=async(p,name)=>{await p.waitForTimeout(260);await p.screenshot({path:path.join(out,name+'.jpg'),quality:94})};
const usb=(p,ref)=>p.locator('#book[open] [data-do="usbUI"][data-ref="'+ref+'"]').first().click();
async function ready(p){
 await p.locator('#load.done').waitFor({state:'attached',timeout:100000});
 await p.waitForTimeout(750);await visible(p,'#pauseBtn');assert(!await p.isVisible(menu))
}
async function pause(p,button=false){
 if(button)await p.click('#pauseBtn');else await esc(p);
 await visible(p,menu);assert(!await p.isVisible('#book[open]'))
}
async function change(p,button){
 await Promise.all([p.waitForEvent('domcontentloaded',{timeout:100000}),p.click(button)]);await ready(p)
}
async function exportPage(p){
 const [copy]=await Promise.all([p.waitForEvent('download'),p.click('#pauseExport')]);
 return JSON.parse(fs.readFileSync(await copy.path(),'utf8'))
}
async function fits(p,id){
 const found=await p.locator(id).evaluate(b=>{
  const r=b.getBoundingClientRect();
  return r.width>0&&r.height>0&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&
   b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
 });
 assert(found,id+' clipped or blocked at '+JSON.stringify(p.viewportSize()))
}
// The device settles only on an action. Freeze the renderer independently
// and verify that changing quality and closing dialogs never spends energy.
async function freeze(p){
 await press(p,'4');await usb(p,'buy:mini');await usb(p,'plug:mac');
 await heldEscape(p);await hidden(p,'#book[open]');assert(!await p.isVisible(menu));
 const connected=await read(p);
 await p.waitForTimeout(2310);
 await pause(p);await shot(p,'paused');
 const frozen=await read(p),s=JSON.parse(frozen);
 assert(s.usb.links.some(link=>link.device==='mac'));assert(!s.usb.paused);
 assert.deepEqual(s.usb,JSON.parse(connected).usb);
 const frameCount=()=>p.evaluate(()=>window.stageClears);
 const frames=await frameCount();assert(frames>0,'missing renderer activity before pause');
 for(const k of ['l','r','b','v','4','g','q','i','h','e','m','1','2','Shift+b','Shift+m'])await press(p,k);
 await p.waitForTimeout(2600);
 assert.deepEqual(await p.locator('dialog[open]').evaluateAll(items=>items.map(x=>x.id)),['pausePanel']);
 assert.equal(await read(p),frozen);assert.equal(await frameCount(),frames,'renderer kept drawing');
 await p.click('#pauseSettings');await visible(p,'#settingsPanel[open]');
 await p.fill('#prefVol0','29');await p.check('#prefSteady');await press(p,'l');
 const other=await p.inputValue('#prefQuality')==='high'?'fast':'high';
 await p.selectOption('#prefQuality',other);await shot(p,'settings');
 await heldEscape(p);await hidden(p,'#settingsPanel[open]');await visible(p,menu);
 assert.equal(await p.inputValue('#vol0'),'29');assert(await p.isChecked('#steady'));
 assert((await p.textContent('#quality')).includes(other==='high'?'精细':'流畅'));
 // A resize should repaint the frozen frame once without restarting the game clock.
 await shot(p,'quality');const qualityDraws=await frameCount();
 await p.setViewportSize({width:1152,height:720});await shot(p,'resized');
 const resized=await frameCount();assert(resized>qualityDraws,'no new frame on paused resize');
 await p.waitForTimeout(450);assert.equal(await frameCount(),resized);
 await p.setViewportSize({width:1600,height:900});
 await p.click('#pauseSlots');await visible(p,shelf);await p.click('#tripNew');await visible(p,'#tripEditor');
 await p.fill('#tripName','取消此项');await esc(p);await hidden(p,'#tripEditor');await visible(p,shelf);
 await esc(p);await hidden(p,shelf);await visible(p,menu);
 assert.equal(await read(p),frozen);assert.equal(await read(p,second),null);
 await esc(p);await hidden(p,menu);
 await p.waitForTimeout(2350);
 assert(await frameCount()>frames,'renderer stalled after resume');
 const after=await state(p);
 assert.deepEqual(after.usb,s.usb);assert.deepEqual(after.bag,s.bag);
 for(const prop of ['day','hour','turn','site','lights','blinds','wet','event'])assert.deepEqual(after[prop],s[prop]);
 await press(p,'4');await usb(p,'boost');assert((await state(p)).usb.battery.mac>after.usb.battery.mac);
 await usb(p,'pause');await esc(p);await hidden(p,'#book[open]');
 assert((await state(p)).usb.paused);assert(!await p.isVisible(menu));
 console.log('PASS real USB and renderer freeze/resume, blocked gameplay keys and nested Escape')
}
async function quota(p){
 const before=await state(p);
 const block=()=>p.evaluate(k=>{
  const write=Storage.prototype.setItem;
  window.denied=0;
  Storage.prototype.setItem=function(name,v){
   if(name===k){window.denied++;throw new DOMException('test quota','QuotaExceededError')}
   return write.call(this,name,v)
  };
  window.restoreWrites=()=>{Storage.prototype.setItem=write}
 },key);
 // Lighting rolls back on failed writes. A manual save must not resurrect the rejected edit.
 await block();await press(p,'l');assert(await p.evaluate(()=>window.denied>0));await pause(p,true);
 await visible(p,'#pauseExport');assert.deepEqual(await exportPage(p),before);
 await p.click('#pauseSave');await hidden(p,'#pauseExport');assert.deepEqual(await state(p),before);
 await p.evaluate(()=>window.restoreWrites());await p.click('#pauseResume');
 await press(p,'l');assert.deepEqual(await state(p),{...before,lights:!before.lights});
 console.log('PASS refused light change discarded, manual save unchanged and new toggle persisted');
 // An actual pending document. Open a legacy trip with the first local copy denied.
 await p.reload();await visible(p,'#homeScreen');
 const legacy=key.slice(0,-1)+'2',raw=JSON.stringify({...before,v:2,day:12});
 await p.evaluate(([k,v2,text])=>{localStorage.removeItem(k);localStorage.setItem(v2,text)},[key,legacy,raw]);
 await p.reload();await visible(p,'#homeContinue');await block();
 await p.click('#homeContinue');await ready(p);assert.equal(await read(p),null);
 await pause(p,true);await p.click('#pauseSave');await visible(p,'#pauseExport');
 assert.match(await p.innerText('#pauseStatus'),/未能|不能|失败|空间|无法/);
 await p.click('#pauseHome');await visible(p,menu);assert(!await p.isVisible('#homeScreen'));
 assert(await p.evaluate(()=>window.denied>=3),'did not retry pending changes before returning home');
 const pending=await exportPage(p);assert.equal(pending.v,3);assert.equal(pending.day,12);
 assert.deepEqual(pending.bag,before.bag);assert.deepEqual(pending.usb,before.usb);
 assert.equal(await read(p),null);assert.equal(await read(p,legacy),raw);await shot(p,'quota');
 await p.evaluate(()=>window.restoreWrites());await p.click('#pauseSave');await hidden(p,'#pauseExport');
 assert.deepEqual(await state(p),pending);assert.equal(await read(p,legacy),raw);await shot(p,'saved');
 await p.click('#pauseResume');await hidden(p,menu);
 console.log('PASS quota blocks return, pending copy exported and retry persisted')
}
async function journeys(p){
 const original=await read(p);
 await pause(p,true);await p.click('#pauseSlots');await p.click('#tripNew');
 await p.fill('#tripName','第二旅程');await change(p,'#tripConfirm');
 assert.equal(await read(p,key+'.recent'),'1');assert.equal(await read(p),original);
 const fresh=await state(p,second);assert.equal(fresh.usb.hub,'');
 await press(p,'l');const updated=await state(p,second);assert.notEqual(updated.lights,fresh.lights);
 await pause(p);await p.click('#pauseHome');await visible(p,'#homeScreen');
 assert.match(await p.innerText('#homeDetail'),/第二旅程/);
 assert.deepEqual(await state(p,second),updated);assert.equal(await read(p),original);
 await shot(p,'returned');await p.click('#homeContinue');await ready(p);
 await pause(p);await p.click('#pauseSlots');await visible(p,shelf);await shot(p,'journeys');
 await change(p,'#journeys[open] [data-slot="0"] [data-trip="load"]');
 assert.equal(await read(p,key+'.recent'),'0');assert.equal(await read(p),original);
 assert.deepEqual(await state(p,second),updated);
 console.log('PASS new journey, saved return to title, Continue and slot switch')
}
async function conflict(p,uri){
 const stale=await state(p),other=await read(p,second);await pause(p);
 const writer=await p.context().newPage();await writer.goto(uri);await writer.click('#homeContinue');await ready(writer);
 await press(writer,'l');const latest=await state(writer);assert.notEqual(latest.lights,stale.lights);
 await writer.close();await p.bringToFront();await p.click('#pauseSave');await visible(p,'#pauseExport');
 assert.match(await p.innerText('#pauseStatus'),/其他|冲突|另一|别的/);
 await p.click('#pauseHome');await visible(p,menu);await shot(p,'stale');
 assert.deepEqual(await exportPage(p),stale);assert.deepEqual(await state(p),latest);
 await p.reload();await visible(p,'#homeScreen');assert.deepEqual(await state(p),latest);
 assert.equal(await read(p,second),other);
 console.log('PASS stale tab cannot overwrite newer data by save, return or pagehide')
}
async function touch(p){
 await p.tap('#homeNew');await ready(p);
 const before=await read(p);
 for(const [width,height] of [[390,844],[844,390]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(450);
  await fits(p,'#pauseBtn');await p.tap('#pauseBtn');await visible(p,menu);await shot(p,'touch-'+width);
  for(const id of ['#pauseResume','#pauseSave','#pauseSlots','#pauseSettings','#pauseHome'])await fits(p,id);
  await p.tap('#pauseSettings');await visible(p,'#settingsPanel[open]');
  await p.tap('#settingsBack');await visible(p,menu);
  await p.tap('#pauseResume');await hidden(p,menu);
  assert.equal(await read(p),before)
 }
 console.log('PASS touch portrait and landscape, settings and resume')
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const temp=fs.mkdtempSync(path.join(out,'isolated-')),file=path.join(temp,'pause.html'),uri=pathToFileURL(file).href;
 const errors=[];
 async function run(mobile){
  const ctx=await b.newContext({offline:true,acceptDownloads:true,hasTouch:mobile,isMobile:mobile,
   viewport:mobile?{width:390,height:844}:{width:1600,height:900}});
  ctx.setDefaultTimeout(22000);ctx.setDefaultNavigationTimeout(100000);
  ctx.on('page',p=>{
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())})
  });
  const p=await ctx.newPage();
  try{
   if(!mobile)await p.addInitScript(()=>{
    const clear=WebGL2RenderingContext.prototype.clear;
    window.stageClears=0;
    WebGL2RenderingContext.prototype.clear=function(mask){
     if(this.canvas.id==='stage')window.stageClears++;
     return clear.call(this,mask)
    }
   });
   await p.goto(uri);await visible(p,'#homeScreen');assert.equal(await read(p),null);
   if(mobile)return await touch(p);
   await p.click('#homeNew');await ready(p);
   await freeze(p);await quota(p);await journeys(p);await conflict(p,uri)
  }catch(e){
   const label=mobile?'touch':'desktop';
   await shot(p,'failure-'+label).catch(()=>{});console.error('FAIL '+label,e);throw e
  }finally{await ctx.close()}
 }
 try{
  fs.copyFileSync(html,file);
  const results=await Promise.allSettled([run(false),run(true)]);
  assert.deepEqual(errors,[]);
  assert.deepEqual(results.filter(r=>r.status==='rejected').map(r=>String(r.reason)),[]);
  console.log('PASS all pause scenarios')
 }finally{await b.close();if(fs.existsSync(file))fs.unlinkSync(file);fs.rmdirSync(temp)}
})().catch(e=>{console.error(e);process.exitCode=1});
