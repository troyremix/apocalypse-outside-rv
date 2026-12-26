// Real, offline WebGL resize checks. No persistent browser profile is used.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const file=process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html');
const url=pathToFileURL(path.resolve(file)).href;
const viewport={width:2560,height:1440};

async function check(browser,touch){
 const context=await browser.newContext({viewport,offline:true,deviceScaleFactor:1,hasTouch:touch});
 try{
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(60000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
  async function openSettings(){
   await p.locator('#load.done').waitFor({state:'attached'});
   if(await p.locator('#soundLater').isVisible())await p.locator('#soundLater').click();
   await p.locator('#guide').click();
  }
  const quality=p.locator('#quality');
  async function expectSize(label,w,h){
   const info=await p.evaluate(async()=>{
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    const c=document.getElementById('stage'),gl=c.getContext('webgl2');
    if(!gl||gl.isContextLost())throw Error('WebGL2 not available');
    const ext=gl.getExtension('WEBGL_debug_renderer_info');
    return {
     gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',
     touch:matchMedia('(pointer:coarse)').matches,
     quality:document.getElementById('quality').textContent,
     label:document.getElementById('renderPixels').textContent,
     viewport:[innerWidth,innerHeight],canvas:[c.width,c.height],
     buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight]
    }
   });
   console.log(info);
   assert.equal(info.touch,touch);
   assert(info.quality.includes(label),info.quality);
   assert.deepEqual(info.canvas,[w,h]);
   assert.deepEqual(info.buffer,info.canvas);
   assert.equal(info.label,info.buffer.join(' × '));
  }
  await p.goto(url);await enterGame(p);
  await openSettings();
  if(touch){
   await expectSize('流畅',1207,679);
   await quality.click();
   await expectSize('精细',1713,963);
   await quality.click();
   await expectSize('流畅',1207,679);
  }else{
   const before=await saved();
   await expectSize('精细',2560,1440);
   await quality.click();
   await expectSize('流畅',1386,779);
   const low=await saved();
   assert.equal(await p.evaluate(()=>localStorage.getItem('weather.rover07.atmos.v1.quality')),'fast');assert.deepEqual(low,before);
   await p.reload();await enterGame(p);await openSettings();
   await expectSize('流畅',1386,779);
   assert.deepEqual(await saved(),low);
   await quality.click();
   await expectSize('精细',2560,1440);
   assert.equal(await p.evaluate(()=>localStorage.getItem('weather.rover07.atmos.v1.quality')),'high');const fine=low;
   assert.deepEqual(await saved(),fine);
   await p.setViewportSize({width:3840,height:2160});
   await expectSize('精细',2560,1440);
   await p.setViewportSize({width:1920,height:1080});
   await expectSize('精细',1920,1080);
   await p.setViewportSize(viewport);
   await p.reload();await enterGame(p);await openSettings();
   await expectSize('精细',2560,1440);
   assert.deepEqual(await saved(),fine);
  }
  assert.deepEqual(errors,[]);
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 try{
  await check(browser,false);
  await check(browser,true);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
