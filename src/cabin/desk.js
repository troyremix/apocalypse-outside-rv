const top=.751;
 // Oiled walnut. Only the reflected practicals reveal the rubbed finish.
 const rubbed=canvasMap(1024,512,(c,w,h)=>{
  let seed=713;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  c.fillStyle='#d6d6d6';c.fillRect(0,0,w,h);
  for(let j=0;j<4800;j++){
   const x=rand()*w,y=rand()*h,long=3+rand()**2*128;
   c.strokeStyle=j%3?'#ffffff24':'#3939391e';c.lineWidth=.48+rand()*.81;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+long*.5,y+rand()*1.6-.8,x+long,y+rand()-.5);c.stroke()
  }
  for(let j=0;j<48;j++){
   c.strokeStyle='#f9f6ea83';c.lineWidth=.38+rand()*.54;c.beginPath();
   c.arc(w*rand(),h*rand(),13+rand()*62,rand()*pi,rand()*pi+.3);c.stroke()
  }
 });
 rubbed.colorSpace=T.NoColorSpace;rubbed.wrapS=rubbed.wrapT=T.MirroredRepeatWrapping;
 const writingTop=new T.MeshPhysicalMaterial({
  map:wal,color:0xffefde,...microSurface.get(wal),normalScale:new T.Vector2(.35,.38),
  roughness:.502,clearcoat:.32,clearcoatRoughness:.365,
  clearcoatRoughnessMap:rubbed,clearcoatNormalMap:microSurface.get(wal).normalMap,
  clearcoatNormalScale:new T.Vector2(.11,.16)
 });
 // The wet road and the high-water line project moving highlights onto
 // the varnish. Evaluate only on this material, in desk/world coordinates.
 const deskMirror={value:new T.Vector4()},deskTide={value:new T.Vector4()},deskPane={value:new T.Vector4()};
 const deskAmber={value:new T.Vector4()};
 const deskReveal={value:new T.Vector2(-1.56,2.6)};
 animators.push(()=>{
  const front=shelterFront.value;
  deskPane.value.set((1-stormShutters.coverage)*(1.-.86*skyNight())*(1.-.68*paneAlert.value.y),wet,front.x,front.y);
  const closed=windowDrape.mix.value;
  if(S.drape===undefined||tour.active||flight.active||S.travel||$('pc').open||benchmark.active)deskReveal.value.set(-1.56,2.6);
  else deskReveal.value.set(-1.395+1.017*closed,2.361-1.964*closed);
 });
 writingTop.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{deskMirror,deskTide,deskPane,deskReveal,deskAmber});
  shader.fragmentShader='uniform vec4 deskMirror,deskTide,deskPane,deskAmber;uniform vec2 deskReveal;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    {
     vec3 camRay=normalize(vViewPosition);
     vec3 woodPos=cameraPosition-inverseTransformDirection(camRay,viewMatrix)*length(vViewPosition);
     float crossGrain=clamp(1.-abs(dot(camRay,normal)),.0,1.);
     float finish=.45+crossGrain*crossGrain*1.26;
     float t=deskTide.w;
     vec2 q=woodPos.xz;
     float rim=smoothstep(-1.03,-.835,-q.y-2.04);
     // Intersect the reflection with the actual opening above the sill.
     // The varnish scatters the window light across the grain. A gust or
     // a falling rain rivulet leaves a moving dark line in the highlight.
     vec3 reflection=inverseTransformDirection(reflect(-camRay,normal),viewMatrix);
     if(reflection.z<-.02&&deskPane.x>0.&&woodPos.y>.744){
      vec2 glass=woodPos.xy+reflection.xy*((-1.79-woodPos.z)/reflection.z);
      vec2 edge=min(glass-vec2(-1.56,.83),vec2(2.6,2.21)-glass);
      float aperture=smoothstep(-.099,.155,min(edge.x,edge.y));
      float shadeX=woodPos.x+reflection.x*((-1.671-woodPos.z)/reflection.z);
      aperture*=smoothstep(-.14,.14,min(shadeX-deskReveal.x,deskReveal.y-shadeX));
      float front=(glass.x-.52-deskPane.w*2.09)*.93;
      float wash=.55+.24*sin(glass.x*39.+sin(glass.y*6.7+t*3.2))
                    +.21*sin(glass.x*22.+t*1.73+sin(7.*glass.y+t));
      float glow=deskPane.x*aperture*(1.-.69*deskPane.z*exp(-front*front));
      glow*=mix(1.,.37+.46*wash,deskPane.y)*(.47+crossGrain*crossGrain*1.56);
      outgoingLight+=glow*vec3(.024,.032,.041)*clamp(1.4-roughnessFactor,.6,1.1);
     }
     // Contact under the permanent leather coaster, also on low quality.
     outgoingLight*=.61+.39*smoothstep(.096,.129,distance(q,vec2(.21,-1.246)));
     if(deskAmber.z>.5){
      vec2 offset=q-deskAmber.xy;
      float foot=length(offset);
      vec3 src=normalize(vec3(-offset.x,.11,-offset.y));
      float ray=pow(max(.0,dot(src,reflection)),13.);
      outgoingLight+=vec3(.84,.36,.096)*deskAmber.w*ray*exp(-foot*3.6)*finish;
      outgoingLight*=.18+.82*smoothstep(.062,.096,foot);
     }
     if(deskTide.z>.001){
      float a=q.x*6.45+q.y*15.36+t*2.76;
      float b=q.y*18.76-q.x*3.36-t*2.45;
      float w=sin(a+.85*cos(b))+sin(b+.64*sin(a*.65))+.26*cos(2.77*a-1.84*b);
      float foam=exp(-3.95*abs(w-.462))+.51*exp(-2.55*abs(w+.65));
      float jet=exp(-1.45*pow(abs(q.x-deskTide.x),2.))*deskTide.y;
      outgoingLight+=vec3(.029,.059,.074)*finish*deskTide.z*rim*(.131+foam)*(.71+jet*1.74);
     }
     if(deskMirror.w>.001){
      vec3 aim=normalize(deskMirror.xyz-woodPos);
      float lobe=pow(max(.0,dot(aim,reflection)),21.);
      outgoingLight+=vec3(.183,.083,.019)*finish*deskMirror.w*lobe;
     }
    }
    #include <opaque_fragment>
  `);
 };
 // Run the long fibres all the way across the writing area, with the
 // figure of the timber on the open side rather than under the computer.
 {
  const slab=grainBox(A,-.335,.715,-1.365,2.45,.072,.839,writingTop,.018,0,1.12,2);
  const {uv,position:p}=slab.geometry.attributes;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const across=z+Math.sign(z)*(.036-y);
   uv.setXY(i,.459+x*.817,.496+across*1.013-.019*x)
  }
 }
 // Flush double stringing, matching the metalwork of the selected finish.
 for(const [z,d] of [[-.986,.0028],[-.994,.0013]]){
  box(A,-.335,.7509,z,2.382,.0006,d+.003,dark);
  box(A,-.335,.7512,z,2.375,.0005,d,inlay)
 }
 box(A,-.335,.665,-1.365,2.403,.029,.785,bronze,.005);
 for(let x of [-1.281,.613]){
  grainBox(A,x,.357,-1.36,.468,.636,.717,dark,.012,1);
  for(let j=0;j<3;j++){
   let y=.154+j*.2;grainBox(A,x,y,-.991,.439,.189,.065,wood,.008);
   box(A,x,y+.01,-.948,.115,.051,.018,bronze,.004);
   box(A,x,y+.012,-.938,.095,.032,.004,0xc5b290);
   nameplate(A,x,y+.012,-.9356,.091,.029,inkMap(432,139,'#c5b390','#534734',['JOURNAL','CABLES','PAPER','FILM','LETTERS','TOOLS'][x<0?j:3+j]));
   for(let s of [-1,1])cyl(A,x+s*.053,y+.011,-.937,.003,.006,brass,.003,10,Q);
   rod(A,[x-.069,y-.019,-.918],[x+.069,y-.019,-.918],.007,brass);
   for(let e of [-1,1])box(A,x+e*.066,y-.018,-.934,.009,.019,.047,bronze)
  }
 }
 grainBox(A,-.22,.42,-1.747,1.7,.57,.08,dark,.01);
 box(A,-.335,.48,-1.69,1.31,.312,.06,ebony,.027);
 for(let i=0;i<35;i++)box(A,-.933+i*.035,.48,-1.647,.009,.305,.054,iron,.003);
 box(A,-.335,.697,-.945,2.415,.003,.004,inlay);
 box(A,-.335,.686,-.951,2.405,.003,.003,ebony);
 // Curved reading lamp in olive enamel, cast weighted base, porcelain diffuser.
 const task=group(A,-1.227,top,-1.43);
 cyl(task,0,.019,0,.124,.038,iron,.113);
 cyl(task,0,.042,0,.114,.018,enamel,.084);ring(task,0,.045,0,.096,.004,brass,Q);
 cyl(task,0,.247,0,.014,.403,bronze,.012);cyl(task,0,.144,0,.023,.197,enamel,.019);
 for(let y of [.058,.216,.424])cyl(task,0,y,0,.024,.015,brass);
 tube(task,[[0,.42,0],[.014,.545,0],[.083,.612,.019],[.21,.618,.05],[.262,.549,.058]],.013,brass);
 cyl(task,.262,.554,.058,.031,.076,enamel);
 const shade=lathe(task,.262,.406,.058,[[.179,.001],[.178,.02],[.161,.057],[.122,.105],[.061,.131],[.03,.135],[0,.14]],enamel,66);
 shade.material.side=T.DoubleSide;
 const lampLens=litColor(0xffd696,4,.18),lampBulb=litColor(0xffdea6,2.3,.11);
 ring(task,.262,.406,.058,.179,.005,brass,Q);cyl(task,.262,.408,.058,.176,.006,lampLens,.176,64);
 ball(task,.262,.407,.058,.084,.017,.084,lampBulb);
 tube(task,[[0,.019,0],[-.071,.007,-.136],[.226,.008,-.229],[.406,.008,-.187]],.004,rubber);
 for(let i=0;i<3;i++)goldBand(task,0,.156+i*.007,0,.021,.0011);
 // Two detents on the front of the green enamel base. Keep the pointer
 // outside the static cabin batch so its position follows the saved setting.
 cyl(task,.068,.057,.019,.017,.021,brass,.016,32);
 for(const dir of [-1,1]){
  const mark=box(task,.068+dir*.017,.0515,.003,.002,.002,dir>0?.011:.006,brass);
  mark.rotation.y=-dir*.81
 }
 const readDial=group(scene,-1.159,top+.068,-1.411);
 box(readDial,0,0,-.006,.0026,.002,.015,ebony,.0008);
 goldBand(task,.262,.446,.058,.172,.0017);
 goldBand(task,.262,.449,.058,.171,.0016);
 goldBand(task,.262,.547,.058,.034,.003);
 for(let j=0;j<26;j++){
  const t=tau*j/26;
  const vent=box(task,.262+.072*Math.sin(t),.529,.058+.072*Math.cos(t),.003,.004,.018,rubber,.0011);vent.rotation.set(.416,t,0,'YXZ')
 }
 const deskSpot=new T.SpotLight(0xffd496,2.1,1.56,1.19,.83,1.9);
 deskSpot.position.set(-.965,1.143,-1.367);deskSpot.target.position.set(-.693,.73,-1.238);scene.add(deskSpot,deskSpot.target);lamps.push([deskSpot,2.1]);
 deskSpot.castShadow=true;deskSpot.shadow.mapSize.set(1024,1024);deskSpot.shadow.camera.near=.036;deskSpot.shadow.bias=-.00005;deskSpot.shadow.normalBias=.004;
 const readFill=lamp(A,-.957,1.061,-1.345,.146,1.42,0xffbe79);
 const filmBounce={base:readFill.position.clone(),color:new T.Color(),amount:0};
 function screenSpill(){
  // Blend the monitor with the reading light's indirect bounce, leaving
  // the task spot, its shadow map and the lamp switch entirely independent.
  const {base,color,amount}=filmBounce;
  readFill.position.copy(base);
  if(!amount)return;
  const mix=amount/(amount+readFill.intensity);
  readFill.position.x+=.297*mix;
  readFill.position.y-=.057*mix;
  readFill.position.z+=.073*mix;
  readFill.color.lerp(color,mix);readFill.intensity+=amount
 }
 // Lighting also runs during scene construction, before any dialogs exist.
 let lastReading=null,aimLeft=false,listeningView=false;
 function readingLight(dimMul){
  const low=S.readLow;
  if(low!==lastReading||aimLeft!==listeningView){
   aimLeft=listeningView;
   lastReading=low;
   readDial.rotation.y=low?.81:-.81;
   deskSpot.angle=aimLeft?.86:low?.42:1.19;
   deskSpot.penumbra=low?.62:.83;
   if(aimLeft)deskSpot.target.position.set(-1.39,.84,-1.04);
   else deskSpot.target.position.set(low?-.344:-.693,.73,low?-1.142:-1.238);
   renderer.shadowMap.needsUpdate=true
  }
  // The general lighting pass has already applied mood, cabin dimmer and L.
  readingSpill.value=(low?.19:1)*dimMul;
  if(aimLeft){deskSpot.intensity*=.67;readFill.intensity*=1+1.8*nightFade}
  if(!low)return;
  deskSpot.intensity*=.34;
  readFill.intensity*=.16;
  const light=lerp(1,.19,level);
  lampLens.color.multiplyScalar(light);lampBulb.color.multiplyScalar(light)
 }
 action('light','调节阅读灯',-.957,1.238,-1.369,.207,2.7);
 // Laptop running a physical, changeable route terminal
 // Allow a finger's width between the chassis and the open journal.
 const laptop=group(A,-.733,top,-1.329,.275);
 laptop.scale.setScalar(1.15);
 box(laptop,0,.011,0,.398,.022,.26,iron,.01,2);
 box(laptop,0,.021,0,.383,.004,.253,slate,.004);
 box(laptop,0,.024,.069,.14,.002,.081,iron,.003);
 // Recessed mechanical deck. The same moulded keycaps and legends fit both computers.
 const keyLayout=[
  [['esc',1.12],'1','2','3','4','5','6','7','8','9','0','−','+',['←',1.7]],
  [['tab',1.48],'Q','W','E','R','T','Y','U','I','O','P','[',']',['\\',1.39]],
  [['caps',1.67],'A','S','D','F','G','H','J','K','L',';',"'",['return',2.16]],
  [['shift',2.16],'Z','X','C','V','B','N','M',',','.','/',['shift',2.65]],
  [['ctrl',1.25],'fn',['alt',1.14],['',6.27],['alt',1.14],'←','↑','↓','→']
 ].map(keys=>keys.map(s=>typeof s==='string'?[s,1]:s));
 const keyAtlas=canvasMap(1536,568,(c,w,h)=>{
  for(let i=0;i<keyLayout.length;i++)for(let j=0;j<keyLayout[i].length;j++){
   const label=keyLayout[i][j][0];c.fillStyle=i+j===0?'#64452e':'#222629';c.fillRect(j*96,i*96,96,96);
   c.fillStyle='#ddceb1';c.font=(label.length>1?'bold 28px':'bold 41px')+' Arial';c.textAlign='center';c.fillText(label,j*96+48,i*96+58,82)
  }
 });
 const engraved=new T.MeshStandardMaterial({map:keyAtlas,roughness:.75,emissiveMap:keyAtlas,emissive:0xb3a68d,emissiveIntensity:.42});
 function keyboard(g,x,y,z,w,d,thick){
  const deck=group(g,x,y,z),rowH=d/5;
  box(deck,0,-.001,0,w+.005,.002,d+.004,rubber,.001);
  for(let n=0;n<keyLayout.length;n++){
   const row=keyLayout[n],unit=w/row.reduce((s,a)=>s+a[1],0);
   let pos=-w/2;
   for(let j=0;j<row.length;j++){
    let [s,k]=row[j],px=pos+unit*k/2,pz=(n-2)*rowH,W=unit*k-.002,H=rowH-.002;
    const cap=box(deck,px,thick/2,pz,W,thick,H,engraved,Math.min(.0016,thick*.45),1);
    // Attach the printed legends directly to each sculpted key, including its curved bevel.
    const shape=cap.geometry.attributes.position,uv=cap.geometry.attributes.uv;
    for(let a=0;a<shape.count;a++){
     const u=clamp(.5+shape.getX(a)/Math.min(W,.027),0,1),v=clamp(.5+shape.getZ(a)/H,0,1);
     uv.setXY(a,(j*96+2+92*u)/1536,1-(n*96+2+92*v)/568);
    }
    pos+=unit*k
   }
  }
 }
 keyboard(laptop,0,.0233,-.047,.359,.122,.0028);
 roundSeam(laptop,0,.025,.069,.141,.082,.006,bronze,.00051,-Q);
 for(let x of [-.19,.19])for(let z of [.065,.081])box(laptop,x,.014,z,.023,.005,.009,rubber,.002);
 box(laptop,.14,.0236,.093,.031,.001,.0019,litColor(0xf1ca88,.94,.31));
 const screen=group(laptop,0,.023,-.12);screen.rotation.x=-.234;
 box(screen,0,.123,0,.399,.245,.014,ebony,.007,3);
 cyl(laptop,0,.019,-.118,.011,.312,iron,.011,20,0,Q);
 cyl(screen,0,.24,.0074,.0022,.001,nickel,.0022,16,Q);
 cyl(screen,0,.24,.008,.0017,.001,ebony,.0017,16,Q);
 roundSeam(screen,0,.128,.00755,.379,.215,.006,iron,.00071);
 // Cartographic relief, plotted once. The active campsite moves when the coach does.
 function terrainInk(c,w,h,paper=false){
   const palette=paper?['#b7ad90','#d5c8a5','#ded3b5','#a6ae9a']:['#2d3939','#33423f','#414e48','#1b3037'];
   c.save();c.scale(w/1120,h/480);c.beginPath();c.rect(0,0,1120,480);c.clip();
   c.fillStyle=palette[0];c.fillRect(0,0,1120,480);
   for(let k=0;k<3;k++){
    const base=[369,613,858][k];
    c.beginPath();c.moveTo(base,0);
    for(let j=0;j<=243;j++){
     let a=j/243;c.lineTo(base+92*Math.sin(a*10+k)+47*Math.sin(a*20+1)+23*Math.sin(47*a+k)+13*Math.sin(a*95+k),a*480)
    }
    c.lineTo(1120,480);c.lineTo(1120,0);c.fillStyle=palette[k+1];c.fill();
   }
   for(let n=-24;n<64;n++){
    const pts=[];
    for(let j=0;j<=208;j++){
     let x=j*5.43,y=n*12+46*Math.sin(x*.016+n*.067)+14*Math.cos(x*.033+n*.091)+5*Math.sin(.073*x+n*.144)+Math.cos(.158*x+n*.241)*3;
     y+=127*Math.cos(.004*x+n*.025)-130*Math.exp(-(((x-290)/111)**2));
     pts.push([x,y])
    }
    strokePath(c,pts,paper?'#71644377':'#a4ac984a',n%5===0?2.4:1.07)
   }
   for(let i=0;i<=16;i++)strokePath(c,[[i*70,0],[i*70,480]],paper?'#64605055':'#d0e2d427',1.2);
   for(let i=0;i<=7;i++)strokePath(c,[[0,i*70],[1120,i*70]],paper?'#64605055':'#d0e2d427',1.2);
   const road=[[0,344],[145,365],[194,299],[253,262],[287,213],[351,204],[428,248],[486,208],[535,109],[581,89],[642,120],[706,191],[782,196],[813,236],[894,286],[948,365],[1054,366],[1120,415]];
   const active=[2,8,14];c.lineCap='round';c.lineJoin='round';
   strokePath(c,road,paper?'#ede1cb':'#17221d',11);strokePath(c,road,paper?'#8a3829':'#eda95b',4.8);
   for(let i of active){
    const [x,y]=road[i];c.beginPath();c.arc(x,y,11,0,tau);c.fillStyle=paper?'#a65542':'#edd3a2';c.fill();
    c.strokeStyle=paper?'#ece3c5':'#111f22';c.lineWidth=3;c.stroke()
   }
   c.restore()
 }
 const routeField=canvasMap(1120,480,(c,w,h)=>terrainInk(c,w,h));
 const display=canvasMap(1120,653,()=>{});
 function redraw(){
  const c=display.image.getContext('2d'),site=S.site;
  c.fillStyle='#111b1f';c.fillRect(0,0,1120,653);c.drawImage(routeField.image,0,80);
  const shade=c.createLinearGradient(0,80,0,561);shade.addColorStop(0,'#020a1055');shade.addColorStop(.62,'#020a1008');shade.addColorStop(1,'#020a10ba');
  c.fillStyle=shade;c.fillRect(0,80,1120,480);
  for(let i=0;i<3;i++){
   const [x,y]=[[194,379],[535,189],[894,366]][i];
   if(i===site){
    c.beginPath();c.arc(x,y,24,0,tau);c.lineWidth=3;c.strokeStyle='#fad19e';c.stroke();
    c.beginPath();c.arc(x,y,36,0,tau);c.strokeStyle='#ffce8066';c.stroke()
   }
   c.font='bold 25px monospace';c.fillStyle=i===site?'#ffdfa5':'#dad8c7';
   c.textAlign='center';c.shadowColor='#000';c.shadowBlur=8;
   c.fillText(['NORTH PASS','PIER NINE','FIR RIDGE'][i],x,y+64);c.shadowBlur=0
  }
  c.textAlign='left';etchedPeak(c,65,44,.41,'#f2c592');
  c.font='bold 32px monospace';c.fillStyle='#e6dbbd';c.fillText('ROVER  07',124,51);
  c.fillStyle='#96a394';c.font='24px monospace';c.fillText('FIELD ROUTE',347,50);
  c.fillStyle='#d5dace';c.textAlign='right';c.font='bold 29px monospace';c.fillText(weatherInfo()[1]+'   '+weatherInfo()[0]+'°C',1082,52);
  c.fillStyle='#b7c7b7';c.font='27px monospace';c.textAlign='left';c.fillText('CAMP  /  '+String(S.hour).padStart(2,'0')+':00',44,618);
  c.fillStyle='#e7d5b4';c.fillText('23°C',680,618);c.fillText(Math.round(100*S.bag.energy/powerMax())+'%',980,618);
  for(let i=0;i<9;i++){c.fillStyle=i/9<S.bag.energy/powerMax()?'#b2c3ad':'#2a3736';c.fillRect(819+16*i,596,12,20)}
  display.needsUpdate=true;
 }
 redraw();
 const monitorPanel=face(screen,0,.128,.0076,.377,.213,.005,basic(0xffffff,{map:display}));
 monitorPanel.updateWorldMatrix(true,false);
 const monitorWorld=monitorPanel.matrixWorld.clone();
 action('pc','使用电脑',-.765,.914,-1.511,.204,2.75);
 // A bound field journal. Left page is the route chart, right page the station notes.
 const journalLeaf=[0,1].map(side=>canvasMap(768,1024,(c,w,h)=>{
  c.fillStyle='#e7dcc2';c.fillRect(0,0,w,h);
  const grad=c.createLinearGradient(side?0:w,0,side?w:0,0);
  grad.addColorStop(0,'#43240864');grad.addColorStop(.07,'#785b3515');grad.addColorStop(.48,'#fcf6ee06');grad.addColorStop(1,'#ad86531c');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let i=0;i<14000;i++){c.fillStyle=i%3?'#81604814':'#eeeeee26';c.fillRect(millRand()*w,millRand()*h,2,1)}
  c.fillStyle='#59432d';c.font='22px Georgia';c.fillText(side?'CHAPTER   II    /    THE LONG WINTER':'ROAD ATLAS    /    NORTHERN PASS',58,72);
  c.fillRect(53,89,660,2);c.fillRect(53,919,660,2);c.font='26px Georgia';c.fillText(side?'87':'86',367,968);
  if(!side){
   c.save();c.translate(66,112);terrainInk(c,635,513,true);c.restore();
   c.strokeStyle='#695034';c.strokeRect(65,111,637,515);
   c.fillStyle='#483922';c.font='bold 25px Georgia';c.fillText('I    松岭',126,473);c.fillText('II   北港',331,199);c.fillText('III    枞林',560,467);
   strokePath(c,[[82,593],[278,593]],'#463924',6);for(let i=0;i<=4;i++)c.fillRect(82+i*49,583,3,16);
   c.fillStyle='#7e5134';c.font='bold 39px Georgia';c.fillText('07   /   松岭隘口',70,715);
   c.font='29px SimSun,serif';c.fillStyle='#57422d';
   c.fillText('北行的高架已经断了。山谷里，',70,793);c.fillText('沿岸的三座电台仍有人等着回信。',70,847);
   c.save();c.translate(613,723);c.rotate(.167);c.strokeStyle='#984431b9';c.lineWidth=4;
   for(let r of [67,76]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
   etchedPeak(c,0,0,.64,'#984431b9');
   c.fillStyle='#984431b9';c.font='bold 18px monospace';c.fillText('ROVER 07',-42,47);c.restore()
  }else{
   c.fillStyle='#59452f';c.font='bold 45px SimSun,serif';c.fillText('窗边来信',80,167);
   c.font='27px SimSun,serif';
   for(let [j,s] of [
    '停在山口的第一晚，车顶的雪下得很响。',
    '炉子里的汤咕嘟咕嘟，两扇窗都蒙上了雾。',
    '我擦出一小块玻璃，向山下望去。',
    '',
    '对面的楼里，有人把灯开了又关，整整三次。',
    '我也用桌上的灯，轻轻回了三下。',
    '',
    '那一晚，我觉得这场雪也没那么漫长。'
   ].entries())c.fillText(s,81,241+j*47,604);
   c.save();c.translate(384,735);c.rotate(-.066);
   c.fillStyle='#755e3847';c.fillRect(-215,-115,449,262);c.fillStyle='#f5eed8';c.fillRect(-222,-123,444,258);
   const im=forest.image;c.drawImage(im,im.width*.205,0,im.height*.917,im.height*.492,-208,-109,416,211);
   c.fillStyle='#98774633';c.fillRect(-208,-109,416,211);c.fillStyle='#cdb889a1';c.fillRect(-64,-144,128,39);c.restore()
  }
 }));
 const spread=group(A,-.277,top,-1.151,-.175);
 // Brass pencil in the same furniture batch as the journal.
 {
  const pencil=group(spread,.225,.0064,0,-.043);
  const section=(z,l,r,m,r2=r)=>cyl(pencil,0,0,z,r,l,m,r2,18,Q);
  section(-.009,.118,.0061,enamel);
  section(.057,.021,.0062,brass,.0056);
  section(.071,.008,.0056,bronze,.0014);
  section(.076,.0027,.0011,ebony);
  for(let i=0;i<8;i++)section(.049+.0023*i,.00069,.00616,bronze);
  section(-.06,.0026,.00634,brass);
  section(-.071,.006,.0061,brass,.0062);
  section(-.078,.008,.0049,bronze);
  tube(pencil,[[0,.005,-.062],[0,.0084,-.057],[0,.0081,-.029],[0,.0062,-.025]],.00128,brass,9);
 }
 grainBox(spread,0,.006,0,.397,.012,.255,leather,.005,0,.293);
 for(let s of [-1,1]){
  for(let i=0;i<5;i++)box(spread,.095*s,.0125+i*.0023,.0001*i,.187-.0004*i,.00225,.246+.0003*i,i%2?0xc5ae89:0xddc6a1,.00062);
  const pg=new T.PlaneGeometry(.195,.249,46,17),p=pg.attributes.position;
  for(let i=0;i<p.count;i++){
   let X=p.getX(i),a=p.getY(i)/.1245,v=clamp((1+X*s/.0975)*.5,0,1),dog=Math.max(0,v+a-1.685);
   p.setZ(i,.026+.012*Math.sin(Math.pow(v,.52)*pi)-.002*v+.0007*Math.sin(a*3+v*7)+.067*dog*dog)
  }
  for(let side of [-1,1]){
   const strip=new T.PlaneGeometry(.195,.016,46,1),vtx=strip.attributes.position;
   for(let j=0;j<vtx.count;j++){
    const a=pg.attributes.position,idx=(side>0?17*47:0)+j%47;
    vtx.setXYZ(j,a.getX(idx),j<47?a.getZ(idx)-.00009:.021,.1238*side);
   }
   strip.computeVertexNormals();mesh(spread,strip,mat(0xd8c5a3,{side:T.DoubleSide,roughness:.94}),.0975*s,0,0)
  }
  pg.computeVertexNormals();mesh(spread,pg,new T.MeshStandardMaterial({map:journalLeaf[s===1?1:0],roughness:.962}),.0975*s,0,0,-Q);
 }
 roundSeam(spread,0,.011,0,.391,.25,.007,stitch,.00051,-Q);
 box(spread,.06,.012,.117,.011,.001,.089,0x723a30).rotation.y=-.091;
 box(spread,.056,.013,.157,.012,.001,.003,inlay).rotation.y=-.091;
 batchLocalJournal(spread);
 function batchLocalJournal(g){
  const transform=g.position.clone(),r=g.rotation.clone();
  g.position.set(0,0,0);g.rotation.set(0,0,0);batch(g);g.position.copy(transform);g.rotation.copy(r)
 }
 const cupX=.21,cupZ=-1.246;
 cyl(A,cupX,top+.004,cupZ,.103,.01,leather);
 goldBand(A,cupX,top+.008,cupZ,.099,.0019,bronze);
 for(let j=0;j<61;j++){
  const pos=t=>[cupX+Math.cos(t)*.092,top+.00925,cupZ+Math.sin(t)*.092];
  rod(A,pos(j*tau/61),pos((j+.61)*tau/61),.00059,stitch,5)
 }
 const porcelainMap=canvasMap(2048,512,(c,span,h)=>{
  const w=span/2;
  c.fillStyle='#e4dac1';c.fillRect(0,0,w,h);
  const dip=c.createLinearGradient(0,0,0,h);dip.addColorStop(0,'#594121');dip.addColorStop(.038,'#a38659');dip.addColorStop(.105,'#dec7a1');dip.addColorStop(.42,'#f1e6ce');dip.addColorStop(.78,'#ebdec9');dip.addColorStop(.98,'#cbb48e');dip.addColorStop(1,'#614634');
  c.fillStyle=dip;c.fillRect(0,0,w,h);
  for(let i=0;i<7500;i++){
   c.fillStyle=i%3?'#754a2d34':'#fff7ee63';c.beginPath();c.arc(millRand()*w,millRand()*h,millRand()*1.97,0,tau);c.fill()
  }
  // One glaze, two UV islands. The inner wall stays unprinted.
  c.drawImage(c.canvas,0,0,w,h,w,0,w,h);
  for(let x of [64,576]){
   etchedPeak(c,x,261,.666,'#6e5b43');c.textAlign='center';c.fillStyle='#6e5b43';c.font='bold 18px Georgia';c.fillText('R O V E R   0 7',x,303)
  }
 });
 const ceramic=new T.MeshPhysicalMaterial({map:porcelainMap,bumpMap:grain,bumpScale:.000068,
  roughness:.385,color:0xfff8f0,clearcoat:.47,clearcoatRoughness:.205,ior:1.46});
 const drinkCup=group(decor,cupX,top+.011,cupZ);
 const china=lathe(drinkCup,0,0,0,[[0,.002],[.044,.002],[.047,.004],[.047,.006],[.052,.007],[.058,.016],[.061,.039],[.063,.087],[.064,.122],[.065,.134],[.064,.14],[.062,.142],[.0595,.141],[.058,.136],[.055,.052],[.05,.022],[0,.022]],ceramic,72);
 china.rotation.y=-.707;
 const porcelain=china.geometry.attributes;
 for(let i=0;i<porcelain.position.count;i++){
  const inner=i%china.geometry.parameters.points.length>=12;
  porcelain.uv.setXY(i,(inner?.5:0)+.001+.498*porcelain.uv.getX(i),porcelain.position.getY(i)/.142)
 }
 tube(drinkCup,[[.058,.117,0],[.088,.118,0],[.105,.097,0],[.1,.063,0],[.084,.044,0],[.053,.034,0]],.0089,ivory,38);
 goldBand(drinkCup,0,.141,0,.062,.00138,bronze);
 goldBand(drinkCup,0,.005,0,.047,.00142,clay);
 const brewMaps=[0,1].map(coffee=>canvasMap(512,512,(c,w,h)=>{
  const g=c.createRadialGradient(228,256,67,252,256,257);
  g.addColorStop(0,coffee?'#5e311b':'#431e10');g.addColorStop(.864,coffee?'#a86332':'#682c0c');g.addColorStop(1,coffee?'#d5a16b':'#ab5712');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<173;i++){
   const a=millRand()*tau,r=249-millRand()**3*24;
   c.strokeStyle=coffee?'#e7bc7c99':'#e6c49569';c.lineWidth=1.7;c.beginPath();
   c.arc(256+Math.cos(a)*r,256+Math.sin(a)*r,1+millRand()*4.6,0,tau);c.stroke()
  }
  if(coffee){
   c.fillStyle='#eed6aa';c.save();c.translate(256,256);c.rotate(.412);
   for(let i=0;i<8;i++)for(let s of [-1,1]){
    const x=(i+1)*18,y=121-i*29;
    c.beginPath();c.moveTo(0,y);c.bezierCurveTo(s*x,y-9,s*1.422*x,y-59,s*.711*x,y-80);
    c.bezierCurveTo(s*x*.681,y-49,s*x*.518,y-38,0,y-10);c.fill()
   }
   strokePath(c,[[0,155],[0,-148]],'#efd7ac',7);c.restore()
  }
 }));
 // A free surface in mug coordinates, ending on the actual inner wall.
 // Rebuild its rings only for the short lift, refill or a pressure pulse.
 const liquid=new T.MeshPhysicalMaterial({map:brewMaps[0],roughness:.236,metalness:0,ior:1.338,specularIntensity:.265,specularColor:0xffecd9});
 const brew=group(drinkCup,0,.124,0);
 // Intersect the reflected ray with the real window aperture. The near
 // ceramic wall masks the sky as the drink level falls below the rim.
 const glassInTea={value:new T.Vector2()};
 liquid.onBeforeCompile=shader=>{
  shader.uniforms.glassInTea=glassInTea;
  shader.fragmentShader='uniform vec2 glassInTea;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 viewTea=normalize(vViewPosition);
    vec3 rayTea=inverseTransformDirection(reflect(-viewTea,normal),viewMatrix);
    if(rayTea.z<-.05 && rayTea.y>.025 && glassInTea.x>.001){
      vec3 srcTea=cameraPosition-inverseTransformDirection(viewTea,viewMatrix)*length(vViewPosition);
      vec2 paneTea=srcTea.xy+rayTea.xy*((-1.791-srcTea.z)/rayTea.z);
      vec2 edgeTea=abs(paneTea-vec2(.52,1.518));
      vec2 apertureTea=1.-smoothstep(vec2(1.96,.612),vec2(2.08,.699),edgeTea);
      vec2 rimTea=(vMapUv-.5)*vec2(.116,-.116)+rayTea.xz*glassInTea.y/rayTea.y;
      float visibleTea=1.-smoothstep(.051,.061,length(rimTea));
      float reflectionTea=.021+.82*pow(1.-clamp(dot(normal,viewTea),0.,1.),5.);
      outgoingLight+=vec3(.71,.835,.961)*glassInTea.x*reflectionTea*visibleTea*apertureTea.x*apertureTea.y;
    }
    #include <opaque_fragment>
   `);
 };
 const setTeaSurface=(()=>{
  const rings=12,sectors=80,n=rings*sectors+1;
  const g=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(n*3),3),uv=new T.BufferAttribute(new Float32Array(n*2),2),ix=[];
  xyz.setUsage(T.DynamicDrawUsage);g.setAttribute('position',xyz);g.setAttribute('uv',uv);
  const rays=[];
  uv.setXY(0,.5,.5);
  const index=(i,j)=>i===0?0:1+(i-1)*sectors+j%sectors;
  for(let j=0;j<sectors;j++){
   const a=tau*j/sectors,x=Math.cos(a),z=-Math.sin(a);
   rays.push([x,z]);
   for(let i=1;i<=rings;i++){
    const id=index(i,j),p=index(i,j+1),inside=index(i-1,j);
    uv.setXY(id,.5+x*i/rings*.5,.5-z*i/rings*.5);
    ix.push(inside,id,p);
    if(i>1)ix.push(inside,p,index(i-1,j+1))
   }
  }
  g.setIndex(ix);g.boundingSphere=new T.Sphere(V(),.104);
  const film=mesh(brew,g,liquid,0,0,0);film.castShadow=false;
  const radius=y=>y<.052?.05+.005*clamp((y-.022)/.03,0,1):.055+.003*clamp((y-.052)/.084,0,1);
  let prev=-1,flat=false;
  const ringShift=new Float32Array(rings+1);
  return (height,theta,t,pulse=-1,strength=1)=>{
   const ripple=pulse>=0&&pulse<.87;
   if(prev===height&&flat&&t<0&&!ripple)return;
   flat=t<0&&!ripple;prev=height;
   if(ripple){
    const amplitude=.00186*strength*(1-Math.exp(-pulse*48))*Math.exp(-pulse*4.9);
    for(let i=0;i<=rings;i++){
     const r=i/rings;
     ringShift[i]=amplitude*(1-r*r)*Math.sin(13.8*r-35*pulse)*T.MathUtils.smoothstep(pulse,.17*r,.17*r+.044)
    }
   }
   const slope=Math.tan(theta),h=height+.0011;
   const decay=(s,k)=>s<0?0:Math.exp(-s*k);
   const impact=t<0?0:.00041*decay(t-.32,4)+.00058*decay(t-.866,5)+.00055*decay(t-1.516,5)+.00048*decay(t-2.122,12);
   xyz.setXYZ(0,0,.0011+impact*Math.sin(-t*29)+(ripple?ringShift[0]:0),0);
   for(let j=0;j<sectors;j++){
    const [x,z]=rays[j],k=z*slope;
    let limit=radius(h);
    for(let i=0;i<4;i++)limit=radius(h+limit*k);
    if(k<0)limit=Math.min(limit,Math.max(.0001,(h-.02185)/-k));
    for(let i=1;i<=rings;i++){
     const f=i/rings,d=(limit+.00032)*f;
     const y=.0011+d*k+impact*(1-f*f)*Math.sin(f*9.4-t*29+f*(x*3.6+z*2.41))+.00037*Math.pow(f,19);
     xyz.setXYZ(index(i,j),x*d,y+(ripple?ringShift[i]:0),z*d)
    }
   }
   xyz.needsUpdate=true;g.computeVertexNormals()
  }
 })();
 setTeaSurface(.124,0,-1);
 animators.push(()=>{
  liquid.map=S.blend?.served?milkFoam.map(S.blend.base,S.blend.milk):brewMaps[S.drink==='咖啡'?1:0];
  const sky=skyGlow.intensity*(1-.39*wet)+skyFlash()*.61;
  const level=(1-stormShutters.coverage)*(1-T.MathUtils.smoothstep(Math.abs(drinkCup.rotation.x),.018,.18));
  glassInTea.value.set(sky*level,.141-brew.position.y)
 });
 action('tea','喝一口热茶',cupX,.843,cupZ,.139,2.5);
 // A thin sheet of rising vapour. It follows the current cup rim, stays vertical as
 // the cup tips, and disappears with the last sip. One draw call for all strands.
 const steamTex=canvasMap(128,128,(c)=>{let g=c.createRadialGradient(64,64,0,64,64,63);g.addColorStop(0,'#fffef2c0');g.addColorStop(.45,'#fffef269');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)});
 const warmth={value:0};
 const vapourMat=new T.ShaderMaterial({
  uniforms:{t:tm,heat:warmth,light:watt,night:horizon.night},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`varying vec2 xy;
   void main(){
    xy=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
    p.x+=position.x; p.xyz+=mat3(viewMatrix)*vec3(0.,position.y,0.);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying vec2 xy;uniform float t,heat,light,night;
   float thread(float x,float y,float seed){
    float s=y*1.43-t*(.48+seed*.028);
    float offset=.047*sin(seed*4.8)+(.045+.06*y)*sin(s*6.4+seed)
       +(.04+.047*y)*sin(s*3.7-seed*2.+t*.31)+.013*cos(s*16.+seed);
    float blur=.018+.053*y+.028*(.5+.5*cos(7.1*s+seed));
    float d=(x-offset)/blur;
    return exp(-d*d)*(.52+.22*cos(s*5.63+seed)+.26*sin(s*7.72-seed));
   }
   void main(){
    float y=xy.y,x=xy.x-.5-.06*sin(1.36*t-6.*y)*y;
    float vapor=thread(x,y,.31)+thread(x,y,2.34)*.77+thread(x,y,4.57)*.78;
    float corn=exp(-x*x/(.014+.027*y));
    float a=smoothstep(.005,.11,y)*(1.-smoothstep(.18,1.,y))*(.141*vapor+.048*corn);
    vec3 steam=mix(vec3(.75,.844,.94)*(1.-.86*night),vec3(1.14,1.016,.84),light);
    gl_FragColor=vec4(steam,heat*a);
   }`
 });
 const plume=new T.Mesh(new T.PlaneGeometry(.318,.332).translate(0,.166,0),vapourMat);
 plume.renderOrder=4;plume.frustumCulled=false;vfx.add(plume);
 function syncCupSteam(){
  plume.visible=brew.visible;
  if(!plume.visible)return;
  plume.position.set(0,.134,0).applyQuaternion(drinkCup.quaternion).add(drinkCup.position);
  warmth.value=(.72+.25*tea+.393*brassHeat.value)*clamp(cam.position.distanceTo(drinkCup.position)*3-.51,0,1)
 }
 const travelNotes=group(decor);
 for(let i=0;i<3;i++){
  const tome=group(travelNotes,0,.019+i*.037,0,i*.095-.09);
  box(tome,0,0,0,.212,.028,.154,0xc4b195,.003);
  for(let s of [-1,1])grainBox(tome,0,s*.016,0,.222,.005,.162,[leather,sage,taupe][i],.002,0,.23);
  grainBox(tome,0,0,-.076,.222,.036,.013,[leather,sage,taupe][i],.006,0,.25);
  if(i===2){
   const cover=nameplate(tome,0,.019,0,.139,.075,inkMap(404,232,'#655b49','#d5bf93','NORTH','NOTES  /  07'));
   cover.rotation.x=-Q
  }
 }
 // Task chair, with bent tubing and saddle leather.
 const chair=group(A,-.189,0,-.586);
 for(let a of [-1,1]){
  tube(chair,[[a*.236,.028,.238],[a*.236,.029,-.189],[a*.233,.085,-.222],[a*.233,.432,-.207],[a*.227,.44,.21],[a*.224,.493,.247],[a*.214,.752,.266]],.016,bronze,42)
 }
 grainBox(chair,0,.482,0,.562,.124,.506,leather,.06,0,.435,4);
 grainBox(chair,0,.435,0,.563,.043,.512,dark,.019);
 grainBox(chair,0,.752,.245,.56,.336,.116,leather,.058,0,.403,5).rotation.x=.108;
 grainBox(chair,0,.726,.305,.555,.19,.027,wood,.013).rotation.x=.108;
 action('desk','坐到窗前',-.19,.70,-.401,.395,2.25);
