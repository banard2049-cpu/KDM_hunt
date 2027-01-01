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
assert.deepEqual(sources,{TTS:301,KDS:335});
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
// Regression checks from full 636-card visual review.
const arc=require('../assets/survivor-arc.js');
assert.deepEqual(catalog.faces('abilities','lifeExchange').map(f=>f.source),['TTS','KDS']);
assert.match(catalog.describe('abilities','lifeExchange'),/救世主.*不能再配备其他装备[\s\S]*拥护者.*不能携带超凡装备/);
assert.match(catalog.faces('abilities','dreamKeepersLegacy')[0].path,/dreamism-div\.webp$/);
assert.match(catalog.describe('abilities','dreamKeepersLegacy'),/永久幸运设为 0.*场上任意数量的属性标识/);
assert.match(catalog.aliases('abilities','dreamKeepersLegacy'),/守梦者的遗产/);
assert.match(catalog.describe('abilities','arrogance'),/论坛.*2 灵光/);
assert.match(catalog.describe('abilities','cutthroat'),/必须立即使用的激活机会/);
assert.match(catalog.describe('abilities','gameMaster'),/展示两张.*放回 AI 牌堆顶部/);
assert.match(catalog.describe('abilities','advancedPlay'),/豪赌客/);
assert.match(catalog.describe('severeInjuries','spiralFracture'),/决战结束后归档.*永久损伤/);
for(const level of [1,2,3]){
  const text=arc.knowledges.guardian.levels[level].description;
  assert.match(text,level===1?/相邻/:/视野内/);
  assert.match(text,level===3?/每场决战限两次/:/每场决战限一次/);
  assert.match(text,/重掷该幸存者刚掷出的其中一颗骰子/);
}
assert.match(catalog.describe('fightingArts','actualize'),/使用剑掷完攻击骰后/);
assert.match(catalog.describe('fightingArts','piercer'),/精确 1：完美一击时/);
assert.match(catalog.describe('fightingArts','acanthusDoctor'),/并在所有命中部位各增加 1 点护甲/);
assert.match(catalog.describe('fightingArts','timelessEye'),/失明头部严重损伤/);
assert.match(catalog.describe('disorders','ergophobia'),/不能获得奋斗点。你不能奋斗。/);
assert.equal(catalog.title('disorders','delerium'),'Delirium');
assert.equal(catalog.title('disorders','geraschophobia'),'Gerascophobia');
assert.equal(catalog.title('fightingArts','freeclimber'),'Freeclimber');
assert.equal(catalog.title('abilities','theDying'),'The Dying');
assert.equal(catalog.title('knowledge','callsToArms'),'Call to Arms');
assert.match(catalog.describe('abilities','leylineWalker'),/没有护甲或配饰时/);
assert.match(catalog.describe('abilities','constellationStorm'),/额外获得 3 点武器熟练度。你咳出一块凝血/);
assert.match(catalog.describe('abilities','murderer'),/结算凶杀主义的每个等级前/);
assert.match(catalog.describe('abilities','privileged'),/信条知识.*雄心主义/);
assert.match(catalog.describe('abilities','fixated'),/面向范围内/);
assert.match(catalog.describe('abilities','inferiorityComplex'),/不是出发的幸存者中力量最高的，就不能出发/);
assert.match(arc.philosophies.regalism.summary,/只有力量.*最高时才能出发/);
assert.match(catalog.describe('abilities','ravenous'),/花费一次激活机会/);
for(const id of ['disorderly','outOfSync','theClumsy','theDying','theHunger','theLonely','theUnlucky']){
  assert.equal(rules.abilities[id][3],'impairment',id);
}
assert.match(catalog.describe('gear','bandages'),/自己或一名相邻幸存者.*至多 2 枚流血标识/);
assert.match(catalog.describe('gear','twilightSword'),/9 减去暮光之剑熟练度等级/);
assert.match(catalog.describe('gear','thunderMaul'),/完美一击.*击倒怪物.*手臂严重损伤.*未失聪/);
assert.match(catalog.describe('gear','rawhideHeadband'),/1 蓝契合.*一次激活机会.*展示.*2 张/);
assert.match(catalog.describe('cursedItems','regalHelm'),/决战结果后.*王的诅咒/);
assert.match(catalog.aliases('gear','foundingStone'),/奠基石/);
assert.match(catalog.describe('gear','boneAxe'),/每次攻击限一次.*命中韧甲部位不会触发/);
assert.match(catalog.describe('gear','boneDagger'),/攻击骰.*提灯 10/);
assert.match(catalog.describe('gear','regalHelm'),/羽毛.*软毛/);
{
  const {entryId}=require('../assets/scribe.js');
  const {gear}=require('../assets/scribe-loot-map.js');
  for (const [part,name,effect] of [
    ['Faulds','皇家裙甲',/重伤或严重损伤而被击倒/],
    ['Gauntlet','皇家手套',/获得本卡时，治愈所有手臂严重损伤/],
    ['Greaves','皇家长靴',/获得本卡时，治愈所有腿部严重损伤/],
    ['Helm','皇家头盔',/始终处于沉静/],
    ['Plackart','皇家腹甲',/出发时.*金属护甲.*各获得 1 点护甲/]
  ]) {
    const [location,base,,,gc]=gear['Regal '+part];
    assert.equal(gear['Regal '+part+' (CE)'][1],base);
    for (const group of ['gear','cursedItems']) {
      const linked=entryId(group==='gear'?{location,name:gc}:{location,item:gc});
      assert.ok(catalog.options(group).includes(linked),gc);
      assert.equal(catalog.label(group,linked),name+'（赌博者宝箱）');
      assert.ok(catalog.aliases(group,linked).includes(catalog.label(group,base)));
      assert.match(catalog.describe(group,base),/护甲 \+4.*配套.*决战结果后/);
      assert.doesNotMatch(catalog.describe(group,base),effect);
      assert.match(catalog.describe(group,linked),/护甲 \+5.*决战结果中/);
      assert.match(catalog.describe(group,linked),effect);
    }
  }
}
{
  const reward=id=>catalog.describe('oncePerLifetime',id);
  assert.match(reward('draftingTable'),/实践.*4–7.*\+1 认知.*一生限一次/);
  assert.match(reward('butchery'),/1 奋斗点.*1 个器官.*\+1 武器熟练度/);
  assert.match(reward('forbiddenDance'),/1–5.*永久 −1 移动.*6–9.*永久 \+1 回避.*10\+.*王之步伐/s);
  assert.match(reward('scarification'),/勇气.*头部.*失明.*躯干.*坚韧.*腰部.*生殖器被毁.*手臂.*幸运.*腿部.*6\+.*−1 移动/s);
  assert.match(reward('settlementWatch'),/8\+.*力量为 0 或更低.*\+1 力量/);
  assert.match(reward('waterOfLife'),/精酿.*自选的失调.*一生限一次/);
  assert.match(reward('serialCode'),/将要死亡.*永久 −1 幸运.*失去本知识/);
  assert.equal(catalog.faces('oncePerLifetime','serialCode')[0].path,catalog.faces('knowledge','serialCode')[1].path);
  assert.match(reward('herbGathering'),/探索沼泽.*10 时.*不能消耗.*第二次食用时立即死亡.*2–4.*红色.*5–7.*绿色.*8\+.*蓝色/s);
  for (const id of ['confusion','revulsion']) assert.match(reward(id),/未失聪.*15.*被击倒.*可以.*降至 0.*\+1 回避/);
  for (const [id,oldName] of Object.entries({draftingTable:'绘图台',forbiddenDance:'禁忌之舞',scarification:'刻痕仪式',serialCode:'序列号',herbGathering:'采药'})) {
    assert.ok(catalog.aliases('oncePerLifetime',id).includes(oldName),id);
  }
}
assert.match(arc.knowledges.limitBreak.description,/若如此做.*决战结果阶段死亡.*提名另一名幸存者/);
for(const lv of ['2','3'])assert.doesNotMatch(arc.knowledges.darkImpulse.levels[lv].description,/永久/);
assert.match(catalog.describe('abilities','mastery-axe'),/^斧术大师/);
assert.match(catalog.describe('abilities','mastery-sword'),/^剑术大师/);
assert.match(catalog.describe('abilities','mastery-bow'),/^弓术大师/);
assert.match(catalog.describe('abilities','mastery-grand'),/^大型武器大师/);
assert.match(catalog.describe('abilities','mastery-whip'),/^鞭术大师/);
assert.match(catalog.describe('abilities','mastery-katar'),/^拳刃大师/);
assert.equal(arc.knowledges['fortune&Misfortune'].levels['2'].lumiCost,6);
assert.equal(arc.knowledges.deconstructiveMind.levels['1'].numRanks,6);
assert.match(arc.knowledges.legion.levels['1'].condition,/获得「军团战法」/);
assert.match(arc.knowledges.digestion.levels['1'].description,/花费一次激活机会/);
assert.match(arc.knowledges.digestion.levels['2'].description,/花费一次激活机会.*永久 \+1 该属性/);
assert.match(arc.knowledges.herbGrinder.levels['2'].condition,/获得「新鲜的草药」/);
assert.match(arc.knowledges.meatShield.description,/「移动 & 攻击」行动前.*闪躲/);
assert.doesNotMatch(arc.knowledges.deathPoet.levels['3'].description,/未失聪/);
assert.match(arc.knowledges.fingernailDoor.levels['3'].description,/第一次由其他幸存者掷出提灯 10 时/);
for (const id of arc.knowledgeOrder) {
  const k=arc.knowledges[id];
  if (k.levels && k.levels['1'] && Number.isInteger(k.lumiCost) && k.lumiCost>0) {
    assert.equal(k.levels['1'].lumiCost,k.lumiCost,id);
  }
}
for (const [id,lv] of [['darkness','1'],['hunger','1'],['darkEye','2'],['accuracyTraining','2'],['demagogue','3'],['evasionTraining','2'],['strengthTraining','2'],['highRoller','1'],['highRoller','2'],['potentiaEst','2']]) {
  assert.doesNotMatch(arc.knowledges[id].levels[lv].description,/永久/,id+'.'+lv);
}
for (const id of ['queenOfHands','deathsEdge','rollingDive','stoneArchitect','gamblersGrace','relativity','void','guardingrush']) {
  assert.doesNotMatch(arc.knowledges[id].description,/永久/,id);
}
console.log('Survivor effects OK. 651 rules, 15 weapon tracks, 636 card '+(checkFiles?'files':'references')+'.');
