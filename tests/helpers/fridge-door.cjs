'use strict';
const assert=require('node:assert/strict'),m=require('../../src/systems/fridge-magnets.mjs');
module.exports=game=>{
 const {p,key,open,act,wait}=game;
 const d=p.locator('#fridgeCollection[open]'),board=d.locator('#magView'),status=d.locator('#magStatus');
 const cmd=id=>d.locator('[data-mag="'+id+'"]'),item=id=>d.locator('[data-id="'+id+'"]');
 const press=async id=>{await cmd(id).click();await wait(70)};
 const choose=async id=>{await item(id).click();await wait(120)};
 const tab=async id=>{await d.locator('[data-page="'+id+'"]').click();await wait(65)};
 const visit=async(x='notes')=>{await open(x);await act('magnets');await d.waitFor();await wait(570)};
 const end=async(k='keep')=>{await press(k);await d.waitFor({state:'hidden'});await wait(320)};
 const point=async(x,y)=>{
  const rect=await board.boundingBox(),scale=Math.min(rect.width/1380,rect.height/1444);
  return [rect.x+rect.width/2+x*scale,rect.y+rect.height/2-y*scale]
 };
 const drag=async(pose,x,y,mid)=>{
  await p.mouse.move(...await point(pose.x,pose.y));await p.mouse.down();
  await p.mouse.move(...await point(x,y),{steps:10});
  if(mid)await mid();await p.mouse.up();await wait(255)
 };
 const aim=async(yaw,tilt,x=.284,y=-.214)=>{
  const {height,width}=p.viewportSize(),speed=Math.max(565,Math.min(height,1100))/2.4;
  const dx=(x-yaw)*speed,dy=(y-tilt)*speed;
  const start=dx>0?109:width-115;
  await p.mouse.move(start,height/2);await p.mouse.down();
  await p.mouse.move(start+dx,height/2+dy,{steps:13});await p.mouse.up();await wait(350)
 };
 const full=(s,n=8)=>{
  const src=s.homePrints[0];
  assert(src,'shoot a real print before using full');
  const cards=Array.from({length:n},(_,i)=>({...src,note:'第 '+(n-i)+' 张，留在这里。',day:n-i,anchor:i===n-1}));
  const magnets=[];
  for(const id of [...m.home,...m.road,...cards.map((_,i)=>101+i)])magnets.push(m.suggest(magnets,id));
  const all=(1<<m.road.length)-1;
  return {...s,gear:['bench','books','radio','light','photo','garden','computer','phone'],quiet:true,kits:all,stops:all,finds:all,catHome:true,
    homePrints:cards,cooked:4,magnets,hour:20,day:24,turn:92,agenda:{...s.agenda,day:24},skyHold:true,snowTime:1283,weatherWatch:true}
 };
 return {d,board,status,cmd,item,press,choose,tab,visit,end,point,drag,aim,full}
};
