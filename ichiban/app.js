(function () {
  "use strict";

  const STORAGE_KEY = "hxfxChristmasIchiban2026";
  const TOTAL_TICKETS = 94;
  const PRICE = 100;
  const DEFAULT_PIN = "1219";
  const TZ = "Asia/Taipei";
  const IS_ADMIN = document.body?.dataset?.view === "admin";
  let adminUnlocked = false;

  const ASSETS = window.ICHIBAN_ASSETS || {};

  const TIERS = [
    { id: "A", name: "A賞", gold: true, hero: "dior" },
    { id: "B", name: "B賞", gold: true, hero: "tamburins" },
    { id: "C", name: "C賞", hero: "albums" },
    { id: "D", name: "D賞", hero: "holders" },
    { id: "E", name: "E賞", hero: "shampoo" },
    { id: "F", name: "F賞", hero: "photogray" },
    { id: "G", name: "G賞", hero: "charm" },
    { id: "H", name: "H賞", hero: "ringcandy" },
  ];

  const ITEMS = [
    { id: "A-dior", tier: "A", name: "Dior 聖誕口紅 #720 刻字 Hyunlix", short: "Dior #720 刻字 Hyunlix", qty: 1, img: "dior" },
    { id: "B-tamb", tier: "B", name: "Tamburins 護手霜 CHAMO", short: "Tamburins CHAMO", qty: 1, img: "tamburins" },
    { id: "C-this", tier: "C", name: "THIS ver（空專）1 張＋日專單封自選 1 張（先抽先選）", label: "THIS ver（空專）1 張", short: "THIS ver＋日專單封自選（先抽先選）", qty: 3, img: "this_ver" },
    { id: "C-that", tier: "C", name: "THAT ver（空專）1 張＋日專單封自選 1 張（先抽先選）", label: "THAT ver（空專）1 張", short: "THAT ver＋日專單封自選（先抽先選）", qty: 4, img: "that_ver" },
    { id: "D-dollbag", tier: "D", name: "三麗鷗蝴蝶結娃包（大耳狗／美樂蒂）", short: "蝴蝶結娃包", qty: 2, img: "dollbag" },
    { id: "D-holder", tier: "D", name: "Princess 卡套", short: "Princess 卡套", qty: 2, img: "holders" },
    { id: "D-clear", tier: "D", name: "三麗鷗透明卡套（大耳狗／美樂蒂）", short: "透明卡套", qty: 2, img: "sleeves" },
    { id: "D-poker", tier: "D", name: "SKZ 非官方 POKER（明洞購入）", short: "非官方 POKER", qty: 1, img: "poker" },
    { id: "D-bath", tier: "D", name: "SKZOO 沐浴球", short: "SKZOO 沐浴球", qty: 2, img: "bathbomb" },
    { id: "E-brush", tier: "E", name: "三麗鷗牙刷旅行組（大耳狗／美樂蒂）", short: "牙刷旅行組", qty: 2, img: "toothbrush" },
    { id: "E-nails", tier: "E", name: "三麗鷗穿戴甲（布里斯本購入）", short: "穿戴甲", qty: 2, img: "nails" },
    { id: "E-pouch-c", tier: "E", name: "三麗鷗萬用包（大耳狗）", short: "大耳狗萬用包", qty: 2, img: "pouches" },
    { id: "E-shampoo", tier: "E", name: "三麗鷗迷你乾洗髮（大耳狗／美樂蒂）", short: "迷你乾洗髮", qty: 2, img: "shampoo" },
    { id: "E-hanky", tier: "E", name: "三麗鷗手帕（大耳狗／美樂蒂）", short: "手帕", qty: 2, img: "handkerchiefs" },
    { id: "E-clips", tier: "E", name: "三麗鷗植絨髮夾（各一對）", short: "植絨髮夾", qty: 2, img: "hairclips" },
    { id: "E-pet3d", tier: "E", name: "三麗鷗 PET 3D 貼紙（大耳狗／美樂蒂）", short: "PET 3D 貼紙", qty: 2, img: "pet3d" },
    { id: "F-washi", tier: "F", name: "藏壽司大耳狗紙膠帶", short: "藏壽司紙膠帶", qty: 1, img: "washi" },
    { id: "F-badge", tier: "F", name: "藏壽司大耳狗徽章", short: "藏壽司徽章", qty: 1, img: "badge" },
    { id: "F-photo", tier: "F", name: "Photogray 官方辰菲相框", short: "Photogray 相框", qty: 4, img: "photogray" },
    { id: "F-gongcha", tier: "F", name: "貢茶小卡 set", short: "貢茶小卡", qty: 4, img: "gongcha_cards" },
    { id: "F-bandaid", tier: "F", name: "三麗鷗 OK繃（大耳狗／美樂蒂）", short: "三麗鷗 OK繃", qty: 3, img: "bandaid" },
    { id: "F-pouch-m", tier: "F", name: "三麗鷗萬用包（美樂蒂）", short: "美樂蒂萬用包", qty: 1, img: "pouches" },
    { id: "F-key", tier: "F", name: "NET 情侶愛心大頭照鑰匙圈（White／Silver）", short: "NET 愛心鑰匙圈", qty: 3, img: "keychain" },
    { id: "G-pvc", tier: "G", name: "三麗鷗 PVC 立體貼紙（大耳狗／美樂蒂）", short: "PVC 立體貼紙", qty: 2, img: "pvc" },
    { id: "G-charm", tier: "G", name: "貢茶吊飾", short: "貢茶吊飾", qty: 6, img: "charm" },
    { id: "G-pc", tier: "G", name: "辰菲小卡（辰×9、菲×7）", short: "辰菲小卡", qty: 16, img: "photocards" },
    { id: "H-ring", tier: "H", name: "三麗鷗隨機戒指糖", short: "三麗鷗隨機戒指糖", qty: 21, img: "ringcandy" },
  ];

  const LAST_ONE = {
    id: "LastOne",
    tier: "LastOne",
    name: "壽司郎便當袋＋菲幼稚園娃",
    short: "壽司郎便當袋＋菲幼稚園娃",
    qty: 1,
    img: "lastone",
    special: true,
  };

  const ITEM_MAP = Object.fromEntries(ITEMS.concat([LAST_ONE]).map((it) => [it.id, it]));

  /* -------- state -------- */
  let state = defaultState();
  let lastSavedRaw = JSON.stringify(state);
  let lastStoredRaw = null;
  let recoverableRaw = null;
  let storageReady = false;
  let storageFailed = false;
  let storageMessage = "正在檢查本機儲存與操作分頁，請稍候。";
  let releaseStorageLock = null;
  let pageActive = true;
  let lockAttempt = 0;
  let skipAnim = false;
  let drawBusy = false;
  let currentBatch = [];
  let revealIndex = 0;
  let skipRest = false;
  let tapWait = null;
  let frozenReveal = false;
  let skipCurrent = false;
  let skipArmed = null;

  function defaultState() {
    const remaining = {};
    ITEMS.forEach((it) => { remaining[it.id] = it.qty; });
    return {
      v: 1,
      remaining,
      lastOneAwarded: false,
      lastOneTo: "",
      history: [],
      pin: DEFAULT_PIN,
      proxyMode: false,
    };
  }

  function totalRemaining() {
    return ITEMS.reduce((s, it) => s + (state.remaining[it.id] || 0), 0);
  }

  function tierRemaining(tierId) {
    return ITEMS.filter((it) => it.tier === tierId).reduce((s, it) => s + (state.remaining[it.id] || 0), 0);
  }

  function tierTotal(tierId) {
    return ITEMS.filter((it) => it.tier === tierId).reduce((s, it) => s + it.qty, 0);
  }

  function ordinarySold() {
    return state.history.filter((h) => h.tier !== "LastOne").length;
  }

  function revenue() {
    return ordinarySold() * PRICE;
  }

  function validateState(data) {
    const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
    const validText = (value, max, min = 0) => typeof value === "string" && value.length >= min && value.length <= max;
    const invalid = () => { throw new Error("備份資料格式不正確"); };
    if (!isObject(data) || data.v !== 1 || !isObject(data.remaining) ||
        typeof data.lastOneAwarded !== "boolean" || !validText(data.lastOneTo, 20) ||
        typeof data.proxyMode !== "boolean" || typeof data.pin !== "string" || !/^\d{4,8}$/.test(data.pin) ||
        !Array.isArray(data.history)) invalid();
    const legacyC = { "C-this": "This&That 空專（THIS VER）", "C-that": "This&That 空專（THAT VER）" };
    // Restore split stock from the pooled release, preserving the recorded prize names.
    if (Object.hasOwn(data.remaining, "C-set")) {
      const { "C-set": left, ...remaining } = data.remaining;
      if (!Number.isInteger(left) || left < 0 || left > 7 ||
          Object.hasOwn(remaining, "C-this") || Object.hasOwn(remaining, "C-that")) invalid();
      let usedThis = 0;
      const history = data.history.map(h => {
        if (h?.itemId !== "C-set") return h;
        const itemId = h.item === legacyC["C-that"] ? "C-that" : "C-this";
        if (itemId === "C-this") usedThis++;
        return { ...h, itemId };
      });
      remaining["C-this"] = Math.max(left - 4, Math.min(left, 3 - usedThis));
      remaining["C-that"] = left - remaining["C-this"];
      data = { ...data, remaining, history };
    }
    const next = defaultState();
    if (Object.keys(data.remaining).length !== ITEMS.length) invalid();
    ITEMS.forEach((it) => {
      const n = data.remaining[it.id];
      if (!Object.hasOwn(data.remaining, it.id) || !Number.isInteger(n) || n < 0 || n > it.qty) invalid();
      next.remaining[it.id] = n;
    });
    const seen = new Set();
    let lastOneRecord = null;
    next.history = data.history.map((h) => {
      if (!isObject(h) || !validText(h.id, 128, 1) || seen.has(h.id) ||
          !validText(h.batchId, 128, 1) || !validText(h.nick, 20) ||
          !Object.hasOwn(ITEM_MAP, h.itemId) || typeof h.time !== "string" ||
          !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(h.time) ||
          !Number.isFinite(Date.parse(h.time)) || new Date(h.time).toISOString() !== h.time ||
          typeof h.proxy !== "boolean") invalid();
      const item = ITEM_MAP[h.itemId];
      const isLast = item.id === LAST_ONE.id;
      if (h.tier !== item.tier || (h.item !== item.name && !(item.tier === "C" && legacyC[item.id] === h.item)) || h.spend !== (isLast ? 0 : PRICE) ||
          (h.bonus !== undefined && typeof h.bonus !== "boolean") ||
          (h.triggersLastOne !== undefined && typeof h.triggersLastOne !== "boolean")) invalid();
      if (isLast) {
        if (lastOneRecord || h.bonus !== true) invalid();
        lastOneRecord = h;
      } else if (h.bonus === true) invalid();
      seen.add(h.id);
      const record = { id: h.id, time: h.time, nick: h.nick, tier: item.tier, itemId: item.id,
        item: h.item, proxy: h.proxy, batchId: h.batchId, spend: isLast ? 0 : PRICE };
      if (isLast) record.bonus = true;
      if (h.triggersLastOne === true) record.triggersLastOne = true;
      return record;
    });
    if (data.lastOneAwarded !== !!lastOneRecord ||
        data.lastOneTo !== (lastOneRecord ? (lastOneRecord.nick || "未留暱稱") : "")) invalid();
    next.lastOneAwarded = data.lastOneAwarded;
    next.lastOneTo = data.lastOneTo;
    next.pin = data.pin;
    next.proxyMode = data.proxyMode;
    return next;
  }

  function canMutate() { return storageReady && !storageFailed; }

  function syncMutationControls() {
    const blocked = !canMutate();
    $$("#btn-minus, #btn-plus, #nick")
      .forEach((el) => { el.disabled = blocked; });
    $$("#btn-undo, #btn-reset, #btn-import, #file-import, #btn-pin-save, #toggle-proxy, #pin-old, #pin-new, #pin-new2, .mini-btn")
      .forEach((el) => { el.disabled = blocked || !IS_ADMIN || !adminUnlocked; });
    $$("#btn-csv, #btn-backup").forEach((el) => { el.disabled = !IS_ADMIN || !adminUnlocked; });
    const warning = $("#admin-warning");
    if (IS_ADMIN && warning) {
      warning.hidden = !blocked;
      $("#admin-reason").textContent = blocked ? "目前無法重置或調整庫存。" + storageMessage : "";
      $("#btn-retry").hidden = storageFailed;
    }
    const notice = $("#storage-notice");
    if (notice) {
      const message = !IS_ADMIN && canMutate() ? "" : storageMessage;
      notice.textContent = message;
      notice.hidden = !message;
      notice.dataset.error = storageFailed ? "true" : "false";
    }
    renderTotals();
  }

  function requireMutation() {
    if (canMutate()) return true;
    toast(storageMessage || "此分頁目前無法修改抽獎資料。");
    return false;
  }

  function requireAdmin(needsStorage = true) {
    if (!IS_ADMIN || !adminUnlocked) {
      if (IS_ADMIN) toast("請先輸入密碼解鎖後台。");
      return false;
    }
    return !needsStorage || requireMutation();
  }

  function blockStorage(message) {
    storageFailed = true;
    storageMessage = message;
    syncMutationControls();
  }

  function save() {
    if (!canMutate()) {
      state = JSON.parse(lastSavedRaw);
      return false;
    }
    try {
      if (localStorage.getItem(STORAGE_KEY) !== lastStoredRaw) {
        state = JSON.parse(lastSavedRaw);
        blockStorage("本機資料已在其他視窗變更。此分頁已停止操作，請重新整理後再繼續。");
        return false;
      }
      const next = validateState(state);
      const raw = JSON.stringify(next);
      localStorage.setItem(STORAGE_KEY, raw);
      state = next;
      lastSavedRaw = lastStoredRaw = raw;
      recoverableRaw = null;
      return true;
    } catch (e) {
      state = JSON.parse(lastSavedRaw);
      blockStorage("儲存失敗，本次操作已取消並停止抽獎。請先匯出備份，檢查瀏覽器儲存空間後重新整理。");
      toast("儲存失敗，本次操作已取消。");
      return false;
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      recoverableRaw = raw;
      const next = raw === null ? defaultState() : validateState(JSON.parse(raw));
      state = next;
      lastSavedRaw = JSON.stringify(next);
      lastStoredRaw = raw;
      recoverableRaw = null;
      return true;
    } catch (e) {
      blockStorage("本機資料無法讀取或格式異常，已停止抽獎。請先匯出備份並聯絡管理員。");
      return false;
    }
  }

  function acquireStorageLock() {
    const attempt = ++lockAttempt;
    storageReady = false;
    syncMutationControls();
    if (!navigator.locks || typeof navigator.locks.request !== "function") {
      blockStorage("此瀏覽器不支援安全的單分頁操作鎖。請使用最新版 Chrome、Edge、Safari 或 Firefox，並從 HTTPS 網址開啟。");
      return Promise.resolve(false);
    }
    return new Promise((resolveReady) => {
      navigator.locks.request(STORAGE_KEY + ":active", { mode: "exclusive", ifAvailable: true }, (lock) => {
        if (!pageActive || attempt !== lockAttempt) {
          resolveReady(false);
          return;
        }
        if (!lock) {
          storageMessage = "另一個分頁正在操作抽獎。請關閉其他一番賞前台與後台分頁，再重新整理此頁。此頁僅供查看。";
          load();
          refresh();
          syncMutationControls();
          resolveReady(false);
          return;
        }
        storageReady = true;
        if (load()) {
          // Probe persistence before enabling any draw, including a fresh installation.
          if (save()) storageMessage = "現場請固定使用同一台裝置；抽獎紀錄保存在此瀏覽器，請定期匯出備份。";
        }
        refresh();
        syncMutationControls();
        resolveReady(canMutate());
        return new Promise((resolveRelease) => { releaseStorageLock = resolveRelease; });
      }).catch(() => {
        if (attempt === lockAttempt && pageActive) {
          blockStorage("無法取得抽獎操作鎖，已停止抽獎。請關閉其他抽獎分頁後重新整理。");
        }
        resolveReady(false);
      });
    });
  }

  function suspendStorage() {
    if (IS_ADMIN) {
      adminUnlocked = false;
      pinBuffer = "";
      $("#admin-overlay")?.classList.remove("show");
      $("#pin-overlay")?.classList.remove("show");
    }
    pageActive = false;
    lockAttempt += 1;
    storageReady = false;
    if (releaseStorageLock) {
      const release = releaseStorageLock;
      releaseStorageLock = null;
      release();
    }
    if (!storageFailed) storageMessage = "此分頁已暫停，恢復頁面後將重新檢查抽獎操作鎖。";
    syncMutationControls();
  }

  function resumeStorage() {
    pageActive = true;
    return acquireStorageLock().then(() => {
      if (IS_ADMIN) openPin();
    });
  }

  /* -------- random -------- */
  function randInt(n) {
    if (n <= 0) throw new Error("randInt");
    const buf = new Uint32Array(1);
    const max = Math.floor(0x100000000 / n) * n;
    let x;
    do {
      crypto.getRandomValues(buf);
      x = buf[0];
    } while (x >= max);
    return x % n;
  }

  function pickItemId() {
    const bag = [];
    ITEMS.forEach((it) => {
      const left = state.remaining[it.id] || 0;
      for (let i = 0; i < left; i++) bag.push(it.id);
    });
    if (!bag.length) return null;
    return bag[randInt(bag.length)];
  }

  /* -------- time -------- */
  function nowIso() {
    return new Date().toISOString();
  }
  function formatTaipei(iso, withSeconds) {
    const d = iso ? new Date(iso) : new Date();
    const opt = {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    };
    if (withSeconds !== false) opt.second = "2-digit";
    return new Intl.DateTimeFormat("zh-TW", opt).format(d).replace(/\//g, "/");
  }

  function uid() {
    const b = new Uint8Array(8);
    crypto.getRandomValues(b);
    return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  }

  /* -------- DOM refs -------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* -------- render main -------- */
  function imgSrc(key) {
    return ASSETS[key] || "";
  }

  function globeHTML(imgKey, label, extraClass, size) {
    const cls = "globe " + (extraClass || "");
    const style = size ? `--s:${size}px` : "";
    const src = imgSrc(imgKey);
    return `<div class="${cls}" style="${style}">
      <div class="globe-dome">
        ${src ? `<img alt="" src="${src}">` : ""}
        <div class="globe-snowcap"></div>
        <div class="globe-glass"></div>
      </div>
      <div class="globe-base">${label ? `<span>${label}</span>` : ""}</div>
    </div>`;
  }

  function renderBoard() {
    const board = $("#board");
    if (!board) return;
    const parts = [];
    TIERS.forEach((t) => {
      const left = tierRemaining(t.id);
      const tot = tierTotal(t.id);
      const sold = left <= 0;
      const items = ITEMS.filter((it) => it.tier === t.id);
      parts.push(`<article class="tier-card ${t.gold ? "goldish" : ""} ${sold ? "soldout" : ""}" data-tier="${t.id}">
        <div class="tier-head">
          <div class="tier-letter">${t.name}</div>
          <div class="tier-count"><em>${left}</em>／${tot}</div>
        </div>
        <div class="tier-body">
          <div class="tier-visual">${globeHTML(t.hero, t.id, t.gold ? "gold" : "")}</div>
          <div class="item-list">
            ${t.id === "C" && !IS_ADMIN ? '<div class="album-note">每組另含日專單封 1 張，先抽先選（菲封面 ×4／辰封面 ×4）</div>' : ""}
            ${items.map((it) => `<div class="item-row"><span class="nm">${esc(it.label || it.name)}</span><span class="ct">${state.remaining[it.id]}／${it.qty}</span></div>`).join("")}
          </div>
        </div>
        <div class="stamp">已抽完</div>
      </article>`);
    });
    const loAwarded = state.lastOneAwarded;
    parts.push(`<article class="tier-card lastone ${loAwarded ? "awarded soldout" : "locked"}" data-tier="LastOne">
      <div class="tier-head">
        <div class="tier-letter">Last One賞</div>
        <div class="tier-count">${loAwarded ? "已贈出" : "尚未開出"}</div>
      </div>
      <div class="tier-body">
        <div class="tier-visual">${globeHTML("lastone", "")}</div>
        <div class="item-list">
          <div class="item-row"><span class="nm">${esc(LAST_ONE.name)}</span><span class="ct">${loAwarded ? "0／1" : "加碼"}</span></div>
          ${loAwarded && state.lastOneTo ? `<div class="item-row"><span class="nm">得主：${esc(state.lastOneTo)}</span><span class="ct"></span></div>` : ""}
        </div>
      </div>
      <div class="stamp">${loAwarded ? "已贈出" : ""}</div>
    </article>`);
    board.innerHTML = parts.join("");
  }

  function renderTotals() {
    const left = totalRemaining();
    const remaining = $("#remain-n");
    if (remaining) remaining.textContent = String(left);
    const btn = $("#btn-draw");
    if (btn) {
      btn.disabled = left <= 0 || drawBusy || !canMutate();
      btn.textContent = left <= 0 ? "本場已抽完" : "開始抽獎";
    }
    const n = getDrawCount();
    const price = $("#price-n");
    if (price) price.textContent = String(Math.min(n, Math.max(left, 0)) * PRICE);
    const proxy = $("#proxy-banner");
    if (proxy) {
      proxy.classList.toggle("on", !!state.proxyMode);
      proxy.hidden = !state.proxyMode;
    }
  }

  function refresh() {
    renderBoard();
    renderTotals();
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getDrawCount() {
    const n = parseInt($("#draw-count")?.textContent, 10);
    return Number.isFinite(n) ? Math.min(10, Math.max(1, n)) : 1;
  }

  function setDrawCount(n) {
    const count = $("#draw-count");
    if (!count) return;
    n = Math.min(10, Math.max(1, n | 0));
    count.textContent = String(n);
    renderTotals();
  }

  /* -------- toast / modal -------- */
  let toastTimer = null;
  function toast(msg, ms) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), ms || 2200);
  }

  function modalConfirm(title, body, confirmText, danger) {
    return new Promise((resolve) => {
      const ov = $("#modal-overlay");
      $("#modal-title").textContent = title;
      $("#modal-body").innerHTML = body;
      $("#modal-extra").innerHTML = "";
      const ok = $("#modal-ok");
      const cancel = $("#modal-cancel");
      ok.textContent = confirmText || "確定";
      ok.classList.toggle("danger", !!danger);
      ov.classList.add("show");
      const done = (v) => {
        ov.classList.remove("show");
        ok.onclick = cancel.onclick = null;
        resolve(v);
      };
      ok.onclick = () => done(true);
      cancel.onclick = () => done(false);
    });
  }

  /* -------- draw flow -------- */
  function startDraw(opt) {
    opt = opt || {};
    if (drawBusy || !requireMutation()) return;
    const left = totalRemaining();
    if (left <= 0) {
      toast("已經全部抽完了");
      return;
    }
    const requested = opt.count == null ? getDrawCount() : Number(opt.count);
    const want = Number.isInteger(requested) ? Math.min(10, Math.max(1, requested)) : 1;
    const take = Math.min(want, left);
    if (take < want) {
      toast(`剩餘只有 ${left} 抽，改抽 ${take} 抽`);
    }
    const nick = String(opt.nick != null ? opt.nick : $("#nick").value).trim().slice(0, 20);
    const proxy = !!state.proxyMode;
    const batchId = uid();
    const results = [];
    const t0 = nowIso();

    for (let i = 0; i < take; i++) {
      const id = pickItemId();
      if (!id) break;
      state.remaining[id] -= 1;
      const item = ITEM_MAP[id];
      const rec = {
        id: uid(),
        time: nowIso(),
        nick,
        tier: item.tier,
        itemId: id,
        item: item.name,
        proxy,
        batchId,
        spend: PRICE,
      };
      state.history.push(rec);
      results.push(rec);
      if (totalRemaining() === 0 && !state.lastOneAwarded) {
        state.lastOneAwarded = true;
        state.lastOneTo = nick || "未留暱稱";
        const lo = {
          id: uid(),
          time: nowIso(),
          nick,
          tier: "LastOne",
          itemId: "LastOne",
          item: LAST_ONE.name,
          proxy,
          batchId,
          spend: 0,
          bonus: true,
        };
        state.history.push(lo);
        rec.triggersLastOne = true;
        results.push(lo);
      }
    }
    if (!save()) {
      refresh();
      return;
    }
    refresh();
    currentBatch = results;
    if (opt.silent) return results;
    playReveal(results);
    return results;
  }

  function prefersReduceMotion() {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
    catch (e) { return false; }
  }

  function sleep(ms) {
    if (skipAnim) return Promise.resolve();
    if (frozenReveal) return new Promise(() => {});
    return new Promise((r) => setTimeout(r, ms));
  }

  function armSkip() {
    skipCurrent = false;
    const ov = $("#reveal-overlay");
    const hint = $("#fx-skip-hint");
    if (hint) hint.classList.add("show");
    const onPtr = (e) => {
      if (e.target && e.target.closest && e.target.closest("button")) return;
      skipCurrent = true;
      disarmSkip();
    };
    skipArmed = onPtr;
    ov.addEventListener("pointerdown", onPtr);
  }
  function disarmSkip() {
    const ov = $("#reveal-overlay");
    if (skipArmed) {
      ov.removeEventListener("pointerdown", skipArmed);
      skipArmed = null;
    }
    const hint = $("#fx-skip-hint");
    if (hint) hint.classList.remove("show");
  }
  function waitAnim(ms) {
    if (skipAnim || skipCurrent || skipRest) return Promise.resolve();
    if (frozenReveal) return new Promise(() => {});
    return new Promise((r) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearInterval(iv);
        clearTimeout(t);
        r();
      };
      const t = setTimeout(finish, ms);
      const iv = setInterval(() => {
        if (skipCurrent || skipAnim || skipRest) finish();
      }, 40);
    });
  }
  function prepareFx() {
    const hj = $("#fx-img-hj");
    const fx = $("#fx-img-fx");
    if (hj) hj.src = imgSrc("hyunjin");
    if (fx) fx.src = imgSrc("felix");
  }
  function resetFx(flags) {
    const cast = $("#fx-cast");
    const gift = $("#fx-gift");
    if (cast) {
      cast.className = "fx-cast" + (flags && flags.gold ? " gold" : "") + (flags && flags.last ? " lastone" : "");
    }
    if (gift) gift.classList.remove("open", "hidden");
  }
  function playFxIntro(flags) {
    const cast = $("#fx-cast");
    if (cast) {
      cast.classList.remove("cheer");
      cast.classList.add("in");
    }
  }
  function playFxCheer(flags) {
    const cast = $("#fx-cast");
    if (cast) {
      cast.classList.remove("in");
      cast.classList.add("cheer");
    }
    const gift = $("#fx-gift");
    if (gift) {
      gift.classList.remove("hidden");
      gift.classList.add("open");
    }
  }
  function stopFx() {
    disarmSkip();
    const cast = $("#fx-cast");
    if (cast) cast.className = "fx-cast";
    const gift = $("#fx-gift");
    if (gift) {
      gift.classList.remove("open");
      gift.classList.add("hidden");
    }
  }

  function waitTap() {
    if (skipAnim || skipRest) return Promise.resolve();
    return new Promise((r) => {
      tapWait = r;
    });
  }

  async function playReveal(results) {
    drawBusy = true;
    renderTotals();
    skipRest = false;
    const ov = $("#reveal-overlay");
    ov.classList.add("show");
    const ordinary = results.filter((r) => r.tier !== "LastOne");
    const lastOneRec = results.find((r) => r.tier === "LastOne");

    for (let i = 0; i < ordinary.length; i++) {
      if (skipRest) break;
      revealIndex = i;
      const rec = ordinary[i];
      const follow = !!(rec.triggersLastOne && lastOneRec);
      await showOne(rec, { gold: rec.tier === "A" || rec.tier === "B", last: false, index: i, total: ordinary.length });
      if (follow && !skipRest) {
        await showOne(lastOneRec, { gold: true, last: true, index: i, total: ordinary.length });
      }
      if (skipRest) break;
      const more = i < ordinary.length - 1;
      setRevealActions({ continue: true, skip: ordinary.length > 1 });
      const c = document.getElementById("btn-continue");
      if (c) c.textContent = more ? "點擊繼續" : "查看中獎證明";
      await waitTap();
    }
    ov.classList.remove("show");
    stopFx();
    stopConfetti();
    showSummary(results);
    renderTotals();
  }

  async function showOne(rec, flags) {
    const stage = $("#reveal-stage");
    const item = ITEM_MAP[rec.itemId] || LAST_ONE;
    stage.className = "reveal-stage" + (flags.gold ? " gold" : "") + (flags.last ? " lastone" : "");
    $("#reveal-globe-slot").innerHTML = globeHTML(item.img, flags.last ? "Last" : rec.tier, "reveal-globe", null);
    $("#reveal-badge").textContent = flags.last ? "Last One賞" : (rec.tier + "賞");
    $("#reveal-name").textContent = item.name;
    $("#lastone-banner").textContent = flags.last ? "最後一張籤加碼贈送" : "";
    setRevealActions({ hidden: true });
    $("#reveal-progress").textContent = flags.last
      ? ""
      : (currentBatch.filter((r) => r.tier !== "LastOne").length > 1
        ? `第 ${flags.index + 1}／${flags.total} 抽`
        : "");

    const reduce = prefersReduceMotion();
    const skipAll = skipAnim || skipRest || reduce;

    if (skipAll || frozenReveal) {
      stopFx();
      if (skipAll) {
        stage.classList.add("open");
        burstConfetti({ gold: flags.gold || flags.last, last: flags.last });
        return;
      }
      stage.classList.remove("open");
      stage.classList.add("shake");
      if (frozenReveal) stage.classList.add("freeze-mid");
      await sleep(750);
      if (frozenReveal) return;
      stage.classList.remove("shake");
      stage.classList.add("open");
      burstConfetti({ gold: flags.gold || flags.last, last: flags.last });
      await sleep(flags.last || flags.gold ? 1100 : 700);
      return;
    }

    skipCurrent = false;
    resetFx(flags);
    stage.classList.remove("open");
    stage.classList.add("intro");
    playFxIntro(flags);
    armSkip();
    await waitAnim(flags.gold || flags.last ? 620 : 520);
    if (!skipCurrent) {
      stage.classList.add("shake");
      await waitAnim(flags.gold || flags.last ? 800 : 700);
    }
    stage.classList.remove("shake", "intro");
    stage.classList.add("open");
    if (skipCurrent) {
      const gift = $("#fx-gift");
      if (gift) { gift.classList.remove("open"); gift.classList.add("hidden"); }
      const cast = $("#fx-cast");
      if (cast) { cast.classList.remove("in"); cast.classList.add("cheer"); }
    } else {
      playFxCheer(flags);
    }
    disarmSkip();
    burstConfetti({ gold: flags.gold || flags.last, last: flags.last });
    if (!skipCurrent) await waitAnim(flags.last || flags.gold ? 1400 : 800);
  }

  function setRevealActions(opt) {
    const box = $("#reveal-actions");
    if (opt.hidden) {
      box.innerHTML = "";
      return;
    }
    let html = "";
    if (opt.continue) html += `<button class="btn-solid" id="btn-continue">點擊繼續</button>`;
    if (opt.skip) html += `<button class="btn-ghost" id="btn-skip">略過動畫</button>`;
    box.innerHTML = html;
    const c = $("#btn-continue");
    const s = $("#btn-skip");
    if (c) c.onclick = () => { if (tapWait) { const fn = tapWait; tapWait = null; fn(); } };
    if (s) s.onclick = () => { skipRest = true; if (tapWait) { const fn = tapWait; tapWait = null; fn(); } };
  }

  function showSummary(results) {
    const ov = $("#summary-overlay");
    const ordinary = results.filter((r) => r.tier !== "LastOne");
    const lastOneRec = results.find((r) => r.tier === "LastOne");
    const nick = (ordinary[0] && ordinary[0].nick) || (lastOneRec && lastOneRec.nick) || "";
    const proxy = ordinary[0] ? ordinary[0].proxy : false;
    const time = formatTaipei((ordinary[0] && ordinary[0].time) || nowIso(), true);
    const spent = ordinary.length * PRICE;
    $("#summary-who").textContent = nick ? nick : "未留暱稱";
    $("#summary-meta-line").textContent =
      `${ordinary.length} 抽　應付 ${spent} 元　${proxy ? "代抽" : "現場"}　${time}`;
    const list = $("#prize-list");
    const rows = results.map((r) => {
      const item = ITEM_MAP[r.itemId];
      const src = imgSrc(item.img);
      const isLo = r.tier === "LastOne";
      return `<div class="prize-row ${isLo ? "lastone-row" : ""}">
        ${src ? `<img alt="" src="${src}">` : "<span></span>"}
        <div><div class="t">${isLo ? "Last One賞" : r.tier + "賞"}</div><div class="nm">${esc(item.name)}</div></div>
        <div>${isLo ? "加碼" : PRICE + " 元"}</div>
      </div>`;
    }).join("");
    list.innerHTML = rows;
    ov.classList.add("show");
  }

  function closeSummary() {
    $("#summary-overlay").classList.remove("show");
    drawBusy = false;
    $("#nick").value = "";
    setDrawCount(1);
  }

  /* -------- confetti / snow -------- */
  let confettiTimer = null;
  let confettiParts = [];
  function burstConfetti(opt) {
    if (prefersReduceMotion()) return;
    const c = $("#confetti");
    const ctx = c.getContext("2d");
    const resize = () => { c.width = innerWidth; c.height = innerHeight; };
    resize();
    const n = opt.last ? 200 : opt.gold ? 170 : 80;
    const colors = opt.gold || opt.last
      ? ["#fff4c4", "#e8c56a", "#ffd24a", "#fff", "#d1324c", "#f0e0a0"]
      : ["#fff", "#d7e8ff", "#e8c56a", "#ff6b81", "#cde4ff"];
    confettiParts = [];
    for (let i = 0; i < n; i++) {
      confettiParts.push({
        x: c.width * 0.5 + (Math.random() - 0.5) * c.width * 0.4,
        y: c.height * 0.35,
        vx: (Math.random() - 0.5) * 14,
        vy: Math.random() * -10 - 4,
        g: 0.22 + Math.random() * 0.12,
        s: 4 + Math.random() * 6,
        color: colors[i % colors.length],
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.3,
        kind: Math.random() < 0.4 ? "snow" : "rect",
      });
    }
    cancelAnimationFrame(confettiTimer);
    const start = performance.now();
    const tick = (t) => {
      ctx.clearRect(0, 0, c.width, c.height);
      confettiParts.forEach((p) => {
        p.vy += p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.kind === "snow") {
          ctx.beginPath(); ctx.arc(0, 0, p.s * 0.5, 0, 6.28); ctx.fill();
        } else {
          ctx.fillRect(-p.s * 0.4, -p.s * 0.7, p.s * 0.8, p.s * 1.4);
        }
        ctx.restore();
      });
      const life = opt.last || opt.gold ? 3600 : 2800;
      if (t - start < life) confettiTimer = requestAnimationFrame(tick);
    };
    confettiTimer = requestAnimationFrame(tick);
  }
  function stopConfetti() {
    cancelAnimationFrame(confettiTimer);
    const c = $("#confetti");
    if (c) c.getContext("2d").clearRect(0, 0, c.width, c.height);
  }

  function startSnow() {
    const c = $("#snow");
    const ctx = c.getContext("2d");
    let flakes = [];
    const reset = () => {
      c.width = innerWidth;
      c.height = innerHeight;
      const n = Math.min(120, Math.floor((c.width * c.height) / 9000));
      flakes = Array.from({ length: n }, () => ({
        x: Math.random() * c.width,
        y: Math.random() * c.height,
        r: 0.8 + Math.random() * 2.2,
        s: 0.4 + Math.random() * 1.2,
        o: 0.35 + Math.random() * 0.5,
        w: Math.random() * 2,
      }));
    };
    const paint = (move) => {
      ctx.clearRect(0, 0, c.width, c.height);
      flakes.forEach((f) => {
        if (move) {
          f.y += f.s;
          f.x += Math.sin(f.y * 0.01 + f.w) * 0.4;
          if (f.y > c.height) { f.y = -4; f.x = Math.random() * c.width; }
        }
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${f.o})`;
        ctx.arc(f.x, f.y, f.r, 0, 6.28);
        ctx.fill();
      });
    };
    reset();
    window.addEventListener("resize", reset);
    if (prefersReduceMotion()) {
      paint(false);
      return;
    }
    const tick = () => {
      paint(true);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function placeBokeh() {
    const layer = $("#bokeh");
    let html = "";
    const spots = [
      [8, 20, 140], [70, 8, 100], [88, 60, 160], [20, 75, 120], [50, 90, 90], [40, 30, 70],
    ];
    spots.forEach((s, i) => {
      html += `<div class="bokeh" style="left:${s[0]}%;top:${s[1]}%;width:${s[2]}px;height:${s[2]}px;animation-delay:${i * -1.4}s"></div>`;
    });
    layer.innerHTML = html;
  }

  function placeDecor() {
    $("#decor").innerHTML = [
      ["d-cane-l", "candycane"],
      ["d-cane-r", "candycane2"],
      ["d-ginger", "gingerbread"],
      ["d-teddy", "teddy"],
      ["d-stocking", "stocking"],
    ].map(([cls, key]) => `<img class="${cls}" alt="" src="${imgSrc(key)}">`).join("");
    $("#globe-hyunjin").innerHTML = globeHTML("hyunjin", "Hyunjin", "character");
    $("#globe-felix").innerHTML = globeHTML("felix", "Felix", "character");
  }

  /* -------- admin -------- */
  let pinBuffer = "";
  function openPin() {
    if (!IS_ADMIN || !$("#pin-overlay")) return;
    adminUnlocked = false;
    syncMutationControls();
    pinBuffer = "";
    const n = Math.max(4, String(state.pin).length);
    $("#pin-dots").innerHTML = Array.from({ length: n }, () => "<span></span>").join("");
    renderPinDots();
    $("#pin-error").textContent = "";
    $("#pin-overlay").classList.add("show");
  }
  function closePin() { $("#pin-overlay")?.classList.remove("show"); pinBuffer = ""; }
  function renderPinDots() {
    const dots = $$("#pin-dots span");
    dots.forEach((d, i) => d.classList.toggle("on", i < pinBuffer.length));
  }
  function pinPress(ch) {
    if (!IS_ADMIN) return;
    if (ch === "C") { pinBuffer = ""; renderPinDots(); return; }
    if (ch === "B") { pinBuffer = pinBuffer.slice(0, -1); renderPinDots(); return; }
    if (pinBuffer.length >= 8) return;
    pinBuffer += ch;
    renderPinDots();
    if (pinBuffer.length >= String(state.pin).length) {
      if (pinBuffer === String(state.pin)) {
        adminUnlocked = true;
        closePin();
        openAdmin();
      } else {
        $("#pin-error").textContent = "密碼不對";
        pinBuffer = "";
        renderPinDots();
      }
    }
  }

  function openAdmin() {
    if (!IS_ADMIN || !adminUnlocked || !$("#admin-overlay")) return;
    $("#admin-overlay").classList.add("show");
    showAdminTab("stats");
    syncMutationControls();
  }
  function closeAdmin() {
    $("#admin-overlay")?.classList.remove("show");
    adminUnlocked = false;
    syncMutationControls();
  }

  function showAdminTab(id) {
    if (!IS_ADMIN || !adminUnlocked) return;
    $$(".admin-tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === id));
    $$(".admin-pane").forEach((p) => p.classList.toggle("on", p.id === "pane-" + id));
    if (id === "stats") renderStats();
    if (id === "hist") renderHist();
    if (id === "inv") renderInv();
    if (id === "set") renderSettings();
  }

  function renderStats() {
    if (!IS_ADMIN || !$("#stat-sold")) return;
    const left = totalRemaining();
    $("#stat-sold").textContent = String(ordinarySold());
    $("#stat-left").textContent = String(left);
    $("#stat-rev").textContent = String(revenue());
    $("#stat-lastone").textContent = state.lastOneAwarded ? (`已贈出（${state.lastOneTo || "未留暱稱"}）`) : "尚未開出";
    $("#stat-proxy").textContent = state.proxyMode ? "開啟中" : "關閉";
  }

  function renderHist() {
    const rows = state.history.slice().reverse();
    const tb = $("#hist-body");
    if (!IS_ADMIN || !tb) return;
    if (!rows.length) {
      tb.innerHTML = `<tr><td colspan="5">尚無抽獎紀錄</td></tr>`;
      return;
    }
    tb.innerHTML = rows.map((h) => `<tr>
      <td>${esc(formatTaipei(h.time, true))}</td>
      <td>${esc(h.nick || "未留暱稱")}</td>
      <td>${h.tier === "LastOne" ? "Last One賞" : esc(h.tier) + "賞"}</td>
      <td>${esc(h.item)}</td>
      <td>${h.tier === "LastOne" ? "加碼" : (h.proxy ? "代抽" : "現場")}</td>
    </tr>`).join("");
  }

  function renderInv() {
    const box = $("#inv-list");
    if (!IS_ADMIN || !box) return;
    box.innerHTML = ITEMS.map((it) => {
      const n = state.remaining[it.id];
      return `<div class="inv-row" data-id="${it.id}">
        <div>${it.tier}賞　${esc(it.short)}</div>
        <button class="mini-btn" data-d="-1" aria-label="減少">−</button>
        <div class="ct">${n}／${it.qty}</div>
        <button class="mini-btn" data-d="1" aria-label="增加">＋</button>
      </div>`;
    }).join("");
    box.querySelectorAll(".mini-btn").forEach((b) => {
      b.onclick = () => {
        if (!requireAdmin()) return;
        const id = b.parentElement.dataset.id;
        const item = ITEM_MAP[id];
        const d = parseInt(b.dataset.d, 10);
        const next = (state.remaining[id] || 0) + d;
        if (next < 0 || next > item.qty) return;
        state.remaining[id] = next;
        if (!save()) { refresh(); renderInv(); return; }
        refresh();
        renderInv();
        renderStats();
      };
    });
    syncMutationControls();
  }

  function renderSettings() {
    if (!IS_ADMIN || !$("#toggle-proxy")) return;
    $("#toggle-proxy").classList.toggle("on", !!state.proxyMode);
    $("#pin-now-hint").textContent = "目前為 " + String(state.pin).length + " 位數密碼";
  }

  async function undoLast() {
    if (!requireAdmin()) return;
    if (!state.history.length) {
      toast("沒有可復原的紀錄");
      return;
    }
    const last = state.history[state.history.length - 1];
    const linked = last.tier === "LastOne" ? state.history[state.history.length - 2] : null;
    const linkedOrdinary = linked && linked.tier !== "LastOne" && linked.batchId === last.batchId && linked.triggersLastOne;
    const label = ((last.tier === "LastOne" ? "Last One賞　" : last.tier + "賞　") + last.item) +
      (linkedOrdinary ? `（一併復原最後一抽：${linked.item}）` : "");
    const ok = await modalConfirm("復原上一筆", `要復原這筆嗎？<br><b>${esc(label)}</b><br>${esc(last.nick || "未留暱稱")}　${esc(formatTaipei(last.time, true))}`, "確定復原");
    if (!ok || !requireAdmin()) return;
    state.history.pop();
    if (last.tier === "LastOne") {
      state.lastOneAwarded = false;
      state.lastOneTo = "";
      if (linkedOrdinary) {
        state.history.pop();
        const cap = ITEM_MAP[linked.itemId].qty;
        state.remaining[linked.itemId] = Math.min(cap, state.remaining[linked.itemId] + 1);
      }
    } else {
      const cap = ITEM_MAP[last.itemId] ? ITEM_MAP[last.itemId].qty : 0;
      state.remaining[last.itemId] = Math.min(cap, (state.remaining[last.itemId] || 0) + 1);
    }
    if (!save()) { refresh(); return; }
    refresh();
    renderHist();
    renderStats();
    renderInv();
    toast("已復原上一筆");
  }

  async function resetAll(force) {
    if (!requireAdmin()) return;
    if (force !== true) {
      const ok1 = await modalConfirm("重置全部", "會清空所有抽獎紀錄，庫存回到 94 抽，Last One 也會恢復未開出。<br>這個動作無法復原。", "下一步", true);
      if (!ok1) return;
      const ok2 = await modalConfirm("再確認一次", "請再按一次「確定重置」。所有抽獎紀錄與剩餘數量都會回到最初狀態。", "確定重置", true);
      if (!ok2) {
        toast("已取消重置");
        return;
      }
    }
    if (!requireAdmin()) return;
    const pin = state.pin;
    state = defaultState();
    state.pin = pin;
    if (!save()) { refresh(); return; }
    refresh();
    renderHist();
    renderStats();
    renderInv();
    if (force !== true) toast("已重置全部資料");
  }

  function exportCsv() {
    if (!requireAdmin(false)) return;
    const header = ["時間", "暱稱", "賞級", "品項", "抽獎方式"];
    const lines = [header.join(",")];
    state.history.forEach((h) => {
      const row = [
        formatTaipei(h.time, true),
        h.nick || "未留暱稱",
        h.tier === "LastOne" ? "Last One賞" : h.tier + "賞",
        h.item,
        h.tier === "LastOne" ? "加碼" : (h.proxy ? "代抽" : "現場"),
      ].map(csvCell);
      lines.push(row.join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    downloadBlob(blob, "辰菲聖誕一番賞_抽獎紀錄.csv");
  }

  function csvCell(s) {
    s = String(s == null ? "" : s);
    // Spreadsheet apps otherwise interpret a participant's nickname as a formula.
    if (/^[\s\u0000-\u001f]*[=+\-@]/.test(s) || /^[\t\r\n]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function downloadBlob(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function exportBackup() {
    if (!requireAdmin(false)) return;
    const blob = new Blob([recoverableRaw === null ? JSON.stringify(state, null, 2) : recoverableRaw], { type: "application/json" });
    downloadBlob(blob, "ichiban_backup_" + formatTaipei(nowIso(), true).replace(/[\/\s:]/g, "") + ".json");
    toast("已匯出備份");
  }

  function importBackup(file) {
    if (!requireAdmin()) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const data = validateState(JSON.parse(reader.result));
        const ok = await modalConfirm("匯入備份", "此操作會取代目前的庫存、抽獎紀錄與後台設定。<br>請先確認已匯出目前資料的備份。", "確定取代", true);
        if (!ok || !requireAdmin()) return;
        state = data;
        if (!save()) { refresh(); return; }
        refresh();
        renderHist();
        renderStats();
        renderInv();
        renderSettings();
        toast("已匯入備份");
      } catch (e) {
        toast("備份檔無法讀取");
      }
    };
    reader.onerror = () => toast("備份檔無法讀取");
    reader.readAsText(file);
  }

  function changePin() {
    if (!requireAdmin()) return;
    const oldp = $("#pin-old").value.trim();
    const np = $("#pin-new").value.trim();
    const np2 = $("#pin-new2").value.trim();
    if (oldp !== String(state.pin)) { toast("目前密碼不對"); return; }
    if (!/^\d{4,8}$/.test(np)) { toast("新密碼請設 4 到 8 位數字"); return; }
    if (np !== np2) { toast("兩次新密碼不一致"); return; }
    state.pin = np;
    if (!save()) return;
    $("#pin-old").value = $("#pin-new").value = $("#pin-new2").value = "";
    toast("密碼已更新");
    renderSettings();
  }

  /* -------- events -------- */
  function bind() {
    window.addEventListener("pagehide", suspendStorage);
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) resumeStorage();
    });
    const onClick = (selector, handler) => {
      const element = $(selector);
      if (element) element.onclick = handler;
    };
    if (!IS_ADMIN) {
      onClick("#btn-minus", () => setDrawCount(getDrawCount() - 1));
      onClick("#btn-plus", () => setDrawCount(getDrawCount() + 1));
      onClick("#btn-draw", () => startDraw());
      onClick("#btn-summary-done", closeSummary);
      return;
    }
    onClick("#btn-open-admin", openPin);
    onClick("#btn-admin-close", closeAdmin);
    onClick("#btn-pin-close", closePin);
    $$("#pin-pad button").forEach((b) => { b.onclick = () => pinPress(b.dataset.k); });
    $$(".admin-tabs button").forEach((b) => { b.onclick = () => showAdminTab(b.dataset.tab); });
    onClick("#btn-undo", undoLast);
    onClick("#btn-reset", resetAll);
    onClick("#btn-retry", () => window.location.reload());
    onClick("#btn-csv", exportCsv);
    onClick("#btn-backup", exportBackup);
    onClick("#btn-import", () => $("#file-import")?.click());
    const fileInput = $("#file-import");
    if (fileInput) fileInput.onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) importBackup(f);
      e.target.value = "";
    };
    onClick("#btn-pin-save", changePin);
    onClick("#toggle-proxy", () => {
      if (!requireAdmin()) return;
      state.proxyMode = !state.proxyMode;
      if (!save()) { renderSettings(); return; }
      renderSettings();
      renderTotals();
      toast(state.proxyMode ? "已開啟代抽模式" : "已關閉代抽模式");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if ($("#admin-overlay")?.classList.contains("show")) closeAdmin();
        else if ($("#pin-overlay")?.classList.contains("show")) closePin();
      }
    });
  }

  /* -------- init -------- */
  function init() {
    const sum = ITEMS.reduce((s, it) => s + it.qty, 0);
    if (sum !== TOTAL_TICKETS) console.warn("item qty", sum);
    placeBokeh();
    placeDecor();
    prepareFx();
    startSnow();
    bind();
    refresh();
    return acquireStorageLock().then(() => {
      if (IS_ADMIN) openPin();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
