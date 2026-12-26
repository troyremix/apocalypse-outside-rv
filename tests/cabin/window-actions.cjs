const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(35000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{

 await p.setViewportSize({width:1440,height:810});await p.goto(uri);await enterGame(p);await ready();await wait(850);
 const esc=async()=>{await key('Escape');await wait(630)},watch=async()=>{await key('p');await p.waitForSelector('#pc[open]');if(await p.locator('#startGame').isVisible())await click('#startGame');await wait(1050)};
 const pane=()=>p.locator('#pc').evaluate(el=>el.classList.contains('byGlass'));
 const swipe=async(x=742,y=430)=>{await p.mouse.move(x-193,y-30);await p.mouse.down();await p.mouse.move(x+154,y+44,{steps:20});await p.mouse.move(x-38,y+83,{steps:13});await p.mouse.up()};
 await key('m');await key('q');await tab('danger');await act('quiet');await tab('window');await act('rainstep',1);await esc();
 await watch();await p.locator('#tiles button').nth(2).click();await key('q');await wait(1490);assert(await pane());await snap('Look');
 const first=await st();assert(!first.places[0].marked);await click('#pcMark');await wait(510);assert((await st()).places[0].marked);assert.equal((await st()).table.up,3);assert.deepEqual((await st()).bag,first.bag);
 await click('#pcCloth');await swipe();await wait(220);await snap('CleanPane');assert(await pane());await click('#pcCloth');await key('Space');await wait(1230);assert(!await pane());assert.equal(await p.locator('#tiles .open').count(),1);await esc();
 await key('g');await wait(960);await click('#airView');await click('#airQuest');await p.waitForFunction(()=>document.querySelector('#airQuest')?.textContent.includes('已入舱'),null,{timeout:43000});await click('#airHome');await wait(1600);
 const progress=await st();assert(progress.places[0].found);console.log('From new trip to postal crate on the map, recovery OK',progress.hour);
 await watch();await key('Space');await wait(1140);await click('#deskZoom');await wait(1300);assert(await pane());await click('#pcFocus');await wait(1500);await snap('Damp',770);await click('#pcKeep');await click('#pcHeat');await wait(4900);
 const warmed=await st();assert(warmed.places[0].display&&warmed.defog&&warmed.demister);assert.deepEqual(warmed.bag,progress.bag);await snap('Heated');
 await click('#pcPower');await wait(530);assert.equal(await read('#pcPower'),'确认送出');assert.deepEqual((await st()).bag,progress.bag);await snap('Confirm');await click('#pcPower');await wait(460);await snap('Reply',230);await snap('Power',3920);
 const done=await st();assert(done.places[0].restored&&done.places[0].display);assert.equal(done.bag.cash,progress.bag.cash+20);assert.equal(done.bag.rep,progress.bag.rep+2);assert.equal(done.bag.energy,progress.bag.energy-6);assert.equal(done.bag.wire,progress.bag.wire-2);assert.equal(done.turn,progress.turn);assert.equal(done.table.up,3);
 assert(!(await p.locator('#pcPower').isVisible()));await click('#pcHeat');await wait(690);assert(!(await st()).defog);
 await key('h');await wait(500);assert.equal(await p.locator('#pcHeat').isVisible(),false);if(!await p.locator('#pcHeat').isVisible())await key('h');
 await click('#pcHeat');await key('t');await wait(3850);assert.equal((await st()).sips,1);assert(!await pane());await key('Space');await wait(1190);await snap('Again');
 await esc();await p.reload();await enterGame(p);await ready();await wait(1150);let back=await st();assert.deepEqual(back.places,done.places);assert.deepEqual(back.table,done.table);assert.deepEqual(back.bag,done.bag);assert(back.defog);
 await watch();await key('q');await wait(1330);assert(!(await p.locator('#pcPower').isVisible()));await snap('Back');console.log('Retained chapter+table',back.bag,back.places[0]);
 
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
