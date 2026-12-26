const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 const old=JSON.parse(require('fs').readFileSync(require('node:path').join(__dirname,'../fixtures/legacy-save.json'),'utf8'));
 await p.addInitScript(v=>{if(!sessionStorage.migrated){localStorage.setItem('weather.rover07.snowlight.v2',JSON.stringify(v));sessionStorage.migrated='1'}},old);
 await p.goto(uri);await enterGame(p);await ready();await wait(1550);await key('b');await tab('notes');await act('close');await wait(550);await key('l');await wait(300);await key('l');
 const n=await st();for(let k of ['bag','drink','day','hour','hull','rescues','gear','event','mail','visit','turn'])assert.deepEqual(n[k],old[k]);
 assert.equal(n.v,3);assert.equal(n.places.length,3);assert.deepEqual(n.works.airTime,[0,0,0]);assert.equal(n.detour,0);assert.equal(n.catHome,false);await p.reload();await enterGame(p);await ready();await wait(860);
 const now=await st();assert.deepEqual(now.bag,n.bag);assert.deepEqual(now.places,n.places);console.log('migration ok',old.gear,now.turn)
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
