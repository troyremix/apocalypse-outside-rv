// Run in a complete checkout with tags. Never open the installed game or a user profile.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const repo=path.resolve(__dirname,'../..'),name='窗外是末日·雪幕.html';
const old=require('node:child_process').execFileSync('git',['show','v07.27.0:'+name],{cwd:repo,maxBuffer:20000000});
const current=fs.readFileSync(process.argv[2]||path.join(repo,name));
const out=path.resolve(process.argv[3]||path.join(repo,'tests/artifacts/save-boundary'));
fs.mkdirSync(out,{recursive:true});
const temp=fs.mkdtempSync(path.join(out,'isolated-')),file=path.join(temp,'trial.html');
const key='weather.rover07.snowlight.v3',legacy='weather.rover07.snowlight.v2';
const one=key+'.slot1',two=key+'.slot2',uri=pathToFileURL(file).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const ctx=await b.newContext({offline:true,viewport:{width:1280,height:720},acceptDownloads:true}),errors=[];
 ctx.setDefaultTimeout(22000);ctx.setDefaultNavigationTimeout(100000);
 ctx.on('page',tab=>tab.on('pageerror',e=>errors.push(e.message)));
 let p;
 const raw=(k=key,tab=p)=>tab.evaluate(k=>localStorage.getItem(k),k),state=async k=>JSON.parse(await raw(k));
 const slots=()=>p.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),[legacy,key,one,two]);
 const press=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const act=(name,x='')=>p.locator('#book[open] [data-do="'+name+'"][data-ref="'+x+'"]').first();
 const card=(n,action)=>p.locator('#journeys[open] [data-slot="'+n+'"] [data-trip="'+action+'"]');
 const snap=async name=>{await wait(270);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95})};
 async function ready(tab,{migration=false,damaged=false}={}){
  // Versions without a landing screen arrive directly in the cabin. A
  // landing screen must not migrate v2 until the player chooses Continue.
  const loaded=tab.locator('#load.done'),home=tab.locator('#homeScreen:visible');
  await loaded.or(home).first().waitFor({state:'attached',timeout:93000});
  if(await home.count()){
   if(migration)assert.equal(await raw(key,tab),null,'v2 migrated before Continue');
   if(damaged)return;
   if(await raw(key,tab)!==null||await raw(legacy,tab)!==null)await tab.click('#homeContinue');
   else await tab.click('#homeNew');
   await home.waitFor({state:'hidden',timeout:93000})
  }
  await loaded.waitFor({state:'attached',timeout:93000});
  await tab.waitForTimeout(1000);if(await tab.isVisible('#soundLater'))await tab.click('#soundLater')
 }
 async function open(html,options={}){
  if(p)await p.close();
  fs.writeFileSync(file,html);p=await ctx.newPage();
  if(options.seed!==undefined)await p.addInitScript(([k,s])=>{
   if(!sessionStorage.seeded){sessionStorage.seeded='1';localStorage.setItem(k,s)}
  },[key,options.seed]);
  await p.goto(uri);await ready(p,options)
 }
 async function change(control){
  await Promise.all([p.waitForEvent('framenavigated',f=>f===p.mainFrame()),control.click()]);
  await ready(p)
 }
 async function journeys(){
  if(!await p.isVisible('#book[open]'))await press('b');
  await act('tab','notes').click();await act('slots').click();await p.locator('#journeys[open]').waitFor()
 }
 async function craft(id){
  await press('2');await act('rig','craft:'+id).click();await act('rig','toggle:'+id).waitFor();
  await press('Escape');await wait(450)
 }
 async function download(control){
  const [copy]=await Promise.all([p.waitForEvent('download'),control.click()]);
  return fs.readFileSync(await copy.path(),'utf8')
 }
 const upload=data=>p.locator('#tripFile').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
 try{
  await open(old);await craft('fairy');const lights=await state(legacy);assert.equal(lights.rig.owned,16);
  await open(current,{migration:true});assert.equal((await state()).rig.owned,16);await craft('winterroom');
  const both=await state();assert.equal(both.rig.owned,1040);assert.equal(both.v,3);assert.deepEqual(await state(legacy),lights);
  await open(old);await press('l');await wait(500);
  assert.notEqual((await state(legacy)).lights,lights.lights);assert.deepEqual(await state(),both);
  await open(current);await press('2');await act('rig','toggle:winterroom').waitFor();
  await act('rig','toggle:fairy').waitFor();assert.deepEqual((await state()).rig,both.rig);assert.deepEqual((await state()).bag,both.bag);
  await snap('preserved');console.log('PASS 27 → current → 27 → current, original slot and separate v2 writes');

  const before=await state(),baseline=await slots();
  assert.equal(baseline[2],null);assert.equal(baseline[3],null);
  await journeys();const confirm=p.locator('#tripConfirm');
  await upload(lights);await confirm.waitFor();await p.click('#tripCancel');assert.deepEqual(await slots(),baseline);
  await upload({...both,rig:{...both.rig,owned:5136}});
  await p.locator('#tripStatus').filter({hasText:/无法|不符|不兼容|无效|失败/}).waitFor();
  assert(await confirm.isHidden()||await confirm.isDisabled());assert.deepEqual(await slots(),baseline);
  await upload(lights);await confirm.waitFor();
  await p.evaluate(k=>{
   const write=Storage.prototype.setItem;
   Storage.prototype.setItem=function(name,v){
    if(name===k){
     Storage.prototype.setItem=write;window.quotaHit=true;
     throw new DOMException('quota','QuotaExceededError')
    }
    return write.call(this,name,v)
   }
  },one);
  await confirm.click();assert(await p.evaluate(()=>window.quotaHit));
  await p.locator('#tripStatus').filter({hasText:/未能|失败|空间|不足|无法/}).waitFor();
  await snap('rejected');assert.deepEqual(await slots(),baseline);
  if(await p.isVisible('#tripCancel'))await p.click('#tripCancel');
  assert.deepEqual(JSON.parse(await download(card(0,'export'))),before);
  await upload(lights);await confirm.waitFor();await change(confirm);
  const copied=await state(one);assert.equal(copied.v,3);assert.equal(copied.rig.owned,16);
  assert.deepEqual(copied.bag,lights.bag);assert.deepEqual((await slots()).slice(0,2),baseline.slice(0,2));
  await press('l');await wait(450);
  assert.notEqual((await state(one)).lights,copied.lights);assert.deepEqual(await state(),before);
  const afterImport=await slots();
  console.log('PASS cancelled import, invalid upgrade, quota rollback, export and v2 import into a separate slot');

  await journeys();await p.click('#tripNew');await confirm.waitFor();await change(confirm);
  assert.equal((await state(two)).rig.owned,0);assert.equal((await state(two)).bag.cash,70);
  await craft('fairy');assert.equal((await state(two)).rig.owned,16);
  assert.deepEqual((await slots()).slice(0,3),afterImport.slice(0,3));
  const all=await slots();await journeys();await snap('three-slots');
  await change(card(0,'load'));await press('2');await act('rig','toggle:winterroom').waitFor();
  await press('Escape');assert.deepEqual(await slots(),all);
  console.log('PASS independent new journey, switch back and unchanged source slots');

  // Two real tabs load slot zero. A stale tab must not overwrite the newer
  // lights switch, even when it exports its own view or leaves the page.
  const writer=await ctx.newPage();await writer.goto(uri);await ready(writer);
  assert.equal(await raw(key,writer),all[1]);
  await writer.keyboard.press('l');await writer.waitForTimeout(450);
  const latest=await state();assert.notEqual(latest.lights,before.lights);
  await writer.close();await p.bringToFront();await press('b');await act('tab','notes').click();
  await p.locator('#book[open]').filter({hasText:/其他页面|其他窗口/}).waitFor();
  assert.deepEqual(JSON.parse(await download(act('export'))),before);
  await press('Escape');await press('r');await wait(450);assert.deepEqual(await state(),latest);
  await p.reload();await ready(p);assert.deepEqual(await state(),latest);
  assert.deepEqual((await slots()).slice(2),all.slice(2));
  console.log('PASS stale tab export, attempted write and pagehide preserve the newer save');

  for(const seed of ['{',JSON.stringify({...both,experimental:true}),JSON.stringify({...both,rig:{...both.rig,equipped:5136}})]){
   await open(current,{seed,damaged:true});
   let backup;
   if(await p.isVisible('#homeScreen')){
    if(!await p.isVisible('#journeys[open]'))await p.click('#homeSlots');
    backup=await download(card(0,'export'))
   }else{
    await press('l');await press('b');await act('tab','notes').click();backup=await download(act('recover'))
   }
   assert.equal(backup,seed);assert.equal(await raw(),seed);
   assert.deepEqual((await slots()).slice(2),all.slice(2))
  }
  assert.deepEqual(errors,[]);console.log('PASS raw recovery, no fallback or silent overwrite')
 }catch(e){if(p&&!p.isClosed())await snap('failure').catch(()=>{});throw e}
 finally{await b.close();fs.unlinkSync(file);fs.rmdirSync(temp)}
})().catch(e=>{console.error(e);process.exitCode=1});
