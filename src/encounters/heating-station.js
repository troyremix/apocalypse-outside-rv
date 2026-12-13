// The cabin radio starts an observed restoration, independent of the
// two-hour response. On a later visit the plant is already running.
const frostWorks=(()=>{
 const smooth=T.MathUtils.smoothstep,center=V(),contact=V();
 let event,at=-1,age=0,previous=0,running=false,ready=false,spin=0;
 function active(){return S.event?.kind==='ice'&&!S.travel&&!S.detour&&!tour.active&&!flight.active}
 function step(dt,visible){
  if(!visible){event=null;at=-1;running=ready=false;return}
  const changed=event!==S.event||at!==S.site;
  if(changed){
   event=S.event;at=S.site;
   running=!event||!!event.called;
   age=running?11:0;spin=0;ready=false
  }
  previous=age;
  if(event?.called)running=true;
  if(running&&!inMotion&&!document.hidden&&!S.blinds&&(!terminal||$('pc').open))age=Math.min(11,age+dt);
  spin=(spin+dt*smooth(age,.96,4.38)*3.8)%tau
 }
 function pick(ray){
  if(!ready||!active()||S.blinds||event!==S.event||running||ray.direction.z>=-.08)return null;
  if(ray.distanceSqToPoint(center)>.89)return null;
  const s=(-1.791-ray.origin.z)/ray.direction.z;
  contact.copy(ray.origin).addScaledVector(ray.direction,s);
  if(contact.x< -1.56||contact.x>2.6||contact.y<.83||contact.y>2.21)return null;
  return {kind:'heatCall',name:'呼叫换热站',t:ray.origin.distanceTo(center)}
 }
 function install(obj,g,pack,glow,stencil,rand){
  const steel=0x465962,edge=0x323b3b,ink=0x1e272a,snow=0xe1edf1,pipe=0x865040,brick=0x733b2a;
  const rod7=(parent,a,b,r,m)=>rod(parent,a,b,r,m,7);
  const panel=(x,y,z,w,h,d,m)=>box(g,x,y,z,w,h,d,m);
  // The exchanger is cantilevered off the same pier that holds the main bypass.
  for(const x of [-1.61,.694,1.778]){
   panel(x,1.38,-.675,.148,2.81,.18,edge);
   rod7(g,[x,.24,-.664],[x,2.39,-1.493],.065,steel);
   panel(x,.117,-.679,.42,.23,.416,steel)
  }
  panel(.34,2.19,-1.077,5.295,.17,1.88,edge);
  panel(.34,3.118,-1.062,5.04,1.869,1.652,steel);
  for(let i=0;i<62;i++)panel(-2.15+i*.081,3.19,-.221,.019,1.796,.074,i%5?steel:ink);
  for(const x of [-2.18,.71,2.86])panel(x,3.117,-.147,.115,1.92,.17,edge);
  panel(.34,4.071,-1.015,5.43,.113,2.07,ink);
  panel(.34,4.17,-1.015,5.421,.124,2.08,snow);
  for(let i=0;i<30;i++){
   const o=mesh(g,new T.DodecahedronGeometry(1),snow,-2.291+i*.18,4.216,.009);
   o.scale.set(.18+rand()*.115,.061+.113*rand(),.17+rand()*.064)
  }
  // Rotating vanes behind two stationary concentric guard rings.
  const fan=group(obj,-.325,3.143,.014);
  cyl(g,-.325,3.143,-.143,.847,.306,ink,.847,36,Q);
  for(const r of [.596,.812])ring(g,-.325,3.143,.164,r,.016,steel,0,0,tau,48);
  for(let j=0;j<8;j++){
   const a=j*tau/8,dx=Math.cos(a),dy=Math.sin(a);
   rod7(g,[-.325,3.143,.175],[-.325+.806*dx,3.143+.806*dy,.175],.014,edge);
   const vane=box(fan,.438*dx,.438*dy,.061,.647,.184,.049,0xa6ada4,.019);
   vane.rotation.order='ZXY';vane.rotation.set(.411,0,a+.161);
   rod7(fan,[.306*dx,.306*dy,.101],[.711*dx,.711*dy,.102],.018,steel)
  }
  cyl(fan,0,0,.089,.211,.112,brick,.211,20,Q);
  cyl(g,-.325,3.143,.183,.113,.097,steel,.103,16,Q);
  pack(fan,.19);
  // Frosted observation windows with drawn blinds and a desk behind them.
  panel(1.735,3.123,-.091,1.86,1.278,.149,edge);
  panel(1.735,2.473,.026,2.01,.094,.401,snow);
  const rooms=[];
  for(let i=0;i<3;i++){
   const x=1.154+i*.581,bulb=basic(0x3b5155);
   for(const y of [2.943,3.529])box(obj,x,y,-.001,.51,y>3?.294:.756,.019,bulb);
   for(let j=0;j<3+i;j++)panel(x,3.622-j*.081,.025,.522,.037,.044,edge);
   for(let j=0;j<2;j++)panel(x-.142+j*.145,2.59,.071,.092,.205+rand()*.197,.107,ink);
   const halo=new T.Sprite(new T.SpriteMaterial({map:glow,depthWrite:false,color:0xffae60,transparent:true,blending:T.AdditiveBlending}));
   halo.position.set(x,2.976,.109);halo.scale.set(2.26,2.68,1);obj.add(halo);
   rooms.push({bulb,halo})
  }
  stencil(obj,-1.707,3.343,-.096,.832,.331,'HEAT 07','#492f23');
  for(let j=0;j<6;j++)panel(-1.714,2.976-.086*j,-.045,.665,.058,.179,ink);
  // Flanged, insulated supply and exhaust. The snowy edges stay visible against the sky.
  const topY=5.51;
  for(const s of [-1,1]){
   const x=s===-1?-1.816:2.321,Y=s===-1?topY:4.94;
   cyl(g,x,(Y+4.12)/2,-1.276,.285,Y-4.12,pipe,.264,18);
   for(const y of [4.24,Y-.227,Y-.134,Y-.04])cyl(g,x,y,-1.276,.323,.068,edge,.323,18);
   cyl(g,x,Y,-1.276,.34,.047,snow,.338,18);
   for(const j of [-1,1])rod7(g,[x,4.34+.65*(Y-4.47),-1.276],[x-.79*s,4.19,-1.177+.712*j],.018,ink)
  }
  for(let i=0;i<2;i++){
   const y=2.88-i*.482,z=-.77-i*.27;
   tube(g,[[-2.179,y,z],[-2.644,y,z],[-2.923,y-.376,z],[-2.968,1.374,z],[-3.636,.869,z],[-5.81,.889,z]],.156,pipe,19);
   for(const h of [1.49,1.59,2.08])cyl(g,-2.961,h,z,.211,.079,edge,.209,12);
   cyl(g,-2.414,y,z,.209,.068,steel,.206,14,0,Q)
  }
  // Detached icicles retain a ballistic path until they disappear below the platform.
  const pieces=[],frozen=new T.InstancedMesh(new T.ConeGeometry(1,1,6),
   mat(0xc2d8e3,{roughness:.29,metalness:.123}),92);
  frozen.frustumCulled=false;frozen.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.add(frozen);
  const part=new T.Object3D();
  for(let i=0;i<frozen.count;i++){
   const roof=i>36,x=roof?-2.316+(i-37)*.097+rand()*.033:rand()*2.82-1.405;
   const h=roof?4.138:2.224-.179*(x/1.49)**8;
   const size=.073+rand()**2*(roof?1.08:1.21);
   pieces.push({x,h,z:roof?.147+rand()*.07:.074+rand()*.076,size,r:.014+.051*size,lean:rand()*.134-.067,
    drop:rand()<.32?100:1.76+(roof?1.22:0)+Math.abs(x)*.683+rand()*.273})
  }
  let last=-1;
  function freeze(t){
   if(last===t)return;last=t;let n=0;
   for(const p of pieces){
    const d=Math.max(0,t-p.drop),y=p.h-p.size*.5-4.905*d*d;
    if(y<.08)continue;
    part.position.set(p.x-.31*d,y,p.z+.46*d);
    part.rotation.set(.44*d,12*p.lean,pi+p.lean+16*p.lean*d);
    part.scale.set(p.r,p.size,p.r);
    part.updateMatrix();frozen.setMatrixAt(n++,part.matrix)
   }
   frozen.count=n;frozen.instanceMatrix.needsUpdate=true
  }
  // Follow the flue from a vertical jet into the crosswind. Distort the
  // travelling density field in local coordinates so the rim stays put.
  const flow={value:0};
  const steam=new T.Mesh(new T.PlaneGeometry(1,1,1,40),new T.ShaderMaterial({
   uniforms:{t:tm,gale,flow,night:horizon.night},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
   vertexShader:`varying vec2 f;uniform float t,gale;
    void main(){
     f=uv;float a=f.y,w=2.*f.x-1.,bend=1.-exp(-7.*a);
     vec2 centre=vec2(-(2.8+gale*4.1)*a*bend,1.63*bend+1.4*a);
     centre.y+=a*(.18*sin(8.*a-2.*t)+.31*sin(3.3*a-t));
     vec2 flank=normalize(vec2(1.-.89*bend,1.35*bend));
     vec2 p=centre+flank*(.293+a*(1.72+1.04*a))*w;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,.36*a,1.);
    }`,
   fragmentShader:skyParams+`varying vec2 f;uniform float t,flow;
    void main(){
     float a=f.y,w=2.*f.x-1.;
     vec2 uv=vec2(w*(1.+a),a*8.6-t*1.96);
     float swell=wn(uv+vec2(.22*t,0.));
     float n=wn(uv*2.35+2.3*swell)+.38*wn(uv*5.1+swell);
     float edge=abs(w+.29*(swell-.5)+.19*(n-.68));
     float density=(1.-smoothstep(.07,.96,edge))*(.25+.37*swell+.35*n);
     float front=smoothstep(2.97,3.87,flow-3.73*a);
     float fade=front*smoothstep(.0,.028,a)*(1.-smoothstep(.07,.99,a));
     vec3 colour=mix(vec3(.82,.91,.98),vec3(.18,.22,.26),night);
     gl_FragColor=vec4(colour,density*fade*.84);
    }`
  }));
  steam.position.set(-1.816,topY,-1.276);steam.frustumCulled=false;obj.add(steam);
  const soundAt=V();
  return t=>{
   freeze(age);fan.rotation.z=spin;
   fan.getWorldPosition(center);ready=true;
   for(const [i,{bulb,halo}] of rooms.entries()){
    const heat=smooth(age,.48+i*.476,1.01+i*.476);
    const p=heat*(.96+.035*Math.cos(t*2.18+i));
    bulb.color.setRGB(.016+1.92*p,.032+.893*p,.04+.282*p);
    halo.material.opacity=p*.73
   }
   flow.value=age;steam.visible=age>2.97;
   if(age>previous)for(const [at,x,kind] of [[.48,1.72,'reply'],[1.65,-.325,'fan'],[2.42,-.48,'ice'],[3.48,.59,'ice'],[4.57,-1.81,'vent']]){
    if(previous>=at||age<at)continue;
    obj.localToWorld(soundAt.set(x,3.2,.078));
    refugeSound(kind,soundAt.x,soundAt.z)
   }
  }
 }
 return {active,install,step,pick}
})();
