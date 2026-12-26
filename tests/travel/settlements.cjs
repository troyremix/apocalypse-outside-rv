const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.goto(uri);await enterGame(p);await ready();await wait(900);await key('m');await p.setViewportSize({width:1460,height:867});
 const fly=async()=>{
  await key('g');await wait(800);await click('#airView');await click('#airQuest');
  await p.waitForFunction(()=>document.querySelector('#airQuest')?.textContent.includes('已入舱'),null,{timeout:34000});
  await click('#airHome');await wait(1240);
 };
 const shot=async name=>{await key('h');await snap('way'+name,2000);await key('h');await wait(210)};
 const q=async()=>{await key('q');await wait(200);assert(await p.locator('#book').isVisible())};
 const quit=async()=>{await key('Escape');await wait(290)};
 await q();await tab('danger');await act('quiet');await quit();
 for(let i of [0,1,2]){
  if(i){await key('b');await tab('map');if(i===1)await act('routeLength');await act('go',i);await wait(4600)}
  assert.equal((await st()).site,i);
  await q();await act('rainstep','1');await act('observe');await wait(1400);await shot('signal'+i);
  console.log('interaction',i,await read('#use'));assert.match(await read('#use'),/窗边手记/);
  await key('e');await wait(140);await act('mark');await quit();await fly();
  assert((await st()).places[i].found);
  await q();await act('parcel',i);await wait(2100);assert(await p.locator('#parcel').isVisible());await click('#parcel [data-p="zoom"]');await snap('wayparcel'+i,820);
  await click('#parcel [data-p="keep"]');await wait(240);assert((await st()).places[i].display);await click('#parcel [data-p="journal"]');if(i===0)await act('mistkit');await act('restore');await wait(2500);await quit();await snap('wayfirst'+i,160);await shot('lit'+i);await shot('done'+i);
  assert((await st()).places[i].restored);console.log('ok',i)
 }
 await key('b');await tab('notes');for(const k of ['白姨','阿川','林工'])assert((await read('#book')).includes(k));await tab('works');await act('parcel','0');await wait(670);await quit();
 const old=await st();await p.reload();await enterGame(p);await ready();await wait(920);assert.deepEqual(await st(),old);console.log('three stations verified')
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
