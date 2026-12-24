'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {listeningClip,earProfiles}=require('../../src/systems/headphones.mjs');

test('ear profiles return to unity without changing the music fader',()=>{
 assert.deepEqual(earProfiles.off,{wind:1,bass:0,treble:0,cabin:0,near:0});
 for(const {open,hush} of [earProfiles.max,earProfiles.buds]){
  assert(open.wind<=1&&open.wind>.9&&hush.wind>0&&hush.wind<.6);
  assert(hush.cabin<=open.cabin-8&&hush.bass<=open.bass-9);
  assert(hush.treble<open.treble&&open.near===hush.near&&open.near>.8&&open.near<=1);
  assert(open.wind*Math.pow(10,open.treble/20)<=1)
 }
});

test('short listening comparisons are repeatable across filters, fade at both ends and stay below clipping',()=>{
 for(const rate of [44100,48000,96000]){
  const rough=[];
  for(const id of ['roof','wood','keys']){
   const data=listeningClip(id,rate);
   assert.deepEqual(data,listeningClip(id,rate));assert.equal(data.length,Math.ceil(rate*3.6));
   assert(data[0]===0&&data.at(-1)===0);
   let power=0,slope=0;
   for(let i=1;i<data.length;i++){
    const n=data[i];assert(Math.abs(n)<.5);power+=n*n;slope+=(n-data[i-1])**2
   }
   assert(Math.sqrt(power/data.length)>.008);rough.push(slope/power)
  }
  assert(rough[0]>rough[1]*10&&rough[0]>rough[2]*10)
 }
 assert.throws(()=>listeningClip('bad',48000));assert.throws(()=>listeningClip('roof',Infinity))
});
