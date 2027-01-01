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
  const cursedItems={regalFaulds:'皇家裙甲',regalGauntlet:'皇家手甲',regalGreaves:'皇家胫甲',
    regalHelm:'皇家头盔',regalPlackart:'皇家胸甲',thunderMaul:'雷锤',twilightSword:'暮光之剑',
    regalFauldsGC:'皇家裙甲（赌博者宝箱）',regalGauntletGC:'皇家手套（赌博者宝箱）',
    regalGreavesGC:'皇家长靴（赌博者宝箱）',regalHelmGC:'皇家头盔（赌博者宝箱）',
    regalPlackartGC:'皇家腹甲（赌博者宝箱）'};
  const gearAliases={regalFaulds:'王者腰甲',regalGauntlet:'王者手甲',regalGreaves:'王者腿甲',
    regalHelm:'王者头盔',regalPlackart:'王者胸甲',thunderMaul:'雷霆巨锤',
    cloth:'布衣',foundingStone:'奠基石',skullHelm:'颅骨头盔'};
  const oncePerLifetime={butchery:'屠宰',confusion:'困惑',draftingTable:'制造台',forbiddenDance:'禁忌舞蹈',
    gothPerfume:'哥特香水',herbGathering:'采集草药'};
  const gear={cloth:'破布条',foundingStone:'基石',boneAxe:'骨斧',boneBlade:'骨刃',boneDagger:'骨匕首',
    boneClub:'骨棒',boneDarts:'骨镖',skullHelm:'骨盔',bandages:'绷带',rawhideBoots:'生皮靴',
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
    cloth:'腰部护甲 +1。',
    foundingStone:'近战，石头。速度 2，命中 7+，力量 1。可花费一次激活机会，从决战板上的任意位置投掷此武器。归档此卡，自动命中并造成 1 次暴击伤害。',
    boneAxe:'近战，斧，骨制，脆弱。速度 2，命中 6+，力量 3。CE 版具有「残暴」。每次攻击限一次，造成暴击伤害时额外造成 1 点伤害。命中韧甲部位不会触发此效果。',
    boneBlade:'近战，剑，骨制，脆弱。速度 2，命中 6+，力量 2。尝试对超级防御命中部位造成伤害时，武器损坏。',
    boneDagger:'近战，匕首，骨制，成对。速度 3，命中 7+，力量 1。完美一击时，获得 1 生存点。攻击骰掷出提灯 10 即为完美一击。',
    boneClub:'近战，双手，沉重，棒，骨制，笨重。速度 2，命中 6+，力量 5。激活时额外花费一次移动机会。间接激活时忽略笨重效果。',
    boneDarts:'远程，投掷，骨制，脆弱。速度 1，命中 7+，力量 3，攻击范围 6。尝试对超级防御命中部位造成伤害时，武器损坏。',
    skullHelm:'头部护甲 +3，骨制，易碎。遭受头部严重损伤时，归档此卡。',
    bandages:'物品。花费一次激活机会，移除自己或一名相邻幸存者的至多 2 枚流血标识。',
    rawhideBoots:'腿部护甲 +1，套装，生皮。出发时获得 1 生存点。',
    rawhideGloves:'手臂护甲 +1，套装，生皮。出发时获得 1 生存点。',
    rawhideVest:'躯干护甲 +1，套装，生皮。满足 1 红、1 蓝契合时，回避 +1。',
    rawhideHeadband:'头部护甲 +1，套装，生皮。满足 1 蓝契合时，可花费一次激活机会，展示怪物 AI 牌堆顶的 2 张卡，按任意顺序放回。',
    rawhidePants:'腰部护甲 +1，套装，生皮。',
    thunderMaul:'近战，棍棒，双手，超凡（CE 版印为「非凡」），诅咒，独特，不可替代。速度 2，命中 6+，力量 10。完美一击时，击倒怪物，你遭受一次手臂严重损伤（CE 版指定为「胳膊脱臼」），所有未失聪的幸存者各遭受 1 点大脑伤害。',
    twilightSword:'近战，双手，精致，超凡，缓慢，诅咒，笨重，感知，不可替代。速度 1，命中要求为 9 减去暮光之剑熟练度等级，力量 9。与观察者（守望者）战斗时获得毁灭 2。不能移出装备栏，持有者死亡时归档此剑。'
  };
  // The Gambler's Chest cards change both the armor value and the printed effects.
  for (const [id,part,gcEffect] of [
    ['regalFaulds','腰部','你不会因受到重伤或严重损伤而被击倒。'],
    ['regalGauntlet','手臂','获得本卡时，治愈所有手臂严重损伤。'],
    ['regalGreaves','腿部','获得本卡时，治愈所有腿部严重损伤。'],
    ['regalHelm','头部','你始终处于沉静。'],
    ['regalPlackart','躯干','出发时，所有穿戴金属护甲的命中部位各获得 1 点护甲。']
  ]) {
    const material=id==='regalHelm'?'羽毛（CE 版印为「软毛」），':'';
    gearEffects[id]=part+'护甲 +4。骨制，金属，'+material+'诅咒。CE 版另有「配套」。不能自行卸下。决战结果后，触发「王的诅咒」剧情事件。';
    gearEffects[id+'GC']=part+'护甲 +5。骨制，金属，诅咒。不能自行卸下。决战结果中，触发「王的诅咒」剧情事件。'+gcEffect;
    gearAliases[id+'GC']=cursedItems[id]+' '+gearAliases[id];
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
    if (key==='gear'||key==='cursedItems') return Object.hasOwn(gearAliases,id)?gearAliases[id]:'';
    if (key==='philosophies'&&arc) return arc.aliases(id);
    if (key==='knowledge'&&arc) return arc.knowledgeAliases(id);
    return [record(key,id)?.[4],Object.hasOwn(labels[key]||{},id)?labels[key][id]:''].filter(Boolean).join(' ');
  };
  const secret=id=>record('fightingArts',id)?.[3]==='secret';
  // These abilities are printed inside a handbook or a knowledge card.
  const abilityPages={
    lifeExchange:'champion-3', restless:'ambitionism-3', sparkOfAspiration:'ambitionism-4',
    unburdened:'impermanism-3', inevitable:'impermanism-3', cheerCaptain:'optimism-4',
    stoneFaceEngraver:'faceism-3', stingingEdge:'verminism-4', wingedEscape:'verminism-4',
    engorgedCure:'verminism-4', deadAgain:'deadism-4', mentor:'survivalism-4',
    shadowCaesar:'survivalism-div', gameMaster:'dreamism-4', truePeace:'dreamism-4',
    dreamKeepersLegacy:'dreamism-div'
  };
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
      if (key==='abilities' && Object.hasOwn(abilityPages,id)) {
        const page=abilityPages[id];
        const [phil,rank]=page.split('-');
        const section=rank==='div'?'Δ 分歧':'等级 '+rank;
        add('philosophiesBook',page,label('philosophies',phil)+' · '+section,{book:true});
      }
      if (key==='abilities' && id==='cutthroat') add('knowledge','marrowMonarch','骨髓君王');
      if (key==='oncePerLifetime' && id==='serialCode') add('knowledge','serialCode-2','生死簿 II');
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
