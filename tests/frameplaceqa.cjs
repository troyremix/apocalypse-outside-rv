const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v2'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
await p.goto(uri);await ready();await wait(950);
 const menu=async()=>{await key('q');await wait(170)};
 await key('l');await key('l');const ref=await st();
 await key('y');await wait(3900);await key('Home');await wait(900);
 const place=async n=>{await menu();await act('shiftframe',n);await key('Escape');await wait(500);await snap('slot'+n)};
 for(let i=0;i<3;i++)await place(i);
 await p.mouse.click(1262,699);await wait(630);await snap('slotcycle');
 console.log('tap',await read('#toast'));
 assert.match(await read('#toast'),/台灯旁/);
 await menu();await act('misttoggle');await key('Escape');await wait(1400);
 await key('y');await wait(1400);assert.deepEqual(await st(),ref);
 await p.addInitScript(()=>{
   const key='weather.rover07.snowlight.v2',r=JSON.parse(localStorage.getItem(key));if(sessionStorage.test)return;sessionStorage.test='1';
   delete r.framePlace;Object.assign(r.places[0],{found:true,display:true,marked:true});
   Object.assign(r,{quiet:true,demister:true,defog:true,wet:true,skyHold:true,shower:497});localStorage.setItem(key,JSON.stringify(r))
 });
 await p.reload();await ready();await wait(810);await key('l');await key('l');assert.equal((await st()).framePlace,0);
 const cost=await st();await place(2);await p.reload();await ready();await wait(1120);assert.equal((await st()).framePlace,2);
 await p.mouse.click(1262,699);await wait(470);assert.equal((await st()).framePlace,0);
 await p.mouse.click(451,620);await wait(470);assert.equal((await st()).framePlace,1);
 await key('c');await wait(840);await snap('slotFront');await p.mouse.click(1000,596);await wait(500);await snap('slotCheck');
 assert.equal((await st()).framePlace,2);await p.mouse.click(1080,646);await wait(500);assert.equal((await st()).defog,false);await p.mouse.click(1080,646);await wait(410);assert.equal((await st()).defog,true);let now=await st();assert.deepEqual(now.bag,cost.bag);assert.equal(now.turn,cost.turn);console.log(now.defog,now.framePlace,await read('#toast'));
 console.log('price, guest isolation and storage checked')
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
