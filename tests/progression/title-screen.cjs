// Complete checkout with tags, Chrome and Playwright. For short reruns set TITLE_IDLE_MS=2000.
// Every page gets a fresh, offline context. Only disposable file: copies and synthetic saves are used.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process');
const repo=path.resolve(__dirname,'../..'),name='窗外是末日·雪幕.html';
const src=path.resolve(process.argv[2]||path.join(repo,name));
const out=path.resolve(process.argv[3]||path.join(repo,'tests/artifacts/title-screen'));
const idle=Number(process.env.TITLE_IDLE_MS||300000);
assert(Number.isSafeInteger(idle)&&idle>=0&&idle<=2147483647);
const prefix='weather.rover07.snowlight.',key=prefix+'v3',legacy=prefix+'v2';
const desktop={width:1600,height:900},home='#homeScreen:visible',load='#load.done';
const shot=async(p,label)=>{await p.waitForTimeout(240);await p.screenshot({path:path.join(out,label+'.jpg'),quality:94})};
const read=(p,k=key)=>p.evaluate(k=>localStorage.getItem(k),k);
const data=async(p,k)=>JSON.parse(await read(p,k));
const card=(n,action)=>'#journeys[open] [data-slot="'+n+'"] [data-trip="'+action+'"]';
const stamp=p=>p.evaluate(()=>performance.timeOrigin);
async function cabin(p){
 await p.locator(load).waitFor({state:'attached',timeout:100000});
 await p.waitForTimeout(950);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
}
async function enter(p,selector){
 const before=await stamp(p);await p.click(selector);await cabin(p);
 assert.equal(await stamp(p),before,'entry from title reloaded the game');
 assert(!await p.isVisible(home));assert(!await p.isVisible('#journeys[open]'))
}
async function exported(p,raw){
 const [download]=await Promise.all([p.waitForEvent('download'),p.click(card(0,'export'))]);
 assert.equal(fs.readFileSync(await download.path(),'utf8'),raw)
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const temp=fs.mkdtempSync(path.join(out,'isolated-')),file=path.join(temp,'trial.html'),uri=pathToFileURL(file).href;
 const errors=[],files=[];
 async function page(label){
  const p=await b.newPage({offline:true,viewport:desktop,acceptDownloads:true,reducedMotion:'no-preference'});
  p.setDefaultTimeout(22000);p.setDefaultNavigationTimeout(100000);
  p.on('pageerror',e=>{errors.push(label+' '+e.message);console.error('Page error',label,e.message)});
  return p
 }
 async function fixture(tag,k){
  const ref=path.join(temp,tag+'.html');
  fs.writeFileSync(ref,execFileSync('git',['show',tag+':'+name],{cwd:repo,maxBuffer:20000000}));files.push(ref);
  const p=await page(tag);
  try{
   await p.goto(pathToFileURL(ref).href);await cabin(p);await p.keyboard.press('2');
   await p.locator('#book[open] [data-do=rig][data-ref="craft:fairy"]').first().click();
   await p.locator('#book[open] [data-do=rig][data-ref="toggle:fairy"]').first().waitFor();
   const raw=await read(p,k);assert.equal(JSON.parse(raw).rig.owned,16);return raw
  }finally{await p.close()}
 }
 // Record even transient writes and removals (including pagehide) and any early 3D initialization.
 async function scenario(label,seed,run,noGL=false){
  const p=await page(label),events=[];
  p.on('console',m=>{if(m.text().startsWith('title-audit '))events.push(m.text())});
  try{
   await p.addInitScript(({seed,prefix,noGL})=>{
    if(!sessionStorage.seeded){
     for(const [k,v] of Object.entries(seed))localStorage.setItem(k,v);
     sessionStorage.seeded='1'
    }
    for(const method of ['setItem','removeItem','clear']){
     const action=Storage.prototype[method];
     Storage.prototype[method]=function(...args){
      if(this===localStorage&&(method==='clear'||String(args[0]).startsWith(prefix)))
       console.debug('title-audit '+method+' '+args[0]);
      return action.apply(this,args)
     }
    }
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
     if(/webgl/i.test(type)){console.debug('title-audit '+type);if(noGL)return null}
     return get.call(this,type,...args)
    }
   },{seed,prefix,noGL});
   async function unchanged(){
    await p.locator(home).waitFor();
    const snapshot=await p.evaluate(prefix=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith(prefix))),prefix);
    assert.deepEqual(snapshot,seed);assert.deepEqual(events,[],label+' wrote journey data or requested WebGL at title')
   }
   await p.goto(uri);await unchanged();await run(p,unchanged);
   console.log('PASS '+label)
  }catch(e){
   await shot(p,'failure-'+label).catch(()=>{});console.error('FAIL '+label,e);throw e
  }finally{await p.close()}
 }
 function parked(label,k,raw){
  return scenario(label,{[k]:raw},async(p,unchanged)=>{
   await p.locator('#homeContinue:visible').waitFor();
   assert.match(await p.innerText('#homeDetail'),/第\s*1\s*天/);
   await shot(p,label);const start=Date.now();console.log('IDLE '+label+' '+idle+' ms '+new Date(start).toISOString());
   await new Promise(resolve=>setTimeout(resolve,idle));
   await unchanged();await p.reload();await unchanged();
   console.log('RELOAD '+label+' '+(Date.now()-start)+' ms, no writes or WebGL');
   if(k===legacy)await enter(p,'#homeContinue');
   else{
    await p.click('#homeSlots');await shot(p,'slots');await unchanged();await enter(p,card(0,'load'))
   }
   const stored=await data(p),original=JSON.parse(raw);
   assert.equal(stored.v,3);
   for(const prop of ['rig','bag','site','day','hour'])assert.deepEqual(stored[prop],original[prop]);
   assert.equal(await read(p,k),raw);await shot(p,label+'-cabin')
  })
 }
 async function fresh(p,unchanged){
  assert(!await p.isVisible('#homeContinue'));await shot(p,'blank');
  await p.keyboard.press('ArrowDown');assert(await p.locator('#homeSlots:focus').count());
  for(const [width,height] of [[390,844],[844,390]]){
   await p.setViewportSize({width,height});await shot(p,'blank-'+width);
   for(const id of ['#homeNew','#homeHard','#homeSlots','#homeSound','#homeSettings']){
    const r=await p.locator(id).boundingBox();
    assert(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=width+1&&r.y+r.height<=height+1,id+' outside '+width+'x'+height)
   }
  }
  await p.setViewportSize(desktop);
  assert.equal(await p.getAttribute('#homeSound','aria-pressed'),'false');
  await p.click('#homeSound');assert.equal(await p.getAttribute('#homeSound','aria-pressed'),'true');
  await p.click('#homeSettings');await p.locator('#settingsPanel[open]').waitFor();
  assert(await p.isChecked('#prefSound'));await p.uncheck('#prefSound');
  assert.equal(await p.inputValue('#prefQuality'),'high');
  await p.selectOption('#prefQuality','fast');await p.fill('#prefVol0','37');await p.check('#prefSteady');
  await shot(p,'settings');await p.click('#settingsBack');
  assert.equal(await p.getAttribute('#homeSound','aria-pressed'),'false');
  await unchanged();await p.reload();await unchanged();await p.click('#homeSettings');
  assert.equal(await p.inputValue('#prefVol0'),'37');assert(await p.isChecked('#prefSteady'));
  assert.equal(await p.inputValue('#prefQuality'),'fast');
  await p.click('#settingsBack');await unchanged();await enter(p,'#homeNew');
  const first=await data(p);assert.equal(first.rig.owned,0);assert.equal(first.v,3);
  assert.equal(await p.inputValue('#vol0'),'37');assert(await p.isChecked('#steady'));
  assert.match(await p.textContent('#quality'),/流畅/);await shot(p,'new-cabin');
  await p.reload();await p.locator(home).waitFor();const original=await read(p);
  await p.click('#homeSlots');await p.click('#tripNew');await p.fill('#tripName','独立旅程');
  await enter(p,'#tripConfirm');assert.equal(await read(p),original);
  assert.equal((await data(p,key+'.slot1')).rig.owned,0);
  assert.equal(await read(p,key+'.recent'),'1');assert.equal((await data(p,key+'.slot1.info')).name,'独立旅程')
 }
 try{
  fs.copyFileSync(src,file);files.push(file);
  const old=await fixture('v07.27.0',legacy),modern=await fixture('v07.53.0',key);
  const results=await Promise.allSettled([
   parked('v2',legacy,old),parked('v3',key,modern),scenario('fresh',{},fresh),
   scenario('no-webgl',{[key]:modern},async(p,unchanged)=>{
    await p.click('#homeSlots');await exported(p,modern);await p.click('#tripBack');await unchanged();
    await p.click('#homeContinue');await p.locator('#bootTrips:visible').waitFor();
    assert.match(await p.textContent('#msg'),/WebGL|硬件加速|显卡|图形|3D/i);await shot(p,'no-webgl');
    await p.click('#bootTrips');await exported(p,modern);await shot(p,'no-webgl-export');
    await p.click('#tripBack');await p.click('#bootReturn');await p.locator(home).waitFor();
    assert.equal(await read(p),modern)
   },true),
   scenario('bad-recent',{[key]:modern,[key+'.slot1']:'{',[key+'.recent']:'1'},async(p,unchanged)=>{
    assert(!await p.isVisible('#homeContinue'));await p.click('#homeSlots');
    assert(!await p.isVisible(card(1,'load')));assert(await p.isVisible(card(0,'load')));
    await shot(p,'bad-recent');await p.click('#tripBack');await unchanged()
   })
  ]);
  assert.deepEqual(errors,[]);
  assert.deepEqual(results.flatMap((r,i)=>r.status==='rejected'?[i+': '+r.reason]:[]),[]);
  console.log('PASS all title scenarios')
 }finally{
  await b.close();for(const f of files)fs.unlinkSync(f);fs.rmdirSync(temp)
 }
})().catch(e=>{console.error(e);process.exitCode=1});
