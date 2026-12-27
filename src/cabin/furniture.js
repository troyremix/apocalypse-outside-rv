// Furniture uses separate static batches, one per purchase. Quantities and animation
// are projected from the live save so loading a different save is also reversible.
let entryBrace,wideMonitor;
const decoratePick=(()=>{
 const installed=new Map(),hotspots=[],materials=new Map();
 const item=id=>{if(!installed.has(id))installed.set(id,group(scene));return installed.get(id)};
 function hit(kind,x,y,z,w,h,d,range=2.66,show=null,action=kind){
  const bounds=new T.Box3().setFromCenterAndSize(V(x,y,z),V(w,h,d)).expandByScalar(touch?.026:.004);
  hotspots.push({kind,bounds,range,show,action})
 }
 function swap(old){
  const n=group(scene);n.attach(old);batch(n);return n
 }
 function collectTextile(root){
  root.traverse(a=>{
   const m=a.material;if(!m?.map||materials.has(m))return;
   if(m.map===lin||m.map===check||m.userData.fabric){
    const ivoryLinen=m===pale||m===pillowCover.get(pale);
    const stoneLinen=m===taupe||m===pillowCover.get(taupe);
    const amt=ivoryLinen?.28:stoneLinen?.52:m.map===check?.77:1;
    materials.set(m,{base:m.color.clone(),amt})
   }
  })
 }
 // Capture the rigid parts before batching. A big axis-aligned box for a
 // tilted monitor also covers the empty air above its keyboard. Use the
 // actual panel and foot in local space so the latch stays within reach.
 function deskParts(...parts){
  const outer=new T.Box3(),cursor=V(),cast=new T.Ray();
  const shells=parts.map(([node,x,y,z,w,h,d,pad=.008])=>{
   node.updateWorldMatrix(true,false);
   const pose=node.matrixWorld.clone(),inv=pose.clone().invert();
   const shell=new T.Box3().setFromCenterAndSize(V(x,y,z),V(w,h,d)).expandByScalar(touch?pad:.004);
   outer.union(shell.clone().applyMatrix4(pose));
   return {shell,pose,inv}
  });
  return ray=>{
   if(!ray.intersectsBox(outer))return Infinity;
   let best=Infinity;
   for(const {shell,pose,inv} of shells){
    if(!cast.copy(ray).applyMatrix4(inv).intersectBox(shell,cursor))continue;
    best=Math.min(best,cursor.applyMatrix4(pose).distanceTo(ray.origin))
   }
   return best
  }
 }
 items.find(o=>o.kind==='pc').reachAt=deskParts(
  [screen,0,.123,0,.399,.245,.017],[laptop,0,.012,0,.398,.027,.26,.012]);
 items.find(o=>o.kind==='light').reachAt=deskParts(
  [task,0,.037,0,.25,.075,.25,.022],[task,0,.274,0,.05,.429,.05,.021],
  [task,.262,.466,.058,.356,.146,.356,.018],[task,.136,.581,.026,.302,.099,.104,.016]);
 const oldLaptop=swap(laptop),oldRadio=swap(radio);
 collectTextile(A);
 const litLed=basic(0xc1dbbc),amber=basic(0xdab171);
 const line=(ctx,list,stroke,w=2)=>{ctx.beginPath();for(const p of list)ctx.lineTo(...p);ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()};
 const labelScreen=(w,h,draw)=>basic(0xffffff,{map:canvasMap(w,h,draw)});
 const clamp01=t=>clamp(t,0,1);
 // Desk. The phone rests on its own folding folio, independent of charging.
 const phone=group(item('phone'),-.108,top,-1.374,-.135);
 grainBox(phone,0,.004,-.033,.083,.008,.104,leather,.003);
 const handset=group(phone,0,.094,-.018);
 handset.rotation.x=-.32;
 box(handset,0,0,0,.084,.172,.012,nickel,.0055,3);
 face(handset,0,0,.0064,.084,.172,.012,ebony);
 const wallpaper=canvasMap(324,666,()=>{});
 face(handset,0,0,.0066,.078,.166,.011,basic(0xeee6d8,{map:wallpaper}));
 face(handset,0,.074,.0069,.023,.006,.003,rubber);
 box(handset,.042,.022,0,.002,.026,.005,bronze,.001);
 tube(phone,[[0,.015,-.076],[0,.021,-.073],[0,.106,-.039]],.004,leather);
 hotspots.push({kind:'phone',action:'phone',range:2.66,
  reachAt:deskParts([handset,0,0,0,.085,.174,.014,.006],[phone,0,.004,-.033,.084,.01,.104])});
 let wallpaperKey='';
 function refreshPhone(){
  const charge=Math.round(S.battery),key=charge+''+S.charging+rain+weatherInfo()[1];
  if(wallpaperKey===key)return;wallpaperKey=key;
  const c=wallpaper.image.getContext('2d'),bg=rain?flood.image:ice.image;
  c.drawImage(bg,bg.width*.525,0,bg.height*.493,bg.height,0,0,324,666);
  const shade=c.createLinearGradient(0,0,0,666);shade.addColorStop(0,'#12191ce9');shade.addColorStop(.54,'#25303148');shade.addColorStop(1,'#101918fd');
  c.fillStyle=shade;c.fillRect(0,0,324,666);
  c.textAlign='center';c.fillStyle='#fff5de';c.font='26px monospace';c.fillText('R O V E R   0 7',162,126);
  c.font='73px Georgia';c.fillText(weatherInfo()[0]+'°',162,222);
  c.font='23px monospace';c.fillText(weatherInfo()[1],162,267);
  c.font='35px monospace';c.fillText((S.charging?'ϟ  ':'')+charge+' %',162,549);
  c.fillStyle='#ffffff58';c.fillRect(59,577,206,7);c.fillStyle=S.charging?'#a0d6a5':'#f3e1c2';c.fillRect(59,577,206*charge/100,7);
  c.fillStyle='#eee';c.fillRect(121,638,82,5);wallpaper.needsUpdate=true
 }
 const pad=group(item('charger'),-.371,top,-1.441);
 box(pad,0,.019,0,.125,.039,.086,enamel,.014,3);
 box(pad,0,.039,0,.107,.004,.068,iron,.002);
 for(let i of [-1,1]){box(pad,i*.026,.022,.044,.023,.009,.005,nickel,.002);box(pad,i*.026,.022,.047,.018,.006,.003,rubber)}
 const chargingLed=basic(0x8f876a);
 box(pad,0,.042,0,.032,.002,.005,chargingLed,.001);
 // The supply lead and the short phone cord run in the channel behind
 // the open book, clear of the seal dial and the edge of the coaster.
 tube(pad,[[-.047,.016,-.038],[-.05,.004,-.094],[-.022,.004,-.148],[.029,.017,-.22],[.037,.007,-.23]],.003,rubber);
 cyl(pad,.037,.003,-.23,.016,.006,bronze,.016,24);
 cyl(pad,.037,.006,-.23,.012,.003,rubber,.011,20);
 const cord=group(scene);
 tube(cord,[[-.345,.773,-1.394],[-.343,.77,-1.366],[-.287,.755,-1.342],[-.222,.754,-1.34],
  [-.16,.754,-1.322],[-.126,.755,-1.327],[-.112,.761,-1.342]],.0026,ivory,38);
 box(cord,-.11,.763,-1.353,.012,.007,.024,ivory,.003).rotation.y=-.135;
 hit('charger',-.371,.781,-1.441,.134,.054,.097);
 // Replacement workstation, brushed bronze trim and a discrete mechanical keyboard.
 const system=group(item('computer'),-.745,top,-1.458,.252);
 box(system,0,.008,-.041,.218,.016,.132,iron,.007);
 box(system,0,.108,-.082,.073,.211,.026,bronze,.011);
 const panel=group(system,0,.208,-.049);panel.rotation.x=-.127;
 box(panel,0,0,0,.558,.309,.026,iron,.012,3);
 rim(panel,0,0,.013,.554,.306,.011,.004,.003,bronze);
 const widescreen=face(panel,0,.004,.014,.538,.282,.009,basic(0xe0e6df,{map:display}));
 widescreen.updateWorldMatrix(true,false);wideMonitor=widescreen.matrixWorld.clone();
 box(panel,.232,-.143,.014,.011,.0015,.002,litLed);
 box(panel,0,-.146,.015,.051,.001,.003,brass);
 box(system,-.018,.011,.14,.363,.022,.131,enamel,.009,2);
 keyboard(system,-.018,.0224,.14,.351,.12,.0064);
 box(system,-.018,.021,.205,.334,.002,.002,inlay);
 cyl(system,.226,.029,.082,.008,.011,rubber,.008,16,0,Q);
 roundSeam(system,.231,.02,.101,.066,.094,.033,bronze,.00073,-Q);
 ball(system,.231,.016,.101,.034,.017,.051,iron);
 box(system,.231,.033,.085,.005,.005,.012,nickel,.002);
 hotspots.push({kind:'computer',action:'computer',range:2.66,reachAt:deskParts(
  [panel,0,0,0,.558,.309,.029],[system,0,.108,-.082,.073,.211,.026],
  [system,0,.008,-.041,.218,.016,.132],[system,-.018,.014,.14,.363,.03,.131,.012],
  [system,.231,.019,.101,.069,.039,.103,.013])});
 // A small expedition print, glazed pottery and a bracketed run of clothbacks.
 const photo=group(item('photo'),-.224,top,-1.555,.086);
 const mount=group(photo,0,.099,0);mount.rotation.x=-.174;
 grainBox(mount,0,0,0,.202,.194,.016,wood,.005);
 box(mount,0,0,.009,.185,.176,.003,0xe6d7b8);
 rim(mount,0,0,.009,.191,.181,.003,.003,.002,brass);
 const negative=labelScreen(500,444,()=>{});
 let photoKey=null;
 function refreshPhoto(){
  const src=S.photos?.[0]?.src||'';
  if(src===photoKey)return;photoKey=src;
  const c=negative.map.image.getContext('2d');
  const draw=(im,ratio)=>{
   const w=im.width,h=im.height*ratio,scale=Math.max(500/w,444/h);
   c.drawImage(im,0,0,w,h,(500-w*scale)/2,(444-h*scale)/2,w*scale,h*scale);
   c.fillStyle='#aa865215';c.fillRect(0,0,500,444);negative.map.needsUpdate=true
  };
  draw(forest.image,.5);
  if(src.startsWith('data:image/jpeg;base64,')){
   const im=new Image();
   im.onload=()=>{if(src===photoKey)draw(im,1)};
   im.src=src
  }
 }
 surface(mount,0,.006,.011,.16,.142,negative);
 rod(photo,[0,.12,-.017],[0,.002,-.072],.006,bronze);
 hotspots.push({kind:'photo',action:'photo',range:2.66,reachAt:deskParts([mount,0,0,.002,.202,.194,.021])});
 const shelf=group(item('books'),.457,top,-1.33,0);
 for(let j=0;j<7;j++){
  const x=j*.043,h=.202+.031*Math.sin(j*8.41),c=[sage,taupe,leather][j%3];
  grainBox(shelf,x,h/2,0,.041,h,.16,c,.003,0,.226);
  box(shelf,x,h-.005,-.004,.034,.003,.145,clay);
  spine(shelf,x,h*.5,.081,.036,h*.949,j+3)
 }
 for(let x of [-.027,.286]){
  box(shelf,x,.069,0,.008,.138,.116,brass,.003);
  box(shelf,x+(x>0?.025:-.025),.004,0,.055,.008,.116,bronze,.003)
 }
 hit('books',.586,.873,-1.33,.337,.249,.17);
 const herb=group(item('plant'),.207,top,-1.494);
 lathe(herb,0,0,0,[[0,0],[.067,0],[.069,.01],[.079,.095],[.077,.118],[.063,.123],[.06,.11]],clay);
 for(let i=0;i<4;i++)ring(herb,0,.083+i*.007,0,.078,.0013,bronze,Q);
 cyl(herb,0,.108,0,.063,.004,dark);
 function leaflet(parent,angle,len,h,b,leafMat,width=.035){
  const leaf=group(parent,0,b,0,angle);
  const shape=new T.PlaneGeometry(1,1,4,9),{position:p,uv:u}=shape.attributes;
  for(let i=0;i<p.count;i++){
    const a=u.getX(i)*2-1,t=u.getY(i),wide=Math.pow(Math.sin(pi*t),.7);
    p.setXYZ(i,width*a*wide,h*t+len*.43*Math.sin(pi*t)+Math.abs(a)*width*.33*wide,len*t)
  }
  shape.computeVertexNormals();const m=mat(leafMat);m.side=T.DoubleSide;
  mesh(leaf,shape,m,0,0,0);
  if(len>.1)tube(leaf,[[0,.001,0],[0,h*.5+len*.43+.001,len*.5],[0,h,len]],.00076,0x82905c,7);
 }
 const leafColors=[0x475d36,0x687844,0x3f5635,0x707c4a];
 for(let j=0;j<23;j++)leaflet(herb,j*2.4,.147-j*.005,.035+j*.009,.109,leafColors[j%4]);
 for(let i=0;i<4;i++){
  const x=.073*Math.sin(5.1*i),z=.082*Math.cos(5.1*i),h=.296+i*.024;
  tube(herb,[[0,.109,0],[x*.35,h*.75,z*.72],[x,h,z]],.00165,0x495334,10);
  const flower=group(herb,x,h,z,i*.8);flower.rotation.x=.34+i*.2;
  for(let j=0;j<7;j++){
   const petal=group(flower,0,0,0,j*tau/7);ball(petal,0,.001,.014,.009,.003,.016,ivory,10).rotation.x=-.24;
  }
  ball(flower,0,.004,0,.008,.005,.008,brass,10)
 }
 hit('plant',.207,.946,-1.494,.222,.375,.22);

 // Built-in galley modules face into the aisle. Fronts overlap the drawer faces,
 // with their backplates deep enough to absorb the old handles.
 const galley=(id,x,y,z)=>group(item(id),x,y,z,pi);
 // Keep the power unit in the fixed bay under the brewer, clear of the
 // two cabinet widths used by the sliding reserve.
 const powerBay=-.178;
 const battery=galley('power',powerBay,.445,1.055);
 box(battery,0,0,.013,.614,.571,.112,iron,.034,3);
 box(battery,0,0,.069,.568,.523,.019,enamel,.018);
 for(let i of [-1,1]){
  box(battery,i*.228,0,.09,.046,.464,.051,ebony,.022);
  for(let y of [-.18,.18])cyl(battery,i*.228,y,.116,.008,.004,nickel,.008,6,Q)
 }
 for(let n=0;n<12;n++)box(battery,0,-.039-n*.015,.082,.35,.008,.014,rubber,.003);
 for(let x of [-.153,.153]){
  cyl(battery,x,.073,.089,.028,.021,iron,.027,24,Q);
  cyl(battery,x,.073,.102,.018,.005,rubber,.017,24,Q)
 }
 const voltmeter=labelScreen(620,378,()=>{});
 face(battery,0,.126,.081,.222,.135,.013,voltmeter);
 let powerState=-1;
 function refreshPower(){
  const state=Math.round(S.bag.energy*100/powerMax());
  if(powerState===state)return;powerState=state;
  const c=voltmeter.map.image.getContext('2d');
  c.fillStyle='#1d2527';c.fillRect(0,0,620,378);c.fillStyle='#efe0b7';c.font='40px monospace';c.fillText('POWER  /  ESS',64,94);
  c.font='84px Georgia';c.fillText(state+' %',67,214);
  for(let j=0;j<12;j++){
   c.fillStyle=j*100<state*12?'#a3b395':'#424a45';c.fillRect(64+j*43,259,34,49)
  }
  voltmeter.map.needsUpdate=true
 }
 hit('power',powerBay,.445,.985,.616,.573,.099);
 const oven=galley('oven',2.154,.488,1.053);
 box(oven,0,0,.017,.826,.552,.118,enamel,.029,3);
 box(oven,-.088,0,.08,.618,.502,.024,iron,.009);
 face(oven,-.088,-.025,.094,.547,.369,.022,labelScreen(680,459,(c,w,h)=>{
  const g=c.createRadialGradient(380,274,40,391,309,373);g.addColorStop(0,'#443222');g.addColorStop(1,'#100f0f');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let j=0;j<14;j++)line(c,[[117+j*34,257],[32+j*47,345]],'#7e6852',3);
  line(c,[[23,345],[661,345]],'#866b55',7);
  for(let j=0;j<53;j++)for(let k=0;k<35;k++)c.fillStyle='#17171688',c.fillRect(j*13,k*13,6,6);
  c.fillStyle='#bcd8d20c';c.beginPath();c.moveTo(254,0);c.lineTo(69,459);c.lineTo(211,459);c.lineTo(390,0);c.fill()
 }));
 rim(oven,-.088,-.025,.093,.567,.386,.022,.006,.004,bronze);
 for(let i of [-1,1]){
  rod(oven,[-.088+i*.224,.195,.08],[-.088+i*.224,.195,.141],.012,iron);
  cyl(oven,.312,-.048+i*.092,.098,.045,.04,nickel,.045,32,Q);
  box(oven,.312,-.025+i*.092,.119,.003,.028,.004,ebony)
 }
 rod(oven,[-.349,.195,.141],[.172,.195,.141],.013,brass);
 face(oven,.312,.17,.079,.13,.07,.006,labelScreen(222,121,(c,w,h)=>{
  c.fillStyle='#141a1a';c.fillRect(0,0,w,h);c.fillStyle='#e1b67a';c.font='50px monospace';c.fillText('0:00',51,77)
 }));
 hit('oven',2.154,.488,.947,.826,.552,.114);
 const filter=galley('filter',1.68,.938,1.567);
 box(filter,0,.028,.005,.241,.055,.212,enamel,.015);
 for(let x of [-.053,.053]){
  cyl(filter,x,.167,0,.046,.227,ivory);
  for(let h of [.081,.277])ring(filter,x,h,0,.045,.004,nickel,Q);
  cyl(filter,x,.293,0,.048,.055,bronze)
 }
 box(filter,0,.337,0,.228,.071,.146,iron,.015);
 for(let j=0;j<3;j++)box(filter,-.041+j*.034,.34,.075,.018,.005,.004,litLed);
 tube(filter,[[.09,.331,.032],[.154,.384,.032],[.235,.331,.092],[.233,.245,.144]],.009,nickel);
 hit('filter',1.68,1.123,1.562,.244,.383,.213);
 const hydro=galley('garden',.86,1.399,1.605);
 for(let x of [-.389,.389])rod(hydro,[x,0,.02],[x,.427,.02],.009,bronze);
 box(hydro,0,.031,0,.839,.058,.248,iron,.014);
 grainBox(hydro,0,.052,.119,.837,.09,.017,oak,.007);
 box(hydro,0,.409,.013,.844,.027,.175,enamel,.006);
 box(hydro,0,.394,.021,.789,.005,.079,sheen);
 const sprout=group(scene,.86,1.497,1.605,pi);
 for(let j=0;j<5;j++){
  const x=(j-2)*.149;
  cyl(hydro,x,.071,0,.055,.069,clay,.071);
  cyl(hydro,x,.106,0,.062,.004,dark);
  const stem=group(sprout,x,0,0);
  for(let n=0;n<14;n++)leaflet(stem,j+n*2.4,.107-n*.005,.034+.013*n,.01,leafColors[(j+n)%4],.033);
  batchLocal(stem);
 }
 hit('garden',.86,1.58,1.605,.853,.377,.263);
 // Clip the little metering unit to the oak lip. Its lever is outside the
 // planter's pick box. The leaves and pots behind it remain hand pickable.
 const tender=group(scene,.86,1.452,1.478,pi),plate=group(tender);
 box(plate,0,0,.015,.278,.099,.033,iron,.011,3);
 box(plate,0,0,.032,.266,.09,.008,bronze,.007,3);
 box(plate,0,0,.037,.259,.083,.006,enamel,.006,3);
 for(const d of [-1,1]){
  for(const h of [-1,1]){
   cyl(plate,d*.116,h*.029,.041,.004,.003,brass,.004,12,Q);
   box(plate,d*.116,h*.029,.0426,.004,.0008,.0003,ebony)
  }
  tube(plate,[[d*.13,0,.014],[d*.173,0,.014],[d*.215,.018,.012],[d*.239,.037,-.008],[d*.239,.043,-.055]],.0049,bronze,24);
  for(let j=0;j<3;j++)cyl(plate,d*(.14+.004*j),0,.014,.008,.0028,brass,.008,16,0,Q)
 }
 box(plate,.03,.001,.04,.138,.057,.006,ebony,.006,2);
 face(plate,.03,.001,.0435,.132,.052,.003,labelScreen(456,180,(c,w,h)=>{
  c.fillStyle='#19201e';c.fillRect(0,0,w,h);
  c.fillStyle='#e1d7be';c.font='bold 51px "Microsoft YaHei", sans-serif';
  c.fillText('窗 台 采 收',28,65);
  c.font='bold 32px monospace';c.fillStyle='#bea579';c.fillText('07',382,61);
  c.fillRect(25,85,406,2);
  c.font='32px "Microsoft YaHei", sans-serif';c.fillText('生长',26,142);c.fillText('阀',312,142)
 }));
 const leds=Array.from({length:4},(_,i)=>{
  const mat=basic(0x43544b);
  box(plate,i===3?.079:-.003+.018*i,-.01,.0446,.012,.007,.0014,mat,.0006);
  return mat
 });
 cyl(plate,-.076,0,.042,.031,.006,iron,.031,40,Q);
 ring(plate,-.076,0,.046,.028,.0018,brass);
 for(let i=-2;i<=2;i++){
  const a=i*.64;
  box(plate,-.076-.022*Math.sin(a),.022*Math.cos(a),.0453,.0016,.005,.0009,i===2?sage:ivory).rotation.z=a
 }
 const lever=group(tender,-.076,0,.047);
 cyl(lever,0,0,.006,.014,.016,brass,.014,32,Q);
 box(lever,0,.014,.014,.012,.04,.011,bronze,.004);
 box(lever,0,.029,.015,.02,.022,.016,brass,.005,3);
 for(let i=0;i<4;i++)box(lever,0,.023+i*.0036,.023,.015,.0012,.001,bronze,.0004);
 batchLocal(plate);batchLocal(lever);
 hit('garden',.86,1.452,1.44,.278,.104,.072,2.34,()=>S.works.tender,'tender');
 let seenTender=null,pumpState='';
 function tendGarden(dt){
  const w=S.works,show=has('garden')&&w.tender,angle=w.tend?1.27:-1.27;
  if(tender.visible!==show)renderer.shadowMap.needsUpdate=true;
  tender.visible=show;
  if(!show){seenTender=null;return}
  lever.rotation.z=seenTender!==S?angle:angle+(lever.rotation.z-angle)*Math.exp(-dt*21);
  seenTender=S;
  const key=[S.grow,S.crop,S.cropKind,S.expanded,w.tend,w.top.green,w.reserve,w.floor,S.bag.energy,S.bag.water,S.bag.green,S.bag.food].join('/');
  if(key===pumpState)return;pumpState=key;
  for(let i=0;i<3;i++)leds[i].color.setHex(i<S.grow?0xc1d9a2:0x405044);
  const pause=workshopMod.basket(S,worksContext()).block;
  leds[3].color.setHex(!w.tend?0x5a5642:pause&&!pause.startsWith('生长')?0xffb45b:0x8ddab1)
 }
 // Music receiver with a walnut sleeve and two warm backlit VU meters.
 const hifi=group(item('radio'),-2.556,.892,-1.555);
 grainBox(hifi,0,.145,0,.567,.285,.232,oak,.019);
 box(hifi,0,.145,.115,.546,.259,.018,iron,.008);
 for(let i of [-1,1]){
  cyl(hifi,i*.177,.149,.125,.085,.011,bronze,.085,44,Q);
  cyl(hifi,i*.177,.149,.131,.079,.008,ebony,.079,44,Q);
  for(let j=1;j<10;j++)ring(hifi,i*.177,.149,.136,j*.0078,.0016,iron,0,0,tau,36);
  cyl(hifi,i*.177,.149,.138,.023,.01,enamel,.019,32,Q);
  for(let j=0;j<2;j++)cyl(hifi,i*.048,.063,.143,.027-j*.009,.037+j*.005,j?bronze:nickel,.026-j*.009,28,Q)
 }
 const soundWave=canvasMap(360,301,()=>{});
 face(hifi,0,.186,.126,.165,.127,.008,basic(0xf4f0e7,{map:soundWave}));
 let lastVu=-2;
 function updateVu(t){
  const fn=S.music?Math.floor(t*9):-1;
  if(lastVu===fn)return;lastVu=fn;
  const c=soundWave.image.getContext('2d');
  c.fillStyle='#151e1d';c.fillRect(0,0,360,301);c.fillStyle='#e2c598';c.textAlign='center';c.font='37px monospace';c.fillText(S.music?'STEREO':'STANDBY',180,74);
  for(let i=0;i<17;i++){
   let h=S.music?3+Math.floor(5*(1+Math.cos(i*1.3+t*8.7))):1;
   for(let j=0;j<h;j++){c.fillStyle=j>10?'#db8548':'#a7b695';c.fillRect(34+i*18,254-j*12,12,8)}
  }
  soundWave.needsUpdate=true
 }
 hit('radio',-2.556,1.037,-1.432,.565,.295,.078);
 // Fitted tool chest with a leather-edged worktop, thread and electrical spools.
 const workshop=group(item('bench'),-2.376,0,-1.328);
 box(workshop,0,.392,0,1.062,.569,.15,enamel,.018);
 for(let n=0;n<2;n++)for(let m=0;m<4;m++){
  const x=(n-.5)*.519,y=.186+m*.137;
  grainBox(workshop,x,y,.078,.502,.123,.024,m===3?wood:dark,.006);
  box(workshop,x,y,.099,.222,.055,.017,bronze,.008);
  box(workshop,x,y+.01,.109,.178,.019,.002,clay);
  rod(workshop,[x-.105,y-.016,.124],[x+.105,y-.016,.124],.006,brass)
 }
 grainBox(workshop,0,.681,.031,1.085,.048,.227,oak,.009);
 grainBox(workshop,-.093,.71,.04,.647,.01,.174,leather,.005);
 for(let n=0;n<4;n++){
  const x=.276+n*.062;
  cyl(workshop,x,.751,.071,.024,.082,n%2===0?bronze:paint);
  for(let y of [.714,.788])cyl(workshop,x,y,.071,.029,.008,brass)
 }
 grainBox(workshop,-.268,.74,.035,.294,.061,.134,wood,.009);
 box(workshop,-.268,.753,.105,.056,.025,.008,brass,.003);
 hit('bench',-2.376,.454,-1.227,1.084,.709,.126);
 // Keep geometry local when batching something that will move after purchase.
 function batchLocal(g){
  const parent=g.parent,pos=g.position.clone(),rot=g.rotation.clone(),s=g.scale.clone();
  g.removeFromParent();g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar(1);
  batch(g);parent.add(g);g.position.copy(pos);g.rotation.copy(rot);g.scale.copy(s)
 }

 // Sleeping suite. The sewn-through quilt is a natural low-loft shell resting
 // flush on the mattress, with soft piping and a slim folded header.
 const quilt=group(item('quilt'),5.594,0,-.77,-Q);
 const satin=tex(0xb6a58c,lin,.86,.0018),border=tex(0x756756,lin,.9,.0018);
 const quiltCloth=satin.clone();quiltCloth.side=T.DoubleSide;
 const cover=new T.PlaneGeometry(1,1,132,126),cp=cover.attributes.position,cu=cover.attributes.uv;
 function seam(a,b){
  const x=(a-.5)*1.97,l=b*2.26;
  const e=Math.min(a,1-a),ed=clamp01(e*27);
  const shape=Math.pow(Math.abs(Math.sin(a*9*pi)*Math.sin(b*9*pi)),.58);
  const filling=ed*(.018+.028*shape)+.009*Math.cos(17*a+.5)*Math.sin(8*b)+.003*Math.cos(43*a+4*b);
  const drape=.014*Math.sin(17*a+6*b)+.006*Math.cos(35*a-4*b);
  const f=clamp((l-1.46)/.24,0,1),angle=f*Q;
  const drop=Math.max(0,l-1.70);
  const z=.80+Math.min(1.40,l)+(.115+filling)*Math.sin(angle)+drop*drape;
  const y=.812-.115+(.115+filling)*Math.cos(angle)-drop+.008*Math.sin(b*18)+drape*.28;
  return [x+.006*Math.sin(b*13)-Math.sign(x)*.005*Math.sin(b*29),y,z]
 }
 for(let i=0;i<cp.count;i++){
  const a=cu.getX(i),b=1-cu.getY(i);cp.setXYZ(i,...seam(a,b));cu.setXY(i,a*7.2,b*7.8)
 }
 cover.computeVertexNormals();mesh(quilt,cover,quiltCloth,0,0,0);
 for(let k of [0,1]){
  tube(quilt,Array.from({length:121},(_,i)=>seam(i/120,k)),.009,border,142);
  tube(quilt,Array.from({length:121},(_,i)=>seam(k,i/120)),.009,border,142);
  const p=seam(k,.1);
  grainBox(quilt,p[0],.755,1.52,.045,.15,1.52,border,.022,2,.75,3)
 }
 grainBox(quilt,0,.848,.845,1.95,.074,.24,pale,.034,0,.78,6).rotation.x=-.045;
 tube(quilt,[[-.96,.858,.955],[-.90,.858,.97],[.90,.858,.97],[.96,.858,.955]],.0035,satin,36);
 hit('quilt',3.234,.696,-.77,.165,.746,1.97);
 const cushion=group(item('pillow'),5.594,0,-.77,-Q);
 for(let x of [-.52,.52]){
  pillow(cushion,x,1.02,.46,.72,.40,.20,satin,-.52,x*.12);
  pillow(cushion,x*.72,.97,.68,.50,.32,.17,sage,-.58,x*.16);
  ball(cushion,x*.72,.97,.78,.014,.014,.008,border,16)
 }
 hit('pillow',4.85,1.06,-.77,.492,.41,1.82,2.96,()=>player!=='bed');
 // A patterned kilim runner with bound edges and knotted wool fringe.
 const woven=canvasMap(586,2576,(c,w,h)=>{
  c.fillStyle='#756151';c.fillRect(0,0,w,h);
  function diamond(x,y,a,b,fill){
   c.fillStyle=fill;c.beginPath();c.moveTo(x-a,y);c.lineTo(x,y-b);c.lineTo(x+a,y);c.lineTo(x,y+b);c.closePath();c.fill();
  }
  for(let x of [15,84,w-84,w-15]){
   c.fillStyle='#b99c75';c.fillRect(x-3,0,6,h);
   c.fillStyle='#473e34';c.fillRect(x-7,0,4,h)
  }
  for(let j=0;j<32;j++)for(let x of [48,w-48]){
   diamond(x,40+j*80,27,36,'#382d23');diamond(x,40+j*80,20,28,'#856146');diamond(x,40+j*80,8,11,'#d3c29a')
  }
  for(let j=0;j<7;j++){
   const y=184+j*368;
   for(let k=0;k<8;k++)diamond(w/2,y,187-k*24,178-k*22,['#a48d68','#46372f','#524b41','#ac9067','#7c5941','#6b4c37','#403427','#baa983'][k]);
   for(let d of [-1,1])for(let q of [-1,1]){
    diamond(w/2+d*150,y+q*142,31,44,'#523e31');diamond(w/2+d*150,y+q*142,13,23,'#b8a57c')
   }
  }
  c.globalAlpha=.23;for(let j=0;j<h;j+=3){c.fillStyle=j%2?'#ede0b9':'#271f19';c.fillRect(0,j,w,1)}
 });
 const wool=new T.MeshStandardMaterial({map:woven,bumpMap:lin,bumpScale:.003,roughness:.97});wool.userData.fabric=true;
 const rug=item('rug');
 grainBox(rug,-.199,.032,.455,5.7,.019,1.072,border,.009,2,.36);
 const cloth=surface(rug,-.199,.042,.455,1.058,5.679,wool,0,-Q);cloth.rotateZ(Q);
 for(let x of [-3.095,2.688])for(let j=0;j<86;j++)box(rug,x,.034,-.06+j*.0122,.13+.023*Math.sin(j*8),.007,.007,taupe);
 hit('rug',-.199,.038,.455,5.702,.021,1.07);
 // Soft paper pendants, thin shadow ribs, brass collars and floor wash.
 const ambient=item('light'),pearls=[];
 // A third, switchable practical in the same set. Its 14 cm foot sits
 // behind the tray, clear of the tea, signal lantern and curtain track.
 const ax=.026,az=-1.53,small=group(ambient,ax,top,az);
 const spunBase=metal(0x89603b,.81,.34),edge=metal(0xd6ad70,.7,.29);
 const diffuser=canvasMap(512,256,(ctx,w,h)=>{
  const grad=ctx.createLinearGradient(0,0,0,h);
  for(const [stop,color] of [[0,'#5c412c'],[.09,'#b28253'],[.23,'#ebcc9f'],[.62,'#fff0ce'],[.9,'#e3af7d'],[1,'#69452e']])grad.addColorStop(stop,color);
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=16){
   ctx.fillStyle='#7043263e';ctx.fillRect(x,0,3,h);
   ctx.fillStyle='#fffce968';ctx.fillRect(x+4,0,1.6,h)
  }
  for(let i=0;i<3300;i++){
   ctx.fillStyle=i%3?'#4c321415':'#fffff729';ctx.fillRect(i*739%w,(i*53+Math.cos(i*.134)*87+h)%h,.76,1.3)
  }
 });
 const milkGlass=new T.MeshStandardMaterial({color:0xd1b492,map:diffuser,roughness:.34,emissive:0xffbb69,emissiveMap:diffuser});
 cyl(small,0,.003,0,.066,.006,ebony,.066,48);
 lathe(small,0,0,0,[[.067,.005],[.07,.008],[.07,.013],[.065,.016],[.062,.03],[.054,.035],[0,.035]],spunBase,56);
 ring(small,0,.012,0,.069,.0018,edge,Q);
 cyl(small,0,.039,0,.046,.012,bronze,.051,48);
 // Pressed vertical flutes in the diffuser catch grazing light even
 // when the switch is off. Close the seam after regenerating normals.
 const globe=lathe(small,0,0,0,[[.047,.043],[.055,.048],[.061,.064],[.064,.099],[.063,.14],[.057,.165],[.049,.176]],milkGlass,192).geometry;
 const flute=globe.attributes.position;
 for(let i=0;i<flute.count;i++){
  const wave=Math.sin(tau*globe.attributes.uv.getX(i)*32);
  const r=1+.012*wave;
  flute.setXYZ(i,flute.getX(i)*r,flute.getY(i),flute.getZ(i)*r)
 }
 globe.computeVertexNormals();
 for(let j=0;j<7;j++){
  const normals=globe.attributes.normal,a=V().fromBufferAttribute(normals,j);
  a.add(V().fromBufferAttribute(normals,normals.count-7+j)).normalize();
  normals.setXYZ(j,a.x,a.y,a.z);normals.setXYZ(normals.count-7+j,a.x,a.y,a.z)
 }
 for(const y of [.044,.175])ring(small,0,y,0,.048,.0031,edge,Q);
 lathe(small,0,0,0,[[.052,.173],[.056,.177],[.055,.181],[.044,.184],[.021,.189],[0,.189]],spunBase);
 cyl(small,0,.193,0,.015,.011,edge,.013);
 for(let j=0;j<6;j++){
  const a=(j+.5)*tau/6;
  tube(small,[[.049,.044],[.062,.065],[.065,.124],[.059,.164],[.05,.176]].map(([r,y])=>[r*Math.sin(a),y,r*Math.cos(a)]),.00127,spunBase)
 }
 cyl(small,0,.021,.066,.012,.008,spunBase,.013,32,Q);
 ring(small,0,.021,.071,.0105,.00135,edge);
 const switchPin=cyl(scene,ax,top+.021,az+.074,.0086,.011,brass,.0083,28,Q);
 for(let j=0;j<24;j++){
  const a=tau*j/24;
  box(small,.014*Math.sin(a),.193,.014*Math.cos(a),.001,.009,.0012,spunBase).rotation.y=a
 }
 const smallLight=new T.PointLight(0xffb46b,0,1.18,1.84);
 smallLight.position.set(ax,top+.114,az);scene.add(smallLight);
 hit('light',ax,top+.097,az,.132,.194,.132,2.15);
 let switchFade=0;
 for(let [x,y,z] of [[1.912,1.928,-1.33],[4.07,1.911,1.424]]){
  const bulb=group(ambient,x,y,z),power=litColor(0xffc17e,1.83,.075);
  rod(bulb,[0,.134,0],[0,2.378-y,0],.004,ebony);
  cyl(bulb,0,2.354-y,0,.056,.038,brass);
  for(let i of [-1,1])cyl(bulb,0,.15*i,0,.066,.034,bronze);
  const profile=[];
  for(let i=0;i<35;i++){
   const h=(i-17)/17,r=.063+Math.sqrt(1-h*h)*.11;
   profile.push([r,.138*h]);if(i%2===0)ring(bulb,0,.138*h,0,r+.001,.00156,bronze,Q,0,tau,34)
  }
  lathe(bulb,0,0,0,profile,power,48);
  for(let a=0;a<6;a++){
   const t=a*pi/3;tube(bulb,profile.map(([r,v])=>[(r+.002)*Math.cos(t),v,(r+.002)*Math.sin(t)]),.0016,bronze,28)
  }
  const light=new T.PointLight(0xffb66b,0,2.459,1.753);scene.add(light);light.position.set(x,y-.121,z);pearls.push(light)
 }
 box(ambient,1.929,.113,-.893,1.825,.009,.015,strip);
 box(ambient,3.449,.17,0,.02,.011,1.82,strip);
 box(ambient,1.101,.089,1.025,3.283,.009,.009,strip);
 // Entry door retrofit. Two transverse beam shoes and a lit locking bolt.
 const latch=galley('brace',-2.465,.017,1.673);
 entryBrace=item('brace');
 for(let y of [.636,1.852]){
  box(latch,0,y,0,.983,.094,.073,enamel,.014);
  box(latch,0,y,.041,.764,.048,.02,bronze,.007);
  for(let x of [-.426,.426]){
   box(latch,x,y,.018,.141,.172,.091,iron,.018);
   for(let dy of [-.055,.055])for(let dx of [-.039,.039])cyl(latch,x+dx,y+dy,.065,.01,.013,nickel,.01,6,Q)
  }
  box(latch,-.298,y,.059,.048,.008,.006,litLed);
  hit('brace',-2.465,y+.017,1.629,.993,.135,.071)
 }
 for(let s of [-1,1]){
  box(latch,.426*s,1.171,0,.039,2.094,.067,iron,.014);
  for(let y of [.283,1.125,1.487,2.073])cyl(latch,.426*s,y,.026,.03,.104,bronze)
 }
 const reinforced=item('frame'),blindHousing=item('shutter');
 // A two-stop cam compresses the inner acoustic liner. The weather seal
 // stays shut. The spindle and lock plate sit in front of the shutter rail.
 const knob=windowLatch.mount(reinforced,spunBase,edge);
 batchLocal(knob);
 hit('frame',knob.position.x,knob.position.y+.006,-1.689,.18,.082,.056,2.32,null,'paneEcho');
 const tracks=[
  [.52,-1.8,.797,2.24,4.22,0,.16],[-4.35,-1.8,.89,2.16,2.16,0,.119],
  [4.29,-1.8,.68,2.12,2.12,0,.119],[4.305,1.8,1.01,2.08,1.89,pi,.119],
  [1.215,1.8,1.04,1.749,2.61,pi,.083],[-4.345,1.8,.89,2.16,2.17,pi,.119],
  [-5.6,0,.826,2.19,3.38,Q,.173]
 ];
 for(let [x,z,b,t,w,yaw,r] of tracks){
  const frame=group(reinforced,x,0,z,yaw),h=t-b,head=group(blindHousing,x,0,z,yaw);
  rim(frame,0,(b+t)/2,.043,w+.043,h+.043,r+.022,.064,.024,iron);
  rim(frame,0,(b+t)/2,.066,w-.042,h-.042,r-.024,.01,.006,brass);
  for(let s of [-1,1]){
   for(let j=0;j<5;j++)cyl(frame,s*(w/2-.005),b+.154+j*(h-.308)/4,.069,.007,.008,nickel,.007,6,Q);
   for(let y of [b+.151,t-.151]){
    const xx=s*(w/2-.012);
    box(frame,xx,y,.064,.078,.159,.037,enamel,.008);
    for(let d of [-1,1])cyl(frame,xx,y+d*.052,.085,.011,.008,brass,.011,6,Q)
   }
   box(head,s*(w/2-.055),(b+t)/2,.047,.027,h-.149,.024,ebony,.004)
  }
  box(head,0,t-.051,.059,w-.096,.098,.071,enamel,.012);
  box(head,0,t-.044,.094,w-.307,.005,.004,brass);
  stormShutters.add(x,z,b,t,w,yaw);
  for(let y of [t-.05,b+.022]){
   const atTop=y>t-.1;hit(atTop?'shutter':'frame',x+.06*Math.sin(yaw),y,z+.06*Math.cos(yaw),yaw===Q?.088:w-.066,.066,yaw===Q?w-.066:.088)
  }
  hit('shutter',x+.043*Math.sin(yaw),(t+b)/2,z+.043*Math.cos(yaw),yaw===Q?.05:w-.13,h-.122,yaw===Q?w-.13:.05,2.88,()=>stormShutters.extent>.89)
 }
 const toggle=group(blindHousing,-1.609,1.202,-1.708);
 box(toggle,0,0,0,.106,.213,.044,iron,.015);
 box(toggle,0,.029,.028,.07,.104,.019,bronze,.009);
 for(let y of [0,.048])box(toggle,0,y,.042,.05,.047,.027,ebony,.009);
 box(toggle,0,-.059,.023,.043,.006,.007,litLed);
 hit('shutter',-1.609,1.202,-1.672,.136,.223,.086);
 // Mechanical upgrades leave a trace inside the cabin too. The dashboard
 // instruments share their state with the trip, power and relay systems.
 const dashKit=(id,x,y,z)=>group(item(id),z-5.6,y,-x,Q);
 const drive=dashKit('engine',-.354,.932,.71);
 box(drive,0,.038,0,.126,.136,.091,ebony,.017);
 cyl(drive,0,.038,.044,.056,.026,bronze,.056,40,Q);
 cyl(drive,0,.038,.062,.049,.018,iron,.049,40,Q);
 surface(drive,0,.038,.073,.084,.084,basic(0xb9cb9e,{map:dial}));
 const solar=dashKit('solar',1.208,.918,.669);
 box(solar,0,0,0,.228,.023,.127,bronze,.007);
 box(solar,0,.084,-.023,.039,.171,.029,ebony,.007);
 const monitor=group(solar,0,.128,0);monitor.rotation.x=-.21;
 box(monitor,0,0,0,.276,.181,.032,iron,.013,2);
 const sunMap=labelScreen(540,328,()=>{});
 face(monitor,0,0,.017,.251,.153,.007,sunMap);
 let sunState='';
 function refreshSun(){
  const k=S.hour+' '+S.bag.energy;
  if(k===sunState)return;sunState=k;
  const c=sunMap.map.image.getContext('2d');
  c.fillStyle='#172022';c.fillRect(0,0,540,328);
  c.fillStyle='#d8d1b8';c.font='bold 30px monospace';c.fillText('SOLAR  /  07',30,58);
  c.fillStyle='#d4bf9a';c.font='30px monospace';c.fillText(dusk()<.5?'+ 9':'IDLE',413,58);
  for(let j=0;j<24;j++){
   const h=7+Math.max(0,Math.cos((j-12.5)*pi/13))*119;
   c.fillStyle=j===S.hour?'#f2d8a1':'#7c968b';c.fillRect(31+j*20,234-h,14,h)
  }
  c.fillStyle='#d9d1b8';c.font='28px monospace';c.fillText('00   06    12    18    24',28,286);
  sunMap.map.needsUpdate=true
 }
 const intercom=dashKit('relay',.654,.909,.658);
 grainBox(intercom,0,.086,0,.514,.168,.196,dark,.022);
 box(intercom,0,.086,.098,.488,.14,.021,iron,.01);
 for(let i=0;i<11;i++)box(intercom,-.212+i*.011,.086,.11,.005,.104,.012,bronze,.002);
 face(intercom,.018,.091,.112,.211,.077,.008,labelScreen(422,154,(c,w,h)=>{
  c.fillStyle='#1b2421';c.fillRect(0,0,w,h);c.fillStyle='#dcc087';c.textAlign='center';c.font='bold 54px monospace';
  c.fillText('RELAY  07',211,76);for(let j=0;j<30;j++)c.fillRect(j*13+21,98,2,j%5===0?23:12)
 }));
 cyl(intercom,.18,.085,.13,.041,.055,brass,.041,32,Q);
 cyl(intercom,.18,.085,.156,.033,.009,ebony,.032,32,Q);
 box(intercom,.18,.104,.162,.004,.021,.003,clay);
 const connections=Array.from({length:3},(_,j)=>{
  const m=basic(0x393832);box(intercom,-.066+.036*j,.037,.11,.017,.006,.004,m);return m
 });
 // Cargo case over the galley, above the moving fridge door.
 const hardcase=galley('cargo',-1.294,2.12,1.025);
 box(hardcase,0,0,0,1.12,.341,.192,enamel,.038,2);
 box(hardcase,0,0,.099,1.044,.28,.039,paint,.019);
 for(let s of [-1,1]){
  for(let x of [.19,.221,.376,.409])box(hardcase,s*x,0,.118,.019,.275,.034,iron,.005);
  box(hardcase,s*.299,0,.121,.078,.158,.039,bronze,.009);
  box(hardcase,s*.299,.015,.142,.054,.101,.023,iron,.005);
  for(let y of [-.102,.102])cyl(hardcase,s*.477,y,.123,.009,.013,nickel,.009,6,Q)
 }
 surface(hardcase,0,0,.122,.249,.118,label('CARGO','#303a33','#c7bfa1','DRONE  /  05'));
 // Sealed threshold and a pair of watertight cam handles.
 const seal=galley('seal',-2.465,.017,1.647);
 box(seal,0,.128,.029,.819,.248,.071,iron,.021);
 box(seal,0,.134,.069,.756,.182,.017,slate,.019);
 rim(seal,0,.135,.077,.734,.163,.023,.011,.008,bronze);
 for(let s of [-1,1]){
  cyl(seal,s*.267,.134,.087,.052,.03,bronze,.049,32,Q);
  box(seal,s*.267,.135,.111,.116,.017,.018,nickel,.007).rotation.z=s*.35
 }
 for(let j=-2;j<=2;j++)box(seal,0,.136+j*.02,.084,.287,.012,.021,ebony,.005);
 const vent=item('heater');
 for(let x of [-1.021,1.976]){
  const z=x<0?-.937:-.87,w=x<0?.428:.556;
  box(vent,x,.153,z,w,.159,.032,iron,.011);
  for(let k=0;k<6;k++)box(vent,x,.104+k*.018,z+.017,w-.042,.009,.011,k===0?amber:bronze,.004);
  box(vent,x,.209,z+.021,.048,.006,.004,amber)
 }
 const airkit=group(item('air'),1.814,2.351,0);
 box(airkit,0,-.016,0,.436,.105,1.124,enamel,.026);
 box(airkit,0,-.069,0,.401,.012,1.06,ebony,.006);
 for(let i=0;i<31;i++)box(airkit,0,-.079,-.445+i*.029,.337,.012,.016,bronze,.004).rotation.x=.23;
 box(airkit,0,-.076,.492,.066,.008,.013,litLed);
 const quilting=item('insulate');
 for(let side of [-1,1]){
  const wall=group(quilting,2.846,0,side*1.373,-Q);
  curtains(wall,0,1.225,0,.528,2.19);
  box(wall,0,2.315,0,.591,.059,.104,bronze,.018);
  grainBox(wall,0,1.104,.04,.576,.091,.035,leather,.01);
  for(let j=0;j<5;j++)ring(wall,(j-2)*.111,2.29,.016,.042,.005,brass,0,Q)
 }

 for(let [kind,g] of installed){batch(g);collectTextile(g);g.visible=has(kind)}
 const tints=[0xf3eadc,0x809baf,0x819e78].map(k=>new T.Color(k));
 const tintCloth=(m,base,t,intensity)=>{
  m.color.copy(base);if(!t)return;
  const a=tints[t],brightness=(base.r+base.g+base.b)/3;
  m.color.lerp(a.clone().multiplyScalar(3*brightness/(a.r+a.g+a.b)),intensity)
 };
 let style=-1,growth=-1,leaning=false;
 function furnish(t,dt){
  let dirty=false;
  for(let [id,g] of installed){
   const show=id==='frame'&&paneTrial?paneTrial.fitted:!!has(id);
   if(g.visible!==show){dirty=true;g.visible=show}
  }
  oldLaptop.visible=!has('computer');oldRadio.visible=!has('radio');stockBedCover.visible=!has('quilt');
  if(leaning!==(player==='bed')){
   leaning=player==='bed';
   item('pillow').visible=has('pillow')&&!leaning;dirty=true
  }
  if(leaning&&item('pillow').visible)item('pillow').visible=false;
  if(has('phone'))refreshPhone();
  if(has('power'))refreshPower();
  if(has('photo'))refreshPhoto();
  if(has('solar'))refreshSun();
  if(has('relay'))for(let j=0;j<3;j++)connections[j].color.setHex(S.linked&(1<<j)?0xadce8b:0x393832);
  cord.visible=has('charger')&&has('phone')&&S.charging;
  chargingLed.color.setHex(cord.visible?0x91dd9e:0xbe9958);
  if(has('radio'))updateVu(t);
  tendGarden(dt);
  sprout.visible=has('garden');
  if(growth!==S.grow){
   growth=S.grow;dirty=true;
   sprout.scale.set(.35+.231*growth,.18+.31*growth,.35+.216*growth)
  }
  for(const bulb of pearls)bulb.intensity=has('light')?level*.589:0;
  switchFade=ambient.visible?lerp(switchFade,S.amberOff?0:1,1-Math.exp(-dt*19)):0;
  const amber=switchFade*level*(1-.27*((bedView()||activeRig())?.dim||0));
  switchPin.visible=ambient.visible;switchPin.position.z=az+.071+.005*switchFade;
  smallLight.intensity=amber*.155;milkGlass.emissiveIntensity=amber*2.42;
  deskAmber.value.set(ax,az,Number(ambient.visible),amber);
  windowLatch.step(reinforced.visible,dt);
  // Restore immediately on load or cancellation. Between trial fits the
  // same thermal layer drives condensation on all of the coach windows.
  const fitted=Number(knob.visible),f=dt>0?1-Math.exp(-dt*4.7):1;
  paneLayer.value.x=paneTrial?lerp(paneLayer.value.x,fitted,f):fitted;
  paneLayer.value.y=amber;

  const effStyle=activeRig()?.fabric>=0?activeRig().fabric:(S.style||0);
  if(style!==effStyle){
   style=effStyle;
   for(let [m,v] of materials)tintCloth(m,v.base,style,v.amt)
  }
  if(stormShutters.step(dt)||dirty)renderer.shadowMap.needsUpdate=true;
 }
 furnish(0,0);
 animators.push(furnish);
 const cursor=V();
 return function pickUpgrade(ray){
  let best=null;
  for(let a of hotspots){
   if(!has(a.kind)||(a.show&&!a.show()))continue;
   const t=a.reachAt?a.reachAt(ray):ray.intersectBox(a.bounds,cursor)?cursor.distanceTo(ray.origin):Infinity;
   if(t<.009||t>a.range||(best&&best.t<=t))continue;
   best={kind:a.action,t}
  }
  return best
 }
})();
