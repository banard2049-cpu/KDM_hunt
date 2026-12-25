// Local labels indexed by the IDs used on the LAN. A live game supplies its own choices.
(function (root) {
  'use strict';
  const fightingArts={
    ambidextrous:'双手灵巧',beastOfCaratosis:'卡拉托斯之兽',berserker:'狂战士',boneWhisperer:'骨语者',
    clutchFighter:'绝境战士',comboMaster:'连击大师',crazed:'狂乱',crossarmBlock:'交叉格挡',
    doubleDash:'双重冲刺',extraSense:'超感知',graceOfDormenatus:'多梅纳图斯的恩典',
    kingOfAThousandBattles:'千战之王',kingsStep:'王之步伐',lastManStanding:'最后屹立者',
    leader:'领袖',legendaryLungs:'传奇肺活量',lucernaesLantern:'卢瑟奈的提灯',mightyStrike:'强力一击',
    monsterClawStyle:'怪物爪法',oratorOfDeath:'死亡演说家',redFist:'赤拳',rhythmChaser:'节奏追逐者',
    scholarOfDeath:'死亡学者',strategist:'战略家',swordsmansPromise:'剑士的承诺',synchronizedStrike:'同步打击',
    thrillSeeker:'追求刺激',timelessEye:'永恒之眼',tough:'坚韧',tumble:'翻滚',unconciousFighter:'无意识战士',zeroPresence:'毫无存在感'
  };
  const disorders={
    aichmophobia:'尖锐恐惧',anxiety:'焦虑',apathetic:'冷漠',bingeEating:'暴食',coprolalia:'秽语症',
    fearOfTheDark:'黑暗恐惧',hemophobia:'恐血症',hoarder:'囤积癖',honorable:'荣誉至上',hyperactive:'多动',
    immortal:'不死妄想',indecision:'优柔寡断',monsterPanic:'怪物恐慌',postTraumaticStress:'创伤后应激',
    prey:'猎物',quixotic:'不切实际',rageholic:'易怒',secretive:'讳莫如深',seizures:'癫痫',squeamish:'易恶心',
    traumatized:'精神创伤',vestiphobia:'衣物恐惧',weakSpot:'弱点'
  };
  const abilities={
    acidpalms:'酸蚀掌',analyze:'分析',tinker:'巧匠',explore:'探索',matchmaker:'牵线人',ageless:'不老',
    bitterFrenzy:'苦涩狂热',blueLifeExchange:'蓝色生命交换',burntNerves:'神经灼伤',caratosis:'卡拉托斯',
    crystalSkin:'水晶皮肤',dormenatus:'多梅纳图斯',dreamOfTheBeast:'野兽之梦',dreamOfTheCrown:'王冠之梦',
    dreamOfTheLantern:'提灯之梦',fatedBattle:'宿命之战',greenLifeExchange:'绿色生命交换',homingInstinct:'归巢本能',
    ironWill:'钢铁意志',legendcaller:'传奇呼唤者',leylineWalker:'地脉行者',lifeExchange:'生命交换',
    lucernae:'卢瑟奈',madOracle:'疯狂先知',metalMaw:'金属巨颚',partner:'搭档',peerless:'无双',
    possessed:'附身',redLifeExchange:'红色生命交换',sourDeath:'酸涩死亡',storyOfTheForsaker:'遗弃者的故事',
    storyOfTheGoblin:'哥布林的故事',storyOfTheYoungHero:'年轻英雄的故事',sweetBattle:'甜蜜战斗',thundercaller:'唤雷者',
    boneWitchScarredEyes:'骨巫疤眼',boneWitchWounds:'骨巫伤口',cancerousIllness:'癌症',deadInside:'内心已死',
    endlessBabble:'喋喋不休',kingsCurse:'王之诅咒',leprosy:'麻风病',lovelornRock:'失恋之石',
    marrowHunger:'渴求骨髓',twilightSword:'暮光之剑',stalwart:'坚定',prepared:'有备而来',frenzy:'狂暴',astute:'敏锐'
  };
  const severeInjuries={
    bleedingKidneys:'肾出血',blind:'失明',brokenArm:'手臂骨折',brokenHip:'髋骨骨折',brokenLeg:'腿部骨折',
    brokenRib:'肋骨骨折',bruisedTailbone:'尾骨挫伤',collapsedLung:'肺萎陷',concussion:'脑震荡',
    contracture:'挛缩',deaf:'耳聋',destroyedBack:'背部残损',destroyedGenitals:'生殖器损毁',
    destroyedTooth:'牙齿碎裂',disemboweled:'开膛破肚',dislocatedShoulder:'肩关节脱臼',
    dismemberedArm:'断臂',dismemberedLeg:'断腿',gapingChestWound:'胸口撕裂',hamstrung:'腿筋割断',
    intestinalProlapse:'肠脱垂',intracranialHemorrhage:'颅内出血',rupturedMuscle:'肌肉断裂',
    rupturedSpleen:'脾脏破裂',shatteredJaw:'下颌粉碎',slashedBack:'背部割伤',spiralFracture:'螺旋骨折',
    tornAchillesTendon:'跟腱撕裂',tornMuscle:'肌肉撕裂',warpedPelvis:'骨盆变形'
  };
  const proficiencies={fistandtooth:'拳与牙',axe:'斧',sword:'剑',bow:'弓',club:'棍棒',spear:'矛',
    shield:'盾',grand:'巨型武器',whip:'鞭',katar:'拳刃',dagger:'匕首',twilight:'暮光之剑'};
  for (const [id,name] of Object.entries(proficiencies)) {
    if (id==='twilight') continue;
    abilities['spec-'+id]=name+'专精';
    abilities['mastery-'+id]=name+'精通';
  }
  Object.assign(proficiencies,{katana:'武士刀',scythe:'镰刀',cleaver:'切肉刀'});
  const cursedItems={regalFaulds:'王者腰甲',regalGauntlet:'王者手甲',regalGreaves:'王者腿甲',
    regalHelm:'王者头盔',regalPlackart:'王者胸甲',thunderMaul:'雷霆巨锤',twilightSword:'暮光之剑'};
  const oncePerLifetime={butchery:'屠宰',confusion:'困惑',draftingTable:'绘图台',forbiddenDance:'禁忌之舞',
    gothPerfume:'哥特香水',herbGathering:'采药'};
  const gear={cloth:'布衣',foundingStone:'奠基石',boneAxe:'骨斧',boneBlade:'骨刃',boneDagger:'骨匕首',
    boneClub:'骨棒',boneDarts:'骨镖',skullHelm:'颅骨头盔',bandages:'绷带',rawhideBoots:'生皮靴',
    rawhideGloves:'生皮手套',rawhideVest:'生皮背心',rawhideHeadband:'生皮头带',rawhidePants:'生皮裤',...cursedItems};
  const arc=typeof module==='object'?require('./survivor-arc.js'):root.KDMSurvivorArc;
  const philosophies=arc?Object.fromEntries(arc.order.map(id=>[id,arc.label(id)])):{};
  const knowledge=arc?Object.fromEntries(arc.knowledgeOrder.map(id=>[id,arc.knowledgeLabel(id)])):{};
  const labels={fightingArts,disorders,abilities,severeInjuries,proficiencies,cursedItems,oncePerLifetime,gear,philosophies,knowledge};
  const english=id=>String(id).replace('acidpalms','Acid Palms').replace('fistandtooth','Fist & Tooth')
    .replace('unconcious','Unconscious').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[-_]/g,' ').replace(/^./,s=>s.toUpperCase());
  const rules=typeof module==='object'?require('./survivor-effects.js'):root.KDMSurvivorEffects;
  const cards=typeof module==='object'?require('./survivor-cards.js'):root.KDMSurvivorCards;
  const gearEffects={
    cloth:'出征时腰部护甲 +1。',
    foundingStone:'速度 2，命中 7+，力量 1。可归档并投掷，自动命中一次，选中的首个部位受到暴击。',
    boneAxe:'斧。速度 2，命中 6+，力量 3。',boneBlade:'剑。速度 2，命中 6+，力量 2。',
    boneDagger:'匕首。速度 3，命中 7+，力量 1。',boneClub:'棍棒。速度 2，命中 6+，力量 5。',
    boneDarts:'远程投掷武器。速度 1，命中 7+，力量 3。',skullHelm:'出征时头部护甲 +3。',
    bandages:'消耗一次发动机会，移除自己或一名相邻幸存者的全部流血标记。',
    rawhideBoots:'腿部护甲 +1。',rawhideGloves:'手臂护甲 +1。',rawhideVest:'躯干护甲 +1。',
    rawhideHeadband:'头部护甲 +1。发动后查看怪物 AI 牌堆顶两张牌，可调整顺序再放回。',
    rawhidePants:'腰部护甲 +1。',
    thunderMaul:'诅咒武器。速度 2，命中 6+，力量 10。不能自行卸下。',
    twilightSword:'诅咒武器。速度 1，命中 9+，力量 9。不能移出装备格。持有者死亡时归档此剑。'
  };
  for (const [id,part] of Object.entries({regalFaulds:'腰部',regalGauntlet:'手臂',regalGreaves:'腿部',regalHelm:'头部',regalPlackart:'躯干'})) {
    gearEffects[id]='诅咒护甲。'+part+'护甲 +4。不能自行卸下。';
    gearEffects[id+'GC']=gearEffects[id];
  }
  const record=(key,id)=>Object.hasOwn(rules[key]||{},id)?rules[key][id]:null;
  const label=(key,id)=>{
    if (key==='philosophies'&&arc) return arc.label(id);
    if (key==='knowledge'&&arc) return arc.knowledgeLabel(id);
    return record(key,id)?.[0] || (Object.hasOwn(labels[key]||{},id)?labels[key][id]:english(id));
  };
  const title=(key,id)=>{
    if (key==='philosophies'&&arc) return arc.title(id);
    if (key==='knowledge'&&arc) return arc.knowledgeTitle(id);
    return record(key,id)?.[1] || english(id);
  };
  const aliases=(key,id)=>{
    if (key==='philosophies'&&arc) return arc.aliases(id);
    if (key==='knowledge'&&arc) return arc.knowledgeAliases(id);
    return [record(key,id)?.[4],Object.hasOwn(labels[key]||{},id)?labels[key][id]:''].filter(Boolean).join(' ');
  };
  const secret=id=>record('fightingArts',id)?.[3]==='secret';
  function faces(key,id) {
    const result=[];
    function add(group,item,caption,extra) {
      if (!Object.hasOwn(cards[group]||{},item)) return;
      const [source,path]=cards[group][item];
      result.push(extra?{caption,source,path,...extra}:{caption,source,path});
    }
    if (key==='proficiencies') {
      if (id==='twilight') add(key,'twilightSpec','专精');
      else add('abilities','spec-'+id,'专精');
      if (id==='twilight'||id==='katana') add(key,id,'精通');
      else add('abilities','mastery-'+id,'精通');
    } else if (key==='philosophies') {
      add('philosophies',id,'哲学卡面');
      add('philosophiesBook',id,'总览',{book:true,bookPage:'overview'});
      for (let r=1;r<=4;r++) add('philosophiesBook',id+'-'+r,'等级 '+r,{book:true,rank:r,bookPage:String(r)});
      add('philosophiesBook',id+'-divcond','分歧条件',{book:true,divergentCond:true,bookPage:'divcond'});
      add('philosophiesBook',id+'-div','Δ 分歧',{book:true,divergent:true,bookPage:'div'});
    } else if (key==='knowledge'&&arc) {
      const safe=String(id).replace(/&/g,'And');
      if (arc.hasLevels(id)) {
        const max=arc.maxKnowledgeLevel(id);
        for (let lv=1;lv<=max;lv++) {
          add('knowledge',safe+'-'+lv,max>1?arc.roman(lv)+' 级':'中文卡面',{level:lv});
        }
      } else add('knowledge',safe,'中文卡面');
    } else {
      add(key,key==='abilities'&&id==='rootedToAllGatherism'?'rootedToAll':id,'中文卡面');
      if (!result.length && key==='abilities' && arc) {
        const phil=arc.philosophyForNeurosis(id);
        if (phil) add('philosophiesBook',phil,'哲学手册',{book:true});
      }
    }
    return result;
  }
  function ranks(id) {
    if (id==='twilight') return [[2,'忽略暮光之剑的笨重。'],[4,'使用暮光之剑攻击时，忽略缓慢并获得 +2 速度。'],[6,'暮光之剑获得「致命」。'],
      [8,'获得暮光之剑精通时，永久离开营地，从营地人口中移除。可以将大师的暮光之剑放进其他幸存者的装备栏或归档它。']];
    if (id==='katana') return [[4,record('abilities','spec-katana')[2]],
      [8,'获得武士刀精通时，永久离开营地。离开前可指定一名幸存者，将其武器熟练度类型设为武士刀，熟练度等级设为 1。']];
    const result=[];
    for (const [level,prefix,type] of [[3,'spec-','专精'],[8,'mastery-','精通']]) {
      const entry=record('abilities',prefix+id);
      if (entry) result.push([level,type+' · '+entry[2]]);
    }
    return result;
  }
  function describe(key,id) {
    if (key==='philosophies'&&arc) return arc.describePhilosophy(id);
    if (key==='knowledge'&&arc) return arc.knowledgeDescribe(id);
    if (key==='proficiencies') return ranks(id).map(([rank,body])=>rank+' 级 '+body).join('\n');
    if (key==='gear'||key==='cursedItems') return Object.hasOwn(gearEffects,id)?gearEffects[id]:'';
    return record(key,id)?.[2]||'';
  }
  function options(key) {
    return [...new Set([...Object.keys(labels[key]),...Object.keys(rules[key]||{})])];
  }
  // Scribe 2.59 draws on the client, then sends the chosen ID. Check for
  // duplicates AFTER drawing so an already known card still consumes the draw.
  function draw(key,person,settlement,entryId,random=Math.random) {
    const arts=key==='fightingArts';
    if (!arts && key!=='disorders') throw Error('不支持随机抽取此类条目');
    const pool=settlement ? settlement[arts?'allFightingArts':'allDisorders'] : Object.keys(labels[key]);
    const candidates=(Array.isArray(pool)?pool:[]).filter(x=>{
      if (typeof x!=='string'&&!x?.id&&!x?.item&&!x?.name) return false;
      const id=entryId(x);
      return id && (!arts || (!secret(id) && x?.type!=='secret' &&
        !(settlement?.campaign==='PotSun'&&id==='leader')));
    });
    if (!candidates.length) return {error:'没有可抽取的条目。'};
    const pick=candidates[Math.floor(random()*candidates.length)], id=entryId(pick);
    const list=person[key], owned=list.map(entryId);
    let error='';
    if (owned.includes(id)) error='已经拥有这张牌，本次不重复添加。';
    else if (arts) {
      const arc=settlement?.pillars?.arc===true || (!settlement && !!root.KDMSurvivorArc?.hasData?.(person));
      const isSecret=x=>{
        const xid=entryId(x);
        if (secret(xid) || x?.type==='secret') return true;
        const poolEntry=Array.isArray(settlement?.allFightingArts)
          ? settlement.allFightingArts.find(e=>entryId(e)===xid)
          : null;
        return poolEntry?.type==='secret';
      };
      if (arc && list.some(x=>!isSecret(x))) error='弧光幸存者已拥有普通战斗技艺。';
      else if (owned.length>=3) error='已达到随机获得战斗技艺的上限。';
    } else {
      const max=person.abilities.reduce((n,x)=>n+Number(entryId(x)==='disorderly')-Number(entryId(x)==='theAdventurer'),3);
      if (owned.length>=max) error='已达到 '+max+' 项失调的上限。';
    }
    return {pick,error};
  }
  // Keep the TTS paths literal so the standard asset pack can discover each file.
  const icons={
    head:'assets/survivors/icons/head.png',
    arms:'assets/survivors/icons/arms.png',
    body:'assets/survivors/icons/body.png',
    waist:'assets/survivors/icons/waist.png',
    legs:'assets/survivors/icons/legs.png',
    insanity:'assets/survivors/icons/insanity.png',
    bleeding:'assets/survivors/icons/bleeding.png',
    MOV:'assets/survivors/icons/MOV.png',
    STR:'assets/survivors/icons/STR.png',
    ACC:'assets/survivors/icons/ACC.png',
    EVA:'assets/survivors/icons/EVA.png',
    LCK:'assets/survivors/icons/LCK.png',
    SPD:'assets/survivors/icons/SPD.png',
    abilities:'assets/survivors/icons/abilities.png',
    disorders:'assets/survivors/icons/disorders.png',
    fightingArts:'assets/survivors/icons/fightingArts.png',
    severeInjuries:'assets/survivors/icons/severeInjuries.png',
    knowledge:'assets/survivors/icons/abilities.png',
  };
  const api={labels,label,title,aliases,english,secret,describe,ranks,options,faces,draw,icons};
  if (typeof module==='object') module.exports=api;
  else root.KDMSurvivorCatalog=api;
})(globalThis);
