'use strict';
// All writes, including simulated failures, are restricted to a fresh, offline
// browser context. Only take JSON made in this test, never a profile path.
const {enterGame}=require('./enter-game.cjs'),{chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts',path.basename(process.argv[1],'.cjs')));
const slot='weather.rover07.snowlight.v3';
module.exports=async function run(test,opts={}){
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({viewport:{width:1440,height:810},...opts,offline:true}),errors=[];
 p.setDefaultTimeout(18000);p.setDefaultNavigationTimeout(110000);
 p.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack?.slice(0,500))});
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,250))}});
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await p.addInitScript(key=>{
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(window.failSave&&k===key)throw new DOMException('Simulated full storage','QuotaExceededError');
   return write.call(this,k,v)
  };
  const connect=AudioNode.prototype.connect,filters=[],pans=[];
  window.soundProbe={filters,pans};
  AudioNode.prototype.connect=function(...args){
   if(this instanceof BiquadFilterNode&&filters.length<6000)filters.push(Math.round(this.frequency.value));
   if(this instanceof StereoPannerNode&&pans.length<6000)pans.push(this.pan.value);
   if(args[0] instanceof AudioDestinationNode&&!window.meter){
    const a=this.context.createAnalyser();a.fftSize=2048;connect.call(this,a);window.meter=a
   }
   return connect.apply(this,args)
  }
 },slot);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms),book=p.locator('#book[open]');
 const btn=(a,x='',root=book)=>root.locator('button[data-do="'+a+'"][data-ref="'+x+'"]').first();
 const act=(a,x)=>btn(a,x).click(),tab=x=>btn('tab',x,book.locator('.jNav')).click();
 const open=async x=>{if(!await book.isVisible()){await key('b');await book.waitFor()}if(x)await tab(x)};
 const close=async()=>{await key('Escape');await book.waitFor({state:'hidden'});await wait(450)};
 const snap=async name=>{await wait(290);await p.screenshot({path:path.join(out,name+'.jpg'),quality:96});console.log(name)};
 const photo=async name=>{await key('h');await p.locator('body.silent').waitFor();await wait(2140);await snap(name);await key('h');await wait(340)};
 const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const fail=on=>p.evaluate(on=>window.failSave=on,on);
 const ready=async()=>{
  await enterGame(p);await p.locator('#load.done').waitFor({state:'attached',timeout:100000});await wait(1000);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 const load=async s=>{
  if(s)await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[slot,s]);
  await p.reload();await ready()
 };
 const audio=()=>p.evaluate(()=>{
  const a=window.meter;if(!a)return null;
  const data=new Float32Array(a.fftSize);a.getFloatTimeDomainData(data);
  return {state:a.context.state,peak:Math.max(...data.map(Math.abs)),...window.soundProbe}
 });
 try{
  await p.goto(pathToFileURL(file).href);await ready();
  console.log(await p.evaluate(()=>{const c=document.querySelector('#stage'),gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');return [ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),c.width,c.height]}));
  await test({p,key,wait,book,btn,act,tab,open,close,snap,photo,read,load,fail,audio,slot,out,ready});
  assert.deepEqual(errors,[]);console.log('PASS',path.basename(process.argv[1]))
 }catch(e){await snap('failure').catch(()=>{});throw e}finally{await browser.close()}
}
