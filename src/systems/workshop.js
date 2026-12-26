// Thin adapter binding pure ESM module (src/systems/workshop.mjs) into awake() scope.
// Declared as hoisted functions so survival.js can call newWorks()/readWorks() during init.
function newWorks(){return workshopMod.newWorks()}
function readWorks(raw){return workshopMod.readWorks(raw)}
function worksOrders(){return workshopMod.worksOrders(S)}
function worksContext(){
 // Only live equipment counts. Omit the travel quote from the hourly path.
 const kit=S.works.guard&&S.rigGoal?rvModsMod.rigPlan(S,discount)?.parts:null;
 return {has,stores,spend,gain,joinGoods,logLine,kit}
}
function worksBlock(job){return workshopMod.worksBlock(S,job,worksContext())}
function worksAdvance(hours,work){return workshopMod.worksAdvance(S,hours,work,worksContext())}
let worksFocus='steel';
function worksAct(verb,arg){return workshopMod.worksAct(S,verb,arg,{...worksContext(),offers,regions,transact,setFocus:v=>{worksFocus=v}})}

// The illustrated bins are rebuilt from quantities on each visit. Materials
// have distinct silhouettes even when the interface is reduced to 320 px.
function worksBin(k,n){
 const p='bay'+k;
 const palette={
  energy:['#b9c3a1','#444b3b'],steel:['#b3b4aa','#414b4b'],wire:['#deaa74','#653b28'],cloth:['#baa486','#665443'],
  green:['#abb579','#334e37'],fuel:['#a95639','#502e25'],food:['#e1c195','#826246'],water:['#95b9b8','#355858']
 }[k];
 const [a,b]=palette,paint='url(#'+p+'a)',metal='url(#'+p+'m)';
 const R=(x,y,w,h,r,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const E=(x,y,u,v,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+u+'" ry="'+v+'" fill="'+c+'"/>';
 const P=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
 const L=(d,c,w=1)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';
 const repeat=(q,f)=>Array.from({length:q},(_,i)=>f(i)).join('');
 const grad=(id,cols)=>'<linearGradient id="'+p+id+'">'+cols.map((c,i)=>'<stop offset="'+i/(cols.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
 let s='<svg aria-hidden="true" viewBox="0 0 116 86"><defs>'+grad('a',[b,a,a,b])+grad('m',['#4b4840','#e1d7bb','#aca799','#665f4e'])+'</defs>';
 s+=P('M0 0H116V71L101 61H15L0 71Z','#030a0a39')+L('M15 0V61H101V0 M0 72L15 61 M116 72L101 61','#ae9a702a');
 s+=R(7,37,102,3,1,'#0a0b0b3d')+R(7,13,102,2,1,'#0a0b0b2d');
 for(let j=1;j<6;j++)s+=E(20*j,18,1.4,1.4,'#0c121281')+E(20*j,42,1.4,1.4,'#0c121270');
 s+=P('M0 71L116 71V86H0Z','#3a2f23')+R(0,72,116,1,0,'#b89c6c')+R(0,74,116,8,1,'#67503a')+R(44,73,28,6,1,'#382d22')+L('M48 76H68','#ad9465',1.5);
 let body='',qty=n<1?0:n<3?1:n<6?2:n<10?3:4;
 if(qty){
  if(k==='energy'){
   const scale=Math.ceil(n/powerMax()*5);
   body+=R(26,28,64,41,4,paint)+R(24,23,68,10,3,'#262d2b')+R(30,20,12,4,1,'#a4482f')+R(73,20,12,4,1,metal);
   body+=L('M42 21V15H72V21','#9f9880',4)+R(33,40,50,19,1.7,'#25332c');
   for(let i=0;i<5;i++)body+=R(37+i*9,44,7,11,1,i<scale?scale<2?'#efbc78':'#b8dca9':'#3e4f42')
  }else if(k==='cloth'||k==='steel'){
   qty=Math.min(4,n);
   for(let i=0;i<qty;i++){
    const y=58-i*12,d=(i%2?-1:1),x=19+d*3;
    if(k==='steel'){
     body+=P('M'+x+' '+y+'l13 -7h70l-11 7Z','#989d95')+R(x,y,72,10,1,paint)+R(x+2,y+2,68,6,.6,'#293335')+R(x+5,y+4,58,4,1,'#475254');
     body+=P('M'+(x+72)+' '+y+'l11 -7v10l-11 7Z','#454c49')+L('M'+(x+2)+' '+y+'h70l10 -6','#ebe0c6b0',.9);
     for(let h=0;h<4;h++)body+=L('M'+(x+8+h*16)+' '+(y+5)+'v2','#211f19');
    }else{
     body+=R(x,y-3,79,14,5,i%2?'#807561':paint)+R(x+4,y-4,69,8,4,i%2?'#849085':'#c2aa89');
     body+=L('M'+(x+6)+' '+(y+4)+'h66c6 0 5 4 2 5h-68','#382c226b',1.25);
     body+=L('M'+(x+8)+' '+(y+1)+'h55','#f1dfbc61');
     for(const h of [8,12,16,57])body+=R(x+h,y-3,2,13,1,'#efe4c75e')
    }
   }
   body+=R(43,58-(qty-1)*12-4,7,qty*12+3,1,'#483729a8')+R(44,58-(qty-1)*12-4,1,qty*12+2,1,'#efd6ac8c');
   body+=R(41,56,11,6,1,metal)+R(43,58,7,2,1,'#4b3c2f')
  }else if(k==='green'){
   body+=R(18,44,80,24,2,'#523e2c');
   for(let j=0;j<qty;j++){
    const u=qty===1?55:31+56*j/(qty-1);
    for(let i=0;i<9;i++){
     const h=18+Math.sin(i*9+j*2)*7,v=7+Math.sin(i)*3;
     body+='<g transform="translate('+u+' 51) rotate('+(i*17-67)+')">'+E(0,-h*.56,v,h,i%3?paint:'#53704c')+L('M0 0v-'+h,'#bec690a3',1.35)+'</g>'
    }
   }
   body+=R(15,45,86,5,1,'#c4a36c')+R(17,51,83,16,2,'#94714e')+L('M18 57H99M18 64H99','#30251d',2)+R(21,46,6,21,1,'#b29264')+R(89,46,6,21,1,'#b29264')+R(49,53,18,8,1,'#cfbe99')
  }else{
   const sample=()=>{
    if(k==='wire'){
     let r=R(-11,-29,22,26,2,paint)+E(0,-3,14,3,metal)+E(0,-29,14,3,metal)+E(0,-32,6,3,'#35342f');
     for(let i=0;i<11;i++)r+=L('M-11 '+(-27+i*2.13)+'q10 2 22 0','#442813a6',.9);
     return r+L('M8 -22Q-8 -17 -11 -2L-16 0','#c4804d',1.5)+R(-3,-21,6,11,1,'#d7be8b')
    }
    if(k==='fuel')return R(-13,-40,26,39,3,paint)+R(-9,-45,18,10,3,b)+R(-6,-43,12,4,1,'#131715')+R(-12,-43,6,5,1,metal)+L('M-8 -29L8 -7 M-8 -7L8 -29M-10 -34H10','#46272294',2.25)+L('M-9 -30L7 -8 M-9 -8L7 -30','#ffc79b8c',1.28)+R(-6,-23,12,7,1,'#c99660')+L('M-2 -20H2','#863b1e');
    if(k==='water')return R(-10,-36,20,36,4,paint)+P('M-10 -32L-5 -41H5L10 -32Z',paint)+R(-6,-45,12,5,1,'#b8a177')+R(-10,-27,20,14,1,'#d2cbab')+P('M0 -25Q-7 -17 0 -16Q7 -17 0 -25','#476f6b')+L('M-9 -8H9M-9 -5H9M-9 -32H9','#28444c88',2)+L('M-6 -37V-6','#eefaffaa',1.8);
    return R(-13,-34,26,33,3,paint)+E(0,-34,13,2.8,metal)+E(0,-34,9,1.1,'#68685d')+R(-13,-29,26,20,1,'#ae593a')+R(-13,-27,26,15,1,'#d6cba9')+E(0,-18,6,5,'#a64e2f')+P('M-3 -25L2 -22L5 -25L1 -20L-5 -22Z','#485c41')+R(-13,-4,26,3,1,metal)+L('M-10 -31V-7','#fff0c78c',1.19)
   };
   const shape=sample();
   for(const [x,y,f] of [[],[[56,69,1.18]],[[42,68,1],[73,69,1.08]],[[56,54,1.16],[38,68,1],[70,69,1.12]],[[40,49,1],[72,48,.97],[29,68,1],[58,69,1],[87,69,1]]][qty]){
    body+='<g transform="translate('+x+' '+y+') scale('+f+')">'+E(0,0,15,2,'#090e0e68')+shape+'</g>'
   }
  }
  s+=E(58,69,51,6,'#03050578')+body
 }
 return s+'</svg>'
}

function worksView(){
 const w=S.works,orders=worksOrders(),enabled=has('bench');
 const details={
  steel:'焊接车架，也能在车间压成接头。',
  wire:'用来接通家电、修复中继站和拆解旧件。',
  cloth:'用来缝制寝具、安装保温层和集露。',
  food:'烹饪和支援沿途居民都能用上。',
  water:'炖汤、沙拉和再种要用水。补水目标同时控制净水器和纤维集露。',
  green:'可做蔬菜派，也能烘干留作食材。',
  fuel:'迁营一次消耗 '+tripCost().fuel+' 份燃料。',
  energy:'可储存 '+powerMax()+' 电量。手摇发电会推进 2 小时。'
 };
 const focus=worksFocus;
 const bins=Object.keys(details).map(k=>{
  const n=S.bag[k],amount=n>9999?Math.floor(n/10000)+'万+':n;
  return '<button class="wsBin" data-do="ws_focus" data-ref="'+k+'" aria-label="'+stores[k]+'库存 '+n+'" aria-pressed="'+(focus===k)+'">'+worksBin(k,n)+'<span>'+stores[k]+'<strong>'+amount+'</strong></span></button>'
 }).join('');
 let trade='';
 if(focus==='energy'){
  trade=btn('手摇发电 · +36','ws_charge','','purchase',S.bag.energy>=powerMax())
 }else{
  const [n,price]=offers[focus],cost=discount(price),back=Math.floor(price*.66);
  trade=btn('买 '+n+' 份 · '+cost+' 路票','ws_buy',focus,'purchase',S.bag.cash<cost)+btn('卖 '+n+' 份 · '+back+' 路票','ws_sell',focus,'',S.bag[focus]<n)
 }
 const rack='<div class="wsRack"><div class="wsRackHead"><h3>随车仓库</h3><small>选中货格查看用途与价格</small></div><div class="wsBins">'+bins+'</div><div class="wsTrade"><p><b>'+stores[focus]+' '+S.bag[focus]+'</b>　'+details[focus]+'</p><div class="flex">'+trade+'</div></div></div>';
 const on=w.mill||w.route||w.tend;
 const plan=S.rigGoal&&rvModsMod.rigPlan(S,discount),kit=plan&&joinGoods(plan.parts);
 const hold='<div class="wsLedger"><article><strong>改装清单</strong>　'+(kit?plan.item.name+' · '+kit:'在「改装」选定目标，自动加工会给它留料。')+
  '<p>'+(w.guard?'自动取料时，清单和原料留底取较大值。':'清单保护已关，车间可能取走备料。')+'</p></article>'+
  btn(w.guard?'已保护 · 解除':'保护清单','ws_guard',w.guard?0:1,w.guard?'chosen':'')+'</div>';
 const green=has('garden'),have=green&&enabled,need=shortOf(workshopMod.tenderPrice);
 const tender=workshopMod.basket(S,worksContext());
 const busy=w.mill&&w.mill!==3;
 const meals=w.tend&&w.mill===3&&w.top.food===6&&w.top.green===6&&w.top.water===12;
 const preset=w.tender?'<div class="wsMeal"><p>两餐补给　·　'+(busy?'车间有其他排班，请先停机。':
  '采收、烘干，鲜蔬和食材各补到 6，净水补到 12。'+(has('solar')?'可试试炖汤配沙拉。':'留意用电。'))+
  '</p>'+btn(meals?'已排好':'安排两餐补给','ws_meals','',meals?'chosen':'',busy||meals)+'</div>':'';
 const picker='<div class="wsLedger wsPicker"><article><strong>'+svg('leaf')+'窗台采收器</strong>　'+
  (w.tender?(tender.block||'下次劳作采收')+' · 已收 '+w.baskets+' 篮':have?'金属 2 · 元件 1'+(need?'　'+need:''):'需要水培架和工作台')+
  '<p>每篮用 1 电。窗台用 1 水再种，收 5 鲜蔬、2 食材。'+(S.deck?'两处联动优先收展开的温室，免水，收 '+joinGoods(workshopMod.cropYield(S),'、')+'。':'')+
  '每次劳作至多一篮。'+(w.top.green?'鲜蔬满 '+w.top.green+' 暂停。':'鲜蔬不限量。')+'</p></article><div class="flex">'+
  (!w.tender?have?btn('安装','ws_fit','','main',!!need):btn('查看工坊','cat','工坊'):
    btn('手动','ws_tend',0,!w.tend?'chosen':'')+btn('只收窗台','ws_tend',1,w.tend===1?'chosen':'')+
    (S.deck?btn('两处联动','ws_tend',2,w.tend===2?'chosen':''):'')+btn('鲜蔬目标','ws_focus','green'))+'</div>'+preset+'</div>';
 const top=Object.hasOwn(w.top,focus)?'<div class="wsLedger wsTarget"><article><strong>'+stores[focus]+' · 补到</strong>　'+
  (w.top[focus]?S.bag[focus]>=w.top[focus]?'暂时够用':'还差 '+(w.top[focus]-S.bag[focus])+' 份':'连续生产')+
  '<p>仅限主产物。整批入库，低于目标自动续工。选上方货格可分别调整。</p></article><div class="flex">'+
  workshopMod.targets.map(n=>btn(n||'不限','ws_target',focus+'/'+n,n===w.top[focus]?'chosen':'')).join('')+'</div></div>':'';
 const brief=enabled?'无人机和车间可同时开工。切换或停机后保留各项进度。':'装好折叠工作台，解锁回收和加工。货架随时可以取用。';
 const action=!enabled?btn('前往工坊','cat','工坊','main'):on?btn('全部停机','ws_stop'):'';
 const briefLine='<div class="wsBrief"><p>'+brief+'</p>'+action+btn('分柜理货','foodStow','cold')+'</div>';
 function groupView(key){
  const air=key==='route',current=w[key],hours=air?w.airTime:w.shopTime;
  const head='<div class="wsGroup"><h3>'+svg(air?'plane':'tool')+(air?'回收航线':'加工车间')+'</h3><small>'+(air?'返航 '+w.trips+' 趟':'完成 '+w.batches+' 批')+'</small></div>';
  const opts=orders[key].map((job,i)=>{
   const chosen=i+1===current,reason=worksBlock(job);
   const label=chosen?air?'停飞':'停机':!enabled?'未安装':job.open===false?'未到访':current?'切换':'启动';
   const status=chosen?reason?'<b class="wsStatus">'+reason+'</b>':'<em class="wsStatus">'+(air?'飞行中':'加工中')+'</em>':'';
   const action=btn(label,'ws_'+key,chosen?'0':String(i+1),chosen?'pause':'start',!chosen&&(!enabled||job.open===false));
   const progress=100*hours[i]/job.hours;
   const bonus=air?'<p>'+(job.sample?'<em>样件 +1</em> · ':'')+(job.open===false?'先到访'+regions[i][0]:job.restored?'<em>已含'+job.desc+'捎带的补给</em>':'修复'+landmarks[i].work+'后多带 '+joinGoods(job.bonus))+'</p>':'';
   return '<div class="wsOrder'+(chosen?' isOn':'')+'"><article><h5>'+job.title+'<small>'+hours[i]+' / '+job.hours+' 小时</small>'+status+'</h5><p>'+joinGoods(job.cost,' + ')+'　→　<em>'+joinGoods(job.yield)+'</em></p>'+bonus+'</article>'+action+'<i class="track'+(reason?' waiting':'')+'" style="width:'+progress+'%"></i></div>'
  }).join('');
  return '<div>'+head+opts+'</div>'
 }
 function mode(title,key,id,options){
  return '<div><small>'+title+'</small>'+options.map(n=>btn(n,'ws_'+id,n,w[key]===n?'chosen':'')).join('')+'</div>'
 }
 const limits='<div class="wsLimits">'+mode('电量留底','reserve','power',workshopMod.powerFloors)+mode('每种原料留底','floor','floor',[0,2,4])+'</div>';
 const note='回收、做饭、迁营和手摇发电计入工时。先到货，再加工，最后收菜。库存不足时保留进度。留底只约束这三类作业，手动取用和其他设备独立结算。';
 return `<style>
#book .warehouse{margin:0;--ws-hair:1px solid #bcad8b33}
#book .warehouse h3{font:18px/1.5 var(--serif);letter-spacing:.1em;color:#eee2c6}
#book .wsRack{margin:0;border:1px solid #9785666e;overflow:hidden;border-radius:9px;background:linear-gradient(#1b211f,#121715)}
#book .wsRackHead{display:flex;align-items:center;justify-content:space-between;gap:5px;padding:11px 16px;background:linear-gradient(120deg,#453a2eaa,transparent)}
#book .wsRackHead small{font-size:12px;color:#c6b7a0}
#book .wsRackHead h3{display:flex;align-items:center;gap:12px}
#book .wsRackHead h3:before{content:"07";padding:1px 6px;border-radius:3px;font:15px Georgia;letter-spacing:.08em;background:#cfaf7b;color:#27261f;box-shadow:inset 0 0 0 2px #7a5e3861}
#book .wsBins{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:2px;padding:2px;background:#0f1212}
#book button.wsBin{border:0;padding:0;border-radius:1px;gap:0;display:grid;background:linear-gradient(#171915,#534937 58%,#21211c 79%,#242823)}
#book .wsBin[aria-pressed=true],#book .wsBin:hover{background:linear-gradient(#332c22,#92714e 70%,#413629)}
#book .wsBin:focus-visible{outline-offset:-2px}
#book .wsBin svg{display:block;width:100%;height:auto;max-height:94px;stroke:none}
#book .wsBin span{display:flex;gap:8px;align-items:baseline;padding:5px 2px 7px;justify-content:center;font-size:12px;color:#d8c7a8;white-space:nowrap}
#book .wsBin strong{font:17px Georgia;color:#f1e8d5}
#book .wsBin[aria-pressed=true] span{box-shadow:inset 0 -2px #e6ba77}
#book .wsBin[aria-pressed=true] strong{color:#ffe0a8}
#book .wsTrade{display:flex;align-items:center;gap:9px 12px;flex-wrap:wrap;padding:10px 15px}
#book .wsTrade p{flex:1;min-width:173px}
#book .wsTrade .flex{gap:5px}
#book .wsTrade button{padding:5px 9px;font-size:12px}
#book .wsTrade .purchase{color:#efd5a3;border-color:#a081536b}
#book .wsBrief{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:16px 0 10px;padding:2px 0}
#book .wsBrief p{flex:1;min-width:176px}
#book .wsBrief button{font-size:12px;min-height:31px;padding:4px 9px}
#book .wsPlan{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#book .wsPlan>div{border:var(--ws-hair);border-radius:9px;overflow:hidden;background:#212825}
#book .wsPlan>div:last-child{background:#232621}
#book .wsGroup{display:flex;align-items:center;justify-content:space-between;padding:11px 14px;background:linear-gradient(106deg,#39483d,#303b3255);gap:6px}
#book .wsPlan>div:last-child .wsGroup{background:linear-gradient(109deg,#504236,#292e27)}
#book .wsGroup h3{font-size:16px;display:flex;align-items:center;gap:8px}
#book .wsGroup h3 svg{color:#d2bf9c}
#book .wsOrder{display:flex;align-items:center;gap:9px;padding:10px 13px;position:relative;border-top:var(--ws-hair)}
#book .wsOrder.isOn{background:#8fa47f11}
#book .wsOrder article{flex:1;min-width:0}
#book .wsOrder h5{font-size:14px;font-weight:500;letter-spacing:.055em;display:flex;align-items:center;gap:4px 9px;flex-wrap:wrap;margin:0 0 3px}
#book .wsOrder p{font-size:12px;line-height:1.6}
#book .wsOrder small{font-size:12px;letter-spacing:.018em}
#book .wsOrder button{font-size:12px;min-height:31px;padding:3px 10px;flex:none}
#book .wsOrder .pause{border-color:#a1ba9480;color:#c0dfbd}
#book .wsOrder .start{color:#f4d7a7;border-color:#bfa67d77}
#book .wsOrder .track{height:2px;position:absolute;bottom:0;left:0;border:0;background:#b5cfa6}
#book .wsOrder .track.waiting{background:#d5b27a}
#book .wsOrder .wsStatus{font-size:12px;letter-spacing:0;display:inline-flex;align-items:center;gap:6px}
#book .wsStatus:before{display:block;width:5px;height:5px;border-radius:50%;content:"";background:currentColor}
#book .wsLimits{display:flex;justify-content:space-between;flex-wrap:wrap;margin-top:13px;gap:12px}
#book .wsLimits>div{display:flex;align-items:center;gap:5px}
#book .wsLimits button{min-height:30px;min-width:35px;padding:4px 9px;font-size:12px}
#book .wsLimits small{margin-right:5px}
#book .warehouse .wsLedger{display:flex;align-items:center;flex-wrap:wrap;gap:9px 16px;padding:12px 15px;border-radius:8px;border:var(--ws-hair);background:#1c211f;margin-top:10px}
#book .warehouse .wsPicker{background:linear-gradient(105deg,#334236,#242823)}
#book .warehouse .wsTarget{margin-top:2px;background:#282621}
#book .wsLedger article{flex:1 1 270px;color:#e1c597;font-size:13px}
#book .wsLedger article p{font-size:12px;line-height:1.6;margin-top:4px}
#book .wsLedger article strong{font:16px var(--serif);letter-spacing:.08em;color:#ede4cb}
#book .wsLedger article strong svg{vertical-align:middle;margin-right:6px;color:#b8cba3}
#book .wsLedger button{min-height:32px;padding:4px 10px;font-size:12px}
#book .wsLedger .flex{gap:5px}
#book .wsMeal{display:flex;flex-wrap:wrap;gap:7px 14px;flex-basis:100%;align-items:center;border-top:var(--ws-hair);padding-top:8px}
#book .wsMeal p{flex:1 1 180px;font-size:12px}
#book .warehouse .wsNote{font-size:12px;margin:11px 1px 0;color:#b1b4aa}
@media(max-width:880px) and (min-width:691px),(max-width:610px){
 #book .wsPlan{grid-template-columns:auto}
 #book .wsTrade p{min-width:100%}
 #book .wsBin span{gap:4px}
}
@media(max-width:550px){
 #book .wsBins{grid-template-columns:repeat(4,minmax(0,1fr))}
 #book .wsRackHead{padding:10px}
 #book .wsRackHead h3{font-size:15px;gap:7px}
 #book .wsRackHead small{font-size:11px}
 #book .wsBin svg{max-height:54px}
 #book .wsBin span{font-size:11px;padding:4px 3px}
 #book .wsBin strong{font-size:15px}
 #book .wsTrade{padding:9px}
 #book .wsTrade p{font-size:12px}
 #book .wsTrade button{font-size:12px;padding:5px 8px}
 #book .wsOrder{padding:9px 10px}
 #book .wsLimits{gap:8px}
 #book .wsLimits button{min-height:32px}
}
</style>`+'<section class="warehouse">'+rack+top+picker+hold+flightRecord()+(S.places.some(v=>v.found)?rowBox('box','回收舱','冰箱下方放着无人机从各地带回的货箱。',S.places.map((v,i)=>v.found?btn(landmarks[i].tag,'parcel',i):'').join('')):'')+briefLine+'<div class="wsPlan">'+groupView('route')+groupView('mill')+'</div>'+limits+'<p class="wsNote">'+note+'</p></section>'
}

// The reader and its shallow parts tray ride on the existing fold-out
// worktop, inside the footprint of the drawers. No collision with the aisle.
const worksPick=(()=>{
 const kiosk=group(scene),fixed=group(kiosk),X=-2.329,Z=-1.263;
 const feet=group(fixed,X,.715,Z);
 box(feet,0,.009,0,.272,.018,.139,iron,.006);
 for(const s of [-1,1]){
  box(feet,s*.121,.034,-.015,.012,.062,.069,bronze,.003);
  cyl(feet,s*.127,.067,.003,.013,.017,brass,.013,16,0,Q);
 }
 const panel=group(feet,0,.084,-.004);panel.rotation.x=-.445;
 box(panel,0,0,0,.241,.142,.027,enamel,.011,3);
 box(panel,.001,.001,.015,.225,.126,.007,ebony,.004);
 rim(panel,0,.001,.017,.223,.126,.004,.003,.003,brass);
 const phosphor=canvasMap(544,302,()=>{});
 face(panel,0,.001,.0198,.216,.119,.004,basic(0xeee9dd,{map:phosphor}));
 for(let i=0;i<6;i++)box(feet,.097-i*.017,.023,.05,.011,.009,.013,i===5?brass:enamel,.0015);
 const led=basic(0x886847);box(feet,-.088,.019,.048,.027,.004,.005,led,.0015);
 const rack=group(fixed,-2.644,.771,-1.293);
 box(rack,0,.006,0,.279,.012,.124,leather,.005);
 for(const s of [-1,1]){
  box(rack,0,.016,.059*s,.277,.023,.006,brass,.002);
  box(rack,.136*s,.016,0,.006,.023,.119,brass,.002);
  box(rack,s*.044,.016,0,.003,.021,.114,bronze,.001)
 }
 batch(fixed);
 const trays=[];
 for(const [i,k] of ['cloth','wire','steel'].entries()){
  for(let j=0;j<3;j++){
   const part=group(kiosk);
   const x=-2.644+(i-1)*.089,z=-1.293;
   if(k==='wire'){
    const dx=x+[.021,-.021,0][j],dz=z+[.019,.016,-.026][j];
    cyl(part,dx,.805,dz,.017,.044,bronze,.017,16);
    for(let n=0;n<4;n++)cyl(part,dx,.79+.008*n,dz,.0178,.003,brass,.0178,16);
    for(const y of [.786,.827])cyl(part,dx,y,dz,.019,.004,ebony,.019,16)
   }else if(k==='cloth'){
    box(part,x,.791+.015*j,z,.072,.015,.095,j%2?sage:taupe,.006,2);
    box(part,x,.7987+.015*j,z,.017,.001,.093,leather,.0004)
   }else{
    const y=.79+.012*j;
    box(part,x,y,z,.074,.011,.094,nickel,.003);
    box(part,x,y,z+.046,.064,.005,.004,ebony,.001)
   }
   batch(part);trays.push({part,k,min:[1,4,8][j]})
  }
 }
 const bounds=new T.Box3(V(-2.796,.715,-1.385),V(-2.181,.892,-1.184)),hit=V();
 let cache='',visible=false;
 function sync(){
  kiosk.visible=has('bench');
  if(kiosk.visible!==visible){renderer.shadowMap.needsUpdate=true;visible=kiosk.visible}
  if(!visible||!S.works)return;
  const w=S.works;
  for(const {part,k,min} of trays){
   const show=S.bag[k]>=min;
   if(show!==part.visible){part.visible=show;renderer.shadowMap.needsUpdate=true}
  }
  const key=[w.mill,w.route,S.freight,...w.airTime,...w.shopTime,w.floor,w.reserve,w.guard,S.rigGoal,S.rig.owned,...Object.values(w.top),S.bag.food,S.bag.water,S.visit,S.bag.steel,S.bag.wire,S.bag.energy,S.bag.cloth,S.bag.green].join('/');
  if(cache===key)return;cache=key;
  const c=phosphor.image.getContext('2d'),plans=worksOrders();
  const active=!!(w.route&&!worksBlock(plans.route[w.route-1])||w.mill&&!worksBlock(plans.mill[w.mill-1]));
  led.color.setHex(active?0xa6d3ab:0xba8a53);
  c.fillStyle='#142523';c.fillRect(0,0,544,302);
  c.fillStyle='#d3ba8e';c.font='bold 37px "Microsoft YaHei",sans-serif';c.fillText('随车仓库',24,54);
  c.font='26px monospace';c.fillText('07  /  CARGO',323,52);
  for(let i=0;i<3;i++){
   c.fillStyle=S.freight&(1<<i)?['#daa17e','#87c5d4','#d5bf83'][i]:'#4b514a';
   c.fillRect(235+i*18,30,11,20)
  }
  c.fillStyle='#697161';c.fillRect(23,74,498,2);
  for(const [i,k] of ['route','mill'].entries()){
   const job=plans[k][w[k]-1],y=128+99*i,hours=(i?w.shopTime:w.airTime)[w[k]-1];
   const blocked=job&&worksBlock(job);
   c.fillStyle=blocked?'#dda36c':'#b9dabb';c.font='32px "Microsoft YaHei",sans-serif';
   c.fillText(job?job.title:i?'车间待机':'航线待机',25,y);
   c.font='28px "Microsoft YaHei",sans-serif';c.textAlign='right';
   c.fillText(job?blocked||hours+' / '+job.hours+' h':i?'Ⅱ':'Ⅰ',519,y);c.textAlign='left';
   c.fillStyle='#40554e';c.fillRect(25,y+25,494,9);
   if(job){c.fillStyle='#b9dabb';c.fillRect(25,y+25,494*hours/job.hours,9)}
  }
  phosphor.needsUpdate=true
 }
 sync();animators.push(sync);
 return ray=>{
  if(!has('bench')||!ray.intersectBox(bounds,hit))return null;
  const t=hit.distanceTo(ray.origin);
  return t>.01&&t<2.52?{kind:'decor:works',name:'查看仓库与回收航线',t}:null
 }
})();
