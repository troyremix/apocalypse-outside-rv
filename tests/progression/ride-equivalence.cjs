// Compare two independent, offline runs from one synthetic snapshot.
// No profile paths, external fixtures or debug access to game internals.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const file=require('node:url').pathToFileURL(process.argv[2]||path.resolve(__dirname,'../../窗外是末日·雪幕.html')).href;
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/ride-equivalence'));
const slot='weather.rover07.snowlight.v3',preference='weather.rover07.atmos.v1.hints';
async function test(){
 const b=await chromium.launch({channel:'chrome',headless:true}),errors=[];
 fs.mkdirSync(out,{recursive:true});
 try{
 let initial;
 async function start(data,quiet=false){
  const c=await b.newContext({offline:true,viewport:{width:1280,height:720}});
  const p=await c.newPage();p.setDefaultTimeout(30000);p.setDefaultNavigationTimeout(95000);
  p.on('pageerror',e=>errors.push(e.message));
  const wait=(n=760)=>p.waitForTimeout(n),key=k=>p.keyboard.press(k),click=s=>p.click(s);
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
  const snap=async id=>{await wait(400);await p.screenshot({path:path.join(out,id+'.jpg'),quality:90})};
  await p.goto(file);
  if(data){
   await p.evaluate(([k,d,q,v])=>{localStorage.setItem(k,JSON.stringify(d));localStorage.setItem(q,v)},[slot,data,preference,quiet?'off':'on']);
   await p.reload()
  }
  await p.click(data?'#homeContinue':'#homeNew',{timeout:95000});
  await p.locator('#load.done').waitFor({state:'attached',timeout:95000});await wait(960);
  return {p,c,wait,click,key,state,snap}
 }
 {
  const {c,state}=await start();initial=await state();await c.close()
 }
 async function play(quiet){
  const {p,c,click,key,wait,state}=await start(initial,quiet);
  if(!quiet){
   await click('#guide');await click('#rideStart');await click('[data-ride=choose]');await click('[data-ride=meal]')
  }
  // Out of order: pack before eating, cook a second meal, then use the first.
  await key('j');await click('[data-do=hob]');await click('#hobServe');await wait(1200);await key('Shift+j');await wait();
  assert.equal((await state()).boxedDish,'stew');
  await key('j');await click('[data-do=hob]');await click('#hobServe');await wait(1100);
  await key('j');await wait(1900);await key('Shift+j');await wait(1100);await key('j');await wait(1900);
  const meal=await state();assert(!meal.dish&&!meal.boxedDish);assert.equal(meal.hour,10);assert.equal(meal.cooked,2);
  await key('b');await click('[data-do=dayStep][data-ref="0"]');await click('[data-do=build][data-ref=light]');await wait(980);
  await key('q');await click('[data-do=amber]');await wait();await click('[data-do=amber]');await wait();
  await key('Escape');const done=await state();assert(!done.amberOff&&done.gear.includes('light'));
  if(!quiet){
   await click('#guide');await click('#rideAgain');await click('[data-ride=choose]');await click('[data-ride=lamp]');
   await click('[data-ride=fold]');await click('#guide');await click('#rideStart');assert.equal((await state()).lesson,'lamp')
  }
  const result=await state();delete result.lesson;await c.close();return result
 }
 const on=await play(false),off=await play(true);assert.deepEqual(on,off);
 console.log('PASS same entire journey except tutorial bookmark, either order, replay, no extra charges or rewards');
 const full=structuredClone(initial);full.bag.food=100000000;full.bag.energy=0;
 for(const quiet of [false,true]){
  const {p,c,key,state,click,wait,snap}=await start(full,quiet);
  await key('g');await wait();assert.equal(await p.isVisible('#rideNote'),!quiet);
  if(!quiet){
   await snap('low-power');await click('[data-ride=help]');assert.match(await p.innerText('#manualBody h3'),/没电/);await key('Escape');
   await key('e');await key('e');await wait();assert.match(await p.innerText('#rideNote'),/距离/);
   await click('[data-ride=fold]')
  }
  assert.deepEqual((await state()).bag,full.bag);await key('b');await click('[data-do=tab][data-ref=trade]');
  const before=await state();await click('[data-do=stock][data-ref=food]');await wait();
  assert.match(await p.innerText('.bookfoot'),/上限|已满/);assert.deepEqual(await state(),before);
  await key('Escape');await key('u');await wait();assert(await p.isVisible('[data-topic=side]'));
  await c.close()
 }
 console.log('PASS no electricity, opt out, missing interaction, inventory cap and missing side room');
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
