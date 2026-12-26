// node tests/progression/journey-slots.cjs [candidate.html] [artifact-directory]
// All releases use one disposable file URL in a fresh, offline Chrome context.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process'),{createHash}=require('node:crypto');
const {enterGame}=require('../helpers/enter-game.cjs');
const repo=path.resolve(__dirname,'../..'),game='窗外是末日·雪幕.html';
const out=path.resolve(process.argv[3]||path.join(repo,'tests/artifacts/journey-slots'));
const current=fs.readFileSync(process.argv[2]||path.join(repo,game));
const release=tag=>execFileSync('git',['show',tag+':'+game],{cwd:repo,maxBuffer:32*1024*1024});
const oldest=release('v07.27.0'),beforeSlots=release('v07.52.0');
const key='weather.rover07.snowlight.v3',legacy='weather.rover07.snowlight.v2';
const keys=[key,key+'.slot1',key+'.slot2',legacy,key+'.slot3',key+'.slot4',key+'.slot5'];
const digest=data=>createHash('sha256').update(data).digest('hex');
const signature=s=>({day:s.day,site:s.site,hour:s.hour,bag:s.bag,gear:s.gear,lights:s.lights,
 rig:[s.rig.owned,s.rig.equipped],album:digest(JSON.stringify(s.photos)),wall:digest(s.usb.wallpaper)});
const read=(p,i)=>p.evaluate(k=>localStorage.getItem(k),keys[i]);
const trip=async(p,i)=>JSON.parse(await read(p,i));
const all=p=>p.evaluate(names=>names.map(k=>localStorage.getItem(k)),keys).then(rows=>rows.map(row=>row===null?null:digest(row)));
const loc=(p,site)=>p.locator('#location').filter({hasText:site}).waitFor();
const shot=(p,name)=>p.screenshot({path:path.join(out,name+'.jpg'),quality:92});
const card=(p,i)=>p.locator('#journeys[open] [data-slot="'+i+'"]');
const act=(p,i,action)=>card(p,i).locator('[data-trip="'+action+'"]');
const upload=(p,raw)=>p.locator('#tripFile').setInputFiles({name:'trip.json',mimeType:'application/json',buffer:Buffer.from(raw)});
const confirm=p=>p.locator('#tripConfirm').click();
async function download(p,button){
 const [file]=await Promise.all([p.waitForEvent('download'),button.click()]);
 return fs.readFileSync(await file.path(),'utf8')
}
async function ready(p){
 await enterGame(p);
 await p.locator('#load.done').waitFor({state:'attached',timeout:90000});
 if(await p.isVisible('#soundLater'))await p.click('#soundLater')
}
async function slots(p){
 await p.keyboard.press('b');
 await p.locator('#book[open] [data-do="tab"][data-ref="notes"]').first().click();
 await p.locator('#book[open] [data-do="slots"]').first().click();
 await p.locator('#journeys[open]').waitFor()
}
async function change(p,button){
 if(await p.isVisible('#homeScreen')){
  await button.click();
  await p.locator('#homeScreen').waitFor({state:'hidden'})
 }else await Promise.all([p.waitForEvent('domcontentloaded',{timeout:90000}),button.click()]);
 await ready(p)
}
async function rename(p,i,name){
 await act(p,i,'rename').click();await p.locator('#tripName').fill(name);await confirm(p);
 await card(p,i).filter({hasText:name}).waitFor()
}
async function failWriting(p,i){
 await p.evaluate(k=>{
  const original=Storage.prototype.setItem;
  window.blockedWrites=0;
  Storage.prototype.setItem=function(name,value){
   if(name===k){window.blockedWrites++;throw new DOMException('isolated test','QuotaExceededError')}
   return original.call(this,name,value)
  };
  window.allowWrites=()=>{Storage.prototype.setItem=original}
 },keys[i])
}
async function resumeWriting(p){
 await p.waitForFunction(()=>window.blockedWrites>0);
 await p.evaluate(()=>window.allowWrites())
}
async function seedOld(p){
 const {usbRestore}=await import('../../src/systems/charging.mjs');
 const source=JSON.parse(fs.readFileSync(path.join(__dirname,'../fixtures/legacy-save.json'),'utf8'));
 Object.assign(source,{day:9,site:1,visit:3,event:null,skyHold:true,fast:true,rig:{owned:16,equipped:16},usb:usbRestore()});
 source.gear.push('photo');
 // Synthetic image data exercises a full album without reading any game/profile pictures.
 const [photo,wall]=await p.evaluate(()=>{
  function jpeg(w,h){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   const g=c.getContext('2d'),data=g.createImageData(w,h);
   let seed=7;
   for(let i=0;i<data.data.length;i++)data.data[i]=i%4===3?255:(seed=Math.imul(seed,1664525)+1013904223)>>>24;
   g.putImageData(data,0,0);return c.toDataURL('image/jpeg',.8)
  }
  return [jpeg(656,384),jpeg(344,242)]
 });
 assert(photo.length>180000&&photo.length<277000&&wall.length<96000);
 source.photos=Array.from({length:6},(_,i)=>({caption:'北港旧照 '+i,src:photo}));source.usb.wallpaper=wall;
 await p.addInitScript(([k,raw])=>{if(location.protocol==='file:'&&localStorage.getItem(k)===null)localStorage.setItem(k,raw)},[legacy,JSON.stringify(source)])
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--mute-audio']});
 const temp=fs.mkdtempSync(path.join(out,'offline-')),file=path.join(temp,'trial.html');
 const ctx=await browser.newContext({offline:true,acceptDownloads:true,viewport:{width:1280,height:720}});
 const errors=[];
 const open=async(seed=false)=>{
  const tab=await ctx.newPage();tab.setDefaultTimeout(20000);tab.setDefaultNavigationTimeout(90000);
  tab.on('pageerror',e=>errors.push(e.message));
  tab.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external request: '+r.url())});
  if(seed)await seedOld(tab);
  await tab.goto(pathToFileURL(file).href);await ready(tab);return tab
 };
 let p;
 const install=async(html,seed=false)=>{
  if(p)await p.close();
  fs.writeFileSync(file,html);p=await open(seed)
 };
 try{
  console.log('candidate',digest(current));
  await install(oldest,true);await loc(p,/北港.*9/);await p.keyboard.press('l');
  const v2=await trip(p,3);assert.equal(v2.lights,false);assert.equal(v2.photos.length,6);
  assert.equal(v2.rig.owned,16);assert(v2.usb.wallpaper.length>10000);
  await install(beforeSlots);await loc(p,/北港.*9/);
  assert.deepEqual(signature(await trip(p,0)),signature(v2));
  assert.equal((await trip(p,0)).v,3);assert.equal(digest(await read(p,3)),digest(JSON.stringify(v2)));
  await install(release('v07.55.1'));await loc(p,/北港.*9/);
  assert.deepEqual(signature(await trip(p,0)),signature(v2));
  await p.keyboard.press('l');await p.keyboard.press('l');
  await install(current);await loc(p,/北港.*9/);await p.keyboard.press('l');
  const v3=await trip(p,0);assert.deepEqual(signature(v3),{...signature(v2),lights:true});
  // v52 rejects fields introduced after its release. Its documented
  // recovery state is read-only. Exercise a write and compare exact bytes.
  const newer=await read(p,0);
  await install(beforeSlots);await p.locator('#objective').filter({hasText:/只读/}).waitFor();
  await p.keyboard.press('l');await shot(p,'older-reader');assert.equal(await read(p,0),newer);
  assert.deepEqual(signature(await trip(p,0)),signature(v3));
  await install(oldest);await p.keyboard.press('l');assert.equal((await trip(p,3)).lights,true);
  assert.deepEqual(signature(await trip(p,0)),signature(v3));
  await install(current);await loc(p,/北港.*9/);
  assert.deepEqual(signature(await trip(p,0)),signature(v3));
  console.log('27 → 52 → 55.1 → candidate → 52 (read-only) → 27 → candidate retained inventory, upgrades, six photos and wallpaper');

  await failWriting(p,0);await p.keyboard.press('k');await resumeWriting(p);
  const toast=await p.locator('#toast').innerText();assert.match(toast,/未能|失败|没有保存|未保存|无法保存/);
  assert.deepEqual(signature(await trip(p,0)),signature(v3));
  await slots(p);
  const backup=JSON.parse(await download(p,act(p,0,'export')));
  assert.deepEqual(signature(backup),signature(v3));
  await rename(p,0,'北港夜航');
  await p.click('#tripNew');await p.locator('#tripName').fill('松岭清晨');
  await change(p,p.locator('#tripConfirm'));await loc(p,/松岭.*1/);
  const b=await trip(p,1);assert.equal(b.day,1);assert.equal(b.site,0);
  assert.equal(b.photos.length,0);assert.deepEqual(signature(await trip(p,0)),signature(v3));
  await p.keyboard.press('l');await slots(p);
  assert.equal((await trip(p,1)).lights,!b.lights);
  const savedB=await read(p,1);
  assert.match(await card(p,0).innerText(),/北港夜航/);
  assert.match(await card(p,1).innerText(),/松岭清晨/);
  await shot(p,'two-journeys');
  if(await p.locator('#homeScreen').count()){
   const before=await all(p);
   await p.reload();await p.locator('#homeScreen:visible').waitFor();
   assert.deepEqual(await all(p),before,'returning to the title changed a trip');
   await p.click('#homeSlots');await p.locator('#journeys[open]').waitFor();
   assert.match(await card(p,0).innerText(),/北港夜航/);
   assert.match(await card(p,1).innerText(),/松岭清晨/);
   assert.deepEqual(await all(p),before,'browsing the title list changed a trip');
   await shot(p,'title-trips')
  }
  await change(p,act(p,0,'load'));await loc(p,/北港.*9/);
  assert.equal(await read(p,1),savedB);
  assert.deepEqual(signature(await trip(p,0)),signature(v3));
  console.log('A day 9 → B day 1 → A day 9 and failed photo rollback');

  await slots(p);
  const untouched=await all(p);
  await upload(p,'{"v":99}');await p.locator('#tripStatus').filter({hasText:/读取|识别|兼容|版本|无效|错误/}).waitFor();
  assert.deepEqual(await all(p),untouched);
  await upload(p,savedB);await p.click('#tripCancel');
  assert.deepEqual(await all(p),untouched);
  await failWriting(p,2);await upload(p,savedB);await confirm(p);await resumeWriting(p);
  assert.deepEqual(await all(p),untouched);
  assert.match(await p.locator('#tripStatus').innerText(),/未能保存|空间不足/);await shot(p,'import-quota');
  await change(p,p.locator('#tripConfirm'));await loc(p,/松岭.*1/);
  assert.deepEqual(signature(await trip(p,2)),signature(JSON.parse(savedB)));
  assert.deepEqual((await all(p)).slice(0,2),untouched.slice(0,2));
  await p.evaluate(([extra,journey])=>{
   for(const [i,k] of extra.entries())localStorage.setItem(k,JSON.stringify({...journey,day:21+i}))
  },[keys.slice(4),JSON.parse(savedB)]);
  await slots(p);
  assert.equal(await act(p,2,'delete').count(),0);
  assert.equal(await p.locator('#tripCount').innerText(),'6 / 6');
  const full=await all(p);await p.click('#tripNew');
  assert.match(await p.locator('#tripStatus').innerText(),/已满/);
  assert.deepEqual(await all(p),full);await shot(p,'full');
  await act(p,1,'delete').click();await p.locator('#tripConfirm').waitFor();
  assert.match(await p.locator('#tripTitle').innerText(),/松岭清晨/);
  assert.match(await p.locator('#tripInfo').innerText(),/松岭.*1/);
  assert.equal(await download(p,p.locator('#tripBackup')),savedB);
  assert.equal(await read(p,1),savedB);await shot(p,'delete-review');
  await p.click('#tripCancel');assert.equal(await read(p,1),savedB);
  await act(p,1,'delete').click();
  await confirm(p);assert.equal(await read(p,1),null);
  assert.deepEqual(signature(await trip(p,0)),signature(v3));
  console.log('import rejection, quota failure, successful import, full list and confirmed deletion');

  await change(p,act(p,0,'load'));await loc(p,/北港.*9/);
  const other=await open();await loc(other,/北港.*9/);await slots(other);
  await change(other,act(other,2,'load'));await loc(other,/松岭.*1/);
  const oldA=await trip(p,0),oldC=await trip(p,2);
  await other.keyboard.press('l');await p.keyboard.press('l');
  assert.equal((await trip(p,0)).lights,!oldA.lights);assert.equal((await trip(p,2)).lights,!oldC.lights);
  await other.close();
  await slots(p);await change(p,act(p,2,'load'));await loc(p,/松岭.*1/);
  const stale=await open();await loc(stale,/松岭.*1/);
  await p.keyboard.press('l');
  await stale.locator('#objective').filter({hasText:/其他页面/}).waitFor();
  const winner=await all(p);
  await stale.keyboard.press('l');await stale.close();assert.deepEqual(await all(p),winner);
  console.log('independent tabs save different slots, stale tab cannot overwrite on close');

  await slots(p);await act(p,0,'delete').click();await confirm(p);
  assert.equal(await read(p,0),null);assert.equal((await all(p))[3],winner[3]);
  await p.reload();await ready(p);await loc(p,/松岭.*1/);await slots(p);
  assert.equal(await read(p,0),null);
  assert.equal(await card(p,0).locator('[data-trip="load"]:enabled').count(),0);
  console.log('deleting migrated trip does not resurrect or modify the old v2');
  await p.click('#tripBack');
  const bad='{bad',future='{"v":99,"day":12}';
  await p.evaluate(([a,b,x,y])=>{localStorage.setItem(a,x);localStorage.setItem(b,y)},[keys[0],keys[1],bad,future]);
  if(await p.isVisible('#book[open]'))await p.keyboard.press('Escape');
  await slots(p);
  for(const [i,raw] of [[0,bad],[1,future]]){
   assert.equal(await download(p,act(p,i,'export')),raw);assert.equal(await read(p,i),raw)
  }
  await shot(p,'protected');assert.equal((await all(p))[2],winner[2]);
  assert.deepEqual(errors,[]);console.log('PASS corrupt and future originals preserved and exportable')
 }catch(e){
  for(const [i,tab] of ctx.pages().entries()){
   await shot(tab,'failure-'+i).catch(()=>{});
   console.error((await tab.locator('body').innerText({timeout:2500}).catch(()=>'')).slice(-630))
  }
  throw e
 }finally{
  await browser.close();
  if(fs.existsSync(file))fs.unlinkSync(file);
  fs.rmdirSync(temp)
 }
})().catch(e=>{console.error(e);process.exitCode=1});
