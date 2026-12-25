(function () {
  'use strict';
  const core=window.KDMScribe, $=id=>document.getElementById(id);
  const arc=window.KDMSurvivorArc;
  const panel=$('scribe'), input=$('scHost'), rows=$('scRows');
  const filters=$('scFilters'), notice=$('scNotice');
  const four=$('scFour'), layoutKey='kdm-hunt-survivor-layout';
  try { four.setAttribute('aria-pressed',String(localStorage.getItem(layoutKey)!=='wide')); }
  catch { /* The layout also works without storage. */ }
  const profile=$('scProfile'), form=$('scProfileForm'), inputs=form.elements;
  const traits={fightingArts:'战斗技艺',disorders:'失调',abilities:'能力与损伤',severeInjuries:'严重损伤'};
  let local=true, localParty, localError='', profileId;
  const names={setSurvival:'生存点',setInsanity:'疯狂值',setBleeding:'流血',setCourage:'勇气',setUnderstanding:'认知',setXp:'狩猎经验',
    setLumi:'灵光',setSystemicPressure:'压力',setTempSystemicPressure:'临时压力',
    setTorment:'折磨',setTempTorment:'临时折磨',setPhilosophyRank:'哲学等级'};
  let party, connection, host, live=false, filter='out', retries=0, seq=0;
  let pending, retryTimer, reloadTimer, lastUpdate, source;
  let readingStock, readingPhase, checking=false;
  // Why the last edit was rolled back, and whether the desktop bridge is stale.
  let writeIssue='', staleBridge='';
  const currentIssue=()=>staleBridge||writeIssue;
  function showIssue() {
    const msg=currentIssue(), status=$('scDetailStatus');
    if(!msg) {
      delete status.dataset.warn;
      if($('scDetail').open && !local && status.textContent!=='死亡档案')
        status.textContent=live?'Scribe · 联机修改直接写回主机':$('scStatus').textContent;
      return;
    }
    notice.textContent=msg;
    if($('scDetail').open) { status.textContent=msg; status.dataset.warn=''; }
    if(!panel.open) phaseNotice(msg);
  }
  const text=v=>typeof v==='string'||typeof v==='number'?String(v):'';
  const num=v=>Number.isFinite(v)?v:0;
  const name=p=>text(p.name).trim() || '未命名';
  const node=(tag,cls,label)=>{
    const n=document.createElement(tag);
    if (cls) n.className=cls;
    if (label!=null) n.textContent=label;
    return n;
  };
  function button(label,title,fn,disabled=false) {
    const b=node('button','',label);
    b.type='button';
    b.title=title;
    b.setAttribute('aria-label',title);
    b.disabled=disabled || !(local||live);
    b.onclick=fn;
    return b;
  }
  // Repaint only the bound values. Keep card elements, scroll positions,
  // loaded images, event handlers and the focused editor in the document.
  const bindings=new WeakMap(), owners=new WeakMap();
  function bind(el,update) {
    el.dataset.scBind='';
    bindings.set(el,update);
    update();
  }
  function updateValues(root) {
    for(const el of root.querySelectorAll('[data-sc-bind]')) bindings.get(el)();
  }
  function syncCards(target,people,update,make) {
    const previous=new Map([...target.children].map(el=>[el.dataset.person,el]));
    const top=target.scrollTop,left=target.scrollLeft;
    for(const [index,p] of people.entries()) {
      const old=previous.get(p.id);
      let card=old;
      const affected=update?.id===p.id;
      const section=affected && update.section && old?.dataset.tab==='main' &&
        old.querySelector('.team-list[data-key="'+update.section+'"]');
      if(!update || owners.get(old)!==p || affected&&!section) {
        card=make(p,old);
        card.dataset.person=p.id;
        owners.set(card,p);
        if(old) {
          const scroll=old.scrollTop;
          old.replaceWith(card);
          card.scrollTop=scroll;
        }
      } else if(section) {
        section.replaceWith(detail.collection(p,update.section,true));
      }
      const at=target.children[index];
      if(at!==card) target.insertBefore(card,at||null);
    }
    while(target.childElementCount>people.length) target.lastElementChild.remove();
    if(target.scrollTop!==top) target.scrollTop=top;
    if(target.scrollLeft!==left) target.scrollLeft=left;
  }
  const inlineActions=new Set([...Object.keys(core.fields),'setArmor','setStat','setTempStat','setAffinity',
    'increaseAllArmor','decreaseAllArmor','resetArmor','toggleWound','toggleBrainInjury','toggleReroll',
    'toggleCanSpendSurvival','setCanGainSurvival','setCanGainInsanity','setSurvivalAction',
    'setWeaponProficiencyEarned','editNote',
    'setPhilosophyRank','setPhilosophyDivergent','setKnowledgeRank']);
  function isTenetKnowledge(id,knowledgeId) {
    const person=party?.people.get(String(id));
    return !!person && !!knowledgeId && arc?.tenetState(person,local?null:party?.settlement)?.id===knowledgeId;
  }
  function changes({action,args,reducer}) {
    if(reducer==='settlementReducer') return {rounds:action==='setSettlementShowdownRoundTracking',title:action==='changeName'};
    const section=Object.keys(traits).find(k=>action==='add'+core.lists[k]||action==='remove'+core.lists[k])
      || (['addKnowledge','removeKnowledge'].includes(action)
        || (action==='setKnowledgeLevel' && !isTenetKnowledge(args[1],args[2])) ? 'knowledge' : undefined);
    return {id:String(args[1]),section,inline:inlineActions.has(action),roster:['toggleDeparting','changeName'].includes(action),
      rounds:['toggleDeparting','setSurvivalAction','setDepartingColor','changeName'].includes(action)};
  }

  const recent=$('scRecent'), forgetHost=$('scForgetHost');
  const resumeKey='kdm-scribe-active-host-v1';
  function rememberConnection(address) {
    try {
      if(address) localStorage.setItem(resumeKey,address);
      else localStorage.removeItem(resumeKey);
    } catch { /* The current connection can still be used. */ }
  }
  function resumeConnection() {
    let address;
    try { address=localStorage.getItem(resumeKey); } catch {}
    if(!address || !savedHosts.includes(address) || !core.validHost(address)) return false;
    local=false;
    input.value=host=address;
    retries=0;
    start();
    return true;
  }
  let savedHosts=[];
  function addressControls() {
    recent.hidden=!!host || !savedHosts.length;
    forgetHost.hidden=!!host || !savedHosts.includes(input.value.trim());
  }
  function loadHosts() {
    try {savedHosts=core.recentHosts(localStorage);} catch {savedHosts=[];}
    recent.replaceChildren(new Option('最近主机',''),...savedHosts.map(ip=>new Option(ip,ip)));
    input.value=savedHosts[0]||'';
    addressControls();
  }
  input.oninput=addressControls;
  recent.onchange=()=>{
    if(!recent.value) return;
    input.value=recent.value;
    recent.value='';
    addressControls();
    $('scConnect').focus();
  };
  forgetHost.onclick=()=>{
    if(host) return;
    if(input.value.trim()===source || input.value.trim()===savedHosts[0]) rememberConnection(null);
    try {core.saveHost(localStorage,input.value.trim(),true);}
    catch {notice.textContent='本机存储不可用，无法删除地址。';return;}
    loadHosts();
    notice.textContent='已忘记该主机地址。';
  };
  function rememberHost() {
    rememberConnection(host);
    if(savedHosts[0]===host) return;
    try {
      core.saveHost(localStorage,host);
      loadHosts();
    } catch {notice.textContent='已连接，本机存储不可用，未记住主机地址。';}
  }
  loadHosts();
  function controlState(status,update) {
    addressControls();
    $('scStatus').textContent=status;
    panel.classList.toggle('sc-local',local);
    $('scMode').hidden=!!host;
    $('scMode').textContent=local?'Scribe 联机':'本机名单';
    $('scForm').hidden=local;
    $('scAdd').hidden=!local;
    panel.classList.toggle('sc-live',live);
    $('scribeOpen').classList.toggle('sc-live',live);
    $('scStop').hidden=!host;
    $('scForget').hidden=!!host || !party;
    $('scHow').hidden=local||!!party;
    input.disabled=!!host;
    $('scConnect').textContent=live?'刷新':host?'连接中…':party?'重新连接':'连接';
    filters.hidden=rows.hidden=$('scFoot').hidden=!party;
    $('scTitle').textContent=!local && party ? (text(party.settlement.name)||'未命名聚落')+
      (party.settlement.ly!=null?' · 灯年 '+text(party.settlement.ly):'') : '管理幸存者';
    $('scFoot').textContent=local||live?'点数字原位加减，点属性分别调整临时值和永久值。'+
      (local?'点姓名编辑档案。':'关闭面板后保持连接。'):'当前名单只读。';
    if (!party) rows.replaceChildren();
    render(update);
    busyState(true);
  }
  function busyState(changed=false) {
    $('scConnect').disabled=!!host&&!live;
    $('scConnect').setAttribute('aria-disabled',String(!!pending||checking||!!host&&!live));
    window.dispatchEvent(new Event(changed?'scribe-state':'scribe-busy'));
  }
  function updated(update) {
    lastUpdate=new Date().toLocaleTimeString('zh-CN',{hour12:false});
    const status='已连接 '+source+' · Scribe '+party.version+' · '+lastUpdate;
    if(!update || update.snapshot || update.title) return controlState(status,update);
    if ($('scStatus').textContent!==status) $('scStatus').textContent=status;
    const dockStatus=teamStatus();
    if ($('scDockStatus').textContent!==dockStatus) $('scDockStatus').textContent=dockStatus;
    if(!update.confirmed) render(update);
  }
  function release() {
    readingStock?.reject(Error('库存读取中断，请重新连接 Scribe。'));
    readingStock=null;
    clearTimeout(readingPhase?.timeout);
    readingPhase?.reject(Error('读取中断，请重新连接 Scribe。'));
    readingPhase=null;
    clearTimeout(retryTimer);
    clearTimeout(reloadTimer);
    reloadTimer=null;
    checking=false;
    if (pending || queue.length) {
      if (pending) clearTimeout(pending.timeout);
      cancelWrites();
      pending?.reject?.(Error(pending.phase?'回执中断，请在主机核对加成。':'入库回执中断，请先核对 Scribe 库存。'));
      pending=null;
      notice.textContent='上次修改未确认，请核对主机数据。';
    }
    valueControls.close();
    detail.cancelEdit();
    live=false;
    connection?.close();
    connection=null;
  }
  function stop(msg) {
    window.KDMScribePhases.sync(null,null);
    writeIssue=''; staleBridge='';
    notice.textContent='';
    release();
    host='';
    controlState(msg+(party?' · 保留 '+lastUpdate+' 的名单，只读':''));
  }
  function offline() {
    notice.textContent='';
    release();
    if (!host) return;
    if (retries>=3) return stop('无法连接，请检查主机地址和 Wi-Fi');
    const delay=[2,4,8][retries++];
    controlState('连接中断，'+delay+' 秒后重连'+(party?' · 名单暂时只读':''));
    retryTimer=setTimeout(start,delay*1000);
  }
  function start() {
    release();
    controlState('正在读取 '+host+' 的聚落…');
    connection=core.connect(host,receive);
  }
  // Some Scribe reducers change other fields too. Check them after a quiet
  // interval without clearing the last confirmed view or toggling read-only CSS.
  function readQuietly() {
    clearTimeout(reloadTimer);
    reloadTimer=null;
    checking=true;
    busyState();
    connection.close();
    connection=core.connect(host,receive);
  }
  function reloadSoon() {
    clearTimeout(reloadTimer);
    reloadTimer=setTimeout(()=>{
      reloadTimer=null;
      if (pending||valueControls.typing||$('scPicker').open||$('scText').open||$('scRuleCard').open) reloadSoon();
      else if(live&&!checking) readQuietly();
    },1100);
  }
  function receive(packet) {
    switch (packet.kind) {
      case 'closed': return stop('主机已停止共享');
      case 'invalid': return stop('无法识别 Scribe 数据，请核对版本');
      case 'unsupported': return stop('请用 start.bat 启动电脑版，或安装支持 Scribe 的新版 APK');
      case 'offline': return offline();
      case 'snapshot': {
        let next;
        try { next=core.roster(packet); }
        catch { return stop('幸存者数据格式不正确'); }
        const same=source===host && party?.settlement.id===next.settlement.id;
        const quiet=live&&same;
        if (!same) {
          detail.close();
          queue.length=0;
          filter=[...next.people.values()].some(p=>p.departing && !p.dead)?'out':'alive';
          $('scFind').value='';
          rows.scrollLeft=rows.scrollTop=0;
        }
        const snapshot=quiet?core.mergeSnapshot(party,next):null;
        if (!quiet) party=next;
        // Prune queued edits targeting survivors that died or were deleted on host.
        for (let i=queue.length-1; i>=0; i--) {
          const target=party.people.get(String(queue[i].payload.id));
          if (!target || target.dead) queue.splice(i,1);
        }
        for (const edit of queue) {
          if (!edit.key) break;
          const target=party.people.get(String(edit.payload.id));
          if (target) {
            const {action,args}=edit.change;
            edit.undo={...edit.change,args:[...args.slice(0,-1),num(previousValue(target,action,edit.payload.values[0]))]};
            edit.applied=true;
            core.apply(party,edit.change);
          }
        }
        checking=false;
        live=true;
        source=host;
        retries=0;
        staleBridge=!window.Capacitor?.isNativePlatform?.() && packet.bridge!==core.BRIDGE
          ? '检测到旧版后台仍在运行：弧光等新修改会被拒绝并跳回。请关闭所有旧的 KDM Hunt 黑色命令行窗口，再重新运行 start.bat。' : '';
        const hadAsyncReader=!!(readingStock || readingPhase);
        readingStock?.resolve(party.settlement);
        readingStock=null;
        clearTimeout(readingPhase?.timeout);
        readingPhase?.resolve(party);
        readingPhase=null;
        notice.textContent=currentIssue()||'双向同步中 · 修改会直接发送到 Scribe';
        rememberHost();
        window.KDMScribePhases.sync(host,party.settlement);
        updated(snapshot);
        showIssue();
        if (hadAsyncReader) queueMicrotask(flushQueue);
        else flushQueue();
        return;
      }
      case 'ack': {
        if (!pending || packet.packetNumber!==pending.number) return;
        clearTimeout(pending.timeout);
        if (pending.inventory || pending.phase) {
          pending.resolve();
          pending=null;
          queueMicrotask(flushQueue);
          return busyState();
        }
        const {change,conflict,applied}=pending;
        if (conflict || !applied && core.apply(party,change)==='reload') {
          start();
          notice.textContent='角色同时被修改，正在核对主机数据…';
          return;
        }
        pending=null;
        if (writeIssue) {
          writeIssue='';
          if(!staleBridge) notice.textContent='双向同步中 · 修改会直接发送到 Scribe';
          showIssue();
        }
        if (needsSnapshot(change.action)) reloadSoon();
        flushQueue();
        return updated(applied?{confirmed:true}:changes(change));
      }
      case 'action': {
        if (!live) return;
        const key=slot(packet);
        if(key && key===pending?.key && String(packet.args[0])===String(party.settlement.id)
            && packet.args.at(-1)===pending.change.args.at(-1)) return;
        const result=core.apply(party,packet);
        if (result==='ignore') return;
        if (result==='reload') return reloadSoon();
        if (needsSnapshot(packet.action)) reloadSoon();
        if (pending?.change && (key ? (key===pending.key || queue.some(e=>e.key===key)) :
            packet.reducer===pending.change.reducer && packet.action===pending.change.action
            && (packet.reducer==='settlementReducer'||String(packet.args[1])===pending.change.args[1]))) pending.conflict=true;
        updated(changes(packet));
      }
    }
  }
  let phaseTimer;
  function phaseNotice(message,retry) {
    clearTimeout(phaseTimer);
    const box=$('scPhaseNotice');
    box.hidden=false;
    box.replaceChildren(node('span','',message));
    if(retry) {
      const check=node('button','','重新核对');
      check.onclick=retry;
      box.append(check);
    } else phaseTimer=setTimeout(()=>{box.hidden=true;},4200);
    const close=node('button','','×');
    close.setAttribute('aria-label','关闭提示');
    close.onclick=()=>{box.hidden=true;};
    box.append(close);
  }
  window.KDMScribePhase=window.KDMScribePhases.mount({
    session:()=>!local && source && party ? {host:source,id:party.settlement.id,ly:party.settlement.ly,live:live&&source===host} : null,
    notify:phaseNotice,
    async read(guard) {
      // Let a burst of numeric edits finish before replacing the LAN socket.
      guard();
      const until=Date.now()+10000;
      while(checking||pending) {
        if(Date.now()>until) throw Error('仍在等待上一项修改，请稍后重试。');
        await new Promise(resolve=>setTimeout(resolve,50));
        guard();
      }
      return new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>{if(readingPhase) offline();},12000);
        readingPhase={resolve,reject,timeout};
        readQuietly();
      });
    },
    write(action,values) {
      if (local || !live || !connection || checking || pending)
        return Promise.reject(Error('请核对 Scribe 连接状态。'));
      return new Promise((resolve,reject)=>{
        const number=++seq;
        const failed=()=>{if(pending?.number===number) start();};
        pending={number,phase:true,resolve,reject,timeout:setTimeout(failed,6000)};
        busyState();
        connection.edit({kind:'phase',action,values,packetNumber:number}).catch(failed);
      });
    }
  });
  // Reuse the survivor connection. An ACK confirms delivery, so read the
  // host's actual counts again after the last increment.
  function requireStock(id) {
    if (local || !live || checking || pending || party.settlement.id!==id) throw Error('连接或聚落已改变，入库已停止。');
  }
  window.KDMScribeStock={
    state:()=>({settlement:live?party.settlement:null, busy:checking || !!pending || !!host && !live}),
    open() {
      $('scribeOpen').click();
      if (local) $('scMode').click();
    },
    async refresh(id) {
      requireStock(id);
      start();
      const settlement=await new Promise((resolve,reject)=>{ readingStock={resolve,reject}; });
      requireStock(id);
      return settlement;
    },
    write(id,action,values) {
      return new Promise((resolve,reject)=>{
        requireStock(id);
        const number=++seq;
        const failed=()=>{ if (pending?.number===number) start(); };
        pending={number,inventory:true,resolve,reject,timeout:setTimeout(failed,6000)};
        busyState();
        connection.edit({kind:'inventory',action,values,packetNumber:number}).catch(failed);
      });
    }
  };

  const needsSnapshot=action=>/^(add|remove|changeWeapon|increaseWeapon|decreaseWeapon|toggleRetired|toggleDeparting|setXp|setCourage|setUnderstanding|setLoadout|resetArmor|setHasReroll|setSurvivorSurvivalLimit|setBleedingLimit)/.test(action)
    || action==='setPhilosophy' || action==='clearPhilosophy' || action==='setTenet'
    || action==='setKnowledgeLevel';
  // Single FIFO queue preserves strict ordering across numeric and non-numeric
  // edits while still coalescing consecutive numeric edits on the same slot.
  const queue=[];
  function findCoalescable(key) {
    for (let i=queue.length-1; i>=0; i--) {
      if (!queue[i].key) return -1;
      if (queue[i].key===key) return i;
    }
    return -1;
  }
  function flushQueue() {
    if (pending || checking || !live || readingStock || readingPhase) return;
    if (queue.length) {
      transmit(queue.shift());
      return;
    }
    if (notice.textContent.startsWith('等待主机确认'))
      notice.textContent='双向同步中 · 修改会直接发送到 Scribe';
    busyState();
  }
  function slot(change) {
    if(change.reducer!=='survivorReducer'||!Array.isArray(change.args)) return null;
    const [,id,key]=change.args;
    if(Object.hasOwn(core.fields,change.action) || change.action==='setPhilosophyRank')
      return JSON.stringify([String(id),change.action]);
    if(['setArmor','setStat','setTempStat','setAffinity','setKnowledgeRank'].includes(change.action))
      return JSON.stringify([String(id),change.action,key]);
    return null;
  }
  function previousValue(p,action,key) {
    if(action==='setArmor') return p.armor[key].value;
    if(action==='setStat') return p.attributes[key];
    if(action==='setTempStat') return p.tempAttributes[key];
    if(action==='setAffinity') return p.affinities[key];
    if(action==='setInsanity') return p.insanity.value;
    if(action==='setPhilosophyRank') return p.philosophy?.rank||1;
    if(action==='setKnowledgeRank') return p.knowledge?.[key]?.rank||0;
    return p[core.fields[action]];
  }
  function cancelWrites() {
    for(const edit of [...queue.slice().reverse(),pending]) {
      if(edit?.undo) core.apply(party,edit.undo);
    }
    queue.length=0;
  }
  function writeNumber(p,change,values,key) {
    const {action,args}=change;
    const prevIdx=findCoalescable(key);
    const undo={...change,args:[...args.slice(0,-1),num(previousValue(p,action,values[0]))]};
    const behindBarrier=queue.some(e=>!e.key);
    const edit={change,key,applied:!behindBarrier,undo:(prevIdx>=0?queue[prevIdx].undo:null)||(!behindBarrier?undo:null),payload:{id:p.id,action,values}};
    if(!behindBarrier) {
      if(core.apply(party,change)!=='changed') return false;
      render(changes(change));
    }
    if(pending||checking||queue.length) {
      if(prevIdx>=0) queue[prevIdx]=edit;
      else queue.push(edit);
    } else transmit(edit);
    return true;
  }
  function send(target,action,values=[]) {
    const p=party?.people.get(String(target?.id));
    if (!(local||live) || !p || p.dead) return false;
    const change={reducer:'survivorReducer',action,args:[party.settlement.id,p.id,...values]};
    if (local) {
      if (core.apply(party,change)==='changed') {
        const [v,n]=values;
        const msg=action==='setPhilosophy'?'哲学 → '+(arc?.label(v)||v):
          action==='clearPhilosophy'?'清除哲学':
          action==='setPhilosophyRank'?'哲学等级 → '+v:
          action==='setPhilosophyDivergent'?'分歧哲学 → '+(v?'开启':'关闭'):
          action==='setTenet'?'信条 → '+(arc?.tenetLabel(v)||v):
          action==='addKnowledge'?'添加知识 · '+(arc?.tenetLabel(v)||v):
          action==='removeKnowledge'?'移除知识 · '+(arc?.tenetLabel(v)||v):
          action==='setKnowledgeRank'?(arc?.tenetLabel(v)||v)+'进度 → '+n:
          action==='setKnowledgeLevel'?(arc?.tenetLabel(v)||v)+'晋升 → '+n+' 级':
          names[action]?names[action]+' → '+v:
          action==='setArmor'?core.parts[v]+'护甲 → '+n:
          action==='setTempStat'||action==='setStat'?core.stats[v]+(action==='setTempStat'?'临时值':'永久值')+' → '+n:
          action==='toggleWound'?core.parts[v]+(n==='heavy'?'重伤':'轻伤')+(p.armor[v][n]?'已标记':'已清除'):
          action==='toggleDeparting'?(p.departing?'加入出征':'离开出征队'):null;
        if (msg) core.log(p,msg);
        persist(changes(change));
      }
      return true;
    }
    const key=slot(change);
    if(key) return writeNumber(p,change,values,key);
    const edit={change,payload:{id:p.id,action,values}};
    if(pending || checking || queue.length) {
      queue.push(edit);
      notice.textContent='等待主机确认上一项修改，已排队发送…';
      return true;
    }
    transmit(edit);
    return true;
  }
  function saveRound(data) {
    if (!party||pending||checking||!(local||live)) return;
    const action='setSettlementShowdownRoundTracking';
    const change={reducer:'settlementReducer',action,args:[party.settlement.id,data]};
    if (local) {
      core.apply(party,change);
      try { localStorage.setItem(core.roundKey,JSON.stringify(data)); }
      catch { alert('本机存储不可用，回合记录只在当前页面内有效。'); }
      render(changes(change));
    } else transmit({change,payload:{kind:'round',action,values:[data]}});
  }
  function transmit(edit) {
    const number=++seq;
    const failed=err=>{
      if (pending?.number!==number) return;
      const actionNames={...names,setKnowledgeRank:'奉行进度',setKnowledgeLevel:'知识等级',
        setPhilosophy:'哲学',clearPhilosophy:'清除哲学',setPhilosophyDivergent:'分歧哲学',
        setTenet:'信条',addKnowledge:'添加知识',removeKnowledge:'移除知识'};
      const what=actionNames[edit.payload.action]||edit.payload.action||'修改';
      writeIssue=err?.status===400 ? '本机后台拒绝了「'+what+'」，已恢复主机数值。后台可能是旧版本：请关闭旧的 KDM Hunt 命令行窗口后重新运行 start.bat。'
        : err ? '「'+what+'」发送失败（'+(err.message||'网络错误')+'），已恢复主机数值。'
        : '主机 5 秒内未确认「'+what+'」，已重新读取主机数据。';
      start();
      showIssue();
    };
    pending={...edit,number,timeout:setTimeout(failed,5000)};
    busyState();
    connection.edit({...edit.payload,packetNumber:number}).catch(failed);
  }
  const valueControls=window.createSurvivorValues({core,node,button,name,send,bind});
  const {numberButton,statButton,trackButton}=valueControls;
  function counter(p,action) {
    const label=names[action];
    const current=()=>num(action==='setInsanity'?p.insanity.value:p[core.fields[action]]);
    const cap=action==='setSurvival'?(p.survivalLimit??party.settlement.survivalLimit):
      action==='setBleeding'?(p.bleedingLimit??5):
      ['setInsanity','setXp','setLumi','setSystemicPressure','setTempSystemicPressure','setTorment','setTempTorment'].includes(action)?999:9;
    const max=Number.isInteger(cap)?Math.max(0,Math.min(999,cap)):999;
    const set=n=>send(p,action,[n]), cell=node('div','sc-counter');
    const caption=detail.referenceButton(p,action,label)||node('span','',label);
    cell.append(caption,numberButton(p,label,current,set,0,max));
    return cell;
  }
  function woundButton(p,part,level) {
    // Scribe stores the single brain injury in insanity.light and uses
    // a separate toggle. Its box follows the single-slot heavy styling.
    const brain=part==='brain';
    const label=brain?'脑伤（重伤）':core.parts[part]+(level==='light'?'轻伤':'重伤');
    const b=button('',name(p)+' · '+label,()=>brain
      ?send(p,'toggleBrainInjury',[]):send(p,'toggleWound',[part,level]),p.dead);
    b.className='sc-check';
    b.dataset.wound=level;
    b.dataset.part=part;
    const mark=node('i','sc-wound-mark');
    mark.setAttribute('aria-hidden','true');
    b.append(mark);
    bind(b,()=>{
      const pressed=!!(brain?p.insanity.light:p.armor[part][level]);
      if(b.getAttribute('aria-pressed')===String(pressed)) return;
      b.setAttribute('aria-pressed',String(pressed));
    });
    return b;
  }
  function card(p) {
    const item=node('article','sc-card');
    team.color(item,p);
    const top=node('div','sc-name');
    const symbol=p.gender==='M'?'♂ ':p.gender==='F'?'♀ ':'';
    const caption=symbol+name(p)+(p.epithet?' · '+text(p.epithet):'');
    if (local) {
      const edit=button(caption,'编辑档案 · '+name(p),()=>openProfile(p));
      edit.className='sc-edit';
      top.append(edit);
    } else top.append(node('strong','',caption));
    top.firstChild.title=caption;
    const status=p.dead?'已死亡':p.departing?'出征中':p.retired?'已退休':p.unavailable?'休整':p.skipNextHunt?'跳过狩猎':'加入出征';
    const depart=button(status,name(p)+' · '+(p.departing?'取消出征':status),
      ()=>send(p,'toggleDeparting',[num(party.settlement.ly)]),
      p.dead || (!p.departing && (p.retired||p.unavailable||p.skipNextHunt)) || (!local && !Number.isInteger(party.settlement.ly)));
    depart.setAttribute('aria-pressed',String(!!p.departing));
    top.append(depart);
    const main=node('div','sc-main');
    for (const key of ['setSurvival','setInsanity','setBleeding','setCourage','setUnderstanding']) main.append(counter(p,key));
    const brain=node('div','sc-brain');
    brain.append('脑伤',woundButton(p,'brain','heavy'));
    main.insertBefore(brain,main.children[3]);
    const attr=node('div','sc-attrs');
    for (const [key,label] of Object.entries(core.stats)) {
      const cell=node('div'), note=node('small');
      bind(note,()=>{
        const value=core.statValues(p,key).formula||'—';
        if(note.textContent!==value) note.textContent=value;
      });
      cell.append(node('span','',label),statButton(p,key,label),note);
      attr.append(cell);
    }
    const armor=armorGrid(p);
    const quick=node('div','sc-quick');
    const view=(label,tab)=>{
      const b=node('button','',label);
      b.type='button';
      b.setAttribute('aria-label',name(p)+' · '+label);
      b.onclick=()=>detail.open(p,tab);
      return b;
    };
    const growth=view('狩猎经验 '+num(p.xp),'growth');
    bind(growth,()=>{
      const xp=String(num(p.xp));
      if(growth.dataset.xp===xp) return;
      growth.dataset.xp=xp;
      growth.textContent='狩猎经验 '+xp;
      growth.setAttribute('aria-label',name(p)+' · 狩猎经验 '+xp);
    });
    quick.append(growth,view('状态','state'),view('装备','gear'),view('档案','notes'));
    const more=node('div','sc-more');
    if (arc && arc.visible(p,party?.settlement,local)) {
      const kb=view('知识','traits'), kHead=node('b','','知识'), kSpan=node('span','');
      kb.replaceChildren(kHead,kSpan);
      bind(kb,()=>{
        const kEntries=arc.knowledgeEntries(p,local?null:party?.settlement)
          .map(e=>e.levelLabel+(e.numRanks?' ('+e.rank+'/'+e.numRanks+')':''));
        const kSummary=kEntries.join('、')||(p.dead?'—':'＋');
        kb.title='知识 · '+kSummary;
        if (kEntries.length>1) kHead.dataset.count=kEntries.length;
        else delete kHead.dataset.count;
        if (kSpan.textContent!==kSummary) kSpan.textContent=kSummary;
      });
      kb.onclick=()=>detail.open(p,'traits','knowledge');
      more.append(kb);
    }
    const hiddenNeuroses=arc&&arc.visible(p,party?.settlement,local)?arc.neurosisIds(p,local?null:party?.settlement):null;
    for (const [key,title] of Object.entries(traits)) {
      const items=key==='abilities'&&hiddenNeuroses?p[key].filter(x=>x?.custom||!hiddenNeuroses.has(core.entryId(x))):p[key];
      const entries=items.map(x=>detail.label(key,x)+(local&&x?.value?' ('+x.value+')':''));
      const b=view(title,'traits');
      const summary=entries.join('、')||(p.dead?'—':'＋');
      b.title=title+' · '+summary;
      const heading=node('b','',title);
      if (entries.length>1) heading.dataset.count=entries.length;
      b.replaceChildren(heading,node('span','',summary));
      b.onclick=()=>detail.open(p,'traits',key);
      more.append(b);
    }
    item.append(top,quick,main);
    const arcBlock=cardArc(p);
    if(arcBlock) item.append(arcBlock);
    item.append(attr,armor,more);
    if (p.dead && p.causeOfDeath) item.append(node('p','sc-cause','死因　'+p.causeOfDeath));
    return item;
  }

  function armorValue(p,key,label) {
    const b=numberButton(p,label+'护甲',()=>num(p.armor[key].value),n=>send(p,'setArmor',[key,n]));
    b.dataset.armor=key;
    return b;
  }
  function cardArc(p) {
    if (!arc || !arc.visible(p,party?.settlement,local)) return null;
    const box=node('div','sc-arc'), grid=node('div','sc-arc-grid');
    const add=(label,control,note)=>{
      const cell=node('div','sc-arc-metric');
      cell.append(node('span','',label),control,note);
      grid.append(cell);
    };
    add('灵光',numberButton(p,'灵光',()=>num(p.lumi),n=>send(p,'setLumi',[n])),node('small','',''));
    const pressure=trackButton(p,'压力','systemicPressure','tempSystemicPressure',
      'setSystemicPressure','setTempSystemicPressure'), pNote=node('small');
    bind(pNote,()=>{const value=num(p.tempSystemicPressure);pNote.textContent=value?'临时 '+value:'';});
    add('压力',pressure,pNote);
    const torment=trackButton(p,'折磨','torment','tempTorment','setTorment','setTempTorment'), tNote=node('small');
    bind(tNote,()=>{const value=num(p.tempTorment);tNote.textContent=value?'临时 '+value:'';});
    add('折磨',torment,tNote);
    box.append(grid);
    const philosophy=detail.philosophyPanel?.(p,true);
    if (philosophy) box.append(philosophy);
    return box;
  }
  function armorGrid(p) {
    const armor=node('div','sc-armor'), legends=node('div','sc-legend');
    for (const label of ['部位','护甲','轻伤','重伤']) legends.append(node('span','',label));
    armor.append(legends);
    for (const [key,label] of Object.entries(core.parts)) {
      const cell=node('div');
      cell.append(node('span','',label),armorValue(p,key,label));
      for (const level of ['light','heavy']) {
        if (key==='head' && level==='light') cell.append(node('span','sc-no-wound','—'));
        else cell.append(woundButton(p,key,level));
      }
      armor.append(cell);
    }
    return armor;
  }
  const detail=window.createSurvivorDetail({core,$,node,button,numberButton,counter,armorGrid,traits,send,name,persist,
    party:()=>party,local:()=>local,active:()=>local||live,issue:()=>local?'':currentIssue(),openProfile,refresh:render,bind,updateValues});
  const team=window.createSurvivorParty({core,$,node,button,counter,woundButton,armorGrid,statButton,trackButton,numberButton,name,traits,detail,send,
    local:()=>local,openProfile,refresh:render,bind,syncCards});
  const rounds=window.KDMRounds.create({$,node,name,team,saveRound});
  const teamStatus=()=>local?$('scStatus').textContent:live?'Scribe · '+(party.settlement.name||'联机')+' · '+lastUpdate:$('scStatus').textContent;
  $('scSplit').onclick=()=>team.setMode($('scDock').hidden,party,teamStatus());
  $('scPin').onclick=()=>{
    team.setMode(true,party,teamStatus());
    panel.close();
  };
  $('scManage').onclick=()=>$('scribeOpen').click();
  function visiblePeople() {
    const query=$('scFind').value.toLowerCase().trim(), sort=$('scSort').value;
    const list=team.ordered(party).filter(p=>(filter==='dead'?p.dead:!p.dead&&(filter==='alive'||p.departing))
      && name(p).toLowerCase().includes(query));
    if (sort==='name') list.sort((a,b)=>name(a).localeCompare(name(b),'zh-CN'));
    else if (sort) {
      const val=p=>num(sort==='insanity'?p.insanity.value:p[sort]);
      list.sort((a,b)=>val(b)-val(a));
    }
    return list;
  }
  function render(update) {
    if (update?.inline) {
      for(const target of [$('scTeam'),rows]) {
        const card=[...target.children].find(el=>el.dataset.person===update.id);
        if(card && owners.get(card)===party.people.get(update.id)) updateValues(card);
      }
      detail.render(update);
      if(panel.open && $('scSort').value) renderCards({...update,id:null});
    } else if(!update || update.id!=null || update.snapshot) {
      team.display(party,teamStatus(),update);
      detail.render(update);
      renderCards(update);
    }
    if(!update || update.rounds) rounds.render(party,local,local||live);
    valueControls.restore();
  }
  function renderCards(update) {
    if (!party||!panel.open) return;
    const all=[...party.people.values()], alive=all.filter(p=>!p.dead), out=alive.filter(p=>p.departing);
    const groups={out,alive,dead:all.filter(p=>p.dead)}, titles={out:'出征',alive:'在世',dead:'死亡'};
    for (const b of filters.querySelectorAll('button[data-filter]')) {
      const k=b.dataset.filter;
      b.textContent=titles[k]+' '+groups[k].length;
      b.setAttribute('aria-pressed',String(filter===k));
    }
    const count=gender=>alive.filter(p=>p.gender===gender).length;
    $('scSummary').textContent='男 '+count('M')+'　女 '+count('F');
    const query=$('scFind').value.toLowerCase().trim();
    const people=visiblePeople();
    const compare=four.getAttribute('aria-pressed')==='true';
    rows.classList.toggle('team-view',compare);
    rows.classList.toggle('sc-roster',!compare&&filter!=='out');
    if (people.length) return compare?team.paint(rows,people,party,update):syncCards(rows,people,update,card);
    rows.replaceChildren(node('p','sc-empty',!all.length && local?'点击「新增幸存者」建立第一张角色卡。':query?'没有找到匹配的幸存者。':
      filter==='out'?'还没有出征队员。切换到「在世」即可选择队员。':'当前名单为空。'));
  }
  function showLocal() {
    if(!local) rememberConnection(null);
    local=true;
    writeIssue=''; staleBridge='';
    if (!localParty) {
      try { localParty=core.loadLocal(localStorage); }
      catch {
        localParty=core.roster({settlement:{id:'local'},survivors:[]});
        localError='无法读取本机名单。为保留原数据，本次更改只在当前页面生效。';
      }
    }
    party=localParty;
    filter=[...party.people.values()].some(p=>p.departing && !p.dead)?'out':'alive';
    notice.textContent=localError;
    controlState('本机名单 · '+(localError?'临时使用':'自动保存'));
  }
  function persist(update) {
    if (!local || party!==localParty) return;
    if (!localError) {
      try {
        core.saveLocal(localStorage,party);
        notice.textContent='';
      } catch {
        notice.textContent='本机存储空间不足或不可用，当前更改尚未保存。';
      }
    }
    const status=notice.textContent?'本机名单 · 未保存':'本机名单 · 已保存';
    if($('scStatus').textContent!==status) {
      $('scStatus').textContent=status;
      $('scDockStatus').textContent=status;
    }
    render(update);
  }
  for (const [key,label] of Object.entries(core.stats)) {
    const wrap=node('label','',label), field=node('input');
    Object.assign(field,{type:'number',name:key,min:'-99',max:'99',required:true});
    wrap.append(field);
    $('scStats').append(wrap);
  }
  function openProfile(p) {
    profileId=p?.id;
    $('scProfileTitle').textContent=p?'编辑幸存者':'新增幸存者';
    $('scDelete').hidden=!p;
    inputs.personName.value=p?.name||'';
    inputs.personName.setCustomValidity('');
    inputs.gender.value=p?.gender??'M';
    inputs.tone.value=p?.tone??'';
    const autoJoin=[...party.people.values()].filter(row=>row.departing).length<4;
    inputs.condition.value=p?(p.dead?'dead':p.retired?'retired':p.unavailable?'unavailable':p.departing?'departing':'home'):
      (autoJoin?'departing':'home');
    inputs.xp.value=num(p?.xp);
    for (const key of Object.keys(core.stats)) inputs[key].value=p?.attributes[key]??(key==='MOV'?5:0);
    for (const key of ['epithet','timeOfDeath','causeOfDeath']) inputs[key].value=p?.[key]??'';
    for (const key of ['father','mother']) {
      inputs[key].replaceChildren(new Option('未记录',''));
      for (const other of party.people.values()) if (other!==p) inputs[key].add(new Option(name(other),other.id));
      inputs[key].value=p?.parents?.[key]??'';
    }
    inputs.notes.value=p?.notes||'';
    $('scTraits').open=false;
    profile.showModal();
    inputs.personName.focus();
  }
  $('scAdd').onclick=()=>openProfile();
  $('scRandomName').onclick=()=>{
    const pick=s=>s[Math.floor(Math.random()*s.length)];
    inputs.personName.value=pick('青夜灰雾晓寒赤雪白林暮星月澄')+pick('羽烬岚弦川舟棘影歌岩灯露峰音风');
    inputs.personName.setCustomValidity('');
  };
  $('scProfileCancel').onclick=()=>profile.close();
  inputs.personName.oninput=()=>inputs.personName.setCustomValidity('');
  form.onsubmit=e=>{
    e.preventDefault();
    if (!local) return;
    const label=inputs.personName.value.trim();
    if (!label) {
      inputs.personName.setCustomValidity('请填写姓名');
      return inputs.personName.reportValidity();
    }
    const info={name:label,gender:inputs.gender.value,condition:inputs.condition.value,
      xp:inputs.xp.valueAsNumber,attributes:{},notes:inputs.notes.value.trim()};
    for (const key of Object.keys(core.stats)) info.attributes[key]=inputs[key].valueAsNumber;
    info.parents={father:inputs.father.value||null,mother:inputs.mother.value||null};
    info.tone=inputs.tone.value===''?null:Number(inputs.tone.value);
    if (info.parents.father && info.parents.father===info.parents.mother) return alert('请为双亲选择不同的幸存者。');
    for (const key of ['epithet','timeOfDeath','causeOfDeath']) info[key]=inputs[key].value.trim();
    const id=profileId??(Date.now()+'-'+Math.random());
    const p=core.saveProfile(party,id,info);
    profile.close();
    $('scFind').value='';
    if (p.dead) filter='dead';
    else if (filter==='dead'||(filter==='out'&&!p.departing)) filter='alive';
    else if (!profileId && p.departing) filter='out';
    persist();
    const index=visiblePeople().indexOf(p);
    const item=rows.children[index];
    if (item) {
      rows.scrollLeft=item.offsetLeft-rows.firstElementChild.offsetLeft;
      const y=item.offsetTop-rows.firstElementChild.offsetTop;
      if (rows.scrollHeight>rows.clientHeight) rows.scrollTop=y;
      else panel.scrollTop=y;
    }
  };
  $('scDelete').onclick=()=>{
    const p=party.people.get(profileId);
    if (!local || !p || !confirm('确定从本机名单删除「'+name(p)+'」的角色档案？此操作无法撤销。')) return;
    party.people.delete(profileId);
    for (const child of party.people.values()) for (const key of ['father','mother']) {
      if (child.parents?.[key]===profileId) child.parents[key]=null;
    }
    for (const child of party.people.values()) for (const key of Object.keys(core.lists)) {
      for (const entry of child[key]) if (entry?.personId===profileId) delete entry.personId;
    }
    profile.close();
    persist();
  };
  $('scMode').onclick=()=>{
    if (host) return;
    $('scFind').value='';
    if (!local) return showLocal();
    local=false;
    party=null;
    source=null;
    notice.textContent='';
    loadHosts();
    controlState('未连接 Scribe');
    if (!input.value) input.focus();
    else $('scConnect').focus();
  };
  $('scribeOpen').onclick=()=>{
    panel.showModal();
    if (local && !party) showLocal();
    else if (party) render();
    else input.focus();
  };
  $('scClose').onclick=()=>panel.close();
  $('scForm').onsubmit=e=>{
    e.preventDefault();
    if (pending || checking || (host && !live)) return;
    if (!core.validHost(input.value.trim())) {
      notice.textContent='请输入局域网 IPv4 地址，例如 192.168.1.20。';
      input.focus();
      return;
    }
    host=input.value.trim();
    notice.textContent='';
    retries=0;
    start();
  };
  $('scStop').onclick=()=>{
    rememberConnection(null);
    notice.textContent='';
    stop('已断开');
  };
  $('scForget').onclick=()=>{
    rememberConnection(null);
    party=source=null;
    loadHosts();
    notice.textContent='';
    stop('未连接 Scribe');
  };
  filters.onclick=e=>{
    if (!e.target.dataset.filter) return;
    filter=e.target.dataset.filter;
    rows.scrollTop=rows.scrollLeft=0;
    render();
  };
  four.onclick=()=>{
    const enabled=four.getAttribute('aria-pressed')!=='true';
    four.setAttribute('aria-pressed',String(enabled));
    try { localStorage.setItem(layoutKey,enabled?'four':'wide'); } catch { /* Session only. */ }
    rows.scrollTop=rows.scrollLeft=0;
    render();
  };
  $('scFind').oninput=()=>{rows.scrollLeft=rows.scrollTop=0;render();};
  $('scSort').onchange=$('scFind').oninput;
  window.addEventListener('pagehide',()=>{if (!local) stop('已断开');});
  window.addEventListener('pageshow',e=>{if(e.persisted&&!local&&!host) resumeConnection();});
  if(!resumeConnection()) showLocal();
})();
