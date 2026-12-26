// The sliding partition protects the outer floor until the rails lock.
// Folding a room never removes a blueprint, tool, or stock from the coach.
const craftBay=(()=>{
 const plan=rvModsMod.craftBay,root=group(scene,0,2.60);
 const box3=new T.Box3(),at=V();
 const enabled=()=>!S.travel&&rigHas(activeRig(),'craftbay');
 const inside=()=>skyLoft.active&&player==='walk'&&pos.z< -1.13&&enabled();
 const access=document.createElement('button');
 access.id='craftLayout';access.hidden=true;access.className='btn';
 access.innerHTML=svg('tool')+'布置工坊 <kbd>Z</kbd>';access.onclick=edit;
 $('radioLine').append(access);
 const panel=document.createElement('dialog');
 panel.id='craftEdit';panel.setAttribute('aria-labelledby','craftTitle');
 panel.innerHTML=`<div id="craftScene"></div><section>
   <div><h2 id="craftTitle">工坊侧舱</h2><button id="craftCancel">取消 <kbd>Esc</kbd></button></div>
   <p id="craftStock"></p>
   <div><strong id="craftOrder"></strong><button id="craftSwap">左右互换</button></div>
   <div><p id="craftHint" role="status"></p><button id="craftApply">摆好了</button></div>
  </section>`;
 body.append(panel);
 let model=null,guide=null,draft=0,preview=null,temporarySide=0,positioned=-1,lastStock='',progress=0;
 const leaves=[];
 let rail=0,owner=null;
 root.visible=false;
 function side(){
  if(!rigPreview)return S.craftSide;
  if(preview!==rigPreview){preview=rigPreview;temporarySide=S.craftSide}
  return temporarySide
 }
 function make(){
  model=makeCraftBay();
  root.add(model.shell,model.bench,model.rack);
  for(const sign of [-1,1]){
   // batch bakes world matrices. Attach to the raised floor only afterwards.
   const leaf=new T.Group();
   grainBox(leaf,0,1,0,.52,1.98,.036,dark,.009,1);
   for(let i=-2;i<=2;i++)grainBox(leaf,i*.096,1,.022,.087,1.89,.012,wood,.004,1);
   box(leaf,-sign*.24,1,.033,.014,1.96,.01,brass);
   batch(leaf);leaf.position.set(.55+sign*.26,0,-1.647);
   root.add(leaf);leaves.push({leaf,sign})
  }
 }
 function go(){
  if(!enabled()||inMotion||flight.active||tour.active)return;
  if(terminal)closeModal();if(hiddenUI())silent(false);
  const angle=side()?-.36:.36;
  teleport('walk',()=>msg((rigPreview?'免费试住':'工坊侧舱')+'　·　E 工作台或材料柜　·　Z 调换位置　·　5 下楼',3600),
   [.50,4.08,-1.94,angle,-.35,68])
 }
 function walk(x,z){
  if(!enabled())return false;
  if(progress<1&&pos.z>=-1.13)return false;
  const result=plan.walk(side(),pos.x,pos.z,x,z);
  if(!result)return false;
  pos.set(result[0],4.08,result[1]);return true
 }
 function hit(ray){
  if(!model||!inside())return null;
  let best=null;
  for(const id of ['bench','rack']){
   const {x,z}=model[id].position,w=id==='bench'?.76:.48,d=id==='bench'?.33:.28;
   box3.min.set(x-w,2.60,z-d);box3.max.set(x+w,3.85,z+d);
   if(!ray.intersectBox(box3,at))continue;
   const t=at.distanceTo(ray.origin);
   if(t>2.68||best&&t>=best.t)continue;
   best={kind:'skyloft:'+id,t,name:id==='bench'?'工作台 · 建造设备':'材料柜 · 查看全车库存'}
  }
  return best
 }
 function use(id){
  if(!inside()||inMotion||terminal)return;
  if(rigPreview)return msg('试住时按 Z 查看材料和布置。正式安装后可在这里建造和取用物资。',3500);
  if(id==='bench'){category='工坊';showBook('shop')}
  else if(id==='rack')showBook('works')
 }
 function paint(note=''){
  $('craftOrder').textContent=draft?'左　材料柜　/　右　工作台':'左　工作台　/　右　材料柜';
  $('craftHint').textContent=note||(rigPreview?'试住布置不写入旅程。':'位置互换免费，库存不变。');
  $('craftHint').classList.toggle('warn',!!note);
  $('craftApply').textContent=rigPreview?'试试看':'摆好了'
 }
 function edit(){
  if(terminal||inMotion||!inside()||tour.active)return;
  guide={owner:S,rig:rigPreview};draft=side();
  const {steel,wire,cloth}=S.bag;
  $('craftStock').textContent='全车材料　金属 '+steel+'　元件 '+wire+'　织物 '+cloth;
  paint();modal(panel.id)
 }
 function editing(){return guide&&panel.open&&guide.owner===S&&guide.rig===rigPreview&&inside()}
 function end(){guide=null;cam.clearViewOffset();if(panel.open)closeModal()}
 $('craftCancel').onclick=end;
 panel.addEventListener('cancel',e=>{e.preventDefault();end()});
 $('craftSwap').onclick=()=>{if(editing()){draft=1-draft;paint();cue('latch')}};
 $('craftApply').onclick=()=>{
  if(!editing())return;
  const old=side();
  if(rigPreview)temporarySide=draft;
  else if(old!==draft){
   S.craftSide=draft;
   if(!storedTrip&&!fieldTrial&&!saveRoad()){S.craftSide=old;paint('保存失败，原位置已保留。可重试或取消。');return}
  }
  end();if(old!==draft)cue('latch');
  msg(rigPreview?'只在本次试住中保留。':'工坊已摆好。对准工作台或材料柜按 E。')
 };
 function frame(){
  const rect=$('craftScene').getBoundingClientRect(),w=innerWidth,h=innerHeight;
  const scale=Math.max(1,Math.min(rect.width/3.65,rect.height/2.03));
  cam.position.set(.5,4.27,-1.79);cam.rotation.set(-.47,0,0,'YXZ');
  cam.fov=2*Math.atan(h/(3.6*scale))*180/pi;
  cam.setViewOffset(w,h,w*.5-rect.left-rect.width*.5,h*.5-rect.top-rect.height*.5,w,h);
  cam.updateMatrixWorld()
 }
 function step(upstairs,dt){
  const on=enabled(),show=on&&upstairs;
  // The outside shell travels along the runners when viewed from below.
  // An initial load or a jump into the room always lands on a solid floor.
  const reset=owner!==S||S.travel||$('steady').checked;
  const prev=rail;
  owner=S;
  rail=reset||show?+on:clamp(rail+(on?dt:-dt)/1.28,0,1);
  if(prev!==rail&&!reset&&!show){
   if(prev===0||prev===1)cue('baySlide',on?1:0);
   if(rail===1||rail===0)cue('latch')
  }
  craftSeal.value=+on;
  access.hidden=!show||!inside()||inMotion;
  if(guide&&!editing())end();
  if(root.visible!==show)renderer.shadowMap.needsUpdate=true;
  root.visible=show;
  if(!on){progress=0;return}
  if(!show)return;
  if(!model)make();
  const open=progress;
  progress=$('steady').checked||pos.z< -1.13?1:Math.min(1,progress+dt/.94);
  if(open!==progress){
   const eased=T.MathUtils.smoothstep(progress,0,1);
   for(const {leaf,sign} of leaves){
    leaf.visible=progress<1;
    leaf.position.x=.55+sign*(.26+.55*eased)
   }
   if(progress===1){
    renderer.shadowMap.needsUpdate=true;
    if(open>0&&open<1)cue('latch')
   }
  }
  const value=guide?draft:side();
  if(positioned!==value){
   positioned=value;
   const layout=plan.layout(value);
   for(const k of ['bench','rack'])model[k].position.set(layout[k][0],0,layout[k][1]);
   renderer.shadowMap.needsUpdate=true
  }
  const {steel,wire,cloth}=S.bag,stamp=steel+'/'+wire+'/'+cloth;
  if(stamp!==lastStock){lastStock=stamp;model.stock(S.bag);renderer.shadowMap.needsUpdate=true}
  if(guide)frame()
 }
 return {edit,go,step,walk,hit,use,get inside(){return inside()},get enabled(){return enabled()},
  get extension(){return T.MathUtils.smoothstep(rail,0,1)}}
})();
