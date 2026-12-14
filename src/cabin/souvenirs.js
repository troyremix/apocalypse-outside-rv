// Fittings brought back from the pier and hillside. A narrow rail fastened above the sofa.
const harborShelf=(()=>{
 const rail=group(decor,2.31,1.317,-1.615,-.17),sill=group(rail),bell=group(rail,-.098,.242,0),snow=group(rail,.075,.001,.012);
 grainBox(sill,0,-.012,0,.389,.024,.184,oak,.007,0,.8,2);
 box(sill,0,-.014,.091,.359,.003,.003,brass);
 for(let x of [-.142,.142]){
  box(sill,x,-.074,-.069,.023,.147,.013,iron,.003);
  rod(sill,[x,-.137,-.069],[x,-.021,.062],.006,bronze,10);
  for(let y of [-.13,-.056])cyl(sill,x,y,-.058,.004,.012,nickel,.005,8,Q)
 }
 const stand=group(rail,-.098,.003,0);
 cyl(stand,0,.008,0,.069,.016,iron,.07,32);
 cyl(stand,0,.017,0,.061,.003,brass,.062,32);
 tube(stand,[[0,.011,-.041],[0,.202,-.041],[0,.242,-.033],[0,.255,.002],[0,.248,.023]],.006,bronze);
 ring(bell,0,-.009,.023,.009,.002,brass);
 const shell=lathe(bell,0,-.133,.023,[[.054,.003],[.061,.003],[.064,.006],[.063,.011],[.052,.017],[.042,.034],[.034,.061],[.033,.093],[.028,.104],[.017,.111],[.01,.112],[.009,.12],[.001,.12]],metal(0xc68b47,.72,.34),34);
 shell.material.side=T.DoubleSide;
 for(const [rad,y] of [[.038,-.088],[.048,-.109],[.061,-.12]])ring(bell,0,y,.023,rad,.001,bronze,Q);
 const pendulum=group(bell,0,-.029,.023);cyl(pendulum,0,-.054,0,.0029,.113,iron);
 ball(pendulum,0,-.109,0,.009,.009,.009,bronze,10);
 tube(pendulum,[[0,-.119,0],[.008,-.135,.011],[.005,-.153,.013],[-.008,-.155,.013],[0,-.117,0]],.0028,linCord(),16);
 function linCord(){return mat(0xb09063,{roughness:.9})}
 // A tiny alpine house inside a thin cloche, its lit windows coupled to the mountain grid.
 const beams=basic(0xffbd72),ember=basic(0xffdfa1);
 cyl(snow,0,.014,0,.079,.027,wood,.079,36);
 cyl(snow,0,.029,0,.079,.004,brass,.079,36);
 cyl(snow,0,.035,0,.073,.008,0xb2b8b1,.072,36);
 const cabin=group(snow,.002,.04,.008,.15);
 box(cabin,0,.029,0,.072,.055,.057,0x6c4631);
 for(let i of [-1,1]){
  box(cabin,i*.022,.062,0,.061,.009,.079,0xc8ccc6).rotation.z=-i*.58;
  box(cabin,i*.02,.033,.029,.015,.018,.002,beams);
  box(cabin,i*.02,.033,.03,.002,.019,.002,0x473422);
  box(cabin,i*.036,.03,0,.002,.016,.018,ember);
 }
 box(cabin,0,.019,.029,.013,.038,.003,0x2c2522);
 box(cabin,-.019,.073,-.019,.011,.032,.012,0x6e5244);
 for(let k=0;k<5;k++){
  const a=2.9+k*.87,r=.058,sc=.5+(k%3)*.19;
  for(let j=0;j<3;j++)cyl(snow,Math.cos(a)*r,.055+j*.021*sc,Math.sin(a)*r,(.025-j*.003)*sc,.061*sc,j===2?0xc1c7c2:0x364f45,.002,8)
 }
 const dome=lathe(snow,0,0,0,[[.076,.031],[.076,.124],[.073,.14],[.063,.158],[.05,.17],[.024,.18],[0,.183]],new T.MeshStandardMaterial({roughness:.12,color:0xd0e2e2,metalness:.28,transparent:true,opacity:.108,depthWrite:false}),36);
 ball(snow,0,.19,0,.009,.009,.009,brass,10);
 // Reflections on the cloche are strongest at the rim. The cabin lights form a pair of warm streaks.
 dome.material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
  fragmentShader:`varying vec3 n,v;
   void main(){
    vec3 N=normalize(n),V=normalize(v),r=reflect(-V,N);
    float edge=pow(1.-max(dot(N,V),.0),3.5);
    float band=(1.-smoothstep(.005,.085,abs(r.x+.74)))*smoothstep(.04,.48,r.y);
    float window=(1.-smoothstep(.0,.09,abs(r.x-.56)))*smoothstep(.12,.53,r.y);
    float sheen=band*.22+window*.24;
    float lamp=pow(max(dot(r,normalize(vec3(-.35,.83,.4))),0.),104.)*.64;
    gl_FragColor=vec4(mix(vec3(.49,.66,.71),vec3(1.,.79,.5),clamp(lamp*3.+band*.7,.0,1.)),.035+edge*.5+sheen+lamp);
   }`
 });
 ring(snow,0,.04,0,.076,.0012,brass,Q);
 cyl(snow,0,.182,0,.014,.005,brass,.008,24);
 const bark=mat(0x38261d),sillwood=mat(0x86512f);
 for(const side of [-1,1]){
  box(cabin,side*.02,.033,.031,.016,.0016,.001,bark);
  box(cabin,side*.02,.022,.031,.021,.0029,.005,sillwood);
  box(cabin,side*.035,.031,.029,.0034,.054,.004,bark);
  box(cabin,side*.024,.057,.01,.058,.006,.081,bark).rotation.z=-side*.58;
  box(cabin,side*.038,.032,0,.001,.002,.021,bark);
  box(cabin,side*.038,.032,0,.001,.019,.002,bark)
 }
 for(let j=0;j<3;j++)box(cabin,0,.009-j*.003,.033+j*.005,.02,.003,.005,sillwood);
 box(cabin,0,.028,.032,.007,.007,.001,beams);box(cabin,-.019,.091,-.019,.015,.004,.016,bark);
 box(cabin,0,.052,.029,.041,.01,.003,bark);
 for(let j=-1;j<=1;j++)box(cabin,j*.009,.052,.031,.006,.005,.001,ember);
 const badge=canvasMap(256,64,ctx=>{
  ctx.fillStyle='#4e3726';ctx.fillRect(0,0,256,64);ctx.lineWidth=2;ctx.strokeStyle='#c29656';ctx.strokeRect(4,4,248,56);
  ctx.textAlign='center';ctx.fillStyle='#edcf94';ctx.font='bold 34px Georgia';ctx.fillText('N  ·  0 9',128,44)
 });
 mesh(stand,new T.PlaneGeometry(.073,.018),basic(0xffffff,{map:badge}),0,.012,.07);
 const fall=new Float32Array(42*3);
 for(let i=0;i<42;i++){const a=i*2.36,r=.022+.042*(Math.sin(i*21)*.5+.5);fall[3*i]=Math.cos(a)*r;fall[3*i+2]=Math.sin(a)*r}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(fall,3));const flakes=new T.Points(g,new T.PointsMaterial({size:.0024,color:0xffeedc,transparent:true,depthWrite:false,opacity:.78}));flakes.frustumCulled=false;snow.add(flakes);
 const snowLight=new T.PointLight(0xffbf7e,0,.38,1.5);snowLight.position.set(0,.089,.031);snow.add(snowLight);

 // Xiao Man's hand-drawn crayon picture "有轮子的家", framed on the wall between sofa and bedroom.
 const drawingFrame=group(decor,2.852,1.53,-1.705);
 const drawingTex=canvasMap(512,360,(c,w,h)=>{
  c.fillStyle='#f4ecdc';c.fillRect(0,0,w,h);
  // Soft sky & fluffy cloud
  c.fillStyle='#dce5ec';c.fillRect(16,16,w-32,h-32);
  c.fillStyle='#f7f3ea';
  for(const [cx,cy,r] of [[156,88,34],[192,76,42],[232,88,32],[340,94,28],[372,88,34],[400,98,24]]){
   c.beginPath();c.arc(cx,cy,r,0,tau);c.fill()
  }
  // Gentle rain streaks
  c.strokeStyle='#7a93a688';c.lineWidth=2.5;
  for(let i=0;i<22;i++){const rx=36+i*21,ry=124+(i*37)%65;c.beginPath();c.moveTo(rx,ry);c.lineTo(rx-5,ry+18);c.stroke()}
  // Ground & snow hill
  c.fillStyle='#b7c1b8';c.beginPath();c.moveTo(16,274);c.quadraticCurveTo(256,246,w-16,272);c.lineTo(w-16,h-16);c.lineTo(16,h-16);c.closePath();c.fill();
  // Hand-drawn 07 RV body
  c.fillStyle='#b87c4b';c.strokeStyle='#4a3525';c.lineWidth=5;
  c.beginPath();c.roundRect(140,174,232,90,14);c.fill();c.stroke();
  c.fillStyle='#7e583b';c.fillRect(140,236,232,28);
  // Warm glowing panoramic window
  c.fillStyle='#ffd98a';c.strokeStyle='#4a3525';c.lineWidth=4;
  c.beginPath();c.roundRect(162,190,126,42,6);c.fill();c.stroke();
  c.beginPath();c.roundRect(302,192,52,38,6);c.fill();c.stroke();
  // Little cat silhouette & reading lamp glow inside window
  c.fillStyle='#5c3f2b';c.beginPath();c.arc(212,224,9,0,tau);c.fill();
  c.beginPath();c.moveTo(205,218);c.lineTo(207,210);c.lineTo(212,216);c.fill();
  c.beginPath();c.moveTo(212,216);c.lineTo(217,210);c.lineTo(219,218);c.fill();
  // Wheels
  for(const wx of [188,324]){
   c.fillStyle='#35322e';c.beginPath();c.arc(wx,268,20,0,tau);c.fill();
   c.fillStyle='#d8c7a3';c.beginPath();c.arc(wx,268,8,0,tau);c.fill()
  }
  // Child's caption
  c.fillStyle='#46392d';c.font='bold 24px "Microsoft YaHei",sans-serif';c.fillText('07 · 有轮子的家',42,324);
  c.font='18px Georgia,serif';c.textAlign='right';c.fillText('— 小满',w-38,324)
 });
 grainBox(drawingFrame,0,0,0,.352,.254,.018,wood,.006);
 box(drawingFrame,0,0,.008,.318,.22,.005,0xeae1cf);
 surface(drawingFrame,0,0,.012,.298,.204,new T.MeshStandardMaterial({map:drawingTex,roughness:.78}));
 cyl(drawingFrame,0,.134,.005,.006,.012,brass,.006,12,Q);
 drawingFrame.visible=false;

 const h=V(),bounds=new T.Box3();let when=-99;
 function hit(r,focused=false){
  if(!focused&&!['walk','desk','sofa'].includes(player))return null;
  if(drawingFrame.visible){
   bounds.min.set(2.66,1.38,-1.76);bounds.max.set(3.04,1.68,-1.62);
   const p=r.intersectBox(bounds,h);
   if(p){const t=p.distanceTo(r.origin);if(t<3.2)return {kind:'drawing',name:'看小满的画',t}}
  }
  if(!rail.visible)return null;
  for(const [on,k,x,z,label] of [[S.cove.home,'bell',2.218,-1.631,'轻敲船钟'],[S.cove.town,'coveLamp',2.39,-1.593,S.cove.lantern?'熄灭雪屋':'点亮雪屋']]){
   if(!on)continue;
   bounds.min.set(x-.083,1.308,z-.089);bounds.max.set(x+.083,k==='bell'?1.576:1.527,z+.085);
   const p=r.intersectBox(bounds,h);if(!p)continue;const t=p.distanceTo(r.origin);
   if(t<3.3)return {kind:k,name:label,t}
  }
  return null
 }
 function viewDrawing(){
  if(!drawingFrame.visible)return;
  cue('letter');
  msg('小满画的「有轮子的家」——“我把它停在一朵云下面。”',4600)
 }
 function chime(){
  if(!S.cove.home||awakeTime-when<.45)return;
  when=awakeTime;coveSound('bell',0);sayRoad(muted?'旧钟晃了晃。按 M 打开声音。':'钟声在木墙间慢慢散了。')
 }
 function glow(){
  if(!S.cove.town)return;S.cove.lantern=!S.cove.lantern;saveRoad();cue('latch');sayRoad(S.cove.lantern?'窗边的小屋亮起来了。':'小屋里的灯熄了。')
 }
 animators.push(t=>{
  const v=S.cove;rail.visible=v.home||v.town;stand.visible=bell.visible=v.home;snow.visible=v.town;
  drawingFrame.visible=!!((S.errands||0)&1);
  if(bell.visible){
   const a=Math.max(0,t-when);
   bell.rotation.z=.28*Math.sin(a*14.6)*Math.exp(-a*2.74);pendulum.rotation.z=-.5*Math.sin(a*19.7)*Math.exp(-a*3.54)
  }
  if(snow.visible){
   const on=v.lantern;
   snowLight.intensity=on?.018:0;
   beams.color.setHex(on?0xffaf59:0x4b473b).multiplyScalar(on?2.1:1);ember.color.copy(beams.color);
   for(let j=0;j<42;j++)fall[j*3+1]=.145-((j*.309+t*(.027+.004*(j%5)))%.103);
   g.attributes.position.needsUpdate=true;flakes.rotation.y=t*.092
  }
 });
 return {hit,ring:chime,glow,drawing:viewDrawing}
})();