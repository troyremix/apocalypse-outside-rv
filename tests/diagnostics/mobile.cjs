const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1,hasTouch:true,offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.goto(uri);await enterGame(p);await ready();await wait(1420);await key('l');let orig=await st();
 const touch=sel=>p.locator(sel).first().tap(),data=id=>touch('[data-study="'+id+'"]');
 await touch('#guide');await touch('#testMenu');await data('start');await wait(800);await snap('SmallTest');await touch('#trialBanner');
 await data('stuck');await data('close');await wait(570);await touch('#trialBanner');assert.equal(await p.locator('[data-study="stuck"]').count(),0);
 await data('end');await data('confirm');await wait(690);assert.deepEqual(await st(),orig);
 await touch('#bookOpen');await tab('map');await tab('stops');await snap('SmallTrail');
 let overflow=await p.evaluate(()=>{let e=document.querySelector('#book .stopGrid');return e.scrollWidth-e.clientWidth});assert(overflow<2);
 await act('layby',6);await wait(3280);await touch('#bookOpen');await tab('window');await act('layKit',6);await act('layFind',6);await wait(680);assert.equal((await st()).finds,32);
 await p.setViewportSize({width:844,height:390});await wait(600);await touch('#bookOpen');await tab('works');await snap('SmallStore');await tab('home');await act('catloc',1);await escTap();
 async function escTap(){await key('Escape');await wait(360)}
 assert.equal((await st()).catSpot,1);
 console.log("trial, return, sidetrip, touch inventory and placement OK")
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
