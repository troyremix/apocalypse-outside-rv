'use strict';
// node tests/progression/slot-handoff.cjs [HTML] [output] [case names ...]
// Temporary offline Chrome. Synthetic journeys only. One context at a time.
// A second title tab exists ONLY for deletion or the pre-click conflict control.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const [game='窗外是末日·雪幕.html',evidence='tests/artifacts/slot-handoff',...selection]=process.argv.slice(2);
const html=path.resolve(game),out=path.resolve(evidence);
assert(html&&out&&path.isAbsolute(html)&&path.isAbsolute(out)&&/\.html$/i.test(html));
const tmp=path.join(out,'tmp');
fs.mkdirSync(tmp,{recursive:true});process.env.TEMP=process.env.TMP=process.env.TMPDIR=tmp;
const {chromium}=require('playwright'),{enterGame}=require('../helpers/enter-game.cjs');
const url=pathToFileURL(html).href,k='weather.rover07.snowlight.v3',v2=k.slice(0,-1)+'2',dest=k+'.slot1';
const card=i=>'#tripList [data-slot="'+i+'"]';
const results=[],checks=[],errors=[],network=[];
let base;
const cases=['legacy-manual','legacy-pagehide','migrated-control','replaced','recent-denied','normal','before-click','updated','removed','invalid'];
assert(selection.every(id=>cases.includes(id)));
const planned=selection.length?selection:cases;
function write(done=false){
 const report={done,planned,results,checks,failed:checks.filter(c=>!c.ok).map(c=>c.id),errors,network};
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n')
}
function check(id,ok){checks.push({id,ok:!!ok})}
function fixture(day,cash){
 const s=structuredClone(base);s.day=s.agenda.day=day;s.prologue=true;s.quiet=true;
 s.bag.cash=cash;s.lights=true;s.log=['QA day '+day];return s
}
async function title(p){await p.locator('#homeScreen:visible').waitFor()}
async function loaded(p){
 await p.locator('#load.done').waitFor({state:'attached',timeout:95000});
 await p.waitForTimeout(720);
 if(await p.isVisible('#soundLater'))await p.click('#soundLater')
}
async function pause(p){
 if(!await p.isVisible('#pausePanel[open]'))await p.keyboard.press('Escape');
 await p.locator('#pausePanel[open]').waitFor();
 return p.innerText('#pauseDetail')
}
async function shot(p,name){
 await p.screenshot({path:path.join(out,name+'.jpg'),quality:87})
}
const read=(p,key)=>p.evaluate(key=>localStorage.getItem(key),key);
const shape=p=>p.evaluate(([k,d,v2])=>{
 const l=x=>localStorage.getItem(x),s=x=>sessionStorage.getItem(x);
 function body(key){
  if(l(key)===null)return null;
  const r=JSON.parse(l(key));return {v:r.v,day:r.day,cash:r.bag?.cash,lights:r.lights}
 }
 return {one:body(k),two:body(d),old:body(v2),retired:l(k+'.retired'),active:s(k+'.active'),
  recent:l(k+'.recent'),pending:s(k+'.enter'),targetName:JSON.parse(l(d+'.info'))?.name}
},[k,dest,v2]);
async function openTitle(c){
 const p=await c.newPage();
 p.setDefaultTimeout(14000);p.setDefaultNavigationTimeout(100000);
 await p.goto(url);await title(p);return p
}
async function seed(p,entries){
 await p.evaluate(entries=>{for(const [key,value] of entries){
  if(localStorage.getItem(key)!==null)throw Error('Expected an empty synthetic slot');
  localStorage.setItem(key,value)
 }},entries);
 await p.reload();await title(p)
}
async function deny(p,key){
 // Only the named localStorage key fails. Preserve sessionStorage and all other keys.
 await p.addInitScript(key=>{
  if(location.protocol!=='file:')return;
  const native=Storage.prototype.setItem;
  window.qaDeny=true;
  Storage.prototype.setItem=function(name,value){
   if(this===localStorage&&name===key&&window.qaDeny){
    console.log('qa-denied '+name+' '+(name.endsWith('.recent')?value:'body'));
    throw new DOMException('synthetic single-key failure','QuotaExceededError')
   }
   return native.call(this,name,value)
  }
 },key)
}
async function removeFromTitle(c){
 const b=await openTitle(c);
 try{
  await b.click('#homeSlots');await b.click(card(0)+' [data-trip=delete]');
  await b.click('#tripConfirm');await b.locator(card(0)).waitFor({state:'detached'});
  assert.equal(await read(b,k+'.retired'),'1');assert.equal(await read(b,k),null)
 }finally{await b.close()}
}
async function legacy(c,p,r){
 const control=r.id==='migrated-control';
 const s=fixture(11,111);s.v=2;
 for(const f of ['homePrints','magnets','dayView','bedPreset','rigGoal','readLow'])delete s[f];
 const raw=JSON.stringify(s);
 if(!control)await deny(p,k);
 await seed(p,[[v2,raw]]);
 assert.match(await p.innerText('#homeDetail'),/第 11 天/);
 await p.click('#homeContinue');await loaded(p);
 r.entered=await pause(p);r.before=await shape(p);
 assert.match(r.entered,/第 11 天/);
 if(control)assert.equal(r.before.one.v,3);
 else{assert.equal(r.before.one,null);assert(r.denied.length>0)}
 await p.evaluate(k=>{
  window.qaSeen=[];
  window.addEventListener('storage',e=>{if(e.key?.startsWith(k))window.qaSeen.push(e.key)})
 },k);
 await removeFromTitle(c);
 await p.waitForFunction(k=>window.qaSeen.includes(k+'.retired'),k);
 r.seen=await p.evaluate(()=>window.qaSeen);
 r.afterDelete=await shape(p);
 assert.equal(r.afterDelete.one,null);assert.equal(r.afterDelete.retired,'1');
 assert.equal(await read(p,v2),raw);
 await p.evaluate(()=>{window.qaDeny=false});
 if(r.id!=='legacy-pagehide'){
  await p.click('#pauseSave');r.status=await p.innerText('#pauseStatus');r.afterSave=await shape(p);
  await shot(p,r.id+'-pause');
  check(r.id+' / no manual resurrection',r.afterSave.one===null&&!/^已保存/.test(r.status))
 }
 await p.reload();await title(p);r.reopened=await shape(p);
 r.home={resume:await p.isVisible('#homeContinue'),detail:await p.innerText('#homeDetail')};
 r.originalBytesIntact=(await read(p,v2))===raw;
 await shot(p,r.id+'-title');
 check(r.id+' / v2 intact',r.originalBytesIntact&&r.reopened.retired==='1');
 check(r.id+' / stays deleted on reload',r.reopened.one===null&&!r.home.resume)
}
async function switchSlot(c,p,r){
 const mode=r.id,stale=mode==='recent-denied',a=JSON.stringify(fixture(3,103)),b=JSON.stringify(fixture(22,122));
 const meta=name=>JSON.stringify({name,when:1700000000000});
 if(stale)await deny(p,k+'.recent');
 await seed(p,[[k,a],[dest,b],[k+'.info',meta('甲')],[dest+'.info',meta('乙')],[k+'.recent','0']]);
 await p.click('#homeContinue');await loaded(p);r.start=await pause(p);
 assert.match(r.start,/第 3 天/);await p.click('#pauseSlots');
 r.offered=await p.locator(card(1)).innerText();assert.match(r.offered,/第 22 天/);
 const load=card(1)+' [data-trip=load]';
 const replacement=JSON.stringify(fixture(47,147));
 if(mode==='before-click'){
  const other=await openTitle(c);
  try{await other.evaluate(([d,f])=>localStorage.setItem(d,f),[dest,replacement])}finally{await other.close()}
  await p.click(load);r.status=await p.innerText('#tripStatus');r.state=await shape(p);
  check(mode+' / blocked',r.state.active==='0'&&/更改|变化|冲突/.test(r.status)&&(await read(p,dest))===replacement);
  await shot(p,mode);return
 }
 // The pending reload is real. Substitute a competitor's synthetic body in the new
 // document immediately before the application can consume the hand-off.
 const race=['replaced','updated','removed','invalid'].includes(mode);
 const update=JSON.stringify(fixture(23,123));
 const next=mode==='removed'?null:mode==='invalid'?JSON.stringify({v:99,day:48}):mode==='updated'?update:replacement;
 const targetInfo=mode==='replaced'?meta('丙'):mode==='removed'?null:meta('乙');
 if(race)await p.addInitScript(([k,d,mode,old,next,info])=>{
  if(location.protocol!=='file:')return;
  const token=sessionStorage.getItem(k+'.enter');
  if(token===null||localStorage.getItem(d)!==old)return;
  if(mode==='removed'||mode==='replaced'){localStorage.removeItem(d);localStorage.removeItem(d+'.info')}
  if(next!==null)localStorage.setItem(d,next);
  if(mode==='replaced')localStorage.setItem(d+'.info',info);
  window.qaSwap={mode,oldDay:JSON.parse(old).day,newDay:next===null?null:JSON.parse(next).day}
 },[k,dest,mode,b,next,targetInfo]);
 await Promise.all([p.waitForEvent('domcontentloaded',{timeout:100000}),p.click(load)]);
 await p.locator('#homeScreen:visible,#load.done').first().waitFor({state:'attached',timeout:95000});
 r.injected=await p.evaluate(()=>window.qaSwap||null);
 if(race)assert.equal(r.injected?.mode,mode);
 r.onTitle=await p.isVisible('#homeScreen');r.state=await shape(p);
 r.payloadExact=(await read(p,dest))===(race?next:b);
 r.targetMetadataTouched=(await read(p,dest+'.info'))!==targetInfo;
 const beforeOne=await read(p,k);
 check(mode+' / consumed once',r.state.pending===null);
 check(mode+' / target content intact on entry',r.payloadExact);
 if(r.onTitle){
  r.home={resume:await p.isVisible('#homeContinue'),detail:await p.innerText('#homeDetail'),notice:await p.innerText('#homeNotice')};
  await shot(p,mode+'-title')
 }else{
  await loaded(p);r.entered=await pause(p);
  await shot(p,mode+'-entered')
 }
 if(race){
  check(mode+' / requires renewed choice',r.onTitle&&!r.home.resume&&/重新选择/.test(r.home.notice));
  check(mode+' / changed target not marked as opened',!r.targetMetadataTouched);
  if(!r.onTitle&&mode==='replaced'){
   await p.click('#pauseResume');await p.keyboard.press('l');
   r.afterLight=await shape(p);
   check(mode+' / no edit to substitute without consent',(await read(p,dest))===next)
  }
 }else{
  assert(!r.onTitle);assert.match(r.entered,/第 22 天/);
  if(stale)assert(r.denied.some(x=>x.endsWith(' 1')));
  await p.click('#pauseResume');await p.keyboard.press('l');r.afterLight=await shape(p);
  check(mode+' / writes to selected body',r.afterLight.two.lights===false&&r.afterLight.one.lights===true);
  await pause(p);
  await Promise.all([p.waitForEvent('domcontentloaded',{timeout:100000}),p.click('#pauseHome')]);await title(p);
  r.atHome=await shape(p);r.detail=await p.innerText('#homeDetail');r.notice=await p.innerText('#homeNotice');
  await shot(p,mode+'-returned');
  if(await p.isVisible('#homeContinue')){
   await p.click('#homeContinue');await loaded(p);r.continued=await pause(p);r.afterContinue=await shape(p)
  }
  check(mode+' / selected journey offered',/第 22 天/.test(r.detail)&&!!r.continued);
  check(mode+' / tab warning only on refusal',stale?/本页/.test(r.notice):!r.notice);
  check(mode+' / continue follows prior selection',!!r.continued&&/第 22 天/.test(r.continued))
 }
 check(mode+' / initial slot unchanged',beforeOne===a&&(await read(p,k))===a)
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--no-first-run','--disable-background-networking']});
 const run=async(id,fn)=>{
  const c=await browser.newContext({offline:true,serviceWorkers:'block',viewport:{width:1280,height:720}});
  const r={id,denied:[]};
  c.on('request',q=>{if(/^https?:/.test(q.url()))network.push(id)});
  c.on('page',p=>{
   p.on('pageerror',e=>errors.push([id,e.message]));
   p.on('console',m=>{if(m.text().startsWith('qa-denied '))r.denied.push(m.text());if(m.type()==='error')errors.push([id,m.text().slice(0,180)])})
  });
  try{
   const p=await openTitle(c);
   assert.equal(await read(p,k),null);assert.equal(await read(p,v2),null);
   await fn(c,p,r);r.complete=true
  }catch(e){
   r.error=e.stack;errors.push([id,e.message]);console.error(id,e.message);
   if(c.pages()[0])await shot(c.pages()[0],id+'-incomplete').catch(()=>{})
  }finally{
   await c.close();results.push(r);write();console.log(id,r.complete?'complete':'INCOMPLETE',checks.filter(x=>!x.ok&&x.id.startsWith(id+' /')).length,'failed')
  }
 };
 try{
  await run('seed',async(c,p,r)=>{
   await enterGame(p);await loaded(p);base=JSON.parse(await read(p,k));
   assert.equal(base.v,3);assert.equal(base.day,1);r.fresh=true
  });
  assert(base);
  for(const id of planned)await run(id,id.startsWith('legacy-')||id==='migrated-control'?legacy:switchSlot)
 }finally{await browser.close()}
 write(true);
 console.log('Browser closed.',checks.length,'checks.',errors.length,'errors.',network.length,'external requests.');
 if(errors.length||network.length||checks.some(c=>!c.ok))process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1});
