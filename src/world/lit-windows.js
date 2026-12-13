// Textiles, hanging lamps and the silhouettes of household objects on the opposite side of the street.
function neighbourRooms(){
 let state=45221;
 const next=()=>(state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
 const rooms=[];
 for(let k=0;k<7;k++){
  const map=canvasMap(192,224,(c,w,h)=>{
   const rect=(x,y,width,height,col)=>{c.fillStyle=col;c.fillRect(x,y,width,height)};
   const disc=(x,y,r,ry,col,a=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,a,0,tau);c.fill()};
   const paper='#f4e7ca',linseed='#594f4a',shade='#262424',ink='#15151a';
   const lx=59+next()*73,ly=44+next()*50;
   const lamp=c.createRadialGradient(lx,ly,1,lx,ly,Math.hypot(w,h)*.58);
   for(const [t,p] of [[0,'#fffdf4'],[.27,'#ffe9bd'],[.62,'#cdb087'],[1,'#614636']])lamp.addColorStop(t,p);
   rect(0,0,w,h,lamp);rect(0,0,w,23,'#492e252b');rect(0,152,w,72,'#29120530');
   rect(lx-1.6,0,3.2,ly,shade);
   disc(lx,ly-2,22,12,linseed);disc(lx,ly+4,23,6,paper);disc(lx,ly+5,12,7,'#fff');
   if(k%3!==2){
    const x=k%2?12:125;
    rect(x,76,55,116,'#614c3d86');
    for(let i=0;i<4;i++){
     rect(x-3,87+i*28,62,5,linseed);
     for(let n=0;n<6;n++){
      const a=next()*18+4;
      rect(x+3+n*8,87+i*28-a,5+next()*3,a,'rgba(40,27,29,'+(.16+.43*next())+')')
     }
    }
   }
   // Shallow pleats break the single flat glow of a backlit curtain.
   if(k===2||k===6){
    for(let i=-1;i<(k===2?9:17);i++){rect(0,i*11,w,6,'#2a2426a6');rect(0,i*11+5,w,1.3,'#ffefd5a1')}
    rect(40,0,2,h*.8,linseed);rect(145,0,2,h*.8,linseed)
   }else{
    for(let i=0;i<w;i+=2){
     const fold=Math.sin(i*.327+Math.sin(i*.14)+k);
     const side=k===5?1:(i<k*2+18||i>153-k*3?1:.22);
     c.fillStyle='rgba(48,32,29,'+((.48+.38*fold)*side)+')';
     c.beginPath();c.moveTo(i,0);c.lineTo(i+3,0);c.lineTo(i+3+(i-w*.5)*.156,h);c.lineTo(i+(i-w*.5)*.156,h);c.fill()
    }
   }
   if(k===0||k===3){
    // A kettle and its high looped handle on the sill.
    c.strokeStyle=shade;c.lineWidth=6;c.beginPath();c.arc(124,166,21,0,Math.PI,true);c.stroke();
    disc(124,181,25,21,shade);rect(116,157,16,6,shade);
    c.beginPath();c.moveTo(106,190);c.lineTo(86,163);c.lineTo(91,161);c.lineTo(112,173);c.fillStyle=shade;c.fill();
    rect(57,183,16,20,linseed);rect(0,199,w,25,shade)
   }
   if(k===1||k===5){
    const x=k===1?117:69;
    rect(x-16,181,32,25,shade);
    for(let j=0;j<17;j++){
     let a=(j-8)*.191;
     disc(x+Math.sin(a)*16,181-Math.cos(a)*23,3+next()*5,17+next()*19,'#302f29',a)
    }
   }
   if(k===4){
    rect(0,182,w,42,shade);
    for(let i=0;i<6;i++){
     let x=24+next()*112;disc(x,163,8,18,linseed);rect(x-4,137,8,22,linseed)
    }
   }
   rect(0,202,w,22,'#47382ca3');
   for(let i=0;i<5;i++){
    const a=3.2+i*2.1;
    c.strokeStyle='rgba(18,20,22,'+(.47-i*.064)+')';c.lineWidth=a+1;c.strokeRect(0,0,w,h)
   }
   for(let i=0;i<280;i++)rect(next()*w,next()*h,1.2,next()*11,'#170d081c')
  });
  rooms.push(map)
 }
 return rooms
}
function postStudio(post,annex,pack,glowMap){
 // Roof wiring and eaves hang clear of the lettering and the antenna signal.
 const trim=group(post),wire=0x302c26,metal=0x565a58,stain=0x583c29;
 for(const x of [-3.18,3.16]){
  cyl(trim,x,-1.95,.749,.059,5.5,metal,.06,10);
  for(let j=0;j<7;j++)cyl(trim,x,.467-j*.769,.748,.081,.059,stain,.081,10);
  rod(trim,[x,.766,.749],[x,.819,.37],.068,metal,10)
 }
 for(let i=0;i<3;i++){
  tube(trim,[[-3.15,.726,.711],[-2.4,.61-i*.065,.716],[-2.17,.68-i*.06,.734],[-1.42,.611-.051*i,.4],[-1.09,.748,.32]],.011,wire,24);
  tube(trim,[[3.14,.66,.733],[4.73,-.31+.151*i,.91],[5.98,-.61+.24*i,.79],[7.19,-.55+i*.12,.34],[8.98,-1.2,-.35]],.012,wire,32)
 }
 for(let j=0;j<3;j++){
  let x=2.036*(j-1);
  rod(trim,[x,.1,.31],[x,.16,1.1],.034,metal,8);
  rod(trim,[x,.13,.616],[x,.012,1.09],.017,wire,8);
  cyl(trim,x,.111,1.092,.071,.136,wire,.071,9);
  cyl(trim,x,.041,1.092,.162,.059,metal,.081,12)
 }
 // One end of the cable descends to an old insulator tree by the retaining wall.
 const postPole=group(post,8.98,-1.2,-.35);
 cyl(postPole,0,-2.72,0,.112,5.94,metal,.08,12);
 box(postPole,0,-.107,0,.107,.087,1.732,wire);
 box(postPole,0,-.615,0,.106,.079,1.572,metal);
 for(const z of [-.741,0,.741]){
  cyl(postPole,0,.002,z,.051,.25,stain,.051,8);
  for(let k=0;k<3;k++)cyl(postPole,0,.036+.043*k,z,.081,.029,metal,.069,8)
 }
 for(const z of [-.72,.72]){
  rod(postPole,[0,-.737,0],[0,-.147,z],.026,wire,8);
  tube(postPole,[[0,.154,z],[1.26,-.233,z],[3.2,-.63,z*1.24],[5.2,-1.75,z*1.56],[6.34,-6,z]],.018,wire,22)
 }
 pack(postPole);
 // Vertical rain stains, a mailbox and a folded weather hood.
 box(trim,0,-.012,.517,6.19,.057,.517,stain);
 box(trim,0,-.77,.602,6.06,.047,.405,metal);
 box(trim,2.37,.46,-1.72,1.24,.78,.92,metal);
 box(trim,2.37,.86,-1.72,1.32,.07,1.02,wire);
 for(let k=0;k<6;k++)box(trim,2.36,.29+k*.083,-1.25,.88,.031,.04,wire);
 for(const x of [-1.9,1.899]){
  cyl(trim,x,.261,-3.2,.291,.39,wire,.291,12);cyl(trim,x,.53,-3.2,.11,.28,metal,.107,10)
 }
 pack(trim);
 const bulbs=[],shines=[];
 for(const x of [-2.036,0,2.036]){
  const bulb=basic(0xffd390);bulbs.push(bulb);
  ball(post,x,.015,1.092,.119,.034,.119,bulb,10);
  const m=new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,color:0xffb971,blending:T.AdditiveBlending});
  const halo=new T.Sprite(m);halo.position.set(x,.019,1.192);halo.scale.set(1.49,.91,1);post.add(halo);shines.push(m)
 }
 // Corrugated aerial and a cable running up the face of the tenement.
 const wall=group(annex);
 for(let i=0;i<3;i++){
  tube(wall,[[4.159,.56,.335],[4.225,-.52,.618],[4.269+i*.033,-3.15,.731],[4.361+i*.057,-5.57,.68],[4.22,-6.83,.579]],.021,wire,23);
  tube(wall,[[4.22,-6.77,.583],[4.72,-7.332,.742],[5.77,-7.851,.948],[7.11,-7.603,2.13],[7.92,-6.48,3.31]],.019,wire,22)
 }
 for(let j=0;j<3;j++)box(wall,4.143,-2.16*j-1.706,.693,.391,.425,.22,metal);
 pack(wall);
 return (power,pulse,sign)=>{
  const glow=.21+pulse*.047+.79*T.MathUtils.smoothstep(power,1.15,1.47);
  sign.emissive.setRGB(.37*glow,.346*glow,.29*glow);
  for(let i=0;i<3;i++){
   const a=glow*(i===1?.73:1.);
   bulbs[i].color.setRGB(1.56*a,1.31*a,.83*a);shines[i].opacity=.48*a
  }
 }
}