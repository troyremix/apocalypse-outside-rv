const paneLayer={value:new T.Vector2()}; // insulated glass, amber lamp
const tm={value:0},climate={value:0},watt={value:1},readingSpill={value:1};
 const deckSeal={value:0},baySeal={value:0},craftSeal={value:0},brassHeat={value:0},paneAlert={value:new T.Vector4()},paneSoot={value:new T.Vector4()};
 const pall={value:new T.Vector3()};
 const horizon={pall,night:{value:dusk()},surge:{value:0},arc:{value:0},rime:{value:0},cinder:{value:0},port:{value:0},dam:{value:0},swarm:{value:0},tide:{value:0},blow:{value:0}};
 function skyFlash(){return horizon.arc.value}
 function skyNight(){return horizon.night.value}
 const skyParams=`uniform vec3 pall; uniform float night,surge,arc,rime,cinder,port,dam,swarm,tide,blow;
 float wh(vec2 v){vec3 p=fract(vec3(v.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float wn(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1.,0.)),f.x),mix(wh(i+vec2(0.,1.)),wh(i+1.),f.x),f.y);}
 vec3 noct(vec3 color){return mix(color,color*vec3(.044,.073,.127)+vec3(.001,.002,.004),night);}
 `;
 const geomV=`varying vec3 wp;varying vec2 v;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
 const gale={value:.3},windClock={value:0},tapWindow={value:new T.Vector4(0,0,0,-1)},hitMode={value:0};
 const hazardWeight={value:0};
 // A slow, irregular train of fronts. Keep this separate from the journey,
 // particle RNG and story clocks. The wall hits the right end of the RV first.
 const shelterFront={value:new T.Vector4(0,1,0,0)};
 const shelterWeather={
  gust:0,sweep:1,force:0,phase:.082,cycle:0,period:12.8,
  step(dt,kind){
   const e=T.MathUtils.smoothstep;
   this.phase+=dt/this.period;
   if(this.phase>=1){
    this.phase-=1;this.cycle++;
    this.period=13.8+2.55*Math.sin(this.cycle*2.4)-1.3*Math.sin(this.cycle*.92);
   }
   const x=this.phase;
   this.gust=e(x,.018,.19)*(1-e(x,.215,.478))*(.88+.12*Math.cos(this.cycle*1.87));
   this.sweep=1-2*e(x,.075,.334);
   const snow=kind?0:S.snowTime?squall.value.x:.56;
   const force=kind?forceMap[kind]||0:lerp(snow,downpour.value,wet);
   this.force=lerp(this.force,S.travel||flight.active?0:force,1-Math.exp(-dt*3.8));
   const crest=this.gust*this.force;
   const cold=!kind&&!S.wet&&!S.snowTime&&!S.travel?(1-wet):0;
   shelterFront.value.set(crest,this.sweep,this.force,lerp(shelterFront.value.w,cold,1-Math.exp(-dt*2.8)));
  }
 };
 const forceMap={infection:.55,virus:.18,radiation:.93,ice:1,storm:1,ash:.61,horde:.72,flood:.81};
 function gustForce(){return gale.value}
 let phaseWind=0;
const passWear={value:new T.Vector4()},quaySalt={value:0};
let portAge=dayPlanMod.pier.harbour(0);
animators.push(()=>{
 const day=S.site===1&&!S.detour&&!S.travel&&!tour.active&&!citySky?S.day:0;
 if(portAge.day===day)return;
 portAge=dayPlanMod.pier.harbour(day);quaySalt.value=portAge.rust
});
let firAge=dayPlanMod.alpine.valley(0);
const sluiceIce={value:new T.Vector4(0,0,0,0)},firSnow={value:0};
animators.push(()=>{
 const day=S.site===2&&!S.detour&&!S.travel&&!tour.active&&!citySky?S.day:0;
 if(firAge.day===day)return;
 firAge=dayPlanMod.alpine.valley(day);sluiceIce.value.fromArray(firAge.gates);firSnow.value=firAge.ridge
});
let lastPassDay=-1;
animators.push(()=>{
 const day=S.site===0&&!S.detour&&!S.travel&&!tour.active&&!citySky?S.day:0;
 if(day===lastPassDay)return;
 lastPassDay=day;
 const {snow,outage,road,hotel}=dayPlanMod.passWinter(day);
 passWear.value.set(snow,outage,road,hotel)
});
 const waveHit={deckSeal,brassHeat,paneAlert,paneSoot,...climateFx,...horizon,gale,time:tm,windClock,tapWindow,hitMode,rain:climate,pressure:hazardWeight,shelterFront};
 animators.push((time,dt)=>{
  hazardWeight.value=lerp(hazardWeight.value,S.event?forceMap[S.event.kind]:.79*squall.value.x+wet*(.061+.67*downpour.value*downpour.value)+.088,1.-Math.exp(-dt*1.5));
  const hazard=S.event?.kind;
  shelterWeather.step(dt,hazard);
  const wash=1.-Math.exp(-dt*1.35);
  const air=pall.value;
  air.x=lerp(air.x,+(hazard==='infection'),wash);
  air.y=lerp(air.y,+(hazard==='virus'),wash);
  air.z=lerp(air.z,+(hazard==='radiation'),wash);
  const u=Math.max(0,Math.sin(.562*time+.61)+.36*Math.sin(1.134*time+2.21)+.13*Math.cos(time*2.3));
  const front=clamp(.5+.5*Math.sin(.26*time+4.69),0,1);
  gale.value=clamp(.13+.37*hazardWeight.value+(.16+.23*hazardWeight.value)*u+.083*front+.073*Math.sin(time*2.49),0,1);
  gale.value=clamp(gale.value+.48*shelterFront.value.x+.095*shelterFront.value.w,0,1);
  windClock.value+=dt*(.27+gale.value*1.24+hazardWeight.value*.79);
  const a=typeof glassImpact==='function'?glassImpact():null;
  if(a&&a.serial!==phaseWind){
   phaseWind=a.serial;tapWindow.value.set(a.x,a.y,a.z,time);hitMode.value=a.kind==='horde'?1:a.kind==='flood'?2:0
  }
  if(!a?.kind)hitMode.value=0;
 });
 const worldRT=new T.WebGLRenderTarget(64,64,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true});
 const surfacePx={value:new T.Vector2(1,1)};
 const realGlass={value:1};
 const worldEdge={value:0};
 const environmentCode=skyParams+`
  uniform vec4 shelterFront;
  uniform vec4 squall;uniform float rain,time,gale,windClock,pressure,downpour,clearing,heaterStrip,skyAfter,airMoist,rainFilm;uniform vec3 dayTint;uniform sampler2D sweeps;
  float fbw(vec2 q){return wn(q)*.515+wn(q*2.01+12.13)*.273+wn(q*4.61+137.)*.132+wn(q*9.33)*.08;}
  float sat(float a){return clamp(a,0.,1.);}
  vec3 ambientFog(){return noct(mix(mix(vec3(.59,.68,.78),vec3(.124,.16,.18),rain),vec3(.28,.136,.064),cinder)) + vec3(.11,.146,.185)*arc;}
 `;
 let layAge=dayPlanMod.roadside.conditions(0,0);
 const layState={value:new T.Vector4()},layAtlas={value:stopMaps[0]};
 animators.push(()=>{
  const stop=lay(),id=stop&&!S.travel&&!tour.active&&!citySky?S.detour:0,day=id?S.day:0;
  if(id!==layAge.id||day!==layAge.day)layAge=dayPlanMod.roadside.conditions(id,day);
  if(stop){layState.value.set(1,S.detour%2,stop.sky,[1.82,1.26,1.68,1.31,1.71,1.73,1.87,1.52][S.detour-1]);layAtlas.value=stopMaps[(S.detour-1)>>1]}
  else layState.value.x=0
 });
 const exterior=new T.ShaderMaterial({side:T.BackSide,uniforms:{...waveHit,layState,layAtlas,forest:{value:forest},a:{value:citySnow},b:{value:cityRain},harbor:{value:bayPlates},fir:{value:firPlates},soot:{value:ashPlates}},vertexShader:geomV,
 fragmentShader:environmentCode+`varying vec3 wp;uniform sampler2D a,b,forest,harbor,fir,soot,layAtlas;uniform vec4 layState;
 float pointGlow(vec2 at,vec2 source,float size){
  vec2 d=(at-source)*vec2(2.75,1.)/size;
  float x=dot(d,d);return exp(-x)+.06*exp(-x*.032);
 }
 vec3 both(sampler2D plate, vec2 uv){
   vec2 uv0=vec2(uv.x,.5*clamp(uv.y,.012,.988));
   return mix(texture2D(plate,uv0+vec2(0.,.5)).rgb,texture2D(plate,uv0).rgb,rain);
 }
 void main(){
  vec3 d=normalize(wp-vec3(0.,1.32,0.));float az=atan(d.x,-d.z),alt=asin(d.y);
  vec2 st=vec2(.502+az/2.655,.563+alt*1.114);
  st.y-=.175*port+.065*dam;
  if(layState.x>.5)st.y=layState.z+alt*1.091;
  vec2 s=clamp(st,.003,.997);
  vec3 c;
  if(layState.x>.5)c=texture2D(layAtlas,vec2(s.x,(.009+.982*s.y+layState.y)*.5)).rgb*layState.w;
  else if(port>.5)c=both(harbor,s)*mix(1.56,1.8,rain);
  else if(dam>.5)c=both(fir,s)*mix(1.81,1.92,rain);
  else c=mix(texture2D(a,s).rgb*1.81,texture2D(b,s).rgb*1.71,rain);
  vec3 top=mix(vec3(.14,.183,.237),vec3(.039,.058,.078),rain);
  float pu=clamp((mod(az,6.283185)-.88)/4.523,.002,.998);
  float qy=.55+alt*1.03;
  vec3 tree=both(forest,vec2(pu,qy))*mix(1.35,1.65,rain);
  float ridge=.984+.171*smoothstep(-.16,.34,alt)+.016*sin(alt*36.)+.004*sin(alt*93.);
  float woods=smoothstep(ridge-.084,ridge+.13,abs(az));
  float sy=mix(st.y,qy,woods);
  c=mix(c,tree,woods);
  vec2 wind=vec2(az*3.7+windClock*.184,alt*8.);
  float haze=fbw(wind);
  c=mix(c,top*(.42+1.26*haze),smoothstep(.925,1.016,sy));
  c=mix(c,mix(vec3(.46,.53,.6),vec3(.062,.071,.081),rain)*(.68+haze),1.-smoothstep(-.01,.154,sy));
  float city=(1.-layState.x)*(1.-port-dam)*(1.-woods);
  float afterglow=dayTint.y*exp(-abs(.11-alt)*7.)*smoothstep(.24,.62,haze);
  float shadowFront=smoothstep(.64,1.,downpour);
  c*=1.+rain*(.25*(1.-downpour)-.31*shadowFront);
  c+=rain*afterglow*vec3(.108,.085,.051);
  c+=dayTint.x*vec3(.143,.068,.025)*exp(-abs(alt)*5.);
  c+=rain*vec3(.025,.037,.047)*haze*(1.-downpour);
  if(alt>.01)c*=1.-rain*.24*shadowFront*smoothstep(.05,.36,alt);
  float band=exp(-abs(alt+.04)*5.)*(.42+haze);
  float scud=fbw(vec2(wind.x*.79,wind.y*1.22)+haze*.8);
  float m=smoothstep(.18,.74,scud);
  c*=1.-(.08+.13*pressure)*m;
  // Ragged, backlit base of the shelf. The leading edge travels ahead of
  // the squall at the glass. Leave the low horizon open in its wake.
  float mass=shelterFront.z*(1.-max(cinder,pall.z));
  if(mass>.005){
   float wedge=az-.94*shelterFront.y;
   float push=shelterFront.x*exp(-1.3*(wedge+.47)*(wedge+.47));
   float under=alt-.122+.08*push+.082*sin(az*2.6+windClock*.049)
      +.136*(haze-.5)+.067*(scud-.5);
   float shelf=smoothstep(-.072,.14,under);
   float edge=exp(-abs(under+.054)*14.)*(1.-shelf);
   float stain=wn(wind*vec2(4.2,2.6)+scud*2.2);
   vec3 shadow=mix(vec3(.105,.155,.201),vec3(.021,.043,.064),rain);
   c*=vec3(1.)-vec3(.47,.389,.29)*mass*(1.-.79*rain);
   c=mix(c,c*vec3(.43,.535,.66)*(.54+.51*scud)+shadow*(.18+.27*stain),
    clamp((mass*.88+push*.52)*shelf,0.,.94));
   c+=vec3(.17,.19,.203)*mass*edge*(.36+.78*scud)*(1.-.91*rain);
   c*=1.-push*(.32+.24*stain);
  }
  c=mix(c,c*vec3(.45,.59,.74)+vec3(.024,.042,.056)*scud,swarm*.92);
  c=mix(c,c*vec3(.32,.5,.63)+vec3(.258,.364,.467)*(.42+.86*haze),rime*.69);
  float curtain=fbw(vec2(az*3.65+windClock*.36-alt*4.,alt*1.44));
  c=mix(c,mix(vec3(.5,.58,.63),vec3(.19,.234,.26),rain),(.11+.24*gale)*smoothstep(.34,.84,curtain)*exp(-abs(alt+.13)*3.9));
  if(surge>.002){
   float h=sat((alt+.137)*2.54);
   float cx=az+.145+.056*sin(.43*time+1.12)+.063*sin(h*3.8-.46)+.025*sin(h*7.5+time*.63);
   float radius=.033+.079*h+.286*h*h;
   float curl=cx/radius;
   float fan=fbw(vec2(curl*1.63+4.*time+h*4.41,alt*53.+sin(time*.62+curl*2.)))+.27*wn(vec2(curl*3.+time*7.,alt*165.-time));
   float body=1.-smoothstep(.58+fan*.21,1.09+.39*fan,abs(curl+.19*(haze-.5)));
   float core=smoothstep(-.181,-.064,alt)*(1.-smoothstep(.27,.51,alt));
   float sand=exp(-abs(alt+.111)*17.8)*exp(-abs(cx)*6.4)*(.48+scud);
   float sh=smoothstep(-.038,.42,alt+.11*(haze-.5));
   vec3 shelf=mix(c*vec3(.34,.424,.576)+vec3(.0,.004,.008),top*vec3(.12,.22,.34)*(.8+scud*1.4),sh*.84);
   float diffuse=exp(-3.5*abs(cx-.03)-4.8*abs(alt-.098));
   shelf+=vec3(.018,.024,.033)*scud+vec3(.225,.26,.297)*diffuse*(.53+.89*scud);
   float swirl=fbw(vec2(3.49*curl+alt*13.+time*2.5,alt*31.-time*1.46));
   float umbra=sat(.45*fan+.47*swirl+.23*curl-.23);
   vec3 cyclone=mix(vec3(.003,.007,.011),vec3(.085,.113,.152),umbra*umbra);
   shelf=mix(shelf,cyclone*.95,core*.4*swirl*exp(-abs(.8-abs(curl))*1.3));
   shelf=mix(shelf,cyclone,body*core);
   shelf=mix(shelf,vec3(.104,.13,.16)*(.43+scud),min(.91,sand));
   c=mix(c,shelf,surge);
  }
  vec3 duskGlow=vec3(.47,.211,.105)*band;
  c+=night*(1.-night)*duskGlow*.95;
  vec3 ember=vec3(.6,.187,.057);
  float front=exp(-abs(alt+.014+haze*.11)*7.)*smoothstep(.17,.84,scud);
  vec3 furnace=vec3(0.);
  if(cinder>.001){
   vec2 su=vec2(st.x,st.y-.021*port-.036*(1.-port-dam));
   float flow=fbw(vec2(az*28.+time*.46,alt*19.-time*.43));
   float heat=fbw(vec2(az*23.+time*.8,alt*52.-time*1.4));
   vec2 warping=vec2(flow-.5,heat-.5)*(.002+.012*smoothstep(.52,.95,su.y));
   vec2 uv=clamp(su+warping,.012,.988);uv.y=(uv.y+2.-port-2.*dam)/3.;
   vec3 sootMap=texture2D(soot,uv).rgb;
   float fire=smoothstep(.042,.36,sootMap.r-sootMap.b*1.46);
   furnace=sootMap*fire*(.74+1.42*heat+.16*sin(33.*az+7.12*time))*(1.-woods);
   vec3 base=mix(sootMap*1.34,c*vec3(.217,.125,.11)+vec3(.011,.008,.009),woods);
   base=mix(base,vec3(.032,.03,.032)*(.4+scud),smoothstep(.93,1.05,su.y));
   base=mix(base,vec3(.078,.057,.05)*(.4+scud),1.-smoothstep(-.01,.125,su.y));
   c=mix(c,base+ember*(.042*scud+front*.144),cinder);
  }
  float glow=smoothstep(.06,.6,fbw(wind*vec2(.87,1.64)));
  // The low lights follow the haze. Each front arrives at a different speed.
  if(pall.x>.002){
   float roadmist=exp(-abs(alt+.018)*5.);
   vec2 corridor=vec2(az*.7,alt)*vec2(4.,6.);
   float fog=.13+.52*roadmist*scud;
   c=mix(c,vec3(.064,.087,.112)+.043*scud,pall.x*fog);
   c*=1.-pall.x*vec3(.56,.42,.38);
   float sw=cos(time*.72+.31*sin(time*.47));
   float glowL=exp(-2.58*length(corridor-vec2(.64,.09)));
   float glowR=exp(-2.69*length(corridor-vec2(.93,.04)));
   float beam=exp(-16.*abs(az-.177-alt*sw*2.48))*smoothstep(-.03,.14,alt)*exp(-alt*2.);
   c+=pall.x*(glowL*vec3(.31,.032,.013)*(.55+.45*sw)+glowR*vec3(.029,.115,.244)*(.58-.42*sw)+beam*vec3(.179,.215,.245)*scud);
  }
  if(pall.y>.002){
   float shroud=fbw(vec2(az*3.-time*.081,alt*11.-.34*haze));
   float slope=smoothstep(-.155,.16,.034-alt+.16*shroud+.08*sin(az*7.+time*.38));
   vec3 iceMist=vec3(.395,.466,.486)*(.52+.29*shroud+.24*haze);
   c=mix(c*mix(vec3(1.),vec3(.56,.79,.82),pall.y),iceMist,pall.y*clamp(.39+.29*shroud+.30*slope,0.,.941));
   float moon=length(vec2(az+.5,alt-.23));
   c+=pall.y*vec3(.37,.36,.335)*(.25*exp(-moon*5.4)+.54*(1.-smoothstep(.023,.028,moon)))*(1.-shroud);
  }
  if(pall.z>.002){
   float gustLayer=fbw(vec2(az*2.95+time*.131,alt*9.)+scud*1.29);
   float wall=smoothstep(.061,.614,.39-alt+.41*gustLayer+.18*sin(time*.32-az*1.49));
   float lum=dot(c,vec3(.25,.67,.08));
   vec3 dust=vec3(.292,.191,.096)*(.84*gustLayer+.53*haze+.12);
   vec3 air=mix(vec3(.83,.608,.364)*lum,dust,.36+.534*wall);
   float solar=length(vec2(az-.28,alt-.164));
   float halo=.234*exp(-solar*7.)+1.09*(1.-smoothstep(.029,.036,solar));
   air+=vec3(1.,.671,.372)*halo*(1.11-gustLayer);
   c=mix(c,air,pall.z);
  }
  c=noct(c)+night*(vec3(.006,.009,.016)*(.37+rain)*scud+.155*cinder*ember*front)+cinder*furnace;
  c+=night*(pall.x*vec3(.054,.022,.027)*haze+pall.y*vec3(.042,.065,.086)*scud+pall.z*vec3(.061,.03,.006)*glow);
  c+=arc*(vec3(.06,.094,.153)+vec3(.38,.52,.71)*glow*smoothstep(-.21,.33,alt)*exp(-abs(az-.22)));
  if(city>.001){
   float halo=pointGlow(st,vec2(.6483,.866),.0044);
   c+=city*halo*vec3(1.49,.084,.016)*pow(max(0.,sin(time*2.)),4.);
   float signs=pointGlow(st,vec2(.202,.675),.0035)+pointGlow(st,vec2(.171,.56),.0031)+pointGlow(st,vec2(.822,.5),.004)+pointGlow(st,vec2(.401,.44),.0027)+pointGlow(st,vec2(.232,.35),.0046);
   c+=signs*vec3(.92,.448,.132)*city*(.21+night*.79)*(.78+.2*sin(time));
  }
  gl_FragColor=vec4(c,1.);
 }`});
 const sky=mesh(far,new T.SphereGeometry(82,128,76),exterior,0,0,0);sky.castShadow=false;
 const ground=new T.ShaderMaterial({uniforms:{...horizon,wet:climate,time:tm,gale},vertexShader:geomV,fragmentShader:skyParams+`
  varying vec3 wp;uniform float wet,time,gale;
  float hash(vec2 p){return fract(sin(dot(p,vec2(137.53,59.21)))*41317.1);}
  float noise(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  float ripple(vec2 p,float t){
   vec2 id=floor(p),f=fract(p)-.5;
   float h=hash(id),age=fract(t*.72+h);
   float d=length(f-(vec2(hash(id+7.1),hash(id+13.7))-.5)*.45);
   float ring=sin((d-age*.55)*34.)*exp(-d*7.5)*(1.-age)*smoothstep(0.,.08,age);
   return ring;
  }
  void main(){
   vec2 p=wp.xz;
   float n=noise(p*1.8)*.29+noise(p*14.)*.09+noise(p*73.)*.09;
   float m=smoothstep(.0,1.,n+.1);
   float road=smoothstep(3.,3.2,p.y)*(1.-smoothstep(8.,8.21,p.y));
   float line=1.-smoothstep(.064,.073,abs(p.y-5.4));line*=step(.52,fract(p.x*.23));
   // Wind-sculpted snowdrifts + subtle crystalline micro-glint
   float drift=noise(p*vec2(.38,1.15))*.65+noise(p*vec2(1.4,3.1))*.35;
   vec3 cold=mix(vec3(.52,.58,.66),vec3(.76,.80,.85),drift)*(.72+m*.58)-vec3(.24*road);
   float glint=step(.984,hash(floor(p*34.)+floor(cameraPosition.xz*3.)))*(1.-wet)*(.35+.65*night);
   cold+=vec3(.75,.85,1.)*glint*.42;
   // Wet asphalt with organic puddles, raindrop ripples & Fresnel lamp reflections
   float puddleN=noise(p*vec2(.32,.52)+3.7)*.62+noise(p*vec2(1.1,1.6))*.38;
   float puddle=smoothstep(.45,.66,puddleN)*(0.35+0.65*road)*wet;
   float rip=(ripple(p*1.75,time)+.65*ripple(p*2.85+5.3,time*1.22))*puddle;
   vec3 hot=vec3(.048,.055,.058)*(.56+m*1.12)-vec3(.018*road);
   hot*=1.-.38*puddle;
   vec3 V=normalize(cameraPosition-wp);
   float fres=pow(1.-clamp(V.y+rip*.14,.04,1.),3.2);
   // Sky & dusk mirror in wet puddles
   vec3 skyRef=mix(vec3(.20,.27,.34),vec3(.035,.052,.078),night)+vec3(.16,.09,.04)*night*(1.-night);
   // Elongated warm amber reflection streaks from roadside streetlamps & RV windows (post-noct so night puddles gleam!)
   float lampStreak=0.;
   for(int i=0;i<4;i++){
    float lx=-12.+float(i)*6.;
    float dx=(p.x-lx)+rip*.52;
    float dz=max(0.,9.42-p.y);
    lampStreak+=exp(-dx*dx*(.32+.14*dz))*exp(-dz*.095);
   }
   float hutRef=exp(-pow((p.x+2.4)*.32,2.))*exp(-max(0.,13.-p.y)*.16)*(.4+.6*night);
   float cabinSpill=exp(-pow((p.x-.3)*.22,2.))*exp(-abs(p.y-2.4)*.34)*(.35+.65*night);
   vec3 wetNightRef=skyRef*fres*(.22+.58*puddle)+(vec3(1.,.66,.28)*(lampStreak*.55+hutRef*.45)+vec3(1.,.78,.46)*cabinSpill*.42)*(.24+.86*puddle)*(.42+.58*fres);
   vec3 t=mix(cold,hot,wet)+line*vec3(.1,.09,.082)*(1.-.55*puddle);
   gl_FragColor=vec4(noct(t*mix(vec3(1.),vec3(.24,.18,.15),cinder))+wetNightRef*wet*(1.-.4*cinder)+arc*vec3(.13,.19,.25)*(1.+1.5*puddle),1.);
  }`});
 surface(far,0,-1.05,4.82,44,15.4,ground,0,-Q);
 const vergeMat=ground.clone();
 vergeMat.transparent=true;vergeMat.depthWrite=false;vergeMat.uniforms=ground.uniforms;
 vergeMat.fragmentShader=ground.fragmentShader.replace(',1.);',',(.9-.10*wet)*(1.-smoothstep(9.,16.,abs(p.x)))*(1.-smoothstep(7.1,15.,abs(p.y))));');
 const verge=surface(far,0,-1.15,-8.82,32,12.2,vergeMat,0,-Q);
 animators.push(()=>{verge.visible=!!S.detour&&S.detour!==1&&S.detour!==5});
 const outsideMetal=mat(0x696762,{metalness:.48,roughness:.56});
 for(let i=-16;i<=16;i+=2){
  box(far,i,-.64,-2.72,.07,.83,.07,outsideMetal);box(far,i,-.64,8.65,.07,.83,.07,outsideMetal)
 }
 for(let j of [-2.72,8.65]){
  box(far,0,-.35,j,34,.184,.059,outsideMetal);
  box(far,0,-.29,j,34,.032,.09,nickel)
 }
 // Each span terminates at both insulators. The centre span crosses the
 // lay-by, twice the length of the two outer spans.
 const grid=group(far),poles=[-12,-6,6,12],wire=mat(0x4e5050,{roughness:.78});
 for(const [i,x] of poles.entries()){
  const next=poles[i+1],y=6.31;
  cyl(grid,x,2.776,9.42,.092,7.95,iron,.055,12);
  box(grid,x,y,9.42,.099,.098,2.58,iron);
  for(const s of [-1,1])rod(grid,[x,y-.64,9.42],[x,y-.027,9.42+s*.89],.025,outsideMetal,8);
  for(const dz of [-.99,-.38,.48,1.04]){
   const z=9.42+dz;
   cyl(grid,x,y+.143,z,.048,.196,iron,.048,10);
   for(const dy of [.119,.177])cyl(grid,x,y+dy,z,.078,.027,outsideMetal,.06,10);
   if(next!==undefined)tube(grid,[[x,y+.24,z],[(x+next)/2,y+.24-.038*(next-x),z],[next,y+.24,z]],.009,wire,18)
  }
 }
 batch(grid);
 // Roadside markers and a narrow, unlit service road outside the cab.
 const marker=group(far,-7.8,-1,1.57,1.74);
 cyl(marker,0,1.3,0,.027,2.66,nickel);box(marker,0,2.45,0,1.33,.69,.07,iron,.035);
 const trailSigns=[['K  07','NORTH PASS   /   1.4 KM'],['P  09','PIER NINE   /   0.3 KM'],['H  03','FIR RIDGE   /   2.1 KM']].map(([n,t])=>label(n,'#333d37','#e6e0c9',t));
 const trailHead=surface(marker,0,2.45,.036,1.29,.648,trailSigns[S.site]);
 animators.push(()=>{trailHead.material=trailSigns[S.site]});
 // Snow, ash and drifting dust retain their own slow point trajectories.
 {
  const geom=new T.BufferGeometry(),n=9350,data=new Float32Array(n*3);
  for(let i=0;i<n;i++){let x=(rng()-.5)*33,y=rng()*12,z=(rng()-.5)*21;
   if(Math.abs(z)<2.04&&Math.abs(x)<5.8)z=Math.sign(z)*2.12;
   data.set([x,y,z],i*3)
  }
  geom.setAttribute('position',new T.BufferAttribute(data,3));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...horizon,time:tm,rain:climate,gale,windClock,deckSeal,baySeal,craftSeal,squall},vertexShader:skyParams+`
  uniform vec4 squall;uniform float time,rain,gale,windClock,deckSeal,baySeal,craftSeal;varying float a;
  varying vec3 tint;
  void main(){
   vec3 p=position;
   float pct=fract(p.z*37.);
   float t=time*(1.+pct*.43)*(1.-.73*pall.y-.76*pall.z);
   vec3 q=p;
   q.x=mod(p.x+16.5-windClock*(2.82+pct*1.26)-blow*(.9+.56*pct)+sin(time+p.z)*.5,33.)-16.5;
   q.x-=1.9*pall.z*sin(p.z*12.+time*1.43);
   q.y=mod(p.y-t*1.95+(.39+.59*gale)*sin(time*1.82+p.z*127.),12.)-4.;
   q.x+=cinder*.26*sin(time*2.+p.z);
   float nearCar=max(step(abs(q.z),1.989)*step(abs(q.x),5.81),step(-4.29,q.x)*step(q.x,-.64)*step(1.72,q.z)*step(q.z,1.72+3.19*deckSeal));
   nearCar=max(nearCar,baySeal*step(2.37,q.y)*step(abs(q.x-.90),1.56)*step(abs(q.z-2.8),1.47));
   nearCar=max(nearCar,craftSeal*step(2.37,q.y)*step(abs(q.x-.50),1.97)*step(abs(q.z+2.75),1.42));
   vec4 view=modelViewMatrix*vec4(q,1.);
   gl_Position=projectionMatrix*view;
   gl_PointSize=clamp((9.+pct*10.)*(1.+.86*swarm+.51*rime)/(-view.z),1.,8.);
   a=(1.-nearCar)*(1.-rain)*.57*(1.-smoothstep(1.,16.,length(q-cameraPosition)))*(.48+pct*.69)*(.58+gale*.87);
   a*=1.+surge*.27+rime*.48+swarm*.34; a*=1.-.90*squall.x;
   tint=vec3(.98,.985,1.)*(1.-night*.72+arc*.4);
   tint=mix(tint,mix(vec3(.032,.023,.015),vec3(2.24,.615,.093),step(.861,pct)),cinder);
   a*=1.-.76*pall.y;
   tint=mix(tint,mix(vec3(.053,.035,.019),vec3(.559,.48,.317),step(.83,pct))*(1.-night*.69),pall.z);
   if(nearCar>.5)gl_Position=vec4(4.,4.,4.,1.);
  }`,fragmentShader:'varying float a;varying vec3 tint;void main(){gl_FragColor=vec4(tint,a*(1.-smoothstep(.17,.5,length(gl_PointCoord-.5))));}'});
  const o=new T.Points(geom,m);o.frustumCulled=false;o.renderOrder=1;far.add(o);
  animators.push(()=>{o.visible=climate.value<.999})
 }
 // Each rain streak has one moving centre. Wrapping, hull exclusion and
 // distance fading happen before the shutter projects the entire streak.
 {
  const geom=new T.InstancedBufferGeometry(),n=9600;
  const origins=new Float32Array(n*3),seeds=new Float32Array(n*4);
  let state=292107;
  const sample=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<n;i++){
   const x=(rng()-.5)*33,y=rng()*9.35,z=(rng()-.5)*21;
   // Redistribute the seeds that used to form a solid sheet at the window.
   const depth=Math.abs(z)<2.04&&Math.abs(x)<5.8?Math.sign(z)*(3.1+Math.abs(z)*2.85):z;
   origins.set([x,y,depth],i*3);
   seeds.set([sample(),sample(),sample(),sample()],i*4)
  }
  geom.setIndex([0,1,2,0,2,3]);
  geom.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  geom.setAttribute('startAt',new T.InstancedBufferAttribute(origins,3));
  geom.setAttribute('rainSeed',new T.InstancedBufferAttribute(seeds,4));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...horizon,time:tm,rain:climate,gale,windClock,downpour,deckSeal,baySeal,craftSeal,pressure:hazardWeight,surfacePx},
   vertexShader:skyParams+`
   attribute vec3 startAt;attribute vec4 rainSeed;
   uniform float time,rain,gale,windClock,downpour,deckSeal,baySeal,craftSeal,pressure;
   uniform vec2 surfacePx;
   varying vec2 profile;varying vec4 colour;
   void main(){
    float mass=rainSeed.x,air=.69+.48*rainSeed.y+.16*(1.-mass);
    float drop=5.9+mass*4.4+.9*rainSeed.z;
    float phase=startAt.z*.93+time*1.39;
    vec3 q=startAt;
    q.x=mod(q.x+16.5-(windClock*2.46+blow*.76)*air+.33*sin(phase),33.)-16.5;
    q.y=mod(q.y-time*drop,9.35)-1.6;
    q.z+=.31*cos(phase*.78);
    // Derivatives of windClock and the front's drift in hazards.js.
    float drift=2.46*(.27+gale*1.24+pressure*.79)+.76*(surge*10.1+rime*4.6+cinder*1.52)*(.87+.17*sin(time*.94));
    vec3 velocity=vec3(-drift*air+.459*cos(phase),-drop,-.336*sin(phase*.78));
    float shutter=.0086+.0127*rainSeed.z;
    vec2 pad=abs(velocity.xz)*(.5*shutter)+.046;
    float hull=max(abs(q.x)-5.81-pad.x,abs(q.z)-1.99-pad.y);
    float deck=max(max(-4.29-q.x,q.x+.64)-pad.x,max(1.72-q.z,q.z-1.72-3.19*deckSeal)-pad.y);
    float clearance=min(hull,deck);
    if(baySeal>.5&&q.y>2.33)clearance=min(clearance,max(abs(q.x-.90)-1.56-pad.x,abs(q.z-2.8)-1.47-pad.y));
    if(craftSeal>.5&&q.y>2.33)clearance=min(clearance,max(abs(q.x-.50)-1.97-pad.x,abs(q.z+2.75)-1.42-pad.y));
    vec4 c=projectionMatrix*modelViewMatrix*vec4(q,1.);
    float distanceToEye=length(q-cameraPosition);
    if(clearance<0.||c.w<.26||distanceToEye>15.4||rainSeed.w>downpour+.33){
     gl_Position=vec4(2.,2.,2.,1.);colour=vec4(0.);profile=vec2(0.);return;
    }
    // Project the motion tangent, including motion towards the viewer.
    vec4 v=projectionMatrix*modelViewMatrix*vec4(velocity,0.);
    vec2 axis=(v.xy-c.xy*(v.w/c.w))*surfacePx*(.5/c.w);
    float speed=length(axis);
    axis/=max(.01,speed);
    float blur=1.-smoothstep(1.2,5.,distanceToEye);
    float span=speed*shutter,cap=.085*surfacePx.y;
    span*=inversesqrt(1.+(span/cap)*(span/cap));
    float radius=(.86+.59*mass+blur*(.84+rainSeed.z))*clamp(surfacePx.y/920.,.86,1.44);
    vec2 offset=axis*(position.y*span*.5)+vec2(axis.y,-axis.x)*position.x*radius;
    gl_Position=c;gl_Position.xy+=offset*2.*c.w/surfacePx;
    profile=position.xy;
    float sheet=.5+.5*sin(.87*q.x+.53*q.z+windClock*1.97+blow*.52);
    float load=.09+.91*downpour+(.38*sheet-.17)*(.31+.69*downpour);
    float a=rain*(1.-smoothstep(load-.12,load+.12,rainSeed.w));
    a*=smoothstep(0.,.51,clearance)*smoothstep(.55,1.4,distanceToEye)*(1.-smoothstep(6.7,15.4,distanceToEye));
    a*=smoothstep(-1.57,-1.09,q.y)*(1.-smoothstep(6.75,7.71,q.y));
    a*=(.144+.116*mass)*(.64+.36*downpour)*(.76+.42*gale+.18*surge)*(.65+.55*sheet)*(1.-.59*blur);
    vec3 tint=mix(vec3(.43,.495,.554),vec3(.63,.68,.704),rainSeed.y)*(1.-night*.76+arc*.37);
    colour=vec4(tint,a);
   }`,
   fragmentShader:`
   varying vec2 profile;varying vec4 colour;
   void main(){
    float along=.5+.5*profile.y;
    float body=1.-smoothstep(.014,1.,abs(profile.x));
    float ends=smoothstep(.0,.57,along)*(1.-smoothstep(.77,1.,along));
    gl_FragColor=vec4(colour.rgb,colour.a*body*ends*(.61+.39*along));
   }`});
  const o=new T.Mesh(geom,m);o.frustumCulled=false;o.renderOrder=1;far.add(o);
  animators.push(()=>{geom.instanceCount=climate.value>.001?(high?n:4608):0})
 }
 const cubeRT=new T.WebGLCubeRenderTarget(384,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),reflectCam=new T.CubeCamera(.04,22,cubeRT);
 reflectCam.position.set(.1,1.4,-1.41);
// One atlas of branched ice shared by every pane. Ice grows along existing
// axes before its finer needles become visible. Crystal density, arrival and
// facet response are stored premultiplied to keep the time field mip safe.
// Its private seed never changes world layout or the order of cards.
const iceVeins=(()=>{
 const w=2304,h=768,ink=new Uint8Array(w*h*4);
 let state=76421;
 const sample=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 function needle(x,y,a,length,radius,energy,birth,age,bend,order){
  const spread=.49+sample()*.61,lean=.21+sample()*.86,hand=sample()>.5?1:-1;
  const step=order===0?5.8:order===1?2.8:2.7;
  let cut=step*(.19+sample()*.87),side=hand;
  for(let i=0;i<length;i+=.81){
   const t=i/length,l=1-t;
   const dx=Math.cos(a),dy=Math.sin(a);
   const arrival=Math.min(.994,birth+age*t);
   const rad=radius*(1.-.68*t),thickness=(rad+.57)*(rad+.57);
   const light=.19+.81*(.5+.5*Math.cos(2*a+.48));
   const deposit=energy*(.51+.49*sample())*(.5+.5*l);
   for(let v=Math.max(0,Math.ceil(y-rad-.57));v<=Math.min(h-1,y+rad+.57);v++){
    for(let u=Math.max(0,Math.ceil(x-rad-.57));u<=Math.min(w-1,x+rad+.57);u++){
     const d=(v-y)*(v-y)+(u-x)*(u-x);
     if(d>=thickness)continue;
     const k=4*(v*w+u),val=deposit*(1-d/thickness),old=ink[k];
     if(val>old){
      ink[k]=val;ink[k+1]=val*arrival;ink[k+2]=val*light
     }
    }
   }
   if(order<2&&i>=cut&&l>.028){
    const range=(order ? .27 : .32)*length*Math.min(1,l*2.3)*(.24+.99*sample())*(side===hand?1:lean);
    if(range>2.1)needle(x,y,a+side*(spread+.093*sample()),range,Math.max(.44,radius*.53)*(.72+.3*l),energy*.88,arrival,age*.9*range/length,bend*.22-.09*side,order+1);
    cut+=step*(.32+1.12*sample());side=-side
   }
   x+=dx*.81;y+=dy*.81;a+=.81*bend/length
  }
 }
 function frond(x,y,a,len,weight){
  const start=.02+sample()*.16,age=.71+sample()*.17,bend=(sample()-.5)*2.14;
  const roots=1+Math.floor(2.45*sample());
  for(let i=0;i<roots;i++){
   const r=i===0?1:.34+sample()*.44;
   needle(x,y,a+i%2*.72-(i===2 ? .81 : 0),len*r,.78+len*.0041,weight,start,age*r,bend,0)
  }
 }
 for(let i=0;i<36;i++){
  const x=(i+sample())*w/36;
  frond(x,-7,1.57+(sample()-.5)*1.97,61+101*sample(),155+sample()*96);
  frond((i+sample())*w/36,h+5,-1.57+(sample()-.5)*1.94,24+148*sample(),141+sample()*104)
 }
 for(let i=0;i<12;i++){
  const y=(i+sample())*h/12;
  frond(-4,y,(sample()-.5)*1.59,56+163*sample(),186+sample()*69);
  frond(w+4,h-y,3.14+(sample()-.5)*1.43,36+157*sample(),153+sample()*102)
 }
 // Long isolated sprays, with openings between them for the skyline.
 for(const [x,a,len] of [[88,.97,251],[386,1.038,252],[564,1.43,235],[662,2.05,185],[784,1.12,231],[861,1.27,173],[982,1.93,281],[1077,1.43,261],[1544,1.29,220],[1871,2.26,257],[2214,.92,218]])frond(x,-4,a,len,254);
 // Scattered grains nucleate on scratches close to the metal frame.
 for(let i=0;i<4800;i++){
  const lateral=i%4===0,near=sample()<.52,depth=194*sample()**1.89;
  const x=lateral?(near?depth:w-depth):w*sample();
  const y=lateral?h*sample():(near?depth:h-depth);
  const heading=sample()*6.283;
  if(depth>86&&ink[4*(Math.floor(y)*w+Math.floor(x))]===0&&sample()<.64)continue;
  for(let j=0;j<4;j++){
   needle(x,y,heading+j*1.87,1+7*sample()**2,.54+sample()*.36,39+119*sample(),.19+.55*depth/194+.12*sample(),.125,.26,2)
  }
 }
 // Store a soft lobe around each spray in alpha. Keep the two passes
 // linear in atlas size, independent of the number of needles.
 const temp=new Uint8Array(w*h);
 for(let y=0;y<h;y++){
  let a=0,j=y*w;
  for(let x=-4;x<w;x++){
   if(x+4<w)a+=ink[4*(j+x+4)];
   if(x>=5)a-=ink[4*(j+x-5)];
   if(x>=0)temp[j+x]=a/9
  }
 }
 for(let x=0;x<w;x++){
  let a=0;
  for(let y=-4;y<h;y++){
   if(y+4<h)a+=temp[(y+4)*w+x];
   if(y>=5)a-=temp[(y-5)*w+x];
   if(y>=0)ink[(y*w+x)*4+3]=a/9
  }
 }
 // A 2048-wide implementation can still sample a complete, filtered atlas.
 const half=renderer.capabilities.maxTextureSize<w;
 let data=ink;
 if(half){
  data=new Uint8Array(w*h);
  for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
   const i=4*(y*w+x),j=y*w+2*x;
   for(let c=0;c<4;c++)data[j+c]=(ink[i+c]+ink[i+4+c]+ink[i+4*w+c]+ink[i+4*w+4+c])*.25
  }
 }
 const tex=new T.DataTexture(data,half?w/2:w,half?h/2:h);
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true;
 return {value:tex}
})();
// Three recent patches of warm breath live in glass coordinates. Turning your head
// never moves an existing patch. Warming and the player's cloth act on the inside.
const vapourMarks=[0,1,2].map(()=>new T.Vector4(0,0,0,0));
const vapourLive={value:0},glassDirection=V();
let nextExhale=0,exhaleSlot=0,vapourSite='',vapourOwner;
animators.push((t,dt)=>{
 const region=S.site+'-'+S.detour;
 if(vapourOwner!==S||vapourSite!==region||S.travel||tour.active||flight.active){
  if(vapourLive.value>0)for(const p of vapourMarks)p.z=0;
  vapourLive.value=0;vapourSite=region;vapourOwner=S;nextExhale=t+.55;return
 }
 const near=$('pc').open&&$('pc').classList.contains('byGlass')&&!windowBlinds();
 if(near&&t>nextExhale&&cam.position.z<-.967&&!living.busy){
  cam.getWorldDirection(glassDirection);
  if(glassDirection.z<-.58){
   const d=(-1.791-cam.position.z)/glassDirection.z;
   const x=cam.position.x+glassDirection.x*d*.87, y=cam.position.y+glassDirection.y*d*.59-.111;
   if(y>1.04&&y<1.91&&Math.abs(x)<1.39){
    const p=vapourMarks[exhaleSlot];exhaleSlot=(exhaleSlot+1)%vapourMarks.length;
    p.set(x+.035*Math.sin(t*.93),y,1,t);nextExhale=t+4.9+.47*Math.cos(t*.913);
   }
  }
 }
 let active=0;
 for(const p of vapourMarks)if(p.z){
  p.z*=Math.exp(-dt*(.121+.51*heaterStrip.value));
  if(t-p.w>14||p.z<.027)p.z=0;
  active+=p.z
 }
 vapourLive.value=active
});
 function windowPane(g,x,y,z,w,h,r){
  const glass=new T.ShaderMaterial({uniforms:{...waveHit,iceVeins,paneLayer,vapourLive,vapour:{value:vapourMarks},viewMap:{value:worldRT.texture},surfacePx,realGlass,tCube:{value:cubeRT.texture},sz:{value:new T.Vector2(w,h)},light:watt,readingSpill},
   depthWrite:true,side:T.DoubleSide,
   vertexShader:`varying vec3 wp,nor;varying vec2 v;
    void main(){wp=(modelMatrix*vec4(position,1.)).xyz;nor=mat3(modelMatrix)*normal;v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
   fragmentShader:environmentCode+`varying vec3 wp,nor;varying vec2 v;uniform vec2 sz,surfacePx,paneLayer;uniform samplerCube tCube;uniform sampler2D viewMap,clothMap,iceVeins;uniform float clothLive,vapourLive;uniform vec4 vapour[3];uniform float light,realGlass,hitMode,brassHeat,readingSpill;uniform vec4 tapWindow,paneAlert,paneSoot;
   vec3 spot(vec2 p,float k){
    vec2 id=floor(p),xy=fract(p);
    float seed=wh(id+6.);
    vec2 off=xy-.19-.62*vec2(wh(id+1.38),seed);
    off.y*=.94-.23*seed;
    vec2 d=off/(.028+.124*pow(wh(id+6.35),3.1));
    float m=(1.-smoothstep(.57,1.24,length(d)))*smoothstep(.11,.63,seed);
    float speck=fract(time*(.052+seed*.07)+wh(id+53.1));
    m*=.48+.52*smoothstep(.0,.21,speck)*(1.-smoothstep(.78,1.,speck));
    return vec3(d*m,m)*k;
   }
   vec4 rivulet(vec2 p,float ts){
    // The head pauses where it meets a drier spot, then releases. Offset each
    // row so that drops in a vertical channel never march down in lockstep.
    float col=floor(p.x),seed=wh(vec2(col,3.8));
    float elapsed=ts*(.225+.663*seed)+seed*37.;
    float a=elapsed+.067*sin(elapsed*4.29+seed*12.)+.043*sin(elapsed*8.71);
    vec2 grid=vec2(p.x,p.y+a);
    vec2 cell=floor(grid);
    float k=wh(cell+3.66);
    float push=sin(p.y*13.+seed*24.)*.023+sin(p.y*38.+seed*12.)*.016;
    float y=fract(grid.y)-.116-.29*k;
    float shear=sin(p.y*4.11+seed*38.)*.064+(gale-.3)*.044*sin(6.41*p.y);
    float x=fract(p.x)-.232-.536*wh(cell)-push-shear;
    vec2 axis=vec2(x*(12.9-4.3*k),y*(43.-15.*k));
    axis.y*=y>.0?.85:.73;
    axis.x*=1.+.47*smoothstep(.2,.92,axis.y);
    float b=length(axis);
    float mask =(1.-smoothstep(.54,1.09,b))*smoothstep(.175,.563,k);
    float vein=(1.-smoothstep(.003,.042,abs(x)))*smoothstep(.015,.065,y)*(1.-smoothstep(.071,.215+.25*seed,y))*smoothstep(.21,.58,k);
    float beads=smoothstep(.60,.999,cos(p.y*(112.+seed*36.)+seed*23.))*vein;
    return vec4(axis.x*(mask+.63*vein),axis.y*mask+.34*beads,.55*mask+.18*vein,.45*vein+.23*beads);
   }

   float finger(vec2 p,vec2 a,vec2 b,float size){
    vec2 u=p-a,d=b-a;float t=clamp(dot(u,d)/dot(d,d),0.,1.);
    return 1.-smoothstep(size*.32,size,length(u-d*t));
   }
   float printMark(vec2 p){
    p.x+=p.y*.18;
    float palm=1.-smoothstep(.02,.061,length(p*vec2(1.1,1.)));
    palm*=.52+.48*smoothstep(.008,.038,length(p+vec2(.008,-.006)));
    float f=finger(p,vec2(-.035,.01),vec2(-.074,.059),.013);
    f+=finger(p,vec2(-.023,.033),vec2(-.048,.113),.011)+finger(p,vec2(-.004,.04),vec2(-.009,.132),.012);
    f+=finger(p,vec2(.017,.038),vec2(.026,.118),.011)+finger(p,vec2(.037,.024),vec2(.057,.09),.009);
    return min(1.,palm+f)*(.22+.85*wn(p*280.));
   }
   float fern(vec2 p){
    vec2 id=floor(p);vec2 q=fract(p)-.5;float seed=wh(id);
    float ang=atan(q.y,q.x)+seed*6.28;
    float t=mod(ang+0.524,1.0472)-.524;
    vec2 z=length(q)*vec2(cos(t),abs(sin(t)));
    float h=abs(fract((z.x-z.y*.67)*15.)-.5);
    float twig=1.-smoothstep(.008,.021,z.y);
    twig+=.87*(1.-smoothstep(.012,.115,h))*(1.-smoothstep(.008,.145,z.y));
    return twig*(1.-smoothstep(.09,.45,length(q)))*seed;
   }
   void main(){
    vec3 view=normalize(wp-cameraPosition);
    vec3 dir=reflect(view,normalize(nor));
    vec2 uv=v*sz,sc=gl_FragCoord.xy/surfacePx;
    vec2 edge=min(sz-uv,uv);
    float dist=min(edge.x,edge.y);
    float gr=wh(floor(uv*840.)),mistNoise=fbw(uv*12.);
    float mist=(.25+.8*mistNoise+.28*wn(76.*uv)+.24*gr)*(1.-smoothstep(.0,.137,dist));
    float frost=pow(max(0.,mist),2.4);
    float wick=1.-smoothstep(.02,.22,uv.y);
    float rippled=wn(vec2(uv.x*4.,.31*time));
    if(squall.z>.0001)rippled=mix(rippled,mistNoise,smoothstep(.0,.22,squall.z));
    float radiant=heaterStrip*1.83+.115*rippled-.14;
    float warmPane=step(wp.y,2.45)*step(wp.z,-1.76)*step(-1.6,wp.x)*step(wp.x,2.68);
    // The spacer conducts some cold along the edge. Inside glass holds
    // noticeably less fog, while blowing snow on the outer side is intact.
    float paneWarm=paneLayer.x*(.44+.56*smoothstep(.011,.094,dist+.043*(mistNoise-.5)));
    float lampDist=length((wp.xy-vec2(.026,.863))*vec2(.81,1.18));
    float lantern=warmPane*paneLayer.y*exp(-4.85*lampDist);
    float deice=warmPane*smoothstep(.001,.071,heaterStrip)*(1.-smoothstep(radiant-.14,radiant+.39,uv.y));
    if(warmPane>.5&&brassHeat>.002){
     vec2 rel=wp.xy-vec2(.211+uv.y*.092,.851);
     float plume=length(rel*vec2(1.39,.724))+.041*(mistNoise-.49)+.012*(gr-.5);
     float arcHeat=smoothstep(.0,.35,brassHeat)*(1.-smoothstep(.361*brassHeat-.071,.386*brassHeat+.052,plume));
     deice=max(deice,.962*arcHeat);
    }
    deice=max(deice,.79*lantern);
    float condensate=warmPane*airMoist*(1.-smoothstep(.03,.316+.076*mistNoise,dist))*(.27+.38*mistNoise+.095*gr);
    condensate+=warmPane*airMoist*wick*.23;
    // Interior condensation and exterior rain live on opposite sides of the pane.
    float wipeEdge=0.,swathe=0.,exhaled=0.;
    if(warmPane>.5){
     float cold=1.-smoothstep(.09,.37+.11*wn(uv*vec2(4.6,9.)),uv.y);
     float breath=1.-smoothstep(.09,.41,length((uv-vec2(1.44,.41))*vec2(1.,1.32)));
     float plumes=wn(uv*vec2(4.8,2.3)+.008*time);
     condensate+=airMoist*(.086*plumes+.145*cold+.143*breath)*(.68+.58*mistNoise);
     if(vapourLive>.005&&heaterStrip<.92){
      float blooms=0.;
      for(int i=0;i<3;i++){
       vec4 hit=vapour[i];
       if(hit.z<.001)continue;
       float age=max(.0,time-hit.w);
       float pulse=smoothstep(.02,1.52,age);
       vec2 drift=(wp.xy-hit.xy-vec2(.014*min(age,2.),.016*min(age,4.)))*vec2(.89,1.33);
       float irregular=.125*(mistNoise-.53)+.019*(gr-.5);
       float bloomMask=1.-smoothstep(.029+.032*pulse,.135+.167*pulse,length(drift)+irregular);
       blooms+=hit.z*bloomMask*smoothstep(.0,.86,age);
      }
      float roomMist=min(1.,blooms*.83)*(.76+mistNoise*.26+.22*gr);
      exhaled=roomMist;
      condensate+=(1.-.84*heaterStrip)*roomMist*(.628+.11*(1.-rain));
     }
     if(clothLive>.5){
      float wiped=texture2D(clothMap,v+vec2(.00096*(gr-.5),.0046*(mistNoise-.47))).r;
      swathe=wiped;
      wipeEdge=4.*wiped*(1.-wiped)*airMoist*(1.-deice);
      condensate*=1.-.978*wiped;
      mist*=1.-.89*wiped;
      frost*=1.-.42*wiped;
     }
    }
    
    vec2 offset=vec2(0.);
    float shade=0.,gloss=0.,spray=0.,hand=0.;
    // The ice field stays in local pane coordinates. Frost recedes ahead
    // of the heater's warm front, and re-seeds as a cloth mark cools.
    float lace=0.,facetShine=0.,lobe=0.;
    if(squall.z>.0001||shelterFront.w>.001){
     float ice=max(squall.z,.36*shelterFront.w);
     // Rotate the growth pattern on alternate pane widths.
     vec2 veins=mix(v,vec2(1.)-v,step(1.78,sz.x)*step(sz.x,2.59));
     float corrugation=wn(uv*7.46+7.05);
     veins.y+=.018*(corrugation-.51);
     veins.x+=.0031*(mistNoise-.51);
     veins.y+=.0072*(wn(uv*19.+11.6)-.5);
     vec4 strand=texture2D(iceVeins,veins);
     float inv=1./max(.008,strand.r),birth=strand.g*inv,facet=strand.b*inv;
     float clean=.997*swathe;
     float thaw=smoothstep(.06,.91,deice+.56*(mistNoise-.51)*deice*(1.-deice));
     float grow=ice*(1.-clean)*(1.-.986*thaw)*(1.-.72*paneWarm);
     float feather=smoothstep(birth-.066,birth+.095,grow)*smoothstep(.0,.16,grow);
     float rimDepth=min(min(v.y,1.-v.y)*1.38,min(v.x,1.-v.x)*4.16);
     float rimNoise=wn(uv*vec2(5.3,7.1))*.55+mistNoise*.45;
     float falloff=rimDepth+(.54-rimNoise)*.29+(.46-gr)*.041;
     float rim=(1.-smoothstep(.02+.067*grow,.09+.227*grow,falloff))*smoothstep(.0,.32,grow);
     float featherHalo=smoothstep(.1,.97,grow)*strand.a;
     float speck=wn(uv*vec2(69.,115.));
     float powder=rim*smoothstep(.2,.91,.369*speck+.45*corrugation+.302*gr);
     lace=feather*strand.r*(.68+.66*speck+.18*(gr-.41));
     facetShine=lace*(.34+.84*facet)*(.71+.53*gr);
     lobe=featherHalo*(.98+.58*gr)+powder*.46+rim*.093;
     float meltBand=4.*thaw*(1.-thaw)*ice;
     if(meltBand>.01){
      vec3 bead=spot(uv*61.,.51)*meltBand;
      gloss+=max(.0,bead.y)*.76+bead.z*.117;
      shade+=max(.0,-bead.y)*.73;
      offset+=bead.xy*.013;
     }
     frost+=lobe*.52;
     condensate+=lobe*.51*(1.+.3*exhaled);
     offset+=vec2(facet-.5,mistNoise-.5)*lace*.012;
     shade+=min(1.,.91*lobe+.71*lace);
    }
    if(rime>.003){
      vec2 k=uv*vec2(1.,.72);
      float needle=wn(k*vec2(58.,9.))*.45+wn(k*vec2(222.,39.))*.25+wn(k*14.)*.33;
      float f1=dist+.134*wn(k*9.)-.166*needle;
      float crust=1.-smoothstep(.011,.289*rime+.028,f1);
      float crystal=fern(uv*9.3)+.79*fern(uv*16.8+6.)+.63*fern(uv*5.41-.46);
      frost+=rime*(1.-.55*squall.z)*crust*(.094+1.05*smoothstep(.23,.69,needle)+.34*gr);
      frost+=rime*(1.-.85*squall.z)*(.23+.91*crust)*crystal;
      offset+=vec2(needle-.42,gr-.5)*crust*.007;
    }
    mist*=1.-.59*paneWarm;
    frost*=(1.-.98*deice)*(1.-.59*paneWarm);
    condensate*=1.-.78*paneWarm;
    frost*=1.-.967*pall.z;
    condensate*=1.+.62*pall.y-.86*pall.z;
    mist*=1.-.95*deice;
    condensate*=1.-.97*deice;
    spray+=condensate*.87+wipeEdge*(.026+.056*gr);
    if(rain>.001){
     float wetness=rain;
     if(wp.x< -5.55){
      float zz=-wp.z;vec2 rel=vec2(zz-sign(zz)*.804-.031,wp.y-.897);
      float rad=length(rel);
      float spin=atan(rel.y,-rel.x)-asin(clamp(.159/max(.16,rad),.0,.99))+.043;
      float inside=smoothstep(.155,.161,rad)*(1.-smoothstep(.715,.732,rad))*smoothstep(-.024,.01,spin)*(1.-smoothstep(1.886,1.907,spin));
      float sweep=texture2D(sweeps,vec2(clamp(spin/1.89,.0,1.),.5)).r;
      wetness*=1.-inside*.992*smoothstep(.0,.89,sweep);
      wetness+=.21*inside*smoothstep(.043,.38,sweep)*(1.-smoothstep(.39,.61,sweep))*gr;
     }
     vec3 dd=spot(uv*68.,.774)+spot(uv*137.,.51);
     vec4 r=rivulet(uv*vec2(21.,4.5),time);
     if(realGlass>.5)r+=rivulet(uv*vec2(35.,6.17)+1.62,time*1.4)*.67;
     r*=smoothstep(.021,.81,downpour);
     dd*=.064+.94*smoothstep(.0,.74,rainFilm);
     vec2 d=dd.xy+r.xy;
     float layer=dd.z+r.z;
     offset+=vec2(d.x*.019,d.y*.031)*wetness;
     shade+=wetness*(layer*.159+max(0.,-d.y)*.61);
     gloss+=wetness*(max(0.,d.y)*.86+.31*r.w);
     float film=fbw(uv*vec2(31.,2.4)+vec2(uv.y*.49,time*1.15));
     float wash=wetness*downpour*(.012+gale*.017+surge*.039)*(1.-smoothstep(.17,.57,film));
     offset+=wash*vec2(.031*(film-.26),.027*(mistNoise-.5));
     spray+=wash*(.65+.55*mistNoise);
    }
    if(hitMode>.5&&wp.y<2.45&&wp.z<-1.72){
      float age=max(.0,time-tapWindow.w);
      vec2 q=wp.xy-tapWindow.xy;
      if(hitMode>1.5&&age<2.9){
       float spatter=fbw(uv*vec2(13.,5.)+vec2(0.,age*(1.22+age*.61)));
       float b=length(q*vec2(.42,.76)+vec2(0.,age*.48));
       float wave=1.-smoothstep(.095+.084*spatter,.29+.52*spatter,b+.041*age);
       wave*=smoothstep(0.,.061,age)*(1.-smoothstep(.45,2.16,age));
       spray+=wave*(.14+.52*spatter+.083*gr);
       offset+=vec2(.022*(spatter-.54),.048*(spatter-.5))*wave;
       gloss+=.65*wave*smoothstep(.54,.89,spatter);
      }else if(hitMode<1.5&&age<4.2){
       q.y+=.029*(1.-exp(-age*2.9));
       q+=.0033*(mistNoise-.41);
       hand=printMark(q)*exp(-age*.91);
       offset+=.0017*normalize(q+.0001)*exp(-age*9.2)*cos(length(q)*89.-age*65.);
      }
    }
    // Windward wet glass. Local film fractures into short lived rivulets
    // after a gust. Inside wiping and the defroster do not remove these.
    float windward=smoothstep(.16,.9,-nor.z*sign(dot(view,nor)));
    float run=wp.x-.52-2.09*shelterFront.y+.32*(wp.y-1.36);
    float strike=shelterFront.x*exp(-.76*run*run)*windward;
    float rimWet=0.;
    if(strike>.004&&rain>.02){
     vec2 flow=uv*vec2(39.,7.6)+vec2(-.92*uv.y,1.46*time);
     float water=wn(flow+mistNoise*1.27);
     float seam=smoothstep(.38,.83,water)*(1.-smoothstep(.5,.93,uv.y/sz.y-.4*mistNoise));
     float lens=rain*strike*seam;
     offset+=vec2((water-.53)*.043,(mistNoise-.5)*.011-.0042)*lens;
     shade+=.16*lens;
     spray+=lens*(.047+.083*gr);
     rimWet+=lens*(.051+.21*smoothstep(.88,.99,gr)+.37*abs(water-.67));
    }
    vec3 R=(sign(dir)*vec3(5.48,1.16,1.78)+vec3(0.,1.19,0.)-wp)/(dir+.00001);
    vec3 sampleDir=wp+dir*max(.0,min(R.x,min(R.y,R.z)))-vec3(.1,1.4,-1.41);
    float fr=pow(max(.0,1.-abs(dot(view,nor))),3.);
    vec3 refl=textureCube(tCube,sampleDir+vec3(offset*3.,0.),1.28+frost).rgb;
    vec3 beyond=texture2D(viewMap,clamp(sc+offset,.001,.999)).rgb;
    if(condensate>.038&&realGlass>.5){
     vec2 blur=vec2(.006,.009)*condensate*(.93+.37*gr);
     vec3 soften=texture2D(viewMap,sc+blur).rgb+texture2D(viewMap,sc-blur).rgb;
     blur.x*=-1.;
     soften+=texture2D(viewMap,sc-blur).rgb+texture2D(viewMap,sc+blur).rgb;
     beyond=mix(beyond,soften*.25,min(.9,1.71*condensate));
    }
    vec3 col=beyond*vec3(.959,.974,.982)*(1.-sat(shade*.73+hand*.67));
    vec3 milk=vec3(.576,.679,.774)*max(.05,1.-night*.81-cinder*.3+arc*.21);
    col=mix(col,milk,sat(frost*.55*(1.-.87*rain)+spray*.54+hand*.083));
    if(squall.z>.0001||shelterFront.w>.001){
     float lum=1.-.84*night;
     vec3 iceBlue=vec3(.57,.684,.81)*lum;
     col=mix(col,iceBlue,.72*sat(lace*1.21));
     col+=iceBlue*(.69*facetShine+.063*lobe);
     col+=vec3(.21,.139,.071)*(facetShine*.46+lobe*.14)*light*(.09+.91*readingSpill*exp(-1.9*length(wp-vec3(-1.26,1.28,-1.79))));
    }
    if(pall.z>.003){
     float residue=wh(floor(uv*198.))+mistNoise*.43;
     float sand=smoothstep(1.05,1.23,residue)*(.31+.67*(1.-smoothstep(.01,.191,dist)));
     float st=fbw(vec2(wp.x*1.34+wp.z*.31+time*.27,wp.y*13.)+mistNoise);
     float face=1.-smoothstep(.14,1.83,abs(wp.x-.37-paneAlert.w*1.76));
     float dust=paneAlert.y*face*(.06+.38*st+.18*sand);
     col=mix(col,vec3(.247,.152,.084)*(1.-night*.81),min(.85,pall.z*(sand*.68+smoothstep(.4,.79,st)*.26)+dust));
    }
    // Scatter the warm line of the lamp in ice, raindrops and fog along
    // the frame. The clear centre keeps the sight line to distant signals.
    float lampPool=exp(-mix(4.9,2.32,readingSpill)*length((wp-vec3(-.96,1.185,-1.8))*vec3(1.,1.37,1.)));
    float bead=min(1.,gloss*.76+rimWet+facetShine*.45+.24*spray);
    if(paneSoot.w+paneSoot.y>.001){
     // Ash gathers in the seal first. The moving reflection tracks the
     // nearest burning sheet, even when the player turns away from it.
     float edgeAsh=1.-smoothstep(.004,.042+.11*mistNoise,dist);
     float deposit=wh(floor(uv*vec2(941.,633.)));
     float flakes=smoothstep(.82,1.14,deposit+.18*mistNoise+.13*gr);
     float soot=paneSoot.w*(.24*edgeAsh+flakes*(.083+.45*edgeAsh));
     col=mix(col,vec3(.043,.034,.027)*(.88-.5*night),soot);
     vec2 gap=(wp.xy-vec2(paneSoot.z,1.33))*vec2(1.89,2.36);
     col+=vec3(.61,.224,.071)*warmPane*(paneSoot.y*exp(-dot(gap,gap))*(.113+.51*bead)+.05*paneSoot.x*edgeAsh);
    }
    if(paneAlert.x>.002&&warmPane>.5){
     vec2 line=(wp.xy-vec2(-.155,1.47))*vec2(.749,1.81);
     col+=vec3(.132,.226,.296)*paneAlert.x*exp(-dot(line,line))*(.087+bead*1.41);
    }
    float bounce=readingSpill*lampPool*(.032+.74*bead+.044*mistNoise)*light;
    col+=vec3(1.,.53,.185)*bounce;
    if(warmPane>.5&&paneLayer.y>.001){
     // Mirror the actual opal lamp in the plane of the glass, rather than
     // painting its image onto a fixed UV. Ribbing breaks up on wet glass.
     vec2 q=wp.xy-vec2(.026,.86)+view.xy*(.261/max(.08,-view.z));
     q+=offset*1.55+vec2(mistNoise-.5,gr-.5)*(.008+.021*condensate);
     float d=length(q*vec2(1.,.844));
     float dome=length(max(abs(q)-vec2(.031,.037),0.));
     float globe=1.-smoothstep(.022,.043+.014*condensate,dome);
     float mirror=globe*(.74+.09*cos(q.x*490.)+.17*smoothstep(.0,.022,.02-abs(q.y)));
     mirror+=.32*exp(-d*14.5);
     vec3 warm=vec3(.94,.473,.164);
     col+=warm*(lantern*(.049+.57*bead+.19*condensate+.38*lace+.059*gr)+
      paneLayer.y*mirror*(.109+.087*night+.13*fr+.057*paneWarm));
    }
    col*=vec3(1.)-vec3(.245,.177,.115)*shelterFront.w*(1.-night);
    col+=min(vec3(1.3),refl)*(.022+fr*.156+.021*night+.01*rain+.09*bead)*(.16+.84*light)*(1.-.9*(1.-readingSpill)*lampPool);
    col+=vec3(.66,.83,.94)*rimWet*(.41-.31*night+arc*.34);
    col+=vec3(.85,.93,.99)*gloss*(.358+night*-.221+arc*.32);
    col+=vec3(.071,.051,.037)*light*(hand+.19*mist+.51*rime*frost);
    if(any(isnan(col))||any(isinf(col)))col=ambientFog()*.64;
    gl_FragColor=vec4(col,1.);
   }`});
  const obj=face(g,x,y,z,w,h,r,glass);obj.renderOrder=2;panels.push(obj)
 }
