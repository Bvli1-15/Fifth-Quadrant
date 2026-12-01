// 字符鸟群 for SillyTavern: a banner of the character flock above chat messages.
// The flock itself is birds.html, run in an iframe; this file places the banners, keeps them in step
// with the SillyTavern theme, and adds a settings drawer under Extensions.
// Only banners near the screen hold a live flock, so a long chat stays light.
// Rendering after stackedlol/ascii-sharks (MIT, (c) 2026 drewdi); see THIRD_PARTY_NOTICES.md.

const MODULE = 'ascii_birds';
const FOLDER = new URL('.', import.meta.url).href;
const STYLE_NAMES = ['ASCII', 'V 字', '点阵', '方块', '网点', '线刻', '打字机', '气流图', '留白', '水墨', '混搭'];
const DEFAULTS = { enabled: true, where: 'all', height: 160, style: 2, paper: true, colors: 'theme', backdrop: 'clear' };

const st = () => SillyTavern.getContext();

function settings() {
  const all = st().extensionSettings;
  all[MODULE] = Object.assign({}, DEFAULTS, all[MODULE] || {});
  return all[MODULE];
}
const save = () => st().saveSettingsDebounced();

let lastColors = '';

// The theme's text colour for the ink; for the paper (what far birds fade toward), the panel tint
// when the banner shows it, otherwise the chat tint that sits behind the messages.
function themeColors() {
  const s = settings();
  if (s.colors === 'system') return null;
  const cs = getComputedStyle(document.body);
  const tint = cs.getPropertyValue('--SmartThemeBlurTintColor').trim();
  const chat = cs.getPropertyValue('--SmartThemeChatTintColor').trim();
  return {
    bg: s.backdrop === 'tint' ? tint : (chat || tint),
    ink: cs.getPropertyValue('--SmartThemeBodyColor').trim(),
  };
}

const banners = () => document.querySelectorAll('#chat > .ascii-birds-banner');
const apiOf = frame => { try { return frame?.contentWindow?.asciiBirds || null; } catch { return null; } };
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
  const s = settings();
  const frame = document.createElement('iframe');
  frame.title = '字符鸟群';
  frame.setAttribute('tabindex', '-1');
  frame.src = `${FOLDER}birds.html?embed=1&style=${s.style}&paper=${s.paper ? 1 : 0}`;
  frame.addEventListener('load', () => {
    const a = apiOf(frame);
    if (!a) return;
    const cur = settings();
    a.setStyle(cur.style);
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

// ── placement: a banner directly before each chosen message ─────────────
function wanted(mes, first, s) {
  if (!s.enabled) return false;
  if (s.where === 'first') return mes === first;
  if (s.where === 'ai') return mes.getAttribute('is_user') !== 'true' && mes.getAttribute('is_system') !== 'true';
  return true;
}

let queued = false;
function sync() {
  queued = false;
  const chat = document.getElementById('chat');
  if (!chat) return;
  const s = settings();
  document.documentElement.style.setProperty('--ascii-birds-height', `${s.height}px`);
  const own = s.colors === 'system';
  const messages = [...chat.children].filter(n => n.classList.contains('mes'));
  const first = messages[0];
  for (const mes of messages) {
    const prev = mes.previousElementSibling;
    const has = prev && prev.classList.contains('ascii-birds-banner');
    const want = wanted(mes, first, s);
    if (want && !has) mes.before(makeBanner());
    else if (!want && has) dropBanner(prev);
  }
  // A banner whose message was deleted, or that ended up next to another banner, goes.
  for (const b of banners()) {
    const next = b.nextElementSibling;
    if (!next || !next.classList.contains('mes')) { dropBanner(b); continue; }
    b.classList.toggle('ascii-birds-own', own);
    b.classList.toggle('ascii-birds-tint', !own && s.backdrop === 'tint');
  }
}
const queueSync = () => { if (!queued) { queued = true; requestAnimationFrame(sync); } };

// ── settings drawer ─────────────────────────────────────────────────────
function settingsHtml() {
  const opts = STYLE_NAMES.map((n, i) => `<option value="${i}">${n}</option>`).join('');
  return `
  <div class="ascii-birds-settings">
    <div class="inline-drawer">
      <div class="inline-drawer-toggle inline-drawer-header">
        <b>字符鸟群</b>
        <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
      </div>
      <div class="inline-drawer-content">
        <label class="checkbox_label" for="ascii_birds_enabled">
          <input type="checkbox" id="ascii_birds_enabled"><span>显示鸟群横幅</span>
        </label>
        <label for="ascii_birds_where">位置</label>
        <select id="ascii_birds_where" class="text_pole">
          <option value="all">每条消息上方</option>
          <option value="ai">只在角色消息上方</option>
          <option value="first">只在第一条消息上方</option>
        </select>
        <label for="ascii_birds_style">字符风格</label>
        <select id="ascii_birds_style" class="text_pole">${opts}</select>
        <label for="ascii_birds_height">高度 <span id="ascii_birds_height_value"></span></label>
        <input type="range" id="ascii_birds_height" min="80" max="320" step="10">
        <label class="checkbox_label" for="ascii_birds_paper">
          <input type="checkbox" id="ascii_birds_paper"><span>方格纸和远处的小鸟</span>
        </label>
        <label for="ascii_birds_colors">颜色</label>
        <select id="ascii_birds_colors" class="text_pole">
          <option value="theme">跟随酒馆主题</option>
          <option value="system">跟随手机日夜间</option>
        </select>
        <label for="ascii_birds_backdrop">背景</label>
        <select id="ascii_birds_backdrop" class="text_pole">
          <option value="clear">透明，融进主题</option>
          <option value="tint">主题色块（带边框）</option>
        </select>
        <small>点一下鸟群会惊飞。“跟随手机日夜间”时用自己的纸色，没有边框。</small>
      </div>
    </div>
  </div>`;
}

function bindSettings() {
  const s = settings();
  const $ = id => document.getElementById(id);
  $('ascii_birds_enabled').checked = s.enabled;
  $('ascii_birds_where').value = s.where;
  $('ascii_birds_style').value = String(s.style);
  $('ascii_birds_height').value = String(s.height);
  $('ascii_birds_height_value').textContent = `${s.height}px`;
  $('ascii_birds_paper').checked = s.paper;
  $('ascii_birds_colors').value = s.colors;
  $('ascii_birds_backdrop').value = s.backdrop;

  $('ascii_birds_enabled').addEventListener('change', e => { settings().enabled = e.target.checked; save(); sync(); });
  $('ascii_birds_where').addEventListener('change', e => { settings().where = e.target.value; save(); sync(); });
  $('ascii_birds_style').addEventListener('change', e => { settings().style = Number(e.target.value); save(); eachApi(a => a.setStyle(settings().style)); });
  $('ascii_birds_height').addEventListener('input', e => {
    settings().height = Number(e.target.value);
    $('ascii_birds_height_value').textContent = `${settings().height}px`;
    save(); sync();
  });
  $('ascii_birds_paper').addEventListener('change', e => { settings().paper = e.target.checked; save(); eachApi(a => a.setPaper(settings().paper)); });
  $('ascii_birds_colors').addEventListener('change', e => { settings().colors = e.target.value; save(); sync(); pushColors(true); });
  $('ascii_birds_backdrop').addEventListener('change', e => { settings().backdrop = e.target.value; save(); sync(); pushColors(true); });
}

function init() {
  const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
  if (host) {
    host.insertAdjacentHTML('beforeend', settingsHtml());
    bindSettings();
  }

  const chat = document.getElementById('chat');
  if (chat) new MutationObserver(queueSync).observe(chat, { childList: true });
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
