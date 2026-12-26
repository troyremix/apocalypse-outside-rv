// The bottom larder occupies the plinth below the oven. The fridge
// drawer remains dedicated to parcel recovery, even in a fully fitted RV.
const foodStow=(()=>{
 const {slots,foods}=rvModsMod.provisions;
 const labels={cold:'冰箱',dry:'食品柜',winter:'冬储舱',bulk:'保温底仓'},names={food:'食材',water:'净水',green:'鲜蔬'};
 const x=2.15675,centre=.38,front=new T.Group(),tray=new T.Group(),packs=[];
 const liner=tex(0x565b4f,lin,.96,.002),rim=metal(0x928779,.43,.55);
 const keep=seed;
 grainBox(front,0,.111,.718,1.31,.169,.048,dark,.009);
 seed=keep;
 for(const d of [-1,1]){
  box(front,d*.193,.131,.768,.018,.018,.052,bronze,.004);
  box(tray,d*.627,.107,centre,.017,.137,.602,iron,.005);
  box(tray,d*.616,.171,centre,.011,.009,.602,rim,.003);
  box(tray,d*.204,.094,centre,.011,.113,.58,bronze,.005)
 }
 box(front,0,.131,.795,.444,.018,.022,brass,.008);
 box(front,0,.066,.745,.195,.038,.006,bronze,.003);
 face(front,0,.066,.749,.178,.03,.003,mat(0xffffff,{map:canvasMap(384,64,c=>{
  c.fillStyle='#c2a171';c.fillRect(0,0,384,64);c.fillStyle='#352b21';c.textAlign='center';c.font='bold 46px serif';c.fillText('保  温  底  仓',192,48)
 })}));
 box(tray,0,.044,centre,1.25,.021,.617,liner,.004);
 box(tray,0,.112,.084,1.23,.115,.016,iron,.003);
 batch(front);batch(tray);
 scene.add(front);front.position.set(x,0,1.8);front.rotation.y=pi;front.add(tray);tray.visible=false;
 const tape=tex(0x453e30,lin,.91,.001);
 for(const [i,k] of foods.entries()){
  const g=new T.Group(),canvas=tex([0xaa784e,0x55787f,0x738254][i],lin,.85,.002);
  const card=canvasMap(512,224,()=>{});
  box(g,0,.103,centre,.384,.097,.52,canvas,.024,3);
  box(g,0,.142,centre,.378,.017,.504,tape,.008);
  box(g,0,.151,centre,.381,.019,.512,canvas,.009);
  for(const d of [-1,1]){
   const z=centre+d*.167;
   box(g,0,.162,z,.379,.006,.045,tape,.002);
   box(g,.081*d,.166,z,.048,.009,.056,rim,.003);
   box(g,.081*d,.17,z,.028,.007,.046,tape,.002);
   box(g,d*.189,.11,z,.006,.095,.045,tape,.003)
  }
  face(g,0,.161,centre,.27,.118,.008,mat(0xffffff,{map:card})).rotation.x=-Q;
  batch(g);tray.add(g);g.position.x=(i-1)*.41;
  packs.push({g,k,card,n:-1})
 }
 const bulb=new T.PointLight(0xffe5bf,0,1.32,1.65);
 bulb.position.set(x+.27,.72,.44);scene.add(bulb);
 function refresh(){
  for(const pack of packs){
   const {g,k,card}=pack,n=shelfStock().bulk[k];
   if(n===pack.n)continue;
   pack.n=n;g.visible=n>0;if(!n)continue;
   const c=card.image.getContext('2d');
   c.fillStyle='#e2d3af';c.fillRect(0,0,512,224);
   c.strokeStyle=c.fillStyle='#443e2d';c.lineWidth=3;c.setLineDash([9,6]);c.strokeRect(11,11,490,202);
   c.font='bold 53px serif';c.textAlign='center';c.fillText(names[k]+'   /   份',256,77);
   c.font='bold 93px monospace';c.fillText(String(n),256,177,438);card.needsUpdate=true
  }
 }
 const panel=document.createElement('dialog');panel.id='foodStow';panel.setAttribute('aria-label','分柜理货');
 panel.innerHTML='<div id="stockView"></div><section><div class="stockTop"><span>食物储备　/　分柜理货</span><button id="stockBack">收起</button></div>'+
 '<nav>'+Object.entries(labels).map(([k,v])=>'<button data-bay="'+k+'">'+v+'</button>').join('')+'</nav>'+
 '<h2 id="stockTitle"></h2><div id="stockNumbers"></div><p id="stockNotice" role="status"></p>'+
 '<div class="stockBase"><button id="stockReset">恢复均放</button><button id="stockCook">去做饭</button></div></section>';
 document.body.append(panel);
 const stage=$('stockView'),back=$('stockBack'),reset=$('stockReset'),note=$('stockNotice');
 let session=null,t=0;
 const blocked=()=>!!(rigPreview||protectedRoad!==null||roadConflict);
 function paint(line=''){
  const id=pantryLook,s=shelfStock()[id],prefs=S.bins;
  $('stockTitle').textContent='全车可炖 '+winterRoom.pots()+' 锅汤';
  for(const el of panel.querySelectorAll('[data-bay]')){
   const key=el.dataset.bay;
   el.disabled=key==='winter'&&!winterRoom.enabled;el.setAttribute('aria-pressed',String(id===key))
  }
  $('stockNumbers').innerHTML=foods.map(k=>{
   const cap=slots[id][k],priority=prefs[k],first=priority===id;
   const reserved=priority==='winter'&&!winterRoom.enabled;
   const hint=!cap?'不存放':Number.isFinite(cap)?'可放 '+cap+' 份':'密封储备';
   const status=priority==='mix'?'均放':reserved?'均放 · 待展开':labels[priority]+'优先';
   return '<article><div><b>'+names[k]+'　'+s[k]+'</b><span> / 全车 '+S.bag[k]+'</span><small>'+hint+'　·　'+status+'</small></div>'+
    (cap?'<button data-store="'+k+'" aria-pressed="'+first+'" '+(blocked()?'disabled':'')+'>'+(first?'已优先 ✓':'优先放这')+'</button>':'')+'</article>'
  }).join('');
  reset.disabled=blocked()||foods.every(k=>prefs[k]==='mix');
  note.textContent=line||(blocked()?'仅查看，暂时不能调整收纳。':'冰箱先留一锅汤用的 2 份食材和 1 份净水。其余按偏好收纳，满架后存入底仓。理货不耗时。')
 }
 function sort(key){
  if(!session||session.owner!==S||blocked())return;
  const old=S.bins;
  try{
   const place=old[key]===pantryLook?'mix':pantryLook;
   transact('storeFirst',key==='reset'?'reset':key+':'+place);
   if(!storedTrip&&!fieldTrial&&!saveRoad())throw Error('未能保存，保留原来的收纳。');
   paint();cue('caseMove',-.29)
  }catch(e){S.bins=old;paint(e.message)}
 }
 function focus(){
  const w=innerWidth,h=innerHeight;
  if(session.w!==w||session.h!==h){
   const r=stage.getBoundingClientRect();
   const [cx,cy,cz,a,b,c,width,height]=({
    cold:[-fx,1.27,-.26,-fx,1.236,1.168,1.42,1.61],
    dry:[-binX,2.07,.48,-binX,2.091,1.452,.94,.87],
    winter:[-2.22,3.76,0,-4.324,3.771,0,3.37,2.04],
    bulk:[x,.961,.39,x,.101,.795,1.68,1]
   })[pantryLook];
   const distance=Math.hypot(a-cx,b-cy,c-cz),scale=Math.max(1,Math.min(r.width/width,r.height/height));
   Object.assign(session,{w,h,cx,cy,cz,a,b,c,left:(w-r.width)/2-r.left,top:(h-r.height)/2-r.top,
    fov:2*Math.atan(h/(2*distance*scale))*180/pi})
  }
  cam.position.set(session.cx,session.cy,session.cz);cam.lookAt(session.a,session.b,session.c);
  cam.fov=session.fov;cam.setViewOffset(w,h,session.left,session.top,w,h);cam.updateMatrixWorld()
 }
 function choose(id){
  if(id===pantryLook||!Object.hasOwn(labels,id)||id==='winter'&&!winterRoom.enabled)return;
  pantryLook=id;session.w=0;fridge=id==='cold';fridgeStep=fridge?{t:1}:null;
  paint();focus();cue(fridge?'unseal':id==='bulk'?'drawerOpen':'caseMove',-.28)
 }
 function visit(id='cold'){
  if(session||terminal||inMotion||S.travel||flight.active||tour.active||benchmark.active||hiddenUI())return;
  session={owner:S,fridge,step:fridgeStep,cabinet:living.cabinet.isOpen};
  modal(panel.id);choose(id);back.focus()
 }
 function stop(){
  if(!session)return;
  if(session.owner===S){
   fridge=session.fridge;fridgeStep=session.step;living.cabinet.reset(session.cabinet);
   cue(pantryLook==='bulk'?'drawerClose':'latch',-.28)
  }else if(fridgeStep?.t===1&&!fridgeStep.at){fridge=false;fridgeStep=null}
  session=null;pantryLook='';cam.clearViewOffset()
 }
 function exit(){stop();if(panel.open)closeModal()}
 panel.addEventListener('close',()=>{if(!panel.open)stop()});
 panel.addEventListener('cancel',e=>{e.preventDefault();exit()});
 back.onclick=stage.onclick=exit;
 panel.onclick=e=>{
  if(e.target.dataset.bay)choose(e.target.dataset.bay);
  if(e.target.dataset.store)sort(e.target.dataset.store)
 };
 reset.onclick=()=>sort('reset');
 $('stockCook').onclick=()=>{exit();galleyHob.show()};
 animators.push((_,dt)=>{
  if(session){
   if(!panel.open||session.owner!==S||S.travel){exit();return}
   focus()
  }
  if(!t&&pantryLook!=='bulk')return;
  const draw=pantryLook==='bulk';
  t=$('steady').checked||!draw&&terminal?+draw:clamp(t+(draw?1:-1)*dt/.37,0,1);
  const fraction=t*t*(3-2*t);
  tray.visible=t>0;front.position.z=1.8-.612*fraction;bulb.intensity=.59*fraction;
  if(draw)refresh()
 });
 const bounds=new T.Box3(V(x-.658,.024,.986),V(x+.658,.197,1.109)),point=V();
 function hit(r){
  if(player!=='walk'||!r.intersectBox(bounds,point))return;
  const t=r.origin.distanceTo(point);
  if(t<2.48)return {t,kind:'foodCase',name:'拉开保温底仓 · 分柜理货'}
 }
 return {visit,hit}
})();
