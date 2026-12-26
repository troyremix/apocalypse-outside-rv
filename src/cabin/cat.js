// 小满 · A curled mackerel tabby. Construct the coat and joints on first
// sight at the shelter or in the cabin. The purr runs only inside.
const catFriend=(()=>{
 const spots=['窗边沙发','卧室床尾','副驾驶','暂时隐藏'];
 const sofas=[[1.714,.613,-1.121,-.203],[1.644,.621,-1.116,-.084],[2.194,.621,-1.119,-.203]];
 const bed=[3.682,.891,-.357,-1.823],duvet=[3.812,.89,-.357,-1.823],front=[-4.069,.662,-.801,-1.419];
 const anchor=(id,plan,quilt)=>id===0?sofas[plan]:id===1?(quilt?duvet:bed):front;
 let unseen=0,doze=0;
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
      const dark=stripe*(head?.432:.344),cream=clamp(bib,0,1);
      const q=(roll()-.5)*35+4*Math.cos(139*x+4*z)+5*Math.cos(59*x+18*y);
      d[k]=lerp((181+19*y)*(1-dark),245,cream)+q;
      d[k+1]=lerp((121+11*y)*(1-dark),229,cream)+q;
      d[k+2]=lerp((74+8*y)*(1-dark),199,cream)+q;d[k+3]=255
     }
    }
    c.putImageData(im,0,0);
    c.lineWidth=.68;
    for(let i=0;i<46000;i++){
      const x=roll()*w,y=roll()*h,a=.8*Math.sin(x*.012)*Math.sin(y*.017);
      strokePath(c,[[x,y],[x+5*a+(head?.4:-2.3),y+1+5*roll()]],i%2?'#fff4dc48':'#4420133a',.69)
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
   const root=group(decor),body=group(root),still=group(root),head=group(root,.113,.212,.055),mask=group(head);
   const cat=pelt(false),tabby=pelt(true);
   const down=canvasMap(512,512,(c,w,h)=>{
     c.fillStyle='#e7ddcf';c.fillRect(0,0,w,h);
     for(let i=0;i<116000;i++){
      const x=roll()*w,y=roll()*h;
      strokePath(c,[[x,y],[x+2.8*Math.sin(.024*x)*Math.cos(.021*y),y+3+roll()*5]],i%3?'#aba49152':'#ffffffae',.85)
     }
   });
   const plush=color=>new T.MeshStandardMaterial({map:down,bumpMap:down,bumpScale:.00025,roughness:.98,color});
   const cream=plush(0xfff4e4),rust=plush(0xaa734b),velvet=plush(0xd49688);
   const eyes=[],ears=[],lids=[],black=mat(0x201711,{roughness:.415}),copper=mat(0x966044,{roughness:.831});
   const yarn=tex(0x998472,lin,.976,.003),straw=tex(0xc5ab83,lin,.97,.004);
   // A plump wool mat absorbs the steps in the blanket and the leather seat.
   const pad=group(root);
   grainBox(pad,0,-.022,0,.507,.106,.341,yarn,.044,0,.227,4);
   roundSeam(pad,0,-.011,0,.51,.346,.044,straw,.0038,-Q);
   grainBox(pad,0,.018,0,.486,.041,.321,straw,.018,0,.237,3);
   const badge=group(pad,-.128,-.004,.175);
   box(badge,0,0,0,.067,.028,.005,leather,.002);
   nameplate(badge,0,0,.0029,.056,.022,inkMap(324,132,'#77533c','#eee0c4','小 满'),.001);
   // Leave both resting places made up. The empty cushion shares geometry
   // and textures with the occupied one. Only the cat casts contact shade.
   bundle(pad);
   const spare=pad.clone();spare.visible=false;decor.add(spare);
   const shade=canvasMap(256,160,(c,w,h)=>{
    const pool=(x,y,rx,ry,a)=>{
     c.save();c.translate(x*w,y*h);c.scale(rx*w,ry*h);
     const fade=c.createRadialGradient(0,0,.04,0,0,1);
     fade.addColorStop(0,'rgba(30,14,7,'+a+')');fade.addColorStop(1,'rgba(30,14,7,0)');
     c.fillStyle=fade;c.fillRect(-1,-1,2,2);c.restore()
    };
    pool(.46,.51,.45,.49,.82);pool(.32,.72,.28,.24,.65);
    pool(.60,.805,.112,.145,.76);pool(.789,.78,.115,.145,.78)
   });
   const contact=mesh(root,new T.PlaneGeometry(.474,.308),new T.MeshBasicMaterial({
    map:shade,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
   }),0,.039,0);
   contact.rotation.x=-Q;contact.castShadow=contact.receiveShadow=false;
   // Tapered shoulders, tucked haunches and two folded forepaws.
   const torso=ball(body,-.028,.131,-.032,.176,.12,.127,cat,47);
   torso.rotation.set(-.067,-.069,.04);
   ball(body,-.129,.141,-.011,.099,.107,.131,cat,38).rotation.z=.211;
   ball(body,-.077,.101,.058,.126,.073,.072,cat,32).rotation.y=.47;
   ball(body,.102,.154,.004,.084,.109,.092,cat,37).rotation.x=-.279;
   // Keep the bib behind the jaw throughout the nod, including a sideways
   // nuzzle. The neck narrows under the cheeks, above the collar.
   ball(body,.104,.119,.052,.066,.073,.056,cream,36);
   ball(body,.109,.16,.038,.054,.051,.047,cream,30);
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
      const rad=1+.01*roll(),ux=base[0]+x*scale[0]*rad,uy=base[1]+y*scale[1]*rad,uz=base[2]+z*scale[2]*rad;
      const k=.0023+roll()*.0035;
      xyz.push(ux-.00038,uy,uz-.0003,ux+.00038,uy,uz+.0003,ux+x*k,uy+y*k-.0021,uz+z*k);
      uv.push(u,v,u,v,u+.001,v)
    }
    const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3));shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shape.computeVertexNormals();
    const fiber=new T.MeshStandardMaterial({map:mat.map,side:T.DoubleSide,roughness:.97});
    mesh(g,shape,fiber,0,0,0).castShadow=false
   }
   guard(mask,2400,[0,0,0],[.091,.081,.078],tabby);
   guard(body,4180,[-.028,.131,-.032],[.176,.12,.127],cat);
   // A shallow, convex lens within an almond-shaped rim. Paint the fibres
   // radially around the pupil, shading the iris beneath the upper lid.
   const irisTexture=canvasMap(256,256,(c,w,h)=>{
    const tint=c.createRadialGradient(128,128,43,128,128,123);
    for(const [f,color] of [[0,'#47311a'],[.29,'#b58236'],[.63,'#a29254'],[.86,'#675832'],[1,'#211c18']])tint.addColorStop(f,color);
    c.fillStyle=tint;c.fillRect(0,0,w,h);
    for(let i=0;i<680;i++){
     const a=tau*roll(),dx=Math.cos(a),dy=Math.sin(a),start=45+roll()*40,end=86+roll()*27;
     strokePath(c,[[128+start*dx,128+start*dy],[128+end*dx,128+end*dy]],i%2?'#fce2a157':'#28150f61',.43+roll()*.96)
    }
    c.fillStyle='#0e100f';c.beginPath();c.ellipse(128,128,59,108,0,0,tau);c.fill();
    const sky=c.createLinearGradient(0,0,0,h);
    for(const [f,color] of [[0,'#150e07ee'],[.24,'#393e469c'],[.38,'#8a9aa53e'],[.42,'#4360791f'],[.49,'#16151a17'],[.76,'#ffdd8c09'],[1,'#211e194e']])sky.addColorStop(f,color);
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    c.fillStyle='#dfeaee98';c.fillRect(65,66,14,24);c.fillRect(82,63,21,23);
    c.fillStyle='#fff3dc';c.beginPath();c.arc(96,71,7,0,tau);c.fill();
    c.fillStyle='#f6e5bb95';c.beginPath();c.arc(155,165,4,0,tau);c.fill()
   });
   const iris=new T.MeshStandardMaterial({map:irisTexture,roughness:.14,emissiveMap:irisTexture,emissive:0x9c9475});
   const lens=new T.PlaneGeometry(1,1,29,17),vert=lens.attributes.position,st=lens.attributes.uv;
   for(let i=0;i<vert.count;i++){
    const x=st.getX(i)*2-1,y=(st.getY(i)*2-1)*Math.pow(1-x*x,.72);
    vert.setXYZ(i,x*.0156,y*.0113,.0017+.0048*(1-x*x-y*y*.75));
    st.setXY(i,.5+x*.575,.5+y*.438)
   }
   lens.computeVertexNormals();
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
    ball(eye,0,0,.0008,.01635,.0118,.004,black,24);
    mesh(eye,lens,iris,0,0,0);
    tube(eye,[[-.015,.001,.0023],[-.009,.0088,.0037],[0,.0116,.0037],[.009,.0088,.0037],[.015,.001,.0023]],.00085,black,20);
    lids.push(tube(socket,[[-.016,.001,.002],[0,-.0027,.005],[.016,.001,.002]],.00117,black,18));
    for(let k=0;k<3;k++)tube(mask,[[side*.048,.023-k*.002,.061],[side*.059,.03-k*.002,.073],[side*(.071+.006*k),.046-k*.007,.08]],.00023,cream,9);
    ball(mask,side*.0156,-.029,.071,.023,.018,.019,cream,25);
    for(let j=0;j<7;j++)ball(mask,side*(.011+.014*roll()),-.02-.014*roll(),.089,.00077,.00072,.00072,copper,8);
    for(let j=0;j<6;j++){
     const h=.009*(j-3);
     tube(mask,[[side*.023,-.026+h*.262,.088],[side*.05,-.023+h*.6,.096],[side*(.091+roll()*.023),-.036+1.34*h,.116+roll()*.017]],.000311,cream,10)
    }
    tube(mask,[[0,-.032,.089],[side*.009,-.039,.087],[side*.019,-.038,.087]],.00076,copper,11)
   }
   ball(mask,0,-.042,.057,.024,.016,.023,cream,22);
   const nose=ball(mask,0,-.017,.091,.0107,.0072,.005,mat(0x955e56,{roughness:.4}),22);
   const np=nose.geometry.attributes.position;
   for(let i=0;i<np.count;i++)np.setX(i,np.getX(i)*(.774+.46*np.getY(i)));
   nose.geometry.computeVertexNormals();
   rod(mask,[0,-.023,.09],[0,-.035,.089],.00073,copper,6);
   // A worn red collar and a small slotted bell.
   const collar=mat(0x69372c,{roughness:.86});
   ring(still,.106,.131,.034,.074,.0056,collar,Q);
   ring(still,.106,.122,.112,.007,.0015,brass);
   ball(still,.106,.111,.119,.0101,.0101,.0101,brass,19);
   box(still,.106,.108,.129,.0016,.008,.001,black);
   for(const o of [still,body,mask,tip,...ears,...eyes])bundle(o);
   root.visible=false;
   return {root,body,tip,eyes,ears,lids,head,spare}
 }
 let sample=null;
 // One mesh and one set of maps. The lookout copies the groups and
 // animation pivots, keeping its lamp and its blink separate from the cabin.
 function porch(parent,lamp){
   if(!model)model=build();
   // The passenger's fur uses the cabin environment, not the overcast
   // exterior lights. Queue that variant before the first close-up too.
   const previous=renderer.getRenderTarget();
   try{
     renderer.setRenderTarget(target);
     renderer.compile(model.root,cam,scene)
   }finally{renderer.setRenderTarget(previous)}
   const twins=new Map(),coats=new Map();
   function copy(o){
     const twin=o.clone(false);twins.set(o,twin);
     if(o.isMesh){
       twin.castShadow=false;twin.receiveShadow=false;
       const m=o.material;
       if(m.isMeshStandardMaterial){
         if(!coats.has(m)){
           const lit=m.clone();
           // Direct light from the lantern, plus dim bounce from the wool.
           // Work in view space with the fur normal after the bump map.
           lit.onBeforeCompile=sh=>{
             sh.uniforms.porchLamp={value:lamp};
             sh.fragmentShader='uniform vec4 porchLamp;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
               vec3 toLamp=(viewMatrix*vec4(porchLamp.xyz,1.)).xyz+vViewPosition;
               float lightLevel=porchLamp.w/(.182+dot(toLamp,toLamp));
               float beam=max(0.,dot(normal,normalize(toLamp)));
               vec3 amber=vec3(1.,.54,.26);
               outgoingLight+=amber*diffuseColor.rgb*(.071+.477*beam)*lightLevel;
               outgoingLight+=amber*pow(max(0.,dot(normal,normalize(normalize(toLamp)+normalize(vViewPosition)))),42.)*.023*lightLevel;
               #include <opaque_fragment>
             `)
           }
           coats.set(m,lit)
         }
         twin.material=coats.get(m)
       }
     }
     for(const child of o.children)twin.add(copy(child));
     return twin
   }
   const root=copy(model.root),{body,head,ears,lids,eyes,tip}=model;
   parent.add(root);root.visible=true;
   root.position.set(-.033,-.215,.147);root.rotation.set(0,-.189,0);
   const face=twins.get(head);
   return t=>{
     const nap=.83*smooth((Math.sin(.383*t+2.44)-.52)*2.76);
     const blink=Math.max(0,1-Math.abs((t+2.58)%6.183-.258)/.19);
     const wave=.5+.5*Math.sin(2.647*t+.342*Math.cos(t));
     face.position.set(.116,.214-.034*nap+.005*wave,.054+.018*nap);
     face.rotation.set(-.14+.293*nap+.061*Math.sin(1.344*t),.186-.13*nap+.144*Math.sin(.792*t),.085*Math.sin(1.1*t)-.11*nap,'YXZ');
     twins.get(body).scale.set(1,1+.024*wave,1+.012*wave);
     twins.get(tip).rotation.set(0,.152*Math.sin(2.07*t),.194*Math.sin(3.53*t));
     for(const i of [0,1]){
       const eye=twins.get(eyes[i]);
       eye.scale.y=.031+.965*(1-blink)*(1-nap);eye.visible=eye.scale.y>.226;
       twins.get(lids[i]).visible=!eye.visible;
       twins.get(ears[i]).rotation.z=(i?-1:1)*(.24+.19*Math.max(0,Math.cos(1.781*t+i))**17)
     }
   }
 }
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
    let phase=0,noise=0,hum=0,peak=0;
    for(let i=0;i<count;i++){
     const t=i/rate,breath=Math.sin(3.75*t-.36),rateHz=25.14+1.79*breath+.67*Math.sin(7*t)+.38*Math.sin(17*t);
     phase+=rateHz*tau/rate;
     noise=.917*noise+.083*(roll()*2-1);
     const hit=Math.pow(.5+.5*Math.cos(phase),5);
     const throat=.126*Math.sin(phase*2)+.142*Math.sin(phase*3+.56)+.242*Math.sin(phase*4+.91)+.206*Math.sin(phase*5+.283)+.052*Math.sin(phase*7-.15);
     const bell=.058*Math.exp(-t*9)*Math.sin(tau*1330*t)+.027*Math.exp(-t*10)*Math.sin(tau*1738*t);
     hum=hum*.68+(throat*(hit+.22)+.93*noise*(.153+hit))*.32;
     const envelope=smooth(t/.21)*smooth((length-t)/.76)*(.438+.562*Math.sqrt(Math.abs(breath)));
     ch[i]=hum*envelope+bell;peak=Math.max(peak,Math.abs(ch[i]))
    }
    if(peak>.86)for(let i=0;i<count;i++)ch[i]*=.86/peak
   }
   const voice=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
   const p=model.root.position,dx=p.x-cam.position.x,dz=p.z-cam.position.z;
   pan.pan.value=.784*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.hypot(dx,dz,.71);
   gain.gain.value=.339/(1+.41*cam.position.distanceTo(p));
   voice.buffer=sample;voice.connect(pan);pan.connect(gain);gain.connect(room);
   voice.onended=()=>{voice.disconnect();pan.disconnect();gain.disconnect();if(lastSong?.voice===voice)lastSong=null};
   lastSong={voice,gain};voice.start()
 }
 const area=new T.Box3(V(-.243,.014,-.156),V(.233,.314,.19)),ray=new T.Ray(),point=V(),inv=new T.Matrix4();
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
   const mode=S.catRoam?4:S.catSpot,rest=player==='sofa'?1:settlementsMod.warmSpot(S,dusk);
   const options=spots.concat('自己找暖处').map((name,i)=>btn(name,'catloc',i,mode===i?'chosen':'')).join('');
   const whereNow=S.catSpot===3?'独处中':S.catSpot===2&&player==='passenger'?'窗边沙发，等你起身':spots[displaySpot()];
   const text=S.catRoam?(rest!==displaySpot()?'等你走开一会儿，它想去'+spots[rest]+'。':
    rest===0?'小满窝在窗边，尾巴尖搭在毯子上。':has('quilt')?'小满在雪绒冬被上蜷成一团。':'小满喜欢避风的床尾。')+
    '手动安置会让它留在原处。':'选「自己找暖处」，小满会在沙发和床尾间换窝。离线也不用照料。';
   return rowBox('leaf','同行的小满 · '+whereNow,text,options+(S.catSpot===3?'':btn('蹲下看看','catVisit','','main')))
 }
 function displaySpot(){
   if(S.catSpot===2&&player==='passenger')return 0;
   if(S.catRoam&&player==='sofa')return 1;
   return S.catSpot
 }
 function change(spot,roam){
   const oldSpot=S.catSpot,oldRoam=S.catRoam;
   S.catSpot=spot;S.catRoam=roam;
   if(!storedTrip&&!fieldTrial&&!saveRoad()){
    S.catSpot=oldSpot;S.catRoam=oldRoam;
    return false
   }
   unseen=0;return true
 }
 function place(n){
   if(!S.catHome||!Number.isInteger(n)||n<0||n>4)return;
   const auto=n===4;
   const spot=auto?(S.catSpot<2?S.catSpot:settlementsMod.warmSpot({...S,catSpot:0,catRoam:true},dusk)):n;
   const moved=spot!==S.catSpot;
   if(!change(spot,auto))return sayRoad('这次安置未能保存，小满仍在原处。请到旅记导出备份。',true);
   if(moved){
    stroke=-12;hush();
    if(player==='kitten')teleport('walk')
   }
   sayRoad(auto?'两处垫子都铺好了。白天靠窗，入夜往床尾挪。':
    n===3?'给小满留一点自己的时间。':'已把小满的软垫放在'+spots[n]+'。');
   if(n!==3)note([659,784],.011)
 }
 function visit(){
   if(!S.catHome||S.catSpot===3||inMotion||S.travel||flight.active)return;
   if(player==='sofa'&&S.catRoam&&S.catSpot!==1&&!change(1,true))return sayRoad('无法保存安置，请到旅记导出备份。',true);
   const id=S.catSpot,[x,y,z]=anchor(id,S.furniture,has('quilt'));
   // Kneel in the aisle, outside the arm rest and the bed. The same point
   // remains clear for standing up, even after changing the furniture plan.
   const [a,h,b]=id===0?[x+.232,.909,-.43]:id===1?[x-.791,1.155,-.114]:[-4.224,1.177,.012];
   const yaw=Math.atan2(a-x,b-z),pitch=Math.atan2(y+.151-h,Math.hypot(a-x,b-z));
   exits.kitten=[a,b,yaw];closeModal();
   teleport('kitten',()=>msg('点击小满或按 E 摸摸它，按 C 起身。',3150),[a,h,b,yaw,pitch,43])
 }
 const frame=new T.Frustum(),vp=new T.Matrix4(),limit=new T.Sphere(V(),.415);
 function inFrame([x,y,z]){
   limit.center.set(x,y+.125,z);
   return frame.intersectsSphere(limit)
 }
 function wander(t,dt,plan,quilt){
   // Require both cushions, ears, whiskers and a small border to be off
   // screen continuously. Never catch up on time spent in another tab.
   if(!S.catRoam||S!==lastSave||!where||t-stroke<6||terminal||inMotion||S.travel||
     flight.active||tour.active||benchmark.active||citySky||paneTrial||bedView()||incidentRepeat()||
     player==='kitten'||player==='sofa'||document.hidden||(!savedOK&&!storedTrip&&!fieldTrial)){
    unseen=0;return
   }
   const next=settlementsMod.warmSpot(S,dusk);
   if(next===S.catSpot){unseen=0;return}
   frame.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   if(inFrame(sofas[plan])||inFrame(anchor(1,plan,quilt))){unseen=0;return}
   unseen+=dt;
   if(unseen>=3.2){
    unseen=0;
    if(!change(next,true))roadHUD()
   }
 }
 function layDown(node,[x,y,z,yaw]){
   node.position.set(x,y,z);node.rotation.y=yaw;node.visible=true
 }
 function tick(t,dt){
   if(!S.catHome||S.catSpot===3){
    if(model?.root.visible){
     model.root.visible=model.spare.visible=false;renderer.shadowMap.needsUpdate=true;
     hush();where='';stroke=-12;unseen=0
    }
    return
   }
   if(!model)model=build();
   const {root,body,head,tip,eyes,ears,lids,spare}=model;
   const plan=interiors.previewPlan??S.furniture??0,bedding=has('quilt');
   wander(t,dt,plan,bedding);
   // Stand aside during the covered seat transition. The saved choice
   // remains in force when the player gets up.
   const id=displaySpot();
   const key=id+':'+plan+':'+bedding+':'+S.catRoam;
   if(where!==key||lastSave!==S){
    where=key;lastSave=S;stroke=-12;unseen=0;hush();
    layDown(root,anchor(id,plan,bedding));
    if(S.catRoam)layDown(spare,anchor(1-id,plan,bedding));else spare.visible=false;
    root.updateWorldMatrix(true,false);inv.copy(root.matrixWorld).invert();renderer.shadowMap.needsUpdate=true
   }
   if(lastSong&&(muted||document.hidden))hush();
   const elapsed=t-stroke,affection=smooth(elapsed/.38)*smooth((5.3-elapsed)/1.87);
   // As the evening cools, tuck the chin onto the forepaws. Wake before
   // leaning into a stroke and settle again after the purr has finished.
   const curled=id===1&&dayLook()>.31&&elapsed>6;
   doze=lerp(doze,+curled,1-Math.exp(-dt*(curled?.83:4.3)));
   const blink=Math.max(0,1-Math.abs((t+.8)%5.53-.205)/.21);
   const close=smooth((Math.sin(t*.406+.95)-.42)*2.7),nuzzle=affection*Math.sin(3.12*elapsed);
   const breath=.5+.5*lerp(Math.sin(2.913*t+.5*Math.cos(t)),Math.sin(1.96*t),doze);
   body.scale.y=1+breath*.022;body.scale.z=1+breath*.011;
   const earTwitch=Math.max(0,Math.cos(1.335*t))**18;
   for(let i=0;i<2;i++){
    const s=i?1:-1;
    ears[i].rotation.z=-s*(.24+.07*Math.sin(.754*t)+.21*earTwitch*(i?1:.1)+.14*affection);
    const awake=(1-.925*affection)*(1-.794*close)*(1-doze);
    eyes[i].scale.y=.031+.965*(1-blink)*awake;eyes[i].visible=eyes[i].scale.y>.226;
    lids[i].visible=!eyes[i].visible;eyes[i].position.y=-.0028*(1-awake)
   }
   from.copy(cam.position).applyMatrix4(inv);
   const toward=clamp(Math.atan2(from.x-.113,from.z-.027),-1.12,.77);
   const f=1-Math.exp(-dt*3.45);
   head.rotation.order='YXZ';
   head.rotation.y=lerp(head.rotation.y,lerp(toward*(.41+.46*affection)+.057*Math.sin(t*1.169)+.159*nuzzle,-.295,doze),f);
   head.rotation.x=lerp(head.rotation.x,lerp(-.283+.342*close-.166*affection+.036*Math.sin(.83*t),.242,doze),f);
   head.rotation.z=lerp(.068*Math.cos(.76*t)+.207*nuzzle,-.164,doze);
   head.position.y=lerp(.213+.021*affection-.017*close,.174,doze)+.0042*breath;
   head.position.x=.116+.014*nuzzle-.013*doze;head.position.z=lerp(.055+.016*close,.087,doze);
   tip.rotation.z=.104*Math.sin(2.92*t)+.325*Math.sin(5.89*t)*affection;
   tip.rotation.y=.114*Math.sin(2.202*t)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();unseen=0}});
 animators.push(tick);
 return {hit,use,panel,place,visit,porch}
})();
