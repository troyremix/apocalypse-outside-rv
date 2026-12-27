// Metres and seconds in machine space. A single clock drives the pump,
// the surface, the cup slide and the final tap against the foam.
const cafePour=(()=>{
 const start=.405,cut=3.124,release=3.244,hit=release+Math.sqrt(2*.039/9.81);
 const draw=3.42,done=4.32,g=9.81,velocity=1.25;
 const sat=u=>Math.min(1,Math.max(0,u));
 const ease=u=>{u=sat(u);return u*u*(3-2*u)};
 const travel=h=>(Math.sqrt(velocity*velocity+2*g*h)-velocity)/g;
 const path=t=>t>0?velocity*t+.5*g*t*t:0;
 // Short pressure ramps either side of a nearly constant flow.
 function fill(t,from,to){
  const u=sat((t-from)/(to-from)),k=.105;
  return (u<k?u*u/(2*k):u>1-k?1-(1-u)**2/(2*k)-k:u-k/2)/(1-k)
 }
 function sample(t,milk){
  const ratio=milk/200,split=.5+2.7*(1-ratio),switchOff=split-.073,on=split+.026;
  const baseGap=.15-.098*(1-ratio),milkGap=baseGap-.006;
  const first=fill(t,start+travel(.15),switchOff+travel(baseGap));
  const second=fill(t,on+travel(milkGap),cut+travel(.046));
  const fraction=(1-ratio)*first+ratio*second-.0021*(second-ease((t-hit)/.042));
  const white=t>=on,from=white?on:start,stop=white?cut:switchOff;
  const height=.027+.098*fraction,depth=(white?.171:.177)-height;
  const front=Math.min(path(t-from),depth),tail=Math.min(path(t-stop),depth);
  const speed=Math.sqrt(velocity*velocity+2*g*front);
  const volume=white?milk:200-milk;
  const radius=Math.sqrt(volume*1e-6/(Math.PI*(stop-from)*velocity));
  const press=(.53+.47*ease((t-from)/.056))*(1-.76*ease((t-stop+.045)/.069));
  const dropAge=t-release,fall=.007+.5*g*Math.max(0,dropAge)**2;
  // One bead stays pinned to the outlet as the valve closes, then detaches.
  const drop=ease((t-cut)/.119)*(1-ease((t-hit)/.017));
  const impulse=ease((front-depth+.005)/.005)*(1-ease((t-stop)/.086));
  const pull=ease((t-draw)/(done-draw));
  return {white,fraction,second,height,depth,front,tail,impulse,pull,drop,
   age:t-hit,dropY:Math.min(depth,fall),radius:radius*press,taper:Math.sqrt(velocity/speed),
   baseTime:switchOff-start,milkTime:cut-on,stage:t>=done?4:t>=draw?3:t>=on?2:t>=start?1:0}
 }
 return {sample,done}
})();
