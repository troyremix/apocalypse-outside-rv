// This is a view over the open journal. Keep its scroll position and all
// transactions in the original page. Preview state never enters the save.
const glassTrial=(()=>{
 const hits=[[.48,.91],[.574,.38],[.82,.46],[1.213,1],[1.274,.49],[1.62,.45],[1.948,.67]];
 function leave(restore=true){
  if(!paneTrial)return;
  const {source,view}=paneTrial;
  paneTrial=null;glassSample();deskCatch.rotation.x=0;
  book.classList.remove('tryGlass');view.remove();
  if(restore)source.focus({preventScroll:true})
 }
 function listen(fitted){
  if(!paneTrial)return;
  const trial=paneTrial;
  trial.fitted=fitted;trial.start=performance.now();
  $('glassOld').setAttribute('aria-pressed',String(!fitted));
  $('glassNew').setAttribute('aria-pressed',String(fitted));
  $('glassSound').textContent=muted?'开声音':'静音';
  $('glassSound').setAttribute('aria-pressed',String(!muted));
  $('glassBuild').disabled=!fitted||!affordable(blueprints.frame.parts);
  $('glassBuy').disabled=!fitted||S.bag.cash<discount(blueprints.frame.price);
  const calm=$('steady').checked||drinkMod.cupSips(S)>=4;
  $('glassCue').textContent=fitted?'夹层窗　·　内雾散开，风声变轻':calm?'原车窗　·　留意窗框下沿和敲击声':'原车窗　·　留意窗扣和杯中倒影';
  $('glassTip').textContent=fitted?'点窗型重放同一阵风　·　任选一种安装方式':'点「夹层窗」免费试装　·　再次点击可重放';
  glassSample(trial)
 }
 async function sound(){
  const owner=paneTrial;
  await soundToggle();
  if(owner&&paneTrial===owner)listen(owner.fitted)
 }
 function install(action){
  if(!paneTrial||!paneTrial.fitted||paneTrial.owner!==S)return;
  leave(false);
  roadAction(action,'frame')
 }
 function show(source){
  if(paneTrial||!book.open||has('frame'))return;
  const {parts,price}=blueprints.frame,cost=discount(price),missing=shortOf(parts);
  const view=document.createElement('section');
  view.id='glassTrial';view.setAttribute('aria-label','夹层全景玻璃试装');
  view.innerHTML=`<div class="glassHead">
    <button id="glassBack">取消试装</button>
    <div><button id="glassOld" title="1　重听原车窗">原车窗</button><button id="glassNew" title="2　重听夹层窗">夹层窗</button></div>
    <button id="glassSound" title="M　开关声音"></button>
   </div>
   <div class="glassFoot">
    <span id="glassCue" role="status"></span>
    <div id="glassCost"><b>夹层全景玻璃</b>　防护 +${blueprints.frame.shield}　·　降低灾变车损</div>
    <div class="glassChoices">
     <button id="glassBuild" class="main">制造安装　${missing||joinGoods(parts)}</button>
     <button id="glassBuy">购置安装　${S.bag.cash<cost?'还差 '+(cost-S.bag.cash):cost} 路票</button>
    </div>
    <small id="glassTip"></small>
   </div>`;
  paneTrial={source,view,owner:S,hits,pulse:-1};
  book.append(view);book.classList.add('tryGlass');
  $('glassOld').onclick=()=>listen(false);
  $('glassNew').onclick=()=>listen(true);
  $('glassSound').onclick=sound;
  $('glassBack').onclick=()=>leave();
  $('glassBuild').onclick=()=>install('build');
  $('glassBuy').onclick=()=>install('buy');
  listen(false);$('glassOld').focus({preventScroll:true})
 }
 function frame(){
  const trial=paneTrial;
  if(trial.owner!==S||!book.open||!trial.view.isConnected){leave(false);return}
  // Look past the tea towards the desk's left-hand brass catch.
  const slim=clamp((1.2-cam.aspect)/.8,0,1);
  // The electronic frame sits immediately in front of the right side
  // of the latch; look through the gap by the computer when installed.
  const album=has('photo');
  cam.position.set(album?-.413:.68,1.159+.067*slim,-.82);
  cam.rotation.set(-.323-.052*slim,album?-.21:.923,0,'YXZ');
  cam.fov=42+slim*19;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const time=(performance.now()-trial.start)/1000;
  trial.pulse=-1;let flex=0;
  if(!$('steady').checked&&time<3)for(const [at,power] of hits){
   const u=time-at;
   if(u<0)break;
   flex+=power*Math.sin(63*u)*Math.exp(-8*u);
   if(power>.55){trial.pulse=u;trial.strength=power*(trial.fitted?.19:1.42)}
  }
  deskCatch.rotation.x=flex*(trial.fitted?.022:.17)
 }
 book.addEventListener('cancel',e=>{
  if(paneTrial){e.preventDefault();e.stopImmediatePropagation();leave()}
 },true);
 book.addEventListener('keydown',e=>{
  if(!paneTrial||e.ctrlKey||e.metaKey||e.altKey)return;
  const fn=({Digit1:'Old',Digit2:'New',KeyM:'Sound',Escape:'Back'})[e.code];
  if(!fn)return;
  e.stopPropagation();e.preventDefault();
  if(!e.repeat)$('glass'+fn).click()
 });
 return {show,frame,leave}
})();
