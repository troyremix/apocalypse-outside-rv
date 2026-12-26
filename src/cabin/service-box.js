// The lower radio shelf runs from y=.887 to 1.250. Its brass retaining
// rail crosses the vents, below the fuse and the throw of the handle.
function serviceBoxModel(root){
 const base=group(root),steel=metal(0x606461,.68,.42),rimMetal=metal(0xc2a476,.65,.327);
 const green=mat(0x414a43,{roughness:.5,metalness:.24});
 const sand=mat(0xd5c5a4,{roughness:.31});
 const darkTrim=mat(0x191d1b,{roughness:.38,metalness:.13});
 const handle=mat(0x522f21,{roughness:.31,metalness:.12});
 const label=(p,x,y,z,w,h,map,intensity=0)=>{
  const m=new T.MeshStandardMaterial({map,roughness:.49,emissive:0xffffff,emissiveMap:map,emissiveIntensity:intensity});
  face(p,x,y,z,w,h,.001,m);return m
 };
 const dx=-.045,dy=.082;
 box(base,0,0,-.086,.302,.322,.168,darkTrim,.013,3);
 for(const s of [-1,1]){
  grainBox(base,s*.141,0,-.077,.019,.319,.164,oak,.008,1,.21,3);
  for(const t of [-1,1])box(base,.111*s,-.164,-.082+.056*t,.045,.008,.037,rubber,.003)
 }
 box(base,0,0,-.006,.278,.318,.021,steel,.011,3);
 box(base,0,0,.002,.273,.313,.012,green,.009,3);
 rim(base,0,0,.0077,.265,.305,.011,.0011,.0015,rimMetal);
 const screw=(x,y,z,r=.0041)=>{
  cyl(base,x,y,z,r,.0022,steel,r,22,Q);
  box(base,x,y,z+.00112,r*1.5,.00072,.00029,darkTrim).rotation.z=x*49+y*63
 };
 for(const s of [-1,1])for(const q of [-1,1])screw(s*.124,q*.143,.0086);
 // Ebonite meter surround, enamel chapter ring and suspended needle.
 box(base,dx,dy,.012,.162,.111,.012,darkTrim,.012,4);
 rim(base,dx,dy,.017,.157,.106,.011,.0016,.002,rimMetal);
 const dial=canvasMap(900,580,(c,w,h)=>{
  const bg=c.createRadialGradient(443,206,61,450,211,598);
  bg.addColorStop(0,'#f0dfb6');bg.addColorStop(.7,'#dbc79f');bg.addColorStop(1,'#9d8865');
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  for(let i=0;i<5700;i++){c.fillStyle=i%2?'#fff8dc44':'#42250824';c.fillRect((17*i)%901,(i*173)%577,1.5,1.5)}
  c.translate(450,462);c.textAlign='center';
  c.lineWidth=3;c.strokeStyle='#5f5341';c.beginPath();c.arc(0,0,410,-Q-.991,-Q+.991);c.stroke();
  for(let i=0;i<=40;i++){
   const a=(i-20)*.0495;c.save();c.rotate(a);const major=i%10===0;
   c.fillStyle=i>=36?'#993f26':'#342f24';
   c.fillRect(major?-4:-2,-402,major?8:4,major?45:i%2?16:29);
   if(major){c.translate(0,-292);c.rotate(-a);c.font='bold 62px Georgia';c.fillText(i/2,0,13)}
   c.restore()
  }
  c.fillStyle='#433b30';c.font='bold 38px Microsoft YaHei';c.fillText('外 接 防 护',0,-145);
  c.font='25px Georgia';c.fillText('ROVER    /    DC   12V',0,-99);
  c.fillStyle='#3b352d';c.font='24px Georgia';c.fillText('07    A',-311,44);c.fillText('CLASS  1.5',303,44)
 });
 label(base,dx,dy,.0181,.151,.0973,dial,.39);
 const pivot=dy-.02885,needle=group(root,dx,pivot,.0191),target=group(root,dx,pivot,.0195);
 const flag=mat(0x9d3c20,{roughness:.42,emissive:0x451b0b});
 box(needle,0,.0294,0,.00145,.072,.00072,darkTrim);
 box(needle,0,.058,.0004,.0017,.017,.00038,flag);
 box(target,0,.070,0,.009,.0035,.00041,flag);
 for(const s of [-1,1])box(target,.0022*s,.067,0,.0023,.007,.00059,flag).rotation.z=-s*.641;
 cyl(base,dx,pivot,.020,.0062,.0024,darkTrim,.0061,30,Q);
 cyl(base,dx,pivot,.021,.0035,.0016,rimMetal,.0034,28,Q);
 // Two subtle reflections on the common pane, never on the needle itself.
 const glint=canvasMap(384,256,(c,w,h)=>{
  const a=c.createLinearGradient(0,0,146,267);
  for(const [p,v] of [[0,.38],[.23,.058],[.54,.015],[.56,.088],[.59,.04],[.74,.001],[1,.018]])a.addColorStop(p,'rgba(255,249,224,'+v+')');
  c.fillStyle=a;c.fillRect(0,0,w,h)
 });
 face(root,dx,dy,.0225,.151,.097,.009,basic(0xffffff,{map:glint,transparent:true,depthWrite:false}));
 // Jewelled status lights and engraved legends.
 const jewels=[];
 const glass=canvasMap(172,172,(c,w,h)=>{
  const shade=c.createRadialGradient(87,81,13,86,86,86);
  for(const [t,g] of [[0,255],[.42,232],[.79,178],[1,79]])shade.addColorStop(t,'rgb('+g+','+g+','+g+')');
  c.fillStyle=shade;c.fillRect(0,0,w,h);
  for(let r=20;r<=79;r+=8){c.beginPath();c.arc(86,86,r,0,tau);c.strokeStyle='#2113053e';c.lineWidth=2;c.stroke()}
  c.beginPath();c.ellipse(57,38,26,9,-.32,0,tau);c.fillStyle='#fffefaed';c.fill()
 });
 for(let i=0;i<2;i++){
  const x=.062+.046*i,m=new T.MeshStandardMaterial({color:0x201e1a,roughness:.22,metalness:.21,emissive:0x906320,emissiveMap:glass});
  cyl(base,x,.112,.01,.0153,.007,darkTrim,.014,34,Q);
  ring(base,x,.112,.014,.0119,.0021,rimMetal);
  const lens=ball(root,x,.112,.0137,.01035,.01035,.0072,m,32);
  const a=lens.geometry.attributes;
  for(let k=0;k<a.uv.count;k++)a.uv.setXY(k,.5+.5*a.position.getX(k),.5+.5*a.position.getY(k));
  jewels.push(m)
 }
 const legend=canvasMap(482,104,(c,w,h)=>{
  c.fillStyle='#232922';c.fillRect(0,0,w,h);c.fillStyle='#efe3c9';c.textAlign='center';c.font='bold 66px Microsoft YaHei';
  c.fillText('车内',118,76);c.fillText('外接',366,76)
 });
 label(base,.085,.138,.0088,.089,.0179,legend,.21);
 // Sealed flip switch, slotted pins, transverse fluted handle and locking collar.
 const ax=.086,ay=.026;
 box(base,ax,ay,.009,.074,.122,.011,darkTrim,.007,3);
 box(base,ax,ay,.0148,.069,.117,.006,steel,.005);
 rim(base,ax,ay,.0172,.066,.114,.005,.001,.0015,rimMetal);
 box(base,ax,ay,.018,.028,.097,.004,darkTrim,.008,3);
 for(const s of [-1,1]){
  screw(ax+s*.026,ay+.048,.018,.0031);screw(ax+s*.026,ay-.048,.018,.0031);
  cyl(base,ax+s*.0167,ay,.022,.011,.008,rimMetal,.011,24,0,Q);
  cyl(base,ax+s*.022,ay,.022,.006,.004,darkTrim,.006,18,0,Q)
 }
 const lever=group(root,ax,ay,.0235);
 cyl(lever,0,0,0,.009,.028,darkTrim,.009,28,0,Q);
 cyl(lever,0,0,.024,.005,.043,rimMetal,.007,30,Q);
 for(const z of [.011,.014,.034,.037])cyl(lever,0,0,z,.0072,.002,steel,.0072,28,Q);
 cyl(lever,0,0,.048,.010,.058,handle,.010,32,0,Q);
 for(let i=-10;i<=10;i++)cyl(lever,.00241*i,0,.048,.01048,.001,darkTrim,.01048,26,0,Q);
 for(const s of [-1,1]){
  cyl(lever,.028*s,0,.048,.0106,.004,rimMetal,.0106,32,0,Q);
  cyl(lever,.0303*s,0,.048,.0067,.0012,handle,.0067,24,0,Q)
 }
 const lock=group(root,ax,ay,.032);
 box(lock,0,0,0,.067,.008,.009,rimMetal,.002);
 for(const s of [-1,1])box(lock,.03*s,0,-.006,.009,.012,.019,steel,.002);
 // Amber readout, ceramic pushbutton, lower vents, fluted opal work light.
 box(base,dx,-.009,.010,.163,.059,.01,darkTrim,.005);
 rim(base,dx,-.009,.014,.158,.054,.005,.0013,.0018,steel);
 const screen=canvasMap(768,248,()=>{});
 face(base,dx,-.009,.0152,.154,.0495,.004,basic(0xffffff,{map:screen}));
 const sw=group(root,-.102,-.063,.019);
 cyl(base,-.102,-.063,.009,.021,.006,darkTrim,.021,44,Q);
 ring(base,-.102,-.063,.013,.0186,.0026,rimMetal);
 cyl(sw,0,0,0,.0149,.0165,sand,.0149,40,Q);
 ring(sw,0,0,.008,.006,.00069,green,0,0,1.64*pi,32).rotation.z=.68*pi;
 box(sw,0,.006,.0083,.0017,.008,.0007,green);
 const lampFace=canvasMap(894,132,(c,w,h)=>{
  let a=c.createLinearGradient(0,0,0,h);
  for(const [p,v] of [[0,'#a27339'],[.16,'#dbb77a'],[.55,'#fff2cb'],[1,'#c8925b']])a.addColorStop(p,v);
  c.fillStyle=a;c.fillRect(0,0,w,h);
  for(let x=6;x<w;x+=14){c.fillStyle='#7b553346';c.fillRect(x,0,2,h);c.fillStyle='#fffdf06b';c.fillRect(x+3,0,3,h)}
 });
 box(base,.024,-.063,.009,.198,.036,.008,steel,.007);
 const strip=basic(0xffffff,{map:lampFace});
 face(base,.024,-.063,.0133,.188,.0275,.006,strip);
 for(const x of [-.046,.094])box(base,x,-.063,.014,.003,.034,.003,rimMetal,.0008);
 for(let i=-14;i<=14;i++){
  const x=.00765*i;
  box(base,x,-.124,.0085,.0031,.031,.0019,darkTrim,.00093);
  box(base,x-.0021,-.124,.0086,.00071,.03,.0012,steel)
 }
 return {target,needle,jewels,screen,strip,sw,lock,lever,base}
}

// A switch at the radio station. There is only one copy of the simulation:
// the panel hands requests to the same guarded transaction as the journal.
const busPanel=(()=>{
 const X=-2.117,Y=1.055,Z=-1.456;
 const scenerySeed=seed;
 const root=group(scene),unit=serviceBoxModel(root);
 seed=scenerySeed; // Preserve the seeded details in later scenery and food models.
 const {base,target,needle,jewels,screen,strip,sw,lock,lever}=unit;
 // Collapse the fixed pieces without baking the moving parts into the shelf.
 for(const node of [base,lever,needle,target,lock,sw]){
  const p=node.position.clone();node.position.set(0,0,0);batch(node);node.position.copy(p)
 }
 root.position.set(X,Y,Z);
 const bounds=new T.Box3(V(X-.151,Y-.165,Z-.165),V(X+.151,Y+.161,Z+.022));
 const point=V(),facePlane=new T.Plane(V(0,0,1),-Z-.018);
 const manual=$('breakerHand');
 let actionName='',dirty=true,owner=null,goal=0,arm=-.77,targetAngle=0,key='',lastFault=false;
 const atPanel=()=>player==='breaker';
 const needsRepair=()=>S.vigil?.fault&&!S.event;
 const canTie=()=>watchRun.warned(S)&&!S.vigil.ready&&!watchRating().safe;
 function command(){
  if(S.event)return '应对险情';
  if(needsRepair())return affordable(watchRun.patch)?'换接头 · 1 金属 1 元件 · 2 小时':'徒手整修 · 6 小时';
  if(canTie())return S.bag.steel?'压紧锁扣 · 1 金属':'查看预警 · 缺 1 金属';
  return S.vigil?'查看预报和防护':'查看驻地值守'
 }
 function focus(){
  if(inMotion||S.travel||flight.active)return;
  if(terminal)closeModal();
  release();
  if(atPanel()){place(view());return}
  teleport('breaker',()=>cue('cabinetTouch'),view())
 }
 function view(){return [X+.055,1.108,-.942,.103,-.075,48]}
 function hud(){
  dirty=true;
  body.classList.toggle('atBreaker',atPanel());
  manual.hidden=!(atPanel()&&needsRepair()&&affordable(watchRun.patch));
  if(atPanel())$('hints').innerHTML+='<span><kbd>L</kbd>主灯</span><span><kbd>X</kbd>电台</span>'
 }
 function hit(ray){
  if(player!=='walk'&&!atPanel())return;
  if(ray.direction.z>-.24||!ray.intersectBox(bounds,point))return;
  const t=point.distanceTo(ray.origin);
  if(t>1.83||t<.015||!ray.intersectPlane(facePlane,point))return;
  const x=point.x-X,y=point.y-Y;
  if(Math.abs(x)>.151||Math.abs(y)>.165)return;
  if(!atPanel())return {kind:'busVisit',name:'走近收音机旁的配电盒',t};
  const radius=touch?.036:.025;
  if(Math.hypot(x+.102,y+.063)<radius)return {kind:'busLight',name:lit?'切到应急照明':'恢复全车照明',t};
  // Only the switch and the readout immediately below the centre
  // reticle can confirm a paid job. A tap on the case is informational.
  if(!((x>.038&&x<.143&&y>-.055&&y<.093)||(x>=-.126&&x<=.039&&y>=-.039&&y<.025)))
   return {kind:'busDial',name:'查看电台',t};
  return {kind:'busHandle',name:actionName,t}
 }
 function use(which){
  if(terminal||inMotion||S.travel||flight.active)return;
  if(which==='busVisit')return focus();
  if(!atPanel())return;
  if(which==='busLight')return toggleL();
  if(which==='busDial')return showBook('danger');
  if(rigPreview){msg('请先退出试装。');return}
  if(needsRepair())return roadAction('busFix',which==='hand'||!affordable(watchRun.patch)?'hand':'patch');
  if(which==='hand')return;
  if(canTie()&&S.bag.steel)return roadAction('tieDown');
  showBook('danger')
 }
 manual.onclick=()=>use('hand');
 function start(e){
  if(!atPanel()||hiddenUI()||S.event||(!needsRepair()&&!(canTie()&&S.bag.steel)))return;
  const item=pick(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
  if(item?.kind!=='busHandle'||Math.abs(point.x-X-.086)>.052||Math.abs(point.y-Y-.026)>.079)return;
  return {owner:S,x:e.clientX,y:e.clientY,from:arm,throw:0,action:command(),run:clamp(innerHeight*.115,38,106)}
 }
 function pull(g,e){
  g.throw=clamp((g.y-e.clientY)/g.run,0,1);
  if(!g.touched&&g.throw>.16){cue('cabinetTouch');g.touched=true}
  if(Math.abs(g.x-e.clientX)>g.run*1.5)g.throw=0
 }
 function finish(g){
  if(!atPanel()||g.owner!==S||inMotion||terminal||hiddenUI()||g.action!==command())return;
  if(g.throw>.79)use('busHandle')
 }
 function render(){
  const v=S.vigil,e=S.event,alert=watchRun.warned(S),fault=!!v?.fault;
  const r=v?watchRating():null;
  const score=r?r.score:armor()+(S.blinds?2:0);
  const kind=v?r.kind:e?.kind,title=kind?distress[kind][0]:'驻地电台';
  let a='车外供电正常',b='车内 23°C   /   独立供暖';
  if(v&&!e&&!fault&&!alert){a=title+'  '+watchRun.remaining(S)+'h';b='车内 23°C   /   防护 '+score+' · 需 '+r.need}
  if(alert){a=title+'  '+watchRun.remaining(S)+'h';b=v.ready?'锁扣已固定':r.safe?'本次防护足够':'防护 '+score+' · 需要 '+r.need}
  if(e){a=title;b=v?'应对时间  '+watchRun.windowLeft(S)+'h':'车内 23°C   /   独立供暖'}
  if(fault){a='外接断电'+(e?'  /  险情中':alert?'  /  预警中':'  /  待修复');b='车内 23°C   /   独立供暖'}
  const signature=[a,b,score,!!v?.ready,!!alert,fault,!!e].join('|');
  goal=.99-.099*clamp(score,0,20);target.visible=!!r;
  if(r)target.rotation.z=.99-.099*r.need;
  if(owner!==S){
   owner=S;needle.rotation.z=goal;arm=fault?.89:alert&&!r.safe?.32:-.86;
   lock.position.y=v?.ready?.024:-.016
  }
  if(signature!==key){
   key=signature;
   const c=screen.image.getContext('2d');
   c.fillStyle='#161c19';c.fillRect(0,0,768,248);
   c.font='600 78px Microsoft YaHei';c.textAlign='center';
   c.fillStyle=fault||alert||e?'#ffbc75':'#dfd2ad';c.fillText(a,384,109,721);
   c.fillStyle='#adbfad';c.font='54px Microsoft YaHei';c.fillText(b,384,201,720);
   // Fine glass lines only. The readout is redrawn on state changes.
   c.fillStyle='#14161223';for(let y=0;y<248;y+=6)c.fillRect(0,y,768,1);
   screen.needsUpdate=true;
   jewels[0].emissive.setHex(0xa7d1a1).multiplyScalar(1.79);
   jewels[1].emissive.setHex(fault?0xe2663e:e||alert?0xffbd52:0x9ccfb6).multiplyScalar(fault||e||alert?2.06:1.24)
  }
  lastFault=fault;
  targetAngle=fault?.89:alert&&!r.safe?.32:-.86;
  actionName=command();dirty=false
 }
 function tick(t,dt){
  if(dirty||owner!==S)render();
  const f=$('steady').checked?1:1-Math.exp(-dt*14);
  needle.rotation.z=lerp(needle.rotation.z,goal,f);
  const grip=drag?.breaker;
  const tilt=grip?.owner===S?lerp(grip.from,-.86,grip.throw):targetAngle;
  arm=lever.rotation.x=lerp(arm,tilt,grip?Math.min(1,f*2):f);
  lock.position.y=lerp(lock.position.y,S.vigil?.ready&&!lastFault?.024:-.016,f);
  sw.position.z=.015+.004*(1-level);
  const backup=(1-level)**2;
  strip.color.setRGB(1,.93,.8).multiplyScalar(.105+backup*2.45)
 }
 animators.push(tick);
 return {hit,use,focus,start,pull,finish,hud}
})();
