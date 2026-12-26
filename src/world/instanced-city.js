// Procedural GPU-instanced 3D apocalyptic skyline, harbor silhouettes, and alpine pine ridges.
// Adds genuine 3D parallax around the RV (including 360-degree rooftop Sky-Loft views) in shared batches.
const instancedWorld=(()=>{
 const root=group(far);
 const siteGroups=[group(root),group(root),group(root)];
 let seed=20010918;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const dummy=new T.Object3D(),col=new T.Color();

 // Shared procedural apocalyptic concrete/facade shader with rain streaks, snow-capped roofs,
 // scattered flickering warm survivor windows, and seamless distance fog into the sky dome.
 const facadeMat=new T.ShaderMaterial({
  uniforms:{...horizon,rain:climate,time:tm,passWear},
  vertexShader:`
   varying vec3 wp,wNorm,vCol;varying vec2 vUv;flat varying float vSeed;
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
   uniform float rain,time;uniform vec4 passWear;
   varying vec3 wp,wNorm,vCol;varying vec2 vUv;flat varying float vSeed;
   void main(){
    float up=smoothstep(.45,.88,wNorm.y);
    // Concrete panel grid, brutalist floor-slab ledges & weathered vertical rain-grime streaks
    float grime=wn(vec2(wp.x*.28+wp.z*.28,wp.y*.12));
    float streak=wn(vec2((wp.x-wp.z)*1.45,wp.y*.09+vSeed*7.));
    float seamX=smoothstep(.04,.09,abs(fract((wp.x+wp.z)*.24)-.5));
    float seamY=smoothstep(.03,.08,abs(fract(wp.y*.31)-.5));
    float floorBand=smoothstep(.05,.13,fract(wp.y*.58));
    vec3 base=vCol*(.70+.36*grime)*(.86+.14*seamX*seamY)*mix(.76,1.04,floorBand);
    // Subtle dark rainwater runoff stains beneath parapets & ledges
    base*=1.-smoothstep(.58,.92,streak)*(1.-up)*.24;
    // Directional cold overcast shading
    float ndl=dot(wNorm,normalize(vec3(-.38,.78,-.5)))*.45+.55;
    base*=mix(.62,1.16,ndl);
    // Procedural recessed architectural window grid on vertical walls (realistic scale + mullions)
    float litWin=0.;
    vec3 winCol=vec3(.68,.40,.16);
    if(up<.3){
     vec2 cell=vec2((wp.x+wp.z)*.82,wp.y*.58);
     vec2 f=fract(cell),id=floor(cell);
     float inWin=smoothstep(.18,.24,f.x)*(1.-smoothstep(.76,.82,f.x))*smoothstep(.20,.26,f.y)*(1.-smoothstep(.74,.80,f.y));
     float sillAO=1.-.26*smoothstep(.0,.18,f.y)*(1.-smoothstep(.18,.26,f.y));
     float mullion=1.-.45*smoothstep(.45,.50,1.-abs(f.x-.5)*2.);
     float mask=step(1.6,wp.y)*step(.22,wh(id+vec2(vSeed*19.,3.1)));
     base*=sillAO;
     base=mix(base,base*.26+vec3(.018,.028,.038),inWin*mask*.84);
     // Subtle warm tungsten & occasional cool emergency-lamp survivor windows veiled by fog at dusk/night
     float cellR=wh(id+vec2(vSeed*43.,7.7));
     float alive=step(.948,cellR)*step(passWear.y*.97,wh(id+vec2(8.4,vSeed*9.)));
     float pulse=.88+.12*sin(time*(.9+wh(id)*1.8)+vSeed*12.);
     float shadeY=.55+.45*(1.-f.y);
     litWin=inWin*mullion*mask*alive*pulse*shadeY*(.24+.76*night);
     winCol=mix(vec3(.74,.44,.18),vec3(.34,.58,.72),step(.984,cellR));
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
    float fogAmt=clamp(1.-exp(-mix(.000188,.00028,max(port,dam))*d*d)-.02,0.,.94);
    vec3 fogCol=noct(mix(mix(vec3(.50,.58,.67),vec3(.11,.15,.18),rain),vec3(.26,.13,.07),cinder))+arc*vec3(.12,.16,.21);
    vec3 c=noct(base*mix(vec3(1.),vec3(.36,.24,.20),cinder));
    c+=winCol*litWin*(1.-fogAmt*.56);
    c+=arc*vec3(.14,.20,.28)*(.4+.6*up);
    c=mix(c,fogCol,fogAmt);
    gl_FragColor=vec4(c,1.);
   }`
 });

 // Shared instanced rusted steel / industrial silhouette material (cranes, water towers, antennas, pylons)
 const steelMat=new T.ShaderMaterial({
  uniforms:{...horizon,rain:climate,firSnow},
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
   uniform float rain,firSnow;varying vec3 wp,wNorm,vCol;
   void main(){
    float up=smoothstep(.4,.85,wNorm.y);
    float ndl=dot(wNorm,normalize(vec3(-.3,.8,-.5)))*.4+.6;
    vec3 base=vCol*ndl;
    if(port>.5){
     vec2 uv=vec2(wp.x+wp.z*.61,wp.y+.13*wp.z);
     float wear=.61*wn(uv*vec2(11.2,1.13))+.39*wn(uv*vec2(4.3,.51));
     base=mix(base,vec3(.111,.039,.015)*ndl,smoothstep(.61,.83,wear)*.68)*(.78+wear*.39);
    }
    base=mix(base,vec3(.70,.76,.82),up*(1.-rain)*(1.-cinder)*mix(.75,.076+.188*firSnow,dam));
    base*=mix(vec3(1.),vec3(.46,.52,.57),dam);
    vec3 c=noct(base*mix(vec3(1.),vec3(.35,.22,.18),cinder))+arc*vec3(.14,.20,.28);
    float d=length(wp-cameraPosition);
    float fogAmt=clamp(1.-exp(-mix(.00024,.000061,dam)*d*d)-.04,0.,.93);
    vec3 fogCol=noct(mix(mix(vec3(.52,.60,.69),vec3(.12,.16,.19),rain),vec3(.26,.13,.07),cinder))+arc*vec3(.12,.16,.21);
    gl_FragColor=vec4(mix(c,fogCol,fogAmt),1.);
   }`
 });

 // Shared instanced snow-dusted alpine conifer material (wind sway + snow caps)
 const pineMat=new T.ShaderMaterial({
  uniforms:{...horizon,rain:climate,time:tm,gale,firSnow},
  vertexShader:`
   uniform float time,gale,dam;varying vec3 wp,wNorm,vCol;varying float hNorm;uniform float firSnow;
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
    p.x+=sway*(dam>.5?.136-.074*firSnow:1.);
    vec4 w=modelMatrix*im*vec4(p,1.);
    wp=w.xyz;
    // The crowns are scaled much more in height than in width.
    vec3 scale2=vec3(dot(im[0].xyz,im[0].xyz),dot(im[1].xyz,im[1].xyz),dot(im[2].xyz,im[2].xyz));
    wNorm=normalize(mat3(modelMatrix)*mat3(im)*(normal/scale2));
    gl_Position=projectionMatrix*viewMatrix*w;
   }`,
  fragmentShader:skyParams+`
   uniform float rain;varying vec3 wp,wNorm,vCol;varying float hNorm;uniform float firSnow;
   void main(){
    float needle=wn(wp.xz*2.6+wp.y*1.9)*.65+wn(wp.xz*6.4-wp.y*3.2)*.35;
    float up=smoothstep(.09,.55,wNorm.y)*smoothstep(.25,.77,needle);
    float snow=up*(.38+.62*hNorm)*(1.-rain)*(1.-cinder)*(1.-pall.z);
    vec3 base=mix(vCol*(.45+.55*needle)*(.55+.45*hNorm),vec3(.62,.70,.78),snow*.78);
    if(dam>.5){
     float bough=wn(wp.xz*2.4-wp.y*1.62);
     float winter=(1.-cinder)*(.24*firSnow+(1.-rain)*(.85-.21*firSnow));
     float frost=smoothstep(.4-.14*firSnow,.69,bough*.28+needle*.39+max(0.,wNorm.y)*.44);
     base=mix(vCol*(.37+needle*.66),vec3(.448,.52,.568)*(.38+.57*needle),winter*(.11+.82*frost));
    }
    vec3 c=noct(base*mix(vec3(1.),vec3(.38,.25,.20),cinder))+arc*vec3(.12,.17,.24);
    float d=length(wp-cameraPosition);
    float fogAmt=clamp(1.-exp(-mix(.00032,.000126,dam)*d*d)+.06,0.,.95);
    vec3 fogCol=noct(mix(mix(vec3(.50,.58,.67),vec3(.11,.15,.18),rain),vec3(.26,.13,.07),cinder))+arc*vec3(.12,.16,.21);
    gl_FragColor=vec4(mix(c,fogCol,fogAmt),1.);
   }`
 });

 function makeInst(parent,geo,material,list){
  if(!list.length)return null;
  const inst=new T.InstancedMesh(geo,material,list.length);
  for(let i=0;i<list.length;i++){
   const [x,y,z,sx,sy,sz,ry,hex,rz]=list[i];
   dummy.position.set(x,y,z);dummy.rotation.set(0,ry||0,rz||0);dummy.scale.set(sx,sy,sz);
   dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);
   col.setHex(hex);inst.setColorAt(i,col)
  }
  inst.instanceMatrix.needsUpdate=true;
  if(inst.instanceColor)inst.instanceColor.needsUpdate=true;
  inst.frustumCulled=false;parent.add(inst);return inst
 }

 const boxGeo=new T.BoxGeometry(1,1,1);
 const cylGeo=new T.CylinderGeometry(.5,.5,1,10);
 // Three staggered sprays per crown. Shared by both ridges without
 // extra draws or changes to the seeded positions of other scenery.
 const coneGeo=(()=>{
  const points=[];
  for(let k=0;k<3;k++){
   const rim=[];
   for(let j=0;j<12;j++){
    const phi=j*Math.PI/6+k*1.39,tip=j%2===0;
    const r=(.49-.115*k)*(tip?1:.64)*(.95+.14*Math.sin(4.7*j+2.6*k));
    const y=-.45+.326*k+(tip?-.042:.089)+.046*Math.sin(j*3.7+k);
    rim.push([r*Math.sin(phi),y,r*Math.cos(phi)])
   }
   const peak=[0,[.12,.36,.5][k],0];
   for(let j=0;j<rim.length;j++)points.push(...rim[j],...rim[(j+1)%rim.length],...peak)
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.computeVertexNormals();
  return geo
 })();
 const beacons=[],chimneys=[];

 // --- SITE 0 (松岭隘口): 58 procedural ruined Soviet/industrial blocks, billboards, chimneys & 360° flank pines ---
 {
  const blocks=[],roofs=[],masts=[],pines=[],frames=[];
  const tones=[0x6d7270,0x5c6365,0x78746a,0x645e58,0x555d60,0x7b6e61];
  const addBlock=(x,z,w,h,d,ry)=>{
   const baseY=-7.2+h*.5,tone=tones[Math.floor(rand()*tones.length)];
   blocks.push([x,baseY,z,w,h,d,ry,tone]);
   // Stepped rooftop penthouse or mechanical room
   if(rand()<.72){
    const pw=w*(.35+rand()*.32),pd=d*(.35+rand()*.32),ph=1.2+rand()*2.1;
    blocks.push([x+(rand()-.5)*w*.2,baseY+h*.5+ph*.5,z+(rand()-.5)*d*.2,pw,ph,pd,ry,0x4c5255])
   }
   // Cylindrical rooftop water tank or smoking chimney
   if(rand()<.55){
    const r=.65+rand()*.75,ch=2.0+rand()*3.8,cx=x+(rand()-.5)*w*.28,cz=z+(rand()-.5)*d*.28;
    const isStack=rand()<.45;
    roofs.push([cx,baseY+h*.5+ch*.5,cz,r*(isStack?1.15:2),ch,r*(isStack?1.15:2),0,isStack?0x5a463b:0x4b5356]);
    if(isStack&&chimneys.length<7&&z<-22)chimneys.push({g:siteGroups[0],x:cx,y:baseY+h*.5+ch+.4,z:cz,ph:rand()*6.28})
   }
   // Weathered steel rooftop billboard frame on select blocks
   if(rand()<.26&&h>12){
    const by=baseY+h*.5+1.8;
    frames.push([x,by,z,w*.76,2.1,.28,ry,0x494540]);
    frames.push([x-w*.26,by-1.2,z,.18,2.2,.18,ry,0x373c3f]);
    frames.push([x+w*.26,by-1.2,z,.18,2.2,.18,ry,0x373c3f])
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
  // Rear-horizon ruined blocks & collapsed overpass piers visible from Rear Glass Veranda & 360° Sky-Loft
  for(let i=0;i<14;i++){
   const ang=-.95+i*(1.90/13)+(rand()-.5)*.07;
   const dist=36+rand()*22;
   const x=Math.cos(ang)*dist+8,z=Math.sin(ang)*dist;
   const w=4.8+rand()*5.8,d=4.6+rand()*5.2,h=8.5+rand()*12.5;
   addBlock(x,z,w,h,d,ang+(rand()-.5)*.35)
  }
  // Rear broken viaduct piers & deck segments stepping into the snowy canyon behind the RV (+X)
  for(let p=0;p<4;p++){
   const px=22+p*9.2,pz=-3.5+p*1.6;
   blocks.push([px,-3.6,pz,1.6,7.6,2.2,.14,0x646867]);
   if(p<3)blocks.push([px+4.4,.35,pz+.7,8.4,.95,4.2,.16,0x585e60])
  }
  // Distant slender multi-tier evergreen silhouettes on flanking & rear ridges (full 360° snow canyon)
  for(let i=0;i<84;i++){
   const rearRing=i>=56;
   const side=i%2?1:-1;
   const x=rearRing?(18+rand()*36):(side*(26+rand()*26));
   const z=rearRing?(-28+rand()*56):(-34+rand()*46);
   if(rearRing&&Math.abs(z)<6&&x<24)continue;
   const h=5.0+rand()*6.8,r=1.05+rand()*.74,by=-3.6-rand()*1.6;
   for(let k=0;k<4;k++){
    const f=k/3;
    pines.push([x,by+h*(.26+f*.22),z,r*(2.0-f*.45),h*.34,r*(2.0-f*.45),rand()*6,k%2?0x192520:0x213029])
   }
  }
  makeInst(siteGroups[0],boxGeo,facadeMat,blocks);
  makeInst(siteGroups[0],boxGeo,steelMat,frames);
  makeInst(siteGroups[0],cylGeo,steelMat,roofs);
  makeInst(siteGroups[0],cylGeo,steelMat,masts);
  makeInst(siteGroups[0],coneGeo,pineMat,pines)
 }

 // --- SITE 1 (北港码头): distant harbor gantry cranes, stacked weathered containers & breakwater towers ---
 {
  const containers=[],gantries=[],masts=[],lanes=[];
  // Real lengths and aligned corner castings keep tiers off neighbouring bays.
  function store(x,z,y,heading,paint){
   containers.push([x,y,z,6.1,2.45,2.45,heading,paint]);
   const c=Math.cos(heading),s=Math.sin(heading);
   for(const u of [-1,1]){
    containers.push([x+u*3.001*c,y,z-u*3.001*s,.118,2.452,2.553,heading,0x353e43]);
    containers.push([x,y+u*1.144,z,6.06,.157,2.504,heading,0x474341])
   }
   for(let j=-6;j<=6;j++){
    const q=j*.44;
    containers.push([x+c*q+s*1.23,y,z-s*q+c*1.23,.117,2.149,.154,heading,paint])
   }
  }
  const cTones=[0x7a4234,0x3f5463,0x6e6246,0x495b52,0x6b4f45,0x52595e];
  for(const side of [-1,1]){
   for(let i=0;i<22;i++){
    const x=side*(20+(i%4)*9.12+.23*rand()-(i===18?1.77:0)+(side>0&&i===12?2.1:0)),z=-20-Math.floor(i/4)*4.01-.23*rand();
    const tiers=1+Math.floor(rand()*3);
    for(let k=0;k<tiers;k++){
     const shade=rand();
     store(x,z,-1.6+k*2.453,side*.09,cTones[(Math.floor(rand()*cTones.length)+(shade>.78?1:0))%cTones.length])
    }
   }
   // Tall port gantry cranes on distant breakwater
   for(let j=0;j<4;j++){
    const gx=side*(24+j*9.5),gz=-46-(j%2)*9-rand()*2;
    const index=lanes.length,lane={index,gx,gz,first:gantries.length};
    const rust=0x674137,dark=0x353d42;
    const bar=(a,b,c,d,z,w,color,depth=w)=>{
     gantries.push([gx+(a+c)/2,(b+d)/2,gz+z,Math.hypot(c-a,d-b),w,depth,0,color,Math.atan2(d-b,c-a)])
    };
    for(const z of [-.92,.92]){
     for(const u of [-1,1]){
      bar(u*2.46,-3,u*1.88,14.74,z,.38,rust);
      bar(u*2,8.67,-u*2,4.1,z,.133,dark);
      bar(u*1.92,8.99,-u*1.82,13.69,z,.119,dark);
      bar(0,17.19,u*6.57,14.95,z,.084,dark)
     }
     for(const h of [4.39,8.76,13.71])bar(-2.49,h,2.49,h,z,.23,dark);
     for(const h of [13.85,14.98])bar(-7.79,h,7.79,h,z,.188,rust);
     for(let k=-7;k<7;k++)bar(k,13.85+(k%2?0:1.13),k+1,13.85+(k%2?1.13:0),z,.093,rust);
     bar(0,14.87,0,17.2,z,.167,dark)
    }
    bar(-2.47,10.96,2.47,10.96,0,.468,dark,2.65);
    bar(-1.79,12.12,.84,12.12,0,1.87,0x855e49,2.16);
    bar(-1.68,12.45,.67,12.45,1.085,.565,dark,.089);
    bar(-.64,15.19,.64,15.19,0,.51,dark,2.13);
    bar(-7.75,14.29,-6.17,14.29,0,1.44,dark,2.08);
    lane.end=gantries.length;lanes.push(lane);
    masts.push([gx,17.2,gz,.15,4.2,.15,0,dark]);
    beacons.push({g:siteGroups[1],x:gx,y:19.4,z:gz,ph:j*1.6+side,lane})
   }
  }
  // Rear pier container stacks & harbor lighthouse tower (visible from Rear Glass Veranda & Sky-Loft)
  for(let i=0;i<14;i++){
   const x=24+i%4*7.46+rand()*.27,z=-13+Math.floor(i/4)*7.62+rand()*.42;
   const tiers=1+Math.floor(rand()*3);
   for(let k=0;k<tiers;k++){
    const shade=rand();
    store(x,z,-1.6+k*2.453,.08*Math.sin(i),cTones[(Math.floor(rand()*cTones.length)+(shade>.78?1:0))%cTones.length])
   }
  }
  // A gallery around the Fresnel lens and a rust-red daymark on the shaft.
  const lightSteel=0x333a40;
  for(const [y,width,height,c] of [
   [5.9,3.42,16.6,0x968e7a],[8.88,3.47,2.21,0x8c4937],[3.7,3.47,1.84,0x8c4937],
   [13.7,3.71,.42,lightSteel],[14.5,4.32,.67,0x534e47],[14.96,5.04,.26,lightSteel],
   [15.42,2.89,.75,0x6e5950],[17.91,3.35,.282,lightSteel],[18.29,2.73,.49,0x702f24],
   [18.656,1.81,.334,0x6c402f],[19.211,.22,1.35,lightSteel]
  ])masts.push([42,y,-36,width,height,width,0,c]);
  for(let i=0;i<14;i++){
   const a=i*tau/14,b=a+pi/14,c=Math.cos(a),s=Math.sin(a);
   masts.push([42+2.31*c,15.612,-36+2.31*s,.069,1.14,.069,0,lightSteel]);
   masts.push([42+1.373*c,16.83,-36+1.373*s,.109,2.18,.109,0,lightSteel]);
   for(const y of [15.651,16.174])gantries.push([42+2.253*Math.cos(b),y,-36+2.253*Math.sin(b),1.068,.061,.061,-b-Q,lightSteel])
  }
  for(const y of [2.1,6.4,12.2])gantries.push([41.07,y,-34.584,.421,1.201,.136,-.58,lightSteel]);
  beacons.push({g:siteGroups[1],x:42,y:19.91,z:-36,ph:0});
  makeInst(siteGroups[1],boxGeo,steelMat,containers);
  const bridges=makeInst(siteGroups[1],boxGeo,steelMat,gantries);
  const towers=makeInst(siteGroups[1],cylGeo,steelMat,masts);
  const transform=new T.Matrix4(),tmp=new T.Matrix4();
  // Only the first eight masts belong to the moving gantries.
  const bind=inst=>Array.from({length:inst.count},(_,i)=>{const m=new T.Matrix4();inst.getMatrixAt(i,m);return m});
  const frames=bind(bridges),poles=bind(towers);
  let lastDay=-1;
  animators.push(()=>{
   if(lastDay===portAge.day)return;
   lastDay=portAge.day;
   for(const {index,first,end,gx,gz,sp} of lanes){
    const {drop,angle,light}=dayPlanMod.pier.outerBerth(lastDay,index);
    transform.makeTranslation(gx,-2.5-drop,0).multiply(tmp.makeRotationZ(angle)).multiply(tmp.makeTranslation(-gx,2.5,0));
    for(let i=first;i<end;i++)bridges.setMatrixAt(i,tmp.multiplyMatrices(transform,frames[i]));
    towers.setMatrixAt(index,tmp.multiplyMatrices(transform,poles[index]));
    sp.position.set(gx,19.4,gz).applyMatrix4(transform);sp.visible=light
   }
   bridges.instanceMatrix.needsUpdate=towers.instanceMatrix.needsUpdate=true
  })
 }

 // --- SITE 2 (枞林水电站): dense layered 360° 3D alpine conifer mountain ridge & steel transmission pylons ---
 {
  const pines=[],trunks=[];
  for(let i=0;i<210;i++){
   const rearArc=i>=165;
   const ang=rearArc?(-.95+rand()*1.90):(-1.55+rand()*3.1),dist=26+rand()*36;
   const x=rearArc?(Math.cos(ang)*dist+6):(Math.sin(ang)*dist);
   const z=rearArc?(Math.sin(ang)*dist):(-Math.cos(ang)*dist);
   if(!rearArc&&Math.abs(x)<14&&z>-36)continue;
   const slope=Math.max(0,(dist-24)*.14);
   const by=-2.2+slope,height=6.5+rand()*9.5,r=2.1+rand()*1.6;
   // Keep the old line's cut visible. It runs well behind the cable cars.
   const cut=z< -34&&x<9&&x> -42;
   const h=cut?Math.min(height,7.97-by+1.73*Math.sin(x+z)):height;
   const width=r*1.54*Math.min(1,h/8);
   trunks.push([x,by+h*.2,z,.294,h*.43,.294,0,0x3d332a]);
   const spin=rand()*6;rand();rand();
   pines.push([x,by+h*.5,z,width,h,width,spin,0x213530])
  }
  buildAlpineLine(siteGroups[2],steelMat,beacons);
  makeInst(siteGroups[2],cylGeo,steelMat,trunks);
  makeInst(siteGroups[2],firCrown(),pineMat,pines)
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
  if(b.lane)b.lane.sp=sp;
  b.g.add(sp);return {sp,ph:b.ph}
 });

 // Slow drifting smoke wisps from distant industrial chimneys (Site 0)
 const smokeTex=canvasMap(96,96,(c)=>{
  const g=c.createRadialGradient(48,48,6,48,48,44);
  g.addColorStop(0,'rgba(210,218,224,.45)');g.addColorStop(.5,'rgba(170,180,190,.18)');g.addColorStop(1,'rgba(150,160,170,0)');
  c.fillStyle=g;c.fillRect(0,0,96,96)
 });
 const smokePuffs=[];
 for(const ch of chimneys){
  for(let k=0;k<3;k++){
   const sp=new T.Sprite(new T.SpriteMaterial({map:smokeTex,transparent:true,depthWrite:false}));
   ch.g.add(sp);
   smokePuffs.push({sp,x:ch.x,y:ch.y,z:ch.z,ph:ch.ph+k/3})
  }
 }

 // Sweeping harbor lighthouse cone at North Port (Site 1)
 const lhPivot=group(siteGroups[1],42,16.8,-36),lhLens=basic(0xffd998);
 cyl(lhPivot,0,0,0,1.274,2.022,lhLens,1.274,14);
 const lhGeo=new T.ConeGeometry(4.2,44,18,1,true);
 lhGeo.rotateX(Q);lhGeo.translate(0,0,-22);
 const lhMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  uniforms:{alpha:{value:0}},
  vertexShader:'varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float alpha;varying vec2 vUv;varying vec3 vN,vV;void main(){float edge=pow(abs(dot(vN,vV)),1.6);float fade=smoothstep(.0,.23,vUv.y)*pow(vUv.y,1.3);gl_FragColor=vec4(1.,.91,.72,alpha*edge*fade*.28);}'
 });
 lhPivot.add(new T.Mesh(lhGeo,lhMat));

 animators.push((t)=>{
  const show=!S.travel&&!S.detour;
  for(let i=0;i<3;i++)siteGroups[i].visible=show&&S.site===i;
  if(!show)return;
  const nF=horizon.night.value;
  for(const b of beaconSprites){
   const blink=Math.pow(Math.max(0,Math.sin(t*2.1+b.ph)),5);
   b.sp.material.opacity=(.18+.82*blink)*(.35+.65*nF)
  }
  if(S.site===0){
   const wind=typeof gustForce==='function'?gustForce():.3;
   for(const p of smokePuffs){
    const u=(t*.055+p.ph)%1;
    p.sp.position.set(p.x-u*(4.5+wind*6.5),p.y+u*9.5,p.z+Math.sin(t*.4+p.ph*6)*.9);
    const sz=2.2+u*6.8;
    p.sp.scale.set(sz,sz*.75,1);
    p.sp.material.opacity=(1-u)*Math.min(1,u*5)*(.26-.14*nF)*(1.-passWear.value.y)
   }
  }
  if(S.site===1){
   lhPivot.rotation.y=t*.42;
   lhLens.color.setHex(0xffda94).multiplyScalar((.224+nF*.32)*(1+2.3*Math.pow(Math.max(0,Math.cos(t*.42-2.28)),11)));
   lhMat.uniforms.alpha.value=.25+.75*nF
  }
 });

 return {root}
})();
