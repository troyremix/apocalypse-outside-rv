const {enterGame}=require('../helpers/enter-game.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),url=require('url'),{chromium}=require('playwright');
const file=path.resolve(process.argv[2]||'../窗外是末日·雪幕.html'),dest=path.resolve(process.argv[3]||'cloth-images');fs.mkdirSync(dest,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,400))});p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,480))}});
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async n=>p.screenshot({path:path.join(dest,n+'.jpg'),quality:96}),click=s=>p.locator(s).first().click(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 try{
 await p.goto(url.pathToFileURL(file).href);await enterGame(p);await p.waitForSelector('#load.done',{state:'attached',timeout:25000});await wait(1700);
 if(process.argv.includes('--curtains')){
  await key('1');await click('#book button[data-do="hangDrape"]');await wait(1550);
  await key('1');await wait(1260);assert.equal((await st()).drape,100);
  await snap('drawn')
 }
 await key('m');await key('r');await wait(1500);await key('p');await click('#startGame');await wait(1170);await p.locator('#tiles button').nth(5).click();await key('q');await wait(2500);await snap('start');await click('#pcCloth');
 const before=await st(),pt=p.mouse;
 await pt.move(653,360);await pt.down();await wait(270);await snap('here');
 await pt.move(310,295,{steps:16});await wait(70);await snap('left');
 await pt.move(935,400,{steps:26});await wait(90);await snap('right');
 await pt.move(552,194,{steps:18});await wait(120);await snap('top');
 await pt.up();await wait(350);await snap('after');await click('#pcCloth');assert.deepEqual(await st(),before);
 await p.setViewportSize({width:390,height:844});await wait(1080);await click('#pcCloth');await pt.move(181,322);await pt.down();await wait(350);await snap('mobile');await pt.up();await wait(155);await snap('clear');assert.deepEqual(await st(),before);
 assert.deepEqual(errors,[]);console.log('ok')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
