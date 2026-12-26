const {enterGame}=require('../helpers/enter-game.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('url'),{chromium}=require('playwright');
const file=path.resolve(process.argv[2]||'../窗外是末日·雪幕.html'),dest=path.resolve(process.argv[3]||'grip-images');fs.mkdirSync(dest,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,400))});p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,480))}});
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async n=>p.screenshot({path:path.join(dest,n+'.jpg'),quality:94}),click=s=>p.locator(s).first().click(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 try{
 await p.goto(url.pathToFileURL(file).href);await enterGame(p);await p.waitForSelector('#load.done',{state:'attached',timeout:22000});await wait(1700);
 await key('m');await key('x');await click('#book button[data-do="warn"][data-ref="storm"]');await wait(1990);
 await key('p');await click('#startGame');await wait(1170);await p.locator('#tiles button').nth(5).click();await key('h');await wait(500);await snap('start');
 const drink=async (k,delays)=>{
  await key('t');const t=Date.now();
  for(let i of delays){await wait(Math.max(1,i-(Date.now()-t)));await snap(k+'-'+i);console.log(k,i,Date.now()-t)}
  await wait(Math.max(20,3950-(Date.now()-t)));assert.equal((await st()).sips,k)
 };
 await drink(1,[120,290,475,630,805,1040,1460,1720,1940,2120,2280]);await snap('down');
 await drink(2,[700,1050]);await drink(3,[1060]);await drink(4,[846,1100,1280,1560]);await key('t');await wait(1390);assert.equal((await st()).sips,0);
 await key('Escape');await wait(710);await key('t');await wait(860);await snap('desk');await wait(2000);assert.equal((await st()).sips,1);
 assert.deepEqual(errors,[]);console.log('ok')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})