// Outdoor layer. All effects and articulated figures live outside the cabin collision hull.
 const paneStrike={kind:'',serial:0,x:0,y:1.2,z:-1.895,strength:0};
 function glassImpact(){return paneStrike}
 let preparePassage;
 // The skyline is a compressed backdrop. Keep its bearing and the implied
 // storm distance together, independent of the player's flash preference.
 const skyBolt={serial:0,x:0,z:-41,meters:340,light:0};
 {
 const weatherLayer=group(far),h=horizon;
 let state=219007;
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 let impactTime=-1e4,hazardTime=0,nextImpact=2.28,tapper=0,echo=false;
 const windNow={value:.41},burst={value:0},washCenter={value:.24},seaLevel={value:-1.31};
 const oceanUniforms={...h,time:tm,rain:climate,windNow,burst,washCenter,seaLevel,tidalSide:{value:0},deckSeal,quaySalt,sluiceIce,firSnow,
  floatWake:floatLine.wake,floatGlow:floatLine.light,
  berth:northPier.wake,wharfGlow:northPier.lamplight,craneLight:northPier.worklamp,parcels:northPier.drift};
 function pulse(kind,x,y,t){
  Object.assign(paneStrike,{kind,x,y,strength:1,serial:paneStrike.serial+1});impactTime=t
 }
 const porchLight=new T.Vector4();
 oceanUniforms.porchLight={value:porchLight};
 const outdoorShader=new T.ShaderMaterial({
  vertexColors:true,uniforms:oceanUniforms,
  vertexShader:`varying vec3 world,base,norm,local;
   void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;base=color;local=position;norm=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
   gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:skyParams+`varying vec3 world,base,norm,local;
   uniform float time,rain,seaLevel,wharfGlow,quaySalt,firSnow;
   uniform vec4 berth,craneLight,floatGlow,porchLight;
   #ifdef MIDWAY
    uniform float clock;
   #endif
   void main(){
    vec3 view=cameraPosition-world;
    float d=length(view);
    vec3 n=normalize(norm);
    vec2 uv=vec2(local.x+local.z*.68,local.y+local.z*.32);
    float weathering=wn(uv*vec2(12.,2.1))*.39+.26*wn(uv*vec2(33.6,7.51))+.21*wn(uv*vec2(117.,53.))+.14*wn(uv*420.);
    float trunk=wn(uv*vec2(2.,.84));
    float streak=wn(uv*vec2(26.,1.18))*.56+.44*wn(uv*vec2(94.,3.22));
    float oxidation=smoothstep(.57,.81,.57*streak+.43*trunk);
    vec3 tint=mix(vec3(base.r,abs(base.g),base.b),vec3(.129,.053,.025),oxidation*.92)*(.21+1.14*weathering);
    if(quaySalt>0.&&abs(world.x)>2.6&&(world.z< -14.||world.x< -19.)){
      // Mineral tide marks and long iron-oxide runs on the unserviced piers.
      float brine=world.y-seaLevel+.21*weathering-.13*trunk;
      float patina=smoothstep(.67-.34*quaySalt,.86-.24*quaySalt,.36*streak+.33*trunk+.31*weathering);
      tint=mix(tint,vec3(.137,.047,.021)*(.36+streak),quaySalt*patina);
      float scum=1.-smoothstep(.11,.46,abs(brine-.394));
      tint=mix(tint,vec3(.365,.339,.288)*(.52+.48*trunk),scum*quaySalt*(.16+.51*streak));
      tint*=1.-quaySalt*.49*(1.-smoothstep(-.215,.195,brine));
    }
    float stone=smoothstep(.04,.167,length(base));
    float freeze=(1.-rain)*(1.-pall.z)*(.64+.33*rime)*(1.-cinder);
    float accumulation=smoothstep(.57,.99,n.y+.51*(weathering-.39));
    if(dam>.5&&world.z< -13.){
     float pine=step(base.r*1.36,abs(base.g))*(1.-smoothstep(.032,.049,base.r));
     float silt=smoothstep(.33,.65,.38*streak+.46*weathering+.16*trunk);
     float rift=1.-smoothstep(.01,.054,abs(wn(world.xy*vec2(1.4,.86)+world.z*.19)-.49));
     float granite=smoothstep(.085,.14,base.r)*(1.-smoothstep(.035,.061,abs(base.r-base.b)));
     tint*=1.-granite*.42*rift*silt;
     float clump=wn(world.xz*2.16+world.y*2.62);
     accumulation*=mix(1.,.27+.62*smoothstep(.33,.68,.51*clump+.49*streak),pine);
     freeze=max(freeze,firSnow*.42*(1.-cinder));
     accumulation=max(accumulation,firSnow*silt*(.21+.45*max(0.,n.y)));
    }
    // Negative green marks objects sheltered by scenery such as a canvas roof.
    accumulation*=step(0.,base.g);
    tint=mix(tint,vec3(.67,.71,.729)*(.68+.43*trunk),freeze*accumulation);
    tint*=.77+.23*smoothstep(.08,.72,world.y-seaLevel);
    float line=smoothstep(.001,.043,abs(fract(uv.y*.79)-.51));
    tint*=1.-stone*(1.-line)*(1.-accumulation)*.21;
    if(d<12.&&swarm>.0){
      float dust=wn(uv*69.)*.37+.63*wn(uv*29.);
      tint*=mix(vec3(1.),vec3(.36,.186,.121),smoothstep(.52,.78,dust));
      tint*=vec3(.29,.38,.425);
    }
    if(base.b<0.){
     float cleft=wn(world.xz*2.82+vec2(world.y*.186,-world.y*.46));
     float shale=wn(world.xy*vec2(1.2,8.6)+world.z*.63);
     float crack=1.-smoothstep(.021,.104,abs(cleft-.526));
     float scree=wn(world.yz*vec2(5.,3.)+world.x*.863);
     float vein=wn(world.xz*1.6+vec2(.44,-1.)*world.y*.709+.14*scree);
     tint=vec3(.106,.124,.147)*(.236+.467*shale+.23*weathering+.57*vein)*(1.-.543*crack);
     float cap=smoothstep(.37,.826,n.y+.31*shale-.187*cleft+.234*(vein-.5));
     tint=mix(tint,vec3(.551,.62,.696)*(.617+.461*scree),cap*(1.-.753*rain));
     tint=mix(tint,vec3(.258,.316,.376),1.-smoothstep(-11.73,-2.47,world.y+vein));
     n=normalize(n+vec3(vein-.5,scree-.5,shale-.5)*.366);
    }
    if(base.r<0.){
     // Negative red marks the packed snow surface. Sample in world space,
     // independent of the local y scale used for an accumulating drift.
     vec2 wind=vec2(world.x+.21*world.z,world.z+.47*world.y);
     float rake=wn(wind*vec2(1.91,9.61)+.16*trunk);
     float powder=.63*wn(wind*24.1+world.y*7.)+.37*wn(wind*82.);
     float crust=smoothstep(.087,1.,n.y+.126*(rake-.5));
     tint=mix(vec3(.328,.425,.51),vec3(.743,.805,.852),crust)*(.789+.143*rake+.23*powder);
     tint*=(.697+.303*smoothstep(-1.14,-.482,world.y))*(.211+.789*base.g);
     n=normalize(n+vec3(rake-.5,0.,powder-.5)*.069);
    }
    vec3 lightDir=normalize(vec3(-.46,.91,-.71));
    float key=max(0.,dot(n,lightDir));
    float sky=clamp(n.y*.54+.46,0.,1.);
    vec3 col=tint*(.23+.45*sky+.54*key);
    vec3 U=view/d;
    float spec=pow(max(.0,dot(normalize(lightDir+U),n)),22.);
    col+=vec3(.195,.212,.23)*spec*rain*(.38+.75*weathering);
    col+=pow(1.-clamp(dot(U,n),0.,1.),4.)*vec3(.064,.072,.078)*(.34+key);
    float haze=smoothstep(2.,47.,d);
    col=mix(col,vec3(.33,.35,.357),pow(haze,.91)*(.336-.121*cinder));
    col+=vec3(.061,.074,.063)*(1.-smoothstep(-.62,.41,world.y-seaLevel));
    if(swarm>.01){
      vec2 wind=world.xy*vec2(.8,2.6)+vec2(time*1.6,world.z*.34);
      float dust=wn(wind)*.44+wn(wind*2.31)*.19+wn(wind*6.)*.12+wn(wind*.43)*.25;
      float veil=(.11+.81*pow(dust,1.75))*(.39+.85*smoothstep(3.6,11.,d)+.71*(1.-smoothstep(-.26,1.28,world.y)));
      col=mix(col,vec3(.27,.31,.34),swarm*min(.98,veil));
    }
    col=mix(col,col*vec3(.45,.56,.63),rain*.72+surge*.25);
    float falloff=exp(-.012*pow(abs(world.y-7.31),2.)-.006*pow(abs(world.x-10.),2.));
    col=mix(col,col*vec3(.87,.668,.564)+vec3(.066,.025,.004)*falloff*streak,cinder);
    if(pall.y+pall.z>.001){
     float band=wn(world.xz*.21+vec2(.17*time,0.)+world.y*.22);
     float heightFog=clamp(.63-world.y*.16+band*.345,0.,1.);
     float fh=smoothstep(2.,24.,d);
     col=mix(col,vec3(.261,.309,.335),pall.y*fh*(.325+.51*heightFog));
     col=mix(col*mix(vec3(1.),vec3(.94,.764,.548),pall.z),vec3(.228,.154,.074)*(.63+.59*band),pall.z*fh*(.416+.463*heightFog));
    }
    col=noct(col)+vec3(.092,.114,.14)*arc*sky;
    #ifdef MIDWAY
     vec3 offset=world-vec3(1.882,8.143,-25.63);
     vec3 cotton=vec3(.94899,0.,.3153);
     vec2 uvw=vec2(dot(cotton,offset),offset.y);
     float z=dot(vec3(-.3153,0.,.94899),offset);
     float r=length(uvw);
     float a=atan(uvw.x,-uvw.y);
     float towards=abs(a)*1.043+.163;
     float wire=abs(sin(a*8.))*.125*r;
     float gap=min(abs(r-6.676),abs(r-6.1));
     float rim=exp(-2.87*gap-1.67*abs(z-1.37));
     float spoke=exp(-4.41*wire-2.*abs(z-1.34))*(1.-smoothstep(5.54,6.15,r));
     float cover=exp(-2.05*abs(r-.537)-1.77*abs(z-2.49));
     float front=clock-towards;
     float led=smoothstep(0.,.24,front)*(.65+1.81*exp(-1.31*max(0.,front)));
     float halo=led*rim+smoothstep(.21,.66,front)*spoke+.65*cover*smoothstep(3.56,3.94,clock);
     col+=vec3(.993,.466,.134)*halo*(.022+.46*tint)*(.72+.47*night);
    #endif
    if(porchLight.w>0.){
     vec3 to=porchLight.xyz-world;
     float d2=dot(to,to);
     float bounce=.187+.813*max(0.,dot(n,normalize(to)));
     col+=porchLight.w*vec3(1.,.57,.247)*bounce*exp(-d2*.92)*(.109+tint)/(d2+.148);
    }
    if(port>.5&&world.z> -11.&&world.y<3.07){
     vec3 work=craneLight.xyz-world;
     float deckLamp=exp(-.213*dot(work,work))*craneLight.w;
     float cabinWindow=exp(-.037*dot(world.xz,world.xz)-.58*abs(world.y+.48));
     float headlight=(.14+.86*night)*clamp(dot(n,normalize(vec3(.21,1.58,-1.85)-world))+.25,0.,1.);
     vec3 rail=world-vec3(berth.x,seaLevel+1.716,berth.y+.747);
     float porthole=wharfGlow*exp(-dot(rail,rail)*.57);
     col+=tint*(vec3(.78,.612,.39)*cabinWindow*headlight*2.4+vec3(.92,.56,.23)*porthole);
     col+=vec3(.47,.323,.146)*deckLamp*(.057+.18*night)*(.35+max(dot(n,normalize(work)),0.));
    }
    if(floatGlow.w>0.){
     vec3 delta=floatGlow.xyz-world;
     float pool=floatGlow.w*exp(-dot(delta,delta)*3.71);
     col+=vec3(.73,.371,.115)*pool*(.047+tint)*(.22+.78*max(dot(n,normalize(delta)),0.));
    }
    col+=tint*vec3(.74,.48,.28)*max(0.,n.z)*max(0.,1.-d/5.5)*(.21+.39*night);
    gl_FragColor=vec4(col,1.);
   }`
 });
 // Bake all materials on one rigid articulation into one tinted mesh.
 function pack(g,rough=.13,sheltered=false){
  const parts=[];
  for(const o of g.children.slice()){
   if(!o.isMesh)continue;
   const geo=o.geometry;
   o.updateMatrix();geo.applyMatrix4(o.matrix);geo.deleteAttribute('uv');geo.deleteAttribute('uv1');
   const p=geo.attributes.position,color=o.material.color;
   const rgb=new Float32Array(p.count*3);
   for(let i=0;i<p.count;i++){
    const grain=(Math.sin(p.getX(i)*167+p.getY(i)*91)*.46+Math.cos(p.getZ(i)*157+p.getX(i)*78)*.45)*rough;
    color.toArray(rgb,i*3);if(o.userData.rock)rgb[i*3+2]=-1;
    if(sheltered||o.userData.sheltered)rgb[i*3+1]=-Math.max(.0001,rgb[i*3+1]);
    if(o.userData.powder){rgb[i*3]=-1;rgb[i*3+1]=1}
    for(let k=0;k<3;k++)rgb[3*i+k]*=1+grain;
   }
   geo.setAttribute('color',new T.BufferAttribute(rgb,3));
   parts.push(geo.index?geo:geo.setIndex(Array.from({length:p.count},(_,i)=>i)));
   g.remove(o)
  }
  const obj=new T.Mesh(mergeGeometries(parts,false),outdoorShader);g.add(obj);return obj
 }
 // Two distant loading cranes and rail-mounted lift, with a fractured concrete apron.
 const dock=group(weatherLayer),barrier=group(weatherLayer);
 const steel=0x445057,oxide=0x76493a,stone=0x767a73,warm=0x97704f;
 const lightAmber=basic(0xffb763),lightRed=basic(0xe75236);
 const halos=[],scanners=[],shipLines=[];
 const glowMap=canvasMap(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  for(const [r,v] of [[0,1],[.056,.77],[.13,.36],[.276,.159],[.51,.067],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+v+')');
  c.fillStyle=g;c.fillRect(0,0,128,128)
 });
 function corona(g,x,y,z,size,red=false){
  const m=new T.SpriteMaterial({map:glowMap,transparent:true,color:red?0xff4616:0xffbf7a,depthWrite:false,blending:T.AdditiveBlending});
  const o=new T.Sprite(m);o.position.set(x,y,z);o.scale.set(size,size,1);g.add(o);
  halos.push({m,red});return o
 }
 roadside(pack,beacon,rand);buildWakeground(pack,glowMap,stencil);
 const layHull={value:new T.Vector4(0,0,0,0)},layLamp={value:new T.Vector4(0,0,0,0)};
 const stepStops=buildScenery(pack,glowMap,stencil,layHull.value,layLamp.value,porchLight);
 buildWatch(pack,glowMap,stencil);backRoad(pack,glowMap,stencil);
 function beacon(g,x,y,z,r=.11,red=false){
  ball(g,x,y,z,r,r*.81,r,red?lightRed:lightAmber,10);
  corona(g,x,y,z+.03,red?1.85:1.64,red)
 }
 // Printed service paint on corroded panels. Generate once, reused through all saves.
 function stencil(g,x,y,z,w,h,text,bg='#444943',color='#ddceac',yaw=0,wear=1,diffuse=0){
  const tex=canvasMap(512,156,(c,W,H)=>{
   c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=color;c.strokeStyle=color;c.lineWidth=4;
   c.strokeRect(8,8,W-16,H-16);
   c.font='bold 81px Arial';c.textAlign='center';c.fillText(text,W*.5,106,451);
   for(let i=0;i<2180;i++){
     c.fillStyle=i%2?'#44201360':'#26231e46';
     c.fillRect(rand()*W,rand()*H,(2+rand()*7)*wear,rand()*16*wear)
    }
  });
  const m=new T.ShaderMaterial({vertexShader:geomV,uniforms:{...oceanUniforms,brand:{value:tex},signLight:{value:0},diffuse:{value:diffuse}},
   fragmentShader:skyParams+`varying vec2 v;varying vec3 wp;uniform float rain,signLight,diffuse;uniform sampler2D brand;
   void main(){
    vec3 a=texture2D(brand,v).rgb;float t=smoothstep(3.,43.,length(cameraPosition-wp));
    vec2 offset=vec2(abs(v.x-.5)-.325,(1.-v.y)*.163);
    float spill=signLight*mix(exp(-26.*dot(offset,offset)),.788,diffuse);
    gl_FragColor=vec4(noct(mix(a*.67,vec3(.29,.32,.34),.43*t)*(1.-.62*rain))+arc*.12+a*vec3(.67,.41,.19)*spill,1.);
   }`});
  surface(group(g),x,y,z,w,h,m,yaw);return m.uniforms.signLight
 }
 function stripe(g,x,y,z,w,h){
  const k=group(g,x,y,z);
  box(k,0,0,0,w,h,.026,0x272822);
  for(let i=-w*.425;i<w*.428;i+=h*1.07)box(k,i,0,.017,.41*h,h*1.03,.019,0xc29b4c).rotation.z=-.42;
  pack(k)
 }
 function ladder(g,x,y,z,height,w){
  for(const side of [-1,1])rod(g,[x+side*w/2,y,z],[x+side*w/2,y+height,z],.027,steel,5);
  for(let q=.11;q<height;q+=.31)rod(g,[x-w/2,y+q,z],[x+w/2,y+q,z],.019,0x676862,5)
 }
 // Flapping cloth uses world-wind values shared by the galley windows.
 function pennant(g,x,y,z,w,height){
  const tear={value:0};
  const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...oceanUniforms,tear},
   vertexShader:`uniform float time,windNow;varying vec2 u;varying float f;
    void main(){
      u=uv;vec3 q=position;
      f=sin(uv.x*9.4+time*4.86+uv.y*.92)*.49+sin(uv.x*19.+time*7.4)*.25;
      q.z+=(1.-uv.x)*f*(.083+.151*windNow);
      q.y+=(1.-uv.x)*(.11*f-.28*(1.-windNow));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
    }`,
   fragmentShader:skyParams+`varying vec2 u;varying float f;uniform float rain,tear;
    void main(){
      float cut=wn(vec2(u.y*13.,4.))*.21+wn(vec2(u.y*72.,0.))*.108;
      cut+=tear*(.19+.32*wn(vec2(u.y*16.,.19))+.15*wn(vec2(u.y*3.1,.52)));
      if(u.x<cut||length(u-vec2(.48,.61))<(.083+.29*tear)*wn(u*14.))discard;
      vec3 c=mix(vec3(.26,.048,.018),vec3(.49,.47,.35),step(.41,u.y)*step(u.y,.613));
      gl_FragColor=vec4(noct(c*(.61+f*.43)*(1.-rain*.63)),1.);
    }`});
  mesh(group(g),new T.PlaneGeometry(w,height,38,3),m,x-w*.5,y,z);return tear
 }
 function beam(g,x,y,z,dist,phase){
  const mount=group(g,x,y,z),shell=group(mount);
  cyl(shell,0,0,0,.143,.342,steel,.143,16,Q);
  ring(shell,0,0,.171,.142,.025,liningSteel,0,0,tau,19);pack(shell);
  cyl(mount,0,0,.186,.138,.019,lightAmber,.138,16,Q);
  const glint=corona(mount,0,0,.22,1.85);
  const fog=new T.ShaderMaterial({uniforms:{...oceanUniforms,onShip:{value:phase===4.255?1:0}},transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 v;varying vec3 wp,n;
    void main(){v=uv;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
   fragmentShader:skyParams+`varying vec2 v;varying vec3 wp,n;uniform float time,rain,onShip,wharfGlow;
   void main(){
    vec2 k=wp.xy*.84+vec2(time*.67,.21*wp.z);
    float f=.59+.36*wn(k)+.23*wn(k*3.);
    float edge=pow(abs(dot(normalize(cameraPosition-wp),normalize(n))),1.73);
    float amount=(.23+.77*night+.18*rain)*pow(clamp(v.y,.0,1.),1.43)*f*.31*edge;
    gl_FragColor=vec4(vec3(.91,.793,.546),amount*(1.-.64*wharfGlow*onShip));
   }`});
  // The optical cone narrows towards the emitter.
  mesh(mount,new T.CylinderGeometry(.125,dist*.118,dist,32,1,true),fog,0,0,dist*.5+.176,-Q);
  scanners.push({mount,phase,glint})
 }
 const liningSteel=0x36362d,portCranes=[],aprons=[];
 const {pivot,deck:pivotY,reach,axle,rope}=dayPlanMod.pier.hoist;
 let portDay=-1;
 function shiftBerth(t,gust){
  if(portAge.day!==portDay){
   portDay=portAge.day;
   for(const {root,i} of aprons){
    const a=dayPlanMod.pier.cargo(portDay,i);
    root.rotation.set(a.pitch,0,a.roll);root.position.set(i*5.4+a.offset,-2.945-a.drop,-16)
   }
   for(const [j,link] of portCranes.entries()){
    const {major,arm,mast,search,lamp,tear,direction}=link,age=portAge.cranes[j];
    major.rotation.z=age.roll;major.position.y=-5-age.drop;
    arm.rotation.z=age.angle-direction*age.roll;
    search.visible=age.search;mast.visible=age.red;lamp.visible=age.lamp;tear.value=age.tear
   }
  }
  for(let j=0;j<portCranes.length;j++){
   const angle=portAge.cranes[j].angle;
   // A weighted hook stays plumb, even as its derrick comes down.
   portCranes[j].pendant.rotation.z=-angle+.019*gust*Math.sin(t*1.45+j*1.73)*T.MathUtils.smoothstep(angle,-.62,-.41)
  }
 }
 for(const [x,z,s,direction] of [[-9,-20,1,1],[13,-33,.84,-1],[-29,3,1.11,1]]){
  const major=group(dock,x,-5,z,direction*.32);
  major.scale.setScalar(s);
  for(const u of [-1,1]){
   for(const w of [-1,1]){
    rod(major,[u*3,0,w*1.63],[u*1.22,10,w*1.34],.205,oxide);
    rod(major,[u*1.8,6,w*1.4],[u*1.22,12.2,w*1.34],.086,steel);
   }
   box(major,0,6.13,u*1.43,5,.41,.24,steel);
   box(major,0,9.8,u*1.43,4.55,.4,.54,oxide);
  }
  box(major,0,10.3,0,3.1,.31,4.17,steel);
  box(major,-direction,10.92,.72,1.66,1.27,1.78,warm);
  box(major,-direction,11.03,1.62,1.45,.65,.08,steel);
  for(const j of [-1,0,1])box(major,-direction+.498*j,11.03,1.682,.035,.64,.04,oxide);
  ladder(major,.41*direction,6.03,1.586,4.39,.443);
  for(let i=-4;i<=4;i++)rod(major,[i*.44,6.28,1.61],[i*.44,7.24,1.61],.018,steel,5);
  rod(major,[-1.84,7.22,1.61],[1.84,7.22,1.61],.023,steel,6);
  for(const d of [-1,1]){
   tube(major,[[d*2.32,3.46,1.5],[d*1.7,4.37,1.84],[d*1.21,9.75,1.44]],.051,liningSteel,12);
   tube(major,[[d*2.32,3.46,1.71],[d*1.63,4.03,2.07],[d*.65,7.26,1.5]],.024,steel,12);
   rod(major,[d*.14,6.5,1.52],[-d*1.17,9.47,1.48],.064,steel,6)
  }
  const search=group(major),lamp=group(major);
  if(x<0){
   stencil(major,.52,9.82,1.727,1.51,.45,x===-9?'B-09':'B-12');
   beam(search,.94,10.67,1.79,14,.18);
   cyl(major,.94,10.67,1.77,.168,.134,steel,.168,16,Q)
  }
  // A pair of pivot cheeks carries the jib clear of the service cabin.
  for(const w of [-.714,.714]){
   rod(major,[direction*.66,10.32,w],[direction*pivot,pivotY,w],.134,oxide,8);
   rod(major,[direction*pivot,10.32,w],[direction*pivot,pivotY,w],.15,steel,8)
  }
  cyl(major,direction*pivot,pivotY,0,.179,1.81,steel,.179,12,Q);
  const arm=group(major,direction*pivot,pivotY,0,direction===1?0:pi);
  for(const z0 of [-.61,.61]){
   rod(arm,[0,0,z0],[-.54,4.84,z0],.115,steel);
   rod(arm,[-5,0,z0],[-.54,4.84,z0],.07,steel);
   for(const j of [3.5,9.98])rod(arm,[-.54,4.84,z0],[j,j*.12,z0],.036,steel);
   for(let j=-5;j<10;j++){
    rod(arm,[j,j*.12,z0],[j+1,(j+1)*.12,z0],.084,oxide,7);
    rod(arm,[j,j*.12+.66,z0],[j+1,(j+1)*.12+.66,z0],.058,oxide,7);
    rod(arm,[j,j*.12+(j%2?.66:0),z0],[j+1,(j+1)*.12+(j%2?0:.66),z0],.042,steel,7);
   }
  }
  box(arm,-4.25,.12,0,2.3,1.43,1.68,steel);
  const pendant=group(arm,reach,axle,0),mast=group(arm);
  for(const w of [-.24,.24])rod(pendant,[0,0,w],[0,.36-rope,w],.023,steel,6);
  for(const s of [-1,1])ring(arm,reach,axle,.687*s,.227,.062,steel,0,0,tau,16);
  cyl(arm,reach,axle,0,.13,1.52,steel,.13,12,Q);
  for(let j=-4;j<9;j++)box(arm,j+.2,(j+.2)*.12+.299,0,.042,.091,1.23,steel);
  const tear=pennant(arm,-.52,4.47,.67,1.31,.46);
  stripe(arm,-4.26,.27,.846,1.73,.248);
  tube(arm,[[-3,.25,1.19],[-2,-.72,1.16],[.17,.03,.71]],.025,steel,13);
  tube(arm,[[-2.5,.25,1.19],[-2.15,-1.14,1.16],[.17,.03,.71]],.023,liningSteel,13);
  box(pendant,0,.36-rope,0,.59,.35,.79,oxide);
  ring(pendant,0,-rope,0,.23,.052,steel,0,0,pi*1.61,12);
  ball(arm,-.54,4.9,0,.11,.08,.11,steel,8);
  ball(major,-direction,11.1,1.68,.125,.102,.125,liningSteel,8);
  pack(pendant);pack(arm);pack(major);
  beacon(mast,-.54,4.9,0,.12,true);beacon(lamp,-direction,11.1,1.68,.14);
  portCranes.push({major,arm,pendant,mast,search,lamp,tear,direction})
 }
 const {tiers,tierHeight,shelfY}=dayPlanMod.pier;
 for(let i=-4;i<=4;i++){
  const apron=group(dock,i*5.4,-2.945,-16);
  box(apron,0,-2,.18,5.28,4,2.34,stone);
  for(let j=0;j<tiers(i);j++){
   const k=[steel,oxide,warm][Math.floor(rand()*3)],y=shelfY(j);
   const stack=group(apron,0,y,0);
   box(stack,0,0,0,5.2,tierHeight,1.6,k);
   for(let q=-12;q<=12;q++)box(stack,q*.2,0,.82,.056,1.46,.095,k);
   for(const s of [-1,1]){
    box(stack,0,s*.761,.84,5.21,.071,.11,steel);
    box(stack,s*2.53,0,.837,.083,1.59,.121,steel);
    for(const up of [-1,1]){
     box(stack,s*2.499,up*.708,.882,.174,.137,.095,liningSteel);
     box(stack,s*2.499,up*.708,.935,.089,.053,.019,0x171d20)
    }
    for(const w of [-.42,.42]){
     box(stack,s*2.615,0,w,.036,1.44,.038,steel);
     box(stack,s*2.643,-.134,w,.035,.065,.283,liningSteel)
    }
   }
   if(j===1)stencil(stack,-1.495,.194,.891,1.17,.414,'NR '+(43+i),'#393d3f');
   // The centre slip is open water; N09 clears both container ends.
   if(i!==0)pack(stack)
  }
  if(i===0)dock.remove(apron);
  else{pack(apron);aprons.push({root:apron,i})}
 }
 // Independent piles keep both of the tug's old moorings above the tide.
 for(const s of [-1,1]){
  const {x,y,z}=dayPlanMod.pier.bollard(s);
  cyl(dock,x,y-2.91,z,.203,5.921,steel,.286,14);
  cyl(dock,x,y+.088,z,.26,.087,oxide,.269,14);
  for(let i=0;i<3;i++)cyl(dock,x,y-.32-i*.183,z,.217+i*.002,.071,i%2?steel:warm,undefined,14)
 }
 pack(dock);
 // Keep the original berth for the delivery crate. The tug uses the centre
 // channel and another set of fairleads after the harbour is restored.
 const lightship=group(dock,2.15,-1.31,-11.71,-.214);
 const hull=group(lightship),wheelhouse=group(lightship);
 lightship.scale.set(1.25,1.16,1.128);
 box(hull,0,0,0,4.5,.836,1.74,0x3f535d,.171,2);
 box(hull,.25,.353,0,4.84,.161,1.89,0x30312e,.065);
 box(hull,2.278,.09,0,1.103,.71,1.691,0x3f535d,.185,2).rotation.z=.26;
 box(hull,.45,.45,0,4.97,.045,1.81,0x944c31,.021);
 for(let j=-2;j<=2;j++){
  ring(hull,j*.869,.184,.921,.192,.059,0x20201f,0,0,tau,18);
  rod(hull,[j*.869-.095,.41,.908],[j*.869,.285,.935],.031,0x282728);
  rod(hull,[j*.869,.423,.882],[j*.869,.776,.882],.014,steel)
 }
 rod(hull,[-1.802,.775,.883],[2.665,.775,.883],.016,steel);
 rod(hull,[-1.802,.61,.883],[2.665,.61,.883],.012,steel);
 for(let i=-2;i<=2;i++){
  for(const side of [-1,1])rod(hull,[i*.826,.43,side*.724],[i*.826,.558,side*.724],.037,liningSteel,8);
  rod(hull,[i*.87-.43,.371,.923],[i*.87-.43,-.18,.914],.008,0x8d633f,4)
 }
 for(const u of [-1,1]){
  tube(hull,[[2.211,.494,.85*u],[2.637,.441,.57*u],[2.881,.429,.064*u]],.037,liningSteel,12);
  tube(hull,[[2.217,.778,.85*u],[2.687,.784,.57*u],[2.838,.795,.064*u]],.017,steel,12);
  tube(hull,[[2.837,.158,.01*u],[2.449,.115,.712*u],[1.96,.08,.949*u]],.028,oxide,11)
 }
 rod(hull,[2.82,.153,0],[2.842,.811,0],.046,steel,9);
 pack(hull);
 box(wheelhouse,-.21,.862,0,2.22,.815,1.39,stone,.053);
 box(wheelhouse,.07,1.475,0,1.74,.54,1.306,0x454e4b,.021);
 box(wheelhouse,.07,1.756,0,1.885,.091,1.508,stone,.025);
 for(let j=-3;j<=3;j++)box(wheelhouse,.07+.239*j,1.485,.661,.19,.304,.038,0x27363c,.014);
 box(wheelhouse,-1.547,1.036,0,.395,1.23,.461,oxide,.04);
 box(wheelhouse,-1.547,1.658,0,.421,.11,.493,0x272928,.022);
 cyl(wheelhouse,.066,2.498,0,.034,1.573,steel,.021,9);
 for(let s of [-1,1])rod(wheelhouse,[.066,2.963,0],[.066+s*1.364,.47,0],.009,steel,6);
 rod(wheelhouse,[-.411,2.84,0],[.546,2.84,0],.028,steel,7);
 for(const s of [-1,1]){
  rod(wheelhouse,[s*.647,1.79,0],[s*.647,2.26+s*.135,0],.012,steel,6);
  tube(wheelhouse,[[s*.681,2.1,0],[s*.877,1.756,.083],[s*1.807,.72,.226]],.0077,liningSteel,9)
 }
 for(let j=-1;j<=2;j++){
  ring(wheelhouse,j*.303-.39,.906,.706,.106,.021,liningSteel,0,0,tau,18);
  cyl(wheelhouse,j*.303-.39,.906,.708,.089,.026,0x1d2930,.089,16,Q);
 }
 ladder(wheelhouse,-1.064,.458,.745,.97,.276);
 box(wheelhouse,-.21,1.255,0,2.318,.056,1.498,liningSteel);
 for(let i=-1;i<=1;i++)box(wheelhouse,-1.55,1.31+.11*i,.247,.284,.034,.033,0x503633);
 for(let i=0;i<6;i++)box(wheelhouse,-1.558,.659+.16*i,.246,.06,.053,.058,steel);
 tube(wheelhouse,[[-.711,1.774,.644],[-.891,1.346,.279],[-1.458,1.531,.014]],.026,steel,18);
 cyl(wheelhouse,.365,1.898,.024,.197,.141,stone,.138,19);
 box(wheelhouse,.365,1.966,.024,.574,.041,.086,liningSteel);
 pack(wheelhouse);
 pennant(lightship,.066,2.673,.078,.813,.267);
 beam(lightship,.188,1.954,.428,6.82,4.255);
 stencil(lightship,.601,.906,.733,.461,.221,'N 09','#463b31','#ffe7bd');
 for(const s of [-1,1]){
  // The end of the hawser is thrown in an arc. Reeling in removes the sag.
  const first={value:V()},last={value:V()},slack={value:new T.Vector4()};
  const m=new T.ShaderMaterial({uniforms:{...oceanUniforms,first,last,slack},side:T.DoubleSide,
   vertexShader:`uniform vec3 first,last;uniform vec4 slack;
    varying vec2 v;varying vec3 norm;
    void main(){
     v=uv;
     float t=uv.x,a=6.283185*uv.y;
     vec3 sag=vec3(0.,slack.x,slack.y);
     vec3 center=mix(first,last,t)+4.*t*(1.-t)*sag;
     vec3 axis=normalize(last-first+(4.-8.*t)*sag+vec3(.0001,0.,0.));
     vec3 left=normalize(cross(axis,vec3(0.,1.,0.)));
     norm=cos(a)*left+sin(a)*cross(axis,left);
     float r=slack.z*(1.+.045*sin(173.*t+2.*a));
     gl_Position=projectionMatrix*viewMatrix*vec4(center+r*norm,1.);
    }`,
   fragmentShader:skyParams+`varying vec2 v;varying vec3 norm;uniform vec4 slack;
    void main(){
     float braid=.73+.27*sin(194.*v.x+18.85*v.y);
     vec3 rope=mix(vec3(.052,.053,.049),vec3(.346,.219,.109),slack.w);
     rope*=braid*(.51+.53*max(0.,dot(normalize(norm),vec3(-.41,.72,.54))));
     gl_FragColor=vec4(noct(rope)+vec3(.056,.042,.023)*night*slack.w,1.);
    }`});
  const cable=new T.Mesh(new T.PlaneGeometry(1,1,31,7),m);cable.frustumCulled=false;
  dock.add(cable);
  shipLines.push({s,cable,first,last,slack})
 }
 beacon(lightship,.066,3.296,0,.068,true);
 for(const j of [-3,-2,1,2])box(lightship,.07+.239*j,1.485,.683,.183,.297,.015,lightAmber);
 corona(lightship,.31,1.47,.701,1.21);
 corona(lightship,-.54,1.47,.701,1.03);
 northPier.init({dock,ship:lightship,pack,stencil,glow:glowMap,lines:shipLines});
 // A stepped concrete spillway with turbines, warning beacons and overhead conductors.
 const spill=new T.ShaderMaterial({uniforms:{...h,time:tm,rain:climate,sluiceIce,seaLevel},vertexShader:sluiceGLSL+`
  varying vec2 v;varying vec3 wp;uniform float time;
  void main(){
   float f=1.-uv.y;
   vec3 p=vec3(position.x,4.252-3.887*f,planeDepth(f));
   float x=(modelMatrix*vec4(p,1.)).x;
   float liquid=1.-smoothstep(1.-.831*gateFrost(x),1.09-.831*gateFrost(x),abs(uv.x-.5)*2.);
   float move=19.14*(sqrt(f+.012)-time*1.12);
   float soft=f*(.64+.36*sin(7.13*p.x+move));
   p.z=mix(2.473+f*1.037,p.z,liquid)+liquid*soft*(.072*sin(30.41*p.x+move)+.081*sin(p.x*13.1+move*.47));
   p.x+=liquid*f*(.047*sin(5.69*p.x+move*.71)+p.x*.038);
   v=uv;vec4 point=modelMatrix*vec4(p,1.);wp=point.xyz;
   gl_Position=projectionMatrix*viewMatrix*point;
  }`,fragmentShader:skyParams+sluiceGLSL+`
  varying vec2 v;varying vec3 wp;uniform float time,rain,seaLevel;
  void main(){
   float k=v.x*4.92;
   float fall=sqrt(1.-v.y+.012);
   vec2 u=vec2(k*5.1,(time*1.12-fall)*4.69);
   u.x+=.383*sin(u.y*1.7+k*13.73)*fall+.42*wn(u*.51);
   float flow=wn(u)*.34+wn(u*vec2(3.7,4.1))*.33+.19*wn(u*12.13)+.14*wn(vec2(k*12.3,0.));
   float wake=1.-smoothstep(.0,.78,wp.y-seaLevel-.18*flow);
   float churn=.63*flow+.37*wn(u*vec2(1.1,4.2));
   vec3 col=mix(vec3(.035,.065,.087),vec3(.478,.543,.552),flow*flow+.39*wake);
   col+=.24*smoothstep(.38,.85,wake*.24+churn)*smoothstep(.0,.052,min(v.x,1.-v.x));
   float ice=gateFrost(wp.x);
   if(ice>.001){
    float seam=wn(vec2(k*44.,wp.y*1.71))*.34+.66*wn(vec2(k*14.99,wp.y*.53));
    float zone=abs(v.x-.5)*2.+.142*(seam-.53);
    float cap=smoothstep(.998-.803*ice,1.079-.777*ice,zone);
    vec3 crust=mix(vec3(.119,.196,.225),vec3(.641,.7,.758),seam*seam);
    col=mix(col,crust,cap);
   }
   gl_FragColor=vec4(noct(col*(1.-.52*rain))+vec3(.16,.24,.32)*arc,1.);
  }`});
 const damSegments=[],damMasts=[];
 barrier.position.set(5.45,-.66,-4.81);
 barrier.rotation.y=.032;
 for(let i=-4;i<=4;i++){
  const x=i*6.52,z=-23+Math.abs(i)**2*.59;
  const g=group(barrier,x,-3.2,z,-i*.177);damSegments.push(g);
  const tall=i%3===0;
  box(g,0,2.14,0,6.91,4.91,3.85,stone);
  for(const sign of [-1,1]){
   box(g,sign*3.13,3.12,1.99,.66,7.58,1.16,stone);
   box(g,sign*3.13,5.29,2.01,.96,.35,1.28,steel)
  }
  box(g,0,5.53,1.91,6.69,.94,1.7,stone);
  box(g,0,5.16,2.835,6.78,.29,.11,steel);
  box(g,0,2.64,2.03,5.68,4.91,.41,steel);
  for(let k=0;k<10;k++)box(g,0,.724+k*.42,2.27,5.36,.098,.11,0x566066);
  if(i%2){
   const falls=mesh(group(g),new T.PlaneGeometry(4.92,4.02,76,29),spill,0,0,0);
   falls.frustumCulled=false;falls.castShadow=false;
   box(g,0,4.268,2.45,5.17,.21,.38,stone);
  }
  if(i!==-1)box(g,0,6.67,2.44,6.61,.057,.065,steel);
  else{
   for(const s of [-1,1])rod(g,[3.31*s,6.68,2.44],[.79*s,6.09,2.81],.032,steel);
   for(let k=0;k<11;k++){
    box(g,(rand()-.5)*3,6.082,2.15,.14+.61*rand(),.081+rand()*.278,.14+rand()*.35,k%2?steel:stone).rotation.set(.3,rand(),rand())
   }
   tube(g,[[-2.48,6.344,2.56],[-1.99,5.34,2.96],[-1.893,3.977,2.981],[-1.68,3.61,2.943]],.038,liningSteel,12);
   tube(g,[[-2.54,6.344,2.56],[-2.13,5.21,2.96],[-2.321,3.81,2.981],[-1.68,3.61,2.943]],.029,oxide,12)
  }
  for(let k=-3;k<=3;k++)if(i!==-1||Math.abs(k)>1)box(g,k,6.36,2.44,.052,.69,.065,steel);
  for(const s of [-1,1]){
   cyl(g,s*2.62,4.04,2.652,.098,3.48,oxide,.089,9);
   for(let j=0;j<4;j++)cyl(g,s*2.62,2.63+j*.732,2.652,.146,.091,steel,.146,9);
   rod(g,[s*2.39,5.99,2.381],[s*2.29,6.48,3.225],.034,liningSteel);
   tube(g,[[s*3.14,6.216,2.738],[s*1.879,5.946,2.851],[0,6.132,2.673]],.028,liningSteel,9);
  }
  stripe(g,0,5.203,2.967,4.83,.171);
  stencil(g,0,5.66,2.796,1.61,.417,'W  0'+(5+i),'#393b35');
  ladder(g,-3.023,1.453,2.911,4.74,.356);
  if(i!==-1){
   for(const s of [-1,1])rod(g,[s*2.39,3.12,2.392],[0,4.853,2.313],.081,0x666a6a)
  }
  if(tall){
   box(g,0,8.59,.12,3.71,5.5,2.65,stone);
   box(g,0,10.04,.16,4.67,1.6,3.24,steel);
   box(g,0,10.88,.16,5.01,.26,3.48,stone);
   for(let k=-3;k<=3;k++)box(g,k*.61,10,1.8,.51,.94,.11,0x273839);
   cyl(g,-.62,12.17,0,.04,3.36,steel);
   for(const s of [-1,1]){
    cyl(g,s*1.01,7.49,1.57,.169,3.68,0x62685e,.169,12);
    for(let j=0;j<4;j++)cyl(g,s*1.01,6.14+j*.76,1.57,.186,.102,steel,.186,12);
   }
   for(const x0 of [-.397,.397])box(g,x0,7.32,1.62,.048,3.63,.069,steel);
   for(let k=0;k<12;k++)box(g,0,5.62+k*.305,1.61,.826,.051,.072,steel);
   const beaconCase=group(g);
   beacon(beaconCase,-.62,13.88,0,.115,true);
   cyl(g,-.62,13.819,0,.116,.121,steel,.116,8);
   if(i===0)beam(g,.297,9.12,1.932,21.83,1.327);
   const rip=pennant(g,-.62,13.051,0,1.811,.522);
   damMasts.push({rip,beaconCase,i})
   for(let k=-3;k<=3;k++)box(g,k*.61,9.861,1.925,.044,1.336,.059,liningSteel);
   for(let k=-3;k<=3;k++)box(g,k*.61,9.57,2.268,.041,.652,.041,steel);
   box(g,0,9.837,2.268,4.133,.059,.061,steel);
   box(g,0,9.255,2.086,4.67,.128,.665,stone);
   for(const s of [-1,1]){
    cyl(g,s*1.725,11.938,0,.042,2.557,steel,.024,8);
    tube(g,[[s*1.725,12.9,0],[s*1.215,11.539,.479],[-.62,12.537,0]],.013,steel,6)
   }
   if(i===0){box(group(g),-.667,10.058,1.88,.384,.471,.039,lightAmber);corona(g,-.667,10.06,1.996,1.19)}
  }
  pack(g);
  beacon(g,2.74,6.44,2.53,.094)
 }
 buildSluiceIce(barrier,damSegments);
 animators.push(()=>{
  if(!barrier.visible)return;
  for(const {rip,beaconCase,i} of damMasts){
   rip.value=firAge.ridge*(i?.88:.49);
   beaconCase.visible=!i||firAge.day<(i<0?8:42)
  }
 });
 // Broken tiers of firs frame each end of the dam.
 crosslights(pack,glowMap,stencil,lightship,damSegments);
 if(typeof buildFirGrid==='function')buildFirGrid(pack,glowMap,stencil,barrier,damSegments);
 const firs=group(barrier);
 // The outer spans of the curved crest are farther apart than the centre.
 // Fill each gap behind the ladder, leaving the spillway face unobstructed.
 for(let j=1;j<damSegments.length;j++){
  const left=damSegments[j-1],right=damSegments[j];
  left.updateMatrix();right.updateMatrix();
  const a=V(3.06,2.62,.814).applyMatrix4(left.matrix),b=V(-3.06,2.62,.814).applyMatrix4(right.matrix);
  const m=a.clone().lerp(b,.5),w=a.distanceTo(b)+.62,turn=-Math.atan2(b.z-a.z,b.x-a.x);
  box(firs,m.x,m.y,m.z,w,6.49,2.083,0x555955).rotation.y=turn;
  box(firs,m.x,m.y+3.293,m.z,w+.1,.145,2.18,stone).rotation.y=turn;
  for(const h of [-.519,1.521])box(firs,m.x,m.y+h,m.z,w,.074,2.142,0x444c4a).rotation.y=turn
 }
 for(let i=0;i<56;i++){
  const x=(i%2?-1:1)*(10+rand()*21)-5.2,z=-28-rand()*9,height=4.2+rand()*7.21;
  cyl(firs,x,.21,z,.126,height*.52,0x3e3b32,.075,6);
  const points=[],norms=[],idx=[];
  for(let j=0;j<15;j++){
   const w=height*(.176-.0096*j)*(.693+.48*rand()),k=(.094+j*.057)*height,o=rand()*tau,start=points.length/3;
   points.push(0,k+.117*height,0);norms.push(0,1,0);
   for(let m=0;m<44;m++){
    const a=o+m*tau/44,n=(m%2?.27:.56)+.58*rand();
    points.push(w*Math.sin(a)*n,k-.73*w*n*rand(),w*Math.cos(a)*n);
    norms.push(.77*Math.sin(a),.638,.77*Math.cos(a));
    idx.push(start,start+1+m,start+1+((m+1)%44))
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(norms,3));geo.setIndex(idx);
  mesh(firs,geo,0x263636,x,-.43,z)
 }
 pack(firs);
 // Fronts move independently up the far ridge. The dam silhouettes cut through the advancing fire.
 const burnMat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:waveHit,vertexShader:geomV,
   fragmentShader:environmentCode+`
    varying vec2 v; varying vec3 wp;
    void main(){
     vec2 st=v;
     float height=st.y;
     float base=wn(vec2(wp.x*.38,3.91));
     float cover=smoothstep(.0,.165,min(v.x,1.-v.x))*smoothstep(.0,.084,v.y)*(1.-smoothstep(.55,.999,v.y));
     vec2 q=vec2(wp.x+height*(1.+gale)*3.,height*5.);
     float rolling=fbw(q*vec2(.51,.67)-time*vec2(-.21,.41));
     float turbulence=fbw(q*vec2(1.93,.84)+rolling*2.-time*vec2(-.27,1.82));
     float d=rolling*.42+base*.45+turbulence*.63-height*1.62-.057+.115*sin(2.61*wp.x+rolling*6.);
     d+=.12*wn(vec2(wp.x*6.+rolling,wp.y*.86-time*2.3));
     float edge=smoothstep(.14,.57,d);
     float ember=smoothstep(.52,.82,d);
     vec3 color=mix(vec3(.067,.05,.036),vec3(.8,.116,.021),edge*edge);
     color+=vec3(1.45,.65,.147)*ember;
     float fog=smoothstep(.21,.67,rolling*.74+turbulence*.41);
     gl_FragColor=vec4(color,cover*cinder*max(edge*.87,fog*.64));
    }`
 });
 const burn=group(barrier);
 for(const [x,y,z,w,h] of [[13,7.29,-32.94,17.7,11.09],[-20,7.03,-35.8,19.13,11.63],[9,6.423,-28.9,8.1,9.92],[18.69,6.31,-28.5,7.52,8.44]]){
  surface(burn,x,y,z,w,h,burnMat).renderOrder=0
 }
 animators.push(()=>burn.visible=horizon.cinder.value>.005);
 dock.visible=barrier.visible=false;
 // Adaptive density around the coach. All wave faces, including the dark
 // submerged meniscus, share the same displacement field, in world metres.
 const floodset=group(weatherLayer),debrisLayer=group(floodset);
 const driftCase=floatLine.install(debrisLayer,pack,glowMap,stencil);
 const waveParams=skyParams+sluiceGLSL+`
  uniform float time,rain,windNow,burst,washCenter,seaLevel,deckSeal;
  float swell(vec2 p){
   return .546*wn(p)+.277*wn(p*2.8+time*.69)+.135*wn(p*6.87-time*1.05)+.042*wn(p*16.34);
  }
  float breaker(vec2 p){
   vec2 a=p-vec2(washCenter,-1.896);
   return burst*exp(-.895*a.x*a.x-1.14*a.y*a.y)*(.948+.076*sin(13.*p.x+time*8.3));
  }
  float shortWaves(vec2 p,float t){
   float x=p.x,z=p.y;
   float m=.089*sin(x*2.29+t*2.78+z*.795)+.061*sin(z*3.18-t*2.49+x*.61)+.019*cos(x*6.83+z*4.55+t*6.37);
   m+=.036*sin(1.613*x-1.418*z+t*3.094);
   return (.23+.64*tide+.226*windNow)*m;
  }
  float displacement(vec2 p){
   return shortWaves(p,time)+.504*breaker(p);
  }`;
 const waveV=waveParams+`varying vec3 p;varying vec2 a;varying float crest;
 void main(){
  vec3 q=(modelMatrix*vec4(position,1.)).xyz;
  crest=displacement(q.xz);
  q.y+=crest;
  p=q;a=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`;
 const waterMat=new T.ShaderMaterial({uniforms:{...oceanUniforms,layAtlas,layState,layHull,layLamp},side:T.DoubleSide,transparent:true,forceSinglePass:true,
 vertexShader:waveV,fragmentShader:waveParams+tidalWalk.shore+`
 uniform sampler2D layAtlas;uniform vec4 layState,layHull,layLamp,berth,parcels[3],craneLight,floatGlow,floatWake;uniform float wharfGlow;
 varying vec3 p;varying float crest;
 float ripples(vec2 a){
  vec2 s=a*vec2(1.79,3.73)+vec2(time*1.47,-time*.68);
  return swell(s+vec2(.23*sin(.99*s.y),.16*cos(1.61*s.x)));
 }
 float foamArea(vec2 a){
  float impact=breaker(a);
  float nearSide=1.-smoothstep(.0,.612,abs(a.y+1.9));
  vec2 axis=vec2(cos(berth.z),-sin(berth.z));
  vec2 q=vec2(dot(a-berth.xy,axis),dot(a-berth.xy,vec2(-axis.y,axis.x)));
  float ring=1.-smoothstep(.91,1.51,length((q-vec2(.32,0.))*vec2(.31,.87)));
  float track=max(0.,3.16-q.x);
  float band=abs(q.y)-.33-.377*track-.119*sin(time*4.87+track*2.64);
  float bow=exp(-abs(band)*3.46)*smoothstep(.18,1.11,track)*(1.-smoothstep(4.,11.32,track));
  float churn=smoothstep(2.5,3.84,-q.x)*(1.-smoothstep(3.9,12.71,-q.x))*exp(-abs(q.y)*.76);
  float wake=port*(ring+berth.w*(1.42*bow+.93*churn));
  float sluice=0.;
  if(dam>.5&&a.y< -12.){
   float n=a.x< -7.8?-3.:(a.x<4.6?-1.:(a.x<16.75?1.:3.));
   vec4 gate=outfall(n,seaLevel);
   float front=dot(a-gate.xy,gate.zw),side=dot(a-gate.xy,vec2(gate.w,-gate.z));
   float ice=gateFrost(a.x);
   float shock=exp(-2.46*abs(front-.29-.076*sin(9.36*side+time*6.711)));
   float trail=pow(.64,abs(front));
   float width=2.54*(1.-.75*ice);
   sluice=(1.-smoothstep(width,width+.66*trail+.2,abs(side)))*(.48*trail+1.01*shock)*(1.-.45*ice);
  }
  float cargo=0.;
  if(port>.5&&a.y> -9.8&&a.y< -2.2){
   for(int i=0;i<3;i++){
    vec4 parcel=parcels[i];
    float r=length(a-parcel.xy);
    float edge=abs(r-parcel.z);
    cargo+=parcel.w*exp(-edge*7.1)*(.67+.34*sin(19.*r-4.1*time));
   }
  }
  if(floatWake.w>0.){
   vec2 rel=a-floatWake.xy;
   vec2 side=vec2(cos(floatWake.z),-sin(floatWake.z));
   vec2 local=vec2(dot(side,rel),dot(vec2(-side.y,side.x),rel));
   float chine=length(max(abs(local)-vec2(.411,.254),vec2(0.)));
   cargo+=floatWake.w*exp(-8.6*chine)*(.92+.44*sin(chine*42.-time*8.));
   cargo+=floatWake.w*exp(-5.4*abs(abs(local.x)-.36+.47*local.y))*smoothstep(.0,.62,-local.y)*exp(min(0.,local.y*.73));
  }
  return .47*nearSide*tide+impact+max(sluice,.83*wake)+cargo;
 }
 void main(){
    if(abs(p.x)<5.675&&abs(p.z)<1.889)discard;
    if(deckSeal>.01&&abs(p.x+2.465)<1.741&&p.z>1.87&&p.z<1.887+2.953*deckSeal)discard;
   vec3 V=normalize(cameraPosition-p);
   float d=length(cameraPosition-p);
   vec2 uv=p.xz;
   float f=ripples(uv);
   // Analytic gradients of the dominant wind crests avoid triangular facets.
   float dx=displacement(uv+vec2(.027,0.))-displacement(uv-vec2(.027,.0));
   float dz=displacement(uv+vec2(.0,.027))-displacement(uv-vec2(.0,.027));
   vec3 N=normalize(vec3(-dx/.054,1.,-dz/.054)+vec3(f-ripples(uv+vec2(.046,0.)),0.,f-ripples(uv+vec2(.0,.046)))*(1.16+.25*windNow));
   float stir=foamArea(uv);
   float pores=wn(uv*37.1+time*.69);
   float aeration=f+crest*.42+stir*.3+pores*.068;
   float foam=smoothstep(.729,.906,aeration);
   vec3 R=reflect(-V,N);
   float fr=pow(1.-clamp(dot(V,N),0.,1.),4.);
   float sheen=pow(max(0.,dot(R,normalize(vec3(-.34,.51,-.86)))),38.);
   float ship=port*pow(max(0.,dot(R,normalize(vec3(berth.x-p.x,seaLevel+2.32-p.y,berth.y-p.z)))),13.);
   float tower=dam*pow(max(0.,dot(R,normalize(vec3(5.-p.x,6.9,-25.63-p.z)))),19.);
   vec3 body=mix(vec3(.014,.036,.039),vec3(.078,.131,.138),clamp(.51+1.82*crest,0.,1.));
   vec3 result=mix(body,vec3(.251,.307,.31),fr)+vec3(.29,.34,.36)*(foam+sheen*.69);
   result*=mix(.873,1.122,pores);
   result=mix(result,vec3(.158,.173,.182),smoothstep(4.,36.,d)*.53);
   if(dam>.5&&p.z< -12.){
    float shelf=gateFrost(uv.x)*smoothstep(12.1,21.1,-p.z);
    float bank=wn(uv*.42)*.39+.32*wn(uv*1.87)+.29*wn(uv*5.411);
    float frost=smoothstep(.891-.42*shelf,.97-.365*shelf,bank)*shelf;
    result=mix(result,vec3(.407,.468,.49)*(.67+.51*wn(uv*9.81))*(1.-.54*rain),frost);
   }
   result=noct(result)+vec3(.004,.008,.011)*night+vec3(.31,.207,.106)*(sheen*exp(-.021*d*d)+ship*.74+tower*.51)*night;
   if(port>.5){
    vec2 q=uv-berth.xy;
    float streak=pow(max(0.,cos((q.x+.22*f+.128*pores)*6.393)),2.);
    float shine=exp(-max(0.,q.y-1.27)*.81-.16*q.x*q.x)*smoothstep(.24,1.16,q.y);
    result+=vec3(.61,.302,.094)*wharfGlow*shine*(.38+streak)*(.08+.39*night)*smoothstep(.21,.85,f+pores*.17);
    result+=vec3(.111,.137,.129)*berth.w*foam*min(1.,stir);
    vec2 falloff=uv-craneLight.xz;
    result+=craneLight.w*vec3(.18,.13,.082)*exp(-.72*dot(falloff,falloff))*f*(.12+.88*night);
   }
   if(floatGlow.w>0.){
    vec3 delta=floatGlow.xyz-p;
    float sparkle=pow(max(0.,dot(R,normalize(delta))),23.);
    float falloff=1./(1.+dot(delta,delta)*3.6);
    result+=vec3(.937,.438,.109)*floatGlow.w*falloff*(.13+sparkle*1.24+.38*foam);
    float rake=smoothstep(.06,.29,-N.z+.06*f)*smoothstep(-.12,.163,crest);
    result+=vec3(.064,.085,.081)*foam*(.18+.82*night);
    result+=night*vec3(.041,.067,.093)*(rake*(.33+.71*pores)+.38*fr);
   }
   float waterAlpha=1.;
   if(layState.x>.5){
    vec3 wd=normalize(p-vec3(0.,1.32,0.));
    float u=.502+atan(wd.x,-wd.z)/2.655;
    vec2 refUV=vec2(u,layState.z+abs(asin(wd.y))*1.17);
    refUV+=.035*N.xz+vec2(.02,.145)*(f-.44);
    vec3 refl=texture2D(layAtlas,vec2(clamp(refUV.x,.01,.99),(.009+.982*clamp(refUV.y,.01,.99)+layState.y)*.5)).rgb;
    float horizonLine=(1.-.64*tide)*smoothstep(9.,26.,d);
    result=mix(result*(.59+.38*tide),noct(refl*layState.w*.87)+vec3(.12,.18,.18)*foam,.41*fr+.25);
    // Contact ripples, wet occlusion and specular returns from the actual
    // signal lens. The raft disappears together with its wake on pickup.
    if(layHull.w!=0.){
     vec2 rel=uv-layHull.xy;
     vec2 axis=vec2(cos(layHull.z),-sin(layHull.z));
     vec2 loc=vec2(dot(rel,axis),dot(rel,vec2(-axis.y,axis.x)));
     vec2 edge=abs(loc)-vec2(.786,.535);
     float beam=layHull.w>0.?length(rel)-.58:length(max(edge,0.))+min(max(edge.x,edge.y),0.);
     float murk=exp(-4.5*max(0.,beam));
     result*=1.-.72*murk;
     float caps=exp(-5.9*abs(beam-.062+.09*crest+.041*pores));
     float crestlet=.57+.43*cos(29.*beam-5.4*time+pores);
     result+=vec3(.41,.46,.49)*caps*crestlet*smoothstep(.33,.76,f+.235*pores)*(1.-.81*night);
    }
    if(layLamp.w!=0.){
     vec3 rel=layLamp.xyz-p;
     vec3 hue=layLamp.w>0.?vec3(.117,.642,.426):vec3(.783,.421,.123);
     float fall=1./(1.+.84*dot(rel,rel));
     float shine=pow(max(0.,dot(R,normalize(rel))),18.);
     float undershine=pow(max(0.,dot(R,normalize(rel+vec3(.0,1.,.0)))),7.);
     result+=hue*abs(layLamp.w)*(.21+.79*night)*fall*(.086+.24*f+2.96*shine+1.23*undershine);
    }
    waterAlpha=1.-horizonLine*(1.-smoothstep(.93,1.19,abs(atan(wd.x,-wd.z))));
   }
   ${tidalWalk.water}
   gl_FragColor=vec4(result,waterAlpha);
 }`});
 function oceanGrid(n,m){
  const geo=new T.PlaneGeometry(76,68,n,m);geo.rotateX(-Q);
  const p=geo.attributes.position;
  const power=(u,d)=>u*(.163+.837*Math.pow(Math.abs(u/d),1.39));
  for(let j=0;j<p.count;j++)p.setXYZ(j,power(p.getX(j),38),0,power(p.getZ(j),34));
  return geo
 }
 const waveGrid=[oceanGrid(111,96),oceanGrid(257,217)];
 const floodplain=new T.Mesh(waveGrid[high?1:0],waterMat);floodset.add(floodplain);
 const submerged=new T.ShaderMaterial({side:T.DoubleSide,uniforms:oceanUniforms,
 vertexShader:waveV,fragmentShader:waveParams+`varying vec3 p;varying vec2 a;varying float crest;
 void main(){
    if(deckSeal>.01&&abs(p.x+2.465)<1.737&&p.z>1.8&&p.z<1.888)discard;
    float d=(1.-a.y)*3.;
   float impact=breaker(p.xz);
   vec2 uv=vec2((p.x+p.z)*2.+time*.487,p.y-.31*time);
   uv.y+=.138*sin(uv.x*3.+time*2.3);
   float sand=wn(uv*vec2(3.,8.))*.56+wn(uv*vec2(8.,17.))*.26+wn(uv*41.)*.18;
   float cloud=1.-smoothstep(0.,.104+.125*sand+.33*impact,d);
   float froth=cloud*smoothstep(.34,.87,sand);
   float bubbles=pow(wn(uv*vec2(42.,73.)),14.);
   float streak=wn(uv*vec2(87.,13.)+time*.8);
   vec3 c=mix(vec3(.002,.011,.014),vec3(.12,.181,.167),exp(-d*3.53)*sand);
   c+=vec3(.446,.542,.569)*(.64*froth+.086*bubbles+.066*pow(streak,3.)*impact);
   c+=vec3(.156,.189,.193)*exp(-100.*d)*(.53+.57*streak);
   gl_FragColor=vec4(noct(c)+vec3(.009,.016,.019)*night,1.);
 }`});
 for(const s of [-1,1]){
  mesh(floodset,new T.PlaneGeometry(11.42,3,251,1),submerged,0,-1.477,s*1.883);
  mesh(floodset,new T.PlaneGeometry(3.84,3,84,1),submerged,s*5.668,-1.477,0,0,Q)
 }
 const gardenSeal=group(floodset,-2.465,0,1.883);
 mesh(gardenSeal,new T.PlaneGeometry(3.49,3,86,1),submerged,0,-1.477,2.953);
 for(const side of [-1,1])mesh(gardenSeal,new T.PlaneGeometry(2.974,3,78,1),submerged,side*1.737,-1.477,1.476,0,Q);
 // Spray particles are launched from a physical wave line, or individual sluice gates.
 const spray=new T.BufferGeometry(),sprayPos=[];
 for(let i=0;i<4540;i++)sprayPos.push(rand(),rand(),rand());
 spray.setAttribute('position',new T.Float32BufferAttribute(sprayPos,3));
 const foamMat=new T.ShaderMaterial({uniforms:oceanUniforms,transparent:true,depthWrite:false,
  vertexShader:waveParams+`varying float alpha;varying float mist;uniform vec4 berth;
  void main(){
   vec3 k=position;
   mist=step(.835,k.z);
   float age=fract(k.y+time*mix(1.8,.666,mist)*(1.+k.z*.91));
   float vigour=.33+.71*fract(k.x*239.1);
   float arch=4.*age*(1.-age);
   vec3 q=vec3(0.);
   float size=0.;
   if(k.x<.437){
    float spread=(k.x/.437-.5)*4.65;
    q.x=washCenter+spread*.74-age*windNow*.38;
    q.z=-1.926-k.y*.432;
    q.y=displacement(q.xz)+arch*(.033+(.173+.519*k.z)*burst)*(.81+.19*k.y);
    size=mix(8.,94.,mist)*(.34+.76*k.y);
    alpha=tide*(.041+.58*burst)*(1.-smoothstep(.13,1.85,abs(spread)))*(.91-.49*mist);
   }else if(k.x<.844){
    float n=floor((k.x-.437)*9.827)*2.-3.;
    vec4 gate=outfall(n,seaLevel);
    float frozen=gateFrost(gate.x);
    q.xz=gate.xy+gate.zw*age*(.62+mist*1.29)+vec2(gate.w,-gate.z)*(k.y-.5)*5.13*(1.-frozen*.78);
    q.x-=age*(.19+windNow*.71);
    q.y=arch*(.187+1.41*k.z)*(.67+.34*windNow)*vigour*(1.-frozen*.53);
    size=mix(43.,859.,mist)*(.52+.79*k.y);
    alpha=dam*(.57-.38*mist)*(1.-.58*frozen);
   }else{
    vec2 axis=vec2(cos(berth.z),-sin(berth.z));
    float side=sign(k.y-.5);
    float forward=mix(6.24*(k.y-.5),3.157-abs(k.y-.5)*6.1,berth.w);
    q.xz=berth.xy+axis*(forward-age*.56)+vec2(-axis.y,axis.x)*mix(1.,side,berth.w)*(1.097+age*.71);
    q.y=arch*(.053+.32*k.z)*(.48+.36*windNow+.74*berth.w)*vigour;
    size=mix(13.,168.,mist)*(.56+.72*k.y);
    alpha=port*(.202-.134*mist+.17*berth.w);
   }
   vec4 view=modelViewMatrix*vec4(q,1.);
   gl_PointSize=clamp(size/max(.2,-view.z),1.,72.);
   alpha*=smoothstep(0.,.16,age)*(1.-smoothstep(.58,.996,age));
   gl_Position=projectionMatrix*view;
   if(alpha<.006)gl_Position=vec4(4.,4.,4.,1.);
  }`,fragmentShader:skyParams+`varying float alpha;varying float mist;
  void main(){
   vec2 c=gl_PointCoord-.5;
   float a=1.-smoothstep(.013,.49,length(c));
   vec3 color=noct(vec3(.56,.63,.651))+vec3(.029,.04,.046)*night;
   gl_FragColor=vec4(color,alpha*a);
  }`});
 const sprayPoints=new T.Points(spray,foamMat);sprayPoints.frustumCulled=false;sprayPoints.renderOrder=1;floodset.add(sprayPoints);
 const flotsam=[],stream={x:0,z:0,yaw:0};
 for(let j=0;j<34;j++){
  const g=group(debrisLayer);
  if(j%7===0){
   box(g,0,0,0,.652,.472,.526,0x745239,.024);
   for(let q=-3;q<=3;q++){
    box(g,q*.092,0,.269,.086,.451,.023,warm);
    box(g,q*.092,.241,0,.086,.018,.526,warm);
   }
   for(const u of [-1,1]){
    box(g,.239*u,0,0,.056,.51,.58,steel);
    box(g,0,.193*u,.279,.65,.046,.025,stone)
   }
   stripe(g,0,.04,.287,.399,.074)
  }else if(j%7===1){
   cyl(g,0,0,0,.265,.82,oxide,.265,21,0,Q);
   for(const u of [-1,1]){
    ring(g,.279*u,0,0,.266,.019,steel,0,Q,tau,17);
    ring(g,.409*u,0,0,.264,.011,steel,0,Q,tau,17);
    cyl(g,.414*u,.161,.032,.047,.019,steel,.047,12,0,Q)
   }
   stripe(g,0,0,.268,.378,.085)
  }else if(j%7===2){
   ring(g,0,0,0,.291,.113,0x272824,Q,.168,tau,23);
   for(let i=0;i<24;i++){
    const k=i/24*tau;
    const tread=box(g,.382*Math.sin(k),0,.382*Math.cos(k),.062,.15,.036,liningSteel);
    tread.rotation.set(.1,k,.13)
   }
  }else if(j%7===3){
   for(let u=-2;u<=2;u++)box(g,0,.069,u*.204,1.24-rand()*.3,.052,.183,warm);
   for(const u of [-1,1])box(g,u*.337,0,0,.09,.078,1,0x493529);
   box(g,.26,.169,-.042,.41,.177,.251,0x443d36,.044)
  }else{
   const l=.91+rand()*1.19;
   cyl(g,0,0,0,.108,l,0x594032,.069,11,0,Q);
   for(const u of [-1,1]){
    rod(g,[.27*u,0,0],[.53*u,.125,.276*u],.03,0x5a4232);
    rod(g,[.49*u,.102,.218*u],[.728*u,.24,.246*u],.017,0x41312a)
   }
  }
  pack(g);
  flotsam.push({g,j,x:rand()*36,z:-3.536-rand()*6.31,drift:.71+rand()*1.04,phase:rand()*tau})
 }
 floodset.visible=false;
 // Branching lightning, regenerated at each strike, with a separate luminous core.
 const shock=group(weatherLayer),boltMat=basic(0xf2f6ff,{transparent:true,depthWrite:false}),boltHalo=basic(0xbddeff,{transparent:true,blending:T.AdditiveBlending,depthWrite:false});
 function fork(){
  for(const m of shock.children){m.geometry.dispose()}
  shock.clear();
  let g1=new T.Group(),g2=new T.Group();
  function branch(x,y,z,L,k,n,r,bend){
   for(let j=0;j<n;j++){
    const fx=x+bend*L/n+(rand()-.5)*L/n*1.46,fy=y-L/n*(.62+.74*rand()),fz=z+(rand()-.5)*L/n;
    // Position on the main stem near the horizon, ignoring its side branches.
    if(k===2&&y>=5&&fy<5){
     const r=(y-5)/(y-fy);
     skyBolt.x=lerp(x,fx,r);skyBolt.z=lerp(z,fz,r)
    }
    rod(g1,[x,y,z],[fx,fy,fz],r,boltMat,4);
    rod(g2,[x,y,z],[fx,fy,fz],r*5,boltHalo,4);
    if(k>0&&j>3&&j<n*.67&&rand()<.17)branch(fx,fy,fz,L*(.12+rand()*.25),k-1,11,r*.48,(rand()-.5)*2.6);
    x=fx;y=fy;z=fz
   }
  }
  skyBolt.serial++;skyBolt.x=(rand()-.5)*20;skyBolt.z=-41;
  branch(skyBolt.x,22,skyBolt.z,26,2,42,.041,(rand()-.5)*.62);
  skyBolt.meters=155+415*rand();
  for(const [g,mat] of [[g1,boltMat],[g2,boltHalo]]){
   let m=pack(g);m.material=mat;m.renderOrder=-1;shock.add(m)
  }
 }
 shock.visible=false;
 // The crowd uses a shared vertex palette. Every walker has an independent
 // 15-joint pose per row. Group by clothes without duplicating skeletons.
 const procession=group(weatherLayer),walkers=[];
 const shadowTexture=canvasMap(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'rgba(4,7,10,.86)');g.addColorStop(.43,'rgba(4,7,10,.37)');g.addColorStop(1,'rgba(4,7,10,0)');
  c.fillStyle=g;c.fillRect(0,0,128,128)
 });
 const people=44,footMat=new T.ShaderMaterial({
  uniforms:{stamp:{value:shadowTexture},weight:{value:1}},
  transparent:true,depthWrite:false,
  vertexShader:`
   varying vec2 at;varying float shade;
   void main(){
    at=uv;shade=instanceMatrix[0].w;
    vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   uniform sampler2D stamp;uniform float weight;varying vec2 at;varying float shade;
   void main(){gl_FragColor=vec4(.004,.007,.009,texture2D(stamp,at).a*weight*shade);}`
 });
 // A diffuse body shadow and two smaller contact shadows share the same
 // draw. Draw before translucent water, so a shallow film still shows them.
 const imprints=new T.InstancedMesh(new T.PlaneGeometry(1.17,.955).rotateX(-Q),footMat,people*3);
 imprints.frustumCulled=false;imprints.renderOrder=-1;procession.add(imprints);
 const atlas=new T.DataTexture(new Float32Array(people*15*16),60,people,T.RGBAFormat,T.FloatType);
 atlas.needsUpdate=true;
 const bind=[V(0,.905,0),V(0,.91,0),V(0,1.461,.061)];
 for(const s of [-1,1])bind.push(V(s*.184,1.355,0),V(s*.184,1.045,0),V(s*.184,.765,0),V(s*.088,.896,0),V(s*.088,.475,0),V(s*.088,.068,0));
 const crowdMat=new T.ShaderMaterial({vertexColors:true,uniforms:{...h,poses:{value:atlas},time:tm,lampsOn:watt,movingBeam:rescueLight,roadWater:seaLevel},
  vertexShader:`attribute vec3 joint;attribute float rowId;uniform highp sampler2D poses;
  varying vec3 world,norm,tint,local;varying float patchy;
  mat4 pose(int bone,int row){int x=bone*4;return mat4(texelFetch(poses,ivec2(x,row),0),texelFetch(poses,ivec2(x+1,row),0),texelFetch(poses,ivec2(x+2,row),0),texelFetch(poses,ivec2(x+3,row),0));}
  void main(){
   int row=int(rowId+.5);
   mat4 bone=pose(int(joint.x),row);
   if(joint.z>0.)bone=bone*(1.-joint.z)+pose(int(joint.y),row)*joint.z;
   patchy=fract(sin(rowId*19.3)*710.64);
   vec3 form=position;
   if(row>1){
    form.x*=.81+.22*patchy;
    form.z*=.84+fract(patchy*9.52)*.26;
   }else if(joint.x==3.||joint.x==9.)form.x*=.952;
   world=(bone*vec4(form,1.)).xyz;norm=normalize(mat3(bone)*normal);local=position;
   tint=color*mix(vec3(.71,.75,.78),vec3(1.65,1.29,.81),patchy);
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`,fragmentShader:skyParams+`uniform float time,lampsOn,roadWater;uniform vec3 movingBeam;varying vec3 world,norm,tint,local;varying float patchy;
  void main(){
   vec3 V=normalize(cameraPosition-world);float d=length(cameraPosition-world);
   vec3 N=normalize(norm);
   vec2 uv=vec2(local.x+.25*local.z,local.y+.18*local.z)+patchy*17.43;
   float grime=wn(uv*12.)*.48+wn(uv*48.)*.34+wn(uv*143.)*.18;
   float rainStreak=wn(uv*vec2(118.,15.))*.68+.32*wn(uv*vec2(216.,34.));
   vec3 fabric=tint*mix(vec3(.19,.23,.26),vec3(.82,.87,.91),grime);
   fabric*=mix(vec3(1.),vec3(.44,.19,.13),smoothstep(.52,.74,grime+.28*rainStreak-.099));
   float shadow=clamp(.27+N.y*.22+dot(N,normalize(vec3(-.41,.52,-.72)))*.36,.10,.78);
   float occlusion=smoothstep(-.47,.78,world.y);
   vec3 col=fabric*(.26+.54*occlusion)*shadow;
   float rim=pow(1.-clamp(dot(N,V),0.,1.),2.65);
   col+=vec3(.21,.265,.33)*rim*(.34+.66*max(N.y,.0))*(.48+.52*rainStreak);
   // Keep bodies deep in cold silhouette; warm cabin spill only grazes the closest hands and faces.
   float warm=1.-smoothstep(1.85,4.35,abs(world.z));
   col=noct(col)+vec3(1.,.74,.58)*fabric*max(0.,N.z)*warm*(.18+.21*night)*lampsOn;
   ${rescueSweep.shade}
   float frost=smoothstep(.46,.75,N.y)*smoothstep(.59,.78,grime)*rainStreak;
   col+=noct(vec3(.16,.191,.218)*frost);
   vec2 drift=world.xy*vec2(.68,2.6)+vec2(time*1.7,world.z*.25);
   float haze=.45*wn(drift)+.29*wn(drift*2.84)+.26*wn(drift*.32);
   float fog=smoothstep(1.85,12.2,d);
   float nearMist=(.10+.15*haze)*smoothstep(1.6,3.8,d);
   float floorMist=(1.-smoothstep(-.41,1.25,world.y))*(1.-.72*warm);
   float veil=clamp(.85*fog+nearMist+.34*floorMist+(.61+haze)*(.35+fog)*pow(haze,2.)*.56,.06,.96);
   vec3 fogColor=noct(vec3(.203,.247,.29)*(.57+.72*haze));
   {
    // Cool edge from the inspection light, reflected snow and a darker
    // waterline. Keep the far bend lost in mist, not the whole near lane.
    float fall=smoothstep(5.55,12.7,d);
    float beam=1./(1.+.108*dot(world-vec3(movingBeam.z,1.426,-4.767),world-vec3(movingBeam.z,1.426,-4.767)));
    float wet=1.-smoothstep(-.04,.29,world.y-roadWater-.071*rainStreak);
    vec3 silver=vec3(.062,.081,.106)*beam*(.48+.65*night)*(.72+.53*movingBeam.y);
    col+=silver*(.36*grime+max(0.,N.y)*.39+rim*1.68+edge*.26);
    col*=1.-.62*wet;
    col+=(.052+.119*wet)*silver*rainStreak;
    if(local.y<.21){
     float shoe=1.-smoothstep(.135,.20,local.y);
     float scuff=smoothstep(.15,.65,grime)*shoe;
     float ridge=pow(max(0.,dot(normalize(V+forward),N)),24.);
     col+=silver*scuff*(.16+.78*wet)*ridge*2.87;
     col+=noct(tint*scuff*(.19+.41*shadow));
     veil*=1.-shoe*(1.-fall)*.35;
    }
    // At the quay the dark stacks shelter the far lane from the open
    // sky. The occlusion follows the ground, independent of camera zoom.
    float yard=port*(1.-.66*night)*smoothstep(4.2,11.8,length(world.xz));
    veil*=mix(.37+.12*floorMist,.98,fall)*(1.-.36*yard);
    fogColor*=(.723+.277*fall)*(1.-.59*yard);
   }
   col=mix(col,fogColor,veil);
   gl_FragColor=vec4(col,1.);
  }`});
 const coatColors=[0x4d5149,0x4b403b,0x514b40,0x3a4546];
 function buildFigure(style,rows,outfit=''){
  const near=style<2,med=style===2;
  const p=[],idx=[],rgb=[],joints=[],g=new T.InstancedBufferGeometry();
  const ink=0x231e1e,skin=style===0?0x8a7e70:0x998978,dried=0x543330,stain=0x442925,
   jaw=0x695b52,rag=outfit==='cap'?0x3c4646:outfit==='vest'?0x61584a:outfit==='hood'?0x434c56:coatColors[style],lining=0x252825,pants=(style%2?0x333638:0x3e403b),glove=style===1?0x484942:skin;
  const tint=new T.Color(),point=V();
  const jointCount=near?34:med?17:10;
  let bone=0;
  function add(x,y,z,hex,shade=1,other=0,w=0){
   const o=bind[bone];
   p.push(x+o.x,y+o.y,z+o.z);
   if(hex?.isColor)tint.copy(hex);else tint.setHex(hex);
   rgb.push(tint.r*shade,tint.g*shade,tint.b*shade);
   joints.push(bone,other,w)
  }
  // Horizontal, asymmetric cross sections, ascending in height. Adjacent bones
  // share weights at the joints so the stretched sleeve follows a bent elbow.
  function loft(profile,color,n=jointCount,f=null){
   const initial=p.length/3;
   for(let i=0;i<profile.length;i++){
    const [y,rx,rz,z0=0,x0=0]=profile[i];
    for(let k=0;k<n;k++){
     const t=tau*k/n,s=Math.sin(t),c=Math.cos(t);
     const q=point.set(x0+s*rx,y,z0+c*rz);
     const extra=f?.(q,s,c,t,i)||[];
     add(q.x,q.y,q.z,extra[0]??color,extra[1]??1,extra[2]??0,extra[3]??0);
     if(!i)continue;
     const a=initial+(i-1)*n+k,b=initial+(i-1)*n+(k+1)%n;
     idx.push(a,b,a+n,b,b+n,a+n)
    }
   }
  }
  // Framed tapered strands, following a polyline rather than sphere joints.
  function strand(points,color,n=6){
   let side=V(1,0,0),z=V(),tangent=V(),u=V(),prev;
   for(let j=0;j<points.length;j++){
    const a=points[Math.max(0,j-1)],b=points[Math.min(j+1,points.length-1)],r=points[j][3];
    tangent.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    if(Math.abs(side.dot(tangent))>.99)side.set(0,1,0);
    z.crossVectors(tangent,side).normalize();side.crossVectors(z,tangent).normalize();
    const start=p.length/3;
    for(let k=0;k<n;k++){
     const t=tau*k/n;
     u.copy(side).multiplyScalar(Math.cos(t)*r).addScaledVector(z,Math.sin(t)*r);
     add(points[j][0]+u.x,points[j][1]+u.y,points[j][2]+u.z,color,.87+u.y*.19/Math.max(.001,r));
     if(j){const v=(k+1)%n;idx.push(prev+k,prev+v,start+k,prev+v,start+v,start+k)}
    }
    prev=start
   }
  }
  function shape(x,y,z,w,d,h,color,n=8){
   loft([[-1,.028],[-.67,.75],[0,1],[.67,.75],[1,.028]].map(([q,r])=>[y+q*h,w*r,d*r,z,x]),color,n)
  }
  // Pinnae, hollow eye sockets, lids, infraorbital crease and individually modeled mouth.
  bone=2;
  const gauss=(a,b)=>Math.exp(-a*a-b*b);
  const headRows=[
   [-.012,.031,.047,.014],[.005,.046,.062,.012],[.022,.055,.075,.015],[.035,.064,.086,.013],[.053,.069,.091,.009],
   [.073,.073,.094,.006],[.091,.077,.096,.001],[.103,.078,.097,0],[.12,.078,.098,-.002],[.134,.078,.101,-.002],
   [.15,.08,.1,-.004],[.178,.079,.093,-.007],[.199,.069,.08,-.011],[.217,.051,.056,-.013],[.227,.028,.034,-.012],[.23,.002,.003,-.01]];
  const smooth=[];
  for(let i=0;i<headRows.length-1;i++){
   const segments=near&&i<11?4:1;
   for(let j=0;j<segments;j++)smooth.push(headRows[i].map((v,k)=>lerp(v,headRows[i+1][k],j/segments)))
  }
  smooth.push(headRows.at(-1));
  loft(smooth,skin,near?78:med?25:12,(q,s,c)=>{
   const x=Math.abs(q.x),y=q.y,front=Math.max(0,c),groove=(x0,y0,sx,sy)=>gauss((x-x0)/sx,(y-y0)/sy);
   const sockets=groove(.033,.115,.021,.014);
   const hollow=groove(.049,.065,.025,.023);
   const mouth=groove(.003,.049,.028,.011);
   const nose=groove(0,.09,.011,.032)*.022+groove(.003,.079,.013,.01)*.013+groove(.011,.073,.007,.006)*.008;
   const ridge=groove(.032,.132-.27*x,.025,.009)*.011+groove(.049,.093,.022,.015)*.009;
   q.z+=front*(ridge+nose-.017*sockets-.018*hollow-.014*mouth+.006*groove(0,.024,.018,.008)+.003*groove(.011,.057,.016,.004));
   q.x*=1-.089*hollow;q.y+=q.x*.037+Math.sin(y*231)*.00054;
   const shade=.77+.11*Math.cos(y*116.+q.x*74.)+.081*Math.sin(q.z*678.)-front*(.61*sockets+.39*mouth+.35*hollow);
   const driedPatch=front>.4&&q.x>0&&x<.036&&y<.06&&Math.sin(x*241+y*86)>-.37;
   return [driedPatch?dried:(front>.24&&y<.045?jaw:skin),Math.max(.063,shade)]
  });
  if(near){
   for(const s of [-1,1]){
    shape(.078*s,.101,-.009,.012,.019,.031,jaw,13);
    shape(.052*s,.095,.076,.006,.003,.012,jaw,7);
    shape(.011*s,.073,.118,.0046,.003,.0026,ink,7);
    const X=.032*s;
    shape(X,.112,.085,.0131,.0062,.0049,0x928b7a,14);
    shape(X-s*.001,.112,.091,.0038,.0012,.0034,0x514e45);
    strand([[.014*s,.113,.096,.0012],[.026*s,.118,.093,.002],[.037*s,.118,.089,.0021],[.048*s,.114,.082,.0005]],jaw);
    strand([[.012*s,.129,.102,.002],[.023*s,.132,.099,.004],[.039*s,.134,.093,.0042],[.059*s,.128,.072,.0006]],0x372c27);
    strand([[.016*s,.105,.093,.001],[.032*s,.103,.088,.0025],[.045*s,.106,.082,.001]],dried);
    for(let i=0;i<3;i++){
     const x=(.021+i*.007)*s;
     strand([[x,.102,.089,.0019],[x+.003,.087,.094,.0016],[x+.002,.078-i*.005,.092,.0003]],dried,4)
    }
   }
   shape(.001,.048,.093,.025,.006,.0105,0x191314,20);
   for(let j=-4;j<=4;j++)shape(.0042*j,.054+.001*Math.sin(j*9),.0987-.001*Math.abs(j),.0021,.0019,.0023,0x8f7961,6);
   strand([[-.024,.047,.091,.001],[-.013,.04,.097,.003],[.002,.038,.100,.003],[.018,.042,.094,.0028],[.026,.049,.089,.001]],dried);
   for(let j=0;j<14;j++){
    const x=(rand()-.37)*.046;
    strand([[x,.037,.099,.0014],[x+.001,.028,.096,.002],[x+.003,.019+rand()*.01,.090,.0002]],j%2?stain:dried,5)
   }
   for(let j=0;j<8;j++){
    let x=(rand()-.5)*.079;
    strand([[x,.151,.091-.5*x*x,.0008],[x+.004,.164,.093-.48*x*x,.0011],[x+.015,.178,.086-x*x,.0003]],jaw,4)
   }
  }
  if(style===1||outfit==='hood'){
   // The hood follows the actual skull, with an open oval at the front.
   const start=p.length/3,rows=near?22:7,n=near?43:16;
   for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
    const a=i/n*tau,t=j/rows,c=Math.cos(a),s=Math.sin(a),rad=Math.cos(t*Q);
    const x=.118*s*rad*(1+.049*Math.sin(a*11+t*4)),y=.089-.174*c*rad+.008*Math.sin(a*8)*rad;
    const z=.105+.008*c-.269*Math.sin(t*Q)+.008*Math.sin(7*a)*rad;
    add(x,y,z,j<2?lining:rag,.57+rand()*.48);
    if(i>0&&j>0){const k=start+j*(n+1)+i;idx.push(k-1,k,k-n-2,k,k-n-1,k-n-2)}
   }
   // The lining needs its own inward normals; backface culling would leave
   // a hollow ring around the face when the wearer turns to the window.
   const liningStart=p.length/3;
   for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
    const a=i/n*tau,t=j/rows,c=Math.cos(a),s=Math.sin(a),rad=Math.cos(t*Q);
    add(.110*s*rad,.089-.167*c*rad,.1+.008*c-.255*Math.sin(t*Q),lining,.52);
    if(i>0&&j>0){const k=liningStart+j*(n+1)+i;idx.push(k-1,k-n-2,k,k,k-n-2,k-n-1)}
   }
   const edgeCount=near?45:16;
   const hem=Array.from({length:edgeCount+1},(_,i)=>{
    const a=i*tau/edgeCount,c=Math.cos(a),s=Math.sin(a);
    return [.118*s*(1+.049*Math.sin(a*11)),.089-.174*c+.008*Math.sin(a*8),.105+.008*c+.008*Math.sin(7*a),.017+.004*Math.sin(12*a)]
   });
   strand(hem,rag,near?8:4)
  }else{
   loft([[.069,.073,.085,-.031],[.151,.088,.099,-.015],[.197,.079,.087,-.012],[.221,.06,.066,-.01],[.235,.013,.024,-.013],[.237,.002,.001,-.013]],ink,near?47:12,(q,s,c,t,i)=>{
    if(i===0){q.y+=Math.max(0,c)*.113+.015*Math.sin(t*6);q.z+=.019*c}
    q.x+=.002*Math.cos(t*11);return [ink,.84+.29*Math.sin(t*13)]
   });
   if(near)for(let j=0;j<84;j++){
    const a=rand()*tau,s=Math.sin(a),c=Math.cos(a),x=.074*s,z=.086*c;
    const end=.035+.144*Math.max(0,c)-rand()*.052;
    const dir=.015*Math.sin(j*12);
    strand([[x*.74,.207,.72*z,.004],[x,.18,z+.003,.007],[x*1.07+dir,.163,z+.012,.004],[x*1.061+dir+.021,end,z+.023,.00045]],j%4?ink:0x392d28,4)
   }
  }
  if(style===0)rescueSweep.helmet(loft,strand,shape);
  if(outfit==='cap'){
   loft([[.104,.096,.111,-.012],[.117,.107,.118,-.012],[.147,.103,.119,-.012],
    [.155,.104,.118,-.012],[.165,.094,.107,-.013],[.218,.086,.096,-.024],
    [.256,.062,.072,-.047],[.267,.041,.052,-.061],[.269,.002,.002,-.082]],0x684735,16,(q,s,c,t,k)=>{
     q.y+=.018*c-.012*s+.005*Math.sin(t*5);
     return [k===3?0xb3a390:0x865645,.79+.171*Math.cos(t*8)]
    });
   strand([[.046,.134,.081,.008],[.052,.152,.081,.009]],0xd3be98,5)
  }
  if(!near){
   for(const sign of [-1,1]){
    shape(.077*sign,.103,-.009,.014,.021,.032,jaw,6);
    shape(.034*sign,.103,.085,.021,.012,.009,ink,5);
    strand([[.011*sign,.118,.094,.006],[.032*sign,.124,.091,.009],[.058*sign,.111,.071,.003]],skin,5)
   }
   shape(0,.051,.101,.032,.008,.012,ink,6)
  }
  // Collapsed weather shell, raised seams, torn hems and a sagging zipped placket.
  bone=1;
  loft([[.421,.065,.064,.012],[.49,.052,.058,.029],[.564,.047,.048,.054],[.63,.058,.065,.06]],jaw);
  const coat=[
    [-.116,.183,.124],[-.082,.184,.123],[-.018,.172,.124],[.057,.153,.109],[.09,.156,.11],[.134,.15,.104],
    [.179,.153,.107],[.223,.161,.11],[.256,.17,.116],[.288,.178,.122],[.322,.182,.128],[.366,.184,.132],
    [.4,.193,.129],[.431,.209,.121],[.459,.209,.103],[.479,.169,.091],[.503,.101,.082],[.518,.069,.059]];
  loft(coat,rag,jointCount,(q,s,c,t,j)=>{
   const bend=Math.sin(19*t+q.y*27)+.88*Math.sin(9*t+q.y*33)+.5*Math.cos(70*q.y-t*4);
   q.x+=s*.007*bend;q.z+=c*.006*bend-.026*Math.max(0,j-13)/5;
   if(j===0)q.y-=(.034+rand()*.071)*(style===1?1.37:.71);
   if(j<2)q.z+=.016*c;
   q.y+=.009*Math.sin(5*t+j*.646);
   const k=c>.87&&q.y>.17&&Math.abs(s)<(q.y-.14)*1.86;
   return [k?lining:rag,.76+rand()*.28+.11*bend,0,.53*clamp(.63-q.y*4,0,1)]
  });
  loft([[.397,.126,.118],[.473,.131,.117],[.534,.119,.09,.023],[.518,.067,.062,.023]],lining,jointCount,(q,s,c,t)=>{q.y+=.016*Math.sin(t*5)-.053*Math.max(c,0);return [rag,.74]});
  if(near||med){
   for(const s of [-1,1]){
    strand([[.012*s,-.096,.142,.006],[.013*s,.044,.12,.006],[.012*s,.189,.11,.005],[.033*s,.311,.131,.014],[.089*s,.449,.114,.026],[.08*s,.49,.088,.004]],lining);
    strand([[.113*s,.017,.098,.003],[.127*s,.095,.082,.007],[.129*s,.219,.073,.004]],rag);
    for(let j=0;j<(near?13:4);j++){
     const a=rand()*1.42,x=.174*s*Math.sin(a),z=.122*Math.cos(a);
     strand([[x,.021,z,.012],[x+.008,-.094,z+.012,.021],[x-.011,-.124-rand()*.143,z+.022,.0013]],j%4?rag:lining,4)
    }
    if(near){
     for(let j=0;j<8;j++){
      const a=rand()*.85,x=s*.156*Math.sin(a),z=.125*Math.cos(a);
      strand([[x,.432,z,.006],[x+.005,.339,z+.01,.011],[x-.009,.323-rand()*.149,z+.003,.0013]],j%2?stain:0x463632,5)
     }
     for(let j=0;j<6;j++){
      const y=.038+.035*j;
      shape(.016*s,y,.118,.004,.0035,.004,0x7b7663,6)
     }
    }
   }
  }
  if(near)rescueSweep.coat(style,loft,strand,shape);
  if(outfit==='vest'){
   const vest=0x9b5d37,tape=0xd0c7a8;
   loft([[.077,.171,.129],[.128,.172,.125],[.145,.173,.122],[.176,.174,.122],
    [.19,.172,.12],[.341,.201,.149],[.413,.208,.14],[.451,.194,.133],[.487,.143,.106]],vest,14,(q,s,c,t,j)=>{
     q.y+=.01*s-.038*c*c*c;
     return [j===2||j===3?tape:vest,.79+.16*Math.sin(t*5)]
    });
   for(const sign of [-1,1])strand([[.092*sign,.133,.117,.014],[.11*sign,.344,.135,.016],
    [.131*sign,.474,.085,.016],[.127*sign,.5,-.027,.016],[.104*sign,.443,-.119,.016],
    [.092*sign,.341,-.138,.015],[.076*sign,.167,-.112,.014]],tape,5)
  }
  if(outfit==='cap'||outfit==='hood'){
   loft([[.417,.119,.113,.028],[.464,.132,.136,.043],[.521,.122,.128,.052],
    [.558,.116,.124,.055],[.567,.049,.062,.055]],0x505746,14,(q,s,c,t,k)=>{
     q.y+=.017*s-.018*c+.007*Math.sin(4*t+k);
     return [outfit==='hood'?0x363937:0x777467,.83+.12*Math.sin(k+t)]
    })
  }
  // Short layered sleeves, cuffs and hands with three individual phalanges per finger.
  for(const s of [-1,1]){
   const b=s===-1?3:9;
   bone=b;
   loft([[-.367,.056,.062],[-.333,.063,.067],[-.307,.069,.066],[-.289,.068,.077],[-.262,.065,.078],[-.221,.078,.073],[-.169,.071,.077],[-.112,.084,.08],[-.061,.084,.093],[.008,.081,.093],[.044,.072,.073],[.07,.035,.046],[.073,.003,.004]],rag,near?19:10,(q,x,c,t,i)=>{
    q.x+=.006*Math.sin(9*t+i*.8);
    q.z+=.005*Math.cos(i*1.93+t*6);
    if(i>8)q.x-=s*(i-8)*.012;
    q.x*=.91;q.z*=.92;
    return [rag,.81+.17*Math.cos(t*8+i),i<5?b+1:1,i<5?clamp((-q.y-.26)*9,0,1):clamp((q.y+.04)*8.2,0,.98)]
   });
   if(style===0)rescueSweep.sleeve(loft);
   bone=b+1;
   const bare=(s===1&&style===0);
   loft([[-.294,.026,.023],[-.256,.033,.029],[-.225,.038,.037],[-.188,.044,.039],[-.134,.049,.045],[-.087,.058,.057],[-.043,.061,.057],[.016,.062,.061]],skin,near?18:9,(q,x,c,t,i)=>[i%3?skin:jaw,.83+.17*Math.sin(4*t),b,clamp((q.y+.031)*15.,0,.87)]);
   const wrist=bare?-.129:-.261;
   loft([[wrist,.047,.042],[wrist+.021,.05,.052],[wrist+.041,.05,.049],[(wrist-.058)*.5,.063,.06],[-.07,.065,.064],[-.038,.069,.061],[.017,.061,.059]],rag,near?24:10,(q,x,c,t,i)=>{
    q.x+=.005*Math.cos(6*t+i*1.4);
    q.z+=.005*Math.cos(7*t+i*2.62);
    if(!i&&bare)q.y-=rand()*.078;
    return [i===1?lining:rag,.84+rand()*.22,b,clamp((q.y+.037)*14,0,.86)]
   });
   bone=b+2;
   shape(0,-.003,0,.026,.021,.034,glove,near?13:7);
   loft([[-.104,.034,.015,.004],[-.084,.041,.019,.005],[-.043,.039,.019,.004],[-.017,.03,.022],[.021,.028,.023]],glove,near?18:8,(q,x,c,t,i)=>[glove,.72+rand()*.27,b+1,i===4?.91:0]);
   const grabbing=(style===0&&s>0)||(style===1&&s<0);
   {
    for(let j=0;j<4;j++){
     const x=(j-1.5)*.019*s,dx=(j-1.4)*.011*s,l=[.074,.082,.077,.061][j],curl=grabbing?.011:.035;
     strand([[x,-.083,.004,.011],[x+dx*.21,-.115,.001,.0096],[x+dx*.71,-.098-l*.66,.002+curl*.38,.0082],[x+dx,-.099-l*.92,curl,.0069],[x+dx,-.102-l,curl+.003,.0028]],j===2?jaw:glove,near?10:4);
     if(near){
      strand([[x,-.056,.021,.0034],[x,-.092,.022,.0043],[x+dx*.24,-.119,.014,.0024]],jaw,5);
      shape(x+dx,-.095-l*.88,curl-.006,.005,.002,.007,0x4a3e35,6)
     }
    }
    strand([[-.026*s,-.031,.003,.015],[-.046*s,-.048,-.003,.012],[-.063*s,-.073,-.012,.0097],[-.068*s,-.087,-.009,.003]],glove,9)
   }
   bone=b+3;
   loft([[-.476,.055,.059],[-.425,.063,.071],[-.392,.067,.071],[-.321,.075,.079],[-.16,.098,.096],[-.056,.096,.105],[.027,.089,.104],[.061,.064,.072]],pants,near?16:9,(q,x,c,t,i)=>[pants,.76+rand()*.26,i<4?b+4:0,i<4?clamp((-.365-q.y)*8.2,0,1):clamp((q.y+.06)*7.33,0,1)]);
   bone=b+4;
   loft([[-.371,.046,.056],[-.32,.051,.056],[-.276,.062,.064],[-.221,.066,.069],[-.152,.076,.074],[-.098,.074,.072],[-.047,.067,.064],[.014,.072,.071],[.045,.06,.063]],pants,near?15:8,(q,x,c,t,i)=>[pants,.74+rand()*.31,b+3,clamp((q.y+.041)*11.,0,1)]);
   bone=b+5;
   // Rubber outsole, worn welt, stitched leather and a padded collar.
   // Move the cuff with the shin at the top, the sole with the planted foot.
   const hide=style%2?0x3f3832:0x303534;
   loft([[-.068,.001,.001,.054],[-.068,.056,.131,.056],[-.059,.062,.139,.059],
    [-.047,.063,.14,.059],[-.044,.062,.14,.059],[-.04,.058,.136,.059],
    [-.031,.061,.136,.059],[-.016,.061,.132,.058],[-.002,.058,.108,.046],
    [.014,.055,.08,.022],[.04,.055,.067,.005],[.058,.053,.066,-.002],
    [.063,.059,.07,-.002],[.087,.057,.067,-.002],[.09,.046,.054,-.002]],
   hide,near?18:12,(q,x,z,t,k)=>{
    if(k<5)return [k===4?0x897764:0x1e1f1f,.82+.16*Math.sin(19*t)];
    if(k===6)q.y+=.004*Math.max(z,0);
    if(k===7)q.y+=.005*Math.cos(2*t);
    return [k>=12?lining:hide,.86+.16*Math.cos(k*1.68+3.*t),b+4,clamp((q.y-.011)*13.,0,.97)]
   });
   for(let k=0;k<3;k++){
    const h=.006+.011*k,z=[.12,.098,.084][k];
    strand([[-.028,h-.005,z-.016,.0031],[0,h+.003,z,.0034],[.028,h-.006,z-.016,.0031]],0x837968,5)
   }
  }
  g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setAttribute('joint',new T.Float32BufferAttribute(joints,3));g.setAttribute('rowId',new T.InstancedBufferAttribute(new Float32Array(rows),1));
  g.computeVertexNormals();g.instanceCount=rows.length;
  g.userData.lite=rows.filter(i=>i<26).length;
  const obj=new T.Mesh(g,crowdMat);obj.frustumCulled=false;procession.add(obj);return g
 }
 const body=Array.from({length:15},()=>new T.Matrix4()),styles=[];
 const offsets=bind.map(p=>new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z));
 const basis=new T.Matrix4(),part=new T.Matrix4();
 const rot=new T.Quaternion(),euler=new T.Euler(),dest=V(),base=V(),dir=V(),mid=V(),hint=V(),tip=V(),start=V(),align=V(0,-1,0),origin=V(),one=V(1,1,1);
 function rotate(j,parent,rx,ry,rz){
  rot.setFromEuler(euler.set(rx,ry,rz,'YXZ'));

  // Compose around the bind pivot, keeping the parent deformation intact.
  body[j].makeRotationFromQuaternion(rot).setPosition(bind[j]).multiply(offsets[j]).premultiply(parent)
 }
 function ik(j,target,dx,dy,dz,kneeSide=0){
  const a=bind[j].y-bind[j+1].y,b=bind[j+1].y-bind[j+2].y;
  dir.subVectors(target,start);
  const d=clamp(dir.length(),Math.abs(a-b)+.015,a+b-.001);
  dir.normalize();tip.copy(start).addScaledVector(dir,d);
  const u=(a*a+d*d-b*b)/(2*d),r=Math.sqrt(Math.max(0,a*a-u*u));
  if(kneeSide){
   // The knee rests on the steel. Intersect its IK circle with the
   // padded contact plane; any extra flex goes outwards, never below.
   const flat=Math.max(.001,Math.hypot(dir.x,dir.z));
   const rise=clamp((.091-start.y-u*dir.y)/flat,-r,r);
   hint.crossVectors(align,dir).multiplyScalar(kneeSide*Math.sqrt(Math.max(0,r*r-rise*rise))/flat);
   mid.set(0,1,0).addScaledVector(dir,-dir.y).multiplyScalar(rise/flat).add(hint).addScaledVector(dir,u).add(start)
  }else{
   hint.set(dx,dy,dz);hint.addScaledVector(dir,-dir.dot(hint)).normalize();
   mid.copy(start).addScaledVector(dir,u).addScaledVector(hint,r)
  }
  rot.setFromUnitVectors(align,dest.subVectors(mid,start).normalize());
  body[j].compose(start,rot,one).multiply(offsets[j]);
  rot.setFromUnitVectors(align,dest.subVectors(tip,mid).normalize());
  body[j+1].compose(mid,rot,one).multiply(offsets[j+1])
 }
 function extremity(j,pitch,yaw,roll){
  rot.setFromEuler(euler.set(pitch,yaw,roll,'YXZ'));
  body[j].compose(tip,rot,one).multiply(offsets[j])
 }
 const frac=a=>a-Math.floor(a);
 function initCrowd(){
  for(let i=0;i<people;i++){
   walkers.push({phase:rand()*tau,wobble:1.4+rand()*1.62,speed:.22+rand()*.29,lean:.116+rand()*.49,size:.89+rand()*.158})
  }
  styles.push(buildFigure(0,[0]),buildFigure(1,[1]));
  const files={'':[],cap:[],hood:[],vest:[]};
  const coats=['','hood','cap','vest','','cap','','','hood','','','vest','cap'];
  for(let i=2;i<people;i++)files[coats[i%coats.length]].push(i);
  for(const [outfit,ids] of Object.entries(files)){
   // Rows remain stable when only the first 26 people are drawn.
   styles.push(buildFigure(outfit===''?2:3,ids,outfit))
  }
 }
 const lanePose={x:0,z:0,yaw:0},heelPose={x:0,y:0,z:0,yaw:0,lift:0};
 const heelMark={x:0,z:0,d2:0,wet:0,force:0,pitch:0};
 let nextTread=-1;
 function moveWalker(row,i,time,side=0,wading=false,harbour=false,coast=null){
  const {phase,wobble,lean,size}=row;
  const routed=i>=4&&(side!==0||i<36);
  const hz=routed?2.433+.296*(wobble-1.4):wobble;
  const gait=time*hz+phase,beat=Math.sin(gait),lilt=Math.cos(gait),breath=Math.sin(time*1.56+phase);
  const contact=i<2,down=!wading&&(i===3||i===6||i===12||i===23||i===31),farther=i>12;
  const activeSide=i===0?1:-1;
  const arrival=clamp(1-h.swarm.value,0,1);
  let x,y=-.378,z,yaw,scale=contact?(i===0?1.031:.986):size,approach=0;
  const next=tapper===i?Math.max(0,nextImpact-hazardTime):20;
  const after=(paneStrike.x<=0?0:1)===i?time-impactTime:20;
  const snap=Math.max(Math.exp(-Math.pow(next*7.4,2)),Math.exp(-Math.pow(Math.max(0,after-.15)*3.68,2)));
  const draw=Math.exp(-Math.pow((next-.26)*6.,2));
  if(contact){
   const drift=Math.sin(time*.47+phase);
   approach=.59+.41*Math.sin(time*.89+phase);
   x=(i?.99:-.437)+(.06*beat+.215*drift)*(1.-snap);
   z=-2.894-.42*(1-approach);
   z=lerp(z,-3.347,arrival);
   z=lerp(z,i?-2.511:-2.568,snap);
   yaw=(i?-.14:.061)+.11*breath;
  }else if(routed){
   dayPlanMod.crowd.track(lanePose,i,side,time);
   x=lanePose.x;z=lanePose.z;yaw=lanePose.yaw
  }else if(i===2){
   x=side?side*(.374+.091*breath):-.713+.092*breath;
   z=(side?-4.562:-4.79)+.087*Math.sin(time*.574+phase);
   yaw=(side?-.274*side:.23)+.12*breath
  }else if(i===3){
   x=side?side*(-1.005+.031*lilt):.062*lilt;
   z=(side?-4.497:-6.42)+.016*breath;
   yaw=side?side*(1.56+.039*beat):-.082+.092*beat
  }else{
   // The last eight stay inside the two islands, clear of the canting
   // tide gauge. Only present at full detail in the three main camps.
   const file=i%2?1:-1,slot=(i-36)>>1;
   x=file*(4.397+1.572*slot+.131*breath);
   z=-6.173+.14*lilt;yaw=-file*(.227+.633*beat)+.19*breath
  }
  if(harbour){
   if(i===2){x+=.224;z=-4.54+.024*Math.sin(time*.574+phase)}
   if(i===3){x=-1.937+.035*lilt;z=-4.445+.012*breath;yaw=1.571+.028*beat}
   if(i>=4)x+=dayPlanMod.crowd.wharfShift(Math.sign(x))
  }
  if(contact)y+=.166;
  basis.makeRotationY(yaw).scale(dest.setScalar(scale)).setPosition(x,y,z);
  const slant=down?1.245+.096*lilt:contact?.291+.105*snap+.088*breath:.036+.154*breath+lean*.89;
  const hipHeight=down?.355+.025*lilt:routed?.819+.019*Math.abs(lilt)-.034*slant:.885-.046*Math.abs(beat)-.054*Math.max(0,slant-.42)+.016*Math.sin(time*.87+phase);
  rot.setFromEuler(euler.set(0,.082*beat,.058*lilt));
  body[0].compose(origin.set(.047*beat,hipHeight,0),rot,one).multiply(offsets[0]);
  rotate(1,body[0],slant,-.137*beat+Math.sin(time*.754+phase)*.134,.062*lilt);
  const jerk=Math.pow(Math.max(0,Math.sin(phase+time*1.72)),23);
  rotate(2,body[1],-slant*(down?.794:.72)+.16*breath-.118*jerk-.182*snap,-.183*Math.sin(gait*.69)+.31*jerk,.13*breath+.118*Math.sin(phase+time*.72)-.28*jerk);
  for(const s of [-1,1]){
   const j=s===-1?3:9;
   const lead=s===activeSide;
   start.copy(bind[j]).applyMatrix4(body[1]);
   if(down){
    base.set(.263*s,.042+.136*Math.max(0,-s*lilt),.587+s*.201*beat);
    ik(j,base,.82*s,.07,-1);extremity(j+2,-1.31,0,.021*s)
   }else if(contact&&lead){
    // Target the wrist behind the contact point so the palm meets the glass.
    const X=i===0?-.2785:.929,Y=i===0?1.183:1.186;
    part.copy(basis).invert();
    // Allow for the whole hand as it rotates off the outer glass (z=-1.895).
    const limit=(i?-1.956:-1.933)-.255*(1-snap);
    base.set(X,Y,limit).applyMatrix4(part);
    base.lerp(dest.set(start.x+s*.068,start.y-.172+.091*lilt+.126*approach,start.z+.269+.183*approach-.21*draw),1-snap);
    base.applyMatrix4(basis);base.z=Math.min(base.z,limit);base.applyMatrix4(part);
    ik(j,base,s*.51,-1,.097);
    extremity(j+2,-1.882-(i?.905:1.086)*snap-.52*breath*(1.-snap),-yaw*snap,.14*s-.24*breath*(1.-snap))
   }else{
    const stumble=clamp(.27+.22*Math.sin(gait*.37)+.26*Math.cos(phase+.86*time)+.16*s,0,.96);
    const reach=contact?.34+.29*breath:farther?.088+beat*s*.24+.126*Math.sin(i*8):.06+stumble*.56;
    const bob=contact?.23*beat:.133*s*beat;
    base.set(start.x+s*(.038+.077*breath),start.y-.573+Math.max(0,reach)*.665+bob,start.z+reach+.166*s*lilt);
    if(contact){
     // The other hand can reach past the wrist by another 19 cm.
     base.applyMatrix4(basis);base.z=Math.min(base.z,-2.128);base.applyMatrix4(part.copy(basis).invert())
    }
    ik(j,base,s*.32,-.57,-.76);
    rotate(j+2,body[j+1],.156*breath,.32*s,.137*beat)
   }
   start.copy(bind[j+3]).applyMatrix4(body[0]);
   if(routed&&!down){
    const heel=dayPlanMod.crowd.foot(heelPose,lanePose,i,side,time,hz,phase,s,scale);
    base.set(heel.x,heel.y,heel.z);
    ik(j+3,base,s*.183,0,1);
    extremity(j+5,.205*heel.lift,heel.yaw,.027*lilt*heel.lift);
    // The new support foot is the left one on even half-cycles. A long
    // pause, a different lay-by or the first frame never replays old steps.
    const step=Math.floor(gait/Math.PI);
    if(s===((step&1)?1:-1)){
     if(step===row.step+1&&side===row.side&&time-row.tick<.13&&z> -7.19){
      dest.copy(tip).applyMatrix4(basis);
      const d2=dest.x*dest.x+(dest.z+1.89)**2;
      const wet=coast?coast.plant(dest.x,dest.z,yaw+heel.yaw,time):0;
      if(d2<heelMark.d2){
       heelMark.d2=d2;heelMark.x=dest.x;heelMark.z=dest.z;heelMark.wet=wet;
       heelMark.force=.81+.19*Math.sin(phase+step*.877+s*.53);
       heelMark.pitch=.74+.38*(wobble-1.4)+.067*breath
      }
     }
     row.step=step;row.tick=time;row.side=side
    }
    continue
   }
   if(down){
    base.set(s*.173,.154,-.682+.055*s*beat);
    ik(j+3,base,0,0,1,s);
    extremity(j+5,.446,s*.119,0)
   }else{
    const up=Math.max(0,-s*lilt);
    base.set(.137*s+.026*breath,.068+up*.079,(farther?.226:.163)*s*beat-.073);
    ik(j+3,base,s*.24,0,1);
    extremity(j+5,.18*up,s*.11,.041*lilt*up)
   }
  }
  for(let k=0;k<15;k++)part.multiplyMatrices(basis,body[k]).toArray(atlas.image.data,(i*15+k)*16);
  if(wading){
   part.makeRotationY(yaw).setPosition(x,0,z);
   part.elements[3]=beat;
   wakes.setMatrixAt(i,part)
  }
  part.makeRotationY(yaw).scale(dest.set(down?.89:.95,1,down?1.76:1.1)).setPosition(x,y+.014,z);
  part.elements[3]=down?.94:.525;
  imprints.setMatrixAt(3*i,part);
  for(let j=8;j<=14;j+=6){
   part.multiplyMatrices(basis,body[j]);
   dest.copy(bind[j]);dest.z+=.052;dest.y-=.068;dest.applyMatrix4(part);
   const lift=T.MathUtils.smoothstep(dest.y-y,.004,.101);
   const angle=Math.atan2(part.elements[8],part.elements[10]);
   const stretch=scale*(1+.46*lift);
   part.makeRotationY(angle).scale(base.set(.236*stretch,1,.506*stretch)).setPosition(dest.x,y+.011,dest.z);
   part.elements[3]=(1-lift)*.92;
   imprints.setMatrixAt(3*i+(j===8?1:2),part)
  }
 }
 function crowd(time,side){
  if(styles.length===0)initCrowd();
  const N=high?people:26;
  for(const g of styles)g.instanceCount=high?g.attributes.rowId.count:g.userData.lite;
  imprints.count=3*N;
  const wading=!!oceanUniforms.tidalSide.value;
  wakes.visible=wading;
  footMat.uniforms.weight.value=wading?1-T.MathUtils.smoothstep(seaLevel.value,-.348,-.207):1;
  imprints.visible=footMat.uniforms.weight.value>0;
  const range=wharf.visible?68:38;
  heelMark.d2=range;
  for(let i=0;i<N;i++)moveWalker(walkers[i],i,time,side,wading,wharf.visible,wading?coast:null);
  if(wading){wakes.count=N;wakes.instanceMatrix.needsUpdate=true}
  if(heelMark.d2<range&&time>nextTread&&h.swarm.value>.41){
   cue('laneHeel',heelMark);nextTread=time+.253+.148*(heelMark.pitch-.66)
  }
  imprints.instanceMatrix.needsUpdate=true;atlas.needsUpdate=true
 }
 procession.visible=false;
 // The northern turning bays stop short of the moving lightship.
 const deck=rescueSweep.shoulderDeck(procession,pack,true);
 const wharf=rescueSweep.shoulderDeck(procession,pack,true,true);
 const shoulder=rescueSweep.shoulderDeck(procession,pack);
 const coast=tidalWalk.init(procession,shoulder,oceanUniforms,waveParams);
 const wakes=rescueSweep.wakes(people,oceanUniforms,waveParams);procession.add(wakes);
 const illuminate=rescueSweep.install(procession,glowMap,pack);
 // Submit all the inspection-road programs during the existing loading
 // screen. Keep this out of the first step and the first knock on glass.
 preparePassage=visible=>{
  if(!styles.length){
   // Do not advance unrelated scenery and weather while preloading.
   const saved=state;
   initCrowd();
   state=saved
  }
  const person=procession.children.find(o=>o.material===crowdMat);
  visible.children.push(person,imprints,wakes,coast.marks,coast.saltProxy)
 };
 let eventName='',pulseT=0,period=6.7,hasFork=false;
 animators.push((time,dt)=>{
  const name=S.event?.kind||'';
  if(name!==eventName){
   paneStrike.kind='';paneStrike.strength=0;impactTime=-1e4;hazardTime=0;nextImpact=name==='flood'?2.56:2.28;tapper=0;echo=false;
   pulseT=0;hasFork=false;period=5.3;
   eventName=name
  }
  hazardTime+=dt;
  paneStrike.strength*=Math.exp(-dt*(name==='horde'?6.4:2.93));
  const gust=typeof gustForce==='function'?gustForce():.47;
  windNow.value=gust;
  for(const {m,red} of halos)m.opacity=(red?.13+.61*Math.pow(Math.max(0.,Math.cos(time*1.91)),7):.26+.49*skyNight());
  for(const {mount,phase,glint} of scanners){
   mount.rotation.order='YXZ';
   mount.rotation.y=Math.sin(time*.264+phase)*.922-.41;
   mount.rotation.x=.302+.127*Math.sin(time*.491+phase);
   if(mount.parent===lightship)mount.rotation.x-=.218*northPier.lamplight.value;
   glint.material.opacity=.39+.22*Math.cos(time*.89+phase)+.41*skyNight()
  }
  if(name==='flood'&&hazardTime>=nextImpact){
   pulse('flood',washCenter.value,1.43,time);nextImpact=hazardTime+3.2+rand()*1.9
  }
  if(name==='horde'&&hazardTime>=nextImpact){
   pulse('horde',tapper?.92:-.269,1.25,time);
   if(!echo&&rand()<.51){echo=true;nextImpact=hazardTime+.62+rand()*.17}
   else{echo=false;tapper=1-tapper;nextImpact=hazardTime+2.8+rand()*2.6}
  }
  const charge=name==='storm'?1:(!name&&!S.travel&&!tour.active?wet*T.MathUtils.smoothstep(downpour.value,.803,.987)*.82:0);
  if(charge>.1){
   pulseT+=dt;
   if(pulseT>period){pulseT=0;period=6.22+rand()*3.9;hasFork=false}
   if(pulseT>.75&&!hasFork){fork();hasFork=true}
  }
  function approach(key,n,speed=2.17){h[key].value=lerp(h[key].value,n,1.-Math.exp(-dt*speed))}
  approach('night',dayLook(),1.65);approach('rime',+(name==='ice'));approach('surge',+(name==='storm'));
  approach('cinder',+(name==='ash'));approach('swarm',+(name==='horde'),1.51);approach('tide',+(name==='flood'),1.56);
  let glow=0;
  if(charge>.1&&hasFork&&pulseT<2.52){
   const phase=pulseT-1.21;
   // A single broad sheet flash per passage, no strobing.
   glow=Math.exp(-phase*phase*(phase<0?43:10.8))
  }
  skyBolt.light=glow*charge*(1-.18*(skyBolt.meters-155)/415);
  glow=skyBolt.light;if(tour.lowFlash)glow*=.105;
  h.arc.value=glow;
  shock.visible=glow>.002;
  boltMat.opacity=glow;boltHalo.opacity=.35*glow;
  h.blow.value+=dt*(h.surge.value*10.1+h.rime.value*4.6+h.cinder.value*1.52)*(.87+.17*Math.sin(time*.94));
  h.port.value=+(S.site===1&&!S.detour);h.dam.value=+(S.site===2&&!S.detour);
  dock.visible=S.site===1&&!S.detour;barrier.visible=S.site===2&&!S.detour;
  if(dock.visible)shiftBerth(time,gust);
  lightAmber.color.setHex(0xffb763).multiplyScalar(.4+1.32*skyNight());
  lightRed.color.setHex(0xdf3218).multiplyScalar(.53+Math.pow(Math.max(0,Math.cos(time*1.91)),7.)*4);
  const beach=S.detour===1||S.detour===5;
  const ebb=S.detour&&!beach&&!name&&h.tide.value>.025;
  floodset.visible=!!(name==='flood'||ebb||(S.detour?beach:S.site!==0));
  debrisLayer.visible=name==='flood';
  const bank=S.detour?(lay().aim[0]<0?1:-1):0;
  if(floodset.visible){
   if(name==='flood'){
    const after=time-impactTime;
    if(after>.844&&after<1.04)washCenter.value=-.71+1.957*frac(paneStrike.serial*.6279+.311);
    burst.value=Math.max(Math.exp(-Math.pow(after*3.74,2)),Math.exp(-Math.pow((nextImpact-hazardTime)*5.49,2)))
   }else burst.value=0;
   spray.setDrawRange(0,high?4540:2880);
   gardenSeal.visible=deckSeal.value>.01;gardenSeal.scale.z=Math.max(.001,deckSeal.value);
   floodplain.geometry=waveGrid[high?1:0];
   const force=.47+.74*gust+.48*h.tide.value;
   const baseY=beach?dayPlanMod.roadside.surfaceLevel(layAge.rise,name==='flood'?h.tide.value:0,time):
    Math.max(-3,(S.site===2&&!S.detour&&name!=='flood'?-2.04:-1.29)+2.32*(name==='flood'||ebb?h.tide.value:0))+.078*Math.sin(time*.66);
   const Y=northPier.step(time,dt,baseY,force);
   floodset.position.y=seaLevel.value=Y;
   if(name==='flood')driftCase(true,time,dt,Y,gust,washCenter.value,burst.value,bank);
   if(name==='flood')for(const {g,j,x,z,drift,phase} of flotsam){
    g.visible=!bank||j<12;
    if(!g.visible)continue;
    if(bank){
     dayPlanMod.roadside.channel(stream,j,phase,time,bank);
     const {x:u,z:v,yaw}=stream;
     g.position.set(u,floatLine.height(u,v,time,h.tide.value,gust,washCenter.value,burst.value),v);
     g.rotation.set(.112*Math.cos(v+time*2.74),yaw,.126*Math.sin(u+time*2.43));
     continue
    }
    const X=frac((x-time*drift)/36)*36-18;
    const bend=(1.-T.MathUtils.smoothstep(Math.abs(X-1.2),1.98,4.8))*T.MathUtils.smoothstep(z,-8.51,-3.51);
    const Z=z+.154*Math.cos(time+.43*phase)-4.12*bend;
    const a=X*2.29+time*2.78+Z*.795,b=Z*3.18-time*2.49+X*.61;
    g.position.set(X,.089*Math.sin(a)+.061*Math.sin(b),Z);
    g.rotation.set(-.247*Math.cos(b),phase+time*.106,.231*Math.cos(a))
   }
  }else seaLevel.value=-1.31;
  stepStops(time,seaLevel.value);
  if(name!=='flood')driftCase(false);
  procession.visible=name==='horde';
  coast.set(procession.visible&&beach?bank:0,time);
  rescueSweep.beam(hazardTime,procession.visible,tour.lowFlash,bank);
  if(procession.visible){
   wharf.visible=!bank&&S.site===1;
   deck.visible=!bank&&!wharf.visible;shoulder.visible=!!bank;
   if(bank)shoulder.scale.x=bank;
   illuminate();crowd(time,bank)
  }
 })
 }
