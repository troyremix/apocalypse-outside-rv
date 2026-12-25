// Move one cabinet over the real loft threshold using an isolated offline WebGL context.
// All old saves are synthetic. No browser installation data is imported.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/bay-transfer'));
fs.mkdirSync(out,{recursive:true});
const slot='weather.rover07.snowlight.v3';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1600,height:900}}),errors=[];
 p.setDefaultTimeout(22000);p.setDefaultNavigationTimeout(120000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 await p.addInitScript(slot=>{
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(window.noSpace&&k===slot)throw new DOMException('Full','QuotaExceededError');
   return set.call(this,k,v)
  }
 },slot);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const quota=f=>p.evaluate(v=>window.noSpace=v,f),read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const book=p.locator('#book[open]'),dialog=p.locator('#bayDrawer[open]'),access=p.locator('#bayAccess');
 const act=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const snap=async name=>{await wait(300);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95})};
 const ready=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:95000});await wait(1000);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 async function check(base,changes={}){
  const next=await read(),expected={...base,...changes};
  for(const k of ['bayCabinet','teaTray','rocker','rig','bag','gear','rigGoal','turn','day','hour','site','log','hunger','spirit','reserve','warmSeat','pierTaken','cooked','dish','boxedDish','agenda','works','drinks','grow','battery'])
   assert.deepEqual(next[k],expected[k],k);
  return next
 }
 const home=[125,190,3],winter=[-180,-105,0],seat=[135,295,0],all=128|1024|2048|4096;
 const drawer=dialog.locator('#drawerMove'),confirm=dialog.locator('#drawerMoveApply'),use=p.locator('#use').filter({hasText:'矮柜'});
 const shop=async()=>{if(!await book.count())await key('2');await book.waitFor()};
 const toggle=id=>act('rig','toggle:'+id);
 const close=async()=>{await p.tap('#drawerBack');await dialog.waitFor({state:'hidden'});await wait(500)};
 async function importFixture(fixture){
  if(!await book.count())await key('b');
  await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'before-transfer.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1200);
  return check(fixture,{bayCabinet:fixture.bayCabinet??null})
 }
 async function enter(atWinter=false){
  await shop();await act(atWinter?'winterGo':'snowBayGo');await book.waitFor({state:'hidden'});
  if(atWinter)await p.locator('#use').filter({hasText:'库存'}).waitFor();
  else await access.waitFor();
  await wait(800)
 }
 async function aim(atWinter=false){
  const [x,dx,dy]=atWinter?[700,522,154]:[800,-288,121];
  await p.mouse.move(x,410);await p.mouse.down();await p.mouse.move(x+dx,410+dy,{steps:17});await p.mouse.up();await wait(350)
 }
 async function stock(before,atWinter){
  await drawer.waitFor();
  assert.match(await p.innerText('#drawerRoom'),atWinter?/冬储舱/:/听雪舱/);
  const {food,water,green}=before.bag;
  assert.equal((await p.innerText('#drawerStock')).replace(/\s+/g,''),'食材'+food+'净水'+water+'鲜蔬'+green);
  await check(before)
 }
 async function inspect(before,atWinter=false){
  await enter(atWinter);await aim(atWinter);await use.waitFor({timeout:5000});
  await key('e');await dialog.waitFor();await wait(570);await stock(before,atWinter)
 }
 async function preview(before,reverse=false){
  await drawer.tap();await confirm.waitFor();await wait(400);
  assert.match(await p.innerText('#drawerRoom'),reverse?/试摆.*听雪舱/:/试摆.*冬储舱/);
  assert(await p.isHidden('#drawerCook'));await check(before)
 }
 async function apply(before,pos){
  await confirm.tap();await dialog.waitFor({state:'hidden'});await wait(650);
  assert(await use.isHidden(),'a moved cabinet cannot remain interactable at its origin');
  return check(before,{bayCabinet:pos})
 }
 async function elsewhere(before,stored=false){
  await enter();await aim();assert(await use.isHidden());await key('z');await p.locator('#bayEdit[open]').waitFor();
  await p.tap('#bayCabinet');assert.match(await p.innerText('#bayDetails'),/冬储舱/);
  if(stored)assert.match(await p.innerText('#bayHint'),/装回/);
  for(const id of ['bayWindow','baySide','bayRotate','bayFold'])assert(await p.isDisabled('#'+id),id);
  await snap(stored?'stored-away':'away');
  if(stored)await p.tap('#bayCancel');
  else{
   await p.tap('#bayChair');await p.tap('#baySide');await p.tap('#bayApply');await wait(400);
   await check(before,{rocker:[135,295,3]});
   await key('z');await p.locator('#bayEdit[open]').waitFor();await p.tap('#bayWindow');await p.tap('#bayApply')
  }
  await wait(420);await check(before)
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();await shop();
  const legacy=await read();assert.equal(legacy.rig.owned,0);delete legacy.bayCabinet;
  Object.assign(legacy.rig,{owned:4224,equipped:4224});
  Object.assign(legacy,{rocker:seat,teaTray:2,pierTaken:true});Object.assign(legacy.bag,{food:5,water:2,green:1});
  const empty=await importFixture(legacy);await enter();await aim();assert(await use.isHidden());await check(empty);
  const cabin=await importFixture({...legacy,bayCabinet:home});await inspect(cabin);
  assert(await drawer.isDisabled());assert.match(await drawer.innerText(),/安装冬储舱/);await snap('missing');await close();await check(cabin);
  console.log('PASS pre-cabinet save, old placed cabinet and missing winter room');

  const start=await importFixture({...cabin,rig:{...cabin.rig,owned:all,equipped:all}});
  await inspect(start);await preview(start);await snap('preview');
  await p.tap('#drawerMoveCancel');await stock(start,false);
  await preview(start);await p.reload();await ready();await check(start);
  await inspect(start);await preview(start);await quota(true);await confirm.tap();
  await dialog.locator('#drawerNotice.warn').filter({hasText:'保存'}).waitFor();await check(start);await snap('rollback');
  await quota(false);await key('Escape');await stock(start,false);
  await preview(start);const moved=await apply(start,winter);await snap('vacated');
  await p.reload();await ready();await check(moved);
  console.log('PASS cancel, reload before commit, failed write, Escape and successful retry');

  await inspect(moved,true);await snap('winter');await close();
  await shop();await act('winterSeatGo');await p.locator('#seat').filter({hasText:'起身'}).waitFor();await wait(650);
  await snap('booth');await check(moved);await elsewhere(moved);
  await shop();await toggle('winterroom');const packed=await check(moved,{rig:{...moved.rig,equipped:all^1024}});
  await elsewhere(packed,true);await p.reload();await ready();await check(packed);
  await shop();await toggle('winterroom');await check(moved);await toggle('skyloft');
  const noLoft=await check(moved,{rig:{...moved.rig,equipped:all^128}});
  await inspect(noLoft,true);assert(await drawer.isDisabled());assert.match(await drawer.innerText(),/装回星空舱/);await snap('no-loft');await close();
  console.log('PASS seat, separate rocker edits, stored room reload, winter drawer without loft and return gate');

  await shop();await toggle('skyloft');await check(moved);
  // The old chair can occupy every pre-set landing spot. Leave it exactly
  // where the player chose until they deliberately make room for the cabinet.
  await enter();await key('z');await p.locator('#bayEdit[open]').waitFor();
  await key('ArrowLeft');for(let i=0;i<4;i++)await key('ArrowUp');
  await p.tap('#bayApply');await wait(430);
  const crowded=await check(moved,{rocker:[130,275,0]});
  await inspect(crowded,true);assert(await drawer.isDisabled());assert.match(await drawer.innerText(),/挪开/);
  await snap('blocked');await close();await check(crowded);
  await enter();await key('z');await p.locator('#bayEdit[open]').waitFor();await p.tap('#bayWindow');
  await p.tap('#bayApply');await wait(430);await check(moved);
  await inspect(moved,true);await preview(moved,true);await p.tap('#drawerMoveCancel');await stock(moved,true);
  await preview(moved,true);
  await p.setViewportSize({width:390,height:844});await wait(360);await snap('return-mobile');
  assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await apply(moved,home);await p.setViewportSize({width:1600,height:900});await p.reload();await ready();await check(start);
  await enter(true);await aim(true);assert(await use.isHidden());await snap('winter-empty');
  await inspect(start);await snap('returned');await close();await check(start);
  assert.deepEqual(errors,[]);console.log('PASS transfer home with seat installed, original inventory and single cabinet after reload')
 }catch(e){console.error(errors);await snap('failure').catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
