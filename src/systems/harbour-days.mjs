// Structural changes depend only on the travel date. The tide, the tug and
// the player's hoist all have their own clocks and never feed into this one.
const ramp=(d,a,b)=>Math.max(0,Math.min(1,(d-a)/(b-a)));
export const bollard=(side)=>({x:side>0?9.97:-6.27,y:.16,z:-13.82});
export const hoist={pivot:1.36,deck:12.06,reach:7.68,axle:1.18,rope:4.65};
export function harbour(day){
 const d=Number.isSafeInteger(day)&&day>0?day:0;
 const early=ramp(d,1,6),bend=ramp(d,6,14),sag=ramp(d,14,26),sink=ramp(d,26,65),late=ramp(d,57,100);
 const east=ramp(d,9,37),eastTip=ramp(d,21,61);
 const rust=.32*early+.26*bend+.22*sag+.13*sink+.07*late;
 const outage=.18*early+.24*bend+.24*sag+.18*sink+.16*late;
 // Angle of each boom in the world, independent of the listing tower.
 const cranes=[
  {roll:.191*early+.046*bend+.031*sink,drop:.403*early+.256*bend+.59*sag+1.17*sink+.52*late,
   angle:-.462*bend-.411*sag-.224*sink-.073*late,search:d<4,lamp:d<5,red:d<10,tear:.52*bend+.45*sag},
  {roll:-.21*east-.16*sink,drop:.48*east+1.26*eastTip+1.47*late,
   angle:-.11-.34*eastTip-.43*late,search:false,lamp:d<15,red:d<38,tear:.6*east+.34*sink},
  {roll:.14*bend+.23*late,drop:1.08*sag+1.25*late,
   angle:-.34*sag-.46*late,search:d<11,lamp:d<12,red:d<26,tear:.4*sag+.52*late}
 ];
 const note=d>=65?'远处的桁架也歪了。防波堤上的航标还亮着。':
  d>=26?'西堤的集装箱正沉到水下，东边的吊机也在下坠。':
  d>=18?'B-09 的吊钩没入水面。东堤的工作灯已经熄了。':
  d>=10?'B-09 的桁臂垂了下来，塔顶的红灯也不再闪烁。':
  d>=5?'B-09 只剩塔顶的红灯。吊机的外腿陷进了码头。':
  d>=2?'西堤在下沉。看 B-09 的支腿，它正往远离航道的一侧倾斜。':
  'B-09 的吊钩还悬在水面上，灯光沿着西堤扫过去。';
 return {day:d,rust,outage,cranes,note}
}
export const tierHeight=1.61;
export const tiers=i=>i%3?2:1;
export const shelfY=j=>(j+.5)*tierHeight;
export function cargo(day,i){
 const near=i===-1||i===1,west=i<0,order=Math.abs(i)-1;
 const start=west?1+order*4:4+order*9;
 const sink=ramp(day,start,start+(near?25:44)),collapse=ramp(day,23+order*8,61+order*11);
 const turn=(west?1:-1);
 return {drop:(west?1.12:.73)*sink+(.81+.22*(order%2))*collapse+.28*ramp(day,60,100),
  roll:i===-1?.164-.119*sink:i===1?-.052*sink:turn*.021*collapse,
  pitch:turn*(-.235*sink+.086*collapse),offset:i===-1?.53-.41*sink:i===1?-.131*sink:0}
}
export function outerBerth(day,index){
 const t=ramp(day,4+index*4,24+index*7),fallen=ramp(day,22+index*3,61+index*5);
 const angle=(index%2?1:-1)*(.104*t+.23*fallen*(index%3===1?.34:1));
 return {angle,drop:(1.7+index%3)*t+3.2*fallen,light:day<6+index*7}
}
