// 北港 · 沉船湾    春望 / CHUN WANG
// The forefoot is grounded beyond N09's turning basin. Station 0 is the stem,
// +x runs aft, +z is the broken promenade. The wreck never rides the tide.
const strandedLiner=(()=>{
 const yaw=.601,origin=[-10.257,1.096,-34.23];
 const shell=0x273939,tar=0x172123,coal=0x101a1e,soot=0x373b37,wire=0x30383a,
  iron=0x526465,zinc=0x93968a,bone=0xcfc6a9,enamel=0xebe3cf,ochre=0xbe8643,
  oxide=0x854831,scab=0x52382d,brick=0xac4228,safety=0xe37733,glass=0x223740;
 const {sin,cos,abs,min,max}=Math;
 const smooth=T.MathUtils.smoothstep;
 const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
 const mix=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=p=>{const n=1/(Math.hypot(...p)||1);return [p[0]*n,p[1]*n,p[2]*n]};
 const right=[1,0,0],up=[0,1,0],out=[0,0,1];
 let seed=19374;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=list=>list[Math.floor(rand()*list.length)];

 // Lofted plating. The stem rakes out over a bulb, the bilge rounds into
 // the keel and the aft sections narrow under a counter stern.
 const sheer=x=>2.76+.893*(1-min(x/9,1))**2+.21*smooth(x,24,32);
 function side(x,y,s=1){
  const d=sheer(x)-y;
  const stem=1-smooth(x,0,8.6),counter=smooth(x,25,32),low=max(0,d-2.24);
  const a=x+stem*(.46*d-.84*Math.exp(-((d-5.04)**2)*1.53))-counter*low*.68;
  const bow=sin(Math.min(1,x/8.87)*Q);
  const half=(.049+3.25*bow**(.91+stem*d*.168))*(1-.093*smooth(d,1.7,4.5)-.89*smooth(d,4.5,7.28));
  return [a,y,s*half*(1-.393*counter)]
 }

 // One plate atlas, in station coordinates stretched over the actual ribs.
 // Each cut, scarf joint and rusty drain stays on the same plate as she lists.
 function paint(){
  return canvasMap(2048,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);
   for(const [t,v] of [[0,'#33464a'],[.074,'#1e3036'],[.338,'#18282e'],[.45,'#283337'],[.451,'#1b2323'],[.48,'#252b29'],[.481,'#82392b'],[.65,'#602d25'],[1,'#201e19']])g.addColorStop(t,v);
   c.fillStyle=g;c.fillRect(0,0,w,h);
   c.fillStyle='#c29859';c.fillRect(0,19,w,5);
   c.fillStyle='#97855c';c.fillRect(0,30,w,1.6);
   c.fillStyle='#583929';c.fillRect(0,0,w,5);
   for(let j=0;j<8;j++){
    let y=8+j*61;
    c.fillStyle='#101a20bb';c.fillRect(0,y,w,2);
    c.fillStyle='#e1c7a146';c.fillRect(0,y+2,w,1);
    for(let i=0;i<13;i++){
     let x=25+i*183+(j%2)*91;
     c.fillStyle=pick(['#d9bbb611','#21191925','#162f390f','#8c512611']);
     c.fillRect(x,y,183,61);
     c.fillStyle='#1014158a';c.fillRect(x,y,2,61);
     c.fillStyle='#a4b2ad6f';c.fillRect(x+2,y,1,61);
     for(let k=0;k<10;k++){
      c.fillStyle='#0b1619a0';c.fillRect(x+4,y+k*6.02+3,2,2);
      c.fillStyle='#c5ae8267';c.fillRect(x+4,y+k*6.02+3,2,.923)
     }
    }
   }
   c.textAlign='center';c.font='bold 67px "Microsoft YaHei",sans-serif';
   c.fillStyle='#151c1b';c.fillText('春  望',260,111,196);
   c.fillStyle='#f4dfae';c.fillText('春  望',259,109,196);
   c.font='bold 17px Arial,sans-serif';c.fillText('C H U N   W A N G',259,136,155);
   // Draught figures and the summer load line.
   c.font='bold 12px Arial';c.fillStyle='#d6c9a5';
   for(let i=1;i<8;i++){
    const u=46+i*2.6,v=153+i*29;
    c.fillRect(u,v,11,1.9);c.fillText(8-i,u+17,v+4)
   }
   c.strokeStyle='#c69f75';c.lineWidth=2.3;c.beginPath();c.arc(774,238,17,0,tau);c.stroke();
   c.fillRect(743,237,85,2);
   for(let j=0;j<5;j++)c.fillRect(816,216+j*9,15,2);
   function bleed(x,y,d,r){
    const tone=pick(['#8d3d20','#9c5b2d','#4f2f24','#c16936','#442822']);
    c.fillStyle=tone+'51';c.fillRect(x-r*.44,y,r,d*.23);
    for(let k=0;k<9;k++){
     const u=x+(rand()-.5)*r,dy=d*(.23+rand()*.77);
     c.fillStyle=tone+(k%3?'29':'73');
     c.beginPath();c.moveTo(u,y);c.lineTo(u+rand()*r*.37,y);c.lineTo(u+dy*.061,y+dy);c.fill()
    }
   }
   for(let j=0;j<318;j++){
    const x=w*rand(),b=rand();
    bleed(x,j%3===0?4:9+61*Math.floor(7*rand()),14+182*b*b,1+rand()**3*26)
   }
   for(let j=0;j<33;j++)bleed(429+j*39.68,83,46+108*rand(),7+rand()*15);
   bleed(68,54,249,34);bleed(114,144,202,35);bleed(329,21,148,13);
   // Steel tears branch at a rivet line. Oxide halos follow the lips,
   // with a dark core and a narrow line of fresh exposed steel.
   function split(x,y,dx,dy,n,size){
    c.beginPath();c.moveTo(x,y);
    for(let i=0;i<n;i++){
     x+=dx+(rand()-.5)*8;y+=dy+(rand()-.5)*8;c.lineTo(x,y);
     if(i%4===2){
      c.lineTo(x-.6*dy,y+.8*dx);c.lineTo(x-1.5*dy,y+dx+4);c.moveTo(x,y)
     }
    }
    c.lineJoin='round';
    for(let [a,col] of [[4.4,'#74351b6b'],[1.96,'#a067458c'],[1,'#10171bf3']]){
     c.lineWidth=a*size;c.strokeStyle=col;c.stroke()
    }
   }
   split(15,64,4.13,6.11,15,2.63);split(98,157,6.53,1.51,8,2.01);
   split(364,17,2.5,6.36,13,1.88);split(460,58,-6.56,3.429,12,2.55);
   split(514,143,5.03,4.56,16,3.1);split(517,148,-2.08,5.52,20,2.72);
   split(663,83,5.23,3.8,21,3.11);split(781,36,-3.77,5.047,15,2.11);
   for(let j=0;j<158;j++){
    const x=rand()*1096,y=rand()**1.51*327,r=2+rand()**2*12;
    c.fillStyle=pick(['#99452489','#ac694357','#4d281baa','#9c512b89']);
    for(let i=0;i<14;i++){
     const t=rand()*tau,f=rand();
     c.fillRect(x+cos(t)*f*r,y+sin(t)*f*r,.8+rand()*3,.84+rand()*5)
    }
   }
   // Salt has eaten through the painted name in islands, not uniformly.
   for(let j=0;j<213;j++){
    const x=rand()*188+157,y=rand()*82+44;
    c.fillStyle=pick(['#243034b6','#5134247c','#733825b9','#20262888']);
    c.fillRect(x,y,.46+rand()**3*8,.33+rand()**4*4)
   }
   for(let j=0;j<7200;j++){
    let x=rand()*w,y=rand()**1.38*h;
    c.fillStyle=pick(['#171d1f99','#d1824a73','#050b0d51','#d3bb8b39']);
    c.fillRect(x,y,.5+rand()**3*7,.4+rand()**3*4)
   }
  })
 }

 // Indexed builders append directly to a rigid batch, including open tubes,
 // ruled surfaces and folded sheets. No temporary scene nodes per fitting.
 function batchOf(parent,material,name){
  const pos=[],norm=[],tint=[],detail=[],indices=[],colors=new Map();
  function vertex(p,n,c,k,a,b){
   let rgb=colors.get(c);
   if(!rgb){rgb=new T.Color(c);colors.set(c,rgb)}
   pos.push(...p);norm.push(...n);tint.push(rgb.r,rgb.g,rgb.b);detail.push(k,a,b)
  }
  function quad(a,b,c,d,color,k=0,data){
   const i=pos.length/3,n=unit(cross(add(b,a,-1),add(d,a,-1)));
   vertex(a,n,color,k,data?.[0]||0,0);vertex(b,n,color,k,data?.[1]||0,0);
   vertex(c,n,color,k,data?.[2]||0,0);vertex(d,n,color,k,data?.[3]||0,0);
   indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function grid(w,h,fn,color,k=0){
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    const [p,n,a=0,b=0]=fn(i/w,j/h),u=pos.length/3;
    vertex(p,n,color,k,a,b);
    if(i<w&&j<h)indices.push(u,u+1,u+w+2,u,u+w+2,u+w+1)
   }
  }
  function box(x,y,z,w,h,d,c,k=0,axes=[right,up,out]){
   const P=(a,b,e)=>add(add(add([x,y,z],axes[0],a*w*.5),axes[1],b*h*.5),axes[2],e*d*.5);
   const a=P(-1,-1,1),b=P(1,-1,1),f=P(1,1,1),g=P(-1,1,1);
   const u=P(-1,-1,-1),v=P(1,-1,-1),r=P(1,1,-1),s=P(-1,1,-1);
   quad(a,b,f,g,c,k);quad(v,u,s,r,c,k);quad(u,a,g,s,c,k);
   quad(b,v,r,f,c,k);quad(g,f,r,s,c,k);quad(a,u,v,b,c,k)
  }
  function rod(a,b,r,c=wire,n=5,rt=r,k=0){
   const axis=unit(add(b,a,-1)),u=unit(cross(abs(axis[1])>.92?right:up,axis)),v=cross(axis,u);
   grid(n,1,(f,t)=>{
    const N=add(add([0,0,0],u,cos(f*tau)),v,sin(f*tau));
    return [add(t?b:a,N,t?rt:r),N]
   },c,k);
   if(n>=8)for(const [p,s] of [[a,r],[b,rt]]){
    const first=pos.length/3;
    vertex(p,axis,c,k,0,0);
    for(let i=0;i<=n;i++){
     vertex(add(add(p,u,s*cos(i*tau/n)),v,s*sin(i*tau/n)),axis,c,k,0,0);
     if(i)indices.push(first,first+i,first+i+1)
    }
   }
  }
  function hoop(p,ax,r,t,c,n=16,stretch=1){
   const u=unit(cross(abs(ax[1])>.92?right:up,ax)),v=cross(ax,u);
   grid(n,5,(a,b)=>{
    const rim=add(add([0,0,0],u,cos(a*tau)),v,sin(a*tau)*stretch),normal=add(add([0,0,0],rim,cos(b*tau)),ax,sin(b*tau));
    return [add(add(p,rim,r),normal,t),normal]
   },c)
  }
  function cable(a,b,sag,r=.013,c=wire,n=9){
   let prev=a;
   for(let j=1;j<=n;j++){
    let f=j/n,p=add(mix(a,b,f),up,-sag*4*f*(1-f));
    rod(prev,p,r,c,4);prev=p
   }
  }
  function finish(){
   const geo=new T.BufferGeometry();
   for(const [attr,data] of [['position',pos],['normal',norm],['color',tint],['detail',detail]])geo.setAttribute(attr,new T.Float32BufferAttribute(data,3));
   geo.setIndex(indices);
   const part=new T.Mesh(geo,material);part.name=name;parent.add(part);return part
  }
  return {box,quad,grid,rod,cable,hoop,finish}
 }

 function plating(batch){
  const {grid,box,quad,rod,cable,hoop}=batch;
  const plate=(x,d,s)=>side(x,sheer(x)-d,s);
  function fitting(x,d,s=1){
   const p=plate(x,d,s),u=unit(add(plate(x+.01,d,s),p,-1)),v=unit(add(plate(x,d-.01,s),p,-1));
   const n=unit(cross(u,v)).map(a=>a*s);
   return {p,n,axes:[u,unit(cross(n,u)),n]}
  }
  for(const s of [-1,1]){
   grid(112,22,(u,v)=>{
    const x=u*32,d=7.28*v,{p,n}=fitting(x,d,s);
    return [p,n,u,1-d/8]
   },enamel,1);
   // Raised rubbing strakes follow the changing flare.
   for(let i=0;i<64;i++){
    const x=i/2,X=x+.5,a=plate(x,0,s),b=plate(X,0,s);
    quad(a,b,[X,b[1],0],[x,a[1],0],pick([0x716153,0x6b5c4f,0x625748]));
    rod(a,b,.058,soot,6);
    if(x<19)rod(plate(x,2.93,s),plate(X,2.93,s),.045,scab);
    if(x<8.5||x>=26){
     const h=x<8.5?.42:.34;
     const v=x>5&&x<7&&s>0?-.17:0;
     if(i%2===0)rod(a,add(a,up,h+v),.024,zinc);
     for(const f of [.5,1])rod(add(a,up,h*f+v),add(b,up,h*f+v),.016,f===1?zinc:iron,4)
    }
   }
  }
  for(const x of [0,32])for(let j=0;j<22;j++){
   const d=j*7.28/22,e=(j+1)*7.28/22;
   quad(plate(x,d,-1),plate(x,d,1),plate(x,e,1),plate(x,e,-1),x?iron:scab)
  }
  // Two unequal rows of glazed ports, below a line of open freeing ports.
  for(let row=0;row<2;row++)for(let i=0;i<(row?23:30);i++){
   const x=(row?4.84:6.7)+.62*i,d=row?2.29:1.27;
   if(i>1&&i<5&&row||i===9||i===11||i>19&&i%4===0)continue;
   const {p,n}=fitting(x,d),r=row?.106:.144;
   const v=add(p,n,.034);
   rod(add(p,n,-.07),v,r*1.3,pick([scab,soot,oxide]),10);
   rod(v,add(v,n,.012),r,i%7===0?glass:coal,10,r,i%7===0?2:0);
   hoop(v,n,r+.005,.018,i%3?zinc:scab,10);
   if(!row&&i===8)rod(add(v,n,.013),add(v,n,.021),r*.92,ochre,10,r*.92,6)
  }
  for(const x of [1.06,1.51,2.16,5.64,6.09,7.11,7.57,8.03]){
   const {p,n,axes}=fitting(x,.157);
   box(...add(p,n,.031),.263,.125,.052,coal,0,axes)
  }
  // A stockless anchor jammed across its hawse, with both palms and the
  // swivel visible. Flakes of paint have come away around the recess.
  {
   const {p,n,axes}=fitting(1.86,2.03);
   rod(p,add(p,n,.09),.412,scab,17);
   rod(add(p,n,.081),add(p,n,.11),.326,coal,16);
   hoop(add(p,n,.114),n,.364,.048,iron);
   const at=(a,b,h)=>add(add(add(p,axes[0],a),axes[1],b),n,h);
   rod(at(0,.156,.15),at(.09,-.94,.24),.098,soot,8,.119);
   rod(at(.02,-.91,.23),at(.06,-.96,.5),.178,wire,9);
   for(const s of [-1,1]){
    rod(at(.07,-.92,.31),at(.06+s*.37,-.89,.29),.117,wire,7,.086);
    rod(at(.06+s*.37,-.89,.29),at(.03+s*.441,-.46,.39),.124,wire,7,.038);
    quad(at(.06+s*.221,-.777,.369),at(.06+s*.487,-.797,.369),at(.06+s*.458,-.436,.396),at(.06+s*.356,-.481,.404),iron)
   }
  }
  // Split weld and buckled hull plates. The curled edges stand proud.
  const wound=[[7.02,.41],[7.62,.56],[7.91,.85],[8.24,.81],[8.11,1.14],[8.53,1.63],[8.21,1.55],[8.34,2.09],[7.99,2.04],[8.19,2.61],[7.7,2.15],[7.63,1.67],[7.41,1.83],[7.38,1.02],[7.21,.87]];
  const rift=(x,d,w)=>add(plate(x,d,1),out,w);
  for(let i=0;i<wound.length;i++){
   const a=wound[i],b=wound[(i+1)%wound.length];
   quad(rift(...a,.063),rift(...b,.063),rift(7.77,1.38,.098),rift(7.77,1.38,.098),0x10161a);
   const edge=(u)=>rift(u[0]+(u[0]-7.73)*.25,u[1]+(u[1]-1.4)*.236,.14+rand()*.29);
   quad(rift(...a,.058),rift(...b,.058),edge(b),edge(a),pick([scab,oxide,shell,iron]))
  }
  for(let i=0;i<4;i++)rod(rift(7.56+.155*i,.84,.136),rift(7.59+.156*i,1.5+i*.19,.165),.027,scab);
  cable(rift(7.22,.31,.094),rift(8.81,.11,.13),1.44,.019,wire);
  // Foredeck windlass, bollards, access hatches and broken jackstaff.
  for(let s of [-1,1]){
   rod([3.38,3.06,.67*s],[3.38,3.76,.67*s],.132,iron,9);
   rod([3.38,3.65,.67*s],[3.38,3.76,.67*s],.201,scab,11);
   rod([4.45,3.24,0],[4.45,3.24,1.14*s],.26,tar,10);
   for(let i=0;i<5;i++)rod([4.45,3.24,(.26+i*.124)*s],[4.45,3.24,(.32+i*.124)*s],.291,oxide,9);
   cable([4.44,3.49,.51*s],[1.38,3.48,.55*s],.168,.063,wire);
   box(5.79,3.14,.85*s,1.07,.49,.85,iron);
   box(5.79,3.419,.85*s,1.184,.11,.949,zinc)
  }
  rod([.374,3.57,0],[.157,4.87,.232],.052,iron,7,.032);
  rod([.157,4.87,.232],[-.53,5.211,.429],.032,oxide);
  cable([-.53,5.21,.429],[3.37,3.69,.7],.49);
  cable([.157,4.87,.232],[8.321,6.141,1.4],.85,.022);
  cable([.157,4.87,.232],[8.321,6.14,-1.4],1.25,.014)
 }

 function promenade(batch){
  const {box,quad,rod,hoop,cable}=batch;
  // A recessed saloon, its dark interior seen through the open gallery.
  // Missing bays expose the knees beneath the overhanging boat deck.
  for(let j=0;j<3;j++){
   const y=2.75+j*1.123,start=7.12+j*.73,end=[29.04,27.86,24.5][j],w=end-start;
   const depth=[3.27,3.19,2.43][j];
   const main=j<2,x0=(start+end)*.5;
   box(x0,y,0,w,.19,depth*2,main?bone:zinc);
   box(x0,y-.079,depth+.031,w,.061,.066,main?oxide:scab);
   box(x0,y+.516,0,w-.32,.98,(depth-.65)*2,iron);
   box(x0,y+1.059,0,w+.126,.188,depth*2+.127,bone);
   box(x0,y+1.167,depth+.066,w+.18,.048,.079,soot);
   // Rounded forward corners with smoked glass and stepped eyebrows.
   for(let s of [-1,1]){
    box(start+.23,y+.515,s*(depth-.16),.31,.96,.32,bone);
    for(let k=0;k<8;k++){
     const z=s*(k+.5)*(depth-.324)/8,step=(depth-.324)/8;
     box(start+.131,y+.568,z,.135,.699,step-.061,k%6?glass:coal,2);
     if(k===0||k===7)box(start+.006,y+.53,z,.109,.953,.077,zinc)
    }
    box(start+.054,y+.174,s*depth*.485,.154,.209,depth-.15,bone);
    box(start+.046,y+.943,s*depth*.485,.173,.132,depth-.15,zinc)
   }
   const n=Math.round(w/(main?.921:1.171)),l=w/n;
   // Individual cabins have recessed frames, shadowed reveals and some
   // isolated shards. The top deck gives way to an open boat gallery.
   for(let i=0;i<n;i++){
    const x=start+l*(i+.5),z=depth-.58;
    const bay=(i>=8-j&&i<=11-j)||(i>n-5&&j===1);
    box(x,y+.525,z,l*.98,.906,.206,soot);
    const type=i===1&&j===1||i===3&&j===0||i===8&&j===1?6:2;
    if(!bay||i%2)box(x,y+.556,z+.109,l*.737,.598,.077,pick([glass,coal,0x385054,0x293d40]),type);
    if(bay){
     if(i%2)quad([x-.39,y+.809,z+.15],[x+.067,y+.546,z+.16],[x+.35,y+.85,z+.15],[x-.397,y+.861,z+.15],iron);
     if(i%4===2)cable([x-.375,y+.996,depth],[x+.382,y+.507,z+.253],.87,.026,wire);
    }else{
     box(x,y+.211,z+.145,l*.981,.253,.113,zinc);
     box(x+.037,y+.637,z+.173,.036,.598,.046,iron)
    }
    if(!bay||i%3){
     const u=x-l/2;
     box(u,y+.497,depth-.119,i%4?.077:.153,1.018,.163,pick([bone,zinc,enamel]));
     rod([u,y+.613,depth-.193],[u,y+.993,depth-.5],.033,iron);
     if(i%3===0)rod([u,y+.646,depth-.124],[u+.36,y+.993,depth-.124],.028,zinc)
    }
    if(j===0||j===1&&i%7===6){
     if(!bay)box(x,y+.266,depth-.092,l+.01,.349,.177,bone)
    }else if(!bay||i%2){
     const a=x-l*.5,b=x+l*.5;
     for(let q=0;q<2;q++)rod([a,y+.26+.19*q,depth],[b,y+.26+.19*q-(bay?.28:0),depth],.022,q===0?zinc:iron,4)
    }
    if(!bay)box(x,y+.906,depth-.063,l,.125,.14,i%8?bone:iron)
   }
   for(let i=0;i<7;i++){
    const x=start+rand()*w;
    box(x,y+.957,depth+.034,.03+rand()*.078,.09+rand()*.343,.024,scab)
   }
   if(j<2){
    // Stair flights make the change in deck level legible in silhouette.
    const x=end-1.08;
    for(let k=0;k<9;k++)box(x+k*.131,y+.123+k*.12,depth+.242,.169,.044,.431,zinc);
    for(let k=0;k<2;k++){
     const z=depth+.047+.394*k;
     rod([x-.046,y+.103,z],[x+1.11,y+1.153,z],.042,iron);
     rod([x,y+.443,z],[x+1.08,y+1.471,z],.022,oxide)
    }
   }
  }
  for(let x of [7.95,11.06,19.12,26.95]){
   const z=3.247;
   hoop([x,3.39,z+.092],out,.201,.051,brick);
   for(let i=0;i<4;i++){
    const a=i*Q+.48;
    rod([x+.201*cos(a),3.39+.201*sin(a),z+.092],[x+.201*cos(a+.32),3.39+.201*sin(a+.32),z+.092],.053,bone,6)
   }
  }
 }

 function wheelhouse(batch){
  const {box,quad,rod,cable,hoop}=batch;
  // Chamfered bridge with swept windows, outriggers and a visor. One lit
  // chart table lives behind a partly boarded-up corner.
  const base=6.016;
  box(10.09,base,0,3.82,.233,5.16,bone);
  box(10.17,base+.667,0,3.687,1.347,3.556,tar);
  box(10.373,base+.203,0,4.494,.387,4.563,bone);
  box(10.046,base+1.332,0,4.202,.216,4.832,bone);
  box(10.046,base+1.465,0,4.26,.079,4.904,iron);
  const perimeter=[[12.039,-2.21],[8.638,-2.21],[8.079,-1.61],[8.079,1.61],[8.638,2.21],[12.039,2.21]];
  for(let j=1;j<perimeter.length;j++){
   const [x,z]=perimeter[j-1],[X,Z]=perimeter[j],n=j%2?6:1;
   function at(k,h,offset=0){
    const a=lerp(x,X,k/n),b=lerp(z,Z,k/n);
    return [a-(h-.33)*.218*(j===3?1:j%2?0:.57),base+h,b+(Math.sign(b)*((h-.33)*.093+offset))*(j===3?0:1)]
   }
   for(let i=0;i<n;i++){
    const lit=j===4||j===5&&i===0;
    const dark=j===5&&i>2&&i<5||j===3&&i===1;
    quad(at(i,.354),at(i+1,.354),at(i+1,1.225),at(i,1.225),dark?coal:pick([glass,0x304246,0x354946]),lit?3:dark?0:2);
    rod(at(i,.332),at(i,1.257),.037,bone,5);
    if(!dark)rod(at(i,1.014),at(i+1,1.014),.019,iron,4);
    if(dark)rod(at(i,.47,.077),at(i+.75,1.234,.099),.052,scab);
    if(j===5&&i===3)quad(at(i,.37,.03),at(i+.128,.812,.04),at(i+.43,.55,.033),at(i+.67,.37,.03),iron)
   }
  }
  for(let s of [-1,1]){
   const z=3.307*s;
   box(9.91,6.188,z*.874,2.967,.186,1.394,bone);
   box(8.46,6.417,z*.874,.105,.452,1.394,bone);
   for(let j=0;j<=6;j++){
    const x=8.49+j*.482;
    rod([x,6.21,z*1.056],[x,6.66,z*1.056],.023,zinc)
   }
   for(let h of [6.45,6.675])rod([8.464,h,z*1.056],[11.43,h,z*1.056],.019,iron);
   for(let x of [8.68,9.74,10.98])rod([x,5.417,z*.656],[x,6.105,z*1.056],.057,iron);
   box(8.63,6.694,z,.292,.155,.341,soot);
   box(8.619,6.761,z+.153*s,.157,.102,.134,s>0?brick:iron);
   box(11.9,7.61,1.632*s,.486,.376,.481,iron);
   rod([11.9,7.73,s*1.632],[11.9,8.141,s*1.632],.094,iron,8);
   rod([11.9,8.14,s*1.632],[11.721,8.14,s*1.632],.162,zinc,9,.182)
  }
  // Distinctive rotating scanner stopped askew. Broken glazing, vents,
  // companionway ladders and a radio aerial interrupt the clean roof line.
  rod([8.85,7.453,.7],[8.85,7.88,.7],.127,iron,9,.088);
  rod([8.106,7.911,.544],[9.65,7.911,.873],.086,zinc,6);
  for(let j=0;j<6;j++)rod([11.65,6.319+j*.218,2.55],[11.978,6.319+j*.218,2.55],.023,iron);
  for(let x of [11.65,11.978])rod([x,6.157,2.55],[x,7.77,2.55],.031,iron);
  for(let i=0;i<9;i++)box(12.149+.17*i,6.39,1.116,.069,.514,.051,iron);
  box(12.647,6.374,0,2.262,.688,2.19,zinc);
  for(let x of [14.02,16.08,19.3,20.5,22.24]){
   box(x,6.409,.39,.892,.517,2.37,iron);
   for(let j=0;j<3;j++)box(x,6.33+j*.12,1.584,.772,.057,.119,tar);
   rod([x,6.549,-.21],[x,6.999,-.21],.352,zinc,10,.246);
   rod([x,6.981,-.21],[x,7.059,-.21],.37,soot,10)
  }
  rod([20.311,6.181,1.527],[20.691,7.91,1.843],.07,scab,7,.036);
  rod([20.691,7.91,1.843],[22.819,7.441,2.763],.051,wire,7,.026);
  cable([20.691,7.91,1.843],[17.86,6.17,2.42],.479,.029);
  cable([22.819,7.441,2.763],[25.701,5.119,3.217],.893,.023);
  // Fixed steel foot for a mast that kinks at its first collar.
  box(10.23,7.68,.082,.653,.453,.792,iron);
  hoop([10.23,7.84,.083],up,.396,.053,oxide);
  for(let s of [-1,1])cable([10.23,7.772,.246],[7.094,3.574,s*2.662],.546,.023)
 }
 function mast(batch){
  const {rod,box,cable,grid}=batch;
  rod([0,-.113,0],[.174,3.481,.09],.124,zinc,11,.071);
  for(let s of [-1,1]){
   rod([-.269,0,.264*s],[.113,2.118,.048],.063,iron);
   rod([.087,1.84,.061],[.66,1.84,1.471*s],.052,wire);
   rod([.131,2.792,.082],[.66,1.84,1.471*s],.022,wire);
   rod([.66,1.84,1.471*s],[.708,2.438,1.531*s],.022,zinc);
   cable([.66,1.84,1.471*s],[.175,3.48,.08],.159,.012)
  }
  for(let j=0;j<4;j++){
   const y=2.376+j*.312;
   rod([-.69+j*.16,y,.068],[.911-j*.129,y,.068],.028,j%2?iron:soot)
  }
  box(.174,3.394,.09,.266,.144,.266,wire);
  rod([.174,3.482,.09],[.197,4.11,.07],.039,iron);
  cable([.156,3.42,.114],[.084,.38,.18],.67,.012,wire,12);
  // Strips of signal cloth, frayed to unequal lengths.
  for(let j=0;j<5;j++){
   const len=.646+.712*rand(),y=3.282-j*.091;
   grid(10,1,(u,v)=>[[.169,y-.093*v,.193],out,u,len],j===0?scab:ochre,4)
  }
 }

 // Ship fittings concentrate on the weather side. Short chain links stay
 // plumb at the hawse even after the afterbody has settled on the bottom.
 function outfit(batch,chain){
  const {rod,hoop,quad,box,cable}=batch;
  const through=side(1.095,sheer(1.095)-.868),axis=unit([-.51,-.31,.88]);
  const rim=add(through,axis,.112),exit=add(rim,axis,.11);
  rod(through,rim,.207,coal,16);hoop(rim,axis,.204,.041,oxide,16);
  for(let j=0;j<41;j++){
   const a=j%2?1.204:-.322;
   const d=j*.151;
   const p=[-.23*d-.119*sin(.62*d),-.029-d,.131*d+.046*sin(.86*d)];
   chain.hoop(p,[sin(a),0,cos(a)],.064,.021,pick([scab,soot,wire,oxide]),10,1.65)
  }
  // Winch brakes and a drum turning across the foredeck, with a taut
  // length of chain, ladders, narrow steps and battered safety railings.
  for(let s of [-1,1]){
   const z=s*1.197;
   hoop([4.45,3.249,z],right,.283,.051,scab);
   for(let k=0;k<3;k++){
    const r=cos(k*pi/3)*.262,h=sin(k*pi/3)*.262;
    rod([4.45-r,3.245-h,z],[4.45+r,3.245+h,z],.023,iron)
   }
   box(6.819,3.52,1.891*s,.301,1.47,.263,iron);
   for(let i=0;i<8;i++){
    const x=5.428+i*.207,y=2.97+i*.125;
    box(x,y,s*2.341,.213,.059,.618,i%2?iron:zinc)
   }
   for(let z of [2.051*s,2.62*s]){
    rod([5.36,2.976,z],[7.042,3.913,z],.045,iron);
    rod([5.358,3.416,z],[7.122,4.423,z],.022,zinc);
    for(let j=0;j<4;j++){
     const x=5.476+.514*j,y=3.032+j*.295;
     rod([x,y,z],[x,y+.472,z],.024,iron)
    }
   }
   for(let j=0;j<3;j++){
    const x=6.468+j*.346,z=s*1.583;
    rod([x,2.756,z],[x,3.362,z],.11,zinc,9);
    rod([x,3.356,z],[x,3.438,z],.169,iron,10)
   }
  }
  // A snapped overboard ladder hooked by one stile. Unequal fragments
  // and storm shutters left hanging on their hinges over the promenade.
  for(let q of [0,1]){
   const x=9.897+q*.33;
   rod([x,3.16,3.312],[x+.129,2.036,3.52],.028,iron);
   rod([x+.129,2.036,3.52],[x+.67,.452+q*.51,3.804],.026,scab)
  }
  for(let i=0;i<5;i++)rod([9.907+i*.026,3.06-i*.231,3.332+i*.041],[10.238+i*.026,3.06-i*.231,3.332+i*.041],.021,scab);
  for(let i=0;i<6;i++)rod([10.04+.084*i,1.978-i*.235,3.54+i*.048],[10.359+.113*i,2.03-i*.215,3.54+i*.048],.021,scab);
  for(const [x,y,z,fold] of [[9.23,4.911,3.258,.54],[13.06,3.874,3.326,.22],[15.98,3.95,3.311,-.64],[18.97,4.852,3.19,.412],[22.03,3.905,3.316,-.53]]){
   const p=[x,y,z+.06],b=add(p,[.721,-.233,.277]),a=add(p,[fold,-.748,.276]),d=add(b,[fold,-.722,.263]);
   quad(p,b,d,a,pick([zinc,scab,iron,oxide]));
   for(let j=0;j<6;j++)rod(mix(p,a,.113+.151*j),mix(b,d,.113+.151*j),.027,iron);
   cable(b,add(p,[.036,-1.22,.086]),.381,.017,scab)
  }
  // Pairs of wiper blades on three raked panes. Missing glass exposes
  // a simple recessed chart desk behind the loose blind.
  for(let i=0;i<5;i++){
   const z=-1.282+i*.536;
   rod([7.983,6.399,z],[7.794,7.086,z+.213],.021,soot);
   rod([7.943,6.664,z+.119],[7.786,7.194,z+.288],.019,iron)
  }
  for(let u of [0,.097,.192,.289]){
   quad([8.57+u,7.238,2.325],[8.676+u,7.238,2.325],[8.747+u,6.839+u,2.348],[8.642+u,6.81+u,2.35],soot)
  }
  rod([8.027,6.512,1.64],[8.482,6.732,2.246],.025,tar);
  box(8.209,6.506,1.984,.143,.143,.138,soot);
  // A maintenance run of pipes curls under the wing. The end sections
  // have no matching support where the cladding has broken away.
  for(let j=0;j<2;j++){
   const x=11.518+.132*j,z=3.381+j*.056;
   rod([x,5.56,2.466],[x,4.31,z],.043,j?scab:iron,7);
   rod([x,4.31,z],[x+.47,4.089,z],.041,j?scab:iron,7);
   rod([x+.47,4.089,z],[x+1.915,4.019+j*.079,z],.042,iron,7)
  }
  for(let i=0;i<11;i++){
   const x=7.212+i*.531;
   const k=rand()*.186;
   quad([x,2.806,3.334],[x+.38,2.807,3.334],[x+.294,2.62-k,3.346],[x+.227,2.68-k,3.336],rand()<.4?scab:iron)
  }
  // Re-freezing spray gathers on the rim. All icicles grow down in
  // gravity space even as the windows above them change their angle.
  for(const [x,y,z,w,n] of [[8.067,7.26,2.416,3.87,26],[7.791,4.895,3.234,4.2,19],[7.122,3.796,3.319,4.967,31],[9.2,6.144,3.49,2.16,14]]){
   for(let j=0;j<n;j++){
    const u=x+w*rand(),length=.049+rand()**2*.296,r=.012+rand()*.031;
    batch.grid(5,1,(a,t)=>{
     const c=cos(a*tau),s=sin(a*tau);
     return [[u+c*r*(1-t),y,z+s*r*(1-t)],[c,-.163,s],t*length]
    },zinc,9)
   }
  }
  return exit
 }

 // A ruptured uptake with a dark internal flue, buckled rim, patch plates
 // and two surviving bands of the operator's original vermilion paint.
 const stackFoot=[15.65,6.39,-.091];
 function trunk(base,stack){
  const {grid,rod,box}=stack;
  const path=(a,h,r)=>[h*.179+1.43*r*cos(a),h,.984*r*sin(a)];
  const tear=a=>.113+.259*sin(a*3)+.113*sin(a*13)+.105*cos(a*19);
  const wall=(a,b,ra,rb,c,lo=false,hi=false)=>grid(48,1,(u,v)=>{
   const t=u*tau,h=(v?b:a)+((v?hi:lo)?tear(t):0);
   return [path(t,h,v?rb:ra),unit([.69*cos(t),-.137*cos(t),sin(t)]),u,v]
  },c);
  base.box(15.64,6.282,0,3.196,.603,2.17,soot);
  // Twisted pipework remains inside the gash as the skin folds back.
  for(let s of [-1,1]){
   base.rod([15.31,6.16,.32*s],[15.61,6.948,.259*s],.283,scab,13);
   rod([-.32,-.116,.31*s],[.027,1.896,.34*s],.283,tar,12);
   base.rod([16.44,6.262,s*.902],[16.66,6.882,s*.977],.049,iron,7)
  }
  for(let k=0;k<40;k++){
   const a=k*tau/40,b=(k+1)*tau/40;
   const P=(a,h)=>add(stackFoot,path(a,h,1.011));
   base.quad(P(a,-.46),P(b,-.46),P(b,tear(b)),P(a,tear(a)),pick([scab,wire,soot]));
   if(k%4===0)base.rod(P(a,-.4),P(a,tear(a)+.163),.027,oxide)
  }
  wall(-.082,1.528,1,.943,brick,true);
  wall(1.516,1.74,.949,.942,enamel);
  wall(1.726,2.09,.944,.939,oxide);
  wall(2.08,2.319,.942,.93,bone);
  wall(2.308,3.342,.932,.889,tar,false,true);
  wall(.401,3.342,.84,.807,coal,false,true);
  for(let k=0;k<48;k++){
   const a=k*tau/48,b=(k+1)*tau/48;
   const lip=(t,r)=>path(t,3.342+tear(t),r);
   stack.quad(lip(a,.89),lip(b,.89),lip(b,.806),lip(a,.806),k%3?iron:oxide);
   if(k%3===0)rod(path(a,.013,1.004),path(a,1.49,.948),.018,scab);
   if(k%5===0)rod(lip(a,.871),add(lip(a,1.07),up,.127+.237*rand()),.027,scab);
   if(k%2)rod(path(a,2.44,.94),path(b,2.44,.94),.048,iron)
  }
  for(let v of [-.56,.33])rod([v,2.41,0],[v+.336,3.544+v*.41,0],.349,coal,12);
  for(let j=0;j<11;j++){
   const y=.214+j*.259;
   rod(path(.81,y,1.113-y*.033),path(1.096,y,1.113-y*.033),.022,iron);
  }
  for(let a of [.81,1.096])rod(path(a,.064,1.11),path(a,2.95,1.013),.028,wire);
  for(let u of [-1,1])box(.202+u*.321,1.012,.96,.465,.117,.042,bone,0,[[.88,u*.475,0],[-u*.475,.88,0],out])
 }

 function boats(batch,launch){
  const {rod,cable,box,hoop}=batch;
  // Graceful gravity davits. Their bends disagree after the deck twisted.
  for(let i=0;i<4;i++){
   const x=13.061+3.57*i;
   for(const s of [-1,1]){
    const a=x+1.09*s,bend=i===1&&s>0?.98:i===2&&s<0?-.42:0;
    const foot=[a,4.908,2.965],elbow=[a+.363*bend,6.075,3.269],tip=[a+bend,6.658-.67*abs(bend),3.996];
    box(a,5.123,2.936,.263,.374,.371,iron);
    rod(foot,elbow,.09,zinc,7,.068);
    rod([a-.291*s,5.146,2.86],elbow,.043,iron);
    rod(elbow,tip,.073,bone,7,.046);
    rod([a+.182*bend,5.735,3.142],tip,.034,iron);
    hoop(tip,right,.116,.038,tar,11);
    if(i===1||i===3){
     const end=i===1?add(tip,[.164,-1.907,.132]):[x,4.609,3.827];
     cable(tip,end,.116,.017,scab);
     if(i===1)hoop(end,out,.103,.023,wire,9)
    }else{
     const sling=i?batch:launch;
     sling.rod(tip,[a,5.78+(i?s*.36:0),3.86],.025,iron,6,.025,!i&&s>0?8:0);
     sling.rod([a,5.78+(i?s*.36:0),3.86],[a,5.53+(i?s*.36:0),4.202],.019,tar)
    }
   }
   if(i===1||i===3)continue;
   {
   const {rod,grid,box}=i?batch:launch;
   // Tan gunwales, open sheers and a torn orange cover on the forward boat.
   function point(f,a,h){
    const dx=1.547*(2*f-1),rise=.15*(2*f-1)**4+(i?.336*dx:0);
    return [x+dx,5.597+rise+h,3.858+.403*sin(pi*f)**.546*a]
   }
   for(const s of [-1,1]){
    grid(18,5,(u,v)=>{
     const a=v*Q;
     return [point(u,s*(.24+.76*sin(a)),-.53*cos(a)),[0,-cos(a),s*sin(a)]]
    },i?oxide:safety);
    for(let k=0;k<18;k++)rod(point(k/18,s,.015),point((k+1)/18,s,.015),.045,bone,5);
    for(let k=0;k<3;k++){
     const u=.237+.258*k;
     rod(point(u,s,.046),point(u+.032,s,-.277),.047,i?wire:bone);
     rod(point(u,-1,.03),point(u,1,.03),.044,scab)
    }
    if(!i)grid(16,2,(u,v)=>[point(u,v*s,(1-v)*(.219+.017*sin(33*u))),[0,1,v*s]],s<0?oxide:ochre);
   }
   if(!i){
    box(x,5.832,3.841,1.445,.294,.464,brick);
    box(x,5.916,4.079,1.242,.145,.019,glass,2);
    for(let k=-1;k<=1;k++)box(x+.373*k,5.916,4.107,.041,.164,.023,bone)
   }
   }
  }
 }

 // Aim the existing roof lamp from its actual swivel. A fixed beam tracks
 // the bearing under the crosshair only when using the two bay views.
 // Its saved off / sweep / focus setting belongs to the normal rig.
 const base=V(.52,2.235,-2),bearing=V(),light={value:new T.Vector4()},source={value:base};
 const bayView=()=>player==='desk'&&!!stopShot&&!inMotion&&pos.equals(stopShot[0])&&normalFov===stopShot[1]&&(normalFov===23.8||normalFov===18.9);
 const active=()=>S.site===1&&!S.detour&&!S.travel&&!tour.active&&!flight.active&&!journey.active&&!citySky&&!storedTrip&&!fieldTrial;
 function direct(head,target,cone,spot,t,mode){
  light.value.w=0;
  if(!mode||!active()||!bayView())return false;
  cam.getWorldDirection(bearing);
  if(bearing.z>-.77)return false;
  const steady=$('steady').checked;
  if(mode===1&&!steady){
   const u=.5+.5*sin(t*.46);
   bearing.set(-9.68+19.974*u,2.28+1.72*sin(u*pi),-33.16-11.03*u)
  }else{
   const scale=(-36-cam.position.z)/bearing.z;
   bearing.multiplyScalar(scale).add(cam.position);
   bearing.x=clamp(bearing.x,-14,16);bearing.y=clamp(bearing.y,-3,13)
  }
  bearing.sub(base).normalize();
  const {x,y,z}=bearing;
  head.rotation.set(Math.asin(y),Math.atan2(-x,-z),0,'YXZ');
  target.position.set(0,0,-14);cone.scale.set(1.04,1.04,1.68);
  spot.distance=54;spot.angle=.159;
  light.value.set(x,y,z,mode===2?1:.83);
  return true
 }
 const beamCode=`
  uniform vec3 bowLamp;
  uniform vec4 bowAim;
  float litByRoof(vec3 point){
   if(bowAim.w<=0.)return 0.;
   vec3 d=point-bowLamp;
   float reach=dot(d,bowAim.xyz);
   vec3 v=d-reach*bowAim.xyz;
   float halfWidth=.132*max(1.,reach);
   float q=dot(v,v)/(halfWidth*halfWidth);
   float penumbra=1.-smoothstep(.44,1.27,q);
   float intensity=penumbra*(.325+.675*exp(-q*2.7));
   float decay=1.-smoothstep(31.,56.,reach);
   return bowAim.w*intensity*decay*(1.-.39*pall.y-.17*rain);
  }
 `;

 const sky=`uniform float time,rain,gale,sea,wear,lamp;
  ${beamCode}
 uniform vec4 squall;
 uniform vec3 dayTint,windowPos;
 float flurry(){
  return clamp((1.-rain)*(.2+.79*squall.w+.36*rime)*(1.-pall.z)*(1.-cinder),0.,1.);
 }
 vec3 air(vec3 col,vec3 p){
  float h=smoothstep(.01,4.2,p.y-sea);
  float d=length(p-cameraPosition);
  vec3 fog=mix(vec3(.4,.467,.509),vec3(.122,.177,.199),rain);
  fog=mix(fog,vec3(.112,.139,.155),surge*.68);
  fog=mix(fog,vec3(.242,.293,.315),pall.y);
  fog=mix(fog,vec3(.267,.161,.071),pall.z);
  fog=mix(fog,vec3(.173,.21,.236),swarm);
  fog=mix(fog,vec3(.237,.113,.052),cinder);
  col*=mix(vec3(1.),vec3(.51,.65,.723),rain);
  col*=vec3(1.)+dayTint.x*vec3(.32,.147,.032);
  col=mix(col,col*vec3(1.,.729,.55),max(cinder,pall.z));
  float mist=.034+.054*(1.-h)+.057*squall.y+.25*rime+.17*swarm+.21*pall.y+.28*pall.z;
  mist=clamp((mist+.26*smoothstep(31.,51.,d))*smoothstep(4.,28.,d),0.,.83);
  col=mix(col,fog,mist);
  return noct(col)+arc*vec3(.086,.129,.161)*(.51+.52*h);
 }
 `;
 function steel(uniforms){
  return new T.ShaderMaterial({
   uniforms,side:T.DoubleSide,vertexColors:true,
   vertexShader:`
    uniform float time,gale,cloth,frost;
    uniform vec3 slingEnd;
    attribute vec3 detail;
    varying vec3 wp,local,norm,paint,kind;
    void main(){
     vec3 p=position;
     if(detail.x==8.&&p.y>-.62)p+=slingEnd;
     wp=(modelMatrix*vec4(p,1.)).xyz;
     if(detail.x==4.){
      // A rag hangs down even after the spar itself lies horizontal.
      float f=detail.y,flutter=cloth*gale;
      wp.x-=f*detail.z*(.49+.58*gale);
      wp.z+=f*flutter*.26*sin(time*5.47-8.3*f);
      wp.y-=f*(.879-.625*gale+.09*flutter*cos(3.7*time-5.*f))+.11*sin(3.142*f);
     }
     if(detail.x==9.)wp.y-=detail.y*frost;
     local=p;kind=detail;paint=color;
     norm=(vec4(normalMatrix*normal,0.)*viewMatrix).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }`,
   fragmentShader:skyParams+sky+`
    uniform sampler2D plates;
    varying vec3 wp,local,norm,paint,kind;
    void main(){
     float level=wp.y-sea;
     float surface=floor(kind.x+.5);
     if(level<-.23)discard;
     vec3 N=normalize(norm),V=normalize(cameraPosition-wp);
     if(dot(N,V)<0.)N=-N;
     vec3 L=normalize(vec3(-.73,.91,.127));
     float sun=max(dot(N,L),0.);
     float up=clamp(.44+.56*N.y,0.,1.);
     // Galvanised sheet, long rain runs, blooms of rust and the darker
     // freshly exposed metal below the old salt-water line.
     vec2 q=vec2(local.x-.77*local.z,local.y+.19*local.z);
     float patina=.64*wn(q*vec2(2.63,1.21))+.36*wn(q*7.2);
     float run=wn(q*vec2(38.,2.36))*.45+wn(q*vec2(13.41,1.368))*.55;
     float chip=wn(q*vec2(90.,48.));
     float streak=.57*wn(vec2(q.x*6.09,q.y*.711))+.43*wn(vec2(q.x*19.86,q.y*1.238));
     float decay=smoothstep(.627-.114*wear,.755-.112*wear,.354*patina+.311*run+.133*chip+.202*streak);
     vec3 tint=paint;
     if(surface==1.)tint=texture2D(plates,kind.yz).rgb;
     float bright=smoothstep(.12,.57,tint.r);
     tint*=.466+.305*patina+.225*chip+.357*streak;
     // Washes collect just below the raised rim of each gallery. The wet
     // streak under a join carries oxide down onto the deck beneath it.
     float floorY=fract((local.y-2.724)/1.123);
     float drip=(1.-smoothstep(.04,.39,1.-floorY))*smoothstep(.442,.793,streak+.169*run);
     float wall=smoothstep(2.42,2.74,local.y)*(1.-smoothstep(7.38,7.86,local.y))*bright;
     float under=(1.-smoothstep(.027,.243,floorY))*.26+.24*smoothstep(.717,.921,floorY);
     tint*=1.-wall*under;
     tint=mix(tint,vec3(.139,.062,.026)*(.6+.81*chip),wall*drip*(.37+.49*wear));
     tint*=1.-min(.7,bright*max(0.,-N.y)*.64);
     tint=mix(tint,mix(vec3(.084,.032,.013),vec3(.353,.102,.036),chip),decay*(.56+.31*bright));
     float snow=flurry()*smoothstep(.38,.84,N.y+.51*(patina-.44))*smoothstep(.35,1.49,level);
     tint=mix(tint,vec3(.566,.647,.702)*(.62+.573*chip),snow);
     float edge=level+.236*(patina-.43)+.081*(chip-.5);
     float brine=1.-smoothstep(.021,.199,abs(edge-.341));
     tint=mix(tint,vec3(.316,.307,.205),brine*run*.866);
     tint*=.363+.637*smoothstep(.11,.66,edge);
     float glint=pow(max(dot(N,normalize(V+L)),0.),31.);
     float rim=pow(1.-clamp(dot(V,N),0.,1.),4.);
     vec3 col=tint*(.219+.49*up+.622*sun);
     col+=vec3(.21,.272,.301)*((.17+.41*rain)*glint+rim*.193)*(.44+.75*chip);
     if(surface==2.||surface==3.||surface==6.){
      float pane=wn(local.xy*2.37);
      float skyLight=smoothstep(.46,.95,pane+.09*N.x);
      col=mix(vec3(.004,.012,.014),vec3(.129,.209,.218),skyLight*(.62+.274*chip));
     }
     if(surface==9.){
      if(flurry()<.32)discard;
      col=mix(vec3(.109,.187,.228),vec3(.678,.801,.821),.28+rim*.67+chip*.164);
     }
     float warmth=exp(-dot(wp-windowPos,wp-windowPos)*1.23);
     float beam=litByRoof(wp);
     if(beam>0.){
      float incidence=max(0.,dot(N,-bowAim.xyz));
      float gloss=pow(max(0.,dot(N,normalize(V-bowAim.xyz))),39.);
      vec3 silk=vec3(1.,.904,.747);
      float flare=surface==1.?bright*bright*.61:0.;
      float facing=.147+.92*incidence;
      vec3 metal=tint*(.97+.24*chip)*facing+.018*incidence;
      if(surface==2.||surface==3.||surface==6.)metal=vec3(.037,.048,.063);
      col+=beam*silk*(metal+.163*gloss+flare)*.44;
     }
     col=air(col,wp);
     // Thin skylight on the oxidised paint and retroreflective name.
     if(beam>0.){
      float face=.18+.82*max(0.,dot(N,-bowAim.xyz));
      vec3 spill=vec3(1.,.882,.716)*beam*(.441+.764*night);
      col+=spill*(face*(.032+.745*tint)+(surface==1.?.92*bright:0.));
     }
     col+=night*vec3(.054,.089,.135)*(.27+.84*sun+.33*up)*(tint+vec3(.018,.026,.033));
     if(surface==1.)col+=night*vec3(.092,.088,.081)*bright*(.41+.51*chip);
     col+=vec3(.54,.193,.047)*warmth*lamp*(.038+bright*.58);
     if(surface==3.||surface==6.){
      float linen=wn(local.xy*vec2(22.,1.89));
      float glow=1.-smoothstep(.031,.596,length((local.xy-vec2(8.489,6.727))*vec2(.88,1.322)));
      float power=surface==3.?lamp:(1.-smoothstep(.1,.64,wear))*(.16+.32*night);
      col+=vec3(1.,.524,.157)*power*(.248+.366*linen+.684*glow)*smoothstep(.1,.64,level);
     }
     gl_FragColor=vec4(col,1.);
    }`
  })
 }

 // The existing water grid ends at z=-34, just behind the tug. A short
 // overlapping reach extends it to the wreck. The shared harbour datum
 // includes the tide gauge, event surge, pause and return from a journey.
 const wash=`
  uniform mat4 inverseHull;
  float impact(float x){
   float swell=.5+.5*cos(x*.88-time*1.53+.77*cos(x*1.42+time*.83));
   return pow(swell,4.)*(.27+.61*gale+.41*tide+.35*surge);
  }
 `;
 function reach(root,uniforms,harbour){
  // In the overlap retain the harbour mesh's exact samples and diagonal
  // order. Independently tessellating these grazing reflections causes
  // alternating dark bands when a crest crosses the existing water.
  const grids=new Map();
  function extension(grid){
   if(grids.has(grid))return grids.get(grid);
   const xs=[],zs=[];
   if(grid?.parameters?.widthSegments){
    const {widthSegments:n,heightSegments:m}=grid.parameters,p=grid.attributes.position;
    for(let i=0;i<=n;i++){
     const x=p.getX(i);if(x>=-17.3&&x<=19.3)xs.push(x)
    }
    for(let j=0;j<=m;j++){
     const z=p.getZ(j*(n+1));if(z<=-16.8)zs.push(z)
    }
   }
   if(!xs.length||!zs.length){
    for(let i=0;i<=145;i++)xs.push(-17+i*.25);
    for(let j=0;j<=44;j++)zs.push(-34+j*.383)
   }
   const count=xs.length>100?89:61;
   const z0=zs[0];
   for(let j=1;j<=count;j++)zs.unshift(z0-(49+z0)*j/count);
   const g=new T.PlaneGeometry(1,1,xs.length-1,zs.length-1),p=g.attributes.position;
   for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++)p.setXYZ(j*xs.length+i,xs[i],0,zs[j]);
   grids.set(grid,g);return g
  }
  const material=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
   vertexShader:skyParams+sky+wash+`
    varying vec3 pos;
    varying vec2 coast;
    varying float crest;
    void main(){
     pos=position;
     pos.y=sea;
     vec3 q=(inverseHull*vec4(pos,1.)).xyz;
     // Invert the stem rake before evaluating the waterline half-breadth.
     float d=clamp(2.76+.893*pow(1.-clamp(q.x/9.,0.,1.),2.)-q.y,0.,7.28);
     float rake=.46*d-.84*exp(-1.53*(d-5.04)*(d-5.04));
     float k=q.x-rake*(1.-smoothstep(0.,8.6,q.x));
     k=q.x-rake*(1.-smoothstep(0.,8.6,k));
     float b=sin(clamp(k/8.87,0.,1.)*1.5707963);
     float beam=(.049+3.25*pow(b,.91+(1.-smoothstep(0.,8.6,k))*d*.168))
                *(1.-.093*smoothstep(1.7,4.5,d)-.89*smoothstep(4.5,7.28,d));
     beam-=.89*smoothstep(3.76,5.87,q.y);
     coast=vec2(k,abs(q.z)-beam);
     float x=pos.x,z=pos.z;
     float m=.089*sin(x*2.29+time*2.78+z*.795)+.061*sin(z*3.18-time*2.49+x*.61)+.019*cos(x*6.83+z*4.55+time*6.37);
     m+=.036*sin(1.613*x-1.418*z+time*3.094);
     crest=(.23+.64*tide+.226*gale)*m;
     float runup=impact(k)*exp(-1.66*abs(coast.y))*smoothstep(-.4,.46,k)*(1.-smoothstep(14.,25.,k));
     pos.y+=crest+.327*runup+.008+.038*smoothstep(34.,35.6,-z)*sin(1.46*z+.52*x-time*2.43);
     gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`,
   fragmentShader:skyParams+sky+wash+`
    varying vec3 pos;
    varying vec2 coast;
    varying float crest;
    void main(){
     float k=coast.x;
     float edge=coast.y;
     vec2 p=pos.xz;
     float visible=smoothstep(17.6,32.3,-p.y)*(1.-smoothstep(12.,17.7,abs(p.x-1.)));
     if(visible<.004)discard;
     float cell=wn(p*vec2(2.96,7.63)+time*vec2(.39,-1.13));
     float fine=wn(p*vec2(7.76,17.9)+time*vec2(-.72,1.39)+cell);
     float broad=wn(p*vec2(.86,1.86)-time*.52);
     float f=.39*broad+.42*cell+.19*fine;
     vec3 eye=normalize(pos-cameraPosition);
     vec3 waves=normalize(vec3(.102*(fine-.5),1.,.206*(cell-.5)+.49*crest+.062*(broad-.5)));
     float fres=pow(1.-max(0.,dot(-eye,waves)),4.);
     vec3 col=mix(vec3(.047,.086,.097),vec3(.238,.299,.305),fres)*(.73+.51*f+.73*crest);
     // Project the reflected ray against the listed near side, then
     // interrupt the silhouette with wind ripples and a lamp glint.
     vec3 R=reflect(eye,waves);
     vec3 a=(inverseHull*vec4(pos,1.)).xyz;
     vec3 b=mat3(inverseHull)*R;
     float t=max(0.,(a.z-2.87)/max(.05,-b.z));
     vec3 hit=a+b*t;
     float x=hit.x+1.04*(fine-.5);
     float cut=mix(3.24,6.13,smoothstep(6.7,7.1,x))+.13*sin(8.*x)+.44*(broad-.5);
     float shadow=smoothstep(.27,2.2,x)*(1.-smoothstep(22.,27.,x))*(1.-smoothstep(cut-.4,cut+.1,hit.y));
     float keel=1.-smoothstep(2.56,2.94,hit.y);
     float dock=1.-smoothstep(8.,19.,t);
     float broken=.73+1.012*(f-.387)+.291*(fine-.5);
     float rail=.91-.32*smoothstep(.19,.22,fract(hit.y/1.11));
     vec3 hullColor=mix(vec3(.287,.279,.241)*rail,vec3(.023,.046,.052),keel);
     col=mix(col,hullColor*broken,shadow*dock*(.57+.23*f));
     float extent=smoothstep(-.31,.24,k)*(1.-smoothstep(15.,25.,k))*(1.-smoothstep(5.44,6.85,a.y));
     float surgeAt=impact(k);
     float washline=edge+.61*(f-.5);
     float froth=exp(-abs(washline)*1.34)*(.87+surgeAt);
     float roll=.5+.5*sin(washline*8.2-time*2.79+f*5.76);
     float scatter=smoothstep(.54,.78,f+.31*froth+.175*roll);
     float bubble=wn(p*vec2(16.7,34.3)+time*.62);
     float fillet=exp(-4.24*abs(washline-.072-.38*roll))*(.18+.61*bubble);
     float foam=extent*(scatter*(froth+.47*exp(-.53*abs(washline)))*.73+fillet+.092*froth);
     col*=1.-.56*exp(-1.06*abs(edge))*extent;
     col=mix(col,vec3(.71,.794,.811),min(1.,foam));
     col=noct(col)+vec3(.005,.01,.012)*night+arc*vec3(.065,.091,.113);
     vec3 delta=windowPos-pos;
     float ray=pow(max(0.,dot(R,normalize(delta))),26.);
     vec2 path=normalize(windowPos.xz-cameraPosition.xz);
     float offset=dot(delta.xz,vec2(-path.y,path.x))+1.64*(f-.5)+.32*(bubble-.5);
     float fleck=smoothstep(.49,.769,.49*cell+.34*fine+.17*bubble+crest*.73);
     float line=exp(-offset*offset*1.93)*(1.-smoothstep(27.,36.,-p.y));
     float throwLight=.043*ray+.68*line*(.23+.95*ray);
     col+=vec3(.98,.441,.113)*lamp*throwLight*fleck;
     float beam=litByRoof(pos);
     if(beam>0.){
      float hot=pow(max(0.,dot(R,-bowAim.xyz)),15.);
      col+=beam*vec3(1.,.928,.816)*(.025+.249*hot*fleck+foam*.528);
     }
     gl_FragColor=vec4(col,visible*(1.-smoothstep(44.,49.,-p.y)));
    }`
  });
  const water=new T.Mesh(extension(harbour?.geometry),material);
  water.name='Breakers';water.renderOrder=.23;root.add(water);
  return ()=>{water.geometry=extension(harbour?.geometry)}
 }

 // Short ballistic plumes. The four emitters sit on intersections of the
 // real hull frames with the changing sea, including a flooded promenade.
 const stations=[1.7,4.38,7.22,11.4];
 function spindrift(root,uniforms){
  const g=new T.BufferGeometry(),attr=[],wave=[];
  for(let i=0;i<stations.length;i++)for(let j=0;j<168;j++){
   attr.push(rand(),rand(),rand());wave.push(i,rand(),rand())
  }
  g.setAttribute('position',new T.Float32BufferAttribute(attr,3));
  g.setAttribute('jet',new T.Float32BufferAttribute(wave,3));
  const mat=new T.ShaderMaterial({
   uniforms,depthWrite:false,transparent:true,
   vertexShader:skyParams+sky+wash+`
    attribute vec3 jet;
    uniform vec3 outlets[4];
    uniform vec2 resolution;
    varying float alpha;
    void main(){
     vec3 p=outlets[int(jet.x)];
     float k=jet.x==0.?1.7:jet.x==1.?4.38:jet.x==2.?7.22:11.4;
     float f=fract(time*(1.14+.29*position.y)+position.x);
     float front=impact(k+.81*(position.z-.5));
     float mass=.438+1.198*front;
     p+=vec3(.84,0.,-.524)*((jet.y-.5)*1.53+gale*f*.47);
     p+=vec3(.524,0.,.84)*(.059+f*(.24+jet.z)*mass);
     p.y+=4.*f*(1.-f)*(.31+position.y*position.y)*mass-.092;
     vec4 clip=projectionMatrix*viewMatrix*vec4(p,1.);
     gl_Position=clip;
     float size=position.z>.84?.584:.015+.118*(1.-position.y);
     gl_PointSize=clamp(size*resolution.y*projectionMatrix[1][1]*.5/clip.w,1.,112.);
     alpha=(position.z>.84?.317:.851)*(.23+.98*front)*(1.-f*f);
    }`,
   fragmentShader:skyParams+`
    varying float alpha;
    void main(){
     vec2 uv=gl_PointCoord-.5;
     float fall=max(0.,1.-dot(uv,uv)*4.);
     gl_FragColor=vec4(noct(vec3(.737,.827,.84))+arc*.17,fall*fall*alpha);
    }`
  });
  const points=new T.Points(g,mat);g.boundingSphere=new T.Sphere(V(-3,0,-35),10);points.renderOrder=.44;
  points.name='Spindrift';root.add(points)
 }

 // Perched birds share one mesh. Their toes rest on the actual tilted
 // handrail, while their bodies stay upright. Extend shoulder and wrist
 // separately, bank into the turn and flare on final approach.
 function gulls(root,hull,uniforms){
  const temp=group(root),f=batchOf(temp,null,'Bay gull');
  const white=0xe4e1d5,ink=0x212629,ochre=0xd5a255,silver=0xa7afb0;
  function egg(x,y,z,a,b,c,col,k=0,segments=10){
   f.grid(segments,6,(u,v)=>{
    const h=sin(v*pi),n=[cos(u*tau)*h,cos(v*pi),sin(u*tau)*h];
    return [[x+n[0]*a,y+n[1]*b,z+n[2]*c],unit([n[0]/a,n[1]/b,n[2]/c])]
   },col,k)
  }
  egg(0,.174,0,.169,.095,.084,white,0,14);
  egg(.109,.218,0,.079,.086,.068,white);
  egg(.138,.267,0,.069,.064,.061,white,1);
  f.rod([.181,.259,0],[.274,.253,0],.018,ochre,8,.006,1);
  f.rod([.258,.25,0],[.271,.241,0],.009,0x994832,7,.004,1);
  for(const s of [-1,1]){
   egg(.165,.277,s*.052,.009,.009,.008,ink,1,6);
   f.rod([-.011,.129,s*.035],[-.04,.071,s*.04],.009,ochre,5,.007,2);
   f.rod([-.04,.071,s*.04],[.009,.009,s*.047],.007,ochre,5,.005,2);
   f.quad([-.008,.01,s*.029],[.007,.016,s*.046],[.054,.003,s*.073],[.039,.002,s*.028],ochre,2);
   const wing=(u,v)=>{
    const edge=.105-.027*cos(6.17*u)-.151*u**4;
    const chord=(.169+.059*sin(pi*u))*(1-.86*u**6);
    return [edge-chord*v,.206+.013*sin(v*pi)+.022*sin(u*pi),s*(.042+.601*u)]
   };
   f.grid(17,4,(u,v)=>[wing(u,v),[.05,1,0]],silver,3);
   for(let i=0;i<15;i++){
    const v=i/15,w=(i+1)/15,shade=i<10?i%2?white:0xbbc4c2:i<14?ink:0x444949;
    const feather=u=>{
     const tip=wing(u,1);
     return add(tip,[-.045-.044*sin(u*pi),-.006,s*(.014+.062*u**3)])
    };
    f.quad(wing(v,.709),wing(w,.709),feather(w-.007),feather(v),shade,3)
   }
   f.quad([-.071,.18,0],[-.088,.18,s*.067],[-.245,.199,s*.068],[-.226,.193,0],white,4)
  }
  const g=f.finish().geometry;
  root.remove(temp);
  const rail=[.5,2.5,4.5,7.5],n=rail.length;
  const pose=new T.InstancedBufferAttribute(new Float32Array(n*4),4);
  g.setAttribute('pose',pose);
  const mat=new T.ShaderMaterial({
   uniforms,side:T.DoubleSide,vertexColors:true,
   vertexShader:`
    attribute vec3 detail;
    attribute vec4 pose;
    varying vec3 feather,world,N;
    void main(){
     vec3 p=position;
     float open=pose.x;
     float part=detail.x;
     if(part==1.){
      vec2 v=p.xz-vec2(.114,0.);
      p.xz=vec2(.114,0.)+mat2(cos(pose.w),-sin(pose.w),sin(pose.w),cos(pose.w))*v;
      p.y-=.017*open;
     }
     if(part==2.){
      float fold=(.133-p.y)*open;
      p.x-=fold*1.327;p.y+=fold*.729;
     }
     if(part==3.){
      float span=abs(p.z)-.042,u=span/.601;
      vec3 tucked=vec3(.083-.31*u+.33*(p.x-.085),.203+.231*p.x+.003*sin(u*3.),sign(p.z)*(.084-.055*u*u));
      float arm=min(.292,span),hand=span-arm;
      float a=pose.y,b=pose.z;
      p.z=sign(p.z)*(.042+arm*cos(a)+hand*cos(b));
      p.y+=arm*sin(a)+hand*sin(b);
      p=mix(tucked,p,open);
     }
     if(part==4.)p.z*=1.+.33*open;
     feather=color;
     N=normalize(mat3(modelMatrix*instanceMatrix)*normal);
     world=(modelMatrix*instanceMatrix*vec4(p,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
   fragmentShader:skyParams+sky+`
    varying vec3 feather,world,N;
    void main(){
     float sheen=.419+.31*max(0.,dot(N,vec3(-.2,.788,.57)))+.19*N.y;
     vec3 plumage=air(feather*sheen,world);
     plumage+=feather*(night*vec3(.043,.063,.082)+litByRoof(world)*vec3(.81,.739,.607));
     gl_FragColor=vec4(plumage,1.);
    }`
  });
  const birds=new T.InstancedMesh(g,mat,n);
  birds.name='Breakwater gulls';root.add(birds);
  birds.boundingSphere=new T.Sphere(V(-2.8,5.9,-32.3),16.1);
  const feet=rail.map(x=>V(...side(x,sheer(x))).add(V(0,.435,0)));
  const route=rail.map(()=>new T.CatmullRomCurve3());
  function reset(){
   took=-100;
   for(let i=0;i<n;i++){
    const q=feet[i].clone().applyMatrix4(hull.matrix);
    const r=(x,y,z)=>V(x,y,z).add(q);
    route[i].points=[
     q,r(.062,.436,.534),
     r(i===3?-.683:.263,1.88,i===3?1.192:1.79),
     r(i===3?-1.175:.926,i===3?4.752:3.27,i===3?2.013:3.6),
     V(-2.72+1.665*i,7.91+.791*i,-29.31-.796*i),
     V(3.44+.89*i,8.39+.857*i,-28.99+.316*i),
     V(5.69+1.04*i,9.76+.832*i,-26.28+.482*i),
     V(2.94+i,10.43+.832*i,-23.936+.326*i),
     V(-4.51+.291*i,8.99+.71*i,-24.187-.514*i),
     V(-8.31-.332*i,7.46+.624*i,-26.624-.71*i),
     r(-2.04,2.013+.74*i,i===3?2.34:3.82),r(-.55,.878,1.294),r(-.203,.234,.423),q
    ]
   }
  }
  const p=V(),a=V(),b=V(),c=V(),d=V(),o=new T.Object3D();
  let took=-100;
  function step(t,calm){
   // At surge height only the two forward stretches of rail stay dry.
   // Keep the lower pair away while the water recedes after an event.
   birds.count=S.event?.kind==='flood'||uniforms.sea.value>-.72?2:n;
   if(calm)took=-100;
   for(let i=0;i<birds.count;i++){
    const dt=t-took-.196-i*.6,period=8.48+i*.74;
    const curve=route[i],v=clamp(dt/period,0,1);
    const fly=v>0&&v<1,beat=23.6*dt+i;
    const open=fly?smooth(dt,0,.26)*(1-smooth(dt,period-.244,period)):0;
    const flap=1-.931*smooth(v,.202,.46)*(1-smooth(v,.693,.87));
    const arm=.091+(.74*sin(beat)+.141)*flap;
    const wrist=-.076+(.865*sin(beat-.74)+.11)*flap;
    const look=fly||calm?0:.414*sin(1.78*t+4*i)*(.49+.51*cos(t*.923+i));
    pose.setXYZW(i,open,arm,wrist,look);
    if(fly){
     curve.getPoint(v,p);curve.getPoint(min(1,v+.0015),a);curve.getPoint(max(0,v-.0015),b);
     a.sub(b).normalize();
     // Forward, dorsal and starboard axes. Roll is strongest during the
     // wide seaward turn, pitch settles before the feet catch the rail.
     const elev=a.y*open*.742;
     a.y=0;a.normalize();a.multiplyScalar(Math.sqrt(1-elev*elev));a.y=elev;
     c.set(-a.z,0,a.x).normalize();d.crossVectors(c,a);
     o.matrix.makeBasis(a,d,c);
     o.quaternion.setFromRotationMatrix(o.matrix);
     o.rotateX(-.61*sin(clamp((v-.24)*2.33,0,1)*pi));
     o.rotateZ(.165*smooth(v,.819,.91)*(1-smooth(v,.91,1)));
     o.position.copy(p);o.position.y-=open*.034*flap*sin(beat-1.64)
    }else{
     o.position.copy(curve.points[0]);
     const rest=-1.372+.037*i;
     const facing=dt>=period?lerp(1.124,rest,smooth(dt,period+.164,period+1.63)):rest;
     o.rotation.set(0,facing,0)
    }
    o.scale.setScalar(1-.036*i);o.updateMatrix();birds.setMatrixAt(i,o.matrix)
   }
   pose.needsUpdate=true;birds.instanceMatrix.needsUpdate=true
  }
  return {reset,step,startle(t){if(t-took>=14.4)took=t},busy:t=>t-took<14.4,settle(){took=-100}}
 }

 function build(){
  const root=group(far),hull=group(root);
  root.name='Stranded liner';
  let harbour;
  far.traverse(o=>{
   const u=o.material?.uniforms;
   if(u?.seaLevel&&u.berth===northPier.wake&&u.layHull)harbour=o
  });
  const datum=harbour?.material.uniforms.seaLevel;
  const outlets=stations.map(()=>V());
  const uniforms={...horizon,bowLamp:source,bowAim:light,time:tm,rain:climate,dayTint,squall,gale,wear:quaySalt,
   cloth:{value:1},frost:{value:0},sea:datum||{value:-1.29},plates:{value:paint()},resolution:surfacePx,
   inverseHull:{value:new T.Matrix4()},lamp:{value:0},windowPos:{value:V()},outlets:{value:outlets},slingEnd:{value:V()}};
  const metal=steel(uniforms);
  const body=batchOf(hull,metal,'Spring Watch'),funnel=batchOf(hull,metal,'Ruptured uptake'),spar=batchOf(hull,metal,'Signal mast');
  const launch=batchOf(hull,metal,'Port lifeboat'),chain=batchOf(root,metal,'Anchor cable');
  plating(body);promenade(body);wheelhouse(body);boats(body,launch);trunk(body,funnel);mast(spar);
  const hawse=outfit(body,chain);
  body.finish();
  const chimney=funnel.finish(),tower=spar.finish(),boat=launch.finish(),links=chain.finish();
  boat.position.set(11.971,6.658,3.996);
  boat.geometry.translate(...boat.position.toArray().map(v=>-v));
  const pin=V(2.18,0,0),inverse=new T.Quaternion();
  chimney.position.set(...stackFoot);chimney.scale.y=1.128;tower.position.set(10.23,7.84,.083);
  const matchGrid=reach(root,uniforms,harbour);
  spindrift(root,uniforms);
  const birds=gulls(root,hull,uniforms);
  const flare=canvasMap(64,64,(c,w,h)=>{
   const g=c.createRadialGradient(32,32,0,32,32,32);
   g.addColorStop(0,'#fff');g.addColorStop(.13,'#f8e5c587');g.addColorStop(.39,'#f6cd892e');g.addColorStop(1,'#ffba7900');
   c.fillStyle=g;c.fillRect(0,0,w,h)
  });
  const bulb=new T.Sprite(new T.SpriteMaterial({map:flare,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0xffb76a}));
  bulb.scale.setScalar(2.994);bulb.renderOrder=.34;root.add(bulb);
  const steady=$('steady'),low=$('lowFlash');
  let date=-1,outage=0;
  function step(t){
   if(date!==S.day){
    date=S.day;
    const settle=smooth(date,1,12),breakup=smooth(date,10,31),deep=smooth(date,29,75),late=smooth(date,61,100);
    const age=.251*settle+.403*breakup+.239*deep+.107*late;
    hull.position.set(origin[0],origin[1]-.351*age,origin[2]);
    hull.rotation.set(.152+.27*age,yaw,-.147-.099*age,'YZX');
    chimney.rotation.set(.063+.323*breakup,.054,-.012-.213*settle-.792*breakup-.159*deep);
    tower.rotation.set(.12+.21*deep,-.084,-.068-.233*settle-.27*breakup-.297*deep-.23*late);
    hull.updateMatrix();birds.reset();uniforms.inverseHull.value.copy(hull.matrix).invert();
    // The aft fall pays out from the sheave, the forward one remains seized.
    boat.rotation.z=-.023-.036*breakup-.693*deep-.19*late;
    inverse.copy(boat.quaternion).invert();
    uniforms.slingEnd.value.copy(pin).applyQuaternion(inverse).sub(pin);
    links.position.set(...hawse).applyMatrix4(hull.matrix);
    uniforms.windowPos.value.set(8.395,6.831,2.291).applyMatrix4(hull.matrix);
    bulb.position.copy(uniforms.windowPos.value);bulb.position.z+=.126;
    outage=1.-.281*settle-.273*breakup-.24*deep-.069*late
   }
   matchGrid();birds.step(t,steady.checked);
   if(!datum)uniforms.sea.value=northPier.ship?.y??-1.29;
   const sea=uniforms.sea.value;
   for(let i=0;i<stations.length;i++){
    const x=stations[i],p=outlets[i];
    let y=(sea-hull.position.y-x*hull.matrix.elements[1])/hull.matrix.elements[5];
    for(let j=0;j<3;j++){
     if(y<2.77)p.set(...side(x,y));else p.set(x,y,y<4.94?3.17:2.44);
     p.applyMatrix4(hull.matrix);y+=(sea-p.y)/hull.matrix.elements[5]
    }
    p.y=sea
   }
   uniforms.cloth.value=steady.checked?0:1;
   uniforms.frost.value=clamp((1-climate.value)*(squall.value.w+.55*horizon.rime.value),0,1);
   const flicker=low.checked?1:.929+.04*sin(t*2.311)+.032*cos(t*1.727);
   const light=outage*(.31+1.496*skyNight()+.23*climate.value)*flicker;
   uniforms.lamp.value=light;
   bulb.material.opacity=min(.66,light*.442)
  }
  return {root,step,startle:birds.startle,settle:birds.settle,busy:birds.busy}
 }
 let model;
 let captain=null,sounded=-100;
 function hit(ray){
  if(!model?.root.visible||!bayView()||windowBlinds()||ray.direction.z>-.87)return null;
  const k=(-37-ray.origin.z)/ray.direction.z;
  const x=ray.origin.x+k*ray.direction.x,y=ray.origin.y+k*ray.direction.y;
  if(x< -12.1||x>13.4||y< -2||y>11.4)return null;
  return {kind:'shipHorn',t:k,name:captain===S&&awakeTime-sounded<4.3?'回声未散':'向海湾鸣笛'}
 }
 function hail(){
  if(!model?.root.visible||!active()||!bayView()||windowBlinds())return;
  if(captain===S&&awakeTime-sounded<4.3)return;
  captain=S;sounded=awakeTime;model.startle(awakeTime);
  cue('shipHorn');
  msg(muted?'按 M 开声音，能听见车笛在海面上的回声。':'钢壳反射的回声，慢了半拍才从海上回来。',2550)
 }
 animators.push(t=>{
  if(!active()){
   captain=null;
   if(model?.root.visible){model.root.visible=false;model.settle()}
   return
  }
  if(captain&&captain!==S){model.settle();captain=null}
  if(!model)model=build();
  model.root.visible=true;model.step(t)
 });
 const moving=()=>!!model?.root.visible&&(model.busy(awakeTime)||light.value.w>0&&light.value.w<1&&!$('steady').checked);
 return {aim:[-.927,3.816,-36],fov:24.6,hit,hail,bayView,direct,moving}
})();
