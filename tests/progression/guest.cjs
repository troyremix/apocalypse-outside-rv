require('fs').mkdirSync(require('path').join(__dirname,'..','guest'),{recursive:true});
process.chdir(require('node:path').join(__dirname,'..'));
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1440,height:900},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,400))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(40000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:"guest/rd"+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:30000});
 try{
 await p.goto(uri);await enterGame(p);await ready();await wait(750);

 await key('b');await tab('shop');await act('build','bench');await act('cat','加固');await act('build','frame');
 const org=await st();assert.deepEqual(org.gear,['bench','frame']);
 await act('visit');await wait(3200);await key('m');await key('h');await p.setViewportSize({width:1760,height:1100});await snap('suite',2800);await key('h');
 await key('c');await wait(1570);await key('x');await act('warn','horde');await wait(820);await key('h');await snap('zombie',5020);await key('h');await key('x');await act('respond','device');await key('Escape');await key('v');await snap('blind',2200);await key('v');await wait(1560);
 await key('j');await act('cook','stew');await wait(760);await key('h');await snap('dinner',1650);await key('h');await key('j');
 await key('x');await act('warn','flood');await wait(800);await key('h');await snap('highwater',3800);await key('h');
 await key('k');await wait(450);await key('y');await wait(1100);assert.deepEqual(await st(),org);assert.equal(await p.locator('#warning').isVisible(),false);
 await key('b');await tab('story');assert((await read('#book')).includes('0 / 15'));await key('Escape');
 await p.reload();await enterGame(p);await ready();await wait(600);assert.deepEqual(await st(),org);console.log('Visit did not touch save');
 await key('x');await act('warn','ice');await wait(800);await key('x');await act('respond','wait');assert.equal((await st()).hull,89);
 await key('Escape');await key('b');await act('repair');assert.equal((await st()).hull,100);await key('Escape');
 await key('g');await wait(900);await key('e');await wait(1450);await click('#airHome');await wait(600);
 console.log('Flight', (await st()).haul,(await st()).bag);assert.equal((await st()).haul,1);
 await key('p');await wait(720);await click('#startGame');let pairMap={};
 for(let j=0;j<12;j+=2){
  for(let i of [j,j+1]){let t=p.locator('#tiles button').nth(i);await t.click();let a=await t.getAttribute('aria-label');(pairMap[a]??=[]).push(i)}
  if(await p.locator('#tiles button').nth(j).isEnabled())await wait(1130);
 }
 for(let q of Object.values(pairMap)){for(let i of q)if(await p.locator('#tiles button').nth(i).isEnabled())await p.locator('#tiles button').nth(i).click()}
 console.log(await read('#score'));assert.equal((await st()).wins,1);
  console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Exception');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
