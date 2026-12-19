// The second porcelain cup lives on the machine's slide. Reuse the desk
// glaze and vapour shader, with independent liquid level, heat and lighting.
const cafeCounter=(()=>{
 const cup=group(coffeeSlide,0,.046,.127);
 for(const part of drinkCup.children)if(part!==brew)cup.add(part.clone());
 const mixture={value:1},clockTime={value:0},baseTint={value:new T.Color()};
 const topMat=new T.MeshPhysicalMaterial({map:brewMaps[0],roughness:.31,ior:1.36,specularIntensity:.29});
 topMat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{foamMix:mixture,pourClock:clockTime,baseTint});
  s.fragmentShader='uniform float foamMix,pourClock;uniform vec3 baseTint;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 p=vMapUv-.5;
   float r=length(p),a=atan(p.y,p.x);
   float f=foamMix+(1.-foamMix)*.067*sin(a*4.-r*27.+pourClock*3.1);
   float coverage=1.-smoothstep(f*.8-.215,f*.8+.055,r);
   vec3 crema=texture2D(map,vMapUv).rgb;
   float wake=cos(72.*r-18.*pourClock+sin(3.*a));
   vec3 extract=baseTint*(1.+.085*wake+.16*sin(54.*r+sin(a*4.+pourClock)))+
                vec3(.19,.09,.028)*smoothstep(.39,.50,r);
   diffuseColor.rgb*=mix(extract,crema,clamp(coverage*min(foamMix*3.,1.),0.,1.));
  `)
 };
 const foam=mesh(cup,new T.CircleGeometry(1,80),topMat,0,.124,0,-Q);foam.castShadow=false;
 const vapour=plume.clone();vapour.material=vapourMat.clone();
 const heat={value:0};
 vapour.material.uniforms={...vapourMat.uniforms,heat};
 vfx.add(vapour);
 // The falling jet narrows as gravity accelerates it. The stream front
 // reaches the surface before the first concentric ripples appear.
 const coffee=mat(0x68331a,{roughness:.19}),teaBase=mat(0x8c813b,{roughness:.24}),milk=mat(0xf5e8c9,{roughness:.34});
 const jet=mesh(decor,new T.CylinderGeometry(.68,1,1,16,1,true),coffee,0,0,0);
 const bead=ball(decor,0,0,0,1,1,1,coffee,14);
 const waveMat=basic(0xffe9bb,{transparent:true,opacity:.26,depthWrite:false});
 const waves=[0,1,2].map(()=>ring(cup,0,0,0,1,.021,waveMat.clone(),Q,0,tau,52));
 const lampOrigin=counterLamp.position.clone();
 const aim=V(),lens=V();
 let previous='',wasOpen=false;
 function led(status,sub){
  if(previous===status+sub)return;
  previous=status+sub;
  const c=bar.image.getContext('2d');c.fillStyle='#141b18';c.fillRect(0,0,456,188);
  c.fillStyle='#f1d6a0';c.textAlign='center';c.font='bold 68px Georgia, SimSun';
  c.fillText(status,228,98,433);c.font='bold 31px monospace';c.fillText(sub,228,150,437);
  bar.needsUpdate=true
 }
 function view(opened,base,milkMl,t){
  const running=t>=0,loaded=S.blend&&S.blend.sips<4;
  const special=loaded&&(opened||!S.blend.served);
  const regular=!opened&&S.blend?.served&&S.sips<4;
  const smooth=T.MathUtils.smoothstep;
  const pull=opened&&special?(running?smooth(t,3.32,4.32):1):0;
  const total=200,split=.5+2.7*(1-milkMl/total);
  const first=smooth(t,.5,split),second=smooth(t,split+.075,3.28);
  const fraction=running?((total-milkMl)*first+milkMl*second)/total:special?1-S.blend.sips/4:regular?1-S.sips/4:0;
  const height=.027+.098*fraction;
  coffeeSlide.position.z=1.42-.12*pull;
  topMat.map=special?milkFoam.map(S.blend.base,S.blend.milk):brewMaps[S.drink==='咖啡'?1:0];
  baseTint.value.setHex(base===5?0x683617:0x90834b);
  clockTime.value=t;mixture.value=running?smooth(second,.02,1):1;
  foam.visible=fraction>.003;
  foam.position.y=height;
  foam.scale.setScalar(.051+.007*smooth(height,.028,.131));
  vapour.visible=foam.visible;
  if(vapour.visible){
   cup.localToWorld(vapour.position.set(0,.134,0));
   heat.value=opened?1.05*smooth(fraction,0,.31):.61
  }
  const white=t>split,age=white?t-split-.02:t-.405,remaining=white?3.26-t:split-t;
  const flowing=running&&age>0&&remaining>0;
  jet.visible=bead.visible=flowing;
  if(flowing){
   const y=white?1.156:1.162,x=white?-.208:-.182;
   const depth=y-(.985+height),radius=(white?.0048:.0036)*(.93+.07*Math.sin(t*47))*smooth(remaining,0,.094);
   const fall=depth*Math.min(1,(age/.102)**2);
   jet.scale.set(radius,fall,radius);jet.position.set(x,y-fall/2,1.293);
   bead.scale.set(radius*1.45,radius*1.84,radius*1.45);bead.position.set(x,y-fall,1.293);
   jet.material=bead.material=white?milk:base===5?coffee:teaBase
  }
  for(const [i,w] of waves.entries()){
   w.visible=flowing&&age>.095&&foam.visible;
   if(w.visible){
    const u=(age*3+i/3)%1;
    w.position.set(white?.026:0,height+.0005,0);
    w.scale.setScalar(.005+u*(white?.025:.043));w.material.opacity=.51*(1-u)
   }
  }
  if(!opened){
   if(wasOpen){counterLamp.position.copy(lampOrigin);led('93°','E S P R E S S O')}
   wasOpen=false;return
  }
  wasOpen=true;
  // Reuse the under-cabinet practical rather than add a light to every scene.
  counterLamp.position.set(.036,1.4,.805);counterLamp.intensity*=.67;
  if(running&&t<3.3)led(Math.round(fraction*total)+' ml',white?'M I L K':base===5?'C O F F E E':'T E A');
  else if(special)led((4-S.blend.sips)*50+' ml','R E A D Y');
  else led('93°','E S P R E S S O');
  const detail=running?smooth(t,0,.65)*(1-pull):0;
  aim.set(-.192,1.157-.070*detail-.079*pull,1.29-.118*pull);
  lens.set(-.042-.086*pull,1.227+.106*detail+.186*pull,.685+.105*detail+.214*pull);
  const span=Math.max(.388-.191*detail-.231*pull,(.278-.098*detail-.14*pull)/cam.aspect);
  cam.position.copy(lens);cam.lookAt(aim);
  cam.fov=2*Math.atan(span/lens.distanceTo(aim))*180/pi;
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 return {view}
})();
