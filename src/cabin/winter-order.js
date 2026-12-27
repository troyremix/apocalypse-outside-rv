// The cupboard is a second view of the food already in the coach.
const winterOrder=(()=>{
 const panel=document.createElement('dialog');
 panel.id='winterStock';panel.setAttribute('aria-labelledby','winterTitle');
 panel.innerHTML='<header><div><small>07　/　冬储舱</small><h2 id="winterTitle">补货单</h2></div><span id="winterCash"></span></header>'+
  '<div id="winterNow"></div><p>山野炖汤　·　按锅数备料</p>'+
  '<div class="targets">'+rvModsMod.stockTargets.map(n=>'<button data-pots="'+n+'">'+n+' 锅</button>').join('')+'</div>'+
  '<button id="winterMenu" aria-pressed="false">两餐　'+winterRates().menu.names.join(' ＋ ')+'</button>'+
  '<div id="winterRecipe" hidden></div>'+
  '<label><input id="winterGreens" type="checkbox" aria-describedby="winterStatus"> 另带一箱鲜蔬 <span></span></label>'+
  '<div id="winterQuote" aria-live="polite"></div><p id="winterStatus" role="status"></p>'+
  '<footer><button id="winterBack">放下</button><button id="winterBuy" aria-describedby="winterQuote winterStatus">确认补货</button></footer>';
 body.appendChild(panel);
 const choices=[...panel.querySelectorAll('[data-pots]')],greens=$('winterGreens'),buy=$('winterBuy');
 let owner=null,target=0,order=null;
 function paint(note=''){
  const {food,water,green,cash}=S.bag;
  const rates=winterRates(),pair=target==='menu',menu=rates.menu;
  const {goods,cash:price}=rvModsMod.stockQuote(S.bag,target,greens.checked,rates);
  order={target,greens:greens.checked,cash:price,goods};
  $('winterMenu').setAttribute('aria-pressed',String(pair));
  panel.querySelector('label').hidden=pair;
  $('winterRecipe').hidden=!pair;
  if(pair){
   const devices=menu.devices.map(id=>blueprints[id].title+(has(id)?'已备':'未装'));
   const deficit=Math.max(0,menu.energy-S.bag.energy);
   $('winterRecipe').innerHTML='<p>两餐共需　'+joinGoods(menu.items)+'</p>'+
    '<p>开伙另需　'+devices.join('、')+' · 车电 '+menu.energy+(deficit?'（差 '+deficit+'）':'（充足）')+'</p>'
  }
  $('winterCash').textContent=cash+' 路票';
  $('winterNow').textContent='现有　食材 '+food+'　净水 '+water+'　鲜蔬 '+green;
  for(const b of choices)b.setAttribute('aria-pressed',String(+b.dataset.pots===target));
  panel.querySelector('label span').textContent='+'+offers.green[0]+' 份 · '+discount(offers.green[1])+' 路票';
  $('winterQuote').textContent=price?(pair?'只补　':'')+joinGoods(goods)+'　/　'+price+' 路票':pair?'两餐食材已备足，无需补货。':'已备足 '+target+' 锅，无需补货。';
  const why=!rigHas(S.rig,'winterroom')?'试住期间只看报价，安装后可购买。':
   roadConflict&&!storedTrip&&!fieldTrial?'其他页面已更新存档，请先备份旅程。':
   rvModsMod.stockLimit(S.bag,goods)||(price>cash?'还差 '+(price-cash)+' 路票。可在补给页出售余料。':'');
  buy.disabled=!!why||!price;buy.textContent=price?'确认补货 · '+price+' 路票':'已备足';
  $('winterStatus').textContent=note||why||((has('computer')?'已计电脑折扣':'按补给站单价折算')+(pair?' · 只补食材，不自动做饭':' · 不推进时间'))
 }
 function open(current){
  if(terminal||!winterRoom.enabled||!skyLoft.active||inMotion)return;
  owner=S;target=rvModsMod.stockTargets.find(n=>n>current)||rvModsMod.stockTargets.at(-1);
  greens.checked=false;paint();cue('latch');modal(panel.id)
 }
 for(const b of choices)b.onclick=()=>{target=+b.dataset.pots;paint()};
 $('winterMenu').onclick=()=>{target='menu';greens.checked=false;paint()};
 greens.onchange=()=>paint();
 $('winterBack').onclick=()=>closeModal();
 panel.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
 panel.onclose=()=>{if(!panel.open)owner=order=null};
 buy.onclick=()=>{
  if(!panel.open||buy.disabled||owner!==S||!skyLoft.active||!winterRoom.enabled||S.travel||flight.active)return;
  const real=!storedTrip&&!fieldTrial;
  if(real&&(protectedRoad!==null||!checkRoadRevision())){paint('本页暂时无法存档，未扣路票。请到旅记备份。');return}
  const before={...S.bag},log=S.log.slice();
  try{
   const result=transact('winterOrder',order);
   if(real&&!saveRoad()){
    Object.assign(S.bag,before);S.log=log;
    paint('未能保存补货单，库存和路票已恢复。');return
   }
   closeModal();ui();cue(result.tone);msg(result.line,3850)
  }catch(e){paint(e.message)}
 };
 return {open}
})();
