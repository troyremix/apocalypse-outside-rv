require('fs').mkdirSync(require('path').join(__dirname,'..','integration'),{recursive:true});
process.chdir(require('node:path').join(__dirname,'..'));
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1440,height:900},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,400))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(40000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:"integration/rd"+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:30000});
 try{
 await p.goto(uri);await ready();await wait(750);

 await snap('start');await key('m');await wait(400);await key('b');await snap('camp');await act('tab','shop');await snap('shop');await act('build','bench');await act('build','power');await act('cat','数码');await act('buy','phone');await tab('phone');await act('phone');await snap('phone');
 let q=await st();console.log('START',q.gear,q.bag);assert.equal(q.mail,1);assert(q.gear.includes('power'));
 await tab('story');await act('claim',0);await tab('trade');await act('job');await act('stock','food');await act('sell','food');await snap('trade');
 await tab('map');await snap('map');await act('gather',1);await act('gather',2);await wait(1100);console.log('EVENT', (await st()).event);
 await key('x');await snap('event');await act('respond','aid');await wait(500);await snap('danger');assert.equal((await st()).event,null);
 await act('quiet');await tab('home');await snap('home');await act('cook','stew');await wait(1000);await key('j');await key('b');await tab('home');await act('sleep');await wait(1400);await snap('rest');await key('c');await wait(780);await key('b');await tab('map');if(!(await st()).express)await act('routeLength');await act('go',1);await snap('cross');await wait(4550);await snap('driver');await key('c');await wait(650);
 await key('Home');await wait(700);await snap('port');await key('g');await snap('fly',1700);await click('#airHome');await wait(600);await key('b');await tab('notes');await snap('notes');
 let d=p.waitForEvent('download');await act('export');d=await d;await d.saveAs('integration/fromGame.json');
 q=await st();await tab('reset');await act('replace','new');await wait(700);assert.equal((await st()).gear.length,0);
 await key('b');await tab('notes');await p.setInputFiles('#savein','integration/fromGame.json');await act('replace','read');await wait(850);console.log('import', (await st()).gear);await p.reload();await ready();await wait(520);((now,prev)=>{assert(Math.min((now.shower-prev.shower+1800)%1800,(prev.shower-now.shower+1800)%1800)<80,'weather phase discontinuity');assert.deepEqual({...now,shower:prev.shower},prev)})(await st(),q);await snap('restore');await key('b');await p.setViewportSize({width:393,height:815});await snap('small');await p.setViewportSize({width:844,height:390});await snap('land');console.log("RESTORED");
  console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Exception');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
