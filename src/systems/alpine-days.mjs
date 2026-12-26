// The high line is a disused interconnect. It has no connection to the
// village's local feeder or to any progress saved on the player's switchboard.
const ramp=(d,a,b)=>Math.max(0,Math.min(1,(d-a)/(b-a)));
const massifs=[
 [-63,-74,25.2,.038,.028,36,92,50],[-39,-59,23.6,.135,.044,27,92,27],
 [-13.36,-49.8,22.9,.526,.124,9,45,8],[4,-46,23.7,-.19,-.114,16,76,17],
 [27.3,-51.6,24.5,-.147,-.07,31,100,42],[53,-64,26.8,.065,.086,59,100,65]
];
export function valley(day){
 const d=Number.isSafeInteger(day)&&day>0?day:0;
 const hoar=ramp(d,1,5),spray=ramp(d,5,15),glaze=ramp(d,15,32),ice=ramp(d,32,69),end=ramp(d,62,100);
 const ridge=.23*hoar+.31*spray+.21*glaze+.16*ice+.09*end;
 // W02 catches the wind. Even in the last stage each sluice has a flowing core.
 const gates=[.25*hoar+.39*spray+.19*glaze+.087*ice+.033*end,
  .11*hoar+.26*spray+.34*glaze+.14*ice+.079*end,
  .05*hoar+.21*spray+.28*glaze+.19*ice+.12*end,
  .16*hoar+.35*spray+.23*glaze+.113*ice+.073*end];
 const towers=massifs.map(([x,z,h,rz,rx,start,finish,stop],i)=>{
  const flex=ramp(d,start,finish),slip=i===2?.67*ramp(d,11,23)+.33*flex:flex;
  return {x,z,h,base:-2.31-(i===2?2.13:.78)*slip,roll:rz*slip,pitch:rx*slip,lit:d<stop}
 });
 const note=d>=65?'山脊旧线的红灯已全部熄灭。冰瀑里还有一道水流。':
  d>=27?'西侧铁塔大半埋进树冠，断线挂在两端。溢洪口只剩中间在泄水。':
  d>=12?'两塔之间的旧线已经拉断。西侧的塔尖正往林子里倒。':
  d>=8?'山脊西侧的红灯灭了，覆冰把铁塔拉向一边。':
  d>=3?'雾凇沿着旧线往下挂。西闸的冰柱长到了水帘里。':
  '闸门下还有整幅水帘。隔着水雾，能看见山脊上的红灯。';
 return {day:d,ridge,gates,towers,note}
}
// Coordinates are local to each leaning foundation, before applying gravity
// to the porcelain drop strings. Angles use the same X/Z order as the model.
export function support(t,x,y,z){
 const c=Math.cos(t.roll),s=Math.sin(t.roll),q=Math.cos(t.pitch),p=Math.sin(t.pitch);
 const u=x*s+y*c;
 return [t.x+x*c-y*s,t.base+u*q-z*p,t.z+u*p+z*q]
}
export function pins(t){
 const end=(side,k)=>{
  const p=support(t,side*(k?1.96:2.59),t.h-(k?2.66:5.52),side*(k?2.64:3.48));
  return [p[0],p[1]-(k?.79:1.035),p[2]]
 };
 const top=support(t,0,t.h-.07,0);
 return [end(-1,0),end(1,0),end(-1,1),end(1,1),top]
}
export function lengthOfSpan(x,y,sag){
 if(sag<1e-6)return Math.hypot(x,y);
 const arc=v=>.5*(v*Math.hypot(x,v)+x*x*Math.asinh(v/x));
 return (arc(y+4*sag)-arc(y-4*sag))/(8*sag)
}
const span=(a,b)=>[Math.hypot(b[0]-a[0],b[2]-a[2]),b[1]-a[1]];
const supports=valley(1).towers.map(pins);
export function lineShape(state,i,k){
 const a=pins(state.towers[i])[k],b=pins(state.towers[i+1])[k];
 const [x0,y0]=span(supports[i][k],supports[i+1][k]),[x,y]=span(a,b);
 const length=lengthOfSpan(x0,y0,(k===4?1.365:1.54)+state.ridge*.48);
 // Once a clamp pulls free, both halves hang from their original posts.
 const broken=i===2&&state.day>=12;
 if(broken)return {a,b,broken,length,sag:0};
 let lo=0,hi=length*.54;
 for(let n=0;n<20;n++){
  const mid=(lo+hi)/2;
  if(lengthOfSpan(x,y,mid)<length)lo=mid;else hi=mid
 }
 return {a,b,broken,length,sag:(lo+hi)*.5}
}
