// A second ring on the actual induction hob. The tasting preview is
// local to this view. All recipe costs go through the normal transaction.
const galleyHob=(()=>{
 const x=2.058,y=.949,z=1.403;
 const place=new T.Group(),pot=new T.Group(),tray=new T.Group();
 const blue=tex(0x345451,grain,.27,.00012),inner=mat(0xe7ddc4,{roughness:.33,metalness:.11});
 const gunmetal=metal(0x827a69,.77,.34),steel=metal(0xb3afaa,.76,.32),rim=metal(0xb7915c,.65,.26);
 const red=mat(0x501e0e,{emissive:0xf45c23,emissiveIntensity:.74}),back=mat(0x171714,{roughness:.66});
 const handles=tex(0x493226,lin,.82,.00027),chip=mat(0xb39364,{roughness:.42,metalness:.58});
 const heatRing=new T.Group();
 for(const r of [.152,.158])ring(heatRing,0,.0019,0,r,.0017,red,Q,0,tau,80);
 batch(heatRing);
 const shells=[];
 for(const full of [false,true]){
  const pan=new T.Group(),cover=new T.Group();
  const skin=full?blue:steel,lip=full?rim:gunmetal,h=full?.134:.109,r=full?.146:.129;
  lathe(pan,0,0,0,[[0,.001],[r-.033,.001],[r-.018,.002],[r-.01,.006],[r-.004,.014],[r-.002,.024],[r,h-.013],[r+.003,h-.009],[r+.003,h-.003],[r,h],[r-.005,h],[r-.009,h-.005]],skin,86);
  lathe(pan,0,0,0,[[r-.005,h],[r-.007,h-.01],[r-.01,.029],[r-.013,.019],[r-.023,.012],[0,.012]],full?inner:gunmetal,86);
  for(const [ty,tr] of [[.005,r-.011],[h-.003,r+.003],[h-.006,r+.004]])ring(pan,0,ty,0,tr,.0013,lip,Q,0,tau,82);
  if(full){
   ring(pan,0,.031,0,r-.002,.001,lip,Q,0,tau,86);
   for(let i=0;i<64;i++){
    const a=i*tau/64;
    box(pan,Math.sin(a)*r,.049,Math.cos(a)*r,.0017,i%4?.008:.013,.0013,blue,.0005).rotation.y=a
   }
  }
  for(const d of [-1,1]){
   const px=d*r,hy=h*.67;
   for(const s of [-1,1]){
    box(pan,px,hy,s*.038,.022,.019,.016,lip,.003);
    ball(pan,px-d*.013,hy,s*.038,.004,.006,.006,lip,10)
   }
   tube(pan,[[px,hy,-.038],[px+d*.028,hy+.009,-.04],[px+d*.033,hy+.01,0],[px+d*.028,hy+.009,.04],[px,hy,.038]],.006,lip,25);
   box(pan,px+d*.033,hy+.011,0,.015,.016,.063,full?handles:back,.006,3)
  }
  lathe(cover,0,0,0,[[0,-.001],[r-.006,-.002],[r+.001,.002],[r+.001,.007],[r-.002,.01],[r-.01,.013],[r-.016,.014],[r-.02,.017],[r*.66,.021],[r*.36,.024],[0,.025]],skin,88);
  ring(cover,0,.007,0,r,.00195,lip,Q,0,tau,74);
  ring(cover,0,.014,0,r-.017,.0015,lip,Q,0,tau,74);
  cyl(cover,0,.026,0,.032,.004,lip,.029);
  cyl(cover,0,.036,0,.011,.019,back,.013);
  lathe(cover,0,.041,0,[[0,0],[.022,.001],[.029,.006],[.03,.012],[.026,.017],[0,.018]],full?handles:back,34);
  cyl(cover,0,.059,0,.006,.0018,lip,.006);
  for(const s of [-1,1])cyl(cover,.072,.023,.009*s,.0033,.0023,back,.0033,12);
  // Rolled lid, steam vents and a three-part pivot pin. The pin is
  // tangent to the rim, so the rear of the lid clears the window sill.
  for(const d of [-1,1]){
   box(pan,d*.024,h-.008,r,.012,.022,.022,lip,.003);
   cyl(cover,.072,-.002,.009*d,.003,.002,back,.003,10)
  }
  rod(pan,[-.034,h,r],[.034,h,r],.0045,lip);
  rod(cover,[-.017,0,r],[.017,0,r],.007,gunmetal);
  box(cover,0,.003,r-.007,.03,.009,.019,lip,.002);
  cyl(cover,0,-.002,0,.011,.005,lip,.012,20);
  box(cover,0,-.0047,0,.013,.0009,.0016,back);
  for(const sr of [r-.014,r-.022,r*.5])ring(cover,0,-.002,0,sr,.00175,skin,Q,0,tau,67);
  const drops=mat(full?0x829587:0xb4ac9d,{metalness:.43,roughness:.067});
  for(let i=0;i<74;i++){
   const a=2.418*i+.11*Math.cos(i*234),d=r*(.13+.76*Math.sqrt(i/74))+.005*Math.sin(i*12.85),radius=.0021+.0015*Math.cos(i*4.6);
   ball(cover,d*Math.cos(a),-.00168,d*Math.sin(a),radius,.67*radius,radius*1.27,drops,7)
  }
  batch(cover);batch(pan);
  const hinge=new T.Group();hinge.add(cover);hinge.position.set(0,h,r);cover.position.z=-r;
  pot.add(pan,hinge);shells.push({pan,hinge,h,r})
 }
 const broth=new T.Group(),season=new T.Group(),bubbles=[];
 const soup=tex(0xb25b28,grain,.235,.00019),film=mat(0xd38842,{roughness:.15,transparent:true,opacity:.63});
 const foods=[tex(0xdd7133,grain,.58,.00024),tex(0x934127,grain,.68,.00016),tex(0xf2cd89,grain,.57,.00024),mat(0x5b7435,{roughness:.48})];
 let n=1973;
 const draw=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 // A shallow rippled surface makes the lamp reflection move with the ladle.
 const surface=new T.PlaneGeometry(.24,.24,38,38);
 const v=surface.attributes.position;
 for(let i=0;i<v.count;i++){
  const a=v.getX(i),b=v.getY(i),d=Math.hypot(a,b);
  if(d>.119)v.setXY(i,a*.119/d,b*.119/d)
 }
 const liquid=mesh(broth,surface,soup,0,0,0,-Q);liquid.castShadow=false;
 ring(broth,0,.0001,0,.118,.0015,film,Q,0,tau,80);
 for(let i=0;i<46;i++){
  const a=i*2.399,d=.103*Math.sqrt((i+1)/47),u=Math.sin(a)*d,w=Math.cos(a)*d;
  const size=.0072+draw()*.006;
  if(!(i%5))cyl(season,u,-.004,w,size,.013,foods[0],size*.87,18).rotation.z=draw()-.5;
  else{
   const obj=box(season,u,-.004+draw()*.005,w,size*1.7,.012+draw()*.007,size*1.38,foods[i%3],.0038,2);
   obj.rotation.set(draw()-.5,a,draw()-.5)
  }
  for(let j=0;j<3;j++){
   const o=ball(season,u+draw()*.013,.003+draw()*.003,w-draw()*.012,.0024,.00095,.0054,foods[3],8);
   o.rotation.set(draw()-.5,draw()*6,draw()-.5)
  }
 }
 const oil=mat(0xe1a246,{roughness:.114});
 for(let i=0;i<97;i++){
  const a=draw()*tau,d=.114*Math.sqrt(draw()),r=.001+draw()*.0025;
  ball(season,Math.sin(a)*d,.001,Math.cos(a)*d,r,.00072,r,oil,6)
 }
 batch(season);broth.add(season);
 const foam=mat(0xeac18c,{roughness:.114,transparent:true,opacity:.46});
 const sample=new T.SphereGeometry(1,10,6),boil=new T.InstancedMesh(sample,foam,34);
 const bead=new T.Object3D();boil.frustumCulled=false;broth.add(boil);
 for(let j=0;j<boil.count;j++)bubbles.push([draw()*tau,.046+draw()*.069,.002+draw()*.004,draw()*2]);
 pot.add(broth);
 const spoon=new T.Group(),handle=tex(0x895631,grain,.47,.00036);
 lathe(spoon,0,0,0,[[0,0],[.013,.002],[.026,.01],[.034,.023],[.032,.026],[.025,.015],[.012,.007],[0,.005]],handle,37);
 tube(spoon,[[0,.021,.027],[0,.038,.054],[0,.065,.075],[0,.123,.141],[0,.183,.208]],.0067,handle,26);
 rod(spoon,[0,.099,.114],[0,.179,.202],.0089,handle);
 rod(spoon,[0,.108,.123],[0,.111,.126],.0094,chip);
 ball(spoon,0,.182,.206,.008,.011,.009,handle,15);
 batch(spoon);pot.add(spoon);
 const old=seed;grainBox(tray,0,.014,0,.342,.027,.328,oak,.018,0,.47,3);seed=old;
 batch(tray);
 const samples={};
 for(const id of ['bun','salad','pie']){
  const meal=supperHit.sample(id);meal.position.y+=.027;tray.add(meal);samples[id]=meal
 }
 place.add(pot,tray,heatRing);scene.add(place);place.position.set(x,y,z);
 const warmth=new T.PointLight(0xffd9ab,0,.95,1.82);
 warmth.position.set(-.19,.412,-.174);place.add(warmth);
 const mist=Array.from({length:21},()=>{
  const blob=new T.Sprite(new T.SpriteMaterial({map:steamTex,color:0xfff5e5,transparent:true,depthWrite:false}));
  blob.renderOrder=4;place.add(blob);return blob
 });
 const panel=document.createElement('dialog');panel.id='galleyHob';panel.setAttribute('aria-label','灶台');
 panel.innerHTML='<div id="hobView" role="button" tabindex="0" aria-label="掀盖或搅拌"></div><section>'+
  '<div class="hobLine"><small id="hobMark"></small><button id="hobExit">收起</button></div>'+
  '<nav>'+Object.entries({stew:'炖汤',bun:'面包',salad:'沙拉',pie:'菜派'}).map(([id,name])=>'<button data-dish="'+id+'">'+name+'</button>').join('')+'</nav>'+
  '<h2 id="hobTitle"></h2><div id="hobBill"></div><div class="hobLine" id="hobExtras"><button id="hobLid">开盖试炖</button><button id="hobPair"></button></div>'+
  '<div id="hobFlame" class="hobLine" hidden><span>试火</span><button data-fire="1">慢煨</button><button data-fire="2">微沸</button><button data-fire="3">翻滚</button></div>'+
  '<p id="hobInfo" role="status"></p><div class="hobLine"><button id="hobRecipes">食谱</button><button id="hobServe">做好端上桌</button></div></section>';
 document.body.append(panel);
 const stage=$('hobView'),toggle=$('hobLid'),pair=$('hobPair'),cook=$('hobServe'),notice=$('hobInfo');
 let session,angle=0,aperture=0,hand=null;
 const cost=()=>session.pair?cookware.pair:pantry[session.id][1];
 const lock=()=>!!(rigPreview||protectedRoad!==null||roadConflict);
 function why(){
  if(lock())return '当前只能试做。回到可保存的房车再开火。';
  const req=pantry[session.id][4];
  if(req&&!has(req))return '需要'+blueprints[req].title+'，可先试试看出品。';
  if(S.dish||session.pair&&S.boxedDish)return '先腾出'+(S.dish?'餐桌。':'冰箱餐盒。');
  if(!affordable(cost()))return shortOf(cost());
  return ''
 }
 function paint(text=''){
  const {id,pair:both,open}=session,stew=id==='stew',recipe=pantry[id],warning=why();
  $('hobMark').textContent=stew?(S.braiser?'珐琅厚底锅':'日用汤锅'):id==='salad'?'冷盘 · 试摆':'烤箱 · 试做';
  $('hobTitle').textContent=recipe[0]+(both?' · 两餐':'');
  for(const el of panel.querySelectorAll('[data-dish]'))el.setAttribute('aria-pressed',String(el.dataset.dish===id));
  $('hobExtras').hidden=!stew;
  $('hobFlame').hidden=!stew||!open;
  for(const el of panel.querySelectorAll('[data-fire]'))el.setAttribute('aria-pressed',String(+el.dataset.fire===session.fire));
  $('hobBill').innerHTML=Object.entries(cost()).map(([k,count])=>'<span class="'+(S.bag[k]<count?'lack':'')+'">'+stores[k]+' <b>'+count+'</b> / 有 '+S.bag[k]+'</span>').join('')+
   '<span>用时 1 小时</span>';
  toggle.textContent=open?'合上锅盖':'开盖试炖';toggle.setAttribute('aria-pressed',String(open));
  pair.disabled=!S.braiser&&(lock()||!affordable(cookware.pan));
  pair.textContent=S.braiser?(both?'两餐 ✓':'留一份到明早'):'换厚底锅 · 2 金属 1 织物';
  pair.setAttribute('aria-pressed',String(both));
  cook.disabled=!!warning;cook.textContent=both?'上桌一份，冷藏一份':'做好端上桌';
  notice.textContent=text||warning||(stew?
   (both?'一次用去 3 份食材，比单煮两次省 1 份。':open?'在汤面上划圈，木勺会跟着走。收起试做不耗料。':S.braiser?'开盖试炖，或一次做好两餐。':'先试试火候。试做不耗时，确认上桌才用料。'):
   '每份饱腹 +'+recipe[2]+'，精力 +'+recipe[3]+'。上桌后按 J 享用。')
 }
 function move(id){
  if(!session||session.id===id)return;
  session.id=id;session.open=false;session.pair=false;session.drag=null;session.w=0;aperture=0;paint();cue('latch')
 }
 function cover(){
  if(!session||session.id!=='stew')return;
  session.open=!session.open;session.drag=null;
  if(session.open)session.bubble=0;
  cue('potCover');paint()
 }
 function fit(){
  const w=innerWidth,h=innerHeight;
  if(w!==session.w||h!==session.h){
   const rect=stage.getBoundingClientRect(),stew=session.id==='stew';
   const scale=Math.max(1,Math.min(rect.width/.652,rect.height/.607)),cz=stew?.441:.397,ty=stew?.194:.088;
   Object.assign(session,{w,h,ty,cz,left:(w-rect.width)/2-rect.left,top:(h-rect.height)/2-rect.top,
    cx:rect.left+rect.width/2,cy:rect.top+rect.height/2,
    fov:2*Math.atan(h/(2*Math.hypot(.586-ty,cz,.057)*scale))*180/pi})
  }
  cam.position.set(x-.057,y+.586,z-session.cz);cam.lookAt(x,y+session.ty,z);
  cam.fov=session.fov;cam.setViewOffset(w,h,session.left,session.top,w,h);cam.updateMatrixWorld()
 }
 function show(){
  if(session||terminal||inMotion||S.travel||flight.active||tour.active||benchmark.active||hiddenUI())return;
  session={owner:S,id:'stew',fire:2,open:false,pair:false,bubble:0,paddle:0,spin:0,cook:false};
  modal(panel.id);paint();fit();$('hobExit').focus();cue('latch')
 }
 function installed(text){if(session){session.open=false;aperture=0;paint(text)}}
 function stop(){
  if(!session)return;session=null;cam.clearViewOffset();aperture=0;cue('potCover')
 }
 function exit(){stop();if(panel.open)closeModal()}
 function stir(a){
  session.spin+=a;session.paddle=1;
  const now=cabinNow();
  if(now-(session.scrape||0)>405){session.scrape=now;cue('ladle',-.21)}
 }
 $('hobFlame').onclick=e=>{
  if(!session||!session.open||!e.target.dataset.fire)return;
  const level=+e.target.dataset.fire;
  if(level===session.fire)return;
  session.fire=level;session.bubble=0;cue('caseMove',-.33);paint()
 };
 stage.onpointerdown=e=>{
  if(!session||session.id!=='stew'||session.drag||e.button!==0)return;
  stage.setPointerCapture(e.pointerId);
  session.drag={p:e.pointerId,a:Math.atan2(e.clientY-session.cy,e.clientX-session.cx),x:e.clientX,y:e.clientY,moved:false}
 };
 stage.onpointermove=e=>{
  const d=session?.drag;if(!d||e.pointerId!==d.p||!session.open)return;
  if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;
  const a=Math.atan2(e.clientY-session.cy,e.clientX-session.cx);
  stir(clamp(Math.atan2(Math.sin(a-d.a),Math.cos(a-d.a)),-.41,.41));d.a=a;d.moved=true
 };
 stage.onpointerup=e=>{
  const d=session?.drag;if(!d||d.p!==e.pointerId)return;
  if(!d.moved){if(session.open)stir(1.62);else cover()}
  session.drag=null
 };
 stage.onpointercancel=()=>{if(session)session.drag=null};
 stage.onkeydown=e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(session?.open)stir(1.62);else cover()}
 };
 panel.addEventListener('cancel',e=>{e.preventDefault();exit()});
 panel.addEventListener('close',()=>{if(!panel.open)stop()});
 panel.querySelector('nav').onclick=e=>{if(e.target.dataset.dish)move(e.target.dataset.dish)};
 $('hobExit').onclick=exit;$('hobRecipes').onclick=()=>{exit();showBook('home')};
 toggle.onclick=cover;
 pair.onclick=()=>{
  if(!session||session.owner!==S||session.id!=='stew'||pair.disabled)return;
  if(!S.braiser){roadAction('braiser');return}
  session.pair=!session.pair;paint()
 };
 cook.onclick=()=>{
  if(!session||!panel.open||session.owner!==S||cook.disabled||session.cook)return;
  if(why()){paint();return}
  session.cook=true;roadAction('cook',session.pair?'twoStews':session.id);
  if(session)session.cook=false
 };
 const shoulder=V(),wrist=V(),axis=V(0,0,1);
 function simmer(time,dt,model){
  if(!hand){
   hand=cupGrip.utensil();
   spoon.add(hand.hand);hand.hand.position.set(0,.133,.151);hand.hand.rotation.x=-.723;
   scene.add(hand.sleeve)
  }
  const steady=$('steady').checked,fire=session.fire,r=(model.r-.007)/.119;
  const h=model.h-(session.pair?.019:.032);
  broth.scale.set(r,1,r);broth.position.y=h;
  if(time>session.bubble){cue('simmer',fire);session.bubble=time+2.32-.41*fire+draw()*.48}
  const last=angle;
  angle=lerp(angle,session.spin,steady?1:1-Math.exp(-dt*11));
  const velocity=angle-last;
  season.rotation.y-=velocity*.48+(steady?0:dt*.07);
  const s=steady?0:time*(.32+.34*fire);
  for(let i=0;i<v.count;i++){
   const u=v.getX(i),w=v.getY(i);
   v.setZ(i,.00065*Math.sin(61*u+44*w+s*5.2+angle)+.00046*Math.sin(91*w-u*54-s*3.1))
  }
  v.needsUpdate=true;surface.computeVertexNormals();
  boil.count=[0,7,18,34][fire];
  for(let j=0;j<boil.count;j++){
   const [a,d,size,t]=bubbles[j],f=(s*1.46+t)%1;
   bead.position.set(Math.sin(a)*d,.0018*f,Math.cos(a)*d);
   bead.scale.setScalar(size*Math.sin(f*pi));bead.updateMatrix();boil.setMatrixAt(j,bead.matrix)
  }
  boil.instanceMatrix.needsUpdate=true;
  session.paddle=steady?(session.drag?1:0):Math.max(0,session.paddle-dt*.82);
  const reach=T.MathUtils.smoothstep(session.paddle,0,.46);
  hand.sleeve.visible=spoon.visible=reach>0;
  if(reach>0){
   const orbit=.056*r;
   spoon.position.set(-orbit*Math.cos(angle)-.106*(1-reach),h-.013+.129*(1-reach),-orbit*Math.sin(angle)-.137*(1-reach));
   spoon.rotation.y=pi+.669-.196*Math.cos(angle);
   hand.hand.localToWorld(wrist.set(.017,-.007,.078));cam.localToWorld(shoulder.set(.34,-.28,.161));
   hand.sleeve.position.copy(wrist);hand.sleeve.quaternion.setFromUnitVectors(axis,shoulder.sub(wrist).normalize())
  }
 }
 let oldModel,oldView;
 animators.push((time,dt)=>{
  if(session&&(session.owner!==S||!panel.open||S.travel)){exit()}
  const id=session?.id||'stew',stew=id==='stew',model=shells[+S.braiser];
  if(!model)return;
  if(model!==oldModel||oldView!==id){
   oldModel=model;oldView=id;
   for(const shell of shells)shell.pan.visible=shell.hinge.visible=shell===model;
   for(const key in samples)samples[key].visible=key===id;
   pot.visible=stew;tray.visible=!stew;renderer.shadowMap.needsUpdate=true
  }
  if(session)fit();
  const raised=!!(session&&stew&&session.open);
  const prior=aperture;
  aperture=!session||$('steady').checked?+raised:clamp(aperture+(raised?dt:-dt)*2.25,0,1);
  model.hinge.rotation.x=1.62*aperture*aperture*(3-2*aperture);
  if(aperture!==prior)renderer.shadowMap.needsUpdate=true;
  heatRing.visible=raised;
  const fire=session?.fire||2;
  red.emissiveIntensity=.09+.29*fire+($('steady').checked?0:.085*Math.sin(time*4.9));
  warmth.intensity=session?(raised?.25:.14):0;
  broth.visible=aperture>.004;
  if(session&&raised&&aperture>.58)simmer(time,dt,model);
  else{spoon.visible=false;if(hand)hand.sleeve.visible=false}
  const steaming=!!session&&(raised&&aperture>.7||!stew&&id!=='salad');
  if(!steaming&&!mist[0].visible)return;
  for(let j=0;j<mist.length;j++){
   const s=mist[j];s.visible=steaming;if(!steaming)continue;
   const f=(time*.453+j*.618)%1,u=j*.623;
   s.position.set(.065*Math.cos(u)+.035*f*Math.sin(4.4*f+u+time),.104+.213*f,.046*Math.sin(u*3)+.02*f);
   s.scale.set(.041+.064*f,.075+.123*f,1);
   s.material.opacity=(stew?.079*fire:.097)*Math.sin(pi*f)*(1-f*.4)
  }
 });
 const area=new T.Box3(V(x-.188,y,z-.156),V(x+.188,y+.193,z+.156)),pt=V();
 function hit(ray){
  if(player!=='walk'||!ray.intersectBox(area,pt))return;
  const t=pt.distanceTo(ray.origin);
  if(t<2.46)return {kind:'hob',name:S.braiser?'珐琅厚底锅 · 一锅两餐':'日用汤锅 · 试做晚餐',t}
 }
 return {show,hit,installed,exit,notice:paint,get active(){return !!session}}
})();
