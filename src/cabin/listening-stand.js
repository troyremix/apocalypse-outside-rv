// The charging dock slides under the same two devices. Keep the stand and
// case separate from its batched hardware so a worn pair can leave the desk.
const listeningStand=(()=>{
 const root=group(scene,-1.267,top,-1.12,.105);
 const rail=new T.Group(),phones=new T.Group(),pod=new T.Group(),lid=new T.Group(),pair=new T.Group();
 const china=mat(0xddd8c7,{roughness:.33}),velvet=mat(0x282829,{roughness:.9});
 const olive=metal(0x59645b,.38,.44),led=basic(0xc48d59);
 const local=new T.Ray(),up=V(0,1,0),hit=V();
 const headset=new T.Box3().setFromCenterAndSize(V(-.18,.123,.042),V(.172,.242,.109));
 const buds=new T.Box3().setFromCenterAndSize(V(-.045,.036,.075),V(.078,.074,.048));
 let built=false,oldDock=null,podLight=null;
 function build(){
  // Counterweight, lined cradle and slip rings on the telescopic stem.
  const cushion=leather.clone();
  cushion.color.setHex(0x776b68);cushion.roughness=.78;
  cyl(rail,0,.004,0,.051,.008,rubber,.051,48);
  cyl(rail,0,.008,0,.05,.004,brass,.049,48);
  cyl(rail,0,.012,0,.049,.005,olive,.047,48);
  cyl(rail,0,.11,0,.006,.197,bronze);
  for(const y of [.019,.176,.2])cyl(rail,0,y,0,.009,.008,brass);
  box(rail,0,.206,0,.069,.009,.029,bronze,.004,3);
  grainBox(rail,0,.213,0,.072,.01,.031,leather,.004,0,.18,3);
  const seal=canvasMap(384,384,(c,w,h)=>{
   c.fillStyle='#262d29';c.fillRect(0,0,w,h);
   c.translate(192,192);
   for(let k=0;k<36;k++){
    c.strokeStyle=k%6?'#575245':'#907e58';c.lineWidth=k%6?1.7:3;
    c.beginPath();c.arc(0,0,87+k*3.2,0,tau);c.stroke()
   }
   c.strokeStyle='#dfc290';c.lineWidth=7;c.lineCap='round';
   for(const [i,len] of [11,23,45,21,36,16,8].entries()){
    const x=i*17-51;c.beginPath();c.moveTo(x,-len);c.lineTo(x,len);c.stroke()
   }
  });
  for(const s of [-1,1]){
   const cup=group(phones,s*.059,.087,0,s*(Q-.11));cup.rotation.order='YXZ';cup.rotation.z=-s*.08;
   box(cup,0,0,0,.082,.101,.027,olive,.013,5);
   roundSeam(cup,0,0,.013,.067,.086,.026,brass,.00069);
   cyl(cup,0,0,.0138,.031,.003,bronze,.03,64,Q);
   nameplate(cup,0,0,.0154,.057,.057,seal,.028);
   ring(cup,0,0,.0157,.0287,.00072,brass);
   for(let i=-1;i<=1;i++)cyl(cup,i*.004,-.036,.0138,.001,.0011,rubber,.001,10,Q);
   // Hollow padded oval, backed by acoustic cloth.
   box(cup,0,0,-.014,.068,.081,.008,velvet,.004,3);
   const pad=mesh(cup,new T.TorusGeometry(1,.325,13,44),cushion,0,0,-.023);
   pad.scale.set(.031,.038,.034);
   const welt=ring(cup,0,0,-.019,.039,.00082,slate);welt.scale.y=1.234;
   for(const edge of [-1,1]){
    cyl(cup,edge*.041,0,0,.004,.005,brass,.004,20,0,Q);
    tube(cup,[[edge*.043,0,0],[edge*.043,.027,0],[edge*.031,.051,0],[0,.058,0]],.0026,nickel,13)
   }
   cyl(phones,s*.063,.153,0,.0043,.02,bronze);
   const arc=[[.064,.148],[.071,.176],[.064,.2],[.04,.22],[0,.227]];
   tube(phones,arc.map(([x,y])=>[s*x,y,0]),.0095,leather,22);
   for(const d of [-1,1])tube(phones,arc.map(([x,y])=>[s*x,y+.001,d*.009]),.00118,brass,18);
   if(s>0){
    cyl(cup,.022,.051,.004,.005,.006,brass,.005,28);
    cyl(cup,.022,.054,.004,.0036,.0009,olive);
    box(cup,-.018,.05,.004,.013,.002,.004,rubber,.001)
   }
  }
  // The case sits between the two stops on the USB tray. The lid pivot
  // is along the back edge and opens clear of the tablet slot.
  box(pod,0,.016,0,.061,.032,.025,china,.009,5);
  box(pod,0,.0316,0,.059,.002,.024,bronze,.001);
  box(pod,0,.0324,0,.055,.002,.022,olive,.001);
  cyl(pod,0,.02,.0128,.00124,.0006,led,.00124,16,Q);
  box(pod,0,.029,-.0124,.036,.008,.002,brass,.001);
  cyl(pod,0,.033,-.0125,.0016,.036,bronze,.0016,18,0,Q);
  for(const s of [-1,1]){
   cyl(lid,.013*s,0,0,.00183,.007,brass,.00183,18,0,Q);
   box(lid,.013*s,.0032,.001,.007,.006,.003,brass,.0007)
  }
  box(lid,0,.008,.0125,.061,.016,.025,china,.0079,6);
  const lining=canvasMap(512,176,(c,w,h)=>{
   c.fillStyle='#c9c2ad';c.fillRect(0,0,w,h);
   for(const [x,label] of [[121,'L'],[391,'R']]){
    const shade=c.createRadialGradient(x,57,4,x,82,75);
    shade.addColorStop(0,'#867a61');shade.addColorStop(.83,'#ada48d');shade.addColorStop(1,'#d6cfbd');
    c.fillStyle=shade;c.beginPath();c.arc(x,h/2,75,0,tau);c.fill();
    c.fillStyle='#60533d';c.font='500 28px sans-serif';c.textAlign='center';c.fillText(label,x,97)
   }
   c.strokeStyle='#705e47';c.lineWidth=6;c.lineCap='round';
   for(const [i,len] of [9,16,30,13,23,10,5].entries()){
    const x=256+(i-3)*11;c.beginPath();c.moveTo(x,88-len);c.lineTo(x,88+len);c.stroke()
   }
  });
  nameplate(lid,0,-.0002,.0125,.05,.017,lining,.007).rotation.x=Q;
  for(const s of [-1,1]){
   const bud=group(pair,.014*s,.034,0,s*.18);
   ball(bud,0,0,0,.012,.003,.009,velvet);
   ball(bud,0,.004,0,.009,.0085,.0075,china);
   ball(bud,-s*.008,.003,.001,.0048,.005,.005,rubber);
   cyl(bud,.003*s,.007,.0065,.003,.002,brass,.003,22,Q);
   cyl(bud,.003*s,.007,.0077,.0023,.0006,olive,.0023,22,Q);
   ring(bud,.003*s,.007,.008,.00156,.0001,brass,0,0,tau,16);
   cyl(bud,-.002*s,.01,.005,.00054,.0005,velvet,.00054,12,.62)
  }
  for(const part of [rail,phones,pod,lid,pair])batch(part);
  root.add(rail,phones,pod);pod.add(pair,lid);
  rail.position.set(-.18,0,.042);lid.position.set(0,.033,-.0125);
  built=true
 }
 function place(dock){
  if(!built)build();
  if(oldDock===dock)return;
  oldDock=dock;
  root.position.y=top+(dock?.019:0);
  pod.position.set(-.045,dock?.004:0,.075);
  renderer.shadowMap.needsUpdate=true
 }
 function pick(ray){
  if(!root.visible||!built)return;
  local.copy(ray);local.origin.sub(root.position).applyAxisAngle(up,-root.rotation.y);
  local.direction.applyAxisAngle(up,-root.rotation.y);
  let id;
  if(local.intersectBox(headset,hit))id='max';
  else if(local.intersectBox(buds,hit))id='buds';
  if(!id)return;
  const t=hit.distanceTo(local.origin);
  if(t<2.45)return {kind:'listen:'+id,name:usbDevices[id].name+' · 试听',t}
 }
 animators.push((t,dt)=>{
  const panel=earphones.previewing;
  root.visible=panel||pos.y<2.5;
  if(!root.visible)return;
  place(!!S.usb.hub);
  const wearing=earphones.wearing,show=panel||wearing!=='max';
  if(phones.visible!==show){phones.visible=show;renderer.shadowMap.needsUpdate=true}
  const open=panel&&earphones.device==='buds';
  lid.rotation.x=lerp(lid.rotation.x,open?-1.74:0,1-Math.exp(-dt*13));
  pair.visible=lid.rotation.x<-.5;
  pair.position.y=-.014*(1-T.MathUtils.smoothstep(-lid.rotation.x,.5,1.18));
  phones.position.set(-.18,0,.042);
  if(podLight&&S.usb.hub)led.color.copy(podLight.color);
  else led.color.setHex(wearing==='buds'?0xedd7a7:S.usb.battery.buds?0x92d9bc:0x7c3927)
 });
 return {pick,set port(light){podLight=light}}
})();
