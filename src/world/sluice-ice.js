// A continuous strip runs down each lip with finer, fluted fingers growing
// beneath it. Bind every root to a gate before batching in the dam's frame.
const sluiceThrow=`
 // Horizontal travel from a lip with a slight initial downward velocity.
 float planeDepth(float f){return 2.473+1.074*(sqrt(.012+f)-.10954);}
`;
const sluiceGLSL=sluiceThrow+`
 uniform vec4 sluiceIce;
 float gateFrost(float x){
  return x< -7.8?sluiceIce.x:(x<4.6?sluiceIce.y:(x<16.75?sluiceIce.z:sluiceIce.w));
 }
 // Centre and outward normal of the spillway at the current surface level.
 vec4 outfall(float n,float water){
  float theta=.032-.177*n;
  vec2 u=vec2(sin(theta),cos(theta));
  vec2 p=vec2(n*6.52,-23.+n*n*.59);
  vec2 hub=vec2(5.45,-4.81)+mat2(.999488,-.031994,.031994,.999488)*p;
  return vec4(hub+u*planeDepth(clamp((.392-water)/3.887,0.,1.)),u);
 }
`;
function buildSluiceIce(barrier,segments){
 const points=[],axes=[],roots=[],spines=[],effect=[],idx=[],local=V(),up=V(),anchor=V();
 let seed=241204;
 const rnd=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
 function horn(m,k,x,y,z,w,h,delay,slope){
  const lean=.083*(rnd()-.5),shift=rnd()*tau,N=9;
  anchor.set(x,y,z).applyMatrix4(m);
  for(const [j,t] of [0,.08,.29,.62,.91,1].entries()){
   const r=w*[.84,1,.76,.49,.17,.019][j];
   const first=points.length/3,core=local.set(x+t*lean,y-t*h,z+slope*t*h).applyMatrix4(m).toArray();
   for(let l=0;l<N;l++){
    const a=l*tau/N+shift+.117*t,flute=.73+.26*Math.sin(shift+2.72*l)+.19*rnd();
    const u=Math.cos(a),v=Math.sin(a);
    local.set(x+t*lean+r*u*flute,y-t*h,z+slope*t*h+v*r*.944*flute).applyMatrix4(m);
    up.set(u,j<1?.61:-.154+v*slope,v).transformDirection(m);
    points.push(...local.toArray());axes.push(...up.toArray());roots.push(...anchor.toArray(),delay);
    spines.push(...core);effect.push(k,t,flute);
    if(j){
     const a0=first+l,b0=first+(l+1)%N;
     idx.push(a0-N,b0-N,a0,b0-N,b0,a0)
    }
   }
  }
 }
 for(let k=0;k<4;k++){
  const span=segments[k*2+1];span.updateMatrix();
  const m=span.matrix;
  for(const sign of [-1,1]){
   for(let j=0;j<15;j++){
    const u=j/15,a=2.42-u*2.28,x=sign*(a+rnd()*.054);
    horn(m,k,x,4.292,2.571,.194+rnd()*.168,3.35+rnd()*.72,.02+.81*u,.261);
    horn(m,k,x+.032*sign,4.294,2.633,.104+rnd()*.103,1.731+rnd()*1.914,.035+.741*u,.287)
   }
   for(let j=0;j<20;j++){
    const x=sign*(.11+j*.152+.039*rnd());
    horn(m,k,x,5.133,2.841,.024+.093*rnd(),.177+(.311+.454*rnd())*(.55+.53*Math.abs(x)),.38*rnd(),.056)
   }
  }
 }
 const geo=new T.BufferGeometry();
 for(const [name,data,n] of [['position',points,3],['normal',axes,3],['root',roots,4],['spine',spines,3],['chill',effect,3]]){
  geo.setAttribute(name,new T.Float32BufferAttribute(data,n))
 }
 geo.setIndex(idx);
 const material=new T.ShaderMaterial({uniforms:{...horizon,sluiceIce,rain:climate},side:T.DoubleSide,
  vertexShader:`
   attribute vec4 root;attribute vec3 chill,spine;uniform vec4 sluiceIce;
   varying vec3 wp,n;varying vec2 grain;
   void main(){
    float ice=sluiceIce[int(chill.x)];
    float r=smoothstep(root.w,root.w+.24,ice);
    float h=smoothstep(root.w,.974,ice);
    vec3 tip=mix(root.xyz,spine,h)+(position-spine)*r;
    vec4 q=modelMatrix*vec4(tip,1.);
    wp=q.xyz;grain=chill.yz;n=normalize(mat3(modelMatrix)*normal);
    gl_Position=projectionMatrix*viewMatrix*q;
   }`,
  fragmentShader:skyParams+`
   uniform float rain;varying vec3 wp,n;varying vec2 grain;
   void main(){
    vec2 tex=vec2(wp.x+wp.z*.37,wp.y);
    float streak=.49*wn(tex*vec2(49.,1.8))+.32*wn(tex*vec2(18.,.68))+.19*wn(tex*68.);
    vec3 N=normalize(n),V=normalize(cameraPosition-wp);
    float rim=pow(1.-abs(dot(N,V)),2.42);
    float shine=pow(max(.0,dot(N,normalize(V+vec3(-.54,.77,.119)))),19.);
    float trapped=smoothstep(.67,.914,streak+.24*grain.y-.14*grain.x);
    vec3 ice=mix(vec3(.119,.181,.21),vec3(.51,.617,.693),streak*.51+trapped*.49);
    ice*=.79+.21*N.y+.16*wn(tex*4.)+.31*rim;
    ice+=vec3(.136,.158,.167)*(.7*rim+shine);
    ice=mix(ice,ice*vec3(.484,.579,.642),rain*.74);
    gl_FragColor=vec4(noct(ice)+arc*vec3(.21,.33,.43),1.);
   }`});
 const mesh=new T.Mesh(geo,material);barrier.add(mesh);
 animators.push(()=>{mesh.visible=firAge.ridge>0})
}
