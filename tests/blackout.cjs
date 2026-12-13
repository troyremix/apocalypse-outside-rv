const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const testContext=await b.newContext({viewport:{width:1440,height:900},offline:true});const p=await testContext.newPage(),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v2'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.goto(uri);await ready();await wait(1150);await key('b');await tab('shop');await act('build','bench');await tab('story');await act('claim',0);await wait(390);
 const saved=await st();assert.deepEqual(saved.claimed,[0]);await tab('notes');
 const fixture={...saved,gear:['bench','frame','shutter','brace'],bag:{...saved.bag,energy:3},event:{kind:'storm'},quiet:true};
 await p.setInputFiles('#savein',{name:'low-power.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
 await act('replace','read');await wait(1600);await key('x');await act('respond','device');await wait(360);console.log('low',await read('#book .bookfoot'));assert.equal((await st()).blinds,false);
 await key('Escape');await wait(450);await key('l');await key('l');assert.equal((await st()).blinds,false);assert.equal((await st()).bag.energy,3);
 const warning=await st();await p.reload();await ready();await wait(980);assert.deepEqual(await st(),warning);
 await key('i');await wait(2450);assert(await p.locator('#tourbar').isVisible());let ctx=p.context();const p2=await ctx.newPage();p2.on("pageerror",e=>errors.push(e.message));
 await p.close({runBeforeUnload:true});await p2.goto(uri);await p2.waitForSelector('#load.done',{state:'attached',timeout:58000});await p2.waitForTimeout(1700);
 const see=()=>p2.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v2')));assert.deepEqual(await see(),warning);assert.equal(await p2.locator('#tourbar').isVisible(),false);assert(await p2.locator('#warning').isVisible());await p2.keyboard.press('x');await p2.click('[data-do="respond"][data-ref="wait"]');await p2.waitForTimeout(470);assert.equal((await see()).event,null);await p2.click('[data-do="tab"][data-ref="story"]');assert.equal(await p2.locator('button[data-do="claim"][data-ref="0"]').count(),0);
 console.log('Closing in tour kept active emergency and claimed milestones. Device failure did not close shutter.');
 console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);if(!p.isClosed())await snap('FailClose');process.exitCode=1}finally{await b.close()}
})()
