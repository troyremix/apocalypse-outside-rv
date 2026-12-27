// A crossing of the near glass, the distant convection column and the interior
// light all use the same event clock. No dependence on travel turns or save data.
const ashFront={value:new T.Vector4()};
const paperHold={value:0};
let prepareAsh;
// The original itinerary can be reconstructed in any order, including
// after importing a save from before the notices existed.
const dispatches=[
 ['17:40','松岭隘口','邮局门前','白姨','司机停车的时候，车上的人都在往山下看。我把红箱里的信递给他。\n\n他说还有一位没到，又等了五分钟。最后上来的是一只胸口有块白毛的狗。'],
 ['19:15','北港码头','灯船引桥','阿川','末班车进港，车灯在水里晃了两下。一个孩子下了车，怀里抱着一只睡得正香的白胸脯小狗。\n\n他把一袋信交给我，说最底下那封，要留给亮灯的房车。'],
 ['21:06','枞林水电站','机房外廊','林工','路断了，司机就把车停在机房外面。我们借着车灯分完最后一批信。\n\n七号车的朋友，如果你也到了，门边还有一壶热水。水冷了，就再烧一壶。']
];
// A single distance field defines both the singed silhouette and the hit
// test. The first row corresponds to the lower edge of the physical sheet.
const ticketMask=(()=>{
 const w=384,h=256,rim=new Uint8Array(w*h);
 let grain=475;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=(i+.5)/w,v=(j+.5)/h;
  grain=(Math.imul(1664525,grain)+1013904223)>>>0;
  const curl=.012*Math.sin(i*.138+j*.082)+.009*Math.cos(i*.21-j*.198)+.004*Math.sin(i*.426+j*.74)+.009*(grain/4294967296-.5);
  const corner=Math.sqrt((u-1)*(u-1)*1.8+(v+.08)*(v+.08))-.385;
  const notch=Math.sqrt((u+.024)*(u+.024)*2+(v-.59)*(v-.59))-.11;
  const edge=Math.min(u*1.5,(1-u)*1.5,v,1-v,corner+.023*Math.sin(i*.06),notch);
  rim[j*w+i]=Math.min(255,Math.max(0,Math.round(32+1960*(edge-.015+curl))))
 }
 const map=new T.DataTexture(rim,w,h,T.RedFormat);
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
 return {map,solid:(u,v)=>u>=0&&u<1&&v>=0&&v<1&&rim[Math.floor(v*h)*w+Math.floor(u*w)]>=32}
})();
function unreadAsh(){return S.event?.kind==='ash'&&!S.event.notice}
// Look over the notice through the central gap, even when both curtains
// are fully drawn. Keep the player's chosen curtain opening unchanged.
function ashLook(v,eye){
 if(!unreadAsh())return eye;
 const k=(-1.68+1.401)/(v.z+1.68);
 return eye.set(.012-k*(v.x-.012),1.871-k*(v.y-1.871),-1.401)
}
function noticeView(){
 if(!unreadAsh()||citySky||inMotion||S.travel||flight.active||tour.active)return;
 if(windowBlinds()){sayRoad('先升起百叶，才能看清车单。',true);return}
 if(terminal)closeModal();
 const eye=V(.035,1.325,-1.182),f=33;
 stopShot=[eye,f,S.detour,1.24];
 teleport('desk',()=>{if(paperHold.value<.999)msg('风里有张车单，贴稳后就能读。',2050)},
  [eye.x,eye.y,eye.z,0,0,f])
}
function ashPaperHit(ray){
 if(!unreadAsh()||paperHold.value<.999||S.blinds||tour.active||flight.active||S.travel||ray.direction.z>=-.1)return;
 const t=(-1.898-ray.origin.z)/ray.direction.z;
 if(t<.05||t>3.44)return;
 const dx=ray.origin.x+t*ray.direction.x-.035,dy=ray.origin.y+t*ray.direction.y-1.325;
 const c=Math.cos(.126),s=Math.sin(.126);
 if(ticketMask.solid(.5+(dx*c+dy*s)/.362,.5+(dy*c-dx*s)/(.362*.667)))return {kind:'readAsh',t,name:'读末班车停运单'}
}
function ashWeather(out,age,gust,low){
 const ease=T.MathUtils.smoothstep;
 const d=age%10.8-4.16;
 const crest=ease(d,-2.91,-.53)*(1-ease(d,.19,3.47));
 const heat=ease(age,0,1.76)*(.136+.19*gust+.103*Math.sin(age*1.8)+.551*crest);
 const sweep=1-ease(Math.abs(d),.28,1.21);
 const x=.13-d*(.876+.265*d*d);
 return out.set(heat*(low?.28:1),sweep,x,ease(age,1.27,14.13)*(.92+.079*gust))
}
{
 const plume=group(far),elapsed={value:0},paperDrift={value:-4.16},uniforms={...waveHit,ashFront,elapsed,paperHold,paperDrift};
 let owner,age=0,releaseTime=0;
 plume.visible=false;
 // The burning strip lies beyond the break in the highway. Its source stays
 // fixed at ground level while buoyancy feeds a wind-sheared billowing crown.
 const convection=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms,vertexShader:geomV,
  fragmentShader:environmentCode+`
   uniform float elapsed;
   uniform vec4 ashFront;
   varying vec2 v;varying vec3 wp;
   void main(){
    float y=v.y,x=v.x-.5;
    float drift=y*y*(.19+.19*gale);
    float t=elapsed*.163+wp.z*1.91;
    vec2 p=vec2(8.4*(x+drift-.141),5.3*y);
    float scale=1.-.29*y;
    vec2 q=p*scale-vec2(-.49*t,1.35*t);
    float eddy=fbw(q+vec2(0.,.72));
    float roll=fbw(q*1.35+1.42*vec2(eddy,-eddy));
    float fold=fbw(2.61*q+vec2(-1.6*roll,1.4*eddy)-vec2(.0,t*.47));
    float smoke=.39*eddy+.35*roll+.26*fold;
    float spine=abs(p.x+.275*sin(3.*y-t)+.24*(fold-.5));
    float thickness=.88+1.27*y+2.85*(smoke-.5);
    float mass=1.-smoothstep(thickness-.62,thickness+.35,spine);
    float fringe=smoothstep(.0,.17,min(v.x,1.-v.x))*smoothstep(.0,.12,y)*(1.-smoothstep(.57,1.,y));
    float soot=smoothstep(.11,.72,smoke);
    float shadow=smoothstep(.26,.92,soot+.22*mass);
    float fireRise=fbw(vec2(7.6*p.x+eddy*3.,p.y*3.5-6.36*t));
    float split=1.-smoothstep(.1,1.75,spine+1.27*(roll-.5));
    float fuel=.11+.117*ashFront.x+.46*(fireRise-.394)+.24*(eddy-.5)-y;
    float flame=smoothstep(-.105,.091,fuel)*split;
    float heat=exp(-4.27*max(0.,y-.055))*split*(.42+ashFront.x);
    vec3 smokeTone=mix(vec3(.097,.085,.082),vec3(.011,.01,.011),shadow);
    smokeTone=noct(smokeTone)*(.94+.36*fold)+vec3(.289,.071,.013)*heat*(1.46-shadow);
    vec3 fire=mix(vec3(.484,.083,.014),vec3(3.26,1.26,.27),flame*flame);
    vec3 c=mix(smokeTone,fire,flame);
    gl_FragColor=vec4(c,cinder*fringe*max(mass*(.59+.365*soot),flame));
   }`
 });
 const east=surface(plume,8.8,9.89,-39.2,32.4,23.72,convection);
 const west=surface(plume,-10.23,5.32,-36.84,22.47,16.59,convection);
 // Three station masters share an atlas. Keep all type, ink, folds and
 // registration marks fixed on the moving paper, with no per-frame redraw.
 const station={value:0},printMap=canvasMap(768,1536,c=>{
  let seed=468181;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const [i,[time,place,stop]] of dispatches.entries()){
   c.save();c.translate(0,i*512);c.beginPath();c.rect(0,0,768,512);c.clip();
   const ink='#302d24',slate='#38504a',rust='#963620';
   const type=(txt,x,y,font,color=ink)=>{c.font=font;c.fillStyle=color;c.fillText(txt,x,y)};
   const line=(x,y,x1,y1,w=2,color=slate)=>{
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke()
   };
   const stock=c.createLinearGradient(20,60,590,520);
   stock.addColorStop(0,'#e6d8b4');stock.addColorStop(.48,'#efe3c8');stock.addColorStop(1,'#b69f73');
   c.fillStyle=stock;c.fillRect(0,0,768,512);
   c.strokeStyle=slate;c.lineWidth=3;c.strokeRect(36,32,696,446);
   c.lineWidth=1;c.strokeRect(43,39,682,432);
   c.fillStyle=slate;c.fillRect(43,39,99,78);
   type('07',56,99,'bold 60px monospace','#efe3c8');
   type('北 线 客 运',163,94,'bold 42px serif',slate);
   type('末班车',428,93,'bold 34px serif');
   type('Nº  0719'+(i+1),600,83,'20px monospace',rust);
   line(44,117,724,117,4);line(44,125,724,125,1);
   type('开车时间',85,178,'bold 24px serif',slate);
   type(time,82,264,'bold 77px monospace');
   line(335,151,335,270,1);
   type(place,365,205,'bold '+(place.length>4?39:44)+'px serif');
   type(stop,367,257,'bold 30px serif',slate);
   line(44,292,724,292,2);
   // A punched line joins all three pick-up points. Highlight only this stop.
   line(117,349,487,349,3);
   for(const [k,[,label]] of dispatches.entries()){
    const x=117+185*k;
    c.fillStyle=slate;c.beginPath();c.arc(x,349,k===i?13:9,0,tau);c.fill();
    c.fillStyle=k===i?rust:'#e9daba';c.beginPath();c.arc(x,349,k===i?8:6,0,tau);c.fill();
    type(label,x-50,399,'bold 23px serif',k===i?rust:ink)
   }
   c.setLineDash([7,7]);line(44,421,724,421,1);c.setLineDash([]);
   type('随车存根    /    北线    0'+(i+1)+'  —  03',92,456,'20px serif',slate);
   c.save();c.translate(633,206);c.rotate(-.246+i*.052);
   c.globalAlpha=.86;c.strokeStyle=rust;
   for(const r of [69,78]){c.lineWidth=r===69?2:6;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
   for(const y of [-26,26])line(-62,y,62,y,3,rust);
   type('停 运',-55,18,'bold 48px serif',rust);
   type('北  线',-28,-38,'bold 19px serif',rust);
   type('— 07 —',-35,50,'19px monospace',rust);c.restore();
   // Shadows on the inward fold, narrow highlights on the raised lip.
   for(const [x,y,r] of [[389,0,.032],[0,290,-1.554],[0,95,-.81]]){
    c.save();c.translate(x,y);c.rotate(r);
    const fold=c.createLinearGradient(-21,0,28,0);
    for(const [u,s] of [[0,'#4c311100'],[.39,'#4c311137'],[.43,'#fff8d653'],[.8,'#ffffed00']])fold.addColorStop(u,s);
    c.fillStyle=fold;c.fillRect(-21,-760,49,1570);c.restore()
   }
   for(let j=0;j<7400;j++){
    c.fillStyle=j%3?'#55331b17':'#ffeecea3';c.fillRect(rand()*768,rand()*512,1+rand()*3,.4+rand()*1.4)
   }
   c.restore()
  }
 });
 const paperGeom=new T.PlaneGeometry(1,1,12,8);
 const letter=new T.ShaderMaterial({
  uniforms:{...uniforms,printMap:{value:printMap},station,rimMap:{value:ticketMask.map}},side:T.DoubleSide,
  vertexShader:`
   attribute vec4 k;
   uniform float elapsed,gale,windClock,paperHold,paperDrift;
   uniform vec4 ashFront;
   varying vec2 f;
   varying vec3 paper;
   mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
   void main(){
    f=uv;
    float d=mod(elapsed,10.8)-4.16;
    float t=elapsed*(1.+k.y);
    float angle=t*2.06+k.z*45.;
    float flutter=.64*sin(t*5.26+k.z*17.)+.36*cos(t*8.94+8.*k.w);
    vec3 p=position;
    p.y*=.667;
    p.z=.076*sin(5.*p.x+flutter+2.1*p.y)+.21*(p.x*p.x+p.y*p.y);
    p.z+=.061*sin(4.81*p.y+1.1*flutter);
    vec3 at;
    float scale;
    if(k.x<0.){
     // A single notice catches on the outside of the glass. Leave the
     // street, ash and other papers moving while the player reads.
     d=paperDrift;
     float a=abs(d);
     float freeEdge=1.-paperHold;
     at=mix(vec3(.13-d*(.876+.265*d*d),1.34+.179*sin(2.04*d)+.071*flutter+.29*d*d,-1.997-.71*d*d),vec3(.035,1.325,-1.898),paperHold);
     float bend=pow(max(abs(p.x)*2.,abs(p.y)*3.),4.);
     p.z=mix(p.z,-bend*(.034+.019*sin(11.*p.x-9.*p.y+2.3*flutter)),paperHold);
     p.xy=turn(.126+freeEdge*(.054+.27*flutter-.62*d))*p.xy;
     p.xz=turn(freeEdge*(.22*flutter+.58*d+.36*d*a))*p.xz;
     p.yz=turn(freeEdge*(.141+.27*flutter+.57*d*a))*p.yz;
     scale=.362*(1.-smoothstep(2.51,3.69,a));
     // Keep even the moving tips outside the outer pane at z=-1.895.
     at.z=min(at.z,-1.897-p.z*scale);
    }else{
     float passage=mod(k.x*32.-windClock*(2.31+k.w*1.79),32.)-16.;
     float bob=.63*sin(angle*.89)+.326*sin(angle*1.72);
     at=vec3(passage,mod(7.6*k.y-t*.49+bob,7.6)-1.53,-2.45-11.*k.z+.177*sin(angle*.74));
     if(k.w<.39){
      float j=d+k.x*1.94-.87;
      at=vec3(.18-3.88*j,1.31+bob*.62+1.79*(k.y-.46)+.21*j*j,-2.41-3.*k.z-.61*j*j);
     }
     p.xy=turn(angle*.47)*p.xy;p.yz=turn(angle-.66*flutter)*p.yz;
     p.xz=turn(2.1*flutter+angle*.52)*p.xz;
     scale=.059+.219*k.y*k.y;
     if(k.w<.39)scale*=1.-smoothstep(2.61,4.14,abs(d));
    }
    paper=vec3(k.z,k.x<0.?1.:0.,.47+.37*flutter);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(at+p*scale,1.);
   }`,
  fragmentShader:skyParams+`
   uniform sampler2D printMap,rimMap;uniform float elapsed,paperHold,station;
   varying vec2 f;varying vec3 paper;
   void main(){
    vec2 u=f+vec2(19.21,7.13)*paper.x;
    float fibre=wn(21.*u)+.41*wn(55.91*u);
    float wall=min(min(f.x,1.-f.x),min(f.y,1.-f.y));
    float bite=length(f-vec2(.85,.09))-.32;
    float torn=min(wall,.71*bite)+.21*(wn(5.7*u)-.52)+.078*(fibre-.66);
    float edge=(texture2D(rimMap,f).r*255.-32.)/1960.;
    torn=mix(torn-.077,edge,paper.y);
    if(torn<0.||paper.y<.5&&fibre<.097)discard;
    float core=smoothstep(.012,mix(.22,.073,paper.y),torn);
    float ember=1.-smoothstep(.002,mix(.032,.012,paper.y),torn);
    float flare=smoothstep(.28,.71,wn(7.1*u-elapsed*.31));
    vec3 page=texture2D(printMap,vec2(f.x,(2.-station+f.y)/3.)).rgb;
    // Small waves of reflected light follow only the free corners.
    float lip=pow(2.*max(abs(f.x-.5),abs(f.y-.5)),3.);
    float ruffle=sin(11.*f.x-6.*f.y+3.1*paper.z);
    page*=.932+.082*fibre+.16*ruffle*lip;
    vec3 dark=vec3(.016,.012,.009);
    vec3 charred=mix(dark,page*mix(vec3(.43,.26,.12),vec3(1.),core),smoothstep(.004,.052,torn));
    float light=(.291+.44*paper.z)*(.51+.52*paper.y);
    vec3 c=charred*light*(1.-.71*night)+page*flare*.067;
    c+=vec3(3.1,.624,.077)*ember*flare*(.72+.33*fibre);
    c=mix(c,charred*(.76-.37*night)+vec3(.38,.093,.019)*ember*flare,paper.y*paperHold);
    gl_FragColor=vec4(c,1.);
   }`
 });
 // Seed only once. Every page and every fleck then moves entirely on GPU.
 let seed=790911;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function scatter(source,material,n,leading){
  const g=new T.InstancedBufferGeometry();
  g.index=source.index;g.setAttribute('position',source.attributes.position);g.setAttribute('uv',source.attributes.uv);
  const values=Float32Array.from({length:4*n},rand);
  if(leading)values.set([-1,.12,.03,.4]);
  g.setAttribute('k',new T.InstancedBufferAttribute(values,4));g.instanceCount=n;
  const obj=new T.Mesh(g,material);obj.frustumCulled=false;plume.add(obj)
 }
 scatter(paperGeom,letter,49,true);
 const flicker=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,
  vertexShader:`
   attribute vec4 k;varying vec2 f;varying float fire;
   uniform float elapsed,windClock,gale;uniform vec4 ashFront;
   void main(){
    f=uv-.5;
    float t=elapsed*(1.+.36*k.x);
    float s=mod(k.y*32.-windClock*(3.2+k.w*2.38),32.)-16.;
    vec3 at=vec3(s,mod(t*.74+k.x*7.+.29*cos(3.7*t+18.*k.z),7.)-1.34,-2.27-k.z*12.);
    float brand=ashFront.x;
    if(k.w>.61){
     float d=mod(elapsed,10.8)-4.16;
     at=vec3(ashFront.z+(k.y-.32)*3.9,1.18+1.92*(k.x-.3)+.34*sin(3.*t+21.*k.y),-2.19-3.73*k.z);
     brand=ashFront.y*(.59+.37*gale);
    }
    float speed=.3+.72*gale;
    float size=.019+.046*k.w;
    vec2 p=position.xy*vec2(size*(1.+speed),size*.384);
    p.y-=p.x*(.207+.351*sin(t*2.36+25.*k.x));
    fire=brand*(.5+.28*sin(3.*t+k.z*11.)+.22*cos(6.51*t+k.x*11.));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(at+vec3(p,0.),1.);
   }`,
  fragmentShader:`
   varying vec2 f;varying float fire;
   void main(){
    float dist=dot(f,f);
    gl_FragColor=vec4(vec3(2.48,.714,.114),fire*(exp(-57.*dist)+.115*exp(-13.*dist)));
   }`
 });
 scatter(new T.PlaneGeometry(1,1),flicker,672,false);
 // Queue these programs in the same batch as the skyline. Upload the
 // printed paper before the first gust without starting an incident.
 prepareAsh=(list,driver)=>{
  if(!plume.visible)list.children.push(...plume.children);
  driver.initTexture(printMap);driver.initTexture(ticketMask.map)
 };
 animators.push((t,dt)=>{
  const enabled=S.event?.kind==='ash'&&!S.travel&&!flight.active;
  plume.visible=enabled;
  if(!enabled){owner=null;ashFront.value.set(0,0,0,0);paperHold.value=0;return}
  if(owner!==S.event){owner=S.event;age=0;releaseTime=S.event.notice?4:0}
  if(!inMotion&&!document.hidden)age+=dt;
  if(S.event.notice&&!inMotion&&!document.hidden)releaseTime+=dt;
  // A letter already read before reloading must not fly in a second time.
  const drift=tour.active?age%10.8-4.16:releaseTime>=4?4:Math.min(0,age-4.16)+releaseTime;
  paperDrift.value=drift;
  paperHold.value=tour.active?0:T.MathUtils.smoothstep(drift,-.54,0)*(1-T.MathUtils.smoothstep(releaseTime,0,.64));
  elapsed.value=age;station.value=S.site;
  east.visible=west.visible=S.site!==2||!!S.detour;
  west.position.y=S.site===1?8.06:5.32;
  ashWeather(ashFront.value,age,gustForce(),tour.lowFlash)
 })
}
