// Modular 3D RV exterior & interior modifications.
// Exterior mods mount into skyScene (fixed to RV hull, refracted through real window glass);
// interior mods mount into decor/scene and respond live to lighting mood & dimmer.
const rvRig=(()=>{
 const extRoot=group(skyScene),intRoot=group(decor);
 const tacticalMat=pbrCastIron;
 const armorTrim=mat(0x4a5054,{metalness:.62,roughness:.46});
 const jerryMat=mat(0x525d48,{roughness:.62,metalness:.18});
 const moodHex=[0xffcf88,0xff8e4a,0x7cb4ee,0xb6de8c];

 // 1. Roof Electric Searchlight (mounted above main panoramic window in skyScene)
 const searchGroup=group(extRoot,.52,2.28,-1.96);
 box(searchGroup,0,.04,.06,.34,.05,.18,tacticalMat,.01);
 cyl(searchGroup,0,0,0,.048,.07,armorTrim,.048,14);
 const lampHead=group(searchGroup,0,-.045,-.04);
 box(lampHead,0,0,0,.26,.12,.14,tacticalMat,.02);
 const lensMat=basic(0xfff2d6);
 face(lampHead,0,0,-.072,.21,.085,.006,lensMat).rotation.y=pi;
 // Integrate the soft falloff of the searchlight through humid air. Only
 // rasterise the closed cone's exit surface. This avoids visible wedges
 // when looking almost down the axis through the corner of the glass.
 const coneGeo=new T.ConeGeometry(2.65,19,64,1,false);
 coneGeo.rotateX(Q);coneGeo.translate(0,0,-9.5);
 const coneMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
  uniforms:{alpha:{value:0},color:{value:new T.Color(0xfff0d2)},rain:climate,night:horizon.night},
  vertexShader:`
   varying vec3 at,eye;
   void main(){
    eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
    at=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform float alpha,rain,night;
   uniform vec3 color;
   varying vec3 at,eye;
   void main(){
    float scatter=0.;
    vec3 ray=at-eye;
    for(int i=0;i<12;i++){
     vec3 q=eye+ray*((float(i)+.5)/12.);
     float h=-q.z,w=max(.0001,h*.13947);
     float r=dot(q.xy,q.xy)/(w*w);
     float density=max(0.,1.-r);
     float falloff=smoothstep(.13,1.74,h)*(1.-smoothstep(13.48,19.,h));
     scatter+=density*density*falloff/(1.+.092*max(0.,h));
    }
    scatter*=min(1.24,length(ray)/19.)*(.013+.012*rain)*(.68+.32*night);
    gl_FragColor=vec4(color,alpha*scatter);
   }`
 });
 const searchCone=new T.Mesh(coneGeo,coneMat);lampHead.add(searchCone);
 const searchSpot=new T.SpotLight(0xfff1d4,0,38,.44,.62,1.25);
 searchSpot.position.set(0,0,-.08);
 const searchTarget=new T.Object3D();searchTarget.position.set(0,-3.2,-14);
 lampHead.add(searchSpot,searchTarget);searchSpot.target=searchTarget;

 // 2. Tactical Rain Visor & Exterior Armor Grille (main panoramic window in skyScene)
 const visorGroup=group(extRoot);
 const visorHood=group(visorGroup,.52,2.245,-1.96);
 visorHood.rotation.x=-.26;
 box(visorHood,0,0,-.12,4.34,.026,.34,tacticalMat,.006);
 box(visorHood,0,-.016,-.285,4.34,.032,.018,armorTrim,.003);
 for(let x=-1.9;x<=1.95;x+=.64){
  box(visorHood,x,-.015,-.11,.028,.026,.31,armorTrim,.003)
 }
 // Outer heavy frame bars & side corner armor louvers (center view remains wide open)
 box(visorGroup,.52,.835,-1.94,4.28,.026,.042,tacticalMat,.005);
 for(const sx of [-1.54,2.58]){
  box(visorGroup,sx,1.53,-1.94,.042,1.42,.042,tacticalMat,.006);
  for(let y=1.02;y<=2.04;y+=.34){
   const dir=sx<0?1:-1;
   box(visorGroup,sx+dir*.24,y,-1.94,.46,.018,.022,armorTrim,.003)
  }
 }
 // Thin upper tactical wire mesh bars right below the visor
 for(let y of [2.11,2.17])box(visorGroup,.52,y,-1.945,4.22,.011,.014,armorTrim,.002);

 // 3. Overland Roof Rack Silhouette + Whip Antenna (skyScene)
 const rackGroup=group(extRoot);
 box(rackGroup,.52,2.30,-2.08,4.46,.038,.044,tacticalMat,.008);
 box(rackGroup,.52,2.39,-2.12,4.38,.028,.034,armorTrim,.006);
 for(let x=-1.55;x<=2.6;x+=.83){
  box(rackGroup,x,2.345,-2.1,.034,.11,.045,tacticalMat,.005)
 }
 // Strapped expedition fuel cans & dry box peeking from roof edge
 // Low-profile cases leave 16 mm under the extended workshop floor.
 box(rackGroup,-1.05,2.38,-2.14,.42,.12,.18,jerryMat,.015);
 box(rackGroup,-.58,2.38,-2.14,.42,.12,.18,jerryMat,.015);
 box(rackGroup,1.92,2.38,-2.14,.74,.12,.24,tacticalMat,.016);
 // Flexible whip antenna at front-left eaves
 const whip=group(rackGroup,-1.58,2.31,-2.09);
 cyl(whip,0,.38,0,.007,.76,armorTrim,.003,8);
 mesh(whip,new T.SphereGeometry(.018,8,8),basic(0xff5232),0,.77,0);

 // 4. Front Heavy Bullbar & Amber Fog Pods (outside cockpit windshield in skyScene)
 const bullGroup=group(extRoot,-5.98,0,0);
 // Visible upper bullbar loop and corner brush guards over the hood
 box(bullGroup,0,1.03,0,.065,.065,2.78,tacticalMat,.014);
 box(bullGroup,-.04,1.22,0,.052,.052,1.92,tacticalMat,.012);
 for(const sz of [-.94,.94]){
  box(bullGroup,-.02,1.02,sz,.058,.46,.058,tacticalMat,.012);
  // Amber fog light pod
  cyl(bullGroup,.02,1.12,sz*.58,.085,.075,armorTrim,.085,14,0,Q);
  const fogFace=mesh(bullGroup,new T.CircleGeometry(.072,14),basic(0xffb44c),-.022,1.12,sz*.58);
  fogFace.rotation.y=-Q
 }
 const fogLight=new T.PointLight(0xffaa44,0,14,1.7);
 fogLight.position.set(-.35,1.1,0);bullGroup.add(fogLight);

 // 5. Warm Edison Fairy String Lights (main + bedroom panoramic windows in scene/decor)
 const fairyGroup=group(intRoot);
 const cordMat=mat(0x282522,{roughness:.85});
 const bulbMats=[];
 const glowTex=canvasMap(64,64,(c)=>{
  const g=c.createRadialGradient(32,32,2,32,32,30);
  g.addColorStop(0,'rgba(255,250,232,1)');
  g.addColorStop(.35,'rgba(255,214,148,.65)');
  g.addColorStop(1,'rgba(255,180,95,0)');
  c.fillStyle=g;c.fillRect(0,0,64,64)
 });
 const bulbSprites=[];
 function addStrand(x0,x1,yTop,sag,z,arcs,bulbsPerArc){
  const pts=[];
  for(let a=0;a<arcs;a++){
   const xa=lerp(x0,x1,a/arcs),xb=lerp(x0,x1,(a+1)/arcs);
   for(let k=0;k<=8;k++){
    const u=k/8,y=yTop-sag*Math.sin(pi*u);
    pts.push([lerp(xa,xb,u),y,z])
   }
   for(let b=1;b<bulbsPerArc;b++){
    const u=b/bulbsPerArc,bx=lerp(xa,xb,u),by=yTop-sag*Math.sin(pi*u)-.018;
    const bm=basic(0xffdca0);bulbMats.push(bm);
    mesh(fairyGroup,new T.SphereGeometry(.012,8,8),bm,bx,by,z);
    const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffcf88,transparent:true,opacity:.65,blending:T.AdditiveBlending,depthWrite:false}));
    sp.position.set(bx,by,z+.006);sp.scale.set(.12,.12,1);sp.renderOrder=4;
    vfx.add(sp);bulbSprites.push({sp,ph:bx*4.3+a*1.7})
   }
  }
  tube(fairyGroup,pts,.0028,cordMat,pts.length*2)
 }
 addStrand(-1.55,2.58,2.21,.135,-1.735,4,6);
 addStrand(3.28,5.30,2.09,.105,-1.735,2,5);
 const fairyLight=new T.PointLight(0xffcb82,0,3.6,1.8);
 fairyLight.position.set(.52,2.02,-1.56);fairyGroup.add(fairyLight);

 // 6. Hanging Ivy & Brass Wind Chime (upper corners of panoramic window in scene/decor)
 const ivyGroup=group(intRoot);
 // Left hanging planter + cascading ivy vines
 const potHang=group(ivyGroup,-1.35,2.22,-1.65);
 for(let k=0;k<3;k++){
  const a=k*tau/3;
  rod(potHang,[0,0,0],[.068*Math.cos(a),-.24,.068*Math.sin(a)],.0022,brass)
 }
 lathe(potHang,0,-.34,0,[[0,0],[.058,0],[.078,.095],[.074,.112],[.064,.112],[.056,.092]],clay,22);
 const leafA=mat(0x3f5e36,{roughness:.62}),leafB=mat(0x5b7a44,{roughness:.58});
 for(let s=0;s<6;s++){
  const ang=s*1.08+.4,len=.26+(s%3)*.13;
  const x0=.052*Math.cos(ang),z0=.052*Math.sin(ang);
  const vinePts=[];
  for(let k=0;k<=6;k++){
   const u=k/6,vx=x0*(1+u*.85)+Math.sin(u*4+s)*.022,vy=-.25-u*len,vz=z0*(1+u*.4)+.03*u;
   vinePts.push([vx,vy,vz]);
   if(k>0)ball(potHang,vx,vy,vz,.019,.007,.028,k%2?leafA:leafB,8).rotation.set(.4+u*.5,ang+k,.3)
  }
  tube(potHang,vinePts,.0022,leafA,12)
 }
 // Right brass wind chime
 const chime=group(ivyGroup,2.42,2.22,-1.65);
 cyl(chime,0,-.06,0,.048,.008,oak,.048,18);
 rod(chime,[0,0,0],[0,-.06,0],.0022,brass);
 for(let k=0;k<5;k++){
  const a=k*tau/5,h=.13+k*.032;
  const cx=.036*Math.cos(a),cz=.036*Math.sin(a);
  rod(chime,[cx,-.06,cz],[cx,-.09,cz],.0012,brass);
  cyl(chime,cx,-.09-h*.5,cz,.0055,h,brass,.0055,10)
 }
 rod(chime,[0,-.06,0],[0,-.31,0],.0014,brass);
 box(chime,0,-.33,0,.038,.055,.006,wood,.002);

 // 7. Cockpit & Panoramic Sill Ambient LED Trim (scene/decor)
 const dashGroup=group(intRoot);
 const dashStripMat=basic(0xffcf88);
 box(dashGroup,.52,.752,-1.695,4.16,.009,.012,dashStripMat);
 box(dashGroup,4.29,.638,-1.695,2.06,.009,.012,dashStripMat);
 box(dashGroup,-5.12,.90,0,.014,.012,2.55,dashStripMat);
 const dashLight=new T.PointLight(0xffcf88,0,2.8,1.8);
 dashLight.position.set(-4.85,.98,0);dashGroup.add(dashLight);

 const tmpCol=new T.Color();
 animators.push((t)=>{
  const r=activeRig()||rigRestore();
  const eq=r.equipped||0,palette=bedView()||r,moodIdx=palette.mood||0;
  const dimMul=[1,.68,.38][palette.dim||0]||1;
  tmpCol.setHex(moodHex[moodIdx]||moodHex[0]);

  // Visibility from live rig (or preview rig!) — hide 1st-floor lower-hull skyScene parts when upstairs in Sky-Loft
  const inLoft=typeof skyLoft!=='undefined'&&skyLoft.active;
  const hasSearch=!!(eq&1);
  searchGroup.visible=hasSearch;
  visorGroup.visible=!!(eq&2)&&!inLoft;
  rackGroup.visible=!!(eq&4);
  bullGroup.visible=!!(eq&8)&&!inLoft;
  fairyGroup.visible=!!(eq&16);
  ivyGroup.visible=!!(eq&32);
  dashGroup.visible=!!(eq&64);

  // Roof searchlight beam & swivel animation
  const beamMode=hasSearch?(r.beam||0):0;
  const beamOn=beamMode>0&&!windowBlinds();
  searchCone.visible=beamOn;
  const aimShip=strandedLiner.direct(lampHead,searchTarget,searchCone,searchSpot,t,beamOn?beamMode:0);
  if(!aimShip){
   searchTarget.position.set(0,-3.2,-14);searchCone.scale.setScalar(1);
   searchSpot.distance=38;searchSpot.angle=.44
  }
  if(beamOn){
   const yawAng=beamMode===1?Math.sin(t*.46)*.48:0;
   if(!aimShip)lampHead.rotation.set(-.18,yawAng,0,'XYZ');
   const inten=.72+.28*horizon.night.value;
   coneMat.uniforms.alpha.value=inten;
   searchSpot.intensity=18*inten;
   lensMat.color.setHex(0xfff5e0)
  }else{
   lampHead.rotation.set(-.12,0,0,'XYZ');
   coneMat.uniforms.alpha.value=0;
   searchSpot.intensity=0;
   lensMat.color.setHex(0x3a4044)
  }

  // Whip antenna & hanging ivy/chime subtle gust motion
  const g=typeof gustForce==='function'?gustForce():.3;
  if(rackGroup.visible)whip.rotation.z=.04+g*.16*Math.sin(t*4.6);
  if(ivyGroup.visible){
   const sway=.018+.038*g+(S.travel?.045:0);
   chime.rotation.z=Math.sin(t*2.1)*sway;
   chime.rotation.x=Math.cos(t*1.7)*sway*.6;
   potHang.rotation.z=Math.sin(t*1.3+.8)*sway*.45
  }

  // Bullbar fog pods glow softly at dusk/night or when driving
  if(bullGroup.visible){
   fogLight.intensity=(.35+.85*horizon.night.value+(S.travel?.6:0))*2.2
  }else fogLight.intensity=0;

  // Fairy lights synced with cabin lights & mood
  if(fairyGroup.visible){
   const glow=Math.max(.22,level)*dimMul;
   for(let i=0;i<bulbMats.length;i++){
    const shimmer=.88+.12*Math.sin(t*3.2+bulbSprites[i].ph);
    bulbMats[i].color.copy(tmpCol).multiplyScalar(glow*shimmer*1.1);
    bulbSprites[i].sp.visible=true;
    bulbSprites[i].sp.material.color.copy(tmpCol);
    bulbSprites[i].sp.material.opacity=glow*shimmer*.58
   }
   fairyLight.color.copy(tmpCol);
   fairyLight.intensity=glow*.55
  }else{
   for(let i=0;i<bulbSprites.length;i++)bulbSprites[i].sp.visible=false;
   fairyLight.intensity=0
  }

  // Cockpit & sill LED accent trim
  if(dashGroup.visible){
   const glow=Math.max(.25,level)*dimMul;
   dashStripMat.color.copy(tmpCol).multiplyScalar(glow*.95);
   dashLight.color.copy(tmpCol);
   dashLight.intensity=glow*.48
  }else dashLight.intensity=0
 });

 return {extRoot,intRoot}
})();
