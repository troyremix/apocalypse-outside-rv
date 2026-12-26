require('fs').mkdirSync(require('path').join(__dirname,'..','campaign'),{recursive:true});
process.chdir(require('node:path').join(__dirname,'..'));
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1440,height:900},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,400))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(40000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:"campaign/rd"+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:30000});
 try{
 await p.goto(uri);await enterGame(p);await ready();await wait(750);

 // Play from an empty browser profile. Navigation and inventory go through the game's UI.
 await key('b');await tab('danger');await act('quiet');
 const run=async actions=>{
  await p.evaluate(actions=>{
   const state=()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'));
   for(let pair of actions){
    const [verb,x='']=pair;
    const el=document.querySelector('#book [data-do="'+verb+'"][data-ref="'+x+'"]');
    if(!el||el.disabled)throw Error('unavailable '+pair+' '+document.querySelector('#book').innerText.slice(-340));
    el.click();if(document.querySelector('.bookfoot.err'))throw Error(document.querySelector('.bookfoot.err').innerText+' failed '+pair);
    for(const v of Object.values(state().bag))if(v<0||!Number.isSafeInteger(v))throw Error('bad stock')
   }
  },actions)
 };
 await run([['tab','shop'],['build','bench'],['build','power'],['cat','数码'],['buy','phone'],['tab','phone'],['phone'],['tab','trade'],['job'],['job'],['tab','map']]);
 const harvest=async i=>{
  if((await st()).bag.energy<8)await run([['tab','camp'],['power'],['tab','map']]);
  await run([['gather',i]])
 };
 await harvest(0);await harvest(0);await harvest(1);
 await run([['tab','shop'],['cat','工坊'],['build','cargo'],['tab','map']]);
 for(let i of [0,1,2,1,0,1,0,1,0,1,1,0,0,1,0,1,2,2,2,3,3,0,1,0,1])await harvest(i);
 console.log('after gathering', (await st()).bag);
 await run([['tab','trade'],['job'],['job'],['tab','story'],['claim','0'],['claim','1'],['claim','3'],['tab','shop'],['cat','全部']]);
 const gear='filter garden solar engine frame brace shutter seal heater air charger computer radio photo light oven plant books rug quilt pillow relay insulate'.split(' ');
 for(let g of gear){
  try{await run([[['books','plant'].includes(g)?'buy':'build',g]])}
  catch(e){console.log('Missing',g,(await st()).bag);throw e}
 }
 await snap('all');
 assert.equal((await st()).gear.length,27);await run([['tab','home'],['style',1],['music'],['tab','map']]);
 for(let i=0;i<4;i++)await harvest(i);
 await run([['tab','home'],['plant'],['tab','map']]);for(let i=0;i<3;i++)await harvest(i);
 await run([['tab','home'],['plant']]);await key('Escape');await wait(570);
 for(let food of ['stew','salad','bun','pie','ration']){
  await key('j');await act('cook',food);await wait(810);
  if(food!=='ration'){
   assert.equal((await st()).dish,food);await key('h');await snap(food,1950);await key('h');await key('j');await wait(220);assert.equal((await st()).dish,'')
  }else await key('Escape')
 }
 await key('x');await tab('camp');for(let i=0;i<4;i++)await act('power');await tab('home');await act('linger','day');await wait(1353);
 console.log('after cooking', (await st()).bag);
 for(const event of ['horde','ice','ash','storm','flood']){
  await key('x');await act('warn',event);
  await wait(1000);assert.equal((await st()).event.kind,event);await key('h');await snap(event,3050);await key('h');await key('x');await act('respond','device');assert.equal((await st()).event,null);
  await key('Escape');if((await st()).blinds){await key('v');await wait(1200)}
 }
 console.log('event loop verified', (await st()).seen);
 await key('k');await wait(800);assert.equal((await st()).photos.length,1);
 for(let site=0;site<3;site++){
  await key('b');await tab('map');if(site){if(!(await st()).express)await act('routeLength');await act('go',site);await wait(4430);await key('b');await tab('map')}
  await tab('tune');await snap('tune'+site);for(let k=0;k<3;k++)await act('assist');
  await act('link');await snap('signal'+site);console.log('station',site,(await st()).linked);assert.equal((await st()).linked,(2<<site)-1);await key('Escape');
 }
 await key('b');await tab('story');await snap('story');
 for(let i of [2,4,5,6,7,8,9,10])await run([['claim',i]]);
 await act('tier');assert.equal((await st()).tier,1);
 await run([['tab','phone'],['phone'],['phone'],['phone'],['phone'],['phone']]);
 await key('Escape');await key('Home');await wait(770);await key('b');await tab('map');await act('go',0);await wait(4330);await key('Home');await wait(700);await key('b');await tab('home');await act('linger','day');await wait(720);await key('Home');await wait(700);await key('r');await wait(2000);
 await key('h');await snap('achieved',1820);await key('h');
 await key('b');await tab('danger');await act('quiet');await tab('notes');
 let d=p.waitForEvent('download');await act('export');d=await d;await d.saveAs('campaign/earned.json');
 const last=await st();await p.reload();await enterGame(p);await ready();((now,prev)=>{assert(Math.min((now.shower-prev.shower+1800)%1800,(prev.shower-now.shower+1800)%1800)<80,'weather phase discontinuity');assert.deepEqual({...now,shower:prev.shower},prev)})(await st(),last);
 console.log('ALL COMPLETE',last.gear.length,last.turn,last.day,last.claimed.length,last.tier,last.mail,last.linked);
  console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Exception');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
