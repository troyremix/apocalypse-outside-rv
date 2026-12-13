// Lower fridge drawer. The journal owns the recovered goods, parts and display state.
const parcel=(()=>{
 const root=group(decor,-1.295,0,1.051,pi),tray=group(root),front=group(root);
 const felt=tex(0x444a45,lin,.97,.002),edge=metal(0x94846c,.48,.42),lead=metal(0x424540,.46,.57),paper=tex(0xc7ac80,grain,.84,.0005);
 const hues=[0x914033,0x376171,0xa67742],inks=['#7b372d','#204555','#7f5025'],codes=['NORTH POST','NORTH HARBOUR','TURBINE ROOM'];
 const names=['松岭','北港','枞林'],marks=[],scratch=V(),bounds=new T.Box3(V(-1.863,.082,.949),V(-.728,.535,1.092));
 let n=13492;
 const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 function finish(g){
   // Merge each moving assembly in its own coordinates.
   const parent=g.parent;g.removeFromParent();
   const p=g.position.clone(),q=g.quaternion.clone();
   g.position.set(0,0,0);g.quaternion.identity();batch(g);
   g.position.copy(p);g.quaternion.copy(q);parent.add(g)
 }
 function labelMap(w,h,bg,draw,wear=0){
   const map=canvasMap(w,h,c=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h);draw(c,w,h);
    for(let j=0;j<wear;j++){
     const x=rand()*w,y=rand()*h;
     c.fillStyle=j%2?'#37281429':'#e9dab943';c.fillRect(x,y,2+rand()*5,rand()*3);
     if(j%10===0)c.fillRect(rand()*w,j%3?rand()*7:h-rand()*10,rand()*30,2+rand()*7)
    }
   });
   return new T.MeshStandardMaterial({map,roughness:.65})
 }
 function stamp(c,x,y,r,i){
   c.save();c.translate(x,y);c.scale(r,r);c.strokeStyle=c.fillStyle='#ebdcbb';c.lineWidth=.078;
   c.beginPath();
   if(!i){c.strokeRect(-1,-.64,2,1.28);c.moveTo(-.97,-.62);c.lineTo(0,.11);c.lineTo(.97,-.62);c.moveTo(-.97,.62);c.lineTo(-.37,-.16);c.moveTo(.97,.62);c.lineTo(.37,-.16);c.stroke()}
   if(i===1){c.arc(0,-.74,.22,0,tau);c.moveTo(0,-.52);c.lineTo(0,.87);c.moveTo(-.49,-.34);c.lineTo(.49,-.34);c.moveTo(-.82,-.1);c.bezierCurveTo(-.82,1.1,.82,1.1,.82,-.1);c.lineWidth=.118;c.stroke()}
   if(i===2){c.moveTo(.47,-1);c.lineTo(-.73,.15);c.lineTo(-.09,.15);c.lineTo(-.47,1);c.lineTo(.73,-.15);c.lineTo(.09,-.15);c.closePath();c.fill()}
   c.restore()
 }
 function sticker(g,x,y,z,w,h,m,a=0){
   const f=surface(g,x,y,z,w,h,m,0,-Q);f.rotation.z=a;return f
 }
 function tag(i){
   return labelMap(512,252,inks[i],(c,w,h)=>{
    c.strokeStyle=c.fillStyle='#efdfb9';c.lineWidth=4;c.strokeRect(9,9,w-18,h-18);
    stamp(c,256,95,63,i);c.font='bold 36px Georgia';c.textAlign='center';c.fillText(codes[i],256,210)
   },550)
 }
 // Permanently fitted return slot, coded telltales and embossed cabinet lettering.
 box(front,0,.31,0,1.154,.45,.039,iron,.02);
 box(front,0,.31,.022,1.114,.416,.023,paint,.018);
 rim(front,0,.31,.035,1.115,.417,.018,.004,.002,edge);
 box(front,0,.322,.038,.753,.20,.011,ebony,.012);
 for(const s of [-1,1]){
  box(front,s*.478,.312,.04,.065,.322,.029,lead,.01);
  for(const y of [.18,.44])cyl(front,s*.478,y,.056,.009,.004,edge,.009,8,Q);
  box(front,s*.287,.479,.049,.051,.038,.048,bronze,.005)
 }
 box(front,0,.481,.074,.631,.026,.03,edge,.008);
 surface(front,-.165,.322,.045,.339,.127,labelMap(620,224,'#2c302f',c=>{
  c.fillStyle='#ebd4ac';c.font='bold 79px SimSun';c.fillText('回 收 舱',54,104);c.font='34px Georgia';c.fillText('07    /    RECOVERY',54,176)
 }));
 for(let i=0;i<3;i++){
  const x=.082+i*.106;
  cyl(front,x,.343,.051,.026,.014,edge,.026,20,Q);
  const lamp=basic(0x47463d);marks.push(lamp);cyl(front,x,.343,.06,.018,.006,lamp,.018,20,Q);
  surface(front,x,.271,.046,.08,.038,labelMap(160,78,'#24221e',c=>{c.font='44px SimSun';c.fillStyle='#ddc9a7';c.fillText(names[i],35,56)}))
 }
 finish(front);
 // The inner tray is released through the aperture when the host inspects it.
 box(tray,0,.165,0,.969,.063,.657,lead,.017);
 grainBox(tray,0,.2,0,.917,.016,.617,leather,.007);
 box(tray,0,.179,.324,.962,.067,.02,edge,.005);
 for(const s of [-1,1]){
  box(tray,s*.452,.222,0,.035,.044,.628,iron,.009);
  box(tray,s*.453,.24,0,.014,.012,.606,edge,.003);
  for(let j=0;j<6;j++)box(tray,s*.384,.214,-.176+j*.072,.05,.011,.014,bronze,.003)
 }
 finish(tray);tray.visible=false;
 const archive=group(tray,0,.209,0);
 const keylight=new T.PointLight(0xffdeb2,0,1.65,1.59);keylight.position.set(-.37,.94,.705);root.add(keylight);
 const base=group(archive),top=group(archive,0,.157,-.173),locks=[];
 const coating=labelMap(384,384,'#ededed',(c,w,h)=>{
   for(let i=0;i<200;i++){c.fillStyle='#534d421f';c.fillRect(rand()*w,rand()*h,rand()*15,1)}
 },2900);coating.roughness=.54;coating.metalness=.19;
 const logo=tag(0),waybill=labelMap(768,320,'#e4d7b7',()=>{});
 const steel=metal(0x827867,.48,.45);
 box(base,0,.028,0,.636,.05,.397,iron,.015);
 for(const s of [-1,1]){
  box(base,0,.092,s*.181,.621,.115,.018,coating,.005);
  box(base,s*.299,.092,0,.022,.115,.351,coating,.005)
 }
 rim(base,0,.146,0,.633,.394,.011,.027,.011,lead).rotation.x=-Q;
 const lift=group(archive);
 box(lift,0,.155,0,.576,.014,.336,felt,.005);
 for(const s of [-1,1]){
  box(base,s*.278,.091,0,.033,.122,.393,steel,.006);
  box(base,s*.299,.087,0,.04,.085,.399,lead,.005);
  box(base,s*.301,.15,0,.025,.023,.399,lead,.004);
  cyl(base,s*.278,.071,.199,.006,.003,edge,.006,8,Q);
  box(base,s*.324,.087,0,.017,.044,.141,steel,.005);
  cyl(base,s*.185,.148,-.181,.013,.097,brass,.013,18,0,Q);
  const clip=group(archive,s*.227,.088,.202);locks.push(clip);
  box(clip,0,.037,0,.047,.086,.013,steel,.004);
  box(clip,0,.036,.007,.026,.054,.007,iron,.002);
  cyl(clip,0,.002,.006,.007,.054,edge,.007,14,0,Q);
  box(clip,0,.081,-.006,.037,.01,.019,brass,.002);
  finish(clip)
 }
 surface(base,0,.09,.191,.161,.078,logo);
 const strap=tex(0xa89b82,hide,.72,.002);
 box(top,0,.053,.173,.644,.084,.405,coating,.019);
 box(top,0,.014,.173,.637,.015,.398,lead,.004);
 box(top,0,.006,.173,.60,.009,.36,paint,.005);
 for(const s of [-1,1]){
  box(top,s*.27,.096,.173,.052,.012,.36,strap,.003);
  for(let k of [-1,1]){
   box(top,s*.271,.059,.173+k*.2,.052,.084,.017,edge,.003);
   box(top,s*.298,.051,.173+k*.171,.059,.089,.065,steel,.012);
   cyl(top,s*.27,.105,.173+k*.14,.006,.005,brass,.006,10)
  }
  box(top,s*.073,.11,.061,.019,.043,.032,edge,.004);
  box(top,s*.225,.053,.373,.059,.052,.022,edge,.004)
 }
 box(top,0,.132,.061,.157,.021,.029,iron,.008);
 sticker(top,0,.0956,.217,.218,.109,logo);
 // A field tag travels with the lid. Its top edge follows the hinge in the open position.
 surface(top,0,.0001,.17,.432,.197,waybill,0,Q);
 for(const s of [-1,1]){
  box(top,s*.247,.001,.164,.023,.009,.31,lead,.003);
  for(const k of [-1,1])cyl(top,s*.247,-.002,.164+k*.132,.006,.004,brass,.006,10)
 }
 finish(base);finish(top);
 const print=landmarks.map((x,i)=>labelMap(768,320,'#e9dfc6',(c,w,h)=>{
  c.fillStyle=inks[i];c.fillRect(0,0,145,h);stamp(c,72,102,42,i);
  c.textAlign='center';c.fillStyle='#ede0bd';c.font='bold 57px Georgia';c.fillText(['07','09','03'][i],72,214);c.font='18px Georgia';c.fillText('PARCEL',72,263);
  c.textAlign='left';c.fillStyle=inks[i];c.strokeStyle=inks[i];c.lineWidth=2;c.strokeRect(161,15,592,288);
  c.font='bold 53px SimSun';c.fillText(x.tag,193,91);
  c.font='25px Georgia';c.fillText(codes[i],193,131);
  c.fillRect(192,153,519,2);c.font='bold 34px SimSun';c.fillText(x.part+'　/　'+x.keepsake,194,214,493);
  c.font='26px SimSun';c.fillText(['白姨　·　寄给七号车','阿川　·　引航站备品','林工　·　夜班留存'][i],195,270);
  c.save();c.translate(655,88);c.rotate(-.21);c.strokeStyle=c.fillStyle='#923c2fbb';c.lineWidth=4;c.beginPath();c.arc(0,0,55,0,tau);c.stroke();c.font='bold 29px SimSun';c.fillText('收讫',-30,10);c.restore()
 },750));
 const emblems=[logo.map,tag(1).map,tag(2).map];
 // Removable tray liners. A recovered or installed piece leaves its impression behind.
 const parts=[],trinkets=[],linings=[];
 const brassRing=metal(0xc9a36c,.54,.36),copper=metal(0xb76b3d,.61,.38);
 const diagonal=labelMap(448,121,'#c9ad79',c=>{
  c.fillStyle='#473531';c.font='bold 49px SimSun';c.fillText('北　港　备　件',38,65);
  c.font='22px Georgia';c.fillText('H A R B O U R      /      0 9',43,103)
 },210);
 for(const i of [0,1,2]){
   const part=group(lift,-.131,.174,.005),gift=group(lift,.133,.174,.013),liner=group(lift,0,.162,0);
   parts.push(part);trinkets.push(gift);linings.push(liner);
   box(liner,-.131,.004,0,.232,.009,.266,paper,.004);
   box(liner,.133,.004,.013,.242,.01,.221,tex(0x746752,lin,.94,.002),.004);
   for(let s of [-1,1])box(liner,s*.132,.011,.006,.235,.005,.023,strap,.002);
   if(i) {
    const mtl=i===1?brassRing:edge;
    cyl(liner,.133,.01,.013,.079,.004,ebony,.079,40);
    cyl(gift,0,.01,0,.08,.017,mtl,.08,64);
    const ink=labelMap(384,384,i===1?'#1e3038':'#213b32',c=>{
      c.fillStyle=c.strokeStyle='#e5c9a1';c.textAlign='center';c.font='bold 62px SimSun';c.fillText(i===1?'北 港':'枞 林',192,124);
      c.font='bold 115px Georgia';c.fillText(i===1?'09':'03',192,239);c.font='bold 26px Georgia';c.fillText(i===1?'P I E R':'R I D G E',192,290);
      c.beginPath();c.arc(192,192,179,0,tau);c.lineWidth=6;c.stroke()
    },170);
    mesh(gift,new T.CircleGeometry(.071,52),ink,0,.019,0,-Q);
    ring(gift,0,.02,0,.075,.004,mtl,Q);
    for(let j=0;j<32;j++){const a=tau*j/32;cyl(gift,.077*Math.cos(a),.020,.077*Math.sin(a),.001,.002,brass,.001,7)}
   }
   if(i===0){
    // Weather-stripping coils, waxed wrapping, ticket and unseparated stub.
    cyl(liner,-.131,.009,.005,.084,.003,ebony,.084,42);
    for(let j=0;j<6;j++){
     const r=.036+j*.0088;
     lathe(part,0,.004,0,[[r,0],[r,.045],[r+.0078,.045],[r+.0078,0],[r,0]],j%2?slate:paint,52)
    }
    cyl(part,0,.025,0,.034,.041,paper,.034,40);
    cyl(part,0,.046,0,.029,.003,ebony,.029,32);
    box(part,0,.052,0,.046,.006,.182,paper,.003);
    sticker(part,0,.0554,0,.043,.153,labelMap(112,396,'#d8c299',c=>{
     c.fillStyle='#5e443a';c.font='bold 61px SimSun';['密','封','条'].forEach((a,j)=>c.fillText(a,27,108+j*79));c.fillRect(19,305,74,4);
     c.font='23px Georgia';c.fillText('07',39,346)
    },110));
    gift.rotation.y=-.101;
    box(gift,0,.003,0,.211,.003,.125,paper,.001);
    sticker(gift,0,.005,0,.211,.125,labelMap(830,460,'#e2d4b2',c=>{
     c.fillStyle='#365048';c.fillRect(0,0,830,80);c.fillStyle='#f7eac7';c.font='bold 34px Georgia';c.fillText('N O R T H E R N    R A I L W A Y',44,55);
     c.fillStyle='#243834';c.font='bold 70px SimSun';c.fillText('松 岭  →  白鸟湾',48,199);
     c.font='28px Georgia';c.fillText('SONGLING                  WHITE BAY',52,250);
     c.fillStyle='#873e32';c.font='bold 55px SimSun';c.fillText('07 车　16A   靠窗',51,364);
     c.translate(774,121);c.rotate(Q);c.font='bold 34px Georgia';c.fillText('Nº 087214',25,0)
    },580));
    for(let j=-7;j<=7;j++)box(gift,.069,.0054,j*.008,.0018,.0004,.004,bronze)
   }else if(i===1){
    // A lacquered cable spool bundled for salt-air transport.
    cyl(part,0,.009,0,.097,.012,lead,.097,44);
    for(let j=0;j<9;j++)ring(part,0,.019+j*.0047,0,.086,.0031,copper,Q);
    for(let j=0;j<12;j++)ring(part,0,.06,0,.035+j*.0046,.00245,j%3===0?brassRing:copper,Q);
    cyl(part,0,.035,0,.036,.063,paint,.036,32);ring(part,0,.067,0,.033,.004,edge,Q);
    box(part,0,.073,.034,.197,.004,.051,paper,.002);sticker(part,0,.0753,.034,.188,.048,diagonal);
    tube(part,[[.08,.037,-.019],[.105,.045,-.064],[.04,.052,-.091],[-.014,.074,-.096]],.0033,copper,18);
   }else{
    // Inspection stamp and ceramic block of the older dam relay.
    box(part,0,.017,0,.183,.031,.202,iron,.009);
    box(part,0,.046,-.01,.136,.063,.127,clay,.012);
    box(part,0,.078,-.01,.128,.014,.119,enamel,.005);
    for(const k of [-1,1])for(const j of [-1,0,1]){
      const x=j*.052,z=k*.083;
      box(part,x,.041,z,.027,.021,.036,edge,.003);
      cyl(part,x,.054,z,.009,.007,nickel,.009,8);
      box(part,x,.058,z,.011,.001,.002,iron)
    }
    sticker(part,0,.0853,-.01,.11,.092,labelMap(350,298,'#263e38',c=>{
     c.fillStyle=c.strokeStyle='#e1d8ad';c.lineWidth=4;c.strokeRect(12,12,325,272);
     c.font='bold 50px SimSun';c.fillText('枞林水电',69,84);c.font='bold 50px Georgia';c.fillText('RLY   /   03',46,167);c.font='38px SimSun';c.fillText('备用继电器',75,237)
    },390))
   }
   for(const item of [part,gift,liner])finish(item)
 }
 const dialog=document.createElement('dialog'),style=document.createElement('style');
 dialog.id='parcel';dialog.setAttribute('aria-label','回收舱');
 style.textContent=`
 body:has(#parcel[open]) #hud{visibility:hidden}
 #parcel{width:100vw;max-width:none;height:100dvh;max-height:none;inset:0;margin:0;background:transparent;backdrop-filter:none;box-shadow:none;border:none;border-radius:0;padding:0;overflow:hidden}
 #parcel::backdrop{background:transparent}
 #parcel[open]{display:grid;grid-template-columns:1fr clamp(290px,26vw,352px)}
 #parcel .freight{align-self:center;margin:12px 12px 12px 0;max-height:calc(100dvh - 24px);padding:19px;display:grid;gap:13px;border:1px solid #d8c4a535;background:#1b211ff7;box-shadow:0 8px 33px #0005;border-radius:13px;overflow:auto;touch-action:pan-y}
 #parcel .freight>div{display:flex;gap:6px;justify-content:space-between;align-items:center}
 #parcel .freight small{letter-spacing:2px;color:#ddc096;font-size:11px}
 #parcel p{font-size:13px;margin:0;color:#cec5b5}
 #parcel h2{font:600 21px/1.34 SimSun,serif;margin:0}
 #parcel button{flex:1;color:#e4dbc9;font-size:13px;padding:8px 3px;border:1px solid #ddd2bc3f;background:#ffffff03;border-radius:7px;cursor:pointer}
 #parcel button:hover,#parcel button[aria-pressed=true]{border-color:#d5ad6a7f;background:#ddbb7f25;color:#f6dbaa}
 #parcel button:disabled{opacity:.4;cursor:default}
 #parcel button[data-p=close]{flex:0 0 44px;padding:6px 1px}
 #parcel button[data-p=keep]{background:#e0c292;color:#322619;font-weight:bold}
 #parcel .parcelStage{position:relative;min-height:0;touch-action:none}
 #parcel .parcelStage span{position:absolute;bottom:17px;left:50%;transform:translateX(-50%);width:max-content;max-width:95%;text-align:center;font-size:12px;border-radius:7px;padding:7px 11px;background:#1c1a16cf;color:#ebdcc4;pointer-events:none}
 @media(max-width:900px),(max-height:520px){
 #parcel[open]{grid-template-columns:1fr 258px}
 #parcel .freight{padding:11px;margin:6px;max-height:calc(100dvh - 12px);gap:8px}
 #parcel button{font-size:12px;padding:7px 1px}#parcel p{font-size:12px}
 }
 @media(max-width:660px) and (min-height:501px){
 #parcel[open]{grid-template-columns:1fr;grid-template-rows:1fr auto}
 #parcel .freight{max-height:50dvh}
 }
 `;
 document.head.append(style);body.append(dialog);
 dialog.innerHTML='<div class="parcelStage"><span>拖动查看侧面　·　点击箱盖开合</span></div><section class="freight"><div><small>回收舱　/　07</small><button data-p="close">返回</button></div><div>'+names.map((a,i)=>'<button data-station="'+i+'">'+a+'</button>').join('')+'</div><h2></h2><p></p><div><button data-p="lid"></button><button data-p="zoom"></button></div><p></p><button data-p="keep"></button><button data-p="journal">回到窗景手记</button></section>';
 const stage=dialog.querySelector('.parcelStage'),texts=dialog.querySelectorAll('p'),find=k=>dialog.querySelector('[data-p="'+k+'"]');
 let selected=0,opened=true,closeup=false,alpha=0,delta=0,start=0,total=0,drag=null,last=-1,viewing=false;
 function used(i){return i===0?S.demister:S.places[i].restored}
 function refresh(){
  const x=landmarks[selected],p=S.places[selected];
  dialog.querySelectorAll('[data-station]').forEach((b,j)=>{
   b.disabled=!S.places[j].found;b.setAttribute('aria-pressed',String(j===selected))
  });
  dialog.querySelector('h2').textContent=x.name;
  texts[0].textContent=x.find;
  texts[1].textContent=x.part+(used(selected)?'已用于'+(!selected?'窗底除雾条':x.work):'留在箱内')+'。'+x.keepsake+(p.display?'已摆在窗前。':'收在箱内。');
  find('keep').textContent=p.display?'收回'+x.keepsake:'摆上'+x.keepsake;
  find('zoom').textContent=closeup?'看全箱':'近看实物';
  find('lid').textContent=opened?'合上箱盖':'打开箱盖';
 }
 function choose(i){
  selected=i;coating.color.setHex(hues[i]);logo.map=emblems[i];waybill.map=print[i].map;
  opened=true;closeup=false;alpha=0;start=performance.now();total=0;delta=0;
  refresh();cue('latch')
 }
 function inspect(i){
  if(inMotion||flight.active||S.travel||tour.active)return;
  let first=S.places.findIndex(p=>p.found);
  if(first<0){showBook('window');return}
  const k=i!==''&&i!==undefined&&S.places[+i]?.found?+i:here().found?S.site:first;
  if(terminal)closeModal();if(hiddenUI())silent(false);
  fridge=false;fridgeStep=null;choose(k);viewing=true;tray.visible=true;keylight.intensity=.51;
  modal('parcel');preview(0)
 }
 function reset(){
  if(dialog.open||!viewing)return;
  viewing=false;tray.visible=false;front.position.z=0;keylight.intensity=0;cam.clearViewOffset();drag=null;
  cam.position.copy(pos);cam.rotation.set(pitch,yaw,0,'YXZ');cam.fov=normalFov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function lid(){opened=!opened;closeup=false;refresh();cue(opened?'unseal':'latch')}
 function zoom(){closeup=!closeup;opened=true;refresh()}
 dialog.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.station!==undefined)return choose(+b.dataset.station);
  switch(b.dataset.p){
   case 'close':closeModal();reset();break;
   case 'lid':lid();break;
   case 'zoom':zoom();break;
   case 'keep':roadAction('keep',String(selected));refresh();break;
   case 'journal':closeModal();reset();showBook('window');break
  }
 });
 dialog.addEventListener('close',reset);
 dialog.addEventListener('cancel',e=>{e.preventDefault();closeModal();reset()});
 stage.onpointerdown=e=>{drag=[e.clientX,delta];stage.setPointerCapture(e.pointerId)};
 stage.onpointermove=e=>{if(drag)delta=clamp(drag[1]+(e.clientX-drag[0])*.003,-.56,.56)};
 stage.onpointerup=e=>{if(drag&&Math.abs(e.clientX-drag[0])<5)lid();drag=null};
 stage.onpointercancel=()=>drag=null;
 function preview(dt){
  const time=(performance.now()-start)/1000;
  const slide=T.MathUtils.smootherstep(time,0,.68);
  tray.position.z=-.341+.902*slide;
  front.position.z=tray.position.z+.341;
  const target=opened&&time>.51?1:0;
  total=clamp(total+(target?1:-1)*dt*1.19,0,1);
  const p=T.MathUtils.smootherstep(total,.18,1);
  lift.position.y=-.104*(1-T.MathUtils.smootherstep(p,.39,.98));
  top.rotation.x=-1.93*p;
  for(const a of locks)a.rotation.x=1.28*T.MathUtils.smoothstep(total,0,.24);
  for(let j=0;j<3;j++){
   const show=selected===j;
   parts[j].visible=show&&!used(j);trinkets[j].visible=show&&!S.places[j].display;linings[j].visible=show;
  }
  alpha=lerp(alpha,closeup?1:0,1-Math.exp(-8*dt));
  const dy=.76+alpha*.145;
  const cx=1.295+.83*Math.sin(delta+.145),cz=.561+.79*Math.cos(delta+.145);
  const focus=V(-1.295,.427-alpha*.053,.55-alpha*.081);
  cam.position.set(-cx,.432+dy,1.051-cz);cam.lookAt(focus);
  const w=innerWidth,h=innerHeight,rect=stage.getBoundingClientRect(),distance=cam.position.distanceTo(focus);
  cam.fov=2*Math.atan((.97-alpha*.30)*Math.max(h/rect.width,(.91-alpha*.21)*h/rect.height)/(2*distance))*180/pi;
  cam.setViewOffset(w,h,.5*(w-rect.width),.5*(h-rect.height),w,h);cam.updateMatrixWorld()
 }
 animators.push((t,dt)=>{
  const mask=S.places.reduce((v,p,i)=>v|(p.found?1<<i:0),0);
  if(last!==mask){last=mask;for(let i=0;i<3;i++)marks[i].color.setHex(mask&(1<<i)?0xbfd8aa:0x48453e)}
  if(dialog.open)preview(dt);else reset()
 });
 function hit(ray){
  if(!ray.intersectBox(bounds,scratch))return null;
  const t=scratch.distanceTo(ray.origin);
  return t>0&&t<2.45?{kind:'parcel',name:last>0?'打开回收舱':'回收舱 · 查看窗外线索',t}:null
 }
 return {open:inspect,hit}
})();
