const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(35000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.setViewportSize({width:1440,height:810});await p.goto(uri);await enterGame(p);await ready();await wait(720);await key('m');
 const esc=async()=>{await key('Escape');await wait(300)},q=async()=>{await key('q');await p.waitForSelector('#book[open]')};
 const fly=async()=>{await key('g');await wait(800);await click('#airView');await click('#airQuest');await p.waitForFunction(()=>document.querySelector('#airQuest')?.textContent.includes('已入舱'),null,{timeout:34500});await click('#airHome');await wait(1360)};
 const mode=async(w,timeout=12000)=>p.waitForSelector('#coveStation[open][data-mode="'+w+'"]',{timeout});
 await q();await tab('danger');await act('quiet');await esc();
 for(const i of [1,2]){
  const costBefore=(await st()).bag.fuel;await key('b');await tab('map');if(i===1)await act('routeLength');await act('go',i);await wait(4600);assert.equal((await st()).site,i);assert.equal((await st()).bag.fuel,costBefore-(i===1?2:1));
  await q();await act('mark');await esc();await fly();
  await q();await act('restore');await act('coveBuild');const base=await st();console.log('equipment',base.cove,base.bag);assert(base.cove[i===1?'dock':'unit']);await act('coveView');await mode('tune');await snap('route'+i,1500);
  const task=i===1?'nets':'circuits',end=i===1?'home':'town';
  let bits=0;
  for(const j of [2,0,1]){
   await mode('tune');await key(String(j+1));await wait(610);
   await key('e');assert.equal((await st()).cove[task],bits);
   if(j===2){const n=await p.locator('#cvRead').textContent();let [a,b]=n.split('/').map(Number);for(let k=0;k<55&&await p.isDisabled('#cvConfirm');k++)await key(a>b?'a':'d');assert.equal(await p.isEnabled('#cvConfirm'),true)}
   else await click('#cvAssist');
   await key('e');await mode('busy');bits|=1<<j;assert.equal((await st()).cove[task],bits);
   const save=await st();await key('e');assert.deepEqual(await st(),save);await snap('lift'+i+j,1580);
   if(j===2){await p.reload();await enterGame(p);await ready();await wait(850);assert.deepEqual((await st()).cove,save.cove);await q();await act('coveView')}
  }
  await mode('ready');let before=await st();await click('#cvLaunch');await mode('film');let post=await st();
  assert(post.cove[end]);assert.equal(post.bag.rep,before.bag.rep+2);assert.equal(post.bag.cash,before.bag.cash+18);assert.equal(post.turn,base.turn);
  await wait(1370);await key('Space');await wait(240);let progress=()=>p.locator('#cvBar').getAttribute('style');let first=await progress();await wait(900);assert.equal(first,await progress());await key('Space');await key('h');await snap('film'+i,7300);await key('h');await mode('done',38500);await snap('end'+i);
  assert((await read('#cvDeck')).includes('路票 '+post.bag.cash+'（+18）'));
  await click('#cvReplay');await mode('film');await wait(650);await click('#cvExit');await mode('done');assert.deepEqual(await st(),post);
  assert(!(await read('#cvDeck')).includes('（+18）'));
  await click('#cvReturn');await wait(500);console.log('chapter ok',i,post.cove);
 }
 await q();await act('coveBell');await act('coveLamp');assert.equal((await st()).cove.lantern,false);await act('coveLamp');await tab('notes');assert.match(await read('#book'),/九号灯船靠岸了/);assert.match(await read('#book'),/整座山都亮了灯/);await esc();const old=await st();await p.reload();await enterGame(p);await ready();await wait(1000);assert.deepEqual((await st()).cove,old.cove);
 await key('b');await tab('map');let e=(await st()).bag.energy;await act('gather','0');assert.equal((await st()).bag.energy,e-4);await esc();await q();await act('coveShelf');await snap('rewards',1600);await click('#cvLamp');assert.equal((await st()).cove.lantern,false);await key('l');await esc();
 console.log('ready for keepsakes', (await st()).bag);await snap('afterload');
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
