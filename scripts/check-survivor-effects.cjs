'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const catalog=require('../assets/survivor-catalog.js');
const cards=require('../assets/survivor-cards.js');
const rules=require('../assets/survivor-effects.js');
const root=path.resolve(__dirname,'..');
const counts={fightingArts:123,disorders:83,abilities:261,severeInjuries:30,oncePerLifetime:14};
for (const [key,count] of Object.entries(counts)) {
  const ids=catalog.options(key);
  assert.equal(ids.length,count,key);
  for (const id of ids) {
    const ref=key+'.'+id;
    assert.ok(Object.hasOwn(rules[key],id),ref);
    assert.match(catalog.label(key,id),/[\u3400-\u9fff]/,ref);
    assert.ok(catalog.title(key,id),ref);
    const description=catalog.describe(key,id);
    assert.match(description,/[\u3400-\u9fff]/,ref);
    assert.doesNotMatch(description,/%b%|undefined|[\ue000-\uf8ff]/,ref);
    // Check rule text only. Titles such as 完全疯狂 are valid, as is the state 疯狂状态.
    assert.doesNotMatch(description,/生存(?!点)|生存点点|疯狂(?!值|状态)|疯狂值(?:值|状态)|(?<!狩猎)经验|理解值?/,ref);
  }
}
for (const key of Object.keys(catalog.labels)) {
  for (const id of catalog.options(key)) assert.ok(catalog.describe(key,id),key+'.'+id);
}
for (const [key,expected] of [['philosophies',23],['knowledge',117]]) {
  const ids=catalog.options(key);
  assert.equal(ids.length,expected,key);
  for (const id of ids) {
    const ref=key+'.'+id;
    assert.match(catalog.label(key,id),/[\u3400-\u9fff]/,ref);
    assert.ok(catalog.title(key,id),ref);
    const description=catalog.describe(key,id);
    assert.match(description,/[\u3400-\u9fff]/,ref);
    assert.doesNotMatch(description,/%b%|undefined|[\ue000-\uf8ff]/,ref);
    assert.doesNotMatch(description,/生存(?!点)|生存点点|疯狂(?!值|状态)|疯狂值(?:值|状态)|(?<!狩猎)经验|理解值?/,ref);
  }
}
assert.equal(catalog.label('abilities','acidpalms'),'酸腐之掌');
assert.match(catalog.aliases('abilities','acidpalms'),/酸蚀掌/);
assert.match(catalog.describe('abilities','madOracle'),/AI/);
assert.match(catalog.describe('abilities','astute'),/抵达/);
assert.ok(catalog.secret('kingsStep'));
assert.ok(!catalog.secret('ambidextrous'));
assert.match(catalog.describe('severeInjuries','tornMuscle'),/冲刺/);
assert.match(catalog.describe('severeInjuries','rupturedMuscle'),/战斗技艺/);
assert.match(catalog.describe('severeInjuries','dismemberedArm'),/第二次.*除拳头和利齿外/);
assert.match(catalog.describe('severeInjuries','destroyedBack'),/力量为 2 或更高的武器/);
for (const id of Object.keys(cards.severeInjuries)) {
  assert.doesNotMatch(catalog.describe('severeInjuries',id),/流血\s*\+/,id);
}
assert.match(catalog.describe('severeInjuries','tornMuscle'),/跳过下一次狩猎.*决战结束后归档/);
assert.match(catalog.describe('disorders','absentSeizures'),/第一次.*遗忘.*代替被击倒/);
assert.match(catalog.describe('disorders','arithmopihilia'),/1D5.*忽略所有其他移动调整/);
assert.match(catalog.describe('disorders','megalophobia'),/4 格以上/);
assert.match(catalog.describe('disorders','superstitious'),/超凡装备/);
assert.match(catalog.describe('fightingArts','thrillSeeker'),/获得生存点.*额外获得 1 生存点/);
assert.match(catalog.describe('fightingArts','boneWhisperer'),/1–3.*4–8.*9–18.*5 生存点.*19\+/s);
assert.match(catalog.describe('fightingArts','necromancer'),/蠕虫知识.*非指定.*失明.*照常结算.*4–5.*1D5.*10 时.*铁/s);
assert.match(catalog.describe('fightingArts','synchronizedStrike'),/拥有「同步攻击」.*另一侧.*助手/);
assert.match(catalog.describe('abilities','childOfTheSun'),/脐带共生.*3D10/);
assert.match(catalog.describe('abilities','purified'),/脐带共生.*1D10.*生育者.*水中生育.*\+1/);
assert.match(catalog.describe('abilities','ageless'),/救世主不能/);
// These two Chinese cards explicitly give different consequences for rolling a 1.
assert.match(catalog.describe('abilities','twelveFingers'),/为 1 时，失去 5 点疯狂值/);
assert.match(catalog.describe('abilities','constellationGambler'),/5 点大脑伤害/);
assert.match(catalog.aliases('abilities','twelveFingers'),/十二跟手指/);
assert.match(catalog.describe('proficiencies','club'),/掷骰结果的 2 倍/);
assert.match(catalog.describe('proficiencies','katana'),/不能选择武士刀.*失明.*4 级或以上/);
assert.match(catalog.describe('proficiencies','twilight'),/使用暮光之剑攻击时.*\+2 速度/);
assert.notEqual(catalog.describe('abilities','storyOfTheForsaker'),catalog.describe('fightingArts','storyOfTheForsaker'));
assert.notEqual(catalog.describe('abilities','twilightSword'),catalog.describe('gear','twilightSword'));
assert.deepEqual(catalog.ranks('twilight').map(x=>x[0]),[2,4,6,8]);
assert.deepEqual(catalog.ranks('katana').map(x=>x[0]),[4,8]);
assert.deepEqual(catalog.ranks('axe').map(x=>x[0]),[3,8]);
for (const id of ['unknown','constructor','__proto__','../file']) {
  assert.equal(catalog.describe('abilities',id),'');
  assert.deepEqual(catalog.faces('abilities',id),[]);
}
const paths=new Set(), sources={TTS:0,KDS:0};
const checkFiles=fs.existsSync(path.join(root,'assets/survivors')) || process.argv.includes('--require-images');
if (checkFiles) {
  const rules=['age','retirement','bold','truth','insight','white-secret','philosophy','dandelions'];
  for(const id of rules) {
    const file=path.join(root,'assets/survivors/rules',id+'.jpg');
    const image=fs.readFileSync(file);
    assert.equal(image.readUInt16BE(0),0xffd8,file);
    assert.equal(image.readUInt16BE(image.length-2),0xffd9,file);
  }
}
for (const key of 'head arms body waist legs insanity bleeding MOV STR ACC EVA LCK SPD abilities disorders fightingArts severeInjuries'.split(' ')) {
  const file=catalog.icons[key];
  assert.equal(file,'assets/survivors/icons/'+key+'.png');
  if (checkFiles) assert.equal(fs.readFileSync(path.join(root,file)).toString('ascii',1,4),'PNG',file);
}
{
  const {entryId}=require('../assets/scribe.js');
  const person={abilities:[],disorders:[],fightingArts:[]};
  const host={campaign:'PotSun',pillars:{arc:false},allFightingArts:['kingsStep','leader','tough'],allDisorders:['anxiety','ptophobia']};
  const draw=(key,r=0)=>catalog.draw(key,person,host,entryId,()=>r);
  assert.deepEqual(draw('fightingArts'),{pick:'tough',error:''});
  host.campaign='PotLantern';
  assert.equal(draw('fightingArts').pick,'leader');
  person.fightingArts=['leader'];
  assert.match(draw('fightingArts').error,/已经拥有/);
  host.pillars.arc=true;
  assert.match(draw('fightingArts',0.99).error,/弧光/);
  person.fightingArts=['kingsStep'];
  assert.equal(draw('fightingArts',0.99).error,'');
  host.pillars.arc=false;
  person.fightingArts=['leader','berserker','kingsStep'];
  assert.match(draw('fightingArts',0.99).error,/上限/);
  person.disorders=[{id:'anxiety'},'fearOfTheDark'];
  assert.match(draw('disorders').error,/已经拥有/);
  person.abilities=['theAdventurer'];
  assert.match(draw('disorders',0.75).error,/2 项/);
  person.abilities=[];
  person.disorders.push('traumatized');
  assert.match(draw('disorders',0.75).error,/3 项/);
  person.abilities=[{id:'disorderly'}];
  assert.deepEqual(draw('disorders',0.75),{pick:'ptophobia',error:''});
  host.allDisorders=[];
  assert.ok(draw('disorders').error);
}
for (const group of Object.values(cards)) {
  for (const [source,file] of Object.values(group)) {
    assert.ok(Object.hasOwn(sources,source));
    assert.match(file,/^assets\/survivors\/[\w-]+\.webp$/);
    assert.ok(!paths.has(file),file);
    paths.add(file);
    sources[source]++;
    if (checkFiles) {
      const bytes=fs.readFileSync(path.join(root,file));
      assert.equal(bytes.toString('ascii',8,12),'WEBP',file);
      assert.equal(bytes.readUInt32LE(4)+8,bytes.length,file);
    }
  }
}
const used=new Set();
for (const k of Object.keys(catalog.labels)) for (const id of catalog.options(k)) {
  const faces=catalog.faces(k,id);
  if (k==='proficiencies') assert.deepEqual(faces.map(x=>x.caption),['专精','精通'],id);
  for (const face of faces) used.add(face.path);
}
assert.deepEqual(used,paths);
assert.deepEqual(sources,{TTS:302,KDS:334});
assert.equal(catalog.faces('fightingArts','ambidextrous')[0].source,'TTS');
assert.equal(catalog.faces('disorders','ptophobia')[0].source,'KDS');
assert.deepEqual(catalog.faces('abilities','fusedFeet'),[]);
assert.deepEqual(catalog.faces('philosophies','ambitionism').map(x=>x.caption),['哲学卡面','总览','等级 1','等级 2','等级 3','等级 4']);
assert.deepEqual(catalog.faces('philosophies','dreamism').map(x=>x.caption),['哲学卡面','总览','等级 1','等级 2','等级 3','等级 4','分歧条件','Δ 分歧']);
assert.equal(catalog.faces('abilities','phototaxis')[0].caption,'哲学手册');
assert.equal(catalog.faces('abilities','privileged')[0].caption,'哲学手册');
assert.deepEqual(catalog.faces('knowledge','chosen').map(x=>x.caption),['I 级','II 级','III 级']);
assert.equal(catalog.faces('knowledge','fortune&Misfortune').length,3);
assert.equal(catalog.faces('knowledge','sword&ShieldStyle').length,1);
assert.deepEqual(catalog.faces('knowledge','invasive'),[]);
console.log('Survivor effects OK. 651 rules, 15 weapon tracks, 636 card '+(checkFiles?'files':'references')+'.');
