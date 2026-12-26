// A low folding bookrest sits on the mattress. Three spreads cover both
// directions. The curled sheet borrows two of those six print textures.
const bedBook=(()=>{
 const panel=document.createElement('dialog');
 panel.id='bedBook';panel.setAttribute('aria-label','山路短篇');body.append(panel);
 panel.innerHTML=`<div class="bkInfo"><span id="bkCount"></span><span id="bkNotice" role="status"></span></div>
  <button id="bkExit" aria-label="合上书">合上 ${svg('close')}</button>
  <div class="bkTouch"></div>
  <div class="bkTools">
   <button id="bkPrev" aria-label="翻回上一章">← <span>上一章</span></button>
   <button id="bkLamp">${svg('lamp')} <span>书灯</span></button>
   <button id="bkZoom">${svg('diary')} <span>近看</span></button>
   <button id="bkNext" aria-label="翻到下一章"><span>下一章</span> →</button>
  </div><p class="bkWords" id="bkWords" aria-live="polite"></p>`;
 const width=.173,height=.234,center=V(4.554,1.069,-1.408),angle=Math.atan2(.386,.128);
 let mount,spreads,turner,bulb,owner=null,bright=true,zoom=false,shown=0,flip=null,drag=null;
 const root=group(scene);root.visible=false;
 const left=new T.Vector3(),right=new T.Vector3(),target=new T.Vector3();
 let narrow=false;
 function makeStand(){
  const woodwork=new T.Group(),slope=group(woodwork,0,.155,0);
  slope.rotation.x=-.485;
  grainBox(woodwork,0,.002,-.034,.463,.018,.218,oak,.008,0,2.1,3);
  grainBox(slope,0,0,-.025,.419,.283,.014,oak,.006,1,1.53,3);
  grainBox(slope,0,-.132,.003,.414,.016,.066,oak,.005,0,1.3,2);
  for(const s of [-1,1]){
   // The feet nest in the bedding. A brass strut links each to the rear.
   for(const z of [-.108,.037]){
    cyl(woodwork,.204*s,-.054,z,.012,.102,bronze,.012,18);
    cyl(woodwork,.204*s,-.106,z,.021,.011,leather,.021,20)
   }
   rod(woodwork,[.161*s,.014,-.123],[.161*s,.212,-.057],.0055,bronze);
   cyl(woodwork,.205*s,.026,.034,.013,.021,brass,.013,24,0,Q);
   grainBox(slope,s*.091,.001,-.015,.179,.249,.006,sage,.003,1,3.6,3);
   box(slope,s*.089,0,-.007,.175,.237,.012,mat(0xcdbd95),.002);
   for(let j=0;j<5;j++)box(slope,s*.1766,0,-.012+j*.0022,.0003,.235,.00034,j%2?ivory:bronze);
   for(const y of [-.122,.124])rod(slope,[s*.008,y,-.013],[s*.178,y,-.013],.0016,bronze,8);
   for(const y of [-.086,.086])cyl(slope,s*.197,y,-.017,.0033,.002,brass,.0033,16,Q)
  }
  // Blackened brass page stop and a clip light tucked over the head.
  box(slope,0,.117,-.033,.058,.05,.009,iron,.004);
  tube(slope,[[0,.114,-.033],[0,.148,-.024],[0,.158,.017],[0,.143,.046]],.0042,bronze,16);
  box(slope,0,.143,.047,.173,.018,.029,iron,.007,3);
  box(slope,0,.137,.042,.165,.005,.025,brass,.002);
  bulb=basic(0xffecbe);box(slope,0,.134,.04,.154,.002,.015,bulb,.0007);
  for(const x of [-.077,.077])cyl(slope,x,.144,.061,.0025,.0015,brass,.0025,12,Q);
  tube(slope,[[.029,.111,-.009],[.027,.126,-.009],[.039,.145,-.025],[.056,.141,-.038]],.003,mat(0x9a3926),14);
  for(let j=0;j<7;j++)cyl(slope,0,.102-.034*j,-.005,.0036,.005,leather,.0036,12);
  batch(woodwork);root.add(woodwork);
  mount=group(root,0,.155,0);mount.rotation.x=-.485;
  root.position.copy(center);root.position.y-=.155;root.rotation.y=angle;
  function paper(){
   // This canvas is only read by the texture uploader. Keep the painted
   // pixels in host memory to avoid a GPU readback on every page turn.
   const sheet=document.createElement('canvas');sheet.width=960;sheet.height=1280;
   sheet.getContext('2d',{willReadFrequently:true,alpha:false});
   const texture=new T.CanvasTexture(sheet);texture.colorSpace=T.SRGBColorSpace;
   texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
   return texture
  }
  function page(isRight,temporary=false){
   const map=temporary?spreads[0].map:paper();
   const m=new T.MeshStandardMaterial({map,color:0xeeeae0,roughness:.91,emissiveMap:map,emissive:0xffe5b7,emissiveIntensity:.48});
   const g=new T.PlaneGeometry(width,height,42,8);
   const obj=mesh(mount,g,m,0,0,0);obj.castShadow=false;obj.receiveShadow=false;obj.frustumCulled=false;
   return {map,m,g,obj,isRight}
  }
  spreads=[page(false),page(true),page(false),page(true),page(false),page(true)];
  turner=[page(false,true),page(true,true)];
  // Share print maps with the stationary spreads, including at the endpoint.
  // Reverse triangle winding on the verso. It uses the same lit-paper
  // shader as the recto, avoiding a new shader compilation on first flip.
  const ix=turner[1].g.index.array;
  for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+2];ix[i+2]=a}
  for(const p of turner){
   p.map=null;p.obj.visible=false
  }
 }
 function shape(leaf,side,phase=0,reverse=false){
  const {position:p,uv}=leaf.g.attributes;
  const curl=Math.sin(phase*pi),a=phase*pi;
  // Integrate a unit tangent along each short strip. The free edge lags
  // the spine and the lifted corner pulls ahead without stretching the page.
  for(let j=0;j<=8;j++){
   const v=j/8;let x=side*.0017,z=.00065+.0019*curl;
   for(let i=0;i<=42;i++){
    const k=j*43+i,u=i/42;
    if(i){
     const b=a+curl*(.85*(.48-u)+.27*(v-.5))+.215*Math.exp(-u*10)*Math.cos(a);
     x+=side*width/42*Math.cos(b);z+=width/42*Math.sin(b)
    }
    const idx=side<0?j*43+42-i:k;
    p.setXYZ(idx,x,height*(.5-v)+.003*curl*Math.sin(pi*u),z+.00045*Math.sin(v*pi)*u);
    uv.setXY(idx,(side>0)!==reverse?u:1-u,1-v)
   }
  }
  p.needsUpdate=uv.needsUpdate=true;leaf.g.computeVertexNormals()
 }
 let nextPrint=0;
 function printPage(pg,chapter){
  printBedPage(pg.map,chapter,pg.isRight);pg.chapter=chapter;pg.loaded=false;
  if(!pg.set){shape(pg,pg.isRight?1:-1);pg.set=true}
 }
 // Warm just one operation at a time in the unused spread. No new book,
 // bitmap history, or timers survive closing the reader. A rapid turn can
 // paint synchronously and never has to wait for the cache.
 function warmNeighbor(){
  if(nextPrint>awakeTime)return;
  const target=flip?.target??shown,n=roadTales.length;
  for(const dir of [1,-1]){
   const slot=(target+dir+3)%3,chapter=(S.bookLeaf+dir+n)%n;
   if(slot===shown)continue;
   for(let i=0;i<2;i++){
    const pg=spreads[slot*2+i];
    if(pg.chapter!==chapter)printPage(pg,chapter);
    else if(!pg.loaded){renderer.initTexture(pg.map);pg.loaded=true}
    else continue;
    nextPrint=awakeTime+.048;return
   }
  }
  nextPrint=Infinity
 }
 function renderPair(pair,chapter){
  for(let j=0;j<2;j++){
   const pg=spreads[pair*2+j];if(pg.chapter!==chapter)printPage(pg,chapter)
  }
  nextPrint=awakeTime+.098
 }
 function settle(){
  if(flip)shown=flip.target;
  flip=null;
  spreads.forEach((p,i)=>p.obj.visible=(i>>1)===shown);
  for(const p of turner)p.obj.visible=false
 }
 function turn(direction){
  if(flip||!owner||!panel.open||owner!==S)return;
  const old=S.bookLeaf;
  roadAction('read',direction<0?'back':'');
  if(old===S.bookLeaf){
   panel.classList.remove('hush');
   $('bkNotice').textContent='书签保存失败，仍停在原页。';return
  }
  const target=(shown+direction+3)%3;
  renderPair(target,S.bookLeaf);flip={direction,t:0,target};
  const j=direction>0?1:0;
  spreads[shown*2+j].obj.visible=false;
  spreads[target*2+j].obj.visible=true;
  for(const [i,obj] of turner.entries()){
   const printed=i?spreads[target*2+1-j]:spreads[shown*2+j];
   obj.m.map=obj.m.emissiveMap=printed.map;
   obj.obj.visible=true;
   shape(obj,direction,0,!!i)
  }
  if($('steady').checked)settle();
  sync()
 }
 function sync(){
  const [name,...paras]=roadTales[S.bookLeaf];
  $('bkCount').textContent=String(S.bookLeaf+1).padStart(2,'0')+'   /   '+String(roadTales.length).padStart(2,'0');
  $('bkWords').textContent=[name,...paras].join(' ');
  $('bkNotice').textContent=storedTrip||fieldTrial?'临时阅读':'书签 · '+name;
  $('bkLamp').setAttribute('aria-pressed',String(bright));$('bkZoom').setAttribute('aria-pressed',String(zoom));
  $('bkZoom').querySelector('span').textContent=zoom?'全页':'近看';
  $('bkLamp').querySelector('span').textContent=bright?'调暗':'调亮';
  bulb.color.setHex(bright?0xffebac:0xa36f40);
  for(const leaf of [...spreads,...turner])leaf.m.emissiveIntensity=bright?.52:.195
 }
 function start(){
  if(!has('books')||player!=='bed'||owner||inMotion||terminal||S.travel||rigPreview)return;
  if(!mount)makeStand();
  owner=S;shown=0;bright=true;zoom=narrow=innerWidth/innerHeight<1.06;
  if(hiddenUI())silent(false);
  panel.classList.remove('hush');
  renderPair(0,S.bookLeaf);settle();sync();
  root.visible=true;renderer.shadowMap.needsUpdate=true;modal(panel.id);$('bkNext').focus();cue('letter')
 }
 function open(){
  if(!has('books')){showBook('home');return}
  bedSwitch.ready(start)
 }
 function stop(){
  if(!owner)return;
  owner=null;drag=flip=null;root.visible=false;renderer.shadowMap.needsUpdate=true;
  cam.clearViewOffset();cue('latch')
 }
 function exit(){stop();if(panel.open)closeModal()}
 function frame(dt){
  if(!owner)return false;
  if(owner!==S||!panel.open||player!=='bed'||S.travel||rigPreview){exit();return false}
  warmNeighbor();
  if(flip){
   flip.t=Math.min(1,flip.t+dt*1.4);
   const value=flip.t*flip.t*(3-2*flip.t);
   for(let i=0;i<2;i++)shape(turner[i],flip.direction,value,!!i);
   if(flip.t>=1)settle()
  }
  const w=innerWidth,h=innerHeight;
  if(narrow!==(w/h<1.06)){zoom=narrow=!narrow;sync()}
  const scale=Math.min(w/(zoom?.211:.443),h/(zoom?.298:.385));
  target.copy(center);
  if(zoom){
   right.set(Math.cos(angle),0,-Math.sin(angle));
   target.addScaledVector(right,.089)
  }
  left.copy(pos);
  if(zoom)left.addScaledVector(right,.089);
  cam.position.copy(left);cam.lookAt(target);
  cam.fov=2*Math.atan(h/(2*left.distanceTo(target)*scale))*180/pi;
  cam.setViewOffset(w,h,0,.012*h,w,h);cam.updateMatrixWorld();return true
 }
 panel.addEventListener('cancel',e=>{e.preventDefault();exit()});
 panel.addEventListener('close',()=>{if(!panel.open)stop()});
 $('bkLamp').onclick=()=>{bright=!bright;sync();cue('switch')};
 $('bkZoom').onclick=()=>{zoom=!zoom;sync();cue('clothTrack')};
 $('bkPrev').onclick=e=>{if(e.detail<2)turn(-1)};$('bkNext').onclick=e=>{if(e.detail<2)turn(1)};$('bkExit').onclick=exit;
 addEventListener('keydown',e=>{
  if(!panel.open||e.ctrlKey||e.altKey||e.metaKey||!['ArrowRight','ArrowLeft','KeyH','KeyL','KeyM','KeyR','Space','KeyC'].includes(e.code))return;
  e.preventDefault();e.stopPropagation();if(e.repeat)return;
  if(e.code==='KeyH')panel.classList.toggle('hush');
  else if(e.code==='KeyL')$('bkLamp').click();
  else if(e.code==='KeyM')soundToggle();
  else if(e.code==='KeyR')$('bkZoom').click();
  else if(e.code==='KeyC'){exit();seatToggle()}
  else turn(e.code==='ArrowLeft'?-1:1)
 },true);
 const surface=panel.querySelector('.bkTouch');
 surface.onpointerdown=e=>{
  if(drag||e.button!==0||flip)return;
  surface.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 };
 surface.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
  if(Math.abs(dy)>Math.max(42,Math.abs(dx)))return;
  if(Math.abs(dx)>28)turn(dx<0?1:-1);
  else if(e.clientY<innerHeight*.17)panel.classList.remove('hush');
  else turn(e.clientX>innerWidth/2?1:-1)
 };
 surface.onlostpointercapture=surface.onpointercancel=()=>{drag=null};
 // Compress the duvet beneath the actual baseplate and clear the sight
 // line to the page stop. The remainder keeps its original stitching.
 const ux=Math.cos(angle),uz=Math.sin(angle);
 function compress(x,y,z){
  const rx=x-center.x,rz=z-center.z,u=rx*ux-rz*uz,v=rx*uz+rz*ux,s=T.MathUtils.smoothstep;
  const weight=(1-s(Math.abs(u),.228,.307))*s(v,-.25,-.15)*(1-s(v,.112,.317));
  return lerp(y,Math.min(y,.901+Math.max(0,v-.08)*.27),weight)
 }
 return {open,frame,compress,get active(){return !!owner}}
})();
