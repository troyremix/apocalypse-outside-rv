// Sealed stock never occupies the six places for drinks in use. Spending
// tickets, fitting a row and taking a replacement are separate actions.
const stockDrawer=(()=>{
 const {drinks,stock,reserveTotal,reserveCost,expandReserve,reservePrice,RESERVE_WIDTH:width}=drinkMod;
 const panel=document.createElement('dialog');
 panel.id='reserve';panel.setAttribute('aria-label','饮品储备抽屉');
 panel.innerHTML='<div class="stockHead"><div><h2>饮品储备</h2><span id="stockCount"></span></div>'+
  '<button id="stockExpand"></button><button id="stockExit">返回 <kbd>Esc</kbd></button></div>'+
  '<section><div id="stockAlert" role="alert" hidden></div><div id="stockList">'+drinks.map((d,i)=>'<button data-stock="'+i+'"><span>'+d.label+
  ' <b></b></span><small>'+d.ml+' ml</small></button>').join('')+'</div>'+
  '<div class="stockFoot"><div id="stockNote" role="status"></div><button id="stockTake" hidden></button><button id="stockOne"></button>'+
  '<button id="stockCase"></button><button id="stockMix"></button></div></section>';
 body.appendChild(panel);
 const choices=[...panel.querySelectorAll('[data-stock]')];
 let owner=null,after=null,selected=2,slide=0,stamp=0,noticeUntil=0;
 function paint(note=''){
  const {counts,rows}=S.reserve,total=reserveTotal(S),room=width*rows-total;
  const cash=S.bag.cash,one=reservePrice(selected,1),six=reservePrice(selected,6),mix=reservePrice(-1,6);
  $('stockCount').textContent=total+' / '+rows*width+' 件　·　路票 '+cash;
  choices.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===selected));b.querySelector('b').textContent='× '+counts[i];
   b.title=drinks[i].name+'　'+drinks[i].ml+' ml　·　储备 '+counts[i]+' 件'
  });
  const cost=reserveCost(S),extend=$('stockExpand');
  extend.disabled=!cost||Object.keys(cost).some(k=>S.bag[k]<cost[k]);
  extend.innerHTML=cost?'<span>加装一排　+12</span><small>'+Object.entries(cost).map(([k,n])=>
   '<span'+(S.bag[k]<n?' class="short"':'')+'>'+stores[k]+' '+n+'</span>').join('　')+'</small>':'已装满三排';
  extend.title=cost?'现有 '+Object.keys(cost).map(k=>stores[k]+' '+S.bag[k]).join('　'):'容量 36 件';
  $('stockOne').disabled=room<1||cash<one;
  $('stockCase').disabled=room<6||cash<six;
  $('stockMix').disabled=room<6||cash<mix;
  $('stockOne').innerHTML='单件<small>'+one+' 路票</small>';
  $('stockCase').innerHTML='整箱 6 件<small>'+six+' 路票 · 省 '+one+'</small>';
  $('stockMix').innerHTML='六款各 1<small>'+mix+' 路票 · 省 '+(drinks.reduce((n,d)=>n+d.cost,0)-mix)+'</small>';
  const missing=cost&&Object.keys(cost).filter(k=>S.bag[k]<cost[k]).map(k=>stores[k]+' '+(cost[k]-S.bag[k])).join('、');
  const hint=!room?(missing?'扩容还差'+missing+'，可在交易页补齐。':cost?'本排已满，可以加装下一排。':'抽屉已满。喝完一瓶再取储备。'):
   cash<one?'路票不足。喝完后仍可取用已有储备。':
   room<6?'还可存 '+room+' 件，整箱需要 6 个空位。':'常温储存。按 8 喝完后可取用储备。';
  const ready=!S.drinks[selected].ml&&counts[selected]>0;
  $('stockTake').hidden=!ready;
  $('stockTake').innerHTML='取用储备<small>'+drinks[selected].label+' · 23 °C</small>';
  $('stockAlert').hidden=true;
  $('stockNote').hidden=ready;
  $('stockNote').textContent=note||hint;
  noticeUntil=note?cabinNow()+2300:0
 }
 function show(back=null,i=selected){
  if(owner||terminal||inMotion||S.travel||tour.active||flight.active||benchmark.active||hiddenUI())return;
  if(living.busy){msg('等茶杯放稳再拉开抽屉。');return}
  owner=S;after=back;selected=i;
  reserveRack.load();stamp=cabinNow();body.classList.add('atReserve');
  modal('reserve');panel.focus({preventScroll:true});paint();cue('reserveOpen')
 }
 function exit(){
  if(!owner)return;
  const back=owner===S?after:null;
  owner=null;after=null;
  body.classList.remove('atReserve');
  if(panel.open)closeModal();
  stamp=cabinNow();cue('reserveClose');
  if(back&&!terminal)back()
 }
 function choose(i){
  if(i<0)return;
  selected=i;
  const d=drinks[i];
  paint(d.name+' · '+d.ml+' ml　储备 '+S.reserve.counts[i]+' 件')
 }
 function confirmStock(action){
  const edit=applyRoadEdit(action);
  if(!edit.ok&&!edit.blocked){
   paint();
   $('stockAlert').textContent=edit.error||roadWriteNotice('未能保存，物资和路票已保留。稍后可以重试。');
   $('stockAlert').hidden=false;noticeUntil=cabinNow()+4200
  }
  return edit.ok
 }
 function order(i,n){
  if(owner!==S)return;
  const before={rows:S.reserve.rows,counts:S.reserve.counts.slice()};
  const price=reservePrice(i,n);
  if(!confirmStock(()=>stock(S,i,n)))return;
  reserveRack.load(before);ui();cue(n===1?'cupDown':'reserveCase');
  paint((i===-1?'六款混装':drinks[i].label)+' +'+n+'　·　花费 '+price+' 路票')
 }
 $('stockTake').onclick=()=>{
  if(owner!==S||!S.reserve.counts[selected]||!confirmStock(()=>drinkMod.change(S,selected,'exchange')))return;
  reserveRack.load();drinkTray.refresh();cue('cupLift');
  paint(drinks[selected].label+'已补到'+drinkMod.spots[S.drinks[selected].spot]+' · 23 °C')
 };
 $('stockExpand').onclick=()=>{
  if(owner!==S)return;
  const before={rows:S.reserve.rows,counts:S.reserve.counts.slice()};
  if(!confirmStock(()=>expandReserve(S)))return;
  reserveRack.load(before);ui();cue('reserveFit');
  paint('已加装第 '+S.reserve.rows+' 排　·　可存 '+S.reserve.rows*width+' 件')
 };
 choices.forEach((b,i)=>b.onclick=()=>choose(i));
 $('stockOne').onclick=()=>order(selected,1);
 $('stockCase').onclick=()=>order(selected,6);
 $('stockMix').onclick=()=>order(-1,6);
 $('stockExit').onclick=exit;
 panel.onclick=e=>{if(e.target===panel&&slide===1)choose(reserveRack.pick(e.clientX,e.clientY))};
 panel.oncontextmenu=e=>{e.preventDefault();exit()};
 panel.addEventListener('cancel',e=>{e.preventDefault();exit()});
 window.addEventListener('keydown',e=>{
  if(!panel.open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(!['Digit0','Escape','KeyM','ArrowLeft','ArrowRight'].includes(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(e.code==='KeyM')soundToggle();
  else if(e.code.startsWith('Arrow'))choose((selected+(e.code==='ArrowRight'?1:-1)+drinks.length)%drinks.length);
  else exit()
 },true);
 animators.push(()=>{
  if(!owner&&slide===0)return;
  if(owner&&(owner!==S||!panel.open))exit();
  const now=cabinNow(),dt=Math.max(0,now-stamp);stamp=now;
  slide=clamp(slide+(owner?dt/560:-dt/390),0,1);
  reserveRack.frame(slide);
  if(!owner)return;
  if(noticeUntil&&now>=noticeUntil)paint();
  cam.position.set(reserveRack.center,1.20,-.50);
  cam.rotation.set(-.65,pi,0,'YXZ');
  cam.fov=2*Math.atan(Math.max(.334,.537/cam.aspect))*180/pi;
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
 });
 return {show}
})();
