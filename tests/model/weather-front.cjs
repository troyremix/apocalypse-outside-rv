// Evaluate the weather envelope without a renderer. No save or game timer is needed.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const vm=require('node:vm'),T=require('three');
const src=fs.readFileSync(path.join(__dirname,'../../src/weather/exterior.js'),'utf8');
const code=src.slice(src.indexOf('const shelterFront='),src.indexOf('function gustForce'));
function simulate(hz,kind,water=false,travel=false){
 const context={T,lerp:T.MathUtils.lerp,wet:+water,flight:{active:false},
  S:Object.freeze({wet:water,snowTime:0,travel}),squall:{value:{x:0}},downpour:{value:.99}};
 const [front,sound]=vm.runInNewContext(code+';[shelterFront.value,shelterWeather]',context);
 let peak=0,start=0,end=0,resets=0;
 for(let i=0;i<42*hz;i++){
  const prev=front.y;
  sound.step(1/hz,kind);
  assert.ok(front.toArray().every(Number.isFinite));
  assert.ok(front.y>=-1&&front.y<=1&&front.x>=0&&front.x<=1&&front.w>=0&&front.w<=1);
  assert.equal(front.x,sound.force*sound.gust);
  assert.equal(sound.sweep,front.y);
  if(front.y>prev){assert.equal(front.x,0);resets++}
  if(front.x>.19){start=Math.max(start,front.y);end=Math.min(end,front.y)}
  peak=Math.max(peak,front.x)
 }
 assert.ok(resets>=2);
 if(travel)assert.equal(peak,0);
 else{assert.ok(start>.68&&end<-.68);assert.ok(peak>((kind||water) ? .95 : .5))}
 return peak
}
for(const hz of [20,30,60,144]){
 simulate(hz,'storm',true);simulate(hz,null,true);simulate(hz,'ice');
 simulate(hz,null);simulate(hz,null,false,true)
}
console.log('PASS: shared gust envelope, stereo sweep and travel suppression at 20/30/60/144 Hz')
