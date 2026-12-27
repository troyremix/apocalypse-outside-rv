const decorLabels={paneEcho:'转动隔音窗扣',light:'开关琥珀桌灯',phone:'卫星短信',charger:'手机与充电',computer:'使用工作站',power:'管理能源',garden:'照料水培架',tender:'拨动采收器铜柄',oven:'烹调晚餐',radio:'开关音响',filter:'查看净水',shutter:'开合风暴百叶',frame:'检查窗框',brace:'查看险情',bench:'展开建造清单',books:'翻开藏书',plant:'照料绿植',photo:'打开相册',quilt:'卧室与休息',pillow:'卧室与休息',rug:'布置房车'};
function useDecor(id){
 if(id==='light')return roadAction('amber');
 if(id==='paneEcho')return roadAction('paneEcho');
 if(id==='usb')return showBook('usb');
 if(id==='works')return showBook('works');
 if(id==='tender')return roadAction('ws_tend',S.works.tend?'0':'1');
 if(id==='computer')return game();
 if(id==='shutter'||id==='radio')return roadAction(id==='radio'?'music':'blinds');
 showBook(({phone:'phone',charger:'phone',power:'camp',frame:'danger',brace:'danger',bench:'shop',books:'reading',photo:'album'})[id]||'home')
}
const pages={start:['今日行程','diary'],explore:['自由探索','peak'],map:['路线','map'],danger:['险情','danger'],shop:['建造','tool'],rig:['改装','tool'],usb:['快充','bolt'],camp:['营地','base'],window:['窗景','pin'],home:['起居','cup'],works:['仓库','box'],trade:['交易','box'],phone:['通讯','phone'],story:['里程','flag'],notes:['旅记','diary']};
Object.assign(paths,{
 ticket:'M2 5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6zM9 5v2m0 4v2m0 4v2m4-9h5m-5 4h3',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0zM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 base:'M2 18V7a2 2 0 0 1 2-2h14l4 6v7h-3m-4 0H9m-4 0H2M3 11h18M15 5v6M5 8h7M5 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0m10 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0',
 map:'M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15m8-12v15M5 11l5-3 3 4 6-2',
 tool:'M14 4a5 5 0 0 0-5 6l-6 7a2.6 2.6 0 0 0 4 4l7-7a5 5 0 0 0 6-6l-4 3-3-3 3-4z',
 box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5v4',
 danger:'M12 2l9 4v5q0 7-9 11-9-4-9-11V6zM12 7v5m0 4v.2',
 phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M10 5h4m-3 14h2',
 flag:'M5 22V3q3-2 8 0t8 0v11q-3 2-8 0t-8 0',
 diary:'M4 3h14a2 2 0 0 1 2 2v16H5q-2 0-2-2V5q0-2 2-2M7 3v18m3-13h7m-7 4h5',
 tick:'M4 12l5 5L20 6', bolt:'M14 2L4 14h7l-1 8 10-13h-7z',
 radio:'M4 13V4l13-3M2 9h20v12H2zM5 13h6m-6 4h4m5-2a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 bed:'M3 21V6m18 15V11a2 2 0 0 0-2-2h-8v7M3 16h18M5 11h4v3H5z',
 camera:'M3 6h5l2-3h4l2 3h5v14H3zM8 13a4 4 0 1 0 8 0 4 4 0 0 0-8 0',
 plane:'M4 4l16 16M20 4L4 20M2 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0m16 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M2 20a2 2 0 1 0 4 0 2 2 0 1 0-4 0m16 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M8 10h8v4H8z',
 letter:'M2 5h20v14H2zM2 6l10 8L22 6',
 power:'M2 6h18v12H2zM22 10v4M6 9v6m4-6v6m4-6v6',
 food:'M3 10h18q-1 10-9 10T3 10M9 7Q6 4 9 2m5 5q-3-3 0-5M6 21h12'
});
const book=$('book'),escHTML=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let bookTab='camp',category='常用',snapshotWanted=null,detailPic=-1,guestQuality=null;
const pageNames={...pages,stops:['沿途驻车','map'],tune:['长波调谐','sound'],reading:['窗下阅读','diary'],album:['窗景相册','camera'],ending:['长夜广播','radio'],whitebird:['白鸟湾，靠窗','peak'],letter:['回信','letter'],reset:['重新出发','base'],import:['确认读档','diary']};
function btn(title,act,arg='',type='',disabled=false){return `<button data-do="${act}" data-ref="${arg}" class="${type}" ${disabled?'disabled':''}>${title}</button>`}
const navTo=(label,target,hot=false)=>btn(label,'tab',target,hot?'main':''),prime=(label,act,arg='')=>btn(label,act,arg,'main');
const glyph=(id,cls='glyph')=>svg(id).replace('<svg ','<svg class="'+cls+'" ');
const funds=c=>Object.entries(c).map(([k,n])=>`<${S.bag[k]<n?'b':'em'}>${stores[k]} ${n}</${S.bag[k]<n?'b':'em'}>`).join(' · ');
function pane(label,title,body,actions,icon='peak',wild=false){return `<div class="bloc ${wild?'wild':''}">${glyph(icon,'heroGlyph')}<div class="tagline">${label}</div><h4>${title}</h4><p>${body}</p>${actions?'<div class="flex">'+actions+'</div>':''}</div>`}
function tileBox(icon,title,text,buttons,foot='',done=false){return `<div class="sheet ${done?'done':''}"><div class="inline">${glyph(icon)}<div class="intro"><h3>${title}</h3>${foot?'<small>'+foot+'</small>':''}</div></div><p>${text}</p>${buttons?'<div class="flex">'+buttons+'</div>':''}</div>`}
function rowBox(icon,title,text,button){return `<div class="sceneRow">${svg(icon)}<div class="lead"><h3>${title}</h3><p>${text}</p></div><div class="flex">${button}</div></div>`}
const gridBox=(items,cols=false)=>'<div class="tileset'+(cols?' thirds':'')+'">'+items.join('')+'</div>';
const subhead=x=>'<h3 class="sectionName">'+x+'</h3>';
const meter=(label,q,max=100)=>`<div><div class="between">${label}<small>${q} / ${max}</small></div><div class="gauge"><span class="${q/max<.32?'low':''}" style="width:${100*q/max}%"></span></div></div>`;
const firstTarget=()=>{const a=targets().map((t,i)=>[...t,i]).filter(r=>!S.claimed.includes(r[5]));return a.find(r=>r[2])||a[0]};
function roadmap(){
 const p=[[120,95],[387,58],[637,107]];
 let s=`<svg class="mapStrip" viewBox="0 0 754 160" aria-label="松岭、北港与枞林之间的营地路线"><defs><pattern id="faintGrid" x="0" y="0" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M0 25V0H25" stroke="#dae9d1" stroke-opacity=".055" fill="none"/></pattern></defs><rect width="754" height="160" fill="url(#faintGrid)"/>`;
 for(let k=0;k<27;k++){
  let points=[];for(let x=0;x<=765;x+=5)points.push(x+','+(k*8-6+Math.sin(x/57+k*.15)*24+Math.cos(x/22+k*.098)*11+14*Math.sin(x/111-k*.1)).toFixed(1));
  s+='<polyline stroke="#879a82" stroke-opacity=".19" stroke-width=".8" fill="none" points="'+points.join(' ')+'"/>'
 }
 s+='<path d="M44 135L120 95 195 106 230 79 287 88 320 65 387 58 468 72 512 59 595 98 637 107 739 71" stroke="#d7bb8a" stroke-width="2" stroke-dasharray="5 4" fill="none"/>';
 p.forEach(([x,y],i)=>{const c=i===S.site?'#edcf99':'#b2c6b9';s+=`<g transform="translate(${x} ${y})"><circle r="${i===S.site?13:8}" fill="#14201d" stroke="${c}" stroke-width="1.5"/><circle r="4" fill="${c}"/><text y="${i===1?36:-24}" text-anchor="middle" fill="${c}">${(S.linked&(1<<i))?'✓ ':''}${regions[i][0]}</text></g>`});
 return s+'</svg>'
}
// Only compare two balances from the same journey. Switching saves or entering
// a preview is not income. The page may be rebuilt while a receipt is visible.
const tickets=(()=>{
 const hud=$('hudTickets');
 let owner,amount,delta=0,timer;
 function content(){
  const change=delta?'<span class="ticketChange '+(delta>0?'credit':'debit')+'">'+(delta>0?'+':'−')+Math.abs(delta)+'</span>':'';
  return svg('ticket')+'路票 <strong>'+S.bag.cash+'</strong>'+change
 }
 function refresh(){
  if(owner===S&&amount===S.bag.cash)return;
  clearTimeout(timer);
  delta=owner===S?S.bag.cash-amount:0;
  owner=S;amount=S.bag.cash;
  hud.innerHTML=content();
  if(delta)timer=setTimeout(()=>{
   delta=0;
   document.querySelectorAll('.ticketChange').forEach(el=>el.remove())
  },2400)
 }
 return {refresh,content}
})();
function roadHUD(){
 tickets.refresh();
 const inCyber=typeof cyberCity!=='undefined'&&cyberCity.active;
 const placeName=inCyber?'浦江巨构废都 · 2049':spotName(),e=S.event;
 $('location').textContent=(storedTrip?'参观　/　':fieldTrial?'试玩 F8　/　':S.vigil?'硬核　/　':'')+placeName+'　/　'+clockLabel();
 $('station').textContent=placeName+' · 驻车中';$('stock').textContent='储能 '+S.bag.energy+' / '+powerMax()+'　·　食材 '+S.bag.food+' 份　·　车况 '+S.hull+'%';
 const signal=watchTitle();
 $('warning').hidden=!e&&!signal;
 $('warning').innerHTML=signal?svg('danger')+signal+'　X':e?svg('danger')+distress[e.kind][0]+(S.dish&&(player==='desk'||winterSeat.dining)?'　车内安全　X 应对':'　查看应对　X'):'';
 let label='',dest='camp';
 if(storedTrip){label='回到自己的车　Y';dest='visit'}
 else if(roadConflict&&!fieldTrial){label='其他页面已存档 · 导出本页';dest='notes'}
  else if(protectedRoad!==null&&!fieldTrial){label='旧档暂时只读 · 查看旅记';dest='notes'}
 else if(!e&&!signal){label=dayHint();dest='start'}
 $('objective').toggleAttribute('data-goal',!!S.rigGoal);
 $('objective').innerHTML=label?svg(dest==='visit'?'base':pages[dest][1])+label+'　›':'';$('objective').dataset.dest=dest;
 $('bookOpen').innerHTML='今日行程 <kbd>B</kbd>';
 $('pWeather').textContent=inCyber?'换废都天光':e?'查看险情':'换天气';
 $('weather').title=inCyber?'切换废都天光 (R)':e?'预警详情':'切换天气 (R)';
}

function campView(){
 let f=firstTarget(),j=job(),ev=S.event;
 let txt=`<div class="stats">${meter('储能',S.bag.energy,powerMax())+meter('车况',S.hull)+meter('饱腹',S.hunger)+meter('精力',S.spirit)}</div>`;
 if(S.vigil)txt+=watchLine();
 else if(ev)txt+=pane('电台插播　/　车厢安全',distress[ev.kind][0],distress[ev.kind][1],navTo('选择应对','danger',true)+btn('留在窗前','watch'),'danger',true);
 else{
  const home=dayPlanMod.cabinDay(S);
  const plan=home||dailyOutline(),task=home?{name:dayHint(),why:'按自己的节奏安排。看雪、调灯和喝茶都不耗时。'}:plan.tasks[plan.focus];
  txt+=pane('今日行程　/　'+plan.title,task.name,task.why,navTo(home?'回到驻车生活':'查看材料与回报','start',true)+(f?.[2]?navTo('领取里程奖励','story'):'')+btn('窗边坐坐','watch'),'flag')
 }
 txt+=`<div class="between"><span>室内 <b>23°C</b>　 防护 <b>${armor()}</b>　 舒适 <b>${comfort()}</b>　 设备 <b>${S.gear.length} / ${Object.keys(blueprints).length}</b></span><small>${S.vigil?'硬核 · 电台值守中':!settlementsMod.localSignal(S)?'本站已平静':S.quiet?'已暂停值守':'电台值守中'} · 休闲活动不推进时间</small></div>`;
 if(!ev)txt+=rowBox('pin',landmarks[S.site].name,here().restored?landmarks[S.site].effect:here().found?landmarks[S.site].find:landmarks[S.site].clue,navTo('窗边手记 · Q','window'));
 txt+=gridBox([
 tileBox('plane','补给飞行','在楼宇间操作无人机，自选物资带回来。'+(meals()?'快速回收有额外路票。':'吃饭和休息后，快速回收有额外路票。'),btn('手动飞行','drone')+navTo('快速回收','map'),'飞行耗电 6 · 2 小时'),
 tileBox('tool','房车养护','每份金属修复 36 车况。手摇发电可补充 36 电量。',btn('修理车体','repair')+btn('发电 2 小时','power'),'车况低于 55 会增加险情耗电'),
 tileBox('letter','互助委托 · '+j[0],j[1],navTo('查看委托','trade')+navTo('短信','phone'),'报酬 '+(j[3]+2*S.tier)+' 路票，声望 +2'),
 tileBox('cup','车内生活','走向厨房做顿热饭，或者在卧室睡到下一场雪。',navTo('烹饪休息','home')+btn(muted?'开启环境音':'关闭环境音','audio'),'食材 '+S.bag.food+' · 净水 '+S.bag.water)
 ]);
 return txt+rowBox('box','公路互助箱','食材不足 2、缺水、电量不足 8 或车况低于 50 时，免费领取应急补给。',btn('取补给 · 2 小时','relief'))
}
function flightRecord(){
 const r=S.lastFlight;
 if(!r)return '';
 const list=Object.entries(r.net).map(([k,n])=>stores[k]+' '+(n>0?'+':'')+n).join('　')||'无变化';
 const included=[r.first&&'首次留样',r.landmark&&'地标箱',r.salvage&&'灾后箱',r.runs&&'自动返航 '+r.runs+' 趟',r.batches&&'加工 '+r.batches+' 批'].filter(Boolean);
 return '<div class="flightRecord">'+rowBox('plane','最近返航 · '+regions[r.site][0]+'　D'+r.day+' '+String(r.hour).padStart(2,'0')+' 时',
  '装载　'+joinGoods(r.load)+'<br>净变化　'+list+
  '<br><small>已含 2 小时内的设备收支和 6 电量飞行费'+(included.length?' · '+included.join(' · '):'')+'</small>','')+'</div>'
}
function freightMap(){
 const sample=workshopMod.freight[S.site],orders=worksOrders().route;
 const tiles=workshopMod.freight.map((item,i)=>{
  const loan=landmarks[i],owned=!!S.places[i].found,gear=orders[i];
  const trip=i===S.site?'原地出发':(tripCost().fuel+(has('engine')||i===1&&S.cove.home?1:2))+' 燃料往返 · 另需 8 小时';
  const first=owned?'地标箱已回收':'地标箱另占 1 格 · '+joinGoods(loan.pay);
  return tileBox('box',item.name,joinGoods(item.goods)+'<br>'+first+'<br>'+gear.title+' · '+gear.hours+' 小时 / 3 电<br>'+
   (gear.sample?'已留样 · 每趟 '+joinGoods(gear.yield):'首箱留样后每趟再加 1 '+item.stock),'',trip,gear.sample)
 });
 return flightRecord()+'<details class="airGuide"><summary>三地货单 · 当前可带 '+(has('cargo')?5:3)+' 箱　/　'+sample.name+'　'+joinGoods(sample.goods)+'</summary><p>蓝标专货每次起飞都有一箱，地标箱每地只有一件。实飞带货用 6 电量和 2 小时，空返免费。工作台的自动航线随行动计时。手摇补电一次加 36 电量，另用 2 小时。</p>'+gridBox(tiles,true)+'</details>'
}
function mapView(){
 const r=regions[S.site],nk=!!(S.linked&(1<<S.site));
 let txt=routePicker()+subhead('沿途补给')+roadmap()+rowBox('map',r[0]+' · '+r[2],r[1]+' 本地主产'+r[3]+'。',S.event?navTo('处理险情','danger',true):prime('放飞无人机 · 6 电量','drone'));
 txt+=freightMap()+pierRoute();
 txt+=rowBox('radio',r[5]+' · '+(nk?'已接通':'静默中'),nk?r[7]:'安装长波中继器，消耗 3 元件、2 金属、8 电量点亮这座中继站。',nk?navTo('读回信','letter'):has('relay')?navTo('调谐电台','tune',true):btn('查看工坊','cat','工坊'));
 txt+=subhead('快速回收　·　每趟 2 小时 / 8 电量')+gridBox(excursions.map((a,i)=>tileBox('box',a[1],joinGoods(loot(i)),btn('派出搜寻车','gather',i),r[2]+'附近')));
 return txt+'<p>迁营花费 4 小时。手动飞行时用 WASD 操作，E 拾取，也可直接点目标。空手返航不消耗电量。</p>'
}
function shopView(){
 const tabs=['常用','工坊','加固','数码','起居','卧室','全部'];
 let txt='<div class="trail">'+tabs.map(k=>btn(k,'cat',k,k===category?'chosen':'')).join('')+'</div>';
 if(category==='数码')txt+=usbEntry();
 const tips={'加固':'先装玻璃或加固侧门，都不需要工作台。百叶能挡风，底舱能防水。','常用':'要自己补充净水，先做工作台。要接收邻居的物资，选卫星手机。要减少车损，去加固页装玻璃。'};
 txt+='<p>'+(tips[category]||'材料制造和路票购置任选一种。')+' 选好即安装，无需手动摆放。</p>';
 const icons={power:'power',solar:'bolt',filter:'rain',garden:'leaf',cargo:'plane',engine:'base',frame:'base',shutter:'danger',seal:'rain',heater:'bolt',air:'leaf',phone:'phone',charger:'bolt',computer:'base',radio:'radio',photo:'camera',light:'lamp',oven:'food',plant:'leaf',books:'diary',rug:'seat',quilt:'bed',pillow:'moon',relay:'sound',insulate:'bed'};
 const picks=['bench','phone','radio','light','computer','power'];
 const items=category==='常用'?picks.map(id=>blueprints[id]):Object.values(blueprints).filter(it=>category==='全部'||it.cat===category);
 txt+=gridBox(items.map(it=>{
  const own=has(it.id),why=needFor(it);
  let meta=[it.shield?'防护 +'+it.shield:'',it.cozy?'舒适 +'+it.cozy:'',it.standing?'声望 '+it.standing:''].filter(Boolean).join(' · ');
  const short=it.parts&&shortOf(it.parts);
  let actions=why?btn(why+' · 看步骤','install',it.id):itemActions(it);
  if(!own&&!why&&(short||!actions))actions=btn(short?'补材料':'赚路票','install',it.id)+actions;
  const cost=it.parts?(short?'<b>'+short+'</b>':funds(it.parts)):'商队专供 · '+discount(it.price)+' 路票';
  return tileBox(own?'tick':icons[it.id]||'tool',it.title,it.tip+(!own&&!why?'<br>'+cost:''),actions,meta||it.cat,own)
 }));
 if(category==='常用'||category==='全部')txt+=usbEntry();
 if(category==='加固'||category==='全部')txt+=subhead('专项设备 · 可选')+Object.keys(beacons).map(beaconRow).join('');
 if(category==='工坊'||category==='全部')txt+=sideRoom();
 if(category==='起居'||category==='全部')txt+=warmerRow()+drapeRow();
 return txt
}
function tradeView(){
 const j=job();
 let text=pane('第 '+(S.jobs+1)+' 份委托　/　'+regions[S.site][6],j[0],j[1]+'\n交付　'+funds(j[2])+'　 ·　报酬 '+(j[3]+S.tier*2)+' 路票，声望 +2',prime('交付 · 1 小时','job')+navTo('读取短信','phone'),'letter');
 text+=rowBox('tool','订购设备','在建造页选择房车配件、数码产品和寝具，下单即安装。',navTo('设备目录','shop')+btn('手机与电脑','cat','数码'));
 return text+subhead('沿途商队　·　每份价格以路票结算')+gridBox(Object.entries(offers).map(([k,[n,c]])=>tileBox(k==='water'?'rain':k==='green'?'leaf':k==='food'?'food':'box',stores[k]+' × '+n,'库存 '+S.bag[k],btn('买入 · '+discount(c),'stock',k)+btn('卖出 · '+Math.floor(c*.66),'sell',k))))
}
function sideRoom(){
 const deck=S.deck,theme=S.rig.terraceTheme;
 const harvest=deck&&S.expanded&&S.crop===4?btn('摘菜 · '+joinGoods(workshopMod.cropYield(S),'、'),'gardenPick'):'';
 const sowing=deck?rowBox('leaf','水培槽 · '+workshopMod.plantings[S.cropKind].name+'　'+S.crop*25+'%',
   (S.crop===4?'已成熟，':'展开侧舱后，每次劳作长一格，')+'本茬收 '+joinGoods(workshopMod.cropYield(S),'、')+'。'+
   (S.crop?'下一茬种':'当前种')+workshopMod.plantings[S.nextCrop].name+'。'+(S.crop?'换种不改变本茬。':'刚收过菜，还能换种。'),
   harvest+workshopMod.plantings.map(({name},i)=>btn(name,'sow',i,i===S.nextCrop?'chosen':'')).join('')):'';
 if(deck&&theme===1){
  return rowBox('seat','雪夜壁炉茶室　·　'+(S.expanded?S.fireOpen?'旺火':'文火':'已收拢'),
   (touch?'坐近些，点铜柄调火，点热饮喝茶。':'坐近些，按 E 调风门，T 喝茶或续杯。')+
   '和书桌共用一杯，空杯后可以用翻壶架续满。每次耗时行动后首次拨旺炉火恢复 5 点精力。',
   (S.expanded?prime('围炉喝茶','fireSeat'):'')+btn('走进茶室','walkin')+btn(S.expanded?'收起 · U':'展开 · U','slideOut')+navTo('改换侧舱','rig'))+sowing
 }
 if(deck&&theme===2){
  const fit=S.bathFlow;
  return rowBox('leaf','观雪暖雾汤屋　·　'+(S.expanded?'已展开':'已收拢'),
   (S.expanded?touch?'入浴后轻点舀水，点起身离开。':'入浴后按 E 舀水，C 起身。':'展开后就能入浴。')+'每次耗时行动后第一次舀水恢复 '+bathRest()+' 精力。'+
   (fit?'转动黄铜阀切换静水、细流和涌泉。池水循环，不耗库存。':'可用 '+joinGoods(bathCost,'、')+' 装暖泉循环阀。开阀后恢复量升至 12。'),
   (S.expanded?prime('泡汤观雪','bathEnter'):'')+btn('走进汤屋','walkin')+btn(S.expanded?'收起 · U':'展开 · U','slideOut')+
   (fit?S.expanded?btn('暖泉 · '+bathRates[fit],'springTurn'):'':btn('安装暖泉循环阀','springFit'))+navTo('改换侧舱','rig'))+sowing
 }
 if(deck)return rowBox('leaf','观景温室　·　'+(S.expanded?'已展开':'已收拢'),'从侧门进去，右侧是水培槽，左侧是暖座。靠近水培槽可以查看本茬、备种或采摘。',
  (S.expanded?prime('到菜架边','gardenView'):'')+btn('走进温室','walkin')+btn(S.expanded?'收起 · U':'展开 · U','slideOut')+navTo('改换侧舱','rig'))+sowing;
 const shortage=shortOf(terraceCost);
 return '<div data-topic="side">'+rowBox('leaf','观景温室　·　侧舱扩建',has('bench')?'建造不耗时，用 '+joinGoods(terraceCost)+'。'+(shortage?'还缺 '+shortage+'。':'材料已齐。'):'先在工坊制作工作台，再扩建玻璃温室。',has('bench')?(shortage?navTo('查材料来源','works'):prime('建造温室','extend')):btn('前往工坊','cat','工坊'))+'</div>'
}
function warmerRow(){
 const mode=S.cupHeat;
 return rowBox('cup','黄铜暖杯座'+(mode===2?' · 保温中':mode?' · 关闭':''),mode?
  '只暖杯子旁边的一小块玻璃。点桌上旋钮也能开关，不消耗电量。':
  '用 1 金属和 1 元件给书桌添个暖杯座。茶水会一直冒着热气，杯前的冰花也能慢慢化开。不需要工作台。',
  mode?btn(mode===2?'关闭保温':'开启保温','warmToggle'):btn('制作暖杯座','warmBuild','',affordable(warmerCost)?'main':''))
}
function drapeRow(){
 if(S.drape===undefined)return incidentRepeat()?'':rowBox('seat','听雨帘','2 织物和 1 金属。两幅厚帘能挡住侧光，减轻雨点敲窗的声音。中央留一扇观景窗。',btn('缝制听雨帘','hangDrape','',affordable(drapeCost)?'main':''));
 const options=[[0,'全景'],[74,'听雨'],[100,'留一扇窗']];
 return rowBox('seat','听雨帘 · '+(options.find(([n])=>n===S.drape)?.[1]||'自定'),'左右拖动帘边，或按 1 切换。随车保存，不花电量和时间。',
  options.map(([n,name])=>btn(name,'drawDrape',n,S.drape===n?'chosen':'')).join(''))
}
let noteStation=0;
pageNames.busNote=['末班车手记','letter'];
function hasNote(i){return S.places[i].settled.includes('ash')||i===S.site&&S.event?.kind==='ash'&&S.event.notice}
function dispatchView(){
 const i=noteStation;
 if(!hasNote(i))return pane('线路 07','车单还在路上','在「灰烬天幕」里等一等，留意贴在玻璃上的纸。',navTo('查看预警','danger'),'letter');
 const [time,place,stop,name,story]=dispatches[i];
 const tabs=dispatches.map(([,label],n)=>btn(label,'busStop',n,n===i?'chosen':'',!hasNote(n))).join('');
 return '<div class="dispatchNav">'+tabs+'</div>'+
  '<article class="lastCoach"><div class="ticketHead"><small>北线客运　 /　 0'+(i+1)+'　·　03</small><b>停运</b><h3>末班车　'+time+'</h3><strong>'+place+'　·　'+stop+'</strong></div>'+
  '<p>'+story+'</p><div class="ticketSign">'+name+'　留于车单背面</div></article>'+
  '<div class="dispatchNav">'+btn('回到车里','close')+(S.event?navTo('查看预警','danger'):navTo('返回旅记','notes'))+'</div>'
}
function homeView(){
 let txt='<div class="stats">'+meter('饱腹',S.hunger)+meter('精力',S.spirit)+meter('储能',S.bag.energy,powerMax())+meter('舒适',comfort(),Object.values(blueprints).reduce((n,a)=>n+a.cozy,0)+rigStats({equipped:RIG_ALL_MASK}).cozy+2)+'</div>';
 txt+=rowBox('food',S.braiser?'珐琅厚底锅':'窗边双眼灶',S.braiser?'一锅做两餐，留一份在冰箱里。':'开盖试炖，拖动木勺搅拌。在灶台旁可以升级厚底锅。',prime('去灶台','hob'));
 txt+=rowBox('box','分柜理货','冰箱预留一锅汤的用料。全车现可炖 '+winterRoom.pots()+' 锅汤。',btn('看库存 · 理货','foodStow','cold')+btn('保温底仓','foodStow','bulk')+btn('布置冰箱门','magnets'));
 txt+=rowBox('leaf','窗边饮品','第一口恢复 2 精力。抽屉已存 '+drinkMod.reserveTotal(S)+' / '+(S.reserve.rows*drinkMod.RESERVE_WIDTH)+' 件，喝完可取用储备。',prime('拿一瓶 · 8','drinks')+btn('冰箱 · 9','chill')+btn('储备 · 0','reserve'));
 txt+=rowBox('cup','窗边特调','用冷萃或绿茶搭配牛奶。煮一杯消耗 1 车电，原来的热饮会保留。',btn('咖啡机 · Shift + T','cafe'));
 txt+=rowBox('seat','副驾暖席',S.warmSeat?
  throwNames[S.warmSeat.style]+'羊毛毯 · '+(seatHours()?'还暖 '+seatHours()+' 小时':'花 1 车电暖 2 小时，恢复 6 精力')+'。坐下会带上窗边的'+drinkMod.cupName(S)+'。':
  '铺上羊毛毯，在前挡风玻璃下喝热饮。'+joinGoods(passengerCost)+'，舒适 +2。'+(affordable(passengerCost)?'可以先试坐。':shortOf(passengerCost)+'，可在交易页补齐。'),
  btn((S.warmSeat?'去副驾':'试坐')+' · Shift + C','passenger'));
 txt+=warmerRow()+drapeRow();
 txt+=rowBox('seat','木饰面与家具','在车里预览整套内饰，试用茶席和唱机。',prime('挑选内饰','suite'))+rowBox('tool','07 号房车改装工坊','自由改装车顶探照灯、防爆遮雨檐、暖光串灯、灯光色温与布艺混搭（按 2 直达）。',navTo('进入改装工坊','rig',true))+sideRoom()+catFriend.panel();
 txt+=rowBox('leaf','窗边摆设','在书桌、窗台和沙发边柜上布置小物，可以交换、收纳或撤销。',prime(winterSeat.dining?'布置一楼':'开始布置 · Z','arrange')+(winterSeat.dining?btn('布置餐桌 · Z','diningEdit'):'')+navTo('陈列纪念物','window'));
 let ready='';
 if(S.dish)ready+=rowBox('food',pantry[S.dish][0]+' · 已上桌',S.boxedDish?'餐盒里还有一份。':'可以先收进冰箱，把桌面留给下一餐。',
  prime('享用','eat')+btn('收入餐盒','packMeal','','',!!S.boxedDish)+btn('去窗边','watch')+(rigHas(S.rig,'winterseat')?btn('带去二层餐座','winterSeatGo'):''));
 if(S.boxedDish)ready+=rowBox('box','冰箱餐盒 · '+pantry[S.boxedDish][0],S.dish?'先享用桌上的餐点，再把这份取出来。':'随时可以取出。无需再花材料，也不会过期。',
  btn('取出上桌','unpackMeal','','main',!!S.dish)+btn('查看冰箱 · 9','chill'));
 txt+=rowBox('moon','床边看雪','靠在床头调灯、看风雪。看多久都不消耗旅程时间。',prime(player==='bed'?'床边开关':'去床边','bedWatch')+btn('设置夜灯','nightSetup')+(has('books')?btn('靠在床头读','bedBook'):''));
 txt+=rowBox('bed','短短的好梦','小憩 2 小时，睡眠 8 小时。舒适越高，精力恢复越快。',btn('小憩','nap')+btn('睡觉','sleep')+btn('吃罐头 · 1 食材','snack'));
 txt+=rowBox('leaf','水培架'+(has('garden')?'　'+S.grow+' / 3':''),has('garden')?'每三次行动成熟，消耗 1 净水再播种，收获 5 鲜蔬、2 食材。':'先建造工作台和净水器，就能搭建水培架。',has('garden')?btn('收获再种','plant','',S.grow===3?'main':'')+btn(S.works.tender?'采收设置':'安装采收器','tab','works'):btn('查看工坊','cat','工坊'));
 txt+=gridBox([tileBox('lamp','慢生活','让音响放首曲子，或在灯下翻一页山路短篇。',(has('radio')?btn(S.music?'停下音乐':'播放音乐','music'):btn('选音响','cat','数码'))+(has('books')?navTo('读书','reading'):btn('选藏书','cat','起居'))+btn('玩翻牌','play')),
 tileBox('bed','织物配色','添置软枕或冬被后，可更换卧室织物颜色。',has('quilt')||has('pillow')?['栗棕','雾蓝','冷杉绿'].map((c,i)=>btn(c,'style',i,S.style===i?'chosen':'')).join(''):btn('挑选寝具','cat','卧室'))]);
 txt+=rowBox('moon','窗外的时间',S.vigil?'遇预警或险情会先停下。最多恢复 20 精力，不消耗食材。':'安静等到下一次日出或入夜，恢复 20 精力，不消耗食材。',btn('等到入夜','linger','night')+btn('等到天亮','linger','day'));
 const recipes=subhead('厨房　·　每份 1 小时')+gridBox(Object.entries(pantry).map(([k,[name,c,a,b,pre]])=>tileBox('food',name,funds(c),pre&&!has(pre)?btn('需要'+blueprints[pre].title,'cat',blueprints[pre].cat):btn(k==='ration'?'制作寄出':'做好端上桌','cook',k),a?'饱腹 +'+a+' · 精力 +'+b:'寄出后获得 26 路票')));
 return ready+(winterSeat.dining&&!S.dish?recipes+txt:txt+recipes)
}
function beaconRow(k){
 const item=beacons[k],title=item[1]+(has(k)?' · 已安装':'');
 const info=item[3]+(has(k)?'':' 需要 '+funds(item[2])+'。');
 return rowBox('bolt',title,info,has(k)?navTo('前往险情','danger'):has('bench')&&affordable(item[2])?prime('安装','beacon',k):btn(has('bench')?'补材料':'先装工作台 · 看步骤','install',k))
}
function dangerView(){
 const e=S.event,alert=e?distress[e.kind]:null;
 const switches=(has('shutter')?btn(windowBlinds()?'升起百叶':'降下百叶','blinds'):'')+btn('加固房车','cat','加固')+btn('走到配电盒前','busVisit');
 let txt=S.vigil?watchPanel()+'<div class="flex">'+(e?prime('继续看窗外','watch')+btn('选择应对','responses'):'')+switches+'</div>':
  alert?pane('车况 '+S.hull+'%　·　防护 '+armor()+'　·　基础供暖 23°C',alert[0],alert[1]+'\n'+(e.renewed?'再次值守 · 本场有路票，不重复发放货箱和声望。':'没有倒计时，准备出发时再结束。'),prime('继续看窗外','watch')+(incidentRepeat()?btn('结束重温','respond','wait'):btn('如何结束险情','responses'))+switches+btn(S.quiet?'恢复各地值守':'暂停各地值守','quiet'),'danger',true):
  scenarioPicker()+'<div class="flex">'+switches+'</div>';
 if(!S.detour&&(e?e.kind==='storm':here().settled.includes('storm'))){
  const on=!!here().guide,shown=poleSequence.allowed(),paid=!e&&!on;
  const where=['断桥边','浮码头上','泄洪道边'][S.site];
  const wind=e?'看'+where+'的红灯。杆身折下时，缆线会把横梁拉住。':'缆线托住了折断的横梁。';
  const message=on?'三盏引路灯已亮。下次回到这里，还能看见它们。':
   paid?'花 1 元件、6 电量点亮沿途的三盏引路灯。只扣一次，不占行动时间。':
   incidentRepeat()?'回放结束后可接通引路灯。':'用风暴百叶转供应急电，可同时点亮引路灯。也可以事后再接通。';
  const watch=shown?btn('重看折杆','poleWatch','','',S.blinds):'';
  const lamp=paid?btn('接通引路灯','relight','',affordable(guideCost)?'main':''):
    on&&!e?btn('看引路灯','lampView','', '',S.blinds):'';
  txt+=rowBox('bolt',where+'的引路灯',(shown?wind:'')+message+(S.blinds?' 先升起百叶才能看见窗外。':''),watch+lamp)
 }
 if(!S.detour&&e?.kind==='horde'&&!citySky&&!storedTrip){
  txt+=rowBox('sound','检修步道','巡检灯前分出两条路，脚步从车窗两边绕过。'+(S.blinds?' 先升起百叶。':''),
   btn('看左侧步道','watchShoulder','left','',S.blinds)+btn('看右侧步道','watchShoulder','right','',S.blinds))
 }
 if(S.detour&&e?.kind==='horde'){
  const side=lay().aim[0]<0?'右':'左';
  txt+=rowBox('sound','检修步道 · 车窗'+side+'侧','巡检灯还在扫过窗面。隔着玻璃听脚步，或从另一边望向'+lay().name+'。'+(S.blinds?' 先升起百叶。':''),
   btn('看检修步道','watchShoulder','','',S.blinds)+btn('望向'+lay().name,'focusLay','','',S.blinds))
 }
 if(e?.kind==='ash')txt+=rowBox('letter','末班车 · '+regions[S.site][0],e.notice?'车单背面的留言已抄进旅记。':(S.blinds?'先升起百叶。':'点贴在玻璃上的纸，或从这里读背面的留言。')+' 安顿险情后也能在旅记里读到。',(e.notice?'':btn('凑近看车单','noticeView','','',S.blinds))+btn('读停运单','readAsh','','',S.blinds));
 if(e?.kind==='virus')txt+=rowBox('radio',e.answered?'017 线 · 司机已回话':'雾里的疏散车　017',
  e.answered?coachBands[S.site][2]:'点窗外的巴士，或在这里接听。拖动指针到亮处，也可以自动寻台。回话不扣时间和物资。',
  btn(e.answered?'重听回话':'接听广播','coachRadio','','main'));
 if(e&&(e.kind==='ash'||e.kind==='storm'||S.drape!==undefined))txt+=drapeRow();
 if(e?.kind==='ice'){
  if(!S.detour)txt+=rowBox('sound',e.called?'换热站已应答':'风雪里的换热站',
   (e.called?'风机已经在启动。应答不扣物资，还可以选择如何帮助邻居。':'点窗外的风机，或在这里通过电台呼叫值班室。呼叫不消耗物资和时间。')+(S.blinds?' 先升起百叶。':''),
   e.called?btn('看换热站','watch','','',S.blinds):btn('呼叫换热站','heatCall','','main',S.blinds));
  if(!incidentRepeat()||S.cupHeat)txt+=warmerRow()
 }
 if(e?.kind==='flood'){
  const n=e.haul||0;
  const ends=incidentRepeat()?'重温只演示收索过程，不改变收藏和补给。':
    '处理后浮灯会挂在书桌上方。也可直接使用水密底舱，或事后派无人机取灯。';
  txt+=rowBox('rain',n===2?'漂流箱已系牢':n?'收回浮索':'窗边的漂流箱',
   (n===2?'现在可以选择应对方式。':'点窗外带灯的箱子，或在这里操作。放索和收索都不耗电、不占时间。')+ends+
   (S.blinds?' 请先升起百叶。':''),n===2?btn('看漂流箱','watch','', '',S.blinds):
    btn(n?'收索到车边':'放出浮索','floodLine',n?'reel':'cast','main',S.blinds)+
    (S.detour?btn('对准漂流箱','watch','','',S.blinds):''))
 }
 if(!e&&hasFloatLamp(here()))txt+=rowBox('lamp',regions[S.site][0]+'的浮灯','挂在窗边的灯会跟着阅读灯明暗变化。',btn('看窗前浮灯','floatView'));
 if(alert){
  if(incidentRepeat())return txt+'<p>重温期间不再发放奖励。结束重温不扣时间和物资。</p>';
  if(beacons[e.kind]&&!has(e.kind))txt+=beaconRow(e.kind);
  if(S.vigil)return txt+watchActions();
  txt+='<h3 class="sectionName" id="responses">任选一种方式结束险情　·　2 小时后可出发</h3>';
  for(const [way,label,hint] of [['wait',alert[6],'留在车里，不用额外补给。'],['aid','为邻居留下补给','交付 2 食材、1 净水。'],['device',alert[3],'耗电 8。']]){
   const miss=way==='device'&&!has(alert[2]),loss=lossFor(way),dmg=Math.max(0,Math.min(loss,S.hull-35)),heating=incidentHeating(way);
   const action=miss?btn('准备'+alert[7],'install',alert[2]):btn(({wait:'等待结束',aid:'交付补给',device:'使用设备'})[way],'respond',way,way==='device'||way==='wait'&&!has(alert[2])?'main':'');
   txt+=rowBox(way==='wait'?'cup':way==='aid'?'letter':'danger',label,hint+' '+(dmg?'车况 −'+dmg:'车体无损')+' · '+joinGoods(incidentPay(way))+(heating.note?' · '+heating.note:''),action)
  }
  return txt+'<p>夹层玻璃、车门等加固项目可以减少损耗。车况最低保留 35%，可随时回营地修车。关闭手册即可继续观察窗外。</p>'
 }
 return txt+(here().salvage?rowBox('box','待取的灾后货箱','回到驻地后依然可以派无人机回收。',navTo('查看回收点','window')):'')
}

function phoneView(){
 let txt='';
 if(!has('phone')){
  const cost=discount(blueprints.phone.price),short=cost>S.bag.cash;
  return pane('邻居来信　/　第一封','北港灯船捎来一份补给','卫星手机用来接收来信。首封无需声望，签收耗手机电量 15%，可得'+joinGoods(messages[0][2])+'。'+
   (short?'\n手机需要 '+cost+' 路票，还差 '+(cost-S.bag.cash)+'。':''),
   short?navTo('去做互助委托','trade',true):prime('购买手机 · '+cost+' 路票','buy','phone'),'phone')+usbEntry()
 }
 const mail=S.mail,m=messages[mail],available=m&&S.bag.rep>=mail;
 txt+=rowBox('phone','卫星手机　'+S.battery+'% · '+(S.charging?'充电座已连接':'待机'),has('charger')?'每次行动耗 2 电量，给手机充 35%。':'临时车充每次用 8 电量，给手机充 25%。',btn(has('charger')?S.charging?'断开充电':'连接充电':'临时充电','charge')+(has('charger')?'':btn('装充电座','cat','数码')));
 txt+=available?pane('新消息　/　'+(mail+1)+' / '+messages.length,m[0],m[1]+'\n附件　'+joinGoods(m[2]),prime('签收 · 手机电量 15%','phone'),'letter'):pane('收件箱',m?'下一封信需要 '+mail+' 声望':'信都收到了','参与互助委托和险情应对能增加声望。',navTo('查看委托','trade'),'letter');
 txt+=rowBox('camera','窗景相册','安装电子相框后按 K 拍照，最新一张将出现在车内。',has('photo')?navTo('查看相册','album'):btn('选购相框','cat','数码'));
 for(let i=mail-1;i>=0;i--)txt+=rowBox('letter',messages[i][0],messages[i][1],'<em>已读</em>');
 return txt+usbEntry()
}
function storyView(){
 const online=regions.filter((r,i)=>S.linked&(1<<i)).length;
 let txt=pane('公路故事　/　'+online+' 座中继站在线','还有人听见吗','陌生的声音在电台里说，隘口、码头、水电站曾共用一张广播网。做几份委托获得 3 声望，造好长波中继器，开车去三处营地点亮它们。',navTo('去路线图','map',true)+(online===3?prime('驶往白鸟湾','whitebirdGo')+navTo('重听最后的广播','ending'):btn('中继器图纸','cat','工坊')),'radio');
 if(online===3)txt+=rowBox('base','远行 '+S.tier+' 级　·　持续升级','每级委托收入增加 2 票，前六级每级增加 1 防护。下一级需要 '+funds(rankCost()),prime('升级房车','tier'));
 txt+=subhead('断路重连 · 跨站捎信 '+relayCompleteCount(S)+' / '+relayStories.length);
 relayStories.forEach((st,i)=>{
  const info=relayStatus(S,i),costTxt=Object.keys(st.cost).length?'所需 '+funds(st.cost)+' · ':'';
  const desc=info.done?st.reply:st.hook+' '+costTxt+'回报 '+joinGoods(st.reward)+(i===0?' · 解锁车厢挂画':'');
  const op=info.done?'<em>✓ 已完成</em>':info.ready?prime(st.action,'errand',String(i)):navTo(info.reason,'map');
  txt+=rowBox(info.done?'tick':'letter',st.title+'　<small>'+st.route+'</small>',desc,op)
 });
 txt+=coveStory();
 txt+=subhead('里程奖励　·　已领取 '+S.claimed.length+' / '+targets().length);
 targets().forEach(([n,t,ok,c,where],i)=>{
  let done=S.claimed.includes(i);
  txt+=rowBox(done?'tick':'flag',n+'　<small>'+t+'</small>',joinGoods(c),done?'<em>已领取</em>':ok?prime('领取','claim',i):navTo('去'+pages[where][0],where))
 });
 return txt
}
function notesView(){
 if(storedTrip)return pane('满配参观','这里的操作不会改变你的旅程','所有设备均可使用。回到自己的房车后，可以导入或导出存档。',prime('回到我的房车','visit'),'base');
 if(fieldTrial)return pane('本机试玩','这是一辆临时房车','正式旅程仍留在本机。按 F8 记录体验或结束这次试玩。',btn('打开试玩记录','trialData')+navTo('查看相册','album'),'diary');
 if(roadConflict)return pane('本页暂停自动保存','其他页面已更改本机存档','这辆车仍可继续游玩。请先导出本页进度，然后刷新页面读取本机存档。刷新会丢弃本页未导出的更改。',prime('导出本页进度','export'),'diary',true);
 let txt=pane('07 号房车　/　累计 '+S.turn+' 次行动','路上第 '+S.day+' 天','迁营 '+S.legs+' 次　·　搜寻 '+S.haul+' 次　·　险情 '+S.rescues+' 次　·　委托 '+S.jobs+' 份　·　翻牌 '+S.wins+' 盘\n'+(savedOK?'存档跟随当前浏览器和游戏文件。换电脑或更换游戏版本前请先导出。':'当前浏览器无法自动保存，请及时导出存档。'),prime('导出存档','export')+btn('存档管理','slots')+btn('我们的家　Shift + K','homeAlbum')+navTo('我的相册','album'),'diary');
 txt+=rowBox('camera','冰箱门上的收藏　·　'+S.magnets.length+' 件','把相册里的照片和一路收下的纪念章贴在门上。',btn('布置冰箱门','magnets'));
 if(protectedRoad!==null)txt=pane('旧档已保护','无法读取上次的存档','目前的进度只在本页生效。你可以把无法读取的原始记录下载留存，到存档管理选择一个独立的新旅程。',prime('下载原始文件','recover')+btn('存档管理','slots'),'diary',true)+txt;
 const stops=dispatches.map((d,i)=>hasNote(i)?btn(d[1],'busStop',i):'').filter(Boolean);
 if(stops.length)txt+=rowBox('letter','末班车手记　·　'+stops.length+' / 3',stops.length===3?'北线最后一趟车，一路上的三份留言。':'在各驻地的「灰烬天幕」中，寻找同一班车留下的手记。',stops.join(''));
 if(S.wayReply===3)txt+=rowBox('letter','松岭夜班　/　下雪那天',snowLetter,snowStation()?btn('去灯前','signalView'):navTo('查看路线','map'));
 if(S.places.some(q=>q.restored)){
   txt+=subhead('留在车里的回信');
   for(let i=0;i<3;i++)if(S.places[i].restored)txt+=rowBox('letter',landmarks[i].call+'　/　'+regions[i][0],landmarks[i].reply,S.site===i&&!lay()?btn('望向窗外','observe'):navTo('查看路线','map'))
 }
 for(const c of coveRoutes.slice(1))if(coveDone(c))txt+=rowBox('letter',c.final,c.mail.replace('\n','<br>'),c===coveHere()?navTo('重温','window'):navTo('查看路线','map'));
 const doneRelays=relayStories.filter((_,i)=>relayDone(S,i));
 if(doneRelays.length){
  txt+=subhead('断路重连回响 · '+doneRelays.length+' / '+relayStories.length);
  for(const st of doneRelays)txt+=rowBox('letter',st.title+'　/　'+st.route,st.reply,'<em>已记录</em>')
 }
 txt+=subhead('驻车记录 · 最近 48 条')+'<div class="journalLog">'+S.log.map(s=>'<p>'+escHTML(s)+'</p>').join('')+'</div>';
 return txt
}
function endingEpilogue(){
 const echoes=[];
 const litCount=S.places.filter(p=>p.restored).length;
 if(litCount===3)echoes.push('松岭旧楼、北港灯船与枞林水电站的灯都还在亮着。');
 else if(litCount>0)echoes.push('沿途已有 '+litCount+' 处驻地因为你重新亮起了窗灯。');
 if(S.wayReply===3)echoes.push('松岭夜班缆车还在索道上往返，玻璃上留着那晚的回信。');
 if(S.catHome)echoes.push('小满蜷在车厢里打呼噜，偶尔把尾巴搭在暖气片边。');
 if(S.deck)echoes.push('侧舱外的观景温室盖着一层雨声，新叶在暖灯下发亮。');
 const stops=dispatches.filter((_,i)=>hasNote(i)).length;
 if(stops>0)echoes.push('夹在手记里的 '+stops+' 份末班车停运单，记着灰烬那天最后离开的人。');
 const keepsakes=turnouts.filter((_,i)=>recovered(i+1)).length;
 if(keepsakes>0)echoes.push('沿途 '+turnouts.length+' 处停靠点里，你替这条旧路收好了 '+keepsakes+' 件纪念。');
 if(S.photos.length)echoes.push('桌上的相框与相册留着 '+S.photos.length+' 张窗景，记下了雨雪停过的瞬间。');
 const relayCount=relayCompleteCount(S);
 if(relayCount>0)echoes.push('你替山海之间的邻居完成了 '+relayCount+' 次跨站捎信，小满画的「有轮子的家」正挂在沙发旁的木墙上。');
 if(S.whitebird)echoes.push('07 号房车已经开过山腹隧道，见过白鸟湾放晴后的金色海面。');
 const stats='第 '+S.day+' 天　·　迁营 '+S.legs+' 次　·　守过 '+S.rescues+' 场险情　·　互助 '+S.jobs+' 次';
 const lines=echoes.length?echoes.map(s=>'<p>'+s+'</p>').join(''):'<p>三座中继站已经在雪线与海湾之间连成了一条安静的电波。</p>';
 return '<div class="sheet done"><div class="inline">'+glyph('flag')+'<div class="intro"><h3>一路留下的灯与记号</h3><small>'+stats+'</small></div></div>'+lines+'</div>'
}
function otherView(){
 if(bookTab==='busNote')return dispatchView();
 if(bookTab==='reading'){
  const tales=roadTales[S.bookLeaf];
  return pane('旅途藏书　 /　'+(1+S.bookLeaf)+'　·　'+roadTales.length,tales[0],'<span class="journalText">'+tales.slice(1).join('<br><br>')+'</span>',btn('上一章','read','back')+btn('下一章','read')+prime('靠在床头读','bedBook')+navTo('放回书架','home'),'diary')
 }
 if(bookTab==='album'){
  if(!has('photo'))return pane('窗景相册','收藏一片窗外的风景','添置电子相框后，按 K 拍摄当前画面。拍下的窗景可一键导出复古胶片明信片。',btn('选购相框','cat','数码')+btn('我们的家','homeAlbum'),'camera');
  const pic=S.photos[detailPic];
  if(pic)return '<img class="spreadPhoto" src="'+pic.src+'"><div class="between">'+escHTML(pic.caption)+'<div class="flex">'+prime('导出胶片明信片','postcard',String(detailPic))+btn('返回相册','pic',-1)+'</div></div>';
  return pane('相册　 /　'+S.photos.length+'　·　6','为这一刻留一张照片','取景时按 K（靠窗躺下时也可拍摄）。最近六张保存在存档里，支持导出带驻地与天气印章的胶片明信片。',prime('拍下眼前的风景','photo')+btn('我们的家','homeAlbum'),'camera')+gridBox(S.photos.map((p,i)=>'<div class="sheet"><img class="spreadPhoto" src="'+p.src+'"><div class="flex">'+btn(escHTML(p.caption)+'　放大','pic',i)+btn('导出明信片','postcard',String(i))+'</div></div>'))
 }
 if(bookTab==='whitebird'){
  const body='<span class="journalText">穿过山腹隧道的那一刻，压了整季的灰云裂开了一道暖金色的缝。<br><br>雨刷停在挡风玻璃下方，海湾里的水第一次映出天光。旧车票背面那行“白鸟湾，靠窗”，原来真的在这里。<br><br>你依然可以随时开回松岭、北港或枞林，在熟悉的窗边煮汤、听雨、等下一场雪。</span>';
  const cardBtn=journey.whitebirdShot?prime('导出白鸟湾明信片','whitebirdCard'):'';
  const preview=journey.whitebirdShot?'<img class="spreadPhoto" src="'+journey.whitebirdShot+'" style="margin-bottom:14px">':'';
  return preview+pane('终局公路　/　07 号房车','白鸟湾，靠窗',body,cardBtn+btn('重温驶往白鸟湾','whitebirdGo')+btn('静景看窗外','quietWindow')+navTo('继续公路生活','story'),'peak')+endingEpilogue()
 }
 const ending=bookTab==='ending';
 if(ending){
  const body='<span class="journalText">我先听见山上的风。接着是码头的汽笛、林子里机组的低鸣，最后，有人在频率里问了一句，七号车，今天睡得好吗？<br><br>车窗上还结着霜。山腰，湾口，对岸，三盏微小的灯依次亮起。<br><br>我撕开一包新茶，把第二只杯子放到了桌上。</span>';
  return pane('长夜广播　 /　07','三盏灯',body,(whitebirdUnlocked(S)?prime('驶往白鸟湾','whitebirdGo'):'')+btn('静景看窗外','quietWindow')+btn('回到窗边','watch')+navTo('继续旅程','story'),'radio')+endingEpilogue()
 }
 return pane('长夜广播　 /　07','来自'+regions[S.site][6]+'的回信','<span class="journalText">'+regions[S.site][7]+'</span>',prime('回到窗边','watch')+navTo('继续旅程','story'),'radio')
}
function rigView(){
 const r=S.rig||rigRestore(),st=rigStats(r),ownedCnt=rigCatalog.filter(m=>rigOwned(r,m.id)).length,activeCnt=rigCatalog.filter(m=>rigHas(r,m.id)).length;
 let txt=pane('07 号房车改装工坊　/　已拥有 '+ownedCnt+' / '+rigCatalog.length+'　·　使用中 '+activeCnt,'从窗边的一盏灯，到楼上的四间房',
  '各舱可免费试住。冬储舱、星空舱和两间侧舱全展开后，二层约 37.7 ㎡。防护 +'+st.armor+' · 舒适 +'+st.cozy+'。',
  btn('回窗边看实车','watch')+btn('车窗动向 · Q','tab','window'),'tool');
 if(!rigPreview)txt+=parkedPlan();
 if(rigPreview){
  txt+=rowBox('eye','正在 3D 试装预览（未扣费）','可收起手册在车内或玻璃舱环视效果，确认后再建造或购置。',prime('收起看实车','watch')+btn('退出预览','rigPreviewExit'))
 }
 const goalButton=m=>S.rigGoal===m.id?btn('取消目标','rigGoal','','chosen'):
  btn(S.rigGoal?'改为此目标':'设为目标','rigGoal',m.id);
 const renderCard=part=>{
  const m=rvModsMod.mountQuote(r,part);
  if(m.id==='craftbay'&&!rigHas(r,m.requires)){
   return tileBox('tool',m.name,m.tip,btn('免费试住','rigPreview',m.id)+goalButton(m),rigOwned(r,m.id)?'已拥有 · 随舱收拢':'需要星空舱')
  }
  if(m.id==='snowbay'&&!rigHas(r,m.requires)){
   return tileBox('peak',m.name,'在星空舱侧面扩出 7.8 ㎡。试住时按 Z 摆好摇椅，按 E 坐下。',btn('免费试住','rigPreview',m.id)+goalButton(m),rigOwned(r,m.id)?'已拥有 · 随舱收纳':'需要星空舱')
  }
  if(m.id==='winterseat'&&!rigHas(r,m.requires)){
   return tileBox('seat',m.name,'先装上二层冬储舱，餐座就能布置在落地窗前。',btn('免费试坐','rigPreview',m.id)+goalButton(m),rigOwned(r,m.id)?'已拥有 · 随舱收纳':'需要冬储舱')
  }
  const own=!!(r.owned&m.bit),eq=!!(r.equipped&m.bit),price=discount(m.cash),canCraft=affordable(m.parts);
  const foot=(m.frame?'已含共用承重架 · ':'')+(m.armor?'防护 +'+m.armor:'')+(m.armor&&m.cozy?' · ':'')+(m.cozy?'舒适 +'+m.cozy:'')+(own?(eq?' · 已装车':' · 已收纳'):' · '+funds(m.parts)+' 或 '+price+' 路票');
  let ops='';
  if(own){
   if(m.id==='snowbay'&&eq)ops+=prime('走进听雪舱','snowBayGo');
   if(m.id==='craftbay'&&eq)ops+=prime('走进工坊侧舱','craftBayGo');
   if(m.id==='winterseat'&&eq)ops+=prime('坐到餐桌前','winterSeatGo');
   if(m.id==='winterroom'&&eq)ops+=prime('走进冬储舱','winterGo');
   if(m.id==='skyloft'&&eq)ops+=prime('登上车顶玻璃舱 · 5','skyloftGo');
   if(m.id==='rearveranda'&&eq)ops+=prime('步入车尾玻璃阳台 · 6','verandaGo');
   if(m.id==='bedskylight'&&eq)ops+=prime('躺下仰望星空天窗','bedSkyGo');
   const toggle=m.id==='craftbay'?(eq?'收拢侧舱':'驻车展开'):(eq?'临时卸下':'装上车身');
   ops+=btn(toggle,'rig','toggle:'+m.id,eq?'chosen':'main');
   if(m.id==='searchlight'&&eq){
    ops+=['关灯','扫射废墟','定焦照亮'].map((lbl,i)=>btn(lbl,'rig','beam:'+i,r.beam===i?'main':'')).join('')
   }
  }else{
   const preLbl=m.id==='snowbay'||m.id==='craftbay'?'免费试住':m.id==='winterseat'?'免费试坐':m.id==='winterroom'?'免费试住':m.id==='skyloft'?'免费登舱试看':m.id==='rearveranda'?'免费步入试看':m.id==='bedskylight'?'免费躺看天窗':'试装预览';
   ops+=btn(preLbl,'rigPreview',m.id)+
    btn('制造安装','rig','craft:'+m.id,canCraft?'main':'',!canCraft)+
    btn('购置 · '+price+' 路票','rig','buy:'+m.id,!canCraft&&S.bag.cash>=price?'main':'',S.bag.cash<price)
  }
  return tileBox(own?'tick':m.group==='space'?'peak':m.group==='exterior'?'danger':'lamp',m.name,m.tip,ops+goalButton(m),foot,eq)
 };
 const priority={winterroom:2,winterseat:1};
 const spaceMods=rigCatalog.filter(m=>m.group==='space').sort((a,b)=>(priority[b.id]||0)-(priority[a.id]||0));
 const curTheme=terraceThemes[r.terraceTheme||0];
 const sideRoomCard=tileBox(S.deck?'tick':'leaf','侧舱落地玻璃房 · '+curTheme[0],
  S.deck?curTheme[1]+'。三面落地玻璃与双幅玻璃天顶，可随时免费切换空间主题。':'在「起居」建造观景温室侧舱后，即可解锁三面落地玻璃延伸房，并支持改造成壁炉茶室或暖雾汤屋。',
  S.deck?(prime('走进侧舱玻璃房','terraceVisit')+terraceThemes.map(([n],i)=>btn(n,'rig','terrace:'+i,(r.terraceTheme||0)===i?'chosen':'')).join('')):navTo('去起居安装侧舱','home'),
  S.deck?'已安装 · 3 套空间主题':'需先安装观景温室侧舱',!!S.deck);
 txt+=subhead('房车扩建 · 二层、车尾与侧舱');
 txt+=gridBox([...spaceMods.map(renderCard),sideRoomCard]);
 txt+=subhead('车厢氛围 · 灯光色温与亮度（随时免费切换）');
 txt+=gridBox([
  tileBox('lamp','灯光色温 · '+rigMoods[r.mood][0],rigMoods[r.mood][1]+'。同步影响顶灯、灯带、串灯、驾驶舱与车顶玻璃舱。',
   rigMoods.map(([n],i)=>btn(n,'rig','mood:'+i,r.mood===i?'chosen':'')).join('')),
  tileBox('moon','亮度与织物自由混搭','打破木饰面绑定，独立调节车厢亮度和全车织物色系。',
   rigDims.map((n,i)=>btn(n,'rig','dim:'+i,r.dim===i?'chosen':'')).join('')+'<br>'+
   rigFabrics.map((n,i)=>btn(n,'rig','fabric:'+(i-1),r.fabric===i-1?'chosen':'')).join(''))
 ]);
 txt+=subhead('硬核外挂与机能改装 · 窗外实景可见（加防护）');
 txt+=gridBox(rigCatalog.filter(m=>m.group==='exterior').map(renderCard));
 txt+=subhead('窗檐与车厢氛围改装 · 车内实景可见（加舒适）');
 txt+=gridBox(rigCatalog.filter(m=>m.group==='interior').map(renderCard));
 return txt
}
function renderBook(line='',error=false,preserve=false){
 if(paneTrial)glassTrial.leave(false);
 const keep=preserve?book.querySelector('.jScroll')?.scrollTop||0:0;
 book.dataset.page=bookTab;
 const fns={start:todayPage,explore:explorePage,usb:usbPage,install:installPage,works:worksView,stops:stopsPage,window:windowPage,tune:receiver.view,camp:campView,shop:shopView,rig:rigView,trade:tradeView,home:homeView,phone:phoneView,danger:dangerView,notes:notesView,map:mapView,story:storyView};
 const page=pageNames[bookTab],bodyHTML=(fns[bookTab]||otherView)();
 const icons=journalNavigation();
 book.innerHTML=`<div class="bookhead"><div class="inline">${svg(page[1])}<h2>${page[0]}</h2><div class="ticketBalance" role="status" aria-atomic="true">${tickets.content()}</div><small>　07 号房车　 /　${spotName()}</small></div><div class="inline"><span>${clockLabel()}</span><button data-do="manual" aria-label="随车指南" title="随车指南">指南</button>${btn(storedTrip?'结束参观':'参观满配车','visit','','chosen')}${(S.event||watchTitle())&&bookTab!=='danger'?navTo(S.vigil?.fault&&!S.event?'抢修':S.event?'⚠ 险情':'预警','danger'):''}${btn(svg('close'),'close','','quiet')}</div></div>
 <div class="supplies">${['rep','energy','steel','wire','cloth','food','water','green','fuel'].map(k=>'<span>'+stores[k]+'<strong data-store="'+k+'">'+S.bag[k]+'</strong></span>').join('')}</div>
 <div class="jBody"><div class="jNav">${icons}</div><div class="jScroll">${bodyHTML}</div></div>
 <div class="bookfoot ${error?'err':line?'live':''}"><span>${escHTML(line||(S.event?distress[S.event.kind][0]+'　·　安全驻车，随时可回到窗边。':bookTab==='shop'?'制造消耗材料，购置只花路票，任选一种。缺少配件时点「看步骤」。':bookTab==='start'?(dayPlanMod.cabinDay(S)?'想做哪件就做哪件。看雪、喝茶和调灯不耗时。':'时间仅供参考 · 点时段查看安排，深夜也可出行。'):'按 B 或 Esc 收起手册。'))}</span>${bookTab==='start'?'':navTo('回到今日','start')}<small>${storedTrip?'参观中 · 不存档':fieldTrial?'试玩中 · 临时新档':savedOK?'✓ 本机已保存':'请导出备份'}</small></div>`;
 if(bookTab==='tune')receiver.wave();
 if(bookTab==='usb')usbRefresh();
 if(bookTab==='stops')paintStops();
 book.querySelector('.jScroll').scrollTop=keep;
 const nav=book.querySelector('.jNav'),focus=nav.querySelector('.chosen');
 if(focus){nav.scrollLeft=focus.offsetLeft-nav.clientWidth/2+focus.offsetWidth/2;nav.scrollTop=Math.max(0,focus.offsetTop-nav.offsetTop-nav.clientHeight+55)}
 book.querySelector('[data-do=close]').setAttribute('aria-label','合上手册')
}
function showBook(tab){
 if(tab==='visit')return viewGuest();
 if(inMotion||flight.active||S.travel)return;
 if(hiddenUI())silent(false);
 if(terminal&&!book.open)closeModal();
 if(!S.prologue){S.prologue=true;saveRoad();roadHUD()}
 bookTab=tab||'start';daySelection=-1;
 if(bookTab==='usb')usbOpen();
 detailPic=-1;
 if(!book.open)modal('book');renderBook()
}
function updateRoad(){
 syncRoadAgenda();refreshRoad(true)
}
function syncRoadAgenda(){
 if(S.agenda.day!==S.day||S.agenda.site!==S.site||S.agenda.detour!==S.detour)S.agenda=dayRecord(S,S.agenda);
}
function refreshRoad(write){
 alignRoad();drink=S.drink;redraw();audiomix();if(write)saveRoad();ui()
}
function sayRoad(line,error=false){
 if(book.open)renderBook(line,error,true);else if(line)msg(line,4250);
}
function lookWindow(meal=false){
 if(S.dish&&(meal||!S.event))return deskAtHome();
 if((S.event?.kind==='storm'&&poleSequence.allowed())||(frostWorks.active()&&(S.event.called||S.site===1&&S.cove?.dock)))return poleSequence.faceLine();
 if(terminal)closeModal();if(hiddenUI())silent(false);
 if(!inMotion)teleport('desk')
}
function sealForDrive(){
 // Only called after a successful departure or a free sightseeing trip.
 // Keep the actual equipped bits and greenhouse choice for the next stop.
 const sliding=S.deck&&S.expanded||rigHas(S.rig,'craftbay');
 rigPreview=null;fridge=false;fridgeStep=null;release();S.travel=true;
 if(sliding)cue('latch')
}
function arrivalLine(){
 return '已抵达'+regions[S.site][0]+'　·　'+(S.vigil?(watchTitle()||'硬核驻车')+'，X 查看电台':'按 X 体验末日，C 起身')
}
function startTrip(from){
 if(!S.express&&from!==S.site)return journey.start(from);
 sealForDrive();$('hud').hidden=true;$('crossing').hidden=false;
 $('crossing').innerHTML='<small>07　 /　公路迁营</small><h2>'+regions[from][0]+'　→　'+regions[S.site][0]+'</h2>'+roadmap()+'<span></span><p>预计行程 4 小时</p>';
 player='driver';place(destinations.driver);ui();
 setTimeout(()=>{S.travel=false;$('crossing').hidden=true;$('hud').hidden=false;ui();canvas.focus();msg(arrivalLine(),4700)},3910)
}
// A live incident, power lead or drawer can stay on screen while a command
// is running. Restore its fields in place and remove newly added options.
function restoreRoadFields(target,before){
 for(const k of Object.keys(target))if(!Object.hasOwn(before,k))delete target[k];
 if(Array.isArray(target)&&target.length!==before.length)target.length=before.length;
 for(const [k,value] of Object.entries(before)){
  const current=target[k];
  if(value&&current&&typeof value==='object'&&typeof current==='object'&&Array.isArray(current)===Array.isArray(value))
   restoreRoadFields(current,value);
  else if(current!==value)target[k]=value
 }
}
// Write the full result once. Side effects such as moving a chair, closing
// a dialog or ringing the till belong to the caller after this succeeds.
function applyRoadEdit(change){
 const temporary=storedTrip||fieldTrial||previewEntry;
 // Photo rows contain scalar metadata and immutable image strings. Copy
 // their fields without copying fourteen full images on each key press.
 const checkpoint=structuredClone({...S,photos:null,homePrints:null}),incident=S.event;
 checkpoint.photos=S.photos.map(p=>({...p}));
 checkpoint.homePrints=S.homePrints.map(p=>({...p}));
 function undo(){
  S.event=incident;
  restoreRoadFields(S,checkpoint)
 }
 try{
  const result=change();
  if(result===false){undo();return {blocked:true}}
  // The same count must pass the reader on the next launch.
  if(Object.values(S.bag).some(n=>!Number.isSafeInteger(n)||n<0||n>1e8)){
   undo();return {error:'物资或路票已达存档上限，本次操作已取消。'}
  }
  if(Object.values(S).some(n=>typeof n==='number'&&n>1e8)){
   undo();return {error:'旅程记录将超过存档上限，本次操作已取消。'}
  }
  syncRoadAgenda();
  if(temporary||saveRoad())return {ok:true,result,checkpoint:temporary?null:checkpoint}
 }catch(e){undo();throw e}
 undo();return {ok:false}
}
function roadWriteNotice(text){
 return roadConflict?'另一页已更改旅程，本次操作未能保存。请先备份，重新打开旅程。':text
}
// Bottles, the refrigerator and the two ceramic cups share ingredients.
// Keep the original control active on failure, including inside modal views.
function drinkEdit(change,report=msg){
 const edit=applyRoadEdit(change);
 if(!edit.ok&&!edit.blocked)report(edit.error||roadWriteNotice(report===msg?'保存失败，杯中余量和体力已保留。':'未能保存，饮品和物资未变。请重试。'));
 return !!edit.ok
}
function roadAction(act,arg=''){
 if(S.travel||flight.active||inMotion)return;
 if(act==='blinds'&&bedView()&&has('shutter')){
  if(book.open)closeModal();
  bedLook.preset.blinds=!bedLook.preset.blinds;cue('shutter');audiomix();
  msg('床边看雪 · 临时'+(bedLook.preset.blinds?'降下':'升起')+'百叶，起身恢复。');return
 }
 if(citySky&&act==='blinds'&&has('shutter')){
  citySky.blinds=!citySky.blinds;
  if(book.open)closeModal();
  cue('shutter');audiomix();msg('废都观景 · 百叶已'+(citySky.blinds?'降下':'升起')+'，驻地设置保留。');return
 }
 const from=S.site,was=!!S.event;
 const movingMeal=act==='packMeal'||act==='unpackMeal';
 const bite=act==='eat'&&!terminal?S.dish:'';
 const warn=line=>{
  if(typeof firstRide!=='undefined'&&!terminal){
   if(act==='drone'&&S.bag.energy<6)firstRide.suggest('power');
   if(act==='blinds'&&!has('shutter'))firstRide.suggest('blinds');
   if(act==='packMeal'&&S.boxedDish)firstRide.suggest('meal')
  }
  if(galleyHob.active)galleyHob.notice(line);else if(movingMeal&&chiller.active)chiller.mealNotice(line);else sayRoad(line,true)};
 try{
  if(act==='sow'&&rigPreview)throw Error('请先退出改装预览。');
  if(act==='fireAir'&&rigPreview)throw Error('请先退出改装预览。');
  if((act==='springFit'||act==='springTurn')&&rigPreview)throw Error('请先按 2 退出改装预览，再调节汤池。');
  if(movingMeal&&rigPreview)throw Error('请先按 2 退出改装预览，再移动餐点。');
  if((act==='cook'||act==='braiser')&&rigPreview)throw Error('请先按 2 退出改装预览，再回厨房做饭。');
  const departing=act==='go'||act==='layby';
  const alerted=watchRun.warned(S),cycle=S.vigil?.steps,failures=S.vigil?.failures;
  const edit=applyRoadEdit(()=>{
   const result=transact(act,arg);
   if(result!==false&&typeof firstRide!=='undefined')firstRide.record(act);
   if(act==='warn'&&S.blinds){S.shadeBack=incidentRepeat();S.blinds=false}
   return result
  });
  if(!edit.ok){
   if(edit.error)return warn(edit.error);
   if(act==='whitebird')return;
   if(act==='replyBus')return coachRadio.retry();
   if(act==='readAsh')return warn('留言未能保存。车单还在窗上，稍后可以重读。');
   if(act==='floodLine')return warn('浮索进度未能保存，已恢复原状。可以重试。');
   if(act==='cargo')return warn('返航未能保存，物资与时间已恢复。货箱仍可回收。');
   if(act==='pierRecover')return warn('回收未能保存，维修箱仍在栈桥。电量和时间已恢复，请先到旅记备份。');
   if(act==='layFind')return warn('回收未能保存，物资已恢复。仍可再次回收。');
   if(departing)return warn(roadConflict?'其他页面已更改存档，房车仍在原地。请先到旅记导出备份。':'迁营未能保存，房车仍在原地。燃油和时间已恢复，请先到旅记备份。');
   if(movingMeal||act==='eat'){
    if(act==='eat'&&!terminal&&hiddenUI())silent(false);
    return warn('未能保存，餐点仍在原处。请先到旅记备份。')
   }
   if(act==='cook')return warn('烹饪未能保存，食材和时间已恢复。请先到旅记备份。');
   if(['rig','build','buy','extend'].includes(act))return warn((act==='rig'?'改装':'建造')+'未能保存，材料和路票已保留。请先到旅记备份。');
   if(['sell','stock','job','claim','phone','snack','charge'].includes(act))
    return warn(roadWriteNotice('未能保存，路票和物资已恢复。请先到旅记备份，稍后可以重试。'));
   if(['layKit','kitOrder','kitRuns','gather','power','plant','gardenPick'].includes(act)||act.startsWith('ws_'))
    return warn('备料未能保存，物资、路票和时间已恢复。请先到旅记备份。');
   return warn(roadWriteNotice('未能保存，物资、设备、时间和险情已恢复。请先到旅记备份。'))
  }
  const {result,checkpoint}=edit;
  if(typeof firstRide!=='undefined')firstRide.changed(act,checkpoint);
  const signal=watchRun.warned(S)&&!alerted;
  if(signal)result.line=watchTitle()+'。车内安全，停留不计时。'+(touch?'点预警或按 X 查看防护。':'按 X 查看防护。')+(touch?result.line.replace('按 J 享用','点餐盘享用'):result.line);
  if(S.vigil&&S.vigil.steps!==cycle&&act!=='respond'){
   const failed=S.vigil.failures!==failures;
   result.line=(failed?'外接断电，按 X 抢修。':'已自动安全度过险情。')+result.line;
   cue(failed?'relayOut':'safe')
  }
  if(act==='rig'||act==='nap'||act==='sleep')bedLook=null;
  if(citySky&&(['rainstep','snowstep','sunset','go','layby','warn'].includes(act)||(!was&&S.event)))cyberCity.exit(true);
  if(fieldTrial&&!storedTrip&&['buy','build','extend','layKit','beacon','mistkit','snowLamp','warmBuild','hangDrape','seatFit'].includes(act))fieldTrial.built(act,arg);
  // Neither the valve nor the bookmark changes the route, weather or
  // dashboard texture. Leave the 1120 px map on the GPU.
  if(act==='sow'){
   cue(result.tone);if(book.open)sayRoad(result.line);else if(!hiddenUI())msg(result.line,2300);
   return
  }
  if(act==='gardenPick'&&!book.open){terrace.cut();roadHUD();cue('gardenSnip');if(!hiddenUI())msg(result.line,2650);return}
  if(act==='fireAir'){
   cue(result.tone);
   if(!hiddenUI()&&result.line.includes('精力'))msg(result.line,2450);
   return
  }
  if(act==='springTurn'||act==='springFit'){
   cue(result.tone);
   if(book.open){ui();sayRoad(result.line)}
   return
  }
  if(act==='read'&&bedBook.active){cue(result.tone);return}
  // Collecting a keepsake never changes camp, time, weather or charge.
  // Preserve the desk texture (including a playing film) and the key bindings.
  if(checkpoint&&act==='layFind'){
   audiomix();roadHUD();lastUse='@';
   if(!citySky&&!S.event)$('forecast').textContent=trailForecast()
  }else if(['blinds','paneEcho','misttoggle','amber'].includes(act)){
   // None of these fittings affect the dashboard texture or route.
   lastUse='@';audiomix()
  }
  else refreshRoad(false);
  if(checkpoint&&S.works.baskets>checkpoint.works.baskets)cue('harvest');
  if(checkpoint&&S.usb.hub&&(S.turn!==checkpoint.turn||act==='usb'&&arg==='boost')&&
     S.usb.links.some(p=>p.device&&checkpoint.usb.battery[p.device]<100)&&
     S.usb.links.every(p=>!p.device||S.usb.battery[p.device]===100))cue('usbFull');
  const gesture=bite&&supperHit.bite(bite);
  if(act==='braiser'){cue('potCover');galleyHob.installed(result.line);return}
  if(act==='cook'&&galleyHob.active)galleyHob.exit();
  if(act==='dayView'||bookTab==='start'&&book.open&&daySelection>=0&&
     (dayPlanMod.cabinDay(S)?['packMeal','eat','until'].includes(act):dailyOutline().tasks[daySelection]?.done))daySelection=-1;
  if(act==='snowstep'&&arg==='start'){lookWindow();return}
  if(act==='music'&&S.music&&muted)soundToggle();
  const burst=!was&&S.event;
  const fx=({letter:'signal',ending:'broadcast',bed:'sleep',sofa:'sleep'})[result.effect]||({snack:'unseal',eat:gesture?'liftSpoon':'clatter',phone:'incoming',respond:'echo'})[act];
  if(act==='floodLine'){
   if(book.open||player!=='desk'){
    if(S.detour)floatLine.watch();else lookWindow()
   }
   msg(result.line,3400);return
  }
  if(burst)cue('alert');else if(signal)cue('watchBell');
  else if(act==='respond'&&S.vigil)cue(result.tone);
  else if(!landmarkSound(act,arg))cue(fx||result.tone);
  if((act==='buy'||act==='build')&&arg==='light'&&book.open&&((bookTab==='start'&&dayPlanMod.cabinDay(S))||firstRide.guiding('lamp'))){
   if(firstRide.guiding('lamp')){closeModal();return}
   deskAtHome(S.lights?'桌边添了盏小灯。轻点灯罩试试，按 T 喝茶。':'小灯装好了。按 L 打开车内照明。');return
  }
  if(result.effect==='boxed'){
   if(chiller.active)chiller.showBox(true,result.line);else sayRoad(result.line);
   return
  }
  if(result.effect==='unboxed'){
   if(chiller.active)chiller.exit();
   if(book.open)closeModal();
   if(winterSeat.dining||player==='desk')msg(result.line,3000,true);
   else deskAtHome(result.line);
   return
  }
  if(result.effect==='busNote'){noteStation=S.site;showBook('busNote');return}
  if(result.effect==='curtain'){
   if(act==='hangDrape')windowDrape.install();
   if(book.open){
    closeModal();
    if(player!=='desk'||act==='hangDrape')teleport('desk')
   }
   if(result.line)msg(result.line,3640);
   return
  }
  if(result.effect==='replyBus'){
   closeModal();msg(result.line+(S.blinds?' 升起百叶看看车灯。':''),5900);return
  }
  if(result.effect==='heatCall'){
   if(book.open||player!=='desk')lookWindow();
   msg(result.line,3080);return
  }
  if(result.effect==='warmSeat'){
   if(book.open||player!=='desk'){
    if(terminal)closeModal();
    const [x,y,z]=destinations.desk;
    teleport('desk',null,innerWidth<innerHeight?[x,y,z,-.305,-.243,61]:null)
   }
   msg(result.line,3140);return
  }
  if(result.effect==='branch'){sideVisit();return}
  if(result.effect==='discovery'){
   if(S.detour===9&&!windowBlinds()&&!citySky){ringWheel(true);return}
   closeModal();msg(result.line,6900);return
  }
  if(result.effect==='flight'){
   closeModal();release();$('hud').hidden=true;flight.start(result.tide);return
  }
  if(result.effect==='roadLamps'){
   poleSequence.connect();
   if(S.blinds)sayRoad(result.line+' 升起百叶可看灯。');
   else msg(result.line,3600);
   return
  }
  // Serving takes priority over the automatic view of a new hazard. X and
  // the warning remain available even when the pot finishes on that turn.
  if(result.effect==='serve'){
   const upstairs=winterSeat.dining;
   if(upstairs){if(terminal)closeModal()}else lookWindow(true);
   if(signal||S.vigil&&S.vigil.steps!==cycle||arg==='twoStews')
    msg(upstairs?result.line.replace('窗边','二层餐桌'):result.line,4100,true);
   else if(upstairs)msg(pantry[S.dish][0]+'已端到二层餐桌。按 J 享用。',3200,true);
   else msg('',0);
   return
  }
  if(burst&&result.effect!=='travel'){
   const hint=S.event.kind==='virus'&&!S.blinds?' · 点雾里的巴士接听广播，或按 X。':
    S.event.kind==='flood'&&!S.blinds?' · 点带灯的漂流箱放索，按 X 应对。':' · 按 X 应对，车内安全。';
   lookWindow();msg((act==='warn'?'':result.line+'　')+distress[S.event.kind][0]+hint,6200);return
  }
  if(act==='eat'&&!book.open){msg(result.line,3350,true);return}
  if(result.effect==='window'){lookWindow();msg(result.line,2900);return}
  if(result.effect==='travel'){closeModal();startTrip(from);return}
  if((act==='respond'||act==='busFix'||act==='tieDown')&&book.open){
   daySelection=-1;if(S.vigil?.fault)bookTab='danger';renderBook(result.line);return
  }
  if(['sofa','bed'].includes(result.effect)){closeModal();teleport(result.effect);msg(result.line);return}
  if(['letter','ending'].includes(result.effect)){showBook(result.effect);return}
  if(act==='blinds'&&book.open){closeModal();msg(result.line);return}
  sayRoad(result.line)
 }catch(e){warn(e.message)}
}
function finishFlight(goods,expedition=false,salvage=false,pier=false,localBox=false){
 $('hud').hidden=false;clear();canvas.focus();
 if(pier)return roadAction('pierRecover','drone');
 if(localBox||expedition||salvage||(goods&&Object.keys(goods).length))roadAction('cargo',{goods,expedition,salvage,localBox});else{msg('空舱返航，没有消耗时间和电量。');firstRide.suggest('drone')}
}
function takePhoto(){
 if(!has('photo')){firstRide.suggest('photo');return msg('在「建造 · 数码」里添置电子相框后即可拍照。')}
 if(terminal)closeModal();snapshotWanted=S
}
function exportPostcard(index,custom=null){
 const pic=custom||S.photos[index];
 if(!pic&&!custom){sayRoad('先按 K 拍下一张窗景吧。',true);return}
 const img=new Image();
 img.onload=()=>{
  const w=1200,h=900,pad=58,foot=178,pw=w-pad*2,ph=h-pad-foot;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d');
  // Warm cotton archival paper background
  ctx.fillStyle='#f3ece0';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#cfc1a8';ctx.lineWidth=2;ctx.strokeRect(18,18,w-36,h-36);
  // Subtle film print framing with cover crop
  const scale=Math.max(pw/img.width,ph/img.height);
  const sw=pw/scale,sh=ph/scale,sx=(img.width-sw)/2,sy=(img.height-sh)/2;
  ctx.save();ctx.beginPath();ctx.rect(pad,pad,pw,ph);ctx.clip();
  ctx.drawImage(img,sx,sy,sw,sh,pad,pad,pw,ph);
  ctx.restore();
  ctx.strokeStyle='#3d352d33';ctx.lineWidth=2;ctx.strokeRect(pad,pad,pw,ph);
  // Bottom typographic stamp
  const baseY=pad+ph+62;
  ctx.fillStyle='#322b24';ctx.font='600 32px STZhongsong,"Noto Serif SC",SimSun,serif';
  ctx.fillText('窗外是末日  ·  07 号房车',pad,baseY);
  ctx.fillStyle='#6d6052';ctx.font='21px "Microsoft YaHei","PingFang SC",sans-serif';
  ctx.fillText(pic.caption,pad,baseY+44);
  // Postmark seal on bottom right
  const cx=w-pad-64,cy=pad+ph+90;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-.14);
  ctx.strokeStyle='#9b764688';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(0,0,48,0,tau);ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,38,0,tau);ctx.stroke();
  ctx.fillStyle='#8c683b';ctx.textAlign='center';
  ctx.font='bold 14px Georgia,serif';ctx.fillText('ROVER 07',0,-8);
  ctx.font='12px Georgia,serif';ctx.fillText('SNOWLIGHT',0,10);
  ctx.font='11px "Microsoft YaHei",sans-serif';ctx.fillText('寄自窗边',0,26);
  ctx.restore();
  const a=document.createElement('a');
  a.href=c.toDataURL('image/png');
  a.download='窗外是末日-明信片-'+(custom?'白鸟湾':(index+1))+'.png';
  a.click();
  cue('letter');
  if(book.open)sayRoad('明信片已保存到下载目录。');else msg('明信片已保存到下载目录。')
 };
 img.src=pic.src;
}
function savePicture(){
 const owner=snapshotWanted;snapshotWanted=null;
 if(owner!==S||!has('photo'))return;
 const c=document.createElement('canvas');c.width=Math.min(864,canvas.width);c.height=Math.round(c.width*canvas.height/canvas.width);
 if(c.height>720){c.height=720;c.width=Math.round(c.height*canvas.width/canvas.height)}
 c.getContext('2d').drawImage(canvas,0,0,c.width,c.height);
 let src=c.toDataURL('image/jpeg',.79);
 // More detail in storms can otherwise exceed the album limit on an ultrawide display.
 for(let q=.71;src.length>277000&&q>.16;q-=.075)src=c.toDataURL('image/jpeg',q);
 while(src.length>277000&&c.width>64){
  c.width=Math.round(c.width*.82);c.height=Math.round(c.height*.82);
  c.getContext('2d').drawImage(canvas,0,0,c.width,c.height);src=c.toDataURL('image/jpeg',.57)
 }
 const previous=S.photos;S.photos=[{src,caption:clockLabel()+' · '+spotName()+' · '+(S.event?distress[S.event.kind][0]:rain?'雨':'雪')},...previous.slice(0,5)];
 if(!storedTrip&&!fieldTrial&&!saveRoad()){S.photos=previous;msg('照片未保存，旧相册已保留。请检查存档空间或导出备份。',4800);return}
 cue('phone');msg('照片已放进车内相框 · 旅记中可查看。')
}

book.addEventListener('click',async e=>{
 const el=e.target.closest('button[data-do]');if(!el||el.disabled)return;
 if(e.detail>1&&el.closest('.goalSupply,.homeDay,.daySwitch'))return;
 const x=el.dataset.ref,a=el.dataset.do==='planRoom'?roomDoor(x):el.dataset.do;
 if(citySky&&['firstRain','snowback','sighting'].includes(a))cyberCity.exit(true);
 switch(a){
 case 'manual':roadGuide.open('book');break;
 case 'pierQuote':
  el.parentElement.innerHTML=btn('取消','pierCancel')+prime('确认回收 · 6 电量 / 2 小时','pierRecover','auto');break;
 case 'pierCancel':renderBook('',false,true);break;
 case 'pierRecover':if(e.detail<2&&x==='auto')roadAction(a,x);break;
 case 'busVisit':busPanel.focus();break;
 case 'deskHome':deskAtHome();break;
 case 'dayStep':daySelection=+x;renderBook('',false,true);break;
 case 'tab':if(x==='ending')cue('broadcast');showBook(x);break;
 case 'usbUI':usbClick(x,el);break;
 case 'paneSeat':
  if(terminal)closeModal();
  teleport('desk',()=>msg(has('frame')?'轻点或左右拨动窗扣，左边隔音，右边听雪。':'按 Q 可免费试装夹层玻璃。'),
   cam.aspect<.67?[-.371,1.202,-.66,-.109,-.266,46]:
   has('photo')?[-.413,1.202,-.858,-.239,-.266,46]:[.44,1.217,-.88,.685,-.247,46]);break;
 case 'tryFrame':glassTrial.show(el);break;
 case 'install':installTarget=x;if(bookTab!=='shop')category=getFitItem(x).cat;showBook('install');break;
 case 'responses':book.querySelector('#responses')?.scrollIntoView({block:'start'});break;
 case 'assist':receiver.assist();break;
 case 'coachRadio':coachRadio.listen();break;
 case 'cat':category=x;showBook('shop');break;
 case 'close':closeModal();break;
 case 'visit':viewGuest();break;
 case 'noticeView':noticeView();break;
 case 'watch':if(S.detour&&S.event?.kind==='flood'&&!windowBlinds())floatLine.watch();else lookWindow();break;
 case 'sighting':{
  if(S.event){sayRoad('先安顿当前险情，再观察窗外动向。',true);break}
  if(windowBlinds()){sayRoad('百叶挡住了窗外。升起百叶后再看。',true);break}
  if(!ambientWorld.trigger(x))break;
  const found=ambientWorld.list.find(it=>it[0]===x);
  lookWindow();msg(found?found[1]+' · '+found[2]:'望向窗外。',5200);break
 }
 case 'snowBayGo':snowBay.go();break;
 case 'craftBayGo':craftBay.go();break;
 case 'winterSeatGo':closeModal();winterSeat.sit();break;
 case 'winterGo':closeModal();skyLoft.goWinter();break;
 case 'skyloftGo':closeModal();skyLoft.goUp();break;
 case 'verandaGo':closeModal();rearVeranda.goIn();break;
 case 'cyberMode':cyberCity.setMode(+x);if(book.open)renderBook('',false,true);break;
 case 'cyberExit':if(typeof cyberCity!=='undefined')cyberCity.exit();if(book.open)renderBook('',false,true);break;
 case 'bedWatch':closeModal();bedSwitch.toggle();break;
 case 'nightSetup':bedSwitch.setup();break;
 case 'bedBook':bedBook.open();break;
 case 'bedSkyGo':closeModal();teleport('bed',()=>{bedSwitch.lookSky();msg('抬头仰望卧室全景玻璃天窗 · 对准天窗按 E 可开合遮光帘',3800)});break;
 case 'terraceVisit':closeModal();terrace.visit();break;
 case 'framePost':framePost.visit();break;
 case 'rigGoal':{
  if(x&&!rigById(x))break;
  const previous=S.rigGoal;
  S.rigGoal=x;
  if(!storedTrip&&!fieldTrial&&!saveRoad()){
   S.rigGoal=previous;sayRoad('目标未能保存，已保留原选择。请先到旅记备份。',true);break
  }
  rigPreview=null;lights();roadHUD();
  if(x)showBook('start');else renderBook('已取消改装目标。',false,true);
  break
 }
 case 'rigPreview':{
  const m=rigById(x);if(!m)break;
  const cur=rigPreview?{...rigPreview}:{...S.rig};
  cur.owned|=m.bit;cur.equipped|=m.bit;
  if(m.id==='searchlight')cur.beam=1;
  if(m.requires){const bit=rigById(m.requires).bit;cur.owned|=bit;cur.equipped|=bit}
  previewOwner=S;rigPreview=cur;lights();
  if(m.id==='snowbay'){snowBay.go();break}
  if(m.id==='craftbay'){craftBay.go();break}
  if(m.id==='winterseat'){winterSeat.sit();break}
  if(m.id==='winterroom'){skyLoft.goWinter();break}
  if(m.id==='skyloft'){skyLoft.goUp();break}
  if(m.id==='rearveranda'){rearVeranda.goIn();break}
  if(m.id==='bedskylight'){closeModal();teleport('bed',()=>{bedSwitch.lookSky();msg('正在 3D 试装预览「卧室全景玻璃天窗穹顶」（未扣费）· 按 2 返回改装工坊确认安装或退出',5200)});break}
  closeModal();if(m.id==='bullbar'||m.id==='dashglow')teleport('driver');else teleport('desk');
  msg('正在 3D 试装预览「'+m.name+'」（未扣费）· 按 2 返回改装工坊确认安装或退出',5400);break
 }
 case 'rigPreviewExit':rigPreview=null;lights();ui();renderBook('已退出改装预览。',false,true);break;
 case 'kitOrder':case 'kitRuns':if(e.detail<=1)roadAction(a,x);break;
 case 'rig':if(e.detail>1)break;rigPreview=null;roadAction('rig',x);lights();break;
 case 'quietWindow':lookWindow();silent(true);break;
 case 'whitebirdGo':
  if(watchBlocked()){sayRoad(watchBlocked(),true);break}
  if(!whitebirdUnlocked(S)&&!storedTrip){sayRoad('先接通三座中继站，就能沿着信号开往白鸟湾。',true);break}
  closeModal();journey.start(S.site,'whitebird');break;
 case 'whitebirdCard':
  if(journey.whitebirdShot)exportPostcard(0,{src:journey.whitebirdShot,caption:'第 '+S.day+' 天 · 白鸟湾，靠窗 · 破云放晴'});
  else sayRoad('先完整开往一次白鸟湾即可生成明信片。',true);break;
 case 'whitebirdVisit':
  if(storedTrip){closeModal();journey.start(0,'whitebird');break}
  viewGuest(4);break;
 case 'busStop':if(hasNote(+x)){noteStation=+x;showBook('busNote')}break;
 case 'poleWatch':poleSequence.again();break;
 case 'floatView':floatLine.view();break;
 case 'lampView':if(!S.event&&!S.blinds&&!S.detour&&here().guide)poleSequence.faceLine();break;
 case 'playhouse':playhouse(x);break;
 case 'passView':passView(x);break;
 case 'ferry':lostFerry(x);break;
 case 'harbourView':harbourView(x);break;
 case 'alpineView':alpineView(x);break;
 case 'observe':overlook();break;
 case 'cloth':paneCloth.start();break;
 case 'coveBuild':installCove();break;
 case 'coveView':coveView.open();break;
 case 'coveSample':previewCove(+x);break;
 case 'coveLamp':harborShelf.glow();break;
 case 'coveShelf':coveView.shelf();break;
 case 'coveBell':harborShelf.ring();break;
 case 'parcel':parcel.open(x);break;
 case 'gardenView':if(player==='gardener')closeModal();else terrace.gardenView();break;
 case 'fireSeat':if(player==='fireside')closeModal();else terrace.teaSeat();break;
 case 'bathEnter':if(player==='onsen')closeModal();else terrace.soak();break;
 case 'walkin':terrace.visit();break;
 case 'parkBoth':{
  if(e.detail>1||!['fold','open'].includes(x))break;
  const result=terrace.park(x==='open',true);
  renderBook(result.error||result.line,!!result.error,true);break
 }
 case 'slideOut':renderBook(terrace.toggle(),false,true);break;
 case 'catloc':catFriend.place(+x);break;
 case 'catVisit':catFriend.visit();break;
 case 'suite':interiors.open();break;
 case 'parkRing':ringWheel();break;
 case 'stopView':stopView(x);break;
 case 'watchShoulder':watchShoulder(x);break;
 case 'openReel':picturehouse.openReel();break;
 case 'focusLay':focusLay();break;
 case 'memory':renderBook(turnouts[+x-1].memory,false,true);break;
 case 'diningEdit':diningEditor.open();break;
 case 'arrange':living.open();break;
 case 'winterVisit':previewSnow();break;
 case 'signalView':visitSignal();break;
 case 'firstRain':if(!S.event){resetRain(0);S.weatherWatch=true;updateRoad();lookWindow()}break;
 case 'snowback':if(!S.event){S.snowTime=0;S.wet=false;S.skyHold=false;S.weatherWatch=false;updateRoad();renderBook('窗外正在转雪。',false,true)}break;
 case 'audio':await soundToggle();if(book.open)renderBook(muted?'已静音。':'正在收听车内外环境音。',false,true);break;
 case 'drinks':closeModal();drinkTray.take();break;
 case 'hob':closeModal();galleyHob.show();break;
 case 'foodStow':closeModal();foodStow.visit(x);break;
 case 'chill':closeModal();chiller.show();break;
 case 'reserve':closeModal();stockDrawer.show();break;
 case 'cafe':closeModal();cafe.show();break;
 case 'passenger':closeModal();frontSeat.go();break;
 case 'play':closeModal();if(player==='desk'){modal('pc');$('startGame').click()}else teleport('desk',()=>{modal('pc');$('startGame').click()});break;
 case 'homeAlbum':homeAlbum.show(x==='first');break;
 case 'magnets':{const back=bookTab;closeModal();if(!fridgeCollection.visit(Number(x),()=>showBook(back)))showBook(back);break}
 case 'photo':takePhoto();break;
 case 'postcard':exportPostcard(+x);break;
 case 'pic':detailPic=+x;renderBook();break;
 case 'trialData':closeModal();studyPanel.show();break;
 case 'recover':{
  if(protectedRoad===null||fieldTrial||storedTrip)break;
  const old=document.createElement('a');old.download='07号房车-未能读取的原始档.json';
  old.href=URL.createObjectURL(new Blob([protectedRoad],{type:'application/json'}));old.click();setTimeout(()=>URL.revokeObjectURL(old.href),12000);break
 }
 case 'export':{
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([roadSnapshot()],{type:'application/json'}));
  link.download='07号房车-第'+S.day+'天-'+S.turn+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),20000);break
 }
 case 'slots':if(!fieldTrial&&!storedTrip)journeys.open(previewEntry);break;
 default:roadAction(a,x)
 }
});
$('bookOpen').onclick=()=>showBook();
$('objective').onclick=()=>showBook($('objective').dataset.dest);
$('warning').onclick=() => showBook('danger');
$('pcWindow').onclick=()=>showBook('window');$('pcRoad').onclick=()=>showBook('map');$('pcOrder').onclick=()=>showBook('trade');$('pcAlerts').onclick=()=>showBook('danger');
window.addEventListener('pagehide',saveRoad);
window.addEventListener('storage',e=>{
 if(e.key!==null&&e.key!==slotKey&&!(activeTrip===0&&roadRevision===null&&(e.key===legacyKey||e.key===saveKey+'.retired'))||roadConflict)return;
 checkRoadRevision();
 if(!roadConflict||storedTrip||fieldTrial)return;
 roadHUD();
 if(book.open){
  renderBook('其他页面已更改存档。本页暂停自动保存，请到旅记导出备份。',true,true)
 }
});
function applyRoadQuality(enabled){
 if(high===enabled)return;
 high=enabled;size()
}
function viewGuest(preview=0){
 if(inMotion||flight.active||S.travel)return;
 if(hiddenUI())silent(false);
 closeModal();release();
 rigPreview=null;
 if(storedTrip){S=storedTrip;storedTrip=null;applyRoadQuality(guestQuality);guestQuality=null}
 else{
  if(preview!==3)saveRoad();storedTrip=S;guestQuality=high;
  S=newRoad();S.braiser=true;S.gear=Object.keys(blueprints);S.beacons=7;
  S.reserve=drinkMod.restoreReserve({rows:3,counts:drinkMod.drinks.map(()=>6)});
  S.warmSeat={style:0,until:0};
  Object.assign(S,{deck:true,crop:4,expanded:true,decorOwned:15,furnOwned:7,catHome:true,catSpot:0,catRoam:true,stops:96,kits:96,finds:96,demister:true,defog:true});
  Object.assign(S.places[0],{marked:true,found:true,display:true});
  Object.assign(S,{wet:true,shower:521,skyHold:true,charging:true,quiet:true,grow:2,prologue:true,battery:96,music:false,hour:16,visit:7,linked:7,errands:7,day:8,rocker:[...rvModsMod.bay.sideSeat],rig:{owned:RIG_ALL_MASK,equipped:1|2|16|32|64|128|256|512|1024|2048|4096|8192,beam:1,mood:0,dim:0,fabric:-1,terraceTheme:0}});
  Object.assign(S.bag,{energy:158,food:32,water:20,fuel:20,wire:30,steel:40,green:22,cloth:36,cash:490,rep:24});
  S.log=['第 8 天　路过这里，借住一个雨夜。'];
 }
 category='常用';player='walk';fridge=false;updateRoad();shuffle();$('pcBack').click();
 teleport('walk',()=>{
  if(storedTrip&&preview===4){journey.start(0,'whitebird');return}
  if(storedTrip&&preview===3){previewSnow();return}
  if(storedTrip&&(preview===1||preview===2)){previewCove(preview);return}
   if(storedTrip)place([-1.35,1.52,.134,-.82654,-.1473,65]);
  msg(storedTrip?'满配参观不存档。'+(touch?'点今日行程 → 结束参观，回到自己的车。':'按 X 追踪险情，Y 回到自己的车。'):'回到了自己的房车。',3010)
 })
}
