// Snow occupies the space outside the body. The three windswept volumes sit
// at different depths so the street, post office and distant ridge occlude
// them independently. All positions and clocks below are in world space.
{
 const drift=group(far);
 drift.visible=false;
 let state=791331;
 const pick=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 // The default snowy campsite used to bypass the wind volumes completely.
 // Use a render-only state so we never start the timed snow sequence here.
 const airborne={value:new T.Vector4()};
 const weather={squall:airborne,shelterFront,rain:climate,windClock,gale,pressure:hazardWeight,time:tm,night:horizon.night,deckSeal,baySeal,craftSeal,surfacePx};
 // Periodic, trilinear noise. Precompute four octaves once, with a private
 // seed so a weather change never changes the rest of the world.
 const powder={value:null};
 function noiseVolume(){
  const n=64,a=new Uint8Array(n*n*n*4);
  for(let k=0;k<4;k++){
   const m=4<<k,mask=m-1,scale=m/n,r=new Float32Array(m*m*m);
   for(let i=0;i<r.length;i++)r[i]=pick();
   const ease=f=>f*f*(3-2*f);
   let i=k;
   for(let z=0;z<n;z++){
    const Z=z*scale,iz=Z|0,t=ease(Z-iz),lo=iz*m*m,hi=((iz+1)&mask)*m*m;
    for(let y=0;y<n;y++){
     const Y=y*scale,iy=Y|0,v=ease(Y-iy),p=iy*m,q=((iy+1)&mask)*m;
     for(let x=0;x<n;x++){
      const X=x*scale,j=X|0,h=(j+1)&mask,u=ease(X-j);
      const b=lerp(lerp(r[lo+p+j],r[lo+p+h],u),lerp(r[lo+q+j],r[lo+q+h],u),v);
      const c=lerp(lerp(r[hi+p+j],r[hi+p+h],u),lerp(r[hi+q+j],r[hi+q+h],u),v);
      a[i]=255*lerp(b,c,t);i+=4
     }
    }
   }
  }
  const volume=new T.Data3DTexture(a,n,n,n);
  volume.minFilter=volume.magFilter=T.LinearFilter;
  volume.wrapS=volume.wrapT=volume.wrapR=T.RepeatWrapping;
  volume.needsUpdate=true;return volume
 }
 const vapour=new T.SphereGeometry(1,48,22);
 const layers=[];
 for(let i=0;i<3;i++){
  const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.BackSide,uniforms:{...weather,powder,depthBand:{value:i}},
   vertexShader:geomV,
   fragmentShader:`
    varying vec3 wp;
    uniform highp sampler3D powder;
    uniform vec4 squall;
    uniform float windClock,time,gale,night,depthBand,rain;
    uniform vec4 shelterFront;
    void main(){
     vec3 eye=normalize(wp-cameraPosition);
     float band=depthBand,front=squall.y;
     float closeWind=step(1.5,band);
     float moving=windClock*(1.87+band*.96);
     vec3 p=(wp+vec3(moving,0.,.033*time))*vec3(.022,.047,.022)*(1.+.45*band);
     p+=vec3(.16,.31,.47)*band;
     p.y-=.0075*wp.x;
     // Low billows lift and overturn into streaks on the lee side.
     vec4 billows=texture(powder,p);
     float curl=dot(billows-.5,vec4(.54,.26,.13,.07));
     vec3 q=p*vec3(1.81,1.56,1.96)+vec3(.116,.074,.111)*(billows.gbr-.5);
     q.y+=.139*curl+.014*time;
     vec4 folds=texture(powder,q);
     float lift=dot(folds-.5,vec4(.45,.31,.16,.08));
     vec3 jet=p*vec3(3.51,5.71,3.33)+.19*(folds.rbg-.5);
     jet.y+=.28*curl-.014*time;
     vec4 ridges=texture(powder,jet);
     float eddy=dot(ridges-.5,vec4(.45,.32,.16,.07));
     vec3 trail=p*vec3(7.28,17.73,7.14)+.13*(ridges.grb-.5)+.21*(folds.brg-.5);
     trail.y+=.49*curl+.22*lift+.051*time;
     vec4 threads=texture(powder,trail);
     float streak=dot(threads-.5,vec4(.36,.32,.20,.12));
     float drift=curl*.88+lift*.49+eddy*.36+.21*streak;
     float lower=1.-smoothstep(-.1,4.3,wp.y-3.7*lift);
     float belt=smoothstep(-.145,.231,drift+(gale-.57)*.15+.037*lower);
     float spray=smoothstep(.05,.40,eddy+.37*lift)*lower;
     // The front first obscures the far ridge, then the broken towers,
     // finally kicking up a low sheet immediately outside the window.
     float axis=(wp.x+.28*wp.y)*(.58+.19*band)/(8.-2.5*band);
     float crossing=axis-shelterFront.y*1.61+.65-.396*band+lift*.53;
     float roll=shelterFront.x*exp(-crossing*crossing*1.52);
     float strength=squall.x*(.021+.082*belt+.032*lower);
     strength+=front*(.072+.59*belt+.119*spray);
     strength+=roll*squall.x*(.21+.38*belt+.22*spray)*(.62+.38*lower);
     // Powder at the window comes in gusts. Keep moving holes in the whiteout.
     strength*=mix(1.18,.57,band*.5);
     strength*=mix(1.,.49+.61*lower,closeWind);
     strength*=.91+.17*gale;
     float backlight=pow(max(0.,dot(eye,normalize(vec3(.38,.28,-1.)))),7.);
     float horizon=1.-smoothstep(.06,.48,abs(eye.y+.025));
     float light=.56+.19*horizon+.22*backlight+.52*lift+.36*eddy+.47*streak;
     light+=.14*spray-.27*smoothstep(.04,.52,eye.y);
     vec3 fog=mix(vec3(.073,.131,.185),vec3(.634,.72,.788),clamp(.29+lift+.264*belt+.18*backlight+.4*streak,0.,1.))*light;
     fog=mix(fog,fog*vec3(.071,.104,.147)+vec3(.003,.004,.009),night);
     if(rain>.005){
      vec3 sheet=p*vec3(3.4,.54,3.1);
      sheet.x-=p.y*1.39;
      sheet.y+=.31*time;
      vec3 wash=texture(powder,sheet+folds.rgb*.104).rgb;
      float sprayWet=smoothstep(.29,.73,dot(wash,vec3(.55,.3,.15))+.21*curl+.28*eddy);
      float cloud=(.091+.31*sprayWet)*(.5+.73*lower)*(.22*shelterFront.z+1.16*roll);
      cloud*=.47+.35*belt+.48*spray;
      vec3 slate=mix(vec3(.044,.071,.088),vec3(.204,.268,.316),sprayWet)*light;
      slate*=mix(vec3(1.),vec3(.063,.103,.148),night);
      float amount=rain*cloud;
      fog=mix(fog,slate,amount/max(.00001,strength+amount));
      strength+=amount;
     }
     // Fade the optional volumes before dropping their draw calls.
     if(band>1.5)strength*=smoothstep(.02,.16,max(squall.y,shelterFront.x));
     gl_FragColor=vec4(fog,clamp(strength,0.,.94));
    }`
  });
  const layer=new T.Mesh(vapour,mat);
  layer.scale.set(...[[42,24,36],[16.3,11.7,13.3],[9.7,6.1,6.93]][i]);
  layer.position.y=1.2;layer.renderOrder=2+i;drift.add(layer);layers.push(layer)
 }
 // Spindrift and suspended flakes. Small grains follow the air, larger
 // grains tumble out of it. Project the instantaneous velocity through
 // the current lens, including the radial motion when facing the wind.
 const count=14336,scatter=new T.InstancedBufferGeometry();
 const coords=new Float32Array(count*3),seeds=new Float32Array(count*4);
 for(let i=0;i<count;i++){
  coords.set([(pick()-.5)*36,pick(),(pick()-.5)*25],i*3);
  seeds.set([pick(),pick(),pick(),pick()],i*4)
 }
 scatter.setIndex([0,1,2,0,2,3]);
 scatter.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 scatter.setAttribute('origin',new T.InstancedBufferAttribute(coords,3));
 scatter.setAttribute('grain',new T.InstancedBufferAttribute(seeds,4));
 const snow=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:weather,
  vertexShader:`
   attribute vec4 grain;
   attribute vec3 origin;
   uniform vec2 surfacePx;
   uniform vec4 squall;
   uniform float time,windClock,gale,pressure,night,deckSeal,baySeal,craftSeal;
   varying vec4 paint;varying vec2 uvSnow;
   void main(){
    float mass=grain.x*grain.x,run=2.7+1.6*grain.y+1.54*(1.-mass);
    float turn=time*(1.31+1.71*grain.z)+9.2*origin.z;
    float slide=windClock*run;
    float speed=run*(.27+1.24*gale+.79*pressure);
    vec3 p=origin;
    p.x=mod(origin.x+18.-slide+.54*sin(turn),36.)-18.;
    p.z+=.44*sin(turn*.71);
    float yaw=windClock*2.72+p.x*.63+p.z*1.71;
    float swell=sin(yaw);
    float roll=.51*swell+.33*cos(turn)+.64*cos(.52*yaw+turn*.32);
    float sink=.42+mass*1.35+grain.y*.33;
    float cycle=fract(origin.y-time*sink*.114);
    p.y=cycle*8.76-1.98+roll;
    float spin=1.31+1.71*grain.z;
    float gust=2.72*(.27+1.24*gale+.79*pressure)-.63*speed;
    float lift=.51*cos(yaw)*gust-.33*sin(turn)*spin-.64*sin(.52*yaw+turn*.32)*(.52*gust+spin*.32);
    vec3 velocity=vec3(-speed+.54*spin*cos(turn),lift-sink,.3124*spin*cos(turn*.71));
    vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
    float away=length(p-cameraPosition);
    float car=max(abs(p.x)-6.04,abs(p.z)-2.13);
    float porch=max(max(-4.53-p.x,p.x+.40),max(1.52-p.z,p.z-1.91-3.19*deckSeal));
    float clear=min(car,porch);
    if(baySeal>.5&&p.y>2.20)clear=min(clear,max(abs(p.x-.90)-1.77,abs(p.z-2.8)-1.69));
    if(craftSeal>.5&&p.y>2.20)clear=min(clear,max(abs(p.x-.50)-2.19,abs(p.z+2.75)-1.64));
    if(clip.w<.34||clear<0.||away>16.9||grain.w>.35+.66*squall.x){
     gl_Position=vec4(2.,2.,2.,1.);paint=vec4(0.);uvSnow=vec2(0.);return;
    }
    vec4 v=projectionMatrix*modelViewMatrix*vec4(velocity,0.);
    vec2 moving=(v.xy-clip.xy*(v.w/clip.w))*(.5/clip.w)*surfacePx;
    float rate=length(moving);
    vec2 axis=moving/max(rate,.01);
    float closeUp=1.-smoothstep(1.35,4.42,away);
    float blade=rate*(.0038+.0097*grain.z);
    float limit=surfacePx.y*.039;
    blade*=inversesqrt(1.+(blade/limit)*(blade/limit));
    float r=(.85+.81*mass+(1.3+mass*1.97)*closeUp)*clamp(surfacePx.y/876.,.84,1.44);
    vec2 offset=axis*(position.y*(blade*.5+r))+vec2(axis.y,-axis.x)*(position.x*r);
    gl_Position=clip;gl_Position.xy+=offset*2.*clip.w/surfacePx;
    float layer=smoothstep(-.9,.62,swell*.74+sin(.49*p.x+.73*p.z+2.3*windClock)*.69);
    float a=(.52+.47*layer)*squall.x*(.48+.43*mass+.08*cos(turn*2.73));
    a*=smoothstep(.0,.65,clear)*smoothstep(.56,1.4,away)*(1.-smoothstep(6.7,16.9,away));
    a*=smoothstep(0.,.086,min(cycle,1.-cycle))*(1.-.59*closeUp);
    float lit=.76+.26*grain.y+.21*squall.y;
    vec3 ice=mix(vec3(.91,.987,1.02),vec3(.124,.159,.20),night);
    paint=vec4(ice*lit,a);uvSnow=position.xy;
   }`,
  fragmentShader:`
   varying vec4 paint;varying vec2 uvSnow;
   void main(){
    vec2 f=uvSnow;
    float fade=1.-smoothstep(.04,1.,f.x*f.x+f.y*f.y);
    gl_FragColor=vec4(paint.rgb,paint.a*fade*(.78+.22*f.y));
   }`
 });
 const flakes=new T.Mesh(scatter,snow);flakes.frustumCulled=false;flakes.renderOrder=5;drift.add(flakes);
 // A sheltered drift grows against the crash rail. The crest is downwind
 // of each post; exposed sections of the rail remain visible from above.
 const banks=group(drift),roofs=group(drift);
 // Accumulation persists on both verges. Only the planks under the
 // passing crowd compress the ridge below the grating for this event.
 const snowLane={value:new T.Vector2(32,32)};
 const boards=`
  uniform vec2 snowLane;
  float pressed(float h,float x){
   float edges=max(snowLane.x-x,x-snowLane.y);
   return mix(min(h,.637),h,smoothstep(.0,.46,edges));
  }
 `;
 const crust=new T.ShaderMaterial({
  uniforms:{...weather,snowLane:{value:new T.Vector2(32,32)}},side:T.DoubleSide,
  vertexShader:boards+`
   varying vec3 w,n;varying float height;
   uniform vec4 squall;
   void main(){
    vec3 p=position;
    height=pressed(p.y*squall.w,p.x);p.y=height;
    w=(modelMatrix*vec4(p,1.)).xyz;
    n=normalize(mat3(modelMatrix)*vec3(normal.x*squall.w,normal.y,normal.z*squall.w));
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
   }`,
  fragmentShader:skyParams+`
   varying vec3 w,n;varying float height;
   uniform vec4 squall;uniform float windClock;
   void main(){
    float ribs=wn(w.xz*vec2(1.3,7.)+n.x*.14);
    float grit=wn(w.xz*vec2(19.,51.)+ribs);
    float bankLight=max(0.,dot(normalize(n),normalize(vec3(.47,.83,-.26))));
    float exposure=.13+.67*bankLight+.12*ribs+.059*grit;
    vec3 bank=mix(vec3(.117,.186,.262),vec3(.752,.809,.85),exposure*exposure);
    bank*=.74+.26*smoothstep(.0,.33,height);
    float scud=wn(vec2(w.x*2.1+windClock*8.,w.z*12.+n.y*3.1));
    bank+=squall.x*vec3(.17,.194,.211)*smoothstep(.43,.97,scud)*exposure;
    vec3 moon=bank*vec3(.044,.078,.138)+vec3(.002,.004,.009);
    gl_FragColor=vec4(mix(bank,moon,night),1.);
   }`
 });
 const bell=(x,m,s)=>{const d=(x-m)/s;return Math.exp(-d*d)};
 const railCrust=crust.clone();
 railCrust.uniforms={...weather,snowLane};
 function pile(parent,x,y,z,angle,width,length,cols,rows,form,material=crust){
  const geo=new T.PlaneGeometry(width,length,cols,rows).rotateX(-Q);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getZ(i),u=2*a/width,v=2*b/length;
   p.setY(i,form(a,b,u,v)*Math.min(1,Math.max(0,(1-Math.abs(u))*16)))
  }
  geo.computeVertexNormals();const mound=new T.Mesh(geo,material);
  mound.rotation.y=angle;mound.position.set(x,y,z);parent.add(mound);return p
 }
 const rail=pile(banks,0,-1.04,-3.55,0,26,2.93,360,26,(x,z,u,v)=>{
  const crest=.13*Math.sin(2.49*x)+.084*Math.cos(4.31*x)+.06;
  const edge=Math.exp(-(v-crest)*(v-crest)*(1.13+.54*Math.sin(3.1*x-z)));
  const ridge=1.01+.086*Math.sin(x*1.67+.7)+.068*Math.cos(x*3.63)
    +.67*bell(x,-2.23,2.21)+.62*bell(x,1.92,2.40)+.32*bell(x,1.07,.70)
    +.39*bell(x,2.55,.80)+.63*bell(x,5.12,1.95)+.78*bell(x,-6.4,1.87);
  const ripples=.014*Math.sin(13*x-5*z)+.017*Math.sin(16*z+2.1*Math.sin(3.4*x))+.008*pick();
  return Math.max(.01,ridge+z*.11+ripples)*edge*(1-v*v)
 },railCrust);
 pile(banks,0,-1.05,8.27,0,26,3.55,112,16,(x,z,u,v)=>
  (1-v*v)*(.9+.24*Math.cos(x*1.74)+.12*Math.sin(4.62*x-z*4.2)+.03*pick()));
 function cornice(px,py,pz,a,z,y,width,d,h){
  return pile(roofs,px+z*Math.sin(a),py+y,pz+z*Math.cos(a),a,width,d,60,10,
   (x,t,u,v)=>Math.sqrt(Math.max(0,1-v*v))*(h+.034*Math.sin(x*3.3)+.017*Math.cos(6.9*x+t*2.3)+.012*pick()))
 }
 cornice(-10.1,.59,-19.6,.113,-1.96,.026,7.42,4.77,.185);
 const ledge=postSnow(roofs,cornice(-10.1,.59,-19.6,.113,.659,-.066,6.12,.267,.12),airborne);
 cornice(-17.51,7.225,-25.45,.211,-1.96,.026,9.04,4.77,.182);
 // Loose ice lifts from the real crest. Bound its wake to the outside
 // edge of the rail, so a camera close to the glass sees parallax.
 const apron=new T.PlaneGeometry(26,1,360,8);
 const grainPos=apron.attributes.position;
 for(let i=0;i<361;i++){
  let h=0;
  for(let j=0;j<=26;j++)h=Math.max(h,rail.getY(361*j+i));
  for(let j=0;j<=8;j++)grainPos.setY(361*j+i,h)
 }
 const loose=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{...weather,powder,snowLane},
  vertexShader:boards+`
   varying vec3 source;varying vec2 air;
   uniform vec4 squall;uniform float time;
   void main(){
    float x=position.x,h=uv.y;
    float ripple=.078*sin(x*4.2+time*2.05)+.13*sin(x*1.7+time*.918);
    float crest=pressed(position.y*squall.w,x);
    vec3 p=vec3(x,-1.04+crest-.27+h*(1.21+ripple),-2.84+.17*sin(x*1.96)+.13*h);
    source=p;air=vec2(h,crest);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec3 source;varying vec2 air;
   uniform vec4 squall;uniform float gale,windClock,time,night;
   uniform highp sampler3D powder;
   void main(){
    vec3 p=source+vec3(3.03*windClock,0.,0.);
    vec4 a=texture(powder,p*vec3(.108,.286,.104)+vec3(.3,-time*.039,.18));
    vec4 b=texture(powder,p*vec3(.201,.86,.172)+.116*a.brg);
    float spin=dot(a-.5,vec4(.55,.24,.15,.06));
    float gust=dot(b-.5,vec4(.43,.30,.18,.09));
    float dust=smoothstep(.038,.55,spin+gust*.58+.27-air.x*.59);
    float alpha=squall.x*smoothstep(.35,1.44,air.y)*dust*(.32+.61*gale);
    alpha*=smoothstep(.0,.24,air.x)*(1.-smoothstep(.43,.93,air.x));
    vec3 lit=mix(vec3(.61,.71,.79),vec3(.056,.081,.118),night);
    gl_FragColor=vec4(lit*(.87+gust),alpha);
   }`
 });
 const swept=new T.Mesh(apron,loose);swept.renderOrder=4.5;swept.frustumCulled=false;drift.add(swept);
 animators.push(()=>{
  const {x:crest,z:force,w:base}=shelterFront.value;
  const airState=airborne.value.copy(squall.value);
  airState.x=Math.max(airState.x,base*(.34+.27*crest));
  airState.y=Math.max(airState.y,base*.066);
  // Packed ice remains when the live squall ends. Do not feed it into
  // the airborne particle or sound envelopes. Rain darkens the crust.
  airState.w=Math.max(airState.w,base*.72,passWear.value.x*(.97-.13*wet));
  const {x,y,w}=airState;
  const air=Math.max(x,y,wet*force)>.009;
  ledge();
  drift.visible=air||w>.002;
  if(!drift.visible)return;
  if(air&&!powder.value)powder.value=noiseVolume();
  layers[0].visible=air&&high;
  layers[1].visible=air;
  layers[2].visible=air&&high&&Math.max(y,crest)>.02;
  flakes.visible=x>.001;
  banks.visible=w>.002;
  const {apron,extent,width,wharfShift}=dayPlanMod.crowd;
  if(S.event?.kind!=='horde')snowLane.value.set(32,32);
  else if(!S.detour){
   if(S.site===1)snowLane.value.set(wharfShift(-1)-width,wharfShift(1)+width);
   else snowLane.value.set(-width,width)
  }
  else if(lay().aim[0]<0)snowLane.value.set(apron,extent);
  else snowLane.value.set(-extent,-apron);
  swept.visible=high&&banks.visible&&x>.002;
  roofs.visible=banks.visible&&S.site===0&&!tour.active&&!S.detour;
  scatter.instanceCount=high?count:6400;
 })
}
