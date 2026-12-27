// Cabin outfitter. Changes are staged in the rendered world. Only the explicit
// purchase/apply action may commit an outfit or charge the player's travel scrip.
const interiors=(()=>{
 const finishes=[
  ['雪线胡桃','深胡桃木 · 亚麻格纹 · 黄铜',0,['#76513c','#ad9172','#52453d']],
  ['白桦晨光','漂白桦木 · 雾青细纹 · 拉丝银',32,['#dfceae','#a3b2ac','#726858']],
  ['北港夜航','烟熏橡木 · 蓝灰羊毛 · 香槟金',48,['#38444b','#778b9c','#c3b192']],
  ['枫糖旅舍','赤枫木 · 陶红千鸟格 · 玫瑰铜',56,['#9a603f','#8b4b39','#d0b577']]
 ];
 const plans=[
  ['双人长榻','保留左右双座、原装靠枕和格纹毯。',0],
  ['右侧茶席','单侧宽榻，右边留一方茶台。点茶壶看细水入杯。',30],
  ['左侧唱机','靠右落座。左边的唱盘可与胡桃木音响一起播放。',38]
 ];
 const seat0=destinations.sofa.slice(),exit0=exits.sofa.slice();
 const seats=[seat0,[1.606,1.163,-1.256,-1.596,-.234,66],[2.234,1.163,-1.245,1.556,-.227,66]];
 // Ease the throw over the curved front of the seat. Apply the same deformation
 // to the bound edge and the woven sheet so the creases stay above the cushion.
 function fitThrow(g,start,height,edge){
   for(const o of g.children.slice(start)){
    if(!o.isMesh)continue;
    const p=o.geometry.attributes.position;
    for(let j=0;j<p.count;j++){
     const z=p.getZ(j)+o.position.z,y=p.getY(j)+o.position.y;
     const surface=height+.003-Math.max(0,z-edge+.084)**2*6.4;
     const blend=easing((edge+.031-z)/.031);
     const lift=Math.log1p(Math.exp(185*(surface-y)))/185;
     p.setY(j,p.getY(j)+blend*lift)
    }
    o.geometry.computeVertexNormals()
   }
 }
 const stockThrow=bench.children.findIndex(o=>o.geometry?.parameters?.widthSegments===88);
 if(stockThrow>=0)fitThrow(bench,stockThrow,.543,.448);
 // Keep the stock bench intact for switching back and for importing older saves.
 function localBatch(g){
   const t=g.position.clone(),e=g.rotation.clone(),p=g.parent;
   g.removeFromParent();g.position.set(0,0,0);g.rotation.set(0,0,0);
   batch(g);p.add(g);g.position.copy(t);g.rotation.copy(e)
 }
 localBatch(bench);
 const suites=[bench];
 const finishTrim=metal(0xbc965f,.69,.34);
 const pressed=tex(0x786455,hide,.43,.002);
 const band=mat(0x393a36,{metalness:.36,roughness:.285});
 const bodies=[null],tableY=.677,tableZ=-1.298,tableLiner=seat;
 // The frame, table and seat remain within the original bench footprint.
 for(let i=1;i<=2;i++){
  const side=i===1?1:-1,g=group(decor),center=1.945,seatX=center-.319*side,tableX=center+.542*side;
  suites.push(g);
  grainBox(g,center,.192,-1.333,1.872,.323,.846,wood,.034,0,.98,3);
  grainBox(g,center,.357,-1.333,1.843,.035,.831,dark,.01);
  grainBox(g,center,.059,-1.321,1.692,.085,.743,dark,.009);
  box(g,center,.156,-.911,1.804,.004,.005,finishTrim);
  const seat=group(g,seatX,0,-1.319);
  grainBox(seat,0,.255,.417,1.025,.156,.038,dark,.009);
  for(let j of [-1,1]){
   grainBox(seat,j*.252,.252,.441,.493,.14,.017,wood,.006);
   box(seat,j*.252,.257,.462,.117,.027,.03,bronze,.006);
   box(seat,j*.252,.265,.476,.098,.006,.005,finishTrim)
  }
  grainBox(seat,0,.459,.019,1.019,.188,.848,taupe,.088,0,.486,6);
  for(let y of [.422,.495])roundSeam(seat,0,y,.019,1.014,.836,.087,pale,.0038,-Q);
  const back=group(seat,0,.718,-.272);
  back.rotation.x=-.13;
  grainBox(back,0,0,0,1.018,.456,.237,pressed,.093,0,.426,5);
  for(let j=-3;j<=3;j++){
   grainBox(back,j*.138,0,.087,.14,.436,.121,leather,.058,1,.342,4);
   roundSeam(back,j*.138,0,.147,.046,.325,.019,stitch,.00095)
  }
  for(let s of [-1,1]){
    const sx=s*(i===1&&s===-1?.483:.532);
    grainBox(seat,sx,.497,.004,.081,.396,.784,leather,.036,1,.46,3);
    grainBox(seat,sx,.69,.004,.089,.03,.683,dark,.009,2);
    box(seat,sx,.69,.34,.055,.007,.015,finishTrim,.002)
  }
  pillow(seat,-side*.258,.706,-.096,.374,.332,.194,plaid,-.38,side*.277);
  pillow(seat,side*.316,.685,-.082,.293,.275,.167,pale,-.25,-side*.289);
  const start=seat.children.length;
  blanket(seat,side*.145,.558,.04,.59,.392,.299,sage);
  fitThrow(seat,start,.553,.443);
  const table=group(g,tableX,tableY,tableZ);
  grainBox(table,0,-.178,-.017,.579,.309,.721,dark,.032,0,.524,3);
  grainBox(table,0,-.025,-.017,.595,.049,.745,oak,.018,0,.5,3);
  grainBox(table,0,.0002,-.017,.545,.003,.673,tableLiner,.001,0,.36);
  roundSeam(table,0,.0021,-.017,.523,.655,.014,finishTrim,.0014,-Q);
  box(table,0,-.037,.355,.554,.003,.004,finishTrim);
  for(let j=0;j<27;j++){
    const x=(j-13)*.0194;
    grainBox(table,x,-.169,.345,.012,.206,.019,wood,.005,1,.198)
  }
  box(table,0,-.165,.362,.123,.053,.009,finishTrim,.005);
  nameplate(table,0,-.165,.367,.109,.042,inkMap(412,157,'#302d25','#e4ca9e',i===1?'TEA  /  07':'LONG PLAY'),.003);
  bodies.push(table)
 }
 const teaTable=bodies[1],deck=bodies[2];
 const celadon=mat(0x899386,{roughness:.227,metalness:.043}),bone=mat(0xe1d6c3,{roughness:.213});
 grainBox(teaTable,0,.013,.034,.493,.021,.335,wood,.009,0,.341);
 for(let j=-6;j<=6;j++)grainBox(teaTable,0,.025,.034+j*.023,.451,.006,.015,oak,.002,0,.39);
 roundSeam(teaTable,0,.027,.034,.482,.322,.017,finishTrim,.003,-Q);
 const potRoot=group(decor),teaX=2.487,teaBase=V(teaX+.048,tableY+.029,tableZ+.018);
 lathe(potRoot,0,0,0,[[0,.001],[.046,.001],[.05,.009],[.076,.019],[.089,.044],[.091,.065],[.084,.089],[.066,.106],[.054,.112],[.04,.111],[0,.103]],celadon,62);
 goldBand(potRoot,0,.01,0,.048,.0017,finishTrim);
 lathe(potRoot,0,.108,0,[[0,0],[.057,0],[.057,.007],[.024,.019],[0,.019]],bone);
 goldBand(potRoot,0,.116,0,.053,.0018,finishTrim);
 ball(potRoot,0,.134,0,.015,.011,.015,finishTrim);
 const spout=group(potRoot,-.066,.054,0);
 spout.rotation.z=.916;
 lathe(spout,0,0,0,[[.032,0],[.024,.043],[.012,.074],[.013,.101],[.009,.101],[.008,.076]],celadon,31);
 cyl(spout,0,.095,0,.009,.002,dark,.009,18);
 goldBand(spout,0,.101,0,.011,.0016,finishTrim);
 tube(potRoot,[[.065,.094,0],[.124,.098,0],[.134,.064,0],[.109,.033,0],[.076,.03,0]],.009,celadon,29);
 const leafMark=canvasMap(360,101,(c,w,h)=>{
   c.fillStyle='#656951';c.fillRect(0,0,w,h);
   c.fillStyle='#f1dfb7';c.font='bold 56px SimSun';c.textAlign='center';c.fillText('山  茶',180,72);
   for(let i=0;i<4;i++)c.fillRect(i*5,0,2,h)
 });
 const caddy=group(teaTable,.139,.003,-.206,.139);
 cyl(caddy,0,.071,0,.052,.141,paint,.052,34);
 cyl(caddy,0,.14,0,.054,.022,finishTrim);
 goldBand(caddy,0,.009,0,.052,.0014,finishTrim);
 mesh(caddy,new T.CylinderGeometry(.0524,.0524,.034,42,1,true,-1.2,2.4),new T.MeshStandardMaterial({map:leafMark}),0,.074,0);
 const cupPosition=V(teaX-.146,tableY+.035,tableZ+.038);
 for(const [x,z] of [[-.146,.038],[-.093,-.213]]){
   const bowl=group(teaTable,x,z>0?.035:.009,z);
   cyl(bowl,0,-.003,0,.059,.006,leather,.059,34);
   goldBand(bowl,0,0,0,.052,.0015,finishTrim);
   lathe(bowl,0,0,0,[[0,.001],[.024,.001],[.028,.011],[.036,.017],[.042,.037],[.042,.056],[.038,.056],[.035,.026],[.025,.012],[0,.012]],bone,47);
   goldBand(bowl,0,.056,0,.04,.0013,finishTrim)
 }
 const infusion=mat(0x763917,{roughness:.16,metalness:.12});
 const teaLevel=cyl(decor,0,0,0,.037,.002,infusion,.037,42);
 const pour=cyl(decor,0,0,0,.0027,1,infusion,.0034,10);
 const wisps=[];
 for(let j=0;j<9;j++){
   const p=new T.Sprite(new T.SpriteMaterial({map:steamTex,transparent:true,depthWrite:false}));
   p.renderOrder=4;vfx.add(p);wisps.push(p)
 }
 let teaTime=-1;
 localBatch(potRoot);

 // Belt-driven turntable on the left-hand cabinet. Each groove travels with the platter.
 const platter=group(decor,1.403-.048,tableY+.103,tableZ);
 grainBox(deck,0,.048,0,.507,.084,.416,oak,.019,0,.281,3);
 box(deck,0,.089,0,.494,.011,.401,band,.005);
 box(deck,0,.036,.207,.465,.002,.003,finishTrim);
 cyl(deck,-.048,.096,0,.174,.012,nickel,.174,53);
 cyl(platter,0,.002,0,.169,.006,mat(0x171818,{metalness:.28,roughness:.29}),.169,68);
 for(let j=0;j<36;j++)goldBand(platter,0,.005,0,.062+.00297*j,j%8?.0004:.00072,j%8?iron:band);
 const sleeve=canvasMap(450,450,(c,w,h)=>{
  c.fillStyle='#804633';c.fillRect(0,0,w,h);c.strokeStyle='#f5d99f';c.lineWidth=4;
  for(let r of [193,201]){c.beginPath();c.arc(225,225,r,0,tau);c.stroke()}
  c.textAlign='center';c.fillStyle='#f3dcb0';c.font='bold 49px Georgia';c.fillText('MOUNTAIN',225,147);
  c.font='24px monospace';c.fillText('NOCTURNE   07',225,317);etchedPeak(c,225,229,.804,'#f5d99f')
 });
 face(platter,0,.0056,0,.118,.118,.059,new T.MeshStandardMaterial({map:sleeve})).rotation.x=-Q;
 cyl(platter,0,.013,0,.004,.02,brass,.004,16);
 cyl(deck,.179,.113,-.117,.04,.038,bronze);
 cyl(deck,.179,.142,-.117,.026,.027,band);
 tube(deck,[[.181,.151,-.158],[.179,.151,-.117],[.174,.151,-.012],[.145,.139,.055],[.091,.127,.036]],.0057,nickel,21);
 box(deck,.088,.121,.031,.035,.016,.024,finishTrim,.004).rotation.y=-.38;
 cyl(deck,.078,.115,.031,.002,.018,iron,.002,8);
 cyl(deck,.181,.113,.136,.024,.036,finishTrim);
 goldBand(deck,.181,.132,.136,.021,.0014,band);
 for(let j=-1;j<=1;j++)box(deck,.18+j*.019,.1,.084,.015,.011,.026,j?iron:ivory,.002);
 const statusLED=basic(0x746045);box(deck,.179,.096,.034,.022,.002,.006,statusLED);
 for(let i=0;i<4;i++){
  const sleeve=group(deck,.015,.108,-.249-i*.012,.028*i);
  grainBox(sleeve,0,0,0,.356,.207,.01,[leather,sage,pale,dark][i],.003,0,.26);
  if(!i){
    const art=canvasMap(620,312,(c,w,h)=>{
      c.fillStyle='#384442';c.fillRect(0,0,w,h);
      for(let j=0;j<29;j++)strokePath(c,Array.from({length:50},(_,k)=>[k*13,148+63*Math.sin(.096*k+.063*j)+12*Math.sin(.37*k+3)+j*5]),'#b5bb9e',1.8);
      c.fillStyle='#f5dcac';c.font='bold 33px Georgia';c.fillText('NOCTURNE   /   VII',31,62)
    });
    nameplate(sleeve,0,0,.0055,.33,.183,art)
  }
 }
 for(const g of [suites[1],suites[2],platter])localBatch(g);
 // Material variations reuse the real veneer grain and normal maps. For each
 // substrate, remap its tonal range rather than tinting the entire rendered frame.
 const palettes=[
  null,
  {wood:[189,163,130],floor:[173,154,130],hide:[134,155,148],linen:[202,211,198],metal:0xc1c3bb,accent:0x868f88,lacquer:0x758480,glaze:.52,ink:['#84938e','#c8cab6','#e3dfc9','#788a84']},
  {wood:[89,91,90],floor:[126,115,105],hide:[101,129,146],linen:[144,163,180],metal:0xd3b583,accent:0x987c55,lacquer:0x334553,glaze:.315,ink:['#3d5364','#445968','#abb3ac','#c9aa7a']},
  {wood:[166,97,62],floor:[168,121,84],hide:[174,108,81],linen:[226,194,152],metal:0xc88d68,accent:0x926047,lacquer:0x6c3c32,glaze:.413,ink:['#884632','#b97850','#d5bc94','#efe2ba']}
 ];
 function sample(base,tint,contrast,grainTint=0){
   const tex=canvasMap(base.image.width,base.image.height,(c,w,h)=>{
     c.drawImage(base.image,0,0);
     const im=c.getImageData(0,0,w,h),d=im.data;
     let mean=0;
     for(let j=0;j<d.length;j+=4)mean+=d[j]*.235+d[j+1]*.674+d[j+2]*.091;
     mean/=w*h;
     for(let j=0;j<d.length;j+=4){
      const lum=d[j]*.235+d[j+1]*.674+d[j+2]*.091;
      const delta=(lum-mean)*contrast;
      for(let k=0;k<3;k++)d[j+k]=tint[k]+delta+grainTint*(d[j+k]-lum)
     }
     c.putImageData(im,0,0)
   });
   tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;
   return tex
 }
 function woven(i){
   const map=canvasMap(480,480,(c,w,h)=>{
    const colors=palettes[i].ink.map(s=>[1,3,5].map(j=>parseInt(s.slice(j,j+2),16)));
    c.drawImage(lin.image,0,0,w,h);
    const im=c.getImageData(0,0,w,h),d=im.data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const n=4*(x+y*w),a=x%120,b=y%120;
     const threads=(x+y)%4<2,light=(x+y*3)%4*3-5;
     let col=0;
     if(i===1){
       const grain=(Math.floor(x/16)%2?x+y:x-y)+480;
       col=grain%12<5?1:2;
       if(a<5||b<3)col=3;
       if(a>7&&a<12)col=0
     }else if(i===2){
       const tone=t=>t<6?3:t<11?0:t<14?2:t<22?0:t<63?1:t<66?2:0;
       col=tone(threads?a:b)
     }else{
       const a=x%40,b=y%40;
       col=(a<20&&b<20)||(a>=20&&b>=20)?(a<20?2:0):((x+y)%20<10?0:2);
       if((x+2)%120<4||(y+2)%120<4)col=1
     }
     const p=colors[col],noise=(d[n+1]-171)*.33;
     for(let k=0;k<3;k++)d[n+k]=p[k]+light+noise
    }
    c.putImageData(im,0,0)
   });
   map.wrapS=map.wrapT=T.RepeatWrapping;
   return map
 }
 // Three original screen-printed landscapes in the frame above the bed.
 function printFor(i){
  let s=32+i;
  const roll=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
  return canvasMap(1000,520,(c,w,h)=>{
   const mix=[null,['#a9b9b3','#ede0bd','#f8efd1','#849d94','#607e75','#3a584e','#f8eed5'],
    ['#163046','#a2b3b7','#f2d79c','#637f88','#40616d','#153448','#dec897'],
    ['#c39071','#f1ce9d','#ede6bd','#af7454','#7e4733','#442f28','#f3d4a4']][i];
   const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,mix[0]);grad.addColorStop(.6,mix[1]);grad.addColorStop(1,mix[4]);
   c.fillStyle=grad;c.fillRect(0,0,w,h);
   const x0=[0,630,308,708][i],y0=i===2?137:169;
   c.fillStyle=mix[2];c.beginPath();c.arc(x0,y0,i===2?65:91,0,tau);c.fill();
   for(let n=0;n<3;n++){
    c.beginPath();c.moveTo(0,330);
    for(let x=0;x<=w;x+=2){
     const y=186+49*n+36*Math.cos(.008*x+i+1.2*n)+20*Math.cos(.016*x+n*x*.009)+13*Math.sin(.036*x+3*n)+6*Math.sin(.099*x)+roll()*4;
     c.lineTo(x,y)
    }
    c.lineTo(w,330);c.fillStyle=mix[3+n];c.fill()
   }
   for(let j=0;j<1060;j++){
     const x=roll()*w,y=330+roll()*190;
     c.globalAlpha=.21+.34*roll();c.fillStyle=Math.abs(x-x0)<roll()*89?mix[2]:mix[3+Math.floor(roll()*3)];
     c.fillRect(x,y,5+roll()*63,1+roll()*2)
   }
   c.globalAlpha=1;
   if(i===2){
    c.fillStyle=mix[5];
    c.beginPath();c.moveTo(388,h);c.lineTo(538,424);c.lineTo(697,379);c.lineTo(765,319);c.lineTo(972,279);c.lineTo(w,287);c.lineTo(w,h);c.fill();
    c.fillStyle=mix[6];c.beginPath();c.moveTo(732,311);c.lineTo(747,136);c.lineTo(781,136);c.lineTo(796,311);c.fill();
    c.fillStyle=mix[5];c.fillRect(734,132,60,9);c.fillRect(743,99,42,35);
    c.fillStyle=mix[2];c.fillRect(747,104,34,23);
    c.fillStyle=mix[5];c.beginPath();c.moveTo(733,99);c.lineTo(764,75);c.lineTo(795,99);c.fill();
    for(let k=0;k<3;k++)c.fillRect(756,175+k*46,10,20);
    c.fillStyle='#ffe6ac3d';c.beginPath();c.moveTo(751,111);c.lineTo(62,168);c.lineTo(62,239);c.lineTo(751,121);c.fill()
   }else{
    for(let j=0;j<41;j++){
     let x=roll()*334+(j%3?0:738),y=404+roll()*130,len=92+roll()*303;
     c.fillStyle=mix[j%2?5:4];
     if(i===3){
      c.fillRect(x,y-len,4,len);
      for(let k=1;k<19;k++){
       const hy=y-len+k*len*.042,span=7+k*2.6;
       c.beginPath();c.moveTo(x,hy-31);c.lineTo(x-span,hy);c.lineTo(x+span,hy+3);c.fill()
      }
     }else{
      c.fillStyle=mix[5];c.fillRect(x,0,4+roll()*8,y);
      for(let k=0;k<24;k++){
       c.fillStyle=mix[3+Math.floor(roll()*3)];c.globalAlpha=.68;
       c.beginPath();c.arc(x-54+roll()*108,y-len-48+roll()*96,9+roll()*29,0,tau);c.fill()
      }
      c.globalAlpha=1;c.fillStyle=mix[6];c.fillRect(x,0,5,y);
      c.fillStyle=mix[5];for(let k=0;k<26;k++)c.fillRect(x,roll()*y,5*roll(),1+3*roll())
     }
    }
   }
   for(let j=0;j<56000;j++){
    c.fillStyle=j%2?'#31231821':'#fff8e42b';c.fillRect(roll()*w,roll()*h,roll()*3,1+roll())
   }
  })
 }
 const sets=[null];
 function prepare(i){
   if(!i||sets[i])return;
   const p=palettes[i];
   sets[i]={
    wood:sample(wal,p.wood,.87,.095),floor:sample(wal,p.floor,.96,.119),
    hide:sample(hide,p.hide,.82,.089),lin:sample(lin,p.linen,.78,.032),
    plaid:woven(i),print:printFor(i)
   }
 }
 // Interchange a set of cast ceiling trims, valance rails and an artwork label.
 const casing=[null];
 for(let i=1;i<=3;i++){
  const details=group(decor);casing.push(details);
  for(let x of [-4.27,-1.96,.12,2.22,4.1])for(let s of [-1,1]){
    let z=s*.845;
    if(i===1){
     lathe(details,x,2.301,z,[[.105,0],[.107,.006],[.089,.061],[.088,.066],[.078,.066],[.096,.003],[.105,0]],oak,48);
     goldBand(details,x,2.302,z,.102,.003,finishTrim)
    }else if(i===2){
     cyl(details,x,2.357,z,.132,.039,enamel,.122,36);
     cyl(details,x,2.331,z,.086,.016,sheen,.093,42);
     for(let r of [.096,.11,.126])goldBand(details,x,2.337,z,r,.0025,finishTrim);
     for(let j=0;j<6;j++)cyl(details,x+.118*Math.sin(j*pi/3),2.336,z+.118*Math.cos(j*pi/3),.003,.008,iron,.003,6)
    }else{
     lathe(details,x,2.273,z,[[.112,0],[.113,.008],[.08,.076],[.077,.096],[.068,.096],[.105,.006],[.112,0]],enamel,14);
     goldBand(details,x,2.277,z,.11,.0027,finishTrim)
    }
  }
  const wall=group(details,5.594,0,0,-Q);
  nameplate(wall,0,1.578,.18,.18,.026,inkMap(576,86,'#e4d7bc','#57493e',['','SILVER BIRCH','NOCTURNE AT THE PIER','AUTUMN LAKE'][i]));
  for(let s of [-1,1]){
   const metal=finishTrim;
   box(wall,s*.831,1.891,.082,.008,.728,.012,metal);
   box(wall,s*.871,1.891,.082,.004,.728,.012,metal);
   for(let y of [1.538,2.244])cyl(wall,s*.85,y,.087,.011,.011,metal,.011,15,Q)
  }
  localBatch(details);details.visible=false
 }
 const surfaces=new Map();
 scene.traverse(o=>{
  const m=o.material;
  if(!m?.isMeshStandardMaterial||surfaces.has(m))return;
  const key=m.map===wal?(m===floorM?'floor':'wood'):m.map===hide?'hide':m.map===lin?'lin':m.map===check?'plaid':m.map===landscape?'print':
    [brass,inlay,finishTrim].includes(m)?'metal':m===bronze?'accent':m===enamel||m===paint?'lacquer':null;
  if(!key)return;
  surfaces.set(m,{key,map:m.map,rough:m.roughness,color:m.color.clone()})
 });
 function changeSurface(i){
   prepare(i);
   const set=sets[i],p=palettes[i];
   for(let [m,v] of surfaces){
    if(v.map){
     m.map=set?set[v.key]:v.map;
     // Linen tint is owned by the user's separate bedding colour control.
     if(v.key==='wood')m.roughness=p?p.glaze:v.rough;
     if(v.key==='hide')m.roughness=p?p.glaze+.1:v.rough;
    }else if(p){
     m.color.setHex(p[v.key]);m.roughness=v.key==='lacquer'?p.glaze:Math.max(.255,p.glaze-.09)
    }else{
     m.color.copy(v.color);m.roughness=v.rough
    }
   }
   for(let j=1;j<=3;j++)casing[j].visible=j===i
 }
 let finish=-1,plan=-1,candidate=0,layout=0,view=0;
 function sync(i,j){
   if(i===finish&&j===plan)return;
   if(i!==finish){changeSurface(i);finish=i}
   if(j!==plan){
    plan=j;teaTime=-1;
    suites.forEach((g,id)=>g.visible=j===id);
    potRoot.visible=j===1;platter.visible=j===2;pour.visible=teaLevel.visible=false;
    for(const p of wisps)p.visible=false;
    potRoot.position.copy(teaBase);potRoot.rotation.z=0
   }
   renderer.shadowMap.needsUpdate=true
 }
 function setSeat(){
   const id=S.furniture||0;
   destinations.sofa=seats[id];exits.sofa=id?[seats[id][0],-.25,0]:exit0;
 }
 function easing(t){t=clamp(t,0,1);return t*t*(3-2*t)}
 const lip=V(),mouth=V(-.146,.115,0),spoutEnd=V(cupPosition.x,tableY+.256,cupPosition.z);
 function updateObjects(t,dt){
   if(plan===1&&teaTime>=0){
    teaTime+=dt;
    const a=easing(teaTime/.858)*(1-easing((teaTime-2.42)/.83));
    potRoot.rotation.z=.823*a;
    lip.copy(mouth).applyQuaternion(potRoot.quaternion);
    potRoot.position.copy(spoutEnd).sub(lip).lerp(teaBase,1-a);
    const channel=easing((teaTime-.817)/.18)*(1-easing((teaTime-2.19)/.232));
    pour.visible=channel>.005;
    const level=easing((teaTime-.915)/1.497);
    teaLevel.position.copy(cupPosition);teaLevel.position.y+=.014+level*.031;
    teaLevel.visible=level>0;
    const r=.712+.31*Math.sqrt(level);teaLevel.scale.set(r,1,r);
    if(pour.visible){
     pour.position.copy(spoutEnd).lerp(teaLevel.position,.5);pour.scale.set(channel,spoutEnd.y-teaLevel.position.y,channel)
    }
    for(let j=0;j<wisps.length;j++){
     const p=wisps[j],f=(t*.45+j/9)%1;
     p.visible=level>.12&&teaTime<38;
     p.position.copy(teaLevel.position);p.position.y+=.018+f*.178;p.position.x+=.029*f*Math.sin(t+f*6);
     p.scale.setScalar(.019+f*.084);p.material.opacity=.186*Math.sin(pi*f)*Math.min(1,(38-teaTime)/10)
    }
   }
   if(plan===2){
    if(S.music)platter.rotation.y-=dt*3.491;
    statusLED.color.setHex(S.music?0x9ed9aa:0xa87b4e)
   }
 }
 const stations=bodies.map(g=>g?new T.Box3().setFromCenterAndSize(V(g.position.x,.717,tableZ),V(.561,.391,.693)):null);
 const pointer=V();
 function hit(r){
   if(!plan||plan<0||!['walk','sofa'].includes(player)||!r.intersectBox(stations[plan],pointer))return null;
   const t=pointer.distanceTo(r.origin);if(t>2.49||t<.01)return null;
   const name=plan===1?(teaTime<0?'斟一杯山茶':teaTime<3.35?'正在斟茶':'再斟一杯山茶'):has('radio')?(S.music?'暂停唱片':'播放唱片'):'连接胡桃木音响';
   return {kind:'suite',name,t}
 }
 function use(){
   if(plan===1){
    if(teaTime>=0&&teaTime<3.35)return;
    teaTime=0;tap(205,.12,.19,.08);tap(677,.23,1.59,.84);note([466],.012)
   }else if(plan===2){
    if(has('radio'))roadAction('music');
    else{category=blueprints.radio.cat||'生活';showBook('shop')}
   }
 }
 const dialog=document.createElement('dialog'),style=document.createElement('style');
 dialog.id='outfitter';dialog.setAttribute('aria-label','整车内饰');
 style.textContent=`
 body:has(#outfitter[open]) #hud{visibility:hidden}
 #outfitter{width:100vw;max-width:none;height:100dvh;max-height:none;inset:0;margin:0;background:transparent;backdrop-filter:none;box-shadow:none;border:none;border-radius:0;padding:0;overflow:hidden;--line:1px solid #e9dcbd32}
 #outfitter::backdrop{background:transparent}
 #outfitter[open]{display:grid;grid-template-columns:1fr clamp(314px,27vw,380px)}
 #outfitter .studio{display:grid;grid-template-rows:auto minmax(0,1fr);align-self:center;max-height:calc(100dvh - 28px);margin:14px 14px 14px 0;overflow:hidden;touch-action:pan-y;padding:21px 19px;border-radius:15px;border:var(--line);background:linear-gradient(160deg,#27332ff9,#131917fc);box-shadow:0 12px 64px #0007}
 #outfitter .fitScroll{overflow:auto;scrollbar-width:thin}
 #outfitter .label{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;color:#f0e7d4;gap:9px}
 #outfitter .label b{font:22px/1.6 var(--serif);letter-spacing:.12em}
 #outfitter h3{font-weight:500;font-size:13px;color:#dedacf;margin:16px 0 8px;letter-spacing:.11em}
 #outfitter .options{display:grid;grid-template-columns:repeat(2,1fr);gap:7px}
 #outfitter button{font-size:13px;min-height:36px;border:var(--line);border-radius:7px;gap:7px;padding:6px 9px}
 #outfitter button[data-op=close]{border:none;padding:5px}
 #outfitter button:hover{background:#e9dcbd1c;border-color:#d5c39c99}
 #outfitter button[aria-pressed=true]{background:#d9af6c21;color:#f2d3a0;border-color:#ffdf9f88}
 #outfitter .options button{flex-direction:column;gap:4px;padding:8px}
 #outfitter .options button small{font-size:11px;color:#bfc0b2}
 #outfitter .options.modules{grid-template-columns:repeat(3,1fr)}
 #outfitter .modules button{padding:8px 2px}
 #outfitter .swatch{display:flex;border-radius:5px;overflow:hidden;width:100%;height:27px}
 #outfitter .swatch i{flex:1}#outfitter .swatch i:first-child{flex-grow:1.8}
 #outfitter .desc{margin-top:9px;line-height:1.7;font-size:12px;color:#c7c7ba}
 #outfitter .payment{display:grid;grid-template-columns:auto 1fr;gap:8px}
 #outfitter .pay{font-size:13px;margin:15px 0 11px;border-top:var(--line);padding-top:13px;color:#d9be90}
 #outfitter button[data-op=apply]{background:#e7c996;color:#2d291f;font-weight:bold}
 #outfitter button[data-op=apply]:hover{background:#f8dcb2}
 #outfitter button:disabled{opacity:.46;cursor:default}
 #outfitter .sceneView{position:relative;min-height:0;display:flex;justify-content:center;align-items:end}
 #outfitter .sceneView .views{margin:15px 7px;display:flex;align-items:center;gap:4px;padding:5px;background:#171d19d9;border:var(--line);border-radius:11px}
 #outfitter .sceneView button{border-color:transparent}
 #outfitter .sceneView button[aria-pressed=true]{color:#f7dda8;background:#c6a36238}
 #outfitter .sceneView p{position:absolute;left:24px;top:24px;color:#ebd5ab;text-shadow:0 1px 7px #0007;letter-spacing:.14em;font:12px/1.6 monospace}
 @media(max-height:622px),(max-width:774px){
 #outfitter[open]{grid-template-columns:1fr 281px}
 #outfitter .studio{margin:5px 5px 5px 0;padding:10px;max-height:calc(100dvh - 10px)}
 #outfitter h3{margin:7px 0 5px}
 #outfitter .options button{padding:4px}
 #outfitter .options button small{font-size:10px}
 #outfitter button{font-size:12px;padding:5px;min-height:32px}
 #outfitter .swatch{height:14px}
 #outfitter .desc{margin-top:5px}
 #outfitter .pay{padding-top:8px;margin:8px 0}
 #outfitter .label b{font-size:18px}
 #outfitter .sceneView p{top:11px;left:13px}
 }
 @media(max-height:423px){#outfitter h3{display:none}#outfitter .options{margin-top:5px;gap:4px}#outfitter .desc{font-size:11px}#outfitter .options button{gap:2px}#outfitter .pay{margin:5px 0;padding-top:5px}#outfitter .studio{padding:8px}}
 @media(max-width:635px) and (orientation:portrait),(max-width:552px){
 #outfitter[open]{grid-template-columns:1fr;grid-template-rows:1fr auto}
 #outfitter .studio{margin:0 7px 7px;max-height:55dvh}
 #outfitter .sceneView .views{margin:7px}
 #outfitter .sceneView button{padding:4px 8px}
 #outfitter .options:not(.modules){grid-template-columns:repeat(4,1fr)}
 #outfitter .desc{font-size:11px}
 }
 `;
 const views=[
  ['客厅',[1.228,1.335,.535],[1.836,.848,-1.236],2.818],
  ['全车',[-2.809,1.474,.272],[1.471,1.061,-.419],8.584],
  ['卧室',[3.136,1.53,.001],[5.265,1.207,0],3.963],
  ['书桌',[.134,1.271,-.021],[-.247,.955,-1.382],2.537],
  ['驾驶',[-2.757,1.592,.048],[-4.21,1.105,0],3.272]
 ];
 document.head.append(style);body.append(dialog);
 dialog.innerHTML=`
 <div class="sceneView"><p>ROVER 07　/　试装</p><div class="views">${views.map(([name],i)=>'<button data-view="'+i+'">'+name+'</button>').join('')}</div></div>
 <div class="studio">
  <div class="label"><b>整车内饰</b><div class="ticketBalance"></div><button data-op="close" aria-label="取消试装">${svg('close')}</button></div>
  <div class="fitScroll">
  <h3>材质与灯饰</h3><div class="options finishes"></div><p class="desc finishCopy"></p>
  <h3>窗边布局</h3><div class="options modules"></div><p class="desc planCopy"></p>
  <div class="pay" role="status"></div>
  <div class="payment"><button data-op="reset">恢复当前</button><button data-op="apply"></button></div>
  </div>
 </div>`;
 const el=k=>dialog.querySelector(k),price=(kind,i)=>!i||S[kind==='finish'?'decorOwned':'furnOwned']&(1<<i)?0:discount((kind==='finish'?finishes:plans)[i][2]);
 const total=()=>price('finish',candidate)+price('module',layout);
 let bounds=null;
 function preview(){
   const w=innerWidth,h=innerHeight;
   if(!bounds||bounds.w!==w||bounds.h!==h){
    const rect=el('.sceneView').getBoundingClientRect();
    const [,a,b,span]=views[view],distance=V(...a).distanceTo(V(...b));
    const fov=2*Math.atan(span*Math.max(h/rect.width,.637*h/rect.height)/(2*distance))*180/pi;
    bounds={w,h,rect,fov}
   }
   const {fov,rect}=bounds;
   cam.position.set(...views[view][1]);cam.lookAt(...views[view][2]);
   cam.fov=fov;cam.setViewOffset(w,h,(w-rect.width)*.5,(h-rect.height)*.5,w,h);cam.updateMatrixWorld()
 }
 function render(){
   bounds=null;
   el('.ticketBalance').innerHTML=tickets.content();
   el('.finishCopy').textContent=finishes[candidate][1];el('.planCopy').textContent=plans[layout][1];
   const list=(source,kind,id,equipped)=>source.map(([name,,base,colors],i)=>{
    const cost=price(kind,i),note=equipped===i?'使用中':cost?cost+' 路票':'已拥有';
    const swatch=!colors?'':'<span class="swatch">'+colors.map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>';
    return '<button data-'+kind+'="'+i+'" aria-pressed="'+(id===i)+'">'+swatch+name+'<small>'+note+'</small></button>'
   }).join('');
   el('.finishes').innerHTML=list(finishes,'finish',candidate,S.interior||0);
   el('.modules').innerHTML=list(plans,'module',layout,S.furniture||0);
   for(let b of dialog.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(+b.dataset.view===view));
   const due=total(),short=due-S.bag.cash;
   el('.pay').textContent=short>0?'路票还差 '+short+'，可继续试装。':due?(has('computer')?'工作站八折　·　':'')+'购买后可随时免费换回。':'可自由切换，关闭取消本次预览。';
   const b=el('[data-op=apply]');
   b.textContent=due?'购买并换装 · '+due+' 路票':'应用并返回';b.disabled=short>0;
   sync(candidate,layout);
   if(dialog.open)preview()
 }
 function restore(){
   if(dialog.open)return;
   cam.clearViewOffset();bounds=null;
   sync(S.interior||0,S.furniture||0);setSeat()
 }
 function leave(){closeModal();restore()}
 function apply(){
   if(!dialog.open)return;
   const cost=total();if(cost>S.bag.cash)return render();
   const changedSeat=layout!==S.furniture;
   const title=finishes[candidate][0]+' · '+plans[layout][0];
   const edit=applyRoadEdit(()=>{
    if(cost)spend({cash:cost});
    S.decorOwned=(S.decorOwned||1)|(1<<candidate);S.furnOwned=(S.furnOwned||1)|(1<<layout);
    S.interior=candidate;S.furniture=layout;
    if(cost)logLine('换上'+title+'。路票 −'+cost+'。')
   });
   if(!edit.ok){
    el('.pay').textContent=edit.error||roadWriteNotice('换装未能保存，路票已保留。仍在试装，可以重试。');
    return
   }
   leave();
   if(changedSeat&&player==='sofa')place(destinations.sofa);
   ui();cue(cost?'buy':'latch');msg('换装完成　·　'+title)
 }
 function reset(){candidate=S.interior||0;layout=S.furniture||0;render()}
 function edit(){
  if(S.travel||inMotion||flight.active)return;
  if(terminal)closeModal();if(hiddenUI())silent(false);
  view=0;reset();modal('outfitter');preview()
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();leave()});
 dialog.addEventListener('close',restore);
 dialog.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   const d=b.dataset;if(d.op)return ({close:leave,apply,reset})[d.op]();
   if(d.view!==undefined)view=+d.view;
   if(d.finish!==undefined)candidate=+d.finish;
   if(d.module!==undefined){layout=+d.module;view=0}
   render();note([359],.009)
 });
 sync(S.interior||0,S.furniture||0);setSeat();
 let lastSave=S;
 animators.push((t,dt)=>{
   if(dialog.open)preview();
   else{
    if(bounds)restore();
    if(S!==lastSave||plan!==(S.furniture||0)){
     lastSave=S;setSeat();teaTime=-1;pour.visible=teaLevel.visible=false;
     potRoot.position.copy(teaBase);potRoot.rotation.z=0;for(const p of wisps)p.visible=false
    }
    sync(S.interior||0,S.furniture||0)
   }
   updateObjects(t,dt)
 });
 return {open:edit,hit,use,get previewPlan(){return plan}}
})();
