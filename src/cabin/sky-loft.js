// Rooftop 360-degree floor-to-ceiling panoramic glass Sky-Loft (y = 2.60..4.78).
// Shares the real windowPane rain/frost/skyScene renderer and stays within nearCar's hull envelope.
const skyLoft=(()=>{
 const CX=.50,CZ=0,Y0=2.60,H=2.18,W=3.70,D=2.90;
 const root=group(scene),ladderRoot=group(decor),frontWall=group(root),sideWall=group(root);
 const shopWall=group(root);
 root.visible=ladderRoot.visible=false;
 let ready=false,upstairs=false,scopeActive=false;

 // Downstairs brass access ladder rail mounted neatly beside the skylight & rear-right divider pillar
 const railMat=metal(0x9a825a,.66,.34),glowRim=litColor(0xffd896,2.1,.08);
 // Overhead Sky-Loft ceiling hatch trim aligned directly below the upstairs floor hatch (world x = -0.62, z = +0.62)
 box(ladderRoot,-.62,2.356,.62,.76,.024,.76,dark,.008);
 rim(ladderRoot,-.62,2.345,.62,.82,.82,.05,.028,.022,railMat).rotation.x=Q;
 box(ladderRoot,-.62,2.332,.62+.37,.72,.01,.012,glowRim);
 box(ladderRoot,-.62,2.332,.62-.37,.72,.01,.012,glowRim);
 // Compact brass wall rungs mounted flat against the right-side partition pillar (x = 2.89, z = 1.04)
 for(const dz of [-.14,.14])rod(ladderRoot,[2.875,.22,1.04+dz],[2.875,2.22,1.04+dz],.011,railMat);
 for(let y=.38;y<=2.10;y+=.285)rod(ladderRoot,[2.868,y,.90],[2.868,y,1.18],.009,brass);
 batch(ladderRoot);

 // Dedicated upstairs lights (active only when player is in the sky-loft so downstairs stays untouched)
 const loftLamp=new T.PointLight(0xffd39a,0,5.2,1.55);
 loftLamp.position.set(CX,Y0+1.98,CZ);scene.add(loftLamp);
 const stoveLight=new T.PointLight(0xff8238,0,4.8,1.6);
 stoveLight.position.set(CX+1.22,Y0+.48,CZ-.62);scene.add(stoveLight);
 const flameSprites=[];
 const emberMat=basic(0xff6b24);
 let stoveGlowMesh=null,stokeBoost=0;

 const flameTex=canvasMap(96,96,(c)=>{
  const g=c.createRadialGradient(48,60,4,48,50,42);
  g.addColorStop(0,'rgba(255,248,210,1)');
  g.addColorStop(.32,'rgba(255,156,52,.82)');
  g.addColorStop(.72,'rgba(218,62,22,.32)');
  g.addColorStop(1,'rgba(180,30,10,0)');
  c.fillStyle=g;c.fillRect(0,0,96,96)
 });

 function build(){
  if(ready)return;ready=true;
  const shell=group(root),furn=group(root);
  const joinery=tex(0x9f876a,wal,.46,.0025),linen=tex(0xa8977e,lin,.88,.003);
  const castIron=pbrCastIron;
  const lip=metal(0x8a7555,.65,.34);

  // Floor deck & slim base plinth
  for(let i=0;i<16;i++){
   const z=-D*.5+.09+i*(D/16);
   grainBox(shell,0,-.04,z,W+.08,.08,D/16-.004,joinery,.004,0,1.65)
  }
  box(shell,0,-.11,0,W+.14,.09,D+.14,castIron);

  // Helper for full floor-to-ceiling insulated glass wall or skylight
  function glassPane(x,y,z,w,h,angle,roof=false){
   const g=group(x===-W*.5?frontWall:z===D*.5?sideWall:z===-D*.5?shopWall:shell,x,y,z,angle);if(roof)g.rotation.x=Q;
   const r=roof?.095:.11;
   windowPane(g,0,0,0,w+.018,h+.018,r);
   rim(g,0,0,-.014,w+.068,h+.068,r+.024,.048,.044,castIron);
   rim(g,0,0,.022,w+.018,h+.018,r+.008,.022,.02,rubber);
   rim(g,0,0,.038,w+.054,h+.054,r+.016,.014,.01,lip)
  }

  // Four slim corner columns + glowing vertical accent strips
  const hw=W*.5,hd=D*.5;
  for(const sx of [-1,1])for(const sz of [-1,1]){
   grainBox(shell,sx*(hw-.05),H*.5,sz*(hd-.05),.13,H+.06,.13,dark,.022,1,1.1);
   box(shell,sx*(hw-.11),H*.5,sz*(hd-.11),.014,H-.16,.014,glowRim)
  }
  // Low oak sill & top header beams around all 4 sides (leaves 1.88m tall floor-to-ceiling glass!)
  for(const sz of [-1,1]){
   const sill=sz===1?sideWall:shopWall;
   grainBox(sill,0,.09,sz*(hd-.03),W,.18,.11,dark,.012);
   grainBox(sill,0,.185,sz*(hd-.05),W-.14,.032,.14,oak,.008);
   grainBox(shell,0,H-.05,sz*(hd-.03),W,.12,.12,dark,.014);
   box(shell,0,H-.115,sz*(hd-.08),W-.28,.012,.012,glowRim)
  }
  for(const sx of [-1,1]){
   const side=sx<0?frontWall:shell;
   grainBox(side,sx*(hw-.03),.09,0,.11,.18,D,dark,.012);
   grainBox(side,sx*(hw-.05),.185,0,.14,.032,D-.14,oak,.008);
   grainBox(shell,sx*(hw-.03),H-.05,0,.12,.12,D,dark,.014);
   box(shell,sx*(hw-.08),H-.115,0,.012,.012,D-.28,glowRim)
  }
  // 4 full panoramic floor-to-ceiling glass walls
  glassPane(0,1.14,-hd,W-.26,1.86,0);
  glassPane(0,1.14,hd,W-.26,1.86,pi);
  glassPane(-hw,1.14,0,D-.26,1.86,Q);
  glassPane(hw,1.14,0,D-.26,1.86,-Q);

  // Full panoramic dual glass ceiling skylights + slender central oak ridge beam
  grainBox(shell,0,H-.02,0,.11,.10,D-.08,oak,.012);
  box(shell,0,H-.076,0,.02,.012,D-.24,glowRim);
  glassPane(-W*.245,H+.01,0,W*.455,D-.26,0,true);
  glassPane(W*.245,H+.01,0,W*.455,D-.26,0,true);

  // Woven wool rug in the middle of the glass floor
  grainBox(furn,.08,.012,.15,2.15,.022,1.65,linen,.01,2,.4);

  // 1. Stargazing Lounge Daybed (right-back quadrant, facing main panoramic window & sky)
  const bed=group(furn,1.06,0,.58);
  grainBox(bed,0,.16,0,1.22,.22,1.38,wood,.03,0,.85,3);
  grainBox(bed,0,.32,0,1.18,.15,1.34,taupe,.06,2,.45,4);
  roundSeam(bed,0,.34,0,1.15,1.30,.06,pale,.0035,-Q);
  grainBox(bed,.54,.55,0,.14,.56,1.34,leather,.05,0,.42,3);
  grainBox(bed,0,.55,.61,1.18,.56,.14,leather,.05,0,.42,3);
  pillow(bed,.28,.56,.34,.42,.36,.16,pale,-.24,-.48);
  pillow(bed,-.22,.55,.42,.44,.34,.15,sage,-.28,.12);
  blanket(bed,-.14,.41,-.16,.66,.32,.46,plaid);

  // 2. Low round oak tea table + warm mug & brass lantern
  const tbl=group(furn,-.06,0,.18);
  cyl(tbl,0,.02,0,.22,.03,castIron,.24,24);
  cyl(tbl,0,.19,0,.04,.32,bronze,.035,16);
  cyl(tbl,0,.36,0,.34,.04,oak,.35,36);
  ring(tbl,0,.378,0,.338,.006,brass,Q);
  // Warm brass camping lantern on table
  cyl(tbl,.13,.40,-.08,.055,.04,bronze,.058,18);
  cyl(tbl,.13,.48,-.08,.044,.12,glowRim,.044,18);
  cyl(tbl,.13,.55,-.08,.062,.02,bronze,.052,18);
  // Ceramic mug
  cyl(tbl,-.11,.42,.08,.042,.088,mat(0xe3d7c2,{roughness:.32}),.04,20);
  cyl(tbl,-.11,.455,.08,.036,.008,mat(0x522e1b,{roughness:.18}),.036,16);

  // 3. Cast-Iron Glass-Front Wood Stove (front-right corner, door facing straight toward stargazing daybed!)
  const stove=group(furn,1.32,0,-.94,-.20);
  cyl(stove,0,.02,0,.38,.03,pbrSlate,.40,24);
  for(const sx of [-.15,.15])for(const sz of [-.14,.14])cyl(stove,sx,.10,sz,.022,.16,castIron,.018,10);
  box(stove,0,.40,0,.42,.46,.38,castIron,.022,3);
  box(stove,0,.64,0,.46,.04,.42,castIron,.012);
  // Brass-framed glass firebox door cleanly proud of the +0.190 front face (zero z-fighting/clipping)
  rim(stove,0,.41,.201,.28,.25,.020,.020,.016,brass);
  stoveGlowMesh=face(stove,0,.41,.204,.235,.205,.006,emberMat);
  box(stove,.152,.41,.212,.014,.062,.014,brass,.003);
  // Flue chimney rising cleanly to top frame
  cyl(stove,0,1.38,-.04,.055,1.46,castIron,.055,16);
  ring(stove,0,.67,-.04,.068,.012,brass,Q);
  // Stacked firewood cradle cleanly on open left side (away from glass walls)
  box(stove,-.36,.12,.02,.22,.02,.28,castIron,.005);
  for(let k=0;k<4;k++)cyl(stove,-.36+(k%2-.5)*.08,.17+Math.floor(k/2)*.065,.02,.034,.24,wood,.032,10,Q);
  // Animated flame sprites seated cleanly in front of the firebox glass (never intersecting stove walls)
  for(let i=0;i<3;i++){
   const sp=new T.Sprite(new T.SpriteMaterial({map:flameTex,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));
   sp.scale.set(.105+i*.015,.135+i*.015,1);
   root.add(sp);flameSprites.push({sp,dx:(i-1)*.048,ph:i*2.1})
  }

  // 4. Brass Observatory Telescope on Walnut Tripod (front-left corner aimed out over ruins)
  const scope=group(furn,-1.04,0,-.86,scopeYaw);
  for(let k=0;k<3;k++){
   const a=k*tau/3+.4;
   rod(scope,[0,1.22,0],[.34*Math.cos(a),0,.34*Math.sin(a)],.016,wood)
  }
  cyl(scope,0,1.25,0,.048,.07,bronze,.048,14);
  const tubeG=group(scope,0,1.32,0);tubeG.rotation.x=scopePitch;
  cyl(tubeG,0,0,-.07,.042,.76,brass,.052,20,Q);
  cyl(tubeG,0,0,-.46,.056,.09,bronze,.056,20,Q);
  cyl(tubeG,0,0,.35,.022,.14,castIron,.026,14,Q);
  cyl(tubeG,0,.07,-.05,.014,.32,bronze,.014,12,Q);

  // 5. Floor Access Hatch (back-left corner, vertically aligned with the 1F ceiling hatch at world x=-0.62, z=+0.62!)
  const hatch=group(furn,-1.12,.015,.62);
  box(hatch,0,0,0,.78,.025,.78,dark,.008);
  rim(hatch,0,.016,0,.74,.74,.03,.024,.018,railMat).rotation.x=Q;
  box(hatch,0,.02,-.35,.64,.008,.01,glowRim);
  box(hatch,0,.02,.35,.64,.008,.01,glowRim);
  cyl(hatch,.24,.028,0,.032,.012,brass,.032,14);

  batch(shell);batch(furn);batch(frontWall);batch(sideWall);batch(shopWall);
  root.position.set(CX,Y0,CZ);
 }

 const downWalk=[-.52,1.52,.52,0,-.12,65];
 const upWalk=[CX-.62,Y0+1.48,CZ+.46,-.28,-.08,68];
 const seatView=[CX+1.02,Y0+1.06,CZ+.52,.36,.08,68];
 // Place the optical camera just past the objective, still inside the glass.
 // The eyepiece is an opaque part of the batched brass model.
 const scopeYaw=-.12,scopePitch=.035,reach=.535*Math.cos(scopePitch);
 const scopeView=[CX-1.04-reach*Math.sin(scopeYaw),Y0+1.32+.535*Math.sin(scopePitch),
  CZ-.86-reach*Math.cos(scopeYaw),scopeYaw,scopePitch,24];

 function enabled(){
  return rigHas(activeRig(),'skyloft')&&!S.travel
 }
 function goWinter(){
  if(!winterRoom.enabled||inMotion||flight.active||S.travel)return;
  if(terminal)closeModal();if(hiddenUI())silent(false);
  scopeActive=false;
  teleport('walk',()=>msg('冬储舱　·　对准柜架按 E 查看库存　·　5 回一楼',3400),winterRoom.entry)
 }
 function goUp(){
  if(!enabled()||inMotion||flight.active||S.travel)return;
  if(!ready)build();
  if(terminal)closeModal();if(hiddenUI())silent(false);
  scopeActive=false;
  teleport('walk',()=>{msg(snowBay.enabled?'星空舱　·　身后通往听雪舱，穿过门框按 Z 布置　·　5 回一楼':'已登上车顶 360° 落地玻璃星空舱 · WASD 走动，按 5 回到一楼',4200)},upWalk)
 }
 function goDown(){
  if(inMotion||flight.active||S.travel)return;
  if(terminal)closeModal();if(hiddenUI())silent(false);
  scopeActive=false;
  teleport('walk',()=>{msg('已回到一楼车厢。',2400)},downWalk)
 }
 function toggleFloor(){
  if(upstairs)return goDown();
  if(enabled())return goUp();
  if(winterRoom.enabled)return goWinter();
  msg('按 2 进入工坊，可单独安装二层冬储舱或星空舱。',3400)
 }
 function walk(x,z){
  if(!upstairs)return false;
  const loft=enabled(),winter=winterRoom.enabled;
  if((pos.x<-1.35?!winter:!loft)){upstairs=false;scopeActive=false;place(downWalk);ui();return true}
  // While walking, collision runs before the furniture update. On removal
  // do not clamp a former window position into the middle of the daybed.
  if(!snowBay.enabled&&pos.z>1.13){place(upWalk);ui();return true}
  if(!craftBay.enabled&&pos.z< -1.13){place(upWalk);ui();return true}
  if(loft&&craftBay.walk(x,z))return true;
  if(loft&&snowBay.walk(x,z))return true;
  if(winter&&winterRoom.walk(x,z,loft))return true;
  const lx=clamp(x-CX,-W*.5+.32,W*.5-.32),lz=clamp(z-CZ,-D*.5+.32,D*.5-.32);
  let wx=CX+lx,wz=CZ+lz;
  // Soft collision around the stargazing daybed & wood stove
  const boxes=[[CX+.38,CX+1.78,CZ-.16,CZ+1.34],[CX+.88,CX+1.76,CZ-1.36,CZ-.52]];
  for(const b of boxes){
   const qx=clamp(wx,b[0],b[1]),qz=clamp(wz,b[2],b[3]);
   const a=wx-qx,c=wz-qz,d=Math.hypot(a,c);
   if(d<.22&&d>1e-5){wx+=a*(.22/d-1);wz+=c*(.22/d-1)}
  }
  // Keep clear of the tea table and tripod even when walking backwards.
  // Slide along the round edge without pushing through a wall or the daybed.
  const table=wz>=CZ-.35;
  const cx=CX+(table?-.06:-1.04),cz=CZ+(table?.18:-.86),radius=table?.53:.51;
  const ax=wx-cx,az=wz-cz,d=Math.hypot(ax,az);
  if(d<radius){
   if(d<1e-5)return true;
   wx=cx+ax*radius/d;wz=cz+az*radius/d;
   if(table&&wx>CX+.16&&wz>CZ-.16)return true
  }
  wx=clamp(wx,CX-W*.5+.32,CX+W*.5-.32);
  wz=clamp(wz,CZ-D*.5+.32,CZ+D*.5-.32);
  if(Math.hypot(wx-cx,wz-cz)<radius-1e-6)return true;
  pos.x=wx;pos.z=wz;
  pos.y=Y0+1.48;
  return true
 }
 function leaveSeat(){
  scopeActive=false;
  teleport('walk',null,player==='loftScope'?
   [CX-1.04,Y0+1.48,CZ-.24,.22,-.06,68]:
   [CX+.08,Y0+1.48,CZ+.84,-.24,-.06,68])
 }

 const downHatchBox=new T.Box3().setFromCenterAndSize(V(-.62,2.32,.62),V(.92,.22,.92));
 const downLadderBox=new T.Box3().setFromCenterAndSize(V(2.87,1.22,1.04),V(.22,2.05,.38));
 const upHatchBox=new T.Box3().setFromCenterAndSize(V(CX-1.12,Y0+.06,CZ+.62),V(.86,.26,.86));
 const upBedBox=new T.Box3().setFromCenterAndSize(V(CX+1.06,Y0+.42,CZ+.58),V(1.28,.76,1.42));
 const upScopeBox=new T.Box3().setFromCenterAndSize(V(CX-1.04,Y0+.95,CZ-.86),V(.68,1.55,.88));
 const upStoveBox=new T.Box3().setFromCenterAndSize(V(CX+1.26,Y0+.42,CZ-.88),V(.62,.74,.58));
 const cross=V();
 function hit(r){
  const item=pickUpstairs(r);
  if(!item||!upstairs||!winterRoom.enabled||!enabled()||!r.direction.x)return item;
  // The shelf, tripod and chair can be nearer than the ray limit while
  // hidden behind the solid part of the shared partition.
  const t=(-1.35-r.origin.x)/r.direction.x;
  if(t>0&&t<item.t){
   const z=r.origin.z+r.direction.z*t,y=r.origin.y+r.direction.y*t;
   if(z<.076||z>1.155||y<2.612||y>4.612)return null
  }
  return item
 }
 function pickUpstairs(r){
  if(upstairs&&craftBay.inside)return craftBay.hit(r);
  if(upstairs&&snowBay.inside)return snowBay.hit(r);
  const drawer=upstairs&&player==='walk'?snowBay.winterHit(r):null;
  if(upstairs&&winterSeat.enabled){
   const table=winterSeat.hit(r);
   if(player==='winterSeat'||table&&(!drawer||table.t<=drawer.t))return table
  }
  if(player!=='walk'&&player!=='loftSeat')return null;
  const pantryHit=player==='walk'&&winterRoom.enabled?winterRoom.hit(r,upstairs):null;
  if(drawer&&(!pantryHit||drawer.t<pantryHit.t))return drawer;
  if(!enabled())return pantryHit;
  const tests=player==='loftSeat'?[
   ['stove',upStoveBox,'往壁炉添一块柴']
  ]:upstairs?[
   ['down',upHatchBox,'回到一楼车厢'],
   ['bed',upBedBox,'躺进观星软榻'],
   ['scope',upScopeBox,'用黄铜望远镜眺望'],
   ['stove',upStoveBox,'往壁炉添一块柴']
  ]:[
   ['up',downHatchBox,'登上车顶 360° 玻璃舱'],
   ['up',downLadderBox,'登上车顶 360° 玻璃舱']
  ];
  let best=pantryHit;
  for(const [id,box,name] of tests){
   if(!r.intersectBox(box,cross))continue;
   const t=cross.distanceTo(r.origin);
   if(t<.05||t>3.1||(best&&t>=best.t))continue;
   best={kind:'skyloft:'+id,t,name}
  }
  return best
 }
 function use(id){
  if(inMotion||terminal)return;
  if(id==='bench'||id==='rack')return craftBay.use(id);
  if(id==='arrange'||id==='rocker'||id==='rock'||id==='cabinet')return snowBay.use(id);
  if(id==='dine')return winterSeat.sit();
  if(id==='lamp'||id==='tray')return diningEditor.open(id);
  if(id==='meal')return winterSeat.meal();
  if(id==='winter')return goWinter();
  if(id==='down')return goDown();
  if(id==='stock'&&winterRoom.enabled)return winterRoom.inspect();
  if(!enabled())return;
  if(id==='up')return goUp();
  if(id==='stove'){
   stokeBoost=1;cue('stoke');
   if(cabinRest('stove')){
    msg('往铸铁炉里添了块松木柴，炉火噼啪旺了起来，精力 +5。',3600)
   }else{
    msg('往铸铁炉里添了块松木柴，炉火噼啪旺了起来。',3400)
   }
   return
  }
  if(id==='bed'){
   destinations.loftSeat=seatView;exits.loftSeat=[CX+.08,CZ+.48,-.24];names.loftSeat='观星软榻';
   teleport('loftSeat',()=>msg('半躺在 360° 玻璃穹舱里 · 对准炉门按 E 可添柴，按 C 起身',3800),seatView);return
  }
  if(id==='scope'){
   scopeActive=true;
   destinations.loftScope=scopeView;exits.loftScope=[CX-.55,CZ-.22,.22];names.loftScope='黄铜望远镜';
   teleport('loftScope',()=>msg('黄铜望远镜聚焦观测 · 拖动细看远景废墟与信号弹，按 C 离开',4200),scopeView)
  }
 }

 const moodHex=[0xffcf88,0xff8e4a,0x7cb4ee,0xb6de8c];
 animators.push((t,dt)=>{
  const on=enabled(),winter=winterRoom.enabled;
  if(on&&!ready)build();
  frontWall.visible=!winter;
  sideWall.visible=!snowBay.enabled;
  shopWall.visible=!craftBay.enabled;
  craftBay.step(upstairs,dt);
  snowBay.step(upstairs,upWalk,dt);
  // The tray has to settle before placing the shared cup for this frame.
  living.updateCup(dt);
  winterRoom.step(winter,on,upstairs);
  winterSeat.step(upstairs);
  if(!inMotion&&upstairs&&winter&&player==='winterSeat'&&!winterSeat.enabled){
   player='walk';place(winterRoom.entry);ui()
  }
  root.visible=on;
  ladderRoot.visible=on;
  if(upstairs&&!inMotion&&(pos.x<-1.35?!winter:!on)){
   upstairs=false;scopeActive=false;player='walk';place(downWalk);ui()
  }
  if(typeof wiperBase!=='undefined')wiperBase.visible=!upstairs;
  if(!on&&!winter){loftLamp.intensity=stoveLight.intensity=0;return}
  stokeBoost=Math.max(0,stokeBoost-(dt||.016)*.14);
  const r=activeRig()||rigRestore();
  const dimMul=[1,.68,.38][r.dim||0]||1;
  loftLamp.color.setHex(moodHex[r.mood||0]||moodHex[0]);
  // The player stays put during a transfer. Light the room shown by the
  // preview camera, without moving the walk position or the saved layout.
  const preview=bayDrawer.destination;
  const x=preview?preview[0]/100:pos.x,z=preview?preview[1]/100:pos.z;
  const inStores=upstairs&&winter&&x<-1.35;
  const slide=pantryLook==='winter'?1:winter?(on?T.MathUtils.smoothstep(-x,.77,1.945):1):0;
  const bay=upstairs&&!inStores&&snowBay.enabled?T.MathUtils.smoothstep(z,.68,2.08):0;
  const shop=upstairs&&!inStores&&craftBay.enabled?T.MathUtils.smoothstep(-z,.8,1.92):0;
  loftLamp.position.set(lerp(CX,-3.51,slide)+.108*bay,Y0+1.98,2.76*bay-2.74*shop);
  loftLamp.intensity=pantryLook==='winter'?2.65:upstairs?(lerp(1.35,2.7,slide)+(1.57+.73*nightFade)*bay+2.36*shop)*Math.max(.35,level)*dimMul:0;
  // Share the loft's local light between the two rooms. Avoid another
  // permanent point light and another shader variant on lower-end devices.
  if(inStores&&winterSeat.enabled){
   stoveLight.position.copy(winterSeat.bulb);stoveLight.color.setHex(0xffbd75);
   stoveLight.intensity=.26*level*dimMul
  }else{
   stoveLight.position.set(CX+1.22,Y0+.48,CZ-.62);stoveLight.color.setHex(0xff8238);
   stoveLight.intensity=0
  }
  if(!on)return;
  const flick=.82+.18*Math.sin(t*14.3)+.11*Math.cos(t*23.7);
  const boost=1+stokeBoost*.55;
  if(upstairs&&!inStores)stoveLight.intensity=2.2*flick*boost*(1-.65*(bay+shop));
  emberMat.color.setHex(0xff6b24).multiplyScalar((.9+.35*flick)*boost);
  for(let i=0;i<flameSprites.length;i++){
   const f=flameSprites[i];
   f.sp.visible=upstairs;
   if(!upstairs)continue;
   const lx=f.dx+.012*Math.sin(t*8+f.ph);
   f.sp.position.set(1.276+lx*.980,.41+.022*Math.sin(t*13+f.ph),-.722+lx*.199);
   f.sp.scale.set((.105+i*.014)*boost,(.135+i*.015)*boost,1);
   f.sp.material.opacity=Math.min(1,(.65+.25*Math.sin(t*16+f.ph))*boost)
  }
 });

 return {
  goUp,goDown,goWinter,toggleFloor,walk,hit,use,leaveSeat,
  clearWorkshop(){clear();player='walk';place(upWalk);ui()},
  syncFloor(y){upstairs=y>2.6&&(enabled()||winterRoom.enabled);if(!upstairs)scopeActive=false},
  resetDown(){upstairs=false;scopeActive=false},
  get active(){return upstairs},
  get enabled(){return enabled()}
 }
})();
