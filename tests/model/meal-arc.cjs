'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const read=file=>fs.readFileSync(path.join(root,'src',file+'.js'),'utf8');
const src=read('cabin/supper'),glove=read('cabin/cup-grip');
function part(s,from,to){
  const i=s.indexOf(from),j=s.indexOf(to,i+from.length);
  assert(i>=0&&j>i,from+' ... '+to);return s.slice(i,j);
}
const {sin,cos,PI,min,max,hypot}=Math;
function V(x=0,y=0,z=0){
  return {x,y,z,set(x,y,z){Object.assign(this,{x,y,z});return this},
    copy(p){return this.set(p.x,p.y,p.z)},add(p){return this.set(this.x+p.x,this.y+p.y,this.z+p.z)},
    lerp(p,k){return this.set(this.x+(p.x-this.x)*k,this.y+(p.y-this.y)*k,this.z+(p.z-this.z)*k)}};
}
// Rotate Z, then X, then Y, as for the spoon and camera in Three's YXZ order.
function rotate({x,y,z},a=0,b=0,c=0){
  const u=x*cos(c)-y*sin(c),v=x*sin(c)+y*cos(c),w=v*sin(a)+z*cos(a);
  return V(u*cos(b)+w*sin(b),v*cos(a)-z*sin(a),w*cos(b)-u*sin(b));
}
function group(parent,x=0,y=0,z=0,yaw=0){
  const position=V(x,y,z),rotation=V(0,yaw,0);
  return {position,rotation,world(p){const q=rotate(p,rotation.x,rotation.y,rotation.z).add(position);
    return parent?parent.world(q):q}};
}
const noop=()=>{},T={Group:group,MathUtils:{smootherstep(x,l,r){
  const t=max(0,min(1,(x-l)/(r-l)));return t*t*t*(t*(6*t-15)+10);
}}};
function rig(aspect){
  const sections=[],cam={aspect},ctx={T,V,group,cam,decor:null,glaze:0,steel:0,wood:0,edge:0,brown:0,
    tau:2*PI,Q:PI/2,side:0,welt:0,buck:0,cord:0,sew:g=>g,coat:noop,cue:noop,offset:V(),mouth:V(),tasting:{kind:'stew'},
    form(g,rows){sections.push(...rows);return noop},
    lathe(g,x,y,z,profile,m,n){g.profile=profile;return {x,y,z,profile,n,scale:{z:1}}},
    ring(g,x,y,z,r,w){if(!g.rim)g.rim={r,w,y}},
    grainBox(g,x,y,z,w,h,d){g.deck={y:y+h/2,w,d}}};
  const desk=vm.runInNewContext(read('core/controls').match(/\bdesk:(\[[^\]]+\])/)[1]);
  const seat=vm.runInNewContext(part(read('ui/cabin-day'),'const seat=S.dish?',':null;').split('?')[1],{destinations:{desk}});
  cam.localToWorld=p=>p.copy(rotate(p,seat[4],seat[3]).add(V(...seat)));
  // Only evaluate geometry and transforms. Skip drawing, ripple updates and sound callbacks.
  const action=part(src,'function poseBite(','function serve(');
  const stew=src.slice(src.indexOf("const o=vessel('stew'"));
  const code=[
    part(read('cabin/desk'),'const top=',';')+';',
    part(src,'const x=','let seed='),part(src,'grainBox(tray,','const lip='),
    part(src,'const linen=','for(let f='),part(src,'const spoon=','tube(spoon,'),
    part(src,'function vessel(','function leaf('),
    part(stew,'const o=vessel(',')')+');',part(stew,'const y=',';')+';',
    part(glove,'function utensil()','return {frame,press'),
    'const grip=utensil(),restP=spoon.world(V());',
    'function frame(t){',part(action,'const {kind}=tasting','spoon.rotation.set('),
    part(action,'spoon.rotation.set(',';')+';',part(action,'const {hand,sleeve}=grip','hand.visible='),'}',
    '({tray,spoon,dip,o,y,grip,frame})'
  ].join('\n');
  const r=vm.runInNewContext(code,ctx);
  const {dip,spoon}=r;
  const head=Array.from({length:dip.n},(_,i)=>dip.profile.map(([radius,h])=>{
    const a=2*PI*i/dip.n;return V(dip.x+radius*sin(a),dip.y+h,dip.z+radius*cos(a)*dip.scale.z)
  })).flat();
  return {...r,head,sections,world:p=>rotate(p,spoon.rotation.x,spoon.rotation.y,spoon.rotation.z).add(spoon.position)};
}

for(const [w,h] of [[844,390],[390,844]])test('desk stew: spoon, rim and grasp '+w+'x'+h,t=>{
  const {frame,world,tray,o,y,grip,head,sections}=rig(w/h);
  const bowl=o.world(V()),deck=tray.world(V(0,tray.deck.y,0)),rim=o.rim;
  const inner=min(...o.profile.filter(p=>p[1]>=rim.y).map(p=>p[0])),outer=rim.r+rim.w;
  assert(head.length>0&&sections.length>0&&inner<outer&&y<rim.y);
  let low=Infinity,hand=Infinity,edge=Infinity,peak=-Infinity,lastWet=-1,highest=-1;
  // Locate the return from the measured peak, independent of animation keyframes.
  for(let i=0;i<1000;i++){
    frame(i/1000);
    let high=-Infinity,gap=Infinity;
    for(const point of head){
      const p=world(point),r=hypot(p.x-bowl.x,p.z-bowl.z),height=p.y-bowl.y;
      if(r<inner*.8){low=min(low,height-y);if(height<y)lastWet=i}
      if(r>=inner&&r<=outer)gap=min(gap,height-rim.y-rim.w);
      high=max(high,height);
    }
    if(high>peak){peak=high;highest=i;edge=Infinity}
    else edge=min(edge,gap);
    // Bound each glove control section by its larger semiaxis, in tray coordinates.
    for(const [x,y,z,a,b] of sections){
      const p=world(grip.hand.world(V(x/1000,y/1000,z/1000))),r=max(a,b)/1000;
      const local=rotate(V(p.x-deck.x,p.y-deck.y,p.z-deck.z),0,-tray.rotation.y);
      if(Math.abs(local.x)<tray.deck.w/2+r&&Math.abs(local.z)<tray.deck.d/2+r)hand=min(hand,local.y-r);
    }
  }
  const mm=x=>(1000*x).toFixed(1)+' mm';
  t.diagnostic('immersion '+mm(-low)+', return lip gap '+mm(edge)+', glove to tray '+mm(hand));
  assert(low<0&&lastWet>=0,'spoon never entered the soup');
  assert(highest>lastWet&&peak>rim.y,'spoon did not lift cleanly after the scoop');
  assert(Number.isFinite(edge)&&edge>0,'spoon did not clear the rim on return');
  assert(Number.isFinite(hand)&&hand>=0,'glove intersects tray or never reaches it');
});
