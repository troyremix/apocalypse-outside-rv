// node tests/cabin/curtains.cjs "offline-game.html" "../curtain-proof"
// Fresh offline session. Only read the save, exercise all controls through the game.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const path=require('node:path'),{pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||'curtain-proof'),file=x=>path.join(out,x);
fs.mkdirSync(out,{recursive:true});
const digest=()=>createHash('sha256').update(fs.readFileSync(game)).digest('hex');
const report={sha:digest(),pass:false,frames:[],checks:[],errors:[],network:[]};
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await b.newPage({offline:true,viewport:{width:1440,height:810}});
 p.on('pageerror',e=>report.errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))report.network.push(r.url())});
 p.setDefaultTimeout(14000);p.setDefaultNavigationTimeout(75000);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const book=p.locator('#book[open]');
 const button=(a,x='')=>book.locator('button[data-do="'+a+'"][data-ref="'+x+'"]');
 const open=async k=>{await key(k);await book.waitFor()};
 const act=async(a,x)=>{await button(a,x).first().click();await wait(670)};
 const seat=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:60000});
  await wait(730);await key('c');await wait(680);
  if(await p.locator('#sound').getAttribute('aria-pressed')!=='true')await key('m');
  await p.locator('#sound[aria-pressed="true"]').waitFor({state:'attached'})
 };
 const shot=async(name,ms)=>{
  await wait(ms);assert.equal(await book.count(),0);
  await p.screenshot({path:file(name+'.jpg'),quality:95});report.frames.push(name);console.log(name)
 };
 const same=async(expected,label)=>{assert.deepEqual(await state(),expected,label);report.checks.push(label)};
 try{
  // The player may restore with the shade already pulled. Find the node
  // when it joins the graph, before its first mix update.
  await p.addInitScript(()=>{
   const orig=AudioParam.prototype.setTargetAtTime,connect=AudioNode.prototype.connect;let outdoor;
   window.ear={hz:null};
   AudioNode.prototype.connect=function(node,...args){
    for(const x of [this,node])if(x instanceof BiquadFilterNode&&x.type==='lowpass'&&x.frequency.value===2520)outdoor=x.frequency;
    return connect.call(this,node,...args)
   };
   AudioParam.prototype.setTargetAtTime=function(v,...args){
    if(this===outdoor)ear.hz=v;
    return orig.call(this,v,...args)
   }
  });
  await p.goto(pathToFileURL(game).href);await enterGame(p);await seat();await open('x');
  await act('warn','ash');await shot('01-arrival',5100);
  const active=await state(),level=()=>p.evaluate(()=>window.ear.hz);
  assert.equal(active.event.kind,'ash');assert.equal(active.drape,undefined);
  const wide=await level();assert(wide>=2270);
  await open('x');await act('hangDrape');await shot('02-sewn',1850);
  const base=structuredClone(active),made=await state();
  base.drape=74;base.bag.cloth-=2;base.bag.steel--;base.log.unshift(made.log[0]);
  await same(base,'Sew without a workbench, exactly two cloth and one metal');
  const half=await level();assert(half>700&&half<wide*.73);
  await p.mouse.move(424,266);await p.mouse.down();await p.mouse.move(267,267,{steps:14});await p.mouse.up();
  await shot('03-hand',1600);const custom=await state();
  assert(custom.drape>30&&custom.drape<60,'Drag left hem in physical space, got '+custom.drape);
  await same({...made,drape:custom.drape},'No extra supplies or turn for a drag');
  await p.reload();await enterGame(p);await seat();await same(custom,'Custom drape and ash warning survive reload');
  await wait(5000);await key('h');await key('1');await wait(1800);await key('h');
  if(custom.drape<40){await key('1');await wait(1600)}
  await shot('04-narrow',850);await same({...base,drape:100},'Narrow opening with the interface hidden');
  const narrow=await level();assert(narrow>800&&narrow<half*.91,'Narrow opening should damp direct weather, got '+narrow);
  await p.mouse.click(795,264);await book.waitFor({timeout:3900});await wait(400);
  assert.match(await book.innerText(),/邮局门前/);
  await p.screenshot({path:file('05-ticket.jpg'),quality:95});
  const reading=structuredClone(base);reading.drape=100;reading.event.notice=true;
  await same(reading,'Read a notice through the centre without advancing time');
  await key('Escape');await wait(700);await key('1');await shot('06-panorama',1750);
  await same({...reading,drape:0},'Panorama without changing the ash response');
  report.cutoffHz={wide,half,narrow,returned:await level()};assert.equal(await level(),wide);
  await open('x');await act('drawDrape','74');await wait(1590);
  await p.mouse.click(1287,263);await wait(1590);assert.equal((await state()).drape,100,'Right pull toggles shade');
  await open('x');await act('respond','wait');if(await book.count())await key('Escape');
  const settled=await state();assert.equal(settled.event,null);assert.equal(settled.turn,1);
  await open('b');await act('tab','notes');await act('busStop','0');
  assert.match(await book.innerText(),/白姨/);await key('Escape');
  await open('x');await act('warn','ash');await open('x');await act('readAsh');
  await act('tab','danger');await act('respond','wait');await same(settled,'No replay rewards or lost shade setting');
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.network,[]);
  assert.equal(digest(),report.sha);report.pass=true;console.log('PASS',report.sha,report.cutoffHz)
 }catch(e){
  report.failure=e.stack;await p.screenshot({path:file('failure.jpg')}).catch(()=>{});throw e
 }finally{
  fs.writeFileSync(file('curtain.json'),JSON.stringify(report,null,2));await b.close()
 }
})().catch(e=>{console.error(e);process.exitCode=1})
