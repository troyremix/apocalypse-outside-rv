// A manually tended cargo line outside the panoramic window.
const floatLine=(()=>{
 const light={value:new T.Vector4()},wake={value:new T.Vector4()},wash={value:new T.Vector4()};
 const target=new T.Box3(),contact=V(),smooth=T.MathUtils.smoothstep;
 let shown=false,owner=null,clock=0,throwAge=0,winchAge=0,lastStep=0;
 function pick(r){
  if(!shown||S.event?.kind!=='flood'||S.blinds||S.travel||flight.active||r.direction.z>=-.06)return null;
  if(!r.intersectBox(target,contact))return null;
  const t=r.origin.distanceTo(contact),s=(-1.79-r.origin.z)/r.direction.z;
  if(s<0||s>=t)return null;
  contact.copy(r.origin).addScaledVector(r.direction,s);
  if(contact.x< -1.54||contact.x>2.58||contact.y<.829||contact.y>2.22)return null;
  const n=S.event.haul||0;
  return {kind:['floatCast','floatReel','floatDone'][n],name:['放出浮索','收索到车边','处理洪峰'][n],t}
 }
 // The side window catches a line from either guide. Keep the original
 // framing in the three hubs, including the settled lantern close-up.
 function watch(){
  if(!S.detour||S.event?.kind!=='flood'||windowBlinds()||inMotion)return;
  if(terminal)closeModal();if(hiddenUI())silent(false);
  const tip=lay().aim[0]<0?2.68:-2.68;
  const x=-.026,z=-1.281,dx=tip-x,dz=-3.564-z;
  teleport('desk',null,[x,1.388,z,Math.atan2(-dx,-dz),Math.atan2(-.212,Math.hypot(dx,dz)),53])
 }
 function view(){
  if(!hasFloatLamp(here())||inMotion)return;
  closeModal();if(hiddenUI())silent(false);
  teleport('desk',null,[-.124,1.188,-.343,-.54,.213,51])
 }
 // Mirror the surface displacement in hazards.js. Sample all four sides
 // of the hull instead of rotating around an arbitrary sine curve.
 function height(x,z,t,tide,gust,center,burst){
  const m=.089*Math.sin(x*2.29+t*2.78+z*.795)+.061*Math.sin(z*3.18-t*2.49+x*.61)
    +.019*Math.cos(x*6.83+z*4.55+t*6.37)+.036*Math.sin(1.613*x-1.418*z+t*3.094);
  const breaker=burst*Math.exp(-.895*(x-center)**2-1.14*(z+1.896)**2)*(.948+.076*Math.sin(13*x+t*8.3));
  return (.23+.64*tide+.226*gust)*m+.504*breaker
 }
 // A caged Fresnel lamp. The same brass cage is taken off the case and
 // hung inside the coach. Batch in local space before parenting the frame.
 const amberGlass=canvasMap(128,128,(ctx,w,h)=>{
  for(let j=0;j<h;j++){
   const u=(j+.5)/h,v=Math.abs(2*u-1),groove=(u*6)%1;
   const b=(.98-.43*v*v)*(.75+.25*Math.cos(6.28*groove));
   ctx.fillStyle='rgb('+Math.round(255*b)+','+Math.round(248*b)+','+Math.round(226*b)+')';
   ctx.fillRect(0,j,w,1)
  }
  for(let x of [2,46,73,100]){ctx.fillStyle='#fff4cf65';ctx.fillRect(x,2,2,121)}
 });
 function lampBody(parent,glowMap,inside){
  const body=group(parent),frame=new T.Group();
  const dark=inside?mat(0x4d3828,{metalness:.59,roughness:.36}):0x332d25;
  const rim=inside?mat(0xc19554,{metalness:.71,roughness:.329}):0x97643b;
  cyl(frame,0,-.079,0,.073,.035,dark,.063,24);
  cyl(frame,0,.069,0,.071,.039,dark,.039,24);
  for(const y of [-.091,-.061,.055,.074])ring(frame,0,y,0,y>.06?.052:.064,.0045,rim,Q,0,tau,21);
  for(let i=0;i<6;i++){
   const x=.062*Math.sin(tau*i/6),z=.062*Math.cos(tau*i/6);
   rod(frame,[x,-.078,z],[x,.063,z],.0035,dark,6)
  }
  ring(frame,0,.103,0,.023,.005,rim,0,0,tau,16);
  const lens=basic(0xffcd7b,{map:amberGlass});
  cyl(frame,0,-.004,0,.053,.119,lens,.053,24);
  for(let i=-2;i<=2;i++)ring(frame,0,i*.019-.004,0,.053,.00176,rim,Q,0,tau,21);
  batch(frame);body.add(frame);
  const halo=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:0xffac53,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  halo.scale.setScalar(inside?.344:1.24);halo.position.set(0,0,.086);
  // Only actual metal and glass should be included in the AO depth pass.
  if(inside){vfx.add(halo);halo.visible=false;halo.renderOrder=4}
  else body.add(halo);
  return {body,halo,shine(f){
   if(inside)body.localToWorld(halo.position.set(0,0,.068));
   lens.color.setRGB(.128+5.46*f,.057+2.67*f,.023+.81*f);halo.material.opacity=f*(inside?.64:.91)
  }}
 }
 function collection(glowMap){
  const rack=group(decor),set=[];
  rack.visible=false;
  for(let i=0;i<3;i++){
   const bracket=group(rack,.527+i*.164,2.212,-1.575);
   const drop=[.617,.752,.543][i],wire=group(bracket);
   const lamp=lampBody(wire,glowMap,true);
   lamp.body.scale.setScalar(.792);
   lamp.body.position.y=-drop;
   const braid=new T.Group();
   cyl(braid,0,-.018,0,.017,.036,0x63452b,.023,12);
   cyl(braid,0,-(drop-.08)*.5,0,.0032,drop-.08,0x795934,.0032,7);
   for(let j=0;j<3;j++)cyl(braid,0,-drop+.104+.008*j,0,.006,.005,0xc49b5b,.006,7);
   batch(braid);wire.add(braid);
   set.push({bracket,wire,lamp})
  }
  animators.push(t=>{
   let count=0;
   for(const [i,{bracket,wire,lamp}] of set.entries()){
    lamp.halo.visible=bracket.visible=hasFloatLamp(S.places[i]);
    if(!bracket.visible)continue;
    count++;
    const move=$('steady').checked?0:.005+.008*horizon.tide.value+.012*paneStrike.strength;
    wire.rotation.z=move*Math.sin((3.86+.12*i)*t+i);
    wire.rotation.x=move*.52*Math.cos(2.1*t+i);
    lamp.shine(.016+level*(.53+.044*Math.sin(2.76*t+i)))
   }
   rack.visible=!!count
  })
 }
 function install(root,pack,glowMap,stencil){
  collection(glowMap);
  const raft=group(root),boxParts=group(raft);
  const rubber=0x302f29,paint=0xa44821,chrome=0x9c917a,web=0xd3c39a;
  box(boxParts,0,.025,0,.953,.465,.639,paint,.061,3);
  box(boxParts,0,.171,0,.962,.034,.653,rubber,.015);
  box(boxParts,0,.23,0,.969,.092,.655,0xbd5523,.031,2);
  for(const side of [-1,1]){
   const x=side*.329;
   for(let i=-1;i<=1;i++)box(boxParts,x*.39*i,.279,.12*side,.094,.019,.164,paint,.009);
   for(const edge of [-1,1]){
    const z=edge*.328;
    box(boxParts,side*.434,.008,z,.073,.454,.034,rubber,.012);
    box(boxParts,x,.021,z,.09,.474,.027,web,.009);
    box(boxParts,x,.171,z*1.064,.084,.112,.032,rubber,.012);
    box(boxParts,x,.175,z*1.116,.051,.067,.021,chrome,.006);
    for(let j=0;j<3;j++)box(boxParts,x,.155+j*.013,z*1.152,.039,.005,.006,rubber);
    box(boxParts,side*.434,.242,z,.106,.078,.045,rubber,.014);
    for(let j=0;j<2;j++)cyl(boxParts,side*.434,.224+j*.034,z*1.073,.007,.014,chrome,.006,8,Q)
   }
   box(boxParts,x,.285,0,.087,.023,.661,web,.006);
   box(boxParts,.486*side,.106,0,.044,.089,.259,rubber,.013);
   box(boxParts,.512*side,.106,0,.018,.047,.197,chrome,.007);
   rod(boxParts,[side*.106,.241,.343],[side*.106,.288,.41],.017,rubber)
  }
  rod(boxParts,[-.108,.288,.41],[.108,.288,.41],.021,rubber);
  ring(boxParts,0,.278,.408,.036,.01,chrome,0,Q,tau,18);
  pack(boxParts,.17);
  stencil(raft,0,.064,.324,.398,.142,'K     /     07','#27322e','#f9edcb');
  const beacon=lampBody(raft,glowMap,false);
  beacon.body.position.set(-.218,.38,.059);
  const floatGlow=V(),pin=V(),A=V(-.676,1.091,-1.993),P=V(),prev=V(),delta=V(),up=V(0,1,0),m=new T.Object3D();
  const tether=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,7,1,true),mat(0xa48750),32);
  tether.instanceMatrix.setUsage(T.DynamicDrawUsage);tether.frustumCulled=false;root.add(tether);
  const hook=group(root);
  ring(hook,0,0,0,.045,.014,0xdc8a37,Q,0,tau,18);
  cyl(hook,0,0,0,.026,.105,0x674b31,.021,11);pack(hook);
  // The line feeds over a swivelling drum bolted below the glass. The
  // bearing is in coach space, even though the debris layer rides the swell.
  const mount=group(root),foot=group(mount),swivel=group(mount),spool=group(swivel,0,-.066,.014);
  const bronze=0xb57d3e,iron=0x404340;
  box(foot,0,-.353,.138,.319,.116,.074,iron,.011);
  box(foot,0,-.324,.055,.221,.056,.173,rubber,.007);
  for(const j of [-1,1]){
   rod(foot,[j*.083,-.398,.114],[j*.083,-.304,-.035],.016,iron,9);
   cyl(foot,j*.13,-.347,.099,.019,.027,chrome,.019,6,Q)
  }
  cyl(foot,0,-.242,0,.059,.136,iron,.053,16);
  for(const y of [-.294,-.211,-.179])cyl(foot,0,y,0,.083,.016,y===-.211?bronze:rubber,.081,21);
  pack(foot);
  cyl(swivel,0,-.156,0,.087,.031,iron,.086,22);
  box(swivel,0,-.141,.014,.207,.022,.128,iron,.006);
  for(const j of [-1,1]){
   box(swivel,j*.094,-.091,.014,.016,.106,.092,iron,.008);
   cyl(swivel,j*.098,-.066,.014,.032,.037,bronze,.032,15,0,Q);
   cyl(swivel,j*.122,-.066,.014,.017,.022,chrome,.017,7,0,Q);
   cyl(spool,j*.071,0,0,.081,.012,iron,.081,22,0,Q);
   ring(spool,j*.077,0,0,.069,.007,bronze,0,Q,tau,22);
   for(let k=0;k<5;k++){
    const a=tau*k/5;
    cyl(spool,j*.077,.051*Math.cos(a),.051*Math.sin(a),.008,.007,rubber,.008,8,0,Q)
   }
  }
  cyl(spool,0,0,0,.053,.132,0x605241,.053,24,0,Q);
  for(let j=-4;j<=4;j++)ring(spool,j*.014,0,0,.058,.008,j%3?0xb59461:0x907149,0,Q,tau,28);
  pack(swivel);pack(spool);
  function guide(tip,cast,reel){
   mount.position.copy(A);
   swivel.rotation.y=Math.atan2(A.x-tip.x,A.z-tip.z);
   spool.rotation.x=21.52*reel-37.19*cast
  }
  function tow(t,level,cast,reel){
   mount.visible=hook.visible=tether.visible=cast>0;
   if(!hook.visible)return;
   A.y=1.091-level;prev.copy(A);
   pin.set(0,.3,.408).applyQuaternion(raft.quaternion).add(raft.position);
   guide(pin,cast,reel);
   for(let i=0;i<tether.count;i++){
    const u=cast*(i+1)/tether.count,v=4*u*(1-u);
    P.lerpVectors(A,pin,u);
    P.y+=v*((1-cast)*1.41-(.177-.148*reel));
    P.z+=v*.041*(1-reel)*Math.cos(t*4.516+u*4);
    delta.subVectors(P,prev);m.position.lerpVectors(P,prev,.5);
    m.scale.set(.013,delta.length()+.002,.013);m.quaternion.setFromUnitVectors(up,delta.normalize());
    m.updateMatrix();tether.setMatrixAt(i,m.matrix);prev.copy(P)
   }
   tether.instanceMatrix.needsUpdate=true;hook.position.copy(P);hook.rotation.z=.58*Math.cos(t*3.9)
  }
  const course={x:0,z:0};
  return (live,t,dt,sea,gust,center,impact,bank)=>{
   if(!live){
    owner=null;shown=false;light.value.set(0,0,0,0);wake.value.set(0,0,0,0);wash.value.set(0,0,0,0);return
   }
   const n=S.event.haul||0,enter=owner!==S.event;
   if(enter){
    owner=S.event;clock=n?6:0;throwAge=n?1:0;winchAge=n===2?4:0;lastStep=n
   }
   if(!inMotion&&!document.hidden){
    clock+=dt;
    if(n)throwAge=Math.min(1,throwAge+dt/.85);
    if(n===2&&throwAge>=1)winchAge=Math.min(4,winchAge+dt)
   }
   const drift=1-smooth(clock,.12,4.68),reel=smooth(winchAge,0,3.24);
   dayPlanMod.roadside.lifeline(course,bank,t,drift,reel);
   const {x,z}=course;
   A.x=bank?bank*.676:-.676;
   const sample=(a,b)=>height(x+a,z+b,t,horizon.tide.value,gust,center,impact);
   const l=sample(-.38,0),r=sample(.38,0),f=sample(0,.283),b=sample(0,-.283);
   raft.position.set(x,.046+(l+r+f+b)*.25,z);
   raft.rotation.set(Math.atan2(b-f,.566)*.72,.174*Math.sin(t*.812)-.17+.221*reel,Math.atan2(r-l,.76)*.81,'YXZ');
   const pulse=.31+.69*smooth(Math.cos(clock*3.34),-.65,.93);
   const glow=lerp(pulse,.84,reel);
   beacon.shine(glow);
   floatGlow.copy(beacon.body.position).applyQuaternion(raft.quaternion).add(raft.position);
   light.value.set(floatGlow.x,floatGlow.y+sea,floatGlow.z,glow);
   wake.value.set(x,z,raft.rotation.y,.48+.52*Math.sin(pi*reel));
   wash.value.set(center,impact,x,glow);
   tow(t,sea,smooth(throwAge,0,1),reel);
   if(n!==lastStep&&!inMotion){
    if(n===1||n===2&&throwAge>=1){
     floatSound(n,x,z,A);lastStep=n
    }
   }
   shown=sea>.62;
   target.min.set(x-.568,sea+raft.position.y-.22,z-.432);
   target.max.set(x+.568,sea+raft.position.y+.515,z+.432)
  }
 }
 return {install,light,wake,wash,view,watch,pick,height}
})();
