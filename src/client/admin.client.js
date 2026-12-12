/* Admin panel: edits the site JSON, uploads media, shows quote requests. Live preview via postMessage. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const src = (p) => (!p ? '' : /^https?:/.test(p) ? p : '/' + String(p).replace(/^\//, ''));

  let site = null, media = [], builtin = [], presets = {}, defaults = null, muskitaCatalogueIds = new Set();
  let pvMode = innerWidth < 700 ? 'mob' : 'desk';
  let pendRev = null, pendCount = 0, editProd = null, uRev = null, pcEdit = '';
  const pcClosed = new Set();
  let dirty = false, tab = 'dash', editIdx = null, editWork = null, quotes = null, quoteCount = 0, previewReady = false;

  const NAV = [
    ['Overview', [['dash', 'Dashboard', 'dash']]],
    ['Business', [['inbox', 'Quotations', 'inbox'], ['invoices', 'Invoices', 'receipt'], ['projects', 'Projects & Measurements', 'folder'], ['catalog', 'Products', 'grid']]],
    ['Website', [['works', 'Showcase / Gallery', 'images'], ['reviews', 'Reviews', 'star'], ['hero', 'Website Editor', 'home']]],
    ['System', [['account', 'Settings', 'key']]],
  ];
  const SUBNAV = [
    [['works', 'Showcase projects'], ['cats', 'Categories']],
    [['hero', 'Homepage'], ['company', 'Company & contact'], ['content', 'Business highlights']],
    [['account', 'Account & notifications'], ['quote-settings', 'Quotation defaults'], ['media', 'Media library'], ['design', 'Colours'], ['seo', 'SEO & Google'], ['links', 'Contact & links']],
  ];
  const NAV_NAME = Object.fromEntries([...SUBNAV.flat().map(([k, l]) => [k, l]), ...NAV.flatMap(([, items]) => items.map(([k, l]) => [k, l]))]);
  const privatePaths = { invoices: '/admin/invoices', projects: '/admin/projects' };
  const navClosed = new Set();
  const noPreview = ['dash', 'inbox', 'media', 'account', 'quote-settings', ...Object.keys(privatePaths)];
  let customers = null, customerError = '', editCustomer = null;
  let editLanguage = 'en';
  let quoteSearch = '', quoteFilter = '', productSearch = '', productFilter = '', mediaSearch = '';
  const NI = {
    upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
    camera: '<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
    receipt: '<path d="M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21zM9 8h6m-6 4h6"/>',
    scan: '<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M2 12h20M8 8h8m-8 8h5"/>',
    publish: '<path d="m3 12 6 6L21 6"/>',
    phone: '<path d="M5 4h4l2 5-2 2c1 2 2 3 4 4l2-2 5 2v4c0 1-1 2-2 2C10 20 4 14 3 6c0-1 1-2 2-2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    person: '<circle cx="12" cy="8" r="3" fill="currentColor"/><path d="M5 20v-1a7 5 0 0 1 14 0v1z" fill="currentColor"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    dash: '<rect x="3" y="3" width="7" height="8" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="15" width="7" height="6" rx="1.5"/>',
    inbox: '<path d="M4 13l2.5-7h11L20 13v6H4z"/><path d="M4 13h4.5l1 2h5l1-2H20"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    images: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
    home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
    building: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.4-2-.5-1.3.4-2.5 1.8-2.5H18a3 3 0 0 0 3-3C21 7 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7" r="1.2"/>',
    folder: '<path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    out: '<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5"/><path d="M15 8l4 4-4 4M19 12H9"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    right: '<path d="M9 6l6 6-6 6"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    up: '<path d="M6 15l6-6 6 6"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
  };
  const ni = (n) => `<svg class="ni" viewBox="0 0 24 24" aria-hidden="true">${NI[n] || ''}</svg>`;
  const ICONS = ['motor', 'remote', 'maximize', 'shield', 'thermo', 'droplet', 'lock', 'sun', 'wind', 'layers', 'ruler', 'sparkle', 'building', 'fold', 'arrowsV', 'arrowsH', 'grid', 'window', 'door', 'palette', 'key', 'home', 'check', 'diamond', 'globe', 'users', 'handshake'];
  const KINDS = [['slide', 'Sliding panels'], ['vertical', 'Vertical sliding'], ['fold', 'Folding'], ['swing', 'Doors (swing)'], ['window', 'Windows'], ['grid', 'Curtain wall / facade grid'], ['none', 'No configurator']];
  const COLORS = [['navy', 'Navy (dark sections)'], ['accent', 'Accent (buttons, highlights)'], ['bg', 'Background'], ['surface', 'Light panels'], ['ink', 'Text']];
  const PRESET_NAMES = { 'black-silver-gold': 'Black, Silver & Gold', 'night-gold': 'Night & Gold (dark)', 'navy-gold': 'Navy & Gold', 'graphite-bronze': 'Graphite & Bronze', 'midnight-orange': 'Midnight & Orange', 'black-silver': 'Black & Silver', 'green-brass': 'Green & Brass' };
  const T = () => ({ en: '', el: '' });
  const TPL = {
    feature: () => ({ icon: 'sparkle', title: T() }),
    spec: () => ({ label: T(), value: '' }),
    app: () => T(),
    hero: () => ({ img: 'img/house-windows.jpg', caption: T() }),
    cat: () => ({ id: 'c' + Date.now().toString(36), name: T() }),
    pspec: () => ({ label: T(), value: '' }),
    review: () => ({ id: 'r' + Date.now().toString(36), name: '', place: '', rating: 5, text: '', ts: Date.now() }),
    stat: () => ({ value: '', label: T() }),
    value: () => ({ icon: 'sparkle', title: T(), body: T() }),
    testimonial: () => ({ name: '', role: T(), quote: T() }),
  };

  /* ---------- helpers ---------- */
  const parts = (p) => p.split('.').map((k) => (/^\d+$/.test(k) ? +k : k));
  function getP(o, p) { return parts(p).reduce((a, k) => (a == null ? a : a[k]), o); }
  function setP(o, p, v) {
    const ks = parts(p);
    let a = o;
    ks.slice(0, -1).forEach((k, i) => { if (a[k] == null) a[k] = typeof ks[i + 1] === 'number' ? [] : {}; a = a[k]; });
    a[ks[ks.length - 1]] = v;
  }
  let toastT;
  function toast(msg, kind) {
    const el = $('#toast');
    el.textContent = msg;
    el.className = 'toast' + (kind ? ' ' + kind : '');
    el.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => (el.hidden = true), kind === 'err' ? 6000 : 3200);
  }
  async function api(path, opts = {}) {
    const r = await fetch(path, { credentials: 'same-origin', ...opts, headers: { 'x-requested-with': 'admin', ...(opts.headers || {}) } });
    if (r.status === 401 && !path.endsWith('/login')) { showLogin(); throw new Error('Signed out'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.ok === false) throw new Error(j.error || 'Request failed (' + r.status + ')');
    return j;
  }
  function markDirty() {
    dirty = true;
    const s = $('#state');
    if (s) { s.textContent = 'Unsaved changes'; s.classList.add('dirty'); }
    schedulePreview();
  }
  let pvT;
  function schedulePreview() { clearTimeout(pvT); pvT = setTimeout(sendPreview, 120); }
  function sendPreview() {
    const f = $('#pv');
    if (f && previewReady && f.contentWindow) f.contentWindow.postMessage({ type: 'preview', site }, location.origin);
  }
  // Preview follows what you are editing: each tab, and each card inside it, points at its part of the website.
  const PV_TAB = { catalog: '#systems', dash: 'top', inbox: '#quote', reviews: '#reviews', works: '#tz-gallery', cats: '#tz-gallery', hero: 'top', company: '#about', products: '#products', systems: '#systems', content: '#about', design: 'top', media: 'top', account: 'top' };
  const PV_CARD = [
    [/^Choose product pictures/, '#quote'],
    [/^Company details/, '#quote'], [/^Owner|founder/i, '.founder|#about'], [/^About section image|^Main text/, '#about'],
    [/^Hero/, 'top'], [/^About: key points/, '.about-feats|#about'], [/^Numbers/, '.about-stats|#about'],
    [/^Showcase/, '#tz-gallery'], [/^Product categories|^Profile Systems/, '#products'],
    [/review/i, '#reviews'], [/^Systems/, '#systems'], [/^Website colours/, 'top'],
  ];
  function cardTarget(card) {
    const h = card && card.querySelector('h2');
    const name = h ? h.textContent.trim() : '';
    for (const [re, t] of PV_CARD) if (re.test(name)) return t;
    return '';
  }
  function pvTarget(card) {
    if (tab === 'products' && editProd != null && site.products[editProd]) return site.products[editProd].id;
    if (tab === 'systems' && editIdx != null && site.systems[editIdx]) return site.systems[editIdx].slug;
    if (tab === 'works' && (editWork != null)) return '#projects';
    if (!card && lastCard && lastCard.isConnected) { const r = lastCard.getBoundingClientRect(); if (r.bottom > 80 && r.top < innerHeight) card = lastCard; }
    if (!card) {
      const top = ($('.top') || { offsetHeight: 64 }).offsetHeight + 24;
      card = $$('#editor .card').find((el) => el.getBoundingClientRect().bottom > top + 60);
    }
    return cardTarget(card) || PV_TAB[tab] || 'top';
  }
  let pvLast = '', pvPending = '', lastCard = null;
  const needTr = new Set(), manualEl = new Set(), grOpen = new Set();
  function previewGo(target) {
    target = target || pvTarget();
    pvLast = target;
    const f = $('#pv');
    if (!f || !f.contentWindow || !previewReady) { pvPending = target; return; }
    f.contentWindow.postMessage({ type: 'preview-go', target }, location.origin);
  }

  /* ---------- field builders ---------- */
  const val = (p) => getP(site, p) ?? '';
  const fld = (label, inner, hint) => `<div class="fld">${label ? `<label>${esc(label)}</label>` : ''}${inner}${hint ? `<small class="muted">${esc(hint)}</small>` : ''}</div>`;
  const txt = (p, label, type = 'text', ph = '', hint = '') => fld(label, `<input type="${type}" data-path="${p}" value="${esc(val(p))}" placeholder="${esc(ph)}">`, hint);
  const area = (p, label) => fld(label, `<textarea data-path="${p}">${esc(val(p))}</textarea>`);
  // Bilingual text: you write English; the Greek line under it is translated automatically when you save.
  const grLine = (p) => {
    const elv = String(val(p + '.el') || ''), pend = needTr.has(getP(site, p));
    if (!elv && !String(val(p + '.en') || '').trim() && !grOpen.has(p)) return '';
    if (grOpen.has(p)) return `<div class="gr open"><span class="gr-l">ΕΛ</span><input type="text" data-path="${p}.el" value="${esc(elv)}" aria-label="Greek"><button type="button" class="gr-b" data-act="gr-done" data-p="${p}">Done</button></div>`;
    return `<div class="gr"><span class="gr-l">ΕΛ</span><span class="gr-t${elv && !pend ? '' : ' none'}" data-grt="${p}">${esc(pend ? 'Greek updates when you save' : elv || 'Greek is added when you save')}</span><button type="button" class="gr-b" data-act="gr-edit" data-p="${p}">Edit</button></div>`;
  };
  const pair = (p, label, multi) => {
    const path = p + '.' + editLanguage;
    const field = multi
      ? `<textarea data-path="${path}" aria-label="${esc(label)}" rows="3">${esc(val(path))}</textarea>`
      : `<input type="text" data-path="${path}" value="${esc(val(path))}" aria-label="${esc(label)}">`;
    return fld(label, field, editLanguage === 'el' && needTr.has(getP(site, p)) ? 'Greek updates when you publish unless you edit this field.' : '');
  };
  const check = (p, label) => `<label class="check"><input type="checkbox" data-path="${p}" ${val(p) ? 'checked' : ''}>${esc(label)}</label>`;
  const sel = (p, label, opts) => fld(label, `<select data-path="${p}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(val(p)) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`);
  const imgPick = (p, label, removable) => fld(label, `<div class="photo-field">
    ${val(p) ? `<img src="${esc(src(val(p)))}" alt="${esc(label)}">` : ni('images')}
    <div><button type="button" class="b b-pri" data-act="pick" data-path="${p}">${ni('upload')}${val(p) ? 'Replace photo' : 'Upload photo'}</button>
    <button type="button" class="b" data-act="choose-library" data-path="${p}">${ni('images')}Media library</button>
    ${removable && val(p) ? `<button type="button" class="b b-danger" data-act="clear" data-path="${p}">${ni('trash')}Remove</button>` : ''}</div></div>`);
  const itemHead = (listPath, i, len, title) => `<div class="item-head"><span class="grow">${esc(title)}</span>
    <button type="button" class="b b-sm b-icon" data-act="move" data-path="${listPath}" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
    <button type="button" class="b b-sm b-icon" data-act="move" data-path="${listPath}" data-i="${i}" data-d="1" ${i === len - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
    <button type="button" class="b b-sm b-icon b-danger" data-act="del" data-path="${listPath}" data-i="${i}" aria-label="Remove" title="Remove">${ni('trash')}</button></div>`;
  const addBtn = (listPath, tpl, label) => `<div><button type="button" class="b b-sm" data-act="add" data-path="${listPath}" data-tpl="${tpl}">+ ${esc(label)}</button></div>`;

  /* ---------- tabs ---------- */
  function vDesign() {
    const th = site.theme;
    return `<div class="card"><h2>Website style</h2><p class="hint">Light glass: bright background with white glass cards. Dark: the earlier black look, coloured with the colours below.</p>
        <div class="row">${sel('theme.skin', 'Style', [['glass', 'Light glass'], ['dark', 'Dark']])}</div></div>
      <div class="card"><h2>Website colours</h2><p class="hint">Changes show in the preview at once. Press Save to put them on the live website. With Light glass only the accent colour is used.</p>
      <div class="presets">${Object.entries(presets).map(([k, p]) => `<button type="button" class="preset" data-act="preset" data-k="${k}"><i>${['navy', 'accent', 'surface'].map((c) => `<b style="background:${p[c]}"></b>`).join('')}</i>${esc(PRESET_NAMES[k] || k)}</button>`).join('')}</div>
      <div class="colors">${COLORS.map(([k, l]) => `<div class="color"><small>${esc(l)}</small><div class="sw"><input type="color" data-path="theme.${k}" value="${esc(th[k])}" aria-label="${esc(l)}"><input type="text" data-path="theme.${k}" data-color value="${esc(th[k])}" maxlength="7" aria-label="${esc(l)} hex"></div></div>`).join('')}</div>
      <div><button type="button" class="b b-sm" data-act="reset-theme">Reset to default colours</button></div></div>`;
  }
  /* ---------- SEO: what Google and link previews show ---------- */
  function seoDefaults() {
    const t = (o) => (o && o.en) || '';
    return { siteName: site.company.name || '', title: `${site.company.name} · ${t(site.text.tagline)}`, description: t(site.text.introBody) || t(site.text.introTitle) };
  }
  function gprev() {
    const d = seoDefaults(), s = site.seo || {};
    const name = (s.siteName || '').trim() || d.siteName, title = (s.title || '').trim() || d.title, desc = (s.description || '').trim() || d.description;
    const logo = s.logo ? src(s.logo) : '/img/icon-dark.png';
    return `<div class="gprev" id="gprev"><div class="gp-top"><span class="gp-ic"><img src="${esc(logo)}" alt=""></span><div><b class="gp-name">${esc(name)}</b><small>${esc(location.origin)}</small></div><i>⋮</i></div>
      <a class="gp-title">${esc(title)}</a><p class="gp-desc">${esc(desc.length > 160 ? desc.slice(0, 157) + '…' : desc)}</p></div>`;
  }
  function vSeo() {
    const d = seoDefaults(), s = site.seo || {};
    const n = (s.description || '').trim().length;
    return `<div class="card"><h2>Google preview</h2><p class="hint">How the website looks in Google search. Google updates its copy on its own schedule, usually within a few days after you save.</p>${gprev()}</div>
      <div class="card"><h2>Search & browser</h2>
        ${txt('seo.siteName', 'Website name (small line above the link in Google)', 'text', d.siteName)}
        ${txt('seo.title', 'Page title (browser tab and the big link in Google)', 'text', d.title, 'Best 50 to 60 characters.')}
        ${fld('Description (the grey text under the title)', `<textarea data-path="seo.description" rows="3" placeholder="${esc(d.description)}">${esc(s.description || '')}</textarea><small class="muted"><span id="seo-n">${n}</span> characters. Best 120 to 160.</small>`)}
        ${txt('seo.keywords', 'Keywords (comma separated)', 'text', 'aluminium windows Cyprus, sliding doors, glass railings')}
        <p class="hint">Empty fields use the company name, tagline and About text.</p></div>
      <div class="card"><h2>Logo & share picture</h2>
        ${imgPick('seo.logo', 'Website logo / icon (square picture; browser tab and Google)', true)}
        ${imgPick('seo.ogImage', 'Share picture (shown when the link is sent on WhatsApp or Facebook; 1200×630 is best)', true)}</div>`;
  }
  // the Google preview follows the typing
  document.addEventListener('input', (e) => {
    if (e.target.matches('#archive-form input[type=file]')) {
      const field = e.target;
      const preview = $('#scan-preview');
      const file = field.files[0];
      if (!file) return;
      const other = field.form.elements[field.name === 'camera' ? 'file' : 'camera'];
      other.value = '';
      other.previousElementSibling.textContent = other.name === 'camera' ? 'Take a photo' : 'Choose a file';
      field.previousElementSibling.textContent = file.name;
      preview.hidden = !file.type.startsWith('image/');
      if (!preview.hidden) {
        const url = URL.createObjectURL(file);
        preview.onload = preview.onerror = () => URL.revokeObjectURL(url);
        preview.src = url;
      }
    }
    const p = e.target.dataset && e.target.dataset.path;
    if (!p || !/^seo\./.test(p)) return;
    setTimeout(() => { const g = document.getElementById('gprev'); if (g) g.outerHTML = gprev(); const c = document.getElementById('seo-n'); if (c) c.textContent = String(((site.seo || {}).description || '').trim().length); }, 0);
  });
  /* ---------- Contact & links: every number, address and social link the website shows ---------- */
  const SOCIALS = [['facebook', 'Facebook', 'https://facebook.com/…'], ['instagram', 'Instagram', 'https://instagram.com/…'], ['tiktok', 'TikTok', 'https://tiktok.com/@…'], ['youtube', 'YouTube', 'https://youtube.com/@…'], ['linkedin', 'LinkedIn', 'https://linkedin.com/company/…']];
  function linkState() {
    const c = site.company || {}, so = c.socials || {};
    const ok = (v) => /^https?:\/\/\S+\.\S+/i.test(String(v || '').trim());
    return [['Phone', !!String(c.phone || '').trim()], ['WhatsApp', String(c.whatsapp || '').replace(/\D/g, '').length >= 8], ['Email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email || '')], ...SOCIALS.map(([k, l]) => [l, ok(so[k])])];
  }
  function linkChips() { return `<div class="lk-chips" id="lk-chips">${linkState().map(([l, on]) => `<span class="lk-chip${on ? ' on' : ''}">${on ? '✓' : '–'} ${esc(l)}</span>`).join('')}</div>`; }
  function vLinks() {
    return `<div class="card"><h2>Contact & links</h2><p class="hint">Shown in the header, the Contact card, the chat and the floating help button. Empty fields are hidden on the website. Press Save to put changes live.</p>${linkChips()}</div>
      <div class="card"><h2>Phone & email</h2>
        <div class="row">${txt('company.phone', 'Phone number (shown on the website)', 'tel', '+357 99 000000')}${txt('company.whatsapp', 'WhatsApp number (digits with country code)', 'tel', '35799000000', 'Example: 35799078280 (no + or spaces).')}</div>
        ${txt('company.email', 'Email (Gmail or any address)', 'email', 'name@gmail.com')}</div>
      <div class="card"><h2>Contact card: under the icons</h2><p class="hint">Turn on what the Contact card on the website shows under the round icons. Off = hidden (it stays saved here).</p>
        <div class="sw-list">${[['cardPhone', 'Phone number', false], ['cardEmail', 'Email', true], ['cardAddress', 'Address', true], ['cardHours', 'Opening hours', true]].map(([k, l, def]) => { const v = site.company[k], on = def ? v !== false : v === true; return `<div class="sw-row"><span>${esc(l)}</span><label class="tgl" title="${esc(l)}"><input type="checkbox" data-path="company.${k}" ${on ? 'checked' : ''} aria-label="Show ${esc(l)}"><i></i></label></div>`; }).join('')}</div></div>
      <div class="card"><h2>Social media</h2><p class="hint">Paste the full link of each page (starts with https://). They appear as buttons under “Follow us” in the Contact card and in the footer.</p>
        <div class="lk-grid">${SOCIALS.map(([k, l, ph]) => txt('company.socials.' + k, l + ' link', 'url', ph)).join('')}</div></div>`;
  }
  document.addEventListener('input', (e) => {
    const p = e.target.dataset && e.target.dataset.path;
    if (!p || !/^company\.(phone|whatsapp|email|socials\.)/.test(p)) return;
    setTimeout(() => { const el = document.getElementById('lk-chips'); if (el) el.outerHTML = linkChips(); }, 0);
  });
  function vCompany() {
    return `<div class="card"><h2>Company details</h2>
        ${txt('company.name', 'Company name')}
        ${pair('company.address', 'Address', true)}
        ${pair('company.hours', 'Opening hours', true)}
        ${check('company.chatOff', 'Turn off the AI chat on the website (customers then see your phone, WhatsApp and email instead)')}
        <p class="hint">Phone, WhatsApp, email and social media links are under Settings → <button type="button" class="linkbtn" data-act="goto" data-tab="links">Contact & links</button>.</p></div>
      <div class="card"><h2>Owner / founder profile</h2><p class="hint">Shown in the About section. Hidden while the name is empty.</p>
        ${imgPick('founder.photo', 'Photo (portrait works best)', true)}
        ${txt('founder.name', 'Name')}
        ${pair('founder.role', 'Role, e.g. Founder & Managing Director')}
        ${pair('founder.bio', 'Short bio (2–4 sentences)', true)}
        ${pair('founder.quote', 'Personal message (optional)', true)}</div>
      <div class="card"><h2>About section image</h2>${imgPick('aboutImage', 'Image next to the About text (also shown while the video loads)')}
        <div class="fld"><span class="lbl">Video instead of the image (optional)</span>
          ${site.aboutVideo ? `<video class="vprev" src="${esc(src(site.aboutVideo))}" muted loop autoplay playsinline></video><div class="pick"><button type="button" class="b b-sm" data-act="upload-video" data-path="aboutVideo">Replace video</button><button type="button" class="b b-sm b-danger" data-act="clear" data-path="aboutVideo">Remove video</button></div>`
            : `<div><button type="button" class="b b-sm b-pri" data-act="upload-video" data-path="aboutVideo">Upload video</button></div>`}
          <small class="muted">MP4, up to 24 MB. Best: 6 to 10 seconds, no sound, loops smoothly.</small></div></div>
      <div class="card"><h2>Main text</h2>
        ${pair('text.tagline', 'Tagline (footer and browser title)')}
        ${pair('text.introTitle', 'About: title', true)}
        ${pair('text.introBody', 'About: text', true)}
        ${pair('text.systemsTitle', 'Systems: title')}
        ${pair('text.systemsSub', 'Systems: text', true)}</div>`;
  }
  function vHero() {
    const v = site.heroVideo;
    return `<div class="card"><h2>Hero: front page video</h2><p class="hint">The full-screen picture at the top of the website. A video plays on a loop without sound. The photo shows while the video loads.</p>
        <div class="fld"><span class="lbl">Video (live wallpaper)</span>
          ${v ? `<video class="vprev" src="${esc(src(v))}" muted loop autoplay playsinline></video><div class="pick"><button type="button" class="b b-sm" data-act="upload-video">Replace video</button><button type="button" class="b b-sm b-danger" data-act="clear" data-path="heroVideo">Remove video</button></div>`
              : `<div><button type="button" class="b b-sm b-pri" data-act="upload-video">Upload video</button></div>`}
          <small class="muted">MP4, up to 24 MB. Best: 10 to 20 seconds, 1920×1080, no sound.</small></div>
        ${imgPick('heroImage', 'Photo (shown only when there is no video; also used as the About banner)')}</div>
      <div class="card"><h2>Hero: title on the video</h2>
        ${check('heroText', 'Show the headline and button on top of the video')}
        ${pair('text.heroTitle', 'Headline (first line)')}
        ${pair('text.heroAccent', 'Headline (accent line)')}
        ${pair('text.heroSub', 'Short line under the headline', true)}
        ${pair('heroBadge', 'Gold badge on the photo (leave empty to hide)')}</div>`;
  }
  const NEW_DAYS = 45;
  const isNew = (w) => !!w.ts && Date.now() - w.ts < NEW_DAYS * 864e5;
  const catLabel = (id) => { const c = (site.galleryCats || []).find((x) => x.id === id); return c ? c.name.en || c.name.el || id : 'No category'; };
  function vWorks() {
    if (editWork != null && site.works[editWork]) return vWorkEdit(editWork);
    const L = site.works, C = site.galleryCats;
    return `<div class="card"><div class="item-head"><h2 class="grow">Showcase photos</h2><button type="button" class="b b-pri" data-act="add-work">${ni('camera')}Add photos</button></div>
        <div class="work-grid">${L.map((w, i) => `<article class="work-tile">
          <button type="button" class="work-cover" data-act="edit-work" data-i="${i}" aria-label="Edit ${esc(w.title?.en || 'showcase')}">
          ${w.images && w.images[0] ? `<img src="${esc(src(w.images[0]))}" alt="">` : '<span class="noimg" style="width:64px;height:48px">No photo</span>'}
          </button><div class="work-info"><div class="nm">${esc(w.title?.en || w.title?.el || 'Untitled')} ${isNew(w) ? '<em class="tag" style="background:#c98a3c;color:#1a1206">new</em>' : ''}</div><div class="sub">${esc(catLabel(w.cat))}${w.date ? ' · ' + esc(w.date) : ''} · ${(w.images || []).length} photo${(w.images || []).length === 1 ? '' : 's'}</div></div>
          <div class="acts"><button type="button" class="b b-sm b-icon" data-act="move" data-path="works" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button type="button" class="b b-sm b-icon" data-act="move" data-path="works" data-i="${i}" data-d="1" ${i === L.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button><button type="button" class="b b-sm b-pri" data-act="edit-work" data-i="${i}">${ni('pen')}Edit</button></div>
        </article>`).join('') || '<p class="empty">No photos yet. The Showcase is hidden until you add some.</p>'}</div></div>`;
  }
  function vCats() {
    const C = site.galleryCats;
    return `<div class="card" id="cats-card"><h2>Showcase categories</h2><p class="hint">These are the filter buttons on the Showcase (gallery) page. First add the name here. Then tap <b>“+ Add photos”</b> under that name to put a finished job in it (you can also do this from <b>Latest work</b> in the menu). A category shows on the website once it has at least one job.</p>
        <div class="list">${C.map((c, i) => `<div class="cat-row"><div class="cat-in"><input type="text" data-path="galleryCats.${i}.name.en" value="${esc(c.name?.en || '')}" placeholder="Category name" aria-label="Category ${i + 1}">${grLine(`galleryCats.${i}.name`)}<div class="cat-meta"><span>${(() => { const n = (site.works || []).filter((w) => w.cat === c.id).length; return n ? n + (n === 1 ? ' job' : ' jobs') + ' in this category' : 'No jobs yet'; })()}</span><button type="button" class="b b-sm b-pri" data-act="add-work" data-cat="${esc(c.id)}">${ni('camera')}Add photos</button></div></div>
          <div class="acts"><button type="button" class="b b-sm b-icon" data-act="move" data-path="galleryCats" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button type="button" class="b b-sm b-icon" data-act="move" data-path="galleryCats" data-i="${i}" data-d="1" ${i === C.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button><button type="button" class="b b-sm b-icon b-danger" data-act="del" data-path="galleryCats" data-i="${i}" aria-label="Remove">${ni('trash')}</button></div></div>`).join('') || '<p class="empty">No categories.</p>'}</div>
        ${addBtn('galleryCats', 'cat', 'Add category')}</div>`;
  }
  function vWorkEdit(i) {
    const w = site.works[i], p = `works.${i}`;
    return `<div class="crumb"><button type="button" class="b b-sm" data-act="back-work">← All work</button><h2>${esc(w.title?.en || 'New work')}</h2></div>
      <div class="card"><h2>Photos</h2><p class="hint">The first photo is the cover. Tap ★ on another photo to make it the cover.</p>
        <div class="thumbs">${(w.images || []).map((g, k) => `<div class="thumb"><img src="${esc(src(g))}" alt=""><button type="button" class="x" data-act="del" data-path="${p}.images" data-i="${k}" data-now="1" aria-label="Remove">×</button>${k ? `<button type="button" class="first" data-act="work-cover" data-i="${k}" aria-label="Make cover">★</button>` : '<span class="cover">Cover</span>'}</div>`).join('') || '<span class="muted">No photos yet.</span>'}</div>
        <div class="pick"><button type="button" class="b b-pri" data-act="work-photos">${ni('upload')}Upload photos</button></div></div>
      <div class="card"><h2>Details</h2>
        ${pair(`${p}.title`, 'Title, e.g. Sliding doors, villa in Limassol')}
        ${pair(`${p}.project`, 'Project (optional), e.g. Villa in Limassol. Jobs with the same project name show together as one project')}
        <div class="row">${sel(`${p}.cat`, 'Category', [['', 'No category'], ...site.galleryCats.map((c) => [c.id, c.name.en || c.name.el || c.id])])}${fld('Month finished', `<input type="month" data-path="${p}.date" value="${esc(w.date || '')}">`)}</div>
        ${pair(`${p}.place`, 'Place (optional), e.g. Limassol')}
        ${pair(`${p}.description`, 'Description (optional)', true)}
        <details><summary>New gallery category</summary><div class="acts"><input type="text" id="new-gallery-category" aria-label="English category name" placeholder="Category name" maxlength="80"><button type="button" class="b b-sm" data-act="add-work-category">Add and select</button></div></details>
        <label class="check"><input type="checkbox" data-act="toggle-new" ${isNew(w) ? 'checked' : ''}>Show the NEW label (${NEW_DAYS} days from today)</label></div>
      <div class="card"><h2>Delete</h2><div><button type="button" class="b b-danger" data-act="del-work" data-i="${i}">Delete this work</button></div></div>`;
  }
  /* ---------- messages ---------- */
  const ago = (ts) => { const m = Math.round((Date.now() - ts) / 60000); return m < 1 ? 'now' : m < 60 ? m + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : new Date(ts).toLocaleDateString(); };
  const waNum = (ph) => { let d = String(ph || '').replace(/\D/g, '').replace(/^00/, ''); if (d.length === 8) d = '357' + d; return d; };
  const stars = (n) => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
  function vReviews() {
    if (!pendRev) loadReviews();
    if (!uRev) loadUReviews();
    const P = pendRev || [], L = site.reviews, U = uRev || [];
    return `${U.length ? `<div class="card"><div class="item-head"><h2 class="grow">Reviews from Google accounts (${U.length})</h2><button type="button" class="b b-sm" data-act="reload-urev">Refresh</button></div>
        <p class="hint">Shown on the website at once. Reply as the company, or hide/delete a review only if it is abusive or fake. Emails are private.</p>
        <div class="list">${U.map((r) => `<div class="q${r.hidden ? ' is-hidden' : ''}"><div class="q-top"><b>${esc(r.name)}</b><span class="rstars">${stars(+r.rating || 5)}</span><time>${esc(new Date(r.uts || r.ts).toLocaleDateString())}</time></div>
          <div class="muted">${esc(r.email || '')} ${r.verified ? '<span class="tag ok">Verified customer</span>' : ''} ${r.reports ? `<span class="tag warn">Reported ${r.reports}×</span>` : ''} ${r.hidden ? '<span class="tag">Hidden</span>' : ''} ${r.helpful ? `<span class="tag">${r.helpful} helpful</span>` : ''}</div>
          <p style="margin:6px 0;white-space:pre-line">${esc(r.text)}</p>
          ${(r.photos || []).length ? `<div class="thumbs">${r.photos.map((p) => `<a class="thumb" href="/${esc(p)}" target="_blank" rel="noopener"><img src="/${esc(p)}" alt=""></a>`).join('')}</div>` : ''}
          <div class="fld"><label for="urr-${esc(r.id)}">Your reply (shown under the review)</label><textarea id="urr-${esc(r.id)}" rows="2" maxlength="1500">${esc((r.reply && r.reply.text) || '')}</textarea></div>
          <div class="acts"><button type="button" class="b b-sm b-pri" data-act="ur-reply" data-id="${esc(r.id)}">Save reply</button><button type="button" class="b b-sm" data-act="ur-hide" data-id="${esc(r.id)}">${r.hidden ? 'Show again' : 'Hide'}</button>${r.reports ? `<button type="button" class="b b-sm" data-act="ur-clear" data-id="${esc(r.id)}">Clear reports</button>` : ''}<button type="button" class="b b-sm b-danger" data-act="ur-del" data-id="${esc(r.id)}">Delete</button></div></div>`).join('') || `<p class="empty">${uRev ? 'No reviews yet.' : 'Loading…'}</p>`}</div></div>` : ''}
      <div class="card"><div class="item-head"><h2 class="grow">Waiting for approval (${P.length})</h2><button type="button" class="b b-sm" data-act="reload-rev">Refresh</button></div>
        <p class="hint">Reviews sent from the website. Nothing is shown publicly until you approve it. Approving also saves your other unsaved changes.</p>
        <div class="list">${P.map((r) => `<div class="q"><div class="q-top"><b>${esc(r.name)}</b><span class="rstars">${stars(+r.rating || 5)}</span><time>${esc(new Date(r.ts).toLocaleDateString())}</time></div>${r.place ? `<div class="muted">${esc(r.place)}</div>` : ''}${r.title ? `<b style="display:block;margin-top:4px">${esc(r.title)}</b>` : ''}<p style="margin:4px 0;white-space:pre-line">${esc(r.text)}</p>${r.project ? `<div class="muted">Project: ${esc(r.project)}</div>` : ''}${(r.photos || []).length ? `<div class="thumbs">${r.photos.map((id) => `<a class="thumb" href="/api/admin/file/${esc(id)}" target="_blank" rel="noopener"><img src="/api/admin/file/${esc(id)}" alt=""></a>`).join('')}</div>` : ''}<div class="acts"><button type="button" class="b b-sm b-pri" data-act="rev-ok" data-id="${esc(r.id)}">Approve & publish</button><button type="button" class="b b-sm b-danger" data-act="rev-no" data-id="${esc(r.id)}">Delete</button></div></div>`).join('') || `<p class="empty">${pendRev ? 'No reviews waiting.' : 'Loading…'}</p>`}</div></div>
      <div class="card"><h2>Published reviews (${L.length})</h2><p class="hint">Shown on the website with the average rating. Only add reviews from real customers.</p>
        <div class="list">${L.map((r, i) => `<div class="item">${itemHead('reviews', i, L.length, (r.name || 'Review ' + (i + 1)) + '  ' + stars(+r.rating || 5))}<div class="row">${txt(`reviews.${i}.name`, 'Customer name')}${txt(`reviews.${i}.place`, 'Area / city (optional)')}${txt(`reviews.${i}.title`, 'Title (optional)')}${txt(`reviews.${i}.project`, 'Project (optional)')}${sel(`reviews.${i}.rating`, 'Rating', [5, 4, 3, 2, 1].map((n) => [n, stars(n)]))}</div>${area(`reviews.${i}.text`, 'Review')}</div>`).join('') || '<p class="empty">No published reviews yet.</p>'}</div>
        ${addBtn('reviews', 'review', 'Add a review yourself')}</div>`;
  }
  /* ---------- dashboard ---------- */
  function vDash() {
    const Q = quotes || [], U = (uRev || []).filter((r) => !r.hidden), L = site.reviews || [];
    const all = [...U, ...L], avg = all.length ? all.reduce((a, r) => a + (+r.rating || 5), 0) / all.length : 0;
    const week = Q.filter((q) => Date.now() - q.ts < 7 * 864e5).length;
    const reported = (uRev || []).filter((r) => r.reports && !r.hidden).length;
    const works = (site.works || []).length;
    const prods = (site.aluSystems || []).reduce((total, category) => total + category.products.length, 0);
    const card = (k, ic, label, big, sub, tone) => `<button type="button" class="dcard ${tone || ''}" data-act="goto" data-tab="${k}"><span class="dcard-ic">${ni(ic)}</span><span class="dcard-l">${esc(label)}</span><b>${big}</b><small>${sub}</small></button>`;
    const when = (ts) => new Date(ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    return `
      <section class="overview-cover" style="--cover:url('/img/house-windows.jpg')">
        <h2>${esc(site.company.name)}</h2>
        <div class="acts"><button class="b" data-act="goto" data-tab="inbox">${ni('inbox')}Quotations</button>
        <button class="b" data-act="goto" data-tab="invoices">${ni('receipt')}Invoices</button></div>
      </section>
      <div class="dgrid">
        ${card('inbox', 'inbox', 'Quote requests', quotes ? Q.length : '…', `${week} in the last 7 days`, 'gold')}
        ${card('reviews', 'star', 'Reviews', uRev ? all.length : '…', all.length ? `★ ${avg.toFixed(1)} average${pendCount ? ` · ${pendCount} waiting` : ''}${reported ? ` · ${reported} reported` : ''}` : 'No reviews yet', 'blue')}
        ${card('works', 'images', 'Latest work', works, 'Projects in the gallery', 'green')}
        ${card('catalog', 'grid', 'Catalogue products', prods, 'Across all categories', 'violet')}
      </div>
      <div class="launch-grid">${[['works','camera','Showcase photos'],['catalog','grid','Products'],['hero','pen','Website editor'],['projects','folder','Projects']].map(([key,icon,label]) =>
        `<button type="button" class="b" data-act="goto" data-tab="${key}">${ni(icon)}${label}${ni('right')}</button>`).join('')}</div>
      <div class="card"><div class="item-head"><h2 class="grow">Latest quote requests</h2><button type="button" class="b b-sm" data-act="goto" data-tab="inbox">View all${ni('right')}</button></div>
        ${Q.length ? `<div class="dlist">${Q.slice(0, 5).map((q) => { const c = qCust(q); return `<button type="button" class="drow" data-act="goto" data-tab="inbox"><span class="drow-av">${esc((c.name || '?').trim().charAt(0).toUpperCase())}</span><span class="drow-b"><b>${esc(c.name || 'Customer')}</b><small>${esc(q.ref || '')} · ${(q.items || []).length} product${(q.items || []).length === 1 ? '' : 's'}${c.location ? ' · ' + esc(c.location) : ''}</small></span><time>${esc(when(q.ts))}</time></button>`; }).join('')}</div>` : `<p class="empty">${quotes ? 'No quote requests yet. They appear here as soon as a customer sends one.' : 'Loading…'}</p>`}</div>
`;
  }

  let invoiceRecords = [];
  let recordRequest = 0;
  let invoiceChanged = false;

  async function loadRecords() {
    const request = ++recordRequest;
    const target = $('#archive-list');
    if (!target) return;
    try {
      const [saved, scans] = await Promise.all([api('/api/admin/invoices'), api('/api/admin/scans')]);
      if (request !== recordRequest || !target.isConnected) return;
      invoiceRecords = [...saved.items.map(item => ({ ...item, kind: 'invoices' })),
        ...scans.items.map(item => ({ ...item, kind: 'scans' }))];
      invoiceRecords.sort((a, b) => (b.saved || 0) - (a.saved || 0));
      showRecords();
    } catch (error) { target.textContent = error.message; }
  }

  function showRecords() {
    const target = $('#archive-list');
    if (!target) return;
    const query = $('#invoice-search').value.trim().toLowerCase();
    const matches = invoiceRecords.filter(item => [item.reference, item.customer, item.date].join(' ').toLowerCase().includes(query));
    target.innerHTML = matches.map(item => {
      const scan = item.kind === 'scans';
      const open = scan
        ? `<a href="/api/admin/scans/${esc(item.id)}" target="_blank" rel="noopener">${ni('ext')}Open</a>`
        : `<button class="b" data-act="invoice-read" data-id="${esc(item.id)}">${ni('eye')}Open</button>`;
      return `<article class="record">${ni(scan ? 'scan' : 'receipt')}
        <div><strong>${esc(item.reference || item.customer)}</strong><small>${scan ? 'Scanned original' : esc((item.reference ? item.customer + ' · ' : '') + item.date + ' · € ' + invoiceMoney(item.total))}</small></div>
        <div class="acts">${open}<button class="b b-danger" data-act="invoice-delete" data-id="${esc(item.id)}">${ni('trash')}Delete</button></div></article>`;
    }).join('') || `<p class="empty">${query ? 'No matching invoices.' : 'No invoices saved yet.'}</p>`;
  }

  function confirmDeletion(item) {
    const dialog = document.createElement('dialog');
    dialog.className = 'delete-dialog';
    dialog.setAttribute('aria-labelledby', 'delete-title');
    dialog.innerHTML = `<h2 id="delete-title">Delete ${esc(item.reference || item.customer)}?</h2>
      <p>${item.kind === 'scans' ? 'Scanned original' : esc(item.customer + ' · ' + item.date)}. This action is permanent.</p>
      <div class="acts"><button class="b" autofocus>Cancel</button><button class="b confirm-delete" disabled>Confirm (3)</button></div>`;
    document.body.append(dialog);
    const confirmButton = $('.confirm-delete', dialog);
    const deadline = performance.now() + 3000;
    const timer = setInterval(() => {
      const seconds = Math.ceil((deadline - performance.now()) / 1000);
      confirmButton.textContent = seconds > 0 ? 'Confirm (' + seconds + ')' : 'Confirm';
      if (seconds <= 0) { clearInterval(timer); confirmButton.disabled = false; }
    }, 100);
    dialog.onclose = () => { clearInterval(timer); dialog.remove(); };
    $('button', dialog).onclick = () => dialog.close();
    confirmButton.onclick = async () => {
      if (performance.now() < deadline || confirmButton.disabled) return;
      confirmButton.disabled = true;
      $('button', dialog).disabled = true;
      dialog.oncancel = event => event.preventDefault();
      try {
        await api('/api/admin/' + item.kind + '/' + item.id, { method: 'DELETE' });
        if (item.kind === 'projects') {
          projectList = projectList.filter(p=>p.id!==item.id);
          showProjects();
          toast('Project deleted.', 'ok');
          return;
        }
        ++recordRequest;
        invoiceRecords = invoiceRecords.filter(entry => entry.id !== item.id);
        showRecords();
        toast('Deleted.', 'ok');
      } catch (error) { toast(error.message, 'err'); }
      finally { dialog.close(); }
    };
    dialog.showModal();
  }

  let invoice = null;
  const invoiceRow = () => ({ description: '', price: '' });
  const priceInCents = (price) => {
    const [whole, fraction = ''] = String(price).split('.');
    return /^(?:0|[1-9]\d{0,6})$/.test(whole) && /^\d{0,2}$/.test(fraction)
      ? Number(whole) * 100 + Number(fraction.padEnd(2, '0')) : 0;
  };
  const invoiceMoney = (cents) => (cents / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const invoiceTotal = () => invoice.rows.reduce((total, row) => total + priceInCents(row.price), 0);

  function invoiceSheet(printing = false) {
    const company = invoice.company || site.company;
    const field = (name, label, type = 'text', required = false) => {
      const value = invoice[name];
      const shown = type === 'date' ? value.split('-').reverse().join('/') : value;
      return `<label class="inv-field"><span>${label}</span>${printing ? `<strong>${esc(shown)}</strong>` : `<input data-invoice="${name}" type="${type}" value="${esc(value)}" maxlength="160"${required ? ' required' : ''}>`}</label>`;
    };
    return `<article class="inv-sheet" aria-label="Invoice document">
      <header class="inv-head">
        <img src="/img/logo-dark.png" alt="${esc(company.name)}">
        <div class="inv-contact">${company.phone ? `<span>${ni('phone')}${esc(company.phone)}</span>` : ''}${company.email ? `<span>${ni('mail')}${esc(company.email)}</span>` : ''}</div>
      </header>
      <h2 class="inv-title">INVOICE</h2>
      <div class="inv-meta">${printing && !invoice.number.trim() ? '<span></span>' : field('number', printing ? 'Invoice No.' : 'Invoice No. (optional)')}${field('tax', 'Tax No.')}${field('date', 'Invoice Date', 'date', true)}</div>
      <section class="inv-bill">
        <span class="inv-avatar">${ni('person')}</span>
        <div><h3>Bill To</h3>
          ${printing ? `<strong>${esc(invoice.customer)}</strong><div>${esc(invoice.email)}</div>` : `<input aria-label="Customer name" data-invoice="customer" value="${esc(invoice.customer)}" placeholder="Customer name" maxlength="160" required><input aria-label="Customer email" data-invoice="email" type="email" value="${esc(invoice.email)}" placeholder="Customer email" maxlength="160">`}
        </div>
      </section>
      <table class="inv-table"><colgroup><col class="inv-col-no"><col><col class="inv-col-price"></colgroup>
        <thead><tr><th scope="col">#</th><th scope="col">Description</th><th scope="col">Unit Price (€)</th></tr></thead>
        <tbody>${invoice.rows.map((row, i) => `<tr>
          <td>${i + 1}${!printing && invoice.rows.length > 1 ? `<button class="b b-sm inv-remove" data-act="invoice-remove" data-i="${i}" type="button" aria-label="Remove item ${i + 1}">×</button>` : ''}</td>
          <td>${printing ? esc(row.description) : `<textarea required rows="2" maxlength="600" data-invoice-description="${i}" aria-label="Description ${i + 1}" placeholder="Product or service">${esc(row.description)}</textarea>`}</td>
          <td>${printing ? invoiceMoney(priceInCents(row.price)) : `<input data-invoice-price="${i}" aria-label="Unit price ${i + 1}" type="text" inputmode="decimal" pattern="(?:0|[1-9][0-9]{0,6})(?:[.][0-9]{1,2})?" maxlength="10" value="${esc(row.price)}" placeholder="0.00" required>`}</td>
        </tr>`).join('')}</tbody>
        <tfoot>
          ${printing || invoice.rows.length >= 200 ? '' : `<tr class="inv-add"><td colspan="3"><button class="b" data-act="invoice-add" type="button">${ni('plus')}Add line</button></td></tr>`}
          <tr class="inv-total"><th scope="row" colspan="2">Total</th><td><output id="invoice-total">€ ${invoiceMoney(invoiceTotal())}</output></td></tr></tfoot>
      </table>
      <footer class="inv-footer">
        <p>Thanks for your business</p>
        <p><span aria-hidden="true">🌐</span> alutridege.com</p>
      </footer>
    </article>`;
  }

  function vInvoices() {
    if (invoice?.company) return `<form id="invoice-form" class="inv-editor"><div class="acts"><button type="button" class="b" data-act="invoice-back">Back to Invoices</button><button class="b b-pri" type="submit">${ni('receipt')}Print / Save PDF</button></div>${invoiceSheet(true)}</form>`;
    if (invoice) return `<form id="invoice-form" class="inv-editor"><div class="acts"><button class="b" data-act="invoice-back" type="button">${ni('right')}Back to Invoices</button><button class="b b-acc" type="submit" value="save">${ni('folder')}Save invoice</button><button class="b b-pri" type="submit">${ni('receipt')}Print / Save PDF</button></div>${invoiceSheet()}</form>`;
    return `<div class="module-grid billing">
      <section class="card invoice-start">
        <img src="/img/logo-light.png" alt="${esc(site.company.name)}">
        <h2>New invoice</h2>
        <p>Create, save and print an invoice.</p>
        <button class="b b-acc" data-act="invoice-open" type="button">${ni('plus')}New Invoice</button>
      </section>
      <section class="card scan-card"><h2>${ni('scan')}Scan Invoice</h2>
        <form id="archive-form" class="list">
          <label class="fld">Invoice number or reference<input type="text" name="reference" maxlength="100" placeholder="Enter the original reference" required></label>
          <div class="scan-options">
            <label class="scan-pick">${ni('camera')}<span>Take a photo</span><input name="camera" type="file" accept="image/jpeg,image/png" capture="environment"></label>
            <label class="scan-pick">${ni('upload')}<span>Choose a file</span><input name="file" type="file" accept="image/jpeg,image/png,application/pdf"></label>
          </div>
          <small class="muted">One JPG, PNG or PDF up to 10 MB</small>
          <img id="scan-preview" hidden alt="Selected invoice">
          <button class="b b-pri">${ni('folder')}Save original invoice</button>
        </form>
      </section>
      <section class="card scan-archive">
        <div class="item-head"><h2 class="grow">${ni('folder')}Saved invoices</h2>
          <button type="button" class="b" data-act="archive-list">Refresh</button></div>
        <label class="fld"><input id="invoice-search" type="search" aria-label="Search invoices" placeholder="Search by invoice number, customer or date"></label>
        <div id="archive-list" aria-live="polite">Loading…</div>
      </section></div>`;
  }

  let project = null, projectList = [], projectDirty = false, projectBusy = false;
  const projectPath = '/api/admin/projects';
  const opening = type => ({type,label:'',iw:'',ih:'',ow:'',oh:'',notes:'',photo:''});
  const projectButton = (action,icon,title,extra='') => `<button type="button" class="b" data-act="project-${action}" ${extra}>${ni(icon)}${title}</button>`;
  function showProjects() {
    const target = $('#project-list');
    if (!target) return;
    const q = $('#project-search').value.toLowerCase().trim();
    target.innerHTML = projectList.filter(p=>[p.name,p.customer,p.date].join(' ').toLowerCase().includes(q)).map(p=>
      `<article class="pm-record"><div><strong>${esc(p.name)}</strong><small>${esc([p.customer,p.date,p.count+' openings'].filter(Boolean).join(' · '))}</small></div>
      <div class="acts">${projectButton('edit','pen','Open','data-id="'+p.id+'"')}${projectButton('delete','trash','Delete','data-id="'+p.id+'"')}</div></article>`
    ).join('') || `<p class="empty">${q ? 'No matching projects.' : 'No saved projects yet.'}</p>`;
  }
  async function loadProjects() {
    const target = $('#project-list');
    try {
      const result = await api(projectPath);
      if (!target?.isConnected) return;
      projectList = result.items;
      showProjects();
    } catch (e) { if(target) target.textContent = e.message; }
  }
  const pmField = (obj,key,title,required=false,type='text',max=80) =>
    `<label class="fld"><span class="lbl">${title}</span><input data-pm="${key}" type="${type}" maxlength="${max}" value="${esc(obj[key])}" ${required?'required':''}></label>`;
  function pmRow(r,i) {
    return `<section class="card pm-row" data-row="${i}">
      <div class="item-head"><h2 class="grow">${ni('grid')} Opening ${i+1}</h2>${project.rows.length>1 ? projectButton('remove','trash','Remove') : ''}</div>
      <div class="pm-grid">${['Window','Door'].map(t=>`<button type="button" class="pm-type" data-act="project-type" data-type="${t}" aria-pressed="${t===r.type}"><img alt="" src="/img/tile-${t.toLowerCase()}s.jpg">${t}</button>`).join('')}</div>
      ${pmField(r,'label','Room / position (optional)')}
      <p class="muted">All measurements are optional.</p>
      <div class="pm-sizes"><b>mm</b><b>Width</b><b>Height</b>${['Inside','Outside'].map(side=>`<strong>${side}</strong>${['Width','Height'].map(dim=>{
        const key=(side[0]+dim[0]).toLowerCase();
        return `<input data-pm="${key}" aria-label="${side} ${dim} (mm)" inputmode="decimal" type="number" step="0.01" min="0.01" max="9999999.99" placeholder="mm" value="${esc(r[key])}">`;
      }).join('')}`).join('')}</div>
      <label class="fld"><span class="lbl">Notes</span><textarea rows="2" data-pm="notes" maxlength="1000" placeholder="Colour, glass, fittings…">${esc(r.notes)}</textarea></label>
      <div class="acts">${r.photo?`<img class="pm-photo" alt="Opening ${i+1}" src="${esc(r.photo)}">${projectButton('clear','trash','Remove photo')}`:''}
      <label class="b">${ni('camera')}Camera<input hidden type="file" accept="image/*" capture="environment"></label>
      <label class="b">${ni('upload')}Choose photo<input hidden type="file" accept="image/*"></label></div></section>`;
  }
  function projectEditor() {
    return `<form id="pm-form"><div class="acts">${projectButton('back','folder','Projects')}<small id="pm-status">${projectDirty?'Unsaved changes':project.id?'Saved':'New project'}</small></div>
      <section class="card"><h2>${ni('folder')} Project details</h2>
      ${pmField(project,'name','Project name *',true)}
      <div class="pm-grid">${pmField(project,'customer','Customer name')}${pmField(project,'phone','Phone',false,'tel',40)}</div>
      ${pmField(project,'location','Site address',false,'text',120)}${pmField(project,'date','Date',true,'date')}</section>
      ${project.rows.map(pmRow).join('')}
      <div class="acts">${projectButton('add','plus','Add window','data-type="Window"')}${projectButton('add','plus','Add door','data-type="Door"')}</div>
      <div class="pm-bar"><button type="submit" class="b">${ni('receipt')}Print / PDF</button><button class="b b-pri" type="submit" value="save">${ni('folder')}Save project</button></div></form>`;
  }
  function printProject() {
    const holder=document.createElement('div');
    holder.className='inv-print pm-print';
    holder.innerHTML=`<h3>${esc(site.company.name)} · Measurements · mm</h3><h1>${esc(project.name)}</h1>
      <p>${esc([project.customer,project.phone,project.location,project.date].filter(Boolean).join(' · '))}</p>
      ${project.rows.map((r,i)=>`<section>${r.photo?`<img src="${esc(r.photo)}" alt="">`:''}<h2>${i+1}. ${esc(r.type)} · ${esc(r.label)}</h2>
        ${r.iw || r.ih || r.ow || r.oh ? `<table><tr><th>Side</th><th>Width (mm)</th><th>Height (mm)</th></tr>
        ${r.iw || r.ih ? `<tr><td>Inside</td><td>${esc(r.iw)}</td><td>${esc(r.ih)}</td></tr>` : ''}
        ${r.ow || r.oh ? `<tr><td>Outside</td><td>${esc(r.ow)}</td><td>${esc(r.oh)}</td></tr>` : ''}</table>` : ''}<p>${esc(r.notes)}</p></section>`).join('')}`;
    document.body.append(holder);
    document.documentElement.classList.add('invoice-printing');
    try { window.print(); } finally { document.documentElement.classList.remove('invoice-printing'); holder.remove(); }
  }
  function pmChanged() {
    projectDirty=true;
    if (tab==='projects' && $('#state')) $('#state').textContent='Unsaved changes';
    if ($('#pm-status')) $('#pm-status').textContent='Unsaved changes';
  }
  document.addEventListener('change',async e=>{
    const f=e.target;
    if (!f.matches('#pm-form input[type=file]') || !f.files[0] || projectBusy) return;
    const row=project.rows[f.closest('[data-row]').dataset.row];
    projectBusy=true;
    try {
      const file=f.files[0];
      if (!file.type.startsWith('image/')) throw Error('Choose a photo.');
      const {blob}=await prepFile(file);
      if (!blob || blob.size>2200000) throw Error('Choose a smaller photo.');
      const reader=new FileReader();
      row.photo=await new Promise((resolve,reject)=>{
        reader.onload=()=>resolve(reader.result);
        reader.onerror=()=>reject(Error('Could not read photo.'));
        reader.readAsDataURL(blob);
      });
      pmChanged();
      if(tab==='projects') renderEditor();
    } catch(err){toast(err.message,'err');} finally {projectBusy=false;f.value='';}
  });
  async function projectAction(b) {
    if(projectBusy) return toast('Please wait…');
    const {act,id,type}=b.dataset;
    const i=Number(b.closest('[data-row]')?.dataset.row);
    if(act==='project-delete'){
      const item=projectList.find(p=>p.id===id);
      if(item) confirmDeletion({...item,kind:'projects',reference:item.name});
      return;
    }
    if(act==='project-new'){
      const now=new Date();
      project={name:'',customer:'',phone:'',location:'',date:new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10),rows:[opening(type||'Window')]};
    } else if(act==='project-edit'){
      try {
        const saved=await api(projectPath+'/'+id);
        if(!b.isConnected) return;
        project={...saved,id};
      }catch(err){return toast(err.message,'err');}
    } else if(act==='project-back'){
      if(projectDirty && !confirm('Discard unsaved changes?')) return;
      project=null;
      projectDirty=false;
    } else {
      if(act==='project-add'){
        if(project.rows.length>=100) return toast('Limit: 100 openings.','err');
        project.rows.push(opening(type));
      }
      if(act==='project-type') project.rows[i].type=type;
      if(act==='project-clear') project.rows[i].photo='';
      if(act==='project-remove'){
        if(!confirm('Remove opening '+(i+1)+' from this draft?')) return;
        project.rows.splice(i,1);
      }
      pmChanged();
    }
    renderEditor();
    if(act==='project-add') $('.pm-row:last-of-type').scrollIntoView({block:'start'});
    if(['project-new','project-edit','project-back'].includes(act)) scrollTo(0,0);
  }
  async function submitProject(e) {
    e.preventDefault();
    if(projectBusy) return toast('Please wait…');
    if(!project.name.trim()) return toast('Enter the project name.','err');
    if(e.submitter && e.submitter.value!=='save') return printProject();
    projectBusy=true;
    const form=e.target;
    form.inert=true;
    try {
      await api(projectPath+(project.id?'/'+project.id:''),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(project)});
      project=null;
      projectDirty=false;
      if(tab==='projects'){ renderEditor();scrollTo(0,0); }
      toast('Project saved.','ok');
    }catch(err){toast(err.message,'err');}finally{projectBusy=false;form.inert=false;}
  }

  const vProjects = () => project ? projectEditor() : `<div class="module-grid billing project-board">
    <section class="card invoice-start">
      <img src="/img/logo-light.png" alt="${esc(site.company.name)}">
      <h2>New project</h2><p>Private projects for window and door installations.</p>
      <button class="b b-acc" data-act="project-new">${ni('plus')}New project</button>
    </section>
    <section class="card"><h2>${ni('grid')}Measurements</h2>
      <div class="measure-types">${['Windows', 'Doors'].map((name,i) => `<button class="pm-type" data-act="project-new" data-type="${i ? 'Door' : 'Window'}"><img src="/img/tile-${i ? 'doors' : 'windows'}.jpg" alt=""><strong>${name}</strong></button>`).join('')}</div>
      <small class="muted">Choose a type to start a project in mm.</small>
    </section>
    <section class="card scan-archive"><h2>${ni('folder')}Project list</h2><label class="fld"><input id="project-search" type="search" placeholder="Search by project, customer or date" aria-label="Search projects"></label><div id="project-list">Loading…</div></section>
  </div>`;

  const browseField = (id, label, value, options) => `<label class="fld"><span class="lbl">${esc(label)}</span>${options
    ? `<select id="${id}">${options.map(([key, name]) => `<option value="${esc(key)}"${key === value ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select>`
    : `<input id="${id}" type="search" value="${esc(value)}"></label>`}${options ? '</label>' : ''}`;

  function vCustomers() {
    const record = editCustomer || {};
    const field = (key, label, type, max, required = false) => `<label class="fld"><span class="lbl">${label}</span><input name="${key}" type="${type}" maxlength="${max}" value="${esc(record[key])}"${required ? ' required' : ''}></label>`;
    return `<section class="card"><h2>${editCustomer?.id ? 'Edit customer' : 'New customer'}</h2><form id="customer-form" class="list">
      <div class="row">${field('name', 'Name', 'text', 100, true)}${field('phone', 'Phone', 'tel', 40)}${field('email', 'Email', 'email', 160)}${field('address', 'Address', 'text', 240)}</div>
      <div class="acts"><button class="b b-pri" type="submit">Save customer</button>${editCustomer ? '<button class="b" type="button" data-act="customer-cancel">Cancel</button>' : ''}</div>
    </form></section><section class="card"><h2>Customer directory</h2>
      ${browseField('customer-search', 'Search customers', '')}
      <div class="list">${(customers || []).map((c) => `<div class="q" data-match="${esc([c.name, c.phone, c.email, c.address].join(' ').toLowerCase())}"><div class="item-head"><strong class="grow">${esc(c.name)}</strong><button type="button" class="b b-sm" data-act="customer-edit" data-id="${esc(c.id)}">Edit</button></div><p>${esc([c.phone, c.email, c.address].filter(Boolean).join(' · '))}</p></div>`).join('') || `<p class="empty">${esc(customerError || (customers ? 'No customers saved yet.' : 'Loading…'))}</p>`}</div>
    </section>`;
  }

  async function loadCustomers() {
    try {
      customers = (await api('/api/admin/customers')).customers;
      customerError = '';
    } catch (error) { customerError = error.message; }
    if (tab === 'customers') renderEditor();
  }

  /* ---------- aluminium profile systems (models) ---------- */
  function vProducts() {
    if (editProd != null && site.products[editProd]) return vProductEdit(editProd);
    const C = site.productCats, L = site.products;
    const groups = C.map((c, ci) => ({ c, ci, items: L.map((x, i) => ({ x, i })).filter((o) => o.x.cat === c.id) }));
    const lost = L.map((x, i) => ({ x, i })).filter((o) => !C.some((c) => c.id === o.x.cat));
    const sw = (path, on, label) => `<label class="tgl" title="${label}"><input type="checkbox" data-path="${path}" ${on ? 'checked' : ''} aria-label="${label}"><i></i></label>`;
    const row = ({ x, i }, k, n) => `<div class="pp${x.visible === false ? ' off' : ''}">
        <button type="button" class="pp-main" data-act="edit-prod" data-i="${i}">${x.image ? `<img src="${esc(src(x.image))}" alt="">` : `<span class="noimg">${ni('images')}</span>`}<span><b>${esc(x.model || 'New product')}</b><small>${esc(x.name?.en || '')}${x.visible === false ? ' · <em>Hidden</em>' : ''}</small></span></button>
        <div class="pp-acts">${sw(`products.${i}.visible`, x.visible !== false, 'Show on website')}
          <button type="button" class="ib" data-act="edit-prod" data-i="${i}" aria-label="Edit">${ni('pen')}</button>
          <button type="button" class="ib" data-act="pmove" data-i="${i}" data-d="-1" ${k === 0 ? 'disabled' : ''} aria-label="Move up">${ni('up')}</button>
          <button type="button" class="ib" data-act="pmove" data-i="${i}" data-d="1" ${k === n - 1 ? 'disabled' : ''} aria-label="Move down">${ni('down')}</button>
          <button type="button" class="ib del" data-act="pdel" data-i="${i}" aria-label="Delete">${ni('trash')}</button></div>
      </div>`;
    const group = (g) => {
      const open = !pcClosed.has(g.c.id), ed = pcEdit === g.c.id;
      return `<div class="pc${open ? ' open' : ''}">
        <div class="pc-head">
          <button type="button" class="pc-tog" data-act="pc-toggle" data-id="${esc(g.c.id)}" aria-expanded="${open}">${ni('right')}<span><b>${esc(g.c.name?.en || 'New category')}</b><small>${g.items.length} product${g.items.length === 1 ? '' : 's'}</small></span></button>
          <div class="pp-acts">
            <button type="button" class="ib${ed ? ' on' : ''}" data-act="pc-edit" data-id="${esc(g.c.id)}" aria-label="Rename category">${ni('pen')}</button>
            <button type="button" class="ib" data-act="move" data-path="productCats" data-i="${g.ci}" data-d="-1" ${g.ci === 0 ? 'disabled' : ''} aria-label="Move up">${ni('up')}</button>
            <button type="button" class="ib" data-act="move" data-path="productCats" data-i="${g.ci}" data-d="1" ${g.ci === C.length - 1 ? 'disabled' : ''} aria-label="Move down">${ni('down')}</button>
            <button type="button" class="ib del" data-act="pc-del" data-i="${g.ci}" aria-label="Delete category">${ni('trash')}</button></div>
        </div>
        ${ed ? `<div class="pc-name">${pair(`productCats.${g.ci}.name`, 'Category name')}<button type="button" class="b b-sm b-pri" data-act="pc-edit" data-id="${esc(g.c.id)}">Done</button></div>` : ''}
        ${open ? `<div class="pc-body"><button type="button" class="pc-add" data-act="add-prod" data-cat="${esc(g.c.id)}">${ni('plus')}Add product</button>
          ${g.items.map((o, k) => row(o, k, g.items.length)).join('') || '<p class="empty">No products in this category yet.</p>'}</div>` : ''}
      </div>`;
    };
    return `<div class="card"><h2>Profile Systems</h2><p class="hint">Tap a category to open it. <b>+ Add product</b> adds a product to that category. ${ni('pen')} edits the name and photos, the switch shows or hides it on the website. Press <b>Save</b> at the top when you are done.</p>
      <div class="pcs">${groups.map(group).join('')}
        ${lost.length ? `<div class="pc open"><div class="pc-head"><span class="pc-tog"><span><b>Without a category</b><small>Open a product and choose its category</small></span></span></div><div class="pc-body">${lost.map((o, k) => row(o, k, lost.length)).join('')}</div></div>` : ''}</div>
      <div><button type="button" class="b b-sm" data-act="pc-add">${ni('plus')}Add category</button></div></div>
      <div class="card"><h2>Choose product pictures</h2><p class="hint">The four pictures customers tap in the quotation form (“Choose product”). Tap “Change photo” and pick a picture from your phone’s gallery or files. “Remove” brings the standard picture back. To add a product itself, use “+ Add product” above.</p>
        <div class="tile-pick">${[['doors', 'Doors', 'img/tile-doors.jpg'], ['windows', 'Windows', 'img/tile-windows.jpg'], ['sliding', 'Sliding systems', 'img/sliding-door.jpg'], ['glass', 'Glass', 'img/glass-stairs.jpg']].map(([k, l, d]) => { const v = val(`quoteTiles.${k}`); return fld(l + (v ? '' : ' (standard picture)'), `<div class="pick"><img src="${esc(src(v || d))}" alt=""><button type="button" class="b b-sm" data-act="pick" data-path="quoteTiles.${k}">Change photo</button>${v ? `<button type="button" class="b b-sm b-danger" data-act="clear" data-path="quoteTiles.${k}">Remove</button>` : ''}</div>`); }).join('')}</div></div>
`;
  }
  /* ---------- Products: the catalogue shown inside the Aluminium Systems pages ---------- */
  const productModelKey = (model) => String(model || '').normalize('NFD')
    .toLowerCase().replace(/[^a-z0-9]/g, '');

  function missingMuskitaProducts() {
    const existing = (site.aluSystems || []).flatMap((category) => category.products);
    const ids = new Set(existing.map((product) => product.id));
    const models = new Set(existing.map((product) => productModelKey(product.model)));
    return (defaults?.aluSystems || []).flatMap((category) => category.products
      .filter((product) => muskitaCatalogueIds.has(product.id)
        && !ids.has(product.id) && !models.has(productModelKey(product.model)))
      .map((product) => ({ category, product })));
  }

  function addMissingMuskitaProducts() {
    const missing = missingMuskitaProducts();
    if (!missing.length) return;
    for (const { category, product } of missing) {
      let target = site.aluSystems.find((item) => item.id === category.id);
      if (!target) {
        target = { ...clone(category), products: [] };
        site.aluSystems.push(target);
      }
      target.products.push({ ...clone(product), image: '' });
    }
    markDirty();
    renderEditor();
    toast(`Added ${missing.length} catalogue products to the draft. Press Save to apply.`, 'ok');
  }

  let editAlu = null, aluName = null;
  const aluOpen = new Set();
  /* ---------- Catalogue: Category (website menu) → Sub-category (family) → Product, all in one tree ---------- */
  const catOpen = new Set();
  let catView = 'tree', catQ = '';
  function catTree() {
    const S2 = site.systems || [], F = site.aluSystems || [];
    const q = norm(catQ).trim(), words = q.split(/\s+/).filter(Boolean);
    const hit = (...t) => !words.length || words.every((w) => norm(t.join(' ')).includes(w));
    const sw = (path, on, label) => `<label class="tgl" title="${label}"><input type="checkbox" data-path="${path}" ${on ? 'checked' : ''} aria-label="${label}"><i></i></label>`;
    const sysName = (slug) => { const x = S2.find((y) => y.slug === slug); return x ? (x.name && x.name.en) || slug : ''; };
    const prow = (x, ci, pi, here) => {
      const other = (x.sys || []).filter((k) => k !== here).map(sysName).filter(Boolean);
      return `<div class="ct-p${x.visible === false ? ' off' : ''}">
        <button type="button" class="ct-pm" data-act="alu-edit" data-c="${ci}" data-i="${pi}">${x.image ? `<img src="${esc(src(x.image))}" alt="" loading="lazy">` : '<span class="ct-noimg">No photo</span>'}<span><b>${esc(x.model || 'New product')}</b><small>${esc((x.name && x.name.en) || '')}</small>${other.length ? `<em class="ct-also">Also in: ${esc(other.join(', '))}</em>` : ''}</span></button>
        <div class="ct-acts">${sw(`aluSystems.${ci}.products.${pi}.visible`, x.visible !== false, 'Show on website')}<button type="button" class="ib" data-act="alu-edit" data-c="${ci}" data-i="${pi}" aria-label="Edit ${esc(x.model)}" title="Edit">${ni('pen')}</button><button type="button" class="ib del" data-act="cat-del" data-kind="prod" data-c="${ci}" data-i="${pi}" aria-label="Delete ${esc(x.model)}" title="Delete">${ni('trash')}</button></div>
      </div>`;
    };
    const famBlock = (here, list) => {
      // list: [{ f, ci, items: [[x, pi]] }]
      return list.map(({ f, ci, items }) => { const fn = esc((f.name && f.name.en) || 'Sub-category'); return `<div class="ct-f"><div class="ct-fh"><span>${ni('layers')}<b>${fn}</b><small>${items.length}</small></span>
          <span class="ct-acts"><button type="button" class="ib${aluName === f.id ? ' on' : ''}" data-act="alu-cname" data-id="${esc(f.id)}" aria-label="Rename ${fn}" title="Rename">${ni('pen')}</button><button type="button" class="ib del" data-act="cat-del" data-kind="fam" data-c="${ci}" aria-label="Delete ${fn}" title="Delete">${ni('trash')}</button></span></div>
          ${aluName === f.id ? `<div class="ct-ren">${pair(`aluSystems.${ci}.name`, 'Sub-category name')}${pair(`aluSystems.${ci}.intro`, 'Short text', true)}<button type="button" class="b b-sm b-pri" data-act="alu-cname" data-id="${esc(f.id)}">Done</button></div>` : ''}
          ${items.map(([x, pi]) => prow(x, ci, pi, here)).join('') || '<p class="ct-empty">No products yet.</p>'}
          <button type="button" class="ct-addp" data-act="cat-add" data-c="${ci}" data-slug="${esc(here || '')}">${ni('plus')}Add product to ${fn}</button></div>`; }).join('');
    };
    let total = 0;
    const blocks = S2.map((sy, si) => {
      const fams = F.map((f, ci) => ({ f, ci, items: (f.products || []).map((x, pi) => [x, pi]).filter(([x]) => (x.sys || []).includes(sy.slug) && hit(x.model, x.name && x.name.en, f.name && f.name.en, sy.name && sy.name.en)) })).filter((g) => g.items.length || (!words.length && (g.f.homes || []).includes(sy.slug)));
      const n = fams.reduce((a, g) => a + g.items.length, 0);
      if (words.length && !n && !hit(sy.name && sy.name.en)) return '';
      total += n;
      const open = catOpen.has(sy.slug) || (words.length && n);
      return `<section class="ct-c${open ? ' open' : ''}${sy.visible === false ? ' off' : ''}">
        <div class="ct-ch">
          <button type="button" class="ct-tog" data-act="cat-tog" data-slug="${esc(sy.slug)}" aria-expanded="${!!open}">${ni('right')}${sy.image ? `<img src="${esc(src(sy.image))}" alt="" loading="lazy">` : ''}<span><b>${esc((sy.name && sy.name.en) || sy.slug)}</b><small>${n} product${n === 1 ? '' : 's'} · ${fams.length} sub-categor${fams.length === 1 ? 'y' : 'ies'}${sy.visible === false ? ' · hidden' : ''}</small></span></button>
          <div class="ct-acts">${sw(`systems.${si}.visible`, sy.visible !== false, 'Show on website')}
            <button type="button" class="ib" data-act="edit-sys" data-i="${si}" aria-label="Edit category ${esc((sy.name && sy.name.en) || '')}" title="Edit category (photo, text)">${ni('pen')}</button><button type="button" class="ib del" data-act="cat-del" data-kind="cat" data-i="${si}" aria-label="Delete category ${esc((sy.name && sy.name.en) || '')}" title="Delete">${ni('trash')}</button>
            <button type="button" class="ib" data-act="move" data-path="systems" data-i="${si}" data-d="-1" ${si === 0 ? 'disabled' : ''} aria-label="Move up">${ni('up')}</button>
            <button type="button" class="ib" data-act="move" data-path="systems" data-i="${si}" data-d="1" ${si === S2.length - 1 ? 'disabled' : ''} aria-label="Move down">${ni('down')}</button></div>
        </div>
        ${open ? `<div class="ct-body">${famBlock(sy.slug, fams) || '<p class="empty">No products here yet.</p>'}
          <div class="ct-addrow"><button type="button" class="b b-sm" data-act="cat-fadd" data-slug="${esc(sy.slug)}">${ni('plus')}New sub-category here</button><label><span>or add a product to an existing sub-category:</span><select data-act-change="cat-add" data-slug="${esc(sy.slug)}"><option value="">Choose…</option>${F.map((f, ci) => `<option value="${ci}">${esc((f.name && f.name.en) || 'Sub-category')}</option>`).join('')}</select></label></div></div>` : ''}
      </section>`;
    }).join('');
    // products that are in no category yet (not on any website page)
    const loose = F.map((f, ci) => ({ f, ci, items: (f.products || []).map((x, pi) => [x, pi]).filter(([x]) => !(x.sys || []).some((k) => S2.some((y) => y.slug === k)) && hit(x.model, x.name && x.name.en, f.name && f.name.en)) })).filter((g) => g.items.length);
    const looseN = loose.reduce((a, g) => a + g.items.length, 0);
    // Profile Systems (aluminium profile models) keep their own list
    const P = (site.products || []).map((x, i) => [x, i]).filter(([x]) => hit(x.model, x.name && x.name.en, 'profile systems'));
    const profOpen = catOpen.has('__profiles') || (words.length && P.length);
    return `${looseN ? `<section class="ct-c open ct-warn"><div class="ct-ch"><span class="ct-tog"><span><b>Not in any category</b><small>${looseN} product${looseN === 1 ? '' : 's'} · not shown on the website until you tick a category in the product</small></span></span></div><div class="ct-body">${famBlock('', loose)}</div></section>` : ''}
      ${blocks || (words.length ? '' : '<p class="empty">No categories yet.</p>')}
      <section class="ct-c${profOpen ? ' open' : ''}">
        <div class="ct-ch"><button type="button" class="ct-tog" data-act="cat-tog" data-slug="__profiles" aria-expanded="${!!profOpen}">${ni('right')}<span><b>Profile Systems</b><small>${P.length} MUSKITA profile model${P.length === 1 ? '' : 's'} · own page on the website</small></span></button>
          <div class="ct-acts"><button type="button" class="b b-sm" data-act="add-prod">${ni('plus')}Profile</button></div></div>
        ${profOpen ? `<div class="ct-body"><div class="ct-f">${P.map(([x, i]) => `<div class="ct-p${x.visible === false ? ' off' : ''}"><button type="button" class="ct-pm" data-act="edit-prod" data-i="${i}">${x.image ? `<img src="${esc(src(x.image))}" alt="" loading="lazy">` : '<span class="ct-noimg">No photo</span>'}<span><b>${esc(x.model || 'New profile')}</b><small>${esc((x.name && x.name.en) || '')}</small></span></button><div class="ct-acts">${sw(`products.${i}.visible`, x.visible !== false, 'Show on website')}<button type="button" class="ib" data-act="edit-prod" data-i="${i}" aria-label="Edit" title="Edit">${ni('pen')}</button><button type="button" class="ib del" data-act="cat-del" data-kind="profile" data-i="${i}" aria-label="Delete ${esc(x.model || 'profile')}" title="Delete">${ni('trash')}</button></div></div>`).join('') || '<p class="empty">Nothing found.</p>'}</div></div>` : ''}
      </section>
      ${words.length && !total && !looseN && !P.length ? `<p class="empty">Nothing found for “${esc(catQ)}”.</p>` : ''}`;
  }
  function vCatalog() {
    if (editIdx != null && site.systems[editIdx]) return vSystemEdit(editIdx);
    if (editAlu && site.aluSystems?.[editAlu[0]]?.products?.[editAlu[1]]) return vAluEdit(editAlu[0], editAlu[1]);
    editAlu = null;
    if (editProd != null && site.products[editProd]) return vProductEdit(editProd);
    const nP = (site.aluSystems || []).reduce((a, f) => a + (f.products || []).length, 0);
    const tabs = `<div class="ct-tabs" role="tablist"><button type="button" role="tab" data-act="cat-view" data-v="tree" aria-selected="${catView === 'tree'}">Categories & products</button><button type="button" role="tab" data-act="cat-view" data-v="fams" aria-selected="${catView === 'fams'}">Sub-categories</button></div>`;
    if (catView === 'fams') return tabs + vAlu().replace('<h2>Products</h2>', '<h2>Sub-categories</h2>');
    return `${tabs}<div class="card"><div class="item-head"><h2 class="grow">Catalogue</h2><button type="button" class="b b-sm" data-act="cat-all">${catOpen.size ? 'Close all' : 'Open all'}</button><button type="button" class="b b-sm b-pri" data-act="add-sys">${ni('plus')}Category</button></div>
        <p class="hint"><b>Category</b> = a page in the website menu (Aluminium Windows, Doors…). <b>Sub-category</b> = the system family (Hinged, Sliding…). Tap a category to see its products. ${ni('pen')} edits (name, photo, text, technical data), the switch hides or shows. ${(site.systems || []).length} categories · ${(site.aluSystems || []).length} sub-categories · ${nP} products. Press <b>Save</b> when you are done.</p>
        <label class="ct-q">${ni('search')}<input id="cat-q" type="search" value="${esc(catQ)}" placeholder="Find a product, e.g. MU2600, fence, pallet" autocomplete="off" aria-label="Find in catalogue"></label>
        <div class="ct-tree" id="ct-tree">${catTree()}</div></div>`;
  }
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'cat-q') return;
    catQ = e.target.value;
    const t = document.getElementById('ct-tree'); if (t) t.innerHTML = catTree();
  });
  document.addEventListener('change', (e) => {
    const sel = e.target.closest && e.target.closest('[data-act-change="cat-add"]');
    if (!sel || sel.value === '') return;
    catAdd(+sel.value, sel.dataset.slug);
  });
  function catAdd(ci, slug) {
    const f = site.aluSystems[ci];
    if (!f) return;
    f.products.unshift({ id: 'p' + Date.now().toString(36), model: 'New product', name: T(), desc: T(), specs: [], sys: slug ? [slug] : [], visible: true, source: '' });
    aluOpen.add(f.id); if (slug) catOpen.add(slug);
    editAlu = [ci, 0]; markDirty(); renderEditor(); scrollTo(0, 0);
    toast('New product added. Fill in the name and photo, then press Save.', 'ok');
  }
  function vAlu() {
    if (editAlu && site.aluSystems?.[editAlu[0]]?.products?.[editAlu[1]]) return vAluEdit(editAlu[0], editAlu[1]);
    editAlu = null;
    const C = site.aluSystems || (site.aluSystems = []);
    const missing = missingMuskitaProducts();
    const sw = (path, on, label) => `<label class="tgl" title="${label}"><input type="checkbox" data-path="${path}" ${on ? 'checked' : ''} aria-label="${label}"><i></i></label>`;
    const row = (x, ci, pi, n) => `<div class="pp${x.visible === false ? ' off' : ''}">
        <button type="button" class="pp-main" data-act="alu-edit" data-c="${ci}" data-i="${pi}">${x.image ? `<img src="${esc(src(x.image))}" alt="">` : '<span class="noimg" style="width:52px;height:40px">No photo</span>'}<span><b>${esc(x.model || 'New product')}</b><small>${esc(x.name?.en || '')}${x.visible === false ? ' · <em>Hidden</em>' : ''}</small></span></button>
        <div class="pp-acts">${sw(`aluSystems.${ci}.products.${pi}.visible`, x.visible !== false, 'Show on website')}
          <button type="button" class="ib" data-act="alu-edit" data-c="${ci}" data-i="${pi}" aria-label="Edit">${ni('pen')}</button>
          <button type="button" class="ib del" data-act="alu-pdel" data-c="${ci}" data-i="${pi}" aria-label="Delete ${esc(x.model)}">${ni('trash')}</button>
          <button type="button" class="ib" data-act="move" data-path="aluSystems.${ci}.products" data-i="${pi}" data-d="-1" ${pi === 0 ? 'disabled' : ''} aria-label="Move up">${ni('up')}</button>
          <button type="button" class="ib" data-act="move" data-path="aluSystems.${ci}.products" data-i="${pi}" data-d="1" ${pi === n - 1 ? 'disabled' : ''} aria-label="Move down">${ni('down')}</button></div>
      </div>`;
    return `<div class="card"><h2>Products</h2><p class="hint">These products show inside your <b>Aluminium Systems</b> pages. Tap a category to open it. ${ni('trash')} deletes a product, ${ni('pen')} edits it (name, text, photo, where it shows), the switch hides or shows it. Press <b>Save</b> at the top when you are done.</p>
      ${missing.length ? `<div><button type="button" class="b b-sm" data-act="alu-import">${ni('plus')}Add ${missing.length} missing aluminium products</button></div>` : ''}
      <div class="pcs">${C.map((c, ci) => { const open = aluOpen.has(c.id), ed = aluName === c.id; return `<div class="pc${open ? ' open' : ''}">
        <div class="pc-head">
          <button type="button" class="pc-tog" data-act="alu-tog" data-id="${esc(c.id)}" aria-expanded="${open}">${ni('right')}<span><b>${esc(c.name?.en || 'New category')}</b><small>${c.products.length} product${c.products.length === 1 ? '' : 's'}</small></span></button>
          <div class="pp-acts">
            <button type="button" class="ib${ed ? ' on' : ''}" data-act="alu-cname" data-id="${esc(c.id)}" aria-label="Rename category">${ni('pen')}</button>
            <button type="button" class="ib del" data-act="alu-cdel" data-i="${ci}" aria-label="Delete category">${ni('trash')}</button>
            <button type="button" class="ib" data-act="move" data-path="aluSystems" data-i="${ci}" data-d="-1" ${ci === 0 ? 'disabled' : ''} aria-label="Move up">${ni('up')}</button>
            <button type="button" class="ib" data-act="move" data-path="aluSystems" data-i="${ci}" data-d="1" ${ci === C.length - 1 ? 'disabled' : ''} aria-label="Move down">${ni('down')}</button></div>
        </div>
        ${ed ? `<div class="pc-name">${pair(`aluSystems.${ci}.name`, 'Category name')}${pair(`aluSystems.${ci}.intro`, 'Short text', true)}<button type="button" class="b b-sm b-pri" data-act="alu-cname" data-id="${esc(c.id)}">Done</button></div>` : ''}
        ${open ? `<div class="pc-body"><button type="button" class="pc-add" data-act="alu-add" data-c="${ci}">${ni('plus')}Add product</button>
          ${c.products.map((x, pi) => row(x, ci, pi, c.products.length)).join('') || '<p class="empty">No products in this category yet.</p>'}</div>` : ''}
      </div>`; }).join('')}</div>
      <div><button type="button" class="b b-sm" data-act="alu-cadd">${ni('plus')}Add category</button></div></div>`;
  }
  function vAluEdit(ci, pi) {
    const x = site.aluSystems[ci].products[pi], p = `aluSystems.${ci}.products.${pi}`;
    const labels = site.aluSpecLabels || {};
    const hiddenSpecs = new Set(['height', 'size']);
    const lab = Object.entries(labels).filter(([key]) => !hiddenSpecs.has(key)).map(([k, v]) => [k, v[0]]).sort((a2, b2) => a2[1].localeCompare(b2[1]));
    return `<div class="crumb"><button type="button" class="b b-sm" data-act="alu-back">← All products</button><h2>${esc(x.model || 'New product')}</h2></div>
      <div class="card"><h2>Basics</h2>${check(`${p}.visible`, 'Show on website')}
        ${txt(`${p}.model`, 'Model, e.g. MU2075')}
        ${pair(`${p}.name`, 'Name (one line)')}
        ${pair(`${p}.desc`, 'Description', true)}
        ${imgPick(`${p}.image`, 'Product photo', true)}</div>
      <div class="card"><h2>Show in these Aluminium Systems</h2><p class="hint">Tick every system page this product should appear in.</p>
        ${(site.systems || []).map((sy) => `<label class="check"><input type="checkbox" data-act="alu-sys" data-slug="${esc(sy.slug)}" ${(x.sys || []).includes(sy.slug) ? 'checked' : ''}>${esc(sy.name?.en || sy.slug)}</label>`).join('')}</div>
      <div class="card"><h2>Technical data</h2><p class="hint">Copy only from the manufacturer. Delete a row with ${ni('trash')}.</p>
        <div class="list">${(x.specs || []).map((r, k) => hiddenSpecs.has(r[0]) ? '' : `<div class="item"><div class="row">${fld('Label', `<select data-path="${p}.specs.${k}.0">${lab.map(([v, l]) => `<option value="${esc(v)}" ${r[0] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`)}${txt(`${p}.specs.${k}.1`, 'Value', 'text', 'e.g. 200 kg')}</div><div><button type="button" class="b b-sm b-danger" data-act="del" data-path="${p}.specs" data-i="${k}" data-now="1">${ni('trash')} Delete row</button></div></div>`).join('')}</div>
        <div><button type="button" class="b b-sm" data-act="alu-spec-add">+ Add row</button></div></div>
      <div class="card"><h2>Delete</h2><div><button type="button" class="b b-danger" data-act="alu-pdel" data-c="${ci}" data-i="${pi}">Delete ${esc(x.model || 'product')}</button></div></div>`;
  }
  function vProductEdit(i) {
    const x = site.products[i], p = `products.${i}`;
    const hiddenSpecs = /^(height|size|ύψος|μέγεθος)$/iu;
    return `<div class="crumb"><button type="button" class="b b-sm" data-act="back-prod">← All products</button><h2>${esc(x.model || 'New product')}</h2></div>
      <div class="card"><h2>Basics</h2>${check(`${p}.visible`, 'Show on website')}
        <div class="row">${txt(`${p}.model`, 'Model, e.g. MU 2000')}${sel(`${p}.cat`, 'Category', site.productCats.map((c) => [c.id, c.name.en]))}</div>
        ${pair(`${p}.name`, 'Name, e.g. Sliding window system')}
        ${pair(`${p}.short`, 'Short description (card)', true)}
        ${pair(`${p}.desc`, 'Full description', true)}
        ${imgPick(`${p}.image`, 'Main photo')}
        <div class="fld"><span class="lbl">More photos (shown under the main photo)</span><div class="thumbs">${(x.gallery || []).map((g, j) => `<div class="thumb"><img src="${esc(src(g))}" alt=""><button type="button" class="x" data-act="del" data-path="${p}.gallery" data-i="${j}" data-now="1" aria-label="Remove">×</button></div>`).join('')}</div>
        <div><button type="button" class="b b-sm" data-act="pick-add" data-path="${p}.gallery">+ Add photo</button></div></div></div>
      <div class="card"><h2>Technical specifications</h2><p class="hint">Copy only from the manufacturer’s catalogue. Rows without a value are hidden.</p>
        <div class="list">${(x.specs || []).map((r, k) => hiddenSpecs.test(r.label?.en?.trim()) || hiddenSpecs.test(r.label?.el?.trim()) ? '' : `<div class="item">${itemHead(`${p}.specs`, k, x.specs.length, r.label?.en || 'Row ' + (k + 1))}${pair(`${p}.specs.${k}.label`, 'Label')}${txt(`${p}.specs.${k}.value`, 'Value', 'text', 'e.g. 200 kg')}</div>`).join('') || '<p class="empty">No specifications yet. The page says “Technical details on request”.</p>'}</div>
        ${addBtn(`${p}.specs`, 'pspec', 'Add row')}</div>
      <div class="card"><h2>Colours and applications</h2>${pair(`${p}.colours`, 'Colours & finishes', true)}
        <div class="list">${(x.applications || []).map((a, k) => `<div class="item">${itemHead(`${p}.applications`, k, x.applications.length, a.en || 'Application')}${pair(`${p}.applications.${k}`, 'Text')}</div>`).join('')}</div>${addBtn(`${p}.applications`, 'app', 'Add application')}</div>
      <div class="card"><h2>Delete</h2><div><button type="button" class="b b-danger" data-act="del-prod" data-i="${i}">Delete ${esc(x.model || 'product')}</button></div></div>`;
  }
  function vSystems() {
    if (editIdx != null && site.systems[editIdx]) return vSystemEdit(editIdx);
    const L = site.systems;
    return `<div class="card"><h2>Systems (categories)</h2><p class="hint">Turn a system off to hide it. Use the arrows to change the order.</p>
      <div class="list">${L.map((s, i) => `<div class="sys-row${s.visible === false ? ' off' : ''}">
        <input type="checkbox" data-path="systems.${i}.visible" ${s.visible !== false ? 'checked' : ''} aria-label="Show on website" style="width:18px;height:18px;accent-color:#0e1b2e">
        <img src="${esc(src(s.image))}" alt="">
        <div style="min-width:0"><div class="nm">${String(i + 1).padStart(2, '0')} · ${esc(s.name?.en || s.slug)}</div><div class="sub">${s.visible === false ? 'Hidden' : 'Shown'} · /#${esc(s.slug)}</div></div>
        <div class="acts"><button type="button" class="b b-sm b-icon" data-act="move" data-path="systems" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button type="button" class="b b-sm b-icon" data-act="move" data-path="systems" data-i="${i}" data-d="1" ${i === L.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button><button type="button" class="b b-sm b-pri" data-act="edit-sys" data-i="${i}">Edit</button></div>
      </div>`).join('')}</div>
      <div><button type="button" class="b b-sm" data-act="add-sys">+ Add system</button></div></div>`;
  }
  function vSystemEdit(i) {
    const s = site.systems[i], p = `systems.${i}`;
    const list = (key, tpl, label, render) => `<div class="list">${(s[key] || []).map((x, j) => `<div class="item">${itemHead(`${p}.${key}`, j, s[key].length, label + ' ' + (j + 1))}${render(`${p}.${key}.${j}`, x)}</div>`).join('') || '<p class="empty">None yet</p>'}</div>${addBtn(`${p}.${key}`, tpl, 'Add ' + label.toLowerCase())}`;
    return `<div class="crumb"><button type="button" class="b b-sm" data-act="back-sys">← All systems</button><h2>${esc(s.name?.en || s.slug)}</h2></div>
      <div class="card"><h2>Basics</h2>
        ${check(`${p}.visible`, 'Show on website')}
        ${pair(`${p}.name`, 'Name')}
        <div class="row">${sel(`${p}.icon`, 'Card icon', ICONS.map((x) => [x, x]))}</div>
        ${pair(`${p}.short`, 'Short description (one line)')}
        ${pair(`${p}.overview`, 'Overview', true)}
        ${txt(`${p}.slug`, 'Web address', 'text', '', 'Letters, numbers and dashes. The page opens at /#' + s.slug)}</div>
      <div class="card"><h2>Photos</h2>${imgPick(`${p}.image`, 'Main photo')}
        <div class="fld"><span class="lbl">Gallery</span><div class="thumbs">${(s.gallery || []).map((g, j) => `<div class="thumb"><img src="${esc(src(g))}" alt=""><button type="button" class="x" data-act="del" data-path="${p}.gallery" data-i="${j}" data-now="1" aria-label="Remove">×</button></div>`).join('')}</div>
        <div><button type="button" class="b b-sm" data-act="pick-add" data-path="${p}.gallery">+ Add photo</button></div></div></div>
      <div class="card"><h2>Key features</h2>${list('features', 'feature', 'Feature', (q) => `<div class="row">${sel(q + '.icon', 'Icon', ICONS.map((x) => [x, x]))}</div>${pair(q + '.title', 'Text')}`)}</div>
      <div class="card"><h2>Technical specifications</h2><p class="hint">Rows without a value are hidden on the website, and the whole table is hidden until one row has a value. Only enter values you have checked.</p>
        ${list('specs', 'spec', 'Row', (q) => `${pair(q + '.label', 'Label')}${txt(q + '.value', 'Value (same in both languages)', 'text', 'e.g. 3000 mm')}`)}</div>
      <div class="card"><h2>Configurator</h2>
        <div class="row">${sel(`${p}.kind`, 'Drawing type', KINDS)}${fld('Panel options (comma separated)', `<input type="text" data-path="${p}.configs" data-numlist value="${esc((s.configs || []).join(', '))}" placeholder="2, 3, 4">`)}</div>
        ${check(`${p}.motor`, 'Motorized (shows a motor box and tag)')}</div>
      <div class="card"><h2>Applications</h2>${list('applications', 'app', 'Application', (q) => pair(q, 'Text'))}</div>
      <div class="card"><h2>Brochure (PDF)</h2>
        ${s.brochure ? `<div class="pick"><a class="b b-sm" href="${esc(src(s.brochure))}" target="_blank" rel="noopener">Open current PDF</a><button type="button" class="b b-sm b-danger" data-act="clear" data-path="${p}.brochure">Remove from page</button></div>` : '<p class="hint" style="margin:0">No brochure. The download button is hidden until you add one.</p>'}
        <div><button type="button" class="b b-sm" data-act="upload-pdf" data-path="${p}.brochure">Upload PDF</button></div></div>
      <div class="card"><h2>Delete system</h2><div><button type="button" class="b b-danger" data-act="del-sys" data-i="${i}">Delete ${esc(s.name?.en || 'system')}</button></div></div>`;
  }
  function vContent() {
    const v = site.values || [], st = site.stats || [], ts = site.testimonials || [];
    return `<div class="card"><h2>About: key points</h2><p class="hint">The short points with gold icons next to the About text.</p>
        <div class="list">${v.map((x, i) => `<div class="item">${itemHead('values', i, v.length, x.title?.en || 'Item ' + (i + 1))}<div class="row">${sel(`values.${i}.icon`, 'Icon', ICONS.map((k) => [k, k]))}</div>${pair(`values.${i}.title`, 'Title')}${pair(`values.${i}.body`, 'Text', true)}</div>`).join('')}</div>${addBtn('values', 'value', 'Add item')}</div>
      <div class="card"><h2>Numbers (optional)</h2><p class="hint">Shown under the About text and counted up when they scroll into view, e.g. “15+” Years of experience. Use real numbers only. Hidden when empty.</p>
        <div class="list">${st.map((x, i) => `<div class="item">${itemHead('stats', i, st.length, x.value || 'Number ' + (i + 1))}<div class="row">${txt(`stats.${i}.value`, 'Number', 'text', '15+')}${sel(`stats.${i}.icon`, 'Icon', [['', 'none'], ...ICONS.map((k) => [k, k])])}</div>${pair(`stats.${i}.label`, 'Label')}</div>`).join('') || '<p class="empty">No numbers. The section is hidden.</p>'}</div>${addBtn('stats', 'stat', 'Add number')}</div>`;
  }
  const fmtD = (ts) => new Date(ts).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  const qCust = (q) => q.customer || { name: q.name, email: q.email, phone: q.phone, location: q.area, message: q.message };
  /* ---------- price list: the default unit price of each product, used when it is added to a quotation ---------- */
  function catalogue() {
    const out = [];
    (site.aluSystems || []).forEach((s) => { const L = (s.products || []).filter((p) => p && p.id); if (L.length) out.push({ group: (s.name && s.name.en) || 'Aluminium systems', items: L.map((p) => ({ id: p.id, label: [p.model, p.name && p.name.en].filter(Boolean).join(' – ') })) }); });
    const P = (site.products || []).filter((p) => p && p.id);
    if (P.length) out.push({ group: 'Profile systems', items: P.map((p) => ({ id: p.id, label: [p.model, p.name && p.name.en].filter(Boolean).join(' – ') })) });
    return out;
  }
  function vPrices() {
    const C = catalogue(), cur = (site.quoteSettings || {}).currency || '€';
    return `<div class="card"><h2>Price list</h2><p class="hint">Type your normal price for each product (per piece or per m², as you work). When you add the product to a quotation, this price is filled in; you can still change it on each quotation. Empty = you type the price yourself. Press Save.</p></div>
      ${C.map((g) => `<div class="card"><h2>${esc(g.group)}</h2><div class="pl-list">${g.items.map((x) => `<label class="pl-row"><span>${esc(x.label)}</span><span class="pl-in"><em>${esc(cur)}</em><input type="number" min="0" step="0.01" inputmode="decimal" data-path="priceList.${esc(x.id)}" value="${esc((site.priceList || {})[x.id] ?? '')}" placeholder="–"></span></label>`).join('')}</div></div>`).join('') || '<div class="card"><p class="empty">No products yet.</p></div>'}`;
  }
  function vInbox() {
    if (!quotes) { loadQuotes(); return '<div class="card"><p class="muted">Loading…</p></div>'; }
    const mailNote = (q) => !q.email ? '' : q.email === 'sent' ? '<span class="tag" style="background:#e2f3e8;color:#1f7a4a">emailed</span>' : q.email === 'not-configured' ? '<span class="tag">email not set up</span>' : `<span class="tag" style="background:#fbe9e7;color:#b3261e">email ${esc(q.email)}</span>`;
    return `<div class="card nq-card"><h2>New quotation</h2><p class="hint">For a customer who called, wrote on WhatsApp or came to the shop. Fill in who it is for, then add products from your price list.</p>
        <form class="nq" id="nq-form"><div class="row"><div class="fld"><label>Customer name</label><input name="name" required maxlength="120" placeholder="Name"></div><div class="fld"><label>Phone</label><input name="phone" type="tel" maxlength="40" placeholder="+357 …"></div></div>
          <div class="row"><div class="fld"><label>Email (optional)</label><input name="email" type="email" maxlength="160"></div><div class="fld"><label>Location (optional)</label><input name="location" maxlength="120" placeholder="e.g. Limassol"></div></div>
          <button type="submit" class="b b-pri">Create quotation</button></form></div>
      <div class="card"><div class="item-head"><h2 class="grow">Quotation requests (${quotes.length})</h2><button type="button" class="b b-sm" data-act="reload-q">Refresh</button></div>
      <p class="hint">Requests from the quotation form. Open “Create quotation” to prepare a priced quotation and save it as PDF. Requests are kept for about a year.</p>
      <div class="row">${browseField('quote-search', 'Search requests', quoteSearch)}${browseField('quote-filter', 'Quotation', quoteFilter, [['', 'All requests'], ['request', 'No saved quotation'], ['saved', 'Saved quotation']])}</div><div class="list">${quotes.map((q) => { const c = qCust(q); const items = q.items || []; const match = [c.name, c.phone, c.email, q.ref].join(' ').toLowerCase(); return `<div class="q" data-match="${esc(match)}" data-kind="${q.doc ? 'saved' : 'request'}"><div class="q-top"><b>${esc(c.name)}</b>${q.kind === 'order' ? '<span class="tag" style="background:#2fbf71;color:#06210f">ORDER</span>' : q.kind ? '<span class="tag">Wants to know</span>' : ''}${q.source === 'chat' ? '<span class="tag" style="background:#e8dcb5;color:#3a2f0b">AI chat</span>' : ''}${q.ref ? `<span class="tag mono">${esc(q.ref)}</span>` : ''}${mailNote(q)}<time>${esc(fmtD(q.ts))}</time></div>
        <dl><dt>Phone</dt><dd>${esc(c.phone)}</dd>${c.email ? `<dt>Email</dt><dd>${esc(c.email)}</dd>` : ''}${c.company ? `<dt>Company</dt><dd>${esc(c.company)}</dd>` : ''}${c.location ? `<dt>Location</dt><dd>${esc(c.location)}</dd>` : ''}${c.type ? `<dt>Project</dt><dd>${esc(c.type)}</dd>` : ''}${c.message ? `<dt>Message</dt><dd>${esc(c.message)}</dd>` : ''}${q.system ? `<dt>System</dt><dd>${esc(q.system)}</dd>` : ''}</dl>
        ${items.length ? `<table class="qtab"><thead><tr><th>#</th><th>Product</th><th>W × H (mm)</th><th>Qty</th><th>Details</th></tr></thead><tbody>${items.map((it, k) => `<tr><td>${k + 1}</td><td><b>${esc(it.model || '—')}</b><br><small>${esc(it.catName)}</small></td><td>${it.measure ? '<span class="tag warn">Measure on site</span>' : `${it.width} × ${it.height}`}</td><td>${it.qty}</td><td><small>${esc([it.colour, it.glass, it.glassThk, it.opening].filter(Boolean).join(' · '))}${it.specs ? '<br>' + esc(it.specs) : ''}${it.notes ? '<br>' + esc(it.notes) : ''}</small>${(it.files || []).map((f) => `<br><a href="/api/admin/file/${esc(f.id)}" target="_blank" rel="noopener">📎 ${esc(f.name)}</a>`).join('')}</td></tr>`).join('')}</tbody></table>` : ''}
        ${q.doc ? `<p class="q-quoted">Quotation saved · <b>${esc((q.doc.currency || '€') + ' ' + qdFmt(q.doc.total || 0))}</b> · ${esc(fmtD(q.doc.savedAt))}</p>` : ''}
        <div class="acts">${items.length || q.source === 'admin' ? `<button type="button" class="b b-sm b-pri" data-act="q-doc" data-key="${esc(q.key)}">${q.doc ? 'Open quotation' : 'Create quotation (PDF)'}</button>` : ''}<a class="b b-sm" href="tel:${esc(c.phone)}">Call</a><a class="b b-sm" href="https://wa.me/${esc(waNum(c.phone))}" target="_blank" rel="noopener">WhatsApp</a>${c.email ? `<a class="b b-sm" href="mailto:${esc(c.email)}?subject=${encodeURIComponent('Quotation ' + (q.ref || ''))}">Email</a>` : ''}<button type="button" class="b b-sm b-danger" data-act="q-del" data-key="${esc(q.key)}">Delete</button></div></div>`; }).join('') || '<p class="empty">No requests yet.</p>'}</div></div>`;
  }

  function vQuoteSettings() {
    return `<div class="card"><h2>Quotation document defaults</h2><p class="hint">Filled into every new quotation. Leave empty what you have not decided; you can still type it on each quotation.</p>
        <div class="row">${txt('quoteSettings.currency', 'Currency symbol', 'text', '€')}${txt('quoteSettings.vat', 'VAT rate %', 'text', 'e.g. 19')}${txt('quoteSettings.validity', 'Valid for', 'text', 'e.g. 30 days')}</div>
        ${area('quoteSettings.payment', 'Payment terms')}${area('quoteSettings.delivery', 'Delivery / installation')}${area('quoteSettings.terms', 'Terms and conditions')}</div>`;
  }
  // printable quotation (Save as PDF from the browser's print dialog)
  function quoteDoc(q) {
    const c = qCust(q), st = site.quoteSettings || {}, co = site.company, cur = st.currency || '€';
    const addr = (co.address && (co.address.en || co.address.el)) || '';
    const today = new Date().toISOString().slice(0, 10), d = q.doc;
    const lines = (t) => esc(t).split('\n');
    const row = (k, desc, size, qty, price, added) => `<tr data-row${added ? ' class="qd-added"' : ''}><td>${k + 1}</td><td><div contenteditable="true" class="qd-ed"${added ? ' data-ph="Description"' : ''}>${desc}</div></td><td class="num qd-size"${added ? ' contenteditable="true"' : ''}>${esc(size)}</td><td class="num"><input class="qd-qty" type="number" min="0" step="1" value="${esc(qty)}"></td><td class="num"><input class="qd-price" type="number" min="0" step="0.01" placeholder="0.00" value="${esc(price)}"></td><td class="num qd-line">–</td></tr>`;
    if (d) {
      const rowsD = (d.rows || []).map((r, k) => { const l = r.desc ? lines(r.desc) : []; return row(k, l.length ? `<b>${l[0]}</b>${l.length > 1 ? `<br><small>${l.slice(1).join('<br>')}</small>` : ''}` : '', r.size || '', r.qty, r.price, k >= (q.items || []).length); }).join('');
      return qdShell(q, c, co, addr, cur, rowsD, d.no || q.ref || '', d.date || today, d.validity || '', d.vat, d.payment, d.delivery, d.terms, d.sign);
    }
    const rows = (q.items || []).map((it, k) => `<tr data-row><td>${k + 1}</td><td><div contenteditable="true" class="qd-ed"><b>${esc(it.model || it.catName)}</b> · ${esc(it.catName)}<br><small>${esc([it.colour, it.glass, it.glassThk, it.opening, it.specs].filter(Boolean).join(' · '))}</small></div></td><td class="num qd-size">${it.measure ? 'To measure' : `${it.width} × ${it.height}`}</td><td class="num"><input class="qd-qty" type="number" min="0" step="1" value="${it.qty}"></td><td class="num"><input class="qd-price" type="number" min="0" step="0.01" placeholder="0.00"></td><td class="num qd-line">–</td></tr>`).join('');
    return qdShell(q, c, co, addr, cur, rows, q.ref || '', today, st.validity || '', st.vat || '', st.payment, st.delivery, st.terms, '');
  }
  function qdShell(q, c, co, addr, cur, rows, no, date, validity, vat, payment, delivery, terms, sign) {
    return `<div class="qd-tools no-print"><b>Quotation ${esc(q.ref || '')}</b><span class="qd-state" id="qd-state">${q.doc ? 'Saved ' + esc(fmtD(q.doc.savedAt)) : 'Not saved yet'}</span><span class="sp"></span><select class="qd-pick" id="qd-pick" aria-label="Add a product"><option value="">+ Add product…</option>${catalogue().map((g) => `<optgroup label="${esc(g.group)}">${g.items.map((x) => `<option value="${esc(x.id)}">${esc(x.label)}${(site.priceList || {})[x.id] !== undefined && (site.priceList || {})[x.id] !== '' ? ' · ' + esc(((site.quoteSettings || {}).currency || '€') + ' ' + (site.priceList || {})[x.id]) : ''}</option>`).join('')}</optgroup>`).join('')}</select><button type="button" class="b b-sm" data-act="qd-row">+ Add line</button><button type="button" class="b b-sm b-acc" data-act="qd-save" data-key="${esc(q.key)}">Save</button><button type="button" class="b b-sm b-wa" data-act="qd-wa" data-key="${esc(q.key)}">WhatsApp</button><button type="button" class="b b-sm b-pri" data-act="qd-print" data-key="${esc(q.key)}">PDF / Print</button><button type="button" class="b b-sm" data-act="qd-close" data-key="${esc(q.key)}">Close</button></div>
      <article class="qdoc" id="qdoc" data-key="${esc(q.key)}">
        <header class="qd-head"><img src="/img/logo-dark.png" alt="${esc(co.name)}"><div class="qd-co"><b>${esc(co.name)}</b>${addr ? `<span>${esc(addr)}</span>` : ''}${co.phone ? `<span>${esc(co.phone)}</span>` : ''}${co.email ? `<span>${esc(co.email)}</span>` : ''}</div></header>
        <h1>QUOTATION</h1>
        <div class="qd-meta"><div><small>Quotation no.</small><input id="qd-no" value="${esc(no)}"></div><div><small>Date</small><input id="qd-date" type="date" value="${esc(date)}"></div><div><small>Valid for</small><input id="qd-valid" value="${esc(validity)}" placeholder="e.g. 30 days"></div></div>
        <div class="qd-to"><small>Prepared for</small><b>${esc(c.name)}</b>${c.company ? `<span>${esc(c.company)}</span>` : ''}${c.location ? `<span>${esc(c.location)}</span>` : ''}<span>${esc(c.phone || '')}${c.email ? ' · ' + esc(c.email) : ''}</span></div>
        <div class="qd-tabw"><table class="qd-tab"><thead><tr><th>#</th><th>Description</th><th class="num">Size (mm)</th><th class="num">Qty</th><th class="num">Unit price (${esc(cur)})</th><th class="num">Total (${esc(cur)})</th></tr></thead><tbody id="qd-rows">${rows}</tbody></table></div>
        <div class="qd-sum"><div><span>Subtotal</span><b id="qd-sub">–</b></div><div><span>VAT <input id="qd-vat" type="number" min="0" step="0.1" value="${esc(vat == null ? '' : vat)}" placeholder="–">%</span><b id="qd-vatv">–</b></div><div class="qd-total"><span>Total (${esc(cur)})</span><b id="qd-tot">–</b></div></div>
        <section class="qd-terms">${[['payment', 'Payment terms', payment], ['delivery', 'Delivery / installation', delivery], ['terms', 'Terms and conditions', terms]].map(([k, h, v]) => `<div><h3>${h}</h3><div class="qd-ed" contenteditable="true" data-term="${k}" data-ph="Tap to write (optional). Left empty, it is not printed.">${esc(v || '')}</div></div>`).join('')}</section>
        <footer class="qd-foot"><div><small>For ${esc(co.name)}</small><div class="qd-sign" contenteditable="true">${esc(sign || '')}</div></div><span>${esc([co.name, co.phone, co.email].filter(Boolean).join(' · '))}</span></footer>
      </article>`;
  }
  const qdFmt = (n) => (+n || 0).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  let qdIsDirty = false;
  function qdDirty(v) { qdIsDirty = v; const s = $('#qd-state'); if (s && v) { s.textContent = 'Unsaved changes'; s.classList.add('dirty'); } }
  // reads what is typed in the open quotation
  function qdRead() {
    const cur = (site.quoteSettings || {}).currency || '€';
    const rows = $$('#qd-rows [data-row]').map((tr) => ({ desc: (tr.querySelector('.qd-ed') || {}).innerText.replace(/\n{2,}/g, '\n').trim(), size: ((tr.querySelector('.qd-size') || {}).innerText || '').trim(), qty: (tr.querySelector('.qd-qty') || {}).value, price: (tr.querySelector('.qd-price') || {}).value })).filter((r) => r.desc || r.price !== '');
    const sub = rows.reduce((a, r) => a + (+r.qty || 0) * (+r.price || 0), 0), vat = ($('#qd-vat') || {}).value || '';
    const term = (k) => ((document.querySelector(`[data-term="${k}"]`) || {}).innerText || '').trim();
    return { no: $('#qd-no').value, date: $('#qd-date').value, validity: $('#qd-valid').value, vat, currency: cur, rows, payment: term('payment'), delivery: term('delivery'), terms: term('terms'), sign: (($('.qd-sign') || {}).innerText || '').trim(), subtotal: sub, total: sub + (vat === '' ? 0 : sub * (+vat / 100)) };
  }
  async function qdSave(key, quiet) {
    const q = (quotes || []).find((x) => x.key === key);
    if (!q || !$('#qdoc')) return false;
    try {
      const j = await api('/api/admin/quotes/' + encodeURIComponent(key) + '/doc', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ doc: qdRead() }) });
      q.doc = j.doc;
      qdIsDirty = false;
      const s = $('#qd-state'); if (s) { s.textContent = 'Saved ' + fmtD(j.doc.savedAt); s.classList.remove('dirty'); }
      if (!quiet) toast('Quotation saved.', 'ok');
      return true;
    } catch (e) { toast('Quotation not saved: ' + e.message, 'err'); return false; }
  }
  // short WhatsApp text; the details are in the PDF sent in the same chat
  function qdMessage(q) {
    const c = qCust(q), co = site.company;
    return [`Hello ${c.name || ''},`, 'Here is your quotation PDF.', '', [co.name, co.phone].filter(Boolean).join(' · ')].join('\n');
  }
  function qdCalc() {
    const cur = (site.quoteSettings || {}).currency || '€', f = (n) => n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    let sub = 0, any = false;
    $$('#qd-rows [data-row]').forEach((tr) => {
      const q = +(tr.querySelector('.qd-qty') || {}).value || 0, pr = (tr.querySelector('.qd-price') || {}).value;
      const line = q * (+pr || 0);
      if (pr !== '' && pr != null) any = true;
      sub += line;
      tr.querySelector('.qd-line').textContent = pr === '' ? '–' : f(line);
    });
    const vr = $('#qd-vat') ? $('#qd-vat').value : '', vat = vr === '' ? 0 : sub * (+vr / 100);
    $('#qd-sub').textContent = any ? cur + ' ' + f(sub) : '–';
    $('#qd-vatv').textContent = any && vr !== '' ? cur + ' ' + f(vat) : '–';
    $('#qd-tot').textContent = any ? cur + ' ' + f(sub + vat) : '–';
  }

  function usedPaths() { return JSON.stringify(site); }
  function vMedia() {
    const used = usedPaths();
    const all = [...media, ...builtin];
    return `<div class="card"><div class="item-head"><h2 class="grow">Images & files</h2><button type="button" class="b b-sm b-pri" data-act="upload">${ni('upload')}Upload images</button></div>
      <p class="hint">Photos are resized automatically before upload. Uploaded files can be deleted when no page uses them.</p>
      ${browseField('media-search', 'Search files', mediaSearch)}<div class="media">${all.map((m) => `<div data-match="${esc((m.name || m.path).toLowerCase())}">${mediaTile(m, used.includes(m.path))}</div>`).join('')}</div></div>`;
  }
  function mediaTile(m, inUse, selectable) {
    const pdf = /\.pdf$/.test(m.path), vid = /\.(mp4|webm)$/.test(m.path);
    const pic = pdf ? '<div class="pdf">PDF</div>' : vid ? `<video class="pdf" src="${esc(src(m.path))}" muted preload="metadata"></video>` : `<img src="${esc(src(m.path))}" alt="" loading="lazy">`;
    return `<div class="m">${selectable ? `<button type="button" class="sel" data-act="choose" data-v="${esc(m.path)}" aria-label="Choose ${esc(m.name || m.path)}">${pic}</button>` : pic}
      <div class="meta"><span title="${esc(m.name || m.path)}">${esc(m.name || m.path)}</span>${m.builtin ? '<em class="tag">built-in</em>' : inUse ? '<em class="tag">in use</em>' : selectable ? '' : `<button type="button" class="b b-sm b-danger" data-act="del-media" data-v="${esc(m.path)}">Delete</button>`}</div></div>`;
  }
  function vAccount() {
    return `<div class="card"><h2>Change password</h2>
      <form id="pw-form" class="list" style="max-width:420px">
        ${fld('Current password', '<input type="password" id="pw-cur" autocomplete="current-password" required>')}
        ${fld('New password (at least 8 characters)', '<input type="password" id="pw-new" autocomplete="new-password" minlength="8" required>')}
        ${fld('Repeat new password', '<input type="password" id="pw-rep" autocomplete="new-password" minlength="8" required>')}
        <div><button type="submit" class="b b-pri">Change password</button></div>
      </form></div>
      <div class="card"><h2>Notifications</h2><p>Email delivery is configured through the Worker. Delivery status is shown on each quote request.</p></div>`;
  }

  /* ---------- shell ---------- */
  function showLogin() {
    $('#app').hidden = true;
    $('#login').hidden = false;
    setTimeout(() => $('#pw').focus(), 30);
  }
  function shell() {
    $('#login').hidden = true;
    const app = $('#app');
    app.hidden = false;
    app.innerHTML = `<aside class="side" id="side" aria-label="Admin menu">
        <div class="side-top"><span>Menu</span><button type="button" class="side-x" data-act="side-close" aria-label="Close menu">${ni('x')}</button></div>
        <div class="side-brand"><img src="/img/icon-dark.png" alt=""><div><b>${esc((site.company && site.company.name) || 'Alu MRK TriEdge Ltd')}</b><small>Admin Panel</small></div></div>
        <nav class="side-nav" id="side-nav" aria-label="Sections"></nav>
        <div class="side-foot"><a href="/" target="_blank" rel="noopener">${ni('ext')}<span>View website</span></a><button type="button" class="out" data-act="logout">${ni('out')}<span>Logout</span></button></div>
      </aside>
      <div class="scrim" id="scrim" data-act="side-close"></div>
      <div class="shell">
        <header class="top"><div class="top-in">
          <button type="button" class="b b-icon side-btn" data-act="side-open" aria-label="Open menu" aria-controls="side" aria-expanded="false">${ni('menu')}</button>
          <div class="top-t"><h1 id="page-title">${esc(NAV_NAME[tab] || '')}</h1><span class="state" id="state">All changes saved</span></div>
          <span class="sp"></span>
          <button type="button" class="srch-open" data-act="srch-open" aria-label="Search the admin panel" title="Search (Ctrl+K)">${ni('search')}<span>Search everything…</span><kbd>Ctrl K</kbd></button>
          <a class="b b-sm hide-m" href="/" target="_blank" rel="noopener">${ni('ext')}View site</a>
          <button type="button" class="b b-sm prev-toggle" data-act="prev-toggle">${ni('eye')}<span>Preview</span></button>
          <button type="button" class="b b-acc" data-act="save" id="save">${ni('publish')}Publish changes</button>
        </div></header>
        <div class="main" id="main"><div class="editor" id="editor"></div>
          <aside class="preview" id="preview" aria-label="Preview"><div class="preview-bar"><span>Live preview</span><span class="sp"></span><div class="pv-mode" role="group" aria-label="Preview size"><button type="button" data-act="pv-mode" data-m="desk" aria-pressed="${pvMode === 'desk'}">Desktop</button><button type="button" data-act="pv-mode" data-m="mob" aria-pressed="${pvMode === 'mob'}">Mobile</button></div><button type="button" class="b b-sm prev-toggle" data-act="prev-toggle">Close</button></div><div class="pv-wrap" id="pv-wrap"><iframe id="pv" src="/?preview=1" title="Website preview"></iframe></div></aside></div>
      </div>`;
    fitPreview();
    renderTabs();
    renderEditor();
    pgIn();
  }
  function fitPreview() {
    const w = $('#pv-wrap'), f = $('#pv');
    if (!w || !f) return;
    w.classList.toggle('mob', pvMode === 'mob');
    $$('.pv-mode button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === pvMode)));
    if (pvMode === 'mob') { f.style.width = f.style.height = f.style.transform = ''; return; }
    const W = 1280, k = Math.min(1, w.clientWidth / W);
    f.style.width = W + 'px';
    f.style.height = w.clientHeight / k + 'px';
    f.style.transform = 'scale(' + k + ')';
  }
  addEventListener('resize', () => requestAnimationFrame(fitPreview));
  function setSide(open) {
    const focusTarget = open ? $('.side-x') : $('.side-btn');
    document.documentElement.classList.toggle('side-open', open);
    const b = $('.side-btn');
    if (b) b.setAttribute('aria-expanded', String(open));
    if (open || document.activeElement?.closest('#side')) focusTarget?.focus();
  }
  // moving between tabs: the old page blurs out, the new one sharpens in card by card, numbers count up
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tabTok = 0, counted = new Set(), pgAt = -1e9;
  // late re-renders (data that arrives after the tab opened) carry on the same entrance instead of restarting it
  function pgIn(late) {
    const ed = $('#editor');
    if (!ed || calm()) return;
    if (late == null) pgAt = performance.now();
    ed.style.setProperty('--t', Math.round(late || 0) + 'ms');
    let i = 0;
    [...ed.children].forEach((c) => {
      const kids = c.classList.contains('dgrid') ? [...c.children] : [c];
      kids.forEach((k) => { k.style.setProperty('--i', Math.min(i++, 9)); k.classList.remove('a-in'); void k.offsetWidth; k.classList.add('a-in'); });
    });
  }
  function countNums() {
    if (tab !== 'dash' || calm()) return;
    $$('#editor .dcard').forEach((c) => {
      const b = c.querySelector('b'), n = parseInt(b && b.textContent, 10), key = c.dataset.tab;
      if (!b || !isFinite(n) || n < 1 || counted.has(key)) return;
      counted.add(key);
      const t0 = performance.now();
      const step = (now) => { const k = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - k, 3); b.textContent = String(Math.round(n * e)); if (k < 1 && b.isConnected) requestAnimationFrame(step); else b.textContent = String(n); };
      requestAnimationFrame(step);
    });
  }
  function goTab(k) {
    const path = privatePaths[k] || '/admin';
    if (location.pathname !== path) history.pushState(null, '', path);
    editAlu = null;
    const ed = $('#editor'), tok = ++tabTok, anim = !!ed && !calm() && k !== tab;
    tab = k;
    editIdx = null;
    editWork = null;
    editProd = null;
    counted = new Set();
    renderTabs();
    const pt = $('#page-title');
    if (pt) pt.textContent = NAV_NAME[tab] || '';
    const run = () => {
      if (tok !== tabTok) return;
      if (ed) ed.classList.remove('pg-out');
      renderEditor();
      pgIn();
      scrollTo(0, 0);
      if (tab === 'inbox') loadQuotes();
      if (tab === 'customers') loadCustomers();
      if (tab === 'reviews') { loadReviews(); loadUReviews(); }
      if (tab === 'dash') { loadQuotes(true); loadReviews(); loadUReviews(); }
      previewGo(PV_TAB[tab] || 'top');
    };
    if (anim) { ed.classList.add('pg-out'); setTimeout(run, 190); } else run();
  }
  function renderTabs() {
    const nav = $('#side-nav');
    const reported = (uRev || []).filter((r) => r.reports && !r.hidden).length;
    const active = SUBNAV.find((group) => group.some(([key]) => key === tab))?.[0][0] || tab;
    const badge = (k) => (k === 'inbox' && quoteCount ? quoteCount : k === 'reviews' && pendCount + reported ? pendCount + reported : 0);
    if (nav) nav.innerHTML = NAV.map(([head, items]) => `<details class="side-g" data-nav-group="${esc(head)}"${!navClosed.has(head) || items.some(([key]) => key === active) ? ' open' : ''}><summary>${esc(head)}</summary>${items.map(([k, l, ic]) => `<button type="button" data-act="goto" data-tab="${k}" class="${k === active ? 'on' : ''}"${k === active ? ' aria-current="page"' : ''}>${ni(ic)}<span>${esc(l)}</span>${badge(k) ? `<em class="badge">${badge(k)}</em>` : ''}</button>`).join('')}</details>`).join('');
    document.title = (quoteCount ? '(' + quoteCount + ') ' : '') + 'Admin · Alu MRK TriEdge';
  }
  function renderEditor() {
    const views = { customers: vCustomers, invoices: vInvoices, projects: vProjects, 'quote-settings': vQuoteSettings, alu: vAlu, seo: vSeo, links: vLinks, catalog: vCatalog, cats: vCats, dash: vDash, design: vDesign, company: vCompany, hero: vHero, systems: vSystems, works: vWorks, products: vProducts, reviews: vReviews, content: vContent, inbox: vInbox, media: vMedia, account: vAccount };
    const y = scrollY;
    const groups = SUBNAV.filter((group) => group.some(([key]) => key === tab));
    const links = groups.flat();
    const language = noPreview.includes(tab) ? '' : `<div class="workspace-tabs" role="group" aria-label="Content language"><button class="b b-sm" type="button" data-act="edit-language" data-lang="en" aria-pressed="${editLanguage === 'en'}">English</button><button class="b b-sm" type="button" data-act="edit-language" data-lang="el" aria-pressed="${editLanguage === 'el'}">Ελληνικά</button></div>`;
    $('#editor').innerHTML = (links.length ? `<nav class="workspace-tabs" aria-label="Workspace">${links.map(([key, label]) => `<button class="b b-sm" type="button" data-act="goto" data-tab="${key}"${key === tab ? ' aria-current="page"' : ''}>${esc(label)}</button>`).join('')}</nav>` : '') + language + views[tab]();
    const hidePreview = noPreview.includes(tab);
    $('#main').classList.toggle('no-prev', hidePreview);
    if (hidePreview) $('#preview').classList.remove('show');
    $('.top .prev-toggle').hidden = hidePreview;
    $('#save').hidden = !dirty && ['dash', ...Object.keys(privatePaths)].includes(tab);
    filterRows();
    if (tab === 'invoices' && !invoice) loadRecords();
    if (!dirty && $('#state')) $('#state').textContent =
      tab==='projects' && projectDirty || tab==='invoices' && invoiceChanged ? 'Unsaved changes' : 'All changes saved';
    if (tab === 'projects' && !project) loadProjects();
    requestAnimationFrame(fitPreview);
    scrollTo(0, y);
    lastCard = null;
    { const el = performance.now() - pgAt; if (el < 1300) pgIn(el); }
    countNums();
    // an eye button on every card that has a matching part on the website
    if (!noPreview.includes(tab)) $$('#editor .card').forEach((c) => { if (!/Delete|Sign out/.test((c.querySelector('h2') || {}).textContent || '')) c.insertAdjacentHTML('afterbegin', `<button type="button" class="card-pv" data-act="pv-card" title="Show this part in the preview">${ni('eye')}<span>Preview</span></button>`); });
  }

  /* ---------- data actions ---------- */
  async function loadQuotes(quiet) {
    try {
      const j = await api('/api/admin/quotes');
      quotes = j.items || [];
      quoteCount = quotes.length;
      renderTabs();
      if (tab === 'inbox' || tab === 'dash') renderEditor();
    } catch (e) { toast(e.message, 'err'); }
  }
  async function loadUReviews() {
    try {
      const j = await api('/api/admin/ureviews');
      uRev = j.items || [];
      renderTabs();
      if (tab === 'reviews' || tab === 'dash') renderEditor();
    } catch (e) { toast(e.message, 'err'); }
  }
  async function loadReviews() {
    try {
      const j = await api('/api/admin/reviews');
      pendRev = j.items || [];
      pendCount = pendRev.length;
      renderTabs();
      if (tab === 'reviews' || tab === 'dash') renderEditor();
    } catch (e) { toast(e.message, 'err'); }
  }
  // finds every English/Greek text pair in the site data
  function eachT(o, fn) {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach((x) => eachT(x, fn)); return; }
    const k = Object.keys(o);
    if (k.length === 2 && 'en' in o && 'el' in o && typeof o.en === 'string') { fn(o); return; }
    k.forEach((x) => eachT(o[x], fn));
  }
  async function autoGreek(b) {
    const jobs = [];
    eachT(site, (o) => { if (o.en.trim() && !manualEl.has(o) && (needTr.has(o) || !String(o.el || '').trim())) jobs.push(o); });
    if (!jobs.length) return;
    b.textContent = 'Translating…';
    try {
      for (let i = 0; i < jobs.length; i += 15) {
        const part = jobs.slice(i, i + 15);
        const j = await api('/api/admin/translate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ texts: part.map((o) => o.en) }) });
        (j.out || []).forEach((v, k) => { if (v && part[k]) { part[k].el = v; needTr.delete(part[k]); } });
      }
    } catch (e) { toast('Greek could not be translated right now (' + e.message + '). English is saved; try Save again later.', 'err'); }
    b.textContent = 'Saving…';
  }
  async function save() {
    const b = $('#save');
    b.disabled = true;
    b.textContent = 'Saving…';
    try {
      await autoGreek(b);
      await api('/api/admin/site', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(site) });
      dirty = false;
      manualEl.clear();
      if (!$('.qdoc-wrap:not([hidden])')) renderEditor();
      const s = $('#state');
      s.textContent = 'All changes saved';
      s.classList.remove('dirty');
      toast('Saved. The website is updated.', 'ok');
      return true;
    } catch (e) {
      toast('Not saved: ' + e.message, 'err');
      return false;
    } finally {
      b.disabled = false;
      b.textContent = 'Publish changes';
    }
  }
  async function prepFile(file) {
    if (file.type === 'application/pdf') return { blob: file, type: file.type };
    if (/^video\//.test(file.type)) {
      if (!/^video\/(mp4|webm)$/.test(file.type)) throw new Error(file.name + ': use an MP4 video.');
      if (file.size > 24 * 1024 * 1024) throw new Error(file.name + ' is ' + Math.round(file.size / 1048576) + ' MB. The limit is 24 MB. Export it shorter or at a lower quality.');
      return { blob: file, type: file.type };
    }
    if (!/^image\//.test(file.type)) throw new Error(file.name + ' is not an image');
    let bmp = null;
    try { bmp = await createImageBitmap(file); } catch (e) {}
    if (!bmp) { if (/^image\/(jpeg|png|webp)$/.test(file.type)) return { blob: file, type: file.type }; throw new Error(file.name + ': this image format is not supported. Use JPG or PNG.'); }
    // every photo becomes WebP (at most 2000 px on the long side): much smaller, so the website loads faster.
    // A small WebP is kept as it is. Browsers that cannot make WebP (older Safari) fall back to JPG / PNG.
    const max = 2000, k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.type === 'image/webp' && file.size < 900 * 1024) return { blob: file, type: file.type };
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const webp = await new Promise((r) => c.toBlob(r, 'image/webp', 0.82));
    if (webp && webp.type === 'image/webp') return { blob: webp, type: 'image/webp', webp: true, before: file.size };
    const png = file.type === 'image/png' && file.size < 1.5e6;
    const type = png ? 'image/png' : 'image/jpeg';
    const blob = await new Promise((r) => c.toBlob(r, type, 0.84));
    return { blob, type };
  }
  async function uploadFiles(files) {
    const out = [];
    for (const f of files) {
      try {
        toast('Uploading ' + f.name + '…');
        const { blob, type, webp, before } = await prepFile(f);
        const name = webp ? f.name.replace(/\.[a-z0-9]+$/i, '') + '.webp' : f.name;
        const j = await api('/api/admin/media', { method: 'POST', headers: { 'content-type': type, 'x-filename': encodeURIComponent(name) }, body: blob });
        if (webp && before) toast(`${f.name}: saved as WebP, ${Math.round(before / 1024)} KB → ${Math.round(blob.size / 1024)} KB`, 'ok');
        media.unshift({ path: j.path, name: j.name, type: j.type, size: j.size, ts: j.ts });
        out.push(j.path);
      } catch (e) { toast(e.message, 'err'); }
    }
    if (out.length) toast(out.length === 1 ? 'Uploaded.' : out.length + ' files uploaded.', 'ok');
    return out;
  }
  function chooseFiles(accept, multiple) {
    return new Promise((resolve) => {
      const i = document.createElement('input');
      i.type = 'file';
      i.accept = accept;
      i.multiple = !!multiple;
      i.onchange = () => resolve([...i.files]);
      i.click();
    });
  }
  function picker(title) {
    return new Promise((resolve) => {
      const m = $('#modal');
      const draw = () => {
        const imgs = [...media.filter((x) => /\.(jpg|png|webp)$/.test(x.path)), ...builtin];
        m.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><h2>${esc(title)}</h2><button type="button" class="b b-sm b-pri" data-m="upload">${ni('upload')}Upload new</button><button type="button" class="b b-sm" data-m="close">Cancel</button></div>
          <div class="media">${imgs.map((x) => mediaTile(x, false, true)).join('')}</div></div>`;
      };
      draw();
      m.hidden = false;
      const done = (v) => { m.hidden = true; m.innerHTML = ''; m.onclick = null; resolve(v); };
      m.onclick = async (e) => {
        const c = e.target.closest('[data-act="choose"]');
        if (c) return done(c.dataset.v);
        if (e.target.closest('[data-m="close"]') || e.target === m) return done(null);
        if (e.target.closest('[data-m="upload"]')) {
          const files = await chooseFiles('image/*', false);
          const up = await uploadFiles(files);
          if (up[0]) return done(up[0]);
          draw();
        }
      };
    });
  }

  /* ---------- events ---------- */
  function filterRows() {
    const term = ({ inbox: quoteSearch, media: mediaSearch, alu: productSearch, customers: $('#customer-search')?.value })[tab] || '';
    const kind = ({ inbox: quoteFilter, alu: productFilter })[tab] || '';
    if (tab === 'alu') $$('[data-product-group]').forEach((group) => {
      const index = group.dataset.category;
      const open = Boolean(term || kind || aluOpen.has(site.aluSystems[index].id));
      group.hidden = Boolean(kind && kind !== index);
      group.classList.toggle('open', open);
      $('[data-category-products]', group).hidden = !open;
      $('.pc-tog', group).setAttribute('aria-expanded', String(open));
    });
    $$('#editor [data-match]').forEach((row) => {
      row.hidden = !row.dataset.match.includes(term.trim().toLowerCase()) || Boolean(kind && row.dataset.kind !== kind);
    });
  }

  document.addEventListener('toggle', (event) => {
    const group = event.target.dataset?.navGroup;
    if (!group || !event.target.isConnected) return;
    if (event.target.open) navClosed.delete(group);
    else navClosed.add(group);
  }, true);

  addEventListener('popstate', () => {
    if (site && !$('#app').hidden) goTab(Object.keys(privatePaths).find((key) => privatePaths[key] === location.pathname) || 'dash');
  });
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'project-search') return showProjects();
    if (el.dataset.pm && el.closest('#pm-form')) {
      const row=el.closest('[data-row]');
      (row ? project.rows[row.dataset.row] : project)[el.dataset.pm]=el.value;
      pmChanged();
      return;
    }
    if (el.id === 'invoice-search') return showRecords();
    if (invoice && el.closest('#invoice-form')) {
      invoiceChanged = true;
      $('#state').textContent='Unsaved changes';
      if (el.dataset.invoice) invoice[el.dataset.invoice] = el.value;
      if (el.dataset.invoiceDescription !== undefined) invoice.rows[el.dataset.invoiceDescription].description = el.value;
      if (el.dataset.invoicePrice !== undefined) {
        const index = el.dataset.invoicePrice;
        invoice.rows[index].price = el.value;
        $('#invoice-total').textContent = '€ ' + invoiceMoney(invoiceTotal());
      }
      return;
    }
    if (el.id === 'quote-search') quoteSearch = el.value;
    if (el.id === 'quote-filter') quoteFilter = el.value;
    if (el.id === 'media-search') mediaSearch = el.value;
    if (el.id === 'product-search') productSearch = el.value;
    if (el.id === 'product-filter') productFilter = el.value;
    if (['quote-search', 'quote-filter', 'media-search', 'product-search', 'product-filter', 'customer-search'].includes(el.id)) return filterRows();
    if (el.closest && el.closest('#qdoc')) { qdCalc(); qdDirty(true); return; }
    const p = el.dataset && el.dataset.path;
    if (!p || !site) return;
    let v;
    if (el.type === 'checkbox') v = el.checked;
    else if ('numlist' in el.dataset) v = el.value.split(/[,\s]+/).map(Number).filter((n) => Number.isFinite(n) && n > 0 && n <= 12);
    else if ('color' in el.dataset) { if (!/^#[0-9a-f]{6}$/i.test(el.value)) return; v = el.value.toLowerCase(); }
    else v = el.value;
    if (p.endsWith('.slug')) { v = String(v).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+/, '').slice(0, 60); }
    setP(site, p, v);
    if (/\.(en|el)$/.test(p)) {
      const o = getP(site, p.slice(0, -3));
      if (o && typeof o === 'object') {
        if (p.endsWith('.en')) { if (!manualEl.has(o)) needTr.add(o); const g = $(`[data-grt="${p.slice(0, -3)}"]`); if (g) { g.textContent = 'Greek updates when you save'; g.classList.add('none'); } }
        else { manualEl.add(o); needTr.delete(o); }
      }
    }
    if (p.startsWith('theme.')) $$(`[data-path="${p}"]`).forEach((x) => { if (x !== el) x.value = v; });
    markDirty();
    if (el.type === 'checkbox' && ((tab === 'systems' && editIdx == null) || (tab === 'products' && editProd == null))) renderEditor();
  });
  document.addEventListener('change', (e) => {
    const p = e.target.dataset && e.target.dataset.path;
    if (p && p.endsWith('.slug')) { const s = site.systems[editIdx]; if (s && !s.slug) s.slug = 'system-' + (editIdx + 1); renderEditor(); }
  });

  document.addEventListener('focusin', (e) => {
    const card = e.target.closest && e.target.closest('#editor .card');
    if (!card) return;
    lastCard = card;
    const t = pvTarget(card);
    if (t !== pvLast) previewGo(t);
  });
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || !site) return;
    const act = b.dataset.act, p = b.dataset.path;
    if (act.startsWith('project-')) return projectAction(b);
    switch (act) {
      case 'tab':
      case 'goto':
        setSide(false);
        goTab(b.dataset.tab);
        break;
      case 'edit-language':
        editLanguage = b.dataset.lang;
        renderEditor();
        $('[data-act="edit-language"][aria-pressed=true]').focus();
        break;
      case 'archive-list': await loadRecords(); break;
      case 'invoice-delete': {
        const item = invoiceRecords.find(entry => entry.id === b.dataset.id);
        if (item) confirmDeletion(item);
        break;
      }
      case 'invoice-read': {
        try {
          const saved = await api('/api/admin/invoices/' + b.dataset.id);
          if (!b.isConnected) break;
          invoice = saved;
          invoiceChanged = false;
          renderEditor();
          scrollTo(0, 0);
        } catch (error) { toast(error.message, 'err'); }
        break;
      }
      case 'invoice-open':
        invoice = { number: '', tax: '', date: '', customer: '', email: '', rows: [invoiceRow()] };
        renderEditor();
        $('[data-invoice="customer"]').focus();
        break;
      case 'invoice-back':
        if (invoiceChanged) {
          if (!confirm('Close this invoice and discard the current draft?')) break;
        }
        invoice = null;
        invoiceChanged = false;
        renderEditor();
        break;
      case 'invoice-add':
        if (invoice.rows.length >= 200) break;
        invoiceChanged = true;
        invoice.rows.push(invoiceRow());
        renderEditor();
        $(`[data-invoice-description="${invoice.rows.length - 1}"]`).focus();
        break;
      case 'invoice-remove':
        invoiceChanged = true;
        invoice.rows.splice(Number(b.dataset.i), 1);
        renderEditor();
        break;
      case 'customer-from-quote': {
        const quote = quotes?.find((record) => record.key === b.dataset.key);
        if (!quote) break;
        const customer = qCust(quote);
        editCustomer = { name: customer.name, email: customer.email, phone: customer.phone };
        goTab('customers');
        break;
      }
      case 'customer-edit':
        editCustomer = customers?.find((customer) => customer.id === b.dataset.id);
        renderEditor();
        $('#customer-form [name=name]').focus();
        break;
      case 'add-work-category': {
        const name = $('#new-gallery-category').value.trim();
        if (!name || editWork == null) break;
        const category = TPL.cat();
        category.name.en = name;
        site.galleryCats.push(category);
        site.works[editWork].cat = category.id;
        markDirty();
        renderEditor();
        break;
      }
      case 'customer-cancel':
        editCustomer = null;
        renderEditor();
        break;
      case 'side-open': setSide(true); break;
      case 'side-close': setSide(false); break;
      case 'srch-open': srchOpen(); break;
      case 'edit-prod': editProd = +b.dataset.i; renderEditor(); pgIn(); scrollTo(0, 0); previewGo(site.products[editProd].id); break;
      case 'back-prod': editProd = null; renderEditor(); pgIn(); previewGo('#products'); break;
      case 'pc-toggle': { const id = b.dataset.id; if (pcClosed.has(id)) pcClosed.delete(id); else pcClosed.add(id); renderEditor(); break; }
      case 'pc-edit': { pcEdit = pcEdit === b.dataset.id ? '' : b.dataset.id; renderEditor(); const f = pcEdit && $('.pc-name input'); if (f) f.focus(); break; }
      case 'pc-add': { const c = TPL.cat(); site.productCats.push(c); pcEdit = c.id; markDirty(); renderEditor(); const f = $('.pc-name input'); if (f) f.focus(); break; }
      case 'pc-del': {
        const c = site.productCats[+b.dataset.i]; if (!c) break;
        if (site.products.some((x) => x.cat === c.id)) { toast('This category still has products. Delete or move them first.', 'err'); break; }
        if (!b.dataset.armed) { b.dataset.armed = '1'; b.classList.add('armed'); toast('Tap the bin again to delete this category.'); setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.classList.remove('armed'); } }, 3000); break; }
        site.productCats.splice(+b.dataset.i, 1); markDirty(); renderEditor(); break;
      }
      case 'pmove': {
        const i = +b.dataset.i, x = site.products[i]; if (!x) break;
        const same = site.products.map((y, k) => (y.cat === x.cat ? k : -1)).filter((k) => k >= 0), at = same.indexOf(i), j = same[at + +b.dataset.d];
        if (j == null) break;
        [site.products[i], site.products[j]] = [site.products[j], site.products[i]]; markDirty(); renderEditor(); break;
      }
      case 'pdel': {
        const x = site.products[+b.dataset.i]; if (!x) break;
        if (!b.dataset.armed) { b.dataset.armed = '1'; b.classList.add('armed'); toast(`Tap the bin again to delete ${x.model || 'this product'}.`); setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.classList.remove('armed'); } }, 3000); break; }
        site.products.splice(+b.dataset.i, 1); markDirty(); renderEditor(); toast('Deleted. Press Save to update the website.', 'ok'); break;
      }
      case 'add-prod': {
        let n = site.products.length + 1, id = 'product-' + n;
        while (site.products.some((x) => x.id === id)) id = 'product-' + ++n;
        site.products.push({ id, model: '', visible: true, cat: b.dataset.cat || (site.productCats[0] || {}).id || '', image: '', name: T(), short: T(), desc: T(), colours: T(), specs: [], applications: [], source: '' });
        editProd = site.products.length - 1; markDirty(); renderEditor(); scrollTo(0, 0); break;
      }
      case 'del-prod': {
        if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Click again to delete'; break; }
        site.products.splice(+b.dataset.i, 1); editProd = null; markDirty(); renderEditor(); break;
      }
      case 'reload-rev': pendRev = null; renderEditor(); break;
      case 'reload-urev': uRev = null; renderEditor(); break;
      case 'ur-reply': case 'ur-hide': case 'ur-clear': {
        const r0 = (uRev || []).find((x) => x.id === b.dataset.id);
        if (!r0) break;
        const body = act === 'ur-reply' ? { reply: ($('#urr-' + r0.id) || {}).value || '' } : act === 'ur-hide' ? { hidden: !r0.hidden } : { clearReports: true };
        b.disabled = true;
        try { const j = await api('/api/admin/ureviews/' + r0.id, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); uRev = uRev.map((x) => (x.id === r0.id ? j.review : x)); toast(act === 'ur-reply' ? (body.reply ? 'Reply saved. It is shown on the website.' : 'Reply removed.') : 'Saved.', 'ok'); renderEditor(); } catch (err) { toast(err.message, 'err'); b.disabled = false; }
        break;
      }
      case 'ur-del': {
        if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Sure?'; break; }
        try { await api('/api/admin/ureviews/' + b.dataset.id, { method: 'DELETE' }); uRev = (uRev || []).filter((x) => x.id !== b.dataset.id); renderEditor(); toast('Review deleted.', 'ok'); } catch (err) { toast(err.message, 'err'); }
        break;
      }
      case 'rev-ok': {
        const r0 = (pendRev || []).find((x) => x.id === b.dataset.id);
        if (!r0) break;
        b.disabled = true;
        let r;
        try { r = (await api('/api/admin/reviews/' + r0.id + '/publish', { method: 'POST' })).review; } catch (err) { toast(err.message, 'err'); b.disabled = false; break; }
        site.reviews.unshift(r);
        if (await save()) {
          try { await api('/api/admin/reviews/' + r.id, { method: 'DELETE' }); } catch (err) {}
          pendRev = pendRev.filter((x) => x.id !== r.id);
          pendCount = pendRev.length;
          toast('Review published on the website.', 'ok');
        } else site.reviews.shift();
        renderTabs(); renderEditor(); schedulePreview();
        break;
      }
      case 'rev-no': {
        if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Sure?'; break; }
        try { await api('/api/admin/reviews/' + b.dataset.id, { method: 'DELETE' }); pendRev = (pendRev || []).filter((x) => x.id !== b.dataset.id); pendCount = pendRev.length; renderTabs(); renderEditor(); } catch (err) { toast(err.message, 'err'); }
        break;
      }
      case 'add-work': {
        const files = await chooseFiles('image/*', true);
        if (!files.length) break;
        const up = await uploadFiles(files);
        if (!up.length) break;
        const d = new Date();
        site.works.unshift({ id: 'w' + Date.now().toString(36), title: T(), cat: b.dataset.cat || '', place: T(), date: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), images: up, ts: Date.now() });
        editWork = 0;
        if (tab !== 'works') { tab = 'works'; renderTabs(); const pt = $('#page-title'); if (pt) pt.textContent = NAV_NAME.works || ''; }
        markDirty(); renderEditor(); scrollTo(0, 0);
        toast(b.dataset.cat ? 'Photos added to this category. Add a title, then press Save.' : 'Photos added. Add a title and category, then press Save.', 'ok');
        break;
      }
      case 'cat-tog': { const k = b.dataset.slug; if (catOpen.has(k)) catOpen.delete(k); else catOpen.add(k); renderEditor(); break; }
      case 'cat-all': { if (catOpen.size) catOpen.clear(); else { (site.systems || []).forEach((x) => catOpen.add(x.slug)); catOpen.add('__profiles'); } renderEditor(); break; }
      case 'cat-view': catView = b.dataset.v; editAlu = null; renderEditor(); break;
      case 'cat-add': catAdd(+b.dataset.c, b.dataset.slug); break;
      case 'cat-fadd': {
        const id = 'c' + Date.now().toString(36);
        site.aluSystems.push({ id, art: 'sliding', name: { en: 'New sub-category', el: '' }, intro: T(), products: [], homes: [b.dataset.slug] });
        catOpen.add(b.dataset.slug); aluName = id; markDirty(); renderEditor();
        toast('Sub-category added. Type its name, then add products to it.', 'ok'); break;
      }
      case 'cat-del': {
        const k = b.dataset.kind;
        const what = k === 'prod' ? (site.aluSystems[+b.dataset.c].products[+b.dataset.i] || {}).model
          : k === 'fam' ? ((site.aluSystems[+b.dataset.c] || {}).name || {}).en
          : k === 'cat' ? ((site.systems[+b.dataset.i] || {}).name || {}).en
          : (site.products[+b.dataset.i] || {}).model;
        if (!b.dataset.armed) {
          b.dataset.armed = '1'; b.classList.add('armed');
          const more = k === 'fam' ? ` and its ${(site.aluSystems[+b.dataset.c].products || []).length} products (in every category)` : k === 'cat' ? '. Its products are kept and move to “Not in any category” if they are in no other category' : '';
          toast(`Tap the red bin again to delete “${what || 'this'}”${more}.`);
          setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.classList.remove('armed'); } }, 3500);
          break;
        }
        if (k === 'prod') site.aluSystems[+b.dataset.c].products.splice(+b.dataset.i, 1);
        else if (k === 'fam') site.aluSystems.splice(+b.dataset.c, 1);
        else if (k === 'profile') site.products.splice(+b.dataset.i, 1);
        else if (k === 'cat') {
          const slug = site.systems[+b.dataset.i].slug;
          site.systems.splice(+b.dataset.i, 1);
          (site.aluSystems || []).forEach((f) => { (f.products || []).forEach((x) => { if (x.sys) x.sys = x.sys.filter((y) => y !== slug); }); if (f.homes) f.homes = f.homes.filter((y) => y !== slug); });
          catOpen.delete(slug);
        }
        editAlu = null; editProd = null; editIdx = null;
        markDirty(); renderEditor(); toast(`“${what || 'Item'}” deleted. Press Save to put it live.`, 'ok'); break;
      }
      case 'alu-tog': { const id = b.dataset.id; if (aluOpen.has(id)) aluOpen.delete(id); else aluOpen.add(id); renderEditor(); break; }
      case 'alu-cname': aluName = aluName === b.dataset.id ? null : b.dataset.id; renderEditor(); break;
      case 'alu-edit': editAlu = [+b.dataset.c, +b.dataset.i]; renderEditor(); pgIn(); scrollTo(0, 0); break;
      case 'alu-back': editAlu = null; renderEditor(); pgIn(); break;
      case 'alu-import': addMissingMuskitaProducts(); break;
      case 'alu-add': {
        const c = site.aluSystems[+b.dataset.c];
        c.products.unshift({ id: 'p' + Date.now().toString(36), model: 'New product', name: T(), desc: T(), image: '', specs: [], sys: [], visible: true, source: '' });
        aluOpen.add(c.id); editAlu = [+b.dataset.c, 0]; markDirty(); renderEditor(); scrollTo(0, 0); break;
      }
      case 'alu-cadd': {
        const id = 'c' + Date.now().toString(36);
        site.aluSystems.push({ id, art: 'sliding', name: { en: 'New category', el: '' }, intro: T(), products: [] });
        aluOpen.add(id); aluName = id; markDirty(); renderEditor(); break;
      }
      case 'alu-pdel': {
        if (!b.dataset.armed) { b.dataset.armed = '1'; b.classList.add('armed'); b.title = 'Tap again to delete'; toast('Tap the delete button again to delete this product.'); setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.classList.remove('armed'); } }, 3000); break; }
        site.aluSystems[+b.dataset.c].products.splice(+b.dataset.i, 1); editAlu = null; markDirty(); renderEditor(); toast('Product deleted. Press Save to apply.'); break;
      }
      case 'alu-cdel': {
        const c = site.aluSystems[+b.dataset.i];
        if (!b.dataset.armed) { b.dataset.armed = '1'; b.classList.add('armed'); toast(`Tap again to delete “${c.name?.en || 'category'}” and its ${c.products.length} products.`); setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.classList.remove('armed'); } }, 3000); break; }
        site.aluSystems.splice(+b.dataset.i, 1); markDirty(); renderEditor(); toast('Category deleted. Press Save to apply.'); break;
      }
      case 'alu-sys': {
        const x = editAlu && site.aluSystems[editAlu[0]].products[editAlu[1]];
        if (!x) break;
        x.sys = (x.sys || []).filter((k) => k !== b.dataset.slug);
        if (b.checked) x.sys.push(b.dataset.slug);
        markDirty(); break;
      }
      case 'alu-spec-add': { const x = editAlu && site.aluSystems[editAlu[0]].products[editAlu[1]]; if (x) { (x.specs || (x.specs = [])).push(['glass', '']); markDirty(); renderEditor(); } break; }
      case 'edit-work': editWork = +b.dataset.i; renderEditor(); pgIn(); scrollTo(0, 0); break;
      case 'back-work': editWork = null; renderEditor(); pgIn(); break;
      case 'work-photos': {
        const files = await chooseFiles('image/*', true);
        const up = await uploadFiles(files);
        if (up.length && site.works[editWork]) { (site.works[editWork].images || (site.works[editWork].images = [])).push(...up); markDirty(); renderEditor(); }
        break;
      }
      case 'work-cover': {
        const im = site.works[editWork] && site.works[editWork].images, k = +b.dataset.i;
        if (im && im[k]) { im.unshift(im.splice(k, 1)[0]); markDirty(); renderEditor(); }
        break;
      }
      case 'toggle-new': if (site.works[editWork]) { site.works[editWork].ts = b.checked ? Date.now() : 0; markDirty(); } break;
      case 'del-work': {
        if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Click again to delete'; break; }
        site.works.splice(+b.dataset.i, 1); editWork = null; markDirty(); renderEditor(); toast('Work deleted. Press Save to apply.'); break;
      }
      case 'save': save(); break;
      case 'gr-edit': grOpen.add(b.dataset.p); renderEditor(); { const i = $(`[data-path="${b.dataset.p}.el"]`); if (i) i.focus(); } break;
      case 'gr-done': grOpen.delete(b.dataset.p); renderEditor(); break;
      case 'pv-card': {
        const card = b.closest('.card');
        lastCard = card;
        $('#preview').classList.add('show');
        requestAnimationFrame(fitPreview);
        previewGo(pvTarget(card));
        break;
      }
      case 'prev-toggle': {
        const show = $('#preview').classList.toggle('show');
        requestAnimationFrame(fitPreview);
        if (show) previewGo(pvTarget());
        break;
      }
      case 'pv-mode': pvMode = b.dataset.m; fitPreview(); break;
      case 'preset': site.theme = { ...presets[b.dataset.k] }; markDirty(); renderEditor(); break;
      case 'reset-theme': site.theme = { ...defaults.theme }; markDirty(); renderEditor(); break;
      case 'add': getP(site, p) || setP(site, p, []); getP(site, p).push(TPL[b.dataset.tpl]()); markDirty(); renderEditor(); break;
      case 'del': {
        if (!b.dataset.now && !b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Sure?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = 'Remove'; } }, 3000); break; }
        getP(site, p).splice(+b.dataset.i, 1); markDirty(); renderEditor(); break;
      }
      case 'move': {
        const a = getP(site, p), i = +b.dataset.i, j = i + +b.dataset.d;
        if (j < 0 || j >= a.length) break;
        [a[i], a[j]] = [a[j], a[i]];
        markDirty(); renderEditor(); break;
      }
      case 'choose-library': {
        const path = await picker('Choose a photo');
        if (path) { setP(site, p, path); markDirty(); renderEditor(); }
        break;
      }
      case 'pick': { const up = await uploadFiles(await chooseFiles('image/*', false)); if (up[0]) { setP(site, p, up[0]); markDirty(); renderEditor(); } break; }
      case 'pick-add': { const up = await uploadFiles(await chooseFiles('image/*', true)); if (up.length) { (getP(site, p) || setP(site, p, []) || getP(site, p)).push(...up); markDirty(); renderEditor(); } break; }
      case 'clear': setP(site, p, ''); markDirty(); renderEditor(); break;
      case 'edit-sys': editIdx = +b.dataset.i; renderEditor(); pgIn(); scrollTo(0, 0); previewGo(site.systems[editIdx].slug); break;
      case 'back-sys': editIdx = null; renderEditor(); pgIn(); previewGo('#systems'); break;
      case 'add-sys': {
        let n = site.systems.length + 1, slug = 'new-system-' + n;
        while (site.systems.some((s) => s.slug === slug)) slug = 'new-system-' + ++n;
        site.systems.push({ slug, visible: false, kind: 'none', motor: false, configs: [], name: { en: 'New system', el: 'Νέο σύστημα' }, short: T(), overview: T(), image: 'img/house-windows.jpg', gallery: [], features: [], specs: [], applications: [], brochure: '' });
        editIdx = site.systems.length - 1; markDirty(); renderEditor(); scrollTo(0, 0); break;
      }
      case 'del-sys': {
        if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Click again to delete'; break; }
        site.systems.splice(+b.dataset.i, 1); editIdx = null; markDirty(); renderEditor(); toast('System deleted. Press Save to apply.'); break;
      }
      case 'upload-pdf': {
        const files = await chooseFiles('application/pdf', false);
        const up = await uploadFiles(files);
        if (up[0]) { setP(site, p, up[0]); markDirty(); renderEditor(); }
        break;
      }
      case 'upload-video': {
        const files = await chooseFiles('video/mp4,video/webm', false);
        const up = await uploadFiles(files);
        if (up[0]) { site[b.dataset.path === 'aboutVideo' ? 'aboutVideo' : 'heroVideo'] = up[0]; markDirty(); renderEditor(); }
        break;
      }
      case 'upload': { const files = await chooseFiles('image/*', true); if (files.length) { await uploadFiles(files); renderEditor(); } break; }
      case 'del-media': {
        if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Sure?'; break; }
        const path = b.dataset.v;
        if (usedPaths().includes(path)) { toast('This file is used on the website. Remove it there first.', 'err'); break; }
        try { await api('/api/admin/' + path.replace(/^media\//, 'media/'), { method: 'DELETE' }); media = media.filter((m) => m.path !== path); renderEditor(); toast('Deleted.', 'ok'); } catch (err) { toast(err.message, 'err'); }
        break;
      }
      case 'q-doc': {
        const q = (quotes || []).find((x) => x.key === b.dataset.key);
        if (!q) break;
        const m = $('#qdoc-wrap') || Object.assign(document.createElement('div'), { id: 'qdoc-wrap', className: 'qdoc-wrap' });
        document.body.appendChild(m);
        m.innerHTML = quoteDoc(q);
        qdIsDirty = false;
        m.hidden = false;
        document.documentElement.classList.add('qd-open');
        qdCalc();
        break;
      }
      case 'qd-save': await qdSave(b.dataset.key); break;
      case 'qd-wa': {
        const q = (quotes || []).find((x) => x.key === b.dataset.key);
        if (!q) break;
        const num = waNum(qCust(q).phone);
        if (!num) { toast('This customer has no phone number.', 'err'); break; }
        const w = window.open('about:blank', '_blank');
        await qdSave(b.dataset.key, true);
        const url = 'https://wa.me/' + num + '?text=' + encodeURIComponent(qdMessage(q));
        if (w) w.location.href = url; else location.href = url;
        break;
      }
      case 'qd-close': {
        if (qdIsDirty) await qdSave(b.dataset.key, true);
        const m = $('#qdoc-wrap'); if (m) { m.hidden = true; m.innerHTML = ''; } document.documentElement.classList.remove('qd-open');
        if (tab === 'inbox') renderEditor();
        break;
      }
      case 'qd-print': {
        // boxes with only spaces or line breaks count as empty, so they are left out of the PDF
        $$('#qdoc .qd-ed').forEach((d) => { if (!d.textContent.trim()) d.innerHTML = ''; });
        if (qdIsDirty) await qdSave(b.dataset.key, true);
        window.print(); break;
      }
      case 'qd-row': {
        const tb = $('#qd-rows'), n = tb.children.length + 1;
        qdDirty(true);
        tb.insertAdjacentHTML('beforeend', `<tr data-row class="qd-added"><td>${n}</td><td><div contenteditable="true" class="qd-ed" data-ph="Description"></div></td><td class="num qd-size" contenteditable="true"></td><td class="num"><input class="qd-qty" type="number" min="0" step="1" value="1"></td><td class="num"><input class="qd-price" type="number" min="0" step="0.01" placeholder="0.00"></td><td class="num qd-line">–</td></tr>`);
        qdCalc();
        break;
      }
      case 'reload-q': quotes = null; renderEditor(); break;
      case 'q-del': {
        if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Sure?'; break; }
        try { await api('/api/admin/quotes/' + encodeURIComponent(b.dataset.key), { method: 'DELETE' }); quotes = quotes.filter((q) => q.key !== b.dataset.key); quoteCount = quotes.length; renderTabs(); renderEditor(); } catch (err) { toast(err.message, 'err'); }
        break;
      }
      case 'logout':
        if (dirty && !b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'You have unsaved changes. Click again to sign out'; break; }
        await fetch('/api/admin/logout', { method: 'POST', headers: { 'x-requested-with': 'admin' } });
        dirty = false; location.reload(); break;
    }
  });

  document.addEventListener('submit', async (e) => {
    if (e.target.id === 'pm-form') return submitProject(e);
    if (e.target.id === 'archive-form') {
      e.preventDefault();
      const f = e.target, files = [...f.elements.camera.files, ...f.elements.file.files];
      if (files.length !== 1 || files[0].size > 10 * 1024 * 1024) return toast('Choose one JPEG, PNG or PDF up to 10 MB.', 'err');
      const button = f.querySelector('button');
      button.disabled = true;
      try {
        await api('/api/admin/scans', { method: 'POST', headers: { 'content-type': files[0].type, 'x-reference': encodeURIComponent(f.elements.reference.value.trim()) }, body: files[0] });
        f.reset();
        if (f.isConnected) renderEditor();
        toast('Invoice archived.', 'ok');

      } catch (error) { toast(error.message, 'err'); }
      finally { button.disabled = false; }
    }
    if (e.target.id === 'invoice-form') {
      e.preventDefault();
      if (!invoice.customer.trim() || invoice.rows.some((row) => !row.description.trim())) {
        return toast('Enter the customer name and every line description.', 'err');
      }
      if (e.submitter?.value === 'save') {
        const form = e.target;
        const draft = invoice;
        form.inert = true;
        try {
          await api('/api/admin/invoices', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(draft) });
          if (invoice === draft) {
            invoiceChanged = false;
            invoice = null;
            if (tab === 'invoices') renderEditor();
          }
          toast('Invoice saved.', 'ok');
        } catch (error) { toast(error.message, 'err'); }
        finally { form.inert = false; }
        return;
      }
      const printable = document.createElement('div');
      printable.className = 'inv-print';
      printable.innerHTML = invoiceSheet(true);
      document.body.append(printable);
      document.documentElement.classList.add('invoice-printing');
      try { window.print(); }
      finally {
        document.documentElement.classList.remove('invoice-printing');
        printable.remove();
      }
    }
    if (e.target.id === 'customer-form') {
      e.preventDefault();
      const form = e.target;
      const button = form.querySelector('[type=submit]');
      button.disabled = true;
      const record = Object.fromEntries(new FormData(form));
      if (editCustomer?.id) record.id = editCustomer.id;
      try {
        await api('/api/admin/customers', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(record) });
        editCustomer = null;
        toast('Customer saved.', 'ok');
        await loadCustomers();
      } catch (error) {
        toast(error.message, 'err');
      } finally { button.disabled = false; }
    }
    if (e.target.id === 'nq-form') {
      e.preventDefault();
      const f = e.target, d = Object.fromEntries(new FormData(f).entries()), btn = f.querySelector('button');
      btn.disabled = true;
      try {
        const j = await api('/api/admin/quotes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ customer: d }) });
        quotes = null; await loadQuotes(); renderEditor();
        const open = document.querySelector(`[data-act="q-doc"][data-key="${j.key}"]`);
        if (open) open.click();
        toast('Quotation ' + j.ref + ' created.', 'ok');
      } catch (err) { toast(err.message, 'err'); }
      finally { btn.disabled = false; }
      return;
    }
    if (e.target.id === 'login-form') {
      e.preventDefault();
      const msg = $('#login-msg'), btn = e.target.querySelector('button');
      msg.textContent = '';
      btn.disabled = true;
      try { await api('/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: $('#pw').value }) }); $('#pw').value = ''; await boot(); }
      catch (err) { msg.textContent = err.message === 'Signed out' ? 'Wrong password' : err.message; }
      finally { btn.disabled = false; }
    }
    if (e.target.id === 'pw-form') {
      e.preventDefault();
      const cur = $('#pw-cur').value, nw = $('#pw-new').value, rep = $('#pw-rep').value;
      if (nw !== rep) return toast('The new passwords do not match.', 'err');
      try { await api('/api/admin/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ current: cur, next: nw }) }); e.target.reset(); toast('Password changed.', 'ok'); }
      catch (err) { toast(err.message, 'err'); }
    }
  });

  addEventListener('message', (e) => {
    if (e.origin === location.origin && e.data && e.data.type === 'preview-ready') { previewReady = true; sendPreview(); previewGo(pvPending || pvTarget()); pvPending = ''; }
  });
  addEventListener('beforeunload', (e) => { if (dirty || invoiceChanged || projectDirty) { e.preventDefault(); e.returnValue = ''; } });
  addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 's' && site) { e.preventDefault(); save(); } });

  async function boot() {
    let r;
    try { r = await fetch('/api/admin/site', { credentials: 'same-origin' }); } catch (e) { return toast('Could not reach the server.', 'err'); }
    if (r.status === 401) return showLogin();
    const j = await r.json();
    site = j.site; media = j.media || []; builtin = j.builtin || []; presets = j.presets || {}; defaults = j.defaults;
    muskitaCatalogueIds = new Set(j.muskitaCatalogueIds || []);
    if (!site.stats) site.stats = [];
    if (!site.testimonials) site.testimonials = [];
    if (!site.values) site.values = [];
    if (!site.founder) site.founder = clone(defaults.founder);
    if (!Array.isArray(site.works)) site.works = clone(defaults.works || []);
    if (!Array.isArray(site.galleryCats)) site.galleryCats = clone(defaults.galleryCats || []);
    if (!Array.isArray(site.reviews)) site.reviews = [];
    if (!Array.isArray(site.products)) site.products = clone(defaults.products || []);
    if (!Array.isArray(site.productCats)) site.productCats = clone(defaults.productCats || []);
    site.quoteSettings = { ...(defaults.quoteSettings || {}), ...(site.quoteSettings || {}) };
    site.reviewSettings = { ...(defaults.reviewSettings || {}), ...(site.reviewSettings || {}) };
    if (!site.heroBadge) site.heroBadge = { en: '', el: '' };
    const requestedPath = new URLSearchParams(location.search).get('next') || location.pathname;
    tab = Object.keys(privatePaths).find((key) => privatePaths[key] === requestedPath) || 'dash';
    if (privatePaths[tab] && location.pathname !== privatePaths[tab]) history.replaceState(null, '', privatePaths[tab]);
    shell();
    if (tab === 'customers') loadCustomers();
    loadQuotes();
    loadReviews();
    loadUReviews();
    clearInterval(pollT);
    pollT = setInterval(() => { if (!document.hidden && site && tab !== 'inbox') loadQuotes(true); }, 60000);
  }

  /* ---------- search the whole admin panel (pages, cards, settings, products, photos, showcase, quotes) ---------- */
  const SRCH_VIEWS = () => ({ hero: vHero, company: vCompany, links: vLinks, seo: vSeo, prices: vPrices, catalog: vCatalog, content: vContent, works: vWorks, cats: vCats, design: vDesign });
  const norm = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function srchIndex() {
    const out = [], seen = new Set();
    const add = (o) => { const k = o.kind + '|' + o.title + '|' + o.sub; if (!o.title || seen.has(k)) return; seen.add(k); o.hay = norm([o.title, o.sub, o.keys].join(' ')); out.push(o); };
    // 1. pages of the menu
    NAV.forEach(([head, items]) => items.forEach(([k, l, ic]) => add({ kind: 'Pages', title: l, sub: head, ic, go: { tab: k } })));
    // 2. every card title and field label on the settings pages
    const box = document.createElement('div');
    const keep = { editAlu, editIdx, editWork, editProd };
    editAlu = editIdx = editWork = editProd = null;
    Object.entries(SRCH_VIEWS()).forEach(([k, fn]) => {
      try { box.innerHTML = fn(); } catch (e) { return; }
      const page = NAV_NAME[k] || k;
      box.querySelectorAll('.card').forEach((card) => {
        const h = card.querySelector('h2'); const ht = h ? h.textContent.trim() : '';
        if (ht) add({ kind: 'Settings', title: ht, sub: page, ic: 'right', go: { tab: k, find: ht } });
        card.querySelectorAll('.fld > label, .fld > .lbl, .sw-row > span, label.check').forEach((l) => {
          const t = l.textContent.replace(/\s+/g, ' ').trim();
          if (t && t.length < 120) add({ kind: 'Settings', title: t, sub: page + (ht ? ' › ' + ht : ''), ic: 'right', go: { tab: k, find: t } });
        });
      });
    });
    editAlu = keep.editAlu; editIdx = keep.editIdx; editWork = keep.editWork; editProd = keep.editProd;
    // 3. products, systems, showcase photos
    (site.aluSystems || []).forEach((f, ci) => (f.products || []).forEach((x, pi) => add({ kind: 'Products', title: x.model || '(no name)', sub: [(x.name && x.name.en) || '', (f.name && f.name.en) || ''].filter(Boolean).join(' · '), keys: x.id, thumb: x.image, art: !x.image, go: { tab: 'catalog', alu: [ci, pi], fam: f.id } })));
    (site.products || []).forEach((x, i) => add({ kind: 'Products', title: x.model || '(no name)', sub: 'Profile Systems · ' + ((x.name && x.name.en) || ''), keys: x.id, thumb: x.image, go: { tab: 'catalog', prod: i } }));
    (site.systems || []).forEach((x, i) => add({ kind: 'Products', title: (x.name && x.name.en) || x.slug, sub: 'Category (website menu page)', keys: x.slug, thumb: x.image, go: { tab: 'catalog', sys: i } }));
    (site.works || []).forEach((w, i) => add({ kind: 'Showcase', title: (w.title && (w.title.en || w.title.el)) || 'Untitled', sub: ['Showcase photos', (w.place && w.place.en) || '', w.date || ''].filter(Boolean).join(' · '), thumb: (w.images || [])[0], go: { tab: 'works', work: i } }));
    (site.galleryCats || []).forEach((c) => add({ kind: 'Showcase', title: (c.name && c.name.en) || c.id, sub: 'Showcase categories', ic: 'tag', go: { tab: 'cats', find: (c.name && c.name.en) || '' } }));
    // 4. photos and files
    [...media, ...builtin].forEach((m) => add({ kind: 'Photos & files', title: m.name || m.path, sub: (m.builtin ? 'Built-in · ' : 'Uploaded · ') + m.path, keys: m.path, thumb: /\.(jpe?g|png|webp)$/i.test(m.path) ? m.path : '', ic: 'folder', go: { tab: 'media', find: m.name || m.path } }));
    // 5. quote requests (when they are loaded)
    (quotes || []).forEach((q) => { const c = qCust(q); add({ kind: 'Quotes', title: c.name || q.ref || 'Customer', sub: [q.ref, c.phone, c.email].filter(Boolean).join(' · '), keys: (q.items || []).map((it) => it.model).join(' '), ic: 'inbox', go: { tab: 'inbox', find: c.name || '' } }); });
    return out;
  }
  let srchIdx = null, srchSel = 0, srchRes = [];
  function srchOpen() {
    srchIdx = srchIndex();
    let m = document.getElementById('srch');
    if (!m) { m = document.createElement('div'); m.id = 'srch'; m.className = 'srch-m'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Search'); document.body.appendChild(m); }
    m.innerHTML = `<div class="srch-box"><div class="srch-bar"><button type="button" class="srch-back" data-srch="close" aria-label="Close search">‹</button>
        <label class="srch-in">${ni('search')}<input id="srch-q" type="search" autocomplete="off" placeholder="Search pages, settings, products, photos…" aria-label="Search"></label>
        <button type="button" class="srch-x" data-srch="clear" aria-label="Clear">${ni('x')}</button></div>
      <div class="srch-list" id="srch-list" role="listbox"></div></div>`;
    m.hidden = false;
    document.documentElement.classList.add('srch-on');
    srchShow('');
    setTimeout(() => { const i = document.getElementById('srch-q'); if (i) i.focus(); }, 30);
  }
  function srchClose() { const m = document.getElementById('srch'); if (m) { m.hidden = true; m.innerHTML = ''; } document.documentElement.classList.remove('srch-on'); }
  function srchHi(text, q) {
    const t = esc(text); if (!q) return t;
    const words = norm(q).split(/\s+/).filter(Boolean); const n = norm(text);
    const marks = [];
    words.forEach((w) => { let i = n.indexOf(w); if (i >= 0) marks.push([i, i + w.length]); });
    if (!marks.length) return t;
    marks.sort((a, b) => a[0] - b[0]);
    let out = '', p = 0;
    marks.forEach(([a, b]) => { if (a < p) return; out += esc(text.slice(p, a)) + '<mark>' + esc(text.slice(a, b)) + '</mark>'; p = b; });
    return out + esc(text.slice(p));
  }
  function srchShow(q) {
    const L = document.getElementById('srch-list'); if (!L) return;
    const words = norm(q).trim().split(/\s+/).filter(Boolean);
    let res;
    if (!words.length) res = srchIdx.filter((x) => x.kind === 'Pages');
    else {
      res = srchIdx.filter((x) => words.every((w) => x.hay.includes(w))).map((x) => { const tn = norm(x.title); const sc = (tn === norm(q).trim() ? -1 : tn.startsWith(words[0]) ? 0 : tn.includes(words[0]) ? 1 : 2) + (x.kind === 'Pages' ? -0.5 : 0) + (x.kind === 'Photos & files' ? 0.3 : 0); return [sc, x]; }).sort((a, b) => a[0] - b[0]).map((a) => a[1]).slice(0, 80);
    }
    srchRes = res; srchSel = 0;
    if (!res.length) { L.innerHTML = `<p class="srch-none">Nothing found for “${esc(q)}”. Try another word, e.g. phone, video, MU2600, price.</p>`; return; }
    // groups follow their best match (a product search shows Products first)
    const order = [...new Set(res.map((x) => x.kind))];
    let k = 0;
    L.innerHTML = order.map((g) => { const G = res.filter((x) => x.kind === g); if (!G.length) return ''; return `<section class="srch-g"><p>${esc(g)} <small>${G.length}</small></p>${G.map((x) => { const i = res.indexOf(x); k++; return `<button type="button" class="srch-r${i === 0 ? ' on' : ''}" data-srch="go" data-i="${i}" role="option"><span class="srch-ic">${x.thumb ? `<img src="${esc(src(x.thumb))}" alt="" loading="lazy">` : ni(x.ic || 'right')}</span><span class="srch-t"><b>${srchHi(x.title, q)}</b>${x.sub ? `<small>${srchHi(x.sub, q)}</small>` : ''}</span>${ni('right')}</button>`; }).join('')}</section>`; }).join('');
  }
  function srchGo(x) {
    srchClose();
    const g = x.go || {};
    tabTok++;
    editAlu = null; editIdx = null; editWork = null; editProd = null;
    tab = g.tab;
    if (g.alu) { editAlu = g.alu; if (g.fam) aluOpen.add(g.fam); }
    if (g.prod != null) editProd = g.prod;
    if (g.sys != null) editIdx = g.sys;
    if (g.work != null) editWork = g.work;
    setSide(false);
    renderTabs();
    const pt = $('#page-title'); if (pt) pt.textContent = NAV_NAME[tab] || '';
    const ed = $('#editor'); if (ed) ed.classList.remove('pg-out');
    renderEditor();
    scrollTo(0, 0);
    if (tab === 'inbox' && !quotes) return;
    if (g.find) {
      const want = norm(g.find);
      const el = $$('#editor h2, #editor .fld > label, #editor .fld > .lbl, #editor .sw-row > span, #editor label.check, #editor .pl-row > span:first-child, #editor .meta span, #editor .q-top b, #editor input[type=text]').find((n) => norm(n.value != null && n.tagName === 'INPUT' ? n.value : n.textContent).trim() === want) ||
        $$('#editor h2, #editor label, #editor .lbl, #editor .meta span, #editor .q-top b').find((n) => norm(n.textContent).includes(want));
      const box = el && (el.closest('.fld, .sw-row, .pl-row, .m, .q, .cat-row') || el.closest('.card'));
      if (box) { setTimeout(() => { box.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); box.classList.remove('srch-hit'); void box.offsetWidth; box.classList.add('srch-hit'); const inp = box.querySelector('input:not([type=checkbox]), textarea'); if (inp && !/^(media)$/.test(tab)) inp.focus({ preventScroll: true }); }, 60); }
    }
  }
  document.addEventListener('input', (e) => { if (e.target.id === 'srch-q') srchShow(e.target.value); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-srch]'); if (!b) { if (e.target.id === 'srch') srchClose(); return; }
    const a = b.dataset.srch;
    if (a === 'close') srchClose();
    else if (a === 'clear') { const i = document.getElementById('srch-q'); i.value = ''; srchShow(''); i.focus(); }
    else if (a === 'go') { const x = srchRes[+b.dataset.i]; if (x) srchGo(x); }
  });
  document.addEventListener('keydown', (e) => {
    const open = document.getElementById('srch') && !document.getElementById('srch').hidden;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (site) (open ? srchClose : srchOpen)(); return; }
    if (!open && e.key === '/' && site && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') && !document.activeElement.isContentEditable) { e.preventDefault(); srchOpen(); return; }
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); srchClose(); return; }
    const rows = $$('#srch-list .srch-r');
    if (!rows.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const cur = rows.findIndex((r) => r.classList.contains('on'));
      const nx = Math.max(0, Math.min(rows.length - 1, cur + (e.key === 'ArrowDown' ? 1 : -1)));
      rows.forEach((r, i) => r.classList.toggle('on', i === nx)); rows[nx].scrollIntoView({ block: 'nearest' });
    }
    if (e.key === 'Enter' && e.target.id === 'srch-q') { e.preventDefault(); const on = rows.find((r) => r.classList.contains('on')) || rows[0]; on.click(); }
  });
  let pollT = null;
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.documentElement.classList.contains('side-open')) setSide(false); });
  boot();
})();

// quotation: picking a product adds a line with its name and the price from the price list
document.addEventListener('change', (e) => {
  const sel = e.target.closest && e.target.closest('#qd-pick');
  if (!sel || !sel.value) return;
  const btn = document.querySelector('[data-act="qd-row"]');
  if (!btn) return;
  const label = sel.options[sel.selectedIndex].text.replace(/ · [^·]*$/, '');
  const price = sel.options[sel.selectedIndex].text.match(/ · \S+ ([\d.]+)$/);
  btn.click();
  const tr = document.querySelector('#qd-rows [data-row]:last-child');
  if (tr) {
    const ed = tr.querySelector('.qd-ed'); if (ed) ed.textContent = label;
    const pr = tr.querySelector('.qd-price'); if (pr && price) { pr.value = price[1]; pr.dispatchEvent(new Event('input', { bubbles: true })); }
    const sz = tr.querySelector('.qd-size'); if (sz) sz.focus();
  }
  sel.value = '';
});
