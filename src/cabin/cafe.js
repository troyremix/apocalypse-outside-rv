// The machine has a second cup. The desk and the brewer always share the
// same two drink records, including across a save during the pour.
const cafe=(()=>{
 const {cupName,blendPlan,prepareBlend,swapCup,drinks}=drinkMod;
 const panel=document.createElement('dialog');
 panel.id='cafe';panel.setAttribute('aria-label','窗边特调');
 panel.innerHTML='<div class="cafeTop"><h2>窗边特调</h2><span id="cafePower"></span>'+
  '<button id="cafePlain"></button><button id="cafeExit">返回 <kbd>Esc</kbd></button></div>'+
  '<section><div id="cafeRecipe"><div><button data-base="5">热拿铁</button><button data-base="3">春涧奶绿</button></div>'+
  '<div><span>奶量</span><button data-milk="50">少奶</button><button data-milk="100">均衡</button><button data-milk="150">多奶</button></div></div>'+
  '<div class="cafeFoot"><div role="status"><strong id="cafeLine"></strong><small id="cafeHint"></small></div>'+
  '<button id="cafeSupply">补原料</button><button id="cafeMake">制作 · 1 车电</button>'+
  '<button id="cafeSwap"></button><button id="cafePassenger">去副驾喝</button><button id="cafeDesk">去窗边喝</button></div></section>';
 body.appendChild(panel);
 const bases=[...panel.querySelectorAll('[data-base]')],milks=[...panel.querySelectorAll('[data-milk]')];
 const title=i=>i===5?'热拿铁':'春涧奶绿';
 let owner=null,base=5,milk=100,started=null,stage=-1;
 function paint(){
  const a=S.blend,active=a&&a.sips<4,busy=started!==null;
  const plan=blendPlan(S,base,milk);
  $('cafePower').textContent='车电 '+S.bag.energy;
  $('cafePlain').textContent=S.drink==='热茶'?'冲普通咖啡':'泡红茶';
  $('cafePlain').disabled=busy;
  $('cafeRecipe').hidden=!!active;
  $('cafeMake').hidden=$('cafeSupply').hidden=!!active;
  $('cafeMake').disabled=!plan.ok;
  $('cafeSwap').hidden=$('cafeDesk').hidden=!active;
  $('cafePassenger').hidden=!active||!S.warmSeat;
  $('cafePassenger').disabled=$('cafeSwap').disabled=$('cafeDesk').disabled=busy;
  if(active){
   $('cafeSwap').textContent=a.served?'换回'+S.drink:'换回'+title(a.base);
   $('cafeDesk').textContent=busy?'制作中…':'去窗边喝';
   $('cafePassenger').textContent=a.served?'去副驾喝':'带特调去副驾';
   $('cafeLine').textContent=title(a.base)+'　·　'+(4-a.sips)*50+' / 200 ml';
   $('cafeHint').textContent=a.served?'特调已送到窗边。原来的'+S.drink+'还在。':'窗边是'+S.drink+'。特调暂放在咖啡机上。'
  }else{
   bases.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.base===base)));
   milks.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.milk===milk)));
   $('cafeLine').textContent=plan.parts.map(({i,ml,stock})=>drinks[i].label+' '+ml+' ml'+(stock?'（开 1 件储备）':'')).join(' ＋ ');
   $('cafeHint').textContent=plan.reason||(plan.parts.map(({i})=>drinks[i].label+'余 '+S.drinks[i].ml+' ml').join(' · ')+
    '　首口精力 +'+plan.spirit+'，饱腹 +'+plan.hunger);
   $('cafeSupply').textContent=plan.missing<0?'补原料':'补'+drinks[plan.missing].label
  }
 }
 function show(){
  if(owner||terminal||inMotion||S.travel||tour.active||flight.active||benchmark.active||hiddenUI())return;
  if(living.busy){msg('等杯子放稳再用咖啡机。');return}
  if(S.blend?.sips<4){base=S.blend.base;milk=S.blend.milk}
  owner=S;body.classList.add('atCafe');paint();modal('cafe');panel.focus({preventScroll:true})
 }
 function exit(){
  if(!owner)return;
  owner=null;started=null;stage=-1;
  body.classList.remove('atCafe');if(panel.open)closeModal()
 }
 function make(){
  if(owner!==S||started!==null||!prepareBlend(S,base,milk))return;
  tea=2;saveRoad();drinkTray.refresh();ui();
  milkFoam.map(base,milk);started=performance.now();paint();cue('cafeStart')
 }
 function toDesk(){
  if(started!==null)return;
  exit();
  const hint=()=>msg('按 T 喝一口'+cupName(S)+'，Shift + T 可以换杯。',3000);
  if(player==='desk'){hint();return}
  recordSeat('desk');teleport('desk',hint)
 }
 bases.forEach(b=>b.onclick=()=>{base=+b.dataset.base;paint()});
 milks.forEach(b=>b.onclick=()=>{milk=+b.dataset.milk;paint()});
 $('cafeExit').onclick=exit;$('cafeMake').onclick=make;$('cafeDesk').onclick=toDesk;
 $('cafePassenger').onclick=()=>{
  if(started!==null||!S.warmSeat)return;
  if(!S.blend?.served&&swapCup(S)){saveRoad();ui()}
  exit();frontSeat.go()
 };
 $('cafeSwap').onclick=()=>{
  if(started!==null||!swapCup(S))return;
  saveRoad();ui();cue('cupDown');paint()
 };
 $('cafeSupply').onclick=()=>{
  const shortage=blendPlan(S,base,milk).missing;
  exit();stockDrawer.show(show,shortage<0?base:shortage)
 };
 $('cafePlain').onclick=()=>{
  if(started!==null)return;
  if(S.blend?.served)swapCup(S);
  drink=S.drink=S.drink==='热茶'?'咖啡':'热茶';
  exit();living.refill();ui();msg(drink+'已送到窗边。坐下按 T 品尝。')
 };
 panel.addEventListener('cancel',e=>{e.preventDefault();exit()});
 panel.oncontextmenu=e=>{e.preventDefault();exit()};
 window.addEventListener('keydown',e=>{
  if(!panel.open||e.altKey||e.ctrlKey||e.metaKey||!['Escape','KeyT','KeyM','KeyC'].includes(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(e.code==='KeyM')soundToggle();
  else if(e.code==='KeyC')toDesk();
  else exit()
 },true);
 animators.push(()=>{
  if(owner&&(owner!==S||!panel.open))exit();
  let t=started===null?-1:(performance.now()-started)/1000;
  if(started!==null){
   const next=t>=4.32?4:t>=3.32?3:t>.52+2.7*(1-milk/200)?2:t>.4?1:0;
   if(stage!==next){
    stage=next;
    if(stage===4){started=null;stage=-1;t=-1;paint();cue('cupDown')}
    else{
     $('cafeLine').textContent=['预热杯身',base===5?'注入冷萃':'注入绿茶','打入热奶泡','出杯'][stage];
     $('cafeHint').textContent=title(base)+' · 牛奶 '+milk+' ml　退出后保留成品';
     if(stage===1||stage===2)cue(stage===1?'cafeFlow':'cafeSteam')
    }
   }
  }
  cafeCounter.view(!!owner,base,milk,t)
 });
 return {show}
})();
