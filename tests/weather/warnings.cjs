const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.goto(uri);await enterGame(p);await ready();await wait(1350);await key('l');await wait(110);await key('l');
 await p.addInitScript(()=>{if(sessionStorage.trial)return;sessionStorage.trial='1';const key='weather.rover07.snowlight.v3',o=JSON.parse(localStorage.getItem(key));Object.assign(o,{gear:['bench','power'],quiet:true});Object.assign(o.bag,{steel:32,wire:32,cloth:16,energy:147});localStorage.setItem(key,JSON.stringify(o))});
 await p.reload();await enterGame(p);await ready();await wait(700);await key('m');
 await p.setViewportSize({width:1360,height:850});
 for(let k of ['infection','virus','radiation']){
  await key('x');await act('warn',k);await wait(1820);assert.equal((await st()).event.kind,k);await key('h');await snap('Warn'+k,2100);await key('h');
  await key('x');await act('beacon',k);await snap('Order'+k);await act('respond','device');await wait(420);await key('Escape');await wait(1790);await key('h');await snap('After'+k,1100);await key('h');
  const o=await st();console.log(k,o.beacons,o.places[0].settled,o.bag.energy);
  assert.equal(o.places[0].trace,k);await key('x');await act('warn',k);await wait(970);await key('x');await act('respond','wait');await key('Escape');await wait(510);assert.deepEqual(await st(),o)
 }
 for(let k of ['ice','storm','horde','ash','flood']){await key('x');await act('warn',k);await wait(1050);await key('x');await act('respond','wait');await key('Escape');await wait(330)}
 let old=await st();await p.reload();await enterGame(p);await ready();await wait(820);assert.deepEqual(await st(),old);assert.equal(old.places[0].backlog.length,7);assert.equal(old.beacons,7);
 console.log('all ok',old.places[0]);
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
