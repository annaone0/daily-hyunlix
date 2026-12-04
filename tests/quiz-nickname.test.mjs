import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = name => fs.readFileSync(new URL(name, root), 'utf8');
const source = read('heart-quiz.js');
const plain = value => JSON.parse(JSON.stringify(value));
const escapeText = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const decode = value => value.replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'");

function parseAttributes(raw) {
  const attrs = {};
  for (const match of raw.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[match[1]] = decode(match[2] ?? match[3] ?? match[4] ?? '');
  return attrs;
}

function harness({ preview = true, now = '2026-12-04T02:00:00+08:00', hash = '' } = {}) {
  const fixture = read(preview ? 'heart-flutter-preview.html' : 'heart-flutter.html');
  const elements = new Set();
  const canvasRecords = [];
  const timers = [];
  const intervals = [];
  const copied = [];
  const shared = [];
  const downloads = [];
  const requests = [];
  const data = new Map();
  let focus = null;

  const canvasContext = () => {
    const texts = [];
    const values = { font: '20px serif', textAlign: 'left', texts };
    const context = new Proxy(values, {
      get(target, name) {
        if (name in target) return target[name];
        if (name === 'measureText') return text => ({ width: Array.from(String(text)).length * (parseFloat(target.font.match(/[\d.]+px/)?.[0]) || 20) * .6 });
        if (name === 'fillText') return (text, x, y, maxWidth) => texts.push({ text: String(text), x, y, maxWidth, font: target.font });
        if (name === 'createLinearGradient' || name === 'createRadialGradient') return () => ({ addColorStop() {} });
        return () => {};
      },
      set(target, name, value) { target[name] = value; return true; },
    });
    canvasRecords.push(context);
    return context;
  };

  function matches(node, selector) {
    if (node.tagName === '#TEXT') return false;
    const attrs = [...selector.matchAll(/\[([\w-]+)(?:=["']?([^\]"']+)["']?)?\]/g)];
    for (const attr of attrs) if (!(attr[1] in node.attributes) || (attr[2] !== undefined && node.attributes[attr[1]] !== attr[2])) return false;
    const clean = selector.replace(/\[[^\]]+\]/g, '');
    const id = clean.match(/#([\w-]+)/)?.[1];
    if (id && node.id !== id) return false;
    const classes = [...clean.matchAll(/\.([\w-]+)/g)].map(m => m[1]);
    if (!classes.every(c => node.classList.contains(c))) return false;
    const tag = clean.match(/^[\w-]+/)?.[0];
    return !tag || tag.toUpperCase() === node.tagName;
  }

  function makeNode(tag = 'div', attrs = {}) {
    const classNames = new Set((attrs.class || '').split(/\s+/).filter(Boolean));
    const listeners = new Map();
    let text = '';
    let ctx;
    const node = {
      tagName: tag.toUpperCase(), attributes: { ...attrs }, children: [], parentElement: null,
      dataset: {}, style: { setProperty(name, value) { this[name] = value; } }, listeners,
      hidden: Object.hasOwn(attrs, 'hidden'), disabled: Object.hasOwn(attrs, 'disabled'),
      value: attrs.value || '', open: false,
      classList: {
        add(...values) { values.forEach(v => classNames.add(v)); },
        remove(...values) { values.forEach(v => classNames.delete(v)); },
        contains(value) { return classNames.has(value); },
        toggle(value, force) { const next = force ?? !classNames.has(value); next ? classNames.add(value) : classNames.delete(value); return next; },
      },
      setAttribute(name, value) {
        this.attributes[name] = String(value);
        if (name.startsWith('data-')) this.dataset[name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = String(value);
      },
      getAttribute(name) { return this.attributes[name] ?? null; },
      removeAttribute(name) { delete this.attributes[name]; },
      addEventListener(name, callback) { if (!listeners.has(name)) listeners.set(name, []); listeners.get(name).push(callback); },
      removeEventListener() {},
      async fire(name, init = {}) {
        const event = { type: name, target: this, currentTarget: this, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...init };
        for (const callback of listeners.get(name) || []) await callback(event);
        return event;
      },
      async click() {
        if (this.disabled) return;
        if (this.tagName === 'A' && this.download) downloads.push({ href: this.href, filename: this.download });
        const event = await this.fire('click');
        if (!event.defaultPrevented && this.attributes.type === 'submit') await this.closest('form')?.fire('submit');
      },
      append(...nodes) { for (const child of nodes) { const value = typeof child === 'string' ? makeText(child) : child; value.parentElement = this; this.children.push(value); } },
      appendChild(child) { this.append(child); return child; },
      replaceChildren(...nodes) { this.children = []; text = ''; this.append(...nodes); },
      remove() { if (this.parentElement) this.parentElement.children = this.parentElement.children.filter(n => n !== this); },
      focus() { focus = this; }, select() {},
      closest(selector) { let candidate = this; while (candidate) { if (matches(candidate, selector)) return candidate; candidate = candidate.parentElement; } return null; },
      querySelectorAll(selector) {
        const parts = selector.trim().split(/\s+/);
        const found = [];
        const walk = (at, index) => {
          for (const child of at.children) {
            if (matches(child, parts[index])) { if (index === parts.length - 1) found.push(child); else walk(child, index + 1); }
            walk(child, index);
          }
        };
        walk(this, 0);
        return [...new Set(found)];
      },
      querySelector(selector) { return this.querySelectorAll(selector)[0] || null; },
      showModal() { this.open = true; }, close() { this.open = false; },
      getBoundingClientRect() { return { left: 0, top: 0, right: 500, bottom: 500 }; },
      getContext() { return ctx ||= canvasContext(); },
      toBlob(callback, type) { callback(new Blob(['test card'], { type })); },
      setCustomValidity(message) { this.validationMessage = message; }, reportValidity() { return !this.validationMessage; },
    };
    for (const [key, value] of Object.entries(attrs)) if (key.startsWith('data-')) node.setAttribute(key, value);
    Object.defineProperties(node, {
      id: { get() { return this.attributes.id || ''; }, set(value) { this.attributes.id = value; } },
      className: { get() { return [...classNames].join(' '); }, set(value) { classNames.clear(); value.split(/\s+/).forEach(v => classNames.add(v)); } },
      textContent: { get() { return text + this.children.map(c => c.textContent).join(''); }, set(value) { text = String(value); this.children = []; } },
      innerHTML: { get() { return escapeText(text) + this.children.map(serialize).join(''); }, set(value) { text = ''; this.children = []; parse(String(value), this); } },
    });
    elements.add(node);
    return node;
  }
  function makeText(value) { return makeNode('#text', { text: value }); }
  function serialize(node) {
    if (node.tagName === '#TEXT') return escapeText(node.attributes.text || node.textContent);
    return `<${node.tagName.toLowerCase()}${Object.entries(node.attributes).map(([k, v]) => ` ${k}="${escapeText(v)}"`).join('')}>${node.innerHTML}</${node.tagName.toLowerCase()}>`;
  }
  function parse(html, parent) {
    const clean = html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
    const stack = [parent];
    const voids = new Set(['META', 'LINK', 'INPUT', 'BR', 'HR', 'IMG', 'WBR', 'SOURCE']);
    for (const token of clean.matchAll(/<\/?([A-Za-z][\w-]*)\b([^>]*)>|([^<]+)/g)) {
      if (token[3] !== undefined) { if (token[3].trim()) { const n = makeText(decode(token[3])); n.textContent = decode(token[3]); stack.at(-1).append(n); } continue; }
      const tag = token[1].toUpperCase();
      if (token[0].startsWith('</')) { const i = stack.findLastIndex(n => n.tagName === tag); if (i > 0) stack.length = i; continue; }
      const n = makeNode(tag, parseAttributes(token[2])); stack.at(-1).append(n);
      if (!voids.has(tag) && !token[0].endsWith('/>')) stack.push(n);
    }
  }

  const documentRoot = makeNode('document');
  parse(fixture, documentRoot);
  const document = {
    documentElement: documentRoot.querySelector('html'), body: documentRoot.querySelector('body'), hidden: false,
    getElementById(id) { return documentRoot.querySelector(`#${id}`); },
    querySelector: selector => documentRoot.querySelector(selector), querySelectorAll: selector => documentRoot.querySelectorAll(selector),
    createElement: tag => makeNode(tag), createElementNS: (_, tag) => makeNode(tag), createTextNode: makeText,
    addEventListener() {}, fonts: { ready: Promise.resolve() },
  };
  const location = new URL(`https://annaone0.github.io/daily-hyunlix/${preview ? 'heart-flutter-preview.html' : 'heart-flutter.html'}${hash}`);
  const originalNow = Date.parse(now);
  class ClockDate extends Date { constructor(...args) { super(...(args.length ? args : [originalNow])); } static now() { return originalNow; } }
  class TestURL extends URL { static createObjectURL() { return 'blob:local-card'; } static revokeObjectURL() {} }
  const context = vm.createContext({
    document, location, URL: TestURL, Date: ClockDate, Intl, console, Blob, File,
    localStorage: { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)) },
    history: { replaceState(_, __, path) { const next = new URL(path, location.href); location.href = next.href; } },
    navigator: { clipboard: { async writeText(value) { copied.push(value); } }, async share(value) { shared.push(value); } },
    fetch: async url => { requests.push(String(url)); const pack = JSON.parse(read(`locales/${new URL(url).pathname.split('/').at(-1)}`)); return { ok: true, json: async () => pack }; },
    setTimeout: callback => { timers.push(callback); return timers.length; }, clearTimeout() {},
    setInterval: callback => { intervals.push(callback); return intervals.length; }, clearInterval() {},
    requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    innerWidth: 390, innerHeight: 844, devicePixelRatio: 2,
  });
  context.window = context;
  context.matchMedia = () => ({ matches: true, addEventListener() {} });
  context.scrollTo = () => {};
  context.addEventListener = () => {};
  const injection = `\nglobalThis.__test = {
    normalizeNickname, showNickname, submitNickname, restart, pick, score, renderResult,
    resultShareText, buildResultURL, createResultCard, downloadResultCard, nativeShareResult,
    isOpen, validLocale, setLanguage, QUESTIONS, BASE_LOCALE,
    getState:()=>({nickname,currentView,step,answers:[...answers],currentResult}),
    setNickname:value=>{nickname=value;},
    getCopy:()=>copy
  };`;
  vm.runInContext(source + injection, context, { filename: 'heart-quiz.js' });
  return {
    api: context.__test, document, context, canvasRecords, copied, shared, downloads, requests, data,
    el: id => document.getElementById(id),
    async settle() { for (let i = 0; i < 8; i++) await Promise.resolve(); },
    async flushTimers() { let count = 0; while (timers.length) { if (++count > 20) throw Error('Unexpected timer loop'); await timers.shift()(); } },
    get focused() { return focus; },
  };
}

test('both pages have a real nickname form and the nickname does not become a scored question', () => {
  for (const file of ['heart-flutter.html', 'heart-flutter-preview.html']) {
    const html = read(file);
    assert.match(html, /id="nicknameForm"/);
    assert.match(html, /id="nicknameInput"/);
    assert.match(html, /id="nicknameError"/);
  }
  const run = harness();
  const original = fs.readFileSync(new URL('../../../daily-hyunlix-integration/heart-quiz.js', import.meta.url), 'utf8');
  const originalWeights = JSON.parse(original.match(/const QUESTIONS = (\[[^\n]+\]);/)[1]);
  assert.equal(run.api.QUESTIONS.length, 9);
  assert.deepEqual(plain(run.api.QUESTIONS), originalWeights);
});

test('empty nicknames cannot start the nine questions and Unicode names remain intact', async () => {
  const run = harness();
  await run.el('startBtn').click();
  assert.equal(run.api.getState().currentView, 'nickname');
  run.el('nicknameInput').value = ' \n\t ';
  await run.el('nicknameForm').fire('submit');
  assert.equal(run.api.getState().currentView, 'nickname');
  assert.equal(run.el('nicknameInput').getAttribute('aria-invalid'), 'true');
  assert.ok(run.el('nicknameError').textContent);
  assert.equal(run.api.getState().answers.length, 0);
  run.el('nicknameInput').value = '\u200b\u2060\uFEFF';
  await run.el('nicknameForm').fire('submit');
  assert.equal(run.api.getState().currentView, 'nickname', 'an invisible-only nickname is still empty');
  const emoji = '👩🏽‍💻';
  assert.equal(run.api.normalizeNickname(`  ${emoji} 萬萬靈  `), `${emoji} 萬萬靈`);
  assert.equal(run.api.normalizeNickname('辰'.repeat(25)), '辰'.repeat(20));
  for (const emojiName of ['👨‍👩‍👧‍👦', '🇹🇼', '👩🏽‍💻']) assert.equal(run.api.normalizeNickname(emojiName.repeat(25)), emojiName.repeat(20));
  assert.equal(run.api.normalizeNickname('  月\u202E亮\t教友\u0000  '), '月 亮 教友');
  assert.ok(!/[\uD800-\uDBFF]$/.test(run.api.normalizeNickname('😀'.repeat(30))));
});

test('a real nickname-to-nine-question flow produces a personal result without adding user HTML', async () => {
  const run = harness();
  const name = '<b>教友♡</b>';
  await run.el('startBtn').click();
  run.el('nicknameInput').value = name;
  await run.el('nicknameForm').fire('submit');
  assert.equal(run.api.getState().nickname, name);
  assert.equal(run.api.getState().currentView, 'quiz');
  assert.equal(run.api.getState().step, 0);
  for (let q = 0; q < 9; q++) await run.el('opts').children[0].click();
  await run.flushTimers();
  assert.equal(run.api.getState().answers.length, 9);
  assert.equal(run.api.getState().currentView, 'result');
  const recipient = run.el('result').querySelector('.result-recipient');
  assert.ok(recipient.textContent.includes(name));
  assert.equal(recipient.querySelector('b'), null, 'nickname must be rendered as text, not markup');
  assert.ok(![...run.data.values()].some(value => value.includes(name)), 'nickname is never saved to localStorage');
  assert.ok(!run.requests.some(value => value.includes(encodeURIComponent(name)) || value.includes(name)), 'nickname is not transmitted');
});

test('copied and native shares include the nickname while the result URL does not', async () => {
  const run = harness();
  const name = '小星星🩷';
  run.api.setNickname(name);
  const result = run.api.score(Array(9).fill(0));
  run.api.renderResult(result);
  await run.el('shareBtn').click();
  assert.equal(run.copied.length, 1);
  assert.ok(run.copied[0].includes(name));
  assert.ok(run.copied[0].includes(run.api.getCopy().results[result.result].baptism.name));
  const url = String(run.api.buildResultURL(result));
  assert.match(url, /#result=/);
  assert.ok(!decodeURIComponent(url).includes(name));
  assert.ok(!url.includes('nickname=') && !url.includes('name='));
  await run.api.nativeShareResult(result);
  assert.equal(run.shared.length, 1);
  assert.ok(run.shared[0].text.includes(name));
  assert.ok(!decodeURIComponent(run.shared[0].url).includes(name));
});

test('the downloadable result card contains the nickname and actual result in each supported language', async () => {
  const run = harness();
  const name = '月亮教友🌙';
  run.api.setNickname(name);
  const result = run.api.score(Array(9).fill(1));
  run.api.renderResult(result);
  for (const language of ['zh-Hant', 'en', 'ja', 'ko']) {
    await run.api.setLanguage(language, { persist: false });
    const card = run.api.createResultCard(result);
    assert.ok(card.width > 0 && card.height > 0);
    const written = card.getContext('2d').texts.map(row => row.text).join('\n');
    assert.ok(written.includes(name), language);
    assert.ok(written.includes(run.api.getCopy().results[result.result].baptism.name), language);
  }
  await run.el('downloadCardBtn').click();
  assert.equal(run.downloads.length, 1);
  assert.match(run.downloads[0].filename, /\.png$/);
});

test('clipboard fallback keeps the personal text, and cancelling native share does not copy unexpectedly', async () => {
  const run = harness();
  const name = '教友$&<星光>';
  run.api.setNickname(name);
  const result = run.api.score(Array(9).fill(2));
  run.api.renderResult(result);
  run.context.navigator.clipboard.writeText = async () => { throw Error('Clipboard denied'); };
  await run.el('shareBtn').click();
  assert.equal(run.el('shareFallback').hidden, false);
  assert.ok(run.el('shareFallback').value.includes(name));
  assert.match(run.el('shareFallback').value, /\nhttps:\/\/annaone0\.github\.io/);
  assert.ok(run.el('shareNote').textContent);
  const previousText = run.el('shareFallback').value;
  run.context.navigator.share = async () => { const error = Error('Cancelled'); error.name = 'AbortError'; throw error; };
  await run.api.nativeShareResult(result);
  assert.equal(run.copied.length, 0);
  assert.equal(run.el('shareFallback').value, previousText);
});

test('old shared result links still open without inventing a recipient, and playing again asks for a nickname', async () => {
  const run = harness({ hash: '#result=clingy.fx.25' });
  assert.equal(run.api.getState().currentView, 'result');
  assert.equal(run.api.getState().nickname, '');
  assert.ok(run.el('result').querySelector('.result-recipient').textContent.includes(run.api.getCopy().ui.nicknameGuest));
  await run.el('againBtn').click();
  assert.equal(run.api.getState().currentView, 'nickname');
  assert.equal(run.api.getState().answers.length, 0);
  assert.equal(run.context.location.hash, '');
});

test('official release timing and preview bypass stay unchanged', async () => {
  const before = harness({ preview: false, now: '2026-12-19T10:59:59+08:00' });
  assert.equal(before.api.isOpen(), false);
  assert.equal(before.api.getState().currentView, 'comingSoon');
  assert.equal(before.el('startBtn').disabled, true);
  await before.el('startBtn').click();
  assert.equal(before.api.getState().currentView, 'comingSoon');
  const at = harness({ preview: false, now: '2026-12-19T03:00:00Z' });
  assert.equal(at.api.isOpen(), true);
  assert.equal(at.api.getState().currentView, 'intro');
  const preview = harness({ preview: true, now: '2026-12-04T02:00:00+08:00' });
  assert.equal(preview.api.isOpen(), true);
  await preview.el('startBtn').click();
  assert.equal(preview.api.getState().currentView, 'nickname');
});

test('new locale UI is complete and the existing question and result content is unchanged', () => {
  const run = harness();
  for (const language of ['zh-Hant', 'en', 'ja', 'ko']) {
    const pack = JSON.parse(read(`locales/${language}.json`));
    const original = JSON.parse(fs.readFileSync(new URL(`../../../daily-hyunlix-integration/locales/${language}.json`, import.meta.url), 'utf8'));
    assert.equal(run.api.validLocale(pack), true, language);
    for (const key of ['questions', 'results', 'pairings', 'leadRead']) assert.deepEqual(pack[key], original[key], `${language}.${key}`);
  }
});
