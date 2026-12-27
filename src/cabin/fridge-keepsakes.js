// A small enamel workshop. Artwork is printed in local millimetres, then
// mounted on solid metal rims. Share the original door hinge and materials.
const fridgeKeepsakes=(()=>{
 const rack=group(door,-.618,0,.03656),M=dayPlanMod.magnets;
 const inks=new Map(),pieces=new Map(),shades=new Map();
 const trim=new T.MeshStandardMaterial({color:0xb39a71,metalness:.79,roughness:.344});
 const silver=new T.MeshStandardMaterial({color:0xc1c1af,metalness:.76,roughness:.29});
 const lacquer=new T.MeshStandardMaterial({color:0x813d30,metalness:.23,roughness:.31});
 const enamelBlue=new T.MeshStandardMaterial({color:0x526d70,metalness:.21,roughness:.31});
 function ink(id){
  if(inks.has(id))return inks.get(id);
  const [w,h,r]=M.size(id);
  const tex=canvasMap(w*3,h*3,c=>{
   const cream='#eddfbe',brass='#c89f64',milk='#faf0dc',ink='#273b3b',pine='#284d47',red='#934633',blue='#35576a',light='#92aaa7';
   const fill=(x,y,b,d,t,k=0)=>{c.fillStyle=t;c.beginPath();c.roundRect(x,y,b,d,k);c.fill()};
   const dot=(x,y,v,t,a=v)=>{c.fillStyle=t;c.beginPath();c.ellipse(x,y,v,a,0,0,tau);c.fill()};
   const path=(points,t,line)=>{
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    if(line){c.strokeStyle=t;c.lineWidth=line;c.stroke()}else{c.fillStyle=t;c.fill()}
   };
   const text=(v,x,y,f,t,b=w-20,font='Georgia,SimSun,serif')=>{
    c.font='bold '+f+'px '+font;c.fillStyle=t;c.textAlign='center';c.fillText(v,x,y,b)
   };
   const frame=(d,t,k=1.1)=>{
    c.strokeStyle=t;c.lineWidth=k;c.beginPath();
    c.roundRect(d,d,w-2*d,h-2*d,Math.max(2,r-d));c.stroke()
   };
   const stamp=(x,y,v)=>{
    c.save();c.translate(x,y);c.rotate(-.28);c.globalAlpha=.89;
    c.lineWidth=1.5;c.strokeStyle=red;c.beginPath();c.arc(0,0,16,0,tau);c.stroke();
    text(v,0,4,10,red,26);c.restore()
   };
   c.scale(3,3);c.lineJoin='round';c.lineCap='round';
   fill(0,0,w,h,cream);
   if(id===1){
    fill(0,0,w,26,pine);text('NORTH  LINE     /    白 鸟 湾',101,19,12,cream);
    text('日  落  前',46,47,11,pine,57);text('末 班 车',48,72,19,ink,72);
    path([[95,31],[95,80]],pine,1);text('18 : 40',143,60,23,ink);
    text('SUNSET    •    BAY',143,75,9,red);stamp(175,64,'检 票');frame(6,pine)
   }else if(id===2){
    fill(0,0,w,h,blue);dot(69.5,69.5,57,light);dot(69.5,69.5,54,blue);
    c.save();c.translate(69.5,63);
    for(let i=0;i<6;i++){
     path([[0,0],[0,-40]],cream,3.4);path([[-10,-31],[0,-21],[10,-31]],cream,3);
     path([[0,-14],[9,-10],[12,-7]],brass,2.2);c.rotate(pi/3)
    }
    c.restore();text('FROST',69.5,112,10,cream);frame(6,cream)
   }else if(id===3){
    fill(0,0,w,27,red);text('A I R     /     登 机 牌',73,19,13,cream);
    c.setLineDash([4,4]);path([[160,7],[160,86]],blue,1);c.setLineDash([]);
    path([[22,54],[37,50],[42,34],[46,34],[45,49],[58,48],[64,42],[66,42],[65,54],[66,65],[64,65],[58,59],[45,58],[46,74],[42,74],[37,57]],blue);
    text('GATE',104,46,10,red);text('B 07',104,67,19,ink);
    for(let j=0;j<17;j++)fill(171+2.6*j,37,1+(j*7%4)*.4,26,ink);
    text('ONE WAY',193,77,9,ink);frame(5,ink)
   }else if(id===4||id===7){
    fill(0,0,w,h,'#282421');
    for(let j=0;j<12;j++)for(const y of [7,h-14])fill(9+j*(w-22)/12,y,7,6,cream,1.7);
    if(id===4){
     const g=c.createLinearGradient(0,19,0,h-19);g.addColorStop(0,'#334657');g.addColorStop(1,'#cc946b');fill(14,19,w-28,h-38,g);
     dot(115,46,13,'#f8d598');path([[14,85],[42,42],[53,57],[65,49],[99,83],[135,55],[157,76],[157,108],[14,108]],'#384348');
     path([[31,60],[42,42],[53,57],[42,52]],cream);
     for(let i=0;i<3;i++){
      const line=[];for(let x=14;x<=157;x+=2)line.push([x,75+9*i+Math.sin(x*.067+2*i)*7]);
      path([...line,[157,108],[14,108]],['#9b9690','#bbb4a5','#dad7c4'][i])
     }
     text('A  /  04',42,104,9,ink)
    }else{
     fill(14,18,w-28,h-36,red);dot(48,51,27,cream);dot(48,51,4,red);
     for(let i=0;i<5;i++)dot(48+15*Math.cos(i*tau/5),51+15*Math.sin(i*tau/5),6,ink);
     text('午夜场',117,50,18,cream,72);text('C I N E M A',117,66,10,cream)
    }
   }else if(id===5){
    fill(0,0,w,h,pine);frame(7,brass,2);frame(11,brass,.9);
    dot(53.5,25,9,brass);dot(53.5,25,5,ink);
    text('COAST',53.5,51,13,cream);text('207',53.5,98,39,cream);
    for(const y of [113,121,129])for(let n=0;n<4;n++)path([[22+n*16,y],[30+n*16,y-4],[38+n*16,y]],brass,2)
   }else if(id===6){
    fill(0,0,w,h,'#934e35');frame(6,cream);frame(11,brass);
    path([[35,47],[30,25],[52,39],[75,38],[97,25],[96,53]],cream);
    dot(65.5,63,37,cream,31);dot(48,64,3.5,ink,5);dot(80,64,3.5,ink,5);dot(64,71,4,red,2.7);
    for(let i=-1;i<=1;i++){
     path([[44,73+i*3],[24,73+i*7]],ink,1.3);path([[85,73+i*3],[105,73+i*7]],ink,1.3)
    }
    text('小 满',65.5,109,14,cream)
   }else if(id===8){
    fill(0,0,w,h,'#ede0b9');frame(6,red,2);
    fill(12,12,w-24,83,blue,3);dot(115,30,11,brass);
    for(let i=0;i<7;i++){
     const x=25+i*18,y=41+6*(i*5%3);
     dot(x,y-4,7.7,ink);dot(x,y,6,'#edc295');dot(x,y+24,9,cream,16)
    }
    fill(12,73,w-24,22,'#90593b');fill(69,72,21,7,cream,4);
    text('值 班 室   /   合 影',79,113,12,red)
   }else if(id===12){
    fill(0,0,w,h,blue);frame(4,brass,2.3);frame(8,cream,.94);
    const cx=68,cy=58;
    dot(cx,cy,40,brass);dot(cx,cy,37,pine);
    for(let j=0;j<12;j++){
     const a=tau*j/12,x=cx+38*Math.cos(a),y=cy+38*Math.sin(a);
     path([[cx,cy],[x,y]],cream,1);fill(x-4,y,8,7,j%2?red:cream,2);fill(x-2.6,y+1,5,2,ink)
    }
    path([[48,100],[cx,cy],[88,100]],brass,3);
    dot(cx,cy,8,brass);dot(cx,cy,5,red);
    text('松 岭   ·   07',68,115,11,cream)
   }else if(id===13){
    fill(0,0,w,h,'#805939');frame(4,brass,2.2);
    fill(7,7,w-14,h-14,ink,3);frame(10,'#c8a874',.9);
    for(const x of [14,w-14])for(const y of [14,h-14]){dot(x,y,2.5,brass);dot(x,y,1,ink)}
    path([[36,66],[39,39],[42,66]],cream);
    for(let i=0;i<3;i++){
     c.save();c.translate(39,41);c.rotate(i*tau/3-.32);
     path([[0,0],[3,-6],[0,-24],[-1.7,-6]],cream);c.restore()
    }
    dot(39,41,3,brass);path([[21,68],[32,66],[46,68],[58,66]],light,1.6);
    text('T-04',99,49,28,cream);text('外 海 风 场',99,66,11,brass)
   }else if(id===14){
    fill(0,0,w,h,'#67422b');frame(4,brass,2);frame(8,'#e3bb83',.8);
    dot(54.5,54.5,43,'#9d5337');dot(54.5,54.5,37,ink);
    for(const x of [25,84])path([[x,65],[x,46],[x-7,55],[x,50],[x+7,55]],brass,2);
    path([[56,20],[58,39],[66,35],[73,53],[65,66],[47,69],[35,57],[37,39],[44,45]],'#d38a50');
    path([[55,39],[60,53],[64,51],[64,63],[55,68],[45,65],[45,53],[50,57]],cream);
    text('03',54.5,83,15,milk);dot(13,54,2.5,brass);dot(96,54,2.5,brass)
   }else if(id===15){
    fill(0,0,w,h,pine);frame(5,brass,1.3);frame(7,'#d9c28a',.6);
    dot(36,15,4.3,brass);dot(36,15,2.5,ink);
    path([[43,92],[37,78],[36,61]],'#d6ad60',2.1);
    c.save();c.translate(36,78);c.rotate(-.18);
    for(let j=0;j<24;j++){
     const a=(j-12)*.092,b=a+.098;
     const vein=k=>{const t=(45-19*Math.abs(k)+2*Math.cos(k*17))*(Math.abs(k)<.09?.73:1);return [Math.sin(k)*t,-Math.cos(k)*t]};
     path([[0,0],vein(a),vein(b)],j%3?'#d6a448':'#edca73');
     path([[0,0],vein(a)],'#ad8237',.48)
    }
    c.restore();
    text('银 杏',36,110,12,cream);text('Nº 12',36,123,8,brass)
   }else if(id===9){
    fill(0,0,w,h,pine);frame(6,brass,2);frame(10,cream,.9);
    path([[18,62],[45,35],[57,47],[85,21],[120,62]],'#72908a');
    path([[61,44],[85,21],[99,38],[86,32],[79,39],[76,36]],milk);
    fill(29,52,68,27,cream,5);path([[86,57],[108,57],[119,71],[119,79],[86,79]],cream);
    for(let x of [36,55,74,94])fill(x,58,14,9,blue,1);
    for(let x of [47,101]){dot(x,78,8,ink);dot(x,78,4,brass)}
    text('07',140,77,34,cream,43);text('S N O W   R O A D',82,96,9,cream)
   }else if(id===10){
    fill(0,0,w,h,'#75422e');frame(6,brass,2);frame(11,cream);
    fill(62,13,6,13,brass);fill(51,24,28,5,ink,2);dot(65,61,34,'#f1c477',33);
    for(let i=-3;i<=3;i++){
     const dx=Math.sqrt(34*34-i*i*64);path([[65-dx,61+8*i],[65+dx,61+8*i]],'#ad6d31',1.4)
    }
    fill(52,92,26,5,ink,2);text('初 灯',65,111,10,cream)
   }else{
    fill(0,0,w,h,red);frame(6,brass,2);frame(11,cream,.9);
    for(let x=60;x<95;x+=14){
     c.beginPath();c.moveTo(x,39);c.bezierCurveTo(x+10,26,x-7,28,x+1,18);c.strokeStyle=cream;c.lineWidth=2.6;c.stroke()
    }
    dot(74,57,47,14,ink);fill(39,48,70,34,cream,11);
    dot(74,48,35,7,cream);dot(74,48,30,5,brass);fill(49,59,50,3,red,1);
    text('一 锅 热 汤',74,99,12,milk)
   }
   // Fine pinholes in the fired enamel and a rubbed inner edge.
   let seed=431+id;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   for(let i=0;i<2100;i++)fill(rand()*w,rand()*h,.22+rand()*.8,.34,rand()<.6?'#30261b26':'#fff3cf28');
   frame(3,'#e5c892ac',1)
  });
  inks.set(id,tex);return tex
 }
 function shadow(round){
  if(!shades.has(round)){
   const map=canvasMap(224,224,c=>{
    c.fillStyle='#fff';c.filter='blur(5px)';c.beginPath();
    c.roundRect(12,12,200,200,round?100:7);c.fill()
   });
   shades.set(round,basic(0x120e09,{map,transparent:true,opacity:.64,depthWrite:false}))
  }
  return shades.get(round)
 }
 function imprint(item,p){
  if(item.src===p.src&&item.note===p.note&&item.day===p.day&&item.place===p.place&&item.frame===p.frame)return;
  const map=item.map,c=map.image.getContext('2d'),image=new Image();
  item.pin.material=(p.frame+p.day)%2?lacquer:enamelBlue;
  Object.assign(item,{image,src:p.src,note:p.note,day:p.day,place:p.place,frame:p.frame});
  c.setTransform(3,0,0,3,0,0);
  c.fillStyle='#e9dec7';c.fillRect(0,0,277,201);
  c.fillStyle='#a99c89';c.fillRect(9,16,259,146);
  c.fillStyle='#44453f';c.font='bold 10px SimSun,serif';c.fillText('第 '+p.day+' 天    /    '+p.place,12,178,235);
  c.fillStyle='#705846';c.font='10px KaiTi,SimSun,serif';c.fillText(p.note||dayPlanMod.album.frames[p.frame][0],12,191,252);
  c.fillStyle='#fff1d164';c.fillRect(0,0,277,1);map.needsUpdate=true;
  image.onload=()=>{
   if(image!==item.image)return;
   c.drawImage(image,10,17,257,144);map.needsUpdate=true
  };
  image.onerror=()=>{
   if(image!==item.image)return;
   c.fillStyle='#ede0cc';c.font='12px SimSun,serif';c.fillText('相纸受潮',112,94);map.needsUpdate=true
  };
  image.src=p.src
 }
 function mount(id){
  const [width,height,radius]=M.size(id),w=width*.001,h=height*.001,r=radius*.001;
  const root=group(rack),photo=M.isPhoto(id),round=width===height&&radius===width/2;
  const shade=surface(root,.002,-.003,.00038,w*1.12,h*1.12,shadow(round));
  const map=photo?canvasMap(width*3,height*3,()=>{}):ink(id);
  const front=new T.MeshStandardMaterial({color:0xfffaf0,map,roughness:photo?.66:.34,metalness:photo?0:.08,emissive:0xfff7e7,emissiveMap:map});
  let pin;
  if(photo){
   // The fastener presses the top flat. A millimetre of curl at the foot
   // and slightly lifted corners cast a narrow contact shadow on the door.
   const paper=new T.PlaneGeometry(w,h,14,14),position=paper.attributes.position;
   for(let i=0;i<position.count;i++){
    const x=2*position.getX(i)/w,y=.5-position.getY(i)/h;
    position.setZ(i,.00082+y*y*y*(.0015+.0032*x*x)+.00055*x*x)
   }
   paper.computeVertexNormals();
   // The opaque door covers the back. Reuse the front-lit enamel program.
   mesh(root,paper,front,0,0,0);
   cyl(root,0,.086,.006,.014,.010,trim,.015,34,Q);
   pin=cyl(root,0,.086,.0117,.012,.0037,lacquer,.012,34,Q);
   ring(root,0,.086,.0128,.0118,.00076,trim)
  }else{
   const metal=[2,3,9].includes(id)?silver:trim;
   const shell=new T.ExtrudeGeometry(rectPath(0,0,w-.003,h-.003,r-.0015),{
    depth:.0066,bevelEnabled:true,bevelSize:.00135,bevelThickness:.00145,bevelSegments:3,curveSegments:12
   });
   mesh(root,shell,metal,0,0,.00155);
   face(root,0,0,.00976,w-.005,h-.005,r-.0025,front);
   rim(root,0,0,.00965,w-.0028,h-.0028,r-.0014,.0016,.0009,metal);
   if(id===5)ring(root,0,.052,.011,.008,.00145,trim)
  }
  root.traverse(o=>{if(o.isMesh)o.castShadow=false});
  const item={id,root,front,map,shade,pin};
  pieces.set(id,item);return item
 }
 function dispose(item){
  item.image=null;item.src=null;item.root.removeFromParent();
  item.root.traverse(o=>o.geometry?.dispose());item.front.dispose();item.map.dispose();
  pieces.delete(item.id)
 }
 function sync(list){
  const ids=new Set(list.map(p=>p.id));
  for(const item of pieces.values()){
   item.root.visible=ids.has(item.id);
   if(!item.root.visible&&M.isPhoto(item.id))dispose(item)
  }
  for(const p of list){
   const item=pieces.get(p.id)||mount(p.id);
   if(M.isPhoto(p.id))imprint(item,M.photo(S,p.id));
   item.root.visible=true;pose(p)
  }
  rack.visible=list.length>0
 }
 function pose(p,lift=0){
  const item=pieces.get(p.id);if(!item)return;
  item.root.position.set(.001*p.x,.001*p.y,lift);
  item.shade.position.set(.002+lift*.18,-.003-lift*.57,.00038-lift);
  item.root.rotation.z=p.r*pi/180
 }
 function light(editing){
  for(const item of pieces.values())if(item.root.visible){
   item.front.emissiveIntensity=editing?.38:.088+.058*level
  }
 }
 return {sync,pose,light,ink}
})();
