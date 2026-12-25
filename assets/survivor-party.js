// Both the roster and the dock use the same editors, IDs and Scribe transport.
'use strict';
window.createSurvivorParty=function({core,$,node,button,counter,woundButton,armorGrid,statButton,trackButton,numberButton,name,traits,detail,send,local,openProfile,refresh,bind,syncCards}) {
  const catalog=window.KDMSurvivorCatalog;
  const arc=window.KDMSurvivorArc;
  const icon=(key,label)=>{
    const img=node('img');
    img.onerror=()=>img.replaceWith(document.createTextNode(label));
    img.src=catalog.icons[key];
    img.alt=label;
    img.title=label;
    return img;
  };
  const num=x=>Number.isFinite(x)?x:0;
  const summaryFields=[['Survival','生存点'],['Insanity','疯狂值'],['Xp','经验值'],['Courage','勇气'],['Understanding','认知']];
  const actions=window.KDMRounds.actions;
  function metricLabel(label) {
    const span=node('span','',label.slice(0,2));
    if(label.length>2) span.append(node('span','team-suffix',label.slice(2)));
    return span;
  }

  function quick(p,label,handler,title=label) {
    const b=node('button','',label);
    b.type='button';
    b.title=title;
    b.setAttribute('aria-label',name(p)+' · '+title);
    b.onclick=handler;
    return b;
  }
  function command(p,text,title,fn,disabled=false) {
    return button(text,name(p)+' · '+title,fn,p.dead||disabled);
  }
  function flag(p,text,title,active,fn,disabled=false) {
    const b=command(p,text,title,fn,disabled);
    bind(b,()=>b.setAttribute('aria-pressed',String(!!active())));
    return b;
  }
  function header(p,settlement) {
    const head=node('div','team-head'), title=node('div','team-title');
    const profile=()=>local()?openProfile(p):detail.open(p,'notes');
    const who=quick(p,name(p),profile,name(p)+(p.epithet?' · '+p.epithet:''));
    const state=p.dead?'死亡':p.departing?'出征中':p.retired?'退休':p.unavailable?'休整':p.skipNextHunt?'跳过狩猎':'加入出征';
    const depart=flag(p,state,p.departing?'取消出征':'加入出征',()=>p.departing,
      ()=>send(p,'toggleDeparting',[num(settlement.ly)]),
      (!p.departing&&(p.retired||p.unavailable||p.skipNextHunt))||(!local()&&!Number.isInteger(settlement.ly)));
    if (state.length>2) depart.replaceChildren(state.slice(0,2),node('span','team-suffix',state.slice(2)));
    title.append(node('span','team-sex',p.gender==='M'?'♂':p.gender==='F'?'♀':''),who,depart,quick(p,'编辑',profile,'编辑档案'));
    const summary=node('div','team-summary');
    for (const [key,label] of summaryFields) {
      const cell=counter(p,'set'+key),n=cell.querySelector('.sc-number');
      n.dataset.summary=key;
      cell.className='team-summary-item';
      cell.firstChild.replaceChildren(metricLabel(label));
      summary.append(cell);
    }
    head.append(title,summary);
    return head;
  }

  function tracks(p) {
    const values=node('div','team-values');
    for (const [key,label] of [['Survival','生存点'],['Bleeding','流血'],['Insanity','疯狂值']]) {
      const cell=node('div','team-metric'), n=counter(p,'set'+key).querySelector('.sc-number');
      cell.dataset.metric=key;
      const title=detail.referenceButton(p,'set'+key,label)||quick(p,label,()=>detail.open(p,'state'),label+' · 上限与状态');
      title.replaceChildren(metricLabel(label));
      if (key==='Insanity') title.append(icon('insanity',label));
      if (key==='Bleeding') title.append(icon('bleeding',label));
      cell.append(title,n);
      if (key==='Insanity') {
        cell.append(woundButton(p,'brain','heavy'),flag(p,'获','可获得疯狂值',()=>p.canGainInsanity,
          ()=>send(p,'setCanGainInsanity',[!p.canGainInsanity])));
      } else if(key==='Bleeding') {
        const cap=p.bleedingLimit??5, value=()=>num(p.bleeding);
        const meter=node('div','team-blood');
        if(Number.isInteger(cap) && cap>0 && cap<=10) {
          for(let i=1;i<=cap;i++) {
            const next=()=>value()===i?i-1:i;
            const mark=command(p,'','',()=>send(p,'setBleeding',[next()]));
            bind(mark,()=>{
              mark.setAttribute('aria-pressed',String(i<=value()));
              mark.title=name(p)+' · '+label+'设为 '+next()+' / '+cap;
              mark.setAttribute('aria-label',mark.title);
            });
            mark.append(icon('bleeding','流血'));
            meter.append(mark);
          }
        } else meter.append(icon('bleeding','流血'),node('small','','上限 '+cap));
        cell.append(meter);
        bind(cell,()=>cell.classList.toggle('team-warning',value()>=cap));
      } else {
        const skills=quick(p,'',()=>detail.openSkills(p),'查看生存行动');
        skills.className='team-skills';
        for(const key of Object.keys(actions)) {
          const mark=node('span');
          mark.dataset.skill=key;
          mark.setAttribute('aria-hidden','true');
          bind(mark,()=>mark.classList.toggle('learned',!!p.survivalActions[key]));
          skills.append(mark);
        }
        bind(skills,()=>{
          const known=Object.keys(actions).filter(k=>p.survivalActions[k]).map(k=>actions[k]);
          skills.title=name(p)+' · 生存行动 · 已学 '+(known.join('、')||'无');
          skills.setAttribute('aria-label',skills.title);
        });
        const permissions=node('div','team-limits');
        permissions.append(flag(p,'获','可获得生存点',()=>p.canGainSurvival,()=>send(p,'setCanGainSurvival',[!p.canGainSurvival])),
          flag(p,'用','可花费生存点',()=>p.canSpendSurvival,()=>send(p,'toggleCanSpendSurvival')));
        cell.append(skills,permissions);
      }
      values.append(cell);
    }
    return values;
  }

  function arcPanel(p,settlement) {
    if (!arc || !arc.visible(p,settlement,local())) return null;
    const section=node('section','team-arc'), grid=node('div','team-arc-grid');
    section.append(node('h4','','弧光幸存者'));
    const add=(label,control,note)=>{
      const cell=node('div','team-arc-metric');
      cell.append(node('span','',label),control,note);
      grid.append(cell);
    };
    add('灵光',numberButton(p,'灵光',()=>num(p.lumi),n=>send(p,'setLumi',[n])),node('small','',''));
    const pressure=trackButton(p,'压力','systemicPressure','tempSystemicPressure',
      'setSystemicPressure','setTempSystemicPressure');
    const pressureNote=node('small');
    bind(pressureNote,()=>{
      const value=num(p.tempSystemicPressure);
      pressureNote.textContent=value?'临时 '+value:'';
    });
    add('压力',pressure,pressureNote);
    const torment=trackButton(p,'折磨','torment','tempTorment','setTorment','setTempTorment');
    const tormentNote=node('small');
    bind(tormentNote,()=>{
      const value=num(p.tempTorment);
      tormentNote.textContent=value?'临时 '+value:'';
    });
    add('折磨',torment,tormentNote);
    section.append(grid);
    return section;
  }

  function armorPanel(p) {
    const section=node('div','team-armor-panel'), row=node('div','team-armor-tools');
    row.append(node('h4','','护甲'));
    for(const [op,text] of [['decreaseAllArmor','−'],['resetArmor','重置'],['increaseAllArmor','＋']]){
      row.append(command(p,text,'全部护甲'+text,()=>{
        if(op!=='resetArmor'||confirm('确认重置'+name(p)+'所有部位的护甲？')) send(p,op);
      }));
    }
    const armor=armorGrid(p);
    armor.className='team-armor';
    armor.firstChild.remove();
    Object.entries(core.parts).forEach(([key,label],i)=>{
      const cell=armor.children[i];
      const caption=cell.firstChild;
      caption.replaceChildren(icon(key,label),node('small','',label));
    });
    section.append(row,armor);
    return section;
  }

  function main(p,settlement) {
    const content=node('div','team-content'), stats=node('div','team-stats'), attr=node('div','team-attributes');
    stats.append(tracks(p));
    const arcBlock=arcPanel(p,settlement);
    if(arcBlock) stats.append(arcBlock);
    stats.append(armorPanel(p),node('h4','','属性'));
    const formulas=node('div','team-equations'), equations=[];
    for (const [key,label] of Object.entries(core.stats)) {
      const cell=node('div'), n=statButton(p,key,label);
      const caption=node('small','',label);
      caption.dataset.short={MOV:'移',ACC:'准',STR:'力',EVA:'避',LCK:'幸',SPD:'速'}[key];
      const emblem=node('span','team-emblem');
      emblem.append(icon(key,label));
      cell.append(emblem,caption,n);
      const below=node('span','team-formula'), compact=node('span');
      cell.append(below);
      formulas.append(compact);
      equations.push({key,label,below,compact});
      attr.append(cell);
    }
    bind(attr,()=>{
      let long=false, any=false;
      for(const {key,label,below,compact} of equations) {
        const {formula}=core.statValues(p,key);
        if(below.textContent!==formula) {
          below.textContent=formula;
          compact.textContent=formula?label+' '+formula:'';
        }
        long ||= formula.length>3;
        any ||= !!formula;
      }
      attr.classList.toggle('team-long-formula',long);
      formulas.hidden=!any;
    });
    stats.append(attr,formulas);
    if(p.canUseFightingArts===false) stats.append(node('p','team-warning','禁用战斗技艺'));
    const skill=p.weaponProficiency;
    if(skill.weapon){
      const title=catalog.label('proficiencies',skill.weapon)+' · '+num(skill.rank)+'/8';
      const weapon=node('div','team-weapon'), faces=detail.cardButton('proficiencies',skill.weapon);
      const weaponName=faces||quick(p,title,()=>detail.open(p,'growth'));
      weaponName.textContent=title;
      weaponName.classList.add('team-weapon-name');
      weapon.append(weaponName);
      stats.append(weapon);
      const effects=node('div');
      for(const [rank,rule] of catalog.ranks(skill.weapon)){
        if (skill.rank>=rank) effects.append(node('p','team-rule',rule));
      }
      if(effects.childElementCount) {
        weapon.prepend(detail.foldButton(p,'proficiencies',skill.weapon,title,effects));
        stats.append(effects);
      }
    }
    const lists=node('div','team-traits');
    const philPanel=detail.philosophyPanel?.(p,true);
    if (philPanel) lists.append(philPanel);
    const knowList=detail.knowledgePanel?.(p,true);
    if (knowList) lists.append(knowList);
    for (const key of Object.keys(traits)) lists.append(detail.collection(p,key,true));
    const memo=command(p,p.notes||'输入备注','编辑角色备注',()=>detail.editNotes(p));
    memo.className='team-memo';
    bind(memo,()=>{
      const text=p.notes||'输入备注';
      if(memo.textContent!==text) memo.textContent=text;
    });
    stats.append(node('h4','team-memo-title','备注'),memo);
    if (p.dead&&p.causeOfDeath) stats.append(node('p','team-rule','死因 · '+p.causeOfDeath));
    content.append(stats,lists);
    return content;
  }


  function color(el,p) {
    if (local() && Number.isInteger(p.tone) && p.tone>=0 && p.tone<6) {
      el.classList.add('sc-tone-'+p.tone);
      return;
    }
    const stripe=local()?null:core.departingColor(p);
    // Scribe colors identify the party member without tinting the text.
    if (stripe) el.style.setProperty('--stripe',stripe);
  }

  // Scribe stores the display order in its page state, separate from the
  // shared roster. Store only IDs here and keep position across snapshots.
  const orders=new Map();
  const orderKey=party=>'kdm-party-order-v1-'+JSON.stringify([local(),party.settlement.id]);
  function ordered(party) {
    const key=orderKey(party);
    if(!orders.has(key)) {
      let ids;
      try {ids=JSON.parse(localStorage.getItem(key));} catch { /* use host order */ }
      orders.set(key,Array.isArray(ids)?ids:[]);
    }
    const ranks=new Map(orders.get(key).map((id,i)=>[id,i]));
    return [...party.people.values()].sort((a,b)=>(ranks.get(a.id)??ranks.size)-(ranks.get(b.id)??ranks.size));
  }
  function swap(target,party,a,b) {
    if(a===b || !target.isConnected || target.dataset.source!==orderKey(party)) return;
    const ids=Array.from(target.children,el=>el.dataset.person);
    const one=ids.indexOf(a),two=ids.indexOf(b);
    if(one<0 || two<0) return;
    [ids[one],ids[two]]=[b,a];
    const shown=new Set(ids);
    let i=0;
    const order=ordered(party).map(p=>shown.has(p.id)?ids[i++]:p.id);
    const key=orderKey(party);
    orders.set(key,order);
    try {localStorage.setItem(key,JSON.stringify(order));} catch { /* session only */ }
    if(target===$('scRows')) $('scSort').value='';
    refresh();
  }

  function movable(article,target,party) {
    const title=article.querySelector('.team-title');
    const handle=title.querySelector('button');
    handle.title+=' · 拖动换位';
    title.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||!(e.target===handle||e.target.classList.contains('team-sex'))) return;
      const origin=e.target;
      let dragging=false,over=null;
      const clear=()=>{
        article.classList.remove('drag-source');
        over?.classList.remove('drag-target');
        origin.onpointermove=origin.onpointerup=origin.onpointercancel=origin.onlostpointercapture=null;
      };
      origin.onpointermove=ev=>{
        if(ev.pointerId!==e.pointerId) return;
        if(!dragging && Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<6) return;
        dragging=true;
        article.classList.add('drag-source');
        const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.team-person');
        over?.classList.remove('drag-target');
        over=hit!==article && hit?.parentElement===target?hit:null;
        over?.classList.add('drag-target');
      };
      origin.onpointerup=ev=>{
        if(ev.pointerId!==e.pointerId) return;
        clear();
        if(!dragging) return;
        const suppress=event=>event.stopImmediatePropagation();
        origin.addEventListener('click',suppress,{once:true,capture:true});
        setTimeout(()=>origin.removeEventListener('click',suppress,true),400);
        if(over && article.parentElement===target) swap(target,party,article.dataset.person,over.dataset.person);
      };
      origin.onpointercancel=origin.onlostpointercapture=clear;
      origin.setPointerCapture(e.pointerId);
    };
  }

  function person(p,target,party,selected) {
    const settlement=party.settlement;
    const article=node('article','team-person');
    article.dataset.person=p.id;
    color(article,p);
    article.setAttribute('aria-label',name(p));
    const head=header(p,settlement), tabs=node('div','team-tabs');
    const body=node('div','team-page');
    function show(tab) {
      article.dataset.tab=tab;
      for (const b of tabs.children) b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
      body.replaceChildren();
      if (tab==='main') body.append(main(p,settlement));
      if (tab==='other') {
        const links=node('div','team-more');
        links.append(quick(p,'状态与限制',()=>detail.open(p,'state')),quick(p,'配装',()=>detail.open(p,'gear')),
          quick(p,'个人档案',()=>detail.open(p,'notes')));
        body.append(links);
        detail.growth(p,body);
        detail.gear(p,body);
      }
      article.scrollTop=0;
    }
    for (const [tab,text] of [['main','主要'],['other','其他']]) {
      const b=quick(p,text,()=>show(tab));
      b.dataset.tab=tab;
      tabs.append(b);
    }
    article.append(head,tabs,body);
    movable(article,target,party);
    show(selected||'main');
    return article;
  }

  function paint(target,people,party,update) {
    // Retain each survivor's own tab and scroll while the host updates the party.
    const source=orderKey(party);
    const same=target.dataset.source===source;
    if (!same) target.scrollTop=target.scrollLeft=0;
    target.dataset.source=source;
    target.style.setProperty('--players',Math.min(4,Math.max(1,people.length)));
    syncCards(target,people,same?update:null,(p,previous)=>
      person(p,target,party,same?previous?.dataset.tab:null));
  }

  const dock=$('scDock'),toggle=$('scSplit'),team=$('scTeam');
  const pref='kdm-hunt-party-split';
  let mode;
  try {mode=localStorage.getItem(pref);} catch { /* use automatic mode */ }
  function display(party,status,update) {
    const out=party?ordered(party).filter(p=>p.departing&&!p.dead):[];
    const enabled=mode==='on'||(!mode&&out.length>0);
    document.body.classList.toggle('party-on',enabled);
    toggle.setAttribute('aria-pressed',String(enabled));
    dock.hidden=!enabled;
    if(!enabled) return;
    $('scDockTitle').textContent='出征 · '+out.length;
    $('scDockStatus').textContent=status;
    if (!out.length) {
      team.replaceChildren(node('p','team-empty',party?'在「管理名单」中加入出征队员。':'连接 Scribe 或切回本机名单。'));
      return;
    }
    paint(team,out,party,update);
  }
  function setMode(on,party,status) {
    mode=on?'on':'off';
    try {localStorage.setItem(pref,mode);} catch { /* session only */ }
    display(party,status);
  }
  return {display,setMode,paint,ordered,color};
};
