// Snowbound midway. Only the operator's bell is live. The rusted wheel
// stays on its brake while individual carriages rock on their journals.
const parkBell={save:null,start:-100};
function ringWheel(first=false){
 if(S.detour!==9||!recovered(9)||citySky||storedTrip||S.travel||inMotion)return;
 const save=S;
 // Keep the strings dark while moving from the hatch to the wheel. A
 // cancelled camera move must never leave a restored park without power.
 if(first){parkBell.save=S;parkBell.start=awakeTime+1.46}
 stopView('0',()=>{
  if(S!==save||S.detour!==9)return;
  parkBell.save=S;parkBell.start=awakeTime;cue('parkBell');
  msg((first?'带回'+lay().piece+' · '+joinGoods(lay().prize)+'。':'')+'灯亮了。风吹过空座，最后一班没有人上车。　Q 返回手记',5700)
 })
}
// A single batch of incandescent bulbs. Point size is measured in the
// current camera's pixels per metre so the desk lens changes the bloom too.
function midwayLights(g){
 const points=[],colors=[],delays=[];
 const bulb=(x,y,z,color,d,power=1)=>{
  points.push(x,y,z);new T.Color(color).multiplyScalar(power).toArray(colors,colors.length);
  delays.push(d)
 };
 function wire(){
  const geo=new T.BufferGeometry(),flash={value:-1},scale={value:1},strength={value:1};
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('tint',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('delay',new T.Float32BufferAttribute(delays,1));
  const material=new T.ShaderMaterial({
   uniforms:{flash,scale,strength},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
   vertexShader:`attribute vec3 tint;attribute float delay;
    uniform float flash,strength,scale;
    varying vec3 filament;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     float t=flash-delay;
     float a=smoothstep(0.,.142,t)*(.254+1.285*exp(-1.875*max(t-.125,0.)));
     filament=3.64*tint*strength*a;
     gl_Position=projectionMatrix*p;
     gl_PointSize=clamp(.461*scale*projectionMatrix[1][1]/max(1.,-p.z),3.,154.);
    }`,
   fragmentShader:`varying vec3 filament;
    void main(){
     vec2 v=gl_PointCoord*2.-1.;
     float q=dot(v,v);
     gl_FragColor=vec4(filament*(1.64*exp(-170.*q)+.28*exp(-20.*q)+.061*exp(-4.8*q)),1.);
    }`
  });
  const lamps=new T.Points(geo,material);g.add(lamps);
  const size=new T.Vector4();
  lamps.onBeforeRender=render=>{
   render.getCurrentViewport(size);scale.value=.5*size.w
  };
  return (elapsed,on)=>{
   lamps.visible=on;
   flash.value=elapsed;
   strength.value=1.74-.52*skyNight()
  }
 }
 return {bulb,wire}
}
// A soft-edged apron bridges the geometry and the snow in the distance.
// The last visitor's tracks fill in and the ticket booth casts a contact
// shadow at the same scale at any field of view.
function midwaySnow(root,floor,age,light){
 const coat=new T.ShaderMaterial({uniforms:{...horizon,rain:climate,age,light},transparent:true,depthWrite:true,
  vertexShader:`varying vec2 ground;
   void main(){
    vec3 p=position;p.z-=6.;p.x+=6.;
    ground=p.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:skyParams+`
   uniform float rain,light;uniform vec4 age;varying vec2 ground;
   void main(){
    vec2 p=ground;
    float ice=wn(p*vec2(1.41,8.36))*.65+wn(p*vec2(3.8,26.47))*.35;
    float dents=wn(p*vec2(1.646,3.541))*.33+wn(p*vec2(17.,13.))*.23+wn(p*.591)*.44;
    vec3 col=mix(vec3(.344,.416,.488),vec3(.69,.775,.87),.286*ice+.694*dents);
    float pad=length(max(vec2(0.),abs(p-vec2(-.71,-1.39))-vec2(1.59,1.147)));
    float rim=exp(-pad*2.05);
    float base=length(max(vec2(0.),abs(p-vec2(9.8,-13.1))-vec2(6.59,2.57)));
    float deck=exp(-.83*base);
    vec2 lane=mat2(.944,-.331,.331,.944)*(p-vec2(3.92,-3.44));
    float rail=clamp(1.-.74*max(abs(lane.x)-3.7,0.),0.,1.)*exp(-4.7*(abs(lane.y-min(0.,max(-2.,floor(.5+lane.y/1.596)))*1.596)));
    col*=1.-.51*rim-.39*deck-.3*rail*(1.-age.z);
    vec2 track=p+vec2(.861-.64*sin(.486*p.y),.941);
    float k=floor(track.y*2.);
    vec2 stub=vec2(track.x+(mod(k,2.)-.5)*.264,fract(track.y*2.)-.48);
    float stamp=(1.-smoothstep(.061,.103,length(vec2(stub.x,stub.y*.359))))*smoothstep(.14,.53,p.y);
    col*=1.-stamp*(.18+.53*ice)*(1.-smoothstep(.02,.73,age.z));
    col=noct(col*mix(vec3(1.),vec3(.43,.51,.57),rain)*mix(vec3(1.),vec3(.32,.208,.173),cinder));
    col+=light*vec3(.78,.325,.112)*(.057+.126*night)*exp(-1.2*length(p-vec2(-.246,.163)));
    float edge=1.-smoothstep(.72,1.,length((p-vec2(6.,-6.))/vec2(21.,15.)));
    if(edge<.003)discard;
    gl_FragColor=vec4(col,.963*edge);
   }`});
 const path=new T.PlaneGeometry(42,30);path.rotateX(-Q);
 mesh(root,path,coat,0,floor+.003,0)
}
function wheelPark({root,floor,fixed,prises,updates,r,pack,stencil,signal,bolt,porchLight}){
 const zinc=0x839294,rail=0x39454b,iron=0x273236,cream=0xe1d2ac,brass=0xc18b42,
       red=0xab3d2e,madder=0x742e27,green=0x3e7069,glass=0x243b46,charcoal=0x151f22,
       ice=0xc1d4da,amber=0xffae5b,white=0xffd591,sides=[-1,1];
 const {bank,cap,fringe,settle}=driftTools(r,pack);
 const wheel=group(root,10.45,6.537,-13.4,-.666);
 const ground=floor-wheel.position.y,N=16,R=6.7,step=tau/N;
 const {bulb,wire}=midwayLights(wheel);
 const polar=(a,d,z)=>[Math.sin(a)*d,-Math.cos(a)*d,z];
 const beam=(a,b,w,m=rail)=>rod(wheel,a,b,w,m,6);
 // The front and rear trusses flare at the feet, leaving clearance for
 // the cars. A single cross shaft joins the two brake disks.
 for(const s of sides){
  for(const j of sides){
   const x=j*3.68,z=s*2.82;
   box(wheel,x,ground+.34,z,1.47,.84,1.33,0x656760,.071);
   box(wheel,x,ground+.876,z,.8,.235,.985,iron);
   beam([x,ground+.95,z],[0,0,1.79*s],.227,cream);
   beam([x-.43*j,ground+.65,z+.244*s],[0,0,2.03*s],.063,red);
   beam([x+.043*j,ground+.91,z+.33*s],[0,0,2.03*s],.073,red);
   for(let k=0;k<12;k++){
    const q=k/12.6,t=(k+.91)/12.6;
    beam([(x-.43*j)*(1-q),(ground+.65)*(1-q),s*(3.064-1.034*q)],
     [(x+.043*j)*(1-t),(ground+.91)*(1-t),s*(3.15-1.12*t)],.035,madder)
   }
  }
  for(const y of [-6.05,-6.47])beam([-.477*-y,y,s*(1.86-y*.114)],[.477*-y,y,s*(1.86-y*.114)],.069,zinc);
  for(const j of sides)beam([0,-6.23,2.58*s],[1.85*j,-3.82,2.29*s],.056,madder);
  cyl(wheel,0,0,s*1.933,.58,.67,red,.562,22,Q);
  cyl(wheel,0,0,s*1.139,.913,.368,iron,.843,28,Q);
  for(const [d,t,col] of [[6.696,.075,red],[6.111,.068,cream],[5.91,.039,madder],[4.73,.044,iron],[1.965,.072,red]]){
   ring(wheel,0,0,1.22*s,d,t,col,0,0,tau,96)
  }
  const z=1.22*s;
  for(let i=0;i<N;i++){
   const a=i*step;
   beam(polar(a,.548,z),polar(a,R,z),.066,cream);
   for(const side of sides){
    beam(polar(a+side*.344*step,.82,z),polar(a,6.136,z),.023,rail);
    beam(polar(a,1.98,z),polar(a+step*side,4.71,z),.032,zinc);
    beam(polar(a,4.72,z),polar(a+step*side,6.131,z),.021,rail)
   }
   for(let j=0;j<4;j++){
    const l=a+j*.25*step;
    beam(polar(l,R,z),polar(l+.125*step,6.077,z),.023,cream);
    beam(polar(l+.125*step,6.077,z),polar(l+.25*step,R,z),.023,cream)
   }
   if(s<0)continue;
   beam(polar(a,R,-1.36),polar(a,R,1.36),.086,iron);
   beam(polar(a,6.069,-1.22),polar(a+step,6.069,1.22),.025,zinc);
   cyl(wheel,...polar(a,R,1.351),.189,.099,madder,.177,12,Q);
   const delay=b=>.163+Math.abs(Math.atan2(Math.sin(b),Math.cos(b)))*1.043;
   const tint=i%2?0xff6835:white;
   for(let j=0;j<10;j++){
    const b=a+step*j/10;
    if(r()>.061)bulb(...polar(b,6.693,1.39),tint,delay(b),.68+r()*.32);
    if(j%2===0&&r()>.17)bulb(...polar(b,6.117,1.317),amber,delay(b)+.155,.69)
   }
   for(let j=0;j<10;j++)if(r()>.208)bulb(...polar(a,5.773-j*.403,1.317),white,delay(a)+.233+j*.046,.65)
  }
 }
 cyl(wheel,0,0,0,.423,4.356,rail,.423,26,Q);
 cyl(wheel,0,0,2.285,.982,.161,green,.962,32,Q);
 ring(wheel,0,0,2.365,.913,.065,brass);
 // A five-pointed brass emblem with a ring of hand-wired bulbs.
 for(let i=0;i<10;i++){
  const p=polar(pi+i*tau/10,i%2?.381:.851,2.43);
  const q=polar(pi+(i+1)*tau/10,i%2?.851:.381,2.43);
  beam(p,q,.087,cream);
  for(const m of [0,.5])bulb(p[0]*(1-m)+q[0]*m,p[1]*(1-m)+q[1]*m,2.53,white,3.55+.041*i)
 }
 cyl(wheel,0,0,2.443,.314,.169,madder,.283,19,Q);
 const switchOn=wire();
 // Cast-iron loading platform with a gap where the entrance ramp stood.
 box(wheel,.248,ground+.249,.13,15.3,.537,4.16,rail);
 box(wheel,.248,ground+.527,.13,15.4,.063,4.246,0x727066);
 for(let j=-15;j<=16;j++){
  if(j>=-1&&j<3)continue;
  const y=ground+.528,x=j*.478;
  beam([x,y,2.275],[x,y+1.112,2.275],.033,green);
  if(j===-2||j===16)continue;
  for(const h of [.54,1.072])beam([x,y+h,2.275],[x+.48,y+h,2.275],.033,h===.54?zinc:cream)
 }
 for(let j=0;j<4;j++)box(wheel,.234,ground+.438-.128*j,2.48+j*.371,2.063,.17,.399,rail);
 // Use the same weather and haze as neighbouring structures. The pools of
 // light are tied to the nearest ring and radial string on the front truss.
 const power={value:0},clock={value:0},motion={value:new T.Vector4()};
 function illuminated(finish,vertexShader=finish.vertexShader){
  return new T.ShaderMaterial({
   vertexColors:true,defines:{MIDWAY:1},uniforms:{...finish.uniforms,motion,clock},
   vertexShader,fragmentShader:finish.fragmentShader
  })
 }
 const frame=pack(wheel);
 frame.name='midway-truss';
 frame.material=illuminated(frame.material);
 midwaySnow(root,floor,motion,power);
 // All gondolas share one draw call. Each vertex knows its carriage's
 // pivot and which snow or glazing section grows as winter wears on.
 const train=group(wheel),pivots=[];
 function part(i,section,draw){
  const start=train.children.length;
  draw();
  for(let k=start;k<train.children.length;k++){
   const n=train.children[k].geometry.attributes.position.count;
   const [x,y]=polar(i*step,R,0);
   for(let j=0;j<n;j++)pivots.push(x,y,i,section)
  }
 }
 for(let i=0;i<N;i++){
  const [x,y]=polar(i*step,R,0),coat=[red,green,0xb27636,0x4a6c79][i%4];
  const plate=(h,w,d,m,z=0)=>cyl(train,x,y+h,z,w,d,m,w,10);
  const cabin=(dx,dy,dz,w,h,d,m)=>box(train,x+dx,y+dy,dz,w,h,d,m);
  const brace=(a,b,d,col)=>rod(train,[x+a[0],y+a[1],a[2]],[x+b[0],y+b[1],b[2]],d,col,6);
  part(i,0,()=>{
   for(const side of sides){
    brace([0,0,.863*side],[0,-1.611,.847*side],.046,iron);
    for(const j of sides){
     brace([0,-.018,.831*side],[.437*j,-.432,.59*side],.038,rail);
     brace([.467*j,-.526,.512*side],[.467*j,-1.145,.512*side],.033,cream)
    }
    cabin(0,-.849,.636*side,.034,.763,.053,cream);
    cabin(0,-1.478,.69*side,.52,.171,.044,coat)
   }
   cyl(train,x,y-1.486,0,.596,.426,coat,.737,10);
   plate(-1.676,.632,.103,rail);plate(-1.282,.775,.079,cream);
   plate(-1.19,.728,.151,coat);plate(-1.1,.758,.051,brass);
   plate(-1.068,.686,.056,charcoal);
   // Some broken panes are missing. There is a bench behind the opening.
   if(i!==3&&i!==10&&i!==14){
    cabin(0,-.829,0,.899,.608,1.19,glass);
    cabin(0,-.829,0,1.27,.614,.832,0x3b5057);
    cabin(0,-.629,.596,.899,.118,.012,0x66828e)
   }else{
    cabin(0,-.926,-.312,.822,.349,.105,0x715445);
    cabin(0,-1.048,-.204,.889,.084,.328,0x614338)
   }
   for(const s of sides)cabin(.652*s,-.8,0,.036,.649,.058,cream);
   plate(-.547,.772,.134,coat);plate(-.474,.793,.041,cream);
   cyl(train,x,y-.405,0,.786,.128,coat,.284,10);
   for(const side of sides)plate(-.309,.061,.167,zinc,side*.31)
  });
  part(i,1,()=>{
   ball(train,x,y-.421,0,.798,.284,.793,ice,12).userData.powder=true;
   ball(train,x+.177,y-.369,.228,.499,.268,.56,ice,10).userData.powder=true
  });
  part(i,2,()=>{
   for(let j=0;j<13;j++){
    const h=.113+r()*.47,a=(j-6)*.207;
    cyl(train,x+.697*Math.sin(a),y-.526-h*.5,.699*Math.cos(a),.007,h,ice,.064+r()*.099,5)
   }
  })
 }
 const cars=pack(train,.103);
 cars.name='midway-cars';
 cars.geometry.setAttribute('axle',new T.Float32BufferAttribute(pivots,4));
 cars.material=illuminated(cars.material,`attribute vec4 axle;uniform vec4 motion;
   varying vec3 world,base,norm,local;
   void main(){
    vec3 p=position;
    p.xy-=axle.xy;
    float locked=smoothstep(.87,1.,motion.z)*(1.-step(.5,axle.z));
    float a=(.066+.046*motion.y)*(.69*sin(motion.x*2.565+axle.z*1.346)+.31*sin(motion.x*1.72+axle.z*4.16));
    a*=1.-.58*motion.w-.42*locked;
    mat2 tilt=mat2(cos(a),sin(a),-sin(a),cos(a));
    vec3 n=normal;
    if(axle.w>1.5)p.y=-.526+(p.y+.526)*(.04+.96*motion.w);
    else if(axle.w>.5)p.y=-.421+(p.y+.421)*(.349+.75*motion.z);
    local=p;p.xy=tilt*p.xy+axle.xy;n.xy=tilt*n.xy;
    vec4 at=modelMatrix*vec4(p,1.);
    world=at.xyz;base=color;norm=normalize((vec4(normalMatrix*n,0.)*viewMatrix).xyz);
    gl_Position=projectionMatrix*viewMatrix*at;
   }`);
 const queue=group(root,3.92,floor,-3.44,-.337);
 for(let k=0;k<3;k++){
  const h=1.122,z=k*-1.596;
  for(let i=0;i<18;i++){
   const x=i*.43-3.55;
   if(k===0&&i===6)continue;
   const sag=i>13&&k===1?.094*(i-13):0;
   rod(queue,[x,0,z],[x+sag,h-sag,z],.034,i%4?green:red,7);
   if(!sag)cyl(queue,x,h+.038,z,.051,.104,brass,.017,8);
   if(i===17||k===0&&(i===5||i===6))continue;
   for(const v of [.19,1.06])rod(queue,[x+sag,v-sag,z],[x+.431+sag+(k===1&&i>=13?.094:0),v-sag-(k===1&&i>=13?.094:0),z],.046,rail,7)
  }
 }
 pack(queue);
 // The apron is a transparent snow layer. Include the irregular contact
 // shadows with the drifts so they meet the ground even in early winter.
 const drifts=group(queue);
 for(let j=0;j<14;j++){
  bank(drifts,r()*9-4,-.174,r()*-4.85+.64,2.3+r()*4.31,1.31+r()*.93,1.98+r()*2.31,j*.41)
 }
 bank(drifts,-5,-.04,.58,7,2.365,9);
 bank(drifts,5,-.08,-6.6,9.5,1.77,8.7,1.22);
 pack(drifts,.047);
 cap(wheel,-4.57,ground+.565,1.488,6.13,1.12,1.24);
 cap(wheel,4.75,ground+.565,1.52,6.07,1.33,1.28);
 // Old timber ticket booth. The loose flap folds down from its rear seam.
 const booth=group(root,-.71,0,-.497),pine=0x345850,wood=0x573b2e;
 box(booth,0,floor+.134,-.911,3.21,.31,2.31,rail,.032);
 box(booth,0,-1.931,-.93,2.853,1.209,1.946,pine);
 box(booth,0,-.876,-1.798,2.863,3.292,.219,green);
 box(booth,0,-.224,-.903,2.831,.262,1.836,rail);
 for(const s of sides){
  for(let i=0;i<14;i++){
   const x=.051+i*.102;
   box(booth,x*s,-1.963,.046,.093,1.131,.061,i%4?pine:0x45695b)
  }
  box(booth,s*1.389,-.811,-.907,.083,1.641,1.842,glass);
  for(let j=0;j<4;j++)box(booth,s*1.41,-1.007,-j*.588,.119,2.95,.117,j?pine:cream);
  for(const h of [-1.412,-.866,-.071,.34,.632])box(booth,s*1.406,h,-.875,.143,.068,1.863,wood)
 }
 // Ticket window, raised sill and waiting trays.
 box(booth,0,-.598,-.082,2.72,2.026,.071,glass);
 for(let j=-2;j<=2;j++){
  const x=j*.536;
  if(j!==1){
   box(booth,x,-.627,-.023,.486,1.158,.021,j%2?0x41545e:0x324552);
   box(booth,x,-.133,.021,.472,.193,.017,0x697a7d)
  }else box(booth,x,-.831,-.024,.457,.906,.082,charcoal);
  box(booth,x+.265,-.651,.04,.044,1.324,.071,wood)
 }
 const timetable=group(booth,-.986,-.815,.057);
 timetable.rotation.z=.042;
 box(timetable,0,0,0,.732,.478,.042,0x644933,.015);
 box(timetable,0,0,.025,.687,.448,.016,cream);
 stencil(timetable,0,.066,.037,.645,.245,'末 班 18:30','#cbb48c','#3b3025',0,.42);
 for(const j of sides){
  bolt(timetable,j*.327,.184,.037,.013);
  bolt(timetable,j*.327,-.19,.037,.013)
 }
 for(let j=0;j<4;j++)box(timetable,0,-.063-j*.031,.04,.556-j*.041,.012,.013,madder);
 pack(timetable);
 // Webs in the glazing and unpainted putty at the edges of two missing panes.
 for(let j=0;j<7;j++){
  const a=j*.935+r()*.342,q=.061+r()*.183;
  const p=[-.053+Math.cos(a)*q*.56,-.665+Math.sin(a)*q*.5,.009];
  rod(booth,[-.053,-.665,.008],p,.0022,0xabbdc0,5);
  rod(booth,p,[-.053+Math.cos(a+.27)*q,-.665+Math.sin(a+.27)*q,.009],.0017,ice,5);
  if(j!==4)rod(booth,p,[p[0]+.041*Math.cos(a-.7),p[1]+.051*Math.sin(a-.7),.009],.001,ice,5)
 }
 for(const h of [-1.327,-.416,-.018,.208])box(booth,0,h,.071,2.795,.058,.069,cream);
 box(booth,0,-1.298,.164,2.987,.123,.54,wood,.021);
 cap(booth,-.531,-1.237,.259,1.847,.384,.259);
 for(let k=0;k<2;k++){
  const x=-.81+.548*k;
  box(booth,x,-1.174,.184,.266,.097,.219,0x684735,.009);
  box(booth,x,-1.093,.167,.237,.072,.197,cream,.007);
  box(booth,x,-1.046,.164,.238,.023,.062,red)
 }
 box(booth,0,.724,-.811,3.326,.198,2.48,green,.023);
 box(booth,0,.804,-.798,3.463,.089,2.587,wood);
 cap(booth,-.057,.867,-.728,3.264,.662,2.371);
 fringe(booth,.12,.78,.483,3.03,.701);
 box(booth,0,.319,.312,3.052,.487,.187,madder,.021);
 box(booth,0,.319,.409,2.658,.329,.042,brass,.014);
 const sign=stencil(booth,0,.319,.432,2.604,.286,'松 岭  ·  售 票 处','#732e25','#f3dcc0',0,.47,.65);
 const flap=group(booth,-1.541,.794,-.183);
 for(let j=0;j<13;j++){
  const loose=j<3,g=loose?flap:booth,x=.243*j-1.461+(loose?1.541:0),h=loose?-.066:.728,
        z=loose?.435:.252,coat=j%2?cream:red;
  box(g,x,h,z,.242,.044,.916,coat).rotation.x=.15;
  const y=h-.095;
  box(g,x,y,z+.446,.239,.083,.049,coat);
  cyl(g,x,y-.031,z+.446,.119,.048,coat,.119,16,Q).scale.z=.724;
  box(g,x,y+.049,z+.464,.24,.024,.036,brass)
 }
 // One gust tore the paper fringe off the left-hand corner.
 for(let j=0;j<3;j++){
  const x=.057+j*.228;
  rod(flap,[x,-.143,.877],[x+.056,-.339+r()*.113,.852],.009,cream,6)
 }
 pack(flap);
 let lampPoint;
 for(let j of [-1,1]){
  signal(booth,j*1.431,.224,.468,.054,amber,.77,.065,1.8+j);
  for(const y of [.51,.107])bolt(booth,j*1.409,y,.455,.019,brass)
 }
 // The operator's bell, pull and enamel pass hang in front of the woodwork.
 box(fixed,0,-.063,-.168,.367,.437,.371,pine,.029);
 box(fixed,0,.037,-.163,.337,.39,.338,brass,.026);
 box(fixed,0,.011,.012,.281,.319,.035,madder,.017);
 rod(fixed,[0,.105,.037],[0,.182,.089],.023,brass,10);
 for(const side of sides)bolt(fixed,side*.116,.129,.034,.019,brass);
 rod(fixed,[0,.195,-.192],[0,.195,.205],.028,brass,12);
 const bell=group(root,0,.159,.192);
 lathe(bell,0,0,0,[[.024,0],[.061,-.022],[.077,-.042],[.086,-.094],[.098,-.14],[.135,-.174],[.145,-.199],[.15,-.211],[.149,-.222],[.136,-.225],[.117,-.182],[.071,-.126],[.055,-.046],[0,-.025]],brass,29);
 for(const [h,d] of [[-.221,.146],[-.184,.132],[-.053,.079]])ring(bell,0,h,0,d,.009,cream,Q);
 cyl(bell,0,.013,0,.029,.046,rail,.029,13);
 ball(bell,0,-.233,0,.035,.041,.036,rail,12);
 cyl(bell,0,-.362,0,.009,.224,wood,.009,8);
 ring(bell,0,-.516,0,.053,.014,red);
 pack(bell,.027,true);
 cyl(prises,-.42,-.183,-.286,.132,.049,brass,.132,31,Q);
 cyl(prises,-.42,-.183,-.256,.118,.021,green,.118,28,Q);
 ring(prises,-.42,-.173,-.233,.078,.008,cream);
 for(let j=0;j<8;j++){
  const x=-.42+.081*Math.sin(j*tau/8),y=-.173+.081*Math.cos(j*tau/8);
  rod(prises,[-.42,-.173,-.227],[x,y,-.227],.004,brass,5);
  box(prises,x,y-.014,-.214,.024,.023,.016,j%2?red:cream)
 }
 for(let s of sides)rod(prises,[-.42,-.173,-.214],[-.42+.047*s,-.28,-.215],.008,brass,5);
 rod(prises,[-.42,-.061,-.286],[-.42,.054,-.353],.007,brass,6);
 bolt(prises,-.42,.056,-.392,.021,brass);
 cyl(prises,-.42,-.173,-.208,.019,.018,red,.019,10,Q);
 pack(booth);
 updates.push((t,done)=>{
  const {snow,rime,torn}=layAge,calm=steady.checked,wind=calm?0:gustForce();
  if(S.travel||!done)parkBell.save=null;
  const elapsed=parkBell.save===S?Math.max(0,awakeTime-parkBell.start):100;
  switchOn(elapsed,done);
  power.value=+done;
  clock.value=done?elapsed:-1;
  if(!lampPoint)lampPoint=root.localToWorld(V(-.153,.209,.359));
  porchLight.set(lampPoint.x,lampPoint.y,lampPoint.z,done?.86+.629*Math.exp(-elapsed):.052+.093*skyNight());
  motion.value.set(calm?0:t,wind,snow,rime);
  flap.rotation.x=torn*(1.47+.052*Math.sin(t*3.91)*wind);
  bell.rotation.z=calm?0:.041*wind*Math.sin(t*2.933)+.457*Math.sin(elapsed*13.1)*Math.exp(-elapsed*1.86);
  drifts.scale.y=.169+.831*snow;
  sign.value=done?.648+.389*Math.exp(-elapsed):0;
  prises.visible=!done;settle()
 })
}
