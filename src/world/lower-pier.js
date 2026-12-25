// North Harbour, N09. The tide is fixed by the pilot at launch. All geometry,
// textures and animated objects here are owned by this single flight.
function buildLowerPier({world,night,snow,high,motions,water,claimed}){
 let seed=9719;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const iron=0x50585a,dark=0x252c30,tar=0x1f2526,ochre=0xb6783b,rust=0x985131,ivory=0xe0d7bd,
       bolt=0x90908a,blue=0x3b606c,red=0xb64624,rope=0xb49a71,amber=0xffbb68;
 const stain=(wood=false)=>canvasMap(512,512,(c,w,h)=>{
  const data=c.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const idx=4*(i+j*w),m=wood?j+.84*Math.sin(i*.016+j*.024)+1.36*Math.sin(i*.041+j*.012):j;
   const n=wood?211+13*Math.sin(m*.7)+11*Math.sin(m*2.8)+rnd()*27:204+7*Math.sin(i*.063+m*.05)+rnd()*48;
   data.data[idx]=n;data.data[idx+1]=n;data.data[idx+2]=n;data.data[idx+3]=255
  }
  c.putImageData(data,0,0);
  for(let i=0;i<(wood?2800:1100);i++){
   const x=rnd()*w,y=rnd()*h,t=rnd();
   c.fillStyle=wood?'rgba(39,23,11,'+t*.29+')':'rgba(94,50,20,'+t*.25+')';
   c.fillRect(x,y,wood?rnd()*141:1+rnd()*4,wood?1+rnd():rnd()*rnd()*93)
  }
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#36291e64');g.addColorStop(.038,'#36291e00');g.addColorStop(.85,'#1b191200');g.addColorStop(1,'#1516178f');
  c.fillStyle=g;c.fillRect(0,0,w,h)
 });
 const steelMap=stain(),grain=stain(true);
 const mats={
  steel:new T.MeshStandardMaterial({map:steelMap,roughness:.68,metalness:.18}),
  timber:new T.MeshStandardMaterial({map:grain,roughness:.69}),
  polished:new T.MeshStandardMaterial({roughness:.42,metalness:.26}),
  enamel:new T.MeshStandardMaterial({roughness:.58}),
  light:new T.MeshBasicMaterial()
 };
 // Store transforms at construction time. Static scenery and the movable
 // recovery case are instanced separately so a lift never moves the pier.
 const primitives={block:new T.BoxGeometry(),pipe:new T.CylinderGeometry(.5,.5,1,high?16:10),ring:new T.TorusGeometry(.5,.059,8,40),round:new RoundedBoxGeometry(1,1,1,1,.073)};
 const prop=new T.Object3D(),unit=V(0,1,0),bucket=new Map();
 const box=new T.Group();world.add(box);box.position.set(1.25,1.18,-3.65);box.visible=!claimed;
 let root=world;
 function part(type,x,y,z,w,h,d,color,mat='steel',rx=0,ry=0,rz=0,orient=null){
  const key=type+mat;
  if(!bucket.has(key))bucket.set(key,{geo:primitives[type],mat:mats[mat],list:[]});
  prop.position.set(x,y,z);prop.scale.set(w,h,d);
  if(orient)prop.quaternion.copy(orient);else prop.rotation.set(rx,ry,rz);
  prop.updateMatrix();bucket.get(key).list.push([prop.matrix.clone(),new T.Color(color)])
 }
 function bake(){
  for(const {geo,mat,list} of bucket.values()){
   const inst=new T.InstancedMesh(geo,mat,list.length);
   list.forEach(([m,c],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,c)});
   inst.receiveShadow=inst.castShadow=mat!==mats.light;
   root.add(inst)
  }
  bucket.clear()
 }
 const block=(...a)=>part('block',...a),pipe=(...a)=>part('pipe',...a),round=(...a)=>part('round',...a);
 const ring=(x,y,z,d,c,rx=0,ry=0)=>part('ring',x,y,z,d,d,d,c,'enamel',rx,ry);
 function line(a,b,r,c=iron,mat='steel'){
  const p=V(...a),q=V(...b),m=p.clone().lerp(q,.5),v=q.sub(p),len=v.length();
  part('pipe',m.x,m.y,m.z,r*2,len,r*2,c,mat,0,0,0,new T.Quaternion().setFromUnitVectors(unit,v.normalize()))
 }
 function sag(a,b,drop,r,c=dark,segments=12){
  let prev=a;
  for(let i=1;i<=segments;i++){
   const t=i/segments,next=a.map((v,j)=>v*(1-t)+b[j]*t);next[1]-=drop*4*t*(1-t);
   line(prev,next,r,c);prev=next
  }
 }
 function plane(x,y,z,w,h,map,ry=0,rx=0,alpha=false){
  const mat=new T.MeshStandardMaterial({map,roughness:.79,transparent:alpha,depthWrite:!alpha});
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.receiveShadow=true;root.add(m);return m
 }
 const badge=(top,bottom,bg)=>canvasMap(768,208,(c,w,h)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  c.strokeStyle='#dddbc2';c.lineWidth=4;c.strokeRect(9,9,w-18,h-18);
  c.fillStyle='#e8e4ce';c.textAlign='center';c.font='bold 92px "Microsoft YaHei", sans-serif';c.fillText(top,w/2,114,695);
  c.font='bold 36px Arial';c.fillText(bottom,w/2,174,655);
  for(const x of [26,w-26])for(const y of [26,h-26]){
   c.fillStyle='#2a2924';c.beginPath();c.arc(x,y,8,0,tau);c.fill();
   c.fillStyle='#928d76';c.fillRect(x-4,y-6,8,6)
  }
  for(let i=0;i<4100;i++){
   const x=rnd()*w,y=rnd()*h;
   c.fillStyle='rgba(51,32,19,'+(.1+.7*rnd())+')';c.fillRect(x,y,rnd()*5,rnd()*3);
   if(i%60===0)c.fillRect(x,0,1+rnd()*4,rnd()*43)
  }
 });
 const haloTex=canvasMap(128,128,(c,w,h)=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#fff');g.addColorStop(.13,'#ffffff75');g.addColorStop(.43,'#ffffff2a');g.addColorStop(1,'#ffffff00');
  c.fillStyle=g;c.fillRect(0,0,w,h)
 });
 function glow(x,y,z,size,intensity=.48,color=amber){
  const m=new T.Sprite(new T.SpriteMaterial({map:haloTex,color,transparent:true,opacity:intensity,depthWrite:false,blending:T.AdditiveBlending}));
  m.position.set(x,y,z);m.scale.setScalar(size);root.add(m);return m
 }
 function lamp(x,y,z,power){
  pipe(x,y+.13,z,.42,.066,.42,dark);
  pipe(x,y,z,.161,.208,.161,0xffdfa0,'light');
  for(let side of [-1,1])pipe(x+side*.102,y,z,.013,.228,.013,iron);
  line([x,y+.15,z],[x,y+.24,z-.39],.035);
  pipe(x,y-.114,z,.218,.034,.218,dark);glow(x,y,z+.1,1.89,.58);
  if(power){
   const l=new T.PointLight(0xffb75e,power,7,1.83);l.position.set(x,y-.15,z+.13);world.add(l)
  }
 }
 // A row of piles has barnacle rings and a wet base below the last high tide.
 const salt=canvasMap(768,256,(c,w,h)=>{
  for(let x=0;x<w;x++){
   const y=24+Math.sin(x*.082)*4+Math.sin(x*.016)*8+rnd()*11;
   c.fillStyle='rgba(38,43,30,'+(.5+.28*rnd())+')';c.fillRect(x,y,1,h-y);
   c.fillStyle='rgba(217,205,161,'+(.4+rnd()*.3)+')';c.fillRect(x,y-7,1,rnd()*18);
   c.fillStyle='rgba(108,64,34,.44)';if(rnd()<.16)c.fillRect(x,y-13,1,rnd()*108)
  }
  for(let i=0;i<600;i++){c.fillStyle='#a6ac8e72';c.fillRect(rnd()*w,18+rnd()*h,rnd()*4,rnd()*5)}
 });
 function pile(x,z,h,w=.48){
  pipe(x,(h-1)/2,z,w,h+1,w,0x6c655a);
  pipe(x,.144,z,w+.016,1.56,w+.016,0x384337);
  pipe(x,.995,z,w+.026,.12,w+.026,0x847e67);
  pipe(x,1.069,z,w+.031,.025,w+.031,0xa8a285);
  for(let i=0;i<9;i++){
   const a=i*2.4;
   block(x+Math.cos(a)*w*.495,.86-rnd()*.3,z+Math.sin(a)*w*.495,.053,.31+rnd()*.4,.04,i%2?0x3f4829:0x4e4d31,'enamel',0,-a,.06)
  }
  for(let i=0;i<17;i++){
   const a=rnd()*tau;
   pipe(x+Math.cos(a)*w*.5,.73+rnd()*.35,z+Math.sin(a)*w*.5,.029,.051,.035,0xb6ad95,'enamel',rnd(),rnd())
  }
 }
 for(const s of [-1,1]){
  const x=5.25*s;
  for(const z of [-1,4,9]){
   pile(x,z,6.92,.79);
   for(const h of [1.47,5.8,6.23]){
    pipe(x,h,z,.844,.147,.844,rust);pipe(x,h+.048,z,.878,.042,.878,iron)
   }
   for(const sign of [-1,1]){
    line([x,5.18,z],[x+s*.79,6.82,z+1.5*sign],.103);
    block(x,4.2,z+sign*.405,.226,2.73,.055,ochre)
   }
   block(x,6.75,z,1.1,.42,1.05,dark);
   if(z<9){
    line([x,1.7,z],[x,5.7,z+5],.085);line([x,5.7,z],[x,1.7,z+5],.082,rust);
    sag([x-.27*s,5.9,z],[x-.27*s,5.9,z+5],.44,.027)
   }
  }
  block(x,6.96,4.05,.63,.52,10.9,dark);
  for(let i=0;i<24;i++)pipe(x-.39*s,6.87,-1.12+.449*i,.1,.094,.1,bolt,'steel',0,0,Q);
  block(s*6.16,7.56,4.05,.13,.41,10.9,ochre);
  for(let j=0;j<12;j++)pipe(s*6.16,8,9.22-.94*j,.047,1.14,.047,iron);
  for(const h of [7.95,8.51])line([s*6.16,h,-1.4],[s*6.16,h,9.5],.043);
  for(let i=0;i<2;i++){
   const d=s*(4.13+i*.32);
   line([d,6.76,-1.4],[d,6.76,9.5],.121,i?dark:rust);
   for(let j=0;j<5;j++)pipe(d,6.76,-1.03+j*2.54,.28,.075,.28,bolt,'steel',Q)
  }
  // Old timber walkways run just outside the flight envelope.
  block(s*6.15,1.013,4,2.05,.21,15.3,dark);
  for(const z of [-3.325,1.7,6.52,11.283]){
   pile(s*6.636,z,1.001,.36);
   line([s*6.636,.32,z],[s*5.482,.953,z],.077)
  }
  for(let j=0;j<47;j++)block(s*6.15,1.15,-3.45+j*.322,2.06,.076,.31,j%3?0x837769:0x725e4e,'timber');
  for(let j=0;j<8;j++){
   const z=-3+j*2;
   pipe(6.97*s,1.73,z,.083,1.14,.083,rust);
   if(j<7)sag([6.97*s,2.22,z],[6.97*s,2.22,z+2],.188,.027,rope)
  }
 }
 block(0,7.37,4.05,12.5,.26,10.9,0x72746d);
 for(let j=0;j<14;j++){
  const z=-1.22+j*.81;
  block(0,7.063,z,12.18,.38,.113,iron);
  block(0,6.867,z,12.26,.064,.422,dark)
 }
 for(const x of [-3.22,-1.9,2.64]){
  for(let i=0;i<3;i++)sag([x,6.75,-1.19+3.24*i],[x,6.75,2.05+3.24*i],.36,.026);
  block(x,6.81,4,.124,.13,10.78,dark)
 }
 for(const z of [0,8.04]){
  block(-.3,6.784,z,1.46,.104,.236,dark);
  block(-.3,6.715,z,1.31,.026,.152,0xd5e1e7,'light')
 }
 // Shed and loading finger. Wet boards, black iron edges and flush bolts.
 function deck(x,z,w,d,n){
  block(x,.985,z,w,.247,d,dark);
  for(let i=0;i<n;i++){
   const v=z-d*.5+(i+.5)*d/n;
   block(x,1.14,v,w,.08,d/n-.009,[0x926b47,0x826c54,0x7b634c,0x937b61][i%4],'timber');
   for(const s of [-1,1])pipe(x+s*(w*.5-.111),1.18,v,.033,.009,.033,bolt,'polished')
  }
  block(x,1.009,z+d*.5,w,.191,.039,0x66584a,'timber');
  for(let i=0;i<Math.floor(w/.37);i++)pipe(x-w*.5+.15+i*.37,1.046,z+d*.5+.022,.04,.034,.04,bolt,'polished',Q);
  for(const s of [-1,1])for(const v of [-1,1])pile(x+s*(w*.5-.234),z+v*(d*.5-.244),1.04,.347)
 }
 deck(-1.55,-8.56,8.77,6.67,26);
 deck(1.25,-3.98,1.96,2.49,11);
 for(const s of [-1,1]){
  block(1.25+.948*s,1.171,-4.012,.062,.073,2.38,ochre);
  block(1.25+.978*s,1.024,-4.012,.059,.22,2.43,rust)
 }
 for(const x of [-5.61,-3.68,-1.75,.18]){
  pipe(x,1.708,-5.37,.064,1.11,.064,iron);
  if(x<0){
   line([x,2.23,-5.37],[x+1.93,2.23,-5.37],.038,rust);
   sag([x,1.906,-5.37],[x+1.93,1.906,-5.37],.188,.018,rope)
  }
  if(x<0){
   pipe(x,1.056,-5.18,.095,.58,.095,dark);
   block(x,1.31,-5.207,.18,.15,.275,iron)
  }
 }
 // Two worn rubber fenders bear against the timber beam. Each short strop
 // loops through the tyre and around the cap rail, not the slack rope.
 const fender=new T.MeshStandardMaterial({color:0x242728,roughness:.81});
 const tyre=new T.TorusGeometry(.353,.104,12,48);
 for(const x of [-5.03,-1.43]){
  const m=new T.Mesh(tyre,fender);m.position.set(x,.91,-5.103);m.castShadow=m.receiveShadow=true;world.add(m);
  for(let j=0;j<34;j++){
   const a=j*tau/34;
   block(x+.456*Math.cos(a),.91+.456*Math.sin(a),-5.103,.021,.042,.121,0x272727,'enamel',.13,0,a)
  }
  for(const s of [-1,1]){
   const l=x+s*.204,u=x+s*.275;
   const path=[[u,2.221,-5.398],[u,2.263,-5.374],[u,2.216,-5.326],[l,1.194,-4.983],
     [x+s*.131,1.093,-5.012],[x+s*.131,1.097,-5.168],[l,1.217,-5.21],[u,2.221,-5.398]];
   for(let i=1;i<path.length;i++)line(path[i-1],path[i],.024,rope);
   for(const h of [2.05,2.092,2.134])pipe(u-s*.01,h,-5.35,.111,.038,.111,rust)
  }
 }
 for(const x of [-3.742,-.213])pile(x,-5.57,1.032,.394);
 // A bank of meters, desk lamp and binders behind salt-stained panes.
 const f=-7.32;
 block(-1.38,2.985,-10.86,6.93,3.61,.162,0x737664);
 for(const x of [-4.787,2.027]){
  block(x,2.931,-9.13,.132,3.516,3.62,blue);
  for(let k=0;k<25;k++)block(x,2.936,-10.82+k*.145,.219,3.491,.06,0x526965)
 }
 block(-1.38,4.74,-8.78,7.41,.21,4.97,dark);
 block(-1.38,4.858,-8.78,7.57,.085,5.1,snow?0xb6bab7:0x656260);
 for(let i=0;i<27;i++)block(-4.996+i*.275,4.911,-8.799,.054,.046,5.09,0x726d61);
 block(-1.38,4.747,-6.25,7.61,.208,.126,0x505f60);
 for(let i=0;i<46;i++)pipe(-5.01+.16*i,4.75,-6.179,.041,.032,.042,bolt,'polished',Q);
 for(const x of [-4.76,-2.49,-.225,1.935]){
  block(x,3.073,f,.15,3.75,.184,iron);line([x,4.109,f],[x,4.629,-6.38],.042)
 }
 // Plank siding, rusted seam guards and a persistent salt line.
 function wall(x,y,w,h,c){
  block(x,y,f,w,h,.147,c);
  for(let i=1;i<w/.154;i++)block(x-w*.5+i*.154,y,f+.081,.046,h,.059,c)
 }
 wall(-2.21,1.784,5.148,1.209,blue);
 wall(-2.21,4.167,5.143,.984,blue);
 wall(.045,3.025,.293,1.42,blue);
 wall(-2.471,3.025,.215,1.42,blue);
 wall(.882,4.16,1.43,1.024,blue);
 wall(1.739,2.91,.598,3.435,blue);
 for(const x of [-3.618,-1.325]){
  for(const dx of [-1.02,0,1.02])block(x+dx,3.044,f+.045,.093,1.46,.146,ivory);
  for(const y of [2.377,3.308,3.702])block(x,y,f+.075,2.16,.076,.128,ivory);
  block(x,2.32,f+.118,2.236,.063,.245,rust);
  for(const dx of [-.51,.51]){
   const tg=canvasMap(128,128,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cad9de6c');g.addColorStop(.16,'#a6b6bc48');
    g.addColorStop(.42,'#bfc2c213');g.addColorStop(.85,'#cac8ba21');g.addColorStop(1,'#dcebe982');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<128;i++){
     c.fillStyle='rgba(227,224,186,'+rnd()*.12+')';c.fillRect(rnd()*128,rnd()*92,1,rnd()*58)
    }
   });
   plane(x+dx,3.043,f+.052,.941,1.29,tg,0,0,true)
  }
 }
 for(const x of [-4.48,-3.92,-3.36,-2.8])block(x,2.724,-10.715,.51,2.587,.18,0x737e78);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  block(-4.48+i*.56,2.442+j*.313,-10.598,.21,.204,.084,dark);
  pipe(-4.48+i*.56,2.442+j*.313,-10.538,.067,.049,.067,j===2?amber:bolt,j===2?'light':'steel',Q)
 }
 block(-2.28,2.156,-8.21,4.99,.139,.81,0x846344,'timber');
 for(const x of [-4.47,-.09])block(x,1.69,-8.21,.118,.98,.661,iron);
 block(-2.944,2.529,-8.21,.697,.596,.383,iron);
 block(-2.944,2.548,-8.006,.508,.275,.036,0xc5874a,'light');
 for(let i=0;i<13;i++)block(-3.15+i*.036,2.555,-7.976,.012,.201,.008,iron);
 pipe(-1.596,2.471,-8.243,.077,.49,.077,dark);
 line([-1.596,2.685,-8.243],[-1.103,3.161,-8.243],.034);
 pipe(-1.103,3.069,-8.243,.433,.19,.433,0x34463c);
 pipe(-1.103,2.96,-8.243,.357,.04,.357,0xffdd89,'light');glow(-1.103,2.937,-8.082,1.356,.63);
 const interior=new T.PointLight(0xffad63,13,6,1.84);interior.position.set(-2.04,3.346,-9.294);world.add(interior);
 for(let i=0;i<12;i++)block(-.768+.043*i,2.51,-8.32,.038,.477+rnd()*.077,.26,i%3?0x8c6854:ivory);
 // Battered steel door with a narrow inspection port.
 block(.857,2.443,f,1.237,2.522,.167,0x965137);
 for(const x of [.217,1.492])block(x,2.534,f+.103,.093,2.692,.073,dark);
 block(.863,3.02,f+.103,.669,.607,.056,ivory);
 block(.863,3.02,f+.15,.553,.493,.068,0x364749,'polished');
 for(let i=0;i<4;i++)block(.653+.14*i,3.02,f+.198,.018,.512,.027,iron);
 block(.454,2.264,f+.112,.082,.327,.069,bolt);
 line([.454,2.347,f+.178],[.65,2.347,f+.178],.029,ivory);
 block(.854,1.36,f+.121,1.103,.317,.061,iron);
 for(const y of [1.518,2.472,3.463])pipe(1.418,y,f+.135,.067,.153,.067,bolt);
 for(const [x,w] of [[-2.21,5.148],[.85,1.216],[1.74,.57]])plane(x,1.655,f+.171,w,.954,salt,0,0,true);
 block(-1.737,4.136,f+.141,3.031,.784,.142,dark);
 plane(-1.737,4.136,f+.219,2.899,.749,badge('北 港　09','LOWER   PIER     /     N 09','#243f49'));
 lamp(-1.739,4.589,-6.801,3.3);lamp(.897,3.899,-6.802,9.8);
 // Woven rescue line and its four sun-faded reflective bands.
 const bx=-3.535,by=1.821,bz=-5.193;
 const buoy=new T.Mesh(new T.TorusGeometry(.429,.105,12,48),new T.MeshStandardMaterial({color:red,roughness:.56}));
 buoy.position.set(bx,by,bz);world.add(buoy);
 ring(bx,by,bz,1.127,rope);
 for(const side of [-1,1])line([bx+.22*side,by+.372,bz],[bx+.22*side,2.236,-5.37],.024,rope);
 for(let j=0;j<4;j++){
  const a=j*Q+.714;
  round(bx+.442*Math.sin(a),by+.442*Math.cos(a),bz+.006,.142,.254,.218,ivory,'enamel',0,0,-a)
 }
 for(let i=0;i<5;i++)ring(-.58,1.222+i*.036,-5.96,.584-i*.025,rope,Q);
 sag([-.839,1.327,-5.914],[-1.682,1.301,-5.892],.09,.023,rope);
 for(const x of [-4.251,-3.88])pipe(x,2.345,-6.992,.066,2.31,.066,rust);
 for(let i=0;i<9;i++)line([-4.224,1.368+i*.24,-6.997],[-3.906,1.368+i*.24,-6.997],.024);
 for(const x of [-4.944,2.276]){
  pipe(x,5.493,-9.02,.092,2.123,.092,rust);
  line([x-.511,6.298,-9.02],[x+.531,6.298,-9.02],.027);
  for(let i=-2;i<=2;i++)line([x+i*.205,6.298,-9.284],[x+i*.205,6.298,-8.756],.016)
 }
 sag([-4.944,6.442,-9.02],[2.276,6.442,-9.02],.638,.012);
 sag([-4.944,6.391,-9.02],[-5.56,6.814,-1.03],1.259,.029);
 for(const x of [-5.32,2.498]){
  for(let j=0;j<2;j++){
   const z=-6.16-j*.741;
   pipe(x,1.62,z,.579,.88,.579,j?blue:rust);
   for(const y of [1.213,1.432,1.815,2.04])pipe(x,y,z,.61,.055,.61,dark);
   pipe(x,1.593,z,.586,.168,.586,ivory)
  }
 }
 // Fog silhouettes. Crane booms, hanging blocks and rail-mounted cabins
 // repeat with different spans so the forward and aft horizons read apart.
 for(const [x,z,sg] of [[10,-29,-1],[-17,-40,1],[28,-51,-1],[-19,39,-1],[23,24,1]]){
  for(const side of [-1,1])for(const edge of [-1,1]){
   line([x+side*3,-1,z+edge*2],[x+side*1.6,9,z+edge*.99],.218,iron);
   line([x+side*3,2.5,z+edge*2],[x-side*1.84,7.7,z+edge*1.17],.088)
  }
  block(x,9.02,z,4.782,.95,3.186,rust);
  block(x,10.163,z,3.026,1.521,2.72,iron);
  block(x+sg*1.8,10.27,z,.987,.9,1.86,0x493e30);
  for(const t of [-1,1]){
   line([x+sg,t+9,z+t],[x,15,z+t],.179,rust);
   line([x,15,z+t],[x+sg*13,14,z+t*.42],.053);
   line([x,15,z+t],[x-sg*4,10,z+t],.089);
   for(const up of [-.66,.66])line([x,10+up,z+t],[x+sg*14,14+up,z+t*.42],.124,rust);
   for(let j=0;j<14;j++)line([x+sg*j,10+j/3.5+(j%2?.66:-.66),z+t*.71],[x+sg*(j+1),10+(j+1)/3.5+(j%2?-.66:.66),z+t*.71],.064,iron);
   line([x+sg*12.84,14,z+t*.4],[x+sg*12.84,6.9,z+t*.21],.054)
  }
  block(x+sg*12.84,6.8,z,.589,.761,.597,dark);
  block(x-sg*3,10,z,3.55,1.23,2.739,dark);
  block(x,15.039,z,.224,.245,.242,0xff5137,'light');glow(x,15.04,z,1.56,.53,0xff4f34)
 }
 for(let i=0;i<48;i++){
  const x=(rnd()-.5)*131,h=rnd()*17+3;
  block(x,h*.47,i%2?-55-rnd()*12:48+rnd()*13,rnd()*4+2,h,4,0x484e52)
 }
 for(const sign of [-1,1]){
  block(sign*27,.14,-2,19,1.8,69,iron);
  for(let j=0;j<17;j++){
   for(let i=0;i<1+Math.floor(rnd()*2);i++){
    const z=-32+3.8*j,col=[0x574947,0x374b4c,0x884639,0x61564a][j%4];
    block(sign*23,2.43+2.82*i,z,8.5,2.784,3.397,col);
    for(let k=0;k<14;k++)block(sign*18.74,2.43+2.82*i,z-1.44+k*.221,.11,2.65,.069,col)
   }
  }
 }
 bake();
 // Deep water under the bridge. Reflected shed and lamps use the reflected
 // view vector and a moving normal, without a second scene render.
 const sea=new T.ShaderMaterial({
  uniforms:{tm:{value:0},dusk:{value:night},haze:{value:world.fog.color}},
  vertexShader:`varying vec3 pos;
  uniform float tm;
  void main(){
   pos=(modelMatrix*vec4(position,1.)).xyz;
   pos.y+=.035*sin(pos.x*1.71+pos.z*1.08+tm*1.67)+.036*cos(pos.z*2.32-pos.x*.64-tm*1.46);
   gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }`,
  fragmentShader:`varying vec3 pos;
  uniform float tm,dusk;
  uniform vec3 haze;
  float hash(vec2 p){
   vec3 v=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
  }
  float noise(vec2 v){
   vec2 a=floor(v),b=fract(v); b=b*b*(3.-2.*b);
   return mix(mix(hash(a),hash(a+vec2(1.,0.)),b.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),b.x),b.y);
  }
  float lamp(vec3 eye,vec3 light){
   vec3 v=normalize(light-pos);
   float q=max(dot(eye,v),0.);
   return pow(q,150.)*.72+pow(q,39.)*.12;
  }
  void main(){
   vec2 p=pos.xz;
   vec3 v=cameraPosition-pos;
   float d=length(v);
   v=normalize(v);
   float n=noise(p*vec2(2.,6.)+vec2(.42,1.11)*tm);
   float r=noise(p*vec2(5.,14.)-vec2(tm,tm*.33)+n*.73);
   vec3 normal=normalize(vec3(.056*cos(p.x*2.+p.y+tm*1.4)+.135*(r-.47),1.,.1*cos(p.y*2.23-.4*p.x-tm*1.5)+.27*(n-.5)+.145*(r-.5)));
   vec3 ref=reflect(-v,normal);
   float fres=pow(clamp(1.-dot(v,normal),0.,1.),3.);
   vec3 roof=pos+ref*(7.3-pos.y)/max(.01,ref.y);
   float sky=smoothstep(-.4,.2,max(abs(roof.x)-6.15,abs(roof.z-4.)-5.6));
   vec3 shed=pos+ref*(7.31+pos.z)/max(.01,-ref.z);
   if(ref.z<0.&&abs(shed.x+1.38)<3.57&&shed.y<4.97)sky*=.08;
   float shadow=smoothstep(4.,7.,max(abs(p.x),abs(p.y-4.)));
   float light=lamp(ref,vec3(-1.73,4.6,-6.8))+lamp(ref,vec3(.9,3.9,-6.8));
   vec3 col=vec3(.014,.043,.047)*(.56+shadow*.62)*(1.-.67*dusk)*(.71+n*.5);
   col+=haze*(.069+sky*.94)*(.054+.68*fres);
   col+=vec3(.89,.34,.068)*light*(.7+dusk*.8);
   vec2 pil=vec2(abs(p.x)-5.25,mod(p.y+3.5,5.)-2.5);
   float nearEdge=min(length(pil)-.4,abs(p.x-1.25)<1.15?abs(p.y+2.916):10.);
   float foam=(1.-smoothstep(.01,.26,abs(nearEdge-.1*n)))*smoothstep(.4,.75,r);
   col+=foam*vec3(.22,.27,.24);
   col=mix(col,haze,1.-exp(-.0005*d*d));
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 });
 const surface=new T.Mesh(new T.PlaneGeometry(150,150,high?200:120,high?212:128),sea);
 surface.rotation.x=-Q;surface.position.y=water;world.add(surface);
 motions.push(t=>{sea.uniforms.tm.value=t});
 // Fluted orange waterproof transit case with two side latches, a stencil
 // plate, an LED and a centred hoist ring.
 root=box;
 round(0,.355,0,1.18,.674,.911,0xcd6327);
 round(0,.683,0,1.219,.137,.954,0xe08335);
 block(0,.605,0,1.197,.05,.94,tar);
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   block(s*.531,.012,t*.397,.17,.024,.167,tar);
   round(s*.538,.391,t*.414,.137,.748,.136,dark);
   for(const y of [.071,.696])round(s*.531,y,t*.397,.177,.135,.195,iron);
   pipe(s*.524,.696,t*.496,.043,.024,.043,bolt,'polished',Q)
  }
  for(let i=-2;i<=2;i++)block(s*.592,.35,i*.127,.039,.459,.059,ochre);
  for(const t of [-1,1]){
   block(s*.396,.552,t*.479,.109,.251,.061,dark);
   block(s*.396,.586,t*.516,.077,.098,.025,bolt,'polished');
   block(s*.396,.228,t*.467,.036,.271,.043,rust)
  }
  block(s*.271,.755,0,.085,.067,.764,iron);
  block(0,.339,s*.458,.639,.259,.033,dark);
  plane(0,.339,s*.478,.59,.209,badge('N  09','NORTH  HARBOUR','#14414c'),s<0?pi:0)
 }
 pipe(0,.77,0,.291,.056,.291,dark);ring(0,.857,0,.18,bolt);
 round(-.413,.784,.244,.118,.094,.101,0xffb140,'light');glow(-.413,.821,.267,.494,.88);
 bake();
 return {box,height:.958}
}
