// Evaluate the view clock and the actual tea vertices without a canvas.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),T=require('three');
const source=f=>fs.readFileSync(path.join(__dirname,'../..',f),'utf8');
const ctx={T,clamp:T.MathUtils.clamp,document:{hidden:false},flight:{active:false},tour:{active:false},
 here:()=>({trace:'storm'}),$:()=>({open:false}),inMotion:false,terminal:false,S:{event:{kind:'storm'},site:0}};
const pole=vm.runInNewContext(source('src/encounters/storm-mast.js')+';poleSequence',ctx);
const angle=pole.pose;
assert(Math.abs(angle(0)+.035)<1e-6);
for(const t of [5.16,6.03])assert(Math.abs(angle(t-.0001)-angle(t+.0001))<.0004);
assert(angle(5.70)>angle(6.03)&&angle(6.03)>angle(6.18));
assert(angle(6.18)<-.96&&angle(6.53)>-.80);
assert(Math.abs(angle(11)+.86)<.0001);
for(const fps of [24,30,60,120]){
 ctx.S={site:0,event:{kind:'storm'}};
 const dt=1/fps;
 pole.tick(0);ctx.terminal=true;pole.tick(7);ctx.terminal=false;
 ctx.document.hidden=true;pole.tick(8);ctx.document.hidden=false;
 const events=[];
 let previous=pole.impulse();
 for(let n=1;n<=12*fps;n++){
  pole.tick(dt);
  const elapsed=pole.impulse();
  if(elapsed>=0&&(previous<0||elapsed<previous))events.push(n*dt-elapsed);
  previous=elapsed
 }
 assert.equal(events.length,2);
 assert(Math.abs(events[0]-5.191)<1e-6&&Math.abs(events[1]-6.061)<1e-6);
 assert(pole.impulse()>.87);
 ctx.S.event={kind:'storm'};pole.tick(5.31);assert(pole.impulse()<.87);
 ctx.S.event=null;pole.tick(dt);assert(pole.impulse()>.87)
}
const desk=source('src/cabin/desk.js');
let g;
const set=vm.runInNewContext(desk.slice(desk.indexOf('const setTeaSurface='),desk.indexOf('setTeaSurface(.124,0,-1);'))+';setTeaSurface',
 {T,tau:2*Math.PI,clamp:T.MathUtils.clamp,V:()=>new T.Vector3(),brew:{},liquid:{},mesh:(_,geo)=>{g=geo;return {}}});
const pos=()=>g.getAttribute('position');
for(const h of [.124,.075,.026]){
 set(h,0,-1);
 const calm=pos().array.slice(),still=pos().version;
 set(h,0,-1,3);assert.equal(pos().version,still);
 let peak=0;
 for(let t=0;t<.88;t+=.02){
  set(h,0,-1,t);
  const a=pos().array;
  for(let i=1;i<a.length;i+=3){
   const delta=Math.abs(a[i]-calm[i]);
   peak=Math.max(peak,delta);
   if(i>a.length-240)assert.equal(delta,0);
   assert(a[i]+h<.141&&a[i]+h>.021)
  }
 }
 assert(peak>.00075&&peak<.00186);
 set(h,0,-1,.89);assert.deepEqual(pos().array,calm);
 assert(g.getAttribute('normal').array.every(Number.isFinite))
}
console.log('PASS 4 refresh rates, pause, interruption, damped pole and 3 tea depths');
