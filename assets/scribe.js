// Shared packet handling for the desktop bridge and the Capacitor plugin.
(function (root) {
  'use strict';
  const parts = {head:'头部', arms:'手臂', body:'躯干', waist:'腰部', legs:'腿部'};
  const stats = {MOV:'移动', ACC:'精准', STR:'力量', EVA:'回避', LCK:'幸运', SPD:'速度'};
  function statValues(p,key) {
    const value=x=>Number.isFinite(x)?x:0;
    const base=value(p.attributes?.[key]), temp=value(p.tempAttributes?.[key]);
    return {base,temp,total:base+temp,formula:temp?base+(temp>0?'+':'−')+Math.abs(temp):''};
  }
  // The LAN sends a color name, not a roster index. Green is GREENDARK in Scribe.
  const departingColors={red:'#da1010',blue:'#0c85f2',green:'#019617',brown:'#714f3e',
    gray:'#808080',purple:'#6d2c9a',white:'#ffffff',yellow:'#ffff00',orange:'#ff8000',
    teal:'#008080',pink:'#f374d4',black:'#000000'};
  function departingColor(p) {
    const value=typeof p.departingColor==='string'?p.departingColor.trim().toLowerCase():'';
    if (has(departingColors,value)) return departingColors[value];
    return /^#[0-9a-f]{6}$/.test(value)?value:null;
  }
  const fields = {setSurvival:'survival', setInsanity:'insanity', setBleeding:'bleeding',
    setCourage:'courage', setUnderstanding:'understanding', setXp:'xp',
    setLumi:'lumi', setSystemicPressure:'systemicPressure',
    setTempSystemicPressure:'tempSystemicPressure', setTorment:'torment',
    setTempTorment:'tempTorment'};
  const record = v => v && typeof v === 'object' && !Array.isArray(v);
  const validId = v => typeof v === 'string' || Number.isSafeInteger(v);
  const has = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
  const lists={fightingArts:'FightingArt',disorders:'Disorder',abilities:'Ability',
    severeInjuries:'SevereInjury',cursedItems:'CursedGear',oncePerLifetime:'OncePerLifetime'};
  const entryId=x=>String(x?.id??x?.item??x?.name??x);
  const effects={butchery:['weapon',1],confusion:['EVA',1],draftingTable:['understanding',1]};
  const switches={toggleBrainInjury:'light',toggleSkipNextHunt:'skipNextHunt',toggleRetired:'retired',
    toggleReroll:'reroll',toggleCanSpendSurvival:'canSpendSurvival'};
  const flags={setCanGainInsanity:'canGainInsanity',setCanGainSurvival:'canGainSurvival',
    setHasReroll:'hasReroll',setUnavailable:'unavailable',setRetired:'retired'};
  function normalize(person) {
    for (const key of Object.keys(lists)) {
      if (!Array.isArray(person[key])) person[key]=Object.values(person[key]||{});
    }
    for (const key of ['canSpendSurvival','canGainSurvival','canGainInsanity','canUseFightingArts'])
      person[key]??=true;
    person.weaponProficiency={weapon:'',rank:0,...person.weaponProficiency};
    person.survivalActions={dodge:true,encourage:false,surge:false,dash:false,endure:false,...person.survivalActions};
    person.affinities={red:0,green:0,blue:0,...person.affinities};
    for (const key of ['lumi','systemicPressure','tempSystemicPressure','torment','tempTorment'])
      if (!Number.isFinite(person[key])) person[key]=0;
    if (!record(person.philosophy)) person.philosophy={};
    if (!record(person.knowledge)) person.knowledge={};
    const gear=person.loadout?.gear;
    person.loadout={...person.loadout,gear:Array.from({length:3},(_,i)=>
      Array.from({length:3},(_,j)=>gear?.[i]?.[j]??null))};
    return person;
  }
  function validHost(host) {
    if (host === '127.0.0.1') return true;
    const octets = host.split('.');
    if (octets.length !== 4 || !octets.every(n=>/^(0|[1-9]\d{0,2})$/.test(n) && +n<=255)) return false;
    const [a,b] = octets.map(Number);
    return a===10 || (a===172 && b>=16 && b<=31) || (a===192 && b===168);
  }

  const hostKey='kdm-scribe-hosts-v1';
  function recentHosts(storage) {
    let addresses;
    try { addresses=JSON.parse(storage.getItem(hostKey)); } catch { return []; }
    if(!Array.isArray(addresses)) return [];
    return [...new Set(addresses.filter(h=>typeof h==='string' && validHost(h)))].slice(0,5);
  }
  function saveHost(storage,host,forget=false) {
    const list=recentHosts(storage).filter(h=>h!==host);
    if(!forget && typeof host==='string' && validHost(host)) list.unshift(host);
    if(list.length) storage.setItem(hostKey,JSON.stringify(list.slice(0,5)));
    else storage.removeItem(hostKey);
  }

  function roster(packet) {
    const {settlement, survivors, version} = packet;
    if (!validId(settlement?.id) || (!record(survivors) && !Array.isArray(survivors))) throw Error('无效的聚落数据');
    const people = new Map();
    for (const [key,row] of Object.entries(survivors)) {
      if (!record(row)) continue;
      const id = String(validId(row.id) ? row.id : key);
      if (people.has(id)) throw Error('幸存者编号重复');
      const person = {...row, id};
      if (!record(row.insanity)) person.insanity = {value:row.insanity};
      if (!record(row.armor)) person.armor = {};
      for (const part of Object.keys(parts)) {
        if (!record(person.armor[part])) person.armor[part] = {value:person.armor[part]};
      }
      if (!record(row.attributes)) person.attributes = {};
      if (!record(row.tempAttributes)) person.tempAttributes = {};
      people.set(id,normalize(person));
    }
    return {settlement,people,version};
  }

  // Keep references used by the open card and drag handlers across a background
  // read. A changed survivor gets new bindings, untouched survivors keep theirs.
  function mergeSnapshot(party,next) {
    const previous=party.settlement;
    if(previous.id!==next.settlement.id) throw Error('聚落已切换');
    const sameRules=['ly','survivalLimit','allFightingArts','allDisorders','allAbilities',
      'allSevereInjuries','allProficiencies','allCursedItems','availableGear',
      'allPhilosophies','philosophyDeck','allKnowledge','knowledgeDeck','forumKnowledge',
      'inspirationalStatueKnowledge','pillars'].every(k=>
        JSON.stringify(previous[k])===JSON.stringify(next.settlement[k]));
    if(sameRules) for(const [id,p] of next.people) {
      const old=party.people.get(id);
      if(!old) continue;
      const unchanged=Object.keys({...p,...old}).every(k=>
        k==='log'||p[k]===old[k]||JSON.stringify(p[k])===JSON.stringify(old[k]));
      if(unchanged) {
        old.log=p.log;
        next.people.set(id,old);
      }
    }
    const members=current=>[...current.people.values()].filter(p=>p.departing&&!p.dead)
      .map(p=>[p.id,p.name,p.departingColor,p.survivalActions]);
    const roster=JSON.stringify(members(party))!==JSON.stringify(members(next));
    const rounds=roster || JSON.stringify(previous.showdownRoundTracking)!==JSON.stringify(next.settlement.showdownRoundTracking);
    Object.assign(party,next);
    return {snapshot:true,roster,rounds};
  }

  // The local party has its own save slot. A LAN snapshot is never auto-imported.
  const localKey='kdm-hunt-survivors-v1';
  const roundKey='kdm-hunt-local-round-v1';
  function loadLocal(storage) {
    const raw=storage.getItem(localKey);
    const survivors=raw===null?[]:JSON.parse(raw);
    if (!Array.isArray(survivors) || !survivors.every(p=>record(p) && validId(p.id))) {
      throw Error('本机名单格式不正确');
    }
    const settlement={id:'local'};
    try {settlement.showdownRoundTracking=JSON.parse(storage.getItem(roundKey));}
    catch { /* A damaged round counter should not hide the roster. */ }
    return roster({settlement,survivors});
  }
  function saveLocal(storage,party) {
    if (party.settlement.id!=='local' || party.version) throw Error('联机名单不能写入本机');
    storage.setItem(localKey, JSON.stringify([...party.people.values()]));
  }
  function log(person,text) {
    person.log=[...(person.log||[]).slice(-29),{t:Date.now(),text}];
  }
  function saveProfile(party,id,profile) {
    const previous=party.people.get(id);
    if (!profile.name.trim()) throw Error('请填写姓名');
    const initial=previous || {id,survival:1,insanity:{value:0,light:false},
      armor:Object.fromEntries(Object.keys(parts).map(k=>[k,{value:0}])),
      tempAttributes:{},bleeding:0,courage:0,understanding:0,
      lumi:0,systemicPressure:0,tempSystemicPressure:0,torment:0,tempTorment:0,
      knowledge:{},philosophy:{}};
    const {condition,...info}=profile;
    const person={...initial,...info,id,name:profile.name.trim(),departing:condition==='departing',
      unavailable:condition==='unavailable',retired:condition==='retired',dead:condition==='dead'};
    log(person,!previous?'建立档案':person.dead&&!previous.dead?'标记死亡':!person.dead&&previous.dead?'恢复在世':'更新档案');
    party.people.set(id,normalize(person));
    return person;
  }

  // A complex or unknown change needs a fresh snapshot, rather than guessing
  // the side effects of the host's rules (e.g. creating or returning survivors).
  function arcModule() {
    return root.KDMSurvivorArc || (() => {
      if (typeof require!=='function') return null;
      try {return require('./survivor-arc.js');} catch {return null;}
    })();
  }
  function arcConfig(id, settlement) {
    return settlement?.customArc?.philosophies?.[id] || arcModule()?.philosophies?.[id] || null;
  }
  function arcHasLevels(id, settlement) {
    const custom=settlement?.customArc?.knowledges?.[id]||settlement?.customArc?.knowledge?.[id];
    if (custom) return !!custom.levels;
    const mod=arcModule();
    if (typeof mod?.hasLevels==='function') return mod.hasLevels(id, settlement);
    const deckEntry=settlement?.knowledgeDeck?.[id];
    return typeof deckEntry==='boolean' ? false : true;
  }
  function syncNeurosis(p, oldId, nextId) {
    if (!Array.isArray(p.abilities)) p.abilities=[];
    if (oldId && oldId!==nextId) {
      const idx=p.abilities.findIndex(x=>entryId(x)===oldId);
      if (idx>=0) p.abilities.splice(idx,1);
      if (record(p.knowledge)) delete p.knowledge[oldId];
    }
    if (nextId && !p.abilities.some(x=>entryId(x)===nextId)) p.abilities.push(nextId);
  }
  function writeKnowledgeEntry(p, settlement, id, levelArg) {
    p.knowledge=record(p.knowledge)?{...p.knowledge}:{};
    if (levelArg===true || !arcHasLevels(id, settlement)) {
      p.knowledge[id]=true;
      return;
    }
    const deckLevel=settlement?.knowledgeDeck?.[id];
    const level=Number.isInteger(levelArg)&&levelArg>0 ? levelArg :
      (Number.isInteger(deckLevel)&&deckLevel>0 ? deckLevel : 1);
    p.knowledge[id]={level,rank:0};
  }
  function apply(party, {reducer,action,args}) {
    if (!Array.isArray(args)) return 'reload';
    const [sid,id,v,extra] = args;
    if (!validId(sid) || String(sid)!==String(party.settlement.id)) return 'ignore';
    if (reducer==='settlementReducer') {
      if (action==='changeName' && typeof id==='string') party.settlement.name=id;
      else if (action==='setSettlementShowdownRoundTracking') party.settlement.showdownRoundTracking=id;
      else if (/^(endYear|unendYear|increaseSurvivalLimit|decreaseSurvivalLimit|setSettlementDeparting|setSettlementArrived|setCurrentShowdown)$/.test(action)) return 'reload';
      else return 'ignore';
      return 'changed';
    }
    if (reducer!=='survivorReducer' || typeof action!=='string') return 'ignore';
    const p=party.people.get(String(id));
    if (!p) return 'reload';
    if (has(fields,action) && Number.isFinite(v)) {
      if (action==='setInsanity') p.insanity.value=v;
      else if (action==='setLumi') p.lumi=Math.max(0,v);
      else p[fields[action]]=v;
    } else if (has(switches,action)) {
      const obj=action==='toggleBrainInjury'?p.insanity:p, key=switches[action];
      obj[key]=!obj[key];
    } else if (has(flags,action) && typeof v==='boolean') p[flags[action]]=v;
    else if (action==='toggleDeparting') p.departing=!p.departing;
    else if (action==='setSurvivorSurvivalLimit') p.survivalLimit=v;
    else if (action==='setBleedingLimit') p.bleedingLimit=v;
    else if (['increaseAllArmor','decreaseAllArmor','resetArmor'].includes(action)) {
      for (const part of Object.keys(parts)) {
        const armor=p.armor[part];
        armor.value=action==='resetArmor'?0:Math.max(0,(armor.value||0)+(action==='increaseAllArmor'?1:-1));
      }
    }
    else if (action==='setSurvivalAction' && has(p.survivalActions,v) && typeof extra==='boolean') p.survivalActions[v]=extra;
    else if (action==='editNote' && typeof v==='string') p.notes=v;
    else if (action==='setPhilosophy' && typeof v==='string') {
      const config=arcConfig(v,party.settlement)||{}, previous=record(p.philosophy)?p.philosophy:{};
      const philosophy={...previous,name:v,rank:1};
      if (config.neurosis) philosophy.neurosis=config.neurosis;
      else delete philosophy.neurosis;
      const tenet=typeof extra==='string' && extra ? extra : (config.tenet || '');
      if (tenet) philosophy.tenet=tenet;
      else delete philosophy.tenet;
      delete philosophy.divergent;
      p.knowledge=record(p.knowledge)?{...p.knowledge}:{};
      if (previous.tenet) delete p.knowledge[previous.tenet];
      syncNeurosis(p, previous.neurosis, philosophy.neurosis);
      if (philosophy.tenet) {
        writeKnowledgeEntry(p, party.settlement, philosophy.tenet, null);
        if (!record(party.settlement.knowledgeDeck)) party.settlement.knowledgeDeck={};
        if (!party.settlement.knowledgeDeck[philosophy.tenet])
          party.settlement.knowledgeDeck[philosophy.tenet]=p.knowledge[philosophy.tenet]===true?true:p.knowledge[philosophy.tenet].level;
      }
      p.philosophy=philosophy;
    }
    else if (action==='setPhilosophyRank' && Number.isFinite(v)) {
      if (!record(p.philosophy)) p.philosophy={};
      if (Number(p.philosophy.rank||0)<v) p.hasPondered=true;
      p.philosophy.rank=v;
    }
    else if (action==='setPhilosophyDivergent' && typeof v==='boolean') {
      if (!record(p.philosophy)) p.philosophy={};
      if (v) p.philosophy.divergent=true;
      else delete p.philosophy.divergent;
    }
    else if (action==='clearPhilosophy') {
      const previous=record(p.philosophy)?p.philosophy:{};
      p.knowledge=record(p.knowledge)?{...p.knowledge}:{};
      if (previous.tenet) delete p.knowledge[previous.tenet];
      syncNeurosis(p, previous.neurosis, null);
      p.philosophy={};
    }
    else if (action==='setTenet' && typeof v==='string' && v) {
      const previous=record(p.philosophy)?p.philosophy:{};
      p.knowledge=record(p.knowledge)?{...p.knowledge}:{};
      if (previous.tenet && previous.tenet!==v) delete p.knowledge[previous.tenet];
      p.philosophy={...previous,tenet:v};
      writeKnowledgeEntry(p, party.settlement, v, extra);
    }
    else if (action==='addKnowledge' && typeof v==='string' && v) {
      writeKnowledgeEntry(p, party.settlement, v, extra);
      if (!record(party.settlement.knowledgeDeck)) party.settlement.knowledgeDeck={};
      if (!party.settlement.knowledgeDeck[v])
        party.settlement.knowledgeDeck[v]=p.knowledge[v]===true?true:p.knowledge[v].level;
    }
    else if (action==='removeKnowledge' && typeof v==='string' && v) {
      if (record(p.knowledge)) {
        p.knowledge={...p.knowledge};
        delete p.knowledge[v];
      }
    }
    else if (action==='setKnowledgeRank' && typeof v==='string' && v && Number.isFinite(extra)) {
      p.knowledge=record(p.knowledge)?{...p.knowledge}:{};
      const entry=record(p.knowledge[v])?p.knowledge[v]:{level:1,rank:0};
      p.knowledge[v]={...entry,rank:Math.max(0,extra)};
    }
    else if (action==='setKnowledgeLevel' && typeof v==='string' && v && Number.isFinite(extra)) {
      p.knowledge=record(p.knowledge)?{...p.knowledge}:{};
      const level=Math.max(1,extra);
      p.knowledge[v]={level,rank:0};
      if (!record(party.settlement.knowledgeDeck)) party.settlement.knowledgeDeck={};
      if (Number(party.settlement.knowledgeDeck[v]||0)<level)
        party.settlement.knowledgeDeck[v]=level;
    }
    else if (action==='setAffinity' && ['red','blue','green'].includes(v)) p.affinities[v]=extra;
    else if (action==='changeWeaponProf') p.weaponProficiency.weapon=v;
    else if (action==='setWeaponProficiencyEarned') p.weaponProficiency.earned=v;
    else if (action==='increaseWeaponProf'||action==='decreaseWeaponProf') {
      p.weaponProficiency.rank=Math.min(8,Math.max(0,p.weaponProficiency.rank+(action==='increaseWeaponProf'?1:-1)));
    } else if (action==='setLoadoutGear' && [0,1,2].includes(v) && [0,1,2].includes(extra)) {
      p.loadout.gear[v][extra]=args[4]??null;
    }
    else if (action==='changeName' && typeof v==='string') p.name=v;
    else if (action==='changeGender' && typeof v==='string') p.gender=v;
    else if (action==='setArmor' && has(parts,v) && Number.isFinite(extra)) p.armor[v].value=extra;
    else if (action==='toggleWound' && has(parts,v) && ['light','heavy'].includes(extra)) p.armor[v][extra]=!p.armor[v][extra];
    else if ((action==='setStat'||action==='setTempStat') && has(stats,v) && Number.isFinite(extra)) {
      p[action==='setStat'?'attributes':'tempAttributes'][v]=extra;
    } else if (action==='setDepartingColor') p.departingColor=v;
    else {
      const add=action.startsWith('add');
      const key=Object.keys(lists).find(k=>(add?'add':'remove')+lists[k]===action);
      if (!key || typeof v!=='string') return 'reload';
      const entry=key==='cursedItems'?{location:v,item:extra}:v;
      const index=p[key].findIndex(x=>entryId(x)===entryId(entry));
      if (add) p[key].push(entry);
      else if (index>=0) p[key].splice(index,1);
      else return 'reload';
      if (key==='oncePerLifetime' && has(effects,v)) {
        const [stat,delta]=effects[v];
        const obj=stat==='weapon'?p.weaponProficiency:stat==='understanding'?p:p.attributes;
        const field=stat==='weapon'?'rank':stat;
        obj[field]=(obj[field]||0)+(add?delta:-delta);
      }
    }
    return 'changed';
  }

  const post=(path,payload,signal)=>fetch('/api/scribe/'+path,{
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload), signal
  });

  // The session token belongs to one socket. Late callbacks from a previous
  // host cannot update the new party, and edits are never queued across hosts.
  function connect(host,onPacket) {
    const cap=root.Capacitor, android=cap?.isNativePlatform?.();
    const plugin=android && (cap.Plugins?.ScribeClient || cap.registerPlugin?.('ScribeClient'));
    const abort=new AbortController();
    let token=String(Date.now())+'-'+Math.random(), listener, stopped=false;
    function deliver(packet) {
      if (stopped) return;
      if (packet.kind==='snapshot') token=packet.token;
      onPacket(packet);
    }
    async function open() {
      if (android) {
        listener=await plugin.addListener('packet',p=>{if(p.token===token)deliver(p);});
        if (stopped) return listener.remove();
        await plugin.start({host,token});
        if (stopped) {
          plugin.stop({token}).catch(()=>{});
          listener.remove();
        }
        return;
      }
      const res=await post('stream',{host},abort.signal);
      if (!res.ok || !res.body) return deliver({kind:'unsupported'});
      const reader=res.body.getReader(), decoder=new TextDecoder();
      let buf='';
      while (!stopped) {
        const {done,value}=await reader.read();
        if (done) break;
        buf+=decoder.decode(value,{stream:true});
        let end;
        while ((end=buf.indexOf('\n'))!==-1) {
          const line=buf.slice(0,end);
          buf=buf.slice(end+1);
          if (line) deliver(JSON.parse(line));
        }
      }
      deliver({kind:'offline'});
    }
    open().catch(()=>deliver({kind:android?'unsupported':'offline'}));
    return {
      async edit(data) {
        if (stopped) throw Error('连接已关闭');
        if (android) return plugin.edit({...data,token});
        const res=await post('edit',{...data,token},abort.signal);
        if (!res.ok) throw Object.assign(Error('HTTP '+res.status),{status:res.status});
      },
      close() {
        stopped=true;
        abort.abort();
        if (android && listener) {
          plugin.stop({token}).catch(()=>{});
          listener.remove();
        }
      }
    };
  }
  // Desktop bridge revision expected by this page (scribe_client.BRIDGE).
  const BRIDGE=2;
  const api={BRIDGE,parts,stats,statValues,fields,lists,entryId,departingColor,validHost,recentHosts,saveHost,roster,mergeSnapshot,apply,connect,loadLocal,saveLocal,saveProfile,log,roundKey};
  if (typeof module==='object') module.exports=api;
  else root.KDMScribe=api;
})(globalThis);
