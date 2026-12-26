// Living apocalyptic exterior sightings in far/skyScene: distress flares, distant searchlights,
// survivor convoy headlights, circling winter crows, and high-altitude polar substorm auroras.
const ambientWorld=(()=>{
 const root=group(far);
 const wash=new T.Vector4(0,0,0,0);
 const list=[
  ['flare','远方求救信号弹','一颗赤红信号弹从废墟升空，把雪幕和桌沿染出微红。'],
  ['searchlight','远空交叉探照灯','两道冷白光束从云层后缓缓扫过夜空。'],
  ['convoy','远方幸存者车队','几辆车的车灯在远方公路上排成一线缓缓驶过。'],
  ['crows','掠过风雪的寒鸦','一群黑色寒鸦迎着横风低掠过窗外。'],
  ['aurora','极夜磁暴微光','高空云隙间浮现幽绿与青紫色的极光帘幕。']
 ];

 // No motor road in the water, across the footbridge, in the arcade or beyond the cordon.
 const offshore=list.filter(([k])=>k!=='convoy');
 const available=()=>S.detour===1||S.detour===4||S.detour===5||S.detour>=7?offshore:list;

 // Shared soft radial glow sprite texture
 const glowTex=canvasMap(128,128,(c,w,h)=>{
  const g=c.createRadialGradient(64,64,2,64,64,62);
  g.addColorStop(0,'rgba(255,255,255,1)');
  g.addColorStop(.28,'rgba(255,244,225,.72)');
  g.addColorStop(.65,'rgba(255,210,170,.22)');
  g.addColorStop(1,'rgba(255,200,150,0)');
  c.fillStyle=g;c.fillRect(0,0,w,h)
 });

 // 1. Distress flare (ascending rocket + descending parachute glow + smoke puffs)
 const flareRoot=group(root);flareRoot.visible=false;
 const flareCore=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xff4428,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 flareCore.scale.set(2.2,2.2,1);flareRoot.add(flareCore);
 const flareHalo=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xff2210,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));
 flareHalo.scale.set(7.5,7.5,1);flareRoot.add(flareHalo);
 // Keep the number of lights in the outdoor shader stable. Changing it
 // during the first flare otherwise relinks every lit outdoor material.
 const flareLight=new T.PointLight(0xff4228,0,38,1.5);root.add(flareLight);
 const flareSmoke=[];
 for(let i=0;i<14;i++){
  const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xc96858,transparent:true,opacity:0,depthWrite:false}));
  sp.scale.set(1.8,1.8,1);root.add(sp);flareSmoke.push({sp,age:99,x:0,y:0,z:0,vx:0})
 }

 // 2. Distant crossing searchlights (two additive cone beams behind ruins)
 const beamRoot=group(root);beamRoot.visible=false;
 // A narrow origin at the skyline opens into a soft, disappearing cone.
 const beamGeo=new T.CylinderGeometry(4.12,.052,34,42,10,true);
 beamGeo.translate(0,17,0);
 const beamMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending,
  uniforms:{alpha:{value:0},tint:{value:new T.Color(0xc9e0ff)}},
  vertexShader:'varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:`uniform float alpha;
   uniform vec3 tint;
   varying vec2 vUv;
   varying vec3 vN,vV;
   void main(){
    float core=pow(abs(dot(normalize(vN),normalize(vV))),3.6);
    float fade=smoothstep(0.,.098,vUv.y)*(1.-smoothstep(.096,1.,vUv.y));
    gl_FragColor=vec4(tint,alpha*core*fade*.158);
   }`
 });
 const beamA=new T.Mesh(beamGeo,beamMat);beamA.position.set(-14,1.348,-36);beamRoot.add(beamA);
 const beamB=new T.Mesh(beamGeo,beamMat);beamB.position.set(15,1.382,-39);beamRoot.add(beamB);

 // 3. Distant survivor convoy (4 vehicles: warm headlights + faint red taillights)
 const convoyRoot=group(root);convoyRoot.visible=false;
 const convoyCars=[];
 for(let i=0;i<4;i++){
  const g=group(convoyRoot);
  const head=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffe4ad,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  head.scale.set(1.35,.85,1);head.position.set(.4,0,0);g.add(head);
  const tail=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xff3b24,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  tail.scale.set(.75,.55,1);tail.position.set(-.65,0,0);g.add(tail);
  convoyCars.push({g,head,tail,gap:i*4.6+i*.7,phase:i*1.9})
 }

 // 4. Flapping winter crows silhouette flock
 const crowRoot=group(root);crowRoot.visible=false;
 const crowMat=new T.MeshBasicMaterial({color:0x111519,side:T.DoubleSide});
 const wingGeo=new T.BufferGeometry();
 wingGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0, .42,.04,-.06, .18,0,.22],3));
 const crows=[];
 for(let i=0;i<14;i++){
  const g=group(crowRoot);
  const body=new T.Mesh(new T.BoxGeometry(.09,.06,.34),crowMat);g.add(body);
  const wL=new T.Mesh(wingGeo,crowMat);g.add(wL);
  const wR=new T.Mesh(wingGeo,crowMat);wR.scale.x=-1;g.add(wR);
  crows.push({g,wL,wR,ox:(i%5-2)*1.65+(i*.37%1),oy:Math.sin(i*2.1)*1.15,oz:-11.5-(i%4)*2.4,spd:.85+(i%3)*.12,ph:i*1.13})
 }

 // 5. High-altitude polar substorm / aurora veil
 const auroraMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  uniforms:{time:tm,strength:{value:0},wet:climate},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float time,strength,wet;varying vec2 vUv;
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
   void main(){
    float x=vUv.x*5.5+time*.09;
    float wave=n(vec2(x,time*.06))*.65+n(vec2(x*2.4-time*.13,vUv.y*1.4))*.35;
    float curtain=smoothstep(.28,.86,wave)*smoothstep(0.,.22,vUv.y)*pow(1.-vUv.y,1.45);
    float edge=smoothstep(0.,.18,vUv.x)*smoothstep(0.,.18,1.-vUv.x);
    float rays=.62+.38*sin(vUv.x*46.+time*.7+wave*5.);
    vec3 col=mix(vec3(.16,.86,.62),vec3(.42,.38,.92),smoothstep(.22,.82,vUv.y));
    col=mix(col,vec3(.74,.62,.42),wet*.55);
    gl_FragColor=vec4(col,strength*curtain*edge*rays*.52);
   }`
 });
 const auroraGeo=new T.CylinderGeometry(38,38,16,42,1,true,pi*.72,pi*.56);
 const auroraMesh=new T.Mesh(auroraGeo,auroraMat);
 auroraMesh.position.set(0,11.5,-2);auroraMesh.visible=false;root.add(auroraMesh);

 let active=null,elapsed=0,duration=16,nextIn=18,lastPick='',flareX=0,convoyDir=1,smokeTimer=0,smokeIdx=0;
 const durations={flare:16,searchlight:18,convoy:19,crows:13,aurora:24};

 function trigger(id=''){
  if(S.travel||flight.active)return false;
  const choices=available();
  let pick=id;
  if(!pick){
   let idx=Math.floor(Math.random()*choices.length);
   if(choices[idx][0]===lastPick)idx=(idx+1)%choices.length;
   pick=choices[idx][0]
  }else if(!choices.some(([k])=>k===pick))return false;
  if(active)hideAll();
  lastPick=pick;
  active=pick;elapsed=0;duration=durations[pick]||16;
  flareX=(Math.random()-.5)*11;convoyDir=Math.random()<.5?1:-1;
  smokeTimer=0;
  for(const s of flareSmoke){s.age=99;s.sp.material.opacity=0}
  if(typeof ambientSound==='function'&&!S.blinds)ambientSound(pick);
  return true
 }
 function hideAll(){
  flareRoot.visible=beamRoot.visible=convoyRoot.visible=crowRoot.visible=auroraMesh.visible=false;
  for(const s of flareSmoke)s.sp.material.opacity=0;
  flareLight.intensity=0;wash.set(0,0,0,0)
 }

 animators.push((t,dt)=>{
  if(S.travel||flight.active||S.event){
   if(active){active=null;hideAll()}
   return
  }
  if(!active){
   wash.w*=Math.exp(-dt*3);
   if(!S.blinds){
    nextIn-=dt;
    if(nextIn<=0){trigger();nextIn=28+Math.random()*24}
   }
   return
  }
  elapsed+=dt;
  const p=clamp(elapsed/duration,0,1);
  if(p>=1){active=null;hideAll();nextIn=26+Math.random()*24;return}
  const env=Math.min(1,p*6.5)*Math.min(1,(1-p)*5),nF=horizon.night.value;
  wash.set(0,0,0,0);

  if(active==='flare'){
   flareRoot.visible=true;
   const rise=p<.16?p/.16:1;
   const drop=p<.16?0:(p-.16)/.84;
   const x=flareX+drop*2.6*(1+gustForce()*.8)+Math.sin(t*2.1)*.18;
   const y=p<.16?-1.2+rise*11.6:10.4-drop*8.4;
   const z=-23-drop*2;
   flareRoot.position.set(x,y,z);
   const flicker=.82+.18*Math.sin(t*31)+.09*Math.cos(t*47);
   const vis=env*flicker;
   flareCore.material.opacity=vis;
   flareHalo.material.opacity=vis*.58;
   flareCore.scale.setScalar(1.6+vis*1.1);
   flareLight.position.copy(flareRoot.position);flareLight.intensity=vis*9.5;
   wash.set(1,.28,.16,vis*.52*(.45+.55*nF));
   smokeTimer+=dt;
   if(smokeTimer>.22){
    smokeTimer=0;
    const s=flareSmoke[smokeIdx++%flareSmoke.length];
    s.age=0;s.x=x;s.y=y;s.z=z;s.vx=-.6-gustForce()*1.6
   }
   for(const s of flareSmoke){
    if(s.age<4.5){
     s.age+=dt;s.x+=s.vx*dt;s.y+=.35*dt;
     s.sp.position.set(s.x,s.y,s.z);
     const k=1-s.age/4.5;
     s.sp.material.opacity=k*k*.34;
     s.sp.scale.setScalar(1.2+s.age*1.1)
    }else s.sp.material.opacity=0
   }
  }else if(active==='searchlight'){
   beamRoot.visible=true;
   const sweepA=Math.sin(elapsed*.48-.6)*.62;
   const sweepB=Math.sin(elapsed*.39+1.1)*.58;
   beamA.rotation.set(.18,0,-.34+sweepA);
   beamB.rotation.set(.15,0,.36+sweepB);
   const inten=env*(.55+.45*nF);
   beamMat.uniforms.alpha.value=inten;
   const graze=Math.exp(-8*sweepA*sweepA)+Math.exp(-8*sweepB*sweepB);
   wash.set(.74,.86,1,inten*Math.min(1,graze)*.42)
  }else if(active==='convoy'){
   convoyRoot.visible=true;
   const base=-28+p*56;
   for(const car of convoyCars){
    const cx=(base-car.gap)*convoyDir;
    const cy=.35+.24*Math.sin(cx*.14+car.phase);
    car.g.position.set(cx,cy,-34);
    car.g.scale.x=convoyDir;
    const edge=1-Math.min(1,Math.max(0,(Math.abs(cx)-20)/10));
    const vis=env*edge*(.5+.5*nF);
    car.head.material.opacity=vis;
    car.tail.material.opacity=vis*.82
   }
   const nearCenter=Math.exp(-((base-6)*(base-6))/90);
   wash.set(1,.84,.58,env*nearCenter*.24*(.4+.6*nF))
  }else if(active==='crows'){
   crowRoot.visible=true;
   const base=-24+p*48;
   for(const c of crows){
    const x=base*c.spd+c.ox;
    const y=3.9+c.oy+Math.sin(t*1.6+c.ph)*.38-p*1.1;
    c.g.position.set(x,y,c.oz);
    c.g.rotation.y=Q;
    const flap=Math.sin(t*(9.5+c.spd*2)+c.ph);
    c.wL.rotation.z=.22+.72*flap;
    c.wR.rotation.z=-.22-.72*flap
   }
  }else if(active==='aurora'){
   auroraMesh.visible=true;
   const strength=env*(.42+.58*nF)*(1-.35*wet);
   auroraMat.uniforms.strength.value=strength;
   wash.set(.26,.85,.66,strength*.28)
  }
 });

 return {
  // Non-owning references, one per variant. They stay hidden until triggered.
  prepare(visible){visible.children.push(beamA,auroraMesh,flareCore,flareSmoke[0].sp,crows[0].wL)},
  get list(){return available()},
  wash,
  trigger,
  current:()=>active?list.find(x=>x[0]===active):null
 }
})();
