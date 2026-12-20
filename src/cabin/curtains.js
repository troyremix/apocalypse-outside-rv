// Lined curtains, with a narrow permanent sightline centred on the writing desk.
// Each leaf follows a common runner with a heavier, slightly delayed free hem.
const windowDrape=(()=>{
 const root=group(decor),contact=V(),trackZ=-1.671;
 root.visible=false;
 const leaves=[{s:1,start:-1.588,stack:.193,run:1.017,folds:8},{s:-1,start:2.619,stack:.258,run:1.964,folds:14}];
 let owner,installing,loaded=false,draw=0,fall=0,velocity=0,last=-1,tail=-1;
 const mix={value:0};
 function make(){
  loaded=true;
  const textile=new T.MeshStandardMaterial({color:0x8e8976,map:lin,...microSurface.get(lin),
   normalScale:new T.Vector2(.46,.46),roughness:.96,side:T.DoubleSide,vertexColors:true});
  // The stitched selvedge uses distances in the fabric, unaffected by gathering.
  textile.onBeforeCompile=sh=>{
   sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float edge=vMapUv.x/3.,hem=vMapUv.y/3.;
    float d=min(edge,hem);
    float width=clamp(fwidth(d),.00034,.009);
    float piping=1.-smoothstep(.0017,.0023+width,abs(d-.029));
    float seam=1.-smoothstep(.00075,.0014+width,min(abs(d-.039),abs(d-.005)));
    float crossThread=.5+.5*cos(max(edge,hem)*748.);
    float binding=1.-smoothstep(.04,.041+width,d);
    float border=smoothstep(.061,.064+width,hem)*(1.-smoothstep(.077,.079+width,hem));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.43,.485,.46),max(binding,border));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.366,.163)*(.73+.22*crossThread),max(piping,seam*crossThread)*.88);
   `)
  };
  const track=new T.Group();
  cyl(track,.52,2.206,trackZ,.012,4.3,bronze,.012,12,0,Q);
  for(const x of [-1.596,.52,2.636]){
   cyl(track,x,2.206,trackZ-.048,.018,.112,brass,.018,10,Q);
   box(track,x,2.206,trackZ,.058,.043,.032,bronze,.008)
  }
  batch(track);root.add(track);
  const loops=new T.InstancedMesh(new T.TorusGeometry(.019,.0031,5,15),brass,24);
  loops.instanceMatrix.setUsage(T.DynamicDrawUsage);loops.frustumCulled=false;root.add(loops);
  const pose=new T.Object3D();pose.rotation.y=Q;let ringIndex=0;
  for(const leaf of leaves){
   const {s,folds,stack,run}=leaf,n=folds*10,m=18;
   const geo=new T.PlaneGeometry(1,1,n,m),p=geo.attributes.position,uv=geo.attributes.uv;
   p.setUsage(T.DynamicDrawUsage);
   const tint=new T.BufferAttribute(new Float32Array(p.count*3),3);
   geo.setAttribute('color',tint);
   const sheet=mesh(root,geo,textile,0,0,0);sheet.frustumCulled=false;sheet.castShadow=false;
   const handle=new T.Group();
   box(handle,0,0,0,.038,.154,.013,leather,.006);
   for(const y of [-.056,.056]){
    cyl(handle,0,y,.014,.009,.024,brass,.009,14,Q);
    cyl(handle,0,y,.028,.005,.011,bronze,.005,10,Q)
   }
   cyl(handle,0,0,.028,.006,.118,brass,.006,14);
   cyl(handle,0,0,.028,.008,.074,bronze,.008,18);
   for(const y of [-.034,.034])cyl(handle,0,y,.028,.009,.005,brass,.009,14);
   batch(handle);root.add(handle);
   const first=ringIndex;ringIndex+=folds+1;
   const curves=[];
   for(let i=0;i<=n;i++){
    const u=i/n;
    curves.push({u,phase:u*folds*tau,swirl:Math.sin(12*u+s*.75),bias:.077*Math.sin(41*u+.3*s)})
   }
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const k=j*(n+1)+i;
    uv.setXY(k,(1-i/n)*(run+stack)*3.69,(1-j/m)*3.927)
   }
   leaf.update=(a,b)=>{
    const reach=stack+a*run;
    for(let i=0;i<=folds;i++){
     pose.position.set(leaf.start+s*reach*i/folds,2.198,trackZ);
     pose.updateMatrix();loops.setMatrixAt(first+i,pose.matrix)
    }
    loops.instanceMatrix.needsUpdate=true;
    for(let j=0;j<=m;j++){
     const q=j/m,drop=q*(1.52-.52*q);
     const span=stack+run*lerp(a,b,drop)+.037*q*q-.028*Math.sin(q*pi);
     for(let i=0;i<=n;i++){
      const k=j*(n+1)+i,{u,phase,swirl,bias}=curves[i];
      const fold=phase+q*(swirl*.69+bias*3.6)+q*q*.23*Math.sin(19*u);
      const bend=Math.cos(fold),edge=1-Math.pow(u,12);
      const x=leaf.start+s*(u*span+.0056*q*edge*swirl);
      const y=2.181-q*(1.326+.012*swirl)+.009*bend*(1-1.9*q)-.009*Math.sin(pi*u);
      const depth=(.029+.012*(1-a)+.004*swirl)*(.85+.15*q);
      let z=trackZ-.009+bend*depth+.006*q*Math.sin(9*u+q*5+s);
      // Fold behind the side shelf without cutting through its wood top.
      if(s<0&&x>1.18&&x<1.94&&y<1.43){
       const inset=(1-T.MathUtils.smoothstep(y,1.16,1.43))*(1-T.MathUtils.smoothstep(Math.abs(x-1.56),.29,.38));
       z=lerp(z,-1.717+.008*bend,inset)
      }
      p.setXYZ(k,x,y,z);
      const ao=(.75+.25*bend)*(.86+.14*Math.sin(q*pi))*(1+.048*swirl);
      tint.setXYZ(k,ao,ao*.986,ao*.961);
      if(j===12&&i===n)handle.position.set(x-.018*s,y,z+.005)
     }
    }
    p.needsUpdate=tint.needsUpdate=true;geo.computeVertexNormals()
   }
  }
 }
 function hit(r){
  if(!root.visible||r.direction.z>=-.13||!['walk','desk','sofa'].includes(player))return;
  const t=(trackZ-r.origin.z)/r.direction.z;
  if(t<.02||t>3.4)return;
  contact.copy(r.origin).addScaledVector(r.direction,t);
  if(contact.y<.84||contact.y>2.191)return;
  const y=T.MathUtils.smoothstep(2.18-contact.y,0,1.28);
  for(const leaf of leaves){
   const u=(contact.x-leaf.start)*leaf.s,edge=leaf.stack+leaf.run*lerp(draw,fall,y);
   if(u<0||u>edge+.028)continue;
   if(u<edge-(touch?.132:.093))return {kind:'curtainBody',t,name:'切换听雨帘'};
   return {kind:'curtainHem',t,name:'拖动帘边 · 轻点开合',leaf,x:contact.x}
  }
 }
 function start(e){
  if(!root.visible||hiddenUI())return;
  const item=pick(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
  if(item?.kind==='curtainHem')return {...item,owner:S,base:draw,amount:draw}
 }
 function pull(grip,e){
  ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam);
  const r=ray.ray;if(r.direction.z>-.07)return;
  const dx=r.origin.x+(trackZ-r.origin.z)*r.direction.x/r.direction.z-grip.x;
  grip.amount=clamp(grip.base+grip.leaf.s*dx/grip.leaf.run,0,1);
  if(!grip.sounding&&Math.abs(grip.amount-grip.base)>.025){grip.sounding=true;cue('clothTrack')}
 }
 function cycle(){
  if(S.drape===undefined){showBook('home');return}
  roadAction('drawDrape',S.drape<40?74:S.drape<90?100:0)
 }
 function step(_t,dt){
  const was=root.visible;
  root.visible=S.drape!==undefined&&!paneTrial&&!tour.active&&!flight.active&&!S.travel&&!$('pc').open&&!benchmark.active;
  if(!root.visible){mix.value=0;owner=null;return}
  if(!loaded)make();
  const grip=drag?.hem;
  const target=grip?.owner===S?grip.amount:S.drape/100;
  if(owner!==S){
   owner=S;draw=fall=installing===S?0:target;velocity=0;last=tail=-1;
   if(installing===S)cue('clothTrack');
   installing=null
  }
  draw=lerp(draw,target,1-Math.exp(-dt*(grip?44:5.62)));
  if(Math.abs(draw-target)<.0005)draw=target;
  const steps=Math.ceil(dt*90)||1;
  for(let i=0;i<steps;i++){
   const h=dt/steps;
   velocity+=((draw-fall)*158-velocity*18)*h;
   fall=clamp(fall+h*velocity,0,1)
  }
  if(Math.abs(draw-fall)<.0004&&Math.abs(velocity)<.006){fall=draw;velocity=0}
  mix.value=.37*draw+.63*fall;
  if(was&&draw===last&&fall===tail)return;
  for(const leaf of leaves)leaf.update(draw,fall);
  last=draw;tail=fall
 }
 animators.push(step);
 return {hit,start,pull,cycle,mix,install(){installing=S}}
})();
