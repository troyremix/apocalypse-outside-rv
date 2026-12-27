// node tests/progression/road-guide.cjs [candidate] [artifacts]
// A fresh offline context, then two fresh journeys with the same synthetic starting point.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const file=require('node:url').pathToFileURL(process.argv[2]||path.resolve(__dirname,'../../窗外是末日·雪幕.html')).href;
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/road-guide'));
const slot='weather.rover07.snowlight.v3';
const topics={'没电了怎么办':'power','怎么扩大房车':'expand','汤做好了为什么还没吃':'meal','如何去看断轨列车':'rail','怎样保留现在的装修':'save','红箱':'post','配电盒抢修':'breaker'};
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true}),errors=[];
 fs.mkdirSync(out,{recursive:true});
 try{
 for(const touch of [false,true]){
  const ctx=await b.newContext({offline:true,hasTouch:touch,viewport:touch?{width:375,height:667}:{width:1366,height:768}});
  const p=await ctx.newPage();p.setDefaultTimeout(20000);p.setDefaultNavigationTimeout(100000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const click=s=>touch?p.tap(s):p.click(s),key=s=>p.keyboard.press(s),wait=n=>p.waitForTimeout(n);
  const state=()=>p.evaluate(k=>localStorage.getItem(k),slot);
  const snap=async name=>{await wait(320);await p.screenshot({path:path.join(out,(touch?'mobile-':'desk-')+name+'.jpg'),quality:93})};
  const is=s=>p.locator(s).first().isVisible();
  const all=async()=>{
   const ids=await p.evaluate(()=>{
    const ids=[];
    for(const b of document.querySelectorAll('#manualList button')){
     b.click();const a=document.getElementById('manualBody');
     if(a.querySelector('h3').textContent!==b.textContent||a.querySelectorAll('h4').length!==3||/undefined|NaN/.test(a.innerText)||a.scrollWidth>a.clientWidth+2)throw Error(b.dataset.entry);
     ids.push(b.dataset.entry)
    }
    return ids
   });
   assert.equal(ids.length,96);assert.equal(ids.length,new Set(ids).size);return ids.length
  };
  await p.goto(file);await snap('title');await click('#homeGuide');await snap('index');
  assert(await p.locator('#manual').evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.scrollLeft===0),'index clipped');
  const count=await all();
  await click('#manualBack');assert.equal(await state(),null);assert(await is('#homeScreen'));
  await click('#homeGuide');
  for(const [q,id] of Object.entries(topics)){
   await p.fill('#manualSearch',q);assert.equal(await p.getAttribute('#manualList button','data-entry'),id,q);
  }
  await p.fill('#manualSearch','怎样去雾港花房');assert.match(await p.innerText('#manualBody'),/恒温种匣/);
  await p.fill('#manualSearch','防水继电器');assert.match(await p.innerText('#manualBody'),/外海风场/);
  await p.getByRole('button',{name:'改装',exact:true}).first().click();assert(await is('[data-entry=expand]'));assert(!await is('[data-entry=meal]'));
  await p.fill('#manualSearch','断轨');await key('Enter');await snap('rail');
  await key('Escape');assert(await is('#homeScreen'));assert.equal(await state(),null);
  await p.click('#homeNew',{timeout:80000});await p.locator('#load.done').waitFor({state:'attached',timeout:80000});
  await wait(800);await click('#pauseBtn');await click('#pauseGuide');
  const before=await state();assert.equal(await all(),count);await key('Escape');
  assert(await is('#pausePanel[open]'));await key('Escape');await wait(2600);
  assert(await is('#rideNote'));await click('[data-ride=skip]');
  await click('#guide');await snap('help');await click('#helpGuide');await p.fill('#manualSearch','怎么扩大房车');
  await click('[data-entry=expand]');await snap('expand');assert.equal(before,await state());
  await click('#manualBack');assert(await is('#help[open]'));
  await click('#helpGuide');await p.fill('#manualSearch','没电了怎么办');await key('Enter');
  await click('#manualBody .manualGo');await snap('jump');assert(await is('#book[open]'));
  const current=await state(),tab=await p.getAttribute('#book','data-page');
  await click('#book [data-do=manual]');await snap('related');await key('Escape');
  assert.equal(tab,await p.getAttribute('#book','data-page'));assert.equal(current,await state());
  await key('Escape');await key('h');assert(!await is('#rideNote'));await key('Escape');
  await click('#guide');await click('#rideMute');await key('Escape');
  await p.reload();await p.click('#homeContinue',{timeout:80000});await p.locator('#load.done').waitFor({state:'attached',timeout:80000});
  await wait(2800);assert(!await is('#rideNote'));await click('#guide');assert.match(await p.innerText('#rideMute'),/开启自动提示/);
  await key('Escape');
  await key('y');await wait(950);await click('#guide');await click('#helpGuide');
  assert.equal(await all(),count);await key('Escape');await key('Escape');await key('y');await wait(800);
  if(touch){
   await p.setViewportSize({width:620,height:340});await click('#guide');await click('#helpGuide');await snap('landscape')
  }
  await ctx.close();console.log('PASS',touch?'touch':'keyboard',count,'entries, search, state, context, pause, reload')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
