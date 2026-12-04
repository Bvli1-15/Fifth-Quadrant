// 字符鸟群 · 字符海洋 for SillyTavern: a banner above the prose of each chat message.
// Each scene runs in an iframe: birds.html (the flock), ocean.html (whale, hammerhead, manta and small
// fish schools, from Vuoto/lit-glyphs; or mantas only), bats.html and jellies.html. This file places the banners, keeps them in step
// with the SillyTavern theme, and adds a settings drawer under Extensions.
// Only banners near the screen hold a live scene, so a long chat stays light.
// Rendering after stackedlol/ascii-sharks (MIT, (c) 2026 drewdi); see THIRD_PARTY_NOTICES.md.

const MODULE = 'ascii_birds';
const FOLDER = new URL('.', import.meta.url).href;
// Bumped with manifest.json's version: a new value makes phones fetch the scene page again instead of
// keeping an old copy in the browser cache after an update.
const BUILD = '1.19.0';
// The ocean and manta styles, in ocean.html's order (index = position).
const OCEAN_STYLES = ['方块阴影', '半色调网点', '等高线', '马赛克瓷砖', '盲文点阵', '点数密度', '放射', '随形线'];   // new ones go at the end, so saved choices keep their place
const SCENES = {
  ocean: { file: 'ocean.html', title: '字符海洋', key: 'oceanStyle', paper: '水里的点和尾迹',
    styles: OCEAN_STYLES,
    note: '鲸、锤头鲨、魔鬼鱼和小鱼群在水里游，颜色取主题文字色。点一下水面，鱼群会散开，鲨鱼会冲过去。' },
  mantas: { file: 'ocean.html', query: '&cast=manta', title: '魔鬼鱼群', key: 'mantaStyle', paper: '水里的点和尾迹',
    styles: OCEAN_STYLES,
    note: '一群魔鬼鱼，近的大而清楚，远的小而淡。拍几下翅膀就滑一段，有时排成一串。点一下水面，附近的会受惊躲开。' },
  bats: { file: 'bats.html', title: '倒挂的蝙蝠', key: 'batStyle', paper: '星星',
    styles: OCEAN_STYLES,
    note: '几只蝙蝠倒挂在树枝上，裹着翅膀，轻轻摇晃，偶尔眨眼、转头，也会自己飞出去绕一圈再回来。点一下，离得最近的那只会惊飞。' },
  jellies: { file: 'jellies.html', title: '水母群', key: 'jellyStyle', paper: '海雪',
    styles: OCEAN_STYLES,
    note: '几只水母顺着水流慢慢漂，近的大而清楚，远的小而淡。各自一张一合地往上游，须子拖在后面。点一下，附近的水母会猛地一缩。' },
  birds: { file: 'birds.html', title: '字符鸟群', key: 'style', paper: '方格纸和远处的小鸟',
    styles: ['ASCII', 'V 字', '点阵', '方块', '网点', '线刻', '打字机', '气流图', '留白', '水墨', '混搭'],
    note: '鸟的颜色取主题文字色，主题随手机切换日夜间时会跟着变。点一下鸟群会惊飞。' },
};
const DEFAULTS = { enabled: true, scene: 'ocean', where: 'all', place: 'text', height: 160, style: 2, oceanStyle: 0, mantaStyle: 0, batStyle: 0, jellyStyle: 0, paper: true };

const st = () => SillyTavern.getContext();

function settings() {
  const all = st().extensionSettings;
  all[MODULE] = Object.assign({}, DEFAULTS, all[MODULE] || {});
  // Options that no longer exist fall back to the defaults.
  if (!['all', 'ai'].includes(all[MODULE].where)) all[MODULE].where = 'all';
  if (!SCENES[all[MODULE].scene]) all[MODULE].scene = 'ocean';
  // 1.13: the ocean styles were cut to those with a real range of light and dark, and renumbered. Saved
  // choices move to the same style in the new list; a dropped style becomes 方块阴影 (0). Before 1.11.1
  // the default was 四分块, so a 0 saved then means "never chose" and also becomes 方块阴影.
  if (!all[MODULE].styles2) {
    const OLD = { 7: 0, 8: 1, 10: 2, 12: 3, 11: 4, 1: 5 };               // 方块阴影 半色调 等高线 马赛克 盲文 点数
    for (const key of ['oceanStyle', 'mantaStyle']) {
      const v = Number(all[MODULE][key]);
      all[MODULE][key] = OLD[v] ?? 0;
    }
    all[MODULE].styles2 = true;
    delete all[MODULE].blockDefault;
  }
  // 1.17: 六分块 (6) and 八分格 (7) were taken out. 放射 and 随形线 move up to 6 and 7; a choice of
  // either dropped style becomes 方块阴影 (0).
  if (!all[MODULE].styles3) {
    const MOVE = { 6: 0, 7: 0, 8: 6, 9: 7 };
    for (const key of ['oceanStyle', 'mantaStyle', 'batStyle']) {
      const v = Number(all[MODULE][key]);
      if (v in MOVE) all[MODULE][key] = MOVE[v];
    }
    all[MODULE].styles3 = true;
  }
  delete all[MODULE].backdrop;
  delete all[MODULE].colors;
  return all[MODULE];
}
const save = () => st().saveSettingsDebounced();
const scene = () => SCENES[settings().scene];
const sceneStyle = () => Math.min(scene().styles.length - 1, Math.max(0, Number(settings()[scene().key]) || 0));

let lastColors = '';

// The ink is the colour the message text is actually drawn in. Some themes switch day and night by
// recolouring the text directly (a prefers-color-scheme rule) and leave --SmartThemeBodyColor alone, so
// the variable is only the fallback. The paper (what far birds fade toward) is the chat tint behind the
// messages; when it no longer fits the ink (both light or both dark), it is dropped and the scene
// decides light or dark from the ink alone.
const rgbOf = css => {
  const m = String(css || '').match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?/i);
  if (!m) return null;
  const a = m[4] === undefined ? 1 : parseFloat(m[4]) / (m[4].endsWith('%') ? 100 : 1);
  return { lum: (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255, a };
};
function themeColors() {
  const cs = getComputedStyle(document.body);
  const tint = cs.getPropertyValue('--SmartThemeBlurTintColor').trim();
  const chat = cs.getPropertyValue('--SmartThemeChatTintColor').trim();
  const text = document.querySelector('#chat .mes .mes_text');
  const shown = text ? getComputedStyle(text).color : '';
  const ink = (rgbOf(shown)?.a > 0.2 ? shown : '') || cs.getPropertyValue('--SmartThemeBodyColor').trim();
  if (!ink) return null;
  let bg = chat || tint;
  const i = rgbOf(ink), b = rgbOf(bg);
  if (i && b && b.a > 0.35 && Math.abs(i.lum - b.lum) < 0.3) bg = '';
  return { bg, ink };
}

const banners = () => document.querySelectorAll('#chat .ascii-birds-banner');
const apiOf = frame => { try { const w = frame?.contentWindow; return w?.asciiOcean || w?.asciiBats || w?.asciiJellies || w?.asciiBirds || null; } catch { return null; } };
const eachApi = fn => { for (const b of banners()) { const a = apiOf(b._frame); if (a) fn(a, b); } };

function pushColors(force) {
  const c = themeColors();
  const key = JSON.stringify(c);
  if (!force && key === lastColors) return;
  lastColors = key;
  eachApi(a => a.setTheme(c));
}

// ── live flocks only near the screen ────────────────────────────────────
// Within a screen's height of view: the banner gets its iframe. Further away: the iframe goes.
const nearby = new IntersectionObserver(entries => {
  for (const e of entries) e.isIntersecting ? attach(e.target) : detach(e.target);
}, { rootMargin: '100% 0px' });
// Actually on screen: the flock moves. Otherwise it rests.
const onScreen = new IntersectionObserver(entries => {
  for (const e of entries) {
    e.target._visible = e.isIntersecting;
    apiOf(e.target._frame)?.setPaused(!e.isIntersecting);
  }
});

function attach(banner) {
  if (banner._frame) return;
  const s = settings(), sc = scene();
  const frame = document.createElement('iframe');
  frame.title = sc.title;
  frame.setAttribute('tabindex', '-1');
  frame.src = `${FOLDER}${sc.file}?embed=1${sc.query || ''}&v=${BUILD}&style=${sceneStyle()}&paper=${s.paper ? 1 : 0}`;
  frame.addEventListener('load', () => {
    const a = apiOf(frame);
    if (!a) return;
    const cur = settings();
    a.setStyle(sceneStyle());
    a.setPaper(cur.paper);
    a.setTheme(themeColors());
    a.setPaused(!banner._visible);
  });
  banner._frame = frame;
  banner.append(frame);
}

function detach(banner) {
  banner._frame?.remove();
  banner._frame = null;
}

function makeBanner() {
  const el = document.createElement('div');
  el.className = 'ascii-birds-banner';
  el._visible = false;
  nearby.observe(el);
  onScreen.observe(el);
  return el;
}

function dropBanner(el) {
  nearby.unobserve(el);
  onScreen.unobserve(el);
  detach(el);
  el.remove();
}

// ── placement ───────────────────────────────────────────────────────────
// 'text' (default): inside the message, just before the first real paragraph of prose — below any
//   pictures, icons, status bars and titles that a theme or card puts at the top of the message.
//   A see-through spacer holds the place in the text; the banner itself floats over the spacer from
//   outside the text, so a reply streaming in (which rewrites the text again and again) never
//   reloads the flock.
// 'message': in the flow, before the whole message.
function wanted(mes, s) {
  if (!s.enabled) return false;
  if (s.where === 'ai') return mes.getAttribute('is_user') !== 'true' && mes.getAttribute('is_system') !== 'true';
  return true;
}

const LETTER = /[\p{L}\p{N}]/u;
const MEDIA = 'img, iframe, svg, video, canvas, picture, audio';
const isProse = p => LETTER.test(p.textContent) && !p.querySelector(MEDIA) && !p.closest('details, table, pre, button, .ascii-birds-spacer');

// The first paragraph of prose: a paragraph straight inside the message text if there is one,
// otherwise any paragraph; with none, the start of the message text.
function proseStart(text) {
  for (const el of text.children) if ((el.tagName === 'P' || el.tagName === 'BLOCKQUOTE') && isProse(el)) return el;
  for (const el of text.querySelectorAll('p')) if (isProse(el)) return el;
  return null;
}

function spacerFor(mes) {
  const text = mes.querySelector('.mes_text');
  if (!text) return null;
  const start = proseStart(text);
  const old = mes.querySelectorAll('.ascii-birds-spacer');
  const target = start ? start.previousElementSibling : null;
  // Already in place: keep it.
  if (old.length === 1 && (start ? old[0] === target : old[0].nextElementSibling === text)) return old[0];
  old.forEach(n => n.remove());
  const sp = document.createElement('div');
  sp.className = 'ascii-birds-spacer';
  sp.setAttribute('aria-hidden', 'true');
  if (start) start.before(sp); else text.before(sp);
  return sp;
}

// Float the banner over its spacer.
function place(mes) {
  const b = mes._abBanner, sp = mes.querySelector('.ascii-birds-spacer');
  if (!b || !sp) return;
  if (getComputedStyle(mes).position === 'static') mes.style.position = 'relative';
  const mr = mes.getBoundingClientRect(), sr = sp.getBoundingClientRect();
  b.style.top = `${sr.top - mr.top - mes.clientTop}px`;
  b.style.left = `${sr.left - mr.left - mes.clientLeft}px`;
  b.style.width = `${sr.width}px`;
}

const resized = new ResizeObserver(entries => { for (const e of entries) place(e.target); });

function clearMessage(mes) {
  mes.querySelectorAll('.ascii-birds-spacer').forEach(n => n.remove());
  if (mes._abBanner) { dropBanner(mes._abBanner); mes._abBanner = null; resized.unobserve(mes); }
  const prev = mes.previousElementSibling;
  if (prev && prev.classList.contains('ascii-birds-banner')) dropBanner(prev);
}

let queued = false;
function sync() {
  queued = false;
  const chat = document.getElementById('chat');
  if (!chat) return;
  const s = settings();
  document.documentElement.style.setProperty('--ascii-birds-height', `${s.height}px`);
  const messages = [...chat.children].filter(n => n.classList.contains('mes'));
  for (const mes of messages) {
    if (!wanted(mes, s)) { clearMessage(mes); continue; }
    if (s.place === 'message') {
      mes.querySelectorAll('.ascii-birds-spacer').forEach(n => n.remove());
      if (mes._abBanner) { dropBanner(mes._abBanner); mes._abBanner = null; resized.unobserve(mes); }
      const prev = mes.previousElementSibling;
      if (!(prev && prev.classList.contains('ascii-birds-banner'))) mes.before(makeBanner());
      continue;
    }
    const prev = mes.previousElementSibling;
    if (prev && prev.classList.contains('ascii-birds-banner')) dropBanner(prev);
    if (!spacerFor(mes)) continue;
    if (!mes._abBanner || mes._abBanner.parentElement !== mes) {
      const b = makeBanner();
      b.classList.add('ascii-birds-float');
      mes.append(b);
      mes._abBanner = b;
      resized.observe(mes);
    }
    place(mes);
  }
  // In-flow banners left without their message go.
  for (const b of chat.querySelectorAll(':scope > .ascii-birds-banner')) {
    const next = b.nextElementSibling;
    if (!next || !next.classList.contains('mes') || s.place !== 'message' || !wanted(next, s)) dropBanner(b);
  }
}
const queueSync = () => { if (!queued) { queued = true; requestAnimationFrame(sync); } };

// ── settings drawer ─────────────────────────────────────────────────────
function settingsHtml() {
  return `
  <div class="ascii-birds-settings">
    <div class="inline-drawer">
      <div class="inline-drawer-toggle inline-drawer-header">
        <b>第五象限</b>
        <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
      </div>
      <div class="inline-drawer-content">
        <label class="checkbox_label" for="ascii_birds_enabled">
          <input type="checkbox" id="ascii_birds_enabled"><span>显示横幅</span>
        </label>
        <label for="ascii_birds_scene">画面</label>
        <select id="ascii_birds_scene" class="text_pole">
          <option value="ocean">字符海洋（鲸、锤头鲨、魔鬼鱼、鱼群）</option>
          <option value="mantas">魔鬼鱼群</option>
          <option value="bats">倒挂的蝙蝠</option>
          <option value="jellies">水母群</option>
          <option value="birds">字符鸟群</option>
        </select>
        <label for="ascii_birds_where">位置</label>
        <select id="ascii_birds_where" class="text_pole">
          <option value="all">每条消息</option>
          <option value="ai">只有角色消息</option>
        </select>
        <label for="ascii_birds_place">放在</label>
        <select id="ascii_birds_place" class="text_pole">
          <option value="text">正文文字上面（图片、状态栏下面）</option>
          <option value="message">整条消息上面</option>
        </select>
        <label for="ascii_birds_style">字符风格</label>
        <select id="ascii_birds_style" class="text_pole"></select>
        <label for="ascii_birds_height">高度 <span id="ascii_birds_height_value"></span></label>
        <input type="range" id="ascii_birds_height" min="80" max="320" step="10">
        <label class="checkbox_label" for="ascii_birds_paper">
          <input type="checkbox" id="ascii_birds_paper"><span id="ascii_birds_paper_label"></span>
        </label>
        <small id="ascii_birds_note"></small>
      </div>
    </div>
  </div>`;
}

// The parts of the drawer that change with the scene.
function showScene() {
  const $ = id => document.getElementById(id), sc = scene();
  $('ascii_birds_style').innerHTML = sc.styles.map((n, i) => `<option value="${i}">${n}</option>`).join('');
  $('ascii_birds_style').value = String(sceneStyle());
  $('ascii_birds_paper_label').textContent = sc.paper;
  $('ascii_birds_note').textContent = sc.note;
}

// A new scene: every banner starts again with the other page.
function rebuild() {
  const chat = document.getElementById('chat');
  if (chat) for (const mes of chat.querySelectorAll(':scope > .mes')) clearMessage(mes);
  lastColors = '';
  sync();
}

function bindSettings() {
  const s = settings();
  const $ = id => document.getElementById(id);
  $('ascii_birds_enabled').checked = s.enabled;
  $('ascii_birds_scene').value = s.scene;
  $('ascii_birds_where').value = s.where;
  $('ascii_birds_height').value = String(s.height);
  $('ascii_birds_height_value').textContent = `${s.height}px`;
  $('ascii_birds_paper').checked = s.paper;
  $('ascii_birds_place').value = s.place;
  showScene();

  $('ascii_birds_enabled').addEventListener('change', e => { settings().enabled = e.target.checked; save(); sync(); });
  $('ascii_birds_scene').addEventListener('change', e => { settings().scene = e.target.value; save(); showScene(); rebuild(); });
  $('ascii_birds_where').addEventListener('change', e => { settings().where = e.target.value; save(); sync(); });
  $('ascii_birds_style').addEventListener('change', e => {
    const cur = settings();                // settings() hands back a fresh object each call: write to one
    cur[SCENES[cur.scene].key] = Number(e.target.value); save();
    eachApi(a => a.setStyle(sceneStyle()));
  });
  $('ascii_birds_height').addEventListener('input', e => {
    settings().height = Number(e.target.value);
    $('ascii_birds_height_value').textContent = `${settings().height}px`;
    save(); sync();
  });
  $('ascii_birds_paper').addEventListener('change', e => { settings().paper = e.target.checked; save(); eachApi(a => a.setPaper(settings().paper)); });
  $('ascii_birds_place').addEventListener('change', e => { settings().place = e.target.value; save(); sync(); });
}

function init() {
  const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
  if (host) {
    host.insertAdjacentHTML('beforeend', settingsHtml());
    bindSettings();
  }

  const chat = document.getElementById('chat');
  // Messages come and go, and their text is rewritten while a reply streams in.
  if (chat) new MutationObserver(queueSync).observe(chat, { childList: true, subtree: true, characterData: true });
  addEventListener('resize', queueSync);
  const { eventSource, event_types } = st();
  if (eventSource && event_types) {
    for (const ev of ['CHAT_CHANGED', 'MESSAGE_RECEIVED', 'MESSAGE_SENT', 'MESSAGE_DELETED', 'CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED']) {
      if (event_types[ev]) eventSource.on(event_types[ev], queueSync);
    }
  }

  // Theme changes: SillyTavern rewrites its CSS variables on <html>/<body>; the phone flips light and dark.
  const watch = new MutationObserver(() => pushColors(false));
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });
  watch.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => pushColors(true));
  setInterval(() => pushColors(false), 2000);

  sync();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
