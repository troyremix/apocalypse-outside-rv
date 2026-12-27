'use strict';
// node tests/progression/drink-quota.cjs [offline HTML] [new evidence folder] [--full] [case ...]
// Real quota in a disposable storage area. Reopen and compare after saving an unrelated light.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {isDeepStrictEqual:eq}=require('node:util'),{pathToFileURL}=require('node:url');
const {createHash}=require('node:crypto');
const {enterGame}=require('../helpers/enter-game.cjs');
const [game='窗外是末日·雪幕.html',dest='tests/artifacts/drink-quota',...flags]=process.argv.slice(2);
const html=path.resolve(game),out=path.resolve(dest);
// --full also exercises the growing transactions without missing optional fields.
const full=flags.includes('--full');
const only=flags.filter(x=>x!=='--full');
const growing=['paid','spare','latte'];
assert(html&&out&&path.isAbsolute(html),'provide absolute offline HTML and output directory');
fs.mkdirSync(out,{recursive:true});
const temp=fs.mkdtempSync(path.resolve(out,'tmp-'));
process.env.TMP=process.env.TEMP=process.env.TMPDIR=temp;
const {chromium}=require('playwright');
const slot='weather.rover07.snowlight.v3',pad='qa.drinkQuota.filler';
const sha=buf=>createHash('sha256').update(buf).digest('hex');
const write=(n,v)=>fs.writeFileSync(path.join(out,n+'.json'),JSON.stringify(v,null,2)+'\n');
const cases={
 paid:['8','#bottles','#bottleUse',4],spare:['8','#bottles','#bottleUse',4],
 open:['8','#bottles','#bottleUse',0],sip:['8','#bottles','#bottleUse',0],
 latte:['Shift+t','#cafe','#cafeMake'],all:['9','#chiller','#coolAll'],cool:['9','#chiller','#coolNow'],
 buy:['0','#reserve','#stockOne',4],drawer:['0','#reserve','#stockTake',4]
};
for(const n of only)assert(Object.hasOwn(cases,n)&&(!full||growing.includes(n)),'unavailable case '+n);
const selected=only.length?only:full?growing:Object.keys(cases);
const keys='day hour turn site bag reserve drinks blend drink sips spirit hunger hull lights'.split(' ');
function state(s){return Object.fromEntries(keys.map(k=>[k,s[k]]))}
function fixture(base,n){
 const s=structuredClone(base);
 s.prologue=true;s.hunger=61;s.spirit=58;s.bag.energy=42;s.bag.cash=70;s.lights=true;
 if(['paid','spare','drawer'].includes(n))Object.assign(s.drinks[4],{cap:'open',ml:0});
 if(['spare','drawer','latte'].includes(n))s.reserve.counts[4]=1;
 if(n==='sip')s.drinks[0].cap='open';
 if(n==='latte')Object.assign(s.drinks[4],{cap:'open',ml:50});
 if(n==='all'||n==='cool')for(const a of s.drinks){a.temp=23;a.spot=n==='cool'?3:0}
 // Valid older, shorter encoding. The game restores these defaults on read.
 // This forces a growing native write even for a sip or cooling (both shrink JSON).
 if(!full)for(const k of ['usb','works','rig','agenda','bedPreset'])delete s[k];
 return s
}
function applied(before,n){
 const s=structuredClone(before);
 if(['paid','spare','drawer'].includes(n)){
  s.drinks[4]={ml:250,cap:'sealed',at:8,spot:0};
  if(n==='paid')s.bag.cash-=3;
  else{s.reserve.counts[4]--;s.drinks[4].temp=23}
 }
 if(n==='buy'){s.bag.cash-=3;s.reserve.counts[4]++}
 if(n==='open')s.drinks[0].cap='open';
 if(n==='sip'){if(s.drinks[0].ml===550)s.spirit+=2;s.drinks[0].ml-=75}
 if(n==='all')for(const a of s.drinks)a.spot=3;
 if(n==='cool'){s.bag.energy--;for(const a of s.drinks)a.temp=4}
 if(n==='latte'){
  s.reserve.counts[4]--;s.bag.energy--;
  Object.assign(s.drinks[4],{ml:200,cap:'closed',temp:23});
  Object.assign(s.drinks[5],{ml:200,cap:'closed'});
  s.blend={base:5,milk:100,sips:0,served:true}
 }
 return s
}
function delta(a,b,prefix='',d={}){
 if(eq(a,b))return d;
 if(a&&b&&typeof a==='object'&&typeof b==='object'){
  for(const key of new Set([...Object.keys(a),...Object.keys(b)]))delta(a[key],b[key],prefix?prefix+'.'+key:key,d)
 }else d[prefix]=[a,b];
 return d
}

(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,
  args:['--mute-audio','--no-first-run','--disable-background-networking','--disable-sync']});
 const ctx=await browser.newContext({offline:true,serviceWorkers:'block',acceptDownloads:true,viewport:{width:1440,height:810}});
 await ctx.route(/^https?:/i,r=>r.abort());
 const p=await ctx.newPage(),errors=[];
 p.setDefaultTimeout(13000);p.setDefaultNavigationTimeout(80000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 ctx.on('page',()=>errors.push('unexpected extra page'));
 // Observe actual native writes, always forward unchanged and rethrow the same error.
 await p.addInitScript(k=>{
  window.slotWrites=[];
  const native=Storage.prototype.setItem;
  Storage.prototype.setItem=function(...args){
   if(this!==localStorage||args[0]!==k)return Reflect.apply(native,this,args);
   const row={length:args[1].length};window.slotWrites.push(row);
   try{return Reflect.apply(native,this,args)}
   catch(e){row.name=e.name;row.message=e.message;throw e}
  }
 },slot);
 const key=k=>p.keyboard.press(k),click=s=>p.locator(s).first().click(),book=p.locator('#book[open]');
 const readRaw=()=>p.evaluate(k=>localStorage.getItem(k),slot),read=async()=>state(JSON.parse(await readRaw()));
 const shot=n=>p.screenshot({path:path.join(out,n+'.jpg'),quality:88});
 async function start(){
  await enterGame(p);await p.locator('#load.done').waitFor({state:'attached',timeout:80000});
  await p.waitForTimeout(520);assert.equal(await p.evaluate(k=>sessionStorage.getItem(k+'.active'),slot),'0')
 }
 async function load(s){
  // Only seed the private origin, with no running trip on the title screen.
  await p.reload();await p.locator('#homeScreen:visible').waitFor();
  if(s){
   await p.evaluate(([k,v])=>localStorage.setItem(k,v),[slot,JSON.stringify(s)]);
   await p.reload()
  }
  await start()
 }
 async function fill(){
  return p.evaluate(k=>{
   let used=0,failures=0;
   for(let step=512*1024;step>=1;step>>=1){
    while(used<12*1024*1024){
     try{localStorage.setItem(k,'x'.repeat(used+step));used+=step}
     catch(e){if(e.name!=='QuotaExceededError')throw e;failures++;break}
    }
   }
   return {used,failures}
  },pad)
 }
 async function exported(n){
  await key('b');await book.waitFor();
  await book.locator('.jNav [data-ref="notes"]').click();
  const footer=await book.locator('.bookfoot small').innerText();
  const [download]=await Promise.all([p.waitForEvent('download'),book.locator('button[data-do="export"]').first().click()]);
  const bytes=fs.readFileSync(await download.path());
  fs.writeFileSync(path.join(out,n+'.json'),bytes);
  await key('b');await book.waitFor({state:'hidden'});
  return {footer,sha256:sha(bytes),state:state(JSON.parse(bytes))}
 }
 async function panel(n){
  const [shortcut,dialog,target,i]=cases[n];
  await key(shortcut);await p.locator(dialog+'[open]').waitFor();
  if(shortcut==='8')await click(dialog+' [data-id="'+i+'"]');
  if(shortcut==='0')await click(dialog+' [data-stock="'+i+'"]');
  if(n==='latte'&&await p.isVisible('#cafeMake')){await click('[data-base="5"]');await click('[data-milk="100"]')}
  const t=p.locator(target);
  return {visible:await t.isVisible(),enabled:await t.isEnabled(),label:(await t.textContent()).trim()}
 }
 const exit=async n=>{await key('Escape');await p.locator(cases[n][1]+'[open]').waitFor({state:'hidden'})};
 async function press(n,label){
  await p.evaluate(()=>window.slotWrites.length=0);
  await click(cases[n][2]);
  const trace=await p.evaluate(()=>window.slotWrites);
  const dialog=p.locator(cases[n][1]);
  const text=await dialog.innerText();
  if(label)await shot(n+'-'+label);
  if(cases[n][0]==='8')await p.locator('#bottleUse:enabled').waitFor();
  await exit(n);
  return {trace,text}
 }
 const summary={html:sha(fs.readFileSync(html)),chrome:browser.version(),full,errors,cases:[]};
 let current='',r;
 try{
  await p.goto(pathToFileURL(html).href);
  assert.equal(await readRaw(),null);
  await start();
  const base=JSON.parse(await readRaw());
  for(const n of selected){
   current=n;r={n};console.log('begin',n);
   const seed=fixture(base,n);
   await load(seed);
   const original=await readRaw();
   r.original={length:original.length,sha256:sha(original)};
   r.before=(await exported(n+'-before')).state;
   assert.deepEqual(r.before,state(seed),'fixture normalized unexpectedly');
   assert.equal(await readRaw(),original);
   r.initial=await panel(n);assert(r.initial.visible&&r.initial.enabled);
   await shot(n+'-before');
   r.quota=await fill();assert(r.quota.failures>0);
   r.attempt=await press(n,'rejected');
   assert.deepEqual(r.attempt.trace.map(x=>x.name),['QuotaExceededError'],'expected one actual quota refusal for '+n);
   assert.match(r.attempt.text,/未能保存|保存失败|空间不足/);
   assert.equal(await readRaw(),original,'rejected write changed disk');
   r.rejected=await read();
   r.backup=await exported(n+'-rejected');
   assert.equal(await readRaw(),original,'export changed disk');
   r.leak=!eq(r.backup.state,r.before);
   r.delta=delta(r.before,r.backup.state);
   const once=applied(r.before,n);
   assert.deepEqual(r.backup.state,r.leak?once:r.before,'unexpected partial mutation at '+n);
   await p.evaluate(k=>localStorage.removeItem(k),pad);
   assert.equal(await readRaw(),original,'freeing quota saved progress by itself');
   await key('l');r.lamp=await read();
   const expected={...r.backup.state,lights:!r.before.lights};
   assert.deepEqual(r.lamp,expected,'unrelated light save');
   await load();r.reopened=(await exported(n+'-reopened')).state;
   assert.deepEqual(r.reopened,r.lamp,'reload after light');
   // Retry the same command if it still exists. Never click a different
   // action just because it has inherited the very same button.
   r.retry=await panel(n);
   r.retry.same=r.retry.visible&&r.retry.enabled&&r.retry.label===r.initial.label;
   if(!r.leak)assert(r.retry.same,'same command unavailable after rollback');
   if(r.retry.same){
    const retried=await press(n,'retry');assert.deepEqual(retried.trace.map(x=>x.name),[undefined]);r.repeated=await read();
    assert.deepEqual(r.repeated,applied(r.reopened,n),'same-button retry');
    r.retry.delta=delta(r.reopened,r.repeated)
   }else{await shot(n+'-blocked');await exit(n)}
   // Independent positive control: restore the same synthetic starting state
   // with space available and retry the original action exactly once.
   await load(seed);assert.deepEqual(await read(),r.before);
   assert.deepEqual(await panel(n),r.initial);
   const ok=await press(n);
   assert.deepEqual(ok.trace.map(x=>x.name),[undefined],'expected one successful control write');
   r.control=await read();assert.deepEqual(r.control,once,'clean retry');
   assert.deepEqual(errors,[]);
   write(n+'-evidence',r);
   const line={name:n,refusal:r.attempt.trace,unchangedDisk:true,footer:r.backup.footer,
    leaked:r.leak,delta:r.delta,lightAndReloadMatchExport:true,retry:r.retry,cleanRetryOnce:true};
   summary.cases.push(line);write('report',summary);console.log(JSON.stringify(line));
   current='';r=null
  }
  const unexpected=summary.cases.filter(c=>c.leaked).map(c=>c.name);
  assert.deepEqual(unexpected,[],'failed state survived export / lamp / reopen');
  console.log('PASS',summary.cases.length)
 }catch(e){
  if(current){write(current+'-incomplete',{...r,errors,error:e.stack});await shot(current+'-failure').catch(()=>{})}
  throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
