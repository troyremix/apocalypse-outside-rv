// Independent planting sockets. Keep fruit and flowers at their own nodes.
// A seedling is a small plant with two true leaves, never a flattened vine.
function makeNursery(parent,ease){
 const root=group(parent,-1.233,.762,1.491);
 let seed=118409;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const veins=canvasMap(192,360,(c,w,h)=>{
  const wash=c.createLinearGradient(0,0,0,h);
  wash.addColorStop(0,'#b4bd7e');wash.addColorStop(.52,'#879463');wash.addColorStop(1,'#d7dc97');
  c.fillStyle=wash;c.fillRect(0,0,w,h);
  for(let i=0;i<1960;i++){
   c.fillStyle=rand()<.6?'#fffcca20':'#14250f2f';c.fillRect(rand()*w,rand()*h,rand()*3,.7+rand()*3)
  }
  for(let i=0;i<9;i++)for(const s of [-1,1]){
   const y=355-i*37;
   c.lineWidth=1.7;c.strokeStyle='#e8e7b670';c.beginPath();c.moveTo(96,y);c.bezierCurveTo(100+s*29,y-29,96+s*73,y-28,96+s*97,y-88);c.stroke();
   for(let j=0;j<4;j++){
    c.beginPath();c.moveTo(96+s*(24+20*j),y-16-10*j);c.lineTo(96+s*(31+20*j),y-44-8*j);
    c.strokeStyle='#f0f1cf31';c.lineWidth=.9;c.stroke()
   }
  }
  c.fillStyle='#dcddaace';c.beginPath();c.moveTo(91,h);c.lineTo(96,8);c.lineTo(101,h);c.fill()
 });
 const skin=(color,map,roughness=.78)=>new T.MeshStandardMaterial({color,map,emissive:0x0f1906,emissiveMap:map,bumpMap:map,bumpScale:.0019,roughness,side:T.DoubleSide});
 const leaves=[0x9bc898,0xc8ebb0,0xdfefa4,0x84a478].map(c=>skin(c,veins));
 const stem=mat(0x6c7e38,{roughness:.74}),pollen=mat(0xd2ae61),bud=mat(0xa7b868);
 function blade(g,b,a,r,w,h,arch,m,fluted=true){
  const geo=new T.PlaneGeometry(1,1,8,12),p=geo.attributes.position,u=geo.attributes.uv;
  const phase=rand()*tau;
  for(let i=0;i<p.count;i++){
   const t=u.getY(i),s=u.getX(i)*2-1;
   const tip=Math.pow(Math.max(.0004,Math.sin(pi*t)),fluted?.57:.78);
   const curl=Math.sin(t*(fluted?31:43)+phase+.44*s);
   const edge=tip*(fluted?.65+.51*t+.097*curl:.86+.13*curl);
   const x=w*edge*s,y=h*t+arch*Math.sin(pi*t)+s*s*w*tip*(.30+.203*curl)+.08*x*Math.sin(t*8.3);
   p.setXYZ(i,x,y,t*r)
  }
  geo.computeVertexNormals();mesh(g,geo,m,...b,0,a)
 }
 function packetLeaf(n,young=false){
  const g=new T.Group();
  for(let i=0;i<n;i++){
   const v=i/n,a=i*2.399+rand()*.39;
   if(young)blade(g,[0,.005,0],a,.051+.017*rand(),.019+.006*rand(),.038+v*.038,.017,leaves[1],false);
   else blade(g,[0,.003,0],a,.184-.132*v+.012*rand(),.068-.022*v+.022*rand(),.066+.219*v+.023*rand(),.057+.033*rand(),leaves[v<.32?0:v<.69?1:2])
  }
  batch(g);return g
 }
 const lettuce=packetLeaf(19),seedling=packetLeaf(3,true);
 const speckles=canvasMap(128,128,(c,w,h)=>{
  c.fillStyle='#fff4dd';c.fillRect(0,0,w,h);
  for(let i=0;i<860;i++){
   c.fillStyle=rand()>.43?'#fff5d669':'#6c472027';c.fillRect(rand()*w,rand()*h,1,1)
  }
  const shoulder=c.createLinearGradient(0,0,0,h);
  shoulder.addColorStop(0,'#5c642db5');shoulder.addColorStop(.3,'#95713f14');shoulder.addColorStop(.89,'#460a0005');shoulder.addColorStop(1,'#69370d66');
  c.fillStyle=shoulder;c.fillRect(0,0,w,h)
 });
 const red=[0xa93822,0xc45825,0x963d23,0xc84125],unripe=[0x7e954d,0x8b9042,0xc0ab5d,0xb4823c];
 const berry=red.map(c=>new T.MeshStandardMaterial({map:speckles,bumpMap:speckles,bumpScale:.00054,color:c,roughness:.42}));
 function vineModel(v){
  const top=new T.Group(),flower=new T.Group(),fruit=new T.Group(),green=new T.Group();
  const point=t=>[.022*Math.sin((10+v)*t),t,.043*Math.sin((12-2*v)*t)*(v===1?-1:1)];
  tube(top,Array.from({length:13},(_,i)=>point(i/12)),.006,stem,30);
  for(let i=0;i<13;i++){
   const t=.105+.073*i,a=2.399*i+.21+v,L=.064+.037*rand();
   const p=point(t),end=[p[0]+Math.sin(a)*L,p[1]+.047,p[2]+Math.cos(a)*L];
   if(end[0]<-.078)end[0]=-.078;
   rod(top,p,end,.0027,stem,6);
   blade(top,end,a,.096,.038,.021,.045,leaves[i%2?0:3],false);
   for(const s of [-1,1])blade(top,end,a+1.29*s,.082,.03,.013,.025,leaves[3],false)
  }
  for(let j=0;j<2;j++){
   const p=point([[.474,.794],[.557,.889],[.41,.746]][v][j]);
   const b=[p[0]+.079+.037*rand(),p[1]+.071,p[2]+(j===0?1:-1)*(.02+.049*rand())];
   tube(top,[p,[p[0]+.057,p[1]+.099,p[2]-.017],b],.0034,stem,10);
   for(let i=0;i<4;i++){
    const a=2.399*i+.66*j+v*1.71,r=.030+rand()*.012;
    const q=[b[0]+.049*Math.sin(a),b[1]-.071-i*.047,b[2]+.071*Math.cos(a)];
    const stalk=[q[0],q[1]+r*.872,q[2]];
    rod(top,b,stalk,.0018,stem,5);
    const blossom=group(flower,...stalk,a);
    for(let k=0;k<5;k++){
     const h=tau*k/5;
     ball(blossom,.011*Math.cos(h),-.009,.011*Math.sin(h),.006,.004,.012,pollen,8).rotation.y=Q-h
    }
    ball(blossom,0,-.012,0,.006,.006,.006,bud,8);
    for(const item of [green,fruit]){
     const R=item===green?r*.638:r,y=stalk[1]-R*.84;
     const tomato=new T.SphereGeometry(R,22,14),attr=tomato.attributes.position;
     for(let k=0;k<attr.count;k++){
      const v=attr.getY(k)/R,u=Math.atan2(attr.getX(k),attr.getZ(k));
      const f=1+.033*Math.cos(u*6+.56*i)*v+.022*v;
      attr.setXYZ(k,attr.getX(k)*f,R*v*(.94-.076*Math.pow(Math.max(0,v),12)),attr.getZ(k)*f)
     }
     tomato.computeVertexNormals();
     mesh(item,tomato,berry[(i+j)%4],q[0],y,q[2]);
     for(let k=0;k<5;k++){
      const u=k*tau/5,v=group(item,...stalk,u);
      ball(v,0,-.003,.25*R,.0044,.003,.41*R,stem,8).rotation.x=.18
     }
    }
   }
  }
  for(const a of [top,flower,green,fruit])batch(a);
  top.add(flower,green,fruit);
  return top
 }
 const vines=[0,1,2].map(vineModel),stations=[];
 for(let j=0;j<5;j++)for(const back of [false,true]){
  const x=back?-.134:.134,z=(j-2)*.464;
  const pot=group(root,x,0,z),salad=lettuce.clone(),cherry=vines[(j+(back?0:1))%3].clone(),sprout=seedling.clone();
  salad.rotation.y=sprout.rotation.y=rand()*tau;
  cherry.rotation.y=(rand()-.5)*.76;
  pot.add(salad,cherry,sprout);
  const [bloom,small,big]=cherry.children.slice(-3);
  stations.push({j,back,salad,cherry,sprout,bloom,small,big,gain:.856+rand()*.157})
 }
 function stage(row,kind,step){
  const tomatoes=row.back?(kind!==1||row.j%2===1):kind===2&&row.j%2===1;
  row.sprout.visible=step===0;
  row.salad.visible=!tomatoes&&step>0;row.cherry.visible=tomatoes&&step>0;
  if(!step)return;
  if(!tomatoes){
   row.salad.scale.setScalar((row.back?.813:1)*row.gain*[0,.433,.668,.869,1][step]);
   return
  }
  const factor=row.gain*(row.back?1:.718);
  row.cherry.scale.setScalar(factor*[0,.292,.649,.899,1][step]);
  row.bloom.visible=step===2;row.small.visible=step===3;row.big.visible=step===4
 }

 // The grip slides outside the cabinet. The guarded knife clears the foam
 // collars by 12 mm and stops short of the tensioned trellis lines.
 const satin=metal(0x968267,.56,.34),enamel=metal(0x3c5045,.33,.53);
 const fixed=new T.Group(),tool=new T.Group(),knife=new T.Group(),mark=new T.Group();
 cyl(fixed,.378,-.074,0,.014,2.415,brass,.014,20,Q);
 for(const s of [-1,1]){
  box(fixed,.352,-.074,s*1.206,.092,.064,.033,bronze,.008);
  cyl(fixed,.396,-.074,s*1.206,.012,.013,brass,.012,15,0,Q)
 }
 box(tool,.378,-.074,0,.046,.064,.121,enamel,.009);
 box(tool,.374,-.025,0,.022,.092,.064,satin,.005);
 box(knife,-.27,0,0,.551,.011,.037,bronze,.003);
 box(knife,-.27,-.004,0,.551,.004,.051,satin,.002);
 cyl(tool,.374,.021,0,.012,.064,brass,.012,16,Q);
 rod(tool,[.389,-.074,0],[.444,-.115,0],.008,bronze,12);
 cyl(tool,.443,-.13,0,.021,.172,oak,.021,24,Q);
 for(const s of [-1,1])cyl(tool,.443,-.13,s*.081,.022,.008,brass,.022,20,Q);
 box(fixed,.354,-.378,0,.035,.225,.73,enamel,.014);
 for(let i=0;i<3;i++){
  const z=(1-i)*.217,card=group(fixed,.376,-.362,z,Q);
  const paper=canvasMap(216,226,(c,w,h)=>{
   c.fillStyle='#e2d1ac';c.fillRect(0,0,w,h);
   for(let j=0;j<630;j++){c.fillStyle=j%2?'#58391112':'#fffbd334';c.fillRect(rand()*w,rand()*h,4*rand(),2)}
   c.strokeStyle='#89745b';c.lineWidth=2;c.strokeRect(9,9,w-18,h-18);
   c.fillStyle='#67593d';c.font='17px monospace';c.fillText('07  /  0'+(i+1),25,34);
   for(let k=0;k<6;k++){
    c.fillStyle=k%2?'#66734c':'#8c9159';
    c.beginPath();c.ellipse(84+k%3*17,101-16*Math.sin(k*.74),18,44,(k-2)*.39,0,tau);c.fill()
   }
   if(i!==1)for(let k=0;k<(i===0?1:3);k++){
    c.fillStyle=['#b66137','#b64b2c','#c7753e'][k];c.beginPath();
    c.ellipse(139-k*31,k===1?97:118,26,25,0,0,tau);c.fill();
    c.fillStyle='#4a5a39';c.fillRect(137-k*31,k===1?66:87,4,11)
   }
   c.fillStyle='#373326';c.textAlign='center';c.font='bold 32px "Microsoft YaHei"';c.fillText(workshopMod.plantings[i].name,w/2,187)
  });
  face(card,0,0,.004,.175,.186,.009,new T.MeshStandardMaterial({map:paper,roughness:.87}))
 }
 box(fixed,.39,-.454,0,.034,.026,.721,brass,.005);
 box(mark,.395,-.262,0,.018,.023,.094,brass,.006);
 box(mark,.405,-.262,0,.004,.013,.058,litColor(0xf9d599,1.65,.38),.003);
 for(const part of [tool,mark,fixed]){batch(part);root.add(part)}
 batch(knife);tool.add(knife);knife.position.set(.374,.021,0);
 const bar=document.createElement('div');bar.id='seedRow';bar.hidden=true;
 bar.innerHTML='<span></span>'+workshopMod.plantings.map(({name,goods:g},i)=>'<button class="btn" data-seed="'+i+'">'+name+'<small>鲜蔬 '+g.green+'　食材 '+g.food+'</small></button>').join('');
 $('hud').append(bar);
 const options=Array.from(bar.querySelectorAll('button'));
 for(let i=0;i<3;i++)options[i].onclick=()=>{
  if(player==='gardener'&&S.expanded&&!running&&S.nextCrop!==i)roadAction('sow',String(i))
 };
 let lastKind=-1,lastStep=-1,packet=-1,owner,running=false,phase=0,cutCount=0;
 const startZ=1.121;
 function cut(){
  if(!root.visible||lastStep!==4||!S.deck||S.crop!==0||running)return;
  phase=0;cutCount=0;running=true
 }
 function frame(enabled,dt){
  root.visible=enabled;
  const hidden=!enabled||player!=='gardener'||inMotion;
  if(bar.hidden!==hidden)bar.hidden=hidden;
  if(!enabled||owner!==S){
   running=false;lastStep=lastKind=packet=-1;owner=S;
   if(!enabled)return
  }
  if(running&&(S.crop!==0||terminal))running=false;
  if(running){
   phase+=dt;
   const u=ease(.06,1.71,phase),back=ease(1.78,2.68,phase);
   tool.position.z=startZ*(1-2*u+2*back);
   knife.rotation.z=-.433*(ease(1.638,1.809,phase)-ease(2.508,2.68,phase));
   while(cutCount<5&&startZ*(1-2*u)<(2-cutCount)*.464){
    for(const row of stations)if(row.j===4-cutCount)stage(row,S.cropKind,0);
    cutCount++;renderer.shadowMap.needsUpdate=true;
    cue('clipNode',tool.position)
   }
   if(phase>=2.68)running=false
  }
  if(!running){tool.position.set(0,0,startZ);knife.rotation.z=0}
  if(!running&&(lastStep!==S.crop||lastKind!==S.cropKind)){
   for(const row of stations)stage(row,S.cropKind,S.crop);
   for(let i=0;i<4;i++)berry[i].color.setHex(S.crop===3?unripe[i]:red[i]);
   lastStep=S.crop;lastKind=S.cropKind;packet=-1;renderer.shadowMap.needsUpdate=true
  }
  if(!running&&packet!==S.nextCrop){
   packet=S.nextCrop;
   for(let i=0;i<3;i++)options[i].setAttribute('aria-pressed',String(packet===i));
   bar.firstChild.textContent=(S.crop?'下茬':'育苗')+'　'+workshopMod.plantings[packet].name;
   mark.position.z=(1-packet)*.217
  }
  if(bar.dataset.busy!==String(running))bar.dataset.busy=String(running)
 }
 return {frame,cut,get busy(){return running}}
}
