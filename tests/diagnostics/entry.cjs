// node tests/diagnostics/entry.cjs [candidate.html] [artifact-directory]
// The file URL and every Chrome context belong only to this test.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const repo=path.resolve(__dirname,'../..'),key='weather.rover07.snowlight.v3',legacy='weather.rover07.snowlight.v2';
const game=path.resolve(process.argv[2]||path.join(repo,'窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(repo,'tests/artifacts/entry'));
const snapshot=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
const loaded=p=>p.locator('#load.done').waitFor({state:'attached',timeout:90000});
const home=p=>p.locator('#homeScreen:visible').waitFor();
const snap=(p,name)=>p.screenshot({path:path.join(out,name+'.jpg'),quality:91});
async function inspect(browser,url,scenario){
 const ctx=await browser.newContext({offline:true,viewport:{width:1280,height:720}});
 const p=await ctx.newPage(),errors=[],writes=[];
 p.setDefaultTimeout(20000);p.setDefaultNavigationTimeout(90000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external request: '+r.url())});
 p.on('console',m=>{
  if(m.type()==='error')errors.push(m.text().slice(0,200));
  if(m.text().startsWith('entry-write '))writes.push(m.text())
 });
 // Also catch writes of unchanged values, which comparing snapshots alone would miss.
 await p.addInitScript(([legacy,data])=>{
  if(location.protocol!=='file:')return;
  if(data&&!sessionStorage.seeded){localStorage.setItem(legacy,data);sessionStorage.seeded='1'}
  if(!location.hash)return;
  for(const method of ['setItem','removeItem','clear']){
   const previous=Storage.prototype[method];
   Storage.prototype[method]=function(...args){
    if(this===localStorage)console.info('entry-write '+location.hash+' '+method+' '+args[0]);
    return previous.apply(this,args)
   }
  }
 },[legacy,scenario==='v2'?fs.readFileSync(path.join(__dirname,'../fixtures/legacy-save.json'),'utf8'):null]);
 // A hash-only change would reuse the previous document and skip the bootstrap.
 async function navigate(hash=''){
  await p.goto('about:blank');await p.goto(url+hash);
  if(hash){await loaded(p);assert(await p.locator('#homeScreen').isHidden(),hash+' showed normal home')}
  else await home(p)
 }
 try{
  await navigate();
  if(scenario==='v3'){
   await p.click('#homeNew');await loaded(p);
   assert.equal(await p.locator('dialog[open]').count(),0);
   await p.keyboard.press('l');
   await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.lights===false,key);
   await navigate()
  }
  const before=await snapshot(p);
  if(scenario==='v2')assert(before[legacy]&&!before[key],'menu migrated a legacy save');
  if(scenario==='empty')assert(!before[key]&&!before[legacy],'menu created a save');
  if(scenario==='v3')assert.equal(JSON.parse(before[key]).lights,false);
  for(const hash of ['#playtest','#performance','#snow']){
   await navigate(hash);
   if(hash==='#playtest'){
    await p.locator('#study[open] [data-study="start"]').waitFor();
    assert(await p.locator('#trialBanner').isHidden());
    if(scenario==='v3'){
     await snap(p,'test-consent');await p.click('[data-study="start"]');
     await p.locator('#trialBanner').waitFor();await p.keyboard.press('l');await p.waitForTimeout(560);await snap(p,'trial')
    }else await p.click('[data-study="close"]')
   }else if(hash==='#performance'){
    await p.locator('#probePanel[open] [data-bench="begin"]').waitFor();
    assert(await p.locator('#profileBand').isHidden());
    if(scenario==='v3'){
     await snap(p,'benchmark-consent');await p.click('[data-bench="begin"]');
     await p.locator('#profileBand').waitFor();
     const controls=await Promise.all(['#previewWarning','#profileBand'].map(id=>p.locator(id).boundingBox()));
     assert(controls[0].y>=0&&controls[0].y+controls[0].height<controls[1].y,'preview return obscures the benchmark controls');
     await p.waitForTimeout(1840);await snap(p,'cancel');await p.click('#probeStop');
     await p.locator('#probePanel[open]').waitFor()
    }else await p.click('[data-bench="return"]')
   }else{
    await p.locator('#pc.byGlass[open]').waitFor();await p.waitForTimeout(1100);
    if(scenario==='v3')await snap(p,'snow')
   }
   assert.deepEqual(await snapshot(p),before,scenario+' '+hash+' changed local storage while active');
   await navigate();
   assert.deepEqual(await snapshot(p),before,scenario+' '+hash+' changed local storage on pagehide');
   assert.deepEqual(writes,[],scenario+' '+hash+' attempted to write on a special route')
  }
  if(scenario==='v3'){
   await p.click('#homeContinue');await loaded(p);
   assert.equal(await p.locator('#lamp').getAttribute('aria-pressed'),'false');
   assert.equal(await p.locator('dialog[open]').count(),0)
  }
  assert.deepEqual(errors,[]);console.log('PASS '+scenario+' #playtest #performance #snow, no storage writes')
 }catch(e){
  await snap(p,'failure-'+scenario).catch(()=>{});console.error('writes',writes,'errors',errors);
  console.error((await p.locator('body').innerText({timeout:2500}).catch(()=>'')).slice(-480));throw e
 }finally{await ctx.close()}
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const temp=fs.mkdtempSync(path.join(out,'offline-')),file=path.join(temp,'trial.html');
 try{
  fs.copyFileSync(game,file);
  for(const scenario of ['empty','v2','v3'])await inspect(browser,pathToFileURL(file).href,scenario)
 }finally{
  await browser.close();if(fs.existsSync(file))fs.unlinkSync(file);fs.rmdirSync(temp)
 }
})().catch(e=>{console.error(e);process.exitCode=1});
