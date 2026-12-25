// The last bend of the Songling service road. Coordinates are in metres
// along the existing road strip. The rotor is returned as a separate batch
// so even its bucket edges, braces and bolts turn in a single draw.
function buildDamStation({quad,box,bar,lamp,sign,amber,white,red,iron,steel,cement,oxide,ice}){
 const yellow=0xd69448,slate=0x364342,pine=0x435550,rail=0xa99a70,coal=0x232c2c;
 const x=-5.5,y=4.1,s=448.5,pi=Math.PI;
 const sides=[-1,1];
 function workLight(a,h,t,scale=1){
  box(a,h+.21,t,.82,.23,.61,iron);
  box(a,h,t,.61,.21,.47,amber,4);lamp(a,h-.02,t-.22,4.3*scale,amber)
 }
 function parapet(left,right,h,t){
  for(let k=left;k<=right;k+=2)box(k,h+.55,t,.072,1.12,.083,rail);
  for(const k of [.49,1.08])box((left+right)/2,h+k,t,right-left,.074,.081,rail)
 }
 // Backup markers remain lit even when the generating set is off line.
 for(const j of sides){
  for(let a=331;a<=429;a+=14){
   box(4.97*j,1.07,a,.26,2.14,.27,iron);
   for(let h of [.67,1.03,1.39])box(4.97*j,h,a,.28,.17,.28,yellow);
   box(4.97*j,2.23,a,.31,.36,.31,amber,4);
   box(4.97*j,2.46,a,.41,.11,.4,ice);
   lamp(4.97*j,2.22,a-.12,3.9,amber)
  }
  box(4.92*j,3.59,371,.31,7.21,.34,steel);
  bar([j*4.92,5.03,371],[j*3.27,6.58,371],.11,steel);
  workLight(4.1*j,6.22,370.77,.78)
 }
 box(0,6.6,371,10.23,.28,.46,steel);box(0,7.4,371,10.23,.15,.36,ice);
 for(let a=-5;a<5;a++)bar([a,6.63,371],[a+1,7.38,371],.06,steel);
 box(5.41,1.63,354,.16,3.33,.14,steel);sign(9,5.41,3.04,354,3.21,1.37);
 sign(8,0,6.76,370.48,5.3,2.04);
 // The causeway ends here instead of passing under the buckets.
 for(let t=436;t<542;t+=2)quad([-144,-2.35,t],[144,-2.35,t],[144,-2.35,t+2],[-144,-2.35,t+2],ice,3);
 box(0,-1.68,435.8,10,3.33,.39,cement,2);
 // Stop line and the walkway to the intake. The wheel well drops behind it.
 for(let i=-6;i<=6;i++)box(.66*i,.013,428,.42,.022,.37,ice);
 box(0,.28,435,9.64,.56,.76,cement,2);
 for(let i=-9;i<=9;i++)box(.49*i,.47,434.58,.48,.29,.09,i%2?coal:yellow);
 parapet(-4,4,.58,435);
 for(const j of sides){
  box(j*4.19,1.51,434.74,.29,3.09,.29,steel);
  workLight(j*4.19,2.88,434.45,.56)
 }
 // Frosted buttresses with recessed, vertically streaked gate panels.
 for(let i=-5;i<=5;i++){
  const a=x+i*7;
  box(a,3.22,458,7.09,12.36,9.7,cement,2);
  box(a,2.32,452.98,6.44,10.84,.57,slate);
  box(a+3.5,3.32,452.6,.91,12.92,2.14,cement,2);
  for(let h of [1.2,3.2,5.2,7.2])box(a,h,452.47,6.34,.27,.44,iron);
  box(a,9.48,453.16,7.09,.65,3.69,cement,2);
  box(a,9.85,453.1,7.09,.18,3.83,ice);
  box(a,10.88,453.2,.11,2.09,.11,steel);
  workLight(a,10.64,452.83,.84);
  if(i<0||i>3){
   box(a,4.54,452.18,5.86,6.76,.21,iron);
   for(let r=-2;r<=2;r++)box(a+r,4.54,452.03,.14,6.72,.24,steel);
   box(a,1.21,451.91,5.74,.48,.59,steel);
   box(a,-.51,451.89,5.4,3.46,.13,0x546264,10)
  }
 }
 parapet(-40,32,9.93,452.15);
 // Corrugated machine hall with lit or cold clerestory panes. Split the
 // long fascia into narrow bays so it stays seated on the curved terrain.
 for(let i=0;i<4;i++){
  const a=4.76+i*4.51;
  box(a,5.86,454,4.52,16.4,9.78,pine);
  box(a,1.61,448.92,4.53,7.31,.55,cement,2);
  box(a,8.02,449.03,4.35,4.47,.39,iron);
  for(let j=0;j<4;j++)for(let k=0;k<3;k++){
   const shade=[2.19,.996,.378].map(n=>n*(.52+.51*Math.abs(Math.cos(7*i+j*.532+k*.697))));
   box(a+(j-1.5)*1.003,6.66+k*1.37,448.81,.91,1.26,.13,shade,9)
  }
  for(let n=0;n<13;n++)box(a-2.11+n*.35,12.05,449.04,.066,3.4,.23,steel);
  box(a-2.17,8.42,448.7,.35,11.31,.64,cement,2);
  box(a,14.21,453.68,4.53,.55,11.33,slate);
  box(a,14.57,453.68,4.53,.18,11.43,ice);
  box(a,5.49,448.25,4.53,.28,2.12,steel);
  box(a,5.65,448.22,4.53,.09,2.16,ice);
  workLight(a,5.13,447.97,.56)
 }
 parapet(2.56,20.56,5.69,447.27);sign(8,5.54,11.52,448.07,5.77,2.42);
 box(8.88,2.17,448.44,3.83,4.68,.19,oxide);
 for(let i=0;i<15;i++)box(8.88,.26+i*.28,448.31,3.86,.067,.13,iron);
 box(18.41,17.56,454,.17,6,.19,iron);lamp(18.41,20.66,454,3.46,red,true);
 for(let i=0;i<3;i++)box(18.41,16.77+i*.86,454,2.27-i*.42,.107,.114,steel);
 // The intake is a short, raised race. The bottom buckets dip below the
 // surface, with a narrow lip spilling into the lower reservoir.
 for(let t=444;t<453;t++){
  quad([x-6.61,-1.3,t],[x+6.61,-1.3,t],[x+6.61,-1.3,t+1],[x-6.61,-1.3,t+1],ice,3)
 }
 for(let j of sides)box(x+j*6.67,-1.62,448.5,.54,1.87,9.5,cement,2);
 box(x,-1.96,444,13.4,1.38,.32,steel);
 box(x,-1.84,443.8,12.77,1.13,.09,slate,10);
 // Two pairs of steel legs cradle the axle on the intake side of the dam.
 for(let j of sides){
  box(x+j*5,-1.89,s-1.72,2,2.55,2.35,cement,2);
  bar([x+j*5,-.88,s-1.72],[x,y,s-1.72],.27,slate);
  bar([x+j*5,-.88,s-1.73],[x+j*3.91,-.88,s-1.73],.11,rail);
  box(x+j*6.77,4.03,s+.7,.65,13.23,3.12,cement,2);
  box(x+j*6.77,10.71,s+.65,1.25,.35,3.53,ice);
  workLight(x+j*6.77,8.23,s-1.14);
  box(x+j*6.77,7.55,s-1.03,1.26,.26,.5,steel)
 }
 box(x,y,s-1.76,1.23,1.29,.47,slate);
 box(x,y,s-2.04,.91,.91,.13,yellow);
 // Fabricated paired rims, dark scoops and radial ironwork.
 function draw(){
  const at=(a,r,d)=>[x+Math.cos(a)*r,y+Math.sin(a)*r,s+d];
  const n=20,delta=pi*2/n;
  for(let i=0;i<n;i++){
   const a=i*delta,b=a+delta;
   for(const j of sides){
    const d=j*1.06;
    const plate=(r0,r1,c)=>quad(at(a,r0,d),at(b,r0,d),at(b,r1,d),at(a,r1,d),c);
    plate(5.13,5.6,oxide);plate(5.52,5.66,yellow);plate(4.51,4.72,steel);
    plate(1.06,1.38,yellow);plate(.18,1.06,iron);
    bar(at(a,1.24,d),at(a,5.41,d),.137,i%5?steel:yellow);
    bar(at(a,1.36,d),at(b,4.66,d),.059,iron);
    bar(at(a,4.56,d),at(a,5.55,d),.118,rail);
    bar(at(a,5.43,d),at(b,5.43,d),.071,steel)
   }
   const panel=(a0,r0,a1,r1,c)=>quad(at(a0,r0,-1.08),at(a1,r1,-1.08),at(a1,r1,1.08),at(a0,r0,1.08),c);
   panel(a,4.5,b,4.5,slate);panel(a,4.51,a-.069,5.84,steel);
   panel(a-.069,5.84,a+.032,5.87,oxide);
   bar(at(a,5.36,-1.14),at(a,5.36,1.14),.09,rail);
   bar(at(a,.67,-1.58),at(a,.67,1.27),.15,iron);
   const [u,v,t]=at(a,5.31,-1.11);box(u,v,t,.16,.16,.084,ice)
  }
 }
 return {x,y,s,draw}
}
