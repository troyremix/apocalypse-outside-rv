const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1200,height:750},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 const fs=require('fs'),log=(...v)=>{console.log(...v);fs.appendFileSync('dwell.log',JSON.stringify([new Date().toISOString(),...v])+'\n')};
 log('sha',require('crypto').createHash('sha256').update(fs.readFileSync(process.argv[2]||'../窗外是末日·雪幕.html')).digest('hex'));
 await p.goto(uri);await enterGame(p);await ready();await wait(1050);
 await key('q');await wait(500);await act('firstRain');await wait(800);await key('m');await wait(450);
 const initial=await st(),started=Date.now();log('start',initial.bag);
 const budget=Number(process.argv[3]||1805),step=Number(process.argv[4]||15);
 for(let n=1;n<=Math.ceil(budget/step);n++){
  const elapsed=Math.floor((Date.now()-started)/1000);
  await wait(Math.max(100,Math.min(n*step,budget)*1000-(Date.now()-started)));
  let data=await st();assert.deepEqual(data.bag,initial.bag);
  for(let k of ['hour','day','turn','hunger','spirit','hull','gear','claimed','jobs','legs','rescues'])assert.deepEqual(data[k],initial[k],k);
  const weather=await read('#weather');if(n<=12){await snap('Dwell'+n,1)}
  log(weather,'sec',Math.round((Date.now()-started)/1000),'threat',data.event?.kind,'mem',await p.evaluate(()=>[performance.memory?.usedJSHeapSize,document.querySelector('#stage').getContext('webgl2').isContextLost(),document.hidden]),'err',errors.length);
  assert.equal(errors.length,0)
 }
 log('finished');await snap('DwellEnd');
 console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
