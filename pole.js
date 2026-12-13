// The mast is part of the existing roadside diorama. Motion belongs to the view,
// never to the journey clock. Replaying it cannot repeat the storm transaction.
const poleSequence=(()=>{
 const end=11,broken=5.16,catchAt=6.03,ease=T.MathUtils.smoothstep;
 let owner=null,station=-1,alarm=null,age=end,watch=false,powerAge=end,hadLights=false;
 function allowed(){
  return !S.travel&&!S.detour&&!tour.active&&!flight.active&&
   (S.event?S.event.kind==='storm':here().trace==='storm')
 }
 function again(){
  if(!allowed()||S.blinds)return;
  owner=S;station=S.site;alarm=S.event;watch=true;age=0;
  faceLine()
 }
 function faceLine(){
  closeModal();
  if(hiddenUI())silent(false);
  // A rebuilt harbour moves the floating platform behind the desk lamp.
  // Lean right and look above the shade before the fade ends.
  const dock=S.site===1&&S.cove?.dock;
  const [px,py,pz]=dock?[.354,1.512,-.56]:destinations.desk;
  const x=dock?-6.08:[-.53,-1.952,-1.034][S.site],z=[-9.824,-8.646,-8.94][S.site];
  const angle=Math.atan2(px-x,pz-z);
  teleport('desk',null,[px,py,pz,angle,dock?-.021:innerWidth<innerHeight?.056:.022,61])
 }
 function connect(){powerAge=0;hadLights=true;if(!S.blinds)faceLine()}
 function tick(dt){
  const active=allowed(),entered=owner!==S||station!==S.site;
  const alarmChange=entered||alarm!==S.event;
  if(alarmChange||!active){
   watch=!!(active&&S.event&&!S.blinds);
   age=watch?0:end;owner=S;station=S.site;alarm=S.event;
  }
  const lit=!!here().guide;
  if(entered||!lit)powerAge=end;
  else if(!hadLights&&lit)powerAge=0;
  hadLights=lit;
  const viewing=!inMotion&&(!terminal||$('pc').open)&&!document.hidden;
  if(viewing&&lit&&!S.blinds)powerAge=Math.min(end,powerAge+dt);
  const old=age;
  if(viewing&&watch)age=Math.min(end,age+dt);
  if(age>=end)watch=false;
  return old
 }
 function pose(t){
  // The wood flexes first. Once it tears, gravity accelerates the head
  // until the stay takes up its slack. The remaining motion is damped.
  const u=clamp((t-broken)/(catchAt-broken),0,1);
  const q=Math.max(0,t-catchAt);
  const flex=.035+.137*ease(t,1.16,broken);
  const swing=.187*Math.exp(-1.59*q)*Math.sin(q*9.23);
  return -flex-.688*u*u-swing
 }
 function guideLights(parent,pack,glowMap){
  const rack=group(parent),lamps=[];
  for(const [i,x] of [-1.706,-.068,1.606].entries()){
   const stand=group(rack,x,0,.787);
   cyl(stand,0,.477,0,.052,.96,0x474939,.041,10);
   for(const h of [.168,.31,.708,.86])cyl(stand,0,h,0,.056,.053,0xa28551,.056,11);
   cyl(stand,0,.072,0,.126,.133,0x333933,.073,10);
   cyl(stand,0,.953,0,.119,.078,0x293335,.108,14);
   cyl(stand,0,1.173,0,.151,.072,0x384542,.067,12);
   for(const s of [-1,1])rod(stand,[s*.079,.968,.047],[s*.079,1.142,.047],.009,0x403226,5);
   pack(stand);
   const lens=basic(0xf7c57e);
   cyl(stand,0,1.065,0,.082,.181,lens,.079,13);
   const halo=new T.Sprite(new T.SpriteMaterial({map:glowMap,depthWrite:false,transparent:true,
     color:0xffb264,blending:T.AdditiveBlending}));
   halo.position.set(0,1.063,.122);halo.scale.setScalar(1.54);halo.renderOrder=1;stand.add(halo);
   const spillMat=basic(0xe68c43,{map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
   surface(stand,0,.026,-.144,1.84,1.04,spillMat,0,-Q);
   lamps.push({stand,lens,halo,spillMat,i})
  }
  const at=V();
  let lastPower=end;
  return (t)=>{
   rack.visible=!!here().guide;
   if(!rack.visible){lastPower=end;return}
   for(const {stand,lens,halo,spillMat,i} of lamps){
    const d=powerAge-.62*i-.24;
    const brightness=ease(d,0,.29)*(.91+.043*Math.sin(t*2.61+i));
    lens.color.setRGB(.066+4.97*brightness,.05+2.45*brightness,.031+.78*brightness);
    halo.material.opacity=brightness*(.89-.17*skyNight());
    spillMat.opacity=brightness*.52;
    if(d>=0&&lastPower<.62*i+.24&&powerAge<3){
     stand.getWorldPosition(at);poleSound('guide',at.x,at.z,i)
    }
   }
   lastPower=powerAge
  }
 }
 function mast(obj,g,pack,glowMap,stencil){
  const pivot=group(obj,-.957,1.57,0);
  const iron=0x323839,oak=0x614b38,steel=0x556364,green=0x466256;
  const strut=(p,a,b,r,m)=>rod(p,a,b,r,m,7);
  cyl(g,-1.08,.786,0,.163,1.763,oak,.117,12,0,-.16);
  cyl(pivot,0,1.354,0,.119,2.79,oak,.087,13);
  for(const y of [.21,.74,1.19,2.12,2.688])cyl(pivot,0,y,0,.139-y*.012,.064,steel,.135-y*.012,14);
  for(const y of [1.68,2.399]){
   box(pivot,0,y,0,2.064,.136,.161,iron);
   for(const s of [-1,1]){
    strut(pivot,[0,y-.533,0],[s*.764,y,0],.036,steel);
    for(let j=0;j<5;j++)cyl(pivot,s*.87,y+.106+.049*j,0,.106,.042,j%2?green:0x96a295,.08,9);
    strut(pivot,[s*.87,y,0],[s*.87,y+.344,0],.027,iron)
   }
  }
  box(g,-.694,.497,.224,1.2,.966,.685,steel,.066);
  for(let j=0;j<12;j++)box(g,-1.15+.081*j,.511,.598,.033,.784,.163,iron);
  for(let j=0;j<9;j++){
   const x=(j-4)*.022;
   strut(g,[-.964+x,1.54,.026],[-.971+1.21*x,1.693+.15*Math.sin(3.36*j),.037],.016,0xba8e4b);
   strut(pivot,[x,.052,.077],[x*1.32,-.078-.069*Math.cos(12*j),.066],.014,0xbe9c64)
  }
  const cap=group(pivot,0,2.745,0);
  cyl(cap,0,.052,0,.161,.071,iron,.166,12);cyl(cap,0,.31,0,.162,.061,steel,.062,12);
  pack(cap);
  const red=basic(0xaf4f26);
  cyl(cap,0,.171,0,.117,.227,red,.115,14);
  const halo=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:0xff6629,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
  halo.scale.setScalar(2.16);halo.position.set(0,.18,.185);cap.add(halo);
  const sign=group(obj);
  // A single pivot carries the sign. Two short chains fan out to the rim.
  strut(pivot,[0,1.61,.045],[0,1.61,.211],.047,steel);
  for(const x of [-.632,.632])strut(sign,[0,0,0],[x,-.321,0],.017,iron);
  box(sign,0,-.572,0,1.596,.56,.061,iron);pack(sign);
  stencil(sign,0,-.573,.036,1.554,.514,'07   /   KV','#704329');
  pack(pivot);
  // A single dynamic set of tubular lines. Every endpoint attached to the
  // pole is rotated about the same fracture as the beam, not the camera.
  // Each span ends at a ceramic insulator on a separate support. All
  // distances here are in the same local space as the fractured pole.
  for(const s of [-1,1]){
   const x=s*8.97,y=s<0?3.82:3.23,z=-1.28;
   cyl(g,x,(y-6.21)*.5,z,.141,y+6.21,oak,.087,11);
   box(g,x,y-.344,z,1.67,.127,.143,iron);
   for(const d of [-1,1]){
    strut(g,[x,y-.9,z],[x+.684*d,y-.33,z],.031,steel);
    for(let k=0;k<4;k++)cyl(g,x+d*.682,y-.233+.067*k,z,.094,.053,k%2?green:0x9a9d83,.08,10)
   }
   strut(g,[x,y-.35,z],[x,y-2.97,z-1.03],.058,steel);
   tube(g,[[x+.682*s,y,z],[x+1.04*s,y-.678,z],[x+.69*s,y-1.41,z+.016],[x+.75*s,y-1.68,z+.1]],.027,iron,9)
  }
  const stays=[
   [-.87,2.73,-8.288,3.82,-1.28,.89,.029],
   [.87,2.73,8.288,3.23,-1.28,.79,.029],
   [-.87,2.017,-2.05,.17,.21,.53,.024],
   [.87,2.017,1.71,.13,.12,.38,.031],
   [0,1.251,-1.184,1.122,.32,.69,.037]
  ];
  const cableCount=stays.length,segments=21;
  const cables=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6,1,true),mat(0x23292a),cableCount*segments);
  cables.instanceMatrix.setUsage(T.DynamicDrawUsage);cables.frustumCulled=false;obj.add(cables);
  const fixture=V(),node=V(),last=V(),d=V(),up=V(0,1,0),local=V(),tmp=new T.Object3D();
  const debris=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(0x96683d),36);
  debris.instanceMatrix.setUsage(T.DynamicDrawUsage);debris.frustumCulled=false;obj.add(debris);
  const spindrift=new T.InstancedMesh(new T.SphereGeometry(1,4,3),basic(0xcadee3,{transparent:true,depthWrite:false}),126);
  spindrift.instanceMatrix.setUsage(T.DynamicDrawUsage);spindrift.frustumCulled=false;obj.add(spindrift);
  const hash=i=>(Math.sin(771.17*i+317.3)*9519.7%1+1)%1;
  const seed=Array.from({length:spindrift.count},(_,i)=>[hash(i),hash(i+213),hash(i-47),hash(i+73)]);
  function scatter(layer,t,center,wet){
   const span=wet?.98:1.44;
   layer.visible=t>=0&&t<span;
   if(!layer.visible)return;
   let count=0;
   for(let i=0;i<(high?seed.length:84);i++){
    const [a,b,c,k]=seed[i],u=t-.084*k;
    const y=center.y+u*(b*(wet?3.1:4.3)-.32)-4.905*u*u;
    if(y<.066||u<0)continue;
    tmp.position.set(center.x+(a-.5)*(wet?1.82:.164)+u*(a-.63)*(wet?4.2:5.9),y,center.z+(c-.39)*3.06*u);
    tmp.rotation.set(7*u+4.1*a,k*19*u,c*26*u);
    const r=(.47+.53*c)*(1-ease(t,span*.72,span));
    if(wet)tmp.scale.set(.012*r,(.039+.054*b)*r,.012*r);
    else tmp.scale.set(.036*r,(.047+.192*b)*r,.023*r);
    tmp.updateMatrix();layer.setMatrixAt(count++,tmp.matrix);
    if(count===layer.instanceMatrix.count)break
   }
   layer.count=count;layer.instanceMatrix.needsUpdate=true;
   if(wet)layer.material.opacity=.68*(1-.76*skyNight())*(.19+.81*climate.value)
  }
  return (time,old)=>{
   const rocking=.013*Math.sin(3.4*time)+.007*Math.sin(7.53*time+.61);
   const u=age-broken,q=Math.max(0,age-catchAt),sway=Math.exp(-1.23*q);
   const fall=pose(age)+rocking*(.5+gustForce());
   pivot.rotation.z=fall;pivot.updateMatrix();
   const power=(1-ease(age,broken-.16,broken+.14))*(.81+.134*Math.sin(time*2.14));
   red.color.setRGB(.097+power*4.14,.033+power*.81,.009+.156*power);
   halo.material.opacity=.84*power;
   sign.position.set(0,1.61,.18).applyMatrix4(pivot.matrix);
   sign.rotation.set(.139*Math.sin(time*1.716)+sway*.78*Math.sin(q*10.51),
    .12*Math.sin(time)+sway*.36*Math.sin(q*5.41),
    fall*.29+.056*Math.sin(time*1.57)+sway*.57*Math.sin(q*7.64));
   let j=0;
   for(const [x,y,bx,by,bz,drop,r] of stays){
    fixture.set(x,y,0).applyMatrix4(pivot.matrix);last.copy(fixture);
    const len=fixture.distanceTo(local.set(bx,by,bz));
    const sag=bx< -7?drop*(1-.74*ease(len,6.7,9.15)):
     bx>7?drop*(1+.99*ease(8.3-len,0,1.68)):drop*(1+Math.max(0,5.5-len)*.23);
    for(let i=1;i<=segments;i++){
     const s=i/segments,f=4*s*(1-s);
     node.lerpVectors(fixture,local,s);
     node.y-=sag*f;
     node.y+=f*(.044*Math.sin(8*s-3*time)+.34*sway*Math.sin(17*q-8*s)*ease(q,0,.17));
     node.z+=f*(.052+.122*gustForce())*Math.sin(3*s-time*2.6+bx);
     d.subVectors(node,last);
     tmp.position.lerpVectors(node,last,.5);
     tmp.scale.set(r,d.length()+.009,r);tmp.quaternion.setFromUnitVectors(up,d.normalize());
     tmp.updateMatrix();cables.setMatrixAt(j++,tmp.matrix);
     last.copy(node)
    }
   }
   cables.instanceMatrix.needsUpdate=true;
   scatter(debris,u,pivot.position,false);
   scatter(spindrift,age-catchAt,local.set(1.018,3.14,.022),true);
   if(old===age)return;
   for(const [mark,action] of [[2.63,'pull'],[broken,'break'],[catchAt,'taut'],[catchAt+.49,'plate']]){
    if(old<mark&&age>=mark){
     local.set(0,action==='break'?0:2.46,0);
     pivot.localToWorld(local);
     poleSound(action,local.x,local.z)
    }
   }
  }
 }
 function impulse(){
  // Short delay for the pressure wave to reach the shell. A second
  // disturbance arrives when the lines suddenly arrest the fall.
  const q=age-catchAt-.031;
  return q>=0?q:age-broken-.031
 }
 return {allowed,again,connect,faceLine,guideLights,tick,mast,pose,impulse}
})();
