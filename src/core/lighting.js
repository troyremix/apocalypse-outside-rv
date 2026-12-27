batch(A);
 const skyScene=new T.Scene(),skyGlow=new T.HemisphereLight(0xe1ecf7,0xc8ced2,1.1);
 const skyKey=new T.DirectionalLight(0xf7eeeb,1.6);skyKey.position.set(-3,4.8,-6);
 skyScene.add(far,skyKey,skyGlow);
 
 const hemi=new T.HemisphereLight(0xd8e3f1,0xbb9c80,1.35);scene.add(hemi);
 const day=new T.DirectionalLight(0xfff4e8,1.5);day.position.set(-1.34,4.64,-6);day.target.position.set(-.12,0,0);scene.add(day,day.target);
 day.castShadow=true;Object.assign(day.shadow.camera,{left:-6.2,right:6.2,bottom:-3.62,top:3.62,near:.2,far:16});day.shadow.mapSize.set(2048,2048);day.shadow.normalBias=.007;day.shadow.bias=-.00009;
 const fills=[];
 for(let x of [-4,0,4.12]){
   let l=new T.PointLight(0xe1eafa,1.42,4.53,1.63);l.position.set(x,1.71,-1.77);scene.add(l);fills.push(l);
   lamp(scene,x,2.176,.276,x===0?.53:1.24,3.56,0xffd59f)
 }
 // Bounce from the recessed strip above the desk. A single practical gives
 // the cup and the crease in the upholstery a warm edge at night.
 const coveSpill=lamp(scene,.53,2.151,-1.458,1.04,2.82,0xffcc91);
 const warmAsh=new T.Color(0xfba976),coldFront=new T.Color(0xa5c4df),floodBounce=new T.Color(0x91b5bd),ambientTint=new T.Color();
 const moodLamps=[new T.Color(0xffd59f),new T.Color(0xff9c58),new T.Color(0x7fb4ea),new T.Color(0xbfe096)];
 const moodCove=[new T.Color(0xffcc91),new T.Color(0xff8442),new T.Color(0x6b9ed4),new T.Color(0xa2cc78)];
 const dimLevels=[1,.68,.38];
 let nightFade=dusk();
 function lights(dt=0){
  nightFade+=(1-Math.pow(.945,dt*60))*(dayLook()-nightFade);
  const {x:crest,y:sweep,z:force}=shelterFront.value;
  const alert=paneAlert.value.copy(cordonLight.value);
  const gathered=windowDrape.mix.value,ash=paneSoot.value.copy(ashFront.value);
  const flash=skyFlash(),sun=(1-.41*squall.value.y-.12*squall.value.x)*(1-.195*wet*downpour.value+.22*dayTint.value.y)*(1.-.81*nightFade)*(1-.64*stormShutters.coverage)*(S.event?.kind==='ash'?.63:1)*(1-.29*crest)*(1.-.68*alert.y);
  climate.value=wet;watt.value=level;
  hemi.intensity=((1.-.51*wet)*(.695+.228*level)*(.26+sun*.74)+flash*.16)*(1.-.164*gathered);
  day.color.setHex(0xfff4e8).lerp(coldFront,.61*force);
  day.intensity=((1.50-1.12*wet)*sun+flash*.64)*(1.-.38*gathered);
  scene.environmentIntensity=.342*(.29+.56*sun+.15*level);
  for(let l of fills){
   const heat=horizon.cinder.value*(.791+.123*Math.sin(4.72*tm.value)+.086*Math.sin(11.28*tm.value+1.27*l.position.x));
   const u=(l.position.x-.52-sweep*2.09)/2.42;
   const shade=crest*Math.exp(-u*u);
   l.intensity=(1.39-.72*wet)*sun*(1.-.58*shade)+flash*.83+heat*.66;
   l.color.setHex(0xdceafa).lerp(coldFront,.36*force+.48*shade).lerp(warmAsh,Math.max(heat,dayTint.value.x*.68))
  }
  const through=(1-stormShutters.coverage)*(1-.63*gathered),wetGlass=horizon.tide.value*through;
  const {x:hit,y:water}=floatLine.wash.value,search=rescueLight.value;
  const passing=search.y*through*Math.exp(-.73*search.x*search.x);
  const nightWindow=fills[1];
  nightWindow.position.set(search.x*passing+.31*hit*wetGlass,1.71-.42*wetGlass,-1.77);
  nightWindow.color.lerp(floodBounce,wetGlass*.73).lerp(coldFront,passing);
  nightWindow.intensity+=wetGlass*(.18+.43*water)+.562*passing;
  const beacon=alert.x*through;
  nightWindow.position.x+=.39*alert.w*alert.y;
  nightWindow.intensity+=.744*beacon;
  nightWindow.color.lerp(coldFront,.88*beacon).lerp(warmAsh,.59*alert.y*through);
  // The coach cuts through the mist in two stages. The offside running
  // lamp grazes the cup first, then the saloon washes the sill in amber.
  const bus=fogBus.value,glint=through*bus.x,litRow=through*bus.y;
  if(glint+litRow>.001){
   nightWindow.position.x+=.42*glint-.64*litRow;
   nightWindow.color.lerp(warmAsh,.36*glint+.53*litRow);
   nightWindow.intensity+=.42*glint+.21*litRow
  }
  const aw=typeof ambientWorld!=='undefined'?ambientWorld.wash:null;
  if(aw&&aw.w*through>.002){
   ambientTint.setRGB(aw.x,aw.y,aw.z);
   nightWindow.color.lerp(ambientTint,Math.min(.75,aw.w*through));
   nightWindow.intensity+=aw.w*through*.72
  }
  const cw=cyberCity&&cyberCity.active?cyberCity.wash:null;
  if(cw&&cw.w*through>.002){
   ambientTint.setRGB(cw.x,cw.y,cw.z);
   nightWindow.color.lerp(ambientTint,Math.min(.82,cw.w*through));
   nightWindow.intensity+=cw.w*through*.92
  }
  nightWindow.intensity*=1-.63*gathered;
  if(ash.x>.001||ash.y>.001){
   nightWindow.position.x+=ash.z*ash.y*.43;
   nightWindow.intensity+=through*(ash.x*.85+ash.y*.52);
   nightWindow.color.lerp(warmAsh,.79*through)
  }
  deskMirror.value.copy(floatLine.light.value);deskMirror.value.w*=through;
  deskTide.value.set(hit,water,wetGlass,tm.value);
  const rigActive=bedView()||activeRig();
  const moodIdx=rigActive?.mood||0,dimMul=dimLevels[rigActive?.dim||0]||1;
  const lampTint=moodLamps[moodIdx]||moodLamps[0],coveTint=moodCove[moodIdx]||moodCove[0];
  for(let [a,b] of lamps){a.intensity=b*level*dimMul;a.color.copy(lampTint)}
  // Reuse this shelf's existing light for the battery-backed strip. Dim
   // through black as the source switches from the shelf edge to the box.
   if(level<.38){
    shelfSupply.position.set(-2.10,1.015,-1.287);shelfSupply.color.setHex(0xffd398);
    shelfSupply.distance=.89;shelfSupply.intensity=.054*(1-level/.38)
   }else{
    shelfSupply.position.set(-2.28,1.98,-1.38);shelfSupply.distance=1.96;
    shelfSupply.intensity*=Math.min(1,(level-.38)*5)
   }
   const recovered=S.places.reduce((n,p)=>n+Number(hasFloatLamp(p)),0);
  coveSpill.intensity*=.93+.14*nightFade+Math.min(3,recovered)*.119+.125*brassHeat.value+.26*gathered;
  coveSpill.color.copy(coveTint).lerp(warmAsh,moodIdx===0?nightFade*.33:0);
  for(let e of emit)e.a.color.copy(e.c).lerp(lampTint,moodIdx?0.45:0).multiplyScalar(lerp(e.off,e.brightness*dimMul,level));
  readingLight(dimMul);screenSpill();
  cold.intensity=S.bag.energy>0?open*.295:0;
  const available=.092+(1.-.86*nightFade)*(1.-.64*wet)*(1.-.31*crest)+flash*.61;
  if(cyberCity&&cyberCity.active){
   const cm=cyberCity.mode;
   skyGlow.intensity=cm===0?1.15:cm===1?.82:.54;
   skyKey.intensity=cm===0?1.22:cm===1?.76:.48;
   skyGlow.color.setHex(cm===0?0xc97b42:cm===1?0x687b86:0x3f5466);
   skyKey.color.setHex(cm===0?0xdfa164:cm===1?0x8a9aa2:0x637a8c);
  }else{
   skyGlow.intensity=available*(1.04+.19*squall.value.y);skyKey.intensity=available*(1.63-.91*wet-.88*squall.value.y);
   skyGlow.color.setRGB(.763,.848,.934).lerp(warmAsh,horizon.cinder.value);
   skyKey.color.setHex(0xf7eeeb);
  }
 
 }
 lights();
 for(const a of panels)a.visible=false;
 vfx.visible=false;
 reflectCam.update(renderer,scene);
 for(const a of panels)a.visible=true;
 vfx.visible=true;
 // A single interior light probe gives metals and varnish the fields of the luminous windows.
 const prefilter=new T.PMREMGenerator(renderer);
 const env=prefilter.fromCubemap(cubeRT.texture);scene.environment=env.texture;scene.environmentIntensity=.314;
 renderer.shadowMap.needsUpdate=true;
 const target=new T.WebGLRenderTarget(64,64,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true});
 const ao=new GTAOPass(scene,cam,64,64,{}, {radius:.36,distanceExponent:1.8,thickness:.178,distanceFallOff:1.37,scale:1.1,samples:14},{lumaPhi:6,depthPhi:1.8,normalPhi:2.7,radius:6,radiusExponent:1.4,rings:2,samples:11});
 ao.output=GTAOPass.OUTPUT.Off;
 // Isolate hot highlights in linear light, diffuse at quarter resolution and add before tone mapping.
 const scatterX=new T.WebGLRenderTarget(64,64,{type:T.HalfFloatType,depthBuffer:false}),scatterY=scatterX.clone();
 const halation=new FullScreenQuad(new T.ShaderMaterial({
  uniforms:{image:{value:target.texture},stepUV:{value:new T.Vector2()},extract:{value:1}},
  depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform float extract;uniform vec2 stepUV;uniform sampler2D image;
   vec3 bright(vec2 d){
    vec3 c=texture2D(image,d).rgb;
    if(extract<.5)return c;
    return min(c,vec3(3.2))*smoothstep(.48,1.46,dot(c,vec3(.33,.56,.11)));
   }
   void main(){
    vec3 s=vec3(0.);float ws=0.;
    for(int i=-6;i<=6;i++){
     float r=float(i),w=exp(-r*r*.075);
     vec2 p=v+stepUV*r;
     if(extract>.5)s+=.5*w*(bright(p+vec2(0.,stepUV.x*.18))+bright(p-vec2(0.,stepUV.x*.18)));
     else s+=w*bright(p);
     ws+=w;
    }
    gl_FragColor=vec4(s/ws,1.);
   }`
 }));
 function soften(){
  const u=halation.material.uniforms;
  u.image.value=target.texture;u.stepUV.value.set(1.37/scatterX.width,0);u.extract.value=1;
  renderer.setRenderTarget(scatterX);halation.render(renderer);
  u.image.value=scatterX.texture;u.stepUV.value.set(0,1.41/scatterY.height);u.extract.value=0;
  renderer.setRenderTarget(scatterY);halation.render(renderer)
 }
 const post=new FullScreenQuad(new T.ShaderMaterial({
  uniforms:{haloMap:{value:scatterY.texture},colorMap:{value:target.texture},aoMap:{value:ao.gtaoMap},aoOn:{value:high?1:0},res:{value:new T.Vector2()},dark:{value:0}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  depthTest:false,depthWrite:false,fragmentShader:`
   uniform sampler2D colorMap,aoMap,haloMap;uniform vec2 res;uniform float aoOn,dark;varying vec2 v;
   float random(vec2 u){return fract(52.982*(fract(dot(u,vec2(.06711056,.00583715)))));}
   vec3 tone(vec3 c){
    vec3 a=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
    return pow(clamp(a,.0,1.),vec3(.465));
   }
   void main(){
    vec3 col=texture2D(colorMap,v).rgb;
    float occ=aoOn>.5?clamp(texture2D(aoMap,v).r,0.,1.):1.;
    vec2 p=v-.5;
    col*=mix(.32,1.,pow(occ,1.36))*(1.-dot(p,p)*.53);
    if(aoOn>.5)col+=.114*texture2D(haloMap,v).rgb;
    vec3 c=tone(col*.893);
    float lum=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(lum),c,.788);
    c=c*.973+vec3(.019,.018,.016);
    c+=.012*(random(gl_FragCoord.xy)-.5);
    gl_FragColor=vec4(c*(1.-dark),1.);
   }`
 }));
 function size(){
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  const maxDpr=touch?(high?1.35:1.0):(high?1.65:1.05);
  // Render 1440p desktops natively and bound MSAA cost on larger displays.
  const maxPx=touch?(high?1650000:820000):(high?2560*1440:1080000);
  const ratio=Math.min(devicePixelRatio,maxDpr,Math.sqrt(maxPx/(innerWidth*innerHeight)));
  const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio);
  renderer.setSize(w,h,false);target.setSize(w,h);surfacePx.value.set(w,h);realGlass.value=high?1:0;
  $('renderPixels').textContent=gl.drawingBufferWidth+' × '+gl.drawingBufferHeight;
  scatterX.setSize(Math.max(1,w>>2),Math.max(1,h>>2));scatterY.setSize(scatterX.width,scatterX.height);
  worldRT.setSize(w,h);worldRT.samples=high&&!touch?Math.min(renderer.capabilities.maxSamples,2):0;worldRT.dispose();
  target.samples=high?Math.min(renderer.capabilities.maxSamples,touch?2:4):0;
  target.dispose();
  ao.setSize(Math.max(2,w*.68|0),Math.max(2,h*.68|0));
  post.material.uniforms.res.value.set(w,h);post.material.uniforms.aoOn.value=high?1:0;
  // Resizing clears the drawing buffer. Repaint just this frame without ticking the world.
  if(pauseActive)draw()
 }
 addEventListener('resize',size);size();
 // Queue the programs used when turning around or photographing the
 // opposite wall. Sending the whole visible set before the first draw lets
 // the driver compile variants together. Keep hidden rooms out of the set.
 function prepareCabinViews(){
  const previous=renderer.getRenderTarget();
  function prepare(world,buffer){
   const visible=new T.Group();
   world.traverseVisible(obj=>{
    if(obj.isMesh||obj.isPoints||obj.isLine||obj.isSprite)visible.children.push(obj)
   });
   // Non-owning list, without changing parentage or duplicating lights.
   if(world===scene){stormShutters.prepare(visible);cafeCounter.prepare(visible);supperHit.prepare(visible)}
   if(world===skyScene){ambientWorld.prepare(visible);preparePassage(visible);prepareAsh(visible,renderer)}
   renderer.setRenderTarget(buffer);
   renderer.compile(visible,cam,world)
  }
  const shadow=renderer.shadowMap.needsUpdate;
  try{
   prepare(scene,target);prepare(skyScene,worldRT);
   // Some drivers still resolve locations and upload textures lazily at
   // the first draw. Use the existing buffers under the loading screen.
   // This camera never replaces the player's view or advances a frame.
   const other=cam.clone(),[,x,y,z,a,b,f]=dayPlanMod.album.frames[2];
   other.position.set(x,y,z);other.rotation.set(b,a,0,'YXZ');
   other.aspect=16/9;other.fov=f;other.updateProjectionMatrix();
   renderer.shadowMap.needsUpdate=false;
   renderer.render(skyScene,other);
   renderer.setRenderTarget(target);renderer.render(scene,other)
  }finally{
   renderer.shadowMap.needsUpdate=shadow;renderer.setRenderTarget(previous)
  }
 }
 function draw(){
  if(flight.active){flight.draw();return}
  const modalCover=typeof book!=='undefined'&&book?.open&&!benchmark.active&&!paneTrial;
  // Never composite a bloom or occlusion buffer from the previous camera.
  post.material.uniforms.aoOn.value=high&&!modalCover?1:0;
  const redrawShadow=renderer.shadowMap.needsUpdate;
  renderer.shadowMap.needsUpdate=false;
  const farExt=typeof cyberCity!=='undefined'&&cyberCity&&cyberCity.active;
  if(farExt){cam.far=480;cam.updateProjectionMatrix()}
  renderer.setRenderTarget(worldRT);renderer.render(skyScene,cam);renderer.setRenderTarget(null);
  if(farExt){cam.far=180;cam.updateProjectionMatrix()}
  renderer.shadowMap.needsUpdate=redrawShadow;
  if(high&&!modalCover){
   for(const a of panels)a.visible=false;
   vfx.visible=far.visible=false;
   const flag=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=false;
   ao.render(renderer,null,null);renderer.shadowMap.needsUpdate=flag;
   vfx.visible=far.visible=true;for(const a of panels)a.visible=true;
  }
  renderer.setRenderTarget(target);renderer.render(scene,cam);
  if(high&&!modalCover)soften();
  renderer.setRenderTarget(null);post.render(renderer)
 }
