(function(root, factory) {
  if (typeof module==='object' && module.exports) module.exports=factory(require('./scribe-loot-map.js'));
  else root.KDMLootStock=factory(root.ScribeLootMap);
})(typeof window==='object'?window:this, function(catalog) {
  'use strict';

  function describe(data,session,engine) {
    return [...new Set(session.held)].map(cid=>{
      const card=engine.card(data,session,cid);
      let deck=data.decks[card.deck];
      if (deck.reserveFor) deck=data.decks[deck.reserveFor];
      const kind=deck.kind==='gear'?'gear':'resources';
      const name=card.name.trim();
      const entry=Object.hasOwn(catalog[kind],name)?catalog[kind][name]:null;
      return {cid,kind,name,entry};
    });
  }

  const receiptKey=(sid,battle)=>'kdm-scribe-loot-v1:'+JSON.stringify([sid,battle]);
  function read(storage,key) {
    const raw=storage.getItem(key);
    if (raw===null) return {};
    const book=JSON.parse(raw);
    if (!book || typeof book!=='object' || Array.isArray(book)) throw Error('无法读取入库记录。');
    return book;
  }
  const quantity=(stock,row)=>stock?.[row.kind]?.[row.deck]?.[row.id];

  function plan(cards,stock,book) {
    return cards.map(card=>{
      const [deck,id,title,custom,alternate,fallback]=card.entry||[];
      const row={...card,deck,id,title,custom};
      if (alternate && !Number.isInteger(quantity(stock,row)) &&
          Number.isInteger(quantity(stock,{...row,id:alternate}))) row.id=alternate;
      if (fallback && !Number.isInteger(quantity(stock,row))) {
        const extra={...row,id:fallback,deck:card.kind==='gear'?'Rare Gear':'Strange',custom:true};
        if (Number.isInteger(quantity(stock,extra))) Object.assign(row,extra);
      }
      const receipt=book[card.cid];
      // An expansion enabled later may provide a different native slot. Keep
      // the original destination on receipts, especially during reconciliation.
      if (receipt?.id) Object.assign(row,{deck:receipt.deck,id:receipt.id,custom:receipt.custom});
      const before=quantity(stock,row);
      const state=receipt ? (receipt.done?'done':'check') :
        !card.entry?'unknown':!stock?'offline':
        !Number.isInteger(before)?(custom?'custom':'missing'):'ready';
      return {...row,state,before,receipt};
    });
  }

  // A file for Scribe's Custom Expansions importer, with no settlement data.
  // Keep stable item IDs so a reconnect can identify each imported slot.
  function supplement(stock,id) {
    const expansion={
      id,name:'KDM Hunt Loot · '+id.slice(0,6),version:'1.0.0',description:'Additional storage entries for KDM Hunt',
      releaseNote:'',innovations:[],innovationConfig:{},disorders:[],disorderConfig:{},
      fightingArts:[],fightingArtConfig:{},abilities:[],abilityConfig:{},severeInjuries:[],
      severeInjuryConfig:{},locations:[],locationConfig:{},resourceConfig:{},gearConfig:{},
      weaponProfs:[],weaponProfConfig:{},armorSets:[],armorSetConfig:{},settlementEvents:[],
      settlementEventConfig:{},showdowns:{},nemesisEncounters:{},storyEvents:{},timeline:{},
      milestones:{},patterns:{}
    };
    const added=new Set();
    for (const kind of ['resources','gear']) {
      const cards=Object.values(catalog[kind]).map(entry=>({kind,entry}));
      for (const row of plan(cards,stock,{})) {
        if (row.state!=='custom' && row.state!=='missing') continue;
        const key=row.custom?row.id:row.entry[5];
        if (added.has(key)) continue;
        const gear=kind==='gear';
        const deck=row.custom?row.deck:gear?'Rare Gear':'Strange';
        const config=gear?expansion.gearConfig:expansion.resourceConfig;
        const item={id:key,title:row.title,description:'',expansion:id};
        if (!gear) item.keywords=[];
        (config[deck]??={})[key]=item;
        added.add(key);
      }
    }
    return {file:{version:'2.59.0',expansion},count:added.size};
  }

  async function exportKit(file) {
    const json=JSON.stringify(file,null,2);
    const cap=window.Capacitor;
    if (cap?.isNativePlatform?.()) {
      const plugin=cap.Plugins?.ScribeClient || cap.registerPlugin('ScribeClient');
      return plugin.exportLoot({json});
    }
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
    link.download='KDM-Hunt-Inventory.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }

  function batches(plan) {
    const resources=new Map(), gear=[], groups=new Map();
    for (const row of plan) {
      if (row.state!=='ready') continue;
      const {kind,deck,id}=row;
      const key=JSON.stringify([kind,deck,id]);
      if (!groups.has(key)) groups.set(key,[]);
      const copies=groups.get(key);
      copies.push(row);
      if (kind==='gear') gear.push({action:'increaseGear',values:[deck,id],rows:[row]});
      else resources.set(key,copies);
    }
    const queue=[], all=[...resources.values()];
    for (let i=0;i<all.length;i+=48) {
      const chunk=all.slice(i,i+48);
      const values=chunk.map(group=>({deck:group[0].deck,id:group[0].id,count:group.length}));
      queue.push({action:'increaseResourcesBatch',values:[values],rows:chunk.flat()});
    }
    return {queue:queue.concat(gear),groups};
  }

  function save(storage,key,book) {
    try { storage.setItem(key,JSON.stringify(book)); }
    catch { throw Error('无法保存入库记录，已停止发送。请检查本机可用空间。'); }
  }

  async function transfer(bridge,storage,sid,battle,cards,progress,stillCurrent) {
    const key=receiptKey(sid,battle);
    const before=await bridge.refresh(sid);
    if (before.id!==sid || !stillCurrent()) throw Error('聚落或持牌已变化，请重新核对。');
    const book=read(storage,key);
    const {queue,groups}=batches(plan(cards,before.inventory,book));
    if (!queue.length) return 0;
    let sent=0;
    for (const packet of queue) {
      if (!stillCurrent()) throw Error('持牌已变化，已停止发送。请核对已发出的卡牌。');
      // Keep the receipt separate from undoable battle state. Never retry an
      // increment automatically if the app stopped between write and readback.
      for (const {cid,deck,id,custom,before} of packet.rows) book[cid]={deck,id,custom,before,done:false};
      save(storage,key,book);
      await bridge.write(sid,packet.action,packet.values);
      sent+=packet.rows.length;
      progress(sent);
    }
    const after=await bridge.refresh(sid);
    if (after.id!==sid) throw Error('目标聚落已切换，请核对原聚落的库存。');
    let verified=0;
    for (const group of groups.values()) {
      if (quantity(after.inventory,group[0])!==group[0].before+group.length) continue;
      for (const row of group) book[row.cid].done=true;
      verified+=group.length;
    }
    save(storage,key,book);
    return verified;
  }

  function mount(bridge,getBattle,getCards,label) {
    const $=id=>document.getElementById(id);
    const send=$('lootStockSend'), status=$('lootStockStatus'), details=$('lootStockDetails');
    const extras=$('lootStockExtras'), download=$('lootStockDownload');
    let busy=false, message='', lastKey, kit, lastInventory, canSend=false;
    const stateNames={ready:'待入库',done:'已入库',check:'待核对',missing:'未启用或未解锁',
      custom:'需启用补充包',unknown:'未匹配',offline:'未连接'};
    const elem=(tag,text)=>{
      const el=document.createElement(tag);
      el.textContent=text;
      return el;
    };
    function correct(key,row,done) {
      if (busy || !confirm('已在 Scribe 核实「'+row.title+'」这张牌'+
          (done?'已经入库？':'没有入库？下次点入库会重新发送。'))) return;
      try {
        const book=read(localStorage,key);
        if (book[row.cid] && !book[row.cid].done) {
          if (done) book[row.cid].done=true;
          else delete book[row.cid];
          save(localStorage,key,book);
        }
        message='';
        render();
      } catch(e) { status.textContent=e.message; }
    }
    function detailRows(rows,key) {
      const list=$('lootStockList'), grouped=new Map();
      list.replaceChildren();
      for (const row of rows) {
        const id=JSON.stringify([row.kind,row.id,row.name,row.state,row.state==='check'?row.cid:null]);
        if (!grouped.has(id)) grouped.set(id,{row,count:0});
        grouped.get(id).count++;
      }
      for (const {row,count} of grouped.values()) {
        const line=elem('li','');
        const target=row.title?row.deck+' / '+row.title:'无对应的库存名';
        const half=row.title==='Iron Hand (Left)'?'铁手（左）':row.title==='Iron Hand (Right)'?'铁手（右）':null;
        const name=elem('span',(half?half+' · '+row.name:label(row.name))+(count>1?' × '+count:''));
        name.append(elem('small',target+(row.custom?' · KDM Hunt Loot':'')));
        line.append(name,elem('b',stateNames[row.state]));
        line.dataset.state=row.state;
        if (row.state==='check') {
          const controls=elem('div','写入前 '+row.receipt.before+' · 当前 '+(row.before??'未知'));
          for (const done of [true,false]) {
            const btn=elem('button',done?'已核对入库':'未入库，允许重试');
            btn.type='button';
            btn.onclick=()=>correct(key,row,done);
            controls.append(btn);
          }
          line.append(controls);
        }
        list.append(line);
      }
    }
    function render() {
      if (busy) return;
      const battle=getBattle();
      if (!battle) return;
      const {settlement,busy:waiting}=bridge.state();
      const key=receiptKey(settlement?.id,battle.id);
      if (lastKey!==key && settlement) message='';
      lastKey=key;
      send.disabled=!!waiting;
      let rows;
      try {
        rows=plan(getCards(),settlement?.inventory,settlement?read(localStorage,key):{});
      } catch {
        send.disabled=true;
        status.textContent='无法读取本机入库记录，已暂停入库。';
        return;
      }
      const count=state=>rows.filter(row=>row.state===state).length;
      const ready=count('ready'), done=count('done'), check=count('check');
      canSend=!settlement || ready>0;
      const blocked=count('custom')+count('missing')+count('unknown');
      if (lastInventory!==settlement?.inventory) {
        lastInventory=settlement?.inventory;
        const uuid=()=> 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{
          const n=Math.floor(Math.random()*16);
          return (c==='x'?n:(n&3)|8).toString(16);
        });
        kit=lastInventory?supplement(lastInventory,window.crypto?.randomUUID?.()||uuid()):null;
        extras.hidden=!kit?.count;
        if (kit?.count) download.textContent='导出缺少的库存项（'+kit.count+' 种）';
      }
      details.hidden=!rows.length && !kit?.count;
      const info=[];
      if (!settlement) {
        send.textContent=waiting?'正在连接…':'连接 Scribe';
        info.push('连接后可将本场持有的资源和装备加入聚落库存。');
      } else {
        info.push(settlement.name||'未命名聚落','待入库 '+ready+' 张','已入库 '+done+' 张');
        if (check) info.push(check+' 张待核对');
        if (blocked) info.push(blocked+' 张暂无库存位置');
        send.disabled=!!waiting || !ready;
        send.textContent=ready && (blocked || check)?'加入可入库的 '+ready+' 张':
          done && done===rows.length?'已全部入库':'一键加入 Scribe 库存';
      }
      $('lootStockTarget').textContent=info.join(' · ');
      const notes=[];
      if (message) notes.push(message);
      if (check) notes.push('请先核对 Scribe 中的实际数量，待核对的牌不会自动重发。');
      if (count('custom') || count('missing')) notes.push('请启用相应扩展，或在入库明细中导出补充包。');
      if (count('unknown')) notes.push('自定义牌名未匹配，请在 Scribe 手动添加。');
      status.textContent=notes.join(' ');
      status.classList.toggle('attention',!!(check || blocked || (!settlement && message)));
      if (check) details.open=true;
      detailRows(rows,key);
    }
    download.onclick=async()=>{
      if (!kit?.count || busy) return;
      download.disabled=true;
      try {
        const {file}=kit;
        await exportKit(file);
        status.textContent='已导出「'+file.expansion.name+'」，请在 Scribe 导入并分配给当前聚落后重新连接。';
      } catch (e) { status.textContent=e.message; }
      finally { download.disabled=false; }
    };

    send.onclick=async()=>{
      if (busy) return;
      const {settlement}=bridge.state();
      if (!settlement) return bridge.open();
      const battle=getBattle(), cards=getCards();
      const current=()=>getBattle()===battle && battle.held.length===cards.length &&
        cards.every((card,i)=>card.cid===battle.held[i]);
      const key=receiptKey(settlement.id,battle.id);
      const progress=n=>{ status.textContent='已发送 '+n+' 张，正在核对库存…'; };
      const run=()=>transfer(bridge,localStorage,settlement.id,battle.id,cards,progress,current);
      busy=send.disabled=true;
      send.textContent='正在入库…';
      status.textContent='正在核对 '+settlement.name+' 的库存…';
      try {
        const n=await (navigator.locks?navigator.locks.request(key,run):run());
        message=n?'已核实本次入库 '+n+' 张。':'本次没有新增已核实的卡牌。';
      } catch (e) {
        message=e.message;
        if (!bridge.state().settlement) message+=' 请重新连接原聚落，核对入库明细。';
      }
      finally { busy=false; render(); }
    };
    window.addEventListener('scribe-state',render);
    // A survivor edit temporarily occupies the shared connection. Leave the
    // loot rows, open disclosures and scroll position alone during its ACK.
    window.addEventListener('scribe-busy',()=>{
      if(!busy) send.disabled=!canSend||bridge.state().busy;
    });
    window.addEventListener('storage',e=>{if(e.key===lastKey)render();});
    return render;
  }
  return {describe,receiptKey,read,plan,batches,transfer,supplement,mount};
});
