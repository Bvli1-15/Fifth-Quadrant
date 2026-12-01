// 字符鸟群 for SillyTavern: a banner of the character flock above the first message of every chat.
// The flock itself is birds.html, run in an iframe; this file places it, keeps it in step with the
// SillyTavern theme, and adds a settings drawer under Extensions.
// Rendering after stackedlol/ascii-sharks (MIT, (c) 2026 drewdi); see THIRD_PARTY_NOTICES.md.

const MODULE = 'ascii_birds';
const FOLDER = new URL('.', import.meta.url).href;
const STYLE_NAMES = ['ASCII', 'V 字', '点阵', '方块', '网点', '线刻', '打字机', '气流图', '留白', '水墨', '混搭'];
const DEFAULTS = { enabled: true, height: 160, style: 2, paper: true, colors: 'theme' };

const st = () => SillyTavern.getContext();

function settings() {
  const all = st().extensionSettings;
  all[MODULE] = Object.assign({}, DEFAULTS, all[MODULE] || {});
  return all[MODULE];
}
const save = () => st().saveSettingsDebounced();

let banner = null;
let frame = null;
let lastColors = '';
let onScreen = true;

// The theme's panel tint for the background, its text colour for the ink.
function themeColors() {
  if (settings().colors === 'system') return null;
  const cs = getComputedStyle(document.body);
  return {
    bg: cs.getPropertyValue('--SmartThemeBlurTintColor').trim(),
    ink: cs.getPropertyValue('--SmartThemeBodyColor').trim(),
  };
}

const api = () => {
  try { return frame?.contentWindow?.asciiBirds || null; } catch { return null; }
};

function pushColors(force) {
  const c = themeColors();
  const key = JSON.stringify(c);
  if (!force && key === lastColors) return;
  lastColors = key;
  api()?.setTheme(c);
}

function pushAll() {
  const s = settings(), a = api();
  if (!a) return;
  a.setStyle(s.style);
  a.setPaper(s.paper);
  pushColors(true);
}

function build() {
  banner = document.createElement('div');
  banner.className = 'ascii-birds-banner';
  frame = document.createElement('iframe');
  frame.title = '字符鸟群';
  frame.setAttribute('tabindex', '-1');
  const s = settings();
  frame.src = `${FOLDER}birds.html?embed=1&style=${s.style}&paper=${s.paper ? 1 : 0}`;
  // Moving an iframe in the page reloads it, so every load gets the settings again.
  frame.addEventListener('load', () => { pushAll(); api()?.setPaused(!onScreen); });
  banner.append(frame);
  // Rest the flock while the banner is scrolled out of sight.
  new IntersectionObserver(entries => {
    onScreen = entries.some(e => e.isIntersecting);
    api()?.setPaused(!onScreen);
  }).observe(banner);
}

// Keep the banner as the first thing in the chat, above the first message.
function mount() {
  const chat = document.getElementById('chat');
  if (!chat) return;
  const s = settings();
  if (!s.enabled) { banner?.remove(); return; }
  if (!banner) build();
  banner.style.setProperty('--ascii-birds-height', `${s.height}px`);
  banner.classList.toggle('ascii-birds-own', s.colors === 'system');
  if (chat.firstElementChild !== banner) chat.prepend(banner);
}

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
          <input type="checkbox" id="ascii_birds_enabled"><span>在第一条消息上方显示</span>
        </label>
        <label for="ascii_birds_style">字符风格</label>
        <select id="ascii_birds_style" class="text_pole">${opts}</select>
        <label for="ascii_birds_height">高度 <span id="ascii_birds_height_value"></span></label>
        <input type="range" id="ascii_birds_height" min="100" max="320" step="10">
        <label class="checkbox_label" for="ascii_birds_paper">
          <input type="checkbox" id="ascii_birds_paper"><span>方格纸和远处的小鸟</span>
        </label>
        <label for="ascii_birds_colors">颜色</label>
        <select id="ascii_birds_colors" class="text_pole">
          <option value="theme">跟随酒馆主题</option>
          <option value="system">跟随手机日夜间</option>
        </select>
        <small>点一下鸟群会惊飞。</small>
      </div>
    </div>
  </div>`;
}

function bindSettings() {
  const s = settings();
  const $ = id => document.getElementById(id);
  $('ascii_birds_enabled').checked = s.enabled;
  $('ascii_birds_style').value = String(s.style);
  $('ascii_birds_height').value = String(s.height);
  $('ascii_birds_height_value').textContent = `${s.height}px`;
  $('ascii_birds_paper').checked = s.paper;
  $('ascii_birds_colors').value = s.colors;

  $('ascii_birds_enabled').addEventListener('change', e => { settings().enabled = e.target.checked; save(); mount(); });
  $('ascii_birds_style').addEventListener('change', e => { settings().style = Number(e.target.value); save(); api()?.setStyle(settings().style); });
  $('ascii_birds_height').addEventListener('input', e => {
    settings().height = Number(e.target.value);
    $('ascii_birds_height_value').textContent = `${settings().height}px`;
    save(); mount();
  });
  $('ascii_birds_paper').addEventListener('change', e => { settings().paper = e.target.checked; save(); api()?.setPaper(settings().paper); });
  $('ascii_birds_colors').addEventListener('change', e => { settings().colors = e.target.value; save(); mount(); pushColors(true); });
}

function init() {
  const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
  if (host) {
    host.insertAdjacentHTML('beforeend', settingsHtml());
    bindSettings();
  }

  const chat = document.getElementById('chat');
  if (chat) new MutationObserver(() => queueMicrotask(mount)).observe(chat, { childList: true });
  const { eventSource, event_types } = st();
  eventSource?.on(event_types?.CHAT_CHANGED, () => queueMicrotask(mount));

  // Theme changes: SillyTavern rewrites its CSS variables on <html>/<body>; the phone flips light and dark.
  const watch = new MutationObserver(() => pushColors(false));
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });
  watch.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => pushColors(true));
  setInterval(() => pushColors(false), 2000);

  mount();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
