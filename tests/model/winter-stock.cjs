const test=require('node:test'),assert=require('node:assert/strict');
test('winter cupboard tops up missing portions without double charging or spending in preview',async()=>{
 const {stockQuote,stockOrder}=await import('../../src/systems/rv-mods.mjs');
 const rates={offers:{food:[4,12],water:[4,8],green:[2,12]},recipe:{food:2,water:1},discount:x=>x};
 const s={rig:{owned:1024,equipped:0},bag:{food:7,water:6,green:0,cash:70}};
 const row={target:7,greens:false,cash:23},before=structuredClone(s);
 assert.deepEqual(stockQuote(s.bag,7,false,rates),{cash:23,goods:{food:7,water:1}});
 assert.deepEqual(stockQuote(s.bag,7,true,{...rates,discount:x=>Math.ceil(.8*x)}),{cash:30,goods:{food:7,water:1,green:2}});
 assert.throws(()=>stockOrder(s,row,rates));assert.deepEqual(s,before);
 s.rig.equipped=1024;
 for(const change of [{cash:0},{target:-1},{target:8},{greens:'yes'}])assert.throws(()=>stockOrder(s,{...row,...change},rates));
 assert.deepEqual(s.bag,before.bag);
 stockOrder(s,row,rates);
 assert.deepEqual(s.bag,{food:14,water:7,green:0,cash:47});
 assert.throws(()=>stockOrder(s,row,rates));
 assert.deepEqual(stockQuote(s.bag,4,false,rates),{cash:0,goods:{}});
 stockOrder(s,{...row,greens:true,cash:12},rates);
 assert.deepEqual(s.bag,{food:14,water:7,green:2,cash:35});
 s.bag.cash=1;assert.throws(()=>stockOrder(s,{target:10,cash:24,greens:false},rates));
 assert.deepEqual(s.bag,{food:14,water:7,green:2,cash:1})
});
