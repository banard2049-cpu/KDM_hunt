const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),data=require('../data/showdown.json'),E=require('../assets/showdown-engine.js');
const core=E.cardsOf(data,'Core');
// --- minimal DOM so the host panel can be exercised the way a browser runs it
function stub(id){return {id,style:{},hidden:false,disabled:false,checked:false,value:'',textContent:'',_html:'',_listeners:{},_appended:[],
  prepend(n){this._appended.push(n)},
  append(n){this._appended.push(n)},
  setAttribute(k,v){this[k]=v},
  addEventListener(t,fn){this._listeners[t]=fn},
  querySelectorAll(){return []}}}
const nodes = new Map();
const el = id => { if (!nodes.has(id)) nodes.set(id, stub(id)); return nodes.get(id); };
const expNode = el('sdPoolGroups');
Object.defineProperty(expNode, 'innerHTML', {
  get(){ return this._html; },
  set(v){ this._html = String(v);
    this._boxes = [...this._html.matchAll(/<input type="checkbox" data-pool-card="([^"]+)"( checked)?/g)].map(m => ({ value: m[1], checked: !!m[2] })); },
});
expNode.querySelectorAll = sel => sel.includes('data-pool-card') ? expNode._boxes.slice() : [];
const document = { getElementById: el, createElement: () => stub('page'), querySelector: sel => el(sel.includes('loot-reward') ? 'lootRewardModule' : 'fallbackHost') };
const memory = new Map();
const localStorage = { getItem: k => memory.has(k) ? memory.get(k) : null, setItem: (k, v) => memory.set(k, String(v)), removeItem: k => memory.delete(k) };
const fetch = async url => {
  const u = String(url);
  if (u.includes('showdown.json')) return { ok: true, json: async () => data };
  if (u.endsWith('/start')) return { ok: true, json: async () => ({ active: true, urls: ['http://192.168.1.20:8799/d/'] }) };
  return { ok: true, json: async () => ({ active: false }) };
};
// Stand-in for the browser's popup machinery.
const opened = [];
const photoId = 'photo-00000000-0000-4000-8000-000000000001';
const photo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/TPcAAAAASUVORK5CYII=';
let editedDeck,registeredDeck,settings=null,localPreview;
const window = {
  ShowdownEngine: E,
  ShowdownView: { esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), render(_target,s){localPreview=s;} },
  KDMLoot: { currentBattle: async () => null, show(){} },
  KDMDecks: {
    ready: Promise.resolve(),
    register(deck){registeredDeck=deck;},
    get(){return settings;},
    open(id){editedDeck=id;},
    photo(id){return id===photoId?photo:null;}
  },
  localStorage,
  open(url, name){
    const reused = opened.find(w => !w.closed && w.name === name);
    if (reused) { if (url && url !== 'about:blank') reused.location.href = url; return reused; }
    const w = { name, closed: false, location: { href: url }, focus(){ w.focused = true; }, close(){ w.closed = true; } };
    opened.push(w);
    return w;
  },
};
// The editor loads spritesheet sizes through Image(); report a usable size.
class FakeImage { set src(v){ this.naturalWidth = 1000; this.naturalHeight = 1400; this._src = v; } get src(){ return this._src; } }
vm.runInContext(fs.readFileSync(path.join(root, 'assets/showdown-ui.js'), 'utf8'), vm.createContext({ window, document, localStorage, fetch, console, Image: FakeImage,
  location: { protocol: 'http:', hostname: '127.0.0.1', port: '8799', origin: 'http://127.0.0.1:8799' } }));
const saved = () => JSON.parse(memory.get('kdm-showdown-official-v1'));
const settle = () => new Promise(resolve => setImmediate(resolve));
// Fire the delegated change event the way a click on one card would.
const clickCard = (value, checked) => {
  const card = { value, checked, classList: { toggle(){} }, closest: () => card };
  expNode._listeners.change({ target: card });
};

(async () => {
  // The two hosts: second-screen controls at the bottom of the left sidebar,
  // the terrain module nested inside the battle module of the right column.
  assert.equal(el('lootSidebar')._appended.map(n => n.id).join(), 'showdownControls');
  assert.equal(el('lootRewardModule')._appended.map(n => n.id).join(), 'sdTerrainPanel', 'the terrain module belongs inside the reward module');
  assert.equal(el('lootPage')._appended.length, 0, 'nothing is appended to the column itself');
  assert.match(el('lootSidebar')._appended[0].innerHTML, /第二屏幕控制/);
  assert.match(el('lootRewardModule')._appended[0].innerHTML, /重抽地形/);
  assert.equal(el('lootSidebar')._appended[0].innerHTML.includes('sdReroll'), false, 'reroll must not live in the sidebar');
  assert.equal(el('lootRewardModule')._appended[0].innerHTML.includes('sdStop'), false, 'the second-screen stop button must not live in the terrain module');
  assert.equal(el('lootRewardModule')._appended[0].className, 'sd-host-controls sd-terrain-panel', 'nested module must not draw a second card');
  await settle(); await settle();
  await window.KDMShowdown.battle({ id: 'b1', bossId: 'white-lion', levelId: 'level-2' });
  assert.equal(el('sdPoolCount').textContent, String(core.length), 'the editor opens on the 基础 deck');
  assert.match(expNode._html, /<input type="checkbox" data-pool-card="[^"]+" checked value="[^"]+">/, 'pool checkboxes must carry a real value attribute for live browsers');
  assert.equal(el('sdExpSummary').textContent,'');
  assert.equal((expNode._html.match(/data-pool-group=/g)||[]).length,data.expansions.length);
  const card=E.cardsOf(data,'WhiteLion')[0].id;
  clickCard(card,true);
  assert.ok(saved().sessions.b1.pool.includes(card));
  clickCard(card,false);
  assert.ok(!saved().sessions.b1.pool.includes(card));
  el('sdPoolNone').onclick();
  assert.equal(el('sdPoolCount').textContent, '0');
  assert.equal(saved().sessions.b1.pool.length, 0);
  el('sdPoolCore').onclick();
  assert.equal(el('sdPoolCount').textContent, String(core.length), '「只留基础」restores the default deck');

  // People of the Dream Keeper, p. 49. Only four chest cards enter the deck.
  const extras=['Beheaded Corpse','Blood Pool','Glowing Waypoint','Smog Incense'];
  const expected=[...core,...E.cardsOf(data,'GamblerChest').filter(c=>extras.includes(c.name))].map(c=>c.id);
  assert.equal(expected.length,25);
  const originalDraw=saved().sessions.b1.random;
  clickCard(card,true);
  el('sdPoolSearch').value='Lily';
  el('sdPoolDreamKeeper').onclick();
  assert.equal(el('sdPoolSearch').value,'');
  assert.equal(el('sdPoolCount').textContent,'25');
  assert.deepEqual(saved().sessions.b1.pool,expected);
  assert.deepEqual(saved().sessions.b1.random,originalDraw);
  assert.deepEqual(expNode._boxes.filter(c=>c.checked).map(c=>c.value),expected);
  const presetExtras={
    Core:[],DreamKeeper:extras,Stars:['Obsidian Tower'],Sun:['2 Salt Sculptures'],
    SunLily:['2 Salt Sculptures','Corpse Lily'],Bloom:['Flower Patches'],
    DungBeetleKnight:['Resin Dung Ball'],Spidicules:['Egg Sacs','Silk Nest'],
    LionGod:['Lion Statue','Sinkhole'],LonelyTree:['The Lonely Tree']
  };
  assert.equal(registeredDeck.presets.length,Object.keys(presetExtras).length);
  for(const preset of registeredDeck.presets){
    const names=presetExtras[preset.id];
    assert.equal(preset.total,core.length+names.length);
    assert.ok(el('sdPoolPresets').innerHTML.includes(preset.name));
    el('sdPool'+preset.id).onclick();
    const active=saved().sessions.b1;
    const configured=E.withDeck(data,active,preset);
    assert.deepEqual(active.pool,configured.pool);
    assert.deepEqual(active.random,originalDraw);
    assert.deepEqual(E.poolCards(data,active).slice(core.length).map(c=>c.name).sort(),names);
    assert.deepEqual(active.pool.slice(0,core.length),core.map(c=>c.id));
  }
  el('sdPoolDreamKeeper').onclick();
  settings=registeredDeck.presets.find(p=>p.id==='DreamKeeper');
  await window.KDMShowdown.battle({id:'dream',bossId:'crimson-crocodile',levelId:'level-1'});
  const dream=saved().sessions.dream;
  assert.deepEqual(dream.pool,expected);
  assert.deepEqual(dream.taken.map(c=>c.name),['Blood Pool','Survivor Corpse']);
  assert.equal(E.availableTerrain(data,dream).pool.length,23);
  assert.ok(!E.availableTerrain(data,dream).pool.some(c=>c.name==='Blood Pool'));
  el('sdPoolStars').onclick();
  const crossCampaign=saved().sessions.dream;
  assert.match(el('sdPoolHint').textContent,/群星之民.*另补本关必需地形 1 张/);
  assert.equal(crossCampaign.pool.length,23,'the 22-card Stars deck must retain the required Blood Pool');
  assert.deepEqual(E.availableTerrain(data,crossCampaign).warnings,[]);
  assert.ok(!E.availableTerrain(data,crossCampaign).pool.some(c=>c.name==='Blood Pool'));
  assert.ok(E.availableTerrain(data,crossCampaign).pool.some(c=>c.name==='Obsidian Tower'));
  settings=null;
  await window.KDMShowdown.battle({id:'b1',bossId:'white-lion',levelId:'level-2'});
  assert.equal(el('sdPoolCount').textContent,'25');
  el('sdPoolCore').onclick();
  assert.equal(el('sdPoolCount').textContent,String(core.length));

  // The header button opens the second screen in its own window by itself.
  assert.equal(el('sdOpenTop').disabled, false, 'the second screen button unlocks once a battle is running');
  assert.equal(el('sdShareInfo').hidden, true, 'a closed second screen prints no address');
  el('sdOpenTop').onclick();
  await settle(); await settle();
  assert.equal(opened.length, 1, 'clicking must open one new window');
  assert.equal(opened[0].location.href, 'http://127.0.0.1:8799/d/', 'the new window must land on the fixed short link');
  assert.ok(opened[0].location.href.length <= 30, 'the link must stay short: ' + opened[0].location.href);
  assert.equal(el('sdStop').hidden, false, 'the stop control appears in the sidebar panel');
  // The open second screen prints the address other devices type, under the panel
  // in the left sidebar: the LAN link itself, never the host's loopback window.
  const uiSource = fs.readFileSync(path.join(root, 'assets/showdown-ui.js'), 'utf8');
  assert.match(uiSource, /<details class="sd-host-fold"><summary>第二屏幕控制<\/summary><p id="sdShareInfo" class="sd-share-address" hidden aria-label="第二屏幕地址"><span id="sdShareUrl"><\/span><\/p><div class="sd-controls">/, 'the fold opens on the address row (no battle summary line), which prints nothing but the link, and starts hidden');
  assert.match(uiSource, /function shareUrls\(\)\{return \(share\?\.urls\|\|\[\]\)\.filter\(Boolean\);\}/, 'the printed addresses are the LAN links the host handed out');
  assert.equal(/sdQR|qrcode/.test(uiSource), false, 'the panel prints the address, it still draws no QR code');
  assert.equal(el('sdShareInfo').hidden, false, 'the address shows once the second screen is open');
  assert.equal(el('sdShareUrl').innerHTML, '<code>http://192.168.1.20:8799/d/</code>', 'and it is the address another device opens, escaped and laid out one per line');
  el('sdOpenTop').onclick();
  await settle(); await settle();
  assert.equal(opened.length, 1, 'clicking again reuses the existing window');
  el('sdStop').onclick();
  await settle(); await settle();
  assert.equal(el('sdStop').hidden, true);
  assert.equal(el('sdShareInfo').hidden, true, 'stopping takes the address away again');
  assert.equal(opened[0].closed, true, 'stopping must close the second screen window');

  // Android must start the native host without invoking WebView popup navigation.
  let starts=0,stops=0,shown=0,scrolled=0,startError=null;
  const published=[];
  const panel=el('lootSidebar')._appended[0],status=panel._appended[0];
  panel.scrollIntoView=()=>scrolled++;
  window.KDMLoot.show=mode=>{assert.equal(mode,'loot');shown++;};
  window.open=()=>{throw Error('Android must never open a popup');};
  // Android injects Plugins directly; registerPlugin is absent without the web bundle.
  window.Capacitor={isNativePlatform:()=>true,Plugins:{ShowdownHost:{
      async start(){starts++;await settle();if(startError)throw Error(startError);return {urls:['http://192.168.1.30:43210/d/']};},
      async publish({snapshot}){published.push(snapshot);},
      async stop(){stops++;}
  }}};
  const opening=el('sdOpenTop').onclick();
  assert.match(status.textContent,/正在开启/);
  await el('sdOpenTop').onclick();
  await opening;await settle();
  assert.equal(starts,1,'rapid taps must not restart the native server');
  assert.equal(el('sdShareInfo').hidden,false);
  assert.equal(el('sdShareUrl').innerHTML,'<code>http://192.168.1.30:43210/d/</code>');
  assert.ok(shown>0&&scrolled>0,'show the address panel even when opening from the hunt page');
  assert.equal(published.at(-1).battleId,'b1','publish the current battle to the native host');
  assert.equal(status.textContent,'');
  assert.equal(status.hidden,true,'successful sharing only displays the address');
  await el('sdOpenTop').onclick();
  assert.equal(starts,1,'opening again retains the existing native address');
  await el('sdStop').onclick();
  assert.equal(stops,1);
  assert.equal(el('sdShareInfo').hidden,true);
  startError='未找到局域网地址，请连接 Wi-Fi 或开启热点。';
  await el('sdOpenTop').onclick();
  assert.equal(status.hidden,false);
  assert.equal(status.textContent,startError,'native failure is visible beside the address controls');
  assert.equal(el('sdShareInfo').hidden,true);
  startError=null;
  await el('sdOpenTop').onclick();
  assert.equal(el('sdShareInfo').hidden,false,'a failed start can be retried');
  await el('sdStop').onclick();

  assert.equal(registeredDeck.id,'terrain:random');
  assert.equal(registeredDeck.cards.filter(c=>c.count===1).length,core.length);
  assert.equal(registeredDeck.cards.length,data.expansions.flatMap(e=>e.cards).length);
  el('sdEditDeck').onclick();
  assert.equal(editedDeck,registeredDeck.id);

  // Two copies share one photo and can both be drawn. A namesake of the
  // fixed grass remains eligible for the random slots.
  const counts=Object.fromEntries(registeredDeck.cards.map(c=>[c.id,0]));
  settings={counts,cards:[
    {id:photoId,name:'2 Tall Grass',count:2},
    {id:'photo-00000000-0000-4000-8000-000000000002',name:'暂不使用的地形',count:0}
  ]};
  await window.KDMShowdown.battle({id:'photos',bossId:'white-lion',levelId:'level-2'});
  const session=saved().sessions.photos;
  assert.deepEqual(new Set(session.random.map(c=>c.id)),new Set([photoId,photoId+':2']));
  assert.equal(session.taken.length,1);
  assert.equal(session.taken[0].name,'2 Tall Grass');
  assert.ok(!session.taken[0].photoId);
  assert.match(expNode._html,/拍照录入/);
  assert.doesNotMatch(expNode._html,/暂不使用的地形/);
  assert.equal(localPreview.terrainPhotos[photoId],photo);
  assert.ok(!JSON.stringify(window.KDMShowdown.snapshot({battleId:'photos'})).includes('data:image'));

  // The same snapshot powers the in-app gallery and the LAN viewer. It carries
  // a single image even when several physical copies were drawn.
  await el('sdOpenTop').onclick();
  await settle();
  const shared=published.at(-1);
  assert.deepEqual(Object.keys(shared.terrainPhotos),[photoId]);
  const viewer={window:{}};
  for(const file of ['showdown-terrain.js','showdown-view.js']){
    vm.runInNewContext(fs.readFileSync(path.join(root,'assets',file),'utf8'),viewer);
  }
  const target={style:{setProperty(){}},querySelectorAll(){return [];}};
  viewer.window.ShowdownView.render(target,shared);
  assert.equal(target.innerHTML.split(photo).length-1,1);
  assert.equal((target.innerHTML.match(/aria-label="放大 2 Tall Grass"/g)||[]).length,2);
  await el('sdStop').onclick();

  // An undersized preset leaves the active draw intact. A fresh battle still
  // opens so the player can add cards and recover.
  settings={counts,cards:[{id:photoId,name:'Tall Grass',count:1}]};
  el('sdLoadDeck').onclick();
  assert.match(el('sdNotice').textContent,/不足/);
  assert.deepEqual(saved().sessions.photos,session);
  await window.KDMShowdown.battle({id:'short',bossId:'white-lion',levelId:'level-2'});
  assert.equal(saved().sessions.short.random.length,0);
  assert.match(el('sdNotice').textContent,/不足/);
  el('sdPoolCore').onclick();
  el('sdReroll').onclick();
  assert.equal(saved().sessions.short.random.length,2);
  await window.KDMShowdown.battle({id:'photos',bossId:'white-lion',levelId:'level-2'});
  assert.equal(localPreview.terrainPhotos[photoId],photo,'restored battles keep using their drawn photos');

  // The makeshift rock pile can be added by hand only in a Nukealope battle.
  const rockId='screaming-nukealope:makeshift-rock-pile';
  assert.ok(!expNode._html.includes(rockId));
  assert.ok(!registeredDeck.cards.some(c=>c.id===rockId));
  settings=null;
  await window.KDMShowdown.battle({id:'nuke',bossId:'screaming-nukealope',levelId:'level-2'});
  assert.match(expNode._html,/特殊地形/);
  assert.equal(expNode._boxes.find(c=>c.value===rockId)?.checked,false);
  clickCard(rockId,true);
  assert.ok(saved().sessions.nuke.pool.includes(rockId));
  assert.ok(!localPreview.random.some(c=>c.id===rockId),'adding to the pool does not change the current draw');
  await window.KDMShowdown.battle({id:'b1',bossId:'white-lion',levelId:'level-2'});
  assert.ok(!expNode._html.includes(rockId));
  await window.KDMShowdown.battle({id:'nuke',bossId:'screaming-nukealope',levelId:'level-2'});
  assert.equal(expNode._boxes.find(c=>c.value===rockId)?.checked,true);

  console.log('Passed: random terrain pool defaults to 基础, is editable one card at a time, and the header button opens the second screen itself.');
  console.log('Passed: saved terrain decks, required pieces, photo copies, the LAN gallery, and undersized-deck recovery.');
})().catch(e => { console.error(e); process.exit(1); });
