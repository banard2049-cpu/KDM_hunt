const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(script);
const monsters=JSON.parse(fs.readFileSync(path.join(root,'data/monsters.json')));
const flower=monsters.find(m=>m.id==='flower-knight');
const nodes={level:{value:'0'},startPositionHint:{style:{}},includeFan:{checked:false},addArcSurvivor:{checked:false},addScout:{checked:false}};
let saved;
const ctx=vm.createContext({selected:()=>flower,$:s=>nodes[s.slice(1)],fanCardCount:()=>0,deckFor:()=>[],shuffled:a=>a,render:()=>{},log:()=>{}});
ctx.autosave=()=>{saved=JSON.parse(JSON.stringify(ctx.S))};
vm.runInContext(script.slice(script.indexOf('function renderStartPositionHint('),script.indexOf('// Survivors advance one space')),ctx);
for(const [idx,party,monster] of [[0,2,8],[1,1,9],[2,0,10]]){
  nodes.level.value=String(idx);
  ctx.renderStartPositionHint();
  assert.equal(nodes.startPositionHint.style.display,'block');
  assert.ok(nodes.startPositionHint.textContent.includes('第 '+monster+' 格'));
  if(party===0)assert.ok(nodes.startPositionHint.textContent.includes('起始台'));
  ctx.begin();
  assert.equal(ctx.S.partyStart,party);
  assert.equal(ctx.S.partyPos,party);
  assert.equal(ctx.S.monsterPos,monster);
  assert.equal(saved.partyStart,party);
  assert.equal(ctx.S.drawn.length,0);
  assert.equal(ctx.S.track[5],'F');
}
ctx.selected=()=>monsters.find(m=>m.id==='white-lion');
ctx.renderStartPositionHint();
assert.equal(nodes.startPositionHint.style.display,'none');
assert.equal(ctx.startPositions(ctx.selected(),1).party,0);

// Regression: Flower Knight Lv1/Lv2 advance() must step forward from partyStart (2->3, 1->2)
// rather than resolving partyStart in place, while still resolving underlying cards after gather overlays.
const advCtx=vm.createContext({
  selected:()=>flower,$:s=>nodes[s.slice(1)],fanCardCount:()=>0,deckFor:()=>[],shuffled:a=>a,render:()=>{},log:()=>{},
  autosave:()=>{},STARVE_POS:12,EVENT_NAME:{H:'普通狩猎事件',M:'怪物狩猎事件',F:'森林之门'},
  HD:{shared:{hunt:{name:'Hunt'},forest:{name:'The Forest Gate'}}},
  generateRandomEvent:()=>({roll:1})
});
vm.runInContext(script.slice(script.indexOf('function renderStartPositionHint('),script.indexOf('function forestGateMarkup(')),advCtx);
advCtx.history=[];
nodes.level.value='0'; // Lv1: partyStart=2, monsterPos=8
advCtx.begin();
advCtx.advance();
assert.equal(advCtx.S.partyPos,3,'Lv1 first advance must move from start space 2 to 3');
assert.equal(advCtx.S.drawn.at(-1).step,3);
// Gather overlay on space 4 must still resolve space 4's underlying card in place on next advance
advCtx.S.overlays={4:[{source:'G',name:'草药采集'}]};
advCtx.advance();
assert.equal(advCtx.S.partyPos,4);
assert.equal(advCtx.S.drawn.at(-1).gather,true);
advCtx.advance();
assert.equal(advCtx.S.partyPos,4,'underlying card on space 4 resolves before moving to 5');
assert.equal(advCtx.S.drawn.at(-1).step,4);
assert.ok(!advCtx.S.drawn.at(-1).gather);
nodes.level.value='1'; // Lv2: partyStart=1, monsterPos=9
advCtx.begin();
advCtx.advance();
assert.equal(advCtx.S.partyPos,2,'Lv2 first advance must move from start space 1 to 2');
assert.equal(advCtx.S.drawn.at(-1).step,2);
console.log('Passed: Flower Knight levels 1/2/3 start at 2/1/0; monster 8/9/10; advance/gather, start/save and preview; White Lion unchanged.');
