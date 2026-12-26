const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.goto(uri);await enterGame(p);await ready();await wait(950);await p.setViewportSize({width:1440,height:900});await key('y');await p.waitForFunction(()=>document.getElementById('toast')?.textContent.includes('满配参观'));
 const close=async()=>{await key('Escape');await wait(450)};
 const reset=async()=>{await key('j');await act('walkin');await wait(670);await p.keyboard.down('w');await wait(1260);await p.keyboard.up('w');await wait(350)};
 const shot=async(name)=>{await key('h');await snap(name,1980);await key('h');await wait(170)};
 await reset();await shot('RainTrees');await key('r');await shot('SnowTrees');await key('r');await key('j');await act('linger','night');await wait(930);await reset();await shot('DarkTrees');
 await key('x');await act('warn','flood');await wait(1560);await reset();await shot('FloodTrees');await key('x');await act('respond','wait');await close();await key('j');await act('linger','day');await wait(1150);
 for(let n of [1,2]){await key('b');await tab('map');if(n===1)await act('routeLength');await act('go',n);await wait(5220);await reset();await shot('SiteTrees'+n)}
 console.log('all variations ready')
 console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
