const assert = require('node:assert/strict');
const E = require('../assets/loot-engine.js');
const data = require('../data/loot.json');

const boss = id => data.bosses.find(b => b.id === id);
const configsFor = (deckId, counts, cards) => ({[deckId]: {counts, cards}});
const reload = state => JSON.parse(JSON.stringify(state));
const resourceDeck = boss('white-lion').resourceDeck;
const [removed, expanded] = E.deckEntries(data, resourceDeck);
const photo = {id: 'regression-photo', name: 'Photo resource', count: 2, width: 600, height: 900};
const deckOverrides = configsFor(resourceDeck, {
  [removed.card.id]: 0,
  [expanded.card.id]: expanded.ids.length + 2
}, [photo]);

const original = E.create(data, 'white-lion', 'level-1', 'original');
const battle = E.create(data, 'white-lion', 'level-1', 'custom', 'manual', {deckOverrides});
const linkedHunt = E.create(data, 'white-lion', 'level-1', 'linked', 'hunt', {deckOverrides});
const current = E.available(data, battle, 'monster');
const photos = current.filter(cid => E.card(data, battle, cid).photoId === photo.id);

assert.equal(current.length, E.available(data, original, 'monster').length - removed.ids.length + 4);
assert.equal(new Set(current).size, current.length);
assert.ok(removed.ids.every(cid => !current.includes(cid)));
assert.ok(expanded.ids.every(cid => current.includes(cid)));
const countExpanded = state => E.available(data, state, 'monster')
  .filter(cid => E.card(data, state, cid).name === expanded.card.name).length;
assert.equal(countExpanded(battle), countExpanded(original) + 2);
assert.equal(photos.length, 2);
assert.equal(E.card(data, battle, photos[0]).name, photo.name);
assert.deepEqual(E.available(data, linkedHunt, 'monster'), current);
assert.throws(() => E.take(data, battle, removed.ids[0]), /剩余牌库/);

const drawn = E.draw(data, battle, 'monster', current.length, () => 0);
assert.ok(photos.every(cid => drawn.held.includes(cid)));
assert.deepEqual(E.available(data, drawn, 'monster'), []);
assert.throws(() => E.draw(data, drawn, 'monster', 1), /剩余 0/);
assert.ok(E.validate(data, reload(drawn)));
assert.throws(() => E.validate(data, {...drawn, deckOverrides: undefined}));
assert.deepEqual(E.undo(reload(drawn)), battle);

const taken = E.take(data, battle, photos[0], () => 0);
assert.throws(() => E.take(data, taken, photos[0]), /剩余牌库/);
const discarded = E.discard(data, taken, photos[0]);
assert.ok(E.validate(data, reload(discarded)));
assert.deepEqual(E.undo(reload(discarded)), taken);
photo.count = 0;
assert.deepEqual(E.available(data, battle, 'monster'), current);

const allRemoved = Object.fromEntries(E.deckEntries(data, resourceDeck).map(({card}) => [card.id, 0]));
const emptied = E.create(data, 'white-lion', 'level-1', 'empty', 'manual', {
  deckOverrides: configsFor(resourceDeck, allRemoved, [])
});
assert.deepEqual(E.available(data, emptied, 'monster'), []);
assert.throws(() => E.claim(data, E.prepare(data, emptied), () => 0), /剩余 0/);

const antelopeDeck = boss('screaming-antelope').resourceDeck;
const antelope = E.create(data, 'screaming-antelope', 'mad-steed', 'chosen', 'hunt', {
  deckOverrides: configsFor(antelopeDeck, {}, [{...photo, count: 1}])
});
const choice = E.available(data, antelope, antelopeDeck)
  .find(cid => E.card(data, antelope, cid).photoId === photo.id);
const chosen = E.claim(data, E.prepare(data, antelope, {resource: choice}), () => 0);
assert.ok(chosen.held.includes(choice));
assert.ok(E.validate(data, reload(chosen)));

const basicDeck = boss('butcher').basicDeck;
const basicLanterns = E.deckEntries(data, basicDeck).filter(({card}) => card.name === 'Broken Lantern');
const butcher = E.create(data, 'butcher', 'level-1', 'named', 'manual', {
  deckOverrides: configsFor(basicDeck, Object.fromEntries(basicLanterns.map(({card}) => [card.id, 0])), [
    {id: 'lantern-photo', name: 'Broken Lantern', count: 5}
  ])
});
const rolls = [.2, .9];
const named = E.claim(data, E.prepare(data, butcher, {}, () => rolls.shift()), () => 0);
assert.equal(named.held.filter(cid => E.card(data, named, cid).photoId === 'lantern-photo').length, 5);
assert.ok(E.validate(data, reload(named)));

console.log('Passed: loot count overrides, photo copies, automatic rewards, empty pools, draw, take, discard, undo, reload, and battle snapshots.');
