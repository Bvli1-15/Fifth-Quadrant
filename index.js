// 字符鸟群 for SillyTavern: a banner of the character flock above chat messages.
// The flock itself is birds.html, run in an iframe; this file places the banners, keeps them in step
// with the SillyTavern theme, and adds a settings drawer under Extensions.
// Only banners near the screen hold a live flock, so a long chat stays light.
// Rendering after stackedlol/ascii-sharks (MIT, (c) 2026 drewdi); see THIRD_PARTY_NOTICES.md.

const MODULE = 'ascii_birds';
const FOLDER = new URL('.', import.meta.url).href;
const STYLE_NAMES = ['ASCII', 'V 字', '点阵', '方块', '网点', '线刻', '打字机', '气流图', '留白', '水墨', '混搭'];
const DEFAULTS = { enabled: true, where: 'all', place: 'text', height: 160, style: 2, paper: true, backdrop: 'clear' };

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
// With no readable theme colours the flock falls back to the phone's light or dark.
function themeColors() {
  const s = settings();
  const cs = getComputedStyle(document.body);
  const tint = cs.getPropertyValue('--SmartThemeBlurTintColor').trim();
  const chat = cs.getPropertyValue('--SmartThemeChatTintColor').trim();
  const ink = cs.getPropertyValue('--SmartThemeBodyColor').trim();
  if (!ink) return null;
  return { bg: s.backdrop === 'tint' ? tint : (chat || tint), ink };
}

const banners = () => document.querySelectorAll('#chat .ascii-birds-banner');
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

// ── placement ───────────────────────────────────────────────────────────
// 'text': inside the message, under the avatar and name, right before the message text.
// 'message': before the whole message.
function wanted(mes, first, s) {
  if (!s.enabled) return false;
  if (s.where === 'first') return mes === first;
  if (s.where === 'ai') return mes.getAttribute('is_user') !== 'true' && mes.getAttribute('is_system') !== 'true';
  return true;
}

function anchorOf(mes, s) {
  if (s.place === 'text') return mes.querySelector('.mes_text') || mes;
  return mes;
}

const isAnchor = el => el && (el.classList.contains('mes_text') || el.classList.contains('mes'));

let queued = false;
function sync() {
  queued = false;
  const chat = document.getElementById('chat');
  if (!chat) return;
  const s = settings();
  document.documentElement.style.setProperty('--ascii-birds-height', `${s.height}px`);
  const messages = [...chat.children].filter(n => n.classList.contains('mes'));
  const first = messages[0];
  const keep = new Set();
  for (const mes of messages) {
    if (!wanted(mes, first, s)) continue;
    const anchor = anchorOf(mes, s);
    const prev = anchor.previousElementSibling;
    if (prev && prev.classList.contains('ascii-birds-banner')) keep.add(prev);
    else { const b = makeBanner(); anchor.before(b); keep.add(b); }
  }
  // Anything else (a deleted message's banner, the old placement, a switched-off message) goes.
  for (const b of banners()) {
    if (!keep.has(b) || !isAnchor(b.nextElementSibling)) { dropBanner(b); continue; }
    b.classList.toggle('ascii-birds-tint', s.backdrop === 'tint');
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
        <label for="ascii_birds_place">放在</label>
        <select id="ascii_birds_place" class="text_pole">
          <option value="text">头像下面、正文上面</option>
          <option value="message">整条消息上面</option>
        </select>
        <label for="ascii_birds_style">字符风格</label>
        <select id="ascii_birds_style" class="text_pole">${opts}</select>
        <label for="ascii_birds_height">高度 <span id="ascii_birds_height_value"></span></label>
        <input type="range" id="ascii_birds_height" min="80" max="320" step="10">
        <label class="checkbox_label" for="ascii_birds_paper">
          <input type="checkbox" id="ascii_birds_paper"><span>方格纸和远处的小鸟</span>
        </label>
        <label for="ascii_birds_backdrop">背景</label>
        <select id="ascii_birds_backdrop" class="text_pole">
          <option value="clear">透明，边缘淡出，融进主题</option>
          <option value="tint">主题色块（带边框）</option>
        </select>
        <small>鸟的颜色取主题文字色，主题随手机切换日夜间时会跟着变。点一下鸟群会惊飞。</small>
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
  $('ascii_birds_place').value = s.place;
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
  $('ascii_birds_place').addEventListener('change', e => { settings().place = e.target.value; save(); sync(); });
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
