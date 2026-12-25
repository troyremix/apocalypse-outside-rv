// Operate the actual 3D drawer and compare both cabins against a single disposable inventory.
// All old saves are synthetic. No browser installation data is imported.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/bay-drawer'));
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
 const use=p.locator('#use').filter({hasText:'矮柜'}),cook=dialog.locator('#drawerCook');
 const compact=async id=>(await p.innerText('#'+id)).replace(/\s+/g,'');
 async function enter(){
  await key('2');await act('snowBayGo');await book.waitFor({state:'hidden'});await access.waitFor();
  await p.locator('#seat').filter({hasText:'摇椅'}).waitFor();await wait(700)
 }
 async function aim(){
  // Look down the centre of the cabinet from the default entrance, through the normal canvas controls.
  await p.mouse.move(800,410);await p.mouse.down();await p.mouse.move(512,531,{steps:14});await p.mouse.up();
  await use.waitFor({timeout:5000})
 }
 async function open(){
  await use.waitFor({timeout:5000});await key('e');await dialog.waitFor();await cook.waitFor();await wait(600)
 }
 async function close(escape=false){
  if(escape)await key('Escape');else await p.tap('#drawerBack');
  await dialog.waitFor({state:'hidden'});await wait(650)
 }
 async function load(before,items={},changes={}){
  const fixture={...before,...changes,bag:{...before.bag,...items}};
  if(!await book.count())await key('b');
  await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'drawer.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1200);
  await enter();await aim();await open();return check(fixture)
 }
 const goods=['食材','净水','鲜蔬'];
 function quote(line,numbers){
  for(const [i,name] of goods.entries()){
   const n=numbers[i];
   if(n)assert(new RegExp(name+'(?:缺|差|×|还差|还需|[：:])?'+n+'(?![0-9])').test(line),line+' missing '+name+n);
   else assert(!line.includes(name),line+' unexpected '+name)
  }
 }
 async function stock(before,enabled){
  const {food,water,green}=before.bag,counts=[food,water,green];
  const summary=await compact('drawerStock'),pots=await compact('drawerPots'),menu=await compact('drawerMenu');
  for(const [i,name] of goods.entries())assert(new RegExp(name+'[^0-9]*'+counts[i]+'(?![0-9])').test(summary),summary);
  assert.equal(pots.match(/([0-9]+)锅/)?.[1],String(Math.min(Math.floor(food/2),water)),pots);
  const missing=[3,1,2].map((need,i)=>Math.max(0,need-counts[i]));
  if(missing.some(Boolean))quote(menu,missing);else assert.match(menu,/足|齐|无需/);
  assert.equal(await cook.isEnabled(),enabled,await dialog.innerText());
  await check(before)
 }
 async function winter(before,missing){
  await key('2');await act('winterGo');await book.waitFor({state:'hidden'});
  await p.locator('#use').filter({hasText:'库存'}).waitFor();await wait(550);await key('e');
  await p.locator('#winterStock[open]').waitFor();await p.click('#winterMenu');quote(await compact('winterQuote'),missing);
  await p.click('#winterBack');await p.locator('#winterStock').waitFor({state:'hidden'});await wait(500);await check(before)
 }
 async function layout(width,height,name){
  await p.setViewportSize({width,height});await wait(350);
  assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'horizontal overflow at '+width);
  for(const el of [cook,dialog.locator('#drawerBack')]){
   await el.scrollIntoViewIfNeeded();
   const b=await el.boundingBox();
   assert(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,'clipped button at '+width)
  }
  await snap(name)
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();await key('2');await book.waitFor();
  const start=await read();assert.equal(start.rig.owned,0);
  await act('rigPreview','snowbay');await access.waitFor();await wait(900);await key('z');
  await p.locator('#bayEdit[open]').waitFor();await p.tap('#bayWindow');await p.tap('#bayTray');
  await p.tap('#bayCabinet');await p.tap('#bayWindow');await p.tap('#bayApply');await wait(650);
  await aim();await open();await stock(start,false);await snap('trial');await close();
  await key('i');await p.locator('body.touring').waitFor({state:'attached'});await wait(850);await key('Escape');
  await p.locator('body.touring').waitFor({state:'detached'});await wait(780);
  await open();await stock(start,false);await snap('post-tour');await close();
  await key('2');await act('rigPreviewExit');await access.waitFor({state:'hidden'});await wait(550);await check(start);
  console.log('PASS no-charge trial drawer, cooking unavailable, no tray or cupboard carried into real journey');

  const base=structuredClone(start);
  Object.assign(base.rig,{owned:5248,equipped:5248});
  Object.assign(base,{rocker:[135,295,0],teaTray:2,bayCabinet:[125,190,3],pierTaken:true});
  Object.assign(base.bag,{food:2,water:1,green:0});
  const empty=await load(base,{food:0,water:0});await stock(empty,false);await snap('empty');await close();
  const full=await load(base,{food:123,water:72,green:58});await stock(full,true);await snap('full');
  assert.match(await compact('drawerCount'),/最多2份/);
  for(const [id,device] of [['bun','烤箱'],['salad','水培架'],['pie','烤箱']]){
   await p.selectOption('#drawerRecipe',id);assert(await cook.isDisabled());assert((await compact('drawerNotice')).includes(device))
  }
  await p.selectOption('#drawerRecipe','stew');await stock(full,true);
  await layout(320,740,'portrait');await layout(844,390,'landscape');await p.setViewportSize({width:1600,height:900});
  await close(true);await check(full);
  const dry=await load(base,{water:0});await stock(dry,false);await snap('dry');await close();
  const busy=await load(base,{}, {dish:'bun'});await stock(busy,false);await snap('occupied');await close();await check(busy);
  console.log('PASS empty, surplus, narrow viewports, no water, occupied table and Escape');

  const last=await load(base);await stock(last,true);await snap('last');await close();await check(last);
  await winter(last,[1,0,2]);await enter();await aim();await open();await stock(last,true);
  await quota(true);await cook.click();await wait(900);await check(last);
  assert.match(await p.innerText('#toast'),/未能保存|保存失败/);
  if(!await dialog.count())await open();
  await stock(last,true);await snap('rollback');await quota(false);
  // Two UI events in one task, even if the first activation closes the panel.
  await cook.evaluate(el=>{el.click();el.click()});
  await dialog.waitFor({state:'hidden'});await wait(1550);
  const served=await read();
  assert.deepEqual(served.bag,{...last.bag,food:0,water:0});
  for(const k of ['rig','rocker','bayCabinet','teaTray','day','boxedDish','gear','site'])assert.deepEqual(served[k],last[k],k);
  assert.equal(served.dish,'stew');assert.equal(served.cooked,last.cooked+1);
  assert.equal(served.turn,last.turn+1);assert.equal(served.hour,last.hour+1);
  assert.equal(served.hunger,last.hunger-3);assert.equal(served.spirit,last.spirit-1);
  await snap('served');await winter(served,[3,1,2]);await enter();await aim();await open();await stock(served,false);
  console.log('PASS last pot, rollback and retry, double confirmation, same winter menu before and after');

  await p.reload();await ready();await check(served);await enter();await aim();await open();
  await stock(served,false);await snap('reloaded');await close();await check(served);
  await key('c');await p.locator('#trayToggle').waitFor();await wait(600);
  await key('Shift+e');await wait(1050);await check(served,{teaTray:1});
  assert.deepEqual(errors,[]);console.log('PASS reload from open drawer, untouched inventory, separate folding tray, offline WebGL')
 }catch(e){console.error(errors);await snap('failure').catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
