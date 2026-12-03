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
const N=require('../assets/loot-card-names.js');assert.ok(N.label('Sinew').includes('Sinew'));assert.ok(N.names['Sinew']);
