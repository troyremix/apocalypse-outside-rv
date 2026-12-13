// The dial, foot, heating surface and mug share the coaster's centre.
// The optional base is independent of the base-game hotel milestone.
const warmBase=(()=>{
 const mount=group(decor),shell=new T.Group(),dial=group(mount,.116,.012,.072);
 const housing=mat(0x274137,{roughness:.298,metalness:.42});
 const plate=mat(0x353234,{metalness:.648,roughness:.316});
 const enamel=mat(0x4f5045,{roughness:.224,metalness:.42});
 const bulb=basic(0xffb55d),pilot=basic(0xe19850);
 lathe(shell,0,0,0,[[.001,.008],[.089,.008],[.107,.011],[.111,.014],[.111,.031],[.106,.038],[.098,.042],[.073,.042],[.072,.036],[0,.036]],housing,72);
 for(const [y,r] of [[.012,.11],[.031,.11],[.041,.097],[.042,.076]])goldBand(shell,0,y,0,r,.00164,brass);
 cyl(shell,0,.039,0,.073,.007,plate,.073,55);
 goldBand(shell,0,.043,0,.07,.00165,bulb);
 for(let i=0;i<64;i++){
  const a=i*tau/64;
  const sin=Math.sin(a),cos=Math.cos(a);
  if(a<.79||a>1.39)box(shell,sin*.111,.022,cos*.111,.0063,.0086,.002,iron,.0008).rotation.y=a;
  if(i%8===0)cyl(shell,.086*sin,.042,.086*cos,.0028,.0022,bronze,.0027,8)
 }
 box(shell,.094,.019,.061,.074,.028,.064,housing,.008).rotation.y=-.55;
 cyl(shell,.116,.033,.072,.025,.004,iron,.026,26);
 const cap=new T.Group();
 cyl(cap,0,.03,0,.021,.019,brass,.02,32);
 cyl(cap,0,.041,0,.016,.004,enamel,.016,24);
 for(let i=0;i<28;i++)cyl(cap,.0206*Math.sin(i*tau/28),.03,.0206*Math.cos(i*tau/28),.00084,.014,bronze,.00084,5);
 box(cap,0,.043,.01,.0022,.0011,.015,pilot);
 cyl(shell,.079,.040,.087,.0044,.004,pilot,.0044,13);
 for(let j=-1;j<=1;j++)box(shell,j*.025,.022,.111,.013,.005,.0026,bulb,.0007).rotation.y=j*.192;
 batch(shell);mount.add(shell);batch(cap);dial.add(cap);
 mount.position.set(cupX,top,cupZ);mount.visible=false;
 const halo=surface(vfx,cupX,top+.0011,cupZ,.391,.337,
   basic(0xe07821,{map:steamTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),0,-Q);
 halo.renderOrder=3;halo.visible=false;
 const knob=new T.Box3(V(cupX+.084,top+.01,cupZ+.037),V(cupX+.151,top+.076,cupZ+.113));
 if(touch)knob.expandByScalar(.014);
 const contact=V();
 let who=null,turn=0;
 function hit(r){
  if(!S.cupHeat||S.travel||!['desk','walk'].includes(player)||!r.intersectBox(knob,contact))return null;
  const d=contact.distanceTo(r.origin);if(d>1.94)return null;
  return {kind:'warmToggle',name:S.cupHeat===2?'关闭暖杯座':'开启暖杯座',t:d}
 }
 animators.push((t,dt)=>{
  const on=S.cupHeat===2;
  if(who!==S){who=S;turn=on?1:0;brassHeat.value=turn}
  if(mount.visible!==!!S.cupHeat)renderer.shadowMap.needsUpdate=true;
  mount.visible=!!S.cupHeat;
  if(!mount.visible){brassHeat.value=0;turn=0;halo.visible=false;return}
  turn=lerp(turn,on?1:0,1-Math.exp(-dt*16.2));
  dial.rotation.y=-.98+turn*2.07;
  brassHeat.value=lerp(brassHeat.value,on?1:0,1-Math.exp(-dt*(on?.55:.311)));
  const q=brassHeat.value;
  pilot.color.setRGB(.19+turn*3.73,.074+turn*1.59,.012+turn*.29);
  bulb.color.setRGB(.093+q*2.285,.046+q*.803,.011+q*.124);
  halo.visible=q>.01;halo.material.opacity=q*.517
 });
 return {hit}
})();
