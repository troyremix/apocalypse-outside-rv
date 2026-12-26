// Only for fresh, isolated Playwright contexts. Call from the journal's notes tab.
'use strict';
const assert=require('node:assert/strict');
const base='weather.rover07.snowlight.v3';
const keys=Array.from({length:6},(_,i)=>i?base+'.slot'+i:base);
const active=p=>p.evaluate(k=>Number(sessionStorage.getItem(k)),base+'.active');
const key=async p=>keys[await active(p)];
const read=p=>p.evaluate(keys=>JSON.parse(localStorage.getItem(keys[Number(sessionStorage.getItem(keys[0]+'.active'))])),keys);
const imports=new WeakMap();

async function open(p){
 await p.locator('#book[open] [data-do="slots"]').first().click();
 await p.locator('#journeys[open]').waitFor()
}
async function makeRoom(p){
 if(await p.locator('#tripList [data-slot]').count()<keys.length)return;
 // Long scenarios may import more than five fixtures. Only retire an earlier
 // import made by this page, never slot zero, an existing save or the active trip.
 const own=imports.get(p),current=await active(p);
 const id=own&&[...own].find(id=>id>0&&id!==current);
 assert(id,'No disposable fixture to retire');
 const card=p.locator('#tripList [data-slot="'+id+'"]:not(.current)');
 await card.locator('[data-trip="delete"]').click();await p.click('#tripConfirm');
 await card.waitFor({state:'detached'});own.delete(id)
}
async function confirm(p){
 const before=await active(p);
 await Promise.all([p.waitForEvent('domcontentloaded',{timeout:120000}),p.click('#tripConfirm')]);
 await p.locator('#load.done').waitFor({state:'attached',timeout:120000});
 await p.waitForTimeout(1000);
 if(await p.isVisible('#soundLater'))await p.click('#soundLater');
 const id=await active(p);
 assert(keys[id]&&id!==before,'Expected an independent journey slot');
 return id
}
async function newTrip(p){
 await open(p);await makeRoom(p);await p.click('#tripNew');await confirm(p)
}
async function importFile(p,file){
 await open(p);await makeRoom(p);await p.setInputFiles('#tripFile',file);
 const id=await confirm(p);
 if(!imports.has(p))imports.set(p,new Set());
 imports.get(p).add(id)
}
function fixture(road,name){
 return {name,mimeType:'application/json',buffer:Buffer.isBuffer(road)?road:Buffer.from(JSON.stringify(road))}
}
const importRoad=(p,road,name='trip.json')=>importFile(p,fixture(road,name));
module.exports={keys,key,read,open,newTrip,importFile,importRoad,fixture};
