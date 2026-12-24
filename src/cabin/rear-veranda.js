// Rear Cantilevered 270-degree Panoramic Glass Study & Veranda (x = 5.60..8.06, z = -1.56..+1.74)
// plus Bedroom Overhead Panoramic Glass Skylight Coffer with motorized starlight shade.
const rearVeranda=(()=>{
 const X0=5.60,D=2.46,ZMIN=-1.56,ZMAX=1.74,W=ZMAX-ZMIN,CZ=(ZMIN+ZMAX)*.5,H=2.36;
 const root=group(scene),skylightRoot=group(scene);
 root.visible=skylightRoot.visible=false;
 let built=false,skyBuilt=false,vinylPlaying=false,trialShade=false,trialRig=null,shadeAmt=0,wasInside=false;
 let coffeeBoost=0;

 // Dedicated veranda warm lighting (only lit when veranda is equipped)
 const verandaLamp=new T.PointLight(0xffcf8c,0,5.2,1.6);
 verandaLamp.position.set(X0+1.25,2.08,CZ+.12);scene.add(verandaLamp);
 const deskLampLight=new T.PointLight(0xffb86a,0,3.2,1.75);
 deskLampLight.position.set(X0+1.82,1.18,-.58);scene.add(deskLampLight);
 const bedSkyGlow=new T.PointLight(0xd9e8fa,0,3.4,1.65);
 bedSkyGlow.position.set(4.35,2.16,-.77);scene.add(bedSkyGlow);

 const accentMat=basic(0xffd292);
 const skyTrimMat=basic(0xffd496);
 let vinylDisc=null,tonearm=null,shadePanel=null;
 const coffeeBoxes=[],vinylBox=new T.Box3();
 let coffeeSteam=null;

 function buildVeranda(){
  if(built)return;built=true;
  const shell=group(root),furn=group(root);
  const joinery=tex(0xa48d72,wal,.46,.0025);
  const linen=tex(0x9e8b74,lin,.90,.003);
  const castIron=pbrCastIron;
  const lip=metal(0x8c7758,.66,.34);

  // Cantilevered deck flooring (planked walnut + dark steel under-frame)
  for(let i=0;i<14;i++){
   const x=.09+i*(D/14);
   grainBox(shell,x,-.04,CZ,D/14-.004,.08,W+.08,joinery,.004,0,1.65)
  }
  box(shell,D*.5,-.115,CZ,D+.14,.10,W+.14,castIron);
  // Subtle structural steel cantilever ribs along the exterior floor underside
  for(const z of [ZMIN+.22,CZ,ZMAX-.22])box(shell,D*.5,-.175,z,D+.04,.045,.07,castIron,.005);

  // Brass-framed open pass-through threshold into bedroom right aisle (z = 0.92..1.72)
  const doorG=group(shell,0,0,1.32);
  box(doorG,0,.012,0,.18,.024,.84,castIron,.004);
  for(const sz of [-.40,.40]){
   box(doorG,0,1.10,sz,.14,2.20,.042,castIron,.006);
   box(doorG,.075,1.10,sz,.014,2.14,.014,brass)
  }
  box(doorG,0,2.20,0,.15,.055,.86,castIron,.006);
  box(doorG,.076,2.17,0,.012,.012,.76,accentMat);

  // Solid insulated back-bulkhead behind the bed wall (z = ZMIN..0.92 at x = 0)
  const solidW=.92-ZMIN;
  grainBox(shell,.04,1.18,ZMIN+solidW*.5,.09,2.36,solidW,wood,.006,1);
  // Warm walnut wainscoting shelves on the bulkhead behind the armchair
  const shelfY=1.28,board=.034;
  for(const sy of [shelfY,1.68]){
   grainBox(shell,.16,sy,-.42,.22,board,1.34,oak,.008);
   box(shell,.26,sy-.02,-.42,.01,.01,1.26,accentMat);
   rod(shell,[.25,sy+.045,-1.04],[.25,sy+.045,.20],.005,brass);
   for(const z of [-1.04,.20])cyl(shell,.25,sy+.031,z,.006,.03,brass)
  }
  // The row runs along -Z. Keep the spines facing into the study (+X)
  // and fit the depth between the panelling and the brass rail.
  const row=group(furn,.153,shelfY+board/2,-.33,Q);
  row.scale.z=.76;
  books(row,0,0,0,9,.82);
  const volumes=new T.Box3().setFromObject(row,true);
  for(const side of [-1,1]){
   const edge=(side<0?volumes.min.z:volumes.max.z)+side*.004;
   box(furn,.167,volumes.min.y+.067,edge,.106,.134,.007,bronze,.003);
   box(furn,.167,volumes.min.y+.003,edge+side*.016,.106,.006,.038,bronze,.002)
  }
  pot(furn,.18,1.70,-.08,.62);
  for(let k=0;k<3;k++)tin(furn,.17,1.70,-.84+k*.18,.15+.03*k,.054,[0x6e5942,0x495b50,0x856a46][k]);

  // Panoramic floor-to-ceiling glass helper (shares real windowPane refraction/rain/frost shader)
  function glassWall(x,y,z,w,h,ry,roof=false){
   const g=group(shell,x,y,z,ry);if(roof)g.rotation.x=Q;
   const r=roof?.095:.115;
   windowPane(g,0,0,0,w+.018,h+.018,r);
   rim(g,0,0,-.016,w+.068,h+.068,r+.024,.05,.046,castIron);
   rim(g,0,0,.022,w+.018,h+.018,r+.008,.024,.022,rubber);
   rim(g,0,0,.039,w+.056,h+.056,r+.016,.014,.01,lip)
  }

  // Corner steel-and-walnut mullions + warm recessed light strips
  for(const sx of [D-.04]){
   for(const sz of [ZMIN+.05,ZMAX-.05]){
    grainBox(shell,sx,H*.5,sz,.13,H+.06,.13,dark,.02,1,1.1);
    box(shell,sx-.06,H*.5,sz+(sz<0?.06:-.06),.014,H-.20,.014,accentMat)
   }
  }
  for(const sz of [ZMIN+.05,ZMAX-.05]){
   grainBox(shell,.06,H*.5,sz,.12,H+.06,.12,dark,.018,1,1.1)
  }
  // Low walnut sills & header beams around the 3 panoramic glazed walls (leaves 1.98m tall glass!)
  grainBox(shell,D-.03,.11,CZ,.11,.22,W,dark,.012);
  grainBox(shell,D-.06,.225,CZ,.15,.034,W-.14,oak,.008);
  grainBox(shell,D-.03,H-.05,CZ,.12,.12,W,dark,.014);
  box(shell,D-.085,H-.118,CZ,.012,.012,W-.26,accentMat);
  for(const sz of [ZMIN+.03,ZMAX-.03]){
   grainBox(shell,D*.5,.11,sz,D,.22,.11,dark,.012);
   grainBox(shell,D*.5,.225,sz,D-.14,.034,.15,oak,.008);
   grainBox(shell,D*.5,H-.05,sz,D,.12,.12,dark,.014);
   box(shell,D*.5,H-.118,sz+(sz<0?.06:-.06),D-.26,.012,.012,accentMat)
  }

  // 270-degree floor-to-ceiling panoramic glass walls: Rear (x=D), Left (z=ZMIN), Right (z=ZMAX)
  glassWall(D,1.22,CZ,W-.26,1.94,-Q);
  glassWall(D*.5,1.22,ZMIN,D-.26,1.94,0);
  glassWall(D*.5,1.22,ZMAX,D-.26,1.94,pi);

  // Dual overhead panoramic glass skylights + central ridge beam
  grainBox(shell,D*.5,H-.02,CZ,D-.10,.10,.11,oak,.012);
  box(shell,D*.5,H-.076,CZ,D-.24,.012,.02,accentMat);
  glassWall(D*.5,H+.01,CZ-W*.245,D-.26,W*.455,0,true);
  glassWall(D*.5,H+.01,CZ+W*.245,D-.26,W*.455,0,true);

  // Woven wool area rug
  grainBox(furn,D*.52,.012,CZ-.08,1.56,.022,2.18,linen,.01,2,.42);

  // 1. Suspended Cantilevered Oak Writing & Pour-Over Study Desk (facing rear panoramic window x = D)
  const desk=group(furn,D-.44,0,.22,-Q);
  grainBox(desk,0,.74,0,1.62,.052,.56,oak,.012,0,1.2);
  box(desk,0,.712,.275,1.56,.008,.008,brass);
  for(const sx of [-.72,.72]){
   box(desk,sx,.36,0,.042,.72,.48,castIron,.008);
   box(desk,sx,.02,0,.07,.035,.52,brass,.005)
  }
  // Open leather-bound travel sketch journal + fountain pen
  const pad=group(desk,-.08,.772,.04,.08);
  box(pad,0,0,0,.34,.014,.24,leather,.004);
  box(pad,-.08,.009,0,.15,.006,.215,ivory,.002);
  box(pad,.08,.009,0,.15,.006,.215,ivory,.002);
  cyl(pad,.19,.011,.02,.0055,.15,brass,.0055,10,Q);
  // Warm green-glass brass banker's lamp on desk
  const bLamp=group(desk,-.58,.768,-.12,.32);
  cyl(bLamp,0,.012,0,.075,.024,brass,.07,20);
  rod(bLamp,[0,.02,0],[0,.28,-.02],.01,brass);
  box(bLamp,0,.29,.02,.21,.075,.11,mat(0x2d5e49,{roughness:.24,metalness:.14}),.018);
  box(bLamp,0,.255,.02,.18,.012,.075,accentMat);

  // 2. Pour-Over Coffee Carafe & Goose-Neck Kettle (right side of desk, interactive!)
  const brewG=group(desk,.52,.768,-.04);
  // Glass carafe + dark coffee base + V60 copper dripper
  const carafe=group(brewG),kettle=group(brewG);
  lathe(carafe,0,0,0,[[0,.001],[.058,.001],[.064,.025],[.052,.095],[.038,.125],[.042,.135]],mat(0x3a2419,{roughness:.16,metalness:.12}),24);
  const dripper=lathe(carafe,0,.128,0,[[.022,0],[.056,.078],[.052,.082],[.018,.004]],brass,22);
  // Ceramic cup beside carafe
  const cup=mug(brewG,-.16,0,.09,.95,ivory);
  // Black goose-neck pour-over kettle
  lathe(kettle,.18,0,-.06,[[0,.001],[.062,.001],[.058,.085],[.044,.13],[0,.132]],castIron,22);
  tube(kettle,[[.13,.025,-.06],[.08,.045,-.05],[.065,.115,-.04],[.05,.14,-.04]],.006,castIron,10);

  // 3. Vintage Walnut Vinyl Record Player (left-rear low console at z = +1.08, x = D - 0.50)
  const credenza=group(furn,D-.62,0,1.22,pi);
  grainBox(credenza,0,.38,0,.78,.48,.42,wood,.02,0,1.1);
  for(const sx of [-.32,.32])for(const sz of [-.15,.15])cyl(credenza,sx,.07,sz,.018,.14,castIron,.014,10);
  // Record sleeves tucked in lower cubby
  for(let k=0;k<7;k++)box(credenza,-.28+k*.032,.32,.01,.014,.30,.32,[0x6b4434,0x495b55,0x9e8259,0x3c4347,0x7c6148][k%5],.002);
  // Turntable plinth on top
  const turntable=group(credenza);
  grainBox(turntable,0,.645,0,.44,.055,.36,oak,.008);
  cyl(turntable,-.04,.678,0,.142,.012,nickel,.142,32);

  // 4. Cantilevered Window Reading Armchair (rear-left panoramic corner, facing out over ruins!)
  const chair=group(furn,D-.92,0,-.98,.52);
  grainBox(chair,0,.22,0,.84,.22,.82,dark,.03,0,.9,3);
  grainBox(chair,0,.39,.02,.80,.16,.78,taupe,.06,2,.45,4);
  roundSeam(chair,0,.41,.02,.78,.74,.055,pale,.0035,-Q);
  grainBox(chair,0,.74,-.32,.80,.62,.16,sage,.07,0,.44,4).rotation.x=-.14;
  for(const sx of [-.38,.38])grainBox(chair,sx,.54,.02,.12,.36,.76,leather,.045,0,.42,3);
  pillow(chair,.16,.68,-.18,.38,.34,.14,pale,-.24,-.26);
  blanket(chair,-.18,.48,.16,.44,.26,.34,plaid);
  // Ottoman footstool
  const foot=group(furn,D-1.56,0,-.70,.42);
  grainBox(foot,0,.18,0,.52,.14,.42,dark,.02);
  grainBox(foot,0,.29,0,.50,.12,.40,taupe,.05,2,.45,3);

  // Capture the rotated desk props while they still have their meshes.
  // batch() bakes them in veranda space before the room moves behind the bed.
  furn.updateWorldMatrix(true,true);
  for(const part of [cup,carafe,kettle]){
   coffeeBoxes.push(new T.Box3().setFromObject(part,true).expandByScalar(.018))
  }
  vinylBox.setFromObject(turntable,true).expandByVector(V(.035,.06,.025));
  const filterBounds=new T.Box3().setFromObject(dripper,true);
  coffeeSteam=plume.clone();
  coffeeSteam.material=vapourMat.clone();
  coffeeSteam.material.uniforms={...vapourMat.uniforms,heat:{value:0}};
  filterBounds.getCenter(coffeeSteam.position);
  coffeeSteam.position.y=filterBounds.max.y;
  vfx.add(coffeeSteam);

  batch(shell);batch(furn);

  // Dynamic rotating 12" Vinyl LP & pivoting brass tonearm (outside batch so it spins smoothly!)
  vinylDisc=group(root,D-.58,.688,1.22);
  cyl(vinylDisc,0,0,0,.136,.004,ebony,.136,32);
  cyl(vinylDisc,0,.003,0,.044,.003,mat(0xc97b42,{roughness:.45}),.044,24);
  cyl(vinylDisc,0,.006,0,.006,.008,brass,.006,12);
  box(vinylDisc,.08,.004,0,.05,.001,.003,brass);
  tonearm=group(root,D-.80,.705,1.08);
  cyl(tonearm,0,0,0,.022,.024,brass,.022,14);
  rod(tonearm,[0,.012,0],[.14,.012,.14],.0035,brass);

  root.position.set(X0,0,0);
  root.localToWorld(coffeeSteam.position);
  for(const bounds of [...coffeeBoxes,vinylBox])bounds.applyMatrix4(root.matrixWorld);
 }

 function buildSkylight(){
  if(skyBuilt)return;skyBuilt=true;
  const g=group(skylightRoot,4.35,2.338,-.77);
  const SW=1.88,SD=1.64;
  // Architectural recessed bronze-and-oak coffer framing the overhead panoramic glass
  rim(g,0,.005,0,SW+.14,SD+.14,.14,.085,.06,dark).rotation.x=Q;
  rim(g,0,-.018,0,SW+.05,SD+.05,.10,.035,.028,pbrCastIron).rotation.x=Q;
  rim(g,0,-.032,0,SW+.015,SD+.015,.08,.018,.014,brass).rotation.x=Q;
  // Warm perimeter cove LED strips (sync live to rig.mood & rig.dim)
  for(const sz of [-SD*.49,SD*.49])box(g,0,-.022,sz,SW-.10,.01,.014,skyTrimMat);
  for(const sx of [-SW*.49,SW*.49])box(g,sx,-.022,0,.014,.01,SD-.10,skyTrimMat);
  // Slim central brass glazing mullion
  box(g,0,-.016,0,.022,.018,SD-.04,pbrCastIron);
  // Real downward-facing windowPane sampling skyScene (falling snow, rain rivulets, aurora, clouds!)
  const paneG=group(g,0,.004,0);
  paneG.rotation.x=Q;
  windowPane(paneG,0,0,0,SW-.02,SD-.02,.09);
  batch(g);

  // Motorized acoustic linen starlight blackout shade (slides smoothly along X over the skylight)
  shadePanel=group(skylightRoot,4.35-SW*.5,2.316,-.77);
  grainBox(shadePanel,SW*.5,0,0,SW-.01,.014,SD-.02,taupe,.004,0,.45);
  box(shadePanel,SW-.02,-.008,0,.028,.018,SD-.02,brass,.003);
  shadePanel.scale.x=.001;shadePanel.visible=false;
 }

 const enabled=()=>rigHas(activeRig(),'rearveranda')&&!S.travel;
 const skyEnabled=()=>rigHas(activeRig(),'bedskylight')&&!S.travel;
 const inside=()=>player==='verandaSeat'||(player==='walk'&&pos.x>5.45&&enabled());

 const entryView=[X0+.58,1.52,1.22,-1.35,-.10,66];
 const backView=[4.62,1.52,1.25,Q,-.14,65];
 const seatView=[X0+D-.90,1.08,-.94,-1.18,-.06,68];

 function goIn(){
  if(!enabled()||inMotion||flight.active||S.travel)return;
  if(!built)buildVeranda();
  if(terminal)closeModal();if(hiddenUI())silent(false);
  if(typeof skyLoft!=='undefined'&&skyLoft.active)skyLoft.resetDown();
  teleport('walk',()=>msg('已步入车尾 270° 落地玻璃书房阳台 · 可冲手冲咖啡、放黑胶或坐下观雪（按 6 返回主舱）',4600),entryView)
 }
 function goOut(){
  if(inMotion||flight.active||S.travel)return;
  if(terminal)closeModal();if(hiddenUI())silent(false);
  teleport('walk',()=>msg('已回到主车厢。',2400),backView)
 }
 function toggleVisit(){
  if(!enabled())return msg('请先在改装工坊（按 2）安装「车尾悬挑落地玻璃书房阳台」。',3400);
  if(inside())goOut();else goIn()
 }
 function leaveSeat(){
  teleport('walk',null,[X0+D-1.26,1.52,-.22,-1.32,-.08,66])
 }
 function shadeDown(){
  if(rigPreview)return trialRig===rigPreview?trialShade:S.skyShade;
  return bedView()?.shade??S.skyShade
 }
 function toggleShade(){
  if(!skyEnabled())return;
  const closed=!shadeDown();
  if(rigPreview){trialRig=rigPreview;trialShade=closed}
  else if(bedView()){bedLook.preset.shade=closed}
  else{
   S.skyShade=closed;
   if(!storedTrip&&!fieldTrial&&!saveRoad()){
    S.skyShade=!closed;return msg('未能保存，天窗帘仍在原处。')
   }
  }
  cue('clothTrack');
  msg(closed?'已拉合卧室全景天窗遮光帘。':'已打开卧室全景玻璃天窗，可仰望窗外风雪与夜空。',3200)
 }

 // Walkable collision seamlessly bridging main cabin right aisle (z = 0.96..1.66) into cantilevered veranda (x = 5.60..7.82)
 function walk(x,z){
  if(!enabled()){
   if(pos.x>5.2){place(backView);return true}
   return false
  }
  const r=.222;
  // Trigger takeover when player is inside veranda OR stepping through the rear doorway corridor
  const inDoorZ=z>=1.02&&z<=1.62;
  if(pos.x<=4.88&&(x<=4.88||!inDoorZ))return false;
  if(pos.x<=5.72&&x<4.88){pos.x=x;pos.z=clamp(z,1.02,1.62);return true}
  // Passing through threshold (x = 4.88..5.86): constrain Z to doorway opening
  if(x<5.86){
   if(pos.x>=5.86&&!inDoorZ){x=5.86}
   else{
    pos.x=clamp(x,4.78,5.88);
    pos.z=clamp(z,1.08,1.56);
    return true
   }
  }
  // Inside cantilevered glass veranda floor
  let wx=clamp(x,X0+.28,X0+D-.32);
  let wz=clamp(z,ZMIN+.30,ZMAX-.30);
  // Collide softly against writing desk, vinyl credenza, and reading armchair
  const boxes=[
   [X0+D-.78,X0+D, -.62,1.06],
   [X0+D-1.08,X0+D-.18, .96,ZMAX],
   [X0+D-1.40,X0+D-.42, ZMIN,-.52]
  ];
  for(const b of boxes){
   const qx=clamp(wx,b[0],b[1]),qz=clamp(wz,b[2],b[3]);
   const a=wx-qx,c=wz-qz,d=Math.hypot(a,c);
   if(d<r&&d>1e-5){wx+=a*(r/d-1);wz+=c*(r/d-1)}
  }
  pos.x=clamp(wx,X0+.28,X0+D-.32);
  pos.z=clamp(wz,ZMIN+.30,ZMAX-.30);
  return true
 }

 const chairBox=new T.Box3().setFromCenterAndSize(V(X0+D-.92,.55,-.98),V(.95,.95,.95));
 const skyBox=new T.Box3().setFromCenterAndSize(V(4.35,2.30,-.77),V(1.92,.22,1.68));
 const cross=V();
 function hit(r){
  let best=null;
  const test=(id,box,name,maxD=2.8)=>{
   if(!r.intersectBox(box,cross))return;
   const t=cross.distanceTo(r.origin);
   if(t<.05||t>maxD||(best&&t>=best.t))return;
   best={kind:'veranda:'+id,t,name}
  };
  if(skyEnabled()&&(player==='bed'||player==='walk')){
   test('shade',skyBox,shadeDown()?'打开卧室星空天窗':'拉合卧室天窗遮光帘',3.4)
  }
  if(enabled()&&player==='walk'&&pos.x>5.15){
   test('chair',chairBox,'坐进悬挑窗景扶手椅');
   for(const bounds of coffeeBoxes)test('coffee',bounds,'手冲一杯热黑咖啡');
   test('vinyl',vinylBox,vinylPlaying?'暂停黑胶唱机':'落针播放黑胶唱片')
  }
  if(enabled()&&player==='verandaSeat'){
   for(const bounds of coffeeBoxes)test('coffee',bounds,'轻啜窗边手冲咖啡',2.4)
  }
  return best
 }
 function use(id){
  if(inMotion||terminal)return;
  if(id==='shade')return toggleShade();
  if(!enabled())return;
  if(id==='chair'){
   destinations.verandaSeat=seatView;exits.verandaSeat=[X0+D-1.26,-.22,-1.32];names.verandaSeat='车尾悬挑书房椅';
   teleport('verandaSeat',()=>msg('坐在车尾 270° 悬挑玻璃书房 · 按 K 留影，按 H 观景，按 C 起身',4200),seatView);return
  }
  if(id==='coffee'){
   coffeeBoost=1;cue('cupPour',coffeeSteam.position);
   if(cabinRest('coffee')){
    msg('现磨手冲咖啡热气腾腾，精力 +6。站在落地窗前看雪真舒服。',3800)
   }else{
    msg('续了一杯滚烫的手冲黑咖啡，满屋都是烘焙豆香。',3200)
   }
   return
  }
  if(id==='vinyl'){
   vinylPlaying=!vinylPlaying;
   cue(vinylPlaying?'vinylOn':'latch');
   if(vinylPlaying&&muted)soundToggle();
   msg(vinylPlaying?'黑胶唱针落下，温暖的沙沙声与低频旋律在玻璃房里弥漫。':'已抬起唱针，黑胶唱机停了下来。',3400)
  }
 }

 const moodHex=[0xffcf88,0xff8e4a,0x7cb4ee,0xb6de8c];
 const tmp=new T.Color();
 animators.push((t,dt)=>{
  const on=enabled(),skyOn=skyEnabled();
  if(on&&!built)buildVeranda();
  if(skyOn&&!skyBuilt)buildSkylight();
  root.visible=on;
  if(typeof rearDoorCover!=='undefined')rearDoorCover.visible=!on;
  skylightRoot.visible=skyOn;
  if(typeof bedCeilingLamp!=='undefined')bedCeilingLamp.visible=!skyOn;
  if(!on&&inside()){
   if(player==='verandaSeat')player='walk';
   place(backView)
  }
  const nowIn=inside();
  if(nowIn!==wasInside){wasInside=nowIn;if(typeof ui==='function')ui()}
  const r=bedView()||activeRig()||rigRestore();
  const dimMul=[1,.68,.38][r.dim||0]||1;
  tmp.setHex(moodHex[r.mood||0]||moodHex[0]);

  if(on&&built){
   const glow=Math.max(.26,level)*dimMul;
   verandaLamp.color.copy(tmp);verandaLamp.intensity=1.28*glow;
   deskLampLight.color.copy(tmp);deskLampLight.intensity=.85*glow;
   accentMat.color.copy(tmp).multiplyScalar(glow*1.25);
   if(vinylDisc&&vinylPlaying)vinylDisc.rotation.y-=dt*2.4;
   if(tonearm)tonearm.rotation.y=lerp(tonearm.rotation.y,vinylPlaying?-.26:.08,1-Math.exp(-dt*6));
   coffeeBoost=Math.max(0,coffeeBoost-dt*.08);
   coffeeSteam.visible=inside()||pos.x>4.2;
   coffeeSteam.material.uniforms.heat.value=.94+.85*coffeeBoost;
  }else{
   verandaLamp.intensity=deskLampLight.intensity=0;
   if(coffeeSteam)coffeeSteam.visible=false
  }

  if(skyOn&&skyBuilt){
   const targetShade=shadeDown()?1:0;
   if(shadeAmt!==targetShade){
    shadeAmt=clamp(shadeAmt+(targetShade?dt:-dt)*1.25,0,1);
    if(shadePanel){
     shadePanel.visible=shadeAmt>.004;
     shadePanel.scale.x=Math.max(.001,shadeAmt)
    }
   }
   const glow=Math.max(.25,level)*dimMul;
   skyTrimMat.color.copy(tmp).multiplyScalar(glow*1.15);
   const skyOpen=1-shadeAmt;
   bedSkyGlow.intensity=(.22+.65*(1-horizon.night.value))*skyOpen*(windowBlinds()?.2:1)
  }else{
   bedSkyGlow.intensity=0
  }
 });

 return {
  goIn,goOut,toggleVisit,walk,hit,use,leaveSeat,toggleShade,
  get active(){return inside()},
  get enabled(){return enabled()},
  get skyEnabled(){return skyEnabled()},
  get lining(){return skyEnabled()?shadeAmt:0},
  get vinyl(){return enabled()&&vinylPlaying}
 }
})();
