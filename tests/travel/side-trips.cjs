const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(35000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.goto(uri);await ready();await wait(700);await key('q');await p.waitForSelector('#book[open]');const original=await st();await act('coveSample',1);await p.waitForSelector('#cvRange');
 await click('#cvSound');await p.setViewportSize({width:390,height:844});await snap('guestPort',1750);await click('#cvAssist');await click('#cvConfirm');await p.waitForSelector('#cvRange',{timeout:13000});await click('#cvExit');await key('q');await act('coveSample',2);await p.waitForSelector('#cvRange');await snap('guestFir',1320);
 for(const shape of [[390,844],[844,390],[1280,720],[360,640]]){
  await p.setViewportSize({width:shape[0],height:shape[1]});await wait(430);
  const rects=await p.evaluate(()=>['#cvExit','#cvRange','#cvAssist','#cvConfirm','#cvSteps','#cvHide'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,r.left,r.top,r.right,r.bottom,innerWidth,innerHeight]}));
  for(const [s,l,t,r,b,w,h] of rects)assert(l>=-1&&t>=-1&&r<=w+1&&b<=h+1,s+': '+[l,t,r,b,w,h].join(','));
  await snap('fit'+shape[0]);
 }
 await click('#cvHide');await p.mouse.click(120,180);assert.equal(await p.locator('#cvExit').isVisible(),true);await click('#cvAssist');await click('#cvConfirm');await wait(480);await key('y');await wait(1200);assert.deepEqual(await st(),original);console.log('guest and viewport checks passed');
 await p.setViewportSize({width:1366,height:768});const v=JSON.parse(JSON.stringify(original));delete v.cove;v.bag.cash=112;
 const upload=async data=>{await key('b');await tab('notes');await p.locator('#savein').setInputFiles({name:'trip.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await act('replace','read');await wait(2220)};
 await upload(v);const old=await st();assert.deepEqual(old.bag,v.bag);assert.deepEqual(old.cove,original.cove);
 v.cove={dock:true,unit:true,nets:7,circuits:7,home:true,town:true,lantern:true};await upload(v);assert.deepEqual((await st()).cove,original.cove);console.log('legacy import & incomplete places safe');
 for(let x of v.places)Object.assign(x,{found:true,marked:true,restored:true});v.site=2;v.wet=false;v.hour=21;v.quiet=true;await upload(v);assert.deepEqual((await st()).cove,v.cove);for(let n=0;n<5&&!await p.isVisible('#book[open]');n++){await key('q');await wait(560)}await act('coveShelf');await snap('keepsake',920);await click('#cvLamp');assert.equal((await st()).cove.lantern,false);await key('l');assert.equal((await st()).cove.lantern,true);await key('Escape');await key('b');await tab('map');const e=(await st()).bag.energy;await act('gather','0');assert.equal((await st()).bag.energy,e-4);console.log('migration and power ok');
 
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
