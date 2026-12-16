const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const huntScript = html.match(/<script>([\s\S]*?)<\/script>/)[1].split("$('#monster').onchange")[0];
const monster = require('../data/monsters.json').find(item => item.id === 'white-lion');
const huntData = require('../data/huntdecks.json');
const deckConfigs = new Map();
const registered = new Map();
const nodes = {level: {value: '0'}, log: {textContent: ''}};
const window = {
  KDMDecks: {
    get: id => deckConfigs.get(id),
    register: deck => registered.set(deck.id, deck),
    image: () => 'blob:fixture-photo'
  }
};
const context = vm.createContext({
  document: {querySelector: selector => nodes[selector.slice(1)]},
  localStorage: {getItem: () => null},
  testData: {monsters: [monster]},
  huntData,
  window
});
vm.runInContext(huntScript + `
  D=testData;
  HD=huntData;
  selected=()=>D.monsters[0];
  shuffled=cards=>cards.slice();
  render=()=>{};
  autosave=()=>{};
  generateRandomEvent=()=>({roll:42});
  registerHuntDecks();
  globalThis.hunt={
    begin, advance, setPos, resolveHuntSpace, drawCardFor, faceStyle, cardMarkup,
    get state(){return S},
    reload(state){S=JSON.parse(state)}
  };
`, context);

const hunt = context.hunt;
const ordinaryId = 'hunt:ordinary';
const monsterId = 'hunt:monster:' + monster.huntEventsDeck;
const photo = {id: 'photo-fixture', name: '照片牌 <测试>', count: 1};
deckConfigs.set(ordinaryId, {counts: {H: 0}, cards: [photo]});
deckConfigs.set(monsterId, {
  counts: Object.fromEntries(registered.get(monsterId).cards.map(card => [card.id, 0])),
  cards: [{...photo, count: 2}]
});

hunt.begin();
assert.equal(hunt.state.ordinaryDeck.length, 1);
assert.equal(hunt.state.monsterDeck.length, 2);
const firstH = monster.huntTrack.indexOf('H') + 1;
hunt.resolveHuntSpace(firstH);
const first = hunt.state.drawn.at(-1);
assert.equal(first.card.photoId, photo.id);
assert.equal(first.random, null, 'a photographed event supplies its own instructions');
assert.match(hunt.cardMarkup(first.card, true), /blob:fixture-photo/);
assert.match(hunt.cardMarkup(first.card, true), /&lt;测试&gt;/);
hunt.resolveHuntSpace(firstH);
assert.equal(hunt.state.drawn.at(-1).empty, true, 'removed generic cards stay removed when the pile runs out');

const snapshot = JSON.stringify(hunt.state);
deckConfigs.clear();
hunt.reload(snapshot);
assert.equal(hunt.drawCardFor('M').photoId, photo.id, 'saved hunts retain the deck used at setup');
assert.equal(hunt.state.pile.length, 1);

hunt.begin();
assert.equal(hunt.state.ordinaryDeck.length, 12);
assert.equal(hunt.state.monsterDeck, undefined);
hunt.resolveHuntSpace(firstH);
assert.equal(hunt.state.drawn.at(-1).random.roll, 42, 'default hunts retain their d100 event');
assert.ok(hunt.drawCardFor('M').sheet);

console.log('Passed: ordinary and monster hunt deck edits, photo draws, empty deck handling, save/restore and defaults.');

hunt.begin();
hunt.setPos('monster',12);
assert.equal(hunt.state.monsterPos,12);
assert.equal(hunt.state.drawn.length,0);
hunt.setPos('party',11);
hunt.advance();
assert.equal(hunt.state.drawn.at(-1).step,11);
assert.equal(hunt.state.encountered,false);
const remaining=hunt.state.huntPile.length;
hunt.advance();
const end=hunt.state.drawn.at(-1);
assert.equal(end.step,12);
assert.ok(end.encounter && end.starvation>=1 && end.starvation<=5);
assert.equal(hunt.state.huntPile.length,remaining);
hunt.reload(JSON.stringify(hunt.state));
hunt.advance();
hunt.setPos('party',12);
assert.equal(hunt.state.drawn.length,2);
assert.equal(hunt.state.drawn.at(-1).starvation,end.starvation);
hunt.begin();
hunt.setPos('monster',12);
hunt.setPos('party',12);
assert.ok(hunt.state.drawn.at(-1).starvation);
hunt.begin();
hunt.setPos('party',hunt.state.monsterPos);
assert.equal(hunt.state.drawn.at(-1).starvation,undefined);
console.log('Passed: starvation at 12, final event at 11, manual encounters and saved roll.');
