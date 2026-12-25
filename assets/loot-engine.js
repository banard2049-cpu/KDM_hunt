(function(root, factory) {
  const engine = factory();
  if (typeof module === 'object' && module.exports) module.exports = engine;
  else root.LootEngine = engine;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  const copy = x => JSON.parse(JSON.stringify(x));
  const entryCache = new WeakMap();
  const customizationCache = new WeakMap();
  function integer(n, min=0, max=999) {
    if (!Number.isInteger(n) || n < min || n > max) throw new Error(`数量必须为 ${min}–${max} 的整数。`);
    return n;
  }
  function shuffle(a, random=Math.random) {
    a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a;
  }
  function create(data, bossId, levelId, id, source='manual', options={}) {
    const boss=data.bosses.find(b=>b.id===bossId), level=boss?.levels.find(l=>l.id===levelId);
    if(!level) throw new Error('找不到这个 Boss 或等级。');
    const s={schemaVersion:1,id,bossId,levelId,source,includeLumpOfAtnas:options.includeLumpOfAtnas===true,includePromoVermin:options.includePromoVermin===true,createdAt:Date.now(),piles:{},held:[],discarded:[],claimed:false,pending:null,rolls:[],notes:[],history:[]};
    if(options.deckOverrides&&Object.keys(options.deckOverrides).length){
      s.deckOverrides=copy(options.deckOverrides);
      customization(data,s);
    }
    return s;
  }
  function context(data,s) {
    const boss=data.bosses.find(b=>b.id===s.bossId),level=boss?.levels.find(l=>l.id===s.levelId);
    if(!level)throw new Error('该战斗的 Boss 或等级已不存在，请导出记录后新建战斗。');
    return {boss,level};
  }
  function huntSelection(data,hunt) {
    let boss=data.bosses.find(b=>b.huntMonsterId===hunt.monster?.id);
    let level=boss?.levels.find(l=>l.name===hunt.levelName);
    // Older extracted hunt data accidentally appended other modules' scenarios.
    const legacy={king:{'Killenium Butcher 2':'killenium-butcher','Killenium Butcher 3':'killenium-butcher'},sunstalker:{'Young Lion':'white-lion-whitebox'}};
    if(!level&&legacy[hunt.monster?.id]?.[hunt.levelName]){boss=data.bosses.find(b=>b.id===legacy[hunt.monster.id][hunt.levelName]);level=boss?.levels.find(l=>l.name===hunt.levelName);}
    if(!hunt.levelName)level=boss?.levels.find(l=>l.level===hunt.level&&l.hunt);
    return level?{boss,level}:null;
  }
  function deckId(data,s,id) {
    const {boss}=context(data,s);
    const resolved=id==='basic'?boss.basicDeck:id==='monster'?boss.resourceDeck:id;
    if(!Object.hasOwn(data.decks,resolved))throw new Error('该 Boss 没有对应牌库。');
    return resolved;
  }
  const coreVermin='kingdom-death-monster-archive--core-vermin';
  function optionalSetting(card) {
    if(card.photoId)return null;
    if(card.name==='Lump of Atnas')return 'includeLumpOfAtnas';
    if(card.deck===coreVermin&&card.name==='Gibbering Haremite')return 'includePromoVermin';
    return null;
  }
  function deckEntries(data,id) {
    const deck=data.decks[id];
    if(entryCache.has(deck))return entryCache.get(deck);
    const groups=new Map();
    for(const cid of deck.cards){
      const card=data.cards[cid];
      const key=JSON.stringify([card.name,card.sheet,card.col,card.row]);
      if(!groups.has(key))groups.set(key,{card,ids:[]});
      groups.get(key).ids.push(cid);
    }
    const entries=[...groups.values()];
    entryCache.set(deck,entries);
    return entries;
  }
  function customization(data,s) {
    const settings=s.deckOverrides;
    if(settings===undefined)return null;
    const invalid=()=>new Error('自定义战利品牌组存档无效。');
    if(!settings||typeof settings!=='object'||Array.isArray(settings))throw invalid();
    if(!customizationCache.has(data))customizationCache.set(data,new WeakMap());
    const cache=customizationCache.get(data);
    if(cache.has(settings))return cache.get(settings);
    const cards=new Map(),pools=new Map();
    for(const [id,config] of Object.entries(settings)){
      if(!Object.hasOwn(data.decks,id)||!config?.counts||typeof config.counts!=='object'||Array.isArray(config.counts)||!Array.isArray(config.cards))throw invalid();
      const groups=new Map(deckEntries(data,id).map(group=>[group.card.id,group]));
      const removed=new Set(),added=[];
      for(const [cid,count] of Object.entries(config.counts)){
        const group=groups.get(cid);
        if(!group)throw invalid();
        integer(count);
        for(const removedId of group.ids.slice(count))removed.add(removedId);
        for(let i=group.ids.length;i<count;i++){
          const instanceId=`loot-copy:${cid}:${i}`;
          cards.set(instanceId,{...group.card,id:instanceId});
          added.push(instanceId);
        }
      }
      const photoIds=new Set();
      for(const photo of config.cards){
        if(!photo||typeof photo.id!=='string'||!photo.id||photoIds.has(photo.id)||typeof photo.name!=='string'||!photo.name.trim())throw invalid();
        integer(photo.count);
        photoIds.add(photo.id);
        for(let i=0;i<photo.count;i++){
          const instanceId=`loot-photo:${id}:${photo.id}:${i}`;
          cards.set(instanceId,{id:instanceId,deck:id,name:photo.name,photoId:photo.id,width:photo.width,height:photo.height});
          added.push(instanceId);
        }
      }
      pools.set(id,[...data.decks[id].cards.filter(cid=>!removed.has(cid)),...added]);
    }
    const result={cards,pools};
    cache.set(settings,result);
    return result;
  }
  function card(data,s,cid) {
    return Object.hasOwn(data.cards,cid)?data.cards[cid]:customization(data,s)?.cards.get(cid);
  }
  function cardEnabled(data,s,cid) {
    const setting=optionalSetting(card(data,s,cid));
    return !setting||s[setting]!==false;
  }
  function deckCards(data,s,id) {
    id=deckId(data,s,id);
    // Missing option means a legacy battle: preserve its original full deck.
    const cards=customization(data,s)?.pools.get(id)||data.decks[id].cards;
    return cards.filter(cid=>cardEnabled(data,s,cid));
  }
  function pile(data,s,id,random) {
    id=deckId(data,s,id);
    if(!s.piles[id])s.piles[id]=shuffle(deckCards(data,s,id),random);
    return s.piles[id];
  }
  function checkpoint(s) {
    const {history,deckOverrides,...state}=s;
    return copy(state);
  }
  function change(s,label,fn) {
    // Previous checkpoints and the battle's deck configuration are immutable.
    const next=checkpoint(s);
    if(s.deckOverrides)next.deckOverrides=s.deckOverrides;
    fn(next);
    next.history=[...s.history,{label,state:checkpoint(s)}];
    return next;
  }
  function drawInto(data,s,id,count,random) {
    integer(count); if(!count)return;
    const p=pile(data,s,id,random);
    if(p.length<count)throw new Error(`${data.decks[deckId(data,s,id)].name} 剩余 ${p.length} 张，需要 ${count} 张；没有发出任何卡牌。`);
    s.held.push(...p.splice(0,count));
  }
  function namedDeck(data,s,name,preferred) {
    const {boss}=context(data,s);
    const candidates=preferred?[deckId(data,s,preferred)]:[...boss.defaultDecks,'kingdom-death-monster-archive--core-strange-resources','kingdom-death-monster-archive--core-rare-gear',...Object.keys(data.decks).filter(id=>!/(primal-tactics|tracks-of-death|all-gear)/.test(id))];
    return [...new Set(candidates)].find(id=>{
      const deck=data.decks[id];
      if(!deck||(!preferred&&deck.kind==='reserve'))return false;
      const edited=customization(data,s)?.pools.get(id);
      return deck.cards.some(cid=>data.cards[cid].name===name)||edited?.some(cid=>card(data,s,cid).name===name);
    });
  }
  function takeInto(data,s,name,count,preferred,random) {
    integer(count);if(!count)return;
    const id=namedDeck(data,s,name,preferred);
    if(!id)throw new Error(`模组牌库缺少「${name}」，请查看规则并手动记录。`);
    const ids=[id,...Object.values(data.decks).filter(d=>d.reserveFor===id).map(d=>d.id)];
    const matches=ids.flatMap(d=>pile(data,s,d,random).filter(cid=>card(data,s,cid).name===name));
    if(matches.length<count)throw new Error(`「${name}」剩余 ${matches.length} 张，需要 ${count} 张；已获得和已弃置的卡不会重新抽取。`);
    for(const cid of matches.slice(0,count)){const p=s.piles[card(data,s,cid).deck];p.splice(p.indexOf(cid),1);s.held.push(cid);}
  }
  function draw(data,s,id,count,random=Math.random) {integer(count,1);return change(s,'补抽',n=>drawInto(data,n,id,count,random));}
  function take(data,s,cid,random=Math.random) {
    const entry=card(data,s,cid);if(!entry)throw new Error('卡牌不存在。');
    return change(s,'指定拿牌',n=>{const p=pile(data,n,entry.deck,random),i=p.indexOf(cid);if(i<0)throw new Error('这张卡不在本场剩余牌库中。');p.splice(i,1);n.held.push(cid);});
  }
  function discard(data,s,cid) {return change(s,'弃置',n=>{const i=n.held.indexOf(cid);if(i<0)throw new Error('这张卡不在已获得区域。');n.held.splice(i,1);n.discarded.push(cid);});}
  function undo(s) {
    if(!s.history.length)throw new Error('没有可撤销的操作。');
    const next=copy(s.history[s.history.length-1].state);next.history=s.history.slice(0,-1);
    if(s.deckOverrides)next.deckOverrides=copy(s.deckOverrides);
    if(s.pending?.rolls?.length)next.pending=copy(s.pending);
    return next;
  }
  function prepare(data,s,inputs={},random=Math.random) {
    if(s.claimed)throw new Error('本场战后奖励已经领取。');
    if(s.pending){
      const {level}=context(data,s),cardInputs=(level.reward?.inputs||[]).filter(i=>i.type==='card');
      let changed=false;
      const next=copy(s);
      for(const op of next.pending.ops||[]){
        if(op.op!=='chosen')continue;
        const cur=card(data,next,op.cid);
        if(cur&&available(data,next,cur.deck).includes(cur.id))continue;
        const key=op.key||cardInputs[0]?.key;
        const replacement=key?inputs[key]:null;
        const entry=replacement?card(data,next,replacement):null;
        const inputDef=cardInputs.find(i=>i.key===key);
        const allowed=inputDef?.deck==='strange'?Object.values(data.decks).filter(d=>d.kind==='strange').map(d=>d.id):inputDef?[deckId(data,next,inputDef.deck)]:[];
        if(entry&&allowed.includes(entry.deck)&&available(data,next,entry.deck).includes(entry.id)){
          op.cid=entry.id;
          if(key)next.pending.inputs[key]=entry.id;
          changed=true;
        }
      }
      return changed?next:s;
    }
    const {level}=context(data,s),r=level.reward;
    if(!r || r.type==='manual')throw new Error(r?.note || '请按规则手动结算。');
    for(const input of r.inputs || []) {
      if(input.type==='boolean'){if(typeof inputs[input.key]!=='boolean')throw new Error('请先选择：'+input.label);}
      else if(input.type==='deck'){if(!data.decks[inputs[input.key]]||data.decks[inputs[input.key]].kind!=='monster')throw new Error('请选择怪物资源牌库。');}
      else if(input.type==='card'){
        const entry=card(data,s,inputs[input.key]),allowed=input.deck==='strange'?Object.values(data.decks).filter(d=>d.kind==='strange').map(d=>d.id):[deckId(data,s,input.deck)];
        if(!entry||!allowed.includes(entry.deck)||!available(data,s,entry.deck).includes(entry.id))throw new Error('请选择剩余牌库中的卡牌：'+input.label);
      }
      else integer(inputs[input.key],input.min ?? 0,input.max ?? 99);
    }
    const pending={ops:[],rolls:[],notes:[],inputs:copy(inputs)};
    function count(value) {return typeof value==='object'?integer(value.level?level.level+(value.add||0):inputs[value.input]):integer(value ?? 1);}
    function steps(items) {
      for(const step of items || []) {
        if(step.op==='note')pending.notes.push(step.text);
        else if(step.op==='if')steps(inputs[step.key]?step.yes:step.no);
        else if(step.op==='repeat'){for(let i=0;i<count(step.count);i++)steps(step.steps);}
        else if(step.op==='roll') {
          const raw=1+Math.floor(random()*(step.sides||10));const bonus=step.bonus==='level'?level.level:step.bonus||0;const total=raw+bonus;
          pending.rolls.push({label:step.label || '奖励骰',sides:step.sides||10,raw,bonus,total});
          const row=step.rows.find(r=>total>=r.min && (r.max==null || total<=r.max));
          if(!row)throw new Error('奖励骰表缺少这个结果，请查看规则原图。');
          if(row.label)pending.notes.push(row.label);
          steps(row.steps);
        } else if(step.op==='chosen') {
          pending.ops.push({op:'chosen',key:step.key,cid:inputs[step.key]});
        } else if(step.op==='draw'||step.op==='take') {
          const n=copy(step);n.count=count(n.count);
          if(typeof n.deck==='object')n.deck=inputs[n.deck.input];
          if(n.once&&pending.ops.some(op=>op.op==='take'&&op.name===n.name))continue;
          if(n.count)pending.ops.push(n);
        } else throw new Error('无法识别的奖励规则。');
      }
    }
    steps(r.steps);
    const next=copy(s);next.pending=pending;return next;
  }
  function claim(data,s,random=Math.random) {
    if(s.claimed)throw new Error('本场战后奖励已经领取。');
    if(!s.pending)throw new Error('请先生成奖励。');
    const n=copy(s);
      // Reserve chosen/named cards before random draws from the same pool.
      for(const op of [...n.pending.ops.filter(o=>o.op!=='draw'),...n.pending.ops.filter(o=>o.op==='draw')]) {
        if(op.op==='draw')drawInto(data,n,op.deck,op.count,random);
        else if(op.op==='chosen'){const c=card(data,n,op.cid),p=pile(data,n,c.deck,random),i=p.indexOf(c.id);if(i<0)throw new Error('所选卡牌已被获得或弃置，请使用其他剩余实例。');p.splice(i,1);n.held.push(c.id);}
        else takeInto(data,n,op.name,op.count,op.deck,random);
      }
      n.rolls.push(...n.pending.rolls);n.notes.push(...n.pending.notes);n.rewardInputs=copy(n.pending.inputs);n.claimed=true;n.pending=null;
      // Claim is a boundary: undoing a later discard can never unclaim rewards.
      n.history=[];return n;
  }
  function available(data,s,id) {id=deckId(data,s,id);return (s.piles[id] || deckCards(data,s,id)).slice();}
  function validate(data,s) {
    context(data,s);
    customization(data,s);
    for(const key of ['includeLumpOfAtnas','includePromoVermin'])if(s[key]!==undefined&&typeof s[key]!=='boolean')throw new Error('战斗的可选资源设置无效。');
    const seen=new Set();
    const required=new Map();
    for(const [id,remaining] of Object.entries(s.piles)){
      if(!Object.hasOwn(data.decks,id))throw new Error('存档包含未知牌库。');
      const members=new Set(deckCards(data,s,id));
      required.set(id,members);
      for(const cid of remaining){if(!members.delete(cid)||seen.has(cid))throw new Error('存档牌库无效。');seen.add(cid);}
    }
    for(const cid of [...s.held,...s.discarded]){
      const entry=card(data,s,cid);
      if(seen.has(cid)||!required.get(entry?.deck)?.delete(cid))throw new Error('存档卡牌重复、不存在或未启用。');
      seen.add(cid);
    }
    for(const members of required.values())if(members.size)throw new Error('存档丢失卡牌。');
    return true;
  }
  return {create,context,huntSelection,draw,take,discard,undo,prepare,claim,available,deckCards,deckEntries,card,optionalSetting,validate,namedDeck,shuffle};
});
