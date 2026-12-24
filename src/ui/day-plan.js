// Selection is a preview only. All game actions use the existing book dispatcher.
let daySelection=-1;
function journalNavigation(){
 const groups=[['',['start','explore']],['在路上',['map','window','danger']],['车内生活',['home','rig','shop','usb','camp']],['沿途往来',['trade','works','phone']],['旅途记录',['story','notes']]];
 return groups.map(([name,tabs])=>(name?'<span class="navSection">'+name+'</span>':'')+tabs.map(k=>btn(svg(pages[k][1])+pages[k][0],'tab',k,k===bookTab?'chosen':'')).join('')).join('')
}
function dayHint(){
 if(S.rigGoal)return '改装目标 · '+rigById(S.rigGoal).name;
 const {tasks,focus}=dailyOutline(),t=tasks[focus];
 if(t.key==='fly'&&here().marked)return '航图已标记 · '+t.name;
 if(t.key==='meal'&&S.dish)return '窗边用餐 · 坐下后按 J';
 return (t.at>S.hour&&S.hour>=6?dayHours(t.at)+' 建议':dayPeriod(S.hour))+'　·　'+t.name
}
function dayNeed(key,qty){
 const n=S.bag[key];
 return '<span'+(n<qty?' class="short"':'')+'>'+stores[key]+' '+qty+'<small>现有 '+n+'</small></span>'
}
function daySource(key){
 if(key==='energy')return '电量　手摇发电 2 小时，补充 36，最高 '+powerMax()+'。';
 if(key==='cash')return '路票　交付「'+job()[0]+'」得 '+(job()[3]+2*S.tier)+'。也可以卖出多余物资。';
 const [n,price]=offers[key],way=({food:2,water:2,steel:0,cloth:0,wire:1,fuel:3})[key];
 const source=way===undefined?'水培架成熟后收获 5':excursions[way][1]+'可搜到 '+loot(way)[key]+'（8 电量，2 小时）';
 return stores[key]+'　'+source+'，或花 '+discount(price)+' 路票买 '+n+'。'
}
function daySupply(key){
 if(key==='energy')return prime('手摇发电 +36 · 2 小时','power');
 const [n,price]=offers[key]||[],cost=price&&discount(price);
 let options=n&&S.bag.cash>=cost?prime('买 '+n+' '+stores[key]+' · '+cost+' 路票','stock',key):'';
 if(key==='green'&&has('garden')&&S.grow===3&&S.bag.water)return options+btn('收获 5 鲜蔬 · 1 净水','plant');
 if(!options&&n)options='<small>商队 '+n+' '+stores[key]+' 需 '+cost+' 路票</small>';
 if(key==='green'&&S.bag.cash>=cost)return options;
 const source=({food:2,water:2,steel:0,cloth:0,wire:1,fuel:3,cash:3,green:3})[key];
 const pick=key==='green'?'cash':key;
 if(S.event)return options+navTo('安顿险情后可外出','danger');
 if(S.bag.energy<8)return options+'<small>搜寻'+excursions[source][1]+'需要 8 电量</small>'+btn('先发电 +36 · 2 小时','power', '',n&&S.bag.cash>=cost?'':'main');
 return options+btn('搜寻'+excursions[source][1]+' · +'+loot(source)[pick]+' '+stores[pick]+' / 8 电量 / 2 小时','gather',source,options?'':'main')
}
function dayActions(plan,t){
 const jump=(step,label)=>btn(label,'dayStep',step,'main');
 const help=(text,actions)=>'<p class="dayProblem">'+text+'</p><div class="flex">'+actions+'</div>';
 if(t.done)return '<div class="flex">'+jump(plan.focus,'回到当前建议')+'</div>';
 if(S.event&&(t.outside||t.key==='storm'))return help('正在经历'+distress[S.event.kind][0]+'，先安顿险情。',navTo('查看应对方式','danger',true));
 const first=plan.tasks.findIndex(it=>it.key===t.need&&!it.done);
 if(first!==-1)return help('先完成「'+plan.tasks[first].name+'」。',jump(first,'查看前一步'));
 if(t.key==='relay'&&S.bag.rep<3||t.key==='read'&&S.bag.rep<S.mail){
  const need=t.key==='relay'?3:S.mail;
  return help('需要 '+need+' 声望，已有 '+S.bag.rep+'。每份互助委托 +2。',navTo('查看互助委托','trade',true))
 }
 if(t.key==='read'&&S.battery<15){
  if(has('charger')&&S.charging)return help('手机不足 15%。推进一次时间可充 35%，需要 2 车电。',S.bag.energy<2?daySupply('energy'):prime('小憩 2 小时','nap'));
  if(!has('charger')&&S.bag.energy<8)return help('手机没电了，临时充电需要 8 车电。',daySupply('energy'));
  return help('签收需要 15% 手机电量。',prime(has('charger')?'连接桌面充电座':'充电 +25% · 8 车电','charge'))
 }
 const missing=Object.entries(t.cost||{}).find(([k,v])=>S.bag[k]<v);
 const buy=t.buy&&S.bag.cash>=t.buy?btn('直接购置 · '+t.buy+' 路票','buy',t.key):'';
 if(missing){
  const [k,n]=missing;
  return help('还差 '+(n-S.bag[k])+' '+stores[k]+'。补齐后可继续。',daySupply(k)+buy)
 }
 const future=canWaitFor(t);
 const [label,act,arg]=t.action;
 let actions=future?prime('等到 '+dayHours(t.at),'until',t.at)+btn('现在'+label,act,arg):prime(...t.action);
 actions+=buy;
 if(t.key==='collect'&&S.bag.energy>=6)actions+=btn('手动飞行 · 6 电量','drone');
 if(t.key==='rest')actions+=btn('继续自由活动','close');
 else if(t.key==='meal'&&S.dish)actions+=btn('去窗边','watch')+(S.boxedDish?'':btn('收入餐盒','packMeal'));
 else if(t.key==='meal'&&S.boxedDish)actions+=navTo('另做一餐','home');
 else if(t.key==='mark')actions+=btn('望向'+landmarks[S.site].tag,'observe');
 return '<div class="flex">'+actions+'</div>'
}
function canWaitFor(t){
 return t.at>S.hour&&S.hour>=6&&t.at>8&&!(t.key==='meal'&&S.dish)
}
function dayTask(plan,t){
 const pending=canWaitFor(t);
 const when=t.done?'已完成':pending?'建议时间':t.at<S.hour?'仍可继续':'现在推荐';
 const use=Object.entries(t.cost||{}).map(([k,v])=>dayNeed(k,v)).join('')+
  (t.key==='read'?'<span>手机电量 15%<small>有 '+S.battery+'%</small></span>':'');
 const time=t.hours?'耗时 '+t.hours+' 小时':'不耗时';
 const sources=Object.keys(t.cost||{}).map(daySource);
 const stock=sources.length?'<details class="daySources"><summary>哪里能找到？</summary>'+sources.map(s=>'<p>'+s+'</p>').join('')+'</details>':'';
 const summary=t.key==='rest'?dayRecap(plan):'';
 const heading=t.key==='rest'&&S.hour<8?'天亮前':t.key==='meal'&&S.dish?'已经上桌':dayHours(t.at);
 return '<div class="dayKicker">'+heading+'　'+when+(t.done?'':'<span>'+time+'</span>')+'</div>'+
  '<h3>'+t.name+'</h3>'+summary+'<p>'+t.why+'</p>'+
  (t.done?'':('<div class="dayCost">'+(use?'<small>需要</small>'+use+stock:'<small>无需物资</small>')+'</div>'))+
  (t.reward?'<div class="dayGain">'+svg('flag')+'<span>'+t.reward+'</span></div>':'')+dayActions(plan,t)
}
function dayRecap(plan){
 const a=S.agenda,n=plan.tasks.slice(0,3).filter(step=>step.done).length;
 const facts=['目标 '+n+' / 3',S.haul-a.haul+' 次回收',S.jobs-a.jobs+' 份委托',S.mail-a.mail+' 封来信'];
 const next=S.hour<8?plan:plansForDay({...a,topic:dayTopic(S)},here(),landmarks[S.site],regions[S.site],tripCost());
 return '<div class="dayRecap">'+facts.join('　')+'<br>天亮后　'+next.title+'</div>'
}
function dayAlert(){
 const story=distress[S.event.kind],repeat=incidentRepeat();
 const device=!repeat&&has(story[2])&&affordable(incidentCost('device')),way=device?'device':'wait';
 const loss=Math.max(0,Math.min(S.hull-35,lossFor(way))),heat=incidentHeating(way);
 const hint=device?story[3]+'，需要 '+joinGoods(incidentCost(way))+'。':'外勤暂停。可以继续观察，安顿后再接着做今天的事。';
 const outcome=repeat?'重温不扣时间和物资。':'耗时 2 小时，获得 '+joinGoods(incidentPay(way))+'，'+(loss?'车况 −'+loss:'车体无损')+(heat.note?'，'+heat.note:'');
 return '<div class="dayKicker">电台预警<span>车内安全</span></div><h3>'+story[0]+'</h3><p>'+hint+'</p>'+
  '<div class="dayGain">'+svg('danger')+'<span>'+outcome+'</span></div>'+
  '<div class="flex">'+prime(repeat?'结束重温':device?'使用'+story[7]:'在车里等待','respond',way)+navTo('查看险情','danger')+'</div>'
}
function dayStatus(plan){
 const n=plan.tasks.slice(0,3).filter(t=>t.done).length,goal=n===3;
 const stock='食材 '+S.bag.food+'　净水 '+S.bag.water+'　车电 '+S.bag.energy+'　车况 '+S.hull+'%　饱腹 '+S.hunger+'　精力 '+S.spirit;
 const extras=[];
 if(S.hull<100)extras.push(S.bag.steel?btn('修车 · 1 金属','repair'):navTo('补金属','trade'));
 if(S.bag.food<2||S.bag.water<1||S.bag.energy<8||S.hull<50)extras.push(btn('应急补给 · 2 小时','relief'));
 if(goal&&S.agenda.topic==='lights')extras.push(btn('去窗边看灯','observe'));
 const target=firstTarget();
 if(target?.[2])extras.push(navTo('领取里程奖励','story'));
 return '<div class="dayStatus"><span>'+stock+'</span><div class="flex">'+extras.join('')+'</div></div>'
}
function goalView(){
 const plan=rvModsMod.rigPlan(S,discount);
 if(!plan)return '';
 const {item,next,parts,missing,cash}=plan,seat=item.id==='winterseat';
 const title=seat?'在二楼吃晚餐':item.name;
 const intro=seat?'窗边餐座装在冬储舱里。坐下按 J 做饭，也能带上楼下已经做好的餐点。':item.tip;
 const stored=next&&rigOwned(S.rig,next.id),lack=Object.keys(missing);
 const label=next?(stored?'已拥有 · 免费复装':next!==item?(next.id==='skyloft'?'先装星空舱':'先装冬储舱'):'待安装'):'已装好';
 const actions={snowbay:['走进听雪舱','snowBayGo'],winterseat:['坐到餐桌前','winterSeatGo'],winterroom:['走进冬储舱','winterGo'],skyloft:['上楼观星','skyloftGo'],
  rearveranda:['去书房','verandaGo'],bedskylight:['躺下看天窗','bedSkyGo']};
 const goalName=({winterroom:'冬储舱',winterseat:'餐座',skyloft:'星空舱',snowbay:'听雪舱'})[next?.id]||'';
 let ops=!next?prime(...(actions[item.id]||['回车内看看','close'])):
  stored?prime('免费装回'+goalName,'rig','toggle:'+next.id):
  btn('制造'+(goalName||'安装'),'rig','craft:'+next.id,'main',!affordable(next.parts))+
  btn('购置'+goalName+' · '+discount(next.cash)+' 路票','rig','buy:'+next.id,'',S.bag.cash<discount(next.cash));
 const needs=cash?'<div class="goalParts">还需投入　'+funds(parts)+'　或 '+cash+' 路票</div>':'';
 const stepPrice=next&&next!==item&&!stored?'<p>本次制造'+goalName+'　'+funds(next.parts)+'</p>':'';
 const sources=lack.length?'<div class="goalShort">还差 '+joinGoods(missing)+'</div>'+
  lack.map(k=>'<p>'+daySource(k)+'</p>').join('')+'<div class="flex">'+daySupply(lack[0])+'</div>':
  cash?'<div class="goalReady">材料已备齐</div>':'';
 return '<section class="rigGoal"><div class="dayKicker">我想改造的家　/　'+label+'<span>'+btn('取消目标','rigGoal')+'</span></div>'+
  '<h3>'+title+'</h3><p>'+intro+'</p>'+needs+sources+stepPrice+'<div class="flex">'+ops+navTo('换个目标','rig')+'</div></section>'
}
function todayPage(){
 const plan=dailyOutline();
 const selected=daySelection<0?plan.focus:daySelection,t=plan.tasks[selected],warn=S.event&&daySelection<0;
 const filled=plan.tasks.slice(0,3).filter(t=>t.done).length;
 const steps=plan.tasks.map((step,i)=>{
  const state=step.done?'checked':'',active=selected===i&&!warn;
  const title='<time>'+dayHours(step.at)+'</time><i>'+(step.done?svg('tick'):'')+'</i><span>'+step.name+'</span>';
  return btn(title,'dayStep',i,'dayStep '+state+(active?' selected':''))
 }).join('');
 const tag=filled===3?'今日目标已完成':'目标进度　'+filled+' / 3';
 return goalView()+'<section class="dayPlan"><div class="dayCover '+plan.cover+'"><div><div class="dayStamp">'+
  '第 '+S.day+' 天　 /　'+spotName()+'　 ·　'+dayPeriod(S.hour)+' '+dayHours(S.hour)+'</div>'+
  '<h3>'+plan.title+'</h3><div class="dayProgress">'+tag+'<i><b style="width:'+filled/3*100+'%"></b></i></div></div></div>'+
  '<div class="dayGrid"><div class="dayRoute"><div class="dayKicker">建议日程<span>点选查看</span></div>'+steps+'</div>'+
  '<article class="dayTask" aria-live="polite">'+(warn?dayAlert():dayTask(plan,t))+'</article></div>'+dayStatus(plan)+'</section>'
}
