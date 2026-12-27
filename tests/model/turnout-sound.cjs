'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'../../src',f),'utf8');
test('every turnout has a dry weather mix and a finite interval between distant sounds',()=>{
 const road=read('travel/roadside-stops.js'),audio=read('core/audio.js'),noop=()=>{};
 const c={S:{day:1,finds:0},steer:()=>0,wash:noop,air:noop,tone:noop,phrase:noop,projector:noop,mew:noop,gull:noop,brokenCall:noop,random:(x,y)=>(x+y)*.5,roof:{},farField:{},firstStopCall:true};
 const {turnouts,terrains,turnoutEffect}=vm.runInNewContext([
  road.slice(0,road.indexOf('const lay=')),audio.slice(audio.indexOf('const terrains=['),audio.indexOf('];',audio.indexOf('const terrains=['))+2),
  audio.slice(audio.indexOf('function turnoutEffect('),audio.indexOf('function outbreakEffect(')),
  '({turnouts,terrains,turnoutEffect})'
 ].join('\n'),c);
 assert.equal(turnouts.length+1,terrains.length);
 for(const day of [1,100])for(const finds of [0,(1<<turnouts.length)-1]){
  Object.assign(c.S,{day,finds});
  for(let n=1;n<=turnouts.length;n++){
   assert.equal(terrains[n].length,6);assert(terrains[n].every(x=>Number.isFinite(x)&&x>=0));
   const delay=turnoutEffect(n,day===1?0:1);assert(delay>0&&delay<60)
  }
 }
});
