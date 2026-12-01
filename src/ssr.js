// Server-rendered home page content (English), placed inside <div id="app"> before the script runs.
// Search engines, link previews and visitors without JavaScript read this. When site.js runs, render()
// replaces the whole of #app with the interactive page, so the content never appears twice.
// While the script is loading, html.js hides this block (see .ssr in site.css), so the first screen looks
// exactly as before. Texts mirror the home page built by src/client/site.client.js (BT.en, UI.en and the same data).

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const t = (o) => (o == null ? '' : typeof o === 'string' ? o : o.en || '');
const digits = (s) => String(s || '').replace(/\D/g, '');
const pad = (n) => String(n).padStart(2, '0');

// Every internal link goes through here. The site still navigates with #hash pages; this is the one place to
// change when pages get their own URLs.
const href = (target) => '#' + target;

// English texts, copied from BT.en / UI.en in site.client.js
const L = {
  start: 'Start Your Project', explore: 'Explore Our Solutions', systems: 'Aluminium Systems', products: 'Profile Systems',
  residential: 'Residential', commercial: 'Commercial', work: 'Our work', about: 'About Us', reviews: 'Reviews', contact: 'Contact',
  process: 'Our process', privacy: 'Privacy notice', rights: 'All rights reserved.', follow: 'Follow us',
  intro_h: 'More Than Products. Complete Solutions.',
  intro_p1: 'Windows, doors and glass systems are only part of a project. The rest is choosing well, measuring right, coordinating every trade and keeping you informed until the last panel is in place.',
  intro_p2: 'We combine our own team with a network of specialist partners, and you keep one point of contact from the first consultation to handover.',
  who: [['Our team', 'Your point of contact, product guidance, site visits and measurements, the written quotation and coordination of the whole project.'], ['Specialist partners', 'Where a project needs specialist work, we bring in partners we work with. We coordinate them for you.'], ['Always clear', 'Before work starts we confirm in writing what is included and who carries out each part.']],
  res_h: 'Homes, villas and apartments', res_b: 'New builds and renovations: windows, sliding and folding doors, entrances, glass railings and more, coordinated from the first visit to handover.', res_cta: 'Plan Your Home Project',
  com_h: 'Offices, shops and developments', com_b: 'Shopfronts, entrances, office partitions, curtain walls and façades, with technical confirmation in writing and one point of contact for your project team.', com_cta: 'Discuss a Commercial Project',
  ex_h: 'Find the right system', ex_sub: 'Choose a type of opening to see the systems we supply and install, how they work and their technical data where it is published.', models: 'models',
  mat_h: 'Profiles, glass and finishes', mat_prof: 'Profile systems by MUSKITA. Technical values on each model are copied from MUSKITA’s published product information and confirmed for your project.', mat_ral: 'Other RAL colours on request.',
  finishes: ['White', 'Black', 'Anthracite grey', 'Silver (anodised)', 'Bronze', 'Wood effect'], glass: ['Double glazed', 'Triple glazed', 'Laminated safety glass', 'Tempered glass', 'Frosted glass'],
  pr_h: 'From consultation to handover', pr_sub: 'One coordinated journey. Every project is different, so we only include the stages your project needs.',
  pr: [['Consultation', 'We listen to what you want to achieve, look at photos or plans and advise on suitable systems.'], ['Planning', 'We visit, measure and agree the scope, options and budget with you.'], ['Technical confirmation', 'Systems, sizes, finishes and glass are confirmed in writing before anything is ordered.'], ['Sourcing / fabrication', 'Profiles, glass and hardware are sourced and fabricated to measure, by our team or specialist partners.'], ['Installation', 'Installation is planned and coordinated with you and, where needed, your builder or architect.'], ['Handover', 'We check the finished work with you and hand over the project.']],
  why_h: 'One partner for the whole project',
  why: [['One point of contact', 'One person who knows your project and answers your questions.'], ['Coordinated project management', 'Measurements, orders, partners and installation planned as one project.'], ['Our team and a specialist network', 'Our own capabilities, plus specialist partners where the work needs them.'], ['Clear communication', 'English or Greek, by phone, WhatsApp or email, with written quotations.'], ['Residential and commercial', 'Homes and apartments as well as offices, shops and developments.']],
  enq_h: 'Tell us about your project', enq_lead: 'Add the systems you are thinking about, sizes if you know them, and a few details. We reply with advice and a written quotation.',
  phone: 'Phone', email: 'Email', address: 'Address', hours: 'Opening hours', insp: 'Inspiration', real: 'Completed project',
};

const builtIn = (p) => /^\/?img\//.test(String(p || ''));
const isReal = (w) => (w.kind ? w.kind === 'project' : !(w.images || []).every(builtIn));

export function renderHomeSsr(S, tone) {
  const c = S.company || {};
  const sys = (S.systems || []).filter((s) => s && s.visible !== false && s.slug);
  const prods = (S.products || []).filter((x) => x && x.visible !== false && x.model);
  const works = (S.works || []).filter((w) => w && (w.images || []).length);
  const sysCount = (slug) => (S.aluSystems || []).reduce((n, f) => n + (f.products || []).filter((p) => p.visible !== false && (p.sys || []).includes(slug)).length, 0);
  const tel = c.phone ? 'tel:+' + digits(c.phone).replace(/^00/, '') : '';
  const wa = digits(c.whatsapp || c.phone);
  const waHref = wa ? `https://wa.me/${wa}?text=${encodeURIComponent(`Hello ${c.name}, I would like some information.`)}` : '';
  const socials = Object.entries(c.socials || {}).filter(([, v]) => v && /^https?:\/\//i.test(v));
  const addr = t(c.address);
  const a = (target, label) => `<a href="${esc(href(target))}">${label}</a>`;
  const out = [];

  out.push(`<header class="ssr-hdr"><div class="wrap">
<a class="ssr-brand" href="${esc(href('top'))}"><img src="/img/${tone === 'dark' ? 'logo-light' : 'logo-dark'}.png" alt="${esc(c.name)}" width="98" height="46"></a>
<nav aria-label="Main"><ul class="ssr-nav">
<li>${a('explorer', L.systems)}</li><li>${a('residential', L.residential)}</li><li>${a('commercial', L.commercial)}</li><li>${a('projects', L.work)}</li><li>${a('about-us', L.about)}</li><li>${a('quote', L.start)}</li>
</ul></nav>
</div></header>`);
  out.push('<main>');

  out.push(`<section class="ssr-sec ssr-hero" id="top"><div class="wrap">
<p class="eyebrow">${esc(c.name)}</p>
<h1>${esc(t(S.text.heroTitle))}</h1>
${t(S.text.heroAccent) ? `<p><strong>${esc(t(S.text.heroAccent))}</strong></p>` : ''}
${t(S.text.heroSub) ? `<p>${esc(t(S.text.heroSub))}</p>` : ''}
<p class="ssr-links">${a('quote', L.start)} ${a('explorer', L.explore)}</p>
</div></section>`);

  out.push(`<section class="ssr-sec" id="about"><div class="wrap">
<h2>${L.intro_h}</h2><p>${L.intro_p1}</p><p>${L.intro_p2}</p>
<ul class="ssr-grid">${L.who.map(([h, p]) => `<li><b>${h}</b><span>${p}</span></li>`).join('')}</ul>
<p>${a('about-us', L.about)}</p>
</div></section>`);

  out.push(`<section class="ssr-sec"><div class="wrap">
<h2>${L.res_h}</h2><p>${L.res_b}</p><p class="ssr-links">${a('quote', L.res_cta)} ${a('residential', L.residential)}</p>
<h2>${L.com_h}</h2><p>${L.com_b}</p><p class="ssr-links">${a('quote', L.com_cta)} ${a('commercial', L.commercial)}</p>
</div></section>`);

  if (sys.length) {
    out.push(`<section class="ssr-sec" id="explorer"><div class="wrap">
<h2>${L.ex_h}</h2><p>${L.ex_sub}</p>
<ul class="ssr-grid">${sys.map((s, i) => { const n = sysCount(s.slug); return `<li>${a(s.slug, `<small>${pad(i + 1)}</small> <b>${esc(t(s.name))}</b>`)}<span>${esc(t(s.short))}${n ? ` · ${n} ${L.models}` : ''}</span></li>`; }).join('')}</ul>
<p class="ssr-links">${(S.aluSystems || []).length ? a('aluminium-systems', 'MUSKITA catalogue') : ''} ${prods.length ? a('products', L.products) : ''}</p>
</div></section>`);
  }

  out.push(`<section class="ssr-sec" id="studio"><div class="wrap">
<h2>${L.mat_h}</h2><p>${L.mat_prof}</p>
<h3>Finishes</h3><p>${L.finishes.join(' · ')}. ${L.mat_ral}</p>
<h3>Glass</h3><p>${L.glass.join(' · ')}.</p>
</div></section>`);

  out.push(`<section class="ssr-sec" id="process"><div class="wrap">
<h2>${L.pr_h}</h2><p>${L.pr_sub}</p>
<ol class="ssr-steps">${L.pr.map(([h, p]) => `<li><b>${h}</b> — ${p}</li>`).join('')}</ol>
</div></section>`);

  if (works.length) {
    const W = [...works.filter(isReal), ...works.filter((w) => !isReal(w))].slice(0, 6);
    out.push(`<section class="ssr-sec" id="projects"><div class="wrap">
<h2>${L.work}</h2>
<ul class="ssr-grid">${W.map((w) => `<li><b>${esc(t(w.title))}</b><span>${isReal(w) ? L.real : L.insp}${isReal(w) && t(w.place) ? ' · ' + esc(t(w.place)) : ''}</span></li>`).join('')}</ul>
<p>${a('gallery', 'View the gallery')}</p>
</div></section>`);
  }

  out.push(`<section class="ssr-sec" id="why"><div class="wrap">
<h2>${L.why_h}</h2>
<ul class="ssr-grid">${L.why.map(([h, p]) => `<li><b>${h}</b><span>${p}</span></li>`).join('')}</ul>
</div></section>`);

  const lines = [
    c.phone ? `<li>${L.phone}: <a href="${esc(tel)}">${esc(c.phone)}</a></li>` : '',
    waHref ? `<li>WhatsApp: <a href="${esc(waHref)}" rel="noopener">${esc(c.phone || '+' + wa)}</a></li>` : '',
    c.email ? `<li>${L.email}: <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>` : '',
    addr ? `<li>${L.address}: ${esc(addr)}</li>` : '',
    t(c.hours) ? `<li>${L.hours}: ${esc(t(c.hours))}</li>` : '',
  ].filter(Boolean);
  out.push(`<section class="ssr-sec" id="quote"><div class="wrap">
<h2>${L.enq_h}</h2><p>${L.enq_lead}</p>
${lines.length ? `<ul class="ssr-contact">${lines.join('')}</ul>` : ''}
</div></section>`);
  out.push('</main>');

  out.push(`<footer class="ssr-foot"><div class="wrap">
<p>${esc(t(S.text.tagline))}</p>
<nav aria-label="Footer"><ul class="ssr-nav">
<li>${a('residential', L.residential)}</li><li>${a('commercial', L.commercial)}</li><li>${a('explorer', L.systems)}</li>${prods.length ? `<li>${a('products', L.products)}</li>` : ''}<li>${a('process', L.process)}</li><li>${a('gallery', L.work)}</li><li>${a('reviews', L.reviews)}</li><li>${a('quote', L.contact)}</li><li>${a('privacy', L.privacy)}</li>
</ul></nav>
${socials.length ? `<p>${L.follow}: ${socials.map(([k, v]) => `<a href="${esc(v)}" rel="noopener">${esc(k.charAt(0).toUpperCase() + k.slice(1))}</a>`).join(' · ')}</p>` : ''}
<p>© ${new Date().getFullYear()} ${esc(c.name)}. ${L.rights}</p>
</div></footer>`);

  return `<div class="ssr">${out.join('\n')}</div>`;
}
