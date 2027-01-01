const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const P=require('./official-content.cjs'),M=require('../data/monsters.json'),H=require('../data/huntdecks.json'),L=require('../data/loot.json'),S=require('../data/showdown.json');
const E=require('../assets/loot-engine.js'),SE=require('../assets/showdown-engine.js');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
assert.equal(M.length,15);assert.equal(L.bosses.length,32);
const gigalion=M.find(m=>m.id==='white-gigalion'),whiteLion=M.find(m=>m.id==='white-lion');
assert.equal(gigalion.huntEventsDeck,whiteLion.huntEventsDeck);
assert.ok(H.decks[gigalion.huntEventsDeck].length>=4);
assert.deepEqual(gigalion.huntTrack.map((tile,i)=>tile==='M'?i+1:0).filter(Boolean),[5,7,9,10]);
assert.deepEqual(gigalion.levels.map(l=>l.monsterHuntPosition),[8,11]);
const nukealope=M.find(m=>m.id==='screaming-nukealope'),antelope=M.find(m=>m.id==='screaming-antelope');
const rockId='screaming-nukealope:makeshift-rock-pile';
const lootPhoto=(id,name)=>L.cards[id].name===name&&L.sheets[L.cards[id].sheet].localPhoto===true;
assert.equal(nukealope.huntEventsDeck,antelope.huntEventsDeck);
assert.deepEqual(nukealope.huntTrack.map((tile,i)=>tile==='M'?i+1:0).filter(Boolean),[3,7,10]);
assert.deepEqual(nukealope.levels.map(l=>l.monsterHuntPosition),[9,11]);
for(const [number,rewardCount] of [[2,10],[3,14]]){
 const level='level-'+number;
 const hunt={monster:nukealope,levelName:'Level '+number};
 assert.equal(E.huntSelection(L,hunt).level.id,level);
 const battle=E.create(L,nukealope.id,level,'nukealope-loot');
 const rewards=E.claim(L,E.prepare(L,battle));
 assert.equal(rewards.held.length,rewardCount);
 assert.ok(rewards.held.some(id=>lootPhoto(id,'网状抓手')));
 assert.equal(rewards.held.some(id=>L.cards[id].name==='Black Lichen'),number===3);
 assert.equal(rewards.held.some(id=>lootPhoto(id,'裂变胰脏')),number===3);
 const session=SE.create(S,nukealope.id,level,'nukealope-showdown');
 const setup=SE.snapshot(S,session);
 assert.equal(setup.random.length,2);
 assert.equal(setup.level.zones[0].cells.length,28);
 assert.deepEqual(setup.level.unfixed.map(t=>t.name),['2 Acanthus Plants','2 Acanthus Plants','2 Acanthus Plants','Debris']);
 assert.ok(setup.level.basicAction.localPhoto&&setup.level.info.localPhoto);
 assert.deepEqual(setup.level.starting.filter(c=>c.activeFile).map(c=>c.name),['原子活力','卷握之尾','临界质量']);
 assert.equal(setup.level.starting.some(c=>c.name==='指数狂飙'&&c.localPhoto),number===3);
 assert.ok(!setup.level.referenceCards);
 assert.ok(!session.pool.includes(rockId));
 assert.ok(SE.visibleExpansions(S,session).some(g=>g.cards.some(c=>c.id===rockId)));
 assert.ok(!setup.level.starting.some(c=>['screaming-nukealope:fission','screaming-nukealope:devoured'].includes(c.id)));
}
for(const b of [...M,...L.bosses,...S.bosses])assert.ok(!P.excluded.bosses.includes(b.id));
assert.equal(L.bosses.find(b=>b.id==='bone-eaters').group,'赌博');
for(const [deck,names]of Object.entries(P.excluded.huntCards))for(const c of H.decks[deck])assert.ok(!names.includes(c.name.toLowerCase()));
for(const e of S.expansions){assert.ok(!e.fan);assert.ok(!P.excluded.expansions.includes(e.id));}
for(const d of Object.values(L.decks))for(const id of d.cards){assert.ok(L.cards[id]);assert.ok(L.sheets[L.cards[id].sheet]);}
for(const b of L.bosses){
 for(const id of b.defaultDecks)assert.ok(L.decks[id],id);
 for(const l of b.levels){
  const s=E.create(L,b.id,l.id,'verify');E.validate(L,s);
  P.walk(l.reward,x=>{if(typeof x.deck==='string'&&!['basic','monster'].includes(x.deck))assert.ok(L.decks[x.deck],b.id+': '+x.deck);});
 }
}
for(const b of S.bosses)for(const l of b.levels){const s=SE.create(S,b.id,l.id,'verify');SE.validate(S,s);assert.deepEqual(s.drawWarnings,[]);}
for(const id of P.excluded.bosses){assert.throws(()=>E.create(L,id,'level-1','old'));assert.throws(()=>SE.create(S,id,'level-1','old'));}
for(const token of ['id="includeFan"','lootIncludeFanVermin','sdFanToggle',"'粉丝扩'"])assert.ok(!html.includes(token));
assert.ok(html.includes("$('#monster').onchange=renderLevels"));
assert.ok(html.includes('kdm-current-official-v1'));
assert.ok(html.includes('D.monsters.some'));
for(const level of L.bosses.find(b=>b.id==='king-s-man').levels){assert.equal(level.reward.steps[0].rows[0].max,4);assert.equal(level.reward.steps[0].rows[1].min,5);assert.ok(!JSON.stringify(level).includes('king-s-coin'));}
console.log('Passed: official catalogs, all boss levels, reward references, removed-content rejection, hunt syntax and controls.');

for(const file of fs.readdirSync(require('node:path').join(__dirname,'../assets')).filter(f=>f.endsWith('.js')))new vm.Script(fs.readFileSync(require('node:path').join(__dirname,'../assets',file),'utf8'),{filename:file});
assert.equal(L.decks['king-archive--king-resources'].cards.length,21);
assert.equal(L.decks['king-archive--king-resources'].cards.filter(id=>L.cards[id].name==="King's Coin").length,2);
const N=require('../assets/loot-card-names.js');
for (const {name,deck} of Object.values(L.cards)) {
  const title=N.label(name,deck);
  assert.ok(title.includes(name),title);
  assert.match(title,/[\u3400-\u9fff]/,title);
}
assert.equal(N.names['Brazen Bat'],'黄铜球棒');
assert.equal(N.names['Gibbering Haremite'],'喋喋不休的野兔');
assert.equal(N.names['Pallium'],'大脑皮层');
assert.equal(N.chinese('Iron'),'铁');
assert.equal(N.chinese('Iron','black-knight-archive--black-knight-rare-gear'),'铁手（左）');
for(const [name,standalone,core] of [['Durendal','圣剑杜兰达尔','杜兰德尔'],['Brave Dirndl','英勇的少女服装','英勇少女装']]){
  const deck='rare-gear-archive--rare-gear',base='kingdom-death-monster-archive--core-rare-gear';
  assert.equal(N.chinese(name,deck),standalone);
  assert.equal(N.chinese(name,base),core);
  assert.ok(N.matches(name,core,deck)&&N.matches(name,standalone,base));
}
for (const query of ['破碎的提灯','破损提灯','broken lantern'])assert.ok(N.matches('Broken Lantern',query));
const tables=require('./loot-rewards.cjs');
for(const b of L.bosses)for(const level of b.levels){
  if(tables[b.id])assert.deepEqual(level.reward,tables[b.id][level.id],b.id+' '+level.id);
}
// Resolve the actual decks as well as the reward labels.
function rewards(boss,level,roll=10){
  const session=E.create(L,boss,'level-'+level,'proofread');
  const prepared=E.prepare(L,session,{},()=> (roll-0.5)/10);
  const result=E.claim(L,prepared,()=>0);
  E.validate(L,result);
  return {names:result.held.map(cid=>L.cards[cid].name),notes:result.notes.join(' ')};
}
for(const level of [1,2,3]){
  const hand=rewards('the-hand',level,9);
  assert.ok(hand.names.includes('Leather')&&!hand.names.includes('Perfect Crucible'));
  assert.match(rewards('the-hand',level,5).notes,/随机一名幸存者.*头部严重损伤/);
  assert.equal(rewards('lion-god',level).names.filter(name=>name==='Iron').length,level);
  assert.ok(rewards('flower-knight',level).names.includes('Flower Knight Badge'));
}
assert.ok(rewards('flower-knight',3).names.includes('Sleeping Virus Flower'));
assert.ok(rewards('slenderman',3).names.includes('Black Skull'));
const tree=rewards('lonely-tree',3);
assert.deepEqual(tree.names,['Porous Flesh Fruit']);
assert.match(tree.notes,/噩梦果实.*随机基础资源.*树枝上的果实不计/);
const hunter=rewards('manhunter',2,2);
assert.deepEqual(hunter.names,["Hunter's Heart"]);
assert.match(hunter.notes,/深渊虐待狂/);
