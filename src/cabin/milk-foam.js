// Finished foam for the machine and desk. UV (0.5, 0.5) is the centre
// of the cup. Texture generation must not advance the journey's RNG.
const milkFoam=(()=>{
 const maps=new Map();
 function paint(target,base,milk){
  const work=document.createElement('canvas');
  work.width=work.height=512;
  const c=work.getContext('2d',{willReadFrequently:true});
  const tea=base===3,k=milk/50-1,cream='#fff3d9';
  let seed=7714+base*381+milk;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tau=Math.PI*2;
  const colors=tea?[
   ['#a1a865','#717849','#d3cc8a'],['#b6bb7a','#838751','#dad8ad'],['#c9c990','#a4a76b','#e7dfb7']
  ]:[
   ['#9b5128','#723619','#d19357'],['#b56b37','#8a4421','#db9b61'],['#c98550','#a26135','#e7ba82']
  ];
  const [body,dark,edge]=colors[k];
  c.save();c.translate(256,256);
  const bed=c.createRadialGradient(-28,13,58,0,0,257);
  bed.addColorStop(0,body);bed.addColorStop(.77,dark);bed.addColorStop(.97,edge);bed.addColorStop(1,dark);
  c.fillStyle=bed;c.fillRect(-256,-256,512,512);
  // Narrow ribbons of crema follow the wake of the pour.
  for(let i=0;i<145;i++){
   const a=rand()*tau,r=45+rand()*183;
   c.beginPath();
   c.ellipse(12*Math.sin(i),-8+10*Math.cos(i),r,.94*r+.04*r*Math.sin(i),a,0,.56+rand()*4);
   c.lineWidth=.6+12*rand()**3;c.strokeStyle=[edge+'52',cream+'19',dark+'4a'][i%3];c.stroke()
  }
  if(tea){
   // Broad folds of milk foam curl back into the darker tea.
   c.save();c.translate(-8,-9);
   for(let j=0;j<2;j++){
    c.rotate(2.8);
    for(let i=-20;i<20;i++){
     const z=i*3+rand()*8;
     c.beginPath();c.moveTo(-12+z*.26,13+z*.5);
     c.bezierCurveTo(135+z*1.7,-5+z,.74*z,-154,-128+z,-81);
     c.bezierCurveTo(-225+z*.45,18,-144+z,195+z*.83,122,126);
     c.lineWidth=rand()*14+.9;
     c.strokeStyle=i%5?cream+'47':dark+'46';c.stroke()
    }
   }
   c.restore()
  }else{
   c.save();c.translate(0,-13);c.rotate(-.17);
   const s=.88+.095*k;c.scale(s,s);
   // Each pool displaces the previous one into two tapered lobes.
   for(const [w,y,h,b] of [[191,166,253,6],[172,145,214,8],[151,123,180,11],[121,91,143,22],[85,40,106,31]]){
    c.beginPath();c.moveTo(0,y);
    c.bezierCurveTo(-w*.74,y-7,-w*1.17,y-h*.95,-w*.83,y-h);
    c.bezierCurveTo(-w*.72,y-h-9,-w*.78,y-b-43,0,y-b);
    c.bezierCurveTo(w*.79,y-b-36,w*.69,y-h-12,w*.83,y-h-4);
    c.bezierCurveTo(w*1.14,y-h*.97,w*.74,y-18,0,y);
    c.lineWidth=w>125?10:7;c.strokeStyle=body+'de';c.stroke();
    c.lineWidth=2;c.strokeStyle='#ffe8c675';c.stroke();c.fillStyle=w>125?'#ffeac6fa':cream;c.fill()
   }
   c.beginPath();c.moveTo(0,-28);
   c.bezierCurveTo(-109,-57,-64,-162,-1,-105);
   c.bezierCurveTo(54,-164,107,-72,0,-28);
   c.fill();c.lineWidth=4;c.strokeStyle=cream+'88';c.stroke();
   c.beginPath();c.moveTo(-3,-83);c.bezierCurveTo(-4,-14,-6,165,3,184);
   c.bezierCurveTo(3,117,3,19,5,-72);c.fill();
   c.restore()
  }
  c.restore();
  // Displace the thin boundaries with several scales of eddies. Fading
  // the displacement at the rim keeps the meniscus fixed to the wall.
  const src=c.getImageData(0,0,512,512),dst=c.createImageData(512,512);
  const a=src.data,out=dst.data;
  const nodes=new Float32Array(65*65*2);
  for(let y=0;y<=512;y+=8)for(let x=0;x<=512;x+=8){
   const u=x-256,v=y-256,d=(u*u+v*v)/65536,id=(x+y*65)/4;
   const r=Math.min(1,Math.max(0,(1-d)*4.8)),angle=tea?2.32*r*(1-d)**2:0;
   const dx=4.6*Math.sin(.041*y+.018*x)+2*Math.cos(.093*y-.046*x)+1.19*rand();
   const dy=3.3*Math.cos(.036*x-.028*y)+1.44*Math.sin(.069*x+.09*y)+1.35*rand();
   const offset=(u-.17*(v+19))/21;
   const drag=tea?0:26*Math.max(0,Math.min(1,(v+161)/137))/(1+offset*offset);
   nodes[id]=u*(Math.cos(angle)-1)-v*Math.sin(angle)+r*dx*(tea?2.7:1);
   nodes[id+1]=u*Math.sin(angle)+v*(Math.cos(angle)-1)+r*(dy*(tea?2.7:1)-drag)
  }
  for(let y=0;y<512;y++)for(let x=0;x<512;x+=8){
   const g=(y%8)*.125,m=((x>>3)+(y>>3)*65)*2;
   let dx=nodes[m]*(1-g)+nodes[m+130]*g,dy=nodes[m+1]*(1-g)+nodes[m+131]*g;
   const ix=(nodes[m+2]*(1-g)+nodes[m+132]*g-dx)*.125,iy=(nodes[m+3]*(1-g)+nodes[m+133]*g-dy)*.125;
   for(let i=x;i<x+8;i++,dx+=ix,dy+=iy){
    const id=(i+512*y)*4;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const sx=Math.min(511,Math.max(0,i+dx+((seed>>>8)&255)/256));
    const sy=Math.min(511,Math.max(0,y+dy+((seed>>>16)&255)/256));
    const j=((sx|0)+512*(sy|0))*4,grit=(seed>>>28)-7;
    out[id]=a[j]+grit;out[id+1]=a[j+1]+grit;out[id+2]=a[j+2]+grit;out[id+3]=255
   }
  }
  c.putImageData(dst,0,0);
  const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
  c.save();c.translate(256,256);
  if(tea){
   for(let i=0;i<980;i++){
    const a=rand()*1.67-1.31,r=169+42*(rand()+rand()+rand()-1.5);
    dot(r*Math.cos(a),r*Math.sin(a),.38+1.96*rand()**3,i%4?'#51602aa8':'#63733472')
   }
  }
  for(let i=0;i<880;i++){
   const a=rand()*tau,d=252-42*rand()**3,s=.45+rand()**5*4.6;
   const x=d*Math.cos(a),y=d*Math.sin(a);
   dot(x,y,s+.57,cream+'87');dot(x,y,s,dark+'b0');dot(x-s*.23,y-s*.36,s*.37,cream+'d5')
  }
  c.restore();
  target.drawImage(work,0,0)
 }
 function map(base,milk){
  const key=base*1000+milk;
  if(!maps.has(key))maps.set(key,canvasMap(512,512,c=>paint(c,base,milk)));
  return maps.get(key)
 }
 return {map}
})();
