const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(35000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.setViewportSize({width:1440,height:810});await p.goto(uri);await enterGame(p);await ready();await wait(660);
 const game=async()=>{await key('p');await p.waitForSelector('#pc[open]');if(await p.locator('#startGame').isVisible())await click('#startGame');await wait(1240)};
 const tapCard=async i=>p.locator('#tiles button').nth(i).click(),leave=async()=>{await key('Escape');await wait(500)};
 const hasSky=()=>p.locator('#pc').evaluate(el=>el.classList.contains('deskSky'));
 await key('b');await tab('danger');await act('quiet');await leave();await key('r');await game();
 const initial=await st();assert.equal(initial.table.order.length,12);
 await key('m');await wait(330);assert.equal(await read('#deskAudio'),'静音');await key('h');
 await tapCard(3);await snap('pcBegin',630);const order=initial.table.order;
 assert.equal((await st()).table.up,4);await p.mouse.click(1285,611);await snap('pcCup',970);
 assert.equal((await st()).sips,1);assert(await hasSky());await wait(3150);assert(!await hasSky());assert.equal((await st()).table.up,4);await key('h');
 await tapCard(order.findIndex((k,i)=>k===order[3]&&i!==3));
 const first=await st();assert(first.table.solved!==0);await key('Space');await wait(940);assert(await hasSky());
 await p.mouse.move(780,433);await p.mouse.down();await p.mouse.move(975,424,{steps:10});await p.mouse.up();await wait(750);assert(await hasSky());await key('t');await wait(3110);assert(await hasSky());assert.equal((await st()).sips,2);await key('Space');await wait(880);
 const idx=order.findIndex(k=>k!==order[3]);await tapCard(idx);const partial=(await st()).table;assert.equal(partial.up,idx+1);await p.reload();await enterGame(p);await ready();await wait(760);assert.deepEqual((await st()).table,partial);
 await game();assert.equal(await p.locator('#tiles .match').count(),2);assert.equal(await p.locator('#tiles .open').count(),1);assert.equal((await st()).table.up,idx+1);
 const solve=async()=>{const {order,solved,up}=(await st()).table;for(const i of [up-1,...Array.from(new Set(order)).map(k=>order.indexOf(k))]){
  if(i===-1||solved&(1<<i))continue;const j=order.findIndex((k,z)=>k===order[i]&&z!==i);
  if((await st()).table.solved&(1<<j))continue;
  if(up!==i+1)await tapCard(i);await tapCard(j)
 }};
 await solve();await snap('pcWin');let now=await st();assert.equal(now.table.solved,4095);assert.equal(now.bag.cash,initial.bag.cash+12);assert.equal(now.wins,1);assert.equal(now.turn,initial.turn);
 await click('#shuffle');await solve();await wait(400);now=await st();assert.equal(now.bag.cash,initial.bag.cash+12);assert.equal(now.wins,2);assert.equal(now.turn,initial.turn);
 await click('#pcBack');await key('t');await wait(3870);assert.equal((await st()).sips,3);assert(!await hasSky());await leave();await key('h');await key('t');await wait(2540);assert.equal((await st()).sips,4);await key('t');await wait(1700);assert.equal((await st()).sips,0);await key('h');
 const guest=async text=>{await key('y');await p.locator('#toast').filter({hasText:text}).waitFor({state:'attached'})};
 const end=await st();await guest('满配参观');await game();await tapCard(0);await key('t');await wait(2200);await leave();await guest('回到了自己的房车');assert.deepEqual((await st()).table,end.table);assert.deepEqual((await st()).bag,end.bag);assert.equal((await st()).sips,0);console.log('desk OK',now.wins,now.table.solved,now.bag.cash);
 
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
