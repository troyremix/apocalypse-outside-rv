// The last open stretch of road. Geometry is in metres, with a real parallax shift at the driver's seat.
 function roadside(pack,beacon,random){
  const road=group(far),wreck=group(far,-13.72,-1.045,-.42,.5),tower=group(far,-16.91,-1.05,2.8,.12);
  const iron=0x453c32,rust=0x704633,dull=0x595e5b,coal=0x1d2223,glass=0x273436,hull=0x717874,red=0x5c271c;
  marker.rotation.z=.085;marker.position.set(-8.7,-1.36,1.98);
  for(const z of [-.82,.82]){
   for(const x of [-1.4,1.31]){
    ring(wreck,x,.373,z,.287,.1,coal);
    cyl(wreck,x,.373,z,.21,.172,dull,.211,18,Q);
    cyl(wreck,x,.373,z,.133,.187,iron,.123,18,Q);
    for(let k=0;k<5;k++)cyl(wreck,x+.09*Math.cos(tau*k/5),.373,z,.025,.2,dull,.021,6,Q)
   }
   box(wreck,-.52,.67,z,3.18,.65,.112,hull,.034);
   box(wreck,1.507,.82,z,1.22,.38,.115,hull,.037);
   box(wreck,-.415,.961,z,3.31,.032,.141,iron);
   box(wreck,-.515,1.313,z*.956,2.925,.66,.058,glass);
   for(let x of [-1.98,-1.24,.21,.929])box(wreck,x,1.32,z,.068,.748,.099,dull,.014);
   for(let x of [-1.86,-1.027,.32]){
    box(wreck,x,.891,z*1.068,.14,.032,.017,iron,.005);
    box(wreck,x-.036,.614,z*1.072,.011,.54,.015,dull);
   }
   rod(wreck,[.945,1.649,z],[1.472,.93,z],.049,hull);
   box(wreck,1.21,1.065,z*1.21,.13,.162,.191,coal,.037);
   rod(wreck,[1.19,1.037,z],[1.25,1.07,z*1.23],.039,dull);
   box(wreck,1.349,.473,z,.934,.093,.156,coal);
   box(wreck,2.093,.869,z*.819,.123,.187,.327,0x9d9577,.015);
   box(wreck,2.146,.875,z*.934,.04,.126,.091,0x974824)
  }
  box(wreck,-.07,.429,0,4.23,.27,1.692,iron,.079);
  box(wreck,-.45,.78,0,3.12,.401,1.615,hull,.055);
  box(wreck,-.516,1.67,0,3.168,.113,1.808,hull,.05);
  box(wreck,1.209,1.302,0,.068,.809,1.586,glass).rotation.z=.615;
  for(let i=0;i<14;i++){
   const a=i*2.4,l=.096+random()*.31;
   rod(wreck,[1.315,1.231,-.29],[1.315-l*Math.sin(a)*.7,1.231+l*Math.sin(a),-.29+l*Math.cos(a)],.006,0x767b74,4)
  }
  for(let z of [-.441,.211])rod(wreck,[1.504,.988,z],[1.414,1.122,z+.478],.018,coal);
  for(let z of [-.595,.596]){
   box(wreck,-.291,1.767,z,2.078,.051,.042,iron);
   for(let x of [-1.271,.661])box(wreck,x,1.789,z,.046,.145,.056,dull)
  }
  for(let x of [-1.32,.61])box(wreck,x,1.825,0,.051,.051,1.526,iron);
  box(wreck,-.66,2.003,0,1.26,.358,1.18,dull,.063);
  for(let x of [-1.014,-.231])box(wreck,x,2.027,0,.042,.356,1.193,iron);
  box(wreck,1.616,.988,0,1.246,.097,1.73,hull,.033).rotation.z=.123;
  box(wreck,1.633,.722,0,1.02,.339,1.61,coal,.043);
  for(let i=0;i<6;i++)box(wreck,2.15,.636+.055*i,0,.02,.022,.941,dull);
  box(wreck,2.147,.46,0,.18,.164,1.87,iron,.051).rotation.y=-.06;
  box(wreck,2.248,.472,.158,.019,.142,.418,0x9b9482).rotation.x=.19;
  wreck.rotation.z=-.047;pack(wreck,.26);
  const lampPole=group(road,-9.5,-1.05,-2.51,-.02);
  cyl(lampPole,0,2.27,0,.093,4.69,dull,.058,12);
  cyl(lampPole,0,.49,0,.152,1.014,dull,.153,12);
  lampPole.rotation.x=.217;
  for(let h of [.51,.695,.88])cyl(lampPole,0,h,0,.157,.088,0x916c38,.157,12);
  tube(lampPole,[[0,4.49,0],[0,4.906,.153],[0,5.164,.792],[0,5.16,1.49]],.057,dull);
  box(lampPole,0,5.137,1.49,.37,.15,.743,iron,.041);
  rod(lampPole,[0,4.002,0],[0,5.153,1.235],.023,iron);
  for(let k=0;k<2;k++){
   tube(lampPole,[[.01,4.327-k*.23,0],[-2.89,3.106,.235],[-5.091,2.914-.39*k,-.347],[-6.867,2.278-k*.34,-.49]],.013+k*.007,coal,34)
  }
  pack(lampPole);
  const streetGlow=group(lampPole);beacon(streetGlow,0,5.017,1.562,.067);
  for(const z of [-5.3,5.3]){
   for(const x of [-.28,.28]){
    cyl(tower,x,2.48,z,.069,4.99,dull,.069,8);
    for(let j=0;j<7;j++)rod(tower,[x,.69*j,z],[-x,.69*(j+1),z],.021,rust)
   }
   for(let h of [4.18,4.96])box(tower,0,h,z,.79,.095,.167,dull)
  }
  for(let y of [4.167,4.945]){
   for(let x of [-.28,.28])box(tower,x,y,0,.124,.111,10.74,dull)
  }
  for(let j=0;j<15;j++){
   const z=-5.3+j*.704;
   rod(tower,[.275,j%2?4.942:4.17,z],[.275,j%2?4.17:4.942,z+.706],.046,dull)
  }
  tower.rotation.x=-.169;tower.rotation.z=-.11;
  box(tower,.406,4.568,2.516,.184,1.391,4.07,iron,.04);
  box(tower,.431,3.32,-1.271,.154,1.186,2.675,iron).rotation.x=.952;
  tube(tower,[[.387,4.396,-2.698],[.393,3.764,-2.52],[.46,2.528,-2.267],[.426,2.306,-1.47]],.028,coal);
  pack(tower);
  function batteredSign(main,info,number){
   let tex=canvasMap(864,292,(c,w,h)=>{
    c.fillStyle=number?'#453e35':'#433834';c.fillRect(0,0,w,h);
    c.lineWidth=5;c.strokeStyle='#c7b898';c.strokeRect(14,14,w-28,h-28);
    c.font='bold 102px Arial';c.textAlign='center';c.fillStyle='#d3c9b4';c.fillText(main,w*.5,148,748);
    c.font='37px Arial';c.fillText(info,w*.5,223,746);
    for(let i=0;i<1650;i++){
     c.fillStyle=random()>.42?'#2117144f':'#a0846345';
     c.fillRect(random()*w,random()*h,random()*4.5,random()*random()*random()*96)
    }
    for(let x of [37,w-37])for(let y of [37,h-37]){
     c.fillStyle='#251b16';c.beginPath();c.arc(x,y,8,0,tau);c.fill();
     c.fillStyle='#9f8564';c.fillRect(x-4,y-4,9,8)
    }
   });
   return new T.MeshStandardMaterial({map:tex,roughness:.86})
  }
  surface(tower,.504,4.568,2.516,4.043,1.358,batteredSign('ROAD CLOSED','M I L E    4 2      /      N O   A C C E S S',0),Q);
  const broken=surface(tower,.511,3.32,-1.271,2.644,1.171,batteredSign('E X I T   3','D E T O U R      ›      ›',1),Q);broken.rotation.order='XYZ';broken.rotation.x=.952;
  for(let j=0;j<2;j++)beacon(tower,.49,5.38,j===0?1.1:3.972,.096,true);
  // Living roadside micro-motion: swaying broken highway sign, intermittent wreck hazards & sparking streetlight
  const hazardMat=basic(0xff9b32,{transparent:true,opacity:0});
  const wreckBlinkA=mesh(wreck,new T.SphereGeometry(.095,8,8),hazardMat,2.14,.88,.76);
  const wreckBlinkB=mesh(wreck,new T.SphereGeometry(.095,8,8),hazardMat,2.14,.88,-.76);
  const sparkMat=basic(0xd9eeff,{transparent:true,opacity:0});
  const lampSpark=mesh(lampPole,new T.SphereGeometry(.14,8,8),sparkMat,0,4.96,1.54);
  const sparkLight=new T.PointLight(0x9fd2ff,0,8.5,1.8);sparkLight.position.set(0,4.92,1.54);lampPole.add(sparkLight);
  animators.push((t)=>{
   const gust=typeof gustForce==='function'?gustForce():.3;
   const swing=(.018+.065*gust)*Math.sin(t*(1.4+gust*1.7)+.4)+.014*Math.sin(t*3.9);
   broken.rotation.x=.952+swing;
   const nF=horizon.night.value;
   // Abandoned car hazard flasher pulses intermittently (7s burst every ~29s)
   const cyc=t%29;
   streetGlow.visible=passWear.value.y<.57;
   const blink=passWear.value.y<.75&&cyc<7.2&&Math.sin(t*7.6)>.18?(.55+.45*nF):0;
   hazardMat.opacity=blink;wreckBlinkA.visible=wreckBlinkB.visible=blink>.02;
   // Streetlamp electrical short-circuit sputter in rain/wind
   const sCyc=(t*1.17+5.3)%17.5;
   const sputter=streetGlow.visible&&sCyc<.65&&Math.sin(t*53)*Math.cos(t*37)>.35?(1+.8*wet):0;
   sparkMat.opacity=Math.min(1,sputter);
   lampSpark.scale.setScalar(.7+sputter*.9);
   sparkLight.intensity=sputter*2.4*(.45+.55*nF)
  });
  for(let i=0;i<120;i++){
   const m=random()**2,x=(random()>.5?1:-1)*(16.37+random()*5.35),z=-2.7+random()*14.91;
   const stone=mesh(road,new T.DodecahedronGeometry(.65+random()*.57,0),[dull,iron,0x635c52][i%3],x,-1.074,z,random(),random(),random());
   stone.scale.set(.43+random(),.093+1.21*m,.57+random())
  }
  for(let i=0;i<37;i++){
   const x=-7.1-random()*10.6,z=-2.45+random()*2.36;
   const scrap=box(road,x,-1.017,z,.13+random()*.61,.059+random()*.16,.043+random()*.33,[dull,iron,rust][i%3]);
   scrap.rotation.set(random()*.45,random()*tau,random()*.176)
  }
  for(let x of [-11.67,-15.28,9.66,15.77]){
   for(let z of [1.016,3.817,6.618]){
    box(road,x,-.61,z,.39,.829,2.56,dull,.066);
    box(road,x,-.904,z,.71,.299,2.605,dull,.074);
    for(let i=-2;i<3;i++)box(road,x+.201,-.48,z+i*.499,.019,.39,.256,i%2?0xb5a68b:red).rotation.x=.43
   }
  }
  pack(road,.29)
 }
 // Creased fragments blown past the window. Each has a depth, rotation, trajectory and lifetime.
 {
  let state=43345;const f=()=>(state=Math.imul(1664525,state)+1013904223>>>0)/4294967296;
  const geo=new T.BufferGeometry(),position=[],seeds=[],facets=[];
  const N=635;
  for(let j=0;j<N;j++){
   const row=[f(),f(),f(),f()];
   for(const [x,y,z] of [[-.41,-.49,0],[.41,-.5,0],[.31,.224,.06],[-.41,-.49,0],[.31,.224,.06],[-.33,.48,-.12]]){
    position.push(x,y,z);seeds.push(...row);facets.push(j)
   }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geo.setAttribute('bits',new T.Float32BufferAttribute(seeds,4));
  geo.setAttribute('facet',new T.Float32BufferAttribute(facets,1));
  const windfall=new T.ShaderMaterial({uniforms:waveHit,side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:environmentCode+`
   attribute vec4 bits;attribute float facet;varying vec4 tint;
   mat2 rot(float t){return mat2(cos(t),-sin(t),sin(t),cos(t));}
   void main(){
    float mode=max(cinder,max(surge,max(rime,tide*.48)));
    float cut=step(facet,36.+220.*surge+598.*cinder+53.*tide+15.*rime);
    float life=fract(bits.x+windClock*(.061+bits.w*.057+surge*.158));
    float angle=bits.y*62.+time*(3.68+bits.z*7.21);
    vec3 p=position;p.y*=.21+.97*bits.w;
    p.xy=rot(angle)*p.xy;p.xz=rot(angle*.86)*p.xz;
    float z=-2.089-18.*bits.y*bits.y;
    float fall=life*(2.-life);
    float y=mix(1.91+bits.z*6.-fall*6.4,-1.1+bits.z*5.61+fall*2.61,cinder);
    y+=sin(angle*.17+life*6.1)*(.26+.79*gale);
    float x=mix(17.,-17.,life);
    float size=(.017+.139*pow(bits.w,3.))*(.346+surge+.19*tide)*(1.-cinder*.69);
    if(facet>60.&&facet<211.&&surge>.05){
     float a=bits.x*6.28319+time*(1.06+bits.z*.83);
     float h=fract(bits.y+time*.082);y=10.5*h-1.44;
     float radius=.91+bits.w*3.47+3.8*h*h;
     x=-2.93+radius*cos(a);z=-18.+sin(a)*radius;
     cut*=smoothstep(.0,.14,h)*(1.-smoothstep(.69,1.,h));
    }
    vec3 q=vec3(x,y,z)+p*size;
    float opacity=cut*mode*(.27+.68*gale)*smoothstep(.013,.143,life)*(1.-smoothstep(.88,.998,life));
    vec3 paint=mix(vec3(.009,.014,.024),vec3(.111,.104,.084),pow(bits.x,4.))*(1.-.74*night+arc);
    paint=mix(paint,vec3(3.,.71,.075)*(.52+.55*sin(angle*.4)),cinder*step(.77,bits.z));
    tint=vec4(paint,opacity);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
   }`,fragmentShader:'varying vec4 tint;void main(){gl_FragColor=tint;}'});
  const debris=new T.Mesh(geo,windfall);debris.frustumCulled=false;debris.renderOrder=3;far.add(debris);
  const sheets=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:waveHit,vertexShader:geomV,fragmentShader:environmentCode+`
   varying vec3 wp;varying vec2 v;
   void main(){
    vec2 p=wp.xy*vec2(.38,.69)+wp.z*vec2(.5,.15)+vec2(windClock*.89,0.);
    float billow=fbw(p*.46+vec2(.0,time*.17));
    float strata=fbw(p*vec2(.7,2.1)+billow*1.37);
    float fog=smoothstep(.26,.83,billow*.54+strata*.63);
    float top=1.-smoothstep(.0,.56+billow*.54,v.y);
    float fade=smoothstep(.0,.15,v.y)*top*smoothstep(.0,.22,min(v.x,1.-v.x));
    // The middle sheet passes through the near file on the inspection
    // road. In this event the boots, deck and coats carry their own haze.
    if(wp.z< -3.&&wp.z> -6.)fade*=1.-smoothstep(.04,.79,swarm);
    float opacity=.044+.3*rime+.18*swarm+.095*cinder+.091*surge+.046*tide;
    vec3 mist=ambientFog()*(.54+.67*strata);
    gl_FragColor=vec4(mist,fade*fog*opacity*(.41+.97*gale));
   }`});
  for(const [z,y,w,d] of [[-15.1,1.14,42,11],[-4.773,.419,36,5.8],[-2.36,.071,29,2.54]]){
   const sheet=surface(far,0,y,z,w,d,sheets);
   sheet.renderOrder=0
  }
 }
