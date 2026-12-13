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

 const h=V(),bounds=new T.Box3();let when=-99;
 function hit(r,focused=false){
  if(!rail.visible||!focused&&!['walk','desk','sofa'].includes(player))return null;
  for(const [on,k,x,z,label] of [[S.cove.home,'bell',2.218,-1.631,'轻敲船钟'],[S.cove.town,'coveLamp',2.39,-1.593,S.cove.lantern?'熄灭雪屋':'点亮雪屋']]){
   if(!on)continue;
   bounds.min.set(x-.083,1.308,z-.089);bounds.max.set(x+.083,k==='bell'?1.576:1.527,z+.085);
   const p=r.intersectBox(bounds,h);if(!p)continue;const t=p.distanceTo(r.origin);
   if(t<3.3)return {kind:k,name:label,t}
  }
  return null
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
 return {hit,ring:chime,glow}
})();