// Forward cockpit and double-stitched leather trim.
 const cockpit=front;
 const movingWipers=[],wiperBase=group(decor,-5.6,0,0,Q);
 grainBox(cockpit,0,.43,.393,3.445,.827,.795,seat,.089,0,.666,3);
 grainBox(cockpit,0,.834,.434,3.438,.145,.923,seat,.055,0,.471,3);
 box(cockpit,0,.854,.901,3.366,.028,.018,bronze,.005);
 for(let j of [-1,1]){
  let x=j*.804;
  const q=group(cockpit,x,0,1.641);
  cyl(q,0,.218,0,.269,.418,iron,.239);
  cyl(q,0,.063,0,.317,.095,ebony,.305);
  grainBox(q,0,.508,0,.662,.182,.673,seat,.087,0,.431,4);
  grainBox(q,0,.572,-.027,.542,.098,.545,leather,.046,0,.43,4);
  grainBox(q,0,.958,.299,.648,.911,.254,seat,.119,1,.421,5).rotation.x=.124;
  grainBox(q,0,.955,.203,.519,.751,.147,leather,.069,1,.466,4).rotation.x=.124;
  for(let i of [-1,1]){
   cyl(q,i*.121,1.447,.354,.014,.28,nickel);
   rod(q,[i*.326,.75,.24],[i*.326,.75,-.209],.028,bronze);
   grainBox(q,i*.34,.779,.03,.097,.092,.585,seat,.04,2,.363,4);
  }
  grainBox(q,0,1.535,.359,.432,.272,.208,seat,.089,0,.43,4);
  const seatBack=group(q,0,.958,.299);seatBack.rotation.x=.124;
  roundSeam(seatBack,0,0,.128,.488,.763,.102,leather,.0026);
  grainBox(seatBack,0,-.127,.13,.403,.323,.028,leather,.012,1,.427,2);
  box(seatBack,0,.039,.144,.397,.013,.027,bronze,.005);
  for(let c of [-.18,.18])cyl(seatBack,c,.04,.159,.006,.008,inlay,.006,10,Q);
  roundSeam(q,0,1.535,.464,.309,.149,.055,leather,.0024);
  for(let i of [-1,1]){
   grainBox(q,i*.244,.968,.181,.125,.679,.193,seat,.057,1,.354,3).rotation.x=.104;
   box(q,i*.332,.646,.219,.033,.079,.066,ebony,.01);
   box(q,i*.332,.686,.219,.031,.007,.055,0x783b29,.003)
  }
  bank(cockpit,x,1.993,.202,1.552,.356,.478,2,dark);
  // In front-window coordinates the outer glass is at z=.009. Keep the
  // rubber tangent to it, with the linkage and retaining clips outside.
  const wipe=group(wiperBase,x+.031,.897,-.018);
  movingWipers.push(wipe);
  cyl(wipe,0,0,0,.024,.031,iron,.024,20,Q);
  for(let y of [.009,.022])rod(wipe,[-.006,y,0],[-.366,.128+y,0],.0057,iron);
  // Matches the signed line distance and rake in the glass shader. Only
  // the outward branch of the tangent sweeps the 0.16–0.73 m annulus.
  const edge=(u,z)=>[u,(.159+u*Math.sin(.043))/Math.cos(.043),z];
  rod(wipe,edge(-.713,.019),edge(-.034,.019),.008,rubber);
  rod(wipe,edge(-.706,.008),edge(-.044,.008),.0045,iron);
  box(wipe,-.361,.144,.003,.081,.03,.027,iron,.008);
  for(let n=0;n<5;n++)box(cockpit,x+.572,.74+n*.018,.813,.237,.009,.02,iron)
 }
 box(cockpit,0,1.452,.068,.06,1.215,.051,rubber,.012);
 // Parked instrument cluster. Three independent gauges are recessed behind stepped bezels.
 const gauges=group(cockpit,-.8,.937,.682);gauges.rotation.x=-.316;
 grainBox(gauges,0,.023,0,.688,.296,.228,seat,.064,3,.397,4);
 face(gauges,0,.037,.115,.613,.229,.046,ebony);
 rim(gauges,0,.037,.115,.613,.229,.046,.006,.004,bronze);
 const dialBases=[];
 const gaugeTextures=[0,1,2].map(i=>canvasMap(432,432,(c,w,h)=>{
  c.translate(216,216);
  const gr=c.createRadialGradient(0,0,4,0,0,215);
  gr.addColorStop(0,'#25292a');gr.addColorStop(.68,'#171e1f');gr.addColorStop(1,'#080e0f');
  c.fillStyle=gr;c.fillRect(-216,-216,432,432);c.textAlign='center';
  const max=[8,160,100][i],sweep=[4.914,4.914,3.839][i],ndiv=[40,40,20][i];
  c.strokeStyle='#a19067';c.lineWidth=2.6;c.beginPath();c.arc(0,0,198,-Q-sweep*.5,-Q+sweep*.5);c.stroke();
  for(let j=0;j<=ndiv;j++){
   const a=(j/ndiv-.5)*sweep;
   c.fillStyle=j>ndiv*.84&&i===0?'#c07150':'#e0ccab';c.save();c.rotate(a);
   c.fillRect(j%5?-1.4:-2.7,-188,j%5?2.8:5.4,j%5?11:22);c.restore();
   if(j%5===0){
    c.font=(i===1?'25':'28')+'px Georgia';c.fillText(Math.round(max*j/ndiv),139*Math.sin(a),-139*Math.cos(a)+8)
   }
  }
  c.fillStyle='#b4aa8b';c.font='20px monospace';c.fillText(['rpm × 1k','km/h','HEAT'][i],0,77);
  if(i<2)dialBases[i]=c.getImageData(0,0,w,h);
  c.fillStyle='#d6bc8e';c.font='bold 27px monospace';c.fillText(['IDLE','000','23°C'][i],0,119);
  c.save();c.rotate([-2.448,-2.448,-1.037][i]);c.fillStyle='#d29462';c.beginPath();c.moveTo(-2,-174);c.lineTo(2,-174);c.lineTo(6,24);c.lineTo(-6,24);c.fill();c.restore();
  c.fillStyle='#7f786c';c.beginPath();c.arc(0,0,12,0,tau);c.fill()
 }));
 const dial=gaugeTextures[0];
 for(let i=0;i<3;i++){
  let x=(i-1)*.183,R=i===1?.091:.074;
  cyl(gauges,x,.04,.124,R+.006,.014,iron,R+.006,44,Q);
  ring(gauges,x,.04,.133,R,.0033,inlay,0,0,tau,50);
  ring(gauges,x,.04,.133,R-.005,.0021,nickel,0,0,tau,50);
  face(gauges,x,.04,.133,2*R-.012,2*R-.012,R-.006,basic(0xe4decf,{map:gaugeTextures[i]}));
  cyl(gauges,x,.04,.138,.006,.009,brass,.005,24,Q)
 }
 const parked=canvasMap(192,192,(c,w,h)=>{
  c.fillStyle='#161d1e';c.fillRect(0,0,w,h);c.strokeStyle='#cfbea0';c.beginPath();c.arc(96,96,76,0,tau);c.lineWidth=6;c.stroke();
  c.fillStyle='#edd5ad';c.font='bold 106px Georgia';c.textAlign='center';c.fillText('P',96,131)
 });
 // The expedition uses the same gauges and windshield at every stop.
 let dialSpeed=-1;
 function setCabSpeed(kmh){
  const k=kmh<0?-1:Math.round(kmh);if(k===dialSpeed)return;dialSpeed=k;
  const driving=k>=0;
  for(let i=0;i<2;i++){
   const c=gaugeTextures[i].image.getContext('2d');
   c.putImageData(dialBases[i],0,0);
   const value=driving?(i?k/160:.097+k*.0038):0;
   c.fillStyle='#d6bc8e';c.font='bold 27px monospace';c.textAlign='center';
   c.fillText(i?String(Math.max(k,0)).padStart(3,'0'):driving?'AUTO':'IDLE',0,119);
   c.save();c.rotate(-2.448+4.914*value);c.fillStyle='#d29462';c.beginPath();c.moveTo(-2,-174);c.lineTo(2,-174);c.lineTo(6,24);c.lineTo(-6,24);c.fill();c.restore();
   c.fillStyle='#7f786c';c.beginPath();c.arc(0,0,12,0,tau);c.fill();gaugeTextures[i].needsUpdate=true;
  }
  const c=parked.image.getContext('2d');c.fillStyle='#161d1e';c.fillRect(42,45,108,103);
  c.fillStyle=driving?'#bad5ad':'#edd5ad';c.fillText(driving?'D':'P',96,131);parked.needsUpdate=true;
 }
 face(gauges,-.094,.122,.118,.038,.038,.004,basic(0xe6d8c5,{map:parked}));
 for(let j=0;j<3;j++)box(gauges,.078+j*.019,.124,.119,.012,.006,.002,j===0?basic(0x9bb199):enamel);
 const wheel=group(cockpit,-.805,.836,1.063);wheel.rotation.x=-.602;
 cyl(wheel,0,0,-.194,.061,.367,iron,.049,36,Q);
 for(let i=0;i<4;i++)ring(wheel,0,0,-.086-i*.018,.06,.006,ebony,0,0);
 ring(wheel,0,0,0,.211,.0227,leather,0,0,tau,96);
 for(let a of [0,pi]){
  const grip=group(wheel);
  grip.rotation.z=a-.666;
  ring(grip,0,0,0,.211,.0247,seat,0,0,1.332,36);
  for(let t of [0,1.332]){
   const buckle=ring(grip,.211*Math.cos(t),.211*Math.sin(t),0,.024,.0023,inlay,Q,0,tau,28);
   buckle.rotation.set(Q,0,t,'ZXY')
  }
 }
 for(let i=0;i<96;i++){
  const q=tau*i/96,r=Math.abs(Math.cos(q))>.79?.195:.197;
  rod(wheel,[r*Math.cos(q),r*Math.sin(q),.018],[r*Math.cos(q+.028),r*Math.sin(q+.028),.017],.00088,stitch,5)
 }
 for(let a of [0,pi,-Q]){
  const spoke=group(wheel);spoke.rotation.z=a;
  grainBox(spoke,.122,0,-.004,.162,.071,.039,seat,.018,0,.127,3);
  box(spoke,.124,-.033,.005,.126,.008,.014,inlay,.003);
  if(a!==-Q){
   box(spoke,.129,.002,.017,.081,.056,.013,ebony,.006);
   box(spoke,.128,.001,.028,.024,.034,.011,bronze,.005);
   for(let y of [-.012,0,.012])box(spoke,.128,y,.034,.013,.0016,.003,nickel);
   for(let s of [-1,1])for(let j of [-1,1])box(spoke,.128+s*.026,.012*j,.024,.008,.002,.002,clay)
  }else{
   box(spoke,.145,0,.008,.079,.046,.027,bronze,.012);
   box(spoke,.147,0,.019,.054,.028,.015,ebony,.007)
  }
 }
 cyl(wheel,0,0,0,.084,.048,enamel,.086,64,Q);
 ring(wheel,0,0,.026,.084,.0038,bronze,0,0,tau,64);
 cyl(wheel,0,0,.029,.082,.027,seat,.074,66,Q);
 ring(wheel,0,0,.041,.074,.0023,iron,0,0,tau,64);
 const badge=canvasMap(308,308,(c,w,h)=>{
  c.fillStyle='#232621';c.fillRect(0,0,w,h);etchedPeak(c,154,155,1.33,'#ceb68a');
  c.fillStyle='#d8c29a';c.font='bold 28px Georgia';c.textAlign='center';c.fillText('R O V E R',154,234)
 });
 face(wheel,0,0,.043,.080,.080,.04,basic(0xc6b28d,{map:badge}),0);
 ring(wheel,0,0,.044,.042,.0039,brass);
 for(let s of [-1,1]){
  rod(wheel,[0,.022,-.127],[s*.176,.061,-.111],.009,bronze);
  rod(wheel,[s*.131,.05,-.113],[s*.217,.071,-.107],.016,ebony);
  for(let i=0;i<3;i++)rod(wheel,[s*(.163+.006*i),.057+.0015*i,-.112],[s*(.164+.006*i),.057+.0015*i,-.112],.0161,nickel)
 }
 const dash=group(cockpit,0,.836,.784);dash.rotation.x=-.198;
 box(dash,0,0,0,.537,.376,.256,iron,.037);
 surface(dash,0,.016,.132,.449,.273,basic(0xdcc59d,{map:display}));
 rim(dash,0,.016,.13,.473,.289,.018,.006,.006,bronze);
 for(let j=0;j<5;j++){
  const x=-.169+j*.084;
  cyl(dash,x,-.15,.135,.031,.028,iron,.031,26,Q);
  cyl(dash,x,-.15,.15,.025,.018,nickel,.025,26,Q);
  cyl(dash,x,-.15,.16,.021,.009,ebony,.021,26,Q);
  box(dash,x,-.137,.166,.002,.009,.003,ivory);
  for(let i=0;i<6;i++){
   const a=(i/5-.5)*4.28;
   box(dash,x+Math.sin(a)*.029,-.15+Math.cos(a)*.029,.15,.002,.004,.002,i===j?basic(0xc8ba91):clay)
  }
 }
 const fascia=group(cockpit,0,.726,.817);
 for(let s of [-1,1]){
  const bank=group(fascia,s*1.284,0,0);
  grainBox(bank,0,0,0,.735,.161,.097,dark,.017,0,.668,3);
  for(let j=0;j<2;j++){
   const vent=group(bank,s*(.099+j*.176),0,.051);
   face(vent,0,0,0,.142,.089,.014,ebony);
   rim(vent,0,0,0,.152,.094,.02,.006,.006,nickel);
   for(let n=-2;n<=2;n++)box(vent,0,.014*n,.006,.131,.006,.018,iron,.002).rotation.x=-.29;
   box(vent,0,0,.017,.027,.011,.012,brass,.004)
  }
  const tag=group(bank,-s*.169,0,.054);
  nameplate(tag,0,0,0,.241,.071,inkMap(480,158,'#362e28','#ceb790','ROVER  07','MOUNTAIN   /   EDITION'));
  for(let u of [-1,1])cyl(tag,u*.138,0,0,.005,.014,brass,.005,9,Q);
  const cupwell=group(cockpit,s*1.467,.905,.621);
  cyl(cupwell,0,0,0,.084,.011,ebony);
  goldBand(cupwell,0,.009,0,.08,.005,bronze);
  for(let r of [.047,.066])goldBand(cupwell,0,.006,0,r,.0025,iron)
 }
 for(let s of [-1,1]){
  box(cockpit,s*.986,.883,.887,1.362,.003,.007,stitch);
  box(cockpit,s*.986,.872,.895,1.362,.003,.004,bronze);
 }
 action('driver','坐进驾驶座',-3.958,1.055,.801,.485,2.31);
 action('passenger','坐进副驾驶',-3.958,1.055,-.801,.485,2.31);
