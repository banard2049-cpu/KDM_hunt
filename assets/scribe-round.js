// Round state belongs to the settlement. Random selection only highlights a
// departing survivor on this device, just as in Scribe's RoundTracking view.
(function(root){
  'use strict';
  const actions={dodge:'闪躲',encourage:'鼓舞',surge:'爆发',dash:'冲刺',endure:'忍耐'};
  const fresh=()=>({round:1,monster:{activated:false,knockedDown:false},survivors:{}});
  const record=x=>!!x && typeof x==='object' && !Array.isArray(x);
  const validKey=k=>/^[a-zA-Z][a-zA-Z0-9_]{0,47}$/.test(k);
  function state(party,local=false,reset=false) {
    const raw=reset?null:party.settlement.showdownRoundTracking;
    const data=fresh();
    if (raw!=null) {
      if (!Number.isInteger(raw.round)||raw.round<1||raw.round>9999||!record(raw.monster)||!record(raw.survivors)) return null;
      data.round=raw.round;
      data.monster={activated:!!raw.monster.activated,knockedDown:!!raw.monster.knockedDown};
    }
    // Preserve the host's existing per-round flags, including characters who
    // left the hunt. Local deleted characters need no historical entries.
    const rows=[];
    for(const p of party.people.values()){
      const previous=raw?.survivors?.[p.id];
      if ((!p.departing||p.dead) && (local||!record(previous))) continue;
      const flags=record(previous?.survivalActions)?previous.survivalActions:{};
      const keys=new Set([...Object.keys(p.survivalActions||{}),...Object.keys(flags)]);
      const survivalActions=Object.fromEntries([...keys].filter(validKey).map(k=>[k,!!flags[k]]));
      const down=previous?.knockedDown;
      rows.push([p.id,{activated:!!previous?.activated,knockedDown:Number.isInteger(down)&&down>=1&&down<=data.round?down:false,survivalActions}]);
    }
    data.survivors=Object.fromEntries(rows);
    return data;
  }

  function change(data,op,id=null,key=null) {
    const actor=id==null?data.monster:data.survivors[id];
    if(op==='turn') {
      actor.activated=!actor.activated;
      if(id==null && actor.activated) {
        for(const member of Object.values(data.survivors))
          if(member.knockedDown && member.knockedDown<data.round) member.knockedDown=false;
      }
    } else if (op==='down') {
      actor.knockedDown=id==null?!actor.knockedDown:actor.knockedDown?false:data.round;
    } else if (op==='spend') {
      actor.survivalActions[key]=!actor.survivalActions[key];
    } else if (op==='next') {
      data.round++;
      data.monster={activated:false,knockedDown:false};
      for (const member of Object.values(data.survivors)) {
        member.activated=false;
        for (const action of Object.keys(member.survivalActions)) member.survivalActions[action]=false;
      }
    }
    return data;
  }

  function draw(people,exclude,random=Math.random) {
    const candidates=people.filter(p=>p.departing&&!p.dead&&!exclude.has(p.id));
    return candidates[Math.floor(random()*candidates.length)]||null;
  }

  function create({$,node,name,team,saveRound}) {
    const bars=[$('scDockRound'),$('scRosterRound')], dialog=$('scRoundDetails'), options=$('scRoundOptions');
    const excluded=new Set();
    let source,party,local,writable,members,selected=null,timer;
    $('scRoundClose').onclick=()=>dialog.close();
    function control(text,title,fn,cls='',pressed) {
      const b=node('button',cls,text);
      b.type='button'; b.title=title; b.setAttribute('aria-label',title);
      if(pressed!=null) b.setAttribute('aria-pressed',String(pressed));
      b.onclick=fn;
      return b;
    }
    function update(op,id,key) {
      if(!writable) return;
      if(op==='reset'&&!confirm('重置为第 1 轮，清除怪物和队员的回合、倒地与行动使用标记？')) return;
      const data=state(party,local,op==='reset');
      if(!data) return;
      if (op==='reset'||op==='next') clearPick();
      saveRound(change(data,op,id,key));
    }
    function track(label,title,op,id,pressed,key) {
      const b=control(label,title,()=>update(op,id,key),'round-'+op,pressed);
      b.disabled=!writable;
      return b;
    }
    function clearPick() {
      clearTimeout(timer);
      selected=null;
    }
    function showPick() {
      for (const el of document.querySelectorAll('.team-person,.sc-round [data-member]'))
        el.classList.toggle('round-picked',selected!==null&&(el.dataset.person??el.dataset.member)===selected);
      const p=party?.people.get(selected);
      for (const el of document.querySelectorAll('.round-result')) {
        el.textContent=p?'抽到 '+name(p):'';
        el.hidden=!p;
      }
    }
    function pick() {
      const winner=draw(members,excluded);
      if(!winner) return;
      clearPick();
      selected=winner.id;
      showPick();
      timer=setTimeout(()=>{clearPick();showPick();},3000);
    }
    function randomControl() {
      const count=members.filter(p=>!excluded.has(p.id)).length;
      const b=control('随机幸存者','从 '+count+' 名出征幸存者中随机抽取一人',pick,'round-random');
      b.disabled=!count;
      const result=node('span','round-result');
      result.setAttribute('role','status');
      result.hidden=true;
      const box=node('div','round-draw');
      box.append(b,result);
      return box;
    }
    function actorButton(p,data) {
      const label=p?name(p):'怪物';
      const actor=p?data.survivors[p.id]:data.monster;
      const caption=label+' · '+(actor.activated?'已行动':'未行动')+(actor.knockedDown?' · 倒地':'');
      const b=track('',caption,'turn',p?.id,actor.activated);
      if (p) {
        team.color(b,p);
        b.dataset.member=p.id;
      } else b.classList.add('round-boss');
      b.append(node('span','round-name',label));
      if(actor.knockedDown) b.append(node('span','round-down-label','倒'));
      return b;
    }
    function details(data) {
      const offset=options.scrollTop;
      options.replaceChildren();
      $('scRoundTitle').textContent='第 '+data.round+' 轮 · 回合记录';
      const head=node('div','round-line');
      head.append(actorButton(null,data),track('倒地','怪物倒地','down',null,data.monster.knockedDown));
      options.append(head);
      for(const p of members) {
        const actor=data.survivors[p.id];
        const line=node('div','round-line');
        line.append(actorButton(p,data),track('倒地',name(p)+' · 倒地','down',p.id,!!actor.knockedDown));
        const exclude=control('排除随机',name(p)+' · 排除随机',()=>{
          if(excluded.has(p.id)) excluded.delete(p.id);
          else excluded.add(p.id);
          clearPick();paint();
        },'round-exclude',excluded.has(p.id));
        line.append(exclude);
        const flags=node('div','round-flags');
        for(const [k,title] of Object.entries(actions)) {
          if(!p.survivalActions[k]&&!actor.survivalActions[k]) continue;
          flags.append(track(title,name(p)+' · 本轮已用'+title,'spend',p.id,actor.survivalActions[k],k));
        }
        if(flags.childElementCount) {
          flags.prepend(node('small','','本轮已用'));
          line.append(flags);
        }
        options.append(line);
      }
      const footer=node('div','round-footer');
      footer.append(randomControl(),track('重置回合','重置回合','reset'));
      options.append(node('p','','点名称标记行动完成。排除随机仅在本机生效。'),footer);
      options.scrollTop=offset;
    }
    function paint() {
      const data=party&&state(party,local);
      for(const bar of bars) {
        bar.hidden=!members.length;
        const left=bar.querySelector('.round-members')?.scrollLeft||0;
        bar.replaceChildren();
        if(bar.hidden) continue;
        if(!data) {
          bar.append(node('span','','主机的回合格式不兼容，已暂停回合写入。'),randomControl());
          continue;
        }
        const round=node('strong','round-count','第 '+data.round+' 轮');
        const row=node('div','round-members');
        row.append(actorButton(null,data),...members.map(p=>actorButton(p,data)));
        const next=track('下一轮','进入下一轮并清除本轮行动标记','next');
        if(data.round>=9999) next.disabled=true;
        const more=control('详情','回合详情、倒地与随机范围',()=>{
          details(data);dialog.showModal();showPick();
        },'round-details');
        bar.append(round,row,next,randomControl(),more);
        row.scrollLeft=left;
      }
      if(dialog.open) {
        if(!data||!members.length) dialog.close();
        else details(data);
      }
      showPick();
    }
    function render(current,isLocal,canEdit) {
      party=current;local=isLocal;writable=canEdit;
      const key=JSON.stringify([local,party?.settlement.id]);
      if(key!==source) {
        source=key;excluded.clear();clearPick();
        if(dialog.open) dialog.close();
      }
      members=party?team.ordered(party).filter(p=>p.departing&&!p.dead):[];
      const ids=new Set(members.map(p=>p.id));
      if(!ids.has(selected)) clearPick();
      for (const id of excluded) if(!ids.has(id)) excluded.delete(id);
      paint();
    }
    return {render};
  }
  const api={state,change,draw,create,actions};
  if(typeof module==='object') module.exports=api;
  else root.KDMRounds=api;
})(globalThis);
