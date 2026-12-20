// One fixed window on the annex. The room lamp, mullions and kettle stay
// in their original places. The only clock here is the existing day cycle.
const kitchenAim=V();
function kitchenRoutine(house,room){
 const {lit,x,y}=room;
 const sill=group(house,x,y,.51);
 sill.getWorldPosition(kitchenAim);
 const sheet=canvasMap(192,256,(c,w,h)=>{
  c.fillStyle='#cbb797';c.fillRect(0,0,w,h);
  for(const a of [24,32,207,224]){
   c.fillStyle='#803f32';c.fillRect(0,a,w,a===207?11:3)
  }
  for(let j=0;j<h;j+=3){c.fillStyle='#49281725';c.fillRect(0,j,w,1)}
  for(let i=0;i<w;i++){
   const shade=Math.sin(.118*i)+.43*Math.sin(.263*i);
   c.fillStyle='rgba(59,35,21,'+(.19+.13*shade)+')';c.fillRect(i,0,1,h)
  }
 });
 const fabric=new T.PlaneGeometry(.46,.62,16,16);
 const teaTowel=mesh(sill,fabric,mat(0xffffff,{map:sheet,roughness:1,side:T.DoubleSide}),-.286,-.178,.068);
 const hem=fabric.attributes.position,origin=hem.array.slice();
 const line=group(sill);
 rod(line,[-.608,.15,.044],[.607,.15,.044],.009,0x483933,7);
 for(const dx of [-.476,-.089])box(line,dx,.143,.073,.034,.082,.042,0x976135,.005);
 // Backlight scatters through the plume. Its source is the spout in the
 // 192 x 224 room atlas, just left of the vertical window bar.
 const original=lit.map;
 let layer=null,stamp='',next=0;
 function steam(t,cold){
  layer??=canvasMap(192,224,()=>{});
  const c=layer.image.getContext('2d');
  c.drawImage(original.image,0,0);
  // A drawn linen half-curtain separates the pale steam from the lamp.
  for(let x=0;x<94;x++){
   const fold=.49+.135*Math.sin(.28*x)+.06*Math.cos(.61*x);
   c.fillStyle='rgba(31,29,32,'+fold+')';c.fillRect(x,0,1,157+4*Math.cos(x*.08))
  }
  c.fillStyle='#262424';c.beginPath();c.moveTo(110,189);c.lineTo(74,162);
  c.lineTo(81,161);c.lineTo(110,173);c.fill();
  for(let i=0;i<28;i++){
   const u=(t*.46+i/28)%1;
   const a=78-42*u+Math.sin(u*12-t*3)*11*u+4*Math.sin(u*8+t*2)*Math.sin(pi*u);
   const b=162-105*u,r=3.8+u*(12+5*Math.sin(t*2+i*.22));
   const cloud=c.createRadialGradient(a,b,0,a,b,r);
   cloud.addColorStop(0,'rgba(255,249,222,'+(.49*(1-u))+')');cloud.addColorStop(1,'rgba(255,249,222,0)');
   c.fillStyle=cloud;c.fillRect(a-r,b-r,2*r,2*r)
  }
  if(cold){
   for(const [u,v,r] of [[183,213,103],[7,215,65],[184,30,65]]){
    const mist=c.createRadialGradient(u,v,0,u,v,r);
    mist.addColorStop(0,'#c9d7debe');mist.addColorStop(.53,'#dce4ea55');mist.addColorStop(1,'#dce4ea00');
    c.fillStyle=mist;c.fillRect(0,0,192,224)
   }
   for(let i=0;i<57;i++){
    const u=190-65*Math.abs(Math.sin(i*732.33)),v=218-62*Math.abs(Math.cos(i*572.61));
    c.fillStyle='#ffffff6d';c.fillRect(u,v,.9,1+i%4);
    c.fillStyle='#26170755';c.fillRect(u+1,v,.9,1+i%3)
   }
  }
  layer.needsUpdate=true;lit.map=layer
 }
 return (t,powered)=>{
  const hour=S.sunRun?S.sunMin/60:S.hour;
  sill.visible=powered&&hour>=12&&hour<18;
  if(sill.visible){
   for(let i=0;i<hem.count;i++){
    const x=origin[i*3],v=.5-origin[i*3+1]/.62;
    const wave=Math.sin(4.2*t-5*v+3*x)+.31*Math.sin(8*t-4*x);
    hem.setXYZ(i,x+v*.019*wave,origin[i*3+1]+.018*v*v*Math.sin(21*x-2*t),.013*Math.sin(49*x+v)+v*v*(.115+.077*wave))
   }
   hem.needsUpdate=true;fabric.computeVertexNormals()
  }
  const night=powered&&(hour>=18||hour<5),cold=!S.wet;
  if(!night){lit.map=original;stamp='';return}
  const tag=cold?'snow':'rain';
  if(t>=next||tag!==stamp){
   stamp=tag;next=t+(cam.fov<24?.08:.24);steam(t,cold)
  }
 }
}
