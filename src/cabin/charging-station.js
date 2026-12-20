// Left of the laptop, between the reading lamp and the brass inlay. The
// shallow plinth hides excess cable. Both ends use the selected cord finish.
const usbStationPick=(()=>{
 const origin=V(-1.267,top,-1.12),angle=.105;
 const bounds=[],contact=V(),rayLocal=new T.Ray(),up=V(0,1,0);
 let stand,screen,displayMat,hardware='',reading='',next=0;
 const wire={soft:ivory,braid:mat(0x847562),pro:mat(0x424948)};
 const silver=metal(0xbabbb7,.55,.35),ceramic=mat(0xe5dfd2,{roughness:.3});
 const leds=Array.from({length:5},()=>basic(0x424440));
 function target(x,y,z,w,h,d){
  bounds.push(new T.Box3().setFromCenterAndSize(V(x,y,z),V(w,h,d)).expandByScalar(touch?.019:.006))
 }
 // One texture and draw call for the meter, tablet and phone.
 function panel(g,z,w,h,r,u,v,a,b){
  const uv=face(g,0,0,z,w,h,r,displayMat).geometry.attributes.uv;
  for(let n=0;n<uv.count;n++)uv.setXY(n,(u+uv.getX(n)*a)/1024,1-(v+(1-uv.getY(n))*b)/768)
 }
 let wall=null,wallSource='';
 function setWall(src){
  if(src===wallSource)return;
  wallSource=src;wall=null;reading='';
  if(!src)return;
  const image=new Image();
  image.onload=()=>{if(src===wallSource){wall=image;reading=''}};
  image.src=src
 }
 function draw({hub,ports,total,status}){
  const c=screen.image.getContext('2d');
  c.fillStyle='#0b1518';c.fillRect(0,0,1024,768);
  c.textAlign='left';c.fillStyle='#f5d6a8';c.font='bold 35px monospace';
  c.fillText('PD  /  '+hub.watts+' W',31,46);
  if(S.usb.floor){
   c.fillStyle=status==='留电待机'?'#ffbd77':'#a2cdb8';
   c.font='bold 35px sans-serif';c.fillText('留电 '+S.usb.floor,342,46,137)
  }
  c.fillStyle='#e7f6e9';c.font='bold 126px monospace';c.fillText(total+'W',25,174,455);
  if(status==='留电待机'){
   c.fillStyle='#f1bc79';c.font='bold 64px sans-serif';c.fillText('待机',286,151)
  }
  const step=460/ports.length;
  ports.forEach((p,i)=>{
   const x=28+i*step;
   c.fillStyle=p.device?'#526469':'#263237';c.fillRect(x,204,step-11,22);
   c.fillStyle=p.percent===100?'#a9d1ac':'#f7c382';
   if(p.device)c.fillRect(x,204,(step-11)*p.percent/100,22);
   leds[i].color.setHex(p.percent===100?0xb9eac4:p.watts?0xf6c587:0x424440);
   c.fillStyle='#def0de';c.font='bold 39px monospace';c.fillText(p.watts+'W',530,i*51+38)
  });
  for(const [key,x,y,w,h] of [['ipad',8,286,640,456],['iphone',700,70,294,626]]){
   const p=ports.find(q=>q.device===key);if(!p)continue;
   c.save();c.translate(x,y);
   if(key==='iphone'&&wall){
    c.drawImage(wall,0,0,w,h);
    const shade=c.createLinearGradient(0,h*.69,0,h);
    shade.addColorStop(0,'#00000000');shade.addColorStop(1,'#02080aeb');
    c.fillStyle=shade;c.fillRect(0,h*.69,w,h*.31);
    c.textAlign='center';c.fillStyle='#fffbeb';c.font='bold 56px sans-serif';
    c.fillText(p.percent+'%',w/2,h-72);c.font='bold 33px monospace';c.fillText(p.watts+' W',w/2,h-24);
    c.restore();continue
   }
   const sky=c.createLinearGradient(0,0,0,h);
   sky.addColorStop(0,'#344957');sky.addColorStop(.7,'#ad9880');sky.addColorStop(1,'#e7be8a');
   c.fillStyle=sky;c.fillRect(0,0,w,h);
   for(let j=0;j<3;j++){
    c.fillStyle=['#46565d','#2e3c41','#17272d'][j];c.beginPath();c.moveTo(0,h);
    for(let i=0;i<=80;i++)c.lineTo(w*i/80,h*(.68+.091*j+.047*Math.cos(i*.13+j*2)+.025*Math.sin(i*.41+j)+.009*Math.sin(i*4)));
    c.lineTo(w,h);c.closePath();c.fill()
   }
   c.translate(key==='ipad'&&ports.some(q=>q.device==='iphone')?w*.32:w/2,h*.41);c.lineWidth=11;c.lineCap='round';
   for(const [n,col] of [[100,'#ffffff2e'],[p.percent,p.watts?'#d8fdd7':'#ffe7c1']]){
    c.beginPath();c.arc(0,0,103,-Q,tau*n/100-Q);c.strokeStyle=col;c.stroke()
   }
   c.fillStyle='#fff6e9';c.textAlign='center';c.font='bold 56px sans-serif';c.fillText(p.percent+'%',0,16);
   c.font='bold 34px monospace';c.fillText(p.watts+' W',0,.45*h);c.restore()
  }
  screen.needsUpdate=true
 }
 function build({hub,ports}){
  if(stand){
   stand.removeFromParent();
   stand.traverse(m=>{if(m.isMesh)m.geometry.dispose()})
  }else{
   screen=canvasMap(1024,768,()=>{});
   displayMat=basic(0xffffff,{map:screen})
  }
  const g=stand=new T.Group();
  bounds.length=0;
  box(g,0,.009,0,.52,.018,.23,iron,.008,2);
  box(g,0,.011,0,.522,.002,.232,brass,.001);
  box(g,0,.018,0,.511,.003,.222,seat,.001);
  target(0,.009,0,.52,.02,.23);
  // Recessed slots in the leather deck, with a backstop for each folio.
  for(const [x,z,w,d] of [[.023,-.072,.33,.021],[-.014,-.031,.255,.013],[.049,.043,.084,.014],[-.045,.075,.071,.03]]){
   box(g,x,.021,z,w,.005,d,rubber,.002);
   for(const s of [-1,1])box(g,x,.027,z+s*(d/2+.004),w,.018,.008,bronze,.003)
  }
  const hubBody=group(g,.177,.073,.05);
  hubBody.rotation.x=-.51;
  box(hubBody,0,0,0,.14,.084,.06,({mini:ceramic,desk:enamel,tower:iron})[hub.id],.012,3);
  box(hubBody,0,0,.028,.13,.074,.006,silver,.003);
  box(hubBody,0,0,.031,.126,.07,.004,ebony,.002);
  panel(hubBody,.0332,.116,.058,.007,6,6,500,244);
  box(g,.177,.026,.048,.12,.016,.072,iron,.005);
  target(.177,.071,.05,.14,.108,.104);
  // Rear 12 V lead follows the edge of the mat to the desk grommet.
  tube(g,[[.237,.07,.026],[.25,.049,-.012],[.25,.026,-.075],[.25,.021,-.16],[.241,.006,-.24]],.003,rubber);
  cyl(g,.241,.003,-.24,.012,.006,bronze);
  // Brass saddle over the power lead, visible from the left edge of the laptop.
  box(g,.25,.025,-.112,.028,.005,.021,brass,.002);
  for(const s of [-1,1]){
   box(g,.25+s*.01,.012,-.112,.006,.024,.021,bronze,.002);
   cyl(g,.25+s*.01,.028,-.112,.002,.001,iron)
  }
  target(.25,.021,-.112,.08,.055,.09);
  const devices={};
  ports.forEach((p,i)=>{
   const x=.022*(i-(ports.length-1)/2);
   box(hubBody,x,.042,0,.014,.002,.007,nickel,.001);
   box(hubBody,x,.043,0,.011,.002,.005,rubber,.001);
   box(hubBody,x,.0424,.011,.007,.001,.0018,leds[i]);
   if(!p.cable)return;
   const m=wire[p.cable]||rubber;
   if(p.device)devices[p.device]=m;
   box(hubBody,x,.052,0,.012,.019,.007,m,.002);
   box(hubBody,x,.058,0,.0125,.002,.0075,brass,.001);
   if(p.cable==='pro')panel(group(hubBody,x,.051,0),.0036,.011,.006,.001,525,i*51,104,49);
   const u=.177+x;
   tube(g,[[u,.125,.021],[u,.137,.011],[u,.14,-.007],[u,.11,-.02],[u,.022,-.012]],p.cable==='pro'?.0025:.002,m,20)
  });
  if(devices.mac){
   const mac=group(g,.023,.132,-.079);mac.rotation.x=-.061;
   box(mac,0,0,0,.312,.222,.017,silver,.007,2);
   box(mac,0,0,-.001,.3125,.2225,.0018,iron,.0008);
   box(mac,.166,.077,0,.021,.008,.012,devices.mac,.002);
   tube(g,[[.197,.209,-.084],[.212,.206,-.084],[.224,.165,-.086],[.229,.019,-.094]],.0023,devices.mac);
   target(.023,.132,-.079,.312,.222,.033)
  }
  if(devices.ipad){
   const pad=group(g,-.014,.112,-.042);pad.rotation.x=-.132;
   box(pad,0,0,0,.245,.176,.009,silver,.004,3);
   face(pad,0,0,.0046,.242,.173,.009,ebony);
   panel(pad,.0048,.228,.161,.007,8,286,640,456);
   box(pad,-.131,0,0,.02,.01,.006,devices.ipad,.002);
   tube(g,[[-.154,.112,-.042],[-.173,.11,-.042],[-.2,.082,-.047],[-.206,.019,-.043]],.002,devices.ipad);
   target(-.014,.112,-.042,.245,.176,.033)
  }
  if(devices.iphone){
   const phone=group(g,.049,.115,.03);phone.rotation.x=-.172;
   box(phone,0,0,0,.075,.155,.009,nickel,.004,2);
   face(phone,0,0,.0046,.073,.153,.011,rubber);
   panel(phone,.0048,.068,.147,.009,700,70,294,626);
   face(phone,0,.065,.005,.023,.006,.003,rubber);
   box(phone,0,-.086,0,.012,.02,.007,devices.iphone,.002);
   target(.049,.115,.03,.075,.156,.034)
  }
  if(devices.buds){
   box(g,-.045,.039,.075,.011,.026,.007,devices.buds,.002);
   box(g,-.045,.068,.075,.061,.046,.025,ceramic,.012,4);
   box(g,-.045,.076,.075,.0613,.0008,.0253,iron,.0004);
   cyl(g,-.045,.067,.0876,.0016,.001,leds[ports.findIndex(p=>p.device==='buds')],.0016,12,Q);
   target(-.045,.068,.075,.061,.046,.025)
  }
  if(devices.max){
   const headset=group(g,-.18,.019,.042);
   cyl(headset,0,.006,0,.052,.012,iron);
   cyl(headset,0,.111,0,.006,.207,bronze);
   box(headset,0,.21,0,.073,.011,.031,seat,.005);
   for(const s of [-1,1]){
    const cup=group(headset,s*.059,.083,0,s*.19);cup.rotation.z=-s*.13;
    box(cup,0,0,0,.034,.101,.083,silver,.017,4);
    box(cup,-s*.023,0,0,.021,.096,.079,slate,.01,3);
    cyl(cup,0,.059,0,.004,.023,nickel);
    tube(headset,[[s*.066,.146,0],[s*.067,.174,0],[s*.043,.205,0],[0,.217,0]],.007,iron);
    tube(headset,[[s*.069,.165,0],[s*.061,.198,0],[s*.034,.218,0],[0,.221,0]],.003,nickel);
   }
   box(headset,.052,.022,0,.012,.023,.007,devices.max,.002);
   tube(headset,[[.052,.017,0],[.053,.006,0],[.065,.004,.007],[.082,.004,.02],[.089,-.003,.01]],.002,devices.max);
   cyl(headset,.089,.001,.01,.005,.002,rubber);
   target(-.18,.139,.042,.162,.215,.1)
  }
  batch(g);
  g.position.copy(origin);g.rotation.y=angle;scene.add(g);
  renderer.shadowMap.needsUpdate=true
 }
 animators.push(t=>{
  if(!S.usb?.hub){
   if(stand?.visible){stand.visible=false;renderer.shadowMap.needsUpdate=true}
   next=0;return
  }
  if(t<next)return;
  next=t+.2;
  const data=usbMeter();
  if(!data.hub)return;
  setWall(S.usb.wallpaper);
  const key=data.hub.id+data.ports.map(p=>p.device+':'+p.cable).join('/');
  if(hardware!==key){build(data);hardware=key;reading=''}
  if(!stand.visible){stand.visible=true;renderer.shadowMap.needsUpdate=true}
  const state=S.usb.floor+'|'+data.status+'|'+data.total+'|'+data.ports.map(p=>p.percent+':'+p.watts).join('/');
  if(state!==reading){draw(data);reading=state}
 });
 return ray=>{
  if(!stand?.visible||!S.usb?.hub)return Infinity;
  rayLocal.copy(ray);rayLocal.origin.sub(origin).applyAxisAngle(up,-angle);
  rayLocal.direction.applyAxisAngle(up,-angle);
  let nearest=Infinity;
  for(const b of bounds)if(rayLocal.intersectBox(b,contact))nearest=Math.min(nearest,contact.distanceTo(rayLocal.origin));
  return nearest<=2.45?nearest:Infinity
 }
})();
