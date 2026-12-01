// Server-rendered home page content (English), placed inside <div id="app"> before the script runs.
// Search engines, link previews and visitors without JavaScript read this. When site.js runs, render()
// replaces the whole of #app with the interactive page, so the content never appears twice.
// While the script is loading, html.js hides this block (see .ssr in site.css), so the first screen looks
// exactly as before. Texts mirror the home page built by src/client/site.client.js (UI.en and the same data).

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const t = (o) => (o == null ? '' : typeof o === 'string' ? o : o.en || '');
const digits = (s) => String(s || '').replace(/\D/g, '');
const pad = (n) => String(n).padStart(2, '0');

// Every internal link goes through here. The site still navigates with #hash pages; this is the one place to
// change when pages get their own URLs.
const href = (target) => '#' + target;

// English labels, copied from UI.en in site.client.js
const L = {
  home: 'Home', m_systems: 'Aluminium Systems', products: 'Profile Systems', m_projects: 'Gallery', m_about: 'About Us',
  contact: 'Contact', get_quote: 'Get a quote', systems_eyebrow: 'Aluminium systems', view_all: 'View all systems',
  prod_eyebrow: 'Profile Systems', prod_title: 'Our profile models', view_all_prof: 'View all profile systems',
  prod_sub: 'We fabricate and install these aluminium profile systems to measure. Profiles are supplied by MUSKITA.',
  quick_links: 'Quick links', about: 'About', systems: 'Systems', gallery: 'Gallery', reviews: 'Reviews',
  contact_info: 'Contact info', follow: 'Follow us', rights: 'All rights reserved.', privacy_l: 'Privacy notice',
  discover: 'Discover more', about_eyebrow: 'About', gal_eyebrow: 'Latest work',
  gal_page_sub: 'New projects are added here as we complete them.',
  pg_sys_b: 'Windows, doors, sliding systems, glass and more. Pick a system to see how it works.',
  rv_h: 'Ratings and reviews', rv_see_all: 'See all reviews', qb_eyebrow: 'Get a quote', qb_h: 'Build your quotation',
  qb_lead: 'Choose your aluminium products, add the sizes and we prepare a written quotation for you.',
  quote_eyebrow: 'Contact', qb_talk: 'Prefer to talk to us?', phone: 'Phone', email: 'Email', address: 'Address',
  hours: 'Opening hours', view_models: 'View models', model1: 'model', models: 'models', qg_windows: 'Windows', qg_doors: 'Doors',
  find_eyebrow: 'Find it fast', find_h: 'What are you looking for?', jobs: 'jobs', free: 'Free, no obligation',
};

export function renderHomeSsr(S, tone) {
  const c = S.company || {};
  const sys = (S.systems || []).filter((s) => s && s.visible !== false && s.slug);
  const prods = (S.products || []).filter((x) => x && x.visible !== false && x.model);
  const groups = (S.productCats || []).map((g) => ({ id: g.id, name: t(g.name), list: prods.filter((x) => x.cat === g.id) })).filter((g) => g.list.length);
  const works = (S.works || []).filter((w) => w && (w.images || []).length);
  const sysCount = (slug) => (S.aluSystems || []).reduce((n, f) => n + (f.products || []).filter((p) => p.visible !== false && (p.sys || []).includes(slug)).length, 0);
  const tel = c.phone ? 'tel:+' + digits(c.phone).replace(/^00/, '') : '';
  const wa = digits(c.whatsapp || c.phone);
  const waHref = wa ? `https://wa.me/${wa}?text=${encodeURIComponent(`Hello ${c.name}, I would like some information.`)}` : '';
  const socials = Object.entries(c.socials || {}).filter(([, v]) => v && /^https?:\/\//i.test(v));
  const stats = (S.stats || []).filter((x) => String(x.value || '').trim()).slice(0, 3);
  const revs = [...(S.ureviews || []).filter((r) => r && r.text), ...(S.reviews || []).filter((r) => r && String(r.text || '').trim() && String(r.name || '').trim())];
  const rate5 = (r) => Math.min(5, Math.max(1, Math.round(+r.rating) || 5));
  const avg = revs.length ? revs.reduce((a, r) => a + rate5(r), 0) / revs.length : 0;
  const door = prods.find((x) => x.cat === 'doors') || prods[0];
  const addr = t(c.address);

  const a = (target, label, attrs = '') => `<a href="${esc(href(target))}"${attrs}>${label}</a>`;
  const out = [];

  // header and main navigation
  out.push(`<header class="ssr-hdr"><div class="wrap">
<a class="ssr-brand" href="${esc(href('top'))}"><img src="/img/${tone === 'dark' ? 'logo-light' : 'logo-dark'}.png" alt="${esc(c.name)}" width="98" height="46"></a>
<nav aria-label="Main"><ul class="ssr-nav">
<li>${a('top', L.home)}</li>
<li>${a('systems', L.m_systems)}${sys.length ? `<ul>${sys.map((s) => `<li>${a(s.slug, esc(t(s.name)))}</li>`).join('')}</ul>` : ''}</li>
${prods.length ? `<li>${a('products', L.products)}<ul>${prods.map((x) => `<li>${a(x.id, `${esc(x.model)} · ${esc(t(x.name))}`)}</li>`).join('')}</ul></li>` : ''}
<li>${a('gallery', L.m_projects)}</li>
<li>${a('reviews', L.reviews)}</li>
<li>${a('about-us', L.m_about)}</li>
<li>${a('quote', L.contact)}</li>
</ul></nav>
</div></header>`);

  out.push('<main>');

  // hero
  const sub = t(S.text.heroSub);
  out.push(`<section class="ssr-sec ssr-hero" id="top"><div class="wrap">
<p class="eyebrow">${esc(c.name)}</p>
<h1>${esc(t(S.text.heroTitle))} <span>${esc(t(S.text.heroAccent))}</span></h1>
${sub ? `<p>${esc(sub)}</p>` : ''}
<p class="ssr-links">${a('quote', L.get_quote)} ${a('systems', L.qg_windows)} ${door ? a(door.id, L.qg_doors) : a('products', L.qg_doors)}</p>
</div></section>`);

  // quick find
  if (sys.length) {
    out.push(`<section class="ssr-sec"><div class="wrap">
<p class="eyebrow">${L.find_eyebrow}</p><h2>${L.find_h}</h2>
<ul class="ssr-grid">${sys.map((s) => { const n = sysCount(s.slug); return `<li>${a(s.slug, `<b>${esc(t(s.name))}</b>`)}<span>${n ? `${n} ${L.models}` : esc(t(s.short))}</span></li>`; }).join('')}
${works.length ? `<li>${a('gallery', `<b>${L.m_projects}</b>`)}<span>${works.length} ${L.jobs}</span></li>` : ''}
<li>${a('quote', `<b>${L.get_quote}</b>`)}<span>${L.free}</span></li></ul>
</div></section>`);
  }

  // aluminium systems
  if (sys.length) {
    out.push(`<section class="ssr-sec" id="tz-systems"><div class="wrap">
<p class="eyebrow">${L.systems_eyebrow}</p><h2>${L.m_systems}</h2>
${t(S.text.systemsTitle) ? `<p><strong>${esc(t(S.text.systemsTitle))}</strong></p>` : ''}
<p>${esc(t(S.text.systemsSub) || L.pg_sys_b)}</p>
<ul class="ssr-grid">${sys.map((s, i) => `<li>${a(s.slug, `<small>${pad(i + 1)}</small> <b>${esc(t(s.name))}</b>`)}${t(s.short) ? `<span>${esc(t(s.short))}</span>` : ''}</li>`).join('')}</ul>
<p>${a('systems', L.view_all)}</p>
</div></section>`);
  }

  // profile systems
  if (groups.length) {
    out.push(`<section class="ssr-sec" id="products"><div class="wrap">
<p class="eyebrow">${L.prod_eyebrow}</p><h2>${L.prod_title}</h2><p>${L.prod_sub}</p>
${groups.map((g) => `<h3>${esc(g.name)} <small>(${g.list.length} ${g.list.length === 1 ? L.model1 : L.models})</small></h3>
<ul class="ssr-grid">${g.list.map((x) => `<li>${a(x.id, `<b>${esc(x.model)}</b> · ${esc(t(x.name))}`)}${t(x.short) ? `<span>${esc(t(x.short))}</span>` : ''}</li>`).join('')}</ul>`).join('\n')}
<p>${a('products', L.view_all_prof)}</p>
</div></section>`);
  }

  // about
  out.push(`<section class="ssr-sec" id="tz-about"><div class="wrap">
<p class="eyebrow">${L.about_eyebrow} ${esc(c.name)}</p><h2>${L.m_about}</h2>
${t(S.text.introTitle) ? `<p><strong>${esc(t(S.text.introTitle))}</strong></p>` : ''}
${t(S.text.introBody) ? `<p>${esc(t(S.text.introBody))}</p>` : ''}
${stats.length ? `<ul class="ssr-stats">${stats.map((x) => `<li><b>${esc(x.value)}</b> ${esc(t(x.label))}</li>`).join('')}</ul>` : ''}
<p>${a('about-us', L.discover)}</p>
</div></section>`);

  // gallery
  if (works.length) {
    out.push(`<section class="ssr-sec" id="tz-gallery"><div class="wrap">
<p class="eyebrow">${L.gal_eyebrow}</p><h2>${L.gallery}</h2><p>${L.gal_page_sub}</p>
<p>${a('gallery', L.discover)}</p>
</div></section>`);
  }

  // reviews
  out.push(`<section class="ssr-sec" id="reviews"><div class="wrap">
<p class="eyebrow">${L.reviews}</p><h2>${L.rv_h}</h2>
${revs.length ? `<p>${avg.toFixed(1)} / 5 · ${revs.length === 1 ? '1 review' : `${revs.length} reviews`}</p><p>${a('all-reviews', `${L.rv_see_all} (${revs.length})`)}</p>` : ''}
</div></section>`);

  // quotation and contact
  const lines = [
    c.phone ? `<li>${L.phone}: <a href="${esc(tel)}">${esc(c.phone)}</a></li>` : '',
    waHref ? `<li>WhatsApp: <a href="${esc(waHref)}" rel="noopener">${esc(c.phone || '+' + wa)}</a></li>` : '',
    c.email ? `<li>${L.email}: <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>` : '',
    addr ? `<li>${L.address}: ${esc(addr)}</li>` : '',
    t(c.hours) ? `<li>${L.hours}: ${esc(t(c.hours))}</li>` : '',
  ].filter(Boolean);
  out.push(`<section class="ssr-sec" id="quote"><div class="wrap">
<p class="eyebrow">${L.qb_eyebrow}</p><h2>${L.qb_h}</h2><p>${L.qb_lead}</p>
${lines.length ? `<h3>${L.qb_talk}</h3><ul class="ssr-contact">${lines.join('')}</ul>` : ''}
</div></section>`);

  out.push('</main>');

  // footer
  out.push(`<footer class="ssr-foot"><div class="wrap">
<p>${esc(t(S.text.tagline))}</p>
<nav aria-label="${L.quick_links}"><ul class="ssr-nav">
<li>${a('top', L.home)}</li><li>${a('about-us', L.about)}</li><li>${a('systems', L.systems)}</li>${prods.length ? `<li>${a('products', L.products)}</li>` : ''}<li>${a('gallery', L.gallery)}</li><li>${a('reviews', L.reviews)}</li><li>${a('quote', L.contact)}</li><li>${a('privacy', L.privacy_l)}</li>
</ul></nav>
${socials.length ? `<p>${L.follow}: ${socials.map(([k, v]) => `<a href="${esc(v)}" rel="noopener">${esc(k.charAt(0).toUpperCase() + k.slice(1))}</a>`).join(' · ')}</p>` : ''}
<p>© ${new Date().getFullYear()} ${esc(c.name)}. ${L.rights}</p>
</div></footer>`);

  return `<div class="ssr">${out.join('\n')}</div>`;
}
