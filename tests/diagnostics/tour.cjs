const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1440,height:900},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'tour-'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:39000});
 try{
 await p.goto(uri);await enterGame(p);await ready();await wait(750);

const pref=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.atmos.v1')));
await snap('intro');await click('#guide');await snap('help');await click('#lowFlash');await click('#steady');await p.locator('#vol0').press('End');await p.locator('#vol2').press('Home');await wait(320);assert.deepEqual((await pref()).levels,[100,80,0]);await key('Escape');
await key('r');await wait(920);await key('q');await act('rainstep','hold');await key('Escape');await wait(370);const last=await st();await key('i');await wait(400);await key('Space');assert.equal(await read('#tourHold'),'继续巡游'); 
for(let i=0;i<6;i++){await snap('tour'+i,3300);console.log('tour',await read('#tourname'));assert.deepEqual(await st(),last);if(i!=5)await key('ArrowRight')}
await key('Escape');await wait(710);assert.deepEqual(await st(),last);assert.equal(await p.locator('#tourbar').isVisible(),false);await key('y');await p.locator('#toast').filter({hasText:'满配参观'}).waitFor({state:'attached'});await click('#tour');await p.locator('#tourbar.live').waitFor();await click('#tourNext');await wait(1200);await click('#tourEnd');await wait(710);assert.match(await read('#location'),/参观/);await key('y');await p.locator('#toast').filter({hasText:'回到了自己的房车'}).waitFor({state:'attached'});assert.deepEqual(await st(),last);
await p.setViewportSize({width:390,height:844});await snap('mobile');await click('#tour');await wait(920);await click('#tourHold');await click('#tourEnd');await wait(420);assert.deepEqual(await st(),last);await p.reload();await enterGame(p);await ready();await click('#guide');assert.equal(await p.locator('#lowFlash').isChecked(),true);assert.equal(await p.locator('#vol2').inputValue(),'0');await click('#quality');await key('Escape');await key('i');await snap('phone',900);console.log('PASS'); console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Exception');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
