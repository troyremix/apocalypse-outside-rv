// The second porcelain cup lives on the machine's slide. Reuse the desk
// glaze and vapour shader, with independent liquid level, heat and lighting.
const cafeCounter=(()=>{
 const cup=group(coffeeSlide,0,.046,.127);
 for(const part of drinkCup.children)if(part!==brew)cup.add(part.clone());
 const mixture={value:1},clockTime={value:0},baseTint={value:new T.Color()},strike={value:new T.Vector3()};
 const topMat=new T.MeshPhysicalMaterial({map:brewMaps[0],roughness:.32,ior:1.36,specularIntensity:.32});
 topMat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{foamMix:mixture,pourClock:clockTime,baseTint,strike});
  const uniforms='uniform float foamMix,pourClock;uniform vec3 baseTint,strike;\n';
  // Surface displacement is in cup radii. The foam follows the real second
  // nozzle, 26 mm to the side. A separate wave leaves the last drop.
  s.vertexShader=uniforms+`
   float crest(float d){
    float head=strike.z*3.56-d;
    float tail=step(0.,strike.z)*(1.-smoothstep(.14,.36,strike.z));
    float drop=.021*tail*sin(23.*head)*exp(-80.*head*head);
    return drop+strike.y*(.009*sin(d*32.-pourClock*26.)*exp(-2.4*d)-.047*exp(-78.*d*d));
   }
  `+s.vertexShader.replace('#include <beginnormal_vertex>',`
   #include <beginnormal_vertex>
   vec2 dir=position.xy-vec2(strike.x,0.);
   float range=max(.001,length(dir)),fade=1.-smoothstep(.84,1.,length(position.xy));
   float gradient=(crest(range+.002)-crest(range-.002))/.004;
   objectNormal=normalize(vec3(-gradient*fade*dir/range,1.));
  `).replace('#include <begin_vertex>',`
   #include <begin_vertex>
   transformed.z+=crest(range)*fade;
  `);
  s.fragmentShader=uniforms+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 p=vMapUv-.5;
   float r=length(p),a=atan(p.y,p.x);
   vec2 swirl=p-vec2(strike.x*.5,0.);
   float d=length(swirl),swirlAngle=atan(swirl.y,swirl.x);
   float strength=foamMix*(1.-foamMix);
   float eddy=sin(swirlAngle*3.-d*29.+pourClock*5.1);
   float front=length(p-vec2(.23*(1.-foamMix),0.))+.095*strength*eddy;
   float coverage=1.-smoothstep(foamMix*.75-.122,foamMix*.75+.025,front);
   vec2 drift=vec2(-swirl.y,swirl.x)*strength*(1.8+.49*eddy)*(1.-smoothstep(.25,.49,r));
   vec3 crema=texture2D(map,vMapUv+drift).rgb;
   float wake=cos(72.*r-18.*pourClock+sin(3.*a));
   vec3 extract=baseTint*(1.+.085*wake+.16*sin(54.*r+sin(a*4.+pourClock)))+
                vec3(.19,.09,.028)*smoothstep(.39,.50,r);
   vec3 liquid=mix(extract,crema,coverage*smoothstep(.0,.08,foamMix));
   float milk=step(.1,strike.x)*strike.y;
   liquid=mix(liquid,vec3(.91,.804,.58),milk*(1.-smoothstep(.023,.092,d+.013*eddy)));
   diffuseColor.rgb*=liquid*(1.+.077*strike.y*sin(66.*d-25.*pourClock)*exp(-4.*d));
  `)
 };
 const foam=mesh(cup,new T.RingGeometry(0,1,86,32),topMat,0,.124,0,-Q);foam.castShadow=false;
 const vapour=plume.clone();vapour.material=vapourMat.clone();
 const heat={value:0};
 vapour.material.uniforms={...vapourMat.uniforms,heat};
 vfx.add(vapour);
 // The falling jet narrows as gravity accelerates it. The stream front
 // reaches the surface before the first concentric ripples appear.
 const coffee=mat(0x68331a,{roughness:.19}),teaBase=mat(0x8c813b,{roughness:.24}),milk=mat(0xf5e8c9,{roughness:.34});
 const jet=mesh(decor,new T.CylinderGeometry(1,1,1,20,1,true),coffee,0,0,0);
 const bead=ball(decor,0,0,0,1,1,1,coffee,16);
 const outlet=jet.geometry.attributes.position,shape=outlet.array.slice();
 function stream(base,flow){
  jet.visible=!!flow&&flow.front-flow.tail>.0001;
  bead.visible=!!flow&&(flow.drop>.001||jet.visible&&flow.front<flow.depth);
  if(!jet.visible&&!bead.visible)return;
  const {white,front,tail,drop,radius,taper,dropY}=flow;
  const y=white?1.156:1.162,x=white?-.208:-.182;
  jet.material=bead.material=white?milk:base===5?coffee:teaBase;
  if(jet.visible){
   // Both ends move after shutoff. Preserve flux as the jet accelerates.
   for(let i=0;i<outlet.count;i++){
    const k=shape[i*3+1]<0?taper:1;
    outlet.setX(i,k*shape[i*3]);outlet.setZ(i,k*shape[i*3+2])
   }
   outlet.needsUpdate=true;
   jet.scale.set(radius,front-tail,radius);jet.position.set(x,y-(front+tail)*.5,1.293)
  }
  if(bead.visible){
   const r=drop?.00425*drop:taper*radius;
   bead.scale.set(r,r*(drop&&flow.age<-.089?1.56:1.06),r);
   bead.position.set(x,y-(drop?dropY*drop:front),1.293)
  }
 }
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
 function view(opened,base,t,flow){
  const running=t>=0,loaded=S.blend&&S.blend.sips<4;
  const special=loaded&&(opened||!S.blend.served);
  const regular=!opened&&S.blend?.served&&S.sips<4;
  const smooth=T.MathUtils.smoothstep;
  const pull=opened&&special?(running?flow.pull:1):0;
  const fraction=running?flow.fraction:special?1-S.blend.sips/4:regular?1-S.sips/4:0;
  const height=.027+.098*fraction;
  coffeeSlide.position.z=1.42-.12*pull;
  topMat.map=special?milkFoam.map(S.blend.base,S.blend.milk):brewMaps[S.drink==='咖啡'?1:0];
  baseTint.value.setHex(base===5?0x683617:0x90834b);
  clockTime.value=t;mixture.value=running?flow.second:1;
  foam.visible=fraction>.003;
  foam.position.y=height;
  foam.scale.setScalar(.051+.007*smooth(height,.028,.131));
  if(flow)strike.value.set(flow.white?.026/foam.scale.x:0,flow.impulse,flow.age);
  else strike.value.set(0,0,-1);
  vapour.visible=foam.visible;
  if(vapour.visible){
   cup.localToWorld(vapour.position.set(0,.134,0));
   heat.value=opened?1.05*smooth(fraction,0,.31):.61
  }
  stream(base,flow);
  if(!opened){
   if(wasOpen){counterLamp.position.copy(lampOrigin);led('93°','E S P R E S S O')}
   wasOpen=false;return
  }
  wasOpen=true;
  // Reuse the under-cabinet practical rather than add a light to every scene.
  counterLamp.position.set(.036,1.4,.805);counterLamp.intensity*=.67;
  if(running&&flow.stage<3)led(Math.min(195,5*Math.floor(40*fraction))+' ml',flow.white?'M I L K':base===5?'C O F F E E':'T E A');
  else if(special)led((4-S.blend.sips)*50+' ml','R E A D Y');
  else led('93°','E S P R E S S O');
  // Rise just enough to see the second outlet meet the foam. Keep the
  // handle and lower edge clear of the controls even on a narrow screen.
  const detail=running?smooth(t,0,.75)*(1-pull):0;
  const high=detail*smooth(fraction,.08,.92);
  aim.set(-.192,1.157-.069*detail+.01*high-.079*pull,1.29-.118*pull);
  lens.set(-.042-.086*pull+.022*detail-.103*high,1.227+.194*detail+.069*high+.186*pull,.685+.105*detail+.214*pull);
  const span=Math.max(.388-.203*detail-.014*high-.231*pull,(.278-.098*detail-.14*pull)/cam.aspect);
  cam.position.copy(lens);cam.lookAt(aim);
  cam.fov=2*Math.atan(span/lens.distanceTo(aim))*180/pi;
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function prepare(list){list.children.push(foam,jet,bead)}
 return {view,prepare}
})();
