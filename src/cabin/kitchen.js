// Passenger side. Local +Z faces into the room.
 const kitch=right;
 let pantryLook='';
 // One view across several cupboards. We compare the actual totals and
 // placement preferences, so only a change can rebuild the display plan.
 const shelfStock=(()=>{
  let last=null;
  return ()=>{
   const {food,water,green}=S.bag,b=S.bins;
   const winter=rigHas(activeRig(),'winterroom');
   const serving=bayDrawer.serving;
   if(!last||food!==last.food||water!==last.water||green!==last.green||b!==last.b||winter!==last.winter||serving!==last.serving){
    const map=rvModsMod.provisions.arrange(S.bag,b,winter,serving);
    last={food,water,green,b,winter,serving,map}
   }
   return last.map
  }
 })();
 // Leave a full-depth bay beneath the sink for the sliding bottle rack.
 // Keep the original wood sample sequence for the rest of the cabin.
 const caseSeed=seed;
 // The plinth under the oven is a separate full-width larder.
 grainBox(kitch,-2.15675,.471,.367,1.3345,.506,.678,dark,.012);
 grainBox(kitch,.17625,.369,.367,.6635,.71,.678,dark,.012);
 box(kitch,-2.15675,.111,.053,1.334,.21,.024,ebony);
 for(const side of [-1,1])box(kitch,-2.15675+side*.652,.111,.367,.028,.206,.645,dark,.004);
 grainBox(kitch,-.8225,.056,.367,1.334,.084,.678,dark,.006);
 grainBox(kitch,-.8225,.662,.367,1.334,.124,.678,dark,.006);
 box(kitch,-.8225,.348,.053,1.334,.504,.024,ebony);
 seed=caseSeed;rng();rng();
 for(let j=0;j<5;j++){
  let x=-2.49+j*.667;
  for(let k=0;k<3;k++){
   if(j<2){
    if(!k){rng();rng();continue}
    const y=.353+(k-1)*.303;
    grainBox(kitch,x,y,.718,.656,.294,.048,j===0?dark:wood,.005);
    box(kitch,x,y+.085,.761,.187,.017,.046,brass,.006);continue
   }
   if((j===2||j===3)&&k<2){rng();rng();continue}
   grainBox(kitch,x,.223+k*.247,.718,.656,.238,.048,j===0?dark:wood,.005);
   box(kitch,x,.298+k*.247,.774,.187,.017,.015,brass,.006);
   for(let s of [-1,1])box(kitch,x+s*.073,.298+k*.247,.756,.014,.014,.032,bronze,.004)
  }
 }
 // A cut stone worktop and a continuous, formed basin with a radiused inner wall.
 const quartzMap=canvasMap(1024,512,(c,w,h)=>{
  c.fillStyle='#b2a899';c.fillRect(0,0,w,h);
  for(let i=0;i<28;i++){
   const dy=millRand()*772-110,dx=millRand()*1000,d=millRand()-.5;
   const pts=Array.from({length:174},(_,n)=>{const x=-34+n*6.5;
    return [x,dy+d*x+13*Math.cos(x*.017+dx)+4*Math.sin(.083*x+3*dx)+millRand()*4]
   });
   strokePath(c,pts,'#655d511a',2+millRand()*9);
   strokePath(c,pts,'#e9dacd3d',.45+millRand()*.76)
  }
  for(let i=0;i<81822;i++){c.fillStyle=i%3?'#32292121':'#ffffff5a';c.fillRect(millRand()*w,millRand()*h,millRand()*2.2,.82+millRand())}
 });
 quartzMap.wrapS=quartzMap.wrapT=T.MirroredRepeatWrapping;
 const quartz=new T.MeshStandardMaterial({map:quartzMap,bumpMap:grain,bumpScale:.00013,roughness:.334,metalness:.059});
 const counterShape=rectPath(0,0,3.32,.794,.024);
 counterShape.holes.push(rectPath(-.082,-.033,.653,.409,.056));
 const slab=new T.ExtrudeGeometry(counterShape,{depth:.063,curveSegments:12,bevelThickness:.005,bevelSize:.005,bevelSegments:3});
 const qs=slab.attributes.uv;
 for(let i=0;i<qs.count;i++)qs.setXY(i,qs.getX(i)*.534,qs.getY(i)*1.06);
 mesh(kitch,slab,quartz,-1.158,.867,.4,-Q);
 grainBox(kitch,-1.158,.966,.028,3.332,.072,.079,dark,.004);
 box(kitch,-1.16,.846,.716,3.31,.036,.051,ebony);
 box(kitch,-1.16,.862,.781,3.301,.007,.015,bronze,.003);
 const basin=group(kitch,-1.24,0,.433);
 const profiles=[
   [.744,.46,.071,.9354],[.73,.449,.067,.941],[.657,.408,.063,.941],[.631,.389,.061,.936],[.619,.374,.059,.924],
   [.608,.361,.059,.906],[.585,.338,.06,.801],[.568,.321,.059,.78],[.535,.29,.064,.764],[.49,.238,.072,.755],
   [.118,.118,.058,.753],[.111,.111,.055,.748]
 ];
 const rings=profiles.map(([w,h,r])=>rectPath(0,0,w,h,r).getSpacedPoints(120));
 const basinGeo=new T.PlaneGeometry(1,1,120,profiles.length-1),bp=basinGeo.attributes.position;
 for(let j=0;j<profiles.length;j++)for(let i=0;i<=120;i++){
  const l=rings[j][i];
  bp.setXYZ(j*121+i,l.x,profiles[j][3],l.y)
 }
 basinGeo.computeVertexNormals();
 const brushed=new T.MeshStandardMaterial({color:0x94918c,metalness:.658,roughness:.34,side:T.DoubleSide,bumpMap:grain,bumpScale:.00016});
 mesh(basin,basinGeo,brushed,0,0,0);
 cyl(basin,0,.749,0,.056,.004,ebony);
 cyl(basin,0,.751,0,.046,.003,nickel);
 goldBand(basin,0,.754,0,.046,.0027,nickel);
 for(let i=0;i<12;i++)cyl(basin,.033*Math.sin(tau*i/12),.753, .033*Math.cos(tau*i/12),.004,.002,rubber,.004,10);
 cyl(basin,0,.755,0,.013,.01,iron);
 for(let i=0;i<7;i++){
  const x=-.279+.021*i;
  rod(basin,[x,.952,-.225],[x,.952,.225],.0059,nickel,12)
 }
 for(let z of [-.213,.213])box(basin,-.215,.949,z,.165,.015,.023,ebony,.006);
 // Induction rings under a smoked glass face, with brass-edged controls.
 box(kitch,-2.247,.941,.431,.797,.015,.557,mat(0x202221,{roughness:.264,metalness:.24}),.007);
 roundSeam(kitch,-2.247,.9485,.431,.782,.541,.025,bronze,.00104,-Q);
 for(let j of [-2.46,-2.058])for(let r of [.161,.153,.081])goldBand(kitch,j,.949,.397,r,.0014,nickel);
 const stoveFace=surface(kitch,-2.272,.95,.645,.521,.062,new T.MeshStandardMaterial({map:canvasMap(1024,132,(c,w,h)=>{
  c.fillStyle='#222423';c.fillRect(0,0,w,h);c.fillStyle='#c4b59e';c.textAlign='center';
  c.font='bold 36px monospace';c.fillText('−',86,83);c.fillText('+',420,83);c.fillText('−',595,83);c.fillText('+',932,83);
  for(let j of [157,665])for(let i=0;i<11;i++)c.fillRect(j+i*17,55,9,20);
  c.beginPath();c.arc(509,65,20,-1.25,4.46);c.lineWidth=3;c.strokeStyle='#c4b59e';c.stroke();c.fillRect(507,37,4,22)
 }),roughness:.29}),0,-Q);
 const kettle=group(kitch,-2.425,.949,.397,.192);
 lathe(kettle,0,0,0,[[0,0],[.106,0],[.114,.003],[.115,.012],[.124,.022],[.13,.041],[.132,.084],[.123,.122],[.102,.155],[.081,.167],[.081,.174],[.071,.177],[0,.179]],enamel,56);
 goldBand(kettle,0,.013,0,.116,.003,nickel);goldBand(kettle,0,.17,0,.081,.003,brass);
 lathe(kettle,0,.174,0,[[0,0],[.079,0],[.078,.009],[.061,.013],[.05,.017],[.018,.02],[0,.02]],iron,48);
 cyl(kettle,0,.201,0,.017,.021,brass,.026);
 cyl(kettle,0,.214,0,.027,.011,ebony,.023);
 const beak=group(kettle,.118,.061,0);beak.rotation.z=-.514;
 lathe(beak,0,0,0,[[.043,.001],[.034,.051],[.021,.14],[.024,.166],[.024,.171],[.017,.171],[.018,.142],[.021,.061]],nickel,35);
 cyl(beak,0,.151,0,.019,.013,ebony);
 goldBand(beak,0,.168,0,.024,.0018,brass);
 for(let s of [-1,1]){
  tube(kettle,[[0,.144,s*.098],[0,.228,s*.13],[0,.294,s*.108],[0,.303,s*.076]],.0085,nickel,27);
  cyl(kettle,0,.132,s*.112,.023,.017,brass,.023,19,Q);
  cyl(kettle,0,.132,s*.124,.01,.006,iron,.01,12,Q);
  cyl(kettle,0,.301,s*.08,.017,.016,inlay,.017,20,Q)
 }
 cyl(kettle,0,.303,0,.019,.154,ebony,.019,24,Q);
 goldBand(kettle,0,.031,0,.128,.0015);
 const tapBody=group(kitch,-1.2,.937,.167);
 tube(tapBody,[[0,.026,0],[0,.249,0],[0,.323,.014],[0,.379,.078],[0,.376,.154],[0,.332,.203],[0,.274,.203]],.015,nickel,49);
 cyl(tapBody,0,.012,0,.047,.024,brass,.039);
 cyl(tapBody,0,.089,0,.031,.157,nickel,.028);
 cyl(tapBody,0,.137,0,.032,.059,iron,.029);
 cyl(tapBody,0,.281,.203,.022,.064,iron,.02);
 goldBand(tapBody,0,.262,.203,.022,.0018);
 goldBand(tapBody,0,.304,.203,.021,.0018);
 goldBand(tapBody,0,.169,0,.028,.0024);
 cyl(tapBody,0,.249,.203,.018,.009,nickel);
 rod(tapBody,[.019,.12,0],[.079,.152,0],.009,nickel);
 cyl(tapBody,.083,.168,0,.008,.084,enamel,.008,19);
 pot(kitch,-.656,.941,.199,.832);
 for(let j=0;j<3;j++)tin(kitch,-.505+j*.145,.937,.506,.188,.061,[0x64624d,0x756556,0x524439][j]);
 const bayWidth=3.313/5,binX=-1.179-bayWidth;
 bank(kitch,-1.179-2*bayWidth,1.81,.208,bayWidth,.538,.411,1,wood);
 bank(kitch,-1.179+bayWidth,1.81,.208,3*bayWidth,.538,.411,3,wood);
 // A shallow two-leaf pantry. The doors stop short of the aisle even when fully open.
 const dryShelf=group(kitch,binX,1.81,0),dryStock=[],pantryLeaves=[];
 grainBox(dryShelf,0,.269,.072,bayWidth,.538,.041,dark,.006);
 for(let side of [-1,1]){
   grainBox(dryShelf,side*.321,.269,.236,.021,.538,.344,oak,.004,1);
   const hinge=group(decor,-binX-side*.323,1.81,1.382,pi);
   grainBox(hinge,-side*.16,.269,0,.319,.53,.032,wood,.007,1,.79,2);
   rim(hinge,-side*.16,.27,.016,.283,.494,.013,.002,.0016,bronze);
   box(hinge,-side*.275,.102,.033,.017,.123,.022,brass,.006);
   for(let y of [.059,.143])cyl(hinge,-side*.275,y,.019,.01,.019,bronze,.01,16,Q);
   for(let y of [.057,.482])cyl(hinge,0,y,0,.008,.063,bronze);
   pantryLeaves.push({hinge,side})
 }
 for(let h of [.012,.264,.526]){
   grainBox(dryShelf,0,h,.244,.626,.021,.318,oak,.004);
   box(dryShelf,0,h-.007,.37,.591,.005,.016,strip);
   if(h>.51)continue;
   rod(dryShelf,[-.314,h+.069,.389],[.314,h+.069,.389],.004,brass);
   for(let j=0;j<5;j++){
     let x=(j-2)*.118;
     const parcel=group(dryShelf);
     if(h<.1){
       let body=group(parcel,x,h+.011,.292,.1*Math.sin(j*5));
       grainBox(body,0,.09,0,.097,.18,.111,[taupe,pale,leather][j%3],.011,1,.19);
       grainBox(body,0,.186,0,.103,.016,.046,dark,.005);
       surface(body,0,.094,.056,.083,.058,label(['RICE','OATS','RYE','OATS','RICE'][j],'#dbc8a8','#514032','MILL   /   07'))
     }else tin(parcel,x,h+.012,.295,.148+.017*Math.cos(4*j),.052,[0x82714b,0x6d4833,0x5e6448][j%3],brass);
     decor.attach(parcel);dryStock.push(parcel)
   }
 }
 surface(dryShelf,0,.262,.404,.163,.02,new T.MeshStandardMaterial({map:inkMap(516,70,'#806143','#f4dbac','R E S E R V E'),roughness:.62}));
 box(kitch,-1.186,1.803,.408,3.223,.015,.02,strip);
 const counterLamp=lamp(kitch,-.44,1.655,.456,.565,1.71);
 lamp(kitch,-2.22,1.655,.456,.565,1.71);
 const brewer=group(kitch,.182,.939,.38);
 box(brewer,0,.253,-.089,.394,.488,.213,iron,.024);
 box(brewer,0,.39,0,.401,.181,.377,enamel,.027);
 box(brewer,0,.423,.182,.36,.103,.024,iron,.01);
 for(let j of [-1,1]){
  cyl(brewer,j*.125,.429,.206,.027,.018,brass,.027,32,Q);
  cyl(brewer,j*.125,.429,.218,.022,.009,enamel,.023,30,Q);
  cyl(brewer,j*.125,.43,.224,.012,.006,ebony,.012,26,Q);
  for(let k=0;k<8;k++){
   const a=(k-3.5)*.602;box(brewer,j*.125+.035*Math.sin(a),.429+.035*Math.cos(a),.195,.002,.005,.002,clay).rotation.z=-a
  }
  box(brewer,j*.125,.444,.226,.002,.008,.002,ivory);
  box(brewer,j*.149,.365,.015,.012,.292,.016,bronze,.005)
 }
 const bar=canvasMap(456,188,(c,w,h)=>{
  c.fillStyle='#141b18';c.fillRect(0,0,w,h);c.font='bold 68px Georgia';c.fillStyle='#e9ca96';c.textAlign='center';c.fillText('93°',228,96);
  c.font='bold 31px monospace';c.fillText('E S P R E S S O',228,148)
 });
 face(brewer,0,.43,.195,.137,.059,.006,basic(0xd6c6aa,{map:bar}));
 rim(brewer,0,.43,.196,.143,.065,.008,.002,.003,bronze);
 cyl(brewer,0,.534,-.054,.099,.105,0x39231a,.11);
 for(let i=0;i<90;i++){
  const a=i*2.4,p=millRand(),r=i<52?.101+millRand()*.004:Math.sqrt(p)*.096;
  ball(brewer,r*Math.cos(a),i<52?.513+millRand()*.06:.577+.018*millRand(),-.054+r*Math.sin(a),.011,.006,.008,i%2===0?0x492d20:0x40281a,9).rotation.set(a+1,p*tau,a)
 }
 const hopper=cyl(brewer,0,.538,-.054,.113,.117,mat(0xa8b0a5,{roughness:.111,metalness:.39,transparent:true,opacity:.114,depthWrite:false}),.119,46);
 cyl(brewer,0,.603,-.054,.12,.016,enamel,.118);
 goldBand(brewer,0,.596,-.054,.12,.002,bronze);
 box(brewer,0,.021,.03,.394,.044,.435,iron,.014);
 // The ribbed plate and cup move on the same short slide.
 const coffeeSlide=new T.Group();
 box(coffeeSlide,0,.044,.117,.351,.003,.212,ebony,.001);
 for(let i=0;i<25;i++)box(coffeeSlide,(i-12)*.0136,.046,.117,.005,.003,.211,nickel,.001);
 box(coffeeSlide,0,.037,.218,.35,.019,.014,bronze,.004);
 for(const x of [-.132,.132])box(coffeeSlide,x,.035,.12,.018,.02,.183,iron,.004);
 batch(coffeeSlide);decor.add(coffeeSlide);coffeeSlide.rotation.y=pi;
 coffeeSlide.position.set(-.182,.939,1.42);
 cyl(brewer,0,.291,.127,.061,.037,nickel);
 cyl(brewer,0,.262,.127,.052,.027,iron);
 goldBand(brewer,0,.266,.127,.053,.0026);
 cyl(brewer,0,.24,.127,.009,.034,bronze,.018);
 tube(brewer,[[.035,.273,.136],[.078,.273,.184],[.097,.272,.208],[.19,.267,.327]],.013,nickel,14);
 rod(brewer,[.096,.273,.208],[.19,.267,.327],.019,ebony);
 tube(brewer,[[-.149,.304,.124],[-.147,.216,.178],[-.118,.175,.212],[-.098,.106,.207]],.006,nickel,19);
 cyl(brewer,-.098,.105,.207,.008,.026,bronze);
 // A smaller milk nozzle sits just beside the central outlet.
 cyl(brewer,.026,.238,.127,.006,.038,nickel);
 cyl(brewer,.026,.22,.127,.0064,.005,brass);
 cyl(brewer,.026,.217,.127,.004,.001,rubber);
 action('refill','使用咖啡机',-.184,1.23,1.321,.303,2.45);
 // Large galley refrigerator with real swinging door and shelves
 const fx=1.295;
 box(kitch,fx,1.145,.287,1.258,2.242,.535,ebony,.027);
 grainBox(kitch,fx,2.122,.65,1.207,.406,.123,wood,.012);
 grainBox(kitch,fx,.322,.648,1.2,.51,.136,paint,.026);
 box(kitch,fx,.486,.723,.731,.021,.038,brass,.005);
 box(kitch,fx,1.235,.57,1.16,1.288,.033,clay);
 for(let x of [fx-.589,fx+.589])box(kitch,x,1.239,.652,.023,1.301,.208,ivory);
 for(let x of [fx-.614,fx+.614])box(kitch,x,1.236,.649,.026,1.34,.214,iron,.006);
 for(let y of [.61,1.876])box(kitch,fx,y,.65,1.205,.031,.207,ivory,.004);
 const coldStore={food:[],water:[],green:[]};
 function freshVeg(g,x,y,z,n){
   const head=group(g,x,y,z,.8*n);
   if(n%3===1){
     head.rotation.y=.064*n-.18;
     grainBox(head,0,.009,0,.112,.016,.113,oak,.004,0,.19);
     for(let s of [-1,1]){
       grainBox(head,s*.055,.027,0,.006,.052,.112,oak,.003,0,.26);
       grainBox(head,0,.027,s*.054,.108,.052,.007,wood,.003,0,.25)
     }
     for(let j=0;j<5;j++){
       const tomato=group(head,j===4?0:j%2?.026:-.026,j===4?.078:.039,j===4?0:j<2?-.026:.026,.39*j);
       tomato.rotation.z=.22*Math.sin(4.2*j);
       ball(tomato,0,0,0,.026,.024,.026,j%2?0xb35131:0x973729,15);
       for(let i=0;i<5;i++){
         const leaf=group(tomato,0,.023,0,i*tau/5);
         ball(leaf,0,-.001,.005,.002,.0016,.007,0x4b542c,9).rotation.x=.39
       }
     }
     return
   }
   const leafPalette=n%3?[0x52643a,0x73844a,0x9e9c5c]:[0x465630,0x536c38,0x718648];
   for(let i=0;i<12;i++){
     const a=2.4*i,r=.041-.0025*i,leaf=group(head,r*Math.sin(a),.02+.006*i,r*Math.cos(a),a);
     leaf.rotation.x=.32-.026*i;
     ball(leaf,0,.044,.004,.026,.059,.012,leafPalette[Math.floor(i/4)],10);
     rod(leaf,[0,-.011,0],[0,.068,.017],.0015,0xa6ac7a,6)
   }
 }
 const fridgeLevels=[.651,.9,1.204,1.565];
 // Keep the original 8 produce, 12 water and 12 food positions, with one
 // narrower row each for the bottles and tins. This also preserves RNG use.
 for(const j of [0,1,3]){
  const y=fridgeLevels[j],count=j?12:8,kind=j===0?'green':j===1?'water':'food';
  box(kitch,fx,y,.671,1.155,.012,.169,nickel);
  for(let s of [-1,1]){
   box(kitch,fx+s*.571,y+.032,.749,.011,.074,.012,enamel,.003)
  }
  rod(kitch,[fx-.576,y+.071,.754],[fx+.576,y+.071,.754],.004,bronze);
  for(let n=0;n<count;n++){
   const x=fx+(n-(count-1)*.5)*1.12/count;
   const unit=group(kitch),a=rng();
   if(kind==='green')freshVeg(unit,x,y+.007,.671,n);
   else if(kind==='water')bottle(unit,x,y+.007,.674,.194+a*.087,.039,[0x272d20,0x633e22,0x795841,0x83806b][n%4],6);
   // Low tins under the meal shelf can clear the rail on the way to the stew board.
   else tin(unit,x,y+.007,.676,n>=8?.114+a*.011:.131+a*.072,.041,[0xb18057,0x756349,0x606b53][n%3],nickel,n%2);
   const parcel=group(decor);parcel.attach(unit);batch(parcel);parcel.visible=false;coldStore[kind].push(parcel);
   if(kind!=='green'){
    const origin=kitch.localToWorld(V(x,y+.007,kind==='food'?.676:.674));
    parcel.userData.ingredient={origin,rank:n*5%count,box:new T.Box3().setFromObject(parcel)}
   }
  }
  nameplate(kitch,fx,y,.758,.172,.022,inkMap(398,61,'#2e3934','#eddfbf',j===0?'蔬 果':j===1?'净 水':'食 材'));
 }
 // The shelf is an independent batch so closing the refrigerator culls
 // the entire insert. Only the six physical drinks can move between rooms.
 const drinkShelf=(()=>{
  const rack=new T.Group(),stride=.186,xs=drinkMod.drinks.map((d,i)=>(i-2.5)*stride);
  const felt=new T.MeshStandardMaterial({color:0x37463d,roughness:.86,bumpMap:grain,bumpScale:.00027});
  const frost=basic(0xc9dfdf);
  box(rack,0,0,0,1.154,.012,.17,nickel,.003);
  box(rack,0,.008,0,1.14,.005,.157,enamel,.002);
  box(rack,0,.18,-.081,1.146,.355,.008,ivory,.004);
  box(rack,0,.35,0,1.137,.01,.16,nickel,.003);
  box(rack,0,.346,.069,1.093,.008,.018,frost,.003);
  for(const x of xs){
   for(let k=-3;k<=3;k++)box(rack,x+k*.015,.305,-.076,.005,.043,.003,bronze,.0014);
   cyl(rack,x,.012,0,.063,.004,felt,.063,42);
   goldBand(rack,x,.014,0,.06,.00094,brass);
  }
  for(let n=-3;n<=3;n++){
   const x=n*stride;
   box(rack,x,.015,0,.005,.011,.142,bronze,.002);
   cyl(rack,x,.018,.075,.0035,.018,brass,.0035,14);
   cyl(rack,x,.012,.075,.006,.006,bronze,.006,14)
  }
  rod(rack,[-.566,.026,.075],[.566,.026,.075],.0028,brass);
  // A single glass strip and one texture upload for all six temperature tags.
  const labels=canvasMap(1536,56,()=>{});
  box(rack,0,-.012,.084,1.137,.048,.012,brass,.004);
  face(rack,0,-.012,.0902,1.116,.041,.003,basic(0xffffff,{map:labels}));
  batch(rack);
  rack.position.set(-fx,fridgeLevels[2],1.128);rack.rotation.y=pi;
  decor.add(rack);rack.visible=false;
  const slots=xs.map(x=>rack.localToWorld(V(x,.014,0)).toArray());
  const prior=xs.map(()=>null);
  let lastPower;
  function update(temperatures,powered){
   rack.visible=open>.002;
   if(!rack.visible||lastPower===powered&&prior.every((v,i)=>v===temperatures[i]))return;
   lastPower=powered;
   frost.color.setHex(powered?0xd4e8ec:0x85847e);
   const c=labels.image.getContext('2d');
   c.fillStyle='#26332e';c.fillRect(0,0,1536,56);
   c.textBaseline='middle';
   for(let i=0;i<6;i++){
    const t=prior[i]=temperatures[i],x=i*256;
    c.fillStyle='#897952';c.fillRect(x,6,2,44);
    c.textAlign='left';c.font='600 30px SimSun, serif';
    c.fillStyle=t===null?'#b8b8a6':'#eee5cf';
    c.fillText(drinkMod.drinks[i].label,x+22,29);
    c.textAlign='right';c.font='600 31px Georgia, SimSun, serif';
    c.fillStyle=t===null?'#b8b8a6':powered?'#bfe1e0':'#e2b17f';
    c.fillText(t===null?'空位':t+'°C',x+234,29)
   }
   labels.needsUpdate=true
  }
  return {slots,update}
 })();
 animators.push(()=>{
  const portions=shelfStock().cold;
  for(const k of rvModsMod.provisions.foods){
    const shelf=coldStore[k];
    for(let i=0;i<shelf.length;i++)shelf[i].visible=open>.002&&((i*5)%shelf.length)<portions[k]
  }
 });
 const door=group(decor,-(fx+.618),1.231,1.008,pi);
 box(door,-.618,0,0,1.219,1.311,.073,paint,.029,3);
 box(door,-.614,0,-.034,1.142,1.25,.012,clay,.005);
 for(let j of [-.314,.314])box(door,-1.123,j,.065,.029,.027,.091,bronze,.005);
 cyl(door,-1.121,0,.114,.013,.682,brass,.013,24);
 surface(door,-.212,.483,.037,.241,.125,label('FROST','#303532','#c2b292','SERIES   /   07'));
 rim(door,-.618,0,.037,1.184,1.274,.028,.004,.002,bronze);
 for(let s of [-1,1]){
  cyl(door,-1.121,s*.316,.114,.021,.039,bronze,.021,24);
  goldBand(door,-1.121,s*.283,.114,.013,.0019,inlay)
 }
 const notePin=group(door,-.665,.192,.039);
 notePin.rotation.z=.058;
 const groceryMap=canvasMap(362,434,()=>{});
 let loggedFood=-1,loggedWater=-1,loggedGreen=-1;
 function groceryNote(){
  const {food,water,green}=S.bag;
  if(food===loggedFood&&water===loggedWater&&green===loggedGreen)return;
  loggedFood=food;loggedWater=water;loggedGreen=green;
  const c=groceryMap.image.getContext('2d');
  c.fillStyle='#ddd1b8';c.fillRect(0,0,362,434);c.fillStyle='#93543c';c.font='bold 34px Georgia';c.fillText('GALLEY  /  07',32,70);
  c.fillRect(32,84,296,2);
  [food,water,green].forEach((qty,i)=>{
   const y=142+i*82;
   c.fillStyle='#4d4337';c.font='bold 37px SimSun,serif';c.fillText(['食 材','净 水','鲜 蔬'][i],33,y);
   c.textAlign='right';c.font='bold 38px Georgia';c.fillText(qty,327,y,165);c.textAlign='left';
   const max=i===2?8:12;
   for(let j=0;j<max;j++){
    c.fillStyle=j<qty?'#59644e':'#c6b697';
    c.fillRect(33+297*j/max,y+12,297/max-4,9)
   }
  });
  c.fillStyle='#765038';c.font='28px KaiTi,SimSun,serif';c.fillText('全车库存 · 含底仓',33,396);
  groceryMap.needsUpdate=true
 }
 groceryNote();animators.push(groceryNote);
 nameplate(notePin,0,0,0,.237,.284,groceryMap,.003);
 cyl(notePin,.016,.136,.008,.018,.014,bronze,.017,32,Q);
 cyl(notePin,.016,.136,.017,.015,.004,enamel,.014,32,Q);
 const cold=new T.PointLight(0xffeccf,0,1.225,1.7);cold.position.set(-fx,1.346,.864);scene.add(cold);
 action('reserve','饮品储备抽屉',.8225,.347,1.055,.58,2.43);
 action('fridge','打开冰箱',-1.239,1.283,.941,.565,2.43);
 // Entry & coach command center
 const hatch=group(kitch,2.465,.017,.038);
 box(hatch,0,1.11,0,.965,2.22,.097,iron,.045);
 rim(hatch,0,1.13,.059,.91,2.16,.092,.026,.016,bronze);
 grainBox(hatch,0,1.109,.051,.838,2.01,.058,wood,.02,1);
 face(hatch,0,1.378,.083,.593,.618,.042,ebony);
 surface(hatch,0,1.383,.086,.51,.53,label('K   07','#303a37','#d7c7a2','PASS   /   MOUNTAIN   ROUTE'));
 box(hatch,-.308,.85,.112,.081,.245,.061,ebony,.019);
 box(hatch,-.202,.864,.159,.262,.04,.055,brass,.019);
 for(let j=0;j<6;j++)box(hatch,0,.307+j*.045,.096,.483,.012,.029,iron);
 action('entry','路线与回收',-2.45,1.355,1.66,.365,2.39);
