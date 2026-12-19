// Six shelf-sized packages. A loose model has its foot at y=0, front artwork facing +Z.
// Textures are drawn once in print coordinates, with the join at the rear of the sleeve.
const drinkModels=(()=>{
 const sizes=[[.0345,.226],[.046,.318],[.033,.116],[.034,.209],[.038,.142],[.0315,.17]];
 const paper='#eee4cb',ink='#17393c',gold='#c79d5f';
 const silver=mat(0xd6d2bd,{roughness:.29,metalness:.6});
 const shadow=mat(0x181918,{roughness:.42});
 const maps=new Map();
 const texture=(key,w,h,draw)=>{
  if(!maps.has(key))maps.set(key,canvasMap(w,h,draw));
  return maps.get(key)
 };
 function pigment(c,str,x,y,size,color=ink,font='Georgia',weight=600){
  c.fillStyle=color;c.font=weight+' '+size+'px '+font+', SimSun, serif';
  c.textBaseline='middle';c.textAlign='center';c.fillText(str,x,y)
 }
 function disc(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function stroke(c,color,x,y,a,b,d=2){
  c.strokeStyle=color;c.lineWidth=d;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
 }
 function peaks(c,w,h,palette,y){
  // Contour layers of a woodcut panorama. Left and right edges meet at the seam.
  for(let k=0;k<palette.length;k++){
   c.beginPath();c.moveTo(0,h);
   for(let x=0;x<=w;x+=2){
    const a=tau*x/w;
    const d=Math.abs(Math.sin(3*a+.7*k+.64))*.54+.26*Math.sin(7*a+1.37*k)+.095*Math.cos(16*a+k)+.047*Math.sin(42*a+2*k)+.021*Math.sin(115*a-.3*k);
    c.lineTo(x,h*(y+.092*k+.16*d))
   }
   c.lineTo(w,h);c.fillStyle=palette[k];c.fill()
  }
 }
 function leaves(c,x,y,mir){
  c.save();c.translate(x,y);c.scale(mir,1);
  c.strokeStyle='#586441';c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(29,-108,146,-252);c.stroke();
  for(let j=0;j<8;j++){
   const t=j/8;
   c.save();c.translate(58*t+88*t*t,-216*t-36*t*t);c.rotate((j%2?.54:-.78)+.32*t);c.scale(1-.48*t,1-.44*t);
   c.fillStyle=['#425940','#7e905e','#597550'][j%3];
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-35,-45,2,-77,2,-114);c.bezierCurveTo(10,-92,31,-46,0,0);c.fill();
   stroke(c,'#e4dfaa96',0,-2,3,-98,1.8);c.restore()
  }
  c.restore()
 }
 function backPrint(c,h,i,color){
  c.fillStyle=color;
  const lines=['雾岭山泉水','雾岭山泉水','夜航碳酸饮料','春涧无糖绿茶','牧野纯牛奶','迟岸冷萃咖啡'];
  pigment(c,lines[i],865,h*.3,21,color,'SimSun');
  pigment(c,'开封后请尽快饮用',865,h*.4,15,color,'sans-serif',400);
  stroke(c,color,783,h*.48,947,h*.48);
  let n=0;
  for(let x=795;x<934;){
   const s=1+(n*11%4);c.fillRect(x,h*.54,s,h*.15);x+=s+(++n%3)+1
  }
  pigment(c,'0  7402  061'+i+'  23',865,h*.75,15,color,'monospace');
  pigment(c,'营养成分表',155,h*.26,21,color,'SimSun');
  for(let j=0;j<4;j++){
   stroke(c,color,65,h*(.33+.1*j),245,h*(.33+.1*j),1);
   pigment(c,['每 100 mL','能量','蛋白质','脂肪'][j],113,h*(.38+.1*j),15,color,'sans-serif',400);
   const rows=['含量',[0,0,178,0,268,5][i]+' kJ',i===4?'3.4 g':'0 g',i===4?'3.7 g':'0 g'];
   pigment(c,rows[j],203,h*(.38+.1*j),15,color,'sans-serif',400)
  }
 }
 function label(i){
  return texture('label'+i,1024,512,(c,w,h)=>{
   c.fillStyle=[paper,'#d8e4df','#882f29','#d9dbb9',paper,'#31201c'][i];c.fillRect(0,0,w,h);
   const light=i===2||i===5;
   if(i<2){
    disc(c,548,300,49,'#be794c');
    peaks(c,w,h,i?['#97adb2','#607f8a','#34616c','#193c49']:['#9cb8b5','#5e8a89','#366669',ink],.54);
    pigment(c,'W U L I N G',512,58,27,ink);
    pigment(c,'雾 岭',512,151,103,ink,'SimSun',800);
    pigment(c,'天 然 饮 用 水',512,232,29,ink,'SimSun');
    pigment(c,i?'1.5 L':'550 mL',512,451,35,paper);
    for(let k=0;k<6;k++)stroke(c,paper,463+5*k,304+7*k,599-4*k,304+7*k,2)
   }else if(i===2){
    const sky='#351f27';
    disc(c,512,128,72,sky);disc(c,534,108,35,'#e2b775');
    c.fillStyle=paper;c.beginPath();c.moveTo(507,72);c.lineTo(507,162);c.lineTo(451,162);c.closePath();c.fill();
    c.beginPath();c.moveTo(514,96);c.lineTo(514,162);c.lineTo(549,162);c.fill();
    for(let j=0;j<3;j++)stroke(c,paper,462+9*j,168+j*7,566-j*8,168+j*7);
    pigment(c,'夜 航',512,259,91,paper,'SimSun',800);
    pigment(c,'NIGHTFALL',512,333,37,paper);
    pigment(c,'原 味 可 乐',512,383,28,paper,'SimSun');
    pigment(c,'COLA   ·   330 mL',512,452,22,'#edd2a0')
   }else if(i===3){
    peaks(c,w,h,['#b6bd91','#97a57d','#748657','#485a3e'],.68);
    leaves(c,636,467,1);leaves(c,386,467,-1);
    pigment(c,'S P R I N G',512,65,27,'#324934');
    pigment(c,'春',512,158,102,ink,'SimSun',800);pigment(c,'涧',512,265,102,ink,'SimSun',800);
    c.fillStyle='#99452e';c.fillRect(585,241,35,65);pigment(c,'无',602,260,23,paper);pigment(c,'糖',602,288,23,paper);
    pigment(c,'原 叶 绿 茶',512,353,28,ink,'SimSun');
    pigment(c,'500 mL',512,463,31,paper)
   }else{
    const sun='#d3a568';
    disc(c,512,129,67,sun);
    for(let i=0;i<9;i++)stroke(c,'#31201c',437,126+i*8,586,126+i*8,2+i*.52);
    pigment(c,'迟 岸',512,261,96,paper,'SimSun',800);
    pigment(c,'冷 萃 咖 啡',512,339,27,paper,'SimSun');
    pigment(c,'COLD BREW',512,403,30,gold);
    pigment(c,'300 mL',512,453,22,paper);
    for(let j=0;j<12;j++){
     c.strokeStyle='#ad8455';c.lineWidth=1.8;c.beginPath();
     for(let x=280;x<745;x+=3)if(x<425||x>599)c.lineTo(x,135+j*5+9*Math.sin(j*.25+x*.035));else c.moveTo(x,135+j*5);
     c.stroke()
    }
   }
   backPrint(c,h,i,light?paper:ink);
   for(const y of [12,h-12])stroke(c,light?gold:'#997e4f',0,y,w,y,5)
  })
 }
 function cartonLabel(){
  return texture('carton',512,896,(c,w,h)=>{
   c.scale(2,2);w/=2;h/=2;
   c.fillStyle='#eee9d6';c.fillRect(0,0,w,h);
   const blue='#284a61';
   pigment(c,'M E A D O W',128,48,17,blue);
   pigment(c,'牧野',128,125,84,blue,'SimSun',800);
   pigment(c,'纯 牛 奶',128,200,30,blue,'SimSun');
   disc(c,181,273,31,'#c7934c');
   peaks(c,w,h,['#a0b7b8','#647e8c','#284a61'],.6);
   c.fillStyle='#ede3c6';
   c.fillRect(76,278,34,32);c.fillRect(52,285,23,25);c.fillRect(95,255,7,24);
   c.fillStyle=blue;c.beginPath();c.moveTo(72,279);c.lineTo(92,259);c.lineTo(115,279);c.fill();c.fillRect(83,288,8,22);c.fillRect(97,289,6,8);
   c.fillStyle='#234259';c.fillRect(0,353,w,95);
   pigment(c,'PASTURE MILK',128,377,18,paper);pigment(c,'250 mL',128,417,23,paper);
   stroke(c,blue,0,8,w,8,4)
  })
 }
 const print=map=>new T.MeshStandardMaterial({map,roughness:.46,metalness:.08});
 function wrap(g,r,bottom,top,m){
  return mesh(g,new T.CylinderGeometry(r,r,top-bottom,64,1,true,-pi),m,0,(top+bottom)/2,0)
 }
 // The body shell and the drink have separate draw passes. Small highlights on the
 // blow-moulded ridges suggest reflected window dividers without a refraction pass.
 function glaze(color,opacity){
  const m=new T.MeshStandardMaterial({color,roughness:.14,transparent:true,opacity,depthWrite:false});
  m.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eye=normalize(vViewPosition);
    float rim=pow(1.-max(dot(eye,normal),0.),2.);
    vec3 bounce=reflect(-eye,normal);
    float bar=pow(max(0.,1.-abs(bounce.x+.74)*7.),3.)+pow(max(0.,1.-abs(bounce.x-.84)*11.),2.);
    bar*=1.-smoothstep(.46,.76,abs(bounce.y));
    outgoingLight+=vec3(.78,.85,.89)*(.29*rim+.54*bar);
    diffuseColor.a=min(.95,diffuseColor.a+.36*rim+.32*bar);
    #include <opaque_fragment>`)
  };
  return m
 }
 const dew=texture('dew',512,512,(c,w,h)=>{
  let state=1786;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<690;i++){
   const x=random()*w,y=random()*h,r=.6+2.85*random()**5;
   disc(c,x,y,r,'#15191977');disc(c,x+.03*r,y+.25*r,.8*r,'#dbede89b');disc(c,x-.21*r,y-.5*r,.32*r,'#fffff8')
  }
 });
 function make(i){
  const [r,h]=sizes[i],root=new T.Group(),fixed=group(root),seal=group(root),opened=group(root);
  let fill=null,beads=null;
  function condensation(y,z){
   const m=basic(0xffffff,{map:dew,transparent:true,depthWrite:false});
   beads=wrap(root,r+.00038,y,z,m);beads.renderOrder=6
  }
  function cap(g,rad,height,color){
   const m=mat(color,{roughness:.36,metalness:i===5?.44:.08});
   cyl(g,0,height*.5,0,rad,height,m,rad,64);
   ring(g,0,height-.00065,0,rad-.00035,.00056,m,Q);
   ring(g,0,height+.00007,0,rad*.78,.00025,m,Q);
   // Scalloped knurling catches the light along the edge of the closure.
   for(let k=0;k<54;k++){
    const a=tau*k/54;
    box(g,rad*Math.sin(a),height*.46,rad*Math.cos(a),.00048,height*.78,.00036,m).rotation.y=a
   }
  }
  if(i===2){
   // Deep-drawn can with a recessed punt, rolled double seam and hinged pull ring.
   lathe(fixed,0,0,0,[[0,.006],[.022,.006],[.024,0],[.026,0],[.029,.005],[.032,.008],[r,.011],
    [r,.101],[.032,.104],[.029,.109],[.0275,.111],[.0275,.115],[.025,.115],[.024,.112],[0,.112]],silver,64);
   ring(fixed,0,.1148,0,.0275,.0012,silver,Q);ring(fixed,0,.112,0,.021,.00042,silver,Q);
   wrap(fixed,r+.00012,.011,.101,print(label(i)));
   ball(opened,0,.1122,.012,.010,.00038,.0069,shadow);
   const lip=ring(fixed,0,.11223,.012,.0083,.00036,silver,Q);lip.scale.set(1.19,.8,1);
   cyl(fixed,0,.113,0,.002,.0024,silver);
   for(const g of [opened,seal]){
    const pull=group(g,0,.1127,0);pull.rotation.x=g===opened?.57:.02;
    const tab=ring(pull,0,.0008,-.0108,.0066,.00138,silver,Q);
    tab.scale.set(1,1.18,.49);
    box(pull,0,.00088,.0005,.012,.0012,.010,silver,.00055)
   }
   condensation(.013,.099)
  }else if(i===4){
   const waxed=mat(0xe7e1ce,{roughness:.57}),blue=mat(0x213f55);
   const w=.057,d=.049,b=.101,rise=.027;
   box(fixed,0,b*.5,0,w,b,d,waxed,.0011,2);
   const art=print(cartonLabel());
   for(const side of [1,-1]){
    surface(fixed,0,b*.5,side*(d*.5+.00014),w-.001,b-.0008,art,side===1?0:pi);
    const m=texture('cartonSide',256,512,(c,x,y)=>{
     c.fillStyle='#e9e4d0';c.fillRect(0,0,x,y);
     c.save();c.translate(-26,0);backPrint(c,y,4,'#24495d');c.restore();
     pigment(c,'MEADOW  /  07',128,78,22);c.fillStyle='#234259';c.fillRect(0,406,x,106);
     pigment(c,'纯 牛 奶',128,459,31,paper)
    });
    surface(fixed,side*(w*.5+.00013),b*.5,0,d-.001,b-.0008,print(m),side*Q);
    const roof=box(fixed,0,b+rise*.5,side*d*.25,w,.002,Math.hypot(rise,d*.5),waxed,.00065);
    roof.rotation.x=side*Math.atan2(rise,d*.5);
    const wing=new T.Shape();wing.moveTo(-d/2,b);wing.lineTo(d/2,b);wing.lineTo(0,b+rise);wing.closePath();
    mesh(fixed,new T.ShapeGeometry(wing),waxed,side*w*.495,0,0,0,side*Q);
    rod(fixed,[side*w*.5,b+.0007,0],[side*w*.5,b+rise,0],.00045,waxed)
   }
   box(fixed,0,.134,0,w,.016,.002,waxed,.0008);
   box(fixed,0,.14,0,w+.0002,.002,.0023,blue,.0003);
   const spout=g=>{const a=group(g,.009,b+rise*.5,.01225);a.rotation.x=Math.atan2(rise,d*.5);return a};
   const neck=spout(fixed);
   cyl(neck,0,.0028,0,.010,.0054,waxed);
   ring(neck,0,.0055,0,.0085,.00075,waxed,Q);
   cyl(neck,0,.00565,0,.0077,.00025,shadow);
   cap(spout(seal),.011,.009,0x244963)
  }else{
   const coffee=i===5,tea=i===3;
   const mouth=coffee?.0136:tea?.0155:.013;
   const capH=coffee?.011:.017;
   const neck=h-capH-.004;
   const lo=h*(coffee?.17:.315),hi=h*(coffee?.635:.665);
   const shoulder=coffee?.69*h:tea?.785*h:.766*h;
   const wall=[[0,.005],[r*.57,.005],[r*.75,.001],[r*.87,0],[r*.955,.002],[r,.006]];
   if(!coffee){
    const bands=i===1?6:4;
    for(let j=0;j<bands;j++){
     const y=lerp(.012,lo-.006,j/(bands-1));
     wall.push([r,y-.0024],[r-.0016,y-.0006],[r-.0016,y+.0007],[r,y+.0026])
    }
   }
   wall.push([r,lo],[r,hi]);
   if(!coffee)wall.push([r,hi+.002],[r-.0012,hi+.004],[r,hi+.006]);
   wall.push([r,shoulder],[r*.97,lerp(shoulder,neck,.22)],[r*.88,lerp(shoulder,neck,.42)],
    [mouth+.004,lerp(shoulder,neck,.7)],[mouth+.0008,lerp(shoulder,neck,.83)],
    [mouth,neck],[mouth,h-.005],[mouth-.002,h-.004],[mouth-.002,neck]);
   const shell=lathe(root,0,0,0,wall,glaze(coffee?0x743314:tea?0xc0ae61:0x9cb5ba,coffee?.61:tea?.28:.22),64);
   shell.renderOrder=5;
   const tint=coffee?0x623011:tea?0xabb372:0xb4cbd1;
   const rimMat=mat(tint,{roughness:.22});
   ring(fixed,0,.003,0,r*.93,.0012,rimMat,Q);
   ring(fixed,0,neck,0,mouth+.0007,.0013,rimMat,Q);
   ring(fixed,0,h-.0045,0,mouth-.001,.001,rimMat,Q);
   if(!coffee){
    for(let j=0;j<2;j++)ring(fixed,0,h-.008-.0035*j,0,mouth,.0008,rimMat,Q+.072)
   }
   cyl(fixed,0,neck+.002,0,mouth+.0014,.0025,mat([0x274851,0x244154,0,0x485639,0,0x49352b][i]));
   cyl(fixed,0,h-.006,0,mouth-.002,.0008,shadow);
   const cover=group(seal,0,h-capH-.00032,0);
   cap(cover,mouth+.0017,capH,[0x345764,0x2c4349,0,0x4e5e35,0,0xb89054][i]);
   wrap(fixed,r+.00014,lo,hi,print(label(i)));
   condensation(.008,shoulder);
   // Fill vertices rise in vertical columns. The meniscus remains horizontal on
   // a tilted bottle, constrained by the shoulder and by the moulded foot.
   const liquid=new T.MeshStandardMaterial({color:coffee?0x301709:tea?0xac661b:0x8fb4bc,
    roughness:.18,transparent:true,opacity:coffee?.96:tea?.86:.64,depthWrite:false});
   const inner=r-.0023;
   const fluid=mesh(root,new T.CylinderGeometry(inner,inner,1,56,14),liquid,0,0,0);
   fluid.renderOrder=4;
   const geom=fluid.geometry,xyz=geom.attributes.position,normal=geom.attributes.normal;
   const start=xyz.array.slice(),base=.006,max=lerp(shoulder,neck,.68);
   const taper=1-(mouth+.0015)/inner;
   geom.boundingSphere=new T.Sphere(V(0,h*.5,0),Math.hypot(r,h*.5));
   // Average a tilted fill across circular strips. Near empty, clipping the
   // plane at the bottom without adjusting its height would create extra liquid.
   const strips=Array.from({length:20},(_,j)=>{
    const x=(j+.5)/10-1;
    return {z:x*inner,area:Math.sqrt(1-x*x)}
   });
   const total=strips.reduce((s,p)=>s+p.area,0);
   function levelAt(f,slope){
    const rise=Math.abs(slope)*inner;
    if(rise<(max-base)*Math.min(f,1-f))return lerp(base,max,f);
    let lo=base-rise,hi=max+rise;
    for(let n=0;n<12;n++){
     const mid=(lo+hi)/2;
     let amount=0;
     for(const p of strips)amount+=p.area*clamp(mid+p.z*slope-base,0,max-base);
     if(amount<(max-base)*f*total)lo=mid;else hi=mid
    }
    return (lo+hi)/2
   }
   let previous=-1,angle=0,heading=0;
   fill=(f,t,yaw)=>{
    fluid.visible=f>.0001;
    if(!fluid.visible||f===previous&&t===angle&&yaw===heading)return;
    previous=f;angle=t;heading=yaw;
    const lean=clamp(t,-1.43,1.43),slope=Math.tan(lean),level=levelAt(f,slope);
    const ny=Math.cos(lean),nz=-Math.sin(lean),sin=Math.sin(yaw),cos=Math.cos(yaw);
    for(let j=0;j<xyz.count;j++){
     const x=start[j*3],z=start[j*3+2],u=start[j*3+1]+.5;
     const y=lerp(base,clamp(level+(z*cos-x*sin)*slope,base,max),u);
     const ratio=1-taper*T.MathUtils.smoothstep(y,shoulder,max);
     xyz.setXYZ(j,x*ratio,y,z*ratio);
     if(u===1&&normal.getY(j)>.05)normal.setXYZ(j,-nz*sin,ny,nz*cos)
    }
    xyz.needsUpdate=true;normal.needsUpdate=true
   }
  }
  for(const g of [fixed,seal,opened])batch(g);
  const milkPivot=i===4?V(.009,.116,.01225):null,turned=V();
  function update(fraction,open,temperature,tilt=0,twist=0,yaw=0){
   if(i!==2){
    // The milk cap is mounted on a sloped top. Use its own axis to unscrew.
    const axis=i===4?.834:0;
    seal.rotation.set(axis,-twist*3.6,0,'XYZ');
    if(axis)seal.rotateX(-axis);
    const rise=.012*twist+.04*twist**4;
    seal.position.set(0,rise*Math.cos(axis),rise*Math.sin(axis));
    if(milkPivot)seal.position.add(milkPivot).sub(turned.copy(milkPivot).applyQuaternion(seal.quaternion));
   }
   seal.visible=!open;opened.visible=!!open;
   if(fill)fill(clamp(fraction,0,1),tilt,yaw);
   if(beads){
    const cold=1-T.MathUtils.smoothstep(temperature,4,18);
    beads.visible=cold>.01;beads.material.opacity=.82*cold
   }
  }
  update(1,false,20);
  return {root,height:h,radius:r,update}
 }
 return {make}
})();
