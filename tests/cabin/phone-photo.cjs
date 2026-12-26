// Offline browser regression. Exercise the journal and physical phone on a disposable trip.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/phone-photo'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(90000);
 const slot='weather.rover07.snowlight.v3',read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const book=p.locator('#book[open]'),wall=book.locator('img[data-phone-wall]');
 const act=ref=>book.locator('button[data-do="usbUI"][data-ref="'+ref+'"]').click();
 const snap=async name=>{await wait(300);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95});console.log(name)};
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:65000});
  await wait(800);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function inspect(expected){
  await wall.waitFor();
  const info=await wall.evaluate(async img=>{
   await img.decode();
   const c=document.createElement('canvas');c.width=18;c.height=36;
   const ctx=c.getContext('2d');ctx.drawImage(img,0,0,18,36);
   const values=ctx.getImageData(0,0,18,36).data.filter((_,i)=>i%4!==3);
   return [img.naturalWidth,img.naturalHeight,Math.max(...values)-Math.min(...values)]
  });
  assert(info[0]>0&&info[0]<info[1]&&info[2]>25,'expected a nonblank portrait');
  assert(await wall.getAttribute('src')===expected,'thumbnail must match the saved photograph')
 }
 async function take(){
  const start=await read();assert(start.usb.paused);
  await act('use:iphone');
  await p.waitForFunction(([k,charge])=>JSON.parse(localStorage.getItem(k)).usb.battery.iphone<charge,[slot,start.usb.battery.iphone]);
  const end=await read(),src=end.usb.wallpaper;
  assert(/^data:image\/jpeg;base64,/.test(src)&&src.length<96000&&src!==start.usb.wallpaper,'expected one new compact JPEG');
  assert.equal(end.usb.battery.iphone,Math.max(0,start.usb.battery.iphone-20));
  assert.deepEqual(end.photos,start.photos,'must not consume a frame album slot');
  for(const k of ['bag','day','hour','turn','gear'])assert.deepEqual(end[k],start[k],k);
  await inspect(src);return src
 }
 async function failShot(storage){
  const before=await read();
  // Fault only the next JPEG encode or save in this browser context.
  await p.evaluate(([k,disk])=>{
   const proto=disk?Storage.prototype:HTMLCanvasElement.prototype,method=disk?'setItem':'toDataURL',real=proto[method];
   window.photoFault=false;
   proto[method]=function(...args){
    if(args[0]===(disk?k:'image/jpeg')){
     proto[method]=real;window.photoFault=true;
     throw new DOMException('test failure',disk?'QuotaExceededError':'SecurityError')
    }
    return real.apply(this,args)
   }
  },[slot,storage]);
  await act('use:iphone');
  await p.waitForFunction(()=>window.photoFault&&document.querySelector('#book[open] .bookfoot.err'));
  const after=await read();
  assert(after.usb.wallpaper===before.usb.wallpaper,'failed capture replaced wallpaper');
  assert.deepEqual(after.usb.battery,before.usb.battery);
  await inspect(before.usb.wallpaper)
 }
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();
  await key('4');await act('buy:mini');await act('pause');await act('plug:iphone');
  const legacy=await read();assert.equal(legacy.usb.battery.iphone,28);
  assert(legacy.usb.paused&&legacy.usb.links[0].device==='iphone');
  // Simulate a pre-wallpaper save once, before the game's restore code runs.
  delete legacy.usb.wallpaper;
  await p.addInitScript(([k,s])=>{
   if(!sessionStorage.phoneFixture){localStorage.setItem(k,JSON.stringify(s));sessionStorage.phoneFixture='1'}
  },[slot,legacy]);
  await p.reload();await enterGame(p);await ready();await key('c');await wait(1800);await key('4');await book.waitFor();
  assert.equal(await wall.count(),0);
  const first=await take();await snap('bench');
  await wall.click();await snap('preview');await wall.click();
  await failShot(false);await failShot(true);
  await p.reload();await enterGame(p);await ready();await key('4');await inspect(first);
  assert.equal((await read()).usb.battery.iphone,8);
  await act('view');await wait(1900);await key('h');await snap('phone');await key('h');
  await key('c');await wait(1900);await key('r');await wait(1600);await key('4');
  const second=await take();assert(second!==first,'new weather must replace the first photo');
  assert.equal(await wall.count(),1);assert.equal((await read()).usb.battery.iphone,0);
  await p.reload();await enterGame(p);await ready();await key('4');await inspect(second);
  const saved=await read();assert.equal(saved.usb.battery.iphone,0);assert.deepEqual(saved.photos,legacy.photos);
  assert.deepEqual(errors,[]);
  console.log('PASS phone wallpaper, legacy restore, charge, encode and save rollback, physical display, replacement and reload.')
 }catch(e){await snap('failure');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
