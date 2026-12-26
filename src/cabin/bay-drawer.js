// The drawer is a view of the galley. Only the normal stove action can
// consume an ingredient or advance the clock. No inventory lives here.
const bayDrawer=(()=>{
 const panel=document.createElement('dialog');
 panel.id='bayDrawer';panel.setAttribute('aria-labelledby','drawerTitle');
 panel.innerHTML=`
  <div id="drawerView"></div>
  <section>
   <div class="drawerLine"><small id="drawerRoom"></small><button id="drawerMove"></button></div>
   <div class="drawerLine"><h2 id="drawerTitle">胡桃木矮柜</h2><span id="drawerPots"></span></div>
   <div id="drawerStock"></div><p id="drawerCount"></p>
   <div id="drawerKitchen">
   <label for="drawerRecipe">取料做饭</label>
   <select id="drawerRecipe"></select>
   <p id="drawerCost"></p><p id="drawerMenu"></p>
   </div>
   <p id="drawerNotice" role="status"></p>
   <div class="drawerLine" id="drawerActions"><button id="drawerBack" autofocus>合上</button><button id="drawerCook">取料做饭 · 1 小时</button></div>
   <div class="drawerLine" id="drawerConfirm" hidden><button id="drawerMoveCancel">取消</button><button id="drawerMoveApply">确认搬动</button></div>
  </section>`;
 body.append(panel);
 const view=$('drawerView'),cook=$('drawerCook'),recipe=$('drawerRecipe');
 for(const k of ['stew','bun','salad','pie'])recipe.add(new Option(pantry[k][0],k));
 let session=null,closing=null;
 function reachable(c){
  if(!c?.length)return false;
  if(rvModsMod.bay.inWinter(c)&&winterSeat.enabled&&pos.x< -2.126)return false;
  const x=pos.x-c[0]/100,z=pos.z-c[1]/100,a=c[2]*Q;
  return Math.hypot(x,z)<=1.85&&x*Math.sin(a)+z*Math.cos(a)>.19
 }
 function current(){
  return session&&session.owner===S&&session.preview===rigPreview&&snowBay.atCabinet()&&
   session.place===snowBay.location()&&session.unit.root.visible&&!inMotion&&!S.travel
 }
 function blocked(){
  if(snowBay.temporary())return '试住时可以看储备，回到自己的房车再开火。';
  if(protectedRoad!==null||roadConflict)return '旅程暂时无法保存，请先到旅记备份。';
  if(S.dish)return '桌上还有'+pantry[S.dish][0]+'，先吃完或收进餐盒。';
  const [,cost,,,device]=pantry[recipe.value];
  if(device&&!has(device))return '还需要安装'+blueprints[device].title+'。';
  return affordable(cost)?'':'还缺材料，'+shortOf(cost)+'。'
 }
 function paint(){
  const winter=snowBay.elsewhere(),target=snowBay.destination(),moving=!!session.target;
  const room=moving?!winter:winter;
  $('drawerRoom').textContent=(moving?'试摆':'二层')+'　/　'+(room?'冬储舱':'听雪舱');
  $('drawerMove').hidden=moving;
  $('drawerMove').disabled=!Array.isArray(target);
  $('drawerMove').textContent=Array.isArray(target)?(winter?'搬回听雪舱':'搬到冬储舱'):target;
  $('drawerKitchen').hidden=$('drawerActions').hidden=moving;
  $('drawerConfirm').hidden=!moving;
  const {food,water,green}=S.bag,rates=winterRates();
  const {goods}=rvModsMod.stockQuote(S.bag,'menu',false,rates);
  $('drawerStock').textContent='食材 '+food+'　净水 '+water+'　鲜蔬 '+green;
  $('drawerCount').textContent=Math.max(food,water,green)>2?'全车共用 · 临时取出每样最多 2 份':'全车共用 · 与厨房和冬储舱同步';
  $('drawerPots').textContent='可炖 '+winterRoom.pots()+' 锅汤';
  $('drawerMenu').textContent='炖汤与蔬菜派两餐'+(Object.keys(goods).length?'还缺 '+joinGoods(goods):'的食材已备齐');
  const [name,cost]=pantry[recipe.value],why=blocked();
  $('drawerCost').textContent='本餐用 '+joinGoods(cost);
  $('drawerNotice').textContent=moving?'确认后搬到'+(room?'冬储舱窗边。':'听雪舱。')+'不扣料，不推进时间。':why||'做好后端到窗边，合上抽屉不消耗物资。';
  $('drawerNotice').classList.toggle('warn',!moving&&!!why);
  cook.textContent=recipe.value==='stew'?'取料炖汤 · 1 小时':'取料做饭 · 1 小时';
  cook.setAttribute('aria-label','做'+name+'，用时 1 小时');cook.disabled=moving||!!why
 }
 function pose(unit,t){
  const z=.14*T.MathUtils.smoothstep(t,0,1);
  if(!t)unit.updateStock({});
  if(unit.drawer.position.z===z)return;
  unit.drawer.position.z=z;
  if(t===0||t===1)renderer.shadowMap.needsUpdate=true
 }
 function open(unit,place){
  if(session||terminal||inMotion||tour.active||!unit.root.visible||!snowBay.atCabinet())return;
  if(!reachable(place))return msg('靠近矮柜有黄铜把手的一侧，再按 E。');
  if(closing){pose(closing.unit,0);closing=null}
  unit.updateStock??=makeBayProvisions(unit.drawer);
  unit.updateStock(S.bag);
  session={unit,place,owner:S,preview:rigPreview,t:0};
  recipe.value='stew';paint();modal(panel.id);focus();
  cue('drawerOpen',session.pan)
 }
 function stop(){
  if(!session)return;
  const {unit,t,pan}=session;
  if(current()&&t>0){closing={unit,t};cue('drawerClose',pan)}
  else pose(unit,0);
  session=null;cam.clearViewOffset()
 }
 function exit(){stop();if(panel.open)closeModal()}
 function focus(){
  const [x,z,turn]=session.target||session.place,a=turn*Q;
  const w=innerWidth,h=innerHeight;
  if(w!==session.w||h!==session.h){
   const rect=view.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
   const scale=Math.max(1,Math.min(rect.width/.89,rect.height/.79));
   Object.assign(session,{w,h,pan:(cx/w-.5)*1.6,left:w/2-cx,top:h/2-cy,
    fov:2*Math.atan(h/(2*(session.target ? .72 : .975)*scale))*180/pi})
  }
  // Inspect from the free space in front, keeping the original walk pose.
  const offset=session.target ? .96 : .51;
  cam.position.set(x/100+offset*Math.sin(a),session.target?3.76:4.00,z/100+offset*Math.cos(a));
  cam.rotation.set(session.target?-.71:-Math.atan2(.89,.385),a,0,'YXZ');
  cam.fov=session.fov;cam.setViewOffset(w,h,session.left,session.top,w,h);cam.updateMatrixWorld()
 }
 function preview(target){
  session.target=target;session.w=0;session.t=0;
  pose(session.unit,0);
  if(!target)session.unit.updateStock(S.bag);
  paint();focus();
  cue(target?'drawerClose':'drawerOpen',session.pan);
  $(target?'drawerMoveCancel':'drawerBack').focus()
 }
 $('drawerMove').onclick=()=>{
  if(!current()||session.target)return;
  const target=snowBay.destination();
  if(Array.isArray(target))preview(target);else paint()
 };
 $('drawerMoveCancel').onclick=()=>{if(current()&&session.target)preview(null)};
 $('drawerMoveApply').onclick=()=>{
  if(!current()||!session.target)return;
  if(!snowBay.transfer(session.target)){
   $('drawerNotice').textContent='未能保存，矮柜仍在原处。可重试或取消。';
   $('drawerNotice').classList.add('warn');return
  }
  exit();cue('latch');ui();
  msg('矮柜已搬'+(snowBay.elsewhere()?'到冬储舱窗边':'回听雪舱')+'，按 2 可以前往。',3150)
 };
 function back(){if(current()&&session.target)preview(null);else exit()}
 recipe.onchange=paint;
 $('drawerBack').onclick=exit;
 view.onclick=back;
 panel.addEventListener('cancel',e=>{e.preventDefault();back()});
 panel.addEventListener('close',()=>{if(!panel.open)stop()});
 cook.onclick=()=>{
  if(!panel.open||!current()||cook.disabled)return;
  if(blocked()||!checkRoadRevision()){paint();return}
  const id=recipe.value;
  exit();roadAction('cook',id)
 };
 animators.push((_,dt)=>{
  if(session){
   if(!panel.open||!current()){exit();return}
   if(!session.target){
    session.t=$('steady').checked?1:Math.min(1,session.t+dt/.39);
    pose(session.unit,session.t)
   }
   focus()
  }else if(closing){
   closing.t=$('steady').checked||terminal||!snowBay.atCabinet()?0:Math.max(0,closing.t-dt/.30);
   pose(closing.unit,closing.t);if(!closing.t)closing=null
  }
 });
 return {open,reachable,get serving(){return !!(session&&!session.target||closing)},get destination(){return session?.target}}
})();
