require('fs').mkdirSync(require('path').join(__dirname,'..','seats'),{recursive:true});
process.chdir(require('node:path').join(__dirname,'..'));
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('pageerror',e=>{errors.push(e.message)});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(40000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async n=>{await p.screenshot({path:"seats/seats"+n+'.jpg',quality:92})},read=sel=>p.locator(sel).innerText();
 await p.goto(uri);await enterGame(p);await p.waitForSelector('#load.done',{state:'attached',timeout:30000});await wait(800);
 let yaw,pitch;
 async function aim(y,t){
  const dx=(yaw-y)*375,dy=(pitch-t)*375,x=dx>0?162:1285;
  await p.mouse.move(x,421);await p.mouse.down();await p.mouse.move(x+dx,421+dy,{steps:9});await p.mouse.up();await wait(130);
  yaw=y;pitch=t
 }
 async function prep(y,t,w=0){
  await key('Home');await wait(624);yaw=.284;pitch=-.214;
  await aim(y,t);
  if(w){await p.keyboard.down('w');await wait(w);await p.keyboard.up('w');await wait(280)}
 }
 for(const [name,label,y,t,w,y2,t2] of [
  ['desk','窗边书桌',.55,-.61,0],
  ['sofa','窗边沙发',-.68,-.41,0],
  ['bed','卧室',-1.38,-.20,850],
  ['driver','驾驶座',1.598,-.125,2040],
  ['passenger','副驾驶',1.598,-.125,2040,.88,-.17],
  ['fridge','关上冰箱',1.571,0,1130,Math.PI,-.32],
 ]){
  await prep(y,t,w);
  if(y2)await aim(y2,t2);
  const action=(await read('#use')).replace(/\s/g,'');
  if(action==='E')await snap(name+'before');
  await key('e');await wait(name==='fridge'?1512:645);
  const current=(await read(name==='fridge'?'#use':'#hints')).replace(/\s/g,'');
  console.log(name,action,'->',current);
  await snap(name);
  if(!current.includes(label))errors.push(name+' did not activate');
  await key(name==='fridge'?'e':'c');await wait(600);
  const after=(await read(name==='fridge'?'#use':'#hints')).replace(/\s/g,'');
  if(after.includes(label))errors.push(name+' did not release');
 }
 await key('p');await wait(680);await p.click('#startGame');
 await p.evaluate(async()=>{let a=Array.from(document.querySelectorAll('#tiles button'));let sleep=t=>new Promise(r=>setTimeout(r,t));
 let seen={};for(let i=0;i<a.length;i+=2){
 for(let b of a.slice(i,i+2)){b.click();let k=b.getAttribute('aria-label');(seen[k] ||= []).push(b)}
 if(!a[i].disabled)await sleep(1111);
 }
 for(const q of Object.values(seen))for(const el of q)if(!el.disabled)el.click();
 if(a.some(el=>!el.disabled))throw Error('incomplete game')
 });
 console.log('game',await read('#score'));
 console.log('Errors',errors);if(errors.length)process.exitCode=1;
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
