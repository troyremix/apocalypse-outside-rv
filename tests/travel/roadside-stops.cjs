const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.goto(uri);await enterGame(p);await ready();await wait(1060);await p.setViewportSize({width:1280,height:800});
 await key("l");await wait(130);await key("l");await wait(220);let state=await st();console.log("new",state?.detour,state?.works);
 await p.addInitScript(()=>{if(sessionStorage.extra)return;sessionStorage.extra='y';let n='weather.rover07.snowlight.v3',o=JSON.parse(localStorage.getItem(n));Object.assign(o.bag,{steel:75,cloth:45,wire:50,food:99,fuel:40,energy:100});Object.assign(o,{gear:['bench'],quiet:true,hour:7});localStorage.setItem(n,JSON.stringify(o))});
 await p.reload();await enterGame(p);await ready();await wait(740);await key('o');await snap('Atlas');
 const count=await p.locator('.stopTile').count();assert.equal(count,12);
 const all=(1<<count)-1;
 for(let n=1;n<=count;n++){
  await act('layby',n);await wait(3040);assert.equal((await st()).detour,n);await snap('Site'+n,25);
  await key('q');await act('layKit',n);await act('focusLay');await wait(1060);console.log(n,await read('#use'));
  await snap('Field'+n);await key('e');await wait(n===9?1270:500);
  const check=await st();if(!(check.finds&1<<(n-1))) {console.log('FAILED:',n,check.kits,check.finds,await read('body').then(x=>x.slice(-116)));break}
  if(n!==count)await key('o')
 }
 console.log('state', (await st()).finds,(await st()).catHome);
 assert.equal((await st()).finds,all);await p.reload();await enterGame(p);await ready();await wait(680);assert.equal((await st()).finds,all);await key('o');await act('layby',0);await wait(2950);assert.equal((await st()).detour,0);assert.equal(errors.length,0)
 console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
