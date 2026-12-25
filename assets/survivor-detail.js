// A single survivor sheet is shared by the local roster and the connected game.
'use strict';
window.createSurvivorDetail=function({core,$,node,button,numberButton,counter,armorGrid,traits,send,name,persist,party,local,active,issue,openProfile,refresh,bind,updateValues}) {
  const dialog=$('scDetail'), sheet=$('scSheet'), picker=$('scPicker'), edit=$('scText');
  const card=$('scRuleCard');
  const skills=$('scSkills'),book=$('scBook');
  const skillNames=window.KDMRounds.actions;
  const arc=window.KDMSurvivorArc;
  const num=value=>Number.isFinite(value)?value:0;
  let skillOwner;
  function skillList(p,wrap) {
    for(const [key,label] of Object.entries(skillNames)) {
      const b=action(p,label,()=>send(p,'setSurvivalAction',[key,!p.survivalActions[key]]));
      b.dataset.skill=key;
      const state=node('span');
      b.append(state);
      bind(b,()=>{
        const known=!!p.survivalActions[key];
        b.setAttribute('aria-pressed',String(known));
        state.textContent=known?'已学':'未学';
        b.setAttribute('aria-label',label+' · '+state.textContent);
      });
      wrap.append(b);
    }
  }
  function openSkills(p) {
    skillOwner=p;
    $('scSkillsTitle').textContent=name(p)+' · 生存行动';
    $('scLearned').replaceChildren();
    skillList(p,$('scLearned'));
    if(!skills.open) skills.showModal();
  }
  $('scSkillsClose').onclick=()=>skills.close();
  // The TTS core book stores two printed pages in a single image. Keep the
  // original spread and frame the rules half. The expansion uses single pages.
  const pages={
    setXp:[['age','年龄',107,'2 / 6 / 10 / 15'],['retirement','退休',44,'16'],['philosophy','采纳哲学',69,'弧光']],
    setCourage:[['bold','英勇',113,'3'],['truth','看见真相',167,'9']],
    setUnderstanding:[['insight','洞悉',131,'3'],['white-secret','白色秘密',181,'9'],['dandelions','构思 & 蒲公英',117,'弧光 3']]
  };
  const viewport=$('scBookBody'),image=$('scBookImage'),zoom=$('scBookZoom');
  function setZoom(on) {
    viewport.classList.toggle('zoomed',on);
    zoom.setAttribute('aria-pressed',String(on));
    zoom.textContent=on?'适宽':'放大';
  }
  zoom.onclick=()=>setZoom(!viewport.classList.contains('zoomed'));
  $('scBookClose').onclick=()=>book.close();
  function openBook(p,action,label,focusPage=null) {
    const tabs=$('scBookPages');
    const st=settlement();
    const lp=party()?.people.get(String(p.id))||p;
    const current=Number(lp[core.fields[action]])||0;
    const isArc=party().settlement.pillars?.arc===true || (arc && arc.hasData(lp));
    const late=current>=(action==='setXp'?16:9);
    let entries=pages[action].slice();
    let defaultIdx=late?1:isArc&&entries.length>2?2:0;
    if (action==='setXp' && isArc && arc) {
      const cur=arc.current(lp), curId=cur.name||'', meta=arc.get(curId,st);
      const philLabel=curId?arc.label(curId,st):'';
      const xpList=arc.xpMilestones(lp,st)||[];
      const rankXp={1:2};
      (meta?.milestones||[]).forEach((xp,idx)=>{ rankXp[idx+2]=xp; });
      const bookFaces=curId?catalog.faces('philosophies',curId).filter(f=>f.book):[];
      const arcEntries=[];
      for (const f of bookFaces) {
        if (f.bookPage==='overview') {
          arcEntries.push(['phil-overview',philLabel+' · 总览',0,'总览',f.path]);
        } else if (f.rank) {
          const xpMark=rankXp[f.rank];
          arcEntries.push(['phil-'+f.rank,philLabel+' · 等级 '+f.rank,0,(xpMark!=null?xpMark+' · ':'')+'等级 '+f.rank,f.path]);
        } else if (f.divergentCond) {
          arcEntries.push(['phil-divcond',philLabel+' · 分歧条件',0,'分歧条件',f.path]);
        } else if (f.divergent) {
          arcEntries.push(['phil-div',philLabel+' · Δ 分歧',0,'Δ 分歧',f.path]);
        }
      }
      arcEntries.push(['philosophy','采纳哲学',69,'弧光']);
      arcEntries.push(['retirement','退休',44,'16']);
      arcEntries.push(['age','年龄（基础）',107,'基础 · 年龄']);
      entries=arcEntries;
      let targetId=focusPage;
      if (!targetId) {
        if (late) targetId='retirement';
        else if (curId && bookFaces.length) {
          if (cur.divergent && arcEntries.some(e=>e[0]==='phil-div')) targetId='phil-div';
          else {
            const reachedRank=xpList.filter(m=>m.kind!=='retire'&&current>=m.xp).reduce((hi,m)=>Math.max(hi,m.rank||1),0);
            const curRank=Math.max(1,num(cur.rank||1));
            const maxRank=meta?.maxRank||4;
            const pickRank=Math.min(maxRank,Math.max(reachedRank,curRank));
            targetId=arcEntries.some(e=>e[0]==='phil-'+pickRank)?'phil-'+pickRank:'phil-overview';
          }
        } else targetId='philosophy';
      }
      defaultIdx=arcEntries.findIndex(e=>e[0]===targetId);
      if (defaultIdx<0) defaultIdx=0;
    }
    $('scBookTitle').textContent=name(lp)+' · '+label+' '+current;
    tabs.replaceChildren();
    function show(entry) {
      const [id,title,page,,customSrc]=entry;
      const isPhil=id.startsWith('phil-');
      const expansion=id==='philosophy'||id==='dandelions'||isPhil;
      for(const button of tabs.children) button.setAttribute('aria-pressed',String(button.dataset.page===id));
      $('scBookSource').textContent=isPhil?'赌徒宝箱 · 哲学手册 · '+title
        :(expansion?'赌徒宝箱':'基础规则书')+' · 第 '+page+' 页 · '+title;
      $('scBookPage').className=isPhil?'phil-page':expansion?'':id==='retirement'?'left-page':'right-page';
      image.alt=isPhil?title:title+' · 第 '+page+' 页';
      image.hidden=false;
      $('scBookMissing').hidden=true;
      image.onerror=()=>{image.hidden=true;$('scBookMissing').hidden=false;};
      image.src=customSrc||('assets/survivors/rules/'+id+'.jpg');
      setZoom(false);
      viewport.scrollTop=viewport.scrollLeft=0;
    }
    for(const entry of entries) {
      const tabText=entry[0].startsWith('phil-')||entry[3].includes('·')||entry[3]===entry[1]?entry[3]:entry[3]+' · '+entry[1];
      const b=node('button','',tabText);
      b.type='button';
      b.dataset.page=entry[0];
      b.onclick=()=>show(entry);
      tabs.append(b);
    }
    show(entries[Math.max(0,defaultIdx)]);
    book.showModal();
    viewport.scrollTop=viewport.scrollLeft=0;
  }
  function referenceButton(p,action,label) {
    if(!pages[action] && action!=='setSurvival') return null;
    const b=node('button','sc-reference',label);
    b.type='button';
    b.title=action==='setSurvival'?'查看生存行动':label+' · 查看规则书';
    b.setAttribute('aria-label',name(p)+' · '+b.title);
    b.setAttribute('aria-haspopup','dialog');
    b.onclick=()=>action==='setSurvival'?openSkills(p):openBook(p,action,label);
    return b;
  }
  const catalog=window.KDMSurvivorCatalog, entryId=core.entryId;
  const names={...traits,cursedItems:'诅咒装备',oncePerLifetime:'终身奖励',proficiencies:'武器类别',gear:'装备',
    philosophies:'哲学',knowledge:'知识'};
  const sources={abilities:'allAbilities',fightingArts:'allFightingArts',severeInjuries:'allSevereInjuries',
    disorders:'allDisorders',proficiencies:'allProficiencies',cursedItems:'allCursedItems',gear:'availableGear'};
  const settlement=()=>local()?null:party()?.settlement;
  const label=(k,x)=>{
    if (x?.custom) return x.name;
    const item=entryId(x);
    if (k==='philosophies'&&arc) return arc.label(item,settlement());
    if (k==='knowledge'&&arc) return arc.knowledgeLabel(item,null,settlement());
    return catalog.label(k,item);
  };
  const effect=(k,x)=>{
    if (x?.custom) return typeof x?.description==='string'?x.description:'';
    const item=entryId(x);
    if (k==='philosophies'&&arc) return arc.describePhilosophy(item,settlement());
    if (k==='knowledge'&&arc) return arc.knowledgeDescribe(item,null,settlement());
    return catalog.describe(k,item)||(typeof x?.description==='string'?x.description:'');
  };
  const subtitle=(k,x)=>{
    if (x?.custom) return '';
    const item=entryId(x);
    if (k==='philosophies'&&arc) return arc.subtitle(item,settlement());
    if (k==='knowledge'&&arc) return arc.knowledgeSubtitle(item,null,settlement());
    return (k==='fightingArts'&&catalog.secret(item)?'秘传 · ':'')+catalog.title(k,item);
  };
  const person=()=>party()?.people.get(id);
  const isCurrent=p=>!!party()?.people.has(String(p?.id));
  // A personalized rule is scoped to one survivor. Only standard edits and
  // the survivor's shared notes travel over the wire.
  const overrideKey=(p,key,x)=>'kdm-rule-v1-'+JSON.stringify([party().settlement.id,p.id,key,entryId(x)]);
  function personalEffect(p,key,x) {
    if (local()) return x?.custom ? x.note||'' : x?.override||'';
    try {return localStorage.getItem(overrideKey(p,key,x))||'';} catch {return '';}
  }
  function editEffect(p,key,x,i) {
    const original=effect(key,x), read=()=>personalEffect(p,key,x)||original;
    textEdit(label(key,x)+' · 本机效果说明'+(x?.custom?'':'（留空恢复原文）'),read,value=>{
      if (!isCurrent(p) || p[key][i]!==x) return alert('条目已变更，请重新打开。');
      const changed=value===original?'':value;
      try {
        const storageKey=overrideKey(p,key,x);
        if (changed) localStorage.setItem(storageKey,changed);
        else localStorage.removeItem(storageKey);
      } catch {return alert('设备没有可用空间，未保存效果说明。');}
      refresh({id:p.id,section:key});
    },2200);
  }
  function editNotes(p) {
    textEdit(name(p)+' · '+(local()?'备注':'备注 · 保存后同步到 Scribe'),()=>p.notes,value=>{
      if (!isCurrent(p)) return alert('名单已更新，请重新打开。');
      send(p,'editNote',[value]);
    });
  }
  let id,tab,undo,shown;
  function cancelEdit() {
    if (skills.open) skills.close();
    if (book.open) book.close();
    if (card.open) card.close();
    if (picker.open) picker.close();
    if (edit.open) edit.close();
  }
  function close() {cancelEdit();if(dialog.open) dialog.close();}
  function open(p,section,anchor) {
    id=p.id; tab=section; undo=null;
    dialog.showModal();
    render();
    sheet.scrollTop=0;
    if (anchor) sheet.querySelector('[data-key="'+anchor+'"]')?.scrollIntoView({block:'nearest'});
  }
  $('scBack').onclick=close;
  $('scTabs').onclick=e=>{
    if (!e.target.dataset.view) return;
    tab=e.target.dataset.view;
    render();
    sheet.scrollTop=0;
  };
  $('scPickClose').onclick=()=>picker.close();
  $('scTextCancel').onclick=()=>edit.close();
  $('scCardClose').onclick=()=>card.close();
  function cardButton(key,x,preferredLevel=null) {
    if (x?.custom) return null;
    const itemId=entryId(x);
    const faces=catalog.faces(key,itemId);
    if (!faces.length) return null;
    const bookOnly=preferredLevel==='book';
    const bookFace=bookOnly?faces.find(f=>f.book):null;
    if (bookOnly && !bookFace) return null;
    // Browsing a face must never select an item or send a change to the host.
    const title=key==='knowledge'&&arc&&preferredLevel!=null&&!bookOnly
      ? arc.knowledgeLabel(itemId,arc.hasLevels(itemId,settlement())?preferredLevel:null,settlement())
      : label(key,x);
    const b=node('button','sc-card-open',bookOnly?'手册':title);
    b.type='button';
    b.title=bookOnly?'查看「'+title+'」哲学手册':'查看「'+title+'」中文卡面';
    b.setAttribute('aria-label',b.title);
    b.onclick=()=>{
      const image=$('scCardImage'), tabs=$('scCardFaces');
      tabs.replaceChildren();
      tabs.hidden=faces.length===1;
      function show(face) {
        const faceTitle=key==='knowledge'&&arc&&face.level
          ? arc.knowledgeLabel(itemId,face.level,settlement())
          : label(key,x);
        const faceSub=key==='knowledge'&&arc&&face.level
          ? arc.knowledgeSubtitle(itemId,face.level,settlement())
          : subtitle(key,x);
        const faceRule=key==='knowledge'&&arc&&face.level
          ? arc.knowledgeDescribe(itemId,face.level,settlement())
          : effect(key,x);
        $('scCardTitle').textContent=faceTitle;
        $('scCardText').textContent=faceRule;
        $('scCardSource').textContent=face.source+(faceSub?' · '+faceSub:'');
        for (const t of tabs.children) t.setAttribute('aria-pressed',String(t.dataset.caption===face.caption));
        image.alt=faceTitle+' · '+face.caption;
        image.hidden=false;
        $('scCardMissing').hidden=true;
        image.onerror=()=>{image.hidden=true;$('scCardMissing').hidden=false;};
        image.classList.toggle('sc-kds',face.source==='KDS'&&!face.book);
        image.src=face.path;
        $('scCardBody').scrollTop=0;
      }
      for (const face of faces) {
        const t=node('button','',face.caption);
        t.type='button';
        t.dataset.caption=face.caption;
        t.onclick=()=>show(face);
        tabs.append(t);
      }
      const initial=bookFace||(preferredLevel!=null&&faces.find(f=>f.level===preferredLevel))||faces[0];
      show(initial);
      card.showModal();
    };
    return b;
  }
  function textEdit(title,read,save,limit=3000,required=false,entry=null,rule='') {
    const field=$('scTextValue'), before=read()??'';
    $('scTextTitle').textContent=title;
    $('scEntryFields').hidden=!entry;
    const linked=$('scEntryPerson'), value=$('scEntryValue');
    if (entry) {
      $('scPersonalRule').hidden=!!entry.custom;
      $('scEffectValue').value=entry.override||rule;
      $('scEffectValue').placeholder=rule;
      $('scRulePreview').hidden=!entry.override||!rule;
      $('scRulePreview').textContent=rule;
      $('scEntryNoteLabel').textContent=entry.custom?'自定义效果说明':'个人备注';
      value.value=entry.value??'';
      linked.replaceChildren(new Option('无',''));
      for (const other of party().people.values()) {
        if (other.id!==entry.ownerId) linked.add(new Option(name(other)+(other.dead?'（死亡）':''),other.id));
      }
      linked.value=entry.personId??'';
    }
    field.value=before;
    field.maxLength=limit;
    field.required=required;
    $('scTextForm').onsubmit=e=>{
      e.preventDefault();
      if (required&&!field.value.trim()) return field.focus();
      edit.close();
      if ((read()??'')!==before) return alert('内容已变更，请核对后重新编辑。');
      if (entry) {
        const {ownerId,...data}=entry;
        const customText=$('scEffectValue').value.trim();
        if (!entry.custom) data.override=customText===rule?'':customText;
        save({...data,note:field.value.trim(),value:value.value.trim(),personId:linked.value});
      }
      else if (before!==field.value.trim()) save(field.value.trim());
    };
    edit.showModal(); field.focus();
  }
  function panel(title,key,target=sheet) {
    const wrap=node('section','sc-block'), head=node('div','sc-block-head');
    head.append(node('h3','',title));
    wrap.append(head);
    if (key) wrap.dataset.key=key;
    target.append(wrap);
    return wrap;
  }
  function action(p,title,fn,disabled=false) {
    return button(title,name(p)+' · '+title,fn,disabled||p.dead);
  }
  function pick(key,options,select,custom=false,heading='') {
    const field=$('scSearch'), choices=$('scChoices');
    $('scPickTitle').textContent=heading||('选择'+names[key]);
    field.value='';
    $('scCustom').hidden=!custom;
    field.placeholder='搜索名称、效果或编号';
    const choose=x=>{picker.close();select(x);};
    field.oninput=()=>{
      const term=field.value.toLowerCase().trim();
      choices.replaceChildren();
      for (const x of options) {
        const title=label(key,x), en=subtitle(key,x), rule=effect(key,x);
        const alt=x?.custom?'':catalog.aliases(key,entryId(x));
        const haystack=[title,alt,en,entryId(x),rule,x.location].join(' ').toLowerCase();
        if (!term.split(/\s+/).every(t=>haystack.includes(t))) continue;
        const b=node('button','',title);
        b.type='button';
        if (en!==title) b.append(node('small','',en));
        if (x.location) b.append(node('small','',x.location));
        if (rule) b.append(node('span','sc-effect',rule));
        b.onclick=()=>choose(x);
        const preview=cardButton(key,x);
        if (preview) {
          const line=node('div','sc-choice');
          b.firstChild.remove();
          preview.append(...b.childNodes);
          b.textContent='选择';
          b.setAttribute('aria-label','选择「'+title+'」');
          line.append(preview,b);
          choices.append(line);
        } else choices.append(b);
      }
      if (!choices.childElementCount) choices.append(node('p','',custom?'可输入名称后自定义添加。':'没有可选条目。'));
    };
    $('scSearchForm').onsubmit=e=>{
      e.preventDefault();
      if (custom&&field.value.trim()) choose({id:'custom-'+Date.now(),name:field.value.trim(),custom:true});
    };
    field.oninput(); choices.scrollTop=0;
    picker.showModal();
  }
  function choices(key) {
    if (local()) return catalog.options(key);
    if (!sources[key]) return Object.keys(catalog.labels[key]);
    return (party().settlement[sources[key]]||[]).filter(x=>typeof x==='string'||x?.item||x?.name||x?.id);
  }
  function textButton(p,wrap,title,read,save,limit,required) {
    const box=action(p,title,()=>textEdit(title,read,save,limit,required));
    wrap.append(box);
  }
  // The dock and the roster can both be open. Keep this display preference
  // separate from the survivor record and from Scribe's writes.
  const foldKey='kdm-survivor-folds-v1';
  let folded=new Set(),descriptionId=0;
  try {
    const saved=JSON.parse(localStorage.getItem(foldKey));
    if(Array.isArray(saved)) folded=new Set(saved);
  } catch { /* Storage is optional. */ }
  function foldButton(p,key,id,title,body,occurrence=0) {
    const identity=JSON.stringify([local(),party().settlement.id,p.id,key,id,occurrence]);
    const b=node('button','team-fold');
    b.type='button';
    b.dataset.fold=identity;
    body.id='scDescription'+(++descriptionId);
    b.setAttribute('aria-controls',body.id);
    function display(control,description) {
      description.hidden=folded.has(identity);
      control.setAttribute('aria-expanded',String(!description.hidden));
      control.title=(description.hidden?'展开':'收起')+'「'+title+'」说明';
      control.setAttribute('aria-label',control.title);
    }
    display(b,body);
    b.onclick=()=>{
      if(folded.has(identity)) folded.delete(identity);
      else folded.add(identity);
      for(const other of document.querySelectorAll('.team-fold')) {
        if(other.dataset.fold===identity) display(other,$(other.getAttribute('aria-controls')));
      }
      try {localStorage.setItem(foldKey,JSON.stringify([...folded]));} catch { /* Keep in memory. */ }
    };
    return b;
  }
  function collection(p,key,inline=false,target=sheet) {
    if (key==='knowledge') return knowledgePanel(p,inline,target);
    if (key==='philosophy') return philosophyPanel(p,inline);
    const list=p[key];
    const hiddenIds=key==='abilities'&&arc&&arc.visible(p,settlement(),local())?arc.neurosisIds(p,settlement()):null;
    const shown=list.map((x,i)=>({x,i})).filter(({x})=>!hiddenIds||x?.custom||!hiddenIds.has(entryId(x)));
    const wrap=inline?node('section','team-list'):panel(names[key]+' · '+shown.length,key,target);
    if (inline) {
      wrap.dataset.key=key;
      const bar=node('div','team-list-head'), title=node('h4','',names[key]);
      const icon=node('img');
      icon.onerror=()=>icon.remove();
      icon.src=catalog.icons[key];
      icon.alt='';
      title.prepend(icon);
      bar.append(title);
      wrap.append(bar);
    }
    const head=wrap.firstChild;
    const repeat=key==='severeInjuries';
    const options=choices(key).filter(x=>(repeat||!list.some(e=>entryId(e)===entryId(x)))&&(!hiddenIds||!hiddenIds.has(entryId(x))));
    function change(add,x,i) {
      if (!isCurrent(p) || !active() || p.dead) return;
      if (local()) core.log(p,(add?'添加':'移除')+names[key]+' · '+label(key,x));
      if (local()&&(x?.custom||(!add&&key!=='oncePerLifetime'))) {
        if (add) list.splice(i??list.length,0,x);
        else list.splice(i,1);
        persist({id:p.id,section:key});
      } else {
        const values=key==='cursedItems'?[x.location||'Rare Gear',entryId(x)]:[entryId(x)];
        send(p,(add?'add':'remove')+core.lists[key],values);
      }
    }
    function add(x) {
      if (key==='oncePerLifetime' && !confirm('登记「'+label(key,x)+'」？部分奖励会同时调整角色属性。')) return;
      undo=null;
      change(true,x);
    }
    if (key==='fightingArts'||key==='disorders') {
      const roll=action(p,'随机',()=>{
        const {pick,error}=catalog.draw(key,p,local()?null:party().settlement,entryId);
        if (!pick) return alert(error);
        const summary=name(p)+' · 抽到「'+label(key,pick)+'」\n'+effect(key,pick)+'\n\n';
        if (error) return alert(summary+error);
        if (confirm(summary+(local()?'添加到本机记录？':'添加并同步到 Scribe？'))) add(pick);
      });
      roll.title=name(p)+' · 随机获得'+names[key];
      roll.setAttribute('aria-label',roll.title);
      head.append(roll);
    }
    const plus=action(p,inline?'＋':'＋ 添加',()=>pick(key,options,add,local()),!local()&&!options.length);
    plus.setAttribute('aria-label',(inline?name(p)+' · ':'')+'添加'+names[key]);
    head.append(plus);
    if (!shown.length && !inline) wrap.append(node('p','sc-hint','暂无记录'));
    const occurrences=new Map();
    shown.forEach(({x,i})=>{
      const item=node('div','sc-entry'), info=node('div'), title=label(key,x), k=entryId(x);
      info.append(node('strong','',title));
      const en=subtitle(key,x), rule=effect(key,x), override=personalEffect(p,key,x);
      if (!inline && en && title!==en) info.append(node('small','',en));
      if (override&&!x?.custom) info.append(node('small','sc-own-rule','本机说明'));
      if (rule||override) info.append(node('p','sc-effect',override||rule));
      if (x?.note && x.note!==rule && x.note!==override) info.append(node('p','sc-personal',(x.custom?'':'备注　')+x.note));
      if (!rule && !override && !x?.note) info.append(node('p','sc-hint',local()?'点编辑补充效果说明。':'主机未提供此条目的效果说明。'));
      if (x?.value!=null && x.value!=='') info.append(node('p','','标记　'+(typeof x.value==='object'?JSON.stringify(x.value):String(x.value))));
      if (x?.personId && party().people.has(x.personId)) info.append(node('p','','关联　'+name(party().people.get(x.personId))));
      const controls=node('div','sc-entry-actions');
      const preview=cardButton(key,x);
      if (preview && !inline) info.firstChild.replaceWith(preview);
      let editButton;
      if (!local()) editButton=action(p,'编辑',()=>editEffect(p,key,x,i));
      item.append(info,controls);
      if (local()) {
        const changeEntry=(field,value)=>{
          list[i]={...(typeof x==='object'?x:{id:k}),[field]:value};
          persist({id:p.id,section:key});
        };
        if (x?.custom) textButton(p,controls,'改名',()=>x.name,v=>changeEntry('name',v),100,true);
        const data={...(typeof x==='object'?x:{id:k}),ownerId:p.id};
        editButton=action(p,'编辑',()=>textEdit(title,()=>list[i]?.note,v=>{
          if (!isCurrent(p)||list[i]!==x) return alert('条目已变更，请重新编辑。');
          list[i]=v;
          core.log(p,'编辑'+names[key]+' · '+title);
          persist({id:p.id,section:key});
        },1200,false,data,x?.custom?'':rule));
      }
      if(!inline) controls.append(editButton);
      const remove=action(p,inline?'×':'移除',()=>{
        if(inline&&!confirm('从'+name(p)+'移除「'+title+'」？')) return;
        undo={key,x,i,owner:p};
        change(false,x,i);
      });
      remove.setAttribute('aria-label','移除'+title);
      controls.append(remove);
      if(inline) {
        const heading=node('div','team-entry-head');
        const headingButton=preview||editButton;
        headingButton.classList.add('team-edit');
        editButton.title='编辑「'+title+'」';
        editButton.setAttribute('aria-label',editButton.title);
        headingButton.replaceChildren(info.firstChild);
        // Repeated injuries of the same type can be folded independently.
        const occurrence=occurrences.get(k)||0;
        occurrences.set(k,occurrence+1);
        heading.append(foldButton(p,key,k,title,info,occurrence),headingButton,controls);
        for (const line of info.children) line.onclick=()=>editButton.click();
        item.prepend(heading);
      }
      wrap.append(item);
    });
    if (undo?.key===key && undo.owner===p) {
      const removed=undo;
      wrap.append(action(p,'撤销移除「'+label(key,removed.x)+'」',()=>{
        undo=null;
        if (local() && key!=='oncePerLifetime') {
          list.splice(removed.i,0,removed.x);
          core.log(p,'撤销移除 · '+label(key,removed.x));persist({id:p.id,section:key});
        }
        else change(true,removed.x,removed.i);
      }));
    }
    return wrap;
  }
  function row(wrap,title,...elements) {
    const line=node('div','sc-line');
    line.append(node('span','',title),...elements);
    wrap.append(line);
  }
  function toggle(p,wrap,title,value,fn,disabled) {
    const b=action(p,title,fn,disabled);
    bind(b,()=>b.setAttribute('aria-pressed',String(!!value())));
    wrap.append(b);
  }
  function knowledgeControls(p,itemId) {
    const livePerson=()=>party()?.people.get(String(p.id))||p;
    const state=()=>arc.knowledgeState(livePerson(),itemId,settlement());
    const initial=state();
    if (initial.simple || (initial.numRanks<=0 && initial.maxLevel<=1)) return null;
    const bar=node('div','sc-know-controls');
    if (initial.numRanks>0) {
      const minus=action(p,'−',()=>{
        const cur=state();
        send(livePerson(),'setKnowledgeRank',[itemId,Math.max(0,num(cur.rank)-1)]);
      });
      minus.setAttribute('aria-label',initial.levelLabel+' · 奉行减一');
      const count=node('b','sc-know-rank','0 / '+initial.numRanks);
      const plus=action(p,'＋',()=>{
        const cur=state();
        send(livePerson(),'setKnowledgeRank',[itemId,Math.min(cur.numRanks,num(cur.rank)+1)]);
      });
      plus.setAttribute('aria-label',initial.levelLabel+' · 奉行加一');
      bar.append(node('span','sc-know-caption','奉行'),minus,count,plus);
      bind(bar,()=>{
        const cur=state();
        count.textContent=num(cur.rank)+' / '+cur.numRanks;
        minus.disabled=p.dead||!active()||num(cur.rank)<=0;
        plus.disabled=p.dead||!active()||num(cur.rank)>=cur.numRanks;
      });
    }
    if (initial.maxLevel>1) {
      if (initial.prevLevel) {
        const down=action(p,'降回 '+arc.roman(initial.prevLevel)+' 级',()=>{
          send(livePerson(),'setKnowledgeLevel',[itemId,initial.prevLevel]);
        });
        bar.append(down);
      }
      if (initial.nextLevel) {
        const up=action(p,'晋升 '+arc.roman(initial.nextLevel)+' 级',()=>{
          send(livePerson(),'setKnowledgeLevel',[itemId,initial.nextLevel]);
        });
        up.classList.add('sc-know-advance');
        bind(up,()=>up.classList.toggle('sc-ready',state().canAdvance));
        bar.append(up);
      }
    }
    return bar;
  }
  function knowledgePanel(p,inline=false,target=sheet) {
    if (!arc || !arc.visible(p,settlement(),local())) return null;
    const entries=arc.knowledgeEntries(p,settlement());
    const slots=arc.knowledgeLimit(p,settlement());
    const headingText=inline?'知识':'知识 · '+entries.length+'（已占 '+slots.used+' / '+slots.max+'，含信条）';
    const wrap=inline?node('section','team-list'):panel(headingText,'knowledge',target);
    if (inline) {
      wrap.dataset.key='knowledge';
      const bar=node('div','team-list-head'), title=node('h4','','知识');
      const icon=node('img');
      icon.onerror=()=>icon.remove();
      icon.src=catalog.icons.knowledge;
      icon.alt='';
      title.prepend(icon);
      title.append(node('small','team-slot-note',slots.used+'/'+slots.max));
      bar.append(title);
      wrap.append(bar);
    }
    const head=wrap.firstChild;
    const kOptions=arc.knowledgeOptions(p,settlement(),local());
    function addKnowledgeItem(itemId,overrideLevel=undefined) {
      if (!isCurrent(p) || !active() || p.dead) return;
      undo=null;
      const lv=overrideLevel!==undefined?overrideLevel:arc.deckLevel(itemId,settlement());
      send(p,'addKnowledge',lv==null?[itemId]:[itemId,lv]);
    }
    const roll=action(p,'随机',()=>{
      const {pick:drawn,error}=arc.drawKnowledge(p,settlement(),local());
      if (!drawn) return alert(error);
      const lv=arc.deckLevel(drawn,settlement());
      const summary=name(p)+' · 抽到知识「'+arc.knowledgeLabel(drawn,lv,settlement())+'」\n'+
        arc.knowledgeDescribe(drawn,lv,settlement())+'\n\n';
      if (error) return alert(summary+error);
      if (confirm(summary+(local()?'添加到本机记录？':'添加并同步到 Scribe？'))) addKnowledgeItem(drawn);
    });
    roll.title=name(p)+' · 随机抽取知识';
    roll.setAttribute('aria-label',roll.title);
    head.append(roll);
    const plus=action(p,inline?'＋':'＋ 添加',()=>pick('knowledge',kOptions,x=>addKnowledgeItem(entryId(x)),false,'选择知识'),
      !local()&&!kOptions.length);
    plus.setAttribute('aria-label',(inline?name(p)+' · ':'')+'添加知识');
    head.append(plus);
    if (!entries.length && !inline) wrap.append(node('p','sc-hint','暂无额外知识（信条在哲学栏中显示与推进）。'));
    entries.forEach(st=>{
      const item=node('div','sc-entry sc-know-entry'), info=node('div');
      info.append(node('strong','',st.levelLabel));
      if (!inline && st.subtitle) info.append(node('small','',st.subtitle));
      if (st.description) info.append(node('p','sc-effect',st.description));
      const prog=knowledgeControls(p,st.id);
      if (prog) info.append(prog);
      const controls=node('div','sc-entry-actions');
      const preview=cardButton('knowledge',st.id,st.activeLevel);
      if (preview && !inline) info.firstChild.replaceWith(preview);
      const remove=action(p,inline?'×':'移除',()=>{
        if (inline&&!confirm('从'+name(p)+'移除知识「'+st.levelLabel+'」？')) return;
        undo={key:'knowledge',id:st.id,level:st.simple?null:st.level,rank:st.rank,label:st.levelLabel,ownerId:p.id};
        send(p,'removeKnowledge',[st.id]);
      });
      remove.setAttribute('aria-label','移除'+st.levelLabel);
      controls.append(remove);
      item.append(info,controls);
      if (inline) {
        const heading=node('div','team-entry-head');
        const titleEl=preview||node('span','team-edit');
        titleEl.classList.add('team-edit');
        titleEl.replaceChildren(info.firstChild);
        heading.append(foldButton(p,'knowledge',st.id,st.levelLabel,info,0),titleEl,controls);
        item.prepend(heading);
      }
      wrap.append(item);
    });
    if (undo?.key==='knowledge' && String(undo.ownerId)===String(p.id)) {
      const removed=undo;
      wrap.append(action(p,'撤销移除「'+removed.label+'」',()=>{
        undo=null;
        addKnowledgeItem(removed.id,removed.level);
        if (Number.isInteger(removed.rank) && removed.rank>0)
          send(p,'setKnowledgeRank',[removed.id,removed.rank]);
      }));
    }
    return wrap;
  }
  function philosophyIcon() {
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 16 16');
    svg.setAttribute('width','15');
    svg.setAttribute('height','15');
    svg.setAttribute('aria-hidden','true');
    svg.classList.add('team-list-svg');
    svg.innerHTML='<path fill="currentColor" d="M8 1.5l1.6 4.1 4.4.4-3.3 2.8 1 4.2L8 10.7 4.3 13l1-4.2L2 6l4.4-.4L8 1.5zm0 3.2L7.2 6.8l-2.2.2 1.7 1.4-.5 2.1L8 9.4l1.8 1.1-.5-2.1L11 7l-2.2-.2L8 4.7z"/>';
    return svg;
  }
  function philosophyPanel(p,inline=true) {
    const st=settlement();
    if (!arc || !arc.visible(p,st,local())) return null;
    const livePerson=()=>party()?.people.get(String(p.id))||p;
    const cur=arc.current(p), curId=cur.name||'', meta=arc.get(curId,st);
    const philOptions=arc.options(p,st,local()).map(item=>item.name);
    const choosePhilosophy=pickedId=>{
      const lp=livePerson();
      if (!pickedId || pickedId===arc.current(lp).name) return;
      const nextMeta=arc.get(pickedId,settlement());
      send(lp,'setPhilosophy',[pickedId,nextMeta?.tenet||null]);
    };
    const drawPhilosophy=()=>{
      const lp=livePerson();
      const {pick:drawn,error}=arc.drawPhilosophy(lp,settlement(),local());
      if (!drawn) return alert(error);
      const summary=name(lp)+' · 抽到哲学「'+arc.label(drawn,settlement())+'」\n'+
        arc.describePhilosophy(drawn,settlement())+'\n\n';
      if (error) return alert(summary+error);
      if (confirm(summary+(local()?'采纳到本机记录？':'采纳并同步到 Scribe？'))) choosePhilosophy(drawn);
    };

    const wrap=node('section','team-list team-philosophy');
    wrap.dataset.key='philosophy';
    const bar=node('div','team-list-head'), title=node('h4','','哲学');
    title.prepend(philosophyIcon());
    const rankBadge=node('small','team-slot-note','');
    title.append(rankBadge);
    bind(rankBadge,()=>{
      const lp=livePerson(), liveCur=arc.current(lp);
      if (!liveCur.name) { rankBadge.textContent=''; return; }
      const max=arc.get(liveCur.name,settlement())?.maxRank||4;
      rankBadge.textContent=liveCur.divergent?'Δ':Math.max(1,num(liveCur.rank||1))+'/'+max;
    });
    const randBtn=action(p,'随机',drawPhilosophy);
    randBtn.title=name(p)+' · 随机抽取哲学';
    randBtn.setAttribute('aria-label',randBtn.title);
    const pickBtn=action(p,curId?'换':'＋',()=>
      pick('philosophies',philOptions,x=>choosePhilosophy(entryId(x)),false,'选择哲学'),
      !local()&&!philOptions.length);
    if (curId) pickBtn.classList.add('team-list-swap');
    pickBtn.title=name(p)+' · '+(curId?'更换哲学':'选择哲学');
    pickBtn.setAttribute('aria-label',pickBtn.title);
    bar.append(title,randBtn,pickBtn);
    wrap.append(bar);

    if (curId) {
      const titleText=arc.label(curId,st);
      const item=node('div','sc-entry');
      item.dataset.sub='philosophy';
      const info=node('div');
      if (meta?.summary) info.append(node('p','sc-effect',meta.summary));

      const rankRow=node('div','sc-know-controls team-phil-controls');
      const rankVal=node('b','sc-know-rank','1 / 4');
      const minus=action(p,'−',()=>{
        const lp=livePerson(), liveCur=arc.current(lp);
        send(lp,'setPhilosophyRank',[Math.max(1,num(liveCur.rank||1)-1)]);
      });
      minus.setAttribute('aria-label',name(p)+' · 哲学等级减一');
      const plus=action(p,'＋',()=>{
        const lp=livePerson(), liveCur=arc.current(lp);
        const max=arc.get(liveCur.name,settlement())?.maxRank||4;
        send(lp,'setPhilosophyRank',[Math.min(max,num(liveCur.rank||1)+1)]);
      });
      plus.setAttribute('aria-label',name(p)+' · 哲学等级加一');
      rankRow.append(node('span','sc-know-caption','等级'),minus,rankVal,plus);
      let divergent=null;
      if (meta?.hasDivergent || cur.divergent) {
        divergent=action(p,'Δ 分歧',()=>{
          const lp=livePerson(), liveCur=arc.current(lp);
          send(lp,'setPhilosophyDivergent',[!liveCur.divergent]);
        });
        divergent.className='team-phil-div';
        divergent.setAttribute('aria-pressed','false');
        rankRow.append(divergent);
      }
      const readyTag=node('span','team-phil-ready','可沉思');
      readyTag.hidden=true;
      rankRow.append(readyTag);
      info.append(rankRow);
      bind(rankRow,()=>{
        const lp=livePerson();
        const liveCur=arc.current(lp), liveMeta=arc.get(liveCur.name,settlement())||meta;
        const level=Math.max(1,num(liveCur.rank||1)), max=liveMeta?.maxRank||4, isDiv=!!liveCur.divergent;
        rankVal.textContent=isDiv?'Δ':level+' / '+max;
        minus.disabled=lp.dead||!active()||isDiv||level<=1;
        plus.disabled=lp.dead||!active()||isDiv||level>=max;
        if (divergent) {
          divergent.disabled=lp.dead||!active();
          divergent.textContent=isDiv?'Δ 已分歧':'Δ 分歧';
          divergent.setAttribute('aria-pressed',String(isDiv));
        }
        readyTag.hidden=!arc.canPonder(lp,settlement()).ready;
      });

      const controls=node('div','sc-entry-actions');
      const hasBook=catalog.faces('philosophies',curId).some(f=>f.book);
      if (hasBook) {
        const bookBtn=node('button','team-entry-link','手册');
        bookBtn.type='button';
        bookBtn.title='查看「'+titleText+'」哲学手册（含等级 1–4）';
        bookBtn.setAttribute('aria-label',bookBtn.title);
        bookBtn.onclick=()=>{
          const lp=livePerson(), liveCur=arc.current(lp);
          const focus=liveCur.divergent?'phil-div':'phil-'+Math.max(1,num(liveCur.rank||1));
          openBook(lp,'setXp','狩猎经验',focus);
        };
        controls.append(bookBtn);
      }
      const clearBtn=action(p,'×',()=>{
        const lp=livePerson();
        if (confirm('清除'+name(lp)+'的哲学记录？')) send(lp,'clearPhilosophy',[]);
      });
      clearBtn.title=name(p)+' · 清除哲学';
      clearBtn.setAttribute('aria-label',clearBtn.title);
      controls.append(clearBtn);

      const heading=node('div','team-entry-head');
      const titleEl=cardButton('philosophies',curId)||node('span','team-edit');
      titleEl.classList.add('team-edit');
      titleEl.replaceChildren(node('strong','',titleText));
      heading.append(foldButton(p,'philosophy',curId,'哲学 · '+titleText,info,0),titleEl,controls);
      item.append(heading,info);
      wrap.append(item);

      const nId=arc.neurosisId(p,st);
      if (nId) {
        const nItem=node('div','sc-entry');
        nItem.dataset.sub='neurosis';
        const nInfo=node('div');
        const nTitle=catalog.label('abilities',nId);
        const nDesc=catalog.describe('abilities',nId);
        if (nDesc) nInfo.append(node('p','sc-effect',nDesc));
        for (const ex of [...arc.neurosisIds(p,st)].filter(id=>id!==nId)) {
          nInfo.append(node('p','sc-effect',catalog.label('abilities',ex)+'：'+catalog.describe('abilities',ex)));
        }
        const nControls=node('div','sc-entry-actions');
        nControls.append(node('span','team-entry-kind','神经症'));
        const nHead=node('div','team-entry-head');
        const nTitleEl=cardButton('abilities',nId)||node('span','team-edit');
        nTitleEl.classList.add('team-edit');
        nTitleEl.replaceChildren(node('strong','',nTitle));
        nHead.append(foldButton(p,'arc-neurosis',nId,'神经症 · '+nTitle,nInfo,0),nTitleEl,nControls);
        nItem.append(nHead,nInfo);
        wrap.append(nItem);
      }
    }

    const tenet=arc.tenetState(p,st);
    if (curId || tenet.id) {
      const tItem=node('div','sc-entry sc-know-entry');
      tItem.dataset.sub='tenet';
      const tInfo=node('div');
      const tTitle=tenet.id?tenet.levelLabel:tenet.label;
      if (tenet.description) tInfo.append(node('p','sc-effect',tenet.description));
      if (tenet.id) {
        const prog=knowledgeControls(p,tenet.id);
        if (prog) tInfo.append(prog);
      }
      const tControls=node('div','sc-entry-actions');
      tControls.append(node('span','team-entry-kind','信条'));
      const tOpts=arc.tenetOptions(p,st,local());
      const pickTenetBtn=action(p,tenet.id?'换':'选',()=>{
        const lp=livePerson();
        pick('knowledge',tOpts,picked=>{
          const pickedId=entryId(picked);
          send(lp,'setTenet',[pickedId,arc.deckLevel(pickedId,settlement())]);
        },false,'选择信条');
      },!local()&&!tOpts.length);
      pickTenetBtn.classList.add('team-entry-link');
      pickTenetBtn.title=name(p)+' · '+(tenet.id?'更换信条':'选择信条');
      pickTenetBtn.setAttribute('aria-label',pickTenetBtn.title);
      tControls.append(pickTenetBtn);
      const tHead=node('div','team-entry-head');
      const tTitleEl=(tenet.id?cardButton('knowledge',tenet.id,tenet.activeLevel):null)||node('span','team-edit');
      tTitleEl.classList.add('team-edit');
      tTitleEl.replaceChildren(node('strong','',tTitle));
      tHead.append(foldButton(p,'arc-tenet',tenet.id||'none','信条 · '+tTitle,tInfo,0),tTitleEl,tControls);
      tItem.append(tHead,tInfo);
      wrap.append(tItem);
    }
    return wrap;
  }
  function arcPanel(p,target) {
    const st=settlement();
    if (!arc || !arc.visible(p,st,local())) return null;
    const wrap=panel('弧光幸存者','arc',target);
    row(wrap,'灵光',numberButton(p,'灵光',()=>num(p.lumi),n=>send(p,'setLumi',[n]),0,999));
    function pair(title,baseField,tempField,baseAction,tempAction) {
      row(wrap,title,
        node('small','','永久'),
        numberButton(p,title+' · 永久',()=>num(p[baseField]),n=>send(p,baseAction,[n]),-99,999),
        node('small','','临时'),
        numberButton(p,title+' · 临时',()=>num(p[tempField]),n=>send(p,tempAction,[n]),-99,999));
    }
    pair('压力','systemicPressure','tempSystemicPressure','setSystemicPressure','setTempSystemicPressure');
    pair('折磨','torment','tempTorment','setTorment','setTempTorment');

    const cur=arc.current(p), curId=cur.name||'', meta=arc.get(curId,st);
    const philOptions=arc.options(p,st,local()).map(item=>item.name);
    const choosePhilosophy=pickedId=>{
      if (!pickedId || pickedId===arc.current(p).name) return;
      const nextMeta=arc.get(pickedId,settlement());
      send(p,'setPhilosophy',[pickedId,nextMeta?.tenet||null]);
    };
    const philPreview=curId?cardButton('philosophies',curId):null;
    const philDisplay=philPreview||(curId?node('strong','',arc.label(curId,st)):node('span','sc-hint','未采纳哲学'));
    const hasBook=curId && catalog.faces('philosophies',curId).some(f=>f.book);
    let bookBtn=null;
    if (hasBook) {
      bookBtn=node('button','','手册');
      bookBtn.type='button';
      bookBtn.title='查看「'+arc.label(curId,st)+'」哲学手册（含等级 1–4）';
      bookBtn.onclick=()=>{
        const lp=party()?.people.get(String(p.id))||p, liveCur=arc.current(lp);
        openBook(lp,'setXp','狩猎经验',liveCur.divergent?'phil-div':'phil-'+Math.max(1,num(liveCur.rank||1)));
      };
    }
    const pickPhilBtn=action(p,curId?'更换':'选择哲学',()=>
      pick('philosophies',philOptions,x=>choosePhilosophy(entryId(x)),false,'选择哲学'),
      !local()&&!philOptions.length);
    const randomPhilBtn=action(p,'随机',()=>{
      const {pick:drawn,error}=arc.drawPhilosophy(p,settlement(),local());
      if (!drawn) return alert(error);
      const summary=name(p)+' · 抽到哲学「'+arc.label(drawn,settlement())+'」\n'+
        arc.describePhilosophy(drawn,settlement())+'\n\n';
      if (error) return alert(summary+error);
      if (confirm(summary+(local()?'采纳到本机记录？':'采纳并同步到 Scribe？'))) choosePhilosophy(drawn);
    });
    const philRow=[philDisplay,...(bookBtn?[bookBtn]:[]),pickPhilBtn,randomPhilBtn];
    if (curId) {
      philRow.push(action(p,'清除',()=>{
        if (confirm('清除'+name(p)+'的哲学记录？')) send(p,'clearPhilosophy',[]);
      }));
    }
    row(wrap,'哲学',...philRow);

    if (curId) {
      const controls=node('div','sc-arc-controls'), rank=node('b','','1');
      const minus=action(p,'−',()=>{
        const liveCur=arc.current(party()?.people.get(String(p.id))||p);
        send(p,'setPhilosophyRank',[Math.max(1,num(liveCur.rank||1)-1)]);
      });
      minus.setAttribute('aria-label',name(p)+' · 哲学等级减一');
      const plus=action(p,'＋',()=>{
        const liveCur=arc.current(party()?.people.get(String(p.id))||p);
        const max=arc.get(liveCur.name,settlement())?.maxRank||4;
        send(p,'setPhilosophyRank',[Math.min(max,num(liveCur.rank||1)+1)]);
      });
      plus.setAttribute('aria-label',name(p)+' · 哲学等级加一');
      controls.append(node('span','','等级'),minus,rank,plus);
      let divergent=null;
      if (meta?.hasDivergent || cur.divergent) {
        divergent=action(p,'Δ 分歧',()=>{
          const liveCur=arc.current(party()?.people.get(String(p.id))||p);
          send(p,'setPhilosophyDivergent',[!liveCur.divergent]);
        });
        divergent.setAttribute('aria-pressed','false');
        controls.append(divergent);
      }
      wrap.append(controls);
      const hint=node('p','sc-hint sc-arc-hint');
      wrap.append(hint);
      if (meta?.summary) wrap.append(node('p','sc-effect',meta.summary));
      bind(wrap,()=>{
        const livePerson=party()?.people.get(String(p.id))||p;
        const liveCur=arc.current(livePerson), liveMeta=arc.get(liveCur.name,settlement())||meta;
        const level=Math.max(1,num(liveCur.rank||1)), max=liveMeta?.maxRank||4, isDiv=!!liveCur.divergent;
        rank.textContent=isDiv?'Δ':level+' / '+max;
        minus.disabled=livePerson.dead||!active()||isDiv||level<=1;
        plus.disabled=livePerson.dead||!active()||isDiv||level>=max;
        if (divergent) {
          divergent.disabled=livePerson.dead||!active();
          divergent.textContent=isDiv?'Δ 已分歧':'Δ 分歧';
          divergent.setAttribute('aria-pressed',String(isDiv));
        }
        const ponder=arc.canPonder(livePerson,settlement());
        const xpList=arc.xpMilestones(livePerson,settlement());
        const parts=[];
        const english=arc.subtitle(liveCur.name,settlement());
        if (english) parts.push(english);
        if (isDiv) parts.push('分歧哲学（等级固定 · 退休 16）');
        else if (xpList?.length) parts.push('年龄/沉思节点 '+xpList.map(m=>m.kind==='retire'?m.xp+'(退)':m.xp).join(' / '));
        if (ponder.ready) parts.push('已满足沉思晋升条件');
        hint.textContent=parts.join(' · ');
      });

      const nId=arc.neurosisId(p,st);
      if (nId) {
        const nBox=node('div','sc-arc-sub');
        const nHead=node('div','sc-arc-sub-head');
        nHead.append(node('span','sc-arc-tag','神经症'));
        const nTitle=catalog.label('abilities',nId), nEn=catalog.title('abilities',nId);
        const nCard=cardButton('abilities',nId);
        nHead.append(nCard||node('strong','',nTitle));
        if (nEn && nEn!==nTitle) nHead.append(node('small','',nEn));
        nBox.append(nHead);
        const nDesc=catalog.describe('abilities',nId);
        if (nDesc) nBox.append(node('p','sc-effect',nDesc));
        for (const ex of [...arc.neurosisIds(p,st)].filter(id=>id!==nId)) {
          const exLine=catalog.label('abilities',ex)+'（'+catalog.title('abilities',ex)+'）：'+catalog.describe('abilities',ex);
          nBox.append(node('p','sc-effect',exLine));
        }
        wrap.append(nBox);
      }
    } else {
      wrap.append(node('p','sc-hint sc-arc-hint','尚未采纳哲学。选择后将自动同步默认神经症、信条与等级 1 到 Scribe。'));
    }

    const tenet=arc.tenetState(p,st);
    if (curId || tenet.id) {
      const tBox=node('div','sc-arc-sub');
      tBox.dataset.sub='tenet';
      const tHead=node('div','sc-arc-sub-head');
      tHead.append(node('span','sc-arc-tag','信条'));
      if (tenet.id) {
        const tCard=cardButton('knowledge',tenet.id,tenet.activeLevel);
        tHead.append(tCard||node('strong','',tenet.levelLabel));
        if (tenet.subtitle) tHead.append(node('small','',tenet.subtitle));
      } else {
        tHead.append(node('strong','',tenet.label));
      }
      const tOpts=arc.tenetOptions(p,st,local());
      const pickTenetBtn=action(p,tenet.id?'更换信条':'选择信条',()=>
        pick('knowledge',tOpts,picked=>{
          const pickedId=entryId(picked);
          send(p,'setTenet',[pickedId,arc.deckLevel(pickedId,settlement())]);
        },false,'选择信条'),!local()&&!tOpts.length);
      pickTenetBtn.classList.add('sc-arc-tenet-pick');
      tHead.append(pickTenetBtn);
      tBox.append(tHead);
      if (tenet.description) tBox.append(node('p','sc-effect',tenet.description));
      if (tenet.id) {
        const prog=knowledgeControls(p,tenet.id);
        if (prog) tBox.append(prog);
      }
      wrap.append(tBox);
    }
    return wrap;
  }
  function growth(p,target) {
    if (!target) arcPanel(p,target);
    const g=panel('成长与历练',null,target);
    for (const [key,field,marks] of [['setXp','xp',[2,6,10,15,16]],['setUnderstanding','understanding',[3,9]],['setCourage','courage',[3,9]]]) {
      const block=node('div','sc-growth');
      const hint=node('small');
      bind(hint,()=>{
        const lp=party()?.people.get(String(p.id))||p;
        const val=num(lp[field]);
        let text;
        if (key==='setXp' && arc) {
          const xpList=arc.xpMilestones(lp,settlement());
          if (xpList) {
            const next=xpList.find(m=>m.xp>val);
            const cur=arc.current(lp);
            if (!cur.name && val>=2 && next) text='已达 2（采纳哲学） · 下一节点 '+next.xp+'（'+next.label+'）';
            else text=next?'下一节点 '+next.xp+'（'+next.label+'）':'已达退休节点';
          }
        }
        if (!text) {
          const next=marks.find(v=>v>val);
          text=next?'下一节点 '+next:'已达末节点';
        }
        if(hint.textContent!==text) hint.textContent=text;
      });
      block.append(counter(p,key),hint);
      g.append(block);
    }
    const w=p.weaponProficiency, weapon=panel('武器熟练度',null,target);
    const preview=w.weapon && cardButton('proficiencies',w.weapon);
    row(weapon,'武器',...(preview?[preview]:[]),action(p,preview?'更换':w.weapon?catalog.label('proficiencies',w.weapon):'选择武器',()=>
      pick('proficiencies',choices('proficiencies'),x=>send(p,'changeWeaponProf',[entryId(x)]))),
      action(p,'清空',()=>send(p,'changeWeaponProf',['']),!w.weapon));
    row(weapon,'熟练度',action(p,'−',()=>send(p,'decreaseWeaponProf'),w.rank<=0),node('b','',w.rank+' / 8'),
      action(p,'＋',()=>send(p,'increaseWeaponProf'),w.rank>=8));
    for (const [rank,body] of catalog.ranks(w.weapon)) {
      const desc=node('p','sc-effect sc-rank',(w.rank>=rank?'已达 ':'需 ')+rank+' 级 · '+body);
      desc.classList.toggle('sc-earned',w.rank>=rank);
      weapon.append(desc);
    }
    const earned=action(p,'本次已获得熟练度',()=>send(p,'setWeaponProficiencyEarned',[!w.earned]));
    weapon.append(earned);
    earned.className='sc-proficiency-earned';
    bind(earned,()=>{
      earned.setAttribute('aria-pressed',String(!!w.earned));
      earned.textContent=w.earned?'本次已获得熟练度':'本次未获得熟练度';
      earned.setAttribute('aria-label',name(p)+' · '+earned.textContent);
    });
    const affinity=panel('亲和',null,target);
    for (const [key,title] of Object.entries({red:'红',green:'绿',blue:'蓝'}))
      row(affinity,title,numberButton(p,title+'色亲和',()=>p.affinities[key],n=>send(p,'setAffinity',[key,n])));
    collection(p,'cursedItems',false,target); collection(p,'oncePerLifetime',false,target);
  }
  function state(p) {
    const armor=panel('护甲与伤势');
    armor.append(armorGrid(p));
    for (const [op,title] of [['decreaseAllArmor','全部 −1'],['increaseAllArmor','全部 +1'],['resetArmor','重置护甲']])
      armor.append(action(p,title,()=>{if (op!=='resetArmor'||confirm('确认重置所有部位的护甲？')) send(p,op);}));
    const block=panel('出征状态');
    toggle(p,block,'跳过下次狩猎',()=>p.skipNextHunt,()=>send(p,'toggleSkipNextHunt'));
    toggle(p,block,'休整',()=>p.unavailable,()=>send(p,'setUnavailable',[!p.unavailable]));
    toggle(p,block,'退休',()=>p.retired,()=>send(p,'toggleRetired'));
    toggle(p,block,'拥有终身重掷',()=>p.hasReroll,()=>send(p,'setHasReroll',[!p.hasReroll]));
    toggle(p,block,'重掷已用',()=>p.reroll,()=>send(p,'toggleReroll'),!p.hasReroll);
    if (local()) for (const [key,title] of Object.entries({canUseFightingArts:'可用战斗技艺',savior:'救世主',knockedDown:'倒地'}))
      toggle(p,block,title,()=>p[key],()=>{p[key]=!p[key];persist({id:p.id});});
    const actions=panel('生存行动');
    actions.classList.add('sc-learned');
    skillList(p,actions);
    const limits=panel('生存点、疯狂值与流血');
    toggle(p,limits,'可获得生存点',()=>p.canGainSurvival,()=>send(p,'setCanGainSurvival',[!p.canGainSurvival]));
    toggle(p,limits,'可花费生存点',()=>p.canSpendSurvival,()=>send(p,'toggleCanSpendSurvival'));
    toggle(p,limits,'可获得疯狂值',()=>p.canGainInsanity,()=>send(p,'setCanGainInsanity',[!p.canGainInsanity]));
    for (const [title,key,op,def] of [['生存点上限','survivalLimit','setSurvivorSurvivalLimit',party().settlement.survivalLimit],
      ['流血上限','bleedingLimit','setBleedingLimit',5]]) {
      row(limits,title,numberButton(p,title,()=>p[key]??def??0,n=>send(p,op,[n]),0,999,p[key]??def??'不限',p[key]==null),
        action(p,'恢复默认',()=>send(p,op,[null]),p[key]==null));
    }
    const stats=panel('永久属性与临时修正');
    for (const [key,title] of Object.entries(core.stats)) {
      const n=(field,op,caption)=>numberButton(p,title+caption,()=>p[field][key]??0,v=>send(p,op,[key,v]),-99,99);
      row(stats,title,node('small','','永久'),n('attributes','setStat','永久值'),node('small','','临时'),n('tempAttributes','setTempStat','临时修正'));
    }
  }
  function gear(p,target) {
    const wrap=panel('装备格',null,target), grid=node('div','sc-gear');
    const loadout=p.loadout;
    wrap.append(grid);
    const options=choices('gear');
    function set(i,j,x) {
      const item=x==null?null:typeof x==='string'?{name:x,location:'本机'}:x;
      send(p,'setLoadoutGear',[i,j,item]);
    }
    loadout.gear.forEach((line,i)=>line.forEach((item,j)=>{
      const cell=node('div'), title=item?label('gear',item):'＋';
      const b=action(p,title,()=>pick('gear',options,x=>set(i,j,x),local()));
      b.setAttribute('aria-label','装备格 '+(i*3+j+1)+' · '+title);
      cell.append(b);
      if (item) cell.append(action(p,'移除',()=>set(i,j,null)));
      grid.append(cell);
    }));
    const shown=new Set();
    for (const item of loadout.gear.flat()) {
      if (!item || shown.has(entryId(item))) continue;
      shown.add(entryId(item));
      const rule=effect('gear',item);
      if (rule) wrap.append(node('p','sc-effect',label('gear',item)+' · '+rule));
    }
    if (!local()) {
      wrap.append(node('p','sc-hint','可选择起始装备和聚落库存中的装备。装备效果以 Scribe 为准。'));
      return;
    }
    const presets=panel('本机配装方案',null,target);
    presets.firstChild.append(action(p,'保存当前配装',()=>textEdit('配装名称',()=>'',v=>{
      (p.presets??=[]).push({name:v,gear:structuredClone(loadout.gear)});persist({id:p.id});
    },60,true)));
    (p.presets||[]).forEach((x,i)=>row(presets,x.name,
      action(p,'应用',()=>{if(confirm('用该方案覆盖当前装备格？')){loadout.gear=structuredClone(x.gear);persist({id:p.id});}}),
      action(p,'删除',()=>{if(confirm('删除该配装方案？')){p.presets.splice(i,1);persist({id:p.id});}})));
    wrap.append(node('p','sc-hint','点格子添加或替换，装备效果请在状态页记录。'));
  }
  function profile(p) {
    const wrap=panel('个人档案');
    if (local()) {
      const edit=node('button','','编辑档案');edit.onclick=()=>openProfile(p);wrap.firstChild.append(edit);
    } else {
      textButton(p,wrap,'改名',()=>p.name,v=>send(p,'changeName',[v]),60,true);
      wrap.append(action(p,'切换性别',()=>send(p,'changeGender',[p.gender==='M'?'F':'M'])));
    }
    row(wrap,'姓名',node('b','',name(p)+(p.epithet?' · '+p.epithet:'')));
    row(wrap,'性别',node('span','',p.gender==='F'?'女':p.gender==='M'?'男':'未指定'));
    for (const [key,title] of Object.entries({father:'父亲',mother:'母亲'})) {
      const parent=party().people.get(String(p.parents?.[key]));
      row(wrap,title,node('span','',parent?name(parent):'未记录'));
    }
    if (p.dead) row(wrap,'死亡记录',node('span','',(p.timeOfDeath!==''?'灯年 '+p.timeOfDeath+'　':'')+(p.causeOfDeath||'死因未记录')));
    const memo=panel('备注');
    textButton(p,memo.firstChild,'编辑备注',()=>p.notes,v=>send(p,'editNote',[v]));
    memo.append(node('p','',p.notes||'暂无备注'));
    if (Array.isArray(p.log)&&p.log.length) {
      const log=panel('近期记录');
      for (const entry of p.log.slice(-30).reverse()) {
        if (!entry) continue;
        const values=Object.values(entry.a||{}).filter(v=>typeof v==='string'||typeof v==='number').join(' · ');
        const when=entry.ly!=null?'灯年 '+entry.ly:new Date(entry.t).toLocaleString('zh-CN');
        log.append(node('p','sc-hint',when+'　'+(entry.text||values||'事件 #'+entry.m)));
      }
    }
  }
  function render(update) {
    if(skills.open) {
      const current=party()?.people.get(skillOwner.id);
      if(!current) skills.close();
      else if(current!==skillOwner) openSkills(current);
      else updateValues(skills);
    }
    if (!dialog.open) return;
    const p=person();
    if (!p) return close();
    if (update?.id && update.id!==id) return;
    if (update?.snapshot && shown===p && tab!=='notes') return;
    shown=p;
    $('scDetailTitle').textContent=name(p);
    const warn=!p.dead&&issue?.(), status=$('scDetailStatus');
    status.textContent=p.dead?'死亡档案':local()?$('scStatus').textContent:warn||(active()?'Scribe · 联机修改直接写回主机':$('scStatus').textContent);
    if (warn) status.dataset.warn=''; else delete status.dataset.warn;
    if (update?.inline && tab!=='notes') return updateValues(sheet);
    const scroll=sheet.scrollTop;
    sheet.replaceChildren();
    for (const b of $('scTabs').children) b.setAttribute('aria-pressed',String(b.dataset.view===tab));
    if (tab==='traits') {
      knowledgePanel(p);
      for (const key of Object.keys(traits)) collection(p,key);
      sheet.append(node('p','sc-hint',local()?'可按名称或效果搜索扩展条目。随机抽取使用基础牌池。请在状态页记录数值变化。':'可选条目由当前聚落提供。请核对 Scribe 已结算的数值，避免重复修改。'));
    }
    if (tab==='growth') growth(p);
    if (tab==='state') state(p);
    if (tab==='gear') gear(p);
    if (tab==='notes') profile(p);
    sheet.scrollTop=scroll;
  }
  return {open,close,cancelEdit,render,label,collection,knowledgePanel,philosophyPanel,editNotes,cardButton,growth,gear,openSkills,referenceButton,foldButton};
};
