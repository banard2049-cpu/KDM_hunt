(function () {
  'use strict';

  const descriptors = new Map();
  const configurations = new Map();
  const photos = new Map();
  const imageUrls = new Map();
  const photoPattern = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
  let database;

  function requestResult(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function load() {
    const request = indexedDB.open('kdm-custom-decks', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('decks', {keyPath: 'id'});
      request.result.createObjectStore('photos', {keyPath: 'id'});
    };
    database = await requestResult(request);
    database.onversionchange = () => {
      database.close();
      database = null;
    };
    const transaction = database.transaction(['decks', 'photos']);
    const [decks, pictures] = await Promise.all([
      requestResult(transaction.objectStore('decks').getAll()),
      requestResult(transaction.objectStore('photos').getAll())
    ]);
    for (const deck of decks) configurations.set(deck.id, deck);
    for (const photo of pictures) if (photoPattern.test(photo.url)) photos.set(photo.id, photo.url);
  }

  const ready = load().catch(error => {
    database?.close();
    database = null;
    console.warn('自定义牌组本地存储无法打开', error);
  });

  async function save(id, revision, counts, cards, pictures) {
    if (!database) throw new Error('当前环境无法保存自定义牌组。');
    const next = {id, revision: revision + 1, counts: {...counts}, cards: cards.map(card => ({...card}))};
    const transaction = database.transaction(['decks', 'photos'], 'readwrite');
    const deckStore = transaction.objectStore('decks');
    const photoStore = transaction.objectStore('photos');
    const getCurrent = deckStore.get(id);
    let conflict = false;
    await new Promise((resolve, reject) => {
      transaction.oncomplete = resolve;
      transaction.onabort = () => reject(new Error(conflict
        ? '这个牌组已在另一个窗口修改。请重新打开牌组后再编辑。'
        : '保存失败，请检查本机储存空间后重试。'));
      getCurrent.onsuccess = () => {
        const current = getCurrent.result;
        if ((current?.revision || 0) !== revision) {
          if (current) configurations.set(id, current);
          else configurations.delete(id);
          for (const card of current?.cards || []) {
            const picture = photoStore.get(card.id);
            picture.onsuccess = () => {
              if (photoPattern.test(picture.result?.url)) photos.set(card.id, picture.result.url);
            };
          }
          conflict = true;
          return;
        }
        deckStore.put(next);
        for (const [photoId, url] of pictures) photoStore.put({id: photoId, url});
      };
    });
    if (conflict) throw new Error('这个牌组已在另一个窗口修改。请关闭编辑器后重新打开。');
    configurations.set(id, next);
    for (const [photoId, url] of pictures) photos.set(photoId, url);
    window.dispatchEvent(new CustomEvent('kdm-deck-changed', {detail: {id}}));
  }

  function get(id) {
    const configuration = configurations.get(id);
    if (!configuration || (!Object.keys(configuration.counts).length && !configuration.cards.length)) return null;
    return configuration;
  }

  function register(descriptor) {
    descriptors.set(descriptor.id, descriptor);
  }

  function image(id) {
    const url = photos.get(id);
    if (!url) return undefined;
    if (!imageUrls.has(id)) {
      const comma = url.indexOf(',');
      const type = url.slice(5, url.indexOf(';'));
      const binary = atob(url.slice(comma + 1));
      const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
      imageUrls.set(id, URL.createObjectURL(new Blob([bytes], {type})));
    }
    return imageUrls.get(id);
  }

  window.KDMDecks = {ready, register, get, photo: id => photos.get(id), image, open, preview};

  const find = id => document.getElementById(id);
  const dialog = find('customDeckDialog');
  const photoDialog = find('customDeckPhotoDialog');
  const groupSelect = find('customDeckGroup');
  const deckSelect = find('customDeckSelect');
  const filter = find('customDeckFilter');
  const status = find('customDeckStatus');
  const saveButton = find('customDeckSave');
  const presetList = find('customDeckPresets');
  const form = find('customDeckAddForm');
  const newName = find('customDeckNewName');
  const newCount = find('customDeckNewCount');
  const newPreview = find('customDeckNewPreview');
  const addButton = find('customDeckAdd');
  const cameraButton = find('customDeckCamera');
  const fileButton = find('customDeckChoose');
  const fileInput = find('customDeckFile');
  const photoStatus = find('customDeckPhotoStatus');
  let descriptor;
  let draft;
  let pictureDraft;
  let pending = false;
  let busy = false;
  let dirty = false;

  function preview(id, name) {
    const url = image(id);
    if (!url || photoDialog.open) return;
    find('customDeckPhotoTitle').textContent = name || '卡牌照片';
    find('customDeckPhotoImage').src = url;
    photoDialog.showModal();
  }

  find('customDeckPhotoClose').onclick = () => photoDialog.close();

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function options(select, values, selected) {
    select.replaceChildren(...values.map(([id, label]) => new Option(label, id)));
    if (values.some(([id]) => id === selected)) select.value = selected;
  }

  const groups = ['狩猎', '战利品', '决战'];

  async function open(id) {
    await ready;
    if (dialog.open) return;
    const initial = descriptors.get(id) || [...descriptors.values()].find(item => item.group === id);
    const available = groups.filter(group => [...descriptors.values()].some(item => item.group === group));
    options(groupSelect, available.map(group => [group, group]), initial?.group);
    selectGroup(initial?.id);
    dialog.showModal();
  }

  function selectGroup(id) {
    const items = [...descriptors.values()].filter(item => item.group === groupSelect.value);
    options(deckSelect, items.map(item => [item.id, item.name]), id);
    selectDeck();
  }

  function selectDeck() {
    descriptor = descriptors.get(deckSelect.value);
    const stored = configurations.get(descriptor?.id);
    draft = {
      revision: stored?.revision || 0,
      counts: {...stored?.counts},
      cards: stored?.cards.map(card => ({...card})) || [],
      pictures: new Map()
    };
    filter.value = '';
    status.textContent = descriptor ? '' : '正在载入牌库，请稍后重新打开。';
    find('customDeckDescription').textContent = descriptor?.description || '更改会用于下一次开始的新场次。';
    const presets = descriptor?.presets || [];
    presetList.hidden = !presets.length;
    presetList.replaceChildren(...presets.map(preset => {
      const button = element('button', '', preset.name + ' ');
      button.type = 'button';
      button.title = preset.detail;
      button.append(element('small', '', preset.total + ' 张'));
      button.onclick = () => applyPreset(preset);
      return button;
    }));
    form.hidden = true;
    clearPhotoForm();
    renderCards();
    find('customDeckBody').scrollTop = 0;
    setDirty(false);
  }

  function clearPhotoForm() {
    newName.value = '';
    newCount.value = '1';
    fileInput.value = '';
    newPreview.hidden = true;
    newPreview.removeAttribute('src');
    photoStatus.textContent = '';
    pictureDraft = null;
    addButton.disabled = true;
  }

  function setDirty(value = true) {
    dirty = value;
    saveButton.disabled = busy || pending || !dirty;
    groupSelect.disabled = deckSelect.disabled = busy || pending;
  }

  function totalCards() {
    let total = draft.cards.reduce((sum, card) => sum + card.count, 0);
    for (const card of descriptor?.cards || []) total += draft.counts[card.id] ?? card.count;
    find('customDeckCount').textContent = `共 ${total} 张`;
  }

  function countControl(card, count, maximum, update) {
    const input = element('input', 'custom-deck-quantity');
    input.type = 'number';
    input.min = '0';
    input.max = maximum || 999;
    input.value = count;
    input.setAttribute('aria-label', card.name + '的张数');
    input.onchange = () => {
      const previous = count;
      count = input.value === '' ? previous : Math.min(+input.max, Math.max(0, Math.floor(input.valueAsNumber || 0)));
      input.value = count;
      if (count === previous) return;
      update(count);
      setDirty();
      status.textContent = '';
      totalCards();
    };
    return input;
  }

  function cardPreview(card) {
    const preview = element('span', 'custom-deck-thumb');
    const url = draft.pictures.get(card.id) || image(card.id);
    if (url) {
      const img = element('img');
      img.alt = '';
      img.src = url;
      preview.append(img);
    } else if (card.preview?.src) {
      const {src, cols = 1, rows = 1, col = 0, row = 0} = card.preview;
      preview.style.backgroundImage = `url("${src}")`;
      preview.style.backgroundSize = `${cols * 100}% ${rows * 100}%`;
      preview.style.backgroundPosition = `${cols > 1 ? col * 100 / (cols - 1) : 0}% ${rows > 1 ? row * 100 / (rows - 1) : 0}%`;
    } else {
      preview.hidden = true;
    }
    return preview;
  }

  function cardRow(card, added) {
    const row = element('li', 'custom-deck-card');
    const title = element('div', 'custom-deck-card-title');
    title.append(element('strong', '', card.name));
    if (card.detail) title.append(element('small', 'muted', card.detail));
    const maximum = added ? descriptor.maxCustomCount : descriptor.maxCount;
    const count = countControl(card, added ? card.count : draft.counts[card.id] ?? card.count, maximum, value => {
      if (added) card.count = value;
      else if (value === card.count) delete draft.counts[card.id];
      else draft.counts[card.id] = value;
    });
    row.append(cardPreview(card), title, count);
    if (added) {
      const remove = element('button', 'custom-deck-remove', '移除');
      remove.type = 'button';
      remove.setAttribute('aria-label', '移除' + card.name);
      remove.onclick = () => {
        draft.cards = draft.cards.filter(item => item.id !== card.id);
        draft.pictures.delete(card.id);
        setDirty();
        renderCards();
        find('customDeckShowAdd').focus();
      };
      row.append(remove);
    }
    return row;
  }

  function renderCards() {
    const query = filter.value.trim().toLocaleLowerCase();
    const matches = card => (card.name + ' ' + (card.detail || '')).toLocaleLowerCase().includes(query);
    const entries = [
      ...draft.cards.filter(matches).map(card => cardRow(card, true)),
      ...(descriptor?.cards || []).filter(matches).map(card => cardRow(card, false))
    ];
    find('customDeckCards').replaceChildren(...entries);
    find('customDeckEmpty').hidden = entries.length > 0;
    find('customDeckEmpty').textContent = query ? '没有找到符合条件的卡牌。' : '这个牌组暂无卡牌。';
    find('customDeckShowAdd').disabled = !descriptor;
    find('customDeckReset').disabled = !descriptor;
    newCount.max = descriptor?.maxCustomCount || 999;
    newCount.closest('label').hidden = newCount.max === '1';
    totalCards();
  }

  function keepEditing() {
    return busy || pending || ((dirty || pictureDraft || newName.value.trim()) && !confirm('放弃尚未保存的更改？'));
  }

  function close() {
    if (!keepEditing()) dialog.close();
  }

  dialog.addEventListener('cancel', event => {event.preventDefault(); close();});
  find('customDeckClose').onclick = close;
  groupSelect.onchange = () => {
    if (keepEditing()) groupSelect.value = descriptor?.group || '';
    else selectGroup();
  };
  deckSelect.onchange = () => {
    if (keepEditing()) deckSelect.value = descriptor?.id || '';
    else selectDeck();
  };
  filter.oninput = renderCards;
  find('customDeckShowAdd').onclick = () => {
    form.hidden = !form.hidden;
    if (!form.hidden) newName.focus();
  };
  function applyPreset(preset) {
    if (busy || pending) return;
    draft.counts = {...preset.counts};
    for (const card of draft.cards) card.count = 0;
    filter.value = '';
    status.textContent = '已选「' + preset.name + '」，保存后用于新战斗。';
    setDirty();
    renderCards();
  }
  find('customDeckReset').onclick = () => {
    if (busy || pending) return;
    draft.counts = {};
    draft.cards = [];
    draft.pictures.clear();
    status.textContent = '保存后恢复默认牌组。';
    setDirty();
    renderCards();
  };

  async function choosePhoto(read) {
    if (pending) return;
    pending = true;
    setDirty(dirty);
    cameraButton.disabled = fileButton.disabled = addButton.disabled = true;
    photoStatus.textContent = '等待照片…';
    try {
      const url = await read();
      photoStatus.textContent = '';
      if (!url) return;
      if (!photoPattern.test(url)) throw new Error('无法读取这张照片。');
      pictureDraft = url;
      newPreview.src = url;
      newPreview.hidden = false;
    } catch (error) {
      photoStatus.textContent = error.message || '读取照片失败，请重试。';
    } finally {
      pending = false;
      cameraButton.disabled = fileButton.disabled = false;
      addButton.disabled = !pictureDraft;
      setDirty(dirty);
    }
  }

  cameraButton.onclick = () => choosePhoto(() => window.KdmCardPhoto.openCamera());
  fileButton.onclick = () => fileInput.click();
  fileInput.onchange = () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (file) choosePhoto(() => window.KdmCardPhoto.fromFile(file));
  };

  form.onsubmit = event => {
    event.preventDefault();
    const name = newName.value.trim();
    if (!name || !pictureDraft || pending) {
      if (!name) newName.focus();
      return;
    }
    const id = 'photo-' + (crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8, '0')).join(''));
    draft.cards.unshift({id, name, count: +newCount.value || 1});
    draft.pictures.set(id, pictureDraft);
    clearPhotoForm();
    form.hidden = true;
    filter.value = '';
    setDirty();
    status.textContent = '新卡已加入编辑列表。';
    renderCards();
    saveButton.focus();
  };

  saveButton.onclick = async () => {
    if (!dirty || busy || pending) return;
    if (pictureDraft || newName.value.trim()) {
      status.textContent = '请先完成添加卡牌，或取消正在编辑的新卡。';
      form.hidden = false;
      newName.focus();
      return;
    }
    busy = true;
    setDirty(dirty);
    find('customDeckBody').inert = true;
    try {
      await save(descriptor.id, draft.revision, draft.counts, draft.cards, draft.pictures);
      draft.revision += 1;
      draft.pictures.clear();
      setDirty(false);
      status.textContent = '牌组已保存。';
    } catch (error) {
      status.textContent = error.message;
    } finally {
      busy = false;
      find('customDeckBody').inert = false;
      setDirty(dirty);
    }
  };

  find('customDeckCancelAdd').onclick = () => {
    if (pending) return;
    clearPhotoForm();
    form.hidden = true;
    find('customDeckShowAdd').focus();
  };
})();
