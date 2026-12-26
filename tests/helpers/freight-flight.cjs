'use strict';
const assert=require('node:assert/strict');
module.exports=({p,key,wait,act,open,close,read})=>{
 const pane=p.locator('#aerial');
 const fly=async()=>{await key('g');await pane.waitFor({timeout:34000});await wait(740)};
 const home=async()=>{if(await pane.isVisible())await key('Escape');await pane.waitFor({state:'hidden'});await wait(760)};
 const collect=async(k,n)=>{
  if(k==='local'||k==='quest')await p.click(k==='local'?'#airLocal':'#airQuest');
  else{
   if(!await p.isVisible('#airPicks'))await p.click('#airOrder');
   await p.click('#airPicks [data-box="'+k+'"]')
  }
  await p.waitForFunction(n=>document.querySelector('#airOrder').textContent.includes(n+'/'),n,{timeout:42000});
  await wait(145)
 };
 const take=async(...items)=>{
  const prev=await read();await fly();
  for(let i=0;i<items.length;i++)await collect(items[i],i+1);
  await home();const now=await read();assert.equal(now.haul,prev.haul+1)
 };
 const go=async i=>{
  await open('map');await act('go',String(i));await p.locator('#crossing').waitFor();
  await p.locator('#crossing').waitFor({state:'hidden'});await wait(350);assert.equal((await read()).site,i)
 };
 const charge=async()=>{await open('works');await act('ws_focus','energy');await act('ws_charge');await close()};
 return {fly,home,collect,take,go,charge}
};
