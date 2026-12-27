// A view onto the existing actions, with no second inventory, quest state or clock.
pageNames.install=['安装步骤','tool'];
let installTarget='frame';
function explorePage(){
 const hereNow=spotName(),active=S.event,where=active?distress[active.kind][0]:'';
 const card=(title,sub,act,id)=>btn('<span><strong>'+title+'</strong><small>'+sub+'</small></span><i aria-hidden="true">›</i>',act,id,'tripCard');
 const choices=card('开车出发',active?'先处理当前险情':'3 处驻地 · '+turnouts.length+' 个沿途停车点','tab','map')+
  card(active?'回到险情':S.vigil?'电台预报':'体验末日',where||(S.vigil?(watchTitle()||'防护与抢修'):'风暴、极寒、尸群等 8 种'),'tab','danger')+
  card('加固房车','玻璃、车门、风暴百叶','cat','加固')+
  card('添置装备','充电器、数据线、工作台与音响','cat','常用');
 const tip=active?'正在经历'+where+'。安顿后就可以继续外出。':'这里没有顺序限制。建造和采购会同步到今日行程，换驻地后按当地情况重新推荐。';
 const action=active?navTo('选择应对','danger',true):navTo('回到今日行程','start');
 const service=S.hull<100?(S.bag.steel?btn('修车 · 1 金属','repair'):navTo('补充金属','trade')):'';
 return '<section class="tripHome"><div class="tripLead"><h3>自由探索</h3><small>'+hereNow+'　·　随时可以回到今日行程</small></div>'+
  '<div class="tripGrid">'+choices+'</div><div class="tripNext"><p>'+tip+'</p>'+action+'</div>'+
  '<div class="tripFoot"><span>车况 '+S.hull+'%　·　燃料 '+S.bag.fuel+'</span>'+service+'</div></section>'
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
 if(S.vigil?.fault&&!S.event)return rowBox('tool','外接供电待修','修复后即可开车和派出无人机。',navTo('去抢修','danger',true));
 if(S.event)return rowBox('danger','先处理'+distress[S.event.kind][0],'险情结束后就能开车。',navTo('去处理','danger',true));
 return S.bag.fuel>=cost?'':rowBox('base','燃料不够？','还差 '+(cost-S.bag.fuel)+' 份就够跑这趟。',supplyActions('fuel'))
}
function parkedBays(){
 if(rigPreview)return rowBox('seat','正在试住','发车会结束试住，抵达后只展开已安装的侧舱。',btn('结束试住','rigPreviewExit'));
 if(!S.deck||!rigOwned(S.rig,'craftbay'))return '';
 const loft=rigHas(S.rig,'skyloft'),work=rigHas(S.rig,'craftbay'),both=S.expanded&&work;
 const title=terraceThemes[S.rig.terraceTheme||0][0]+(S.expanded?' 已展开':' 已收拢')+
  '　·　工坊'+(!loft?' 随星空舱收纳':work?' 已展开':' 已收拢');
 return rowBox('base',title,loft?'行车时两侧收拢，抵达后恢复各自的开合状态。':'先装回星空舱，才能展开工坊。',
  loft?btn(both?'同时收拢':'同时展开','parkBoth',both?'fold':'open'):navTo('查看改装','rig'))
}
function routePicker(){
 const fuel=tripCost().fuel;
 let txt='<div class="between"><h3>从'+spotName()+'出发</h3><em>剩余燃料 '+S.bag.fuel+'</em></div>'+
  '<p>选好目的地，房车会自动开过去。'+(S.vigil?'驾驶也会推进预报时间，按 X 查看。':'停车后按 X，任选一场末日。')+'</p>'+fuelHelp(fuel)+parkedBays();
 const places=regions.map(([name,desc],i)=>{
  const local=i===S.site,full=!local&&!S.express;
  const sub=local?(lay()?'返回主路 · 1 小时':'目前停在这里'):(full?'沿途观景约 45 秒':'快速转场')+' · 游戏中 4 小时';
  const go=local?(lay()?btn('返回驻地 · 不耗油','layby',0,'',!!watchBlocked()):navTo(S.vigil?'查看电台预报':'在这里体验末日','danger')):
    btn('驶往'+name+' · 燃料 '+fuel,'go',i,full?'main':'',!!watchBlocked()||S.bag.fuel<fuel);
  return tileBox(local?'pin':'base',name,desc,go,sub,local)
 });
 return txt+gridBox(places,true)+(whitebirdUnlocked(S)?rowBox('peak','白鸟湾，靠窗 · 终局公路','三座中继站已全部上线。顺着信号穿过山腹隧道，看看暴雪过后第一次放晴的海湾。',prime('驶往白鸟湾','whitebirdGo','',!!watchBlocked())):'')+rowBox('map','再看看沿途 '+turnouts.length+' 个停车点','沉没都市、极寒高速、废弃机场等，每处都有一件纪念品。',navTo('沿途地图 · O','stops',true))+
  rowBox('base','沿途公路观景',S.express?'已开启快速迁营，三处主驻地间直接转场。':'松岭、北港与枞林之间均可从驾驶座、窗边和沙发看公路。按 Esc 提前抵达。',btn(S.express?'改为沿途观景':'改为快速迁营','routeLength'))
}
function comfortReceiver(){
 const p=here(),open=settlementsMod.localSignal(S),left=p.duty.length;
 const complete=left?8-left:p.settled.length;
 const headline=!open?'本地已平静':S.quiet?'已暂停值守':S.skyHold||S.weatherWatch?'观景中':'电台值守中';
 const lamps=Array.from({length:8},(_,i)=>i<complete?'<i class="lit"></i>':'<i></i>').join('');
 const caption=left?'再次值守　':open?'初次值守　':'本轮结束　';
 const description=!open?'安心驻车，本站不会再自动预警。再开一轮会经历八场险情，每场耗时 2 小时，保留原来的货箱和收藏。':
  (S.quiet?'各驻地都已暂停，仍可主动体验窗外的险情。':(S.skyHold||S.weatherWatch?'结束观景后，':'')+'只有耗时行动可能引来预警。停在这里看雪、听歌，车里始终安全。');
 return '<div class="airBand"><div class="airStation"><div><small>舒适生存　 /　'+regions[S.site][0]+'</small><h3>'+headline+'</h3></div>'+
  '<div class="airRow"><small>'+caption+complete+' / 8</small><div aria-hidden="true">'+lamps+'</div></div></div>'+
  '<p>'+description+'</p><div class="flex">'+(!open?prime('在这里再开一轮','nextRound'):'')+
  btn(S.quiet?'恢复各地值守':'暂停各地值守','quiet')+(p.settled.length?navTo('换个地方','map'):'')+'</div></div>'
}
function scenarioPicker(){
 const intros={storm:'断桥上的雷暴与折断的电杆',ice:'冻雨敲窗，远处的供暖站停了',flood:'洪水涌上高架，漂流箱靠近',horde:'丧尸穿过雪幕，逼近房车',ash:'灰烬弥漫，车单贴上玻璃',virus:'雾里停着一辆失联巴士',infection:'隔离门后传来救援呼叫',radiation:'冷却塔旁卷起一堵尘墙'};
 const symbols=['bolt','snow','rain','danger','peak','radio','lamp','danger'];
 const cards=Object.entries(intros).map(([id,text],i)=>{
  const repeat=here().settled.includes(id);
  return btn(svg(symbols[i])+'<span><strong>'+distress[id][0]+'</strong><small>'+text+'</small></span><em>'+(repeat?'重温':'体验')+' ›</em>','warn',id)
 });
 return comfortReceiver()+
  '<p>点选场景到窗前，按 X 应对。初次处理耗时 2 小时，重温不扣时间和物资。</p>'+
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
 return craft+buy+(it.id==='frame'?btn('试装听风','tryFrame',it.id):'')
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
 const costs=parts?'材料　'+funds(parts)+(next.price?'　或 '+discount(next.price)+' 路票'+(S.bag.cash<discount(next.price)?'（还差 '+(discount(next.price)-S.bag.cash)+'）':''):'')+'　·　不耗时':'商队专供　'+discount(next.price)+' 路票';
 txt+=rowBox('tool','这一步 · '+next.title,costs,itemActions(next));
 if(short.length)for(const k of short)txt+=rowBox('box',stores[k]+'还差 '+(parts[k]-S.bag[k]),'有 '+S.bag[k]+'，需要 '+parts[k]+'。',supplyActions(k));
 if(!parts&&S.bag.cash<discount(next.price))txt+=rowBox('box','还差 '+(discount(next.price)-S.bag.cash)+' 路票','卖出多余的材料，或完成一份委托赚路票。',navTo('去交易','trade',true));
 return txt
}
