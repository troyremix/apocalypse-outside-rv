// A shallow, removable meal shelf above the four low tins on the right.
const lunchBox=(()=>{
 const x=-fx-.39,y=1.794,z=1.13,root=group(decor,x,y,z,pi);
 const meals={
  stew:[0x985e46,'#894633'],bun:[0xb58b4e,'#955d22'],
  salad:[0x677e65,'#405f47'],pie:[0x887068,'#754336']
 };
 const bounds=new T.Box3(V(x-.147,y,z-.08),V(x+.147,y+.065,z+.073));
 const caster=new T.Raycaster(),pt=V(),hits=[];
 const slide=group(root);
 let body,label,lid,last='',look=false,extension=0;
 root.visible=false;
 function print(id){
  const c=label.image.getContext('2d'),ink=meals[id][1];
  c.save();
  c.fillStyle='#f3e5c6';c.fillRect(0,0,720,160);
  c.fillStyle='rgba(103,68,36,.10)';
  for(let j=1;j<=2700;j++)c.fillRect((j*37+j*j)%720,(j*617+Math.floor(j/21))%160,1+j%4,1);
  c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(10,10,700,140);
  c.fillStyle=ink;c.beginPath();c.arc(88,80,54,0,tau);c.fill();
  c.strokeStyle='#fff3d5';c.lineWidth=6;c.lineCap='round';c.lineJoin='round';
  c.translate(88,80);
  const stamp=d=>c.stroke(new Path2D(d));
  if(id==='stew')stamp('M-34 0H34 Q26 28 0 28 T-34 0 M-18 -12Q-23 -18 -16 -26 M0 -12Q-5 -21 2 -32 M18 -12Q13 -18 20 -26');
  if(id==='pie')stamp('M-34 -6Q0 -44 34 -6L23 20H-23Z M-34 -6H34 M-13 3L-11 15 M0 3V15 M13 3L11 15');
  if(id==='bun')stamp('M-28 20Q-49 -16 -7 -21 Q34 -27 36 8Q36 20 23 20Z M-18 -18L-11 -4 M-2 -20L5 -7 M14 -19L21 -6');
  if(id==='salad')stamp('M-20 20Q-44 -24 29 -28Q28 39 -20 20 M-28 30L14 -13 M-5 5L-6 -9 M-5 5L9 6');
  c.fillStyle='#43382c';c.textAlign='center';c.textBaseline='middle';
  c.font='bold 90px "Microsoft YaHei",sans-serif';c.fillText(pantry[id][0],333,6,490);
  c.restore();label.needsUpdate=true
 }
 function build(){
  const previous=seed,shelf=new T.Group();body=new T.Group();
  box(shelf,.009,-.0035,-.002,.356,.007,.162,nickel,.002);
  box(shelf,.009,-.003,.079,.354,.005,.002,brass,.0008);
  // Fixed runners sit beside the tray so the soup cans still clear it from below.
  const rails=new T.Group();
  for(const side of [-1,1]){
   const rx=.009+side*.181;
   box(rails,rx,.002,-.002,.006,.018,.161,nickel,.002);
   box(shelf,rx-side*.004,.003,-.002,.003,.009,.156,bronze,.001);
   cyl(rails,rx,.002,.079,.002,.002,brass,.002,12,Q)
  }
  batch(rails);root.add(rails);
  const shade=canvasMap(256,128,c=>{
   c.shadowColor='#20170d';c.shadowBlur=10;c.fillStyle='#221c16';
   c.beginPath();c.roundRect(24,17,208,94,19);c.fill()
  });
  surface(shelf,0,.0002,0,.334,.156,basic(0xffffff,{map:shade,transparent:true,opacity:.75,depthWrite:false}),0,-Q);
  lid=new T.MeshStandardMaterial({metalness:.12,roughness:.31});
  const cream=mat(0xe2dac5,{roughness:.3,metalness:.1});
  box(body,0,.024,0,.282,.048,.13,cream,.012,4);
  box(body,0,.043,0,.286,.004,.134,nickel,.002);
  box(body,0,.046,0,.284,.003,.132,rubber,.001);
  box(body,0,.053,0,.288,.011,.136,lid,.005,3);
  box(body,0,.059,0,.26,.004,.111,lid,.002);
  roundSeam(body,0,.061,0,.176,.088,.017,lid,.00125,-Q);
  for(const s of [-.106,.106]){
   box(body,s,.062,0,.018,.003,.134,leather,.001);
   box(body,s,.034,.068,.018,.056,.004,leather,.0016);
   box(body,s,.034,-.068,.018,.056,.004,leather,.0016);
   for(const side of [-1,1]){
    for(let j=-6;j<=6;j++)box(body,s+side*.006,.0636,j*.009,.0006,.0004,.0045,taupe);
    for(const h of [.012,.018,.05,.056])box(body,s+side*.006,h,.0701,.00065,.0037,.0004,taupe)
   }
   rim(body,s,.034,.07,.026,.025,.004,.002,.002,brass);
   rod(body,[s-.014,.035,.072],[s+.014,.035,.072],.0016,nickel);
   for(const h of [.014,.054])cyl(body,s,h,.0705,.002,.0016,brass,.002,12,Q)
  }
  label=canvasMap(720,160,()=>{});
  box(body,0,.023,.065,.168,.037,.001,cream,.0004);
  nameplate(body,0,.023,.0656,.167,.036,label,.001);
  batch(body);body.scale.y=.92;batch(shelf);slide.add(shelf,body);root.updateWorldMatrix(true,true);seed=previous
 }
 animators.push((t,dt)=>{
  const id=S.boxedDish;
  root.visible=open>.002&&!!meals[id];
  if(!root.visible){extension=0;return}
  if(!body)build();
  if(last!==id){lid.color.setHex(meals[id][0]);print(id);last=id}
  const next=clamp(extension+dt*(look&&open>.87?1.65:-2.8),0,1);
  const reach=.115*next*next*(3-2*next);
  if(reach!==slide.position.z){
   extension=next;slide.position.z=reach;slide.updateWorldMatrix(true,true);
   bounds.min.z=z-reach-.08;bounds.max.z=z-reach+.073
  }
 });
 function hit(ray){
  if(!fridge||open<.82||!root.visible||last!==S.boxedDish||ray.direction.z<=0||!ray.intersectBox(bounds,pt))return null;
  // Reject oblique rays coming through the bottom of the metal shelf.
  if(ray.origin.z<bounds.min.z&&ray.at((bounds.min.z-ray.origin.z)/ray.direction.z,pt).y<y)return null;
  caster.ray.copy(ray);caster.far=2.45;hits.length=0;caster.intersectObject(body,true,hits);
  return hits.length?{kind:'lunchBox',name:'取出'+pantry[last][0],t:hits[0].distance}:null
 }
 function focus(cam){
  const reach=slide.position.z;
  cam.position.set(x+.17,y+.076+reach*1.04,z-.65-reach*.66);
  cam.lookAt(x+.005,y+.031,z-.036-reach);
  cam.fov=2*Math.atan(Math.max(.118,.213/cam.aspect)/.585)*180/pi
 }
 return {hit,focus,setInspecting(on){look=on}}
})();
