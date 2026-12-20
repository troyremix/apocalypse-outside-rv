// The passenger borrows the desk's actual cup. There is no second beverage
// record or second serving reward when the player changes seats.
const frontSeat=(()=>{
 const strip=document.createElement('section');
 strip.id='seatStrip';strip.hidden=true;strip.setAttribute('aria-label','副驾暖席');
 strip.innerHTML='<div><strong>副驾暖席</strong><span id="seatNote"></span></div>'+
  '<div><button id="seatFit"></button><button id="seatTrade">去交易</button>'+
  '<button id="seatHeat"></button><button id="seatStyle"></button>'+
  '<button id="seatSip"></button><button id="seatCafe" title="咖啡机 · Shift + T">咖啡机</button></div>';
 $('hints').after(strip);
 const active=()=>player==='passenger'&&!S.travel&&!flight.active&&!tour.active;
 let last='',present=false;
 function paint(){
  const a=S.warmSeat,h=seatHours(),replay=incidentRepeat(),enough=affordable(passengerCost);
  const sips=drinkMod.cupSips(S),name=drinkMod.cupName(S);
  $('seatFit').hidden=!!a;$('seatFit').disabled=!enough||replay;
  $('seatFit').textContent='安装 · '+joinGoods(passengerCost);
  $('seatTrade').hidden=!!a||enough||replay;
  for(const id of ['seatHeat','seatStyle','seatSip','seatCafe'])$(id).hidden=!a;
  if(!a){
   $('seatNote').textContent=replay?'回放结束后可安装':!enough?shortOf(passengerCost):
    '试坐中 · 安装后舒适 +2，可带热饮';
   return
  }
  $('seatNote').textContent='车电 '+S.bag.energy+' · '+(h?'还暖 '+h+' 小时，到时自动关闭':
   replay?'回放结束后可加热':S.bag.energy?'暖 2 小时，精力 +6':'电量不足，羊毛毯仍可用');
  $('seatHeat').disabled=!!h||!S.bag.energy||replay;
  $('seatHeat').textContent=h?'保暖中':'加热 · 1 车电';
  $('seatStyle').textContent='换毯 · '+throwNames[a.style];
  $('seatSip').innerHTML='<kbd>T</kbd>'+(sips<4?name+' '+(4-sips)+'/4':(S.blend?.served?'换回':'续')+S.drink)
 }
 function go(){
  if(inMotion||terminal||flight.active||S.travel||tour.active||benchmark.active)return;
  if(hiddenUI())silent(false);
  if(locked())release();
  if(player==='passenger'){place(destinations.passenger);return}
  recordSeat('passenger');teleport('passenger')
 }
 function use(id){
  if(!active()||inMotion||terminal)return;
  if(id==='seatHeat'&&seatHours())return msg('盖毯还暖 '+seatHours()+' 小时，不会自动续费。');
  if(id==='seatTrade')return showBook('trade');
  if(id==='seatCafe')return cafe.show();
  if(id==='seatSip')return sip();
  if(['seatFit','seatStyle','seatHeat'].includes(id))roadAction(id)
 }
 strip.onclick=e=>{
  const button=e.target.closest('button');
  if(button&&!button.disabled){button.blur();use(button.id)}
 };
 animators.push((t,dt)=>{
  const seated=active();
  passengerTray.update(seated,dt);
  lapThrow.update(seated,S.warmSeat?.style||0,dt);
  if(present!==seated){
   present=seated;last='';body.classList.toggle('atPassenger',seated);
   if(seated)$('toast').classList.remove('live');
   renderer.shadowMap.needsUpdate=true
  }
  const hide=!seated||terminal||inMotion;
  if(strip.hidden!==hide)strip.hidden=hide;
  if(hide)return;
  const b=S.bag;
  const state=[S.warmSeat?.style,seatHours(),b.energy,b.cloth,b.wire,b.steel,incidentRepeat(),
   drinkMod.cupName(S),drinkMod.cupSips(S),S.drink].join('|');
  if(state!==last){last=state;paint()}
 });
 return {go,use,get serving(){return active()&&!!S.warmSeat}}
})();
