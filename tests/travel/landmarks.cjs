const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.goto(uri);await enterGame(p);await ready();await wait(700);
 const until=async (sel,exp)=>p.waitForFunction(([s,x])=>document.querySelector(s)?.textContent.includes(x),[sel,exp],{timeout:28000});
 const esc=async()=>{await key('Escape');await wait(260)};
 const notebook=async ()=>{await key('q');await wait(195);assert.ok(await p.locator('#book').isVisible())};
 const fly=async(box='airQuest',both=false)=>{
  await key('g');await wait(800);await click('#airView');await click('#'+box);
  await snap('Fly'+box+(await st()).site,1400);await until('#'+box,'已入舱');
  if(both){await click('#airSalvage');await until('#airSalvage','已入舱')}
  await click('#airHome');await wait(1150);
 };
 const hideSnap=async (n,t=2250)=>{await key('h');await snap(n,t);await key('h');await wait(300)};
 await snap('Fresh');await notebook();await snap('Q');await act('mark');await tab('danger');await act('quiet');await esc();
 await key('r');await wait(1260);await hideSnap('Before');
 await key('x');await act('warn','flood');await wait(1320);await key('x');await act('respond','wait');await esc();
 assert.equal((await st()).places[0].salvage,'flood');
 const m=await st();await key('x');await act('warn','flood');await wait(770);await key('x');await act('respond','wait');await esc();assert.deepEqual((await st()).bag,m.bag);assert.equal((await st()).turn,m.turn);
 console.log('repeat ok',m.places[0]);
 await fly('airQuest',true);let z=await st();console.log('flight',z.places[0],z.bag);assert(z.places[0].found&&!z.places[0].salvage);
 await notebook();await act('keep','0');await act('mistkit');await act('restore');await act('rainstep','2');await snap('Done');await esc();
 await key('Home');await wait(770);await hideSnap('Restored',3350);
 await key('j');await act('linger','night');await wait(860);await key('Home');await wait(900);await hideSnap('Night',2230);
 const before=await st();await p.reload();await enterGame(p);await ready();await wait(1100);assert.deepEqual((await st()).places,before.places);assert((await st()).defog);
 await key('z');await wait(470);await snap('Decor');await click('[data-prop="0"]');await click('[data-op="store"]');assert.equal((await st()).layout[0],0);await click('[data-op="undo"]');assert.equal((await st()).layout[0],1);
 await click('[data-zone="2"]');await click('[data-slot="1"]');await click('.finish[data-op=done]');await wait(660);console.log('layout',(await st()).layout);
 await key('b');await tab('map');await act('go','1');await wait(1350);await click('#runView');await wait(1000);await click('#runSkip');await wait(1010);
 await notebook();await act('mark');await esc();await fly();await notebook();await act('restore');await esc();
 assert.equal((await st()).places[1].restored,true);
 await key('b');await tab('map');await act('routeLength');await act('go','2');await wait(4350);await fly();await notebook();await act('restore');await esc();
 assert.equal((await st()).places[2].restored,true);await key('b');await tab('map');await act('go','0');await wait(4700);console.log('return',(await st()).places);
 assert.deepEqual((await st()).places[0],before.places[0]);await key('Home');await wait(800);await hideSnap('Revisit');assert.equal((await st()).legs,3)
 console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
