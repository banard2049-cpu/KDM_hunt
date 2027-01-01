(function() {
  'use strict';
  const E=window.LootEngine,$=id=>document.getElementById(id),key='kdm-loot-official-v1';
  const esc=s=>String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uid=()=>window.crypto?.randomUUID?.() || 'battle-'+Date.now()+'-'+Math.random().toString(36).slice(2);
  let data,store={schemaVersion:1,active:null,sessions:{}},ready,loadError='',selectedDeck='',selectedGroup='全部',selectedBoss='',selectedLevel='';
  const labels={'white-lion':'白狮','screaming-antelope':'尖叫羚羊','screaming-nukealope':'尖啸核变羚羊','phoenix':'凤凰','butcher':'屠夫','king-s-man':'王之禁卫','the-hand':'掌控者','watcher':'守望者','gold-smoke-knight':'金烟骑士','crimson-crocodile':'猩红鳄鱼','smog-singers':'烟雾歌者','king':'王','atnas':'甥啖老人','gambler':'赌徒','godhand':'神之手','killenium-butcher':'千宰屠夫','gorm':'格姆','flower-knight':'花骑士','dung-beetle-knight':'蜣螂骑士','spidicules':'针突蜘蛛','sunstalker':'逐日者','dragon-king':'龙王','lion-god':'狮之神','lion-knight':'狮骑士','manhunter':'猎人者','slenderman':'瘦长人','lonely-tree':'孤独之树','white-gigalion':'白色巨狮','black-knight':'黑骑士','bone-eaters':'食骨者'};
  const bossName=b=>labels[b.id]?labels[b.id]+' · '+b.name:b.name;
  function levelName(l){return /^Level \d+$/.test(l.name)?l.name.replace('Level ','等级 '):l.name==='Prologue'?'序章':l.name;}
  const current=()=>store.sessions[store.active];
  const card=cid=>E.card(data,current(),cid);
  const editorId=id=>'loot:'+id;
  const cardLabel=(name,deck)=>window.LootCardNames?.label(name,deck)||name;
  const renderStock=window.KDMLootStock?.mount(window.KDMScribeStock,current,
    ()=>window.KDMLootStock.describe(data,current(),E),cardLabel);
  if (renderStock) $('lootStock').hidden=false;
  const cardMatches=({name,deck},query)=>window.LootCardNames?.matches(name,query,deck)??name.toLowerCase().includes(query);
  function notice(text,error=false){$('lootNotice').textContent=text??'';$('lootNotice').classList.toggle('error',error);}
  function save(){
    try{localStorage.setItem(key,JSON.stringify(store));return true;}
    catch(e){notice('保存失败，当前结果仍在页面中。请立即导出战利品记录，避免关闭后丢失。',true);return false;}
  }
  function update(s,message){window.KDMShowdown?.battle(s);store.sessions[s.id]=s;store.active=s.id;render();if(save())notice(message);}
  function run(fn,message){try{update(fn(),message);}catch(e){render();notice(e.message,true);}}
  function show(page){
    if(page==='showdown')page='loot';
    document.body.classList.remove('showdown-mode');if(document.getElementById('showdownPage'))document.getElementById('showdownPage').hidden=true;
    document.body.classList.toggle('loot-mode',page==='loot');$('huntPage').hidden=page==='loot';$('lootPage').hidden=page!=='loot';
    for(const [id,mode] of [['goHunt','hunt'],['goLoot','loot']]){
      $(id).classList.toggle('primary',page===mode);
      $(id).setAttribute('aria-pressed',String(page===mode));
    }
    try{localStorage.setItem('kdm-page',page);}catch(_){}
    if(page==='loot'){if(data)render();else notice(loadError||'正在载入战利品牌库…',!!loadError);}
  }
  function battleOptions(){
    const deckOverrides={};
    for(const id of Object.keys(data.decks)){
      const config=window.KDMDecks?.get(editorId(id));
      if(config)deckOverrides[id]={counts:config.counts,cards:config.cards};
    }
    return {includeLumpOfAtnas:store.includeLumpOfAtnas===true,includePromoVermin:store.includePromoVermin===true,deckOverrides};
  }
  function registerCustomDecks(){
    const editor=window.KDMDecks;
    if(!editor)return;
    const optionNames={includeLumpOfAtnas:'加入甥啖肉块',includePromoVermin:'加入 Promo 寄生虫'};
    for(const deck of Object.values(data.decks)){
      editor.register({
        id:editorId(deck.id),group:'战利品',name:deck.name+' · '+deck.source.path.split('/')[0],
        description:'保存后，下次开始的新战斗会使用这副牌组。',
        cards:E.deckEntries(data,deck.id).map(({card,ids})=>{
          const sheet=data.sheets[card.sheet],setting=E.optionalSetting(card);
          return {
            id:card.id,name:cardLabel(card.name,card.deck),count:ids.length,
            detail:setting?'抽取此卡需启用「'+optionNames[setting]+'」':undefined,
            preview:sheet?.file?{src:sheet.file,cols:sheet.w,rows:sheet.h,col:card.col,row:card.row}:undefined
          };
        })
      });
    }
    const allButton=deckEditButton('lootDecksEdit','自定义战利品牌组',()=>{
      const boss=data.bosses.find(b=>b.id===selectedBoss);
      return boss?.resourceDeck||boss?.basicDeck||Object.keys(data.decks)[0];
    });
    $('lootIncludeLumpOfAtnas').closest('.loot-optional-switches').after(allButton);
    const selectedButton=deckEditButton('lootSelectedDeckEdit','编辑牌组',()=>selectedDeck);
    $('lootDeck').closest('label').after(selectedButton);
    window.addEventListener('kdm-deck-changed',event=>{
      if(event.detail?.id?.startsWith('loot:'))notice('战利品牌组已保存。下次新建战斗时生效。');
    });
  }
  function deckEditButton(id,label,selected){
    const button=document.createElement('button');
    button.type='button';button.id=id;button.textContent=label;button.className='loot-deck-edit';
    button.onclick=()=>window.KDMDecks.open(editorId(selected()));
    return button;
  }
  function selectors(){
    const query=$('lootSearch').value.trim().toLowerCase();
    const bosses=data.bosses.filter(b=>(selectedGroup==='全部'||b.group===selectedGroup)&&(!query||(bossName(b)+' '+b.aliases.join(' ')).toLowerCase().includes(query)));
    if(!bosses.some(b=>b.id===selectedBoss))selectedBoss=bosses[0]?.id||'';
    $('lootBoss').innerHTML=bosses.map(b=>`<option value="${esc(b.id)}">${esc(bossName(b))}</option>`).join('');$('lootBoss').value=selectedBoss;
    const boss=data.bosses.find(b=>b.id===selectedBoss);
    if(!boss?.levels.some(l=>l.id===selectedLevel))selectedLevel=boss?.levels[0]?.id||'';
    $('lootLevel').innerHTML=(boss?.levels||[]).map(l=>`<option value="${esc(l.id)}">${esc(levelName(l))}</option>`).join('');$('lootLevel').value=selectedLevel;
    $('lootNew').disabled=!boss;
    const l=boss?.levels.find(l=>l.id===selectedLevel);
    const hint=$('lootSelectionHint');if(hint){hint.textContent=l?'':'没有匹配的 Boss。';hint.hidden=!!l;}
  }
  function imageMarkup(cid,large=false){
    const c=card(cid),sh=data.sheets[c.sheet];
    if(c.photoId){
      const photo=window.KDMDecks?.image?.(c.photoId)||window.KDMDecks?.photo(c.photoId);
      const ratio=c.width/c.height;
      if(photo)return `<div class="loot-face loot-photo${large?' loot-face-large':''}" style="aspect-ratio:${Number.isFinite(ratio)&&ratio>0?ratio:.714}"><img src="${esc(photo)}" alt="${esc(c.name)}"></div>`;
    }
    if(!sh?.file)return `<div class="loot-face loot-missing">${esc(c.name)}<br>卡图缺失</div>`;
    if(sh.localPhoto)return `<div class="loot-face loot-photo${large?' loot-face-large':''}" style="aspect-ratio:${sh.aspect}"><img src="${esc(sh.file)}" alt="${esc(c.name)}" onerror="this.parentElement.classList.add('loot-missing');this.replaceWith(this.alt+' · 本机缺少卡图')"></div>`;
    const x=sh.w>1?c.col*100/(sh.w-1):0,y=sh.h>1?c.row*100/(sh.h-1):0;
    const ratio=sh.aspect || .714;
    return `<div class="loot-face${large?' loot-face-large':''}" role="img" aria-label="${esc(c.name)}" style="aspect-ratio:${ratio};background-image:url('${esc(sh.file)}');background-size:${sh.w*100}% ${sh.h*100}%;background-position:${x}% ${y}%"></div>`;
  }
  function ruleImageMarkup(file,alt,lazy=false){
    return `<span class="loot-rule-frame"><img ${lazy?'loading="lazy" ':''}src="${esc(file)}" alt="${esc(alt)}" onload="const wide=this.naturalWidth/this.naturalHeight>1.8;this.classList.toggle('wide-img',wide);this.parentElement.style.setProperty('--rule-aspect',this.naturalWidth/this.naturalHeight/(wide?2:1))" onerror="const note=document.createElement('p');note.className='muted';note.textContent='本机缺少规则页图片，请查看实体规则书。';this.closest('.loot-rule-preview').replaceWith(note)"></span>`;
  }
  function groupCards(ids){
    const groups=new Map();
    for(const cid of ids){
      const c=card(cid),id=c.photoId?'photo:'+c.photoId:'builtin:'+c.name;
      if(!groups.has(id))groups.set(id,[]);
      groups.get(id).push(cid);
    }
    return [...groups.values()];
  }
  function countBadge(count){return count>1?`<span class="loot-stack-count" aria-label="数量 ${count}">x${count}</span>`:'';}
  function stackSources(copies){
    return [...new Set(copies.map(id=>data.decks[card(id).deck].name))].join(' / ');
  }
  function cardCaption({name,deck}){
    const title=window.LootCardNames?.chinese(name,deck);
    return title
      ? `<b>${esc(title)}</b><small lang="en">${esc(name)}</small>`
      : `<b>${esc(name)}</b>`;
  }
  function stackMarkup(copies,discarded){
    const cid=copies[0],item=card(cid),label=cardLabel(item.name,item.deck);
    return `<article class="loot-card"><button class="loot-card-image" data-loot-zoom="${esc(cid)}" data-loot-source="${esc(stackSources(copies))}" aria-label="放大 ${esc(label)}">${imageMarkup(cid)}${countBadge(copies.length)}</button><div class="loot-card-caption">${cardCaption(item)}${discarded?'<span class="loot-discard-label">已弃置 · 本场不可再抽</span>':`<button data-loot-discard="${esc(copies.at(-1))}" aria-label="弃置一张 ${esc(label)}">弃置一张</button>`}</div></article>`;
  }
  function renderUndo(s){
    $('lootUndo').disabled=!s.history.length;$('lootUndo').textContent=s.history.length?'撤销：'+s.history.at(-1).label:'撤销上次操作';
  }
  // The first copy anchors the stack. Remove the last copy so interleaved stacks stay in order.
  function syncStacks(id,ids,empty,discarded=false){
    const grid=$(id);
    if(!ids.length){grid.innerHTML=empty;return;}
    if(grid.dataset.battle!==current().id){
      grid.replaceChildren();
      grid.dataset.battle=current().id;
    }
    const groups=groupCards(ids);
    const retained=new Set(groups.map(copies=>copies[0]));
    const existing=new Map();
    for(const el of grid.querySelectorAll('.loot-card')){
      const cid=el.querySelector('[data-loot-zoom]').dataset.lootZoom;
      if(retained.has(cid))existing.set(cid,el);
      else el.remove();
    }
    if(!existing.size)grid.replaceChildren();
    let previous=null;
    for(const copies of groups){
      const first=copies[0],el=existing.get(first);
      const target=previous?previous.nextElementSibling:grid.firstElementChild;
      if(!el){
        const template=document.createElement('template');
        template.innerHTML=stackMarkup(copies,discarded);
        previous=grid.insertBefore(template.content.firstElementChild,target);
      }else{
        if(el!==target)grid.insertBefore(el,target);
        if(el.dataset.count===String(copies.length)){
          previous=el;
          continue;
        }
        const badge=el.querySelector('.loot-stack-count');
        if(copies.length===1)badge?.remove();
        else if(!badge)el.querySelector('.loot-card-image').insertAdjacentHTML('beforeend',countBadge(copies.length));
        else if(badge.textContent!=='x'+copies.length)badge.outerHTML=countBadge(copies.length);
        if(!discarded)el.querySelector('[data-loot-discard]').dataset.lootDiscard=copies.at(-1);
        el.querySelector('[data-loot-zoom]').dataset.lootSource=stackSources(copies);
        previous=el;
      }
      previous.dataset.count=copies.length;
    }
  }
  // Apply the same display filter to previews and notes from saved battles.
  const showRewardNote=text=>text!=='胜利后记录 +2 狩猎经验与 +1 武器熟练度。首次击败时，在巨石阵底部加入「巨石阵高温区」。';
  function stepsText(steps){
    return (steps||[]).map(s=>{
      const count=typeof s.count==='object'?'指定数量':s.count??1;
      switch(s.op){
        case 'draw': return `${count} 张${s.deck==='basic'?'基础资源':s.deck==='monster'?'怪物资源':data.decks[s.deck]?.name||s.deck}`;
        case 'take': return `${count} 张 ${cardLabel(s.name,s.deck)}`;
        case 'roll': return `掷 d${s.sides||10}${s.bonus==='level'?' + Boss 等级':''} 查奖励表`;
        case 'repeat':
          if(s.count?.input==='kills' && s.steps.length===1 && s.steps[0].op==='roll'){
            return `每击败 1 名食骨者，掷 1 次 d${s.steps[0].sides||10}`;
          }
          return stepsText(s.steps);
        case 'chosen': return '获得 1 张所选资源';
        case 'if': return '按所选条件结算';
        case 'note': return showRewardNote(s.text)?s.text?.trim():'';
      }
    }).filter(Boolean).join('；');
  }
  function choiceOptions(input,s){
    const {boss}=E.context(data,s),ids=input.deck==='strange'?Object.values(data.decks).filter(d=>d.kind==='strange').map(d=>d.id):[input.deck==='monster'?boss.resourceDeck:input.deck];
    return ids.flatMap(id=>E.available(data,s,id)).map(cid=>{const c=E.card(data,s,cid);return `<option value="${esc(cid)}">${esc(cardLabel(c.name,c.deck))} · ${esc(data.decks[c.deck].name)}</option>`;}).join('');
  }
  function renderInputs(rule,s){
    $('lootConditions').innerHTML=(rule.inputs||[]).map(i=>i.type==='boolean'?`<label class="loot-input">${esc(i.label)}<select data-loot-input="${esc(i.key)}"><option value="">请选择</option><option value="yes">是</option><option value="no">否</option></select></label>`:i.type==='card'?`<label class="loot-input">${esc(i.label)}<select data-loot-input="${esc(i.key)}"><option value="">请选择</option>${choiceOptions(i,s)}</select></label>`:i.type==='deck'?`<label class="loot-input">${esc(i.label)}<select data-loot-input="${esc(i.key)}"><option value="">请选择</option>${Object.values(data.decks).filter(d=>d.kind==='monster').map(d=>`<option value="${esc(d.id)}">${esc(d.name)} · ${esc(d.source.path)}</option>`).join('')}</select></label>`:`<label class="loot-input">${esc(i.label)}<input data-loot-input="${esc(i.key)}" type="number" min="${i.min??0}" max="${i.max??99}" step="1" placeholder="请输入"></label>`).join('');
    $('lootConditions').querySelectorAll('input,select').forEach(n=>{
      const key=n.dataset.lootInput;
      const def=(rule.inputs||[]).find(i=>i.key===key);
      const value=(s.pending?.inputs||s.rewardInputs||s.draftInputs||{})[key];
      if(value!==undefined)n.value=typeof value==='boolean'?(value?'yes':'no'):value;
      const staleCard=!!(s.pending&&!s.claimed&&def?.type==='card'&&(!value||!Array.from(n.options).some(o=>o.value===String(value))));
      n.disabled=!!s.claimed||(!!s.pending&&!staleCard);
    });
  }
  function renderDeckGallery(){
    const panel=$('lootDeckGallery'),grid=$('lootDeckCards'),s=current();
    if(!panel.open||!s){grid.innerHTML='';return;}
    const remaining=E.available(data,s,selectedDeck),query=$('lootCardSearch').value.trim().toLowerCase();
    const visible=remaining.filter(cid=>cardMatches(card(cid),query));
    grid.innerHTML=groupCards(visible).map(copies=>{
      const cid=copies[0];
      const label=cardLabel(card(cid).name,card(cid).deck);
      return `<article class="loot-card"><button class="loot-card-image" data-loot-zoom="${esc(cid)}" data-loot-source="${esc(stackSources(copies))}" aria-label="放大 ${esc(label)}">${imageMarkup(cid)}${countBadge(copies.length)}</button><div class="loot-card-caption">${cardCaption(card(cid))}<button class="primary" data-loot-add="${esc(cid)}" aria-label="加入一张 ${esc(label)}">加入一张</button></div></article>`;
    }).join('')||`<p class="muted">${remaining.length?'没有匹配的卡牌，请修改搜索词。':'当前牌库已无剩余卡牌。'}</p>`;
  }
  const coreVermin='kingdom-death-monster-archive--core-vermin';
  const quickButtons=document.querySelectorAll('#drawPanel [data-quick]');
  function quickDeck(boss,key){
    return {monster:boss.resourceDeck,basic:boss.basicDeck,vermin:coreVermin}[key];
  }
  function renderDeck(){
    const s=current();if(!s)return;
    const {boss}=E.context(data,s),defaults=boss.defaultDecks;
    for(const button of quickButtons){
      const id=quickDeck(boss,button.dataset.quick);
      const left=id?E.available(data,s,id).length:0;
      button.disabled=!left;
      button.querySelector('small').textContent=id?`剩 ${left} 张`:'无专属牌库';
    }
    const list=[...new Set([...defaults,coreVermin,...Object.keys(s.piles),...Object.keys(data.decks)])].filter(id=>data.decks[id]);
    if(!list.includes(selectedDeck))selectedDeck=boss.resourceDeck||boss.basicDeck||list[0];
    $('lootDeck').innerHTML=list.map(id=>`<option value="${esc(id)}">${defaults.includes(id)?'★ ':''}${esc(data.decks[id].name)} · ${E.available(data,s,id).length} 张 · ${esc(data.decks[id].source.path.split('/')[0])}</option>`).join('');$('lootDeck').value=selectedDeck;
    const remaining=E.available(data,s,selectedDeck),query=$('lootCardSearch').value.trim().toLowerCase();
    $('lootCard').innerHTML=groupCards(remaining).map(ids=>({ids,c:card(ids[0])})).filter(({c})=>cardMatches(c,query)).map(({ids,c})=>`<option value="${esc(ids[0])}">${esc(cardLabel(c.name,c.deck))}${c.photoId?' · 照片':''} × ${ids.length}</option>`).join('');
    $('lootTake').disabled=!$('lootCard').value;$('lootDraw').disabled=!remaining.length;
    $('lootRemaining').textContent=`剩余 ${remaining.length} / ${E.deckCards(data,s,selectedDeck).length} 张`;
    $('lootDeckGalleryCount').textContent=remaining.length;
    renderDeckGallery();
  }
  let starvation=null;
  function renderStarvation(){
    const el=$('lootStarvation');
    el.hidden=!starvation||starvation.id!==store.active;
    el.textContent=el.hidden?'':starvationText(starvation.roll);
  }
  function setStarvation(id,roll){
    starvation=roll?{id,roll}:null;
    renderStarvation();
  }
  function render(){
    renderStarvation();
    if(!data)return;
    $('lootIncludeLumpOfAtnas').checked=store.includeLumpOfAtnas===true;
    $('lootIncludePromoVermin').checked=store.includePromoVermin===true;
    $('lootQuality').value=localStorage.getItem('kdm-rulebook-version')==='hd'?'hd':'standard';
    selectors();
    const sessions=Object.values(store.sessions).sort((a,b)=>b.createdAt-a.createdAt);
    $('lootSessions').innerHTML='<option value="">选择已有战斗记录</option>'+sessions.map(s=>{const {boss,level}=E.context(data,s);return `<option value="${esc(s.id)}">${s.source==='hunt'?'狩猎':'手动'} · ${esc(bossName(boss))} ${esc(levelName(level))} · ${new Date(s.createdAt).toLocaleString()} · 持有 ${s.held.length} 张</option>`;}).join('');$('lootSessions').value=store.active||'';
    const s=current();window.KDMShowdown?.battle(s);$('lootBattle').hidden=!s;$('lootEmpty').hidden=!!s;$('lootExport').disabled=!sessions.length;
    if(!s){
      const b=data.bosses.find(x=>x.id===selectedBoss),l=b?.levels.find(x=>x.id===selectedLevel);
      $('lootSelection').textContent=b&&l ? bossName(b)+' · '+levelName(l) : '选择 Boss 和等级，开始新战斗。';
      const hd=localStorage.getItem('kdm-rulebook-version')==='hd';
      const allRules=(hd&&l?.rule?.hdFiles)||l?.rule?.files||[l?.rule?.file].filter(Boolean);
      const isCrocPrologue=b?.id==='crimson-crocodile'&&l?.id==='prologue-crimson-crocodile';
      const files=(isCrocPrologue&&allRules.length>1?[allRules[1]]:allRules).filter(Boolean);
      const d=$('lootRules')?.closest('details'); if(d)d.open=true;
      if($('lootRules'))$('lootRules').innerHTML=files.map(f=>`<button class="loot-rule-preview" data-loot-rule="${esc(f)}">${ruleImageMarkup(f,'奖励规则')}</button>`).join('');
      const preview=$('lootPreStartRules');
      if(preview){
        preview.hidden=!files.length;
        const grid=preview.querySelector('.loot-rule-grid');
        if(grid)grid.innerHTML=files.map((f,i)=>`<button class="loot-rule-preview" data-loot-rule="${esc(f)}">${ruleImageMarkup(f,(l?.rule?.title||'奖励规则')+' · 规则页 '+(i+1),true)}<span>放大</span></button>`).join('');
      }
      return;
    }
    const preview=$('lootPreStartRules');if(preview)preview.hidden=true;
    const {boss,level}=E.context(data,s),r=level.reward;
    $('battleTitle').textContent=bossName(boss)+' · '+levelName(level);
    $('lootRewardDescription').textContent=r.description||r.note||stepsText(r.steps);
    $('lootClaim').disabled=s.claimed||r.type==='manual';$('lootClaim').textContent=s.claimed?'战后奖励已领取':s.pending?'继续领取已生成的奖励':'抽取战后奖励';
    renderUndo(s);
    renderInputs(r,s);
    const rolls=[...s.rolls,...(s.pending?.rolls||[])];
    $('lootRolls').innerHTML=rolls.map(x=>`<span class="loot-roll">${esc(x.label)}：d${x.sides} = <b>${x.raw}</b>${x.bonus?` + ${x.bonus} = <b>${x.total}</b>`:''}</span>`).join('');
    $('lootNotes').textContent=[...s.notes,...(s.pending?.notes||[])].filter(showRewardNote).join('\n');
    const hd=localStorage.getItem('kdm-rulebook-version')==='hd';$('lootQuality').value=hd?'hd':'standard';
    const rules=(hd&&level.rule?.hdFiles)||level.rule?.files||[level.rule?.file].filter(Boolean);
    const isCrocPrologue=boss.id==='crimson-crocodile'&&level.id==='prologue-crimson-crocodile';
    const sideRule=(isCrocPrologue&&rules.length>1?[rules[1]]:rules.length?rules:[level.rule?.file]).filter(Boolean);
    const rulesDetails=$('lootRules')?.closest('details');if(rulesDetails)rulesDetails.open=true;
    $('lootRules').innerHTML=sideRule.map((file,i)=>`<button class="loot-rule-preview" data-loot-rule="${esc(file)}">${ruleImageMarkup(file,level.rule?.title||'奖励规则',true)}</button>`).join('')||'<p class="muted">模组未提供此条目的可用规则页，请按实体规则结算。</p>';
    renderResources(s);
    renderDeck();
  }
  function renderResources(s){
    renderStock?.();
    $('lootHeldCount').textContent=s.held.length;$('lootDiscardedCount').textContent=s.discarded.length;
    const isMonster=cid=>['monster','strange'].includes(data.decks[card(cid).deck].kind);
    const monsterCards=s.held.filter(isMonster),basicCards=s.held.filter(cid=>!isMonster(cid));
    $('lootHeldMonsterCount').textContent=monsterCards.length;
    $('lootHeldBasicCount').textContent=basicCards.length;
    syncStacks('lootHeldMonster',monsterCards,s.held.length?'<p class="muted">尚未获得怪物资源。</p>':'<div class="loot-empty">暂无卡牌</div>');
    syncStacks('lootHeldBasic',basicCards,s.held.length?'<p class="muted">尚未获得通用资源。</p>':'');
    syncStacks('lootDiscarded',s.discarded,'<p class="muted">本场还没有弃牌。</p>',true);
  }
  function changeDiscard(cid){
    if(current()?.pending){
      run(()=>cid===undefined?E.undo(current()):E.discard(data,current(),cid),cid===undefined?'已撤销上次操作。':'已弃置。本场不会再抽到这张卡，可撤销误操作。');
      return;
    }
    try{
      const s=cid===undefined?E.undo(current()):E.discard(data,current(),cid);
      store.sessions[s.id]=s;
      renderResources(s);
      renderUndo(s);
      const option=$('lootSessions').selectedOptions[0];
      if(option)option.textContent=option.textContent.replace(/持有 \d+ 张$/,'持有 '+s.held.length+' 张');
      if(save())notice(cid===undefined?'已撤销上次操作。':'已弃置。本场不会再抽到这张卡，可撤销误操作。');
    }catch(e){render();notice(e.message,true);}
  }
  function startManual(){
    if(!selectedBoss)return;
    selectedDeck='';
    try {
      const battle=E.create(data,selectedBoss,selectedLevel,uid(),'manual',battleOptions());
      update(battle,'');
      window.KDMScribePhase?.('arrive',battle);
    } catch(e) {render();notice(e.message,true);}
  }
  function claim(){
    const s=current();if(!s)return;
    try{
      const {level}=E.context(data,s),inputs={};
      for(const input of level.reward.inputs||[]){const el=$('lootConditions').querySelector(`[data-loot-input="${input.key}"]`);if(!el.value&&!s.pending)throw new Error('请先填写：'+input.label);inputs[input.key]=input.type==='boolean'?el.value==='yes':['deck','card'].includes(input.type)?el.value:Number(el.value);}
      // Persist dice before trying to deal, so insufficient cards and reloads
      // cannot silently reroll an already generated reward.
      const prepared=E.prepare(data,s,inputs);store.sessions[s.id]=prepared;if(!save())return;
      const claimed=E.claim(data,prepared);update(claimed);
    }catch(e){render();notice(e.message,true);}
  }
  function modal(content,title,source){
    const heading=$('lootModalTitle');
    heading.textContent=title;
    if(source){
      const line=document.createElement('small');
      line.textContent='来源：'+source;
      heading.append(line);
    }
    $('lootModalContent').innerHTML=content;
    $('lootModal').showModal();
  }
  function exportAll(){
    const url=URL.createObjectURL(new Blob([JSON.stringify(store,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='kdm-loot-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function encounter(hunt){
    await ready;if(!data){show('loot');return;}
    const {boss,level}=E.huntSelection(data,hunt)||{};
    if(!boss||!level){show('loot');notice('未找到这次狩猎对应的战利品等级，请手动选择；没有替换为其他等级。',true);return;}
    if(!hunt.battleId)hunt.battleId=uid();
    const id=hunt.battleId;
    if(!store.sessions[id]){
      if(hunt.lootBattle?.id===id){try{E.validate(data,hunt.lootBattle);store.sessions[id]=hunt.lootBattle;}catch(_){show('loot');notice('关联战利品存档损坏，已保留原存档，请导出检查。',true);return;}}
      else{try{store.sessions[id]=E.create(data,boss.id,level.id,id,'hunt',battleOptions());}catch(e){show('loot');notice('无法创建战利品记录：'+e.message,true);return;}}
    }
    window.KDMShowdown?.encounter(hunt);
    store.active=id;selectedBoss=boss.id;selectedLevel=level.id;selectedGroup='全部';$('lootGroup').value='全部';$('lootSearch').value='';selectedDeck='';
    show('loot');if(save())notice('已从狩猎载入，获胜后领取奖励。');
  }
  async function restore(hunt){
    await ready;
    if(!data||!hunt?.encountered||!hunt?.battleId)return;
    const id=hunt.battleId;
    if(!store.sessions[id]){
      if(hunt.lootBattle?.id===id){
        try{E.validate(data,hunt.lootBattle);store.sessions[id]=hunt.lootBattle;}catch(_){return;}
      }else{
        const {boss,level}=E.huntSelection(data,hunt)||{};
        if(!boss||!level)return;
        try{store.sessions[id]=E.create(data,boss.id,level.id,id,'hunt',battleOptions());}catch(_){return;}
      }
      if(!store.active){store.active=id;selectedBoss=store.sessions[id].bossId;selectedLevel=store.sessions[id].levelId;}
      render();
      save();
    }
  }
  async function init(){
    try{
      // Try multiple paths for Android/Web compatibility
      let response;
      const origin=window.location.origin;
      const pathname=window.location.pathname;
      const base=pathname.substring(0,pathname.lastIndexOf('/')+1);
      const paths=[
        'data/loot.json',
        './data/loot.json',
        base+'data/loot.json',
        '/data/loot.json',
        origin+'/data/loot.json'
      ];
      let lastError='',triedPaths=[],lastResponse=null;
      for(const path of paths){
        triedPaths.push(path);
        try{
          response=await fetch(path);
          lastResponse=response;
          console.log(`[Loot] Tried ${path}: status=${response.status}, type=${response.headers.get('content-type')}`);
          if(response.ok){
            const text=await response.text();
            console.log(`[Loot] Response size: ${text.length} bytes`);
            data=JSON.parse(text);
            console.log('[Loot] Successfully loaded from:',path);
            break;
          }
          lastError=`HTTP ${response.status}`;
        }catch(e){
          console.error(`[Loot] Error loading ${path}:`,e.message);
          lastError=e.message;
          continue;
        }
      }
      if(!data){
        console.error('[Loot] Failed to load. Tried:',triedPaths);
        console.error('[Loot] origin:',origin,'pathname:',pathname,'base:',base);
        console.error('[Loot] Last response:',lastResponse);
        throw new Error(`牌库文件载入失败 (${lastError})`);
      }
      await window.KDMDecks?.ready;
      registerCustomDecks();
      const raw=localStorage.getItem(key);
      if(raw){
        const saved=JSON.parse(raw);if(saved.schemaVersion!==1||!saved.sessions)throw new Error('战利品存档格式无法识别');
        const validSessions={};let skipped=0; for(const s of Object.values(saved.sessions)){try{E.validate(data,s);validSessions[s.id]=s;}catch(_){skipped++;}} saved.sessions=validSessions; if(saved.active&&!validSessions[saved.active])saved.active=null; store=saved; if(skipped)loadError='已跳过 '+skipped+' 场使用旧版牌库的战斗记录；可重新开始战斗。';
      }
      $('lootGroup').innerHTML=['全部','基础','赌博','12扩','其他官方扩'].map(g=>`<option>${g}</option>`).join('');
      selectedBoss=current()?.bossId||'white-lion';selectedLevel=current()?.levelId||'level-1';
      render();
      notice(loadError||'');
      if(localStorage.getItem('kdm-page')==='loot')show('loot');
    }catch(e){loadError='战利品载入失败：'+e.message+'。原存档未修改。';data=null;notice(loadError,true);$('lootNew').disabled=true;}
  }
  for(const [id,key,label] of [['lootIncludePromoVermin','includePromoVermin','Promo寄生虫']])$(id).onchange=e=>{store[key]=e.target.checked;if(save())notice('新战斗将'+(e.target.checked?'加入':'不加入')+label+'；已有战斗保持原设置。');};
  // random-terrain module, so hand the change over to it.
  $('lootIncludeLumpOfAtnas').onchange=e=>{store.includeLumpOfAtnas=e.target.checked;if(save())notice('新战斗将'+(e.target.checked?'加入':'不加入')+'甥啖肉块；已有战斗保持原设置。');};
  $('goLoot').onclick=()=>show('loot');$('goHunt').onclick=()=>show('hunt');$('lootNew').onclick=startManual;
  $('lootGroup').onchange=e=>{selectedGroup=e.target.value;render();};$('lootSearch').oninput=render;
  $('lootBoss').onchange=e=>{selectedBoss=e.target.value;selectedLevel='';render();};$('lootLevel').onchange=e=>{selectedLevel=e.target.value;render();};
  $('lootSessions').onchange=e=>{if(!e.target.value)return;store.active=e.target.value;const s=current();selectedBoss=s.bossId;selectedLevel=s.levelId;selectedGroup='全部';$('lootGroup').value='全部';$('lootSearch').value='';selectedDeck='';render();save();window.KDMShowdown?.battle(s);notice('已恢复这场战斗。');};
  $('lootClaim').onclick=claim;$('lootUndo').onclick=()=>!current().pending&&current().history.at(-1)?.label==='弃置'?changeDiscard():run(()=>E.undo(current()),'已撤销上次操作。');
  $('lootDeck').onchange=e=>{selectedDeck=e.target.value;renderDeck();};$('lootCardSearch').oninput=renderDeck;
  $('lootDeckGallery').ontoggle=renderDeckGallery;
  for(const button of quickButtons)button.onclick=()=>run(()=>{
    const s=current(),{boss}=E.context(data,s);
    return E.draw(data,s,quickDeck(boss,button.dataset.quick),1);
  },'已补抽一张。');
  $('lootDraw').onclick=()=>run(()=>E.draw(data,current(),selectedDeck,Number($('lootCount').value)),'已补抽卡牌。');
  $('lootTake').onclick=()=>run(()=>E.take(data,current(),$('lootCard').value),'已获得指定卡牌。');$('lootExport').onclick=exportAll;
  $('lootPage').addEventListener('click',e=>{
    const add=e.target.closest('[data-loot-add]');
    if(add){run(()=>E.take(data,current(),add.dataset.lootAdd),'已加入这张卡牌。');return;}
    const discard=e.target.closest('[data-loot-discard]'),zoom=e.target.closest('[data-loot-zoom]'),rule=e.target.closest('[data-loot-rule]');
    if(discard)changeDiscard(discard.dataset.lootDiscard);
    if(zoom){
      const {lootZoom:cid,lootSource}=zoom.dataset;
      modal(imageMarkup(cid,true),cardLabel(card(cid).name,card(cid).deck),lootSource);
    }
    if(rule)modal(`<img class="loot-rule-full" src="${esc(rule.dataset.lootRule)}" alt="奖励规则原图">`,'奖励规则原图');
  });
  $('lootConditions').addEventListener('change',e=>{
    const s=current(),key=e.target.dataset.lootInput;if(!s||!key||s.claimed||s.pending)return;
    const input=E.context(data,s).level.reward.inputs.find(i=>i.key===key);s.draftInputs||={};
    if(e.target.value==='')delete s.draftInputs[key];else s.draftInputs[key]=input.type==='boolean'?e.target.value==='yes':input.type==='number'?Number(e.target.value):e.target.value;
    save();
  });
  $('lootModalClose').onclick=()=>$('lootModal').close();$('lootModal').addEventListener('click',e=>{if(e.target===$('lootModal'))$('lootModal').close();});
  $('lootQuality').onchange=e=>{const control=$('rulebookVersion');control.value=e.target.value;control.onchange({target:control});};
  window.KDMLoot={setStarvation,encounter,show,refresh:render,async currentBattle(){await ready;return current();},snapshot(hunt){const s=store.sessions[hunt?.battleId];return s?JSON.parse(JSON.stringify(s)):null;},restore};
  ready=init();
  ready.then(()=>window.KDMScribePhases?.follow(monster=>{
    if(!data)return;
    const target=window.KDMScribePhases.selection(monster,data.bosses);
    if(!target)return;
    selectedGroup=$('lootGroup').value='全部';
    $('lootSearch').value='';
    selectedBoss=target.boss.id;
    selectedLevel=target.level.id;
    render();
  }));
})();


