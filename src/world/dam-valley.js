// The reservoir opens out between two cut banks. Everything here is batched
// into the moving road strip; the station and rotor have their own meshes.
function buildDamValley({quad,box,bar,lamp,sign,amber,white,red,iron,steel,cement,oxide,ice,bend=()=>0}){
 let seed=739421;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const sides=[-1,1],mix=(a,b,t)=>a+(b-a)*t;
 const ramp=(s,a,b)=>Math.min(1,Math.max(0,(s-a)/(b-a)));
 const stone=[0x3c4547,0x536061,0x687375,0x8e9999],fir=[0xa9b6ba,0xc1caca,0x839697,0xadbfc1];
 const towers=[[-14,294],[-14,345],[-40,393],[-65,432]];
 for(const side of sides){
  let last;
  for(let s=272;s<=540;s+=4){
   const bay=23*ramp(s,355,385)+26*ramp(s,399,423);
   const x=10.7+bay+side*1.66*Math.sin(.118*s)+1.4*random();
   const height=16+5*Math.sin(.096*s+side)+4*Math.cos(.18*s)+4*random();
   const edge=(w,y)=>[side*(x+w),y,s];
   const row=[edge(-.8,-3.7),edge(.1,-1.4),edge(1.1+random(),.1+random()*.7),
    edge(5+random(),1.2+random()),edge(7+random()*2,height*.47),
    edge(12+random(),height*.52+random()),edge(15+random()*3,height),
    edge(25+random()*4,height+3+random()*3),edge(41+random()*7,height+10+random()*8),
    edge(60+random()*7,height*1.7+random()*13)];
   if(last)for(let i=0;i<row.length-1;i++){
    const a=last[i],b=last[i+1],c=row[i+1],d=row[i];
    const snow=i===2||i===4||i===6||i===8;
    const tint=snow?ice:stone[i<2?0:i===7?2:1];
    quad(a,b,c,d,tint,1,undefined,(snow?.72:.65)+.39*random());
    if(!(i===2||i===4||i===6||i===7)||s>521||s<280)continue;
    // Sample the actual triangulation so trunks don't hang off the ledges.
    const count=i===6?3:2;
    for(let j=0;j<count;j++){
     const u=.11+.78*random(),v=(j+random())/count;
     const [tx,ty,t]=a.map((n,k)=>n+(c[k]-n)*Math.min(u,v)+
      (u>v?b[k]-n:d[k]-n)*Math.abs(u-v));
     if(side<0&&towers.some(([px,p])=>Math.abs(tx-px)<7&&Math.abs(t-p)<6))continue;
     const h=(i===2?4:6)+random()*(i===2?6:11),y=ty-.8;
     const uv=Math.floor(random()*4)*.25,angle=random()*1.57;
     const w=h*(.098+.052*random()),color=fir[Math.floor(random()*4)];
     if(i===2)bar([tx,y,t],[tx,y+h*.44,t],.098,0x453930);
     for(const theta of [angle,angle+Math.PI/2]){
      const dx=Math.cos(theta)*w,ds=Math.sin(theta)*w;
      quad([tx-dx,y,t-ds],[tx+dx,y,t+ds],[tx+dx,y+h,t+ds],[tx-dx,y+h,t-ds],
       color,7,[uv+.002,0,uv+.248,1])
     }
    }
   }
   last=row
  }
 }
 // Lattice poles with three staggered cross-arms per circuit. The spans
 // stay straight in plan even where the service road bends underneath.
 let previous;
 for(const [x,s] of towers){
  const cables=[];
  const leg=(i,j,k)=>{
   const r=[2.68,2.08,1.49,1.04,.78,.64,.55,.43,.28][k];
   return [x+r*i,1.32+k*3.05,s+r*j]
  };
  for(const i of sides)for(const j of sides){
   const [a,,d]=leg(i,j,0);
   box(a,-.96,d,1.28,4.9,1.28,cement,2);
   box(a,1.56,d,1.05,.3,1.05,iron);
   for(let k=0;k<8;k++){
    const p=leg(i,j,k),q=leg(i,j,k+1);
    bar(p,q,k<4?.121:.089,iron);
    for(const end of [leg(-i,j,k+1),leg(i,-j,k+1)])bar(p,end,.055,steel);
    if(i>0)bar(p,leg(-i,j,k),.077,iron);
    if(j>0)bar(p,leg(i,-j,k),.077,iron)
   }
  }
  for(let k=5;k<=7;k++)for(const i of sides){
   const y=leg(1,1,k)[1],tx=x+i*(k===6?5.36:4.31);
   for(const j of sides){
    bar(leg(i,j,k),[tx,y,s+j*.31],.123,iron);
    const brace=leg(i,j,k).map((n,m)=>mix(n,leg(i,j,k+1)[m],.46));
    bar(brace,[tx,y,s+j*.31],.088,steel)
   }
   box(tx,y,s,.23,.21,.87,iron);
   bar([tx,y,s],[tx,y-1.48,s],.071,iron);
   for(let n=0;n<5;n++)box(tx,y-.36-.194*n,s,.28,.092,.28,0x688b87);
   cables.push([tx,y-1.47,s])
  }
  box(x,25.89,s,.72,.55,.72,iron);
  box(x,26.26,s,.29,.31,.29,red,5);lamp(x,26.45,s,3,red,true);
  if(previous)cables.forEach(([a,b,c],i)=>{
   const [px,py,p]=previous[i];
   const point=t=>[mix(px+bend(p),a+bend(c),t)-bend(mix(p,c,t)),
    mix(py,b,t)-4*t*(1-t)*(4.1+(c-p-45)*.08),mix(p,c,t)];
   for(let n=0;n<15;n++)bar(point(n/15),point((n+1)/15),.043,0x303636)
  });
  previous=cables
 }
 // A sheltered service walk across the tailrace. Snow rests on the roof
 // and outer beam; the working lights are mounted under its lip.
 for(let s=300;s<=372;s+=4){
  const x=8.15;
  box(x,.51,s,2.32,.49,4.008,cement,2);
  box(x,3.74,s,2.67,.18,4.008,iron);
  box(x,3.86,s,2.66,.09,4.007,ice,1);
  box(x+1.01,2.19,s,.17,2.94,4.008,0x4a5858);
  box(x-1.07,.72,s,.19,.41,4.005,steel);
  for(const y of [1.37,1.83])box(x-1.02,y,s,.066,.074,4.01,oxide);
  for(const a of sides){
   box(x+1.02*a,2.18,s-2,.127,3.04,.14,iron);
   bar([x+1.02*a,2.88,s-2],[x+.28*a,3.68,s-2],.065,steel)
  }
  for(const t of [-1,1])box(x-1.02,1.35,s+t,.057,1.04,.057,oxide);
  box(x-.04,3.48,s-2,2.39,.19,.16,steel);
  if(s%8===4){
   box(x,-1.39,s-2,1.14,3.68,1.24,cement,2);
   box(x,-.03,s-2,2.21,.55,1.53,cement,2);
   box(x-.36,3.53,s,.31,.265,1.59,iron);
   box(x-.36,3.38,s,.28,.071,1.46,amber,4);
   lamp(x-.45,3.29,s,2.37,amber);
   box(x+.911,2.57,s,.044,1.24,2.1,[.226,.137,.062],4);
   for(const d of [-.98,0,.98])box(x+.87,2.57,s+d,.053,1.29,.056,iron)
  }
 }
 // The concrete gallery turns inland at both ends, over the reservoir.
 for(const [s,x] of [[297,17],[375,34]]){
  const w=x-7,mid=7+w/2;
  box(mid,.51,s,w,.49,2.04,cement,2);
  for(let p=8;p<x;p+=2){
   for(const j of sides){
    box(p,1.3,s+j,.075,1.15,.075,steel);
    box(p,1.86,s+j,2.02,.084,.081,oxide)
   }
   if(p%6===2)box(p,-1.49,s,1.05,3.68,1.42,cement,2)
  }
 }
}
