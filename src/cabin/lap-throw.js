// Wool throw for the passenger's lap. The cloth follows the thighs, rolls
// over both knees and then falls vertically inside the two leather arms.
const lapThrow=(()=>{
 const swatches=[],bindings=[0x623e2d,0x465862,0xb29b7d];
 let root,sheet,edge,style=-1,settled=0;
 function weave(id){
  if(swatches[id])return swatches[id];
  // Warp and weft are dyed independently. Keep their slubs independent of
  // the journey seed, even if the player switches fabrics many times.
  const colors=[
   [[161,102,70],[92,60,50],[187,151,107],[217,191,150]],
   [[121,147,158],[64,84,100],[171,182,177],[214,210,190]],
   [[218,204,177],[169,146,120],[200,180,150],[240,227,199]]
  ][id];
  return swatches[id]=canvasMap(768,768,(ctx,w,h)=>{
   let seed=9173;
   const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
   const dye=(i,across)=>{
    const k=(i+31)%174;
    if(!id)return k<8||k>166?2:k<43||k>131?1:k<47||k>127||Math.abs(k-86)<2?3:0;
    if(across)return 0;
    const d=Math.abs(i-197);
    return d<4?3:d<17?1:d<22?2:Math.abs(d-35)<2?1:Math.abs(d-51)<4?3:0
   };
   const image=ctx.createImageData(w,h),px=image.data;
   const warp=Array.from({length:w},(_,i)=>colors[dye(i,true)]);
   const slub=Array.from({length:w},()=>noise()*19);
   for(let y=0;y<h;y++){
    const thread=colors[dye(y,false)],tint=noise()*16;
    for(let x=0;x<w;x++){
     // Reverse the twill every 13 mm on the blue and oatmeal cloths.
     const diagonal=id&&(x&16)?y-x:y+x;
     const over=(diagonal&7)<4,weight=over?.74:.26;
     const shade=noise()*34+(over?slub[x]:tint)+((diagonal&3)===0?-13:4);
     const p=4*(x+w*y);
     for(let k=0;k<3;k++)px[p+k]=lerp(thread[k],warp[x][k],weight)+shade;
     px[p+3]=255
    }
   }
   ctx.putImageData(image,0,0);
   ctx.lineWidth=20;ctx.strokeStyle=['#553523d0','#354955d0','#bda587dc'][id];ctx.strokeRect(0,0,w,h);
   ctx.lineWidth=1.5;ctx.setLineDash([5,3]);ctx.strokeStyle='#f1ddb6bf';ctx.strokeRect(7,7,w-14,h-14)
  })
 }
 function build(id){
  root=group(decor,-3.838,0,-.804);
  const fabric=new T.MeshStandardMaterial({
   map:weave(id),roughness:.98,vertexColors:true,side:T.DoubleSide,
   normalMap:microSurface.get(lin).normalMap,normalScale:new T.Vector2(.42,.42)
  });
  const geo=new T.PlaneGeometry(1,1,100,88),{position:p,uv}=geo.attributes;
  const tint=new T.BufferAttribute(new Float32Array(p.count*3),3);
  const bell=n=>Math.exp(-n*n);
  for(let i=0;i<p.count;i++){
   const u=uv.getX(i),v=uv.getY(i),a=u*2-1;
   const side=Math.abs(a)*.37,along=v*.815;
   const roll=clamp((side-.212)/.066,0,Q),turn=clamp((along-.531)/.104,0,Q);
   const crest=bell((a-.348)/.277)+.93*bell((a+.303)/.272);
   const knee=bell((v-.62+.03*a)/.245);
   const slack=1-crest*knee*.77;
   const fold=a+.047*Math.sin(7*v+3*a)+.039*Math.sin(11*a+4*v);
   const ripple=slack*(.013*Math.cos(17*fold+6*v)+.008*Math.sin(30*fold-7*v)
    +.005*Math.cos(48*fold+9*v)+.003*Math.sin(83*fold+13*v));
   const pinch=(v-.414-.115*a-.032*Math.cos(5*a));
   const lap=.802+.027*v+crest*(.039+.039*knee)-.028*bell(a/.16)
    +slack*(.022*bell(pinch/.04)-.01*bell((pinch-.052)/.038));
   const y=lap-.066*(1-Math.cos(roll))-.104*(1-Math.cos(turn))
    -Math.max(0,side-.212-Q*.066)-Math.max(0,along-.531-Q*.104)
    +ripple*Math.cos(turn)*Math.cos(roll);
   const x=-Math.min(.531,along)-(.104+ripple*.48)*Math.sin(turn)+.008*Math.sin(6*a+v*3);
   const z=-Math.sign(a)*(Math.min(.212,side)+(.066+.27*ripple)*Math.sin(roll))+.006*Math.sin(8*v+3*a);
   p.setXYZ(i,x,y,z);
   const occlusion=(.98-.26*bell(a/.16)-.35*Math.sin(roll)-.13*Math.sin(turn)+ripple*5);
   tint.setXYZ(i,occlusion,occlusion,occlusion)
  }
  geo.setAttribute('color',tint);geo.computeVertexNormals();geo.computeBoundingBox();
  sheet=mesh(root,geo,fabric,0,0,0);
  // Bind all four edges on the very same vertices as the cloth, so the
  // welt follows the pleats without gaps when the blanket settles.
  const path=[];
  for(let i=0;i<100;i++)path.push(i);
  for(let i=0;i<88;i++)path.push(100+101*i);
  for(let i=100;i>0;i--)path.push(88*101+i);
  for(let i=88;i>0;i--)path.push(101*i);
  const seam=new T.CatmullRomCurve3(path.map(i=>V().fromBufferAttribute(p,i)),true);
  edge=mesh(root,new T.TubeGeometry(seam,path.length,.0037,6,true),new T.MeshStandardMaterial({roughness:.95}),0,0,0);
  sheet.castShadow=edge.castShadow=false;
  root.visible=false
 }
 function update(show,id,dt){
  if(!show){if(root?.visible)root.visible=false;return}
  if(!root)build(id);
  if(style!==id){
   style=id;sheet.material.map=weave(id);edge.material.color.setHex(bindings[id])
  }
  if(!root.visible){root.visible=true;settled=0}
  if(settled>=1)return;
  settled=$('steady').checked?1:Math.min(1,settled+dt/.74);
  const lift=T.MathUtils.smoothstep(settled,0,.84);
  root.position.y=-.055*(1-lift)+.015*Math.sin(pi*settled);
  root.scale.x=.87+.13*lift
 }
 const area=new T.Box3(),point=V();
 function hit(ray){
  if(!root?.visible||!S.warmSeat||settled<1||living.busy)return null;
  area.copy(sheet.geometry.boundingBox).applyMatrix4(root.matrixWorld);
  if(!ray.intersectBox(area,point))return null;
  return {kind:'seatStyle',name:'换成'+throwNames[(style+1)%throwNames.length]+'羊毛毯',t:point.distanceTo(ray.origin)}
 }
 return {update,hit,weave}
})();
