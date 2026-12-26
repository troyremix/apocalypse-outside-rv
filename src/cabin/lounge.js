// Window sofa & library
 const bench=group(decor,1.932,0,-1.336);
 grainBox(bench,0,.205,0,1.936,.337,.853,wood,.028);
 for(let x of [-.47,.47]){
  grainBox(bench,x,.21,.42,.907,.255,.042,dark,.007);
  box(bench,x,.239,.45,.12,.025,.021,brass,.006);
  grainBox(bench,x,.45,.023,.93,.186,.85,taupe,.082,0,.42,5);
  // Welt the seat along the rounded front, just proud of the linen.
  for(const y of [.419,.481]){
   const edge=[];
   for(const s of [-1,1])for(let i=0;i<=8;i++){
    if(s===1&&i===0)for(let j=1;j<12;j++)edge.push([x-.383+.766*j/12,y,.447]);
    const a=(s<0?8-i:i)*Q/8;
    edge.push([x+s*(.383+.081*Math.sin(a)),y,.366+.081*Math.cos(a)])
   }
   tube(bench,edge,.0035,stitch,48)
  }
  pillow(bench,x,.704,-.301,.947,.445,.221,taupe,-.175,0,true);
 }
 for(let s of [-1,1])grainBox(bench,s*.908,.463,.015,.128,.505,.866,leather,.061,0,.65,4);
 pillow(bench,.574,.776,-.041,.466,.507,.239,sage,-.28,-.33).rotateZ(-.085);
 pillow(bench,.29,.699,.139,.448,.336,.173,pale,-.37,-.18).rotateZ(.106);
 pillow(bench,-.51,.712,-.091,.431,.363,.184,plaid,-.32,.225).rotateZ(-.124);
 blanket(bench,-.223,.539,.054,.657,.392,.345,plaid);
 curtains(left,2.568,1.55,.116,.305,1.54);
 action('sofa','靠在沙发上',1.85,.689,-.952,.536,2.46);
 const bookcase=group(A,-2.376,0,-1.596);
 bank(bookcase,0,.107,0,1.093,.738,.387,2);
 for(let x of [-.539,.539])grainBox(bookcase,x,1.17,0,.051,2.328,.418,wood,.005,1);
 grainBox(bookcase,0,1.59,-.14,1,.33*4,.056,dark,.004);
 for(let y of [.868,1.269,1.637,2.031,2.305]){
  grainBox(bookcase,0,y,0,1.089,.038,.429,wood,.006);
  box(bookcase,0,y-.02,.16,1.01,.01,.019,strip);
  rod(bookcase,[-.53,y+.087,.208],[.53,y+.087,.208],.006,brass);
  for(let s of [-1,1]){
   cyl(bookcase,s*.493,y+.087,.208,.012,.035,bronze,.012,18,0,Q);
   box(bookcase,s*.477,y+.041,.206,.008,.087,.01,bronze,.003)
  }
 }
 // Keep the leaves off the LED diffuser, the spines and the cabinet side.
 const atlasRow=group(bookcase,-.46,1.288,.056);atlasRow.scale.x=.93;
 books(atlasRow,0,0,0,12);pot(bookcase,.359,1.288,.035,.598);
 for(let j=0;j<6;j++)tin(bookcase,-.409+j*.159,1.658,.052,.197+rng()*.09,.067,[0x74634d,0x465149,0x784734][j%3]);
 for(let j=0;j<2;j++){
  const x=-.251+.5*j;
  grainBox(bookcase,x,2.148,.03,.47,.184,.317,taupe,.012,0,.32);
  grainBox(bookcase,x,2.228,.03,.479,.031,.327,sage,.007,0,.27);
  box(bookcase,x,2.168,.193,.139,.05,.013,bronze,.004);
  nameplate(bookcase,x,2.168,.201,.124,.041,inkMap(396,134,'#cabda1','#3f3427',j?'ARCHIVE':'STATIONERY'));
 }
 const radio=group(bookcase,-.18,.89,.041);grainBox(radio,0,.144,0,.56,.295,.216,oak,.017);
 box(radio,0,.144,.106,.531,.254,.021,ebony,.009);
 for(let j=0;j<24;j++)box(radio,-.239+j*.011,.139,.12,.005,.222,.008,bronze);
 const tuner=canvasMap(692,213,(c,w,h)=>{
  c.fillStyle='#c7b28a';c.fillRect(0,0,w,h);c.font='bold 31px Georgia';c.fillStyle='#332c23';c.fillText('FM',21,53);
  for(let j=0;j<=48;j++){
   const x=100+11.58*j;c.fillRect(x,78,2,j%4?13:26);c.fillRect(x,153,2,j%4?13:26);
   if(j%8===0){c.fillText(86+j/2,x-11,64);c.fillText(50+j*2,x-11,138)}
  }
  c.fillText('AM',21,138);c.fillStyle='#8c3424';c.fillRect(136,15,5,182)
 });
 face(radio,.135,.207,.123,.216,.071,.009,basic(0xd3a86d,{map:tuner}));
 rim(radio,.135,.207,.122,.226,.079,.011,.005,.004,bronze);
 for(let j of [.073,.198]){
  cyl(radio,j,.096,.135,.039,.035,brass,.038,32,Q);
  cyl(radio,j,.096,.153,.031,.013,enamel,.029,29,Q);
  box(radio,j,.114,.159,.002,.012,.002,ivory)
 }
 // The five thin field manuals share the shelf with the service box.
 const guides=group(bookcase,.423,.887,.019);guides.scale.x=.231;
 books(guides,0,.001,.006,5,.93);action('sound','开关环境音',-2.54,1.046,-1.44,.27,2.46);
 const shelfSupply=lamp(A,-2.28,1.98,-1.38,.336,1.96);
 // Rear sleeping suite: bed sits flush against the left panoramic window,
 // opening a full walkable aisle on the right side with a shared bedside console.
 const bedShiftZ=-.77,bed=group(A,5.594,0,bedShiftZ,-Q);
 grainBox(bed,0,.34,1.153,1.971,.414,2.098,dark,.08,2,1.47,4);
 grainBox(bed,0,.586,1.135,1.934,.248,2.08,pale,.105,0,.95,6);
 for(let j=-4;j<=4;j++){
  grainBox(bed,j*.215,.977,.113,.21,.962,.164,leather,.051,1,.51,3);
  roundSeam(bed,j*.215,.977,.194,.128,.861,.029,bronze,.0012)
 }
 for(let j=0;j<50;j++){
  const wz=(j-24.5)*.068;
  if(wz>.90&&wz<1.73){
   grainBox(rearDoorLocal,wz,1.911,.046,.043,.94,.06,dark,.009,1);
  }else{
   grainBox(bed,wz-bedShiftZ,1.911,.04,.043,.94,.06,dark,.009,1);
  }
 }
 batch(rearDoorCover);
 // Single generous nightstand on the open aisle side (s = +1).
 bank(bed,1.34,.16,.352,.62,.513,.632,1);
 grainBox(bed,1.34,.699,.362,.67,.058,.651,oak,.012);
 for(let j=0;j<3;j++){
  const pile=group(bed,1.49,.747+j*.035,.42,.089*j);
  box(pile,0,0,0,.248,.024,.153,0xb8ad94,.003);
  for(let sd of [-1,1])grainBox(pile,0,.014*sd,0,.263,.005,.162,[wood,taupe,leather][j],.002,0,.29);
  grainBox(pile,0,0,-.075,.265,.034,.019,[wood,taupe,leather][j],.006)
 }
 for(let s of [-1,1]){
  const x=s<0?-.80:1.286;
  rod(bed,[x,1.59,.125],[x,2.318,.125],.012,iron);
  rod(bed,[x,1.59,.125],[x,1.59,.352],.027,brass);
  lathe(bed,x,1.412,.367,[[.097,0],[.101,.009],[.094,.033],[.073,.151],[.067,.178],[.046,.196],[.013,.205],[0,.205]],enamel,44);
  goldBand(bed,x,1.441,.367,.094,.002,inlay);
  goldBand(bed,x,1.447,.367,.093,.002,inlay);
  cyl(bed,x,1.613,.367,.024,.038,bronze,.018);
  cyl(bed,x,1.572,.125,.024,.079,brass,.024);
  cyl(bed,x,1.561,.175,.014,.078,iron,.014,20,Q);
  ring(bed,x,1.421,.367,.097,.006,brass,Q);
  cyl(bed,x,1.413,.367,.093,.006,sheen);
  lamp(bed,x,1.319,.391,.697,1.49);
  pillow(bed,s*.46,.825,.42,.82,.42,.19,pale,-.95,-.02*s).rotateZ(-s*.018);
  pillow(bed,s*.33,.805,.65,.50,.30,.15,s===1?sage:taupe,-.82,-.05*s).rotateZ(s*.04);
 }
 const bedside=group(bed,1.15,.728,.412,-.22);
 const clockMap=canvasMap(512,512,()=>{});let displayedHour=-1;
 function setDial(){
   const min=S.sunRun?S.sunMin:S.hour*60;
   if(displayedHour===min)return;displayedHour=min;
   const ctx=clockMap.image.getContext('2d');
   ctx.save();ctx.translate(256,256);ctx.fillStyle='#dbcca8';ctx.fillRect(-256,-256,512,512);
   ctx.fillStyle='#35342e';ctx.textAlign='center';ctx.font='bold 49px Georgia';
   for(let i=0;i<60;i++){
    ctx.save();ctx.rotate(i*pi/30);ctx.fillRect(-2,-235,5,i%5===0?24:10);ctx.restore();
    if(i%5===0)ctx.fillText(i?i/5:12,171*Math.sin(i*pi/30),16-171*Math.cos(i*pi/30))
   }
   for(let [a,t,l] of [[min*pi/360,13,126],[min*pi/30,9,186]]){
    ctx.save();ctx.rotate(a);ctx.fillRect(-t/2,-l,t,l+33);ctx.restore()
   }
   ctx.restore();clockMap.needsUpdate=true
 }
 animators.push(setDial);setDial();
 for(let s of [-1,1])rod(bedside,[s*.039,.001,0],[s*.029,.048,0],.006,inlay);
 cyl(bedside,0,.082,0,.074,.061,enamel,.074,42,Q);
 ring(bedside,0,.082,.031,.071,.005,brass);
 face(bedside,0,.082,.032,.134,.134,.067,basic(0xc7b797,{map:clockMap}));
 cyl(bedside,0,.082,.037,.004,.006,bronze,.004,16,Q);
 cyl(bedside,0,.156,0,.009,.014,brass);
 const scent=group(bed,1.51,.728,.22);
 lathe(scent,0,0,0,[[0,.001],[.043,.001],[.048,.006],[.052,.046],[.045,.083],[.022,.104],[.019,.122],[0,.122]],mat(0x60412a,{roughness:.157,metalness:.13}),38);
 cyl(scent,0,.119,0,.024,.025,brass);
 cyl(scent,0,.132,0,.019,.004,ebony);
 for(let j=-3;j<=3;j++)rod(scent,[.0023*j,.118,0],[.024*j,.302+.022*Math.sin(j*3),.045*Math.cos(j*4)],.00155,j%2?inlay:clay,7);
 grainBox(bed,0,.726,1.14,1.94,.052,2.04,taupe,.048,0,.9,5);
 // Two separate falls on the stock bed; hidden cleanly once the winter quilt is installed.
 const stockBedCover=group(decor,5.594,0,bedShiftZ,-Q);
 blanket(stockBedCover,0,.765,.86,1.95,1.32,.42,pale);
 blanket(stockBedCover,-.045,.852,1.711,1.519,.551,.46,plaid,196);
 grainBox(bed,0,1.92,.126,1.383,.81,.079,ebony,.01);
 box(bed,0,1.92,.17,1.326,.759,.013,0xddd6c5);
 const landscape=canvasMap(1024,520,(c,w,h)=>{
  const im=forest.image;
  c.drawImage(im,im.width*.48,0,im.width*.44,im.height*.47,0,0,w,h);
  c.fillStyle='#be94614a';c.fillRect(0,0,w,h)
 });
 surface(bed,0,1.92,.179,1.211,.621,new T.MeshStandardMaterial({map:landscape,color:0xd7c4ae,roughness:.67}));
 rim(bed,0,1.92,.177,1.362,.794,.006,.004,.005,inlay);
 rim(bed,0,1.92,.178,1.218,.63,.004,.004,.002,bronze);
 nameplate(bed,0,1.578,.179,.171,.024,inkMap(588,88,'#d6cbb6','#655f58','A WINTER AT THE PASS'));
 action('bed','靠窗躺下',4.25,.84,-.77,.95,2.75);
