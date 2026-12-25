const assert = require('node:assert/strict');
const nodeFs = require('node:fs');
const nodePath = require('node:path');
const s = require('../assets/scribe.js');
const rounds = require('../assets/scribe-round.js');
const catalog = require('../assets/survivor-catalog.js');
const arc = require('../assets/survivor-arc.js');
require('node:vm').createScript(require('node:fs').readFileSync(require.resolve('../assets/survivor-arc.js'),'utf8'));
require('node:vm').createScript(require('node:fs').readFileSync(require.resolve('../assets/survivor-detail.js'),'utf8'));
require('node:vm').createScript(require('node:fs').readFileSync(require.resolve('../assets/survivor-values.js'),'utf8'));
require('node:vm').createScript(require('node:fs').readFileSync(require.resolve('../assets/survivor-party.js'),'utf8'));
require('node:vm').createScript(require('node:fs').readFileSync(require.resolve('../assets/scribe-ui.js'),'utf8'));
{
  const root=nodePath.resolve(__dirname,'..');
  const native=nodePath.join(root,'tools/android/native/ScribeClientPlugin.java');
  const android=nodePath.join(root,'android/app/src/main/java/com/kdmhunt/hunt/ScribeClientPlugin.java');
  if(nodeFs.existsSync(android))
    assert.equal(nodeFs.readFileSync(android,'utf8'),nodeFs.readFileSync(native,'utf8'),
      'Android ScribeClientPlugin.java must match the native source copy');
}
for (const ip of ['10.0.0.1','192.168.1.23','172.31.0.5','127.0.0.1']) assert.ok(s.validHost(ip));
for (const ip of ['172.15.1.1','10.1.01.1','127.1','localhost','10.0.0.256','8.8.8.8']) assert.ok(!s.validHost(ip));
{
  const saved=new Map();
  const store={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};
  assert.deepEqual(s.recentHosts(store),[]);
  for(let n=1;n<=6;n++) s.saveHost(store,'192.168.1.'+n);
  s.saveHost(store,'192.168.1.4');
  s.saveHost(store,'8.8.8.8');
  assert.deepEqual(s.recentHosts(store),[4,6,5,3,2].map(n=>'192.168.1.'+n));
  s.saveHost(store,'192.168.1.4',true);
  assert.equal(s.recentHosts(store)[0],'192.168.1.6');
  assert.deepEqual(s.recentHosts({getItem:()=>'["bad",3,"127.0.0.1","127.0.0.1"]'}),['127.0.0.1']);
  assert.deepEqual(s.recentHosts({getItem:()=>'oops'}),[]);
  assert.deepEqual(s.recentHosts({getItem:()=>{throw Error();}}),[]);
}
{
  const sample=(value,limit=5)=>s.roster({settlement:{id:33,survivalLimit:limit},survivors:[
    {id:1,survival:4},{id:2,survival:value}]});
  const data=sample(1), original=data.people.get('1'), other=data.people.get('2');
  s.mergeSnapshot(data,sample(2));
  assert.equal(data.people.get('1'),original);
  assert.notEqual(data.people.get('2'),other);
  assert.equal(data.people.get('2').survival,2);
  s.mergeSnapshot(data,sample(2,6));
  assert.notEqual(data.people.get('1'),original);
  assert.throws(()=>s.mergeSnapshot(data,s.roster({settlement:{id:34},survivors:[]})));
}

const party=s.roster({settlement:{id:10,name:'村'}, survivors:{
  a:{id:'a',name:'甲',departing:true,survival:3,insanity:{value:4,light:false},armor:{body:{value:2,light:false}}},
  b:{id:'b',name:'乙',dead:true}
}});
const p=party.people.get('a');
{
  const crew=[p,{id:'b',dead:true,departing:true},{id:'c',departing:false},{id:'d',departing:true}];
  assert.equal(rounds.draw(crew,new Set(),()=>0).id,'a');
  assert.equal(rounds.draw(crew,new Set(),()=>0.99).id,'d');
  assert.equal(rounds.draw(crew,new Set(['a']),()=>0).id,'d');
  assert.equal(rounds.draw(crew,new Set(['a','d'])),null);
  const sheet=rounds.state(party);
  assert.deepEqual(Object.keys(sheet.survivors),['a']);
  rounds.change(sheet,'turn','a');
  rounds.change(sheet,'down','a');
  rounds.change(sheet,'spend','a','dodge');
  rounds.change(sheet,'turn');
  assert.equal(sheet.survivors.a.knockedDown,1);
  assert.equal(sheet.survivors.a.survivalActions.dodge,true);
  assert.equal(s.apply(party,{reducer:'settlementReducer',action:'setSettlementShowdownRoundTracking',
    args:[10,sheet]}),'changed');
  const next=rounds.change(rounds.state(party),'next');
  assert.equal(sheet.round,1);
  assert.equal(next.round,2);
  assert.equal(next.monster.activated,false);
  assert.equal(next.survivors.a.activated,false);
  assert.equal(next.survivors.a.survivalActions.dodge,false);
  assert.equal(next.survivors.a.knockedDown,1);
  rounds.change(next,'turn');
  assert.equal(next.survivors.a.knockedDown,false);
  assert.equal(p.survivalActions.dodge,true);
}
const apply=(action,...args)=>s.apply(party,{reducer:'survivorReducer',action,args:[10,'a',...args]});
assert.equal(s.apply(party,{reducer:'survivorReducer',action:'setSurvival',args:[11,'a',9]}),'ignore');
assert.equal(p.survival,3);
assert.equal(s.departingColor(p),null);
apply('setDepartingColor','blue');
assert.equal(s.departingColor(p),'#0c85f2');
apply('setDepartingColor','green');
assert.equal(s.departingColor(p),'#019617');
apply('setDepartingColor',null);
assert.equal(s.departingColor(p),null);
assert.equal(s.departingColor({departingColor:'__proto__'}),null);
assert.equal(apply('setSurvival',0),'changed');
assert.deepEqual(Object.keys(rounds.actions),['dodge','encourage','surge','dash','endure']);
assert.equal(apply('setSurvivalAction','dash',true),'changed');
assert.equal(p.survival,0);
assert.equal(apply('setSurvival',2),'changed');
assert.equal(p.survivalActions.dash,true);
assert.equal(apply('setSurvivalAction','dash',false),'changed');
assert.equal(apply('setSurvival',0),'changed');
assert.equal(p.survival,0);
apply('toggleBrainInjury');
apply('setInsanity',7);
assert.deepEqual(p.insanity,{value:7,light:true});
apply('setArmor','body',5);
apply('toggleWound','body','heavy');
assert.deepEqual(p.armor.body,{value:5,light:false,heavy:true});
apply('toggleWound','body','light');
assert.deepEqual(p.armor.body,{value:5,light:true,heavy:true});
apply('toggleWound','body','light');
assert.deepEqual(p.armor.body,{value:5,light:false,heavy:true});
apply('toggleWound','head','heavy');
assert.equal(p.armor.head.heavy,true);
assert.ok(!p.armor.head.light);
apply('setStat','MOV',5);
apply('setTempStat','MOV',-1);
assert.equal(p.attributes.MOV,5);
assert.equal(p.tempAttributes.MOV,-1);
assert.deepEqual(s.statValues(p,'MOV'),{base:5,temp:-1,total:4,formula:'5−1'});
{
  const keys=['MOV','ACC','STR','EVA','LCK','SPD'];
  const data=values=>Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
  const sample=s.roster({settlement:{id:10},survivors:[{id:'c',
    attributes:data([5,1,2,3,4,5]), tempAttributes:data([-1,2,-2,0,1,-3])}]});
  const hero=sample.people.get('c');
  assert.deepEqual(keys.map(k=>s.statValues(hero,k).total),[4,3,0,3,5,2]);
  for(const key of keys) {
    const edit=(action,value)=>s.apply(sample,{reducer:'survivorReducer',action,args:[10,'c',key,value]});
    const before=s.statValues(hero,key);
    assert.equal(edit('setStat',7),'changed');
    assert.equal(s.statValues(hero,key).total,7+before.temp);
    assert.equal(edit('setTempStat',3),'changed');
    assert.deepEqual(s.statValues(hero,key),{base:7,temp:3,total:10,formula:'7+3'});
    assert.equal(edit('setTempStat',0),'changed');
    assert.deepEqual(s.statValues(hero,key),{base:7,temp:0,total:7,formula:''});
  }
}
apply('setBleeding',2);
apply('setCourage',9);
apply('setUnderstanding',6);
apply('toggleDeparting',8);
assert.deepEqual([p.bleeding,p.courage,p.understanding,p.departing],[2,9,6,false]);
assert.equal(apply('setTempStat','__proto__',1),'reload');
{
  assert.equal(arc.label('marrowism'),'骨髓主义');
  assert.equal(arc.title('dreamism'),'Dreamism');
  assert.equal(arc.get('ambitionism').tenet,'');
  assert.equal(arc.get('dreamism').hasDivergent,true);
  assert.equal(arc.visible({}, {pillars:{arc:false}}, false),false);
  assert.equal(arc.visible({lumi:2}, {pillars:{arc:false}}, false),true);
  assert.equal(arc.visible({}, {pillars:{arc:false}}, true),true);
  assert.deepEqual(arc.options({philosophy:{name:'dreamism'}},{allPhilosophies:['marrowism']},false).map(x=>x.name),
    ['dreamism','marrowism']);
  const data=s.roster({settlement:{id:10,pillars:{arc:true},allPhilosophies:['dreamism','marrowism']},
    survivors:[{id:'arc'}]});
  const hero=data.people.get('arc');
  assert.deepEqual([hero.lumi,hero.systemicPressure,hero.tempSystemicPressure,hero.torment,hero.tempTorment,hero.philosophy],
    [0,0,0,0,0,{}]);
  const edit=(action,...args)=>s.apply(data,{reducer:'survivorReducer',action,args:[10,'arc',...args]});
  assert.equal(edit('setLumi',4),'changed');
  assert.equal(hero.lumi,4);
  assert.equal(edit('setLumi',-2),'changed');
  assert.equal(hero.lumi,0);
  assert.equal(edit('setSystemicPressure',2),'changed');
  assert.equal(edit('setTempSystemicPressure',-1),'changed');
  assert.equal(edit('setTorment',1),'changed');
  assert.equal(edit('setTempTorment',-2),'changed');
  assert.deepEqual([hero.systemicPressure,hero.tempSystemicPressure,hero.torment,hero.tempTorment],[2,-1,1,-2]);
  assert.equal(edit('setPhilosophy','dreamism','guardian'),'changed');
  assert.deepEqual(hero.philosophy,{name:'dreamism',neurosis:'sleepless',tenet:'guardian',rank:1});
  assert.ok(hero.abilities.includes('sleepless'));
  assert.deepEqual(hero.knowledge,{guardian:{level:1,rank:0}});
  assert.equal(edit('setPhilosophyRank',3),'changed');
  assert.equal(hero.philosophy.rank,3);
  assert.equal(hero.hasPondered,true);
  assert.equal(edit('setPhilosophyDivergent',true),'changed');
  assert.equal(hero.philosophy.divergent,true);
  assert.equal(edit('setPhilosophyDivergent',false),'changed');
  assert.equal(Object.hasOwn(hero.philosophy,'divergent'),false);
  assert.equal(edit('clearPhilosophy'),'changed');
  assert.deepEqual(hero.philosophy,{});
  assert.ok(!hero.abilities.includes('sleepless'));
  assert.deepEqual(hero.knowledge,{});
  assert.equal(edit('setPhilosophy','ambitionism',null),'changed');
  assert.deepEqual(hero.philosophy,{name:'ambitionism',neurosis:'spoiled',rank:1});
  assert.ok(hero.abilities.includes('spoiled'));
  assert.equal(edit('setTenet','aspirationalEthos',null),'changed');
  assert.equal(hero.philosophy.tenet,'aspirationalEthos');
  assert.equal(hero.knowledge.aspirationalEthos,true);
  assert.equal(edit('setPhilosophy','marrowism'),'changed');
  assert.deepEqual(hero.philosophy,{name:'marrowism',neurosis:'arrogance',tenet:'osteophage',rank:1});
  assert.ok(!hero.abilities.includes('spoiled') && hero.abilities.includes('arrogance'));
  assert.deepEqual(hero.knowledge,{osteophage:{level:1,rank:0}});
  assert.equal(edit('setKnowledgeRank','osteophage',3),'changed');
  assert.equal(edit('setKnowledgeLevel','osteophage',2),'changed');
  assert.equal(edit('setKnowledgeRank','osteophage',3),'changed');
  assert.equal(data.settlement.knowledgeDeck.osteophage,2);
  assert.equal(edit('addKnowledge','eightEyes'),'changed');
  assert.equal(hero.knowledge.eightEyes,true);
  assert.equal(edit('addKnowledge','potentiaEst',1),'changed');
  assert.deepEqual(hero.knowledge.potentiaEst,{level:1,rank:0});
  assert.deepEqual(arc.knowledgeLimit(hero),{used:3,max:4,full:false});
  assert.equal(edit('setKnowledgeLevel','potentiaEst',2),'changed');
  assert.deepEqual(arc.knowledgeLimit(hero),{used:3,max:5,full:false});
  assert.equal(arc.knowledgeEntries(hero).length,2);
  assert.equal(edit('removeKnowledge','eightEyes'),'changed');
  assert.equal(Object.hasOwn(hero.knowledge,'eightEyes'),false);
  const osteo=arc.tenetState(hero);
  assert.equal(osteo.id,'osteophage');
  assert.equal(osteo.label,'噬骨细胞');
  assert.equal(osteo.levelLabel,'噬骨细胞 II');
  assert.equal(osteo.level,2);
  assert.equal(osteo.rank,3);
  assert.equal(arc.summary(hero).tenet.detail,'II 级 · 奉行 3 / 5');
  assert.equal(arc.tenetState({}).progress,'—');
  assert.deepEqual([...arc.neurosisIds({philosophy:{name:'ambitionism'}})],['spoiled','privileged']);
  assert.deepEqual([...arc.neurosisIds({philosophy:{name:'collectivism'}})],['selfless']);
  assert.equal(arc.xpMilestones({xp:0},{pillars:{arc:false}}),null);
  assert.deepEqual(arc.xpMilestones({xp:1},{pillars:{arc:true}}).map(m=>m.xp),[2,16]);
  assert.deepEqual(arc.xpMilestones({xp:4,philosophy:{name:'dreamism'}},{pillars:{arc:true}}).map(m=>m.xp),[2,4,7,10,16]);
  assert.equal(arc.nextXpMilestone({xp:4,philosophy:{name:'dreamism'}},{pillars:{arc:true}}).xp,7);
  assert.deepEqual(arc.xpMilestones({xp:7,philosophy:{name:'marrowism'}},{pillars:{arc:true}}).map(m=>m.xp),[2,6,10,14,16]);
  assert.equal(arc.nextXpMilestone({xp:7,philosophy:{name:'marrowism'}},{pillars:{arc:true}}).xp,10);
  assert.deepEqual(arc.xpMilestones({xp:6,philosophy:{name:'disintegration'}},{pillars:{arc:true}}).map(m=>m.xp),[2,5,9,16]);
  assert.deepEqual(arc.xpMilestones({xp:5,philosophy:{name:'dreamism',divergent:true}},{pillars:{arc:true}}).map(m=>m.xp),[2,16]);
  hero.xp=6;
  hero.hasPondered=false;
  assert.equal(arc.canPonder(hero).ready,true);
}
for(const [key,id] of Object.entries({abilities:'acidpalms',fightingArts:'ambidextrous',disorders:'anxiety',severeInjuries:'brokenArm'})) {
  assert.notEqual(catalog.label(key,id),id);
  assert.equal(apply('add'+s.lists[key],id),'changed');
  assert.equal(s.entryId(p[key][0]),id);
  p[key][0]={id};
  assert.equal(apply('remove'+s.lists[key],id),'changed');
  assert.deepEqual(p[key],[]);
}
apply('addSevereInjury','brokenArm');
apply('addSevereInjury','brokenArm');
apply('removeSevereInjury','brokenArm');
assert.deepEqual(p.severeInjuries,['brokenArm']);
apply('changeWeaponProf','axe');
apply('increaseWeaponProf');
apply('setWeaponProficiencyEarned',true);
apply('setAffinity','red',2);
apply('setSurvivalAction','encourage',true);
apply('setCanGainSurvival',false);
apply('editNote','test');
apply('setLoadoutGear',0,1,{location:'Starting Gear',name:'foundingStone'});
assert.deepEqual(p.weaponProficiency,{weapon:'axe',rank:1,earned:true});
assert.deepEqual([p.notes,p.affinities.red,p.survivalActions.encourage,p.canGainSurvival,p.loadout.gear[0][1].name],
  ['test',2,true,false,'foundingStone']);
apply('setLoadoutGear',0,1,null);
assert.equal(p.loadout.gear[0][1],null);
apply('addCursedGear','Rare Gear','regalFaulds');
assert.equal(p.cursedItems[0].item,'regalFaulds');
apply('removeCursedGear','Rare Gear','regalFaulds');
assert.deepEqual(p.cursedItems,[]);
assert.equal(apply('returnSurvivors'),'reload');
assert.equal(s.apply(party,{reducer:'survivorReducer',action:'doBatchAction',args:{}}),'reload');
assert.equal(s.roster({settlement:{id:'x'},survivors:[null,{id:2}]}).people.size,1);
const localStorage=new Map();
const store={getItem:k=>localStorage.get(k)??null,setItem:(k,v)=>localStorage.set(k,v)};
const local=s.loadLocal(store);
const profile={name:' 乙 ',gender:'F',condition:'departing',attributes:{MOV:5},xp:3,notes:'记录'};
const created=s.saveProfile(local,'b',profile);
assert.equal(created.name,'乙');
assert.equal(created.departing,true);
assert.equal(s.apply(local,{reducer:'survivorReducer',action:'setSurvival',args:['local','b',4]}),'changed');
s.apply(local,{reducer:'survivorReducer',action:'toggleWound',args:['local','b','head','heavy']});
created.abilities.push({id:'partner',personId:'a',value:'2 / 3',note:'搭档'});
created.loadout.gear[2][1]={name:'cloth',location:'本机'};
s.apply(local,{reducer:'survivorReducer',action:'setLumi',args:['local','b',4]});
s.apply(local,{reducer:'survivorReducer',action:'setPhilosophy',args:['local','b','dreamism','guardian']});
s.apply(local,{reducer:'survivorReducer',action:'setPhilosophyRank',args:['local','b',2]});
s.saveProfile(local,'b',{...profile,condition:'dead'});
s.saveLocal(store,local);
const restored=s.loadLocal(store).people.get('b');
assert.deepEqual(restored.abilities,created.abilities);
assert.equal(restored.loadout.gear[2][1].name,'cloth');
assert.equal(restored.log.at(-1).text,'标记死亡');
assert.deepEqual([restored.dead,restored.departing,restored.survival,restored.armor.head.heavy,restored.notes],
  [true,false,4,true,'记录']);
assert.equal(restored.lumi,4);
assert.deepEqual(restored.philosophy,{name:'dreamism',neurosis:'sleepless',tenet:'guardian',rank:2});
assert.ok(restored.abilities.includes('sleepless'));
assert.deepEqual(restored.knowledge,{guardian:{level:1,rank:0}});
assert.throws(()=>s.saveLocal(store,party));
assert.throws(()=>s.saveProfile(local,'blank',{name:'  '}));
assert.throws(()=>s.loadLocal({getItem:()=>'corrupt'}));
assert.equal(s.loadLocal(store).people.size,1);
console.log('Scribe roster: filters, IDs, updates, nested fields and resync checks passed.');

async function checkPhases() {
  const {match,mount}=require('../assets/scribe-phase.js');
  const hunt={id:'hunt-1',bossId:'white-lion',levelId:'Level 1'};
  const target={type:'showdowns',monster:'whiteLionLevel1'};
  const settlement={id:'village',ly:4,allShowdowns:[target.monster],currentShowdown:{}};
  const group={settlement,people:new Map([['1',{departing:true}]])};
  assert.deepEqual(match(settlement,hunt),target);
  assert.equal(match({...settlement,allNemesisEncounters:[target.monster]},hunt),undefined);
  assert.equal(match({showdowns:['prologueWhiteLion']},{...hunt,levelId:'Prologue'}).monster,'prologueWhiteLion');
  assert.equal(match({allNemesisEncounters:['theButcherLevel1']},{bossId:'butcher',levelId:'level-1'}).type,'nemesisEncounters');
  const actions=[],messages=[];
  let lost=false,connected=true;
  const phase=mount({
    session:()=>connected?{id:settlement.id,ly:4,host:'127.0.0.1',live:true}:null,
    read:async guard=>{guard();return group;},
    write:async (name,values)=>{
      actions.push([name,values]);
      if(lost) throw Error('lost ACK');
      if(name==='setCurrentShowdown') settlement.currentShowdown={...values[0]};
      if(name==='setSettlementDeparting') settlement.departing=true;
      if(name==='setSettlementArrived') {
        const sd=settlement.currentShowdown;
        if('encountersArrived' in sd) sd.encountersArrived++;
        else sd.arrived=true;
      }
    },
    notify:message=>messages.push(message)
  });
  await Promise.all([phase('depart',hunt),phase('arrive',hunt)]);
  assert.deepEqual(actions,[['setCurrentShowdown',[target]],['setSettlementDeparting',[true,true]],['setSettlementArrived',[true]]]);
  assert.match(messages.at(-1),/已结算抵达/);
  const other={...hunt,id:'hunt-2'};
  await phase('depart',other);
  await phase('arrive',other);
  assert.equal(actions.length,3,'already applied by host');
  settlement.currentShowdown={...target,encountersArrived:0};
  await phase('arrive',other);
  assert.match(messages.at(-1),/已结算抵达/);
  await phase('arrive',other);
  assert.equal(actions.length,4,'undo does not consume another encounter');
  lost=true;
  const third={...hunt,id:'hunt-3'};
  await phase('arrive',third);
  assert.match(messages.at(-1),/lost ACK/);
  await phase('arrive',third);
  assert.equal(actions.length,5,'never repeat an unconfirmed bonus');
  group.people.get('1').dead=true;
  await phase('arrive',{...hunt,id:'empty'});
  assert.match(messages.at(-1),/出征队员/);
  group.people.get('1').dead=false;
  settlement.currentShowdown={};
  await phase('arrive',{...hunt,id:'ambiguous',levelId:'Level 2'});
  assert.match(messages.at(-1),/选择本次决战/);
  connected=false;
  await phase('depart',hunt);
  assert.equal(actions.length,5);
  for(const action of ['setCurrentShowdown','setSettlementDeparting','setSettlementArrived'])
    assert.equal(s.apply(group,{reducer:'settlementReducer',action,args:['village',true]}),'reload');
  // Regression: customArc.knowledge (singular), multi-level formatLevelLine, round knockedDown clamp,
  // local Arc fighting art draw cap, and loot undo/chosen persistence.
  const arc=require('../assets/survivor-arc.js');
  const customSt={
    pillars:{arc:true},
    customArc:{knowledge:{customRune:{
      zh:'自定义符文',title:'Custom Rune',
      levels:{'1':{description:'一级效果',lumiCost:1,numRanks:2,condition:'命中一次'},'2':{description:'二级效果',lumiCost:2}}
    }}}
  };
  assert.equal(arc.knowledgeMeta('customRune',customSt).zh,'自定义符文');
  assert.ok(arc.knowledgeOptions({},customSt,false).includes('customRune'));
  const descAll=arc.knowledgeDescribe('customRune',null,customSt);
  assert.match(descAll,/I 级/);
  assert.match(descAll,/满奉行晋升：自定义符文 II/);

  const roundMod=require('../assets/scribe-round.js');
  const roundParty={
    settlement:{showdownRoundTracking:{round:2,monster:{activated:false,knockedDown:false},survivors:{
      '1':{activated:false,knockedDown:9,survivalActions:{}},
      '2':{activated:false,knockedDown:0,survivalActions:{}},
      '3':{activated:false,knockedDown:2,survivalActions:{}}
    }}},
    people:new Map([
      ['1',{id:'1',departing:true,dead:false,survivalActions:{}}],
      ['2',{id:'2',departing:true,dead:false,survivalActions:{}}],
      ['3',{id:'3',departing:true,dead:false,survivalActions:{}}]
    ])
  };
  const rs=roundMod.state(roundParty);
  assert.equal(rs.survivors['1'].knockedDown,false,'knockedDown > round must be cleared');
  assert.equal(rs.survivors['2'].knockedDown,false,'knockedDown < 1 must be cleared');
  assert.equal(rs.survivors['3'].knockedDown,2);

  globalThis.KDMSurvivorArc=arc;
  const catalog=require('../assets/survivor-catalog.js');
  const localArcSurvivor={fightingArts:['clutchFighter'],abilities:[],philosophy:{name:'lanternism',rank:1}};
  const faDraw=catalog.draw('fightingArts',localArcSurvivor,null,x=>typeof x==='string'?x:x.id,()=>0);
  assert.match(faDraw.error,/弧光幸存者已拥有普通战斗技艺/);

  const lootData=require('../data/loot.json');
  const lootEngine=require('../assets/loot-engine.js');
  const rollBoss=lootData.bosses.find(b=>b.levels.some(l=>l.reward?.steps?.some(st=>st.op==='roll')));
  const rollLevel=rollBoss.levels.find(l=>l.reward?.steps?.some(st=>st.op==='roll'));
  let lb=lootEngine.create(lootData,rollBoss.id,rollLevel.id,'test-undo-roll','manual');
  lb=lootEngine.draw(lootData,lb,rollBoss.basicDeck,1,()=>0);
  const reqInputs={};
  for(const inp of rollLevel.reward.inputs||[]) reqInputs[inp.key]=inp.type==='boolean'?true:inp.type==='deck'?rollBoss.resourceDeck:inp.type==='card'?lootEngine.available(lootData,lb,inp.deck)[0]:1;
  lb=lootEngine.prepare(lootData,lb,reqInputs,()=>0.5);
  assert.ok(lb.pending?.rolls?.length>0);
  const rolledBefore=JSON.stringify(lb.pending.rolls);
  lb=lootEngine.undo(lb);
  assert.equal(JSON.stringify(lb.pending?.rolls),rolledBefore,'undo must never wipe persisted pending dice rolls');

  console.log('Scribe phase queue, readback, duplicate guards, arc/round/loot regressions and host changes passed.');
}
checkPhases().catch(error=>{console.error(error);process.exitCode=1;});
