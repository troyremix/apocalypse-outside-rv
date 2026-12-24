// Offline real WebGL and Web Audio, a fresh browser context and synthetic saves.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/cat-rest'));
fs.mkdirSync(out,{recursive:true});
const save='weather.rover07.snowlight.v3';
function monitor(save){
 const play=AudioBufferSourceNode.prototype.start,write=Storage.prototype.setItem;
 const record=window.catTest={purrs:0,ends:0,peak:0,level:0,writes:[],fail:false};
 const outputs=new WeakMap(),connect=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(to,...args){outputs.set(this,to);return connect.call(this,to,...args)};
 AudioBufferSourceNode.prototype.start=function(...args){
  if(this.buffer?.duration===5.35&&!this.loop){
   record.purrs++;
   for(const value of this.buffer.getChannelData(0))record.peak=Math.max(record.peak,Math.abs(value));
   const gain=outputs.get(outputs.get(this)),tap=this.context.createAnalyser(),pcm=new Float32Array(2048);
   connect.call(gain,tap);
   const probe=setInterval(()=>{
    tap.getFloatTimeDomainData(pcm);
    for(const x of pcm)record.level=Math.max(record.level,Math.abs(x))
   },25);
   this.addEventListener('ended',()=>{clearInterval(probe);tap.disconnect();record.ends++})
  }
  return play.apply(this,args)
 };
 Storage.prototype.setItem=function(k,v){
  if(k===save){
   if(record.fail)throw new DOMException('Synthetic quota','QuotaExceededError');
   const state=JSON.parse(v);record.writes.push([state.catSpot,state.catRoam])
  }
  return write.call(this,k,v)
 }
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--no-first-run','--disable-background-networking']});
 const p=await browser.newPage({offline:true,viewport:{width:1600,height:900},hasTouch:true}),errors=[];
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.addInitScript(monitor,save);p.setDefaultTimeout(19000);
 const key=k=>p.keyboard.press(k),wait=t=>p.waitForTimeout(t),state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),save);
 const snap=async(name,ms=500)=>{await wait(ms);await p.screenshot({path:path.join(out,name+'.jpg'),quality:96})};
 const book=p.locator('#book[open]'),btn=(id,ref='')=>book.locator('[data-do="'+id+'"][data-ref="'+ref+'"]').first();
 const act=(id,ref)=>btn(id,ref).click();
 const home=async()=>{await key('b');await act('tab','home');await btn('catloc',4).scrollIntoViewIfNeeded()};
 const visit=async(touch=false)=>{
  if(touch)await btn('catVisit').tap();else await act('catVisit');
  await book.waitFor({state:'hidden'});await wait(840);await p.locator('#use:visible').filter({hasText:'摸摸小满'}).waitFor()
 };
 const stand=async()=>{await key('c');await wait(720)};
 const at=async(n,mode=true)=>{const s=await state();assert.equal(s.catSpot,n);assert.equal(s.catRoam,mode)};
 const until=async n=>p.waitForFunction(([k,n])=>JSON.parse(localStorage.getItem(k)).catSpot===n,[save,n]);
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:105000});await wait(1150);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function load(trip){
  await key('b');await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(trip))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1100)
 }
 async function turn(angle){
  const x=angle>0?1270:340;
  await p.mouse.move(x,441);await p.mouse.down();await p.mouse.move(x-375*angle,441,{steps:15});await p.mouse.up();await wait(250)
 }
 const count=()=>p.evaluate(()=>catTest.writes.length);
 try{
  await p.goto(pathToFileURL(game).href,{timeout:120000});await ready();await key('b');await act('tab','home');
  assert.equal(await btn('catloc',4).count(),0);const first=await state();await key('b');
  const base={...first,catHome:true,kits:32,finds:32,stops:32,catRoam:true,catSpot:1,quiet:true,prologue:true,
   blinds:true,hour:12,gear:['shutter','pillow','quilt'],furnOwned:7};
  await load(base);await at(1);const original=await state();
  await home();await snap('home');await visit();await key('v');
  await snap('watch-bed');await wait(3700);await at(1);assert.equal((await state()).blinds,false);
  await stand();await snap('bed-in-view',3900);await at(1);
  await turn(2.18);await snap('sofa-in-view',3950);await at(1);
  await turn(1.94);await snap('away',400);await turn(-1.94);await wait(3600);await at(1);
  console.log('PASS looking at occupied bed, empty sofa, brief glance away');
  const beforeMove=await count();await turn(1.94);await until(0);assert.equal(await count(),beforeMove+1);
  await turn(-1.94);await snap('day-sofa');
  await key('v');await wait(4200);await at(0);
  await turn(1.94);await until(1);await snap('away-after');
  const restored=await state();
  for(const k of ['hour','day','turn','spirit','hunger','bag','battery','drinks','gear','rig','sips','blinds'])
   assert.deepEqual(restored[k],original[k],k);
  assert.deepEqual(restored.log.slice(2),original.log);
  assert.match(restored.log[0],/百叶/);assert.match(restored.log[1],/天空/);
  console.log('PASS two off-camera moves with shutters, one write per chosen move, no journey cost');
  await home();await act('catloc',0);await at(0,false);await visit();await snap('sofa-close');
  await key('e');await wait(1060);assert.equal(await p.evaluate(()=>catTest.purrs),0);
  if(await p.getAttribute('#sound','aria-pressed')==='false')await key('m');
  await wait(650);await key('e');await key('e');await snap('stroke');
  const audio=await p.evaluate(()=>catTest);assert.equal(audio.purrs,1);assert(audio.peak>.005&&audio.peak<.87,String(audio.peak));
  assert(audio.level>.002&&audio.level<.34,String(audio.level));
  await key('m');await p.waitForFunction(()=>catTest.ends===1);await stand();
  console.log('PASS mute, pet, cooldown, purr sample and gain peaks',audio.peak,audio.level);
  await turn(2.08);await wait(4300);await at(0,false);
  await home();await act('catloc',2);await at(2,false);await visit();await snap('passenger');
  await key('Shift+c');await wait(1180);await snap('front-seated');await at(2,false);await stand();await at(2,false);
  await home();await act('catloc',3);await at(3,false);assert.equal(await btn('catVisit').count(),0);
  await snap('hidden');await key('b');await p.reload({timeout:120000});await ready();await at(3,false);
  console.log('PASS manual takes priority, front seat, hidden on reload');
  const old={...base,hour:22,catSpot:0,gear:['shutter'],blinds:false};delete old.catRoam;
  await load(old);await home();assert.match(await btn('catloc',0).getAttribute('class'),/chosen/);
  await at(0,false);await act('catloc',4);await at(0);
  await snap('auto-night');await wait(4200);await at(0);await key('b');
  await snap('edge',3900);await at(0);await turn(1.23);await until(1);
  await home();await visit();await key('h');await snap('sleep',3150);await key('h');await key('e');await snap('nuzzle');await stand();
  console.log('PASS migrated manual sofa, deliberate opt-in, held in journal, night move, wake');
  for(const furniture of [1,2]){
   await load({...base,hour:10,furniture,catSpot:0,blinds:false});
   await home();await visit();await key('h');await snap('plan'+furniture,2040);await key('h');await stand()
  }
  await p.setViewportSize({width:390,height:844});await home();await snap('portrait');
  assert(await book.locator('.jScroll').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await btn('catloc',1).tap();await at(1,false);await visit(true);await snap('portrait-pet');
  await p.locator('#use').tap();await wait(520);assert.match(await p.innerText('#toast'),/小满|尾巴|呼噜/);await stand();
  await p.setViewportSize({width:844,height:390});await home();await snap('landscape');
  await btn('catloc',4).tap();await at(1);await key('b');
  console.log('PASS all sofa plans, narrow touch controls, touch pet');
  await p.setViewportSize({width:1600,height:900});await home();await act('catloc',3);
  const before=await state();await p.evaluate(()=>catTest.fail=true);await act('catloc',4);
  assert.match(await book.locator('.bookfoot').innerText(),/未能保存/);
  assert.match(await btn('catloc',3).getAttribute('class'),/chosen/);
  assert.deepEqual(await state(),before);await snap('quota');await p.evaluate(()=>catTest.fail=false);
  await act('catloc',2);await at(2,false);await key('b');await key('y');
  await p.locator('#toast').filter({hasText:'满配参观'}).waitFor({state:'attached',timeout:40000});
  await key('v');await key('c');await wait(5300);await home();
  assert.match(await btn('catloc',4).getAttribute('class'),/chosen/);
  assert.match(await book.innerText(),/同行的小满 · 卧室床尾/);await snap('guest-auto');
  await visit();await snap('guest');await home();await act('catloc',3);await key('b');await wait(880);
  assert.match(await p.innerText('#seat'),/坐下/);await key('y');
  await p.locator('#toast').filter({hasText:'回到了自己的房车'}).waitFor({state:'attached',timeout:40000});
  await at(2,false);assert.deepEqual((await state()).bag,before.bag);
  await home();assert.match(await btn('catloc',2).getAttribute('class'),/chosen/);
  console.log('PASS quota rollback and guest isolation');
  assert.deepEqual(errors,[]);console.log('PASS offline, no page errors')
 }catch(e){
  console.error(e,errors);await snap('failed',80).catch(()=>{});console.log((await p.innerText('body')).slice(-312));process.exitCode=1
 }finally{await browser.close()}
})()
