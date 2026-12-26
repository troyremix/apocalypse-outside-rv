// Radio, HUD and notebook read the same forecast as the simulation.
function watchTitle(){
 const v=S.vigil;if(!v)return '';
 if(S.event)return distress[S.event.kind][0]+' · 还可行动 '+watchRun.windowLeft(S)+' 小时';
 if(watchRun.warned(S))return distress[watchRun.forecast(v).kind][0]+' · '+watchRun.remaining(S)+' 小时后';
 return v.fault?'外接断电 · 需抢修':''
}
function watchLine(){
 const label=watchTitle();
 return !label?'':'<div class="cabinAlert">'+svg('danger')+'<span>'+label+(S.event?' · 停留不计时':'')+'</span>'+navTo(S.event?'应对':'查看电台','danger')+'</div>'
}
function watchDial(r){
 const angle=x=>-64+128*Math.min(20,x)/20;
 let ticks='';
 for(let n=0;n<=20;n++){
  const color=n<r.need?'#ba7759':'#91ac94';
  ticks+='<path transform="rotate('+angle(n)+' 104 111)" stroke="'+color+'" stroke-width="'+(n%5?1.8:3)+'" d="M104 18v'+(n%5?8:12)+'"/>'
 }
 return '<svg class="watchDial" viewBox="0 0 208 142" role="img" aria-label="防护 '+r.score+'，要求 '+r.need+'">'+
  '<rect x="1" y="1" width="206" height="140" rx="14" stroke="#b99e70" stroke-opacity=".6" fill="#101815"/>'+
  '<path d="M17 69 A96 96 0 0 1 191 69" stroke="#e4c798" stroke-width=".75" opacity=".6" fill="none"/>'+ticks+
  '<g fill="#c8beaa" font-family="Georgia" font-size="11" text-anchor="middle"><text x="44" y="80">0</text><text x="104" y="44">10</text><text x="164" y="80">20</text></g>'+
  '<path transform="rotate('+angle(r.need)+' 104 111)" fill="#ffcb83" d="M100 8h8l-4 7Z"/>'+
  '<path d="M101 116l3-91 3 91z" transform="rotate('+angle(r.score)+' 104 111)" fill="#ffdfa6"/>'+
  '<circle cx="104" cy="111" r="6" fill="#d4b989"/><circle cx="104" cy="111" r="2" fill="#372d1c"/>'+
  '<text x="104" y="132" font-size="11" text-anchor="middle" fill="#edc98f">防 护 力　 '+r.score+' / '+r.need+'</text></svg>'
}
function watchTimes(v){
 const a=v.due-watchRun.warningHours,b=v.due;
 const time=x=>'第 '+(1+Math.floor(x/24))+' 天 '+dayHours(x%24);
 const active=S.event?2:watchRun.warned(S)?1:0;
 const rows=[
  ['收到预警',time(a),'可临时固定设备'],
  ['险情抵达',time(b),'行车、飞行暂停'],
  ['自动应对',S.event?time(S.event.arrival+6):'抵达后 6 小时','按届时防护结算']
 ];
 return '<div class="watchTimes">'+rows.map(([title,value,hint],i)=>
  '<div class="'+(i<active?'done':i===active?'next':'')+'"><small>'+title+'</small><strong>'+value+'</strong><span>'+hint+'</span></div>').join('')+'</div>'
}
function watchPanel(){
 const v=S.vigil,e=S.event,alert=watchRun.warned(S),left=watchRun.remaining(S),r=watchRating();
 const story=distress[r.kind],expected='第 '+(Math.floor(v.due/24)+1)+' 天 '+dayHours(v.due%24);
 const lamp=e?'live':alert?'near':v.fault?'broken':'quiet';
 const headline=e?story[0]:alert?story[0]+'将至':'下一场 · '+story[0];
 const when=e?'再行动 '+watchRun.windowLeft(S)+' 小时后按现有防护自动应对。停留不计时。':
  '预计 '+expected+' 抵达，还有 '+left+' 小时。'+(alert?'现在可以固定设备。':'提前 12 小时预警。');
 const protect=v.ready?'已固定，本次安全。':r.safe?'现有防护足够。':e?'未达标，直接等待会切断外接供电。':'防护不足，预警时可用 1 金属临时固定。';
 const rating='车体 '+armor()+(has(story[2])?' ＋ 专用设备 5':'')+(S.blinds?' ＋ 百叶 2':'');
 const actions=alert&&!v.ready&&!r.safe?btn('临时固定 · 1 金属','tieDown','','main',!S.bag.steel)+(!S.bag.steel?navTo('找金属','trade'):''):'';
 const slot='<section class="airBand watchBand '+lamp+'"><div><small>硬核　 /　'+regions[S.site][0]+'　·　第 '+(v.steps+1)+' 场　·　强度 '+['Ⅰ','Ⅱ','Ⅲ'][r.level]+'</small>'+
  '<h3>'+headline+'</h3><p>'+when+'</p><p class="outcome">'+protect+'</p><div class="flex">'+actions+
  (!e&&!has(story[2])?btn('查看'+story[7],'install',story[2]):'')+'</div></div>'+
  '<div class="watchGlass">'+watchDial(r)+'<small>'+rating+'</small></div></section>';
 const repair=v.fault&&!e?rowBox('tool',distress[v.fault][0]+'之后 · 车外供电断开',
  '行车与无人机暂停，已有工时保留。车内照明、供暖、做饭和手摇发电都能用。可消耗 1 金属和 1 元件换接头，也可以徒手整修。'+
  (!affordable(watchRun.patch)?'更换接头还'+shortOf(watchRun.patch)+'。':''),
  btn('换接头 · 2 小时','busFix','patch','main',!affordable(watchRun.patch))+btn('徒手整修 · 6 小时','busFix','hand')):'';
 const anchors='<p class="safeCircuit">独立供暖 23°C　·　应急照明可用　·　房车、库存与装修保留</p>';
 const note=watchTimes(v)+'<p>每 3～5 个游戏日一场。等待天亮或入夜会在预警和险情到来时停下。看雪、听歌、阅读和装修不计时。</p>';
 return slot+anchors+repair+(e?'<p>'+story[1]+(v.fault?'　上次的外接故障仍待修复。':'')+'</p>':note)
}
function watchActions(){
 const e=S.event,[,,device,task,,,,item]=distress[e.kind],safe=watchRating().safe;
 const opt=(way,title,why,control)=>{
  const gain=joinGoods(incidentPay(way));
  return rowBox(way==='device'?'bolt':way==='aid'?'letter':'cup',title,
   why+(gain?'　'+gain+(here().settled.includes(e.kind)?'':'，新增一处回收点。'):'　外接断电后需抢修。'),control)
 };
 return '<h3 class="sectionName" id="responses">现在应对　·　耗时 2 小时</h3>'+
  opt('wait',safe?'留在车内':'关闭外接供电',safe?'防护足够，不消耗物资。':'车内照常生活，行车与无人机将停用。',
   btn(safe?'安全等候':'断电避险','respond','wait',safe?'main':''))+
  opt('device',task,'耗电 8，保护外接设备。',has(device)?
   btn('使用设备','respond','device',safe?'':'main',S.bag.energy<8)+(S.bag.energy<8?navTo('去发电','camp'):''):
   btn('准备'+item,'install',device))+
  (safe?opt('aid','留下补给','交付 2 食材和 1 净水。',btn('交付补给','respond','aid','',!affordable(incidentCost('aid')))):'')
}
