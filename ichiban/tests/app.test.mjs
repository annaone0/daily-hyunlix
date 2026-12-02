import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { webcrypto } from 'node:crypto';
import vm from 'node:vm';

const source = await readFile(new URL('../app.js', import.meta.url), 'utf8');
const footer = /  if \(document\.readyState === "loading"\)[\s\S]*?\n\}\)\(\);/;
assert.match(source, footer, 'test instrumentation must replace only the startup footer');
const instrumented = source.replace(footer, `  globalThis.__test = {
    defaultState, validateState, save, load, startDraw, csvCell, renderHist,
    importBackup, changePin, undoLast, resetAll, bind, acquireStorageLock,
    canMutate, renderInv, renderTotals, ITEMS, LAST_ONE, STORAGE_KEY,
    getState: () => JSON.parse(JSON.stringify(state)),
    setState: value => { state = value; },
    setAccess: (ready, failed = false) => { storageReady = ready; storageFailed = failed; },
    getSaved: () => lastSavedRaw
  };
})();`);

function classList() {
  const values = new Set();
  return {
    add(...names) { names.forEach(name => values.add(name)); },
    remove(...names) { names.forEach(name => values.delete(name)); },
    contains(name) { return values.has(name); },
    toggle(name, force) {
      const enabled = force === undefined ? !values.has(name) : force;
      if (enabled) values.add(name); else values.delete(name);
      return enabled;
    },
  };
}

function createElement(id = '') {
  const listeners = new Map();
  let html = '';
  let miniButtons;
  const element = {
    id, value: '', textContent: id === 'draw-count' ? '1' : '',
    disabled: false, hidden: true, dataset: {}, style: {},
    classList: classList(), children: [], onclick: null,
    addEventListener(name, callback) { listeners.set(name, callback); },
    removeEventListener(name) { listeners.delete(name); },
    setAttribute(name, value) { this[name] = String(value); },
    getAttribute(name) { return this[name]; },
    appendChild(child) { this.children.push(child); },
    focus() {}, remove() {}, click() { return this.onclick?.({ target: this }); },
    contains() { return false; },
    querySelector() { return null; },
    querySelectorAll(selector) {
      if (selector !== '.mini-btn') return [];
      if (miniButtons) return miniButtons;
      const buttons = [];
      for (const match of html.matchAll(/class="inv-row" data-id="([^"]+)"/g)) {
        const row = { dataset: { id: match[1] } };
        for (const direction of ['-1', '1']) {
          const button = createElement();
          button.dataset.d = direction;
          button.parentElement = row;
          buttons.push(button);
        }
      }
      miniButtons = buttons;
      return miniButtons;
    },
  };
  Object.defineProperty(element, 'innerHTML', {
    get() { return html; }, set(value) { html = String(value); miniButtons = undefined; },
  });
  return element;
}

function harness(options = {}) {
  const elements = new Map();
  const element = selector => {
    if (!elements.has(selector)) elements.set(selector, createElement(selector.replace(/^#/, '')));
    return elements.get(selector);
  };
  const document = {
    readyState: 'loading', body: createElement('body'),
    querySelector: element,
    querySelectorAll(selector) {
      if (selector === 'button, input' || selector === 'button, input, select, textarea') return [...elements.values()];
      return [];
    },
    getElementById(id) { return element(`#${id}`); },
    createElement,
    addEventListener() {},
  };
  const data = options.data || new Map();
  const storage = {
    failWrites: false, failReads: false, writes: 0,
    getItem(key) {
      if (this.failReads) throw new Error('Storage unavailable');
      return data.get(key) ?? null;
    },
    setItem(key, value) {
      if (this.failWrites) throw new Error('Quota exceeded');
      this.writes += 1;
      data.set(key, String(value));
    },
    removeItem(key) { data.delete(key); },
  };
  const readers = [];
  class FileReader {
    readAsText(file) {
      this.result = file.text;
      readers.push(Promise.resolve(this.onload?.()));
    }
  }
  let lockRequest;
  const lockRequests = [];
  const events = new Map();
  const navigator = options.noLocks ? {} : {
    locks: {
      request(name, config, callback) {
        lockRequest = { name, config };
        lockRequests.push(lockRequest);
        if (options.deferLocks) {
          return new Promise(resolve => {
            lockRequest.grant = () => resolve(callback(options.lock === false ? null : { name }));
          });
        }
        return Promise.resolve(callback(options.lock === false ? null : { name }));
      },
    },
  };
  const context = vm.createContext({
    document, localStorage: storage, navigator,
    crypto: webcrypto, console, Blob, URL, Intl, Date,
    Uint8Array, Uint32Array, FileReader,
    setTimeout() { return 1; }, clearTimeout() {},
    setInterval() { return 1; }, clearInterval() {},
    requestAnimationFrame() { return 1; }, cancelAnimationFrame() {},
    innerWidth: 1024, innerHeight: 768,
  });
  context.window = context;
  context.addEventListener = (name, callback) => { events.set(name, callback); };
  context.matchMedia = () => ({ matches: true });
  vm.runInContext(instrumented, context, { filename: 'app.js' });
  const api = context.__test;
  if (!options.skipLoad) {
    assert.equal(api.load(), true);
    api.setAccess(true);
    assert.equal(api.save(), true);
  }
  return {
    api, context, storage, data, element, readers, events, lockRequests,
    get lockRequest() { return lockRequest; },
  };
}

const copy = value => JSON.parse(JSON.stringify(value));
const remaining = state => Object.values(state.remaining).reduce((sum, n) => sum + n, 0);
const flush = async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); };

test('production exposes no prize forcing or test backdoor', () => {
  assert.doesNotMatch(source, /__ichibanTest|forceQueue|forceNext|drawSilent/);
});

test('94 ordinary prizes deplete exactly once and award one Last One to the final buyer', () => {
  const { api } = harness();
  const results = [];
  for (let batch = 0; batch < 10; batch += 1) {
    results.push(...api.startDraw({ count: 10, nick: `買家${batch}`, silent: true }));
  }
  const ordinary = results.filter(result => result.tier !== 'LastOne');
  const bonus = results.filter(result => result.tier === 'LastOne');
  assert.equal(ordinary.length, 94);
  assert.equal(bonus.length, 1);
  assert.equal(bonus[0].nick, ordinary.at(-1).nick);
  assert.equal(bonus[0].batchId, ordinary.at(-1).batchId);
  assert.equal(bonus[0].spend, 0);
  for (const item of api.ITEMS) {
    assert.equal(ordinary.filter(result => result.itemId === item.id).length, item.qty, item.id);
  }
  const state = api.getState();
  assert.equal(remaining(state), 0);
  assert.equal(state.lastOneAwarded, true);
  assert.equal(state.history.length, 95);
  assert.equal(api.startDraw({ count: 1, silent: true }), undefined);
  assert.equal(api.getState().history.length, 95);
  assert.doesNotThrow(() => api.validateState(state));
});

test('one draw cannot exceed the configured ten-ticket limit', () => {
  const { api } = harness();
  const results = api.startDraw({ count: 999, nick: '測試', silent: true });
  assert.equal(results.length, 10);
  assert.equal(remaining(api.getState()), 84);
});

test('undoing the final ticket also retracts its Last One and allows a correct new final buyer', async () => {
  const { api, element } = harness();
  for (let batch = 0; batch < 10; batch += 1) {
    api.startDraw({ count: 10, nick: '原最後買家', silent: true });
  }
  assert.equal(api.getState().history.at(-1).tier, 'LastOne');
  const pending = api.undoLast();
  element('#modal-ok').click();
  await pending;
  const restored = api.getState();
  assert.equal(remaining(restored), 1);
  assert.equal(restored.history.length, 93);
  assert.equal(restored.lastOneAwarded, false);
  assert.equal(restored.lastOneTo, '');
  const redrawn = api.startDraw({ count: 1, nick: '新最後買家', silent: true });
  assert.equal(redrawn.length, 2);
  assert.equal(redrawn[1].tier, 'LastOne');
  assert.equal(redrawn[1].nick, '新最後買家');
  assert.equal(api.getState().history.filter(record => record.tier === 'LastOne').length, 1);
});

test('draw persistence failure rolls back and cannot later write stale memory', () => {
  const { api, storage, data, element } = harness();
  const before = api.getState();
  const saved = data.get(api.STORAGE_KEY);
  storage.failWrites = true;
  const result = api.startDraw({ count: 3, nick: '未完成', silent: true });
  assert.ok(!result || result.length === 0);
  assert.deepEqual(api.getState(), before);
  assert.equal(data.get(api.STORAGE_KEY), saved);
  assert.equal(api.canMutate(), false);
  assert.equal(element('#summary-overlay').classList.contains('show'), false);
  storage.failWrites = false;
  api.startDraw({ count: 1, nick: '仍應停止', silent: true });
  assert.deepEqual(api.getState(), before);
  assert.equal(data.get(api.STORAGE_KEY), saved);
});

test('saved results reload intact and an unexpected storage change is never overwritten', () => {
  const original = harness();
  original.api.startDraw({ count: 4, nick: '保存後重開', silent: true });
  const before = original.api.getState();
  const reopened = harness({ data: original.data });
  assert.deepEqual(copy(reopened.api.getState()), copy(before));
  const externallyChanged = copy(before);
  externallyChanged.pin = '7890';
  const externalRaw = JSON.stringify(externallyChanged);
  original.data.set(original.api.STORAGE_KEY, externalRaw);
  original.api.startDraw({ count: 1, nick: '過期分頁', silent: true });
  assert.equal(original.data.get(original.api.STORAGE_KEY), externalRaw);
  assert.equal(original.api.canMutate(), false);
});

test('backup validator rejects malformed inventory, PIN, and history identity before use', () => {
  const { api } = harness();
  const valid = api.getState();
  assert.doesNotThrow(() => api.validateState(valid));
  const inventoryCases = [
    state => { delete state.remaining['A-dior']; },
    state => { state.remaining['A-dior'] = 0.5; },
    state => { state.remaining['A-dior'] = -1; },
    state => { state.remaining['A-dior'] = 2; },
    state => { state.pin = 'abcdefgh'; },
    state => { state.pin = '123456789'; },
    state => { state.v = 2; },
    state => { state.history = {}; },
  ];
  for (const mutate of inventoryCases) {
    const candidate = copy(valid);
    mutate(candidate);
    assert.throws(() => api.validateState(candidate));
  }
  api.startDraw({ count: 1, nick: '有效紀錄', silent: true });
  const withHistory = api.getState();
  const historyCases = [
    record => { record.itemId = 'not-an-item'; },
    record => { record.tier = '<img src=x onerror=alert(1)>'; },
    record => { record.item = '假獎品'; },
    record => { record.time = 'not-a-date'; },
    record => { record.proxy = 'false'; },
    record => { record.spend = -100; },
  ];
  for (const mutate of historyCases) {
    const candidate = copy(withHistory);
    mutate(candidate.history[0]);
    assert.throws(() => api.validateState(candidate));
  }
});

test('corrupt saved data remains intact and blocks writes rather than silently resetting', () => {
  const data = new Map([['hxfxChristmasIchiban2026', '{broken json']]);
  const { api, storage } = harness({ data, skipLoad: true });
  assert.equal(api.load(), false);
  assert.equal(api.canMutate(), false);
  assert.equal(data.get(api.STORAGE_KEY), '{broken json');
  assert.equal(storage.writes, 0);
  assert.equal(api.save(), false);
  assert.equal(data.get(api.STORAGE_KEY), '{broken json');
});

test('invalid import does not touch the existing saved history or ask to overwrite', async () => {
  const { api, storage, data, element } = harness();
  api.startDraw({ count: 2, nick: '原紀錄', silent: true });
  const saved = data.get(api.STORAGE_KEY);
  const writes = storage.writes;
  const invalid = api.defaultState();
  invalid.pin = 'not-digits';
  api.importBackup({ text: JSON.stringify(invalid) });
  await flush();
  assert.equal(data.get(api.STORAGE_KEY), saved);
  assert.equal(storage.writes, writes);
  assert.equal(element('#modal-overlay').classList.contains('show'), false);
});

test('valid import requires confirmation and cancellation preserves all existing state', async () => {
  const { api, storage, data, element } = harness();
  api.startDraw({ count: 2, nick: '原紀錄', silent: true });
  const before = api.getState();
  const saved = data.get(api.STORAGE_KEY);
  const writes = storage.writes;
  api.importBackup({ text: JSON.stringify(api.defaultState()) });
  await flush();
  assert.equal(element('#modal-overlay').classList.contains('show'), true);
  assert.equal(storage.writes, writes);
  element('#modal-cancel').click();
  await flush();
  assert.deepEqual(api.getState(), before);
  assert.equal(data.get(api.STORAGE_KEY), saved);
});

test('confirmed import replaces state only after a successful save', async () => {
  const { api, storage, data, element } = harness();
  api.startDraw({ count: 2, nick: '原紀錄', silent: true });
  const before = api.getState();
  const saved = data.get(api.STORAGE_KEY);
  const replacement = copy(api.defaultState());
  replacement.pin = '5678';
  api.importBackup({ text: JSON.stringify(replacement) });
  await flush();
  storage.failWrites = true;
  element('#modal-ok').click();
  await flush();
  assert.deepEqual(api.getState(), before);
  assert.equal(data.get(api.STORAGE_KEY), saved);
  assert.equal(api.canMutate(), false);
});

test('inventory, PIN, proxy, undo, and reset mutations also roll back on failed persistence', async () => {
  for (const mutation of ['inventory', 'pin', 'proxy', 'undo', 'reset']) {
    const { api, storage, element } = harness();
    api.startDraw({ count: 2, nick: '原紀錄', silent: true });
    const before = api.getState();
    storage.failWrites = true;
    if (mutation === 'inventory') {
      api.renderInv();
      const buttons = element('#inv-list').querySelectorAll('.mini-btn');
      const button = buttons.find(candidate => candidate.dataset.d === '-1' && before.remaining[candidate.parentElement.dataset.id] > 0);
      assert.ok(button);
      button.click();
    } else if (mutation === 'pin') {
      element('#pin-old').value = before.pin;
      element('#pin-new').value = '6789';
      element('#pin-new2').value = '6789';
      api.changePin();
    } else if (mutation === 'proxy') {
      api.bind();
      element('#toggle-proxy').click();
    } else if (mutation === 'undo') {
      const pending = api.undoLast();
      element('#modal-ok').click();
      await pending;
    } else {
      await api.resetAll(true);
    }
    assert.deepEqual(api.getState(), before, mutation);
    assert.equal(api.canMutate(), false, mutation);
  }
});

test('CSV values neutralize spreadsheet formulas and preserve normal CSV quoting', () => {
  const { api } = harness();
  for (const value of ['=1+1', '+SUM(1)', '-1+2', '@SUM(1)', '  =1+1', '\t=1+1']) {
    const encoded = api.csvCell(value);
    const decoded = encoded.startsWith('"') ? encoded.slice(1, -1).replace(/""/g, '"') : encoded;
    assert.equal(decoded[0], "'", value);
  }
  assert.equal(api.csvCell('普通暱稱'), '普通暱稱');
  assert.equal(api.csvCell('a,"b"'), '"a,""b"""');
});

test('history HTML escapes participant and tier text even if state is tampered in memory', () => {
  const { api, element } = harness();
  api.startDraw({ count: 1, nick: '<img src=x onerror=alert(1)>', silent: true });
  const state = api.getState();
  state.history[0].tier = '<svg onload=alert(1)>';
  api.setState(state);
  api.renderHist();
  assert.doesNotMatch(element('#hist-body').innerHTML, /<img|<svg/);
  assert.match(element('#hist-body').innerHTML, /&lt;img/);
  assert.match(element('#hist-body').innerHTML, /&lt;svg/);
});

test('a second tab with no exclusive lock cannot draw or mutate settings', async () => {
  const { api, storage, element } = harness({ lock: false });
  api.setAccess(false);
  api.acquireStorageLock();
  await flush();
  assert.equal(api.canMutate(), false);
  const before = api.getState();
  const writes = storage.writes;
  api.startDraw({ count: 1, silent: true });
  api.bind();
  element('#toggle-proxy').click();
  await api.resetAll(true);
  assert.deepEqual(api.getState(), before);
  assert.equal(storage.writes, writes);
  assert.equal(element('#btn-draw').disabled, true);
  assert.ok(element('#storage-notice').textContent.length > 0);
});

test('the owning tab requests an exclusive non-stealing lifetime lock', async () => {
  const run = harness();
  run.api.setAccess(false);
  run.api.acquireStorageLock();
  await flush();
  assert.equal(run.api.canMutate(), true);
  assert.equal(run.lockRequest.config.mode ?? 'exclusive', 'exclusive');
  assert.equal(run.lockRequest.config.ifAvailable, true);
  assert.notEqual(run.lockRequest.config.steal, true);
  assert.ok(run.lockRequest.name.includes(run.api.STORAGE_KEY));
});

test('acquiring the owner lock reloads the saved inventory before enabling writes', async () => {
  const owner = harness();
  owner.api.startDraw({ count: 3, nick: '上一分頁', silent: true });
  const saved = owner.api.getState();
  const reopened = harness({ data: owner.data, skipLoad: true });
  assert.equal(remaining(reopened.api.getState()), 94);
  await reopened.api.acquireStorageLock();
  assert.equal(reopened.api.canMutate(), true);
  assert.deepEqual(copy(reopened.api.getState()), copy(saved));
  assert.equal(remaining(reopened.api.getState()), 91);
});

test('a cached page releases ownership and must reacquire and reload before becoming writable', async () => {
  const run = harness({ deferLocks: true });
  run.api.setAccess(false);
  const initialOwnership = run.api.acquireStorageLock();
  assert.equal(run.api.canMutate(), false);
  run.lockRequests[0].grant();
  await initialOwnership;
  run.api.bind();
  run.api.startDraw({ count: 1, nick: '返回前', silent: true });

  assert.equal(typeof run.events.get('pagehide'), 'function');
  run.events.get('pagehide')({ persisted: true });
  assert.equal(run.api.canMutate(), false);
  assert.equal(run.element('#btn-draw').disabled, true);

  const nextOwner = harness({ data: run.data });
  nextOwner.api.startDraw({ count: 2, nick: '暫存期間', silent: true });
  const updated = nextOwner.api.getState();

  assert.equal(typeof run.events.get('pageshow'), 'function');
  run.events.get('pageshow')({ persisted: true });
  assert.equal(run.lockRequests.length, 2);
  assert.equal(run.api.canMutate(), false, 'restoring the page alone cannot restore write access');
  run.api.startDraw({ count: 1, nick: '尚未取得鎖', silent: true });
  assert.equal(JSON.parse(run.data.get(run.api.STORAGE_KEY)).history.length, 3);

  run.lockRequests[1].grant();
  await flush();
  assert.equal(run.api.canMutate(), true);
  assert.deepEqual(copy(run.api.getState()), copy(updated));
  assert.equal(remaining(run.api.getState()), 91);
});

test('browsers without Web Locks remain read-only with an actionable notice', async () => {
  const { api, element } = harness({ noLocks: true });
  api.setAccess(false);
  api.acquireStorageLock();
  await flush();
  assert.equal(api.canMutate(), false);
  assert.equal(element('#btn-draw').disabled, true);
  assert.ok(element('#storage-notice').textContent.length > 0);
});
