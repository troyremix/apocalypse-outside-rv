// Personal fold of the purchased duvet. The foot stays put. A shallow
// moving crest travels down the stitched lanes as the fold comes up.
const bedTuck=(()=>{
 let owner=null,model,cloth,quilt,profile,cover=false,amount=0,last=-1,style=-1,glance=null,pressed=false;
 const button=$('nightTuck'),W=96,H=84;
 function make(){
  const weave=canvasMap(512,512,(c,w,h)=>{
   c.fillStyle='#f4f1e8';c.fillRect(0,0,w,h);
   for(let i=0;i<512;i+=2){
    c.fillStyle=i%4?'#e8e0d365':'#faf8ef85';c.fillRect(0,i,w,1);c.fillRect(i,0,1,h)
   }
   const tile=document.createElement('canvas');tile.width=tile.height=64;
   const ctx=tile.getContext('2d');
   for(let y=2;y<64;y+=4)for(let x=y%8;x<64;x+=8){
    ctx.fillStyle='rgba(113,88,61,'+(.03+.16*Math.sin(8*x+y)**2)+')';ctx.fillRect(x,y,3,2)
   }
   c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,w,h);
   // Tone the edges in the weave itself to reuse the cabin fabric shader.
   const shade=c.createLinearGradient(0,0,0,h);
   for(const [stop,a] of [[0,.11],[.026,.059],[.16,.018],[.5,0],[.86,.015],[.98,.062],[1,.12]])shade.addColorStop(stop,'rgba(48,33,29,'+a+')');
   for(const s of [-1,1]){
    c.save();if(s<0){c.translate(w,0);c.rotate(Q)}
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    c.strokeStyle='#59473344';c.lineWidth=3;c.beginPath();c.moveTo(0,1);c.lineTo(w,1);c.stroke();
    for(const y of [7,505])for(let x=1;x<w;x+=13){
     c.fillStyle='#6350377d';c.fillRect(x,y,8,2);
     c.fillStyle='#fffbefde';c.fillRect(x,y+1,7,1.45)
    }
    c.restore()
   }
  });
  weave.wrapS=weave.wrapT=T.RepeatWrapping;
  cloth=tex(0xffffff,lin,.96,.0036).clone();cloth.map=weave;cloth.side=T.DoubleSide;
  quilt=new T.PlaneGeometry(1,1,W,H);
  const uv=quilt.attributes.uv,smooth=T.MathUtils.smoothstep;
  // Cut the fixed pattern once. Only the advancing crest, drop over the
  // cuff and compression under the bookrest change during a pull.
  profile=new Float32Array((W+1)*(H+1)*6);
  for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){
   const u=i/W,v=j/H,d=u-.418;
   const rise=Math.exp(-13*d*d)*(.136-.079*v);
   const crest=.049*Math.exp(-340*(v-.054)**2);
   const seam=Math.pow(Math.abs(Math.sin(6*pi*u)*Math.sin(7*pi*v)),.49);
   const sag=Math.pow(Math.abs(2*u-1),7);
   const pleat=.014*Math.cos(28*u+3*v)+.005*Math.sin(61*u-v*10)+.008*Math.cos(17*v-u*7);
   const x=3.508+(1-v)*.378-.118*sag+.016*Math.sin(20*u+2*v);
   const z=-1.686+1.164*u+.011*Math.cos(12*v+u*11);
   const sink=.118*smooth(Math.abs(2*u-1),.84,1)+.09*smooth(v,.82,1);
   const k=j*(W+1)+i,b=k*6;
   uv.setXY(k,u*6,v*7);
   profile[b]=x;profile[b+1]=z;profile[b+2]=.853-sink;
   profile[b+3]=.027+.008*seam;
   profile[b+4]=rise+.029*seam+pleat+crest;profile[b+5]=.054*sag
  }
  quilt.boundingSphere=new T.Sphere(V(4.18,.91,-1.104),1.22);
  quilt.attributes.position.setUsage(T.DynamicDrawUsage);
  quilt.attributes.normal.setUsage(T.DynamicDrawUsage);
  model=mesh(scene,quilt,cloth,0,0,0);model.visible=false;model.castShadow=false;
  renderer.initTexture(weave)
 }
 function lift(a){
  const p=quilt.attributes.position,smooth=T.MathUtils.smoothstep;
  const softness=.72+.28*a,amplitude=.08*Math.sin(pi*a);
  let k=0;
  for(let j=0;j<=H;j++){
   const v=j/H,delta=(1-v)*a*1.038,wave=amplitude*Math.exp(-30*(v-1+a)**2);
   for(let i=0;i<=W;i++,k++){
    const b=k*6,x=profile[b]+delta,z=profile[b+1];
    const base=profile[b+2]+.037*smooth(x,4.535,4.649);
    const y=base+Math.max(profile[b+3],(profile[b+4]+wave)*softness-profile[b+5]);
    p.setXYZ(k,x,pressed?bedBook.compress(x,y,z):y,z)
   }
  }
  p.needsUpdate=true;quilt.computeVertexNormals()
 }
 function hud(){
  button.textContent=cover?'掀开冬被':'盖冬被';
  button.setAttribute('aria-pressed',String(cover))
 }
 function toggle(){
  if(player!=='bed'||rigPreview||inMotion||terminal||S.travel)return;
  if(!has('quilt')){msg('在卧室添置雪绒冬被后，就可以拉过来盖好。');return}
  owner=S;cover=!cover;hud();
  if(cover){
   // A short glance down from the headboard. Any manual look takes over.
   glance={yaw,pitch,fromYaw:yaw,fromPitch:pitch,t:0}
  }else glance=null;
  cue('bedCloth')
 }
 animators.push((time,dt)=>{
  if(owner&&(owner!==S||player!=='bed'||rigPreview||S.travel||!has('quilt'))){
   owner=glance=null;cover=false;amount=0;hud()
  }
  if(!model&&player==='bed'&&has('quilt'))make();
  if(!amount&&!cover){if(model)model.visible=false;return}
  model.visible=true;
  const reduced=$('steady').checked;
  if(glance){
   if(terminal||inMotion||yaw!==glance.yaw||pitch!==glance.pitch)glance=null;
   else{
    const t=glance.t=reduced?1:Math.min(1,glance.t+dt*1.49),f=t*t*(3-2*t);
    glance.yaw=yaw=lerp(glance.fromYaw,1.04,f);
    glance.pitch=pitch=lerp(glance.fromPitch,-.37,f);
    if(t>=1)glance=null
   }
  }
  const next=activeRig()?.fabric>=0?activeRig().fabric:S.style;
  if(style!==next){style=next;cloth.color.setHex([0xba8769,0x859bac,0x82967f][style])}
  amount=reduced?Number(cover):clamp(amount+(cover?dt:-dt)*1.22,0,1);
  if(amount!==last||pressed!==bedBook.active){last=amount;pressed=bedBook.active;lift(amount*amount*(3-2*amount))}
  if(!amount)model.visible=false
 });
 return {toggle}
})();
