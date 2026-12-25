(function () {
  'use strict';
  const groups={
    showdowns:['allShowdowns','quarryShowdowns','showdowns'],
    nemesisEncounters:['allNemesisEncounters','nemesisEncounters'],
    specialShowdowns:['allSpecialShowdowns','specialShowdowns']
  };
  const normalize=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^the/,'');
  function match(settlement,battle) {
    const boss=normalize(battle.bossId),level=normalize(battle.levelId);
    if(!boss||!level) return;
    const target=level==='prologue'?'prologue'+boss:level.includes(boss)?level:boss+level;
    const candidates=[];
    for(const [type,keys] of Object.entries(groups)) {
      const ids=new Set(keys.flatMap(k=>Array.isArray(settlement[k])?settlement[k]:[]));
      for(const monster of ids) {
        if(typeof monster==='string' && normalize(monster)===target) candidates.push({type,monster});
      }
    }
    if(candidates.length===1) return candidates[0];
  }
  const encounters=s=>Number(s.currentShowdown?.encountersArrived)||0;
  const done=(s,phase)=>phase==='depart'?s.departing===true:s.currentShowdown?.arrived===true;
  const ready=s=>!!(s.currentShowdown?.type && s.currentShowdown.monster);
  // Each command acts on the entire departing party, including loadout and
  // campaign rules. No survivor stat is incremented by this client.
  function mount({session,read,write,notify}) {
    let queue=Promise.resolve(),latest=0;
    const storageKey='kdm-scribe-phases', baselineKey='kdm-scribe-phase-baselines';
    let sent=[], baselines={};
    try {
      const saved=JSON.parse(localStorage.getItem(storageKey));
      if(Array.isArray(saved)) sent=saved.slice(-64);
    } catch {}
    try {
      const savedBase=JSON.parse(localStorage.getItem(baselineKey));
      if(savedBase && typeof savedBase==='object' && !Array.isArray(savedBase)) baselines=savedBase;
    } catch {}
    return function trigger(phase,battle) {
      const initial=session();
      if(!initial || !battle?.id) return;
      const {host,id,ly}=initial;
      const label=phase==='depart'?'出发':'抵达';
      const key=JSON.stringify([host,id,ly,battle.id,phase]);
      const ticket=++latest;
      function sameParty() {
        const now=session();
        return now && now.host===host && now.id===id && now.ly===ly;
      }
      function retry() {
        if(ticket!==latest) return;
        if(!sameParty()) return notify('聚落或灯年已改变，已取消旧操作。');
        return trigger(phase,battle);
      }
      function report(message,canRetry=false) {
        if(ticket===latest) notify(message,canRetry?retry:null);
      }
      function guard() {
        if(!sameParty() || !session().live) throw Error('请核对 Scribe 连接和聚落。');
      }
      async function snapshot() {
        const party=await read(guard);
        guard();
        if(![...party.people.values()].some(p=>p.departing&&!p.dead))
          throw Error('请先在 Scribe 选择出征队员。');
        return party.settlement;
      }
      async function verify(confirmed) {
        let result=await snapshot();
        if(!confirmed(result)) {
          // Delivery can precede completion of the reducer. Repeat the read only.
          await new Promise(resolve=>setTimeout(resolve,400));
          result=await snapshot();
        }
        return result;
      }
      async function apply() {
        if(ticket===latest) notify('正在核对 Scribe '+label+'状态…');
        let s=await snapshot();
        if(done(s,phase) || (phase==='arrive' && Number.isInteger(baselines[key]) && encounters(s)>baselines[key]))
          return report('Scribe 已'+label+'，已同步主机数值。');
        if(sent.includes(key)) throw Object.assign(Error('这次操作已发送，请在 Scribe 核对结果。'),{noRetry:true});
        if(!ready(s)) {
          const target=!s.currentShowdown?.monster && match(s,battle);
          if(!target) throw Error('请先在 Scribe 选择本次决战的怪物和等级。');
          await write('setCurrentShowdown',[target]);
          const selected=data=>data.currentShowdown?.monster===target.monster && data.currentShowdown.type===target.type;
          s=await verify(selected);
          if(!selected(s))
            throw Error('主机未确认决战目标，请在 Scribe 中检查。');
          if(done(s,phase)) return report('Scribe 已'+label+'，已同步主机数值。');
        }
        // Record before sending. A dropped ACK must not cause a second bonus
        // on reconnect, undo or replay, especially for multi-encounter years.
        const before=encounters(s);
        sent=[...sent.slice(-63),key];
        if(phase==='arrive') baselines[key]=before;
        try {
          localStorage.setItem(storageKey,JSON.stringify(sent));
          if(phase==='arrive') localStorage.setItem(baselineKey,JSON.stringify(baselines));
        } catch {}
        if(phase==='depart') await write('setSettlementDeparting',[true,true]);
        else await write('setSettlementArrived',[true]);
        const confirmed=data=>done(data,phase) || phase==='arrive' && encounters(data)>before;
        s=await verify(confirmed);
        if(!confirmed(s))
          throw Error('未收到结算结果，请在 Scribe 核对。');
        report('Scribe 已结算'+label+'加成，出征队员已同步。');
      }
      queue=queue.then(apply).catch(e=>{
        report('Scribe '+label+'未确认。'+e.message,sameParty() && !e?.noRetry);
      });
      return queue;
    };
  }
  function selection(monster,bosses) {
    if(typeof monster!=='string'||!monster) return;
    const candidates=[];
    for(const boss of bosses) for(const level of boss.levels) {
      if(match({showdowns:[monster]},{bossId:boss.id,levelId:level.name}))
        candidates.push({boss,level});
    }
    if(candidates.length===1) return candidates[0];
  }
  let target;
  const listeners=[];
  function follow(fn) {
    listeners.push(fn);
    if(target?.monster) fn(target.monster);
  }
  function sync(host,s) {
    const monster=s?.currentShowdown?.monster;
    if(target?.host===host && target?.id===s?.id && target?.monster===monster) return;
    target={host,id:s?.id,monster};
    if(monster) for(const fn of listeners) fn(monster);
  }
  const api={match,mount,selection,follow,sync};
  if(typeof module!=='undefined') module.exports=api;
  else window.KDMScribePhases=api;
})();
