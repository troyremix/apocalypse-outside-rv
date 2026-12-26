// Run with node tests/travel/panorama.cjs "game.html" "fresh-evidence-directory".
// Observe real touch UI, screenshots and native dry roller voices. No save injections.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),url=require('node:url'),crypto=require('node:crypto'),{chromium}=require('playwright');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html')),dir=path.resolve(process.argv[3]||'panorama');
const digest=()=>crypto.createHash('sha256').update(fs.readFileSync(game)).digest('hex');
const report={version:'07.67.0',sha:digest(),pass:false,errors:[],http:[],layouts:[],shots:[],suite:'Touch emulation using regular offline page controls, no seeded save or changes to game state.'};
fs.mkdirSync(dir);
const at=f=>path.join(dir,f);
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 report.browser=b.version();
 const p=await b.newPage({isMobile:true,hasTouch:true,offline:true,deviceScaleFactor:1,viewport:{width:390,height:844}});
 p.setDefaultTimeout(16000);p.on('pageerror',e=>report.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});p.on('request',r=>{if(/^https?:/i.test(r.url()))report.http.push(r.url())});
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect,centres=new WeakMap();
  window.echo=[];
  AudioNode.prototype.connect=function(out,...rest){
   const result=connect.call(this,out,...rest);
   if(this instanceof BiquadFilterNode&&out instanceof GainNode&&this.type==='bandpass'){
    const h=Math.round(this.frequency.value),q=Math.round(this.Q.value*100);
    if((h===434&&q===113)||(h===371&&q===212))centres.set(out,h)
   }
   if(out instanceof StereoPannerNode&&centres.has(this)){
    window.echo.push({s:+this.context.currentTime.toFixed(4),hz:centres.get(this),pan:+out.pan.value.toFixed(4)})
   }
   return result
  }
 });
 const wait=ms=>p.waitForTimeout(ms),home=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),click=id=>p.locator('#'+id).tap(),pressed=()=>p.locator('#pcWatch').getAttribute('aria-pressed');
 const snap=async name=>{await p.screenshot({path:at(name+'.jpg'),quality:96});report.shots.push(name)};
 const fit=async label=>{
  await wait(120);
  const scan=await p.evaluate(()=>{
   const list=[...document.querySelectorAll('#benchAir button,#paneTools button,#benchNote')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
   const boxes=list.map(el=>{const {x,y,width:w,height:h}=el.getBoundingClientRect();return {id:el.id,x,y,w,h,hit:el.id==='benchNote'||el.contains(document.elementFromPoint(x+w/2,y+h/2))}});
   return {view:[innerWidth,innerHeight],boxes}
  });
  report.layouts.push({label,...scan});
  const [w,h]=scan.view;
  for(const a of scan.boxes){
   assert(a.hit&&a.x>=-1&&a.y>=-1&&a.x+a.w<=w+1&&a.y+a.h<=h+1,label+' '+a.id);
   for(const other of scan.boxes)if(other!==a)assert(a.x+a.w<=other.x+1||other.x+other.w<=a.x+1||a.y+a.h<=other.y+1||other.y+other.h<=a.y+1,[label,a.id,other.id].join(' '))
  }
 };
 const lens=async on=>{await click('pcWatch');await wait(1060);assert.equal(await pressed(),String(on))};
 const hidden=async clean=>assert.equal(await p.locator('#pc.deskClean').count(),clean?1:0);
 const ready=()=>p.waitForSelector('#pc.byGlass',{timeout:60000});
 const rotate=async(width,height)=>{await p.setViewportSize({width,height});await wait(470)};
 try{
  await p.goto(url.pathToFileURL(game).href+'#snow',{timeout:70000});await ready();await wait(1310);
  assert.equal(await home(),null);await fit('phone');await snap('portrait');await click('deskAudio');
  await click('pcShort');await click('pcLong');await wait(300);await fit('two');await click('deskHide');await hidden(true);
  await wait(210);await snap('two');await p.touchscreen.tap(69,303);await hidden(false);
  await lens(true);await snap('east');await lens(false);await click('pcShort');await click('deskHide');await hidden(true);
  await wait(1920);await snap('departure');await wait(6100);await snap('crossing');await wait(10520);await snap('arrival');
  const audio=report.voices=await p.evaluate(()=>echo);
  const rolls=audio.filter(x=>x.hz===434),arrival=audio.filter(x=>x.hz===371);
  console.log('Roller voices',rolls.length,rolls[0]?.pan,rolls.at(-1)?.pan,'arrival',arrival.length);
  assert.equal(rolls.length,30);assert.equal(arrival.length,1);assert(rolls[0].pan>.19&&rolls.at(-1).pan<-.19);
  assert(rolls.every((r,i)=>!i||r.pan<=rolls[i-1].pan+.0001));
  await p.touchscreen.tap(147,332);await hidden(false);await lens(true);await click('pcAgain');await wait(1400);await fit('follow');await click('deskHide');
  await wait(1700);await snap('east-close');await wait(5640);await snap('wave');await wait(1750);await snap('passing');
  await p.touchscreen.tap(97,334);await click('deskSip');await wait(1010);await snap('cup');await wait(2890);assert.equal(await pressed(),'true');
  await rotate(844,390);await fit('landscape');await wait(1820);await snap('west-close');
  const client=await p.context().newCDPSession(p);
  const touch=async(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
  await touch('touchStart',344,170);await touch('touchMove',414,190);await touch('touchMove',437,195);await touch('touchEnd');
  await wait(1040);assert.equal(await pressed(),'false');assert.match(await p.locator('#pcWatch').innerText(),/全景/);await lens(false);
  await snap('landscape');
  for(const [width,height] of [[320,568],[360,800],[390,844],[430,932],[667,375],[768,1024],[960,540],[1280,720]]){
   await rotate(width,height);await click('pcMore');await click('pcCloth');await fit('tools');
   assert.equal(await p.locator('#pcCloth').getAttribute('aria-pressed'),'true');await click('pcMore');await click('pcAgain');await fit('replay');
   if([320,430,768,1280].includes(width))await snap('size'+width)
  }
  await click('deskAudio');await wait(400);assert.equal(await p.locator('#deskAudio').innerText(),'开声音');
  const count=await p.evaluate(()=>echo.length);await wait(4650);assert.equal(await p.evaluate(()=>echo.length),count);
  assert.equal(await home(),null);await click('deskLeave');await p.waitForSelector('#pc',{state:'hidden'});await click('objective');await wait(1680);
  const saved=await home();assert(!saved.wayLamp&&!saved.wayReply);
  report.returned={lamp:saved.wayLamp,reply:saved.wayReply,turn:saved.turn};
  assert.equal(report.sha,digest());assert.deepEqual(report.errors,[]);assert.deepEqual(report.http,[]);report.pass=true
 }catch(e){await snap('failure');throw e}
 finally{await b.close();fs.writeFileSync(at('result.json'),JSON.stringify(report,null,2))}
}
run().then(()=>console.log('PASS',report.sha)).catch(e=>{console.error(e);process.exitCode=1})
