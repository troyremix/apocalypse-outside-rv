import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const $=id=>document.getElementById(id),pi=Math.PI,tau=2*pi,Q=pi/2, V=(...a)=>new T.Vector3(...a),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
let seed=512951;
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const canvas=$('stage'),touch=matchMedia('(pointer:coarse)').matches;
async function awake(){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:"high-performance",preserveDrawingBuffer:false});
 if(!gl)throw Error("请在开启硬件加速的 Chrome 或 Edge 中打开此文件。");
 const renderer=new T.WebGLRenderer({canvas,context:gl,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(67,innerWidth/innerHeight,.027,180);cam.rotation.order='YXZ';
 scene.background=new T.Color(0x999a98);
 const ray=new T.Raycaster(),clock=new T.Clock(),forward=V();
 const mats=new Map(),cache=new Map(),items=[],panels=[],shines=[],lamps=[],emit=[],fogs=[],animators=[];
 let high=!touch,muted=true,rain=false,lit=true,awakeTime=0,wet=0,level=1,tea=1,fridge=false,open=0,lightSet=true,player='walk',poseTime=0,terminal=false;
 const sk=new T.TextureLoader(),[sheet,forest,citySnow,cityRain,bayPlates,firPlates,ashPlates,...stopMaps]=await Promise.all(window.PLATES.map(x=>sk.loadAsync(x)));
 const ice=citySnow,flood=cityRain;
 for(const tex of [sheet,forest,citySnow,cityRain,bayPlates,firPlates,ashPlates,...stopMaps]){tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4}
 const onfloor=new T.Group(),decor=new T.Group(),far=new T.Group(),vfx=new T.Group();
 scene.add(onfloor,decor,far,vfx);
 function group(parent=onfloor,x=0,y=0,z=0,ry=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=ry;return g}
 function mat(c,o={}){
  if(c?.isMaterial)return c;
  const key=c+JSON.stringify(o);
  if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color:c,roughness:.69,...o}));
  return mats.get(key)
 }
 function basic(c,more={}){return new T.MeshBasicMaterial({color:c,...more})}
 function litColor(hex,brightness=2,off=.08){
  const a=basic(hex),c=a.color.clone();emit.push({a,c,brightness,off});a.color.copy(c).multiplyScalar(brightness);return a
 }
 function mesh(g,geo,m,x,y,z,rx=0,ry=0,rz=0){
  const a=new T.Mesh(geo,mat(m));a.position.set(x,y,z);a.rotation.set(rx,ry,rz);g.add(a);
  a.receiveShadow=true;a.castShadow=!a.material.transparent&&!a.material.isMeshBasicMaterial;return a
 }
 function box(g,x,y,z,w,h,d,m,r=0,n=1){
  const geo=r>0?new RoundedBoxGeometry(w,h,d,n,r):new T.BoxGeometry(w,h,d);
  return mesh(g,geo,m,x,y,z)
 }
 function cyl(g,x,y,z,r,h,m,rt=r,seg=28,rx=0,rz=0){
  return mesh(g,new T.CylinderGeometry(rt,r,h,seg),m,x,y,z,rx,0,rz)
 }
 function ball(g,x,y,z,a,b,c,m,seg=24){const it=mesh(g,new T.SphereGeometry(1,seg,Math.max(7,seg/2|0)),m,x,y,z);it.scale.set(a,b,c);return it}
 function ring(g,x,y,z,r,t,m,rx=0,ry=0,arc=tau,n=44){return mesh(g,new T.TorusGeometry(r,t,8,n,arc),m,x,y,z,rx,ry)}
 function tube(g,pts,r,m,n=22){
  return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,8,false),m,0,0,0)
 }
 function rod(g,a,b,r,m,seg=12){
  const p=V(...a),q=V(...b),k=p.clone().lerp(q,.5),u=cyl(g,...k.toArray(),r,p.distanceTo(q),m,r,seg);u.quaternion.setFromUnitVectors(V(0,1,0),q.sub(p).normalize());return u
 }
 function lathe(g,x,y,z,profile,m,seg=48){return mesh(g,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),seg),m,x,y,z)}
 function rectPath(x,y,w,h,r){
  const p=new T.Shape();x-=w/2;y-=h/2;r=Math.min(w/2,h/2,r);
  p.moveTo(x+r,y);p.lineTo(x+w-r,y);p.absarc(x+w-r,y+r,r,-Q,0,false);
  p.lineTo(x+w,y+h-r);p.absarc(x+w-r,y+h-r,r,0,Q,false);p.lineTo(x+r,y+h);
  p.absarc(x+r,y+h-r,r,Q,pi,false);p.lineTo(x,y+r);p.absarc(x+r,y+r,r,pi,pi+Q,false);return p
 }
 function rim(g,x,y,z,w,h,r,b,d,m){
  const s=rectPath(0,0,w,h,r);s.holes.push(rectPath(0,0,w-2*b,h-2*b,Math.max(r-b,.001)));
  return mesh(g,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:9}),m,x,y,z)
 }
 function surface(g,x,y,z,w,h,m,ry=0,rx=0){
  let a=mesh(g,new T.PlaneGeometry(w,h),m,x,y,z,rx,ry);a.castShadow=false;return a
 }
 function face(g,x,y,z,w,h,r,m){
  const q=new T.ShapeGeometry(rectPath(0,0,w,h,r),10),v=q.attributes.position;
  for(let j=0;j<v.count;j++)q.attributes.uv.setXY(j,.5+v.getX(j)/w,.5+v.getY(j)/h);
  const a=mesh(g,q,m,x,y,z);a.castShadow=false;return a
 }
 function batch(g){
  g.updateWorldMatrix(true,true);const groups=new Map(),remove=[];
  g.traverse(a=>{if(!a.isMesh||a.material.transparent||a.material.isShaderMaterial)return;
   let key=a.material.id+':'+a.castShadow;
   if(!groups.has(key))groups.set(key,{mat:a.material,shadow:a.castShadow,geos:[]});
   let q=a.geometry;if(q.index)q=q.toNonIndexed();
   q.applyMatrix4(a.matrixWorld);if(q.attributes.uv1)q.deleteAttribute('uv1');
   groups.get(key).geos.push(q);remove.push(a);
  });
  for(const a of remove)a.removeFromParent();
  for(const {mat,shadow,geos} of groups.values()){
   if(!geos.length)continue;
   const geo=geos.length===1?geos[0]:mergeGeometries(geos,false);
   const a=new T.Mesh(geo,mat);a.castShadow=shadow;a.receiveShadow=true;g.add(a)
  }
 }
 function canvasMap(w,h,draw){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const c=el.getContext('2d');draw(c,w,h);const m=new T.CanvasTexture(el);m.colorSpace=T.SRGBColorSpace;m.anisotropy=6;return m
 }
 const grain=canvasMap(256,256,(c,w,h)=>{let d=c.createImageData(w,h);for(let j=0;j<d.data.length;j+=4){const v=230+rng()*25;d.data.set([v,v,v,255],j)}c.putImageData(d,0,0)});grain.wrapS=grain.wrapT=T.RepeatWrapping;
 function tile(i){
  // Copy the four swatches from the texture atlas to independent repeatable WebGL samplers.
  const map=canvasMap(620,620,(c,w,h)=>{const s=sheet.image.width/2;c.drawImage(sheet.image,(i%2)*s+4,Math.floor(i/2)*s+5,s-9,s-10,0,0,w,h)});
  map.wrapS=map.wrapT=T.MirroredRepeatWrapping;return map
 }
 const [wal,lin,hide,check]=[0,1,2,3].map(tile);
 // Surface grain follows the physical colour swatch. Fine grain is averaged at oblique angles.
 const microSurface=new Map();
 for(const swatch of [wal,lin,hide,check]){
   const w=swatch.image.width,h=swatch.image.height;
   const px=swatch.image.getContext('2d').getImageData(0,0,w,h).data;
   const height=new Float32Array(w*h),normal=new Uint8Array(w*h*4),rough=new Uint8Array(w*h*4);
   for(let i=0;i<height.length;i++)height[i]=(.23*px[4*i]+.68*px[4*i+1]+.09*px[4*i+2])/255;
   const cloth=swatch===lin||swatch===check;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,L=height[i-Math.min(1,x)],R=height[i+Math.min(1,w-x-1)],D=height[i-w*Math.min(y,1)],U=height[i+w*Math.min(h-y-1,1)];
    const dx=(L-R)*3.6,dy=(U-D)*3.6,len=127.5/Math.sqrt(1+dx*dx+dy*dy);
    normal.set([127.5+dx*len,127.5+dy*len,127.5+len,255],4*i);
    const cavity=(.25*(L+R+D+U)-height[i]);
    rough.set([0,clamp((cloth?247:232)+cavity*176+(cloth?9:33)*(.5-height[i]),166,255),0,255],4*i)
   }
   function dataTex(data){
    let t=new T.DataTexture(data,w,h,T.RGBAFormat,T.UnsignedByteType);t.flipY=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.needsUpdate=true;return t
   }
   microSurface.set(swatch,{normalMap:dataTex(normal),roughnessMap:dataTex(rough)})
 }
 function tex(c,map,rough=.69,bump=.002){
  if(!microSurface.has(map))return mat(c,{map,bumpMap:map,bumpScale:bump,roughness:rough});
  const k='swatch'+map.id+'-'+c+'-'+rough+'-'+bump;
  if(!mats.has(k)){
   const strength=(map===wal?78:105)*bump;
   mats.set(k,new T.MeshStandardMaterial({color:c,map,...microSurface.get(map),normalScale:new T.Vector2(strength,strength),roughness:rough}))
  }
  return mats.get(k)
 }
 const wood=tex(0xe1dace,wal,.46,.0025),dark=tex(0x928982,wal,.48,.002),oak=tex(0xfff4de,wal,.54,.003),floorM=tex(0xada198,wal,.58,.004),pale=tex(0xf5ede3,lin,.98,.003),taupe=tex(0xb7aca3,lin,.97,.004),sage=tex(0x69736c,lin,.98,.004),plaid=tex(0xf9ecde,check,.96,.004),leather=tex(0xc4aea0,hide,.59,.003),seat=tex(0x655854,hide,.56,.002);
 const ebony=mat(0x24221e,{roughness:.51}),rubber=mat(0x131511),enamel=mat(0x464840,{roughness:.38,metalness:.25}),paint=mat(0x373e38),clay=mat(0xb8ae99,{roughness:.49}),slate=mat(0x383737,{roughness:.42});
 const metal=(c,m=.77,r=.39)=>mat(c,{metalness:m,roughness:r});
 const brass=metal(0xb69a69),bronze=metal(0x776149),nickel=metal(0xa8a399),iron=metal(0x343330,.6,.42),ivory=mat(0xeee2c8,{roughness:.39});
 function grainBox(g,x,y,z,w,h,d,m,r=0,flow=0,units=1.55,n=1){
  const a=box(g,x,y,z,w,h,d,m,r,n),u=a.geometry.attributes.uv,p=a.geometry.attributes.position,nm=a.geometry.attributes.normal;
  const dx=rng(),dy=rng();
  for(let i=0;i<p.count;i++){
   const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),nx=Math.abs(nm.getX(i)),ny=Math.abs(nm.getY(i)),nz=Math.abs(nm.getZ(i));
   let l,v;
   if(ny>nx&&ny>nz){l=X;v=Z;if(flow===2)[l,v]=[v,l]}
   else if(nz>nx){l=X;v=Y;if(flow===1)[l,v]=[v,l]}
   else{l=Z;v=Y;if(flow===1)[l,v]=[v,l]}
   u.setXY(i,l/units+dx,v/units+dy);
  }
  return a
 }
 function lamp(g,x,y,z,power,radius,color=0xffce95){
  const l=new T.PointLight(color,power,radius,1.82);g.add(l);l.position.set(x,y,z);lamps.push([l,power]);return l
 }
 function action(kind,name,x,y,z,r=.28,reach=2){items.push({kind,name,center:V(x,y,z),r,reach})}
 function label(text,bg='#d1bd8d',fg='#363029',detail=''){
  let map=canvasMap(384,216,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(9,9,w-18,h-18);
    c.textAlign='center';c.fillStyle=fg;c.font='bold 53px Georgia';c.fillText(text,w/2,114);
    c.font='19px Georgia';c.fillText(detail,w/2,163)
  });return new T.MeshStandardMaterial({map,roughness:.84})
 }
 const sheen=litColor(0xffdea6,2.3,.11),strip=litColor(0xffca85,2.5,.08);
