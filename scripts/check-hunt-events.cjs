const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const events = require('../data/hunt-events.json');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const source = html.match(/<script>([\s\S]*?)<\/script>/)[1].split("$('#monster').onchange")[0];
const context = {events, localStorage: {getItem: () => null}};
vm.runInNewContext(source + '\nhuntEvents=events;', context);

assert.equal(Object.keys(events).length, 100);
assert.doesNotMatch(html, /random-crops|randomCropMarkup|cropEditorPanel/);
let tables = 0, rows = 0;
for (let roll = 1; roll <= 100; roll++) {
  const {title, blocks} = events[roll];
  assert.ok(title && blocks.length && typeof blocks[0] === 'string');
  const view = context.randomMarkup({roll, page: {file: 'legacy.jpg'}});
  assert.ok(view.includes(title));
  assert.doesNotMatch(view, /<img|background-image|legacy\.jpg|\*\*|__|undefined/);
  const results = blocks.filter(b => b.rows);
  assert.equal(view.match(/<table>/g)?.length ?? 0, results.length);
  for (const {label, dice, rows: outcomes} of results) {
    tables++;
    assert.equal(dice, '1d10');
    assert.ok(label && outcomes.length);
    for (const {range, text} of outcomes) {
      rows++;
      assert.match(range, /^\d+(?:-\d+|\+)?$/);
      assert.ok(text && view.includes(`data-range="${range}"`));
    }
    // The printed ranges for event 69 both include 3.
    for (let value = 1; value <= 20; value++) {
      const hits = outcomes.filter(r => context.matchesRoll(r.range, value));
      assert.equal(hits.length, roll === 69 && value === 3 ? 2 : 1, `#${roll} at ${value}`);
    }
  }
}
assert.equal(tables, 59);
assert.equal(rows, 200);
assert.match(context.randomMarkup({roll: 1}), /<strong><u>破碎的提灯<\/u><\/strong>/);
for (const term of ['调查', '消耗', '伏击']) {
  assert.ok(context.randomMarkup({roll: 11}).includes(`<strong><u>${term}</u></strong>`));
}
assert.match(events[39].blocks[0], /浓厚的雾霭/);
assert.match(context.randomMarkup({roll: 99}), /渐渐黯淡/);
assert.match(context.randomMarkup({roll: 43}), /data-dice="2d10"/);
assert.match(context.randomMarkup({roll: 97}), /data-dice="1d5"/);
assert.equal(context.matchesRoll('15+', 14), false);
assert.equal(context.matchesRoll('1', 2), false);
assert.equal(context.matchesRoll('2-8', 9), false);
assert.equal(context.eventText('<img>'), '&lt;img&gt;');

// A bad modifier must clear any prior highlight without losing the die roll.
const input = {valueAsNumber: 0, validity: {valid: true}};
const output = {};
const highlighted = new Set();
const tableRows = ['1-3', '3-9', '10+'].map(range => ({
  dataset: {range},
  classList: {toggle: (_, hit) => hit ? highlighted.add(range) : highlighted.delete(range)}
}));
const section = {
  dataset: {raw: '5'},
  querySelector: selector => selector === 'input' ? input : output,
  querySelectorAll: () => tableRows
};
for (const [mod, expected] of [[0, ['3-9']], [0.5, []], [NaN, []], [-2, ['1-3', '3-9']], [5, ['10+']]]) {
  input.valueAsNumber = mod;
  input.validity.valid = Number.isInteger(mod);
  context.updateEventTotal(section);
  assert.deepEqual([...highlighted], expected);
  if (!expected.length) assert.match(output.textContent, /请输入整数/);
  if (expected.length === 2) assert.match(output.textContent, /原表区间重叠/);
  assert.equal(section.dataset.raw, '5');
}
console.log('Passed: 100 text hunt events, 59 tables, 200 results, dice and emphasis.');
