// Center the controls on the tapped digit, even inside a scrolling card.
'use strict';
window.createSurvivorValues=function({core,node,button,name,send,bind}) {
  const controls=new WeakMap();
  const number=value=>Number.isFinite(value)?value:0;
  let active=null;

  function close() {
    if(!active) return;
    const {strip,source,covered}=active;
    active=null;
    strip.remove();
    for(const b of covered) b.classList.remove('sc-covered');
    source.setAttribute('aria-expanded','false');
  }
  document.addEventListener('keydown',e=>{
    if(!active) return;
    if(e.key==='Tab') {
      const fields=[...active.strip.querySelectorAll('button:enabled,input:enabled')];
      const index=fields.indexOf(document.activeElement);
      if(fields.length) {
        e.preventDefault();
        const next=e.shiftKey?(index<=0?fields.length-1:index-1):(index+1)%fields.length;
        fields[next].focus({preventScroll:true});
      }
    } else if(e.key==='Escape') {
      e.preventDefault();
      e.stopPropagation();
      const b=active.source;
      close();
      b.focus({preventScroll:true});
    }
  },true);
  document.addEventListener('close',e=>{
    if(active&&e.target.contains(active.source)) close();
  },true);
  const reposition=()=>{if(active) position();};
  window.addEventListener('resize',reposition);
  window.visualViewport?.addEventListener('resize',reposition);
  window.visualViewport?.addEventListener('scroll',reposition);
  document.addEventListener('scroll',reposition,true);

  // The summary button includes a label. Use just the final text node.
  function digitBounds(b) {
    const range=document.createRange();
    range.selectNodeContents(b.lastChild);
    return range.getBoundingClientRect();
  }
  function position() {
    const {source,strip,covered}=active;
    if(!source.isConnected || !source.getClientRects().length) return close();
    const anchor=digitBounds(source), viewport=window.visualViewport;
    const left=viewport?.offsetLeft||0, top=viewport?.offsetTop||0;
    const width=viewport?.width||window.innerWidth, height=viewport?.height||window.innerHeight;
    const column=source.closest('.team-person');
    strip.classList.toggle('sc-compact-steps',!!column && column.clientWidth<300);
    const row=strip.querySelector('.sc-step-line');
    const half=row.offsetWidth/2, radius=row.offsetHeight/2;
    const below=strip.firstElementChild.offsetHeight-radius;
    const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
    // Cross column boundaries freely. Only the viewport edges constrain the controls.
    const x=clamp(anchor.left+anchor.width/2,left+half+3,left+width-half-3);
    const y=clamp(anchor.top+anchor.height/2,top+radius+3,top+height-below-3);
    strip.style.setProperty('--step-x',x+'px');
    strip.style.setProperty('--step-y',(y-radius)+'px');
    const group=source.closest('.team-summary,.team-armor,.team-values,.sc-attrs,.sc-armor,.team-attributes');
    if(!group) return;
    const next=new Set();
    for(const b of group.querySelectorAll('.sc-number')) {
      if(b===source) continue;
      const r=digitBounds(b);
      if(r.left<x+half+1 && r.right>x-half-1 && r.top<y+radius && r.bottom>y-radius) next.add(b);
    }
    for(const b of covered) if(!next.has(b)) b.classList.remove('sc-covered');
    for(const b of next) if(!covered.has(b)) b.classList.add('sc-covered');
    active.covered=next;
  }

  function mount(source) {
    // A native dialog already occupies the top layer when the roster is open.
    const host=source.closest('dialog[open]')||document.body;
    const config=controls.get(source);
    const strip=node('div','sc-inline-steps');
    strip.id='scSteps';
    strip.tabIndex=-1;
    strip.setAttribute('role','group');
    strip.setAttribute('aria-label',config.title);
    // Mobile Chrome can redirect a tap just outside the strip to a nearby
    // step button. Use the original contact point to dismiss without editing.
    strip.addEventListener('touchstart',e=>{
      const point=e.touches[0],target=e.target.closest('button,input');
      if(!point || !target) return;
      const r=target.getBoundingClientRect();
      if(point.clientX>=r.left && point.clientX<=r.right && point.clientY>=r.top && point.clientY<=r.bottom) return;
      e.preventDefault();
      strip.querySelector('input:focus')?.blur();
      close();
    },{passive:false});
    strip.onclick=e=>{
      e.stopPropagation();
      if(e.target.closest('button,input')) return;
      strip.querySelector('input:focus')?.blur();
      close();
    };
    strip.onwheel=e=>e.preventDefault();
    const stack=node('div','sc-step-stack');
    strip.append(stack);
    for (const spec of config.rows) {
      const row=node('div','sc-step-line'), input=node('input');
      row.dataset.field=spec.field;
      if(spec.field==='temp') stack.append(node('span','sc-temp-label','临时'));
      const title=config.title+(spec.caption?' · '+spec.caption:'');
      input.type='number';
      input.min=Math.min(spec.min,spec.value);
      input.max=Math.max(spec.max,spec.value);
      input.step='1';
      input.value=spec.value;
      input.disabled=source.disabled;
      input.setAttribute('aria-label',title);
      input.onfocus=()=>input.select();
      const commit=()=>{
        if(input.disabled || active?.strip!==strip) return;
        if(!Number.isInteger(input.valueAsNumber) || !input.validity.valid) input.value=spec.value;
        const n=input.valueAsNumber;
        if((n!==spec.value || spec.unset) && spec.read()===spec.value) {
          if(spec.set(n)===false) input.value=spec.value;
          else spec.unset=false;
        }
      };
      input.onchange=commit;
      input.onkeydown=e=>{
        if(e.key==='Enter') {e.preventDefault();commit();close();}
      };
      function step(delta) {
        const b=button(delta<0?'−':'＋',title+(delta<0?'减一':'加一'),()=>{
          const value=input.valueAsNumber;
          const current=Number.isInteger(value)?value:spec.value;
          const next=delta<0
            ? Math.min(current,Math.max(spec.min,current+delta))
            : Math.max(current,Math.min(spec.max,current+delta));
          input.value=next;
          commit();
        },source.disabled);
        b.dataset.step=delta;
        b.disabled ||= delta<0?spec.value<=spec.min:spec.value>=spec.max;
        b.onmousedown=e=>e.preventDefault();
        return b;
      }
      row.append(step(-1),input,step(1));
      stack.append(row);
    }
    active={source,strip,covered:new Set(),root:source.closest('#scTeam,#scRows,#scSheet'),key:config.key,summary:source.dataset.summary};
    source.setAttribute('aria-expanded','true');
    host.append(strip);
    strip.focus({preventScroll:true});
    position();
  }

  // Preserve the input and its focus on every edit. A remote update to a
  // different field must never overwrite an uncommitted draft.
  function sync(b) {
    const {rows,title}=controls.get(b);
    let changed=false;
    for(const spec of rows) {
      const next=spec.read();
      if(next===spec.value) continue;
      spec.value=next;
      spec.unset=false;
      changed=true;
      if(active?.source!==b) continue;
      const row=active.strip.querySelector('[data-field="'+spec.field+'"]');
      const inp=row.querySelector('input');
      inp.min=Math.min(spec.min,next);
      inp.max=Math.max(spec.max,next);
      inp.value=next;
      row.querySelector('[data-step="-1"]').disabled=next<=spec.min;
      row.querySelector('[data-step="1"]').disabled=next>=spec.max;
    }
    if(!changed) return;
    let value=rows[0].value, description='当前 '+value+' · 点按加减，上下滑动调值';
    if(b.dataset.stat) {
      const base=value,temp=rows[1].value;
      value=base+temp;
      description='永久 '+base+'，临时 '+temp+'，合计 '+value+' · 上下滑动调整临时值';
      b.classList.toggle('team-buff',temp>0);
      b.classList.toggle('team-penalty',temp<0);
    }
    b.lastChild.nodeValue=String(value);
    b.title=title+'，'+description;
    b.setAttribute('aria-label',b.title);
  }

  // Rebind after a structural change, e.g. switching cards or reloading a party.
  function restore() {
    if(!active) return;
    const {source,strip,root,key,summary}=active;
    if (source.isConnected && strip.isConnected) return position();
    close();
    const next=Array.from(root.querySelectorAll('button.sc-number')).find(b=>
      b.dataset.summary===summary && controls.get(b)?.key===key);
    if(next) mount(next);
  }

  function swipe(b,spec,permanent) {
    let suppressUntil=0;
    b.addEventListener('click',e=>{
      if(e.detail && performance.now()<suppressUntil) e.stopImmediatePropagation();
    },true);
    b.onpointerdown=start=>{
      if(b.disabled||!start.isPrimary||start.button!==0) return;
      suppressUntil=0;
      const text=b.lastChild, original=text.textContent, initial=spec.value;
      const offset=permanent?.value??0;
      let moved=false,value=initial;
      const preview=e=>{
        const dy=start.clientY-e.clientY, dx=Math.abs(start.clientX-e.clientX);
        if(Math.max(Math.abs(dy),dx)>=12) moved=true;
        let delta=0;
        if(Math.abs(dy)>=12 && Math.abs(dy)>dx)
          delta=Math.sign(dy)*(1+Math.floor((Math.abs(dy)-12)/36));
        value=delta<0?Math.min(initial,Math.max(spec.min,initial+delta))
          :delta>0?Math.max(initial,Math.min(spec.max,initial+delta)):initial;
        text.textContent=value===initial?original:String(value+offset);
        b.classList.toggle('sc-sliding',value!==initial);
      };
      const clear=()=>{
        b.onpointermove=b.onpointerup=b.onpointercancel=b.onlostpointercapture=null;
        b.classList.remove('sc-sliding');
        text.textContent=String(spec.value===initial && (permanent?.value??0)===offset ?
          original : spec.value+(permanent?.value??0));
        if(moved) suppressUntil=performance.now()+500;
      };
      b.onpointermove=e=>{if(e.pointerId===start.pointerId) preview(e);};
      b.onpointerup=e=>{
        if(e.pointerId!==start.pointerId) return;
        preview(e);
        clear();
        if(moved && value!==initial && b.isConnected && spec.read()===initial) spec.set(value);
      };
      b.onlostpointercapture=b.onpointercancel=clear;
      b.setPointerCapture(start.pointerId);
    };
  }
  function create(p,label,rows,value,description) {
    const title=name(p)+' · '+label;
    const b=button(value,title+'，'+description,()=>{
      close();
      mount(b);
    },p.dead);
    b.className='sc-number';
    b.setAttribute('aria-expanded','false');
    controls.set(b,{title,key:JSON.stringify([p.id,label]),rows});
    bind(b,()=>sync(b));
    return b;
  }
  function numberButton(p,label,read,set,min=0,max=999,display=null,unset=false) {
    const spec={field:'value',read,set,min,max,value:read(),unset:!!unset};
    const b=create(p,label,[spec],display??spec.value,'当前 '+(display??spec.value)+' · 点按加减，上下滑动调值');
    swipe(b,spec);
    return b;
  }
  function statButton(p,key,label) {
    const {base,temp,total}=core.statValues(p,key);
    function part(field,caption,op,value) {
      return {field,caption,value,min:-99,max:99,read:()=>core.statValues(p,key)[field],set:n=>send(p,op,[key,n])};
    }
    const rows=[part('base','永久','setStat',base),part('temp','临时','setTempStat',temp)];
    const b=create(p,label,rows,total,'永久 '+base+'，临时 '+temp+'，合计 '+total+' · 上下滑动调整临时值');
    b.dataset.stat=key;
    if(temp) b.classList.add(temp>0?'team-buff':'team-penalty');
    swipe(b,rows[1],rows[0]);
    return b;
  }
  // Scribe stores Systemic Pressure and Torment as a permanent value plus a
  // temporary modifier. Show their total like the other numeric controls.
  function trackButton(p,label,baseField,tempField,baseAction,tempAction,min=-99,max=999) {
    const read=field=>number(p[field==='base'?baseField:tempField]);
    const rows=[
      {field:'base',caption:'永久',value:read('base'),min,max,
        read:()=>read('base'),set:n=>send(p,baseAction,[n])},
      {field:'temp',caption:'临时',value:read('temp'),min,max,
        read:()=>read('temp'),set:n=>send(p,tempAction,[n])}
    ];
    const total=rows[0].value+rows[1].value;
    const b=create(p,label,rows,total,
      '永久 '+rows[0].value+'，临时 '+rows[1].value+'，合计 '+total+' · 上下滑动调整临时值');
    b.dataset.stat=baseField;
    if(rows[1].value) b.classList.add(rows[1].value>0?'team-buff':'team-penalty');
    swipe(b,rows[1],rows[0]);
    return b;
  }
  return {numberButton,statButton,trackButton,restore,close,get typing(){return !!active?.strip.querySelector('input:focus');}};
};
