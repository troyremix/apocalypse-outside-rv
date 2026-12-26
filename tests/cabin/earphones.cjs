// Offline Chrome, synthetic preferences and a fresh trip. Listen only to
// Web Audio nodes in this tab. No recording device or speaker is accessed.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/earphones'));
fs.mkdirSync(out,{recursive:true});
const save='weather.rover07.snowlight.v3',prefs='weather.rover07.atmos.v1';
function monitor(prefs){
 if(!localStorage.getItem(prefs))localStorage.setItem(prefs,JSON.stringify({levels:[69,58,44],steady:true}));
 const connect=AudioNode.prototype.connect,play=AudioBufferSourceNode.prototype.start;
 const nodes={},trace=window.ears={sources:0,ended:0,peaks:[]};
 AudioNode.prototype.connect=function(to,...args){
  const dest=connect.call(this,to,...args);
  if(this instanceof BiquadFilterNode){
   if(this.type==='lowshelf'&&this.frequency.value===317)nodes.outside=this;
   if(this.type==='highshelf'&&this.frequency.value===1420){nodes.air=this;nodes.wind=to}
   if(this.type==='lowshelf'&&this.frequency.value===256)nodes.cabin=this;
   if(this.type==='lowpass'&&this.frequency.value===4150)nodes.radio=to
  }
  return dest
 };
 AudioBufferSourceNode.prototype.start=function(...args){
  if(this.buffer&&Math.abs(this.buffer.duration-3.6)<.0001&&!this.loop){
   const ix=trace.sources++,analyser=this.context.createAnalyser(),pcm=new Float32Array(2048);
   connect.call(this,analyser);trace.peaks[ix]=0;
   const id=setInterval(()=>{
    analyser.getFloatTimeDomainData(pcm);
    for(const x of pcm)trace.peaks[ix]=Math.max(trace.peaks[ix],Math.abs(x))
   },25);
   this.addEventListener('ended',()=>{trace.ended++;clearInterval(id);analyser.disconnect()})
  }
  return play.apply(this,args)
 };
 trace.read=()=>{
  if(!nodes.outside)return null;
  const response=(node,hz)=>{
   const mag=new Float32Array(1);
   node.getFrequencyResponse(new Float32Array([hz]),mag,new Float32Array(1));return mag[0]
  };
  const db=x=>+(20*Math.log10(x)).toFixed(2);
  const sky=hz=>db(response(nodes.outside,hz)*response(nodes.air,hz)*nodes.wind.gain.value);
  return {low:sky(83),rain:sky(3900),wood:db(response(nodes.cabin,83)),pan:+nodes.radio.pan.value.toFixed(3)}
 }
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--mute-audio','--disable-background-networking']});
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1280,height:720}}),errors=[];
 await p.addInitScript(monitor,prefs);p.setDefaultTimeout(18000);
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const key=k=>p.keyboard.press(k),wait=t=>p.waitForTimeout(t),data=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
 const book=p.locator('#book[open]'),panel=p.locator('#earPanel[open]');
 const act=ref=>book.locator('[data-do="usbUI"][data-ref="'+ref+'"]').first().click();
 const option=(key,id)=>panel.locator('[data-'+key+'="'+id+'"]'),choose=(key,id)=>option(key,id).click();
 const fit=id=>choose('fit',id),play=id=>choose('clip',id),pair=id=>choose('pair',id);
 const selected=async(key,id)=>assert.equal(await option(key,id).getAttribute('aria-pressed'),'true',id);
 const sound=async()=>{await wait(890);return p.evaluate(()=>window.ears.read())};
 const snap=async id=>{await wait(550);await p.screenshot({path:path.join(out,id+'.jpg'),quality:96})};
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:100000});await wait(1100);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function size(width,height,name){
  await p.setViewportSize({width,height});await snap(name);
  assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  for(const b of ['#earClose','#earPower','#earBack']){
   const box=await p.locator(b).boundingBox();
   assert(box&&box.y>=0&&box.y+box.height<=height+1&&box.x>=0&&box.x+box.width<=width+1,name+' '+b)
  }
 }
 try{
  await p.goto(pathToFileURL(game).href,{timeout:120000});await enterGame(p);await ready();
  await key('4');const before=await data(save),levels=await data(prefs);
  await act('listen');await panel.waitFor();await selected('fit','off');await snap('desk');
  await fit('open');await fit('hush');await pair('buds');await snap('case');await fit('off');
  assert.equal(await sound(),null,'silent fitting must not create a graph');assert(await option('clip','keys').isDisabled());
  await key('Escape');await book.waitFor();await key('b');
  await key('Shift+m');await panel.waitFor();await pair('max');await p.click('#earPower');
  const original=await sound();assert.equal(original.low,0);assert.equal(original.wood,0);assert(Math.abs(original.pan)>.1);
  await play('roof');await fit('open');const open=await sound();await snap('roof');await fit('hush');const closed=await sound();
  assert(closed.low<open.low-12&&closed.rain<open.rain-9&&closed.wood<open.wood-8);
  assert(Math.abs(open.pan)<Math.abs(original.pan)*.14);assert(Math.abs(closed.pan-open.pan)<.01);
  await play('wood');await snap('cabinet');await pair('buds');const buds=await sound();
  assert(buds.low<open.low-9&&buds.wood<open.wood-6);await play('keys');await snap('music');
  await fit('off');const lifted=await sound();assert.deepEqual(lifted,original);
  console.log('PASS original / transparent / cancelling / earbuds / removed',...[original,open,closed,buds,lifted].map(x=>Object.values(x).join('/')));
  await p.waitForFunction(()=>ears.ended===3);
  const peaks=await p.evaluate(()=>ears.peaks);assert.equal(peaks.length,3);assert(peaks.every(x=>x>.02&&x<.5));
  console.log('PASS three audible comparison sources, peak amplitudes',peaks.join(', '));
  await play('roof');await wait(150);await play('keys');await wait(230);await key('m');await wait(450);
  assert(await option('clip','keys').isDisabled());assert(await p.evaluate(()=>ears.sources===5&&ears.ended===5));
  await fit('hush');await pair('max');await key('Shift+m');await panel.waitFor({state:'hidden'});
  assert.equal(await p.getAttribute('#sound','aria-pressed'),'false');assert.deepEqual(await data(prefs),levels);
  assert.deepEqual(await data(save),before);
  await p.click('#guide');await p.click('#earMenu');await panel.waitFor();await selected('fit','hush');
  await size(390,844,'portrait');await option('pair','buds').tap();await snap('portrait-buds');
  await size(844,390,'landscape');await option('fit','off').tap();await p.tap('#earBack');await p.locator('#help[open]').waitFor();
  await key('Escape');await p.setViewportSize({width:1280,height:720});await key('4');
  console.log('PASS mute, rapid changes, all volume faders, no game settlement, touch and return to settings');
  await act('buy:mini');await act('pause');await act('view');await wait(1500);await snap('docked');
  assert.match(await p.innerText('#use'),/数码充电/);
  await p.mouse.click(350,193);await panel.waitFor();await selected('pair','max');await fit('hush');await key('Escape');await snap('empty-stand');
  await p.touchscreen.tap(559,355);await panel.waitFor();await selected('pair','buds');await snap('docked-case');
  await pair('max');await key('Escape');await key('4');await act('use:max');await act('use:max');await act('listen');
  await pair('max');await selected('fit','off');assert(await option('fit','hush').isDisabled());await snap('empty');
  await key('Escape');await act('plug:max');await act('pause');await wait(2300);assert.equal((await data(save)).usb.battery.max,0);await act('boost');await act('pause');await act('listen');
  await pair('max');await fit('hush');await selected('fit','hush');await key('Escape');
  const after=await data(save);assert(after.usb.battery.max>0);assert.equal(after.usb.links[0].device,'max');
  assert.equal(after.hour,before.hour);assert.equal(after.turn,before.turn);assert.deepEqual(await data(prefs),levels);
  await p.reload({timeout:110000});await enterGame(p);await ready();await key('Shift+m');await panel.waitFor();await selected('fit','off');
  assert.deepEqual(await data(save),after);assert.deepEqual(await data(prefs),levels);
  assert.equal(await sound(),null);
  await pair('max');await fit('hush');await key('Escape');
  await key('Shift+b');await p.locator('#nightToggle[aria-pressed="true"]').waitFor();
  await key('i');await p.locator('#tourname').filter({hasText:'松岭'}).waitFor({state:'attached'});
  await wait(1050);await key('Escape');await wait(1250);await snap('tour-return');
  assert.equal(await p.getAttribute('#nightToggle','aria-pressed'),'true');
  assert.equal(await p.getAttribute('#sound','aria-pressed'),'false');
  await key('Shift+m');await selected('pair','max');await selected('fit','hush');
  assert.deepEqual(await data(save),after);assert.deepEqual(await data(prefs),levels);
  console.log('PASS exiting tour restores bed switch, mute and headset');
  console.log('PASS real 3D picks, depletion and charging, reload restores only the existing trip and preferences');
  assert.deepEqual(errors,[]);console.log('PASS no network or console errors')
 }catch(e){await snap('failure').catch(()=>{});console.error(errors);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
