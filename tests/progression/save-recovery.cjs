const journey=require('../helpers/journey-import.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>journey.read(p),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 const broken={v:2,site:0,bag:{cash:987}},raw=JSON.stringify(broken);
 const original=()=>p.evaluate(k=>localStorage.getItem(k),journey.keys[0]);
 await p.addInitScript(([key,str])=>{
  if(!sessionStorage.checking){sessionStorage.checking='1';localStorage.setItem(key,str)}
 },[journey.keys[0],raw]);
 await p.goto(uri);
 if(await p.locator('#homeScreen').count()){
  const slots=async()=>{await click('#homeSlots');await p.locator('#journeys[open]').waitFor()};
  await slots();await snap('Quarantine');
  const bad=p.locator('#tripList [data-slot="0"]');
  assert.equal(await bad.locator('[data-trip="load"]').count(),0);
  const [file]=await Promise.all([p.waitForEvent('download'),bad.locator('[data-trip="export"]').click()]);
  assert.equal(require('fs').readFileSync(await file.path(),'utf8'),raw);
  await p.reload();await slots();assert.equal(await original(),raw);
  await click('#tripNew');await click('#tripConfirm');await ready();await wait(1000);
  if(await p.isVisible('#soundLater'))await click('#soundLater')
 }else{
  // v07.53 offers the raw download inside the journal.
  await ready();await wait(940);await key('r');await key('l');await key('b');await tab('notes');await snap('Quarantine');
  const [file]=await Promise.all([p.waitForEvent('download'),act('recover')]);
  assert.equal(require('fs').readFileSync(await file.path(),'utf8'),raw);
  await key('Escape');await p.reload();await ready();await wait(790);assert.deepEqual(await st(),broken);
  await key('b');await tab('notes');await journey.newTrip(p)
 }
 await p.waitForSelector('#matte:not(.black)',{state:'attached'});await wait(650);
 assert.equal((await st()).bag.cash,70);assert.equal(await original(),raw);
 assert.notEqual(await journey.key(p),journey.keys[0]);
 const v=await st();await key('y');
 await p.waitForFunction(()=>document.getElementById('toast').textContent.includes('满配参观　·　按 X'));
 await key('j');await p.waitForSelector('#book[open]');assert((await read('#book')).includes('已展开'));
 await act('walkin');await wait(810);await key('h');await snap('Guestgarden',1850);await key('h');await key('y');await wait(980);
 assert.deepEqual(await st(),v);assert.equal(await original(),raw);console.log('Raw data safe and guest restored');
 console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
