// A view onto the existing actions, with no second inventory, quest state or clock.
pageNames.install=['安装步骤','tool'];
let installTarget='frame';
function startPage(){
 const hereNow=spotName(),active=S.event,where=active?distress[active.kind][0]:'';
 const card=(title,sub,act,id)=>btn('<span><strong>'+title+'</strong><small>'+sub+'</small></span><i aria-hidden="true">›</i>',act,id,'tripCard');
 const choices=card('开车出发',active?'先处理当前险情':'3 处驻地 · 8 个沿途停车点','tab','map')+
  card(active?'回到险情':'体验末日',where||'风暴、极寒、尸群等 8 种','tab','danger')+
  card('加固房车','玻璃、车门、风暴百叶','cat','加固')+
  card('添置装备','充电器、数据线、工作台与音响','cat','常用');
 let tip,action;
 if(active){
  tip='窗外是'+where+'。可以一直看，想换地点时再处理。';
  action=navTo('选择应对','danger',true)
 }else if(!S.legs&&S.site===0&&affordable(tripCost())){
  tip='第一站推荐北港码头。'+(S.express?'当前为快速迁营。':'自动行驶约 45 秒。')+'抵达后按 X 选一场末日。';
  action=prime('驶向北港 · 燃料 '+tripCost().fuel+' / 4 小时','go',1)
 }else if(!S.rescues){
  tip='在'+hereNow+'就能看一场超级风暴。无需装备，按 X 选择何时结束。';
  action=prime('看超级风暴','warn','storm')
 }else if(!has('frame')){
  tip='先给落地窗加一层玻璃，今后每次遇险都能减少车体损耗。';
  action=prime('看看怎么装','install','frame')
 }else if(!has('bench')){
  tip='有了折叠工作台，就能做电源、净水器和更多设备。';
  action=prime('准备工作台','install','bench')
 }else if(!has('phone')){
  tip='卫星手机可以接收邻居的短信和补给。';
  action=prime('查看手机','install','phone')
 }else{
  tip=lay()?lay().clue:here().restored?'下一段路由你决定。还可以把车停在沿途的八处风景里。':landmarks[S.site].clue;
  action=here().restored&&!lay()?navTo('看沿途地图','stops',true):navTo('去窗边看看','window',true)
 }
 const service=S.hull<100?(S.bag.steel?btn('修车 · 1 金属','repair'):navTo('补充金属','trade')):'';
 return '<section class="tripHome"><div class="tripLead"><h3>今天想做什么？</h3><small>'+hereNow+'　·　车内 23°C</small></div>'+
  '<div class="tripGrid">'+choices+'</div><div class="tripNext"><p>'+tip+'</p>'+action+'</div>'+
  '<div class="tripFoot"><span>车况 '+S.hull+'%　·　燃料 '+S.bag.fuel+'　·　路票 '+S.bag.cash+'</span>'+service+'</div></section>'
}

// Offer a specific way out of a shortage. Purchases and trips always need
// an explicit click and are checked by the regular transaction handler.
function supplyActions(key){
 const [n,price]=offers[key],cost=discount(price),i=({wire:1,steel:0,cloth:0,fuel:3})[key];
 const item=stores[key];
 let actions=S.bag.cash>=cost?btn('买 '+n+' '+item+' · '+cost+' 路票','stock',key):'';
 if(S.event)return actions+(actions?'':navTo('先处理险情再搜寻','danger'));
 if(S.bag.energy<8)return actions+btn('手摇发电 · 2 小时','power');
 return actions+btn('搜寻'+excursions[i][1]+' · +'+loot(i)[key]+' '+item+' / 8 电量 / 2 小时','gather',i)
}
function fuelHelp(cost){
 if(S.event)return rowBox('danger','先处理'+distress[S.event.kind][0],'险情结束后就能开车。',navTo('去处理','danger',true));
 return S.bag.fuel>=cost?'':rowBox('base','燃料不够？','还差 '+(cost-S.bag.fuel)+' 份就够跑这趟。',supplyActions('fuel'))
}
function routePicker(){
 const fuel=tripCost().fuel;
 let txt='<div class="between"><h3>从'+spotName()+'出发</h3><em>剩余燃料 '+S.bag.fuel+'</em></div>'+
  '<p>选好目的地，房车会自动开过去。停车后按 X，任选一场末日。</p>'+fuelHelp(fuel);
 const places=regions.map(([name,desc],i)=>{
  const local=i===S.site,full=!local&&i+S.site===1&&!S.express;
  const sub=local?(lay()?'返回主路 · 1 小时':'目前停在这里'):(full?'沿途观景约 45 秒':'快速转场')+' · 游戏中 4 小时';
  const go=local?(lay()?btn('返回驻地 · 不耗油','layby',0,'',!!S.event):navTo('在这里体验末日','danger')):
    btn('驶往'+name+' · 燃料 '+fuel,'go',i,full?'main':'',!!S.event||S.bag.fuel<fuel);
  return tileBox(local?'pin':'base',name,desc,go,sub,local)
 });
 return txt+gridBox(places,true)+rowBox('map','再看看沿途 8 个停车点','沉没都市、极寒高速、废弃机场等，每处都有一件纪念品。',navTo('沿途地图 · O','stops',true))+
  rowBox('base','松岭 ⇄ 北港',S.express?'已开启快速迁营，直接转场。':'可以从驾驶座、窗边和沙发看公路。按 Esc 提前抵达。',btn(S.express?'改为沿途观景':'改为快速迁营','routeLength'))
}
function scenarioPicker(){
 const intros={storm:'断桥上的雷暴与折断的电杆',ice:'冻雨敲窗，远处的供暖站停了',flood:'洪水涌上高架，漂流箱靠近',horde:'丧尸穿过雪幕，逼近房车',ash:'灰烬弥漫，车单贴上玻璃',virus:'雾里停着一辆失联巴士',infection:'隔离门后传来救援呼叫',radiation:'冷却塔旁卷起一堵尘墙'};
 const symbols=['bolt','snow','rain','danger','peak','radio','lamp','danger'];
 const cards=Object.entries(intros).map(([id,text],i)=>{
  const repeat=here().settled.includes(id);
  return btn(svg(symbols[i])+'<span><strong>'+distress[id][0]+'</strong><small>'+text+'</small></span><em>'+(repeat?'重温':'体验')+' ›</em>','warn',id)
 });
 return '<div class="between"><h3>在'+spotName()+'体验末日</h3><div class="flex">'+(here().settled.length?navTo('换个地方','map'):'')+btn(S.quiet?'恢复随机险情':'暂停随机险情','quiet')+'</div></div>'+
  '<p>点一个场景就能坐到窗前。无需装备，没有倒计时。按 X 选择应对，首次结束会推进 2 小时，重温免费。</p>'+
  '<div class="scenarioGrid">'+cards.join('')+'</div>'
}
function getFitItem(id){
 if(blueprints[id])return blueprints[id];
 const [,title,parts,tip]=beacons[id];
 return {id,title,parts,tip,cat:'加固',pre:'bench'}
}
function fitSteps(id){
 const steps=[];
 for(let it=getFitItem(id);it;it=it.pre&&getFitItem(it.pre))steps.unshift(it);
 return steps
}
function itemActions(it){
 if(has(it.id))return '<em>✓ 已安装</em>';
 const ready=it.parts&&affordable(it.parts),price=discount(it.price||0);
 const craft=ready?btn('制造并安装',beacons[it.id]?'beacon':'build',it.id,'main'):'';
 const buy=price&&S.bag.cash>=price?btn('购置 · '+price+' 路票','buy',it.id,ready?'':'main'):'';
 return craft+buy
}
function installPage(){
 const path=fitSteps(installTarget),goal=path.at(-1),next=path.find(it=>!has(it.id));
 const nav=btn(next?'返回设备列表':'继续挑选','cat',category);
 const chain=path.map(it=>has(it.id)?'<em>✓ '+it.title+'</em>':it===next?'<b>'+it.title+'</b>':it.title).join('　›　');
 let txt='<div class="between"><h3>'+goal.title+'</h3>'+nav+'</div><p>'+goal.tip+'</p><div class="fitChain">'+chain+'</div>';
 if(!next)return txt+rowBox('tick','已安装在房车上','不需要手动放置。',S.event?navTo('返回险情','danger',true):btn('回车里看看','close','','main'));
 if(next.standing>S.bag.rep){
  const j=job();
  return txt+rowBox('flag','声望还差 '+(next.standing-S.bag.rep),'完成一次互助委托可获得 2 声望。'+j[0]+'需要 '+joinGoods(j[2])+'。',affordable(j[2])?prime('交付 · 1 小时','job'):navTo('去交易补货','trade',true))
 }
 const parts=next.parts,short=Object.keys(parts||{}).filter(k=>S.bag[k]<parts[k]);
 const costs=parts?'材料　'+funds(parts):'商队专供　'+discount(next.price)+' 路票';
 txt+=rowBox('tool','这一步 · '+next.title,costs,itemActions(next));
 if(short.length)for(const k of short)txt+=rowBox('box',stores[k]+'还差 '+(parts[k]-S.bag[k]),'有 '+S.bag[k]+'，需要 '+parts[k]+'。',supplyActions(k));
 if(!parts&&S.bag.cash<discount(next.price))txt+=rowBox('box','还差 '+(discount(next.price)-S.bag.cash)+' 路票','卖出多余的材料，或完成一份委托赚路票。',navTo('去交易','trade',true));
 return txt
}
