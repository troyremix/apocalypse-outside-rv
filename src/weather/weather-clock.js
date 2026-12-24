// The atmospheric clock has no access to consumption or to passTime.
// A player can suspend a front at any instant, while droplets keep moving.
// 2049 is a view over the current trip. Only presentation reads these overrides.
// Do not swap S or restore a snapshot: actions taken while viewing still count.
let citySky=null;
const windowRain=()=>citySky?.rain??rain;
const windowBlinds=()=>bedView()&&has('shutter')?bedLook.preset.blinds:(citySky?.blinds??S.blinds);
const downpour={value:.73},clearing={value:0},heaterStrip={value:0},skyAfter={value:0},dayTint={value:new T.Vector3()},airMoist={value:0};
const rainFilm={value:.66},bladeTrack=new Uint8Array(128),bladeFade=new Float32Array(128);
const sweepTex=new T.DataTexture(bladeTrack,128,1,T.RedFormat,T.UnsignedByteType);
sweepTex.minFilter=sweepTex.magFilter=T.LinearFilter;sweepTex.needsUpdate=true;
const clothMap={value:new T.Texture()},clothLive={value:0};
const squall={value:new T.Vector4(0,0,0,0)};
const sweeps={value:sweepTex},climateFx={squall,clothMap,clothLive,downpour,clearing,heaterStrip,skyAfter,dayTint,airMoist,rainFilm,sweeps};
function curveRain(t){
 const ease=T.MathUtils.smoothstep;
 return clamp(.058+.67*ease(t,80,471)+.272*ease(t,548,827)-.81*ease(t,1080,1398)-.185*ease(t,1380,1555)+.053*ease(t,1740,1800),0,1)
}

// Fine flakes, wind-driven curtains, frost on glass, snow settled on ledges.
// Distinct rise and fall curves leave a cold window after the wind dies away.
const squallTarget=new T.Vector4(0,0,0,0);
let snowFrac=0,snowOwner=null,hadSnow=false;
function moveSnow(t,dt,view){
 const v=squall.value,a=squallTarget,ease=T.MathUtils.smoothstep;
 const changed=snowOwner!==S;
 if(changed){snowOwner=S;snowFrac=0}
 if(view&&S.snowTime&&S.snowTime<1800&&!S.skyHold&&!document.hidden){
  snowFrac+=dt*10;
  if(snowFrac>=1){
   const mark=snowStage();S.snowTime=Math.min(1800,S.snowTime+Math.floor(snowFrac));snowFrac%=1;
   if(S.snowTime===1800){
    S.weatherWatch=false;activeSeconds=0;
    if(book.open&&bookTab==='window')renderBook('雪停了，天光又透进来了。',false,true)
   }
   if(snowStage()!==mark||S.snowTime===1800)saveRoad()
  }
 }
 const g=citySky?0:S.snowTime;
 if(S.event?.kind==='ice'&&!S.travel){
  a.set(.78,.46,.94,.81)
 }else if(!S.travel&&!S.event&&!S.wet&&g&&!tour.active){
  const first=ease(g,1,265),rise=ease(g,237,823),slack=ease(g,999,1494);
  a.set(.12+.207*first+.673*rise-.90*slack,
   .115*first+.885*ease(g,301,793)-.97*ease(g,1060,1410),
   .056+.944*ease(g,131,917)-.702*ease(g,1180,1730),
   .015+.97*ease(g,60,1221)-.11*ease(g,1520,1800));
 }else a.set(0,0,0,0);
 if(changed||S.travel||benchmark.active)v.copy(a);
 else if(hadSnow||a.x>0){
  const speed=S.event||S.wet?3.4:1.15;
  v.x=lerp(v.x,a.x,1-Math.exp(-dt*speed));
  v.y=lerp(v.y,a.y,1-Math.exp(-dt*speed*.91));
  v.z=lerp(v.z,a.z,1-Math.exp(-dt*(S.wet||S.event?speed:.44)));
  v.w=lerp(v.w,a.w,1-Math.exp(-dt*(S.wet||S.event?speed:.62)));
  if(!a.x&&v.lengthSq()<.000009)v.set(0,0,0,0)
 }
 hadSnow=v.lengthSq()>.000001
}

let tickRain=0,tickSun=0,priorSky='',lastBlade=null;
function currentWeather(){
 if(citySky)return citySky.name;
 return S.event?distress[S.event.kind][0]:rain?'雨 · '+rainNames[rainIndex(S.shower)]+'　4°C':S.snowTime?'雪 · '+snowNames[snowStage()]+'　−32°C':'暴雪　−32°C'
}
function resetRain(to=0){S.snowTime=0;S.wet=rain=true;S.weatherWatch=false;S.shower=to;S.skyHold=false}
animators.push((t,dt)=>{
 const view=!citySky&&!S.travel&&!S.event&&!tour.active&&!flight.active;
 moveSnow(t,dt,view); 
 if(view&&S.wet&&!S.skyHold){
  tickRain+=dt*10;
  if(tickRain>=1){const previous=S.shower;S.shower=(S.shower+Math.floor(tickRain))%1800;tickRain%=1;if(S.shower<previous&&S.weatherWatch){S.weatherWatch=false;saveRoad()}}
 }
 if(view&&S.sunRun&&!bedView()){
  tickSun+=dt*2;
  if(tickSun>=1){S.sunMin=(S.sunMin+Math.floor(tickSun))%1440;tickSun%=1}
 }
 let name=currentWeather();
 if(name!==priorSky){
  priorSky=name;
  if(!S.travel&&!tour.active){
   ui();
   if(book.open&&bookTab==='window'&&!S.event)refreshSky()
  }
 }
 const driving=typeof journey!=='undefined'&&journey.active;
 const f=1-Math.exp(-dt*1.46);
 const width=driving?.86:tour.active?.79:citySky?curveRain(480):S.event?1:S.wet?curveRain(S.shower):.76;
 downpour.value=lerp(downpour.value,width,f);
 const front=wet*downpour.value;
 const calm=wet*(1.-downpour.value);
 rainFilm.value=lerp(rainFilm.value,downpour.value,1-Math.exp(-dt*(rainFilm.value>width?.42:1.43)));
 clearing.value=lerp(clearing.value,view&&S.wet&&S.shower>=1150?1:0,1-Math.exp(-dt*.82));
 const trace=here().trace;
 skyAfter.value=lerp(skyAfter.value,view&&trace?({horde:1,ash:2,flood:3,storm:4,ice:5,infection:6,virus:7,radiation:8})[trace]:0,f);
 if(!terminal||$('pc').open)heaterStrip.value=lerp(heaterStrip.value,S.defog?1:0,1-Math.exp(-dt*(S.defog?.37:.267)));
 airMoist.value=lerp(airMoist.value,S.travel||tour.active||coveView.active||windowBlinds()?0:.39+.38*wet+.13*front+.21*squall.value.z+.19*+(S.event?.kind==='ice'),f);
 const angle=(citySky?.hour??(S.sunRun?S.sunMin/60:S.hour))*tau/24;
 const gold=Math.pow(Math.abs(Math.sin(angle)),17);
 dayTint.value.set(gold*(.77-.33*front),calm*clearing.value,!citySky&&S.sunRun?Math.cos(angle):0);
 if(driving){
  const a=journey.sweep||0,b=lastBlade??0;
  const lo=Math.min(a,b)-.036,hi=Math.max(a,b)+.036;
  for(let i=0;i<128;i++){
   const u=(i+.5)*1.89/128;
   // Preserve fractional decay, quantize only when uploading the texture.
   bladeFade[i]=u>lo&&u<hi?255:Math.max(0,bladeFade[i]-177*dt);
   bladeTrack[i]=Math.round(bladeFade[i])
  }
  lastBlade=a;sweepTex.needsUpdate=true
 }else if(lastBlade!==null){
  lastBlade=null;bladeTrack.fill(0);bladeFade.fill(0);sweepTex.needsUpdate=true
 }
})
