// Import isolated trip fixtures through the journal, then use the real desk camera.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/kitchen-window'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({viewport:{width:1440,height:810},offline:true}),errors=[];
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(90000);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v2')));
 const book=p.locator('#book[open]'),pc=p.locator('#pc[open]'),focus=pc.locator('#pcFocus');
 const act=(a,x)=>book.locator('button[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 async function shot(name){
  await p.screenshot({path:path.join(out,name+'.jpg'),quality:96});console.log(name)
 }
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:65000});
  await wait(850);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function loadTrip(base,hour,wet,restored){
  const s=structuredClone(base);
  Object.assign(s,{hour,sunMin:hour*60,sunRun:false,wet,shower:420,skyHold:true,quiet:true});
  Object.assign(s.places[0],{marked:true,found:true,restored});
  // A trip predating the reading lamp and phone wallpaper still has the old power flag.
  delete s.readLow;delete s.usb.wallpaper;
  await key('b');await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'kitchen.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(s))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1300);
  const actual=await read();
  assert.equal(actual.places[0].restored,restored);
  assert.equal(actual.hour,hour);assert.equal(actual.wet,wet);assert.deepEqual(actual.bag,s.bag)
 }
 async function inspect(name,click=false){
  const start=await read(),powered=start.places[0].restored;
  await key('p');await pc.waitFor();await key('q');await focus.waitFor();await wait(1100);
  assert.equal(await focus.innerText(),powered?'望向对楼':'望向远处');
  if(powered){
   if(click)await focus.click();else await key('q');
   assert.equal(await focus.innerText(),'望向远处')
  }
  await key('h');await p.locator('#pc[open].deskClean.byGlass').waitFor();
  await wait(1500);await shot(name);
  await key('h');await focus.waitFor();await key('q');
  assert.equal(await focus.innerText(),'望向松岭邮局');
  await wait(900);await key('Escape');await pc.waitFor({state:'hidden'});
  const end=await read();
  for(const k of ['day','hour','sunMin','turn','bag','gear','places','table','photos','mail','sips','hull','event']){
   assert.deepEqual(end[k],start[k],name+' changed '+k)
  }
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();
  await key('b');await book.waitFor();await key('Escape');await book.waitFor({state:'hidden'});
  const base=await read();assert.equal(base.site,0);
  await loadTrip(base,15,false,false);await inspect('unpowered');
  await loadTrip(base,15,false,true);await inspect('afternoon',true);
  await loadTrip(base,21,false,true);await inspect('night');
  const saved=await read();await p.reload();await ready();assert.deepEqual(await read(),saved);
  await inspect('revisit');
  await loadTrip(base,21,true,true);await inspect('rain');
  assert.deepEqual(errors,[]);
  console.log('PASS kitchen power gate, keyboard and click, afternoon, night, rain, exit and old save persistence.')
 }catch(e){await shot('failure');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
