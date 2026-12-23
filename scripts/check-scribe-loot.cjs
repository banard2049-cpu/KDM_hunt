'use strict';
const assert=require('node:assert/strict');
const E=require('../assets/loot-engine.js');
const data=require('../data/loot.json');
const stock=require('../assets/scribe-loot.js');
const kit=require('../docs/KDM-Hunt-Loot.json').expansion;
const map=require('../assets/scribe-loot-map.js');
const cards=stock.describe(data,{held:Object.keys(data.cards)},E);
const inventory={resources:{},gear:{}};
assert.equal(cards.length,693);
assert.equal(cards.filter(c=>c.entry?.[3]).length,76);
const kitIds=new Set();
for (const {name,kind,entry} of cards) {
  assert.ok(entry,name);
  const [deck,id,title,custom]=entry;
  assert.ok(deck && id && title,name);
  (inventory[kind][deck]??={})[id]=0;
  if (custom) {
    const config=kind==='gear'?kit.gearConfig:kit.resourceConfig;
    assert.equal(config[deck][id].title,title);
    assert.equal(config[deck][id].expansion,kit.id);
    kitIds.add(id);
  }
}
assert.equal(kitIds.size,44);
assert.equal(map.gear.Iron[1],'ironHandLeft');
assert.equal(map.gear.Hand[1],'ironHandRight');
assert.equal(map.resources.Iron[1],'iron');
assert.equal(map.resources['Sighting Bloom'][2],'Sighing Bloom');
assert.equal(map.resources['网状抓手'][2],'Reticulated Grabber');
const all=stock.plan(cards,inventory,{});
assert.ok(all.every(row=>row.state==='ready'));
const {queue}=stock.batches(all);
assert.equal(queue.flatMap(p=>p.rows).length,cards.length);
assert.ok(queue.every(p=>p.action==='increaseGear'?p.rows.length===1:p.values[0].length<=48));
const unavailable=stock.plan(cards,{resources:{},gear:{}},{});
assert.equal(unavailable.filter(row=>row.state==='custom').length,76);
assert.equal(unavailable.filter(row=>row.state==='missing').length,617);
const basicStock={resources:{Basic:{monsterHide:0}},gear:{'Rare Gear':{regalFauldsGC:0}}};
const pack=stock.supplement(basicStock,'test-kit');
assert.ok(pack.count>300);
for (const [kind,config] of [['resources','resourceConfig'],['gear','gearConfig']]) {
  for (const [deck,items] of Object.entries(pack.file.expansion[config])) {
    for (const item of Object.values(items)) {
      assert.ok(!['Monster Hide','Regal Faulds'].includes(item.title));
      assert.equal(item.expansion,'test-kit');
      (basicStock[kind][deck]??={})[item.id]=0;
    }
  }
}
assert.equal(stock.supplement(basicStock,'next').count,0);
const covered=stock.plan(cards,basicStock,{});
assert.ok(covered.every(row=>row.state==='ready'));
assert.equal(covered.find(r=>r.name==='Regal Faulds').id,'regalFauldsGC');
assert.equal(covered.find(r=>r.name==='Monster Hide').id,'monsterHide');
basicStock.resources.Strange.iron=1;
assert.equal(stock.plan(cards,basicStock,{}).find(r=>r.kind==='resources' && r.name==='Iron').id,'iron');
const saved=covered.find(r=>r.kind==='resources' && r.name==='Iron');
const original=stock.plan([saved],basicStock,{[saved.cid]:{id:saved.id,deck:saved.deck,custom:true,done:true}})[0];
assert.equal(original.id,saved.id);
assert.equal(original.state,'done');

const lion=data.bosses.find(b=>b.id==='white-lion').resourceDeck;
const first=E.deckEntries(data,lion)[0];
const photo={id:'test',name:'Unknown custom item',count:1,width:640,height:480};
let extra=E.create(data,'white-lion','level-1','test','manual',{deckOverrides:{
  [lion]:{counts:{[first.card.id]:first.ids.length+1},cards:[photo]}
}});
for (const cid of E.available(data,extra,'monster').filter(id=>id.startsWith('loot-'))) {
  extra=E.take(data,extra,cid);
}
const customRows=stock.plan(stock.describe(data,extra,E),inventory,{});
assert.deepEqual(customRows.map(row=>row.state).sort(),['ready','unknown']);

function memory() {
  const map=new Map();
  return {getItem:key=>map.get(key)??null,setItem:(key,val)=>map.set(key,val)};
}
async function check() {
  const storage=memory(), writes=[];
  const bridge={
    async refresh(id){return {id,inventory:structuredClone(inventory)};},
    async write(sid,action,values) {
      writes.push({sid,action,values});
      if (action==='increaseGear') inventory.gear[values[0]][values[1]]++;
      else for (const row of values[0]) inventory.resources[row.deck][row.id]+=row.count;
    }
  };
  const hides=cards.filter(c=>c.name==='Monster Hide').slice(0,3);
  const gear=cards.find(c=>c.name==='Butcher Cleaver');
  let battle=E.create(data,'white-lion','level-1','battle-1');
  for (const c of [...hides,gear]) battle=E.take(data,battle,c.cid);
  battle=E.discard(data,battle,hides[2].cid);
  const send=(connection=bridge,store=storage,sid='s')=>stock.transfer(connection,store,sid,battle.id,
    stock.describe(data,battle,E),()=>{},()=>true);
  assert.equal(await send(),3);
  assert.deepEqual(writes[0].values,[[{deck:'Basic',id:'monsterHide',count:2}]]);
  assert.deepEqual(writes[1].values,['Rare Gear','butcherCleaver']);
  battle=E.undo(battle);
  assert.equal(await send(),1);
  assert.equal(inventory.resources.Basic.monsterHide,3);
  assert.equal(await send(),0);
  battle=JSON.parse(JSON.stringify(battle));
  assert.equal(await send(),0);
  assert.equal(writes.length,3);
  assert.equal(await send(bridge,storage,'other'),4);
  battle=E.draw(data,battle,'monster',1);
  assert.equal(await send(),1);
  const broken=memory();
  await assert.rejects(send({...bridge,write:async()=>{throw Error('lost ACK');}},broken),/lost ACK/);
  const left=stock.plan(stock.describe(data,battle,E),inventory,
    stock.read(broken,stock.receiptKey('s',battle.id)));
  assert.equal(left.filter(r=>r.state==='check').length,4);
  assert.equal(await send(bridge,broken),1);
  assert.equal(writes.at(-1).action,'increaseGear');
  const ackOnly=memory();
  assert.equal(await send({...bridge,write:async()=>{}},ackOnly),0);
  assert.equal(await send(bridge,ackOnly),0);
  const n=writes.length;
  await assert.rejects(send(bridge,{...memory(),setItem:()=>{throw Error('full');}}),/无法保存/);
  await assert.rejects(send({...bridge,refresh:async()=>({id:'other'})},memory()),/变化/);
  assert.equal(writes.length,n);
  assert.equal(await stock.transfer(bridge,memory(),'s','all',cards,()=>{},()=>true),693);
  console.log('Scribe loot: 693 cards, 44 extra slots, incremental writes, readback and retries passed.');
}
check().catch(e=>{console.error(e);process.exitCode=1;});
