const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const native=process.argv.includes('--1440p');
 const p=await b.newPage({viewport:native?{width:2560,height:1440}:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.goto(uri);await enterGame(p);await ready();await wait(3100);await key('l');await key('l');const orig=await st();const fid=process.argv[3]||'fine';
 const action=s=>click('#probePanel [data-bench="'+s+'"]'),fast=fid.startsWith('fast');
 await click('#guide');
 if((await read('#quality')).includes('流畅')!==fast){
  await click('#quality');assert.equal(await p.evaluate(()=>localStorage.getItem('weather.rover07.atmos.v1.quality')),fast?'fast':'high');assert.deepEqual(await st(),orig)
 }
 if(native&&!fast)assert.deepEqual(await p.evaluate(()=>{const c=document.querySelector('#stage');return [c.width,c.height]}),[2560,1440]);
 await click('#profileGo');
 await action('begin');await wait(1750);await key('Escape');await wait(650);assert(await p.locator('#probePanel').isVisible());assert.deepEqual(await st(),orig);
 await action('begin');await wait(4420);await snap('LiveFPS'+fid);
 await p.waitForSelector('#probePanel .testGrid',{timeout:62000});
 const [file]=await Promise.all([p.waitForEvent('download'),action('export')]);await file.saveAs('gpu-'+fid+'.json');
 const report=JSON.parse(require('fs').readFileSync('gpu-'+fid+'.json','utf8'));console.log(report);
 assert.equal(report.edition,'07.62.0');assert.equal(report.quality,fast?'流畅':'精细');assert.equal(report.pacing,'native-rAF');assert.equal(report.results.length,3);
 for(const r of report.results){
  assert(r.mean>0&&r.slowest>0&&r.frames>0);
  assert.equal(r.skipped,0);assert.equal(r.draws,r.frames);
  assert.equal(r.rafCallbacks,r.draws);assert.equal(r.rafHz,r.mean)
 }
 await snap('Frame'+fid);assert.deepEqual(await st(),orig);await action('return');
 console.log(await p.evaluate(()=>{const gl=document.querySelector('#stage').getContext('webgl2');return [gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),gl.drawingBufferWidth,gl.drawingBufferHeight]}));
 console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
