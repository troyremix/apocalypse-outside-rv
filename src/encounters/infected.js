// Additional geometry on the closest evacuees uses the existing skinning atlas.
const rescueLight={value:new T.Vector3()};
const rescueSweep=(()=>{
 const smooth=T.MathUtils.smoothstep;
 // A broad, slowly panning inspection lamp on a folded tripod behind the queue.
 // Time is local to this event. No flashing or independent interval timers.
 function beam(t,active,low,side=0){
  const phase=1.12*t-2.51;
  const x=.26+1.82*Math.sin(phase);
  const level=active?smooth(t,.24,1.42)*(.28+.64*Math.pow(Math.cos(phase),2))*(low?.32:1):0;
  rescueLight.value.set(x,level,side?side*dayPlanMod.crowd.inspectionX:.582)
 }
 function install(procession,map,pack){
  const x=0,z=-4.767,y=1.426,steel=0x3e433f;
  const stand=group(procession),deck=group(stand);
  for(let j=0;j<3;j++){
   const a=j*tau/3+Q;
   rod(deck,[x+.412*Math.cos(a),-.37,z+.412*Math.sin(a)],[x,.38,z],.023,steel,7)
  }
  cyl(deck,x,.81,z,.028,1.07,steel,.024,9);
  for(const h of [.316,.848,1.157])cyl(deck,x,h,z,.049,.067,h===.848?0x997347:steel,.046,11);
  pack(deck);
  const head=group(stand,x,y,z);
  box(head,0,0,0,.386,.207,.218,0x4d514d);
  box(head,0,0,.11,.362,.181,.028,0x262c2a);
  for(let i=0;i<7;i++)box(head,-.159+.053*i,.108,0,.012,.021,.18,steel);
  for(let i=-2;i<=2;i++)box(head,.062*i,0,.145,.006,.161,.012,steel);
  box(head,0,0,.145,.34,.007,.012,steel);
  pack(head);
  const face=basic(0xc4d8dc);
  box(head,0,0,.128,.321,.136,.011,face);
  const halo=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,transparent:true,
   color:0xbdd9e8,blending:T.AdditiveBlending}));
  halo.scale.set(3.6,2.42,1);halo.position.set(0,0,.155);head.add(halo);
  return ()=>{
   const {y:power,z:mount}=rescueLight.value;
   stand.position.x=mount;
   head.rotation.y=Math.atan2(rescueLight.value.x-mount,2.36);
   head.rotation.z=-.11;
   face.color.setRGB(.22+power*1.07,.27+power*1.29,.32+power*1.56);
   halo.material.opacity=power*.68
  }
 }
 // A narrow access platform at the glass joins the turning bay on the
 // open side. The support posts stop at the road; no plate beneath a tent.
 function shoulderDeck(procession,pack,hub=false,harbour=false){
  const g=group(procession);
  const {corner,rail,extent,apron,lip,deckY:y,width,farRail,face}=dayPlanMod.crowd;
  const steel=0x525b59,foot=0x282f31,rust=0x804532,ochre=0xb08143,paint=0xbab69e;
  const {wharfShift,wharfBack,wharfEdge}=dayPlanMod.crowd;
  const left=wharfShift(-1)-wharfEdge,right=wharfShift(1)+wharfEdge;
  const panels=harbour?[[wharfShift(-1)-width,left,farRail],[left,right,wharfBack],[right,wharfShift(1)+width,farRail]]:
   hub?[[-width,width,farRail]]:[[apron,corner,lip],[corner,extent,rail]];
  function panel(a,b,z,end){
   const mid=(a+b)*.5,w=b-a,len=end-z,v=(z+end)*.5;
   box(g,mid,y-.126,v,w,.252,len,0x5b625e);
   box(g,mid,y-.134,z+.046,w,.26,.093,foot);
   const n=Math.ceil(w/1.55);
   for(let k=0;k<n;k++){
    const x=a+(k+.5)*w/n;
    box(g,x,y-.294,v,.126,.172,len-.06,k%3?steel:rust);
    box(g,a+(k+.02)*w/n,y-.002,v,.042,.017,len-.031,steel);
    for(const h of [z+.21,end-.21]){
     cyl(g,x,y-.931,h,.098,1.142,steel,.082,9);
     cyl(g,x,y-1.489,h,.15,.071,foot,.141,9);
     for(const j of [-1,1])cyl(g,x+j*.241,y+.003,h,.021,.014,foot,.021,6)
    }
   }
  }
  for(const [a,b,z] of panels){
   panel(a,b,z,face);
   const length=b-a,count=Math.ceil(length/1.871);
   for(let k=0;k<=count;k++){
    const x=a+.089+k*(length-.178)/count;
    box(g,x,y+.326,z+.092,.066,.746,.068,steel);
    box(g,x,y+.472,z+.092,.073,.104,.073,k%2?ochre:paint);
    box(g,x,y+.038,z+.092,.167,.078,.166,foot)
   }
   for(const h of [.267,.671])box(g,(a+b)*.5,y+h,z+.092,length,.057,.063,h>.5?0x70746a:steel);
   const marks=Math.floor(length/.325);
   for(let j=0;j<marks;j++){
    const x=a+(j+.5)*length/marks;
    box(g,x,y+.006,z+.267,.153,.009,.167,j%2?ochre:foot).rotation.y=-.246
   }
  }
  // Raised toe plate for the two closest figures and an inclined joint
  // at the back. The rig samples the same 16.6 cm step under their feet.
  box(g,0,y+.083,-2.894,2.914,.166,1.512,steel,.012);
  const incline=Math.atan2(.166,.46);
  const slope=box(g,0,y+.083,-3.88,2.91,.032,Math.hypot(.166,.46),0x66706d);
  slope.rotation.x=-incline;slope.position.y-=.015;
  for(const j of [-1,1]){
   // The leading edge bridges the original barrier at z=-2.72.
   box(g,j*1.13,y-.069,-2.64,.092,.145,.923,foot);
   box(g,j*1.392,y+.166,-2.89,.054,.008,1.414,ochre);
   for(let k=0;k<5;k++)cyl(g,j*1.328,y+.167,-3.506+k*.304,.021,.014,foot,.021,7)
  }
  if(harbour){
   const span=wharfBack-farRail,mid=(wharfBack+farRail)*.5;
   for(const s of [-1,1]){
    const x=(s<0?left:right)+s*.089;
    for(const h of [.267,.671])box(g,x,y+h,mid,.063,.057,span,steel);
    for(let k=1;k<=3;k++){
     const z=farRail+k*span/3;
     box(g,x,y+.331,z,.067,.731,.067,steel);
     box(g,x,y+.472,z,.074,.101,.075,ochre)
    }
    for(let k=0;k<3;k++)cyl(g,x-s*.107,y-.227,mid+(k-1)*1.17,.116,.824,foot,.126,10)
   }
  }
  if(hub){
   for(const side of [-1,1]){
    const shift=harbour?wharfShift(side):0;
    for(let k=0;k<25;k++){
     const x=shift+side*(2.443+.382*k);
     box(g,x,y+.005,-3.146,.104,.009,.328,k%3?ochre:paint).rotation.y=side*.48;
     for(const z of [-5.053,-7.208])if(k>4&&k<20)box(g,x,y+.004,z,.213,.007,.043,paint)
    }
    for(let k=0;k<8;k++)box(g,shift+side*(2.533+k*1.216),y+.006,-8.706,.836,.009,.048,paint)
   }
   pack(g,.16);return g
  }
  // A low divider with worn enamel bands and iron stanchions. Both
  // directions stay clear at the return bends, including at ground level.
  box(g,10.65,y+.118,-6.059,10.481,.236,.632,0x696962,.042);
  for(let i=0;i<8;i++){
   const x=5.678+i*1.425;
   cyl(g,x,y+.286,-6.059,.118,.096,foot,.116,11);
   cyl(g,x,y+.614,-6.059,.057,.59,steel,.052,9);
   cyl(g,x,y+.861,-6.059,.077,.113,i%3?ochre:rust,.067,10);
   for(const j of [-1,1])box(g,x,y+.137,-6.059+j*.325,.591,.102,.019,i%2?foot:ochre)
  }
  cyl(g,10.665,y+.907,-6.059,.038,10.32,steel,.038,11,0,Q);
  for(let i=0;i<12;i++)box(g,5.56+i*.929,y+.003,-3.96,.628,.008,.071,paint);
  pack(g,.16);
  return g
 }
 // Ridges of a dented search crew helmet. The lamp housing and torn
 // chin strap are part of joint 2 and move with the actual skull.
 function helmet(loft,strand,shape){
  const paint=0xb38448,trim=0x302e27,band=0xc6bfa1;
  loft([[.141,.093,.117],[.148,.116,.139,.009],[.155,.115,.142,.009],[.163,.1,.118],
   [.18,.099,.115],[.196,.097,.114],[.217,.092,.105],[.24,.078,.09],[.253,.058,.068],[.259,.014,.023],[.26,.001,.002]],
   paint,42,(v,s,c,a,j)=>{
    v.y+=.014*s+.009*c;
    const dent=.004*Math.sin(a*7+j*.26)*Math.max(0,-s);
    v.x+=dent*s;v.z+=dent*c;
    return [j<2?trim:j===5?band:paint,.82+.18*Math.sin(a*8.7)]
   });
  for(const s of [-1,1]){
   strand([[s*.021,.207,.107,.004],[s*.021,.25,.075,.008],[s*.021,.262,0,.007],[s*.021,.237,-.086,.006],[s*.021,.203,-.109,.001]],paint);
   shape(.101*s,.142,.021,.013,.016,.012,trim);
  }
  shape(0,.195,.116,.043,.019,.033,trim,13);
  shape(0,.195,.132,.027,.008,.021,0x948b77,12);
  strand([[-.098,.148,.021,.007],[-.102,.06,.054,.005],[-.083,-.01,.074,.006],[-.088,-.024,.078,.002]],trim);
  shape(-.087,-.012,.077,.008,.005,.011,0x989182)
 }
 function coat(style,loft,strand,shape){
  const shell=style?0x34464a:0xb36336,web=0x33322d,trim=style?0x677778:0xd1c490;
  // The tape sits proud of the folded shell. It shares the same folds
  // across adjacent rows so it stays sewn into the vest during a reach.
  const profile=[[.179,.171,.127],[.212,.18,.134],[.256,.185,.137],[.301,.192,.147],
   [.312,.193,.149],[.346,.197,.15],[.354,.199,.151],[.401,.209,.148],[.451,.221,.137],[.481,.185,.117],[.501,.112,.093]];
  loft(profile,shell,40,(q,s,c,a,j)=>{
   const fold=.006*Math.cos(10*a+q.y*27)+.003*Math.sin(21*a+q.y*33);
   q.x+=fold*s;q.z+=fold*c;q.y+=.006*Math.sin(5*a+.35*j);
   const gap=c>.79&&Math.abs(s)<.16+.57*(q.y-.16);
   if(gap)q.z-=.044;
   return [gap?web:j===4||j===5?trim:shell,.9+fold*24]
  });
  for(const s of [-1,1]){
   strand([[s*.038,.175,.124,.006],[s*.046,.29,.147,.01],[s*.086,.414,.143,.016],[s*.088,.511,.083,.011]],web);
   strand([[s*.089,.499,.086,.007],[s*.074,.44,.14,.006],[s*.029,.341,.164,.005],[.021,.272,.162,.004]],trim)
  }
  if(!style){
   // Small laminated service pass, with a dark frame, image and two rules.
   const bar=(x1,x2,y,z,r,c)=>strand([[x1,y,z,r],[x2,y-.005,z,r]],c,7);
   bar(-.024,.066,.237,.163,.034,web);
   bar(-.021,.063,.237,.17,.031,0xbcb397);
   shape(.004,.238,.201,.014,.004,.017,0x505353);
   for(const y of [.25,.24,.23])bar(.028,.057,y,.202,.002,web)
  }
 }
 function sleeve(loft){
  loft([[-.208,.084,.086],[-.191,.084,.085],[-.178,.085,.086],[-.145,.088,.092],[-.14,.088,.09],[-.126,.088,.091]],
   0xa96a38,22,(q,x,c,t,i)=>[i===2||i===3?0xd6c79b:0x9c5730,.86+.19*Math.sin(t*7)])
 }
 // One instanced, transparent surface pass for the two tidal turnouts.
 // Use the same displacement function as the water grid under each boot.
 function wakes(count,uniforms,params){
  const quad=new T.PlaneGeometry(1.67,2.031,9,11).rotateX(-Q);
  const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
   vertexShader:params+tidalWalk.shore+`
   varying vec2 local,surface; varying float stride,glide;
   void main(){
    vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
    surface=p.xz;local=position.xz;stride=instanceMatrix[0].w;
    p.y=seaLevel+displacement(surface);
    float depth=p.y-steelAt(surface);
    glide=smoothstep(.037,.199,depth)*(1.-step(2.,depth))*(.84+.16*stride);
    p.y+=.014;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
   fragmentShader:params+`
   varying vec2 local,surface; varying float stride,glide;
   void main(){
    vec2 p=local;
    // Bow wave ahead of the shins and a broken, widening trail behind.
    p.y*=.94+.245*p.y;
    float eddy=wn(surface*10.+vec2(1.,-1.7)*time);
    float pores=wn(surface*51.-time*.54);
    float r=length(p*vec2(1.129,1.))+.064*(eddy-.5);
    float disturbance=.024*sin(p.x*16.+time*5.)+.021*stride;
    float curl=r-.168-disturbance;
    float farRing=.48+.52*cos(36.*curl-7.2*time+1.36*eddy);
    float bow=exp(-14.*abs(curl))*(.57+.43*p.y);
    float froth=smoothstep(.37,.83,eddy+.35*pores);
    float cap=froth*(1.22*bow+.37*farRing*farRing*(1.-smoothstep(.24,.77,r)));
    float dark=(1.-smoothstep(.095,.402,r))*.88;
    float mask=glide*min(.91,cap+dark);
    vec3 color=mix(vec3(.012,.028,.039),vec3(.481,.579,.611)*(.81+.47*pores),cap/(cap+dark+.001));
    gl_FragColor=vec4(noct(color),mask);
   }`});
  const layer=new T.InstancedMesh(quad,mat,count);
  layer.frustumCulled=false;layer.renderOrder=1;layer.visible=false;
  return layer
 }
 const shade=`
   vec2 beamVec=world.xy-vec2(movingBeam.x,1.28);
   float beamFall=exp(-dot(beamVec,beamVec)*1.51)*movingBeam.y;
   float inFront=smoothstep(-5.3,-3.12,world.z);
   vec3 forward=normalize(vec3(movingBeam.z,1.426,-4.767)-world);
   float edge=max(.0,dot(N,forward));
   vec3 search=vec3(.56,.694,.77)*beamFall*inFront;
   col+=search*(.028+edge*.123+.23*rim)*(.45+.84*rainStreak);
   // Pale sewn tape takes the warm reflected reading lamp and the colder edge.
   float tape=smoothstep(.305,.456,tint.g)*warm;
   col+=tape*(search*.36+vec3(.21,.176,.123)*lampsOn)*(.41+grime*.81);
   col+=vec3(.134,.084,.043)*warm*lampsOn*max(.0,tint.r-1.3*tint.b);
  `;
 return {beam,install,shoulderDeck,wakes,helmet,coat,sleeve,shade}
})();
