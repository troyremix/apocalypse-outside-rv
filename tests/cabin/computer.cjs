const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(35000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
await p.setViewportSize({width:1440,height:810});await p.goto(uri);await enterGame(p);await ready();await wait(740);await key('r');await key('m');
for(const k of ['one','two']){
 if(k==='two'){await key('y');await p.locator('#toast').filter({hasText:'满配参观'}).waitFor({state:'attached'});await key('j');await act('linger','night');await wait(1130)}
 await key('p');await wait(1100);await click('#startGame');await wait(1310);await p.locator('#tiles button').nth(0).click();await snap(k,540);
 for(const dim of [[1440,810],[390,844],[844,390],[1280,960],[375,667],[1024,1024],[780,916]]){
 await p.setViewportSize({width:dim[0],height:dim[1]});await wait(630);
 let sample=async suffix=>{await wait(160);const po=await p.locator('#tiles button').evaluateAll(a=>a.map((x,j)=>{const b=x.getBoundingClientRect();return [j,Math.round(b.x),Math.round(b.y),Math.round(b.right),Math.round(b.bottom),document.elementFromPoint(b.x+b.width*.5,b.y+b.height*.5)?.closest('button')===x]}));assert(po.every(r=>r[5]&&r[1]>0&&r[2]>0&&r[3]<dim[0]&&r[4]<dim[1]),JSON.stringify(po));console.log(k,dim,suffix,po[0],po[11]);if(dim[0]!==1440||suffix)await snap(k+dim[0]+suffix,180)};
 await sample('');await key('z');await wait(940);await sample('zoom');await key('z');await wait(870)
 }
 await key('Escape');await wait(550);await p.setViewportSize({width:1440,height:810})
}
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
