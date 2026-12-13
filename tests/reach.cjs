const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:390,height:844},offline:true,hasTouch:true,isMobile:true,deviceScaleFactor:1}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(35000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v2'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{

 const tap=s=>p.locator(s).first().tap(),nav=(a,x='')=>tap('#book button[data-do="'+a+'"][data-ref="'+x+'"]');
 await p.goto(uri);await ready();await wait(1040);assert.equal(errors.length,0);
 await tap('#bookOpen');await nav('tab','danger');await nav('quiet');await nav('tab','window');await nav('rainstep',1);await nav('tab','home');await nav('play');await wait(1420);
 await tap('#tiles button');await tap('#deskLook');await wait(1160);await tap('#deskZoom');await wait(1200);
 await tap('#pcFocus');await snap('PhoneFocus',1790);
 assert((await st()).table.up===1);await tap('#pcMark');await wait(1840);const first=await st();assert(first.places[0].marked);
 await tap('#pcCloth');assert.equal(await p.locator('#pcCloth').getAttribute('aria-pressed'),'true');
 const finger=await p.context().newCDPSession(p);
 async function trace(x,y){
  const gesture=(type,cx,cy)=>finger.send('Input.dispatchTouchEvent',{type,touchPoints:cx!=null?[{x:cx,y:cy,radiusX:8,radiusY:8}]:[]});
  await gesture('touchStart',x-110,y+50);for(let i=0;i<=24;i++)await gesture('touchMove',x-110+9*i,y+46-i*4);await gesture('touchEnd')
 }
 await trace(194,430);await snap('PhoneClean');await tap('#pcCloth');
 const fit=async()=>{
  let ui=await p.evaluate(()=>{const a=Array.from(document.querySelectorAll('#pc #paneTools button,#benchAir button,#benchNote')).filter(b=>b.getClientRects().length>0);let r=a.map(b=>b.getBoundingClientRect());return a.flatMap((b,k)=>{
   let m=r[k],top=m.top>=-1 &&m.right<=innerWidth+1&&m.left>=-1&&m.bottom<=innerHeight+1;
   let other=r.findIndex((p,j)=>k!==j&&m.right>p.left+1&&m.left<p.right-1&&m.top<p.bottom-1&&m.bottom>p.top+1);
   return (!top||other>=0)?[[b.id,Math.round(m.top),Math.round(m.bottom),a[other]?.id]]:[]
  })});assert.deepEqual(ui,[])
 };
 await fit();await tap('#deskLook');await wait(1170);assert.equal(await p.locator('#tiles .open').count(),1);await tap('#deskLeave');await wait(820);
 const f=await st();f.gear=['bench','phone','photo','computer','shutter'];f.blinds=true;f.places[0].found=true;f.places[0].marked=true;
 await tap('#bookOpen');await nav('tab','notes');await p.locator('#savein').setInputFiles({name:'ready.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(f))});await nav('replace','read');await wait(1990);
 assert((await st()).blinds);await tap('#bookOpen');await nav('tab','home');await nav('play');await wait(1140);await tap('#deskLook');await wait(1050);await tap('#deskZoom');await wait(1130);
 assert.equal(await read('#pcFocus'),'升起百叶');await tap('#pcFocus');await wait(1540);assert(!(await st()).blinds);
 for(const [width,height] of [[320,568],[390,844],[844,390],[667,375],[720,540],[844,1024],[1024,768]]){
  await p.setViewportSize({width,height});await wait(530);await tap('#pcFocus');await wait(870);await snap('Shelf'+width+'x'+height,190);await fit();
 }
 await tap('#pcKeep');await tap('#pcHeat');await tap('#pcPower');await wait(660);const timing=await st();assert.equal(timing.bag.cash,first.bag.cash);await tap('#deskLook');await wait(1050);await tap('#deskLook');await wait(1060);await tap('#deskZoom');await wait(1150);assert.equal(await read('#pcPower'),'恢复供电');
 await tap('#pcPower');await tap('#pcPower');await wait(3630);assert((await st()).places[0].restored);
 await key('k');await wait(900);assert.equal((await st()).photos.length,1);assert.equal((await st()).table.up,1);await tap('#deskLeave');await wait(570);
 console.log('Touch + narrow viewports, cloth, blind, canceled donation, restoration, camera and board OK');
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
