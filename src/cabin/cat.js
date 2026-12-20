// 小满 · A curled mackerel tabby. Fur, animation and audio are local to the
// rescued passenger. No geometry or audio buffers are needed before adoption.
const catFriend=(()=>{
 const spots=['窗边沙发','卧室床尾','副驾驶','暂时隐藏'];
 let seed=743614,model=null,stroke=-12,lastSong=null,lastSave=null,where='',patIndex=0;
 const roll=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
 const fleck=(a,w)=>Math.exp(-a*a/(w*w));
 function pelt(head){
   // The UV meridian at 1/4 faces the front of both the muzzle and the body.
   const tex=canvasMap(704,352,(c,w,h)=>{
    const im=c.createImageData(w,h),d=im.data;
    for(let row=0;row<h;row++){
     const v=pi*row/h,y=Math.cos(v),r=Math.sin(v);
     for(let col=0;col<w;col++){
      const k=4*(row*w+col),u=col*tau/w;
      const x=-Math.cos(u)*r,z=Math.sin(u)*r,ax=Math.abs(x),front=smooth(z*3);
      const l=.011*Math.sin(32*x+9*y)+.009*Math.cos(23*z+17*y)+.022*(roll()-.5);
      let stripe,bib;
      if(head){
       const brow=smooth((y-.17)*4);
       const m=ax+.056*Math.sin(8*y)+l;
       const line=fleck(m-.105,.054)+fleck(m-.282,.042)+fleck(m-.537,.097);
       const cheek=smooth((ax-.485)*5)*(fleck(y+.248-.139*ax+l,.045)+fleck(y+.507-.196*ax+l,.048));
       stripe=Math.min(1,brow*line+cheek+.48*fleck(y-.062-.1*ax+l,.1)*smooth((ax-.53)*9));
       const shield=smooth((.174-ax-y*.31+l)*18)*smooth((.372-y)*6);
       bib=front*Math.max(shield,smooth((-y+.1*l-.336+.126*ax)*8),.35*fleck(y-.209,.069)*fleck(ax-.369,.235))
      }else{
       const wave=23*x-2.2*Math.cos(3.8*y)+1.18*Math.sin(6*y+4*x)+l*14;
       stripe=smooth((.465+.53*Math.cos(wave)-.4)*1.7)*smooth((y+.54)*2.9);
       bib=smooth((-y-.46+l)*4)*(front*.44+.11)
      }
      const dark=stripe*(head?.477:.382),cream=clamp(bib,0,1);
      const q=(roll()-.5)*47+4*Math.cos(139*x+4*z)+5*Math.cos(59*x+18*y);
      d[k]=lerp((181+19*y)*(1-dark),245,cream)+q;
      d[k+1]=lerp((121+11*y)*(1-dark),229,cream)+q;
      d[k+2]=lerp((74+8*y)*(1-dark),199,cream)+q;d[k+3]=255
     }
    }
    c.putImageData(im,0,0);
    c.lineWidth=.68;
    for(let i=0;i<46000;i++){
      const x=roll()*w,y=roll()*h,a=.8*Math.sin(x*.012)*Math.sin(y*.017);
      strokePath(c,[[x,y],[x+3*a,y+4*roll()]],i%2?'#fff4dc48':'#4420133a',.69)
    }
   });
   tex.wrapS=T.RepeatWrapping;
   return new T.MeshStandardMaterial({map:tex,roughness:.982,bumpMap:tex,bumpScale:.00019})
 }
 function bundle(g){
   const parent=g.parent,p=g.position.clone(),a=g.rotation.clone();
   g.removeFromParent();g.position.set(0,0,0);g.rotation.set(0,0,0);batch(g);parent.add(g);g.position.copy(p);g.rotation.copy(a)
 }
 function build(){
   const root=group(decor),body=group(root),still=group(root),head=group(root,.113,.212,.027),mask=group(head);
   const cat=pelt(false),tabby=pelt(true);
   const down=canvasMap(256,256,(c,w,h)=>{
     c.fillStyle='#e7ddcf';c.fillRect(0,0,w,h);
     for(let i=0;i<47500;i++){
      const x=roll()*w,y=roll()*h;
      c.fillStyle=i%3?'#aba4915c':'#fffffff0';c.fillRect(x,y,.88,2+roll()*3)
     }
   });
   const plush=color=>new T.MeshStandardMaterial({map:down,bumpMap:down,bumpScale:.00025,roughness:.98,color});
   const cream=plush(0xfff4e4),rust=plush(0xaa734b),velvet=plush(0xd49688);
   const eyes=[],ears=[],black=mat(0x201711,{roughness:.415}),copper=mat(0x966044,{roughness:.831});
   const yarn=tex(0x998472,lin,.976,.003),straw=tex(0xc5ab83,lin,.97,.004);
   // A plump wool mat absorbs the steps in the blanket and the leather seat.
   grainBox(still,0,-.015,0,.507,.092,.341,yarn,.044,0,.227,4);
   roundSeam(still,0,-.011,0,.51,.346,.044,straw,.0038,-Q);
   grainBox(still,0,.018,0,.486,.041,.321,straw,.018,0,.237,3);
   const badge=group(still,-.128,-.012,.175);
   box(badge,0,0,0,.067,.028,.005,leather,.002);
   nameplate(badge,0,0,.0029,.056,.022,inkMap(324,132,'#77533c','#eee0c4','小 满'),.001);
   // Tapered shoulders, tucked haunches and two folded forepaws.
   const torso=ball(body,-.028,.131,-.032,.176,.12,.127,cat,47);
   torso.rotation.set(-.067,-.069,.04);
   ball(body,-.129,.141,-.011,.099,.107,.131,cat,38).rotation.z=.211;
   ball(body,-.077,.101,.058,.126,.073,.072,cat,32).rotation.y=.47;
   ball(body,.102,.154,.004,.084,.109,.092,cat,37).rotation.x=-.279;
   ball(body,.103,.127,.058,.068,.079,.061,cream,31);
   for(let j=0;j<2;j++){
     const paw=group(still,.05+.092*j,.063,.11-.012*j,j?-.19:.33);
     ball(paw,.003,.013,-.022,.036,.042,.063,cat,25).rotation.x=.336;
     ball(paw,0,.004,.01,.038,.026,.042,cream,24);
     for(let k=-1;k<=1;k++)ball(paw,.019*k,0,.03-.004*Math.abs(k),.014,.021,.02,cream,16)
   }
   // The tail coils round the near forepaw. Only the tapered tip flicks.
   const tailRing=canvasMap(576,128,(c,w,h)=>{
     for(let j=0;j<w;j++){
      const k=smooth(2*(Math.cos(tau*j*6/w)-.24));
      c.fillStyle='rgb('+[174-k*74,115-k*57,71-k*41].join(',')+')';c.fillRect(j,0,1,h)
     }
     for(let k=0;k<17417;k++){c.fillStyle=k%2?'#28150037':'#fff7d631';c.fillRect(w*roll(),h*roll(),3,1)}
   });
   const tailMat=new T.MeshStandardMaterial({map:tailRing,roughness:.978});
   tube(still,[[-.142,.15,-.099],[-.196,.125,-.072],[-.218,.092,-.01],[-.192,.083,.078],[-.123,.075,.122],[-.055,.079,.127]],.0313,tailMat,51);
   const tip=group(root,-.056,.079,.127);
   tube(tip,[[-.01,.001,0],[.007,.003,0],[.035,.008,.002],[.054,.015,.003]],.027,rust,17);
   ball(tip,.051,.014,.004,.027,.026,.026,rust,17);
   // Broaden the cheeks, recess the eyes and taper the chin into a short muzzle.
   const headGeo=new T.SphereGeometry(1,92,54),v=headGeo.attributes.position;
   for(let i=0;i<v.count;i++){
     const x=v.getX(i),y=v.getY(i),z=v.getZ(i),ax=Math.abs(x),front=smooth(z*2);
     const cheeks=fleck(y+.251,.311)*fleck(ax-.472,.418);
     const sockets=fleck(y-.078,.145)*fleck(ax-.409,.172);
     const bridge=fleck(y+.114,.32)*fleck(x,.202);
     v.setXYZ(i,.091*x*(1+.113*cheeks-.175*smooth((-y-.481)*2)),.081*y,.078*z+front*(.009*cheeks-.0046*sockets+.012*bridge))
   }
   headGeo.computeVertexNormals();mesh(mask,headGeo,tabby,0,0,0);
   // Fine short guard hairs around the cheeks, throat and spine.
   function guard(g,n,base,scale,mat){
    const xyz=[],uv=[];
    for(let j=0;j<n;j++){
      const u=roll(),v=.05+roll()*.875,s=Math.sin(v*pi),x=-Math.cos(u*tau)*s,y=-Math.cos(v*pi),z=Math.sin(u*tau)*s;
      if(g===mask&&z>.483||g===body&&y<.08)continue;
      const rad=1+.017*roll(),ux=base[0]+x*scale[0]*rad,uy=base[1]+y*scale[1]*rad,uz=base[2]+z*scale[2]*rad;
      const k=.0023+roll()*.0035;
      xyz.push(ux-.00063,uy,uz-.00043,ux+.00063,uy,uz+.00043,ux+x*k,uy+y*k-.0021,uz+z*k);
      uv.push(u,v,u,v,u+.001,v)
    }
    const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3));shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shape.computeVertexNormals();
    const fiber=new T.MeshStandardMaterial({map:mat.map,side:T.DoubleSide,roughness:.97});
    mesh(g,shape,fiber,0,0,0).castShadow=false
   }
   guard(mask,2400,[0,0,0],[.091,.081,.078],tabby);
   guard(body,4180,[-.028,.131,-.032],[.176,.12,.127],cat);
   const irisTexture=canvasMap(256,256,(c,w,h)=>{
    c.fillStyle='#928141';c.fillRect(0,0,w,h);
    for(let i=0;i<400;i++){
      let a=i*tau/400;c.strokeStyle=i%2?'#ead6906d':'#24271591';c.lineWidth=1.6;
      c.beginPath();c.moveTo(128+30*Math.cos(a),128+30*Math.sin(a));c.lineTo(128+128*Math.cos(a),128+128*Math.sin(a));c.stroke()
    }
    c.fillStyle='#141b13';c.beginPath();c.ellipse(128,128,47,148,0,0,tau);c.fill()
   });
   const iris=new T.MeshStandardMaterial({map:irisTexture,roughness:.169,metalness:.076,emissiveMap:irisTexture,emissive:0x806537});
   const glint=basic(0xfaf3df);
   for(let side of [-1,1]){
    const pinna=group(head,side*.05,.047,-.012);ears.push(pinna);
    pinna.rotation.set(-.077,side*.28,-side*.24,'YXZ');
    const geo=new T.SphereGeometry(1,32,23),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=(y+1)/2;
     p.setXYZ(i,x*(.057-.046*f)+side*.012*f,.094*f-.021,z*(.024-.016*f)-.009*f)
    }
    geo.computeVertexNormals();mesh(pinna,geo,rust,0,0,0);
    const inner=new T.PlaneGeometry(1,1,17,17),iv=inner.attributes.position,uv=inner.attributes.uv;
    for(let i=0;i<iv.count;i++){
     const f=uv.getY(i),x=uv.getX(i)*2-1;
     iv.setXYZ(i,x*(1-f*.93)*.026+side*f*.01,f*.058,.021-.0164*f-.005*x*x*(1-f))
    }
    inner.computeVertexNormals();mesh(pinna,inner,velvet,0,0,0);
    for(let k of [-1,1])tube(pinna,[[k*.026,0,.016],[k*.017+side*.005,.031,.012],[side*.011,.058,.0046]],.00246,rust,11);
    const socket=group(head,side*.035,.004,.071,side*.372);
    socket.rotation.z=side*.133;
    const eye=group(socket);eyes.push(eye);
    ball(eye,0,0,.001,.0165,.01265,.0054,black,23);
    face(eye,0,.0002,.0065,.023,.022,.0109,iris);
    ball(eye,-.004,.0044,.007,.0024,.0024,.0007,glint,11);
    ball(eye,.003,-.003,.007,.00086,.00086,.00043,glint,8);
    tube(socket,[[-.017,.001,.002],[0,-.0027,.005],[.016,.001,.002]],.00148,black,16);
    for(let k=0;k<3;k++)tube(mask,[[side*.048,.023-k*.002,.061],[side*.059,.03-k*.002,.073],[side*(.071+.006*k),.046-k*.007,.08]],.00023,cream,9);
    ball(mask,side*.0156,-.029,.071,.023,.018,.019,cream,25);
    for(let j=0;j<7;j++)ball(mask,side*(.011+.014*roll()),-.02-.014*roll(),.089,.00077,.00072,.00072,copper,8);
    for(let j=0;j<6;j++){
     const h=.009*(j-3);
     tube(mask,[[side*.023,-.026+h*.262,.088],[side*.05,-.023+h*.6,.096],[side*(.091+roll()*.023),-.036+1.34*h,.116+roll()*.017]],.000311,cream,10)
    }
    tube(mask,[[0,-.032,.089],[side*.009,-.039,.087],[side*.019,-.038,.087]],.00097,copper,11)
   }
   ball(mask,0,-.042,.057,.024,.016,.023,cream,22);
   const nose=ball(mask,0,-.017,.091,.0107,.0072,.005,mat(0x955e56,{roughness:.4}),22);
   const np=nose.geometry.attributes.position;
   for(let i=0;i<np.count;i++)np.setX(i,np.getX(i)*(.774+.46*np.getY(i)));
   nose.geometry.computeVertexNormals();
   rod(mask,[0,-.023,.09],[0,-.035,.089],.00097,copper,6);
   // A worn red collar and a small slotted bell.
   const collar=mat(0x69372c,{roughness:.86});
   ring(still,.112,.146,.042,.078,.008,collar,Q);
   ring(still,.113,.136,.124,.008,.0019,brass);
   ball(still,.113,.123,.13,.011,.011,.011,brass,16);
   box(still,.113,.12,.141,.0016,.008,.001,black);
   for(const o of [still,body,mask,tip,...ears,...eyes])bundle(o);
   root.visible=false;
   return {root,body,tip,eyes,ears,head}
 }
 let sample=null;
 function hush(){
  if(!lastSong)return;
  const {voice,gain}=lastSong,t=voice.context.currentTime;
  gain.gain.setTargetAtTime(0,t,.025);
  try{voice.stop(t+.159)}catch{}
  lastSong=null
 }
 function purr(){
  const room=catBus();
  if(!room)return;
  const ctx=room.context;
  hush();
  if(!sample){
    const rate=24000,length=5.35,count=Math.ceil(length*rate);
    sample=ctx.createBuffer(1,count,rate);
    const ch=sample.getChannelData(0);
    let phase=0,noise=0,hum=0;
    for(let i=0;i<count;i++){
     const t=i/rate,breath=Math.sin(3.75*t-.36),rateHz=25.14+1.79*breath+.67*Math.sin(7*t)+.38*Math.sin(17*t);
     phase+=rateHz*tau/rate;
     noise=.917*noise+.083*(roll()*2-1);
     const hit=Math.pow(.5+.5*Math.cos(phase),5);
     const throat=.126*Math.sin(phase*2)+.142*Math.sin(phase*3+.56)+.242*Math.sin(phase*4+.91)+.206*Math.sin(phase*5+.283)+.052*Math.sin(phase*7-.15);
     const bell=.058*Math.exp(-t*9)*Math.sin(tau*1330*t)+.027*Math.exp(-t*10)*Math.sin(tau*1738*t);
     hum=hum*.68+(throat*(hit+.22)+.93*noise*(.153+hit))*.32;
     const envelope=smooth(t/.21)*smooth((length-t)/.76)*(.438+.562*Math.sqrt(Math.abs(breath)));
     ch[i]=hum*envelope+bell
    }
   }
   const voice=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
   const p=model.root.position,dx=p.x-cam.position.x,dz=p.z-cam.position.z;
   pan.pan.value=.784*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.hypot(dx,dz,.71);
   gain.gain.value=.339/(1+.41*cam.position.distanceTo(p));
   voice.buffer=sample;voice.connect(pan);pan.connect(gain);gain.connect(room);
   voice.onended=()=>{voice.disconnect();pan.disconnect();gain.disconnect();if(lastSong?.voice===voice)lastSong=null};
   lastSong={voice,gain};voice.start()
 }
 const area=new T.Box3(V(-.243,.014,-.156),V(.222,.302,.153)),ray=new T.Ray(),point=V(),inv=new T.Matrix4();
 const from=V(),seatBack=new T.Box3(V(-3.771,.498,-1.101),V(-3.514,1.422,-.499));
 function hit(r){
   if(!model?.root.visible||!S.catHome||S.catSpot===3)return null;
   ray.copy(r).applyMatrix4(inv);
   if(!ray.intersectBox(area,point))return null;
   const t=point.applyMatrix4(model.root.matrixWorld).distanceTo(r.origin);
   if(S.catSpot===2&&player!=='passenger'&&r.intersectBox(seatBack,point)&&r.origin.distanceTo(point)<t)return null;
   return t<.012||t>2.55?null:{kind:'pet',t,label:'摸摸小满'}
 }
 function use(){
   if(!model?.root.visible||!S.catHome||S.catSpot===3||awakeTime-stroke<.74)return;
   stroke=awakeTime;purr();
   const replies=['小满把脑袋往你的掌心里蹭了蹭。','尾巴尖儿弯了一下，它又眯起了眼睛。','它轻轻打着呼噜，像一台很小的发动机。'];
   msg(replies[patIndex++%replies.length],2550)
 }
 function panel(){
   if(!S.catHome)return '';
   const buttons=spots.map((name,i)=>btn(name,'catloc',String(i),(S.catSpot||0)===i?'chosen':'')).join('');
   return rowBox('leaf','同行的小满','在杉林服务区认识的新乘客。靠近它，点击或按 E 摸摸头。'+(muted?'打开环境音可以听见它打呼噜。':''),buttons)
 }
 function place(n){
   n=Number(n);
   if(!S.catHome||!Number.isInteger(n)||n<0||n>3)return;
   S.catSpot=n;stroke=-12;hush();saveRoad();
   const line=n===3?'给小满留一点自己的时间。':'已把小满的软垫放在'+spots[n]+'。';
   if(book.open)renderBook(line,false,true);else msg(line);
   if(n!==3)note([659,784],.011)
 }
 function tick(t,dt){
   if(!S.catHome||S.catSpot===3){
    if(model?.root.visible){model.root.visible=false;renderer.shadowMap.needsUpdate=true;hush();where='';stroke=-12}
    return
   }
   if(!model)model=build();
   const {root,body,head,tip,eyes,ears}=model;
   // Leave the passenger seat free while occupied. Keep the chosen cushion in the save.
   const plan=interiors.previewPlan??S.furniture??0,id=S.catSpot===2&&player==='passenger'?0:S.catSpot||0,bedding=has('quilt');
   const key=id+':'+plan+':'+bedding;
   if(where!==key||lastSave!==S){
    where=key;lastSave=S;stroke=-12;hush();
    const coords=id===0?[[1.714,.595,-1.121,-.203],[1.644,.609,-1.116,-.084],[2.194,.609,-1.119,-.203]][plan]:id===1?[3.812,bedding?.89:.84,-.357,-1.823]:[-4.031,.659,-.801,-1.419];
    root.position.set(...coords.slice(0,3));root.rotation.y=coords[3];root.visible=true;
    root.updateWorldMatrix(true,false);inv.copy(root.matrixWorld).invert();renderer.shadowMap.needsUpdate=true
   }
   if(lastSong&&(muted||document.hidden))hush();
   const elapsed=t-stroke,affection=smooth(elapsed/.38)*smooth((5.3-elapsed)/1.87);
   const blink=Math.max(0,1-Math.abs((t+.8)%5.53-.205)/.21);
   const close=smooth((Math.sin(t*.406+.95)-.42)*2.7),nuzzle=affection*Math.sin(3.12*elapsed);
   const breath=.5+.5*Math.sin(2.913*t+.5*Math.cos(t));
   body.scale.y=1+breath*.022;body.scale.z=1+breath*.011;
   const earTwitch=Math.max(0,Math.cos(1.335*t))**18;
   for(let i=0;i<2;i++){
    const s=i?1:-1;
    ears[i].rotation.z=-s*(.24+.07*Math.sin(.754*t)+.21*earTwitch*(i?1:.1)+.14*affection);
    const awake=(1-.925*affection)*(1-.794*close);
    eyes[i].scale.y=.031+.965*(1-blink)*awake;eyes[i].visible=eyes[i].scale.y>.226;
    eyes[i].position.y=-.0028*(1-awake)
   }
   from.copy(cam.position).applyMatrix4(inv);
   const toward=clamp(Math.atan2(from.x-.113,from.z-.027),-1.12,.77);
   const f=1-Math.exp(-dt*3.45);
   head.rotation.order='YXZ';
   head.rotation.y=lerp(head.rotation.y,toward*(.41+.46*affection)+.057*Math.sin(t*1.169)+.159*nuzzle,f);
   head.rotation.x=lerp(head.rotation.x,-.31+.373*close-.294*affection+.036*Math.sin(.83*t),f);
   head.rotation.z=.068*Math.cos(.76*t)+.207*nuzzle;
   head.position.y=.213+.0042*breath+.022*affection-.019*close;
   head.position.x=.116+.014*nuzzle;
   tip.rotation.z=.104*Math.sin(2.92*t)+.325*Math.sin(5.89*t)*affection;
   tip.rotation.y=.114*Math.sin(2.202*t)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
 animators.push(tick);
 return {hit,use,panel,place}
})();
