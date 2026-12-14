// Procedural GPU-instanced 3D apocalyptic skyline, harbor silhouettes, and alpine pine ridges.
// Adds genuine 3D parallax around the RV (including 360-degree rooftop Sky-Loft views) in <12 draw calls.
const instancedWorld=(()=>{
 const root=group(far);
 const siteGroups=[group(root),group(root),group(root)];
 let seed=20010918;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const dummy=new T.Object3D(),col=new T.Color();

 // Shared procedural apocalyptic concrete/facade shader with rain streaks, snow-capped roofs,
 // scattered flickering warm survivor windows, and seamless distance fog into the sky dome.
 const facadeMat=new T.ShaderMaterial({
  uniforms:{...horizon,rain:climate,time:tm},
  vertexShader:`
   varying vec3 wp,wNorm,vCol;varying vec2 vUv;varying float vSeed;
   void main(){
    vUv=uv;
    #ifdef USE_INSTANCING_COLOR
     vCol=instanceColor;
    #else
     vCol=vec3(.55);
    #endif
    mat4 im=mat4(1.);
    #ifdef USE_INSTANCING
     im=instanceMatrix;
    #endif
    vec4 w=modelMatrix*im*vec4(position,1.);
    wp=w.xyz;
    wNorm=normalize(mat3(modelMatrix)*mat3(im)*normal);
    vSeed=fract(sin(dot(im[3].xz,vec2(12.9898,78.233)))*43758.5453);
    gl_Position=projectionMatrix*viewMatrix*w;
   }`,
  fragmentShader:skyParams+`
   uniform float rain,time;
   varying vec3 wp,wNorm,vCol;varying vec2 vUv;varying float vSeed;
   void main(){
    float up=smoothstep(.45,.88,wNorm.y);
    // Concrete panel grid & weathered vertical rain-grime streaks
    float grime=wn(vec2(wp.x*.28+wp.z*.28,wp.y*.12));
    float seamX=smoothstep(.04,.09,abs(fract((wp.x+wp.z)*.24)-.5));
    float seamY=smoothstep(.03,.08,abs(fract(wp.y*.31)-.5));
    vec3 base=vCol*(.72+.36*grime)*(.86+.14*seamX*seamY);
    // Directional cold overcast shading
    float ndl=dot(wNorm,normalize(vec3(-.38,.78,-.5)))*.45+.55;
    base*=mix(.65,1.15,ndl);
    // Procedural recessed architectural window grid on vertical walls (realistic scale + mullions)
    float litWin=0.;
    if(up<.3){
     vec2 cell=vec2((wp.x+wp.z)*.82,wp.y*.58);
     vec2 f=fract(cell),id=floor(cell);
     float inWin=smoothstep(.18,.24,f.x)*(1.-smoothstep(.76,.82,f.x))*smoothstep(.20,.26,f.y)*(1.-smoothstep(.74,.80,f.y));
     float mullion=1.-.45*smoothstep(.45,.50,1.-abs(f.x-.5)*2.);
     float mask=step(1.6,wp.y)*step(.22,wh(id+vec2(vSeed*19.,3.1)));
     base=mix(base,base*.28+vec3(.018,.028,.038),inWin*mask*.82);
     // Subtle warm survivor apartment windows veiled by fog at dusk/night
     float alive=step(.952,wh(id+vec2(vSeed*43.,7.7)));
     float pulse=.88+.12*sin(time*(.9+wh(id)*1.8)+vSeed*12.);
     float shadeY=.55+.45*(1.-f.y);
     litWin=inWin*mullion*mask*alive*pulse*shadeY*(.22+.78*night);
    }
    // Snow accumulation on flat rooftops & upper ledges when not raining
    float snowMask=up*(1.-rain)*(1.-cinder)*(1.-pall.z);
    base=mix(base,vec3(.72,.78,.84)*(.84+.24*wn(wp.xz*.35)),snowMask*.86);
    // Wet darkening & faint specular sheen during rain
    base*=1.-rain*.22;
    vec3 viewDir=normalize(cameraPosition-wp);
    float fres=pow(1.-max(0.,dot(wNorm,viewDir)),3.5)*rain*.18;
    base+=vec3(.18,.24,.30)*fres;
    // Seamless exponential distance fog into exterior atmosphere (including soft mist veil over lit windows)
    float d=length(wp-cameraPosition);
    float fogAmt=clamp(1.-exp(-.00028*d*d)-.02,0.,.94);
    vec3 fogCol=noct(mix(mix(vec3(.50,.58,.67),vec3(.11,.15,.18),rain),vec3(.26,.13,.07),cinder))+arc*vec3(.12,.16,.21);
    vec3 c=noct(base*mix(vec3(1.),vec3(.36,.24,.20),cinder));
    c+=vec3(.68,.40,.16)*litWin*(1.-fogAmt*.58);
    c+=arc*vec3(.14,.20,.28)*(.4+.6*up);
    c=mix(c,fogCol,fogAmt);
    gl_FragColor=vec4(c,1.);
   }`
 });

 // Shared instanced rusted steel / industrial silhouette material (cranes, water towers, antennas, pylons)
 const steelMat=new T.ShaderMaterial({
  uniforms:{...horizon,rain:climate},
  vertexShader:`
   varying vec3 wp,wNorm,vCol;
   void main(){
    #ifdef USE_INSTANCING_COLOR
     vCol=instanceColor;
    #else
     vCol=vec3(.32,.34,.35);
    #endif
    mat4 im=mat4(1.);
    #ifdef USE_INSTANCING
     im=instanceMatrix;
    #endif
    vec4 w=modelMatrix*im*vec4(position,1.);
    wp=w.xyz;wNorm=normalize(mat3(modelMatrix)*mat3(im)*normal);
    gl_Position=projectionMatrix*viewMatrix*w;
   }`,
  fragmentShader:skyParams+`
   uniform float rain;varying vec3 wp,wNorm,vCol;
   void main(){
    float up=smoothstep(.4,.85,wNorm.y);
    float ndl=dot(wNorm,normalize(vec3(-.3,.8,-.5)))*.4+.6;
    vec3 base=vCol*ndl;
    base=mix(base,vec3(.70,.76,.82),up*(1.-rain)*(1.-cinder)*.75);
    vec3 c=noct(base*mix(vec3(1.),vec3(.35,.22,.18),cinder))+arc*vec3(.14,.20,.28);
    float d=length(wp-cameraPosition);
    float fogAmt=clamp(1.-exp(-.00024*d*d)-.04,0.,.93);
    vec3 fogCol=noct(mix(mix(vec3(.52,.60,.69),vec3(.12,.16,.19),rain),vec3(.26,.13,.07),cinder))+arc*vec3(.12,.16,.21);
    gl_FragColor=vec4(mix(c,fogCol,fogAmt),1.);
   }`
 });

 // Shared instanced snow-dusted alpine conifer material (wind sway + snow caps)
 const pineMat=new T.ShaderMaterial({
  uniforms:{...horizon,rain:climate,time:tm,gale},
  vertexShader:`
   uniform float time,gale;varying vec3 wp,wNorm,vCol;varying float hNorm;
   void main(){
    hNorm=clamp(position.y+.5,0.,1.);
    #ifdef USE_INSTANCING_COLOR
     vCol=instanceColor;
    #else
     vCol=vec3(.11,.17,.14);
    #endif
    mat4 im=mat4(1.);
    #ifdef USE_INSTANCING
     im=instanceMatrix;
    #endif
    vec3 p=position;
    float sway=sin(time*1.6+im[3].x*.35+im[3].z*.28)*(.06+.18*gale)*hNorm*hNorm;
    p.x+=sway;
    vec4 w=modelMatrix*im*vec4(p,1.);
    wp=w.xyz;wNorm=normalize(mat3(modelMatrix)*mat3(im)*normal);
    gl_Position=projectionMatrix*viewMatrix*w;
   }`,
  fragmentShader:skyParams+`
   uniform float rain;varying vec3 wp,wNorm,vCol;varying float hNorm;
   void main(){
    float needle=wn(wp.xz*2.6+wp.y*1.9)*.65+wn(wp.xz*6.4-wp.y*3.2)*.35;
    float up=smoothstep(.25,.78,wNorm.y)*(.55+.65*needle);
    float snow=up*(.38+.62*hNorm)*(1.-rain)*(1.-cinder)*(1.-pall.z);
    vec3 base=mix(vCol*(.45+.55*needle)*(.55+.45*hNorm),vec3(.62,.70,.78),snow*.78);
    vec3 c=noct(base*mix(vec3(1.),vec3(.38,.25,.20),cinder))+arc*vec3(.12,.17,.24);
    float d=length(wp-cameraPosition);
    float fogAmt=clamp(1.-exp(-.00032*d*d)+.06,0.,.95);
    vec3 fogCol=noct(mix(mix(vec3(.50,.58,.67),vec3(.11,.15,.18),rain),vec3(.26,.13,.07),cinder))+arc*vec3(.12,.16,.21);
    gl_FragColor=vec4(mix(c,fogCol,fogAmt),1.);
   }`
 });

 function makeInst(parent,geo,material,list){
  if(!list.length)return null;
  const inst=new T.InstancedMesh(geo,material,list.length);
  for(let i=0;i<list.length;i++){
   const [x,y,z,sx,sy,sz,ry,hex]=list[i];
   dummy.position.set(x,y,z);dummy.rotation.set(0,ry||0,0);dummy.scale.set(sx,sy,sz);
   dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);
   col.setHex(hex);inst.setColorAt(i,col)
  }
  inst.instanceMatrix.needsUpdate=true;
  if(inst.instanceColor)inst.instanceColor.needsUpdate=true;
  inst.frustumCulled=false;parent.add(inst);return inst
 }

 const boxGeo=new T.BoxGeometry(1,1,1);
 const cylGeo=new T.CylinderGeometry(.5,.5,1,10);
 const coneGeo=new T.ConeGeometry(.5,1,7);
 const beacons=[];

 // --- SITE 0 (松岭隘口): 44 procedural ruined Soviet/industrial blocks, water towers, chimneys & flank pines ---
 {
  const blocks=[],roofs=[],masts=[],pines=[];
  const tones=[0x6d7270,0x5c6365,0x78746a,0x645e58,0x555d60,0x7b6e61];
  const addBlock=(x,z,w,h,d,ry)=>{
   const baseY=-7.2+h*.5,tone=tones[Math.floor(rand()*tones.length)];
   blocks.push([x,baseY,z,w,h,d,ry,tone]);
   // Stepped rooftop penthouse or mechanical room
   if(rand()<.72){
    const pw=w*(.35+rand()*.32),pd=d*(.35+rand()*.32),ph=1.2+rand()*2.1;
    blocks.push([x+(rand()-.5)*w*.2,baseY+h*.5+ph*.5,z+(rand()-.5)*d*.2,pw,ph,pd,ry,0x4c5255])
   }
   // Cylindrical rooftop water tank or chimney
   if(rand()<.55){
    const r=.65+rand()*.75,ch=2.0+rand()*3.8;
    roofs.push([x+(rand()-.5)*w*.28,baseY+h*.5+ch*.5,z+(rand()-.5)*d*.28,r*2,ch,r*2,0,rand()<.5?0x5a463b:0x4b5356])
   }
   // Rooftop antenna mast
   if(rand()<.48){
    const mh=3.5+rand()*5.2,mx=x+(rand()-.5)*w*.3,mz=z+(rand()-.5)*d*.3,topY=baseY+h*.5+mh;
    masts.push([mx,baseY+h*.5+mh*.5,mz,.12,mh,.12,0,0x3a4044]);
    if(mh>7.4)beacons.push({g:siteGroups[0],x:mx,y:topY,z:mz,ph:rand()*6.28})
   }
  };
  // Far urban canyon arc behind the broken viaduct (grounded horizon height behind bridge)
  for(let i=0;i<24;i++){
   const ang=-1.18+i*(2.36/23)+(rand()-.5)*.06;
   const dist=50+rand()*18;
   const x=Math.sin(ang)*dist,z=-Math.cos(ang)*dist;
   const w=5.0+rand()*6.2,d=4.8+rand()*5.8,h=9.5+rand()*12.5;
   addBlock(x,z,w,h,d,ang+(rand()-.5)*.3)
  }
  // Mid-far flanking residential blocks on left & right horizons
  for(const side of [-1,1]){
   for(let i=0;i<10;i++){
    const x=side*(25+rand()*26),z=-38+i*5.2+(rand()-.5)*3.5;
    if(side<0&&x>-26&&z>-24&&z<-6)continue;
    const w=4.6+rand()*5.2,d=4.4+rand()*5.0,h=8.5+rand()*11.5;
    addBlock(x,z,w,h,d,(rand()-.5)*.45)
   }
  }
  // Distant slender multi-tier evergreen silhouettes on flanking ridges (kept far enough to blend softly)
  for(let i=0;i<56;i++){
   const side=i%2?1:-1;
   const x=side*(26+rand()*26),z=-34+rand()*46;
   const h=5.0+rand()*6.5,r=1.05+rand()*.72,by=-2.2-rand()*1.6;
   for(let k=0;k<4;k++){
    const f=k/3;
    pines.push([x,by+h*(.26+f*.22),z,r*(2.0-f*.45),h*.34,r*(2.0-f*.45),rand()*6,k%2?0x192520:0x213029])
   }
  }
  makeInst(siteGroups[0],boxGeo,facadeMat,blocks);
  makeInst(siteGroups[0],cylGeo,steelMat,roofs);
  makeInst(siteGroups[0],cylGeo,steelMat,masts);
  makeInst(siteGroups[0],coneGeo,pineMat,pines)
 }

 // --- SITE 1 (北港码头): distant harbor gantry cranes, stacked weathered containers & breakwater towers ---
 {
  const containers=[],gantries=[],masts=[];
  const cTones=[0x7a4234,0x3f5463,0x6e6246,0x495b52,0x6b4f45,0x52595e];
  for(const side of [-1,1]){
   for(let i=0;i<22;i++){
    const x=side*(20+rand()*28),z=-22-rand()*36;
    const tiers=1+Math.floor(rand()*3);
    for(let k=0;k<tiers;k++){
     containers.push([x,-1.6+k*2.55,z,6.1,2.45,2.45,side*.12+(rand()-.5)*.18,cTones[Math.floor(rand()*cTones.length)]])
    }
   }
   // Tall port gantry cranes on distant breakwater
   for(let j=0;j<4;j++){
    const gx=side*(24+j*9.5),gz=-42-rand()*16;
    gantries.push([gx-2.2,6.5,gz,.75,18,.75,0,0x694537]);
    gantries.push([gx+2.2,6.5,gz,.75,18,.75,0,0x694537]);
    gantries.push([gx,14.5,gz,15.5,1.1,1.2,0,0x784e3d]);
    gantries.push([gx,11.2,gz,5.4,1.2,2.4,0,0x484f52]);
    masts.push([gx,17.2,gz,.18,4.2,.18,0,0x3a4044]);
    beacons.push({g:siteGroups[1],x:gx,y:19.4,z:gz,ph:j*1.6+side})
   }
  }
  makeInst(siteGroups[1],boxGeo,facadeMat,containers);
  makeInst(siteGroups[1],boxGeo,steelMat,gantries);
  makeInst(siteGroups[1],cylGeo,steelMat,masts)
 }

 // --- SITE 2 (枞林水电站): dense layered 3D alpine conifer mountain ridge & steel transmission pylons ---
 {
  const pines=[],trunks=[],pylons=[];
  for(let i=0;i<165;i++){
   const ang=-1.55+rand()*3.1,dist=26+rand()*36;
   const x=Math.sin(ang)*dist,z=-Math.cos(ang)*dist;
   if(Math.abs(x)<14&&z>-36)continue;
   const slope=Math.max(0,(dist-24)*.14);
   const by=-2.2+slope,h=6.5+rand()*9.5,r=2.1+rand()*1.6;
   trunks.push([x,by+h*.2,z,.38,h*.4, .38,0,0x3d332a]);
   pines.push([x,by+h*.36,z,r*2.1,h*.50,r*2.1,rand()*6,0x1d2b25]);
   pines.push([x,by+h*.67,z,r*1.5,h*.45,r*1.5,rand()*6,0x24342c]);
   pines.push([x,by+h*.93,z,r*.92,h*.35,r*.92,rand()*6,0x2b3d34])
  }
  // 6 receding high-voltage lattice pylons along the ridge
  for(let j=0;j<6;j++){
   const px=-32+j*13.5,pz=-42-Math.abs(j-2.5)*4.5,by=1.2+Math.abs(j-2.5)*.9;
   pylons.push([px,by+8.5,pz,1.2,17,1.2,0,0x495256]);
   pylons.push([px,by+12.8,pz,8.4,.42,.55,0,0x555f63]);
   pylons.push([px,by+15.6,pz,6.2,.38,.5,0,0x555f63]);
   beacons.push({g:siteGroups[2],x:px,y:by+17.4,z:pz,ph:j*1.1})
  }
  makeInst(siteGroups[2],cylGeo,steelMat,trunks);
  makeInst(siteGroups[2],coneGeo,pineMat,pines);
  makeInst(siteGroups[2],boxGeo,steelMat,pylons)
 }

 // Blinking red aviation warning beacons atop the tallest masts/cranes/pylons
 const beaconTex=canvasMap(64,64,(c)=>{
  const g=c.createRadialGradient(32,32,2,32,32,30);
  g.addColorStop(0,'rgba(255,140,100,1)');g.addColorStop(.35,'rgba(255,48,24,.68)');g.addColorStop(1,'rgba(255,20,10,0)');
  c.fillStyle=g;c.fillRect(0,0,64,64)
 });
 const beaconSprites=beacons.map(b=>{
  const sp=new T.Sprite(new T.SpriteMaterial({map:beaconTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  sp.position.set(b.x,b.y,b.z);sp.scale.set(1.8,1.8,1);
  b.g.add(sp);return {sp,ph:b.ph}
 });

 animators.push((t)=>{
  const show=!S.travel&&!S.detour;
  for(let i=0;i<3;i++)siteGroups[i].visible=show&&S.site===i;
  if(!show)return;
  const nF=horizon.night.value;
  for(const b of beaconSprites){
   const blink=Math.pow(Math.max(0,Math.sin(t*2.1+b.ph)),5);
   b.sp.material.opacity=(.18+.82*blink)*(.35+.65*nF)
  }
 });

 return {root}
})();
