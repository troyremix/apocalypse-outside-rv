const {enterGame}=require('../helpers/enter-game.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const saveKey=fs.readFileSync(path.join(__dirname,'../../src/systems/survival.js'),'utf8').match(/saveKey='([^']+)'/)[1];
const result=[],errors=[];
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 try{
  const p=await b.newPage({offline:true,viewport:{width:1120,height:720}});
  p.setDefaultNavigationTimeout(90000);
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const key=k=>p.keyboard.press(k),read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey);
  const ready=async()=>{await p.waitForSelector('#load.done',{state:'attached',timeout:60000});await p.waitForTimeout(900)};
  const act=(a,x='')=>p.locator('#book button[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();await key('l');const clean=await read();
  for(const [name,snowTime,watch] of [['snow-ended',1800,false],['rain-playing',0,true]]){
   await p.goto('about:blank');
   await p.addInitScript(({key,s})=>{if(location.protocol==='file:'&&s.snowTime===Number(location.hash.slice(1)))localStorage.setItem(key,JSON.stringify(s))},{key:saveKey,s:{...clean,snowTime}});
   await p.goto(pathToFileURL(game).href+'#'+snowTime);await enterGame(p);await ready();
   if(!snowTime){await key('q');await act('firstRain');await p.waitForTimeout(900)}
   assert.equal((await read()).weatherWatch,watch);
   await key('x');await act('quiet');assert.equal((await read()).quiet,true);
   await act('quiet');assert.equal((await read()).quiet,false);
   await act('tab','camp');for(let i=0;i<3;i++)await act('power');
   await p.screenshot({path:name+'.jpg'});
   const after=await read();assert.equal(after.turn,3);
   const row={name,watch,protectedNow:after.weatherWatch,event:after.event?.kind||'',turn:after.turn};
   console.log(row);result.push(row)
  }
  assert.deepEqual(errors,[]);
  for(const r of result){assert.equal(r.protectedNow,r.watch,r.name);assert.equal(!!r.event,!r.watch,r.name)}
  console.log('PASS');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
