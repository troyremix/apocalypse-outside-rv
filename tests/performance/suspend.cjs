// Lifecycle regression in an isolated offline Chrome test context.
// Browser freeze and page reload are exercised here, not physical OS sleep.
const {enterGame}=require('../helpers/enter-game.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('node:url'),{chromium}=require('playwright');
const file=path.resolve(process.argv[2]||'../窗外是末日·雪幕.html'),dest=path.resolve(process.argv[3]||'page-freeze');
fs.mkdirSync(dest,{recursive:true});
const info={sha:require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex'),faults:[],events:[],trials:[]};
// Playwright normally forces every background page to retain focus. Connect
// without that override to an ephemeral, offline local test profile only.
async function nativeTest(){
 const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rv-test-'));
 const app=process.env.ROVER_TEST_CHROME||path.join(process.env.ProgramFiles,'Google','Chrome','Application','chrome.exe');
 const proc=spawn(app,['--headless=new','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+tmp,'--disable-background-networking','--disable-sync','--no-first-run','--no-default-browser-check','about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
 try{
  let socket='',failure='';proc.on('error',e=>failure=String(e));proc.stderr.on('data',()=>{});
  for(let i=0;i<100&&!socket;i++){
   if(failure||proc.exitCode!==null)throw Error('Test Chrome unavailable '+failure+' '+proc.exitCode);
   await new Promise(r=>setTimeout(r,110));
   const info=path.join(tmp,'DevToolsActivePort');
   if(fs.existsSync(info)){
    const [port,route]=fs.readFileSync(info,'utf8').trim().split(/\r?\n/);
    if(/^\d+$/.test(port)&&/^\/devtools\/browser\/[\w-]+$/.test(route))socket='ws://127.0.0.1:'+port+route;
   }
  }
  if(!socket)throw Error('Test Chrome did not report its endpoint');
  const browser=await chromium.connectOverCDP(socket,{noDefaults:true});
  const ctx=browser.contexts()[0];await ctx.setOffline(true);
  const page=ctx.pages()[0]||await ctx.newPage();
  async function close(){
   try{const end=await browser.newBrowserCDPSession();await end.send('Browser.close').catch(()=>{});await browser.close()}finally{if(proc.exitCode==null)await Promise.race([new Promise(r=>proc.once('exit',r)),new Promise(r=>setTimeout(r,1800))]);if(proc.exitCode==null)proc.kill()}
  }
  return {ctx,page,close}
 }catch(e){if(proc.exitCode==null)proc.kill();throw e}
}
(async()=>{
 const b=await nativeTest();const p=b.page;
 const other=await b.ctx.newPage();await p.bringToFront();await p.setViewportSize({width:1366,height:768});
 p.on('pageerror',e=>info.faults.push(e.message));p.on('console',m=>{if(m.type()==='error')info.faults.push(m.text())});
 p.on('request',r=>{if(/^https?:/.test(r.url()))info.faults.push(r.url())});
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async n=>p.screenshot({path:path.join(dest,n+'.jpg'),quality:93}),click=s=>p.locator(s).first().click(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:48000});
 const session=await p.context().newCDPSession(p);
 const control=state=>session.send('Page.setWebLifecycleState',{state});
 const sleep=ms=>new Promise(res=>setTimeout(res,ms));
 const pause=async(label,seconds)=>{
  const before=await st(),a=Date.now();
  await other.bringToFront();await p.waitForFunction(()=>document.hidden,null,{polling:30,timeout:5000});await control('frozen');
  try{await sleep(seconds*1000)}finally{await control('active')}
  await p.bringToFront();await wait(780);
  const after=await st(),events=await p.evaluate(()=>window.watchInfo.events.splice(0));
  assert.deepEqual(after,before,label);assert(events.some(e=>e.name==='freeze'));assert(events.some(e=>e.name==='resume'));
  const froze=events.find(e=>e.name==='freeze'),resumed=events.find(e=>e.name==='resume');
  assert(froze.hidden&&resumed.at-froze.at>=seconds*1000-120);assert.equal(froze.frames,resumed.frames);
  const v=await p.evaluate(()=>({visible:!document.hidden,lost:document.getElementById('stage').getContext('webgl2').isContextLost(),count:watchInfo.n}));
  await wait(380);assert(v.visible&&!v.lost&&(await p.evaluate(()=>watchInfo.n))>v.count);
  info.trials.push({label,ms:Date.now()-a,events,unchanged:true,visible:v.visible,webgl:!v.lost,up:after.table.up,sips:after.sips,kind:after.event?.kind,site:after.site,legs:after.legs});
  await snap(label);console.log(label,'restored',JSON.stringify(events));
 };
 try{
  await p.addInitScript(()=>{const o=window.watchInfo={events:[],n:0};for(const name of ['freeze','resume','visibilitychange'])document.addEventListener(name,()=>o.events.push({name,at:Date.now(),hidden:document.hidden,frames:o.n}));function tick(){o.n++;requestAnimationFrame(tick)}requestAnimationFrame(tick)});
  await p.goto(url.pathToFileURL(file).href);await enterGame(p);await ready();await wait(1800);await key('m');await key('x');await click('#book button[data-do="quiet"]');await key('Escape');await wait(550);
  await key('x');await click('#book button[data-do="warn"][data-ref="storm"]');await wait(2040);
  const desk=async()=>{await key('p');await click('#startGame');await wait(1390)};
  await desk();await p.locator('#tiles button').nth(3).click();await key('t');await wait(537);
  await pause('mid-sip',8);await wait(3720);
  assert(!await p.locator('#pc.deskSky').count());assert.equal((await st()).sips,1);
  await key('q');await wait(1750);await click('#pcCloth');const m=p.mouse;
  await m.move(401,357);await m.down();await m.move(818,427,{steps:16});await pause('glass',6);
  await m.up();await wait(450);await snap('lifted');await key('Escape');await wait(860);
  const before=await st();await p.reload();await enterGame(p);await ready();await wait(1260);assert.deepEqual(await st(),before);assert.equal(before.table.up,4);assert.equal(before.event.kind,'storm');
  await key('x');await click('#book button[data-do="respond"][data-ref="wait"]');await wait(700);
  await click('#book button[data-do="tab"][data-ref="map"]');
  const prior=await st();if(prior.express)await click('#book button[data-do="routeLength"]');
  await click('#book button[data-do="go"][data-ref="1"]');await p.waitForSelector('#runPanel:visible');await wait(4550);
  const time=Date.now();await pause('road',7);
  assert(await p.locator('#runPanel').isVisible());await key('Escape');
  await p.waitForSelector('#hud:not([hidden])',{state:'attached'});await wait(1750);
  const there=await st();assert.equal(there.legs,prior.legs+1);assert.equal(there.site,1);assert.equal(there.bag.fuel,prior.bag.fuel-2);assert.equal(there.sips,1);assert.deepEqual(there.table,prior.table);
  // The wet coastal front advances 10 weather ticks/sec while parked.
  // pagehide writes that current phase. Compare the reload with the actual
  // post-pagehide snapshot, in addition to checking every non-clock field.
  await p.addInitScript(()=>{window.__beforeGameLoaded=JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))});
  await p.reload();await enterGame(p);await ready();await wait(1250);
  const written=await p.evaluate(()=>window.__beforeGameLoaded);
  assert(written);assert.deepEqual(await st(),written);
  assert(there.wet&&!there.skyHold);const elapsedRain=(1800+written.shower-there.shower)%1800;
  assert(elapsedRain>=1&&elapsedRain<55);
  assert.deepEqual(written,{...there,shower:written.shower});info.elapsedRain=elapsedRain;
  await desk();assert.equal(await p.locator('#tiles .open').count(),1);await snap('return');
  info.arrival={site:there.site,fuel:there.bag.fuel,legs:there.legs,card:there.table.up,sips:there.sips};assert.deepEqual(info.faults,[]);info.ok=true
 }finally{
  fs.writeFileSync(path.join(dest,'report.json'),JSON.stringify(info,null,2));
  await b.close()
 }
})().catch(e=>{console.error(e);process.exitCode=1})
