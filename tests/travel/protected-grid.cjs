'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {coveRoutes}=require('../../src/systems/side-stories.mjs');
const {landmarks}=require('../../src/systems/settlements.mjs');
run(async({p,key,wait,book,btn,act,open,tab,close,photo,snap,load,read,fail})=>{
 const first=await read();
 for(const site of [2,1]){
  const plant=site===2,c=coveRoutes[site],local=landmarks[site];
  const save={...structuredClone(first),day:100,hour:21,site,visit:7,quiet:true,wet:false,weatherWatch:true,skyHold:true,snowTime:0};
  Object.assign(save.places[site],{found:true,marked:true});Object.assign(save.bag,{steel:25,wire:24,cloth:8,water:12,energy:68});
  await load(save);await open('window');const before=await read();
  let expected=structuredClone(before.bag);
  const add=(goods,k=1)=>Object.entries(goods).forEach(([a,v])=>expected[a]+=v*k);
  const check=async()=>{const s=await read();assert.deepEqual(s.bag,expected);assert.equal(s.day,100);assert.equal(s.site,site);return s};
  async function full(action,root){
   const start=await read();await fail(true);await action();await wait(380);
   assert.match(await root.innerText(),/未能保存/);assert.deepEqual(await read(),start);await fail(false)
  }
  await full(()=>act('restore'),book);assert(await btn('restore').isVisible());
  await act('restore');await wait(485);add(local.price,-1);add({cash:20,rep:2});assert((await check()).places[site].restored);
  await full(()=>act('coveBuild'),book);assert(await btn('coveBuild').isVisible());assert.equal(await btn('coveView').count(),0);
  await snap('buildFailure'+site);await close();await key('l');await wait(540);
  assert(!(await check()).cove[c.art]);await key('l');await wait(530);await open('window');
  await act('coveBuild');await wait(425);add(c.cost,-1);assert((await check()).cove[c.art]);
  await act('coveView');await p.locator('#cvRange').waitFor();await wait(310);
  for(const j of [0,1,2]){
   await p.locator('#cvRange').waitFor({timeout:25000});await p.click('#cvAssist');
   await full(()=>p.click('#cvConfirm'),p.locator('#cvHint'));
   assert(await p.isEnabled('#cvConfirm'));assert.equal((await check()).cove[c.task],(1<<j)-1);
   if(j===0)await snap('tuneFailure'+site);
   await p.click('#cvConfirm');add(c.items[j][3]);await wait(781);
   assert.equal((await check()).cove[c.task],(2<<j)-1);
   if(plant)await snap('connection'+j)
  }
  await p.locator('#cvLaunch').waitFor({timeout:25000});
  await full(()=>p.click('#cvLaunch'),p.locator('#cvDeck'));assert(!(await check()).cove[c.end]);
  await snap('startFailure'+site);await p.click('#cvLaunch');await wait(405);add({cash:18,rep:2});
  assert((await check()).cove[c.end]);assert.equal(await p.locator('#coveStation').getAttribute('data-mode'),'film');
  if(plant){
   await wait(3570);await snap('pump');await wait(6350);await snap('line');
   await p.locator('#cvReturn').waitFor({timeout:30000});await snap('town');await p.click('#cvReturn')
  }else{await p.click('#cvExit');if(await p.isVisible('#cvReturn'))await p.click('#cvReturn')}
  await wait(740);await check();await load();
  assert((await check()).cove[c.end]);await open('window');
  assert.match(await book.innerText(),plant?/泵房和避难所都有电/:/N09 就泊在近处/);
  await act('watch');await wait(1100);await photo(plant?'lit':'pier');
  await open('window');await act('coveView');await p.locator('#cvExit').waitFor();await wait(800);await p.click('#cvExit');
  if(await p.isVisible('#cvReturn'))await p.click('#cvReturn');await wait(970);await check();
  if(plant){
   await open('map');const e=(await read()).bag.energy;await act('gather','0');assert.equal((await read()).bag.energy,e-4)
  }
  console.log(site,'preserved after failed restoration, construction, each circuit/hoist and finale; economic replay, reload and benefit')
 }
},{viewport:{width:1600,height:900}}).catch(e=>{console.error(e);process.exitCode=1})
