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

test('two meals share one inventory, never ordering electricity or equipment',()=>{
 const {winterMenu,stockOrder,stockQuote}=require('../../src/systems/rv-mods.mjs');
 const menu=winterMenu({stew:['汤',{food:2,water:1},0,0,''],pie:['派',{food:1,green:2,energy:4},0,0,'oven']});
 const rates={offers:{food:[4,12],water:[4,8],green:[2,12]},menu,discount:x=>x};
 assert.deepEqual(menu,{items:{food:3,water:1,green:2},devices:['oven'],energy:4,names:['汤','派']});
 for(const pc of [false,true])for(let food=0;food<=4;food++)for(let green=0;green<=3;green++)for(let water=0;water<=2;water++){
  rates.discount=n=>pc?Math.ceil(n*.8):n;
  const bag={food,water,green,energy:0,cash:30},s={rig:{equipped:1024},bag};
  const q=stockQuote(bag,'menu',false,rates),order={...q,target:'menu',greens:false};
  assert(!('energy' in q.goods));
  const cash=Math.ceil(Math.max(3-food,0)*(pc?2.5:3))+Math.max(2-green,0)*(pc?5:6)+(water?0:2);
  assert.equal(q.cash,cash);
  if(cash)stockOrder(s,order,rates);
  assert.deepEqual(bag,{energy:0,cash:30-cash,food:Math.max(3,food),water:Math.max(1,water),green:Math.max(2,green)});
  assert.throws(()=>stockOrder(s,order,rates))
 }
 assert.throws(()=>stockQuote({},'menu',true,rates))
});
