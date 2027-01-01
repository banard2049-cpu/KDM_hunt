const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const events = require('../data/hunt-events.json');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const source = html.match(/<script>([\s\S]*?)<\/script>/)[1].split("$('#monster').onchange")[0];
const context = {events, localStorage: {getItem: () => null}};
vm.runInNewContext(source + '\nhuntEvents=events;', context);

// Use the printed page numbers, two less than the scan filenames.
const special=vm.runInNewContext('({pages:SPECIAL_RULEBOOK, text:SPECIAL_RULE_TEXT, gather:GATHER_CARDS})',context);
assert.match(special.pages.A,/106–107/);
assert.match(special.pages.S,/104–105/);
assert.match(special.text.S,/斥候已死亡.*改为抽取.*普通狩猎事件卡/);
assert.match(special.gather.herb.description,/所有幸存者.*\+1 生存点.*每人单独.*重复点数.*0 分.*黑暗来袭.*加 10.*草药探查.*草药探索/);
assert.match(special.gather.ore.description,/每名携带镐的幸存者分别掷骰.*矿物采集.*矿石采集/);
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
// Check the two printed versions separately where the outcome differs.
for (const roll of [65,80,82,89]) {
  const view=context.randomMarkup({roll});
  assert.match(view,/普通版中并列者都成为掉队者/);
  assert.match(view,[80,82].includes(roll)?/高清版中从并列者中随机选择一人/:/高清版中由并列者掷骰决出一人/);
}
assert.match(context.randomMarkup({roll:43}),/普通版中并列者都获胜.*高清版中由并列者掷骰/);
assert.match(context.randomMarkup({roll:69}),/普通版首档为1–2.*3–9.*高清版/);
assert.match(events[49].blocks[2],/普通版中，1个随机命中部位.*高清版中，1d5个随机命中部位各遭受2点/);
assert.match(events[55].blocks.find(b=>b.rows).rows[0].text,/1个随机命中部位遭受2点.*2个随机命中部位各遭受1点.*再按此表/);
assert.match(events[60].blocks[0],/两个狩猎格中各放置2张/);
assert.match(events[61].blocks[1],/每个掉队者的2个随机命中部位各遭受1d5点/);
assert.match(events[34].blocks[0],/焦虑.*无需掷骰。否则.*并列最低/);
assert.doesNotMatch(JSON.stringify(events),/归档自己装备栏.*?装备归档|腿部骨折|暴食症|__皮毛__|__器官__/);
const catalog=require('../assets/survivor-catalog.js');
for(const [roll,group,id] of [[25,'severeInjuries','brokenLeg'],[34,'disorders','bingeEating'],[74,'severeInjuries','tornMuscle']]) {
  assert.ok(context.randomMarkup({roll}).includes(catalog.label(group,id)));
}
// Check who rolls and who moves, since both can change the outcome.
const chase = events[38].blocks.find(b => b.rows).rows.find(r => r.range === '1-6');
assert.match(chase.text, /将幸存者向远离猎物的方向移动1格/);
assert.match(events[49].blocks[2], /每个幸存者投掷1d10.*回避值/);
assert.equal(events[52].blocks.find(b => b.rows).label, '每个幸存者');
assert.equal(events[88].blocks.find(b => b.rows).label, '尝试夺剑的幸存者');
assert.match(events[88].blocks[1], /狩猎经验/);
assert.match(context.randomMarkup({roll: 28}), /<strong><u>消耗品<\/u><\/strong>/);
assert.doesNotMatch(JSON.stringify(events), /并投投掷|投掷结果结果|你得血肉|将你的扯进|是还是/);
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
