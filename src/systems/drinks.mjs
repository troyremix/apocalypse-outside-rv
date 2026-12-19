// One active package per type. Desk spots are exclusive, the tray and
// refrigerator each have six dedicated wells. Sealed reserves stay separate.
// The clock is in game hours. Leaving the tab, opening a menu or retrying a save
// cannot warm, refill or consume a drink.
export const drinks=[
 {name:'雾岭山泉水',label:'小瓶水',ml:550,sip:75,cold:11,cost:2},
 {name:'雾岭山泉水',label:'大瓶水',ml:1500,sip:100,cold:12,cost:4},
 {name:'夜航可乐',label:'可乐',ml:330,sip:55,cold:5,cost:4,can:true},
 {name:'春涧无糖绿茶',label:'绿茶',ml:500,sip:65,cold:8,cost:4},
 {name:'牧野纯牛奶',label:'牛奶',ml:250,sip:50,cold:6,cost:3},
 {name:'迟岸冷萃咖啡',label:'冷萃',ml:300,sip:50,cold:7,cost:5}
];
export const spots=['托盘','电脑旁','茶杯旁','冰箱'];
export const COLD=3;
export const RESERVE_WIDTH=12;
// Unopened spares share every slot in the drawer, regardless of drink type.
export function restoreReserve(raw){
 const rows=[1,2,3].includes(raw?.rows)?raw.rows:1;
 const capacity=rows*RESERVE_WIDTH;
 let room=capacity;
 const counts=drinks.map((d,i)=>{
  const n=Array.isArray(raw?.counts)&&raw.counts[i];
  if(!Number.isInteger(n)||n<0||n>capacity)return 0;
  const kept=Math.min(room,n);
  room-=kept;return kept
 });
 return {rows,counts}
}
export const reserveTotal=s=>s.reserve?.counts.reduce((n,k)=>n+k,0)??0;
export function reservePrice(i,n){
 if(i===-1&&n===6)return 18;
 if(!Number.isInteger(i)||!drinks[i]||(n!==1&&n!==6))return null;
 return drinks[i].cost*(n===6?5:1)
}
export function stock(s,i,n){
 const price=reservePrice(i,n);
 if(price===null||!Number.isSafeInteger(s.bag.cash)||s.bag.cash<price)return false;
 const drawer=s.reserve??restoreReserve();
 if(reserveTotal(s)+n>drawer.rows*RESERVE_WIDTH)return false;
 s.bag.cash-=price;
 if(i===-1)for(const k of drinks.keys())drawer.counts[k]++;
 else drawer.counts[i]+=n;
 s.reserve=drawer;
 return true
}
export function reserveCost(s){
 switch(s.reserve?.rows??1){
  case 1:return {steel:2,cloth:1};
  case 2:return {steel:3,cloth:2,wire:1};
  default:return null
 }
}
export function expandReserve(s){
 const cost=reserveCost(s);
 if(!cost)return false;
 for(const k in cost)if(!Number.isSafeInteger(s.bag[k])||s.bag[k]<cost[k])return false;
 for(const k in cost)s.bag[k]-=cost[k];
 s.reserve??=restoreReserve();
 s.reserve.rows++;
 return true
}
// The machine holds a second cup. Parking it never refills either cup or
// resets first-sip benefits. Regular tea and coffee keep their old fields.
const recipe=(base,milk)=>(base===5||base===3)&&[50,100,150].includes(milk);
const blendBonus=milk=>({spirit:(200-milk)/50*2,hunger:milk/50*2});
export function restoreBlend(raw){
 if(!raw||!recipe(raw.base,raw.milk)||typeof raw.served!=='boolean'||
    !Number.isInteger(raw.sips)||raw.sips<0||raw.sips>4)return null;
 const {base,milk,sips,served}=raw;
 return {base,milk,sips,served}
}
export const cupName=s=>s.blend?.served?(s.blend.base===5?'热拿铁':'春涧奶绿'):s.drink;
export const cupSips=s=>s.blend?.served?s.blend.sips:s.sips;
export function blendPlan(s,base,milk){
 if(!recipe(base,milk))return {ok:false,reason:'请选择配方和奶量。',missing:-1,parts:[],spirit:0,hunger:0};
 const parts=[{i:base,ml:200-milk},{i:4,ml:milk}];
 let missing=-1;
 for(const p of parts){
  const short=s.drinks[p.i].ml<p.ml;
  p.stock=short&&s.reserve?.counts[p.i]>0;
  if(short&&!p.stock&&missing<0)missing=p.i
 }
 const reason=s.blend?.sips<4?'请先喝完上一杯特调。':
  missing>=0?drinks[missing].label+'不足，请先补货。':
  !Number.isSafeInteger(s.bag.energy)||s.bag.energy<1?'需要 1 点车电。':'';
 return {ok:!reason,reason,missing,parts,...blendBonus(milk)}
}
export function prepareBlend(s,base,milk){
 // Recheck both ingredients at the moment of brewing. Never use a paid
 // exchange to cover a shortage or discard the remains of a partial bottle.
 const plan=blendPlan(s,base,milk);
 if(!plan.ok)return false;
 for(const {i,ml,stock} of plan.parts){
  const a=s.drinks[i];
  if(stock){
   s.reserve.counts[i]--;
   a.ml+=drinks[i].ml;a.temp=23;a.at=clock(s)
  }
  a.ml-=ml;a.cap=a.ml?'closed':'open';
  if(!a.ml)change(s,i,'place',0)
 }
 s.bag.energy--;
 s.blend={base,milk,sips:0,served:true};
 return true
}
export function sipCup(s){
 if(cupSips(s)>=4)return false;
 if(!s.blend?.served){s.sips++;return true}
 if(!s.blend.sips){
  const bonus=blendBonus(s.blend.milk);
  s.spirit=Math.min(100,s.spirit+bonus.spirit);
  s.hunger=Math.min(100,s.hunger+bonus.hunger)
 }
 s.blend.sips++;
 return true
}
export function swapCup(s){
 if(!s.blend)return false;
 if(s.blend.sips===4)s.blend=null;
 else s.blend.served=!s.blend.served;
 return true
}
const shared=spot=>spot===0||spot===COLD;
export const clock=s=>(s.day-1)*24+s.hour;
const fresh=(d,at,spot=0)=>({ml:d.ml,cap:'sealed',at,spot});
export function restore(items,at){
 const occupied=new Set();
 return drinks.map((d,i)=>{
  const a=Array.isArray(items)&&items[i];
  if(!a||!Number.isInteger(a.ml)||a.ml<0||a.ml>d.ml)return fresh(d,at);
  const spot=Number.isInteger(a.spot)&&spots[a.spot]&&!occupied.has(a.spot)&&
   (a.spot!==COLD||a.ml>0)?a.spot:0;
  if(!shared(spot))occupied.add(spot);
  const cap=a.cap==='sealed'&&a.ml===d.ml?'sealed':a.cap==='closed'&&!d.can?'closed':'open';
  const record={ml:a.ml,cap,at:Number.isSafeInteger(a.at)&&a.at>=0&&a.at<=at?a.at:at,spot};
  // Before 07.14 the original temperature was implicit. Keep those saves exact.
  if(Number.isFinite(a.temp)&&a.temp>=4&&a.temp<=23)record.temp=a.temp;
  return record
 })
}
// Store a temperature at the start of each warm/cold interval. Only round
// for presentation so repeated transfers can't cool a bottle for free.
function temperature(s,i,at){
 const d=drinks[i],a=s.drinks[i],inFridge=a.spot===COLD;
 const powered=inFridge&&s.bag.energy>0;
 const target=powered?4:23;
 const hours=(d.ml===1500?2:1)*(inFridge?(powered?1.1:6):2);
 return target+((a.temp??d.cold)-target)*Math.exp(-Math.max(0,at-a.at)/hours)
}
export const degrees=(s,i)=>Math.round(temperature(s,i,clock(s)));
// Settle the powered or unpowered interval before the trip clock advances.
// Power changes at arrival must not change the temperature of the past.
export function advance(s,h){
 const end=clock(s)+h;
 s.drinks.forEach((a,i)=>{
  if(a.spot!==COLD)return;
  a.temp=temperature(s,i,end);a.at=end
 })
}
export const canCool=s=>s.bag.energy>0&&s.drinks.some((a,i)=>a.spot===COLD&&a.ml&&degrees(s,i)>4);
export function coolShelf(s){
 if(!canCool(s))return false;
 s.bag.energy--;
 for(const a of s.drinks)if(a.spot===COLD){a.temp=4;a.at=clock(s)}
 return true
}
export const available=(s,i,spot)=>!!s.drinks[i]&&Number.isInteger(spot)&&!!spots[spot]&&
 (spot!==COLD||s.drinks[i].ml>0)&&
 (shared(spot)||!s.drinks.some((a,k)=>k!==i&&a.spot===spot));
export function change(s,i,action,spot){
 if(!Number.isInteger(i))return false;
 const d=drinks[i],a=s.drinks[i];
 if(!a||!d)return false;
 switch(action){
  case 'open':
   if(!a.ml||a.cap==='open')return false;
   a.cap='open';break;
  case 'close':
   if(!a.ml||d.can||a.cap!=='open')return false;
   a.cap='closed';break;
  case 'sip':
   if(!a.ml||a.cap!=='open')return false;
   if(a.ml===d.ml)s.spirit=Math.min(100,s.spirit+2);
   a.ml=Math.max(0,a.ml-d.sip);
   if(!a.ml&&a.spot===COLD)a.spot=0;
   break;
  case 'place':
   if(!available(s,i,spot))return false;
   if((a.spot===COLD)!==(spot===COLD)){
    a.temp=temperature(s,i,clock(s));a.at=clock(s)
   }
   a.spot=spot;break;
  case 'exchange':
   if(a.ml)return false;
   if(s.reserve?.counts[i]>0){
    s.reserve.counts[i]--;
    s.drinks[i]={...fresh(d,clock(s),a.spot),temp:23}
   }else{
    if(s.bag.cash<d.cost)return false;
    s.bag.cash-=d.cost;s.drinks[i]=fresh(d,clock(s),a.spot)
   }
   break;
  default:return false
 }
 return true
}
