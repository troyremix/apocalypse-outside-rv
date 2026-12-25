'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');

test('the upstairs passage admits a sight line, the divider blocks it from either room',()=>{
 const code=fs.readFileSync(path.join(__dirname,'../../src/cabin/sky-loft.js'),'utf8');
 const source=code.slice(code.indexOf('function hit(r)'),code.indexOf('function pickUpstairs(r)'));
 const item={kind:'skyloft:scope',t:.92};
 const hit=Function('upstairs','enabled','winterRoom','pickUpstairs',source+';return hit')(
  true,()=>true,{enabled:true},()=>item);
 const ray=(x,y,z,dir)=>({origin:{x,y,z},direction:{x:dir,y:0,z:0}});
 for(const [x,dir] of [[-1.8,1],[-.88,-1]]){
  assert.equal(hit(ray(x,4.08,-.55,dir)),null);
  assert.equal(hit(ray(x,4.08,1.23,dir)),null);
  assert.equal(hit(ray(x,4.68,.61,dir)),null);
  assert.equal(hit(ray(x,4.08,.61,dir)),item);
  assert.equal(hit(ray(x,4.08,-.55,-dir)),item)
 }
 item.t=.23;
 assert.equal(hit(ray(-1.8,4.08,-.55,1)),item)
});
