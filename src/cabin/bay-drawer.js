// The drawer is a view of the galley. Only the normal stove action can
// consume an ingredient or advance the clock. No inventory lives here.
const bayDrawer=(()=>{
 const panel=document.createElement('dialog');
 panel.id='bayDrawer';panel.setAttribute('aria-labelledby','drawerTitle');
 panel.innerHTML=`
  <div id="drawerView"></div>
  <section>
   <small>二层　/　听雪舱</small>
   <div class="drawerLine"><h2 id="drawerTitle">胡桃木矮柜</h2><span id="drawerPots"></span></div>
   <div id="drawerStock"></div><p id="drawerCount"></p>
   <label for="drawerRecipe">取料做饭</label>
   <select id="drawerRecipe"></select>
   <p id="drawerCost"></p><p id="drawerMenu"></p>
   <p id="drawerNotice" role="status"></p>
   <div class="drawerLine"><button id="drawerBack" autofocus>合上</button><button id="drawerCook">取料做饭 · 1 小时</button></div>
  </section>`;
 body.append(panel);
 const view=$('drawerView'),cook=$('drawerCook'),recipe=$('drawerRecipe');
 for(const k of ['stew','bun','salad','pie'])recipe.add(new Option(pantry[k][0],k));
 let session=null,closing=null;
 function reachable(c){
  if(!c?.length)return false;
  const x=pos.x-c[0]/100,z=pos.z-c[1]/100,a=c[2]*Q;
  return Math.hypot(x,z)<=1.85&&x*Math.sin(a)+z*Math.cos(a)>.19
 }
 function current(){
  return session&&session.owner===S&&session.preview===rigPreview&&snowBay.inside&&
   player==='walk'&&session.place===snowBay.storage()&&session.unit.root.visible&&!inMotion&&!S.travel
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
  const {food,water,green}=S.bag,rates=winterRates();
  const {goods}=rvModsMod.stockQuote(S.bag,'menu',false,rates);
  $('drawerStock').textContent='食材 '+food+'　净水 '+water+'　鲜蔬 '+green;
  $('drawerCount').textContent=Math.max(food,water,green)>2?'全车共用 · 抽屉内每样展示最多 2 份':'全车共用 · 与厨房和冬储舱同步';
  $('drawerPots').textContent='可炖 '+winterRoom.pots()+' 锅汤';
  $('drawerMenu').textContent='炖汤与蔬菜派两餐'+(Object.keys(goods).length?'还缺 '+joinGoods(goods):'的食材已备齐');
  const [name,cost]=pantry[recipe.value],why=blocked();
  $('drawerCost').textContent='本餐用 '+joinGoods(cost);
  $('drawerNotice').textContent=why||'做好后端到窗边，合上抽屉不消耗物资。';
  $('drawerNotice').classList.toggle('warn',!!why);
  cook.textContent=recipe.value==='stew'?'取料炖汤 · 1 小时':'取料做饭 · 1 小时';
  cook.setAttribute('aria-label','做'+name+'，用时 1 小时');cook.disabled=!!why
 }
 function pose(unit,t){
  const z=.14*T.MathUtils.smoothstep(t,0,1);
  if(!t)unit.updateStock({});
  if(unit.drawer.position.z===z)return;
  unit.drawer.position.z=z;
  if(t===0||t===1)renderer.shadowMap.needsUpdate=true
 }
 function open(unit,place){
  if(session||terminal||inMotion||tour.active||!unit.root.visible||!snowBay.inside||player!=='walk')return;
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
  const {place:[x,z,turn]}=session,a=turn*Q;
  const w=innerWidth,h=innerHeight;
  if(w!==session.w||h!==session.h){
   const rect=view.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
   const scale=Math.max(1,Math.min(rect.width/.89,rect.height/.79));
   Object.assign(session,{w,h,pan:(cx/w-.5)*1.6,left:w/2-cx,top:h/2-cy,
    fov:2*Math.atan(h/(2*.975*scale))*180/pi})
  }
  // Inspect from the free space in front, keeping the original walk pose.
  cam.position.set(x/100+.51*Math.sin(a),4.00,z/100+.51*Math.cos(a));
  cam.rotation.set(-Math.atan2(.89,.385),a,0,'YXZ');
  cam.fov=session.fov;cam.setViewOffset(w,h,session.left,session.top,w,h);cam.updateMatrixWorld()
 }
 recipe.onchange=paint;
 $('drawerBack').onclick=exit;
 view.onclick=exit;
 panel.addEventListener('cancel',e=>{e.preventDefault();exit()});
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
   session.t=$('steady').checked?1:Math.min(1,session.t+dt/.39);
   pose(session.unit,session.t);focus()
  }else if(closing){
   closing.t=$('steady').checked||terminal||!snowBay.inside?0:Math.max(0,closing.t-dt/.30);
   pose(closing.unit,closing.t);if(!closing.t)closing=null
  }
 });
 return {open,reachable}
})();
