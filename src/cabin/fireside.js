// The stove is built in its own coordinates (door faces +Z). The flue, grate,
// fuel, split logs and reflected glass have independent physical depths.
function makeFireside(parent,ease,restingCup){
 const room=group(parent,-1.18,0,1.48,Q),fixed=new T.Group(),draft=new T.Group(),pot=new T.Group();
 const cast=pbrCastIron,black=mat(0x170f0a,{roughness:.85}),aged=metal(0x875838,.63,.43);
 const enamel=metal(0x25403f,.38,.42);
 let state=6073;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 box(fixed,0,.035,0,2.24,.07,.82,pbrSlate,.014);
 for(const s of [-1,1]){
  for(const v of [-1,1]){
   const x=s*.267,z=v*.19;
   cyl(fixed,x,.141,z,.029,.147,cast,.022,12);
   cyl(fixed,x,.088,z,.031,.009,aged,.031,16);
   cyl(fixed,x,.195,z,.029,.017,aged,.032,16)
  }
  box(fixed,s*.304,.495,0,.066,.594,.479,cast,.014,3);
  box(fixed,s*.275,.536,.002,.021,.406,.407,black,.008)
 }
 box(fixed,0,.488,-.224,.592,.56,.044,cast,.009);
 box(fixed,0,.526,-.202,.544,.388,.018,black);
 for(let i=-5;i<=5;i++)box(fixed,i*.046,.533,-.188,.006,.381,.011,metal(0x3a2015,.17,.69),.003);
 box(fixed,0,.273,0,.669,.149,.494,cast,.012,3);
 box(fixed,0,.75,0,.665,.084,.493,cast,.009);
 box(fixed,0,.803,0,.702,.034,.537,cast,.012,3);
 box(fixed,0,.204,0,.694,.027,.518,aged,.006);
 for(const y of [.228,.732,.79])box(fixed,0,y,.249,.655,.006,.009,aged,.002);
 // The dark gasket covers the edge of the laminated glass.
 rim(fixed,0,.524,.235,.633,.431,.052,.064,.033,cast);
 rim(fixed,0,.524,.265,.549,.349,.038,.009,.007,brass);
 rim(fixed,0,.524,.255,.514,.317,.026,.013,.011,black);
 for(const s of [-1,1]){
  cyl(fixed,-.305,.524+s*.124,.268,.014,.076,aged);
  for(const k of [-1,1])cyl(fixed,.303*s,.524+k*.183,.269,.006,.006,brass,.006,12,Q)
 }
 cyl(fixed,.305,.527,.301,.012,.089,brass,.012,20,Q);
 cyl(fixed,.305,.527,.341,.014,.132,oak,.014,22);
 for(const y of [.468,.585])cyl(fixed,.305,y,.341,.016,.009,brass);
 cyl(fixed,0,1.55,-.062,.072,1.463,cast,.072,38);
 for(const y of [.835,.867,1.469,2.224]){
  cyl(fixed,0,y,-.062,.081,.025,aged,.081,32);
  ring(fixed,0,y+.014,-.062,.079,.0035,brass,Q)
 }
 cyl(fixed,0,2.276,-.062,.138,.043,cast,.126,30);
 // Ember channels are a second, independently lit layer on the charred fuel.
 const bark=canvasMap(512,192,(c,w,h)=>{
  c.fillStyle='#150f0b';c.fillRect(0,0,w,h);
  for(let j=0;j<1760;j++){
   const y=rand()*h,x=rand()*w;
   c.strokeStyle=['#080705','#4a3730','#211511','#673727'][j%4];
   c.lineWidth=.45+2*rand();c.beginPath();c.moveTo(x,y);c.lineTo(x+65*rand(),y+rand()*5-2);c.stroke()
  }
  for(let j=0;j<71;j++){
   let x=rand()*w-16,y=rand()*h;
   c.beginPath();c.moveTo(x,y);
   for(let k=0;k<4;k++){x+=rand()*24;y+=rand()*13-6;c.lineTo(x,y)}
   c.lineWidth=5;c.strokeStyle='#943015';c.stroke();c.lineWidth=.6+1.8*rand();c.strokeStyle='#ffc674';c.stroke()
  }
 });
 const coal=new T.MeshStandardMaterial({map:bark,emissive:0xff6d24,emissiveMap:bark,bumpMap:bark,bumpScale:.006,roughness:.94});
 const contact=basic(0xff5914);
 for(let i=0;i<51;i++){
  const x=(rand()-.5)*.45,z=(rand()-.5)*.244;
  ball(fixed,x,.35+rand()*.022,z+.015,.016+rand()*.018,.012+rand()*.012,.019,i%4?coal:contact,10)
 }
 for(const [x,y,z,r,len,yaw,tilt] of [[0,.391,-.064,.041,.441,.12,-.036],[0,.403,.094,.043,.455,-.12,.039],[-.011,.458,.016,.036,.364,.396,-.17]]){
  const log=group(fixed,x,y,z,yaw);log.rotation.z=tilt;
  const core=cyl(log,0,0,0,r,len,coal,r*.96,19,0,Q);
  const uv=core.geometry.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i));
  for(const k of [-1,1])cyl(log,k*len*.5,0,0,r*.9,.003,black,r*.9,15,0,Q)
 }
 for(let i=-4;i<=4;i++)box(fixed,i*.052,.398,.182,.011,.107,.015,cast,.004);
 box(fixed,0,.445,.182,.475,.015,.016,aged,.004);
 // A brass slider moves the actual draft cover. Recessed ports stay visible
 // through the open slots when the knob reaches the right stop.
 box(fixed,0,.269,.257,.376,.057,.023,black,.008);
 for(let i=-4;i<=4;i++)box(fixed,i*.038,.269,.271,.013,.034,.005,contact,.004);
 for(let i=-5;i<=5;i++)box(draft,i*.038,0,0,.02,.042,.009,cast,.003);
 for(const y of [-.022,.022])box(draft,0,y,0,.408,.007,.011,aged,.003);
 cyl(draft,0,0,.022,.012,.049,brass,.012,20,Q);
 cyl(draft,0,0,.048,.037,.014,aged,.034,36,Q);
 cyl(draft,0,0,.056,.026,.005,enamel,.026,36,Q);
 ring(draft,0,0,.058,.025,.002,brass);
 box(draft,0,.011,.059,.003,.021,.004,brass,.001);
 // Split timber stacked by the stove, growth rings facing the player.
 const endGrain=canvasMap(192,192,c=>{
  c.fillStyle='#c69e76';c.fillRect(0,0,192,192);
  for(let i=1;i<23;i++){
   const r=i*6.07+rand()*2;
   c.strokeStyle=i%4?'#7f523492':'#533b29c2';c.lineWidth=1.35+rand()*.77;
   c.beginPath();
   for(let j=0;j<=80;j++){
    const a=j*tau/80,dist=r+Math.sin(5*a+i*.09)*r*.024+rand()*.79;
    c.lineTo(76+dist*Math.cos(a),101+dist*.93*Math.sin(a))
   }
   c.stroke()
  }
  for(let i=0;i<460;i++){
   c.fillStyle=rand()<.67?'#ffdcac38':'#170f0b44';c.fillRect(rand()*191,rand()*192,1.5+rand()*8,rand()*1.8)
  }
  c.strokeStyle='#50321c';
  for(let i=0;i<4;i++){
   c.beginPath();c.lineWidth=1+rand()*2;
   const a=i*1.58+rand()*.4,reach=rand()*47+19;
   for(let j=107;j>=reach;j-=6)c.lineTo(96+Math.cos(a)*j+rand()*4,96+Math.sin(a)*j+rand()*3);
   c.stroke()
  }
 });
 const cut=[0xe8dbc3,0xbda997,0xd4c3ab].map(c=>new T.MeshStandardMaterial({color:c,map:endGrain,roughness:.952}));
 const pine=canvasMap(256,256,(c,w,h)=>{
  c.fillStyle='#4e372b';c.fillRect(0,0,w,h);
  for(let i=0;i<1430;i++){
   c.lineWidth=rand()*3.8;c.strokeStyle=['#20130fc1','#896243ab','#b3815937','#321e15db'][i%4];
   const x=rand()*w,y=rand()*h-24;c.beginPath();c.moveTo(x,y);
   for(let j=1;j<6;j++)c.lineTo(x+rand()*4,y+j*(2+rand()*9));c.stroke()
  }
 });
 const barkSkin=new T.MeshStandardMaterial({map:pine,bumpMap:pine,bumpScale:.006,roughness:.916});
 const rack=group(fixed,-.714,0,.016);
 box(rack,0,.145,0,.522,.029,.414,cast,.008);
 for(const s of [-1,1])for(const v of [-1,1]){
  box(rack,s*.246,.281,v*.188,.021,.422,.024,cast,.005);
  box(rack,s*.246,.478,v*.188,.023,.012,.027,aged,.003)
 }
 for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
  const x=.115*(i-(3-j)*.5),y=.217+.099*j,log=group(rack,x,y,rand()*.043-.022);
  log.rotation.z=rand()*pi;
  cyl(log,0,0,0,.057,.367,barkSkin,.057,18,Q);
  cyl(log,0,0,.185,.046+rand()*.006,.004,cut[(i+j)%3],.05,18,Q);
  for(let j=0;j<5;j++){
   const a=j*1.29;rod(log,[.056*Math.sin(a),.056*Math.cos(a),-.171],[.055*Math.sin(a+.045),.055*Math.cos(a+.045),.176],.0023,barkSkin,6)
  }
 }
 // A low table, a heavy trivet and a dedicated saucer for the shared cup.
 grainBox(fixed,.743,.304,.028,.656,.046,.562,oak,.014,0,1.5,3);
 for(const s of [-1,1])for(const v of [-1,1]){
  cyl(fixed,.743+s*.267,.177,.018+v*.211,.018,.212,bronze,.019,18);
  cyl(fixed,.743+s*.267,.102,.018+v*.211,.021,.061,oak,.021,18)
 }
 cyl(fixed,.564,.334,.146,.105,.014,enamel,.109,48);ring(fixed,.564,.342,.146,.108,.002,brass,Q);
 ring(fixed,.564,.342,.146,.077,.0015,aged,Q);
 // A tabletop tilting cradle. The pivots pass through the kettle's centre
 // at y=.078. Two curved cheeks bolt to the table on either side of it.
 const axle=V(.782,.597,.146);
 cyl(fixed,.782,.338,.146,.098,.022,cast,.098,44);
 cyl(fixed,.782,.368,.146,.083,.038,enamel,.077,36);
 cyl(fixed,.782,.388,.146,.08,.009,brass,.08,36);
 cyl(fixed,.782,.405,.146,.071,.025,cast,.065,36);
 ring(fixed,.782,.418,.146,.057,.004,contact,Q);
 for(const s of [-1,1]){
  const z=.146+s*.128;
  box(fixed,.861,.34,z,.223,.023,.049,aged,.006);
  for(const dx of [-1,1])cyl(fixed,.861+dx*.092,.353,z,.005,.004,cast,.005,12);
  tube(fixed,[[.883,.345,z],[.88,.461,z],[.851,.543,z],[.782,.597,z]],.011,aged,26);
  tube(fixed,[[.81,.349,z],[.833,.405,z],[.875,.459,z]],.006,cast,12);
  cyl(fixed,.782,.597,z,.022,.028,brass,.022,22,Q);
  cyl(pot,0,.078,s*.119,.009,.048,aged,.009,22,Q);
  cyl(pot,0,.078,s*.145,.015,.008,enamel,.015,24,Q);
  box(pot,0,.078,s*.15,.02,.003,.003,brass,.001)
 }
 for(let i=0;i<2;i++){
  const tin=group(fixed,.505+i*.124,.327,-.148+.016*i);
  cyl(tin,0,.059,0,.05,.118,i?enamel:bronze);
  cyl(tin,0,.119,0,.051,.017,aged);
  ring(tin,0,.021,0,.05,.001,brass,Q);
  for(let k=-1;k<=1;k++)box(tin,k*.007,.06,.049,.002,.014+.011*(k===0),.002,brass)
 }
 lathe(pot,0,0,0,[[0,.001],[.076,.001],[.1,.044],[.107,.085],[.096,.119],[.062,.14],[.05,.135],[0,.135]],cast,44);
 for(let i=0;i<6;i++)ring(pot,0,.044+i*.011,0,.107-Math.abs(i-3)*.0019,.0016,cast,Q);
 ring(pot,0,.14,0,.063,.004,brass,Q);cyl(pot,0,.146,0,.062,.012,cast,.049);
 ball(pot,0,.159,0,.017,.011,.017,aged);
 tube(pot,[[-.071,.06,0],[-.128,.086,0],[-.162,.129,0],[-.193,.157,0]],.017,cast,22);
 cyl(pot,-.193,.157,0,.017,.01,aged,.018,24,0,.82);
 cyl(pot,-.197,.161,0,.012,.002,black,.012,24,0,.82);
 for(const s of [-1,1]){
  tube(pot,[[0,.116,s*.089],[0,.214,s*.113],[0,.291,s*.064],[0,.298,s*.016]],.008,cast,32);
  cyl(pot,0,.114,s*.094,.013,.024,brass,.013,16,Q)
 }
 cyl(pot,0,.293,0,.013,.126,oak,.013,22,Q);
 for(const k of [-1,1])cyl(pot,0,.293,k*.057,.014,.007,brass,.014,22,Q);
 for(const part of [fixed,pot,draft]){batch(part);room.add(part)}
 const tip=V(),pour=cyl(room,0,0,0,.004,1,mat(0x9f6330,{roughness:.28}),.006,12);
 const button=document.createElement('button');button.id='fireTea';button.className='btn';button.hidden=true;
 button.onclick=()=>terrace.use('tea');$('hud').append(button);
 let lastFill=-2,lastTea='';
 function kettle(t,seated){
  const hide=!seated||inMotion;
  if(hide!==button.hidden)button.hidden=hide;
  if(seated){
   const label=cupAction();
   if(label!==lastTea){lastTea=label;button.innerHTML=label+' <kbd>T</kbd>'}
  }
  if(lastFill===t)return;
  if(lastFill<0&&t>=0)cue('potTilt',restingCup);
  if(lastFill<.552&&t>=.552)cue('cupPour',restingCup);
  lastFill=t;
  const lean=ease(.076,.68,t)-ease(1.402,2.033,t);
  pot.rotation.z=lean*.74;
  pot.position.set(0,-.078,0).applyQuaternion(pot.quaternion).add(axle);
  const flow=ease(.568,.669,t)-ease(1.381,1.493,t);
  pour.visible=flow>.001;
  if(!pour.visible)return;
  tip.set(-.197,.161,0).applyQuaternion(pot.quaternion).add(pot.position);
  const x=.564,y=.362+.098*ease(.64,1.48,t),a=tip.x-x,b=tip.y-y;
  pour.position.set((tip.x+x)*.5,(tip.y+y)*.5,.146);
  pour.rotation.z=-Math.atan2(a,b);pour.scale.set(flow,Math.hypot(a,b),flow)
 }
 // Layered fire, embers and reflections are drawn at three different depths.
 const data=new Uint8Array(256*256);
 for(let i=0;i<data.length;i++)data[i]=rand()*256;
 const noise=new T.DataTexture(data,256,256,T.RedFormat);
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.minFilter=noise.magFilter=T.LinearFilter;noise.needsUpdate=true;
 const air={value:0},pulse={value:0};
 for(const layer of [0,1]){
  const sheet=new T.ShaderMaterial({
   uniforms:{time:tm,noiseMap:{value:noise},layer:{value:layer},air,pulse},
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
   vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:pineFire
  });
  const flame=surface(room,0,.546,layer?.154:-.017,.488,.337,sheet);
  flame.renderOrder=1+layer
 }
 const glass=canvasMap(384,240,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h*.46);
  for(const [u,color] of [[0,'#0d090787'],[.18,'#8694aa1c'],[.27,'#cedfff05'],[.58,'#402a1806'],[.93,'#f8c27812'],[1,'#0b06044f']])g.addColorStop(u,color);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<2300;i++){c.fillStyle=rand()<.3?'#300f0423':'#140e0c4e';c.fillRect(rand()*w,rand()**3*h*.18,2+rand()*3,1.6)}
  c.fillStyle='#fff2ca14';c.fillRect(w*.843,0,2,h)
 });
 const shield=face(room,0,.524,.266,.493,.296,.016,basic(0xffffff,{map:glass,transparent:true,depthWrite:false}));
 shield.renderOrder=3;
 let glow=0,last=null,enabled=false;
 function advance(on,seated,dt){
  if(!on){if(!button.hidden)button.hidden=true;enabled=false;return}
  kettle(seated&&!inMotion?living.firePour:-1,seated);
  const target=S.fireOpen?1:0,t=awakeTime;
  if(!enabled||last!==S){
   air.value=target;pulse.value=0;enabled=true;last=S
  }else if(target===1&&air.value<.025)pulse.value=1;
  const k=$('steady').checked?1:1-Math.exp(-5.5*dt);
  air.value+=(target-air.value)*k;pulse.value*=Math.exp(-dt*1.25);
  const heat=air.value,flare=Math.sin(t*9.16)+.5*Math.cos(t*15.13)+.47*Math.sin(t*4.34+.22);
  draft.position.set(.019*heat,.269,.278);
  const variation=$('steady').checked?1:1+.052*flare;
  glow=(.835+2.47*heat+.96*pulse.value)*variation;
  contact.color.setRGB(.84+heat*.94,.104+heat*.097,.009);
  coal.emissiveIntensity=(1.71+heat*2.27)*variation;
 }
 return {advance,get glow(){return glow}}
}

const pineFire=`
 uniform sampler2D noiseMap;
 uniform float time,air,pulse,layer;
 varying vec2 p;
 float noise(vec2 x){
  vec2 f=fract(x);
  return texture2D(noiseMap,(floor(x)+f*f*(3.-2.*f)+.5)/256.).r;
 }
 void main(){
  float t=time*(.77+.31*air);
  float h=(p.y-.029-layer*.062)/(.49+.57*air+layer*.11+.17*pulse);
  float x=p.x-.5;
  vec2 w=vec2(x*5.+layer*31.,h*3.25-t*3.1);
  float sweep=noise(w*.62+vec2(t*.37,0.))-.5;
  float lean=sweep*(.061+.39*h)+.043*sin(t*3.3+h*7.7)+.011*cos(t*5.1+h*16.2);
  float fine=noise(w*vec2(3.2,1.78)+vec2(lean*9.,-t*2.5));
  float f=noise(w+vec2(lean*5.,0.))*.57+noise(w*2.7-t*.61)*.21+fine*.22;
  float fuel=1.-smoothstep(.192,.493,abs(x));
  float tongue=sin((x+lean)*28.7+layer*2.+f*3.1)*.5+.5;
  float pocket=noise(vec2(x*6.+t*.82+layer*21.,t*2.78-2.*h));
  float density=(.076+f*.72+tongue*.249+.21*pocket)*fuel-h-.176;
  density+=.21*(noise(w*vec2(5.,6.)+vec2(f,0.))-.5);
  float heat=smoothstep(-.06,.273,density);
  float foot=smoothstep(-.12,.086,h);
  float tip=1.-smoothstep(.71,.883,p.y);
  vec3 c=mix(vec3(.38,.021,.002),vec3(1.74,.192,.012),heat);
  c+=vec3(1.75,1.13,.154)*smoothstep(.23,.58,density);
  vec3 rgb=c*foot*tip*smoothstep(-.033,.051,density)*(.56+.57*air)*mix(.94,.41,layer);
  rgb+=vec3(.88,.226,.031)*exp(-35.*abs(density-.052))*foot*tip*smoothstep(0.,.6,h);
  rgb+=vec3(.12,.037,.115)*exp(-48.*abs(h))*fuel*(.1+f);
  for(int i=0;i<7;i++){
   float k=float(i)+11.*layer;
   float u=fract(t*(.32+.047*mod(k,4.))+k*.287);
   vec2 at=vec2(.5+.28*sin(k*16.1)+.039*sin(u*8.+k),.127+u*.767);
   vec2 d=(p-at)*vec2(314.,85.);
   rgb+=vec3(2.1,.664,.107)*exp(-dot(d,d))*sin(3.14159*u)*(.25+air+.66*pulse);
  }
  gl_FragColor=vec4(rgb,1.);
 }`;
