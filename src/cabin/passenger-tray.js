// All placement, picking and sound positions share the tray's local frame.
// Build on first visit so the unused seat adds no draw calls to a new trip.
const passengerTray=(()=>{
 const mount=group(decor,-4.619,.912,-.804,Q);
 const cupPoint=mount.localToWorld(V(.153,.034,.007));
 const contact=V(),meterBox=new T.Box3(),cupBox=new T.Box3();
 const heatLamp=basic(0xf2af67);
 // When seated, the desk is behind us. Reuse its bounce light for the
 // recessed amber strip on the underside of the tray.
 const lampHome=coveSpill.position.clone(),lampReach=coveSpill.distance;
 let borrowed=false,owner=null;
 let built=false,dial,panel,turn=0,temperature=23,previous='',shadow;
 mount.visible=false;
 function build(){
  const frame=new T.Group();
  // Two rails tucked under the lip of the dashboard support a walnut shelf.
  for(const x of [-.242,.242]){
   box(frame,x,-.027,-.062,.033,.065,.018,bronze,.004);
   box(frame,x,-.005,.012,.028,.014,.179,bronze,.003);
   rod(frame,[x,-.052,-.05],[x,-.012,.058],.005,iron)
  }
  grainBox(frame,0,.009,0,.664,.027,.25,wood,.012,0,.72,4);
  grainBox(frame,0,.019,0,.653,.012,.239,oak,.005,0,.72,3);
  box(frame,0,.007,.125,.626,.002,.0015,brass);
  box(frame,0,-.004,.116,.464,.005,.007,bronze,.002);
  box(frame,0,-.005,.120,.443,.002,.002,heatLamp);
  roundSeam(frame,0,.0252,0,.63,.217,.018,bronze,.0013,-Q);
  for(const x of [-.297,.297]){
   for(const z of [-.067,.067])cyl(frame,x,.037,z,.005,.025,bronze);
   rod(frame,[x,.049,-.067],[x,.049,.067],.005,brass)
  }
  // A sunk leather cup pad with a rolled brass edge and saddle stitching.
  const pad=group(frame,.153,.025,.007);
  cyl(pad,0,.003,0,.096,.006,bronze,.096,64);
  cyl(pad,0,.006,0,.092,.005,seat,.092,72);
  goldBand(pad,0,.008,0,.093,.0017,brass);
  for(let i=0;i<72;i++){
   const a=tau*i/72;
   box(pad,.085*Math.sin(a),.00865,.085*Math.cos(a),.0045,.00045,.00063,stitch).rotation.y=a
  }
  // Cast enamel housing. The display and knurled control face the eye point.
  const base=group(frame,-.135,.071,.009);
  base.rotation.x=-.955;
  const glaze=mat(0x293b34,{roughness:.31,metalness:.26});
  box(base,0,0,-.017,.246,.103,.046,glaze,.014,3);
  rim(base,0,0,.006,.232,.089,.008,.0016,.0015,bronze);
  box(base,-.046,0,.006,.128,.071,.009,ebony,.004);
  panel=canvasMap(512,256,()=>{});
  face(base,-.046,0,.011,.119,.06,.006,basic(0xffffff,{map:panel}));
  const x=.067;
  cyl(base,x,0,.011,.037,.013,bronze,.037,56,Q);
  cyl(base,x,0,.016,.034,.009,rubber,.034,56,Q);
  const cap=new T.Group();
  cyl(cap,0,0,.008,.031,.019,brass,.03,64,Q);
  cyl(cap,0,0,.018,.025,.003,glaze,.025,56,Q);
  for(let i=0;i<48;i++){
   const a=tau*i/48;
   cyl(cap,.0304*Math.sin(a),.0304*Math.cos(a),.008,.00086,.015,bronze,.00086,6,Q)
  }
  box(cap,0,.018,.02,.0024,.012,.0009,heatLamp,.0004);
  cyl(base,.023,0,.008,.0024,.004,heatLamp,.0024,16,Q);
  frame.updateWorldMatrix(true,true);
  meterBox.setFromObject(base,true).applyMatrix4(mount.matrixWorld).expandByScalar(.012);
  cupBox.setFromCenterAndSize(cupPoint.clone().add(V(0,.072,-.015)),V(.146,.156,.194));
  batch(frame);batch(cap);mount.add(frame);
  const bezel=group(mount);bezel.position.copy(base.position);bezel.rotation.copy(base.rotation);
  cap.position.set(x,0,.019);bezel.add(cap);dial=cap;
  shadow=surface(mount,.153,.034,.007,.185,.185,basic(0x130b05,{map:steamTex,transparent:true,depthWrite:false,opacity:.87}),0,-Q);
  built=true
 }
 function display(deg,hours,installed){
  const state=installed?hours?'剩余 '+hours+' 小时':'待机':'试装';
  const label=deg+state;
  if(label===previous)return;
  previous=label;
  const c=panel.image.getContext('2d'),ink=hours?'#ffcf89':'#e3d9bb';
  c.fillStyle='#101714';c.fillRect(0,0,512,256);
  c.fillStyle=ink;c.textBaseline='middle';c.textAlign='left';
  c.font='500 123px Georgia';c.fillText(deg+'°',35,106);
  c.strokeStyle='#8a8269';c.lineWidth=2;c.beginPath();c.moveTo(246,44);c.lineTo(246,171);c.stroke();
  c.font='36px "Microsoft YaHei", sans-serif';c.fillText('羊毛盖毯',282,76);
  c.font='31px "Microsoft YaHei", sans-serif';c.fillText(state,282,137,205);
  for(let i=0;i<30;i++){
   c.fillStyle=i<Math.round((deg-23)*2)?ink:'#494c42';
   c.fillRect(36+i*15,205,10,9)
  }
  panel.needsUpdate=true
 }
 function update(seated,dt){
  const show=seated||!!S.warmSeat;
  if(borrowed&&(!seated||terminal||!seatHours())){
   coveSpill.position.copy(lampHome);coveSpill.distance=lampReach;borrowed=false
  }
  if(!show&&!built)return;
  if(show&&!built)build();
  if(show!==mount.visible){mount.visible=show;renderer.shadowMap.needsUpdate=true}
  if(!show)return;
  const hours=seatHours(),on=hours>0;
  if(owner!==S){owner=S;temperature=on?38:23;turn=on?1:0}
  shadow.visible=seated&&!living.busy;
  turn=lerp(turn,on?1:0,1-Math.exp(-dt*11));
  temperature=lerp(temperature,on?38:23,1-Math.exp(-dt*(on?1.16:.77)));
  if(seated&&!terminal&&on){
   borrowed=true;
   coveSpill.position.set(-4.472,.944,-.804);coveSpill.distance=.72;
   coveSpill.intensity=.089*turn;coveSpill.color.setHex(0xffb366)
  }
  dial.rotation.z=1.12-turn*2.24;
  heatLamp.color.setRGB(.15+turn*2.8,.09+turn*1.16,.03+turn*.26);
  display(Math.round(temperature),hours,!!S.warmSeat)
 }
 function hit(ray){
  if(!built||!mount.visible||!S.warmSeat||S.travel||living.busy)return null;
  if(ray.intersectBox(cupBox,contact))return {kind:'tea',t:contact.distanceTo(ray.origin)};
  if(ray.intersectBox(meterBox,contact))return {kind:'seatHeat',name:seatHours()?'盖毯还暖 '+seatHours()+' 小时':'暖 2 小时 · 1 车电',t:contact.distanceTo(ray.origin)};
  return null
 }
 return {cupPoint,hit,update}
})();
