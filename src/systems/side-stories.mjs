// Pure ES Module: side-story routes (North Pier & Fir Ridge), save normalization and actions.
// All six decisions and both finales are durable, with no deadline or reward for repetition.
export const coveRoutes=[null,
 {title:'北港归航',tag:'灯船 N09',build:'舷侧吊臂',site:'北港',cost:{steel:3,wire:1,cloth:1},art:'dock',task:'nets',end:'home',verb:'打捞',
  clue:'阿川在无线电里数到第三声，断了。窗外飘来一条断缆，灯船还停在雾里。',
  begin:'接上引航灯后，在车窗外装一台吊臂。找回三件漂失的船具，给阿川打个归航信号。',
  orders:'潮水带来三件散落的船具。随时可以回车休息，潮水会再把它们带回来。',
  ready:'浮筒系好了，船钟也在。灯船等着你的归航信号。',
  action:'发出归航信号',final:'九号灯船靠岸了',reward:'旧船钟挂到了车内。从北港迁往其他驻地只需 1 份燃料。',
  mail:'“下次风大，认那盏低一点的灯。”\n阿川把系缆打了个结。天亮前，孩子们会坐第一趟船去看堤岸上的雪。',
  items:[
   ['条纹浮筒','水面上那道褪色的红条，是旧航道的起点。','绳尾缠着两枚铜环，擦干水还能用。',{steel:2,wire:1}],
   ['白帆布包','包角有半截蓝线。阿川说里面装着备用帆布。','包里有几块干布，夹着孩子画的船。',{cloth:3,food:1}],
   ['旧船钟','雾里的铜色一闪一闪，有东西从木架上松开了。','钟舌还在。接好航标，就能带它上车。',{cash:12}]
  ]},
 {title:'枞林长夜',tag:'水电站 03',build:'远端机组控制台',site:'枞林',cost:{steel:3,wire:2},art:'unit',task:'circuits',end:'town',verb:'接通',
  clue:'坝顶的信号还在。顺着钢索往上看，雪线下有一片没有灯的屋顶。',
  begin:'先修好坝顶的检修灯，再装上控制台。在暖和的车里，把三段失去节奏的信号调回来。',
  orders:'山下的水泵房、索道站和山上的避难所各有一段信号。让两条波纹重合，再接入回路。',
  ready:'三段回路都有回应。林工在等最后一次确认。',
  action:'启动机组并网',final:'整座山都亮了灯',reward:'窗边多了一座会发光的小屋。在枞林驻车做事，每次额外充 4 点电。',
  mail:'“看见山腰上那一排窗了吗？”\n林工把结霜的值班簿翻到新的一页。隔着电台，能听见大厅里的孩子们也在数灯。',
  items:[
   ['水泵房','从最慢的波纹开始，地下管线里的水已经有了声音。','值班员扭开水龙头。积雪从泵房的屋檐上落了下来。',{water:3}],
   ['索道站','钢索的颤动一阵接一阵，把两道波峰对在一起。','索道站亮起了灯。夜班巡线的人可以回来取暖了。',{wire:2}],
   ['山林避难所','山上传来的波纹又急又短。慢慢调，不会断线。','避难所的厨房有了电，今晚能多做几碗热汤。',{food:3}]
  ]}
];

export function coveBase(raw){
 const r=raw&&typeof raw==='object'?raw:{},bits=n=>Number.isInteger(n)&&n>=0&&n<8?n:0;
 const dock=r.dock===true,unit=r.unit===true,nets=dock?bits(r.nets):0,circuits=unit?bits(r.circuits):0;
 return {dock,nets,home:nets===7&&r.home===true,unit,circuits,town:circuits===7&&r.town===true,lantern:r.lantern!==false}
}

export function coveRestore(data){
 const v=data.cove;
 if(!data.places[1].restored)v.dock=false;
 if(!data.places[2].restored)v.unit=false;
 data.cove=coveBase(v)
}

export function coveHere(S){return S.detour?null:coveRoutes[S.site]||null}
export function coveCount(mask){return (mask&1)+(mask>>1&1)+(mask>>2&1)}
export function coveCan(S,c,{flight,tour,here}){return !!c&&!S.event&&!S.travel&&!flight.active&&!tour.active&&here().restored}
export function coveDone(S,c){return S.cove[c.end]===true}

export function coveAct(S,a,arg,check,ctx){
 const {spend,gain}=ctx;
 // Check the whole bundle before consuming a one-time step or cueing its
 // animation. A different item in the same bundle may be the one at capacity.
 const award=goods=>{
  for(const [k,n] of Object.entries(goods)){
   const excess=S.bag[k]+n-1e8;
   if(excess>0)check(false,(ctx.stores?.[k]||'物资')+'会超过存档上限，'+
    (k==='rep'?'本次奖励尚未领取。':'请先用掉 '+excess+(k==='cash'?' 路票':' 份')+' 再试。'))
  }
  gain(goods)
 };
 const c=coveHere(S),v=S.cove;
 check(c&&coveCan(S,c,ctx),'回到驻地、安顿预警并完成地标修复后可以继续。');
 const i=+arg;
 if(a==='build'){
  check(!v[c.art],'设备已安装。');spend(c.cost);v[c.art]=true;
  return [c.build+'安装完毕。',c.art]
 }
 check(v[c.art],'需要安装'+c.build);
 if(a==='catch'){
  check(Number.isInteger(i)&&i>=0&&i<=2&&!((v[c.task]>>i)&1)&&!coveDone(S,c),'这一步已经完成。');
  award(c.items[i][3]);v[c.task]|=1<<i;
  return [c.items[i][0]+' · '+c.items[i][2],S.site===1?'haul':'wire']
 }
 if(a==='final'){
  check(!coveDone(S,c)&&v[c.task]===7,'请先完成三处工作。');
  award({cash:18,rep:2});v[c.end]=true;return [c.final+'。'+c.reward,c.end]
 }
 throw Error('无法识别的操作。')
}
