// Offline Chrome. All trial changes and purchases go through the normal journal.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/glass-trial'));
fs.mkdirSync(out,{recursive:true});

async function run(browser,portrait){
 const viewport=portrait?{width:390,height:844}:{width:1440,height:810};
 const p=await browser.newPage({offline:true,viewport}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(90000);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const book=p.locator('#book[open]'),trial=book.locator('#glassTrial');
 const button=(a,x)=>book.locator('button[data-do="'+a+'"][data-ref="'+x+'"]');
 const entry=button('tryFrame','frame'),click=id=>trial.locator('#glass'+id).click();
 const snap=async name=>{
  await wait(650);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95});console.log(name)
 };
 const read=()=>p.evaluate(()=>{
  const {day,hour,turn,bag,gear,hull,blinds,event}=JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'));
  return {day,hour,turn,bag,gear,hull,blinds,event}
 });
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:65000});
  await wait(800);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function shop(){
  await key('b');await book.waitFor();
  await button('tab','shop').first().click();await button('cat','加固').first().click()
 }
 async function selected(newGlass){
  await trial.locator('#glassOld[aria-pressed="'+(!newGlass)+'"]').waitFor();
  await trial.locator('#glassNew[aria-pressed="'+newGlass+'"]').waitFor()
 }
 async function enter(){
  await entry.click();await trial.waitFor();await selected(false);
  assert(await trial.locator('#glassBuild').isDisabled()&&await trial.locator('#glassBuy').isDisabled(),'the stock pane is for comparison only');
  assert(await entry.isHidden(),'journal actions still exposed while trying glass')
 }
 async function returned(installed=false){
  await trial.waitFor({state:'hidden'});await book.waitFor();
  assert.equal(await book.getAttribute('data-page'),'shop');
  await book.getByText('夹层全景玻璃',{exact:true}).first().waitFor();
  if(!installed){await entry.waitFor();return}
  for(const action of ['tryFrame','build','buy']){
   assert.equal(await button(action,'frame').count(),0,'unexpected repeat action '+action)
  }
 }
 async function fits(){
  for(const id of ['Old','New','Back','Sound','Build','Buy']){
   const box=await trial.locator('#glass'+id).boundingBox();
   assert(box&&box.x>=-1&&box.y>=-1&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1,id+' clipped')
  }
 }
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();await shop();
  const fresh=await read();assert.deepEqual(fresh.gear,[]);
  await enter();await wait(950);await fits();
  if(!portrait){
   await click('Old');await selected(false);await snap('old');
   await click('New');await selected(true);await snap('new');
   await click('New');await selected(true);
   await key('1');await selected(false);await key('2');await selected(true);
   assert.deepEqual(await read(),fresh,'switching must be free');
   for(const enabled of [true,false]){
    await click('Sound');await p.locator('#sound[aria-pressed="'+enabled+'"]').waitFor({state:'attached'})
   }
   await click('Back');await returned();assert.deepEqual(await read(),fresh,'cancel by button');
   await enter();await key('2');await selected(true);await key('Escape');await returned();
   assert.deepEqual(await read(),fresh,'Escape must only dismiss preview');
   await button('install','shutter').first().click();
   await enter();await click('New');await key('b');
   await book.waitFor({state:'hidden'});await wait(500);
   assert.deepEqual(await read(),fresh,'closing journal must cancel preview');
   await shop();await enter()
  }
  await click('New');await selected(true);
  if(portrait)await snap('portrait');
  assert.deepEqual(await read(),fresh,'preview must not install the frame');
  await click(portrait?'Buy':'Build');await returned(true);
  const bag={...fresh.bag};
  if(portrait)bag.cash-=39;else{bag.steel-=3;bag.cloth-=1}
  const expected={...fresh,bag,gear:['frame'],hull:Math.min(100,fresh.hull+12)};
  assert.deepEqual(await read(),expected,'charge exactly once without moving time');
  await snap(portrait?'purchased':'installed');
  await p.reload();await enterGame(p);await ready();await shop();await returned(true);
  assert.deepEqual(await read(),expected,'installation must survive reload without charging again');
  assert.deepEqual(errors,[])
 }catch(e){await snap(portrait?'failure-portrait':'failure');throw e}finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 try{
  await run(browser,false);await run(browser,true);
  console.log('PASS glass preview, sound toggle, cancel, craft, purchase, portrait and persistence.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
