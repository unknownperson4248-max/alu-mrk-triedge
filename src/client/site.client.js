/* Alu MRK TriEdge — public site script. Renders everything from window.SITE (saved by the admin panel). */
(() => {
  'use strict';
  let S = window.SITE;
  const PREVIEW = new URLSearchParams(location.search).has('preview');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => matchMedia('(max-width: 1100px)').matches;
  const canHover = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

  let lang = '';
  try { lang = localStorage.getItem('lang') || ''; } catch (e) {}
  if (lang !== 'en' && lang !== 'el') {
    const prefs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']).map((x) => String(x).toLowerCase().slice(0, 2));
    lang = prefs.find((x) => x === 'el' || x === 'en') || 'en';
  }

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t = (o) => (o == null ? '' : typeof o === 'string' ? o : o[lang] || o.en || '');
  const src = (p) => (!p ? '' : /^https?:\/\//.test(p) ? p : '/' + String(p).replace(/^\//, ''));
  const pad = (n) => String(n).padStart(2, '0');
  const digits = (s) => String(s || '').replace(/\D/g, '');
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  const UI = {
    en: {
      systems: 'Systems', engineering: 'Engineering', about: 'About', contact: 'Contact', quote: 'Request a quote', menu: 'Menu', search: 'Search', close: 'Close',
      main_menu: 'Main menu', m_systems: 'Aluminium Systems', m_engineering: 'Engineering & Quality', m_about: 'About Us', m_contact: 'Contact', view_all: 'View all systems',
      call: 'Call', leadership: 'Leadership',
      ask_price: 'Ask the price', ask_wa_msg: 'Hello {c}, I would like the price for this:', wa_note: 'Opens WhatsApp with the message ready. You only need to press send.',
      products: 'Profile Systems', m_products: 'Profile Systems', prod_eyebrow: 'Profile Systems', view_all_prof: 'View all profile systems', prod_title: 'Our profile models', prod_sub: 'We fabricate and install these aluminium profile systems to measure. Profiles are supplied by MUSKITA.', prod_maker: 'Profile manufacturer: MUSKITA',
      details: 'Details', cart: 'Cart', cart_add: 'Add to cart', cart_added: '{m} added to your cart', acct: 'My account', acct_login: 'Log in', acct_reg: 'Create account', acct_out: 'Log out', acct_name: 'Full name', acct_email: 'Email', acct_phone: 'Phone (with country code)', acct_pw: 'Password (8+ characters)', acct_hi: 'Hello, {n}', acct_reqs: 'My requests', acct_none: 'No requests yet. Add products to your cart and send a request.', acct_err: 'Wrong email or password.', acct_exists: 'This email already has an account. Log in instead.', acct_inv: 'Please fill in your name, a valid email and a password of 8+ characters.', acct_many: 'Too many tries. Please wait an hour.', acct_why: 'Log in to keep your details filled in and see your requests.', m_alsys: 'MUSKITA Systems', al_h1: 'Aluminium Systems', alsys_eyebrow: 'MUSKITA systems we fabricate & install', alsys_sub: 'Ten families of MUSKITA aluminium systems, from minimal sliding glass walls to fences and pergolas. Choose a system to see its models and technical data.', alsys_all: 'All MUSKITA systems', al_products: 'models', al_product1: 'model', al_versions: 'Versions', al_order: 'Values in order:', al_more: 'More in this system', al_ask: 'Ask about this system', al_tag: 'Aluminium system', add_quote: 'Add to quotation', added_quote: 'Added to your quotation', tech_data: 'Technical data', tech_source: 'Source: MUSKITA product information. Values vary by version and configuration; we confirm the exact figures for your project.', tech_on_request: 'Technical details on request.', colours: 'Colours & finishes', all_products: 'All models',
      qb_title: 'Request a quotation', qb_sub: 'Add every door, window or system you need. We review the measurements and send you a written quotation.',
      qb_step1: 'Products', qb_step2: 'Details', qb_step3: 'Review', qb_product: 'Product {n}', qb_edit_product: 'Edit product {n}',
      qb_cat: 'Product category', qb_model: 'Model', qb_model_other: 'Other / not sure', qb_choose: 'Choose…', qb_width: 'Width (mm)', qb_height: 'Height (mm)', qb_qty: 'Quantity',
      qb_colour: 'Colour / finish', qb_glass: 'Glass type', qb_glass_thk: 'Glass thickness', qb_glass_thk_ph: 'e.g. 4-16-4', qb_opening: 'Opening type', qb_specs: 'Additional specifications', qb_specs_ph: 'Handles, locks, mosquito nets, thresholds…', qb_notes: 'Notes', qb_notes_ph: 'Anything else we should know about this item',
      qb_files: 'Photo or drawing (optional)', qb_files_hint: 'JPG, PNG or PDF, up to 10 MB, max 3 files.', qb_add_file: 'Add file', qb_uploading: 'Uploading…',
      qb_add: 'Add to quotation', qb_save: 'Save changes', qb_cancel: 'Cancel', qb_add_more: 'Add another product', qb_edit: 'Edit', qb_remove: 'Remove', qb_continue: 'Continue', qb_back: 'Back', qb_review: 'Review request', qb_submit: 'Send quotation request',
      qb_list: 'Your quotation ({n})', qb_empty: 'No products added yet.', qb_need: 'Please enter width, height and quantity.', qb_measure: 'I don’t know the size or colour', qb_measure_sub: 'Size is optional. We visit, measure and help you choose. Know the exact size? Switch this off and add it.', qb_measure_s: 'Size: we measure on site', qb_need_qty: 'Please enter how many you need.', qb_need_items: 'Add at least one product first.',
      qb_fullname: 'Full name', qb_email: 'Email', qb_phone: 'Phone (with country code)', qb_phone_ph: '+357 99 000000', qb_company: 'Company name', qb_location: 'Project location', qb_ptype: 'Project type', qb_msg: 'Additional message', optional: 'optional',
      qb_privacy: 'I agree that {c} uses these details only to answer my quotation request.', qb_privacy_note: 'We use your details only to prepare and send your quotation. We do not share them with anyone else.',
      qb_err_name: 'Please enter your full name.', qb_err_email: 'Please enter a valid email address.', qb_err_phone: 'Please enter your phone number with the country code, e.g. +357.', qb_err_privacy: 'Please accept the privacy notice.',
      qb_customer: 'Customer details', qb_done_title: 'Thank you, your request has been sent.', qb_done_body: 'Your reference is {r}. We will review your products and measurements and contact you with a written quotation.', qb_done_wa: 'Also send it on WhatsApp', qb_new: 'Start a new request', qb_wa_msg: 'Hello {c}, I have sent quotation request {r}.',
      qb_sending: 'Sending…', qb_err_send: 'Your request could not be sent. Please try again, or contact us by phone or WhatsApp.', qb_err_file: 'This file could not be uploaded. Use JPG, PNG or PDF up to 10 MB.', qb_items_n: '{n} products', qb_item_1: '1 product',
      qb_eyebrow: 'Get a quote', qb_h: 'Build your quotation', qb_lead: 'Choose your aluminium products, add the sizes and we prepare a written quotation for you.',
      qb_tile_sub: 'Made to measure', qg_doors: 'Doors', qg_windows: 'Windows', qg_sliding: 'Sliding systems', qg_glass: 'Glass', qg_custom: 'Custom solution', qb_other_cat: 'Something else? Tell us what you need.',
      qb_choose_prod: 'Choose product', qb_choose_model: 'Choose model', qb_change: 'Change', qb_not_sure: 'Not sure / other', qb_not_sure_sub: 'We help you choose the right system.',
      qb_sec_size: 'Measurements', qb_sec_finish: 'Colour, glass & opening', qb_sec_extra: 'Extra details', qb_qty_s: 'Qty', qb_pcs: '{n} pcs', qb_added: 'Added', qb_dup: 'Duplicate',
      qb_list_t: 'Your quotation list', qb_cont_details: 'Continue to your details', qb_sec_contact: 'Contact details', qb_sec_project: 'About the project', qb_cc: 'Country code',
      qb_need_prod: 'Please choose a product.', qb_pname: 'Product name', qb_pname_ph: 'e.g. glass railing, pergola', qb_describe: 'Describe what you need', qb_describe_ph: 'e.g. pergola for the garden, about 4 m wide, black. Not sure? Just tell us the idea.', qb_size_opt: 'optional', qb_size_hint: 'Size is optional. Leave it empty if you don’t know it.', qb_need_pname: 'Please write the product you need.', qb_width_s: 'Width', qb_height_s: 'Height', qb_more: 'Notes, extras or a photo', qb_need_model: 'Please choose a model, or “Not sure”.', qb_talk: 'Prefer to talk to us?',
      colour_opts: ['White', 'Black', 'Anthracite grey', 'Silver (anodised)', 'Bronze', 'Wood effect', 'Other RAL colour (write in notes)', 'Not sure'],
      glass_opts: ['Double glazed', 'Triple glazed', 'Single glass', 'Laminated safety glass', 'Tempered glass', 'Frosted glass', 'No glass', 'Not sure'],
      opening_opts: ['Sliding', 'Lift & slide', 'Hinged / casement', 'Tilt & turn', 'Folding', 'Fixed', 'Not sure'],
      ptype_opts: ['New house', 'Renovation', 'Apartment building', 'Office / commercial', 'Other'],
      rev_title_f: 'Review title', rev_project: 'Project or product (optional)', rev_photos: 'Project photos (optional)', rev_photos_hint: 'Up to 3 photos.',
      reviews: 'Reviews', rev_title: 'What our clients say', rev_title_empty: 'Worked with us?', rev_empty: 'Tell others about your experience. Your review appears here after we check it.',
      rev_write: 'Write a review', rev_count: '{n} reviews', rev_one: '1 review', rev_form_title: 'Your review', rev_rating: 'Your rating', rev_text: 'Your experience', rev_place: 'Area / city (optional)',
      rv_h: 'Ratings and reviews', rv_rate: 'Rate our work', rv_rate_sub: 'Tell others what you think', rv_see_all: 'See all reviews', rv_empty_g: 'No reviews yet. Be the first to tell others about your experience.',
      rv_helpful_n: '{n} people found this helpful', rv_helpful_1: '1 person found this helpful', rv_was: 'Was this review helpful?', yes: 'Yes', no: 'No',
      rv_verified: 'Verified customer', rv_reply_from: 'Response from {c}', rv_edited: 'Edited', rv_more: 'More options', rv_report: 'Report review', rv_reported: 'Thank you. We will check this review.',
      rv_signin_t: 'Sign in to write a review', rv_signin_b: 'Use your Google account. You can write one review and edit or delete it at any time.', rv_privacy: 'Your Google name and photo are shown with your review. Your email is never shown.',
      rv_posting_as: 'Posting publicly as', rv_signout: 'Sign out', rv_signed_out: 'You are signed out.', rv_your: 'Your review', rv_edit: 'Edit your review', rv_delete: 'Delete', rv_sure: 'Sure?',
      rv_post: 'Post review', rv_update: 'Update review', rv_live: 'Thank you! Your review is now on the website.', rv_updated: 'Your review was updated.', rv_deleted: 'Your review was deleted.',
      rv_desc_ph: 'Describe your experience (at least 10 characters)', rv_need: 'Please choose a rating and write at least 10 characters.', rv_err_login: 'Sign-in did not work. Please try again.',
      rv_sort_rel: 'Most relevant', rv_sort_new: 'Newest', rv_none_filter: 'No reviews with this rating yet.', rv_page_sub: 'Reviews from customers signed in with a Google account.', rv_photo_n: 'Photo {n}', rv_hidden: 'This review is hidden by the company.',
      rev_send: 'Send review', rev_thanks: 'Thank you! Your review will appear on the website after we check it.', rev_need: 'Please choose a rating, add your name and write a few words.',
      help: 'Need help?', help_quote: 'Request a quote', help_email: 'Email us', help_call: 'Call us', close_help: 'Close',
      gal_eyebrow: 'Latest work', gal_title: 'Recently completed projects', gal_view: 'View full gallery', gallery: 'Gallery', all: 'All', new_label: 'New',
      gal_page_title: 'Our work', gal_page_sub: 'New projects are added here as we complete them.', back_home: 'Back to website', no_work: 'No projects in this category yet.', photos: 'photos', home: 'Home', projects: 'Projects', m_projects: 'Gallery', get_quote: 'Get a quote',
      proj_eyebrow: 'Our projects', proj_title: 'Iconic projects. Lasting impact.', proj_body: 'A selection of our aluminium and glass work for homes, offices and shops.', view_projects: 'View all projects',
      band_title: 'Let’s build something great together', band_body: 'Get a free consultation and quote today.', contact_us: 'Contact us', quick_links: 'Quick links', follow: 'Follow us', contact_info: 'Contact info',
      search_ph: 'Search, e.g. sliding doors', no_results: 'No results for “{q}”.', popular: 'Popular searches', chips: ['Sliding', 'Windows', 'Doors', 'Folding', 'Glass'],
      hero_eyebrow: 'Windows · Doors · Glass', explore_systems: 'Explore our products', watch: 'Watch video',
      discover: 'Discover more', privacy_l: 'Privacy notice', privacy_upd: 'Last updated', privacy_read: 'Read our privacy notice', model1: 'model', models: 'models', view_models: 'View models', choose_model: 'Choose a model to see its details or add it to your quotation.', pg_sys_b: 'Windows, doors, sliding systems, glass and more. Pick a system to see how it works.', pg_prod_h: 'Discover our profile systems', pg_gal_h: 'Projects we have completed', ab_title: 'About us', ab_more: 'More about us', ab_values: 'What we stand for', ab_how: 'How we work', ab_how_sub: 'One team from the first measurement to the final seal.', ab_s1: 'Measure', ab_s1b: 'We visit, survey and measure every opening on site.', ab_s2: 'Design', ab_s2b: 'We choose the right system, glass and finish with you.', ab_s3: 'Fabricate', ab_s3b: 'Your windows and doors are made to measure.', ab_s4: 'Install', ab_s4b: 'Our own team installs and seals everything.', ab_partner: 'Our profiles', ab_partner_b: 'We work with aluminium profile systems supplied by MUSKITA.', ab_partner_l: 'See the profile systems', ab_cta_b: 'Tell us about your project and get a written quotation.', about_eyebrow: 'About', survey: 'Book a free site survey', systems_eyebrow: 'Aluminium systems', explore: 'Explore system',
      all_systems: 'All systems', system_n: 'System {n} / {t}', overview: 'Overview', features: 'Features', specs: 'Specifications',
      config: 'Configurator', gallery: 'Gallery', related: 'Related systems', applications: 'Applications',
      on_request: 'On request', specs_note: 'Values depend on the size and design of each project. Ask us for the technical sheet.',
      consult: 'Request technical consultation', brochure: 'Download brochure', whatsapp: 'WhatsApp',
      panels: 'Panels', leaves: 'Leaves', sashes: 'Sashes', columns: 'Columns', rows: 'Rows', open: 'Opening', type: 'Type',
      sliding: 'Sliding', casement: 'Casement', single: 'Single', double: 'Double',
      clear_opening: 'Clear opening', glass_panes: 'Glass panes', front: 'Front view', plan: 'Plan view', motor: 'Motor',
      illustrative: 'Illustration only. We design the final configuration around your opening.',
      cta_title: 'Need advice for your project?', cta_body: 'Send us your sizes or drawings and we will suggest the right system.',
      eng_eyebrow: 'Engineering', eng_title: 'Quality you can’t see, but will feel.', eng_body: 'A section through a thermal-break aluminium window. Tap a part to see what it does.',
      exterior: 'EXTERIOR', interior: 'INTERIOR',
      why_eyebrow: 'Why choose us', why_title: 'Precision from survey to installation.',
      tst_eyebrow: 'Clients', tst_title: 'What our clients say',
      quote_eyebrow: 'Contact', quote_title: 'Request a quote', quote_body: 'Tell us about your project. We will contact you to arrange a free site survey.',
      form_title: 'Project details', name: 'Name', phone: 'Phone', email: 'Email', area: 'Area / city', system: 'System', other: 'Other / not sure',
      message: 'Message', msg_ph: 'Sizes, number of openings, timeline…', send: 'Send request', sending: 'Sending…',
      sent: 'Thank you. Your request has been sent. We will contact you soon.', send_err: 'Could not send. Please call or message us on WhatsApp.',
      required: 'Please add your name and phone number.', or_wa: 'Send on WhatsApp',
      address: 'Address', hours: 'Opening hours', rights: 'All rights reserved.', company: 'Company', zoom: 'Tap to zoom',
      wa_hello: 'Hello {c}, I would like a quote.', wa_system: 'Hello {c}, I am interested in {s}.',
    },
    el: {
      systems: 'Συστήματα', engineering: 'Τεχνολογία', about: 'Εταιρεία', contact: 'Επικοινωνία', quote: 'Ζητήστε προσφορά', menu: 'Μενού', search: 'Αναζήτηση', close: 'Κλείσιμο',
      main_menu: 'Κύριο μενού', m_systems: 'Συστήματα αλουμινίου', m_engineering: 'Τεχνολογία & ποιότητα', m_about: 'Η εταιρεία', m_contact: 'Επικοινωνία', view_all: 'Όλα τα συστήματα',
      call: 'Κλήση', leadership: 'Διοίκηση',
      ask_price: 'Ρωτήστε τιμή', ask_wa_msg: 'Γεια σας, θα ήθελα την τιμή για αυτό:', wa_note: 'Ανοίγει το WhatsApp με έτοιμο μήνυμα. Πατήστε μόνο αποστολή.',
      products: 'Συστήματα προφίλ', m_products: 'Συστήματα προφίλ', prod_eyebrow: 'Συστήματα προφίλ', view_all_prof: 'Όλα τα συστήματα προφίλ', prod_title: 'Τα μοντέλα προφίλ μας', prod_sub: 'Κατασκευάζουμε και τοποθετούμε αυτά τα συστήματα προφίλ αλουμινίου στα μέτρα σας. Τα προφίλ προμηθεύει η MUSKITA.', prod_maker: 'Κατασκευαστής προφίλ: MUSKITA',
      details: 'Λεπτομέρειες', cart: 'Καλάθι', cart_add: 'Στο καλάθι', cart_added: 'Το {m} μπήκε στο καλάθι σας', acct: 'Ο λογαριασμός μου', acct_login: 'Σύνδεση', acct_reg: 'Νέος λογαριασμός', acct_out: 'Αποσύνδεση', acct_name: 'Ονοματεπώνυμο', acct_email: 'Email', acct_phone: 'Τηλέφωνο (με κωδικό χώρας)', acct_pw: 'Κωδικός (8+ χαρακτήρες)', acct_hi: 'Γεια σας, {n}', acct_reqs: 'Τα αιτήματά μου', acct_none: 'Δεν υπάρχουν αιτήματα ακόμη. Βάλτε προϊόντα στο καλάθι και στείλτε αίτημα.', acct_err: 'Λάθος email ή κωδικός.', acct_exists: 'Υπάρχει ήδη λογαριασμός με αυτό το email. Συνδεθείτε.', acct_inv: 'Συμπληρώστε όνομα, σωστό email και κωδικό 8+ χαρακτήρων.', acct_many: 'Πολλές προσπάθειες. Δοκιμάστε σε μία ώρα.', acct_why: 'Συνδεθείτε για να μένουν συμπληρωμένα τα στοιχεία σας και να βλέπετε τα αιτήματά σας.', m_alsys: 'Συστήματα MUSKITA', al_h1: 'Συστήματα αλουμινίου', alsys_eyebrow: 'Συστήματα MUSKITA που κατασκευάζουμε & τοποθετούμε', alsys_sub: 'Δέκα οικογένειες συστημάτων αλουμινίου MUSKITA, από minimal συρόμενα υαλοστάσια έως περιφράξεις και πέργκολες. Επιλέξτε σύστημα για να δείτε τα μοντέλα και τα τεχνικά στοιχεία.', alsys_all: 'Όλα τα συστήματα MUSKITA', al_products: 'μοντέλα', al_product1: 'μοντέλο', al_versions: 'Εκδόσεις', al_order: 'Τιμές με τη σειρά:', al_more: 'Περισσότερα σε αυτό το σύστημα', al_ask: 'Ρωτήστε για αυτό το σύστημα', al_tag: 'Σύστημα αλουμινίου', add_quote: 'Προσθήκη στην προσφορά', added_quote: 'Προστέθηκε στην προσφορά σας', tech_data: 'Τεχνικά στοιχεία', tech_source: 'Πηγή: στοιχεία προϊόντος MUSKITA. Οι τιμές διαφέρουν ανά έκδοση και διαμόρφωση· επιβεβαιώνουμε τα ακριβή στοιχεία για το έργο σας.', tech_on_request: 'Τεχνικά στοιχεία κατόπιν αιτήματος.', colours: 'Χρώματα & φινιρίσματα', all_products: 'Όλα τα μοντέλα',
      qb_title: 'Ζητήστε προσφορά', qb_sub: 'Προσθέστε κάθε πόρτα, παράθυρο ή σύστημα που χρειάζεστε. Ελέγχουμε τις διαστάσεις και σας στέλνουμε γραπτή προσφορά.',
      qb_step1: 'Προϊόντα', qb_step2: 'Στοιχεία', qb_step3: 'Έλεγχος', qb_product: 'Προϊόν {n}', qb_edit_product: 'Επεξεργασία προϊόντος {n}',
      qb_cat: 'Κατηγορία προϊόντος', qb_model: 'Μοντέλο', qb_model_other: 'Άλλο / δεν είμαι σίγουρος', qb_choose: 'Επιλέξτε…', qb_width: 'Πλάτος (mm)', qb_height: 'Ύψος (mm)', qb_qty: 'Ποσότητα',
      qb_colour: 'Χρώμα / φινίρισμα', qb_glass: 'Τύπος γυαλιού', qb_glass_thk: 'Πάχος γυαλιού', qb_glass_thk_ph: 'π.χ. 4-16-4', qb_opening: 'Τύπος ανοίγματος', qb_specs: 'Επιπλέον προδιαγραφές', qb_specs_ph: 'Χερούλια, κλειδαριές, σήτες, κατωκάσια…', qb_notes: 'Σημειώσεις', qb_notes_ph: 'Οτιδήποτε άλλο πρέπει να γνωρίζουμε για αυτό το προϊόν',
      qb_files: 'Φωτογραφία ή σχέδιο (προαιρετικά)', qb_files_hint: 'JPG, PNG ή PDF, έως 10 MB, έως 3 αρχεία.', qb_add_file: 'Προσθήκη αρχείου', qb_uploading: 'Μεταφόρτωση…',
      qb_add: 'Προσθήκη στην προσφορά', qb_save: 'Αποθήκευση αλλαγών', qb_cancel: 'Ακύρωση', qb_add_more: 'Προσθήκη άλλου προϊόντος', qb_edit: 'Επεξεργασία', qb_remove: 'Αφαίρεση', qb_continue: 'Συνέχεια', qb_back: 'Πίσω', qb_review: 'Έλεγχος αιτήματος', qb_submit: 'Αποστολή αιτήματος προσφοράς',
      qb_list: 'Η προσφορά σας ({n})', qb_empty: 'Δεν έχετε προσθέσει προϊόντα ακόμη.', qb_need: 'Συμπληρώστε πλάτος, ύψος και ποσότητα.', qb_measure: 'Δεν ξέρω τις διαστάσεις ή το χρώμα', qb_measure_sub: 'Οι διαστάσεις είναι προαιρετικές. Ερχόμαστε, μετράμε και σας βοηθάμε να επιλέξετε. Ξέρετε τις ακριβείς διαστάσεις; Απενεργοποιήστε αυτό και προσθέστε τες.', qb_measure_s: 'Διαστάσεις: μέτρηση επί τόπου', qb_need_qty: 'Παρακαλώ συμπληρώστε την ποσότητα.', qb_need_items: 'Προσθέστε πρώτα τουλάχιστον ένα προϊόν.',
      qb_fullname: 'Ονοματεπώνυμο', qb_email: 'Email', qb_phone: 'Τηλέφωνο (με κωδικό χώρας)', qb_phone_ph: '+357 99 000000', qb_company: 'Εταιρεία', qb_location: 'Τοποθεσία έργου', qb_ptype: 'Είδος έργου', qb_msg: 'Επιπλέον μήνυμα', optional: 'προαιρετικό',
      qb_privacy: 'Συμφωνώ η {c} να χρησιμοποιήσει αυτά τα στοιχεία μόνο για να απαντήσει στο αίτημα προσφοράς μου.', qb_privacy_note: 'Χρησιμοποιούμε τα στοιχεία σας μόνο για να ετοιμάσουμε και να σας στείλουμε την προσφορά. Δεν τα μοιραζόμαστε με κανέναν.',
      qb_err_name: 'Συμπληρώστε το ονοματεπώνυμό σας.', qb_err_email: 'Συμπληρώστε έγκυρη διεύθυνση email.', qb_err_phone: 'Συμπληρώστε τηλέφωνο με κωδικό χώρας, π.χ. +357.', qb_err_privacy: 'Αποδεχτείτε τη σημείωση απορρήτου.',
      qb_customer: 'Στοιχεία πελάτη', qb_done_title: 'Ευχαριστούμε, το αίτημά σας στάλθηκε.', qb_done_body: 'Ο αριθμός αναφοράς σας είναι {r}. Θα ελέγξουμε τα προϊόντα και τις διαστάσεις και θα επικοινωνήσουμε μαζί σας με γραπτή προσφορά.', qb_done_wa: 'Στείλτε το και στο WhatsApp', qb_new: 'Νέο αίτημα', qb_wa_msg: 'Γεια σας, έστειλα το αίτημα προσφοράς {r}.',
      qb_sending: 'Αποστολή…', qb_err_send: 'Το αίτημα δεν στάλθηκε. Δοκιμάστε ξανά ή επικοινωνήστε μαζί μας τηλεφωνικά ή στο WhatsApp.', qb_err_file: 'Το αρχείο δεν ανέβηκε. Χρησιμοποιήστε JPG, PNG ή PDF έως 10 MB.', qb_items_n: '{n} προϊόντα', qb_item_1: '1 προϊόν',
      qb_eyebrow: 'Προσφορά', qb_h: 'Δημιουργήστε την προσφορά σας', qb_lead: 'Επιλέξτε τα προϊόντα αλουμινίου, προσθέστε τις διαστάσεις και ετοιμάζουμε γραπτή προσφορά για εσάς.',
      qb_tile_sub: 'Στα μέτρα σας', qg_doors: 'Πόρτες', qg_windows: 'Παράθυρα', qg_sliding: 'Συρόμενα συστήματα', qg_glass: 'Γυαλί', qg_custom: 'Ειδική κατασκευή', qb_other_cat: 'Κάτι άλλο; Πείτε μας τι χρειάζεστε.',
      qb_choose_prod: 'Επιλέξτε προϊόν', qb_choose_model: 'Επιλέξτε μοντέλο', qb_change: 'Αλλαγή', qb_not_sure: 'Δεν είμαι σίγουρος / άλλο', qb_not_sure_sub: 'Σας βοηθάμε να επιλέξετε το σωστό σύστημα.',
      qb_sec_size: 'Διαστάσεις', qb_sec_finish: 'Χρώμα, γυαλί & άνοιγμα', qb_sec_extra: 'Επιπλέον στοιχεία', qb_qty_s: 'Ποσ.', qb_pcs: '{n} τεμ.', qb_added: 'Προστέθηκε', qb_dup: 'Αντιγραφή',
      qb_list_t: 'Η λίστα προσφοράς σας', qb_cont_details: 'Συνέχεια στα στοιχεία σας', qb_sec_contact: 'Στοιχεία επικοινωνίας', qb_sec_project: 'Για το έργο', qb_cc: 'Κωδικός χώρας',
      qb_need_prod: 'Επιλέξτε προϊόν.', qb_pname: 'Όνομα προϊόντος', qb_pname_ph: 'π.χ. γυάλινο κάγκελο, πέργκολα', qb_describe: 'Περιγράψτε τι χρειάζεστε', qb_describe_ph: 'π.χ. πέργκολα για τον κήπο, περίπου 4 μ. πλάτος, μαύρη. Δεν είστε σίγουροι; Πείτε μας απλώς την ιδέα.', qb_size_opt: 'προαιρετικό', qb_size_hint: 'Οι διαστάσεις είναι προαιρετικές. Αφήστε τις κενές αν δεν τις γνωρίζετε.', qb_need_pname: 'Γράψτε το προϊόν που χρειάζεστε.', qb_width_s: 'Πλάτος', qb_height_s: 'Ύψος', qb_more: 'Σημειώσεις, επιπλέον ή φωτογραφία', qb_need_model: 'Επιλέξτε μοντέλο ή «Δεν είμαι σίγουρος».', qb_talk: 'Προτιμάτε να μιλήσουμε;',
      colour_opts: ['Λευκό', 'Μαύρο', 'Ανθρακί', 'Ασημί (ανοδίωση)', 'Μπρονζέ', 'Απομίμηση ξύλου', 'Άλλο χρώμα RAL (γράψτε στις σημειώσεις)', 'Δεν είμαι σίγουρος'],
      glass_opts: ['Διπλό τζάμι', 'Τριπλό τζάμι', 'Μονό τζάμι', 'Laminated γυαλί ασφαλείας', 'Σκληρυμένο γυαλί', 'Αμμοβολή / θαμπό', 'Χωρίς γυαλί', 'Δεν είμαι σίγουρος'],
      opening_opts: ['Συρόμενο', 'Ανυψούμενο-συρόμενο', 'Ανοιγόμενο', 'Ανοιγοανακλινόμενο', 'Πτυσσόμενο', 'Σταθερό', 'Δεν είμαι σίγουρος'],
      ptype_opts: ['Νέα κατοικία', 'Ανακαίνιση', 'Πολυκατοικία', 'Γραφείο / επαγγελματικός χώρος', 'Άλλο'],
      rev_title_f: 'Τίτλος κριτικής', rev_project: 'Έργο ή προϊόν (προαιρετικά)', rev_photos: 'Φωτογραφίες έργου (προαιρετικά)', rev_photos_hint: 'Έως 3 φωτογραφίες.',
      reviews: 'Κριτικές', rev_title: 'Τι λένε οι πελάτες μας', rev_title_empty: 'Συνεργαστήκατε μαζί μας;', rev_empty: 'Μοιραστείτε την εμπειρία σας. Η κριτική σας εμφανίζεται εδώ μετά από έλεγχο.',
      rev_write: 'Γράψτε κριτική', rev_count: '{n} κριτικές', rev_one: '1 κριτική', rev_form_title: 'Η κριτική σας', rev_rating: 'Η βαθμολογία σας', rev_text: 'Η εμπειρία σας', rev_place: 'Περιοχή / πόλη (προαιρετικά)',
      rv_h: 'Αξιολογήσεις και κριτικές', rv_rate: 'Βαθμολογήστε τη δουλειά μας', rv_rate_sub: 'Πείτε στους άλλους τη γνώμη σας', rv_see_all: 'Όλες οι κριτικές', rv_empty_g: 'Δεν υπάρχουν κριτικές ακόμη. Γίνετε ο πρώτος που θα μοιραστεί την εμπειρία του.',
      rv_helpful_n: '{n} άτομα το βρήκαν χρήσιμο', rv_helpful_1: '1 άτομο το βρήκε χρήσιμο', rv_was: 'Ήταν χρήσιμη αυτή η κριτική;', yes: 'Ναι', no: 'Όχι',
      rv_verified: 'Επαληθευμένος πελάτης', rv_reply_from: 'Απάντηση από {c}', rv_edited: 'Επεξεργασμένη', rv_more: 'Περισσότερα', rv_report: 'Αναφορά κριτικής', rv_reported: 'Ευχαριστούμε. Θα ελέγξουμε αυτή την κριτική.',
      rv_signin_t: 'Συνδεθείτε για να γράψετε κριτική', rv_signin_b: 'Χρησιμοποιήστε τον λογαριασμό σας Google. Γράφετε μία κριτική και μπορείτε να την αλλάξετε ή να τη διαγράψετε όποτε θέλετε.', rv_privacy: 'Το όνομα και η φωτογραφία σας από το Google εμφανίζονται με την κριτική. Το email σας δεν εμφανίζεται ποτέ.',
      rv_posting_as: 'Δημοσίευση ως', rv_signout: 'Αποσύνδεση', rv_signed_out: 'Αποσυνδεθήκατε.', rv_your: 'Η κριτική σας', rv_edit: 'Επεξεργασία κριτικής', rv_delete: 'Διαγραφή', rv_sure: 'Σίγουρα;',
      rv_post: 'Δημοσίευση κριτικής', rv_update: 'Ενημέρωση κριτικής', rv_live: 'Ευχαριστούμε! Η κριτική σας δημοσιεύτηκε.', rv_updated: 'Η κριτική σας ενημερώθηκε.', rv_deleted: 'Η κριτική σας διαγράφηκε.',
      rv_desc_ph: 'Περιγράψτε την εμπειρία σας (τουλάχιστον 10 χαρακτήρες)', rv_need: 'Επιλέξτε βαθμολογία και γράψτε τουλάχιστον 10 χαρακτήρες.', rv_err_login: 'Η σύνδεση δεν πέτυχε. Δοκιμάστε ξανά.',
      rv_sort_rel: 'Πιο σχετικές', rv_sort_new: 'Νεότερες', rv_none_filter: 'Δεν υπάρχουν ακόμη κριτικές με αυτή τη βαθμολογία.', rv_page_sub: 'Κριτικές από πελάτες συνδεδεμένους με λογαριασμό Google.', rv_photo_n: 'Φωτογραφία {n}', rv_hidden: 'Αυτή η κριτική έχει αποκρυφτεί από την εταιρεία.',
      rev_send: 'Αποστολή κριτικής', rev_thanks: 'Ευχαριστούμε! Η κριτική σας θα εμφανιστεί στην ιστοσελίδα μετά από έλεγχο.', rev_need: 'Επιλέξτε βαθμολογία, γράψτε το όνομά σας και λίγα λόγια.',
      help: 'Χρειάζεστε βοήθεια;', help_quote: 'Ζητήστε προσφορά', help_email: 'Στείλτε email', help_call: 'Καλέστε μας', close_help: 'Κλείσιμο',
      gal_eyebrow: 'Πρόσφατα έργα', gal_title: 'Έργα που ολοκληρώσαμε πρόσφατα', gal_view: 'Δείτε όλα τα έργα', gallery: 'Έργα', all: 'Όλα', new_label: 'Νέο',
      gal_page_title: 'Τα έργα μας', gal_page_sub: 'Εδώ προσθέτουμε τα νέα έργα μόλις ολοκληρωθούν.', back_home: 'Πίσω στην ιστοσελίδα', no_work: 'Δεν υπάρχουν ακόμη έργα σε αυτή την κατηγορία.', photos: 'φωτογραφίες', home: 'Αρχική', projects: 'Έργα', m_projects: 'Έργα', get_quote: 'Ζητήστε προσφορά',
      proj_eyebrow: 'Τα έργα μας', proj_title: 'Εμβληματικά έργα. Διαρκές αποτύπωμα.', proj_body: 'Επιλογή από τις κατασκευές μας σε αλουμίνιο και γυαλί για σπίτια, γραφεία και καταστήματα.', view_projects: 'Όλα τα έργα',
      band_title: 'Ας φτιάξουμε κάτι σπουδαίο μαζί', band_body: 'Ζητήστε δωρεάν συμβουλή και προσφορά σήμερα.', contact_us: 'Επικοινωνία', quick_links: 'Σύνδεσμοι', follow: 'Ακολουθήστε μας', contact_info: 'Στοιχεία επικοινωνίας',
      search_ph: 'Αναζήτηση, π.χ. συρόμενες πόρτες', no_results: 'Δεν βρέθηκαν αποτελέσματα για «{q}».', popular: 'Δημοφιλείς αναζητήσεις', chips: ['Συρόμενα', 'Παράθυρα', 'Πόρτες', 'Πτυσσόμενα', 'Γυαλί'],
      hero_eyebrow: 'Παράθυρα · Πόρτες · Γυαλί', explore_systems: 'Δείτε τα προϊόντα μας', watch: 'Δείτε το βίντεο',
      discover: 'Δείτε περισσότερα', privacy_l: 'Πολιτική απορρήτου', privacy_upd: 'Τελευταία ενημέρωση', privacy_read: 'Διαβάστε την πολιτική απορρήτου', model1: 'μοντέλο', models: 'μοντέλα', view_models: 'Δείτε τα μοντέλα', choose_model: 'Επιλέξτε μοντέλο για να δείτε λεπτομέρειες ή να το προσθέσετε στην προσφορά σας.', pg_sys_b: 'Παράθυρα, πόρτες, συρόμενα, γυαλί και άλλα. Διαλέξτε ένα σύστημα για να δείτε πώς λειτουργεί.', pg_prod_h: 'Ανακαλύψτε τα συστήματα προφίλ μας', pg_gal_h: 'Έργα που έχουμε ολοκληρώσει', ab_title: 'Η εταιρεία', ab_more: 'Περισσότερα για εμάς', ab_values: 'Τι πρεσβεύουμε', ab_how: 'Πώς δουλεύουμε', ab_how_sub: 'Μία ομάδα από την πρώτη μέτρηση μέχρι την τελική σφράγιση.', ab_s1: 'Μέτρηση', ab_s1b: 'Επισκεπτόμαστε τον χώρο και μετράμε κάθε άνοιγμα.', ab_s2: 'Σχεδιασμός', ab_s2b: 'Επιλέγουμε μαζί σας σύστημα, γυαλί και φινίρισμα.', ab_s3: 'Κατασκευή', ab_s3b: 'Τα παράθυρα και οι πόρτες σας κατασκευάζονται στα μέτρα σας.', ab_s4: 'Τοποθέτηση', ab_s4b: 'Η δική μας ομάδα τοποθετεί και σφραγίζει τα πάντα.', ab_partner: 'Τα προφίλ μας', ab_partner_b: 'Συνεργαζόμαστε με συστήματα προφίλ αλουμινίου της MUSKITA.', ab_partner_l: 'Δείτε τα συστήματα προφίλ', ab_cta_b: 'Πείτε μας για το έργο σας και λάβετε γραπτή προσφορά.', about_eyebrow: 'Σχετικά με την', survey: 'Κλείστε δωρεάν αυτοψία', systems_eyebrow: 'Συστήματα αλουμινίου', explore: 'Δείτε το σύστημα',
      all_systems: 'Όλα τα συστήματα', system_n: 'Σύστημα {n} / {t}', overview: 'Επισκόπηση', features: 'Χαρακτηριστικά', specs: 'Τεχνικά στοιχεία',
      config: 'Διαμόρφωση', gallery: 'Φωτογραφίες', related: 'Σχετικά συστήματα', applications: 'Εφαρμογές',
      on_request: 'Κατόπιν αιτήματος', specs_note: 'Οι τιμές εξαρτώνται από το μέγεθος και τον σχεδιασμό κάθε έργου. Ζητήστε μας το τεχνικό φυλλάδιο.',
      consult: 'Ζητήστε τεχνική συμβουλή', brochure: 'Λήψη φυλλαδίου', whatsapp: 'WhatsApp',
      panels: 'Φύλλα', leaves: 'Φύλλα', sashes: 'Φύλλα', columns: 'Στήλες', rows: 'Σειρές', open: 'Άνοιγμα', type: 'Τύπος',
      sliding: 'Συρόμενο', casement: 'Ανοιγόμενο', single: 'Μονόφυλλη', double: 'Δίφυλλη',
      clear_opening: 'Ελεύθερο άνοιγμα', glass_panes: 'Υαλοπίνακες', front: 'Όψη', plan: 'Κάτοψη', motor: 'Μοτέρ',
      illustrative: 'Ενδεικτική απεικόνιση. Την τελική διαμόρφωση τη σχεδιάζουμε για το δικό σας άνοιγμα.',
      cta_title: 'Χρειάζεστε συμβουλή για το έργο σας;', cta_body: 'Στείλτε μας διαστάσεις ή σχέδια και θα σας προτείνουμε το κατάλληλο σύστημα.',
      eng_eyebrow: 'Τεχνολογία', eng_title: 'Ποιότητα που δεν φαίνεται, αλλά νιώθεται.', eng_body: 'Τομή παραθύρου αλουμινίου με θερμοδιακοπή. Πατήστε ένα μέρος για να δείτε τι κάνει.',
      exterior: 'ΕΞΩΤΕΡΙΚΟ', interior: 'ΕΣΩΤΕΡΙΚΟ',
      why_eyebrow: 'Γιατί εμάς', why_title: 'Ακρίβεια από την αυτοψία ως την τοποθέτηση.',
      tst_eyebrow: 'Πελάτες', tst_title: 'Τι λένε οι πελάτες μας',
      quote_eyebrow: 'Επικοινωνία', quote_title: 'Ζητήστε προσφορά', quote_body: 'Πείτε μας για το έργο σας. Θα επικοινωνήσουμε μαζί σας για δωρεάν αυτοψία.',
      form_title: 'Στοιχεία έργου', name: 'Όνομα', phone: 'Τηλέφωνο', email: 'Email', area: 'Περιοχή / πόλη', system: 'Σύστημα', other: 'Άλλο / δεν είμαι σίγουρος',
      message: 'Μήνυμα', msg_ph: 'Διαστάσεις, αριθμός ανοιγμάτων, χρονοδιάγραμμα…', send: 'Αποστολή αιτήματος', sending: 'Αποστολή…',
      sent: 'Ευχαριστούμε. Το αίτημά σας στάλθηκε. Θα επικοινωνήσουμε σύντομα μαζί σας.', send_err: 'Η αποστολή απέτυχε. Καλέστε μας ή στείλτε μήνυμα στο WhatsApp.',
      required: 'Συμπληρώστε όνομα και τηλέφωνο.', or_wa: 'Αποστολή στο WhatsApp',
      address: 'Διεύθυνση', hours: 'Ωράριο', rights: 'Με επιφύλαξη παντός δικαιώματος.', company: 'Εταιρεία', zoom: 'Πατήστε για μεγέθυνση',
      wa_hello: 'Γεια σας, θα ήθελα μια προσφορά.', wa_system: 'Γεια σας, ενδιαφέρομαι για: {s}.',
    },
  };
  const u = (k, v) => {
    let s = (UI[lang] && UI[lang][k]) || UI.en[k] || k;
    if (Array.isArray(s)) return s;
    if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]);
    return s;
  };

  const ICONS = {
    cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    motor: '<circle cx="12" cy="12" r="9"/><path d="M13 6l-4 7h4l-2 5"/>',
    remote: '<rect x="7" y="2" width="10" height="20" rx="3"/><circle cx="12" cy="8" r="2"/><path d="M10 14h4M10 17h4"/>',
    maximize: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    thermo: '<path d="M10 4a2 2 0 1 1 4 0v10a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
    droplet: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    ruler: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
    building: '<rect x="4" y="3" width="16" height="18"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>',
    fold: '<path d="M3 5l5 3v11l-5-3zM8 8l5-3v11l-5 3zM13 5l5 3v11l-5-3z"/>',
    arrowsV: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',
    arrowsH: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
    grid: '<rect x="3" y="3" width="18" height="18"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
    window: '<rect x="4" y="3" width="16" height="18"/><path d="M12 3v18M4 12h16"/>',
    door: '<rect x="6" y="3" width="12" height="18"/><path d="M14.5 12v.5M3 21h18"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.4-1.9-.4-1.1.3-2.1 1.5-2.1H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    phone: '<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/>',
    pin: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    dots: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    back: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
    chev: '<path d="M6 9l6 6 6-6"/>',
    right: '<path d="M9 6l6 6-6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    play: '<path d="M9 6.5v11l9-5.5z"/>',
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    send: '<path d="M4 12l16-8-6 16-3-7z"/><path d="M11 13l9-9"/>',
    bot: '<rect x="4" y="8" width="16" height="11.5" rx="4"/><path d="M12 8V5"/><circle cx="12" cy="3.8" r="1.2"/><circle cx="9.2" cy="13.6" r="1.1"/><circle cx="14.8" cy="13.6" r="1.1"/><path d="M2 12.5v3M22 12.5v3M10 17h4"/>',
    headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13" width="4" height="6.5" rx="1.6"/><rect x="17.5" y="13" width="4" height="6.5" rx="1.6"/><path d="M19.5 19.5a4 4 0 0 1-4 3H13"/>',
    images: '<rect x="3" y="6" width="15" height="13" rx="1.5"/><path d="M7 3h12a2 2 0 0 1 2 2v10M3 16l4.5-4.5 3.5 3.5 2.5-2.5 4.5 4.5"/>',
    file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    diamond: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l3 18 3-18"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.7"/>',
    handshake: '<path d="M2 11l4-4 3 1 3-2 3 2 3-1 4 4"/><path d="M6 7l-1 9 3 3M18 7l1 9-3 3M9 15l2 2M11 13l3 3M13 11l3 3"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7M8 7v.5M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.4 2.7 2.2 4.5 5 4.7"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z"/>',
  };
  const icon = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.sparkle}</svg>`;
  const WA_PATH = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z';
  const WA_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${WA_PATH}"/></svg>`;
  const waIcon = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="stroke:none"><path fill="currentColor" d="${WA_PATH}"/></svg>`;

  const KIND_ICON = { slide: 'arrowsH', vertical: 'arrowsV', window: 'window', swing: 'door', fold: 'fold', grid: 'building', none: 'sparkle' };
  const sysIcon = (s) => s.icon || (s.motor && s.kind === 'slide' ? 'motor' : KIND_ICON[s.kind] || 'sparkle');
  const sys = () => (S.systems || []).filter((s) => s.visible !== false);
  const bySlug = (sl) => sys().find((s) => s.slug === sl);
  const waLink = (msg) => {
    const n = digits(S.company.whatsapp || S.company.phone);
    return n ? `https://wa.me/${n}${msg ? '?text=' + encodeURIComponent(msg) : ''}` : '';
  };
  // WhatsApp message about one item; the /p/ link shows the photo and title as a preview card inside WhatsApp
  const askWa = (kind, id, title) => waLink(`${u('ask_wa_msg', { c: S.company.name })}\n${title}\n${location.origin}/p/${kind}/${encodeURIComponent(id)}`);
  const telLink = () => (S.company.phone ? 'tel:+' + digits(S.company.phone).replace(/^00/, '') : '');

  /* ---------- header, mega menu, search, mobile menu ---------- */
  const searchBox = (id) => `<div class="sbox">${icon('search')}<input class="sq" id="${id}" type="search" placeholder="${esc(u('search_ph'))}" autocomplete="off" aria-label="${esc(u('search'))}"></div><div class="sres" aria-live="polite"></div>`;

  function socialLinks(cls) {
    const soc = Object.entries(S.company.socials || {}).filter(([, v]) => v);
    return soc.length ? `<div class="${cls}">${soc.map(([k, v]) => `<a href="${esc(v)}" target="_blank" rel="noopener" aria-label="${esc(k)}">${icon(k)}</a>`).join('')}</div>` : '';
  }

  function langSelect() {
    return `<div class="lsel"><button type="button" class="lsel-btn" aria-expanded="false" aria-haspopup="true" aria-label="Language">${icon('globe')}<span>${lang === 'el' ? 'ΕΛ' : 'EN'}</span>${icon('chev')}</button>
      <div class="lsel-menu" role="menu" hidden><button type="button" role="menuitemradio" data-lang="en" aria-checked="${lang === 'en'}">English</button><button type="button" role="menuitemradio" data-lang="el" aria-checked="${lang === 'el'}">Ελληνικά</button></div></div>`;
  }

  function header() {
    const c = S.company, list = sys();
    const tb = [
      c.email ? `<a href="mailto:${esc(c.email)}">${icon('mail')}${esc(c.email)}</a>` : '',
      c.phone ? `<a href="${telLink()}">${icon('phone')}${esc(c.phone)}</a>` : '',
      t(c.address) ? `<span>${icon('pin')}${esc(t(c.address).split('\n')[0])}</span>` : '',
    ].join('');
    return `<div class="sprog" id="sprog" aria-hidden="true"></div><header class="hdr" id="hdr">
      <div class="topbar"><div class="wrap topbar-in"><div class="tb-l">${tb}</div>${socialLinks('tb-r')}</div></div>
      <div class="wrap nav">
        <a class="brand" href="#top" aria-label="${esc(c.name)}"><img class="logo-l" src="/img/logo-light.png" alt="${esc(c.name)}" width="98" height="46"><img class="logo-d" src="/img/logo-dark.png" alt="" width="98" height="46"></a>
        <nav class="links" aria-label="Main">
          <a href="#top" class="is-home">${u('home')}</a>
          <button type="button" class="mega-btn" data-p="mega" aria-expanded="false" aria-controls="mega">${u('m_systems')}${icon('chev')}</button>
          ${prods().length ? `<button type="button" class="mega-btn" data-p="pmega" aria-expanded="false" aria-controls="pmega">${u('products')}${icon('chev')}</button>` : ''}<a href="#gallery">${u('m_projects')}</a><a href="#about-us">${u('m_about')}</a><a href="#contact">${u('contact')}</a>
        </nav>
        <button type="button" class="icon-btn srch-btn" aria-expanded="false" aria-controls="srch" aria-label="${u('search')}">${icon('search')}</button>
        <button type="button" class="icon-btn hb-acct" data-acct="open" aria-label="${u('acct')}">${icon('user')}</button>
        <a class="icon-btn hb-cart" href="#quote" aria-label="${u('cart')}">${icon('cart')}<b class="cart-n" data-cartn hidden>0</b></a>
        ${langSelect()}
        <a class="btn btn-ghost nav-cta" href="#quote">${u('get_quote')}${icon('arrow')}</a>
        <button type="button" class="burger" id="burger" aria-expanded="false" aria-controls="mnav" aria-label="${u('menu')}"><i><b></b><b></b><b></b></i></button>
      </div>
      <div class="mega" id="mega" hidden><div class="wrap mega-in">
        <div class="mega-intro"><p class="eyebrow">${u('systems_eyebrow')}</p><h3>${esc(t(S.text.systemsTitle))}</h3><p>${esc(t(S.text.systemsSub))}</p><a class="arrow-link" href="#systems">${u('view_all')}${icon('arrow')}</a></div>
        <ul class="mega-grid">${list.map((s, i) => `<li><a href="#${esc(s.slug)}"><img src="${esc(src(s.image))}" alt="" loading="lazy"><span><small>${pad(i + 1)}</small>${esc(t(s.name))}</span></a></li>`).join('')}</ul>
      </div></div>
      ${prods().length ? `<div class="mega" id="pmega" hidden><div class="wrap mega-in">
        <div class="mega-intro"><p class="eyebrow">${u('prod_eyebrow')}</p><h3>${u('prod_title')}</h3><p>${u('prod_sub')}</p><a class="arrow-link" href="#products">${u('view_all_prof')}${icon('arrow')}</a></div>
        <ul class="mega-grid">${prods().map((x) => `<li><a href="#${esc(x.id)}"><img src="${esc(src(x.image))}" alt="" loading="lazy"><span><small>${esc(x.model)}</small>${esc(t(x.name))}</span></a></li>`).join('')}</ul>
      </div></div>` : ''}
      <div class="srch" id="srch" hidden><div class="wrap srch-in" data-search>${searchBox('sq-top')}</div></div>
    </header>
    <div class="mnav" id="mnav" aria-hidden="true">
      <div class="mnav-search" data-search>${searchBox('sq-menu')}</div>
      <div class="mnav-nav">
        <p class="mnav-label">${u('main_menu')}</p>
        <ul class="mnav-main">
          <li><a href="#top"><span><i class="mi">${icon('home')}</i>${u('home')}</span>${icon('right')}</a></li>
          <li><button type="button" class="acc" aria-expanded="false" aria-controls="acc-sys"><span><i class="mi">${icon('grid')}</i>${u('m_systems')}</span>${icon('chev')}</button>
            <div class="acc-panel" id="acc-sys"><ul>${list.map((s, i) => `<li><a href="#${esc(s.slug)}"><small>${pad(i + 1)}</small>${esc(t(s.name))}</a></li>`).join('')}</ul></div></li>
          ${prods().length ? `<li><button type="button" class="acc" aria-expanded="false" aria-controls="acc-prof"><span><i class="mi">${icon('layers')}</i>${u('m_products')}</span>${icon('chev')}</button>
            <div class="acc-panel" id="acc-prof"><ul>${prods().map((x) => `<li><a href="#${esc(x.id)}">${esc(x.model)}</a></li>`).join('')}<li><a class="acc-all" href="#products">${u('view_all_prof')}${icon('arrow')}</a></li></ul></div></li>` : ''}
          <li><a href="#gallery"><span><i class="mi">${icon('images')}</i>${u('m_projects')}</span>${icon('right')}</a></li>
          <li><a href="#reviews"><span><i class="mi">${icon('star')}</i>${u('reviews')}</span>${icon('right')}</a></li>
          <li><a href="#about-us"><span><i class="mi">${icon('users')}</i>${u('m_about')}</span>${icon('right')}</a></li>
          <li><a href="#contact"><span><i class="mi">${icon('mail')}</i>${u('m_contact')}</span>${icon('right')}</a></li>
        </ul>
        <div class="mnav-short">
          ${c.phone ? `<a href="${telLink()}">${icon('phone')}<span>${u('call')}</span></a>` : ''}
          ${waLink() ? `<a href="${esc(waLink(u('wa_hello', { c: c.name })))}" target="_blank" rel="noopener">${waIcon}<span>WhatsApp</span></a>` : ''}
          <a href="#quote">${icon('file')}<span>${u('quote')}</span></a>
        </div>
      </div>
    </div>`;
  }

  /* ---------- hero: one full-screen photo or video ---------- */
  // one background: the uploaded video if there is one, otherwise the photo (which also shows while the video loads)
  function heroSlides() {
    return [{ img: S.heroImage || 'img/glass-room.jpg', video: S.heroVideo || '' }];
  }

  function hero() {
    const sl = heroSlides();
    const showText = S.heroText !== false;
    const badge = t(S.heroBadge);
    const many = sl.length > 1;
    return `<section class="hero${showText ? '' : ' no-text'}" id="top" aria-label="${esc(S.company.name)}" aria-roledescription="carousel">
      <div class="slides">${sl
        .map(
          (s, i) => `<div class="slide${i ? '' : ' on'}" aria-hidden="${i ? 'true' : 'false'}"><img src="${esc(src(s.img))}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>${s.video && !reduce ? `<video src="${esc(src(s.video))}" muted loop playsinline preload="${i ? 'none' : 'auto'}" aria-hidden="true"></video>` : ''}</div>`
        )
        .join('')}</div>
      <div class="hero-shade"></div>
      <span class="scroll-cue" aria-hidden="true"><i></i><i></i><b></b></span>
      ${badge ? `<span class="seal"><span>${esc(badge)}</span></span>` : ''}
      ${many ? `<button type="button" class="hs-arrow prev" data-slide="-1" aria-label="Previous slide">${icon('back')}</button><button type="button" class="hs-arrow next" data-slide="1" aria-label="Next slide">${icon('arrow')}</button>` : ''}
      <div class="wrap hero-in">
        ${showText ? `<div class="hero-copy">
          <h1>${esc(t(S.text.heroTitle))}<span class="silver">${esc(t(S.text.heroAccent))}</span></h1>
        </div>
` : ''}
        ${many ? `<div class="hs-count"><b id="hs-n">01</b><span>/ ${pad(sl.length)}</span><i class="hs-bar"><i id="hs-fill"></i></i><span class="hs-mini"><button type="button" data-slide="-1" aria-label="Previous slide">${icon('back')}</button><button type="button" data-slide="1" aria-label="Next slide">${icon('arrow')}</button></span></div>` : ''}
      </div>
    </section>`;
  }

  // phone only: key points as small tiles right under the hero
  function featsM() {
    const v = (S.values || []).filter((x) => t(x.title));
    return v.length ? `<div class="feats-m"><div class="wrap"><ul>${v.map((x) => `<li>${icon(x.icon)}<span>${esc(t(x.title))}</span></li>`).join('')}</ul></div></div>` : '';
  }

  function cats() {
    const list = sys();
    return `<section class="cats" id="systems" aria-label="${u('systems_eyebrow')}">
      <div class="wrap cats-head"><p class="eyebrow">${u('systems_eyebrow')}</p></div>
      <div class="wrap cats-wrap">
        <button type="button" class="rail-btn prev" data-rail="-1" aria-label="Previous">${icon('back')}</button>
        <div class="rail rv-kids" id="rail">${list
          .map(
            (s, i) => `<a class="card" style="--i:${Math.min(i, 6)}" href="#${esc(s.slug)}"><img src="${esc(src(s.image))}" alt="" loading="${i < 6 ? 'eager' : 'lazy'}"><span class="card-n">${esc(t(s.name))}${icon('arrow')}</span></a>`
          )
          .join('')}</div>
        <button type="button" class="rail-btn next" data-rail="1" aria-label="Next">${icon('arrow')}</button>
        <div class="rail-prog" aria-hidden="true"><i></i></div>
      </div>
    </section>`;
  }

  /* ---------- aluminium profile systems (models) ---------- */
  const prods = () => (S.products || []).filter((x) => x && x.visible !== false && x.model);
  const byProd = (id) => prods().find((x) => x.id === id);
  const pcat = (id) => { const c = (S.productCats || []).find((x) => x.id === id); return c ? t(c.name) : ''; };
  let pf = 'all';

  /* ---------- one drawing per product category (line art, drawn in on scroll) ---------- */
  const ART = {
    doors: [['s', 'M140 270V40H260V270'], ['fill', 'M152 258V52H248V258Z'], ['s', 'M152 258V52H248V258Z'], ['f', 'M90 270H310'], ['g', 'M164 88H236'], ['g', 'M164 122H236'], ['g', 'M164 156H236'], ['g', 'M164 190H236'], ['g', 'M164 224H236'], ['s', 'M241 132V168']],
    sliding: [['s', 'M70 60H330V240H70Z'], ['s', 'M82 72H206V228H82Z'], ['fill', 'M194 80H318V220H194Z'], ['s', 'M194 80H318V220H194Z'], ['f', 'M100 200L150 110'], ['f', 'M120 205L165 125'], ['f', 'M222 195L267 110'], ['g', 'M150 262H250M238 254L250 262L238 270']],
    windows: [['s', 'M100 50H300V250H100Z'], ['fill', 'M100 50H300V250H100Z'], ['s', 'M200 50V250'], ['f', 'M112 238L188 150L112 62'], ['g', 'M190 142V166'], ['g', 'M210 142V166'], ['s', 'M86 262H314']],
    thermal: [['s', 'M100 80H175V220H100Z'], ['f', 'M112 95H163V140H112Z'], ['f', 'M112 160H163V205H112Z'], ['s', 'M225 80H300V220H225Z'], ['f', 'M237 95H288V140H237Z'], ['f', 'M237 160H288V205H237Z'], ['g', 'M175 105H225M175 120H225'], ['g', 'M175 180H225M175 195H225'], ['g', 'M30 120q7.5-10 15 0t15 0t15 0t15 0'], ['g', 'M30 150q7.5-10 15 0t15 0t15 0t15 0'], ['g', 'M30 180q7.5-10 15 0t15 0t15 0t15 0'], ['f', 'M315 120H370M315 150H358M315 180H370']],
    glass: [['s', 'M60 230H340V252H60Z'], ['fill', 'M76 230V96H150V230Z'], ['fill', 'M163 230V96H237V230Z'], ['fill', 'M250 230V96H324V230Z'], ['s', 'M76 230V96H150V230'], ['s', 'M163 230V96H237V230'], ['s', 'M250 230V96H324V230'], ['f', 'M95 200L130 120'], ['f', 'M182 200L217 120'], ['f', 'M269 200L304 120'], ['g', 'M60 230H340']],
    custom: [['s', 'M120 70V240H290Z'], ['f', 'M140 125V220H235Z'], ['g', 'M120 95h14M120 120h9M120 145h14M120 170h9M120 195h14M120 220h9'], ['s', 'M200 60L320 180'], ['g', 'M312 172l14 14']],
  };
  const artKey = (id) => (/door/.test(id) && !/sliding/.test(id) ? 'doors' : /sliding|slide/.test(id) ? 'sliding' : /thermal/.test(id) ? 'thermal' : /glass|rail/.test(id) ? 'glass' : /custom/.test(id) ? 'custom' : 'windows');
  const catArt = (id) => `<svg class="art" viewBox="0 0 400 300" aria-hidden="true">${ART[artKey(id)].map(([c, d]) => `<path class="${c}" d="${d}"${c === 'fill' ? '' : ' pathLength="1"'}/>`).join('')}</svg>`;
  const CAT_IMG = { doors: 'img/door-window.jpg', sliding: 'img/sliding-window.jpg', thermal: 'img/lift-slide.jpg', glass: 'img/glass-stairs.jpg', windows: 'img/house-windows.jpg', custom: 'img/folding-product.jpg' };
  const catImg = (id) => { const c = (S.productCats || []).find((x) => x.id === id); return (c && c.image) || CAT_IMG[artKey(id)]; };
  const prodGroups = () => { const L = prods(); return (S.productCats || []).map((c) => ({ id: c.id, name: t(c.name), list: L.filter((x) => x.cat === c.id) })).filter((g) => g.list.length); };
  const nModels = (n) => `${n} ${n === 1 ? u('model1') : u('models')}`;
  function modelsPage(id) {
    const g = prodGroups().find((x) => x.id === id);
    return `${pgBar('products', g.name)}
      <section class="mc-head"><div class="wrap mc-in">
        <div class="mc-art">${catArt(id)}</div>
        <div><p class="eyebrow">${u('prod_eyebrow')} · ${nModels(g.list.length)}</p><h1>${esc(g.name)}</h1><p>${u('choose_model')}</p></div>
      </div></section>
      <section class="pg-body"><div class="wrap"><div class="prod-grid pg-grid rv-kids" id="prod-grid">${prodCards(g.list)}</div></div></section>
      ${footerMini()}`;
  }
  function prodCards(only) {
    const L = only || prods().filter((x) => pf === 'all' || x.cat === pf);
    return L.map((x, i) => `<article class="prod" style="--i:${i}">
      <a class="prod-img" href="#${esc(x.id)}" tabindex="-1" aria-hidden="true"><img src="${esc(src(x.image))}" alt="" loading="lazy"><span>${esc(pcat(x.cat))}</span></a>
      <div class="prod-b"><p class="prod-m">${esc(x.model)}</p><h3><a href="#${esc(x.id)}">${esc(t(x.name))}</a></h3><p>${esc(t(x.short))}</p>
      <div class="prod-acts"><a class="link-sm" href="#${esc(x.id)}">${u('details')}${icon('arrow')}</a><button type="button" class="btn btn-sm btn-accent" data-addq="${esc(x.id)}">${icon('file')}${u('add_quote')}</button></div></div>
    </article>`).join('');
  }

  /* ---------- Aluminium Systems: MUSKITA catalogue (10 systems, their models, technical data) ---------- */
  const ALS = () => (S.aluSystems || []).filter((f) => (f.products || []).length);
  const alSys = (id) => ALS().find((x) => x.id === id);
  const alProd = (id) => { for (const s of ALS()) { const p = s.products.find((x) => x.id === id); if (p) return { s, p }; } return null; };
  const AL_ART = {
    pallet: [['fill', 'M60 106H340V126H60Z'], ['s', 'M60 106H340V126H60Z'], ['s', 'M60 134H340V154H60Z'], ['s', 'M72 154H112V196H72Z'], ['s', 'M180 154H220V196H180Z'], ['s', 'M288 154H328V196H288Z'], ['s', 'M60 196H340V212H60Z'], ['g', 'M40 236H360']],
    ladder: [['s', 'M150 40L120 270'], ['s', 'M250 40L280 270'], ['g', 'M145 80H255'], ['g', 'M140 120H260'], ['g', 'M134 160H266'], ['g', 'M129 200H271'], ['g', 'M124 240H276'], ['s', 'M60 272H340']],
    solar: [['fill', 'M70 200L150 90H350L270 200Z'], ['s', 'M70 200L150 90H350L270 200Z'], ['s', 'M110 145H310'], ['s', 'M137 200L217 90'], ['s', 'M203 200L283 90'], ['s', 'M120 200V244'], ['s', 'M250 200V244'], ['s', 'M60 246H340'], ['g', 'M352 40A16 16 0 1 0 352.1 40']],
    thea: [['s', 'M50 60H350V250H50Z'], ['fill', 'M56 66H200V244H56Z'], ['s', 'M200 62V248'], ['f', 'M86 222L150 98'], ['f', 'M228 222L292 98'], ['g', 'M160 270H240M228 262L240 270L228 278']],
    curtain: [['s', 'M80 30H320V270H80Z'], ['fill', 'M80 30H320V270H80Z'], ['s', 'M160 30V270'], ['s', 'M240 30V270'], ['g', 'M80 110H320'], ['g', 'M80 190H320'], ['f', 'M100 170L140 130'], ['f', 'M260 250L300 210'], ['s', 'M60 282H340']],
    fence: [['s', 'M70 80V262'], ['s', 'M200 80V262'], ['s', 'M330 80V262'], ['fill', 'M70 100H330V122H70Z'], ['s', 'M70 100H330V122H70Z'], ['s', 'M70 140H330V162H70Z'], ['s', 'M70 180H330V202H70Z'], ['s', 'M70 220H330V242H70Z'], ['g', 'M40 264H360']],
    shading: [['s', 'M90 60H300V256H90Z'], ['g', 'M100 92L290 76'], ['g', 'M100 124L290 108'], ['g', 'M100 156L290 140'], ['g', 'M100 188L290 172'], ['g', 'M100 220L290 204'], ['fill', 'M300 60H318V256H300Z'], ['s', 'M342 52A20 20 0 1 0 342.1 52'], ['f', 'M314 84L280 104']],
    pergola: [['s', 'M80 112V262'], ['s', 'M320 112V262'], ['fill', 'M60 96H340V112H60Z'], ['s', 'M60 96H340V112H60Z'], ['g', 'M84 88L100 70'], ['g', 'M124 88L140 70'], ['g', 'M164 88L180 70'], ['g', 'M204 88L220 70'], ['g', 'M244 88L260 70'], ['g', 'M284 88L300 70'], ['s', 'M40 264H360']],
    balustrade: [['s', 'M40 250H360'], ['fill', 'M70 122H190V246H70Z'], ['s', 'M70 122H190V246H70Z'], ['fill', 'M210 122H330V246H210Z'], ['s', 'M210 122H330V246H210Z'], ['s', 'M60 110H340'], ['f', 'M92 222L132 152'], ['f', 'M232 222L272 152']],
    partition: [['s', 'M40 40H360V262H40Z'], ['s', 'M140 40V262'], ['s', 'M250 40V262'], ['fill', 'M258 56H352V262H258Z'], ['g', 'M40 150H140'], ['g', 'M140 150H250'], ['s', 'M334 146V178'], ['f', 'M60 126L112 70'], ['f', 'M162 126L214 70']],
    insect: [['s', 'M100 50H300V250H100Z'], ['g', 'M100 90H300'], ['g', 'M100 130H300'], ['g', 'M100 170H300'], ['g', 'M100 210H300'], ['g', 'M140 50V250'], ['g', 'M180 50V250'], ['g', 'M220 50V250'], ['g', 'M260 50V250'], ['fill', 'M300 50H316V250H300Z']],
    hinged: null, sliding: null,
  };
  const alArt = (key) => `<svg class="art" viewBox="0 0 400 300" aria-hidden="true">${(AL_ART[key] || ART[key === 'hinged' ? 'windows' : key] || ART.windows).map(([c, d]) => `<path class="${c}" d="${d}"${c === 'fill' ? '' : ' pathLength="1"'}/>`).join('')}</svg>`;
  const AL_VAL_EL = [[/Up to/g, 'Έως'], [/\bClass\b/g, 'Κλάση'], [/customised sizes also available/gi, 'διατίθενται και ειδικές διαστάσεις'], [/service load/g, 'φορτίο λειτουργίας'], [/safety load/g, 'φορτίο ασφαλείας'], [/^Pass$/, 'Επιτυχής'], [/^Double$/, 'Διπλή'], [/Variable/g, 'Μεταβλητή'], [/Minimum/g, 'ελάχιστο'], [/Multiple options/g, 'Πολλές επιλογές'], [/Depending on louvre/g, 'Ανάλογα με την περσίδα'], [/for black out/g, 'για συσκότιση'], [/for shading/g, 'για σκίαση'], [/degrees/g, 'μοίρες'], [/Tested as per/g, 'Δοκιμή κατά'], [/results contingent on glass type and thickness/g, 'τα αποτελέσματα εξαρτώνται από τον τύπο και το πάχος του γυαλιού'], [/\bfrom\b/gi, 'από'], [/\band\b/g, 'και'], [/\bor\b/g, 'ή'], [/\bto\b/g, 'έως']];
  const alVal = (v) => t({ en: v, el: AL_VAL_EL.reduce((a, [r, x]) => a.replace(r, x), String(v)) });
  const alLabel = (k) => { const L = (S.aluSpecLabels || {})[k]; return L ? (lang === 'el' ? L[1] : L[0]) : k; };
  const AL_KEYS = ['uw', 'sound', 'msw', 'mdw', 'glass', 'water', 'bw', 'plank', 'section', 'pwmax', 'thick', 'maxPane', 'profw'];
  const alKeySpecs = (p) => AL_KEYS.map((k) => (p.specs || []).find((r) => r[0] === k)).filter(Boolean).slice(0, 3);
  const AL_SHORT = { uw: ['Uw (W/m²K)', 'Uw (W/m²K)'], sound: ['Sound reduction', 'Ηχομείωση'], msw: ['Max sash weight', 'Μέγ. βάρος φύλλου'], mdw: ['Max door weight', 'Μέγ. βάρος πόρτας'], glass: ['Glass', 'Γυαλί'], pwmax: ['Max width', 'Μέγ. πλάτος'], bw: ['Blade width', 'Πλάτος περσίδας'], maxPane: ['Glass pane', 'Υαλοπίνακας'] };
  const alShort = (k) => (AL_SHORT[k] ? AL_SHORT[k][lang === 'el' ? 1 : 0] : alLabel(k));
  // card summary: one figure per spec; when versions differ, the best one (lowest Uw, highest dB / kg / mm)
  const alChip = (k, v) => {
    if (!String(v).includes(' / ')) return alVal(v);
    const nums = (String(v).match(/\d+(?:\.\d+)?/g) || []).map(Number);
    if (!nums.length) return alVal(v);
    const unit = (String(v).match(/(dB|kg|mm)\s*$/) || [])[1] || '';
    return k === 'uw' ? '≥ ' + Math.min(...nums) : `${lang === 'el' ? 'Έως' : 'Up to'} ${Math.max(...nums)}${unit ? ' ' + unit : ''}`;
  };
  const nAl = (n) => `${n} ${n === 1 ? u('al_product1') : u('al_products')}`;
  function alSystemsPage() {
    return `${pgBar('top', u('m_alsys'))}
      <section class="al-hero"><div class="wrap al-hero-in">
        <div><p class="eyebrow">${u('alsys_eyebrow')}</p><h1>${u('al_h1')}</h1><p class="al-lead">${u('alsys_sub')}</p><p class="sp-maker">${u('prod_maker')}</p></div>
        <div class="al-hero-art">${alArt('thea')}</div>
      </div></section>
      <section class="pg-body"><div class="wrap"><div class="al-grid rv-kids">${ALS().map((s, i) => `<a class="al-card" style="--i:${Math.min(i, 9)}" href="#al-${esc(s.id)}">
        <span class="al-no">${pad(i + 1)}</span>
        <span class="al-art">${alArt(s.art)}</span>
        <span class="al-b"><b>${esc(t(s.name))}</b><small>${esc(t(s.intro))}</small>
          <span class="al-models">${s.products.slice(0, 4).map((p) => `<i>${esc(p.model)}</i>`).join('')}${s.products.length > 4 ? `<i>+${s.products.length - 4}</i>` : ''}</span></span>
        <span class="al-foot"><span>${nAl(s.products.length)}</span>${icon('arrow')}</span>
      </a>`).join('')}</div></div></section>
      ${footerMini()}`;
  }
  function alSwitch(cur) {
    return `<nav class="al-switch" aria-label="${u('m_alsys')}">${ALS().map((s, i) => `<a href="#al-${esc(s.id)}"${s.id === cur ? ' aria-current="page"' : ''}><small>${pad(i + 1)}</small>${esc(t(s.name))}</a>`).join('')}</nav>`;
  }
  function alSysPage(s) {
    const i = ALS().indexOf(s);
    return `<div class="sp-bar"><div class="wrap">
        <a class="sp-back" href="#aluminium-systems">${icon('back')}${u('m_alsys')}</a>
        <span class="sp-title">${esc(t(s.name))}</span>
        <a class="btn btn-accent" href="#quote">${u('quote')}</a>
      </div></div>
      <section class="mc-head al-head"><div class="wrap mc-in">
        <div class="mc-art">${alArt(s.art)}</div>
        <div><p class="eyebrow">${pad(i + 1)} · ${u('al_tag')} · ${nAl(s.products.length)}</p><h1>${esc(t(s.name))}</h1><p>${esc(t(s.intro))}</p></div>
      </div></section>
      <div class="wrap">${alSwitch(s.id)}</div>
      <section class="pg-body"><div class="wrap"><div class="alp-grid rv-kids">${s.products.filter((p) => p.visible !== false).map((p, k) => `<a class="alp-tile${p.image ? (p.fit === 'contain' ? ' fit' : '') : ' no-img'}" style="--i:${Math.min(k, 9)}" href="#alp-${esc(p.id)}">
        <span class="alp-im">${p.image ? `<img src="${esc(src(p.image))}" alt="${esc(p.model)}" loading="lazy" decoding="async">` : alArt(s.art)}</span>
        <span class="alp-lab"><b>${esc(p.model)}</b><small>${esc(t(p.name))}</small><span class="alp-go">${u('details')}${icon('arrow')}</span></span>
      </a>`).join('')}</div></div></section>
      <section class="pg-body alp-more" hidden><div class="wrap"><div class="alp-list">${s.products.map((p, k) => `<a class="alp-card" style="--i:${Math.min(k, 9)}" href="#alp-${esc(p.id)}">
        <span class="alp-top"><span class="alp-model">${esc(p.model)}</span><span class="alp-n">${pad(k + 1)}</span></span>
        <b>${esc(t(p.name))}</b>
        <p>${esc(t(p.desc))}</p>
        ${alKeySpecs(p).length ? `<span class="alp-keys">${alKeySpecs(p).map(([k2, v]) => `<span><small>${esc(alShort(k2))}</small>${esc(alChip(k2, v))}</span>`).join('')}</span>` : ''}
        <span class="link-sm">${u('details')}${icon('arrow')}</span>
      </a>`).join('')}</div></div></section>
      ${footerMini()}`;
  }
  function alProdPage(p, s) {
    const specs = p.specs || [];
    const sib = s.products.filter((x) => x.id !== p.id);
    const wa = waLink() ? waLink(`${u('ask_wa_msg', { c: S.company.name })}\n${p.model} · ${t(p.name)}\n${location.origin}/#alp-${p.id}`) : '';
    return `<div class="sp-bar"><div class="wrap">
        <a class="sp-back" href="#${esc(homeSys(p.id) || 'top')}">${icon('back')}${esc(homeSys(p.id) ? t(bySlug(homeSys(p.id)).name) : u('back_home'))}</a>
        <span class="sp-title">${esc(p.model)}</span>
        <button type="button" class="btn btn-accent" data-cart="${esc(p.id)}">${u('cart_add')}</button>
      </div></div>
      <section class="sp-hero al-p"><div class="wrap sp-hero-grid">
        <div>
          <p class="eyebrow">${esc(t(s.name))}</p>
          <h1>${esc(p.model)}</h1>
          <p class="lead">${esc(t(p.name))}</p>
          <p class="sp-maker">${u('prod_maker')}</p>
          <p class="prod-desc">${esc(t(p.desc))}</p>
          ${(p.versions || []).length ? `<p class="al-vh">${u('al_versions')}</p><ul class="sp-apps">${p.versions.map((v) => `<li>${esc(v)}</li>`).join('')}</ul>` : ''}
          <div class="sp-cta">
            <button type="button" class="btn btn-navy" data-cart="${esc(p.id)}">${icon('cart')}${u('cart_add')}</button>
            ${wa ? `<a class="btn btn-wa" href="${esc(wa)}" target="_blank" rel="noopener">${waIcon}${u('ask_price')}</a>` : ''}
          </div>
        </div>
        <div class="sp-hero-media">${alImg(p, s) ? `<figure class="sp-hero-img"><img src="${esc(src(alImg(p, s)))}" alt="${esc(p.model)}">${p.credit && p.credit.t ? `<figcaption class="sp-cr">${p.credit.u && /^https:\/\//.test(p.credit.u) ? `<a href="${esc(p.credit.u)}" target="_blank" rel="noopener nofollow">${esc(p.credit.t)}</a>` : esc(p.credit.t)}</figcaption>` : ''}</figure>` : `<div class="al-p-art">${alArt(s.art)}</div>`}</div>
      </div></section>
      <section class="sp-sec"><div class="wrap sp-two">
        <div><p class="eyebrow">${u('tech_data')}</p><h2>${u('specs')}</h2></div>
        <div>${specs.length ? `${p.order ? `<p class="al-order">${u('al_order')} <b>${esc(p.order)}</b></p>` : ''}<table class="spec-table"><tbody>${specs.map(([k, v]) => `<tr><th scope="row">${esc(alLabel(k))}</th><td>${esc(alVal(v))}</td></tr>`).join('')}</tbody></table>` : `<p class="prod-desc">${u('tech_on_request')}</p>`}
          <p class="spec-note">${icon('info')}<span>${u('tech_source')} <a href="${esc(p.source)}" target="_blank" rel="noopener">MUSKITA</a></span></p>
        </div>
      </div></section>
      ${sib.length ? `<section class="sp-sec"><div class="wrap"><p class="eyebrow">${u('al_more')}</p><div class="al-sib">${sib.filter((x) => homeSys(x.id)).map((x) => `<a href="#alp-${esc(x.id)}"><b>${esc(x.model)}</b><small>${esc(t(x.name))}</small>${icon('arrow')}</a>`).join('')}</div></div></section>` : ''}
      <section class="sp-band"><div class="wrap"><div><h2>${u('cta_title')}</h2><p>${u('cta_body')}</p></div>
        <div class="btns"><button type="button" class="btn btn-accent" data-cart="${esc(p.id)}">${u('cart_add')}</button>${S.company.phone ? `<a class="btn btn-ghost" href="${telLink()}">${icon('phone')}${esc(S.company.phone)}</a>` : ''}</div></div></section>
      ${footerMini()}`;
  }

  // MUSKITA products shown inside each of our main systems (photos: our own project images that match the type)
  const sysList = (slug) => ALS().flatMap((f) => f.products.filter((p) => p.visible !== false && (p.sys || []).includes(slug)).map((p) => ({ p, s: f })));
  // each product shows only its own photo; no borrowed family photos, so no photo appears twice
  const alImg = (p) => p.image || '';
  const homeSys = (pid) => { const r = alProd(pid); return r ? (r.p.sys || []).find((k) => bySlug(k)) : undefined; };
  // products inside a system: a simple grid; picture, name and one line; add to cart on each
  function sysProducts(slug) {
    const L = sysList(slug);
    if (!L.length) return '';
    const fams = [...new Map(L.map(({ s: f }) => [f.id, f])).values()];
    const used = new Set();
    const pic = (p, f) => { const im = alImg(p, f); if (!im || (used.has(im) && !p.image)) return ''; used.add(im); return im; };
    return `<section class="sp-sec pg-sec" id="sp-products"><div class="wrap">
      ${fams.length > 1 ? `<div class="chips mx-chips">${[{ id: 'all', name: { en: 'All', el: 'Όλα' } }, ...fams].map((f) => `<button type="button" data-mxf="${esc(f.id)}" aria-pressed="${f.id === 'all'}">${esc(t(f.name))}</button>`).join('')}</div>` : ''}
      <div class="pg rv-kids">${L.map(({ p, s: f }, k) => `<div class="pg-c" data-fam="${esc(f.id)}" style="--i:${Math.min(k, 8)}">
        <a class="pg-img" href="#alp-${esc(p.id)}">${(() => { const im = pic(p, f); return im ? `<img src="${esc(src(im))}" alt="${esc(p.model)}" loading="lazy" decoding="async">` : alArt(f.art); })()}</a>
        <a class="pg-b" href="#alp-${esc(p.id)}"><b>${esc(p.model)}</b><span>${esc(t(p.name))}</span></a>
        <button type="button" class="pg-add" data-cart="${esc(p.id)}">${icon('cart')}<span>${u('cart_add')}</span></button>
      </div>`).join('')}</div>
    </div></section>`;
  }



  function quickFind() {
    const list = sys();
    if (!list.length) return '';
    const el = lang === 'el';
    return `<section class="qf"><div class="wrap">
      <p class="eyebrow">${el ? 'Βρείτε γρήγορα' : 'Find it fast'}</p><h2 class="qf-h">${el ? 'Τι ψάχνετε;' : 'What are you looking for?'}</h2>
      <div class="qf-grid rv-kids">${list.map((x, i) => { const n = sysList(x.slug).length; return `<a class="qf-t" style="--i:${Math.min(i, 9)}" href="#${esc(x.slug)}"><i>${icon(sysIcon(x))}</i><b>${esc(t(x.name))}</b><small>${n ? `${n} ${u('al_products')}` : esc(t(x.short)).slice(0, 40)}</small></a>`; }).join('')}
        ${works().length ? `<a class="qf-t" style="--i:${Math.min(list.length, 9)}" href="#gallery"><i>${icon('images')}</i><b>${u('m_projects')}</b><small>${works().length} ${el ? 'έργα' : 'jobs'}</small></a>` : ''}
        <a class="qf-t qf-q" style="--i:${Math.min(list.length + 1, 9)}" href="#quote"><i>${icon('file')}</i><b>${u('get_quote')}</b><small>${el ? 'Δωρεάν, χωρίς δέσμευση' : 'Free, no obligation'}</small></a>
      </div></div></section>`;
  }
  /* ---------- customer account ---------- */
  let ACCT = { user: null, reqs: [], mode: 'login', err: '', busy: false };
  async function acctLoad() {
    try { const r = await fetch('/api/acct/me', { credentials: 'same-origin' }); const j = await r.json(); ACCT.user = j.user || null; ACCT.reqs = j.requests || []; } catch (e) {}
    if (ACCT.user) { QB.cust = { ...QB.cust, name: QB.cust.name || ACCT.user.name, email: QB.cust.email || ACCT.user.email, phone: QB.cust.phone || ACCT.user.phone, pnum: QB.cust.pnum || ACCT.user.phone }; qbSave(); }
    $$('.hb-acct').forEach((b) => b.classList.toggle('in', !!ACCT.user));
  }
  function acctSheet() {
    const U = ACCT.user, el = lang === 'el';
    const body = U
      ? `<p class="ac-hi">${esc(u('acct_hi', { n: U.name }))}</p><p class="ac-sub">${esc(U.email)}${U.phone ? ' · ' + esc(U.phone) : ''}</p>
         <h3>${u('acct_reqs')}</h3>${ACCT.reqs.length ? `<ul class="ac-req">${ACCT.reqs.map((r) => `<li><b>${esc(r.ref)}</b><small>${esc(new Date(r.ts).toLocaleDateString(el ? 'el-GR' : 'en-GB'))} · ${r.n}</small><span>${esc((r.items || []).join(', '))}</span></li>`).join('')}</ul>` : `<p class="ac-sub">${u('acct_none')}</p>`}
         <div class="ac-acts"><a class="btn btn-accent" href="#quote" data-acct="close">${icon('cart')}${u('cart')} (${cartCount()})</a><button type="button" class="btn btn-ghost" data-acct="logout">${u('acct_out')}</button></div>`
      : `<div class="ac-tabs"><button type="button" data-acct="mode" data-m="login" aria-pressed="${ACCT.mode === 'login'}">${u('acct_login')}</button><button type="button" data-acct="mode" data-m="reg" aria-pressed="${ACCT.mode === 'reg'}">${u('acct_reg')}</button></div>
         <p class="ac-sub">${u('acct_why')}</p>
         <form class="ac-f" data-acform>
           ${ACCT.mode === 'reg' ? `<label>${u('acct_name')}<input name="name" autocomplete="name" required></label><label>${u('acct_phone')}<input name="phone" type="tel" autocomplete="tel" placeholder="+357"></label>` : ''}
           <label>${u('acct_email')}<input name="email" type="email" autocomplete="email" required></label>
           <label>${u('acct_pw')}<input name="password" type="password" autocomplete="${ACCT.mode === 'reg' ? 'new-password' : 'current-password'}" minlength="8" required></label>
           ${ACCT.err ? `<p class="ac-err">${esc(ACCT.err)}</p>` : ''}
           <button type="submit" class="btn btn-accent"${ACCT.busy ? ' disabled' : ''}>${ACCT.mode === 'reg' ? u('acct_reg') : u('acct_login')}</button>
         </form>`;
    return `<div class="ac-card" role="dialog" aria-modal="true" aria-label="${u('acct')}"><button type="button" class="ac-x" data-acct="close" aria-label="${u('close')}">${icon('close')}</button><p class="eyebrow">${u('acct')}</p>${body}</div>`;
  }
  function acctOpen() {
    let m = $('#acct');
    if (!m) { m = document.createElement('div'); m.id = 'acct'; m.className = 'acct'; document.body.appendChild(m); }
    m.innerHTML = acctSheet(); m.hidden = false; requestAnimationFrame(() => m.classList.add('open'));
  }
  function acctClose() { const m = $('#acct'); if (m) { m.classList.remove('open'); setTimeout(() => { m.hidden = true; }, 250); } }
  async function acctAction(a, el) {
    if (a === 'open') { acctOpen(); acctLoad().then(() => { if ($('#acct') && !$('#acct').hidden) $('#acct').innerHTML = acctSheet(); }); return; }
    if (a === 'close') { acctClose(); return; }
    if (a === 'mode') { ACCT.mode = el.dataset.m; ACCT.err = ''; $('#acct').innerHTML = acctSheet(); return; }
    if (a === 'logout') { try { await fetch('/api/acct/logout', { method: 'POST' }); } catch (e) {} ACCT.user = null; ACCT.reqs = []; $$('.hb-acct').forEach((b) => b.classList.remove('in')); $('#acct').innerHTML = acctSheet(); }
  }
  document.addEventListener('change', (e) => { const g = e.target.closest('[data-sysgo]'); if (g && g.value) location.hash = g.value; });
  document.addEventListener('submit', async (e) => {
    const f = e.target.closest('[data-acform]');
    if (!f) return;
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f).entries());
    ACCT.busy = true; ACCT.err = '';
    try {
      const r = await fetch(ACCT.mode === 'reg' ? '/api/acct/register' : '/api/acct/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) });
      const j = await r.json().catch(() => ({}));
      if (!j.ok) ACCT.err = u({ wrong: 'acct_err', exists: 'acct_exists', invalid: 'acct_inv', too_many: 'acct_many' }[j.error] || 'acct_err');
      else { ACCT.user = j.user; await acctLoad(); if (ACCT.after) { const f = ACCT.after; ACCT.after = null; ACCT.busy = false; acctClose(); f(); return; } }
    } catch (e2) { ACCT.err = u('acct_err'); }
    ACCT.busy = false;
    $('#acct').innerHTML = acctSheet();
  });
  function products() {
    const G = prodGroups();
    if (!G.length) return '';
    return `<section class="prods" id="products"><div class="wrap">
      <div class="proj-head rv"><div><p class="eyebrow">${u('prod_eyebrow')}</p><h2>${u('prod_title')}</h2><p class="prods-sub">${u('prod_sub')}</p></div></div>
      <div class="pcat-grid rv-kids">${G.map((g, k) => `<a class="pcat" style="--i:${k}" href="#models-${esc(g.id)}">
        <span class="pcat-art">${catArt(g.id)}<span class="pcat-n">${nModels(g.list.length)}</span></span>
        <span class="pcat-b"><b class="pcat-h">${esc(g.name)}</b><span class="pcat-m">${g.list.map((x) => esc(x.model)).join(' · ')}</span><span class="link-sm">${u('view_models')}${icon('arrow')}</span></span>
      </a>`).join('')}</div>
    </div></section>`;
  }
  function productPage(x) {
    const specs = (x.specs || []).filter((r) => t(r.label) && String(r.value || '').trim());
    const apps = (x.applications || []).map(t).filter(Boolean);
    return `<div class="sp-bar"><div class="wrap">
        <a class="sp-back" href="#models-${esc(x.cat)}">${icon('back')}${esc(pcat(x.cat) || u('products'))}</a>
        <span class="sp-title">${esc(x.model)}</span>
        <button type="button" class="btn btn-accent" data-addq="${esc(x.id)}">${u('add_quote')}</button>
      </div></div>
      <section class="sp-hero"><div class="wrap sp-hero-grid">
        <div>
          <p class="eyebrow">${esc(pcat(x.cat))}</p>
          <h1>${esc(x.model)}</h1>
          <p class="lead">${esc(t(x.name))}</p>
          <p class="sp-maker">${u('prod_maker')}</p>
          ${t(x.desc) ? `<p class="prod-desc">${esc(t(x.desc))}</p>` : ''}
          <div class="sp-cta">
            <button type="button" class="btn btn-navy" data-addq="${esc(x.id)}">${icon('file')}${u('add_quote')}</button>
            ${waLink() ? `<a class="btn btn-wa" href="${esc(askWa('m', x.id, x.model + ' · ' + t(x.name)))}" target="_blank" rel="noopener">${waIcon}${u('ask_price')}</a>` : ''}
          </div>
          ${apps.length ? `<ul class="sp-apps" aria-label="${u('applications')}">${apps.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
        </div>
        ${x.image ? `<div class="sp-hero-media"><figure class="sp-hero-img" data-pzoom="0"><img src="${esc(src(x.image))}" alt="${esc(x.model)}"></figure>${(x.gallery || []).length ? `<div class="sp-thumbs">${[x.image, ...x.gallery].map((g, k) => `<button type="button" data-pzoom="${k}" aria-label="${u('zoom')}"><img src="${esc(src(g))}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}</div>` : ''}
      </div></section>
      <section class="sp-sec"><div class="wrap sp-two">
        <div><p class="eyebrow">${u('tech_data')}</p><h2>${u('specs')}</h2></div>
        <div>${specs.length ? `<table class="spec-table"><tbody>${specs.map((r) => `<tr><th scope="row">${esc(t(r.label))}</th><td>${esc(r.value)}</td></tr>`).join('')}</tbody></table>` : `<p class="prod-desc">${u('tech_on_request')}</p>`}
          ${t(x.colours) ? `<h3 class="prod-h3">${u('colours')}</h3><p class="prod-desc">${esc(t(x.colours))}</p>` : ''}
          ${specs.length || t(x.colours) ? `<p class="spec-note">${icon('info')}<span>${u('tech_source')}${x.source ? ` <a href="${esc(x.source)}" target="_blank" rel="noopener">MUSKITA</a>` : ''}</span></p>` : ''}
        </div>
      </div></section>
      <section class="sp-band"><div class="wrap"><div><h2>${u('cta_title')}</h2><p>${u('cta_body')}</p></div>
        <div class="btns"><button type="button" class="btn btn-accent" data-addq="${esc(x.id)}">${u('add_quote')}</button>${S.company.phone ? `<a class="btn btn-ghost" href="${telLink()}">${icon('phone')}${esc(S.company.phone)}</a>` : ''}</div></div></section>
      ${footerMini()}`;
  }

  /* ---------- about: image (with video button), text, key points ---------- */
  function about() {
    const img = S.aboutImage || 'img/alu-profiles.jpg';
    const v = (S.values || []).filter((x) => t(x.title));
    const stats = (S.stats || []).filter((x) => String(x.value || '').trim());
    return `<section class="about" id="about">
      <div class="about-grid">
        <figure class="about-media rv">${S.aboutVideo ? `<video src="${esc(src(S.aboutVideo))}" poster="${esc(src(img))}" muted loop autoplay playsinline preload="metadata" aria-hidden="true"></video>` : `<img src="${esc(src(img))}" alt="" loading="lazy">`}${S.heroVideo && !S.aboutVideo ? `<button type="button" class="about-play" data-video aria-label="${u('watch')}">${icon('play')}</button>` : ''}</figure>
        <div class="about-text rv">
          <p class="eyebrow">${u('about_eyebrow')} ${esc(S.company.name)}</p>
          <h2>${esc(t(S.text.introTitle))}</h2>
          <p>${esc(t(S.text.introBody))}</p>
          <a class="link-sm about-more" href="#about-us">${u('ab_more')}${icon('arrow')}</a>
        </div>
        ${v.length ? `<ul class="about-feats rv-kids">${v.slice(0, 4).map((x, i) => `<li style="--i:${i}">${icon(x.icon)}<span>${esc(t(x.title))}</span></li>`).join('')}</ul>` : ''}
      </div>
      <div class="wrap">${stats.length ? `<ul class="about-stats rv-kids">${stats.map((x, i) => `<li style="--i:${i}"><b data-count="${esc(x.value)}">${esc(x.value)}</b><span>${esc(t(x.label))}</span></li>`).join('')}</ul>` : ''}${founder()}</div>
    </section>`;
  }

  /* ---------- About us page ---------- */
  function aboutPage() {
    const img = S.aboutImage || 'img/alu-profiles.jpg', banner = S.heroImage || 'img/glass-room.jpg';
    const v = (S.values || []).filter((x) => t(x.title));
    const stats = (S.stats || []).filter((x) => String(x.value || '').trim());
    const steps = [['ab_s1', 'ab_s1b', 'ruler'], ['ab_s2', 'ab_s2b', 'palette'], ['ab_s3', 'ab_s3b', 'layers'], ['ab_s4', 'ab_s4b', 'check']];
    return `<div class="sp-bar"><div class="wrap">
        <a class="sp-back" href="#tz-about">${icon('back')}${u('back_home')}</a>
        <span class="sp-title">${u('ab_title')}</span>
        <a class="btn btn-accent" href="#quote">${u('quote')}</a>
      </div></div>
      <section class="ab-hero"><img src="${esc(src(banner))}" alt=""><div class="wrap"><p class="eyebrow">${u('ab_title')}</p><h1>${esc(S.company.name)}</h1></div></section>
      <section class="ab-intro"><div class="wrap ab-two">
        <h2>${esc(t(S.text.introTitle))}</h2>
        <div><p>${esc(t(S.text.introBody))}</p>${t(S.text.tagline) ? `<p class="ab-tag">${esc(t(S.text.tagline))}</p>` : ''}</div>
      </div></section>
      ${v.length ? `<section class="ab-values"><div class="wrap"><h2 class="ab-h">${u('ab_values')}</h2><div class="ab-grid">${v.map((x) => `<article class="ab-card"><span class="ab-ic">${icon(x.icon)}</span><h3>${esc(t(x.title))}</h3>${t(x.body) ? `<p>${esc(t(x.body))}</p>` : ''}</article>`).join('')}</div></div></section>` : ''}
      <section class="ab-how"><div class="wrap ab-two">
        <figure class="ab-img"><img src="${esc(src(img))}" alt="" loading="lazy"></figure>
        <div><h2 class="ab-h">${u('ab_how')}</h2><p class="ab-sub">${u('ab_how_sub')}</p>
          <ol class="ab-steps">${steps.map(([h, b, ic], k) => `<li><span class="ab-n">${icon(ic)}<small>${pad(k + 1)}</small></span><div><b>${u(h)}</b><p>${u(b)}</p></div></li>`).join('')}</ol></div>
      </div></section>
      ${stats.length ? `<section class="ab-stats-w"><div class="wrap"><ul class="about-stats">${stats.map((x) => `<li><b>${esc(x.value)}</b><span>${esc(t(x.label))}</span></li>`).join('')}</ul></div></section>` : ''}
      ${String((S.founder || {}).name || '').trim() ? `<section class="ab-founder"><div class="wrap">${founder()}</div></section>` : ''}
      ${prods().length ? `<section class="ab-partner"><div class="wrap ab-two"><div><p class="eyebrow">${u('ab_partner')}</p><p class="ab-sub">${u('ab_partner_b')}</p></div><a class="link-sm" href="#products">${u('ab_partner_l')}${icon('arrow')}</a></div></section>` : ''}
      ${engineering()}
      <section class="ab-cta"><img src="${esc(src(S.heroImage || 'img/house-windows.jpg'))}" alt="" loading="lazy"><div class="wrap"><h2>${u('band_title')}</h2><p>${u('ab_cta_b')}</p><div class="ab-cta-b"><a class="btn btn-accent" href="#quote">${u('get_quote')}${icon('arrow')}</a>${waLink() ? `<a class="btn btn-wa" href="${esc(waLink(u('wa_hello', { c: S.company.name })))}" target="_blank" rel="noopener">${waIcon}WhatsApp</a>` : ''}</div></div></section>
      ${footerMini()}`;
  }

  /* ---------- latest work + gallery ---------- */
  const NEW_DAYS = 45;
  const gf = { home: 'all', page: 'all' };
  const works = () => (S.works || []).filter((w) => w && (w.images || []).length);
  const catName = (id) => { const c = (S.galleryCats || []).find((x) => x.id === id); return c ? t(c.name) : ''; };
  const isNew = (w) => !!w.ts && Date.now() - w.ts < NEW_DAYS * 864e5;
  const workDate = (w) => {
    const m = /^(\d{4})-(\d{2})/.exec(w.date || '');
    return m ? new Date(+m[1], +m[2] - 1, 1).toLocaleDateString(lang === 'el' ? 'el-GR' : 'en-GB', { month: 'short', year: 'numeric' }) : '';
  };

  /* ---------- home: one short block per page, each opens its own page ---------- */
  function teaser(o) {
    return `<section class="tz${o.flip ? ' flip' : ''}" id="tz-${o.id}"><div class="wrap tz-in">
      <a class="tz-media" href="#${o.href}" tabindex="-1" aria-hidden="true"><img src="${esc(src(o.img))}" alt="" loading="lazy"></a>
      <div class="tz-text">
        <p class="eyebrow">${esc(o.eyebrow)}</p>
        <h2>${esc(o.title)}</h2>
        <p>${esc(o.body)}</p>
        ${o.extra || ''}
        <a class="tz-btn" href="#${o.href}"><span>${u('discover')}</span><i>${icon('arrow')}</i></a>
      </div>
    </div></section>`;
  }
  function teasers(part) {
    const out = [], P = prods(), W = works(), list = sys();
    const stats = (S.stats || []).filter((x) => String(x.value || '').trim()).slice(0, 3);
    if (list.length) out.push({ id: 'systems', href: 'systems', img: list[0].image, eyebrow: u('systems_eyebrow'), title: u('m_systems'), body: t(S.text.systemsSub) || u('pg_sys_b'),
      extra: `<ul class="tz-tags">${list.slice(0, 6).map((x) => `<li><a href="#${esc(x.slug)}">${esc(t(x.name))}</a></li>`).join('')}</ul>` });
    out.push({ id: 'about', href: 'about-us', img: S.aboutImage || 'img/alu-profiles.jpg', eyebrow: `${u('about_eyebrow')} ${S.company.name}`, title: u('m_about'), body: t(S.text.introBody) || t(S.text.introTitle),
      extra: stats.length ? `<ul class="tz-stats">${stats.map((x) => `<li><b data-count="${esc(x.value)}">${esc(x.value)}</b><span>${esc(t(x.label))}</span></li>`).join('')}</ul>` : '' });
    if (W.length) out.push({ id: 'gallery', href: 'gallery', img: W[0].images[0], eyebrow: u('gal_eyebrow'), title: u('gallery'), body: u('gal_page_sub'),
      extra: `<div class="tz-thumbs">${W.slice(1, 4).map((w) => `<img src="${esc(src(w.images[0]))}" alt="" loading="lazy">`).join('')}</div>` });
    return out.map((o, i) => ({ ...o, flip: i % 2 === 1 })).filter((o) => (part === 'top' ? o.id === 'systems' : o.id !== 'systems')).map(teaser).join('');
  }

  /* ---------- page hero shared by the systems, profile systems and gallery pages ---------- */
  function pgHero(img, eyebrow, h1, h2, body) {
    return `<section class="pg-hero"><img src="${esc(src(img))}" alt=""><div class="pg-hero-t"><p class="eyebrow">${esc(eyebrow)}</p><h1>${esc(h1)}</h1></div></section>
      <section class="pg-card-w"><div class="wrap"><div class="pg-card"><h2>${esc(h2)}</h2><p>${esc(body)}</p></div></div></section>`;
  }
  function pgBar(back, title) {
    return `<div class="sp-bar"><div class="wrap">
        <a class="sp-back" href="#${back}">${icon('back')}${u('back_home')}</a>
        <span class="sp-title">${esc(title)}</span>
        <a class="btn btn-accent" href="#quote">${u('quote')}</a>
      </div></div>`;
  }
  function systemsPage() {
    const list = sys();
    return `${pgBar('tz-systems', u('m_systems'))}
      ${pgHero(S.heroImage || list[0].image, u('systems_eyebrow'), u('m_systems'), t(S.text.systemsTitle) || u('m_systems'), t(S.text.systemsSub) || u('pg_sys_b'))}
      <section class="pg-body"><div class="wrap"><div class="sys-grid rv-kids">${list.map((x, i) => `<a class="card" style="--i:${Math.min(i, 8)}" href="#${esc(x.slug)}"><img src="${esc(src(x.image))}" alt="" loading="lazy"><span class="card-n">${esc(t(x.name))}${icon('arrow')}</span></a>`).join('')}</div></div></section>
      ${footerMini()}`;
  }
  function productsPage() {
    const L = prods(), used = new Set(L.map((x) => x.cat));
    const cats = (S.productCats || []).filter((c) => used.has(c.id));
    return `${pgBar('tz-products', u('products'))}
      ${pgHero(L[0].image, u('prod_eyebrow'), u('products'), u('pg_prod_h'), u('prod_sub'))}
      <section class="pg-body"><div class="wrap">
        ${cats.length > 1 ? `<div class="chips" role="group" aria-label="${u('products')}">${[{ id: 'all', name: u('all_products') }, ...cats.map((c) => ({ id: c.id, name: t(c.name) }))].map((c) => `<button type="button" data-pf="${esc(c.id)}" aria-pressed="${pf === c.id}">${esc(c.name)}</button>`).join('')}</div>` : ''}
        <div class="prod-grid pg-grid rv-kids" id="prod-grid">${prodCards()}</div>
      </div></section>
      ${footerMini()}`;
  }
  function workCard(w, i) {
    const meta = [catName(w.cat), workDate(w)].filter(Boolean).join(' · ');
    return `<button type="button" class="work" style="--i:${Math.min(i, 8)}" data-work="${esc(w.id)}" aria-label="${esc(t(w.title))}">
      <img src="${esc(src(w.images[0]))}" alt="" loading="lazy">
      ${isNew(w) ? `<span class="work-new">${u('new_label')}</span>` : ''}
      ${w.images.length > 1 ? `<span class="work-n">${icon('images')}${w.images.length}</span>` : ''}
      <span class="work-b">${meta ? `<small>${esc(meta)}</small>` : ''}<b>${esc(t(w.title))}</b>${t(w.place) ? `<em>${esc(t(w.place))}</em>` : ''}</span>
    </button>`;
  }
  function chips(where) {
    const used = new Set(works().map((w) => w.cat));
    const cats = (S.galleryCats || []).filter((c) => used.has(c.id) && t(c.name));
    if (cats.length < 2) return '';
    return `<div class="chips" role="group" aria-label="${u('gallery')}">${[{ id: 'all', name: u('all') }, ...cats.map((c) => ({ id: c.id, name: t(c.name) }))].map((c) => `<button type="button" data-gf="${where}" data-c="${esc(c.id)}" aria-pressed="${gf[where] === c.id}">${esc(c.name)}</button>`).join('')}</div>`;
  }
  const projKey = (w) => String((w.project && (typeof w.project === 'string' ? w.project : w.project.en || w.project.el)) || '').trim().toLowerCase();
  const projWorks = (key) => works().filter((w) => projKey(w) === key);
  function projCard(key, i) {
    const L = projWorks(key), w = L[0], n = L.reduce((a, x) => a + x.images.length, 0);
    return `<a class="work proj" style="--i:${Math.min(i, 8)}" href="#project-${encodeURIComponent(key)}" aria-label="${esc(t(w.project))}">
      <img src="${esc(src(w.images[0]))}" alt="" loading="lazy">
      <span class="proj-stack" aria-hidden="true">${L.slice(1, 3).map((x) => `<img src="${esc(src(x.images[0]))}" alt="" loading="lazy">`).join('')}</span>
      <span class="work-n">${icon('images')}${n}</span>
      <span class="work-b"><small>${L.length} ${lang === 'el' ? (L.length === 1 ? 'εργασία' : 'εργασίες') : (L.length === 1 ? 'job' : 'jobs')}</small><b>${esc(t(w.project))}</b>${t(w.place) ? `<em>${esc(t(w.place))}</em>` : ''}</span>
    </a>`;
  }
  function workList(where) {
    const list = works().filter((w) => gf[where] === 'all' || w.cat === gf[where]);
    const seen = new Set(), out = [];
    list.forEach((w) => { const k = projKey(w); if (!k) out.push(w); else if (!seen.has(k)) { seen.add(k); out.push(k); } });
    const shown = where === 'home' ? out.slice(0, 6) : out;
    return shown.length ? shown.map((x, i) => (typeof x === 'string' ? projCard(x, i) : workCard(x, i))).join('') : `<p class="work-empty">${u('no_work')}</p>`;
  }
  function projectPage(key) {
    const L = projWorks(key), w0 = L[0], el = lang === 'el';
    return `<div class="sp-bar"><div class="wrap">
        <a class="sp-back" href="#gallery">${icon('back')}${u('gallery')}</a>
        <span class="sp-title">${esc(t(w0.project))}</span>
        <a class="btn btn-accent" href="#quote">${u('quote')}</a>
      </div></div>
      <section class="pj-head"><div class="wrap">
        <p class="eyebrow">${el ? 'Έργο' : 'Project'} · ${L.length} ${el ? (L.length === 1 ? 'εργασία' : 'εργασίες') : (L.length === 1 ? 'job' : 'jobs')}</p>
        <h1>${esc(t(w0.project))}</h1>${t(w0.place) ? `<p class="pj-place">${esc(t(w0.place))}</p>` : ''}
        <nav class="pj-jump">${L.map((w, k) => `<a href="#pj-${k}" data-pjj="${k}"><small>${pad(k + 1)}</small>${esc(t(w.title) || catName(w.cat))}</a>`).join('')}</nav>
      </div></section>
      ${L.map((w, k) => `<section class="pj-job" id="pj-${k}"><div class="wrap">
        <div class="pj-jh rv"><span class="pj-no">${pad(k + 1)}</span><div><h2>${esc(t(w.title))}</h2><p>${esc([catName(w.cat), workDate(w)].filter(Boolean).join(' · '))}</p></div></div>
        <div class="pj-grid rv-kids n${Math.min(w.images.length, 4)}">${w.images.map((im, m) => `<button type="button" style="--i:${Math.min(m, 8)}" data-pjz="${esc(w.id)}" data-k="${m}" aria-label="${u('zoom')}"><img src="${esc(src(im))}" alt="${esc(t(w.title))}" loading="lazy"></button>`).join('')}</div>
      </div></section>`).join('')}
      ${footerMini()}`;
  }
  function projects() {
    if (!works().length) return '';
    return `<section class="projects" id="projects">
      <div class="wrap proj-head rv"><div><p class="eyebrow">${u('gal_eyebrow')}</p><h2>${u('gal_title')}</h2></div><a class="link-sm" href="#gallery">${u('gal_view')}${icon('arrow')}</a></div>
      <div class="wrap">${chips('home')}</div>
      <div class="work-grid home rv-kids" id="work-home">${workList('home')}</div>
    </section>`;
  }
  function galleryPage() {
    return `<div class="sp-bar"><div class="wrap">
        <a class="sp-back" href="#tz-gallery">${icon('back')}${u('back_home')}</a>
        <span class="sp-title">${u('gallery')}</span>
        <a class="btn btn-accent" href="#quote">${u('quote')}</a>
      </div></div>
      ${pgHero(works()[0].images[0], u('gallery'), u('gal_page_title'), u('pg_gal_h'), u('gal_page_sub'))}
      <section class="pg-body"><div class="wrap">${chips('page')}<div class="work-grid rv-kids" id="work-page">${workList('page')}</div></div></section>
      ${footerMini()}`;
  }

  function band() {
    return `<section class="band"><div class="wrap band-grid">
      <div class="band-cta rv"><span class="band-ic">${icon('handshake')}</span><div><h3>${u('band_title')}</h3><p>${u('band_body')}</p></div><a class="btn btn-accent" href="#quote">${u('contact_us')}${icon('arrow')}</a></div>
    </div></section>`;
  }

  /* ---------- reviews (Play Store style: Google sign-in, one review per account, shown at once) ---------- */
  const reviewsList = () => (S.reviews || []).filter((r) => r && String(r.text || '').trim() && String(r.name || '').trim());
  const STAR = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z';
  const stars = (n) => `<span class="stars" role="img" aria-label="${n} / 5">${[1, 2, 3, 4, 5].map((i) => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}" aria-hidden="true"><path d="${STAR}"/></svg>`).join('')}</span>`;
  const rate5 = (r) => Math.min(5, Math.max(1, Math.round(+r.rating) || 5));
  const rvDay = (ts) => (ts ? new Date(ts).toLocaleDateString(lang === 'el' ? 'el-GR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const GCID = () => String((S.reviewSettings || {}).googleClientId || '').trim();
  // Google sign-in for reviews is switched off for now: reviews use the simple form and wait for approval in the admin.
  const GOOGLE_REVIEWS = false;
  const googleOn = () => GOOGLE_REVIEWS && !!(GCID() || S.devLogin);
  let RV = { user: null, mine: null };
  let rvVotes = {};
  try { rvVotes = JSON.parse(localStorage.getItem('rv-votes') || '{}') || {}; } catch (e) {}
  const uRevs = () => (S.ureviews || []).filter((r) => r && r.text);
  const allRevs = () => [...uRevs(), ...reviewsList().map((r) => ({ ...r, legacy: true }))];
  const byRelevance = (a, b) => (!!b.verified - !!a.verified) || ((b.helpful || 0) - (a.helpful || 0)) || (((b.photos || []).length > 0) - ((a.photos || []).length > 0)) || ((b.uts || b.ts || 0) - (a.uts || a.ts || 0));
  const hue = (s) => [...String(s || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  const avatar = (r) => (r.pic ? `<span class="rva"><img src="${esc(r.pic)}" alt="" referrerpolicy="no-referrer" loading="lazy"></span>` : `<span class="rva" style="--h:${hue(r.name)}">${esc(String(r.name || '?').trim().charAt(0).toUpperCase())}</span>`);

  function revCard(r, i) {
    const own = RV.mine && r.id === RV.mine.id;
    const edited = r.uts && r.ts && r.uts - r.ts > 60000;
    const v = rvVotes[r.id] || 0;
    const meta = [own ? u('rv_your') : '', rvDay(r.uts || r.ts), edited ? u('rv_edited') : '', r.legacy ? r.place : ''].filter(Boolean).join(' · ');
    return `<article class="rvc" style="--i:${i || 0}" data-rid="${esc(r.id)}">
      <header class="rvc-h">${avatar(r)}<div class="rvc-n"><b>${esc(r.name)}</b>${r.verified ? `<small class="rv-ver">${icon('check')}${u('rv_verified')}</small>` : ''}</div>
        ${!r.legacy && !own ? `<div class="rvc-menu"><button type="button" class="rvc-more" data-rvmenu aria-label="${u('rv_more')}" aria-expanded="false">${icon('dots')}</button><div class="rvc-pop" hidden><button type="button" data-rvreport="${esc(r.id)}">${icon('info')}${u('rv_report')}</button></div></div>` : ''}</header>
      <div class="rvc-meta">${stars(rate5(r))}<span>${esc(meta)}</span></div>
      ${r.title ? `<h3>${esc(r.title)}</h3>` : ''}
      <p class="rvc-t">${esc(r.text)}</p>
      ${(r.photos || []).length ? `<div class="rev-ph">${r.photos.map((ph, k) => `<button type="button" data-rvp="${esc(r.id)}" data-k="${k}" aria-label="${u('zoom')}"><img src="${esc(src(ph))}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
      ${r.project ? `<small class="rev-proj">${esc(r.project)}</small>` : ''}
      ${r.helpful ? `<p class="rvc-hn">${r.helpful === 1 ? u('rv_helpful_1') : u('rv_helpful_n', { n: r.helpful })}</p>` : ''}
      ${!r.legacy && !own ? `<div class="rvc-vote"><span>${u('rv_was')}</span><button type="button" data-rvvote="${esc(r.id)}" data-v="1" aria-pressed="${v === 1}">${u('yes')}</button><button type="button" data-rvvote="${esc(r.id)}" data-v="-1" aria-pressed="${v === -1}">${u('no')}</button></div>` : ''}
      ${r.reply && r.reply.text ? `<div class="rvc-reply"><div><b>${esc(u('rv_reply_from', { c: S.company.name }))}</b><span>${esc(rvDay(r.reply.ts))}</span></div><p>${esc(r.reply.text)}</p></div>` : ''}
    </article>`;
  }
  function revSummary(L) {
    const n = L.length, avg = n ? L.reduce((a, r) => a + rate5(r), 0) / n : 0;
    return `<div class="rv-sum"><div class="rv-big"><b>${avg.toFixed(1)}</b>${stars(Math.round(avg))}<span>${n === 1 ? u('rev_one') : u('rev_count', { n })}</span></div>
      <ul class="rv-bars" aria-hidden="true">${[5, 4, 3, 2, 1].map((s) => { const c = L.filter((r) => rate5(r) === s).length; return `<li><span>${s}</span><i><b style="width:${n ? Math.round((c / n) * 100) : 0}%"></b></i></li>`; }).join('')}</ul></div>`;
  }
  function rateBox() {
    if (RV.mine) return `<div class="rv-rate mine"><p class="rv-rate-h">${u('rv_your')}</p>${stars(rate5(RV.mine))}<p class="rv-mine-t">${esc(RV.mine.text)}</p>${RV.mine.hidden ? `<p class="rv-rate-s">${u('rv_hidden')}</p>` : ''}<button type="button" class="link-sm" data-review>${icon('pen')}${u('rv_edit')}</button></div>`;
    return `<div class="rv-rate"><p class="rv-rate-h">${u('rv_rate')}</p><p class="rv-rate-s">${u('rv_rate_sub')}</p>
      <div class="rv-pick" role="group" aria-label="${u('rev_rating')}">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-rate="${i}" aria-label="${i} / 5"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}"/></svg></button>`).join('')}</div>
      <button type="button" class="link-sm" data-review>${u('rev_write')}</button></div>`;
  }
  function reviews() {
    const L = allRevs().sort(byRelevance), n = L.length, el = lang === 'el';
    const who = n
      ? `<ul class="rv2-list">${L.slice(0, 5).map((r, i) => `<li style="--i:${i}">${avatar(r)}<div><div class="rv2-nm"><b>${esc(r.name)}</b>${stars(rate5(r))}</div><p>${esc(r.text)}</p><small>${esc([r.verified ? u('rv_verified') : '', rvDay(r.uts || r.ts) || r.place || ''].filter(Boolean).join(' · '))}</small></div></li>`).join('')}</ul>
         ${n > 5 ? `<a class="srl-all" href="#all-reviews">${u('rv_see_all')} (${n})${icon('arrow')}</a>` : ''}`
      : `<div class="rv2-empty"><ul aria-hidden="true">${[0, 1, 2].map(() => '<li><i></i><span><em></em><em></em></span></li>').join('')}</ul><b>${el ? 'Δεν υπάρχουν ακόμη κριτικές' : 'No reviews yet'}</b><p>${el ? 'Γράψτε πρώτοι τη γνώμη σας.' : 'Be the first to share your experience.'}</p></div>`;
    return `<section class="reviews rv2" id="reviews"><div class="wrap">
      <div class="rv2-box rv">
        <div class="rv2-l">
          <p class="eyebrow">${u('reviews')}</p><h2>${u('rv_h')}</h2>
          ${n ? revSummary(L) : `<p class="rev-sub">${u(googleOn() ? 'rv_empty_g' : 'rev_empty')}</p>`}
          ${rateBox()}
        </div>
        <div class="rv2-r">
          <div class="rv2-rh"><b>${el ? 'Ποιοι μας αξιολόγησαν' : 'Who reviewed us'}</b><span>${n}</span></div>
          ${who}
        </div>
      </div>
    </div></section>`;
  }
  let rvSort = 'rel', rvStar = 0;
  function revPageList() {
    let L = allRevs();
    if (rvStar) L = L.filter((r) => rate5(r) === rvStar);
    L.sort(rvSort === 'new' ? (a, b) => (b.uts || b.ts || 0) - (a.uts || a.ts || 0) : byRelevance);
    return L.length ? L.map(revCard).join('') : `<p class="rev-sub">${u('rv_none_filter')}</p>`;
  }
  function revPage() {
    const L = allRevs();
    return `<div class="sp-bar"><div class="wrap">
        <a class="sp-back" href="#reviews">${icon('back')}${u('back_home')}</a>
        <span class="sp-title">${u('rv_h')}</span>
        <button type="button" class="btn btn-accent" data-review>${u(RV.mine ? 'rv_edit' : 'rev_write')}</button>
      </div></div>
      <section class="gal-head rvp-head"><div class="wrap"><p class="eyebrow">${u('reviews')}</p><h1>${u('rv_h')}</h1>${googleOn() ? `<p>${u('rv_page_sub')}</p>` : ''}
        ${L.length ? revSummary(L) : ''}
        <div class="chips rvp-chips" role="group" aria-label="${u('rv_h')}">${[['rel', u('rv_sort_rel')], ['new', u('rv_sort_new')]].map(([k, l]) => `<button type="button" data-rvsort="${k}" aria-pressed="${rvSort === k}">${l}</button>`).join('')}${[5, 4, 3, 2, 1].map((s) => `<button type="button" data-rvstar="${s}" aria-pressed="${rvStar === s}">${s} ★</button>`).join('')}</div></div></section>
      <section class="gal-body rvp-body"><div class="wrap"><div class="rvp-list" id="rvp-list">${revPageList()}</div></div></section>
      ${footerMini()}`;
  }
  // redraw the review section (and the all-reviews page when it is open) after a change
  function refreshReviews() {
    const old = $('#reviews');
    if (old) { const w = document.createElement('div'); w.innerHTML = reviews(); const n = w.firstElementChild; old.replaceWith(n); reveal(n, true); }
    if (revOpen) { const sp = $('#sp'), y = sp.scrollTop; sp.innerHTML = revPage(); sp.scrollTop = y; }
  }
  function redrawCard(id) {
    const r = allRevs().find((x) => x.id === id);
    if (!r) return;
    $$(`[data-rid="${id}"]`).forEach((el) => { const w = document.createElement('div'); w.innerHTML = revCard(r, +getComputedStyle(el).getPropertyValue('--i') || 0); el.replaceWith(w.firstElementChild); });
  }
  function toast(msg) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove('on'), 3400);
  }
  async function rvApi(path, method, body) {
    const r = await fetch(path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
    const j = await r.json().catch(() => ({}));
    return { status: r.status, ok: r.ok && j.ok !== false, j };
  }
  function upsertMine(r) {
    const L = S.ureviews || (S.ureviews = []);
    const k = L.findIndex((x) => x.id === r.id);
    if (r.hidden) { if (k >= 0) L.splice(k, 1); }
    else if (k >= 0) L[k] = r; else L.unshift(r);
    RV.mine = r;
  }
  async function rvLoadMe() {
    if (!googleOn() || PREVIEW) return;
    try {
      const { ok, j } = await rvApi('/api/review/me', 'GET');
      if (!ok) return;
      RV.user = j.user;
      if (j.mine) upsertMine(j.mine);
      if (j.user || j.mine) refreshReviews();
    } catch (e) {}
  }
  // Google Identity Services: loaded only when someone wants to write a review
  let gsiP = null, gsiInit = false, rvPreset = 0;
  function loadGsi() {
    if (window.google && google.accounts && google.accounts.id) return Promise.resolve();
    if (!GCID()) return Promise.reject(new Error('no client id'));
    return gsiP || (gsiP = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = () => res();
      s.onerror = () => { gsiP = null; rej(new Error('gsi')); };
      document.head.appendChild(s);
    }));
  }
  function renderGsiButton() {
    const el = $('#gsi-btn');
    if (!el || !window.google || !google.accounts) return;
    if (!gsiInit) { google.accounts.id.initialize({ client_id: GCID(), callback: (resp) => rvLogin({ credential: resp.credential }), ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true }); gsiInit = true; }
    google.accounts.id.renderButton(el, { theme: 'filled_black', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'left', locale: lang === 'el' ? 'el' : 'en', width: Math.max(220, Math.min(340, el.clientWidth || 300)) });
  }
  async function rvLogin(body) {
    const st = $('#rv-status');
    try {
      const { ok, j } = await rvApi('/api/review/login', 'POST', body);
      if (!ok) throw new Error('login');
      RV.user = j.user;
      if (j.mine) upsertMine(j.mine);
      refreshReviews();
      if ($('#rvm') && !$('#rvm').hidden) openReview(rvPreset);
    } catch (e) { if (st) { st.textContent = u('rv_err_login'); st.className = 'q-status err'; } }
  }

  function rvModal() {
    let m = $('#rvm');
    if (!m) { m = document.createElement('div'); m.id = 'rvm'; m.className = 'rvm'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); document.body.appendChild(m); }
    m.setAttribute('aria-label', u('rev_form_title'));
    m.hidden = false;
    lock(true, 'rvm');
    return m;
  }
  const starPick = (n) => `<div class="star-pick" role="radiogroup" aria-label="${u('rev_rating')}">${[1, 2, 3, 4, 5].map((i) => `<button type="button" role="radio" class="${i <= n ? 'on' : ''}" aria-checked="${i === n}" data-star="${i}" aria-label="${i} / 5"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}"/></svg></button>`).join('')}</div>`;
  const photoBox = () => `<div class="f"><span class="lbl">${u('rev_photos')}</span><div class="qb-files" id="rv-files"></div><label class="btn btn-sm btn-ghost qb-up">${icon('images')}<span id="rv-up-t">${u('qb_add_file')}</span><input type="file" id="rv-file" accept="image/jpeg,image/png,image/webp,image/heic" multiple></label><small class="qb-hint">${u('rev_photos_hint')}</small></div>`;
  function openReview(preset) {
    rvPreset = +preset || 0;
    if (!googleOn()) { openReviewLegacy(rvPreset); return; }
    const m = rvModal();
    if (!RV.user) {
      m.innerHTML = `<div class="rvm-card rvm-sign">
        <button type="button" class="rvm-x" data-rv-close aria-label="${u('close')}">&times;</button>
        <h3>${u('rv_signin_t')}</h3><p class="rvm-p">${u('rv_signin_b')}</p>
        <div id="gsi-btn" class="gsi-btn"></div>
        ${S.devLogin ? `<button type="button" class="btn btn-ghost" data-rvdev>Test sign-in (local only)</button>` : ''}
        <p class="q-status" id="rv-status" role="status" aria-live="polite"></p>
        <p class="qb-hint">${u('rv_privacy')}</p></div>`;
      if (GCID()) loadGsi().then(renderGsiButton).catch(() => { const st = $('#rv-status'); if (st) { st.textContent = u('rv_err_login'); st.className = 'q-status err'; } });
      setTimeout(() => { const x = m.querySelector('.rvm-x'); if (x) x.focus({ preventScroll: true }); }, 50);
      return;
    }
    const mine = RV.mine, rating = rvPreset || (mine ? rate5(mine) : 0);
    rvPhotos = mine ? (mine.photos || []).map((p, k) => ({ path: p, name: u('rv_photo_n', { n: k + 1 }) })) : [];
    m.dataset.rating = String(rating);
    m.innerHTML = `<form class="rvm-card" id="rv-form" novalidate>
      <button type="button" class="rvm-x" data-rv-close aria-label="${u('close')}">&times;</button>
      <h3>${u(mine ? 'rv_edit' : 'rev_form_title')}</h3>
      <div class="rvm-user">${avatar(RV.user)}<div><small>${u('rv_posting_as')}</small><b>${esc(RV.user.name)}</b></div><button type="button" class="link-sm" data-rvsignout>${u('rv_signout')}</button></div>
      <div class="f"><span class="lbl">${u('rev_rating')}</span>${starPick(rating)}</div>
      <div class="f"><label for="rv-text">${u('rev_text')} *</label><textarea id="rv-text" maxlength="1500" rows="5" placeholder="${esc(u('rv_desc_ph'))}">${esc(mine ? mine.text : '')}</textarea></div>
      ${photoBox()}
      <div class="q-actions"><button type="submit" class="btn btn-accent" id="rv-send">${u(mine ? 'rv_update' : 'rv_post')}${icon('arrow')}</button>${mine ? `<button type="button" class="btn btn-ghost rv-del" data-rvdel>${icon('trash')}${u('rv_delete')}</button>` : ''}</div>
      <p class="q-status" id="rv-status" role="status" aria-live="polite"></p>
      <p class="qb-hint">${u('rv_privacy')}</p>
    </form>`;
    rvDraw();
    setTimeout(() => { const t = $('#rv-text'); if (t) t.focus({ preventScroll: true }); }, 50);
  }
  function openReviewLegacy(preset) {
    const m = rvModal(), el = lang === 'el';
    if (!ACCT.user) {
      m.innerHTML = `<div class="rvm-card rv-gate">
        <button type="button" class="rvm-x" data-rv-close aria-label="${u('close')}">&times;</button>
        <span class="rv-gate-ic">${icon('user')}</span>
        <h3>${el ? 'Συνδεθείτε για να γράψετε κριτική' : 'Log in to write a review'}</h3>
        <p>${el ? 'Οι κριτικές γράφονται από λογαριασμούς πελατών, ώστε να είναι αληθινές. Η δημιουργία λογαριασμού παίρνει ένα λεπτό.' : 'Reviews come from customer accounts, so every review is real. Creating an account takes a minute.'}</p>
        <div class="rv-gate-b"><button type="button" class="btn btn-accent" data-rvgate="login">${u('acct_login')}</button><button type="button" class="btn btn-ghost" data-rvgate="reg">${u('acct_reg')}</button></div>
      </div>`;
      m.dataset.rating = String(preset || 0);
      return;
    }
    m.innerHTML = `<form class="rvm-card" id="rv-form" novalidate>
      <button type="button" class="rvm-x" data-rv-close aria-label="${u('close')}">&times;</button>
      <h3>${u('rev_form_title')}</h3>
      <div class="f"><span class="lbl">${u('rev_rating')}</span>${starPick(preset)}</div>
      <p class="rv-as">${icon('user')}<span>${el ? 'Γράφετε ως' : 'Posting as'} <b>${esc(ACCT.user.name)}</b></span>${ACCT.reqs.length ? `<small class="rv-ver">${icon('check')}${u('rv_verified')}</small>` : ''}</p>
      <div class="q-row"><div class="f"><label for="rv-place">${u('rev_place')}</label><input id="rv-place" maxlength="60"></div></div>
      <div class="f"><label for="rv-title">${u('rev_title_f')}</label><input id="rv-title" maxlength="100"></div>
      <div class="f"><label for="rv-text">${u('rev_text')} *</label><textarea id="rv-text" maxlength="1200" required></textarea></div>
      <div class="f"><label for="rv-project">${u('rev_project')}</label><input id="rv-project" maxlength="100"></div>
      ${photoBox()}
      <div class="hp" aria-hidden="true"><input id="rv-web" tabindex="-1" autocomplete="off"></div>
      <div class="q-actions"><button type="submit" class="btn btn-accent" id="rv-send">${u('rev_send')}${icon('arrow')}</button></div>
      <p class="q-status" id="rv-status" role="status" aria-live="polite"></p>
    </form>`;
    m.dataset.rating = String(preset || 0);
    rvPhotos = [];
    setTimeout(() => $('#rv-text') && $('#rv-text').focus({ preventScroll: true }), 50);
  }
  let rvPhotos = [];
  function rvDraw() { const b = $('#rv-files'); if (b) b.innerHTML = rvPhotos.map((f, k) => `<span class="qb-file">${f.path ? `<img class="qb-file-im" src="${esc(src(f.path))}" alt="">` : icon('images')}<b>${esc(f.name)}</b><button type="button" data-rvf-del="${k}" aria-label="${u('qb_remove')}">&times;</button></span>`).join(''); }
  async function rvUpload(files) {
    const tx = $('#rv-up-t');
    for (const file of files.slice(0, 3 - rvPhotos.length)) {
      if (tx) tx.textContent = u('qb_uploading');
      try {
        const bmp = await createImageBitmap(file);
        const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
        c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
        c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
        const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82));
        let id = 'preview';
        if (!PREVIEW) {
          const r = await fetch('/api/upload?for=review', { method: 'POST', headers: { 'content-type': 'image/jpeg', 'x-filename': encodeURIComponent(file.name) }, body: blob });
          const j = await r.json().catch(() => ({}));
          if (!r.ok || !j.ok) throw new Error('up');
          id = j.id;
        }
        rvPhotos.push({ id, name: file.name });
      } catch (e) { const st = $('#rv-status'); if (st) { st.textContent = u('qb_err_file'); st.className = 'q-status err'; } }
    }
    if (tx) tx.textContent = u('qb_add_file');
    rvDraw();
  }
  function closeReview() { const m = $('#rvm'); if (m) { m.hidden = true; m.innerHTML = ''; } lock(false, 'rvm'); }
  async function submitReview() {
    if (!googleOn()) { submitLegacy(); return; }
    const m = $('#rvm'), st = $('#rv-status'), btn = $('#rv-send');
    const d = { rating: +m.dataset.rating, text: $('#rv-text').value.trim(), photos: rvPhotos.map((f) => f.path || f.id), lang };
    st.className = 'q-status';
    if (!d.rating || d.text.length < 10) { st.textContent = u('rv_need'); st.classList.add('err'); return; }
    btn.disabled = true;
    const was = !!RV.mine;
    try {
      const { status, ok, j } = await rvApi('/api/review/mine', 'POST', d);
      if (status === 401) { RV.user = null; openReview(d.rating); return; }
      if (!ok) throw new Error('send');
      upsertMine(j.review);
      closeReview();
      refreshReviews();
      toast(u(was ? 'rv_updated' : 'rv_live'));
    } catch (e) { st.textContent = u('send_err'); st.classList.add('err'); btn.disabled = false; }
  }
  async function submitLegacy() {
    const m = $('#rvm'), st = $('#rv-status'), btn = $('#rv-send');
    const d = { rating: +m.dataset.rating, name: ACCT.user ? ACCT.user.name : '', place: $('#rv-place').value.trim(), title: $('#rv-title').value.trim(), project: $('#rv-project').value.trim(), text: $('#rv-text').value.trim(), photos: rvPhotos.map((f) => f.id), website: $('#rv-web').value, lang };
    st.className = 'q-status';
    if (!d.rating || !d.name || d.text.length < 10) { st.textContent = u('rev_need'); st.classList.add('err'); return; }
    btn.disabled = true;
    try {
      if (!PREVIEW) {
        const r = await fetch('/api/review', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ok) throw new Error('send');
      }
      $('#rv-form').innerHTML = `<button type="button" class="rvm-x" data-rv-close aria-label="${u('close')}">&times;</button><div class="rvm-ok">${stars(d.rating)}<h3>${u('rev_thanks')}</h3><button type="button" class="btn btn-ghost" data-rv-close>${u('close')}</button></div>`;
    } catch (e) {
      st.textContent = u('send_err');
      st.classList.add('err');
      btn.disabled = false;
    }
  }
  async function rvAction(el) {
    if (el.matches('[data-rvdev]')) { rvLogin({ dev: true, sub: 'dev-' + (localStorage.getItem('rv-dev') || 'a'), name: 'Test Customer', email: 'test@example.com' }); return; }
    if (el.matches('[data-rvsignout]')) {
      await rvApi('/api/review/logout', 'POST', {}).catch(() => {});
      RV.user = null; RV.mine = null;
      if (googleOn() && window.google && google.accounts) google.accounts.id.disableAutoSelect();
      closeReview(); refreshReviews(); toast(u('rv_signed_out'));
      return;
    }
    if (el.matches('[data-rvdel]')) {
      if (!el.dataset.armed) { el.dataset.armed = '1'; el.lastChild.textContent = u('rv_sure'); return; }
      const { ok } = await rvApi('/api/review/mine', 'DELETE').catch(() => ({ ok: false }));
      if (!ok) { const st = $('#rv-status'); if (st) { st.textContent = u('send_err'); st.className = 'q-status err'; } return; }
      S.ureviews = (S.ureviews || []).filter((x) => !RV.mine || x.id !== RV.mine.id);
      RV.mine = null;
      closeReview(); refreshReviews(); toast(u('rv_deleted'));
      return;
    }
    if (el.matches('[data-rvvote]')) {
      const id = el.dataset.rvvote, v = +el.dataset.v, nv = rvVotes[id] === v ? 0 : v;
      const r = uRevs().find((x) => x.id === id);
      if (!r) return;
      const before = rvVotes[id] || 0;
      rvVotes[id] = nv;
      r.helpful = Math.max(0, (r.helpful || 0) + (nv === 1 ? 1 : 0) - (before === 1 ? 1 : 0));
      try { localStorage.setItem('rv-votes', JSON.stringify(rvVotes)); } catch (e) {}
      redrawCard(id);
      if (!PREVIEW) { const { ok, j } = await rvApi('/api/review/vote', 'POST', { id, v: nv }).catch(() => ({})); if (ok && typeof j.helpful === 'number') { r.helpful = j.helpful; redrawCard(id); } }
      return;
    }
    if (el.matches('[data-rvreport]')) {
      $$('.rvc-pop').forEach((p) => { p.hidden = true; });
      if (!PREVIEW) await rvApi('/api/review/report', 'POST', { id: el.dataset.rvreport }).catch(() => {});
      toast(u('rv_reported'));
    }
  }

  function founder() {
    const f = S.founder || {};
    if (!String(f.name || '').trim()) return '';
    return `<div class="founder rv${f.photo ? '' : ' no-photo'}">
      ${f.photo ? `<figure><img src="${esc(src(f.photo))}" alt="${esc(f.name)}" loading="lazy"></figure>` : ''}
      <div>
        <p class="eyebrow">${u('leadership')}</p>
        <h3>${esc(f.name)}</h3>
        ${t(f.role) ? `<p class="role">${esc(t(f.role))}</p>` : ''}
        ${t(f.bio) ? `<p class="bio">${esc(t(f.bio))}</p>` : ''}
        ${t(f.quote) ? `<blockquote>“${esc(t(f.quote))}”</blockquote>` : ''}
      </div>
    </div>`;
  }

  const PARTS = {
    en: [['Double glazing', 'Two panes with an insulating gap keep heat and noise out.'], ['EPDM seals', 'Rubber gaskets stop dust, wind and rain getting in.'], ['Thermal break', 'Polyamide strips separate the outside metal from the inside, so the frame stays cool in summer.'], ['Multi-chamber frame', 'Hollow chambers make the frame rigid and add insulation.'], ['Hidden drainage', 'Any water that gets in runs straight back outside.']],
    el: [['Διπλά τζάμια', 'Δύο υαλοπίνακες με μονωτικό κενό κρατούν έξω τη ζέστη και τον θόρυβο.'], ['Λάστιχα EPDM', 'Τα λάστιχα στεγάνωσης σταματούν σκόνη, αέρα και βροχή.'], ['Θερμοδιακοπή', 'Ράβδοι πολυαμιδίου χωρίζουν το εξωτερικό από το εσωτερικό μέταλλο, έτσι το πλαίσιο μένει δροσερό το καλοκαίρι.'], ['Πλαίσιο πολλαπλών θαλάμων', 'Οι θάλαμοι κάνουν το πλαίσιο άκαμπτο και προσθέτουν μόνωση.'], ['Κρυφή αποστράγγιση', 'Όποιο νερό μπει, βγαίνει αμέσως έξω.']],
  };
  function engineering() {
    const parts = PARTS[lang] || PARTS.en;
    return `<section class="eng" id="engineering"><div class="wrap">
      <div class="eng-head rv"><div><p class="eyebrow">${u('eng_eyebrow')}</p><h2>${u('eng_title')}</h2></div><p>${u('eng_body')}</p></div>
      <div class="eng-grid">
        <div class="drawing rv" id="drawing">
          <svg viewBox="0 0 460 360" role="img" aria-label="Thermal-break aluminium window section">
            <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#9aa3a8"/><line x1="0" y1="0" x2="0" y2="6" stroke="#7d878d" stroke-width="2"/></pattern></defs>
            <text class="d-txt" x="20" y="28">${u('exterior')}</text><text class="d-txt" x="440" y="28" text-anchor="end">${u('interior')}</text>
            <g class="part" data-p="1"><rect class="d-gas" x="196" y="40" width="40" height="150"/><rect class="d-glass" x="188" y="40" width="8" height="150"/><rect class="d-glass" x="236" y="40" width="8" height="150"/><rect class="d-spacer" x="196" y="172" width="40" height="18"/></g>
            <g class="part" data-p="2"><path class="d-gasket" d="M176 160h12v34h-12zM244 160h12v34h-12z"/><circle class="d-gasket" cx="158" cy="246" r="5"/><circle class="d-gasket" cx="292" cy="246" r="5"/></g>
            <g class="part" data-p="4"><path class="d-alu" d="M150 194h50v56h-50z"/><path class="d-void" d="M162 206h26v32h-26z"/><path class="d-alu" d="M232 194h70v56h-70z"/><path class="d-void" d="M244 206h20v32h-20zM270 206h20v32h-20z"/><path class="d-alu" d="M126 254h74v70h-74z"/><path class="d-void" d="M138 266h50v20h-50zM138 292h50v20h-50z"/><path class="d-alu" d="M232 254h92v70h-92z"/><path class="d-void" d="M244 266h30v46h-30zM280 266h32v46h-32z"/></g>
            <g class="part" data-p="3"><rect class="d-break" x="200" y="200" width="32" height="10"/><rect class="d-break" x="200" y="234" width="32" height="10"/><rect class="d-break" x="200" y="262" width="32" height="10"/><rect class="d-break" x="200" y="306" width="32" height="10"/></g>
            <g class="part" data-p="5"><rect class="d-void" x="140" y="320" width="16" height="6"/><path class="d-water" d="M148 300v44M141 337l7 8 7-8"/></g>
            ${[[1, 216, 90, 330, 70, 342, 68], [2, 250, 176, 330, 140, 342, 134], [3, 216, 239, 100, 200, 88, 196], [4, 300, 290, 390, 270, 402, 268], [5, 148, 336, 90, 320, 78, 318]]
              .map(([n, x1, y1, x2, y2, cx, cy]) => `<g class="part" data-p="${n}"><line class="d-lead" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle class="d-dot" cx="${cx}" cy="${cy}" r="12"/><text class="d-num" x="${cx}" y="${cy + 4}">${n}</text></g>`)
              .join('')}
          </svg>
        </div>
        <ul class="parts rv" id="parts">${parts.map((p, i) => `<li data-p="${i + 1}"><button type="button"><span class="num">${i + 1}</span><b>${esc(p[0])}</b><span>${esc(p[1])}</span></button></li>`).join('')}</ul>
      </div>
    </div></section>`;
  }

  /* ---------- multi-product quotation builder ---------- */
  const QB_KEY = 'qb2';
  const SYS_CAT = { 'motorized-sliding': 'sliding-doors', 'vertical-sliding': 'glass', 'aluminium-windows': 'windows', 'aluminium-doors': 'doors', 'folding-systems': 'doors', 'sliding-glass': 'sliding-doors', 'curtain-wall': 'glass', 'glass-facade': 'glass', 'custom-solutions': 'custom' };
  const newSid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
  let QB = { step: 'items', items: [], edit: -1, draft: null, cust: {}, sid: newSid(), ref: '', err: '' };
  try { const q = JSON.parse(localStorage.getItem(QB_KEY) || 'null'); if (q && Array.isArray(q.items)) QB = { ...QB, ...q, err: '', busy: false }; } catch (e) {}
  // a sent request shows its thank-you once; next time the form starts fresh (contact details are kept)
  if (QB.step === 'done') QB = { step: 'items', items: [], edit: -1, draft: null, cust: QB.cust || {}, sid: newSid(), ref: '', err: '' };
  // opening the page never comes back to a half-picked product: it starts at "Choose product" (cart items stay)
  QB.draft = null; QB.edit = -1; QB.more = false; if (QB.step !== 'items' && !QB.items.length) QB.step = 'items';
  if (QB.cust && QB.cust.phone && QB.cust.pnum == null) QB.cust.pnum = QB.cust.phone;
  const cartCount = () => QB.items.length;
  function cartBadge(bump) {
    $$('[data-cartn]').forEach((b) => { const n = cartCount(); b.textContent = n; b.hidden = !n; if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } });
  }
  function cartAdd(pid) {
    const r = alProd(pid);
    if (!r) return;
    const label = `${r.p.model} – ${t(r.p.name)}`;
    const have = QB.items.find((it) => it.model === label);
    if (have) have.qty = Math.min(999, (+have.qty || 1) + 1);
    else QB.items.push(blankItem({ grp: 'custom', cat: 'custom', catName: t(r.s.name), model: label, measure: 1, qty: 1 }));
    if (QB.step === 'done') QB.step = 'items';
    QB.draft = null; QB.edit = -1;
    qbSave(); qbRender(); cartBadge(true);
    toast(u('cart_added', { m: r.p.model }));
  }
  const qbSave = () => { try { const { err, busy, more, ...keep } = QB; if (keep.step === 'done') { keep.step = 'items'; keep.items = []; keep.draft = null; keep.ref = ''; } localStorage.setItem(QB_KEY, JSON.stringify(keep)); } catch (e) {} cartBadge(); };
  const blankItem = (o) => ({ grp: '', mp: 0, cat: '', model: '', pid: '', measure: 1, width: '', height: '', qty: 1, colour: '', glass: '', glassThk: '', opening: '', specs: '', notes: '', files: [], ...(o || {}) });
  const optList = (vals, cur, blank) => (blank ? `<option value="">${esc(blank)}</option>` : '') + vals.map((v) => `<option ${v === cur ? 'selected' : ''}>${esc(v)}</option>`).join('');

  const QG = [
    { id: 'doors', cats: ['doors'], img: 'img/tile-doors.jpg', k: 'qg_doors' },
    { id: 'windows', cats: ['windows'], img: 'img/tile-windows.jpg', k: 'qg_windows' },
    { id: 'sliding', cats: ['sliding-doors', 'sliding-windows', 'thermal'], img: 'img/sliding-door.jpg', k: 'qg_sliding' },
    { id: 'glass', cats: ['glass'], img: 'img/glass-stairs.jpg', k: 'qg_glass' },
    { id: 'custom', cats: ['custom'], img: 'img/alu-profiles.jpg', k: 'qg_custom' },
  ];
  /* ---------- quotation studio: a drawing of the chosen product, then design, colour, model, size and glass ----------
     Designs are the common aluminium door and window types in Cyprus. Colours and glass are the options the
     quotation already offered; screen colours are approximate. */
  const QS_DESIGN = {
    doors: [['flush', 'Flush panel, horizontal lines', 'Επίπεδο πάνελ, οριζόντιες γραμμές'], ['glazed', 'Glazed door', 'Πόρτα με τζάμι'], ['double', 'Double door', 'Δίφυλλη πόρτα'], ['pivot', 'Pivot door', 'Πόρτα pivot']],
    windows: [['c1', 'One sash', 'Μονόφυλλο'], ['c2', 'Two sashes', 'Δίφυλλο'], ['tilt', 'Tilt & turn', 'Ανακλινόμενο'], ['fixed', 'Fixed', 'Σταθερό'], ['top', 'Top-hung', 'Προβαλλόμενο']],
    sliding: [['s2', '2 panels', '2 φύλλα'], ['s3', '3 panels', '3 φύλλα'], ['s4', '4 panels', '4 φύλλα'], ['lift', 'Lift & slide', 'Ανυψούμενο-συρόμενο']],
    glass: [['rail', 'Frameless glass railing', 'Γυάλινο κάγκελο χωρίς πλαίσιο'], ['railh', 'Glass railing with handrail', 'Γυάλινο κάγκελο με κουπαστή'], ['part', 'Glass partition', 'Γυάλινο χώρισμα'], ['gdoor', 'Glass door', 'Γυάλινη πόρτα']],
  };
  const QS_SIZE = { doors: [1000, 2200], windows: [1200, 1400], sliding: [2400, 2200], glass: [3000, 1000] };
  const QS_COL = ['#f1f0ec', '#1f2022', '#3b4045', '#c3c6c9', '#6b5640', 'wood'];
  // [tint, opacity, frosted] by the index in glass_opts
  const QS_GL = [['#bfe0ea', 0.16, 0], ['#a9d6c8', 0.3, 0], ['#d4e6ec', 0.08, 0], ['#e8dcc0', 0.14, 0], ['#cfe6ee', 0.1, 0], ['#f4f5f3', 0.86, 1], null, ['#bfe0ea', 0.16, 0]];
  const QS_MODEL = [[/2075/, { design: 'flush', look: 'planks', col: 1 }], [/2000/, { design: 'glazed', look: 'fullglass', col: 2, gl: 5 }], [/3200/, { design: 's2', look: 'wide', col: 0 }], [/\b27\b|3000/, { design: 's2', look: 'slim', col: 1 }], [/114/, { design: 'lift', look: 'slim', col: 2 }]];
  const qsModel = (d) => { const m = String(d.model || ''); const r = QS_MODEL.find(([re]) => re.test(m)); return r ? r[1] : null; };
  const qsT = (o) => (lang === 'el' ? o[2] : o[1]);
  const qsDot = (c) => { const k = QS_COL[u('colour_opts').indexOf(c)]; return !k ? 'transparent' : k === 'wood' ? 'linear-gradient(90deg,#7a5636,#9a7048,#6c4a2d)' : k; };
  const qsDesign = (d) => { const L = QS_DESIGN[d.grp] || []; return L.find((x) => x[0] === d.design) || L[0]; };
  function qsSvg(d) {
    const g = d.grp, L = QS_DESIGN[g];
    if (!L) return '';
    const des = qsDesign(d)[0], mp = qsModel(d), look = mp && (mp.design === des || (mp.look === 'planks' && des === 'double')) ? mp.look : '';
    const ci = u('colour_opts').indexOf(d.colour), c = QS_COL[ci] || QS_COL[2];
    const wood = c === 'wood', fill = wood ? 'url(#qs-wood)' : c, light = c === '#f1f0ec' || c === '#c3c6c9';
    const edge = wood ? '#4e3420' : light ? '#9a9d9e' : '#0c0d0e', steel = light ? '#3b4045' : '#c9cdcf';
    const gi = u('glass_opts').indexOf(d.glass), gl = QS_GL[gi] || QS_GL[0], noGlass = gi === 6;
    const [dw, dh] = QS_SIZE[g];
    const W = +d.width > 0 ? +d.width : dw, H = +d.height > 0 ? +d.height : dh;
    const s = Math.min(250 / W, 220 / H), bw = W * s, bh = H * s, x0 = 170 - bw / 2;
    const floor = 262, y0 = g === 'windows' ? 140 - bh / 2 : floor - bh;
    const ft = Math.max(5, Math.min(bw, bh) * 0.045);
    const glass = (x, y, w, h) => noGlass ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${edge}" stroke-opacity=".3"/>`
      : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#qs-view)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${gl[0]}" fill-opacity="${gl[1]}"/>${gl[2] ? '' : `<path d="M${x + w * 0.14} ${y + h * 0.22}l${w * 0.3} ${-h * 0.12}M${x + w * 0.14} ${y + h * 0.36}l${w * 0.55} ${-h * 0.22}" stroke="#fff" stroke-opacity=".4" stroke-width="2" fill="none"/>`}`;
    const box = (x, y, w, h, t) => `<path d="M${x} ${y}h${w}v${h}h${-w}zM${x + t} ${y + t}v${h - 2 * t}h${w - 2 * t}v${-(h - 2 * t)}z" fill="${fill}" fill-rule="evenodd" stroke="${edge}" stroke-opacity=".45" stroke-width=".8"/>`;
    const dash = (p) => `<path d="${p}" fill="none" stroke="${light ? '#555' : '#fff'}" stroke-opacity=".7" stroke-width="1" stroke-dasharray="5 4"/>`;
    const lever = (x, y) => `<rect x="${x - 2}" y="${y - 3}" width="4" height="${Math.max(14, bh * 0.07)}" rx="2" fill="${steel}"/>`;
    let art = '';
    if (g === 'doors') {
      const leaf = (x, y, w, h, kind, hx) => {
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${edge}" stroke-opacity=".5"/>`;
        let hl = kind === 'pivot' ? h * 0.6 : h * 0.32, hw = 5;
        if (kind === 'glazed' && look === 'fullglass') {
          o += glass(x + w * 0.09, y + h * 0.045, w * 0.82, h * 0.91) + `<rect x="${x + w * 0.09}" y="${y + h * 0.045}" width="${w * 0.82}" height="${h * 0.91}" fill="none" stroke="${edge}" stroke-opacity=".45"/>`;
          hl = h * 0.07; hw = 4;
        } else if (kind === 'glazed') o += glass(x + w * 0.2, y + h * 0.1, w * 0.6, h * 0.8) + `<rect x="${x + w * 0.2}" y="${y + h * 0.1}" width="${w * 0.6}" height="${h * 0.8}" fill="none" stroke="${edge}" stroke-opacity=".4"/>`;
        else {
          if (look === 'planks') { for (let k = 1; k < 13; k++) o += `<line x1="${x + 2}" x2="${x + w - 2}" y1="${y + (h * k) / 13}" y2="${y + (h * k) / 13}" stroke="${light ? '#7d8081' : '#000'}" stroke-opacity="${light ? 0.35 : 0.55}" stroke-width=".8"/>`; hl = h * 0.06; hw = 4; }
          for (let i = 1; i <= 5; i++) o += `<rect x="${x + w * 0.12}" y="${y + h * (0.12 + i * 0.13)}" width="${w * (look === 'planks' ? 0.5 : 0.62)}" height="${Math.max(2, h * 0.012)}" fill="${light ? '#8d8f8f' : '#e8e3d6'}"/>`;
        }
        o += `<rect x="${hx - hw / 2}" y="${y + h / 2 - hl / 2}" width="${hw}" height="${hl}" rx="${hw / 2}" fill="${steel}"/>`;
        return o;
      };
      art += box(x0, y0, bw, bh, look === 'fullglass' ? ft * 0.75 : ft);
      const fd = look === 'fullglass' ? ft * 0.75 : ft, ix = x0 + fd, iy = y0 + fd, iw = bw - 2 * fd, ih = bh - fd;
      if (des === 'double') art += leaf(ix, iy, iw / 2, ih, 'flush', ix + iw / 2 - iw * 0.06) + leaf(ix + iw / 2, iy, iw / 2, ih, 'flush', ix + iw / 2 + iw * 0.06);
      else art += leaf(ix, iy, iw, ih, des, ix + iw * (des === 'pivot' ? 0.86 : look ? 0.9 : 0.88));
      if (des === 'pivot') art += `<circle cx="${ix + iw * 0.25}" cy="${iy + 4}" r="2.5" fill="${steel}"/><circle cx="${ix + iw * 0.25}" cy="${iy + ih - 4}" r="2.5" fill="${steel}"/>`;
    } else if (g === 'windows') {
      art += box(x0, y0, bw, bh, ft);
      const sash = (x, y, w, h, hinge) => {
        const t = ft * 0.9; let o = glass(x + t, y + t, w - 2 * t, h - 2 * t) + box(x, y, w, h, t);
        const X = x + t, Y = y + t, Wd = w - 2 * t, Hd = h - 2 * t;
        if (hinge === 'L') o += dash(`M${X + Wd} ${Y}L${X} ${Y + Hd / 2}L${X + Wd} ${Y + Hd}`) + lever(X + Wd - 6, Y + Hd / 2);
        if (hinge === 'R') o += dash(`M${X} ${Y}L${X + Wd} ${Y + Hd / 2}L${X} ${Y + Hd}`) + lever(X + 6, Y + Hd / 2);
        if (hinge === 'T') o += dash(`M${X} ${Y + Hd}L${X + Wd / 2} ${Y}L${X + Wd} ${Y + Hd}`) + lever(X + Wd / 2, Y + Hd - 18);
        if (hinge === 'LT') o += dash(`M${X + Wd} ${Y}L${X} ${Y + Hd / 2}L${X + Wd} ${Y + Hd}`) + dash(`M${X} ${Y}L${X + Wd / 2} ${Y + Hd}L${X + Wd} ${Y}`) + lever(X + Wd - 6, Y + Hd / 2);
        return o;
      };
      const ix = x0 + ft, iy = y0 + ft, iw = bw - 2 * ft, ih = bh - 2 * ft;
      if (des === 'fixed') art += glass(ix, iy, iw, ih);
      else if (des === 'c2') art += sash(ix, iy, iw / 2, ih, 'L') + sash(ix + iw / 2, iy, iw / 2, ih, 'R');
      else art += sash(ix, iy, iw, ih, des === 'top' ? 'T' : des === 'tilt' ? 'LT' : 'L');
    } else if (g === 'sliding') {
      const n = des === 's3' ? 3 : des === 's4' ? 4 : 2, t = look === 'slim' ? ft * 0.45 : look === 'wide' ? ft * 1.3 : des === 'lift' ? ft * 1.25 : ft * 0.85, fo = look === 'slim' ? ft * 0.6 : ft;
      art += box(x0, y0, bw, bh, fo);
      const ix = x0 + fo, iy = y0 + fo, iw = bw - 2 * fo, ih = bh - 2 * fo, pw = iw / n + t / 2;
      for (let i = 0; i < n; i++) {
        const px = Math.min(ix + i * (iw / n) - (i ? t / 2 : 0), ix + iw - pw);
        art += glass(px + t, iy + t, pw - 2 * t, ih - 2 * t) + box(px, iy, pw, ih, t);
        const ay = iy + ih * 0.5, dir = n === 2 ? (i ? -1 : 1) : i < n / 2 ? -1 : 1;
        if (!(n === 3 && i === 1)) art += `<path d="M${px + pw / 2 - dir * 14} ${ay}h${dir * 26}m${-dir * 6} -5l${dir * 6} 5l${-dir * 6} 5" fill="none" stroke="${light ? '#444' : '#fff'}" stroke-opacity=".75" stroke-width="1.4"/>`;
      }
      if (des === 'lift') art += `<path d="M${x0 + bw / 2} ${iy + ih * 0.72}v-18m-5 5l5-5l5 5" fill="none" stroke="${light ? '#444' : '#fff'}" stroke-width="1.4"/>`;
    } else if (g === 'glass') {
      if (des === 'part' || des === 'gdoor') {
        const top = y0, n = des === 'gdoor' ? 1 : Math.max(2, Math.round(bw / 70));
        art += `<rect x="${x0}" y="${top}" width="${bw}" height="4" fill="${fill}"/><rect x="${x0}" y="${floor - 4}" width="${bw}" height="4" fill="${fill}"/>`;
        for (let i = 0; i < n; i++) art += glass(x0 + i * (bw / n) + 1, top + 4, bw / n - 2, bh - 8) + `<rect x="${x0 + i * (bw / n) + 1}" y="${top + 4}" width="${bw / n - 2}" height="${bh - 8}" fill="none" stroke="#7d9aa3" stroke-opacity=".6"/>`;
        if (des === 'gdoor') art += `<rect x="${x0 + bw * 0.08}" y="${top + 6}" width="${bw * 0.12}" height="8" fill="${fill}"/><rect x="${x0 + bw * 0.08}" y="${floor - 14}" width="${bw * 0.12}" height="8" fill="${fill}"/><rect x="${x0 + bw * 0.82}" y="${top + bh * 0.35}" width="5" height="${bh * 0.3}" rx="2.5" fill="${steel}"/>`;
      } else {
        const n = Math.max(1, Math.round(bw / 80)), base = Math.max(8, bh * 0.1);
        for (let i = 0; i < n; i++) art += glass(x0 + i * (bw / n) + 2, y0, bw / n - 4, bh - base) + `<rect x="${x0 + i * (bw / n) + 2}" y="${y0}" width="${bw / n - 4}" height="${bh - base}" fill="none" stroke="#7d9aa3" stroke-opacity=".7"/>`;
        art += `<rect x="${x0 - 4}" y="${floor - base}" width="${bw + 8}" height="${base}" fill="${fill}" stroke="${edge}" stroke-opacity=".4"/>`;
        if (des === 'railh') art += `<rect x="${x0 - 6}" y="${y0 - 9}" width="${bw + 12}" height="8" rx="4" fill="${fill}" stroke="${edge}" stroke-opacity=".4"/>`;
      }
    }
    const size = +d.width > 0 && +d.height > 0 ? `${+d.width} × ${+d.height} mm` : `${lang === 'el' ? 'Μέγεθος' : 'Size'}: ${lang === 'el' ? 'μετράμε στον χώρο' : 'measured on site'}`;
    return `<svg viewBox="0 0 340 300" role="img" aria-label="${esc(qsT(qsDesign(d)))}">
      <defs>
        <linearGradient id="qs-wood" x1="0" x2="1" y1="0" y2=".15"><stop offset="0" stop-color="#7a5636"/><stop offset=".35" stop-color="#9b7149"/><stop offset=".6" stop-color="#84603d"/><stop offset="1" stop-color="#6c4a2d"/></linearGradient>
        <linearGradient id="qs-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9fc4dc"/><stop offset=".6" stop-color="#e3eef2"/><stop offset=".61" stop-color="#9db08f"/><stop offset="1" stop-color="#7f9670"/></linearGradient>
        <pattern id="qs-view" patternUnits="userSpaceOnUse" width="340" height="300"><rect width="340" height="300" fill="url(#qs-sky)"/><path d="M0 182 Q70 160 130 176 T250 170 T340 178 V186 H0Z" fill="#8aa07d"/><rect x="40" y="160" width="34" height="22" fill="#e6e2d8"/><rect x="200" y="156" width="44" height="26" fill="#ece8de"/></pattern>
      </defs>
      <rect width="340" height="300" fill="#e9e5da"/>${g === 'windows' ? '' : `<rect x="0" y="${floor}" width="340" height="${300 - floor}" fill="#d8d1c2"/>`}
      ${art}
      <text x="170" y="288" text-anchor="middle" font-size="11" font-family="ui-monospace,monospace" fill="#575e5a">${esc(size)}</text>
    </svg>`;
  }
  const CC = [['+357', 'CY'], ['+30', 'GR'], ['+44', 'UK'], ['+49', 'DE'], ['+40', 'RO'], ['+359', 'BG'], ['+7', 'RU'], ['+380', 'UA'], ['+972', 'IL'], ['+961', 'LB'], ['+880', 'BD'], ['+91', 'IN'], ['+63', 'PH'], ['+1', 'US/CA']];
  const qgImg = (g) => (S.quoteTiles && S.quoteTiles[g.id]) || g.img;
  const grpOf = (cat) => QG.find((g) => g.cats.includes(cat)) || null;
  const grpById = (id) => QG.find((g) => g.id === id) || null;
  const grpModels = (g) => (g ? prods().filter((x) => g.cats.includes(x.cat)) : []);
  const prodByModel = (m) => (m ? prods().find((x) => x.model === m) : null);
  const dupModel = (p) => prods().filter((x) => x.model === p.model).length > 1;
  const modelLabel = (p) => (dupModel(p) ? `${p.model} (${t(p.name)})` : p.model);
  const itemP = (it) => (it.pid && byProd(it.pid)) || prodByModel(it.model);
  const itemImg = (it) => { const p = itemP(it); return src((p && p.image) || qgImg(grpOf(it.cat) || QG[4])); };
  const itemTitle = (it) => { const p = itemP(it); return it.model ? (p && dupModel(p) ? it.model : `${it.model} – ${p ? t(p.name) : it.catName || ''}`) : it.catName || pcat(it.cat); };
  const itemMeta = (it) => [it.measure ? u('qb_measure_s') : `${it.width} × ${it.height} mm`, it.colour, `${u('qb_qty_s')} ${it.qty}`].filter(Boolean).join(' · ');
  const qbSummary = (list) => { const n = list.length, pcs = list.reduce((s, it) => s + (+it.qty || 0), 0); return `${n === 1 ? u('qb_item_1') : u('qb_items_n', { n })} · ${u('qb_pcs', { n: pcs })}`; };

  function qbCard(it, k, mode) {
    const extra = [it.glass, it.glassThk, it.opening].filter(Boolean).join(' · ');
    const full = mode === 'review';
    return `<article class="qb-item"><img class="qb-item-im" src="${esc(itemImg(it))}" alt="" loading="lazy">
      <div class="qb-item-b"><div class="qb-item-t"><b>${esc((itemP(it) && itemP(it).model) || it.model || it.catName || pcat(it.cat))}</b>${mode === 'list' ? `<span class="qb-badge">${icon('check')}${u('qb_added')}</span>` : `<span class="qb-num">${k + 1}</span>`}</div>
        ${it.model ? `<span class="qb-item-n">${esc((itemP(it) && t(itemP(it).name)) || it.catName || '')}</span>` : ''}<span class="qb-item-m">${esc(itemMeta(it))}</span>${extra ? `<small>${esc(extra)}</small>` : ''}${full && it.specs ? `<small>${esc(it.specs)}</small>` : ''}${full && it.notes ? `<small>${esc(it.notes)}</small>` : ''}${it.files && it.files.length ? `<small>${icon('images')} ${full ? esc(it.files.map((f) => f.name).join(', ')) : it.files.length}</small>` : ''}</div>
      ${mode === 'list' ? `<div class="qb-item-a"><button type="button" data-qb="edit" data-k="${k}">${icon('pen')}${u('qb_edit')}</button><button type="button" data-qb="dup" data-k="${k}">${icon('copy')}${u('qb_dup')}</button><button type="button" class="del" data-qb="del" data-k="${k}">${icon('trash')}${u('qb_remove')}</button></div>` : ''}
    </article>`;
  }
  function qsBlock(d, g, ms) {
    const des = qsDesign(d), cols = u('colour_opts'), gls = u('glass_opts'), el = lang === 'el';
    let n = 0;
    const step = (title, body) => `<div class="qs-step"><h4><i>${++n}</i>${title}</h4>${body}</div>`;
    const chip = (a, v, on, label, cls = '') => `<button type="button" class="${cls}" data-qb="${a}" data-v="${esc(v)}" aria-pressed="${on}">${label}</button>`;
    const sizes = d.measure ? `<div class="qb-g3 qb-qonly"><div class="f"><label for="qi-q">${u('qb_qty_s')} *</label><input id="qi-q" data-qi="qty" type="number" inputmode="numeric" min="1" max="999" step="1" value="${esc(d.qty)}"></div></div>`
      : `<div class="qb-g3"><div class="f"><label for="qi-w">${u('qb_width_s')} (mm) *</label><input id="qi-w" data-qi="width" type="number" inputmode="numeric" min="1" max="30000" step="1" placeholder="mm" value="${esc(d.width)}"></div>
        <div class="f"><label for="qi-h">${u('qb_height_s')} (mm) *</label><input id="qi-h" data-qi="height" type="number" inputmode="numeric" min="1" max="30000" step="1" placeholder="mm" value="${esc(d.height)}"></div>
        <div class="f"><label for="qi-q">${u('qb_qty_s')} *</label><input id="qi-q" data-qi="qty" type="number" inputmode="numeric" min="1" max="999" step="1" value="${esc(d.qty)}"></div></div>`;
    const showGlass = !(g.id === 'doors' && des[0] !== 'glazed');
    return `<div class="qs" id="qb-spec"><div class="qs-prev"><div id="qs-prev">${qsSvg(d)}</div><small>${el ? 'Τα χρώματα στην οθόνη είναι ενδεικτικά.' : 'Screen colours are approximate.'}</small></div><div class="qs-ctl">
      ${step(el ? 'Σχέδιο' : 'Design', `<div class="qs-chips">${QS_DESIGN[g.id].map((x) => chip('design', x[0], des[0] === x[0], esc(qsT(x)))).join('')}</div>`)}
      ${step(u('qb_colour'), `<div class="qs-colsel"><i id="qs-dot" style="background:${qsDot(d.colour)}"></i><select id="qs-col" data-qcol aria-label="${esc(u('qb_colour'))}"><option value="">${u('qb_choose')}</option>${cols.map((c) => `<option ${d.colour === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>`)}
      ${ms.length ? step(u('qb_model'), `<div class="qs-chips">${ms.map((x) => chip('model', x.id, !!(d.mp && (d.pid ? d.pid === x.id : d.model === x.model)), `<b>${esc(x.model)}</b> <small>${esc(t(x.name))}</small>`)).join('')}${chip('model', '', !!(d.mp && !d.model), esc(u('qb_not_sure')))}</div>
        ${g.id === 'sliding' && d.mp && !d.model ? `<div class="qs-chips qs-sub">${['sliding-doors', 'sliding-windows'].map((c) => `<button type="button" data-qb="stype" data-c="${c}" aria-pressed="${d.cat === c}">${esc(pcat(c))}</button>`).join('')}</div>` : ''}`) : ''}
      ${step(el ? 'Διαστάσεις (mm)' : 'Size (mm)', `<label class="qb-measure${d.measure ? ' on' : ''}"><input type="checkbox" id="qi-ms" data-qb-measure ${d.measure ? 'checked' : ''}><span class="qb-sw" aria-hidden="true"><i></i></span><span><b>${el ? 'Δεν ξέρω ακόμη τις διαστάσεις' : 'I don’t know the size yet'}</b><small>${el ? 'Ερχόμαστε και μετράμε.' : 'We come and measure.'}</small></span></label>${sizes}`)}
      ${showGlass ? step(u('qb_glass'), `<div class="qs-chips">${gls.filter((x, i) => i !== 7 && !(g.id === 'glass' && i === 6)).map((x) => chip('qgl', x, d.glass === x, esc(x))).join('')}</div>`) : ''}
    </div></div>`;
  }
  function qbItemForm() {
    const d = QB.draft || (QB.draft = blankItem());
    const g = grpById(d.grp), ms = grpModels(g), n = QB.edit >= 0 ? QB.edit + 1 : QB.items.length + 1;
    const ready = g && (!ms.length || d.mp);
    let h = `<div class="qb-sec" id="qb-edit"><div class="qb-sec-h"><h3>${QB.edit >= 0 ? u('qb_edit_product', { n }) : g ? u('qb_product', { n }) : u('qb_choose_prod')}</h3>${QB.items.length ? `<button type="button" class="qb-link" data-qb="cancel-item">${u('qb_cancel')}</button>` : ''}</div>`;
    if (!g) {
      h += `<div class="qb-cats">${QG.slice(0, 4).map((x) => `<button type="button" class="qb-cat" style="--i:${QG.indexOf(x)}" data-qb="grp" data-g="${x.id}"><span class="qb-cat-im"><img src="${esc(src(qgImg(x)))}" alt="" loading="lazy"></span><b>${u(x.k)}</b><span class="qb-cat-go">${icon('arrow')}</span></button>`).join('')}</div>
        <button type="button" class="qb-cat-more slim" data-qb="grp" data-g="custom"><span>${icon('sparkle')}</span><div><b>${u('qg_custom')}</b></div>${icon('right')}</button>`;
    } else {
      h += `<div class="qb-picked"><img src="${esc(src(qgImg(g)))}" alt=""><div><small>${u('qb_cat')}</small><b>${u(g.k)}</b></div><button type="button" class="qb-link" data-qb="grp" data-g="">${u('qb_change')}</button></div>`;
      if (QS_DESIGN[g.id]) h += qsBlock(d, g, ms);
      else if (ms.length) {
        h += `<div class="qb-sub-h">${u('qb_choose_model')}</div><div class="qb-models">${ms.map((x) => `<button type="button" class="qb-model${d.mp && (d.pid ? d.pid === x.id : d.model === x.model) ? ' on' : ''}" aria-pressed="${!!(d.mp && (d.pid ? d.pid === x.id : d.model === x.model))}" data-qb="model" data-m="${esc(x.id)}"><span class="qb-model-im"><img src="${esc(src(x.image))}" alt="" loading="lazy"></span><span class="qb-model-t"><b>${esc(x.model)}</b><span>${esc(t(x.name))}</span><small>${esc(pcat(x.cat))}</small></span><span class="qb-radio"></span></button>`).join('')}
          <button type="button" class="qb-model${d.mp && !d.model ? ' on' : ''}" aria-pressed="${!!(d.mp && !d.model)}" data-qb="model" data-m=""><span class="qb-model-im qb-ns">?</span><span class="qb-model-t"><b>${u('qb_not_sure')}</b><span>${u('qb_not_sure_sub')}</span></span><span class="qb-radio"></span></button></div>`;
        if (g.id === 'sliding' && d.mp && !d.model) h += `<div class="qb-chips qb-stype">${['sliding-doors', 'sliding-windows'].map((c) => `<button type="button" class="qb-chip${d.cat === c ? ' on' : ''}" aria-pressed="${d.cat === c}" data-qb="stype" data-c="${c}">${esc(pcat(c))}</button>`).join('')}</div>`;
      }
    }
    const studio = g && QS_DESIGN[g.id];
    if (studio) {
      const more = QB.more || d.specs || d.notes || (d.files || []).length;
      h += `<div class="qb-box qs-more"><details class="qb-more" id="qb-more"${more ? ' open' : ''}><summary>${icon('plus')}<span>${u('qb_more')}</span><small>${u('optional')}</small></summary><div class="qb-more-b">
            <div class="f"><label for="qi-sp">${u('qb_specs')}</label><textarea id="qi-sp" data-qi="specs" maxlength="500" rows="2" placeholder="${esc(u('qb_specs_ph'))}">${esc(d.specs)}</textarea></div>
            <div class="f"><label for="qi-no">${u('qb_notes')}</label><textarea id="qi-no" data-qi="notes" maxlength="1000" rows="2" placeholder="${esc(u('qb_notes_ph'))}">${esc(d.notes)}</textarea></div>
            <div class="f"><span class="lbl">${u('qb_files')}</span>
              <div class="qb-files">${(d.files || []).map((f, k) => `<span class="qb-file">${icon(f.type === 'application/pdf' ? 'file' : 'images')}<b>${esc(f.name)}</b><button type="button" data-qf-del="${k}" aria-label="${u('qb_remove')}">&times;</button></span>`).join('')}
                ${(d.files || []).length < 3 ? `<label class="qb-up">${icon('download')}<span id="qb-up-t">${u('qb_add_file')}</span><input type="file" id="qb-file" accept="image/jpeg,image/png,image/webp,application/pdf,image/heic"></label>` : ''}</div>
              <small class="qb-hint">${u('qb_files_hint')}</small></div></div></details></div>`;
    } else if (ready) {
      const sel = (f, id, lbl, vals) => `<div class="f"><label for="${id}">${u(lbl)}</label><select id="${id}" data-qi="${f}">${optList(vals, d[f], u('qb_choose'))}</select></div>`;
      const more = QB.more || d.specs || d.notes || (d.files || []).length;
      h += `<div class="qb-box" id="qb-spec">
          ${g.id === 'custom' ? `<div class="f"><label for="qi-name">${u('qb_pname')} *</label><input id="qi-name" data-qi="model" maxlength="80" autocomplete="off" value="${esc(d.model)}"></div>
          <div class="f"><label for="qi-no">${u('qb_describe')} <small class="qb-opt">${u('optional')}</small></label><textarea id="qi-no" data-qi="notes" maxlength="1000" rows="3">${esc(d.notes)}</textarea></div>` : ''}
          ${g.id === 'custom' ? '' : `<label class="qb-measure${d.measure ? ' on' : ''}"><input type="checkbox" id="qi-ms" data-qb-measure ${d.measure ? 'checked' : ''}><span class="qb-sw" aria-hidden="true"><i></i></span><span><b>${u('qb_measure')}</b></span></label>`}
          ${d.measure ? `<div class="qb-g3 qb-qonly"><div class="f"><label for="qi-q">${u('qb_qty_s')} *</label><input id="qi-q" data-qi="qty" type="number" inputmode="numeric" min="1" max="999" step="1" value="${esc(d.qty)}"></div></div>` : `${g.id === 'custom' ? `<small class="qb-ex">${u('qb_size_hint')}</small>` : ''}<div class="qb-g3"><div class="f"><label for="qi-w">${u('qb_width_s')}${g.id === 'custom' ? '' : ' *'}</label><input id="qi-w" data-qi="width" type="number" inputmode="numeric" min="1" max="30000" step="1" placeholder="mm" value="${esc(d.width)}"></div>
          <div class="f"><label for="qi-h">${u('qb_height_s')}${g.id === 'custom' ? '' : ' *'}</label><input id="qi-h" data-qi="height" type="number" inputmode="numeric" min="1" max="30000" step="1" placeholder="mm" value="${esc(d.height)}"></div>
          <div class="f"><label for="qi-q">${u('qb_qty_s')} *</label><input id="qi-q" data-qi="qty" type="number" inputmode="numeric" min="1" max="999" step="1" value="${esc(d.qty)}"></div></div>`}
          ${d.measure ? '' : `<div class="qb-g2">${sel('colour', 'qi-col', 'qb_colour', u('colour_opts'))}${sel('opening', 'qi-open', 'qb_opening', u('opening_opts'))}${sel('glass', 'qi-gl', 'qb_glass', u('glass_opts'))}
          <div class="f"><label for="qi-glt">${u('qb_glass_thk')}</label><input id="qi-glt" data-qi="glassThk" maxlength="40" placeholder="${esc(u('qb_glass_thk_ph'))}" value="${esc(d.glassThk)}"></div></div>`}
          <details class="qb-more" id="qb-more"${more ? ' open' : ''}><summary>${icon('plus')}<span>${u('qb_more')}</span><small>${u('optional')}</small></summary><div class="qb-more-b">
            <div class="f"><label for="qi-sp">${u('qb_specs')}</label><textarea id="qi-sp" data-qi="specs" maxlength="500" rows="2" placeholder="${esc(u('qb_specs_ph'))}">${esc(d.specs)}</textarea></div>
            ${g.id === 'custom' ? '' : `<div class="f"><label for="qi-no">${u('qb_notes')}</label><textarea id="qi-no" data-qi="notes" maxlength="1000" rows="2" placeholder="${esc(u('qb_notes_ph'))}">${esc(d.notes)}</textarea></div>`}
            <div class="f"><span class="lbl">${u('qb_files')}</span>
              <div class="qb-files">${(d.files || []).map((f, k) => `<span class="qb-file">${icon(f.type === 'application/pdf' ? 'file' : 'images')}<b>${esc(f.name)}</b><button type="button" data-qf-del="${k}" aria-label="${u('qb_remove')}">&times;</button></span>`).join('')}
                ${(d.files || []).length < 3 ? `<label class="qb-up">${icon('download')}<span id="qb-up-t">${u('qb_add_file')}</span><input type="file" id="qb-file" accept="image/jpeg,image/png,image/webp,application/pdf,image/heic"></label>` : ''}</div>
              <small class="qb-hint">${u('qb_files_hint')}</small></div></div></details></div>`;
    }
    h += `<p class="q-status err" id="qb-ierr" role="alert"></p>`;
    if (ready || studio) h += `<button type="button" class="btn btn-accent qb-go" data-qb="save-item">${icon(QB.edit >= 0 ? 'check' : 'plus')}${u(QB.edit >= 0 ? 'qb_save' : 'qb_add')}</button>`;
    return h + '</div>';
  }
  function qbSteps() {
    const order = ['items', 'details', 'review'], go = ['to-items', 'to-details'];
    const at = order.indexOf(QB.step);
    return `<ol class="qb-steps">${['qb_step1', 'qb_step2', 'qb_step3'].map((k, i) => `<li class="${i < at ? 'done' : i === at ? 'on' : ''}"${i === at ? ' aria-current="step"' : ''}>${i < at ? `<button type="button" data-qb="${go[i]}">` : '<span>'}<i>${i < at ? icon('check') : i + 1}</i>${u(k)}${i < at ? '</button>' : '</span>'}</li>`).join('')}</ol>`;
  }
  function qbBody() {
    const c = QB.cust || {};
    if (QB.step === 'done') {
      const wa = waLink(u('qb_wa_msg', { c: S.company.name, r: QB.ref }) + `\n${u('name')}: ${c.name || ''}\n${u('phone')}: ${c.phone || ''}\n` + QB.doneItems.map((it, k) => `${k + 1}. ${itemTitle(it)} · ${itemMeta(it)}`).join('\n'));
      return `<div class="qb-done"><span class="qb-tick">${icon('check')}</span><h3>${u('qb_done_title')}</h3><p>${esc(u('qb_done_body', { r: QB.ref }))}</p><p class="qb-ref">${esc(QB.ref)}</p>
        <div class="qb-actions">${wa ? `<a class="btn btn-wa" href="${esc(wa)}" target="_blank" rel="noopener">${waIcon}${u('qb_done_wa')}</a>` : ''}<button type="button" class="btn btn-ghost" data-qb="new">${u('qb_new')}</button></div>${wa ? `<small class="qb-hint">${u('wa_note')}</small>` : ''}</div>`;
    }
    if (QB.step === 'details') {
      const fld = (k, lbl, type, ac, req, extra) => `<div class="f"><label for="qc-${k}">${u(lbl)}${req ? ' *' : ''}</label><input id="qc-${k}" data-qc="${k}" type="${type}" autocomplete="${ac}" maxlength="120" value="${esc(c[k] || '')}" ${extra || ''}></div>`;
      const cc = c.cc || '+357';
      const kd = QB.kind || 'info', elx = lang === 'el';
      return `${qbSteps()}<div class="qb-sec qb-kind-w"><div class="qb-sec-h"><h3>${elx ? 'Τι θέλετε;' : 'What would you like?'}</h3></div>
          <div class="qb-kind">${[['info', elx ? 'Θέλω να μάθω' : 'I want to know', elx ? 'Τιμή, πληροφορίες, συμβουλή. Χωρίς δέσμευση.' : 'Price, information, advice. No commitment.', 'info'], ['order', elx ? 'Θέλω να παραγγείλω' : 'I want to order', elx ? 'Είμαι έτοιμος. Ελάτε να μετρήσετε και να ξεκινήσουμε.' : 'I am ready. Come and measure, and let\'s start.', 'check']].map(([k, h, sub, ic]) => `<button type="button" class="qb-kd${kd === k ? ' on' : ''}" aria-pressed="${kd === k}" data-qb="kind" data-k="${k}"><i>${icon(ic)}</i><b>${h}</b><small>${sub}</small></button>`).join('')}</div></div>
          <div class="qb-sec"><div class="qb-sec-h"><h3>${u('qb_sec_contact')}</h3></div>
          <div class="qb-g2">${fld('name', 'qb_fullname', 'text', 'name', 1)}${fld('email', 'qb_email', 'email', 'email', 1, 'inputmode="email"')}</div>
          <div class="qb-g2"><div class="f"><label for="qc-pnum">${u('qb_phone')} *</label><div class="qb-phone"><select id="qc-cc" data-qc="cc" aria-label="${esc(u('qb_cc'))}">${CC.map(([v, n]) => `<option value="${v}" ${v === cc ? 'selected' : ''}>${v} ${n}</option>`).join('')}</select><input id="qc-pnum" data-qc="pnum" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" placeholder="99 000000" value="${esc(c.pnum || '')}"></div></div>
          ${fld('location', 'qb_location', 'text', 'address-level2', 0)}</div>
        </div>
        <p class="qb-pnote">${u('qb_privacy_note')} <a href="#privacy">${lang === 'el' ? 'Πολιτική απορρήτου' : 'Privacy notice'}</a></p>
        <p class="q-status err" id="qb-cerr" role="alert"></p>
        <div class="qb-nav"><button type="button" class="btn btn-ghost" data-qb="to-items">${icon('back')}${u('qb_back')}</button><button type="button" class="btn btn-accent" data-qb="to-review">${u('qb_review')}${icon('arrow')}</button></div>`;
    }
    if (QB.step === 'review') {
      const r = (k, v) => (v ? `<div><dt>${u(k)}</dt><dd>${esc(v)}</dd></div>` : '');
      return `${qbSteps()}<div class="qb-sec"><div class="qb-sec-h"><h3>${u('qb_list_t')}</h3><button type="button" class="qb-link" data-qb="to-items">${u('qb_edit')}</button></div>
          <p class="qb-count">${esc(qbSummary(QB.items))}</p>
          <div class="qb-items">${QB.items.map((it, k) => qbCard(it, k, 'review')).join('')}</div></div>
        <div class="qb-sec"><div class="qb-sec-h"><h3>${u('qb_customer')}</h3><button type="button" class="qb-link" data-qb="to-details">${u('qb_edit')}</button></div>
          <dl class="qb-dl">${r('qb_fullname', c.name)}${r('qb_email', c.email)}${r('qb_phone', c.phone)}${r('qb_location', c.location)}</dl></div>
        <div class="hp" aria-hidden="true"><input id="qb-web" tabindex="-1" autocomplete="off"></div>
        <p class="q-status" id="qb-serr" role="status" aria-live="polite">${esc(QB.err || '')}</p>
        <div class="qb-nav"><button type="button" class="btn btn-ghost" data-qb="to-details">${icon('back')}${u('qb_back')}</button><button type="button" class="btn btn-accent" id="qb-send" data-qb="submit" ${QB.busy ? 'disabled' : ''}>${u(QB.busy ? 'qb_sending' : 'qb_submit')}${icon('arrow')}</button></div>`;
    }
    const editing = QB.draft || !QB.items.length;
    const list = QB.items.length ? `<div class="qb-sec"><div class="qb-sec-h"><h3>${u('qb_list_t')}</h3><span class="qb-count">${esc(qbSummary(QB.items))}</span></div>
        <div class="qb-items">${QB.items.map((it, k) => qbCard(it, k, editing ? 'view' : 'list')).join('')}</div>
        ${editing ? '' : `<button type="button" class="qb-addmore" data-qb="add-more">${icon('plus')}${u('qb_add_more')}</button>`}</div>` : '';
    if (editing) return `${qbSteps()}${qbItemForm()}${QB.edit >= 0 ? '' : list}`;
    return `${qbSteps()}${list}<button type="button" class="btn btn-accent qb-go" data-qb="to-details">${u('qb_cont_details')}${icon('arrow')}</button><p class="q-status err" id="qb-lerr" role="alert"></p>`;
  }
  function qbRender(focus) {
    const b = $('#qb');
    if (!b) return;
    b.innerHTML = qbBody();
    qbSave();
    if (focus) { const el = $(focus); if (el) el.focus({ preventScroll: true }); }
  }
  function qbReadItem() {
    const d = QB.draft || (QB.draft = blankItem());
    $$('[data-qi]').forEach((el) => { d[el.dataset.qi] = el.value; });
    return d;
  }
  function qbReadCust() {
    const c = QB.cust || (QB.cust = {});
    $$('[data-qc]').forEach((el) => { c[el.dataset.qc] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
    const pn = (c.pnum || '').trim();
    c.phone = /^(\+|00)/.test(pn) ? pn : pn ? `${c.cc || '+357'} ${pn.replace(/^0+/, '')}` : '';
    return c;
  }
  function qbScrollTop() { const q = $('#quote'); if (q && q.getBoundingClientRect().top < 0) q.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  function qbStart(preset) {
    QB.step = 'items';
    QB.edit = -1;
    const g = grpOf(preset && preset.cat);
    QB.draft = blankItem({ ...preset, grp: g ? g.id : 'custom', mp: 1 });
    if (!g || g.id === 'custom') QB.draft.model = QB.draft.model || QB.draft.specs || '';
    qbRender();
    if (location.hash === '#quote') route(); else location.hash = 'quote';
    setTimeout(() => { const w = $('#qi-w'); if (w) w.focus({ preventScroll: true }); }, 900);
  }
  async function qbUpload(file) {
    const tx = $('#qb-up-t');
    if (tx) tx.textContent = u('qb_uploading');
    try {
      let blob = file, type = file.type;
      if (/^image\//.test(type) && type !== 'image/png') {
        const bmp = await createImageBitmap(file).catch(() => null);
        if (bmp) {
          const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
          c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
          c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
          blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.84)); type = 'image/jpeg';
        }
      }
      if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(type) || blob.size > 10 * 1024 * 1024) throw new Error('type');
      if (PREVIEW) return { id: 'preview', name: file.name, type, size: blob.size };
      const r = await fetch('/api/upload?for=quote', { method: 'POST', headers: { 'content-type': type, 'x-filename': encodeURIComponent(file.name) }, body: blob });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || 'upload');
      return { id: j.id, name: j.name, type: j.type, size: j.size };
    } catch (e) {
      const er = $('#qb-ierr');
      if (er) er.textContent = u('qb_err_file');
      if (tx) tx.textContent = u('qb_add_file');
      return null;
    }
  }
  const qbGo = (sel) => { const e = $(sel); if (e && (e.getBoundingClientRect().top < 70 || e.getBoundingClientRect().top > innerHeight * 0.7)) e.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); };
  async function qbAction(a, el) {
    if (a === 'grp') {
      const d = qbReadItem(), g = grpById(el.dataset.g);
      d.grp = g ? g.id : ''; d.model = ''; d.pid = ''; d.mp = g && !grpModels(g).length ? 1 : 0; d.cat = g ? g.cats[0] : '';
      if (g && g.id === 'custom') d.measure = 0;
      if (g && QS_DESIGN[g.id]) { d.design = QS_DESIGN[g.id][0][0]; d.opening = qsT(QS_DESIGN[g.id][0]); }
      qbRender(); qbGo('#qb-edit');
    } else if (a === 'model') {
      const d = qbReadItem(), g = grpById(d.grp), p = byProd(el.dataset.m != null ? el.dataset.m : el.dataset.v);
      const first = !d.mp;
      d.model = p ? modelLabel(p) : ''; d.pid = p ? p.id : ''; d.mp = 1; d.cat = p ? p.cat : g ? g.cats[0] : 'custom';
      const mp = qsModel(d);
      if (mp && QS_DESIGN[d.grp] && QS_DESIGN[d.grp].some((x) => x[0] === mp.design)) {
        if (!d.designSet) { d.design = mp.design; d.opening = qsT(qsDesign(d)); }
        if (!d.colourSet && mp.col != null) d.colour = u('colour_opts')[mp.col];
        if (!d.glassSet && mp.gl != null) d.glass = u('glass_opts')[mp.gl];
      }
      qbRender(); if (first) qbGo('#qb-spec');
    } else if (a === 'stype') { const d = qbReadItem(); d.cat = el.dataset.c; qbRender(); }
    else if (a === 'design' || a === 'qcol' || a === 'qgl') {
      const d = qbReadItem(), v = el.dataset.v;
      if (a === 'design') { const was = d.design; d.design = v; d.designSet = 1; d.opening = qsT(qsDesign(d)); if (d.grp === 'doors' && (was === 'glazed') !== (v === 'glazed')) { qbRender(); return; } }
      else if (a === 'qcol') d.colour = v; else { d.glass = v; d.glassSet = 1; }
      $$(`[data-qb="${a}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
      const pv = $('#qs-prev'); if (pv) pv.innerHTML = qsSvg(d);
      qbSave();
    }
    else if (a === 'qty-' || a === 'qty+') { const d = qbReadItem(); d.qty = Math.min(999, Math.max(1, (Math.round(+d.qty) || 1) + (a === 'qty+' ? 1 : -1))); const q = $('#qi-q'); if (q) q.value = d.qty; qbSave(); }
    else if (a === 'save-item') {
      const d = qbReadItem(), g = grpById(d.grp);
      d.width = Math.round(+d.width); d.height = Math.round(+d.height); d.qty = Math.round(+d.qty);
      const er = $('#qb-ierr');
      if (!g) { if (er) er.textContent = u('qb_need_prod'); return; }
      if (grpModels(g).length && !d.mp) { if (er) er.textContent = u('qb_need_model'); return; }
      if (g.id === 'custom') { d.model = String(d.model || '').trim(); if (!d.model) { if (er) er.textContent = u('qb_need_pname'); const f = $('#qi-name'); if (f) f.focus(); return; } }
      if (g.id === 'custom') d.measure = d.width > 0 && d.height > 0 ? 0 : 1;
      if (QS_DESIGN[d.grp]) d.opening = qsT(qsDesign(d));
      if (d.measure) { d.width = ''; d.height = ''; if (!QS_DESIGN[d.grp]) { d.colour = ''; d.opening = ''; d.glass = ''; } d.glassThk = ''; if (!d.cat || !(d.qty >= 1)) { if (er) er.textContent = u('qb_need_qty'); const f = $('#qi-q'); if (f) f.focus(); return; } }
      else if (!d.cat || !(d.width > 0) || !(d.height > 0) || !(d.qty >= 1)) { if (er) er.textContent = u('qb_need'); const f = !(d.width > 0) ? '#qi-w' : !(d.height > 0) ? '#qi-h' : '#qi-q'; if ($(f)) $(f).focus(); return; }
      d.catName = pcat(d.cat);
      if (QB.edit >= 0) QB.items[QB.edit] = d; else QB.items.push(d);
      QB.edit = -1; QB.draft = null;
      qbRender(); qbGo('#qb');
    } else if (a === 'cancel-item') { QB.edit = -1; QB.draft = null; qbRender(); qbGo('#qb'); }
    else if (a === 'add-more') { QB.edit = -1; QB.draft = blankItem(); qbRender(); qbGo('#qb-edit'); }
    else if (a === 'edit') { QB.edit = +el.dataset.k; const d = JSON.parse(JSON.stringify(QB.items[QB.edit])); const g = grpOf(d.cat); QB.draft = { ...d, grp: d.grp || (g ? g.id : 'custom'), mp: 1 }; qbRender(); qbGo('#qb-edit'); }
    else if (a === 'dup') { const k = +el.dataset.k; QB.items.splice(k + 1, 0, JSON.parse(JSON.stringify(QB.items[k]))); qbRender(); }
    else if (a === 'del') { QB.items.splice(+el.dataset.k, 1); if (!QB.items.length) { QB.draft = blankItem(); QB.edit = -1; } qbRender(); }
    else if (a === 'kind') { qbReadCust(); QB.kind = el.dataset.k; qbSave(); qbRender(); }
    else if (a === 'to-items') { if (QB.step === 'details') qbReadCust(); QB.step = 'items'; qbRender(); qbScrollTop(); }
    else if (a === 'to-details') {
      if (QB.step === 'items' && !QB.items.length) { const er = $('#qb-lerr'); if (er) er.textContent = u('qb_need_items'); return; }
      QB.edit = -1; QB.draft = null;
      QB.step = 'details'; qbRender('#qc-name'); qbScrollTop();
    } else if (a === 'to-review') {
      const c = qbReadCust(), er = $('#qb-cerr');
      const bad = !c.name ? ['qb_err_name', '#qc-name'] : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email || '') ? ['qb_err_email', '#qc-email'] : !/^\s*(\+|00)/.test(c.phone || '') || (c.phone || '').replace(/\D/g, '').length < 8 ? ['qb_err_phone', '#qc-pnum'] : null;
      if (bad) { er.textContent = u(bad[0]); $(bad[1]).focus(); return; }
      QB.step = 'review'; QB.err = ''; qbRender(); qbScrollTop();
    } else if (a === 'submit') {
      if (QB.busy) return;
      QB.busy = true; QB.err = ''; qbRender();
      try {
        let ref = 'AMT-PREVIEW';
        if (!PREVIEW) {
          const body = { kind: QB.kind || 'info', sid: QB.sid, lang, website: ($('#qb-web') || {}).value || '', customer: { name: QB.cust.name, email: QB.cust.email, phone: QB.cust.phone, location: QB.cust.location, privacy: true }, items: QB.items.map((it) => ({ ...it, files: (it.files || []).map((f) => ({ id: f.id })) })) };
          const r = await fetch('/api/quote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
          const j = await r.json().catch(() => ({}));
          if (!r.ok || !j.ok) throw new Error(j.error || 'send');
          ref = j.ref;
        }
        QB.doneItems = QB.items; QB.ref = ref; QB.step = 'done'; QB.items = []; QB.draft = null; QB.edit = -1; QB.sid = newSid();
      } catch (e) { QB.err = u('qb_err_send'); }
      QB.busy = false; qbRender(); qbScrollTop();
    } else if (a === 'new') { QB = { step: 'items', items: [], edit: -1, draft: blankItem(), cust: QB.cust, sid: newSid(), ref: '', err: '' }; qbRender(); }
  }

  // contact card: its own section after the ratings
  function contact() {
    const c = S.company;
    const waSvg = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none">${WA_SVG.match(/<path[^>]*>/)[0]}</svg>`;
    // one row of round icons (email, WhatsApp, social pages), then the number and the email to copy
    const SOC = { facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', linkedin: 'LinkedIn' };
    const icons = [];
    if (c.email) icons.push(['mail', 'mailto:' + c.email, 'Email', icon('mail')]);
    if (waLink()) icons.push(['whatsapp', waLink(u('wa_hello', { c: c.name })), 'WhatsApp', waSvg]);
    Object.keys(SOC).forEach((k) => { const v = String((c.socials || {})[k] || '').trim(); if (/^https?:\/\//i.test(v)) icons.push([k, v, SOC[k], icon(k)]); });
    const cp = (v) => `<button type="button" class="sup2-cp" data-copy="${esc(v)}" aria-label="${L2('Copy', 'Αντιγραφή')} ${esc(v)}" title="${L2('Copy', 'Αντιγραφή')}">${icon('copy')}</button>`;
    const rows = [];
    // admin → Contact & links decides what shows under the icons (phone off and email on by default)
    const num = c.phone || (c.whatsapp ? '+' + digits(c.whatsapp) : '');
    if (c.cardPhone === true && num) rows.push(`<div class="sup2-row"><a href="${telLink()}">${esc(num)}</a>${cp(num)}</div>`);
    if (c.cardEmail !== false && c.email) rows.push(`<div class="sup2-row"><a href="mailto:${esc(c.email)}">${esc(c.email)}</a>${cp(c.email)}</div>`);
    if (c.cardAddress !== false && t(c.address)) rows.push(`<div class="sup2-row sm"><span>${esc(t(c.address))}</span></div>`);
    if (c.cardHours !== false && t(c.hours)) rows.push(`<div class="sup2-row sm"><span>${esc(t(c.hours))}</span></div>`);
    return `<section class="ct2" id="contact"><div class="wrap ct2-in">
      <aside class="sup2 rv">
        <div class="sup2-h"><h3>${L2('Contact us', 'Επικοινωνία')}</h3><span>${L2('Get connected', 'Συνδεθείτε')}</span></div>
        ${icons.length ? `<div class="sup2-ic">${icons.map(([k, href, label, svg]) => `<a class="sic ${k}" href="${esc(href)}"${k === 'mail' ? '' : ' target="_blank" rel="noopener"'} aria-label="${esc(label)}" title="${esc(label)}">${svg}</a>`).join('')}</div>` : ''}
        <p class="sup2-cap">${L2('Connect with', 'Συνδεθείτε με την')} ${esc(c.name)}</p>
        ${rows.length ? `<div class="sup2-rows">${rows.join('')}</div>` : ''}
      </aside>
    </div></section>`;
  }

  function quote() {
    const c = S.company;
    return `<section class="quote" id="quote"><div class="wrap qb-wrap solo">
      <div class="qb-shell rv"><div class="qb-top"><span class="qb-brand">${esc(c.name)}</span><span class="qb-pill">${u('qb_eyebrow')}</span></div>
        <h2>${u('qb_h')}</h2><p class="qb-lead">${u('qb_lead')}</p>
        <div class="qb" id="qb">${qbBody()}</div></div>
    </div></section>`;
  }

  function footer() {
    const c = S.company, soc = socialLinks('socials');
    return `<footer class="foot foot2"><div class="wrap foot2-in">
      ${soc ? `<div class="foot2-soc">${soc}</div>` : ''}
      <p>© ${new Date().getFullYear()} ${esc(c.name)}</p>
      <p>${u('rights')} <span aria-hidden="true">·</span> <a href="#privacy">${u('privacy_l')}</a></p>
    </div></footer>
    ${helpButton()}`;
  }

  // floating "Need help?" button: opens a small menu with quote, WhatsApp, email and call
  function helpButton() {
    const c = S.company;
    const items = chatOn() ? [] : [
      `<a class="help-item" href="#quote"><span>${u('help_quote')}</span><i class="hi hi-quote">${icon('file')}</i></a>`,
      waLink() ? `<a class="help-item" href="${esc(waLink(u('wa_hello', { c: c.name })))}" target="_blank" rel="noopener"><span>WhatsApp</span><i class="hi wa">${waIcon}</i></a>` : '',
      c.email ? `<a class="help-item" href="mailto:${esc(c.email)}"><span>${u('help_email')}</span><i class="hi hi-mail">${icon('mail')}</i></a>` : '',
      c.phone ? `<a class="help-item" href="${telLink()}"><span>${u('help_call')}</span><i class="hi hi-call">${icon('phone')}</i></a>` : '',
    ].filter(Boolean);
    return `<div class="help${chatOn() ? ' ai' : ''}" id="help">
      <div class="help-menu" id="help-menu">${items.map((x, i) => x.replace('class="help-item"', `class="help-item" style="--i:${items.length - 1 - i}" tabindex="-1"`)).join('')}</div>
      <button type="button" class="help-btn" aria-expanded="false" aria-controls="help-menu" aria-label="${esc(u('help'))}"><span class="help-t" aria-hidden="true">${u('help')}</span><span class="help-ic a">${icon(chatOn() ? 'bot' : 'headset')}</span><span class="help-ic b" aria-hidden="true">${icon('close')}</span></button>
    </div>`;
  }
  function setHelp(open) {
    const h = $('#help');
    if (!h || CH.open) return;
    h.classList.toggle('open', open);
    h.classList.remove('say');
    h.querySelector('.help-btn').setAttribute('aria-expanded', String(open));
    h.querySelector('.help-btn').setAttribute('aria-label', open ? u('close_help') : u('help'));
    $$('.help-item', h).forEach((a) => a.setAttribute('tabindex', open ? '0' : '-1'));
  }

  /* ---------- AI chat assistant ----------
     The conversation stays in this browser tab only (sessionStorage); the website saves only a quotation request the customer sends. */
  const CH_KEY = 'alu-chat';
  const CH = { open: false, busy: false, msgs: [], seen: 0 };
  try { sessionStorage.removeItem(CH_KEY); } catch (e) {}
  const chatOn = () => !(S.company && S.company.chatOff);
  const chSave = () => {};
  const chT = (en, el) => (lang === 'el' ? el : en);
  const chText = (s) => esc(s).replace(/\n/g, '<br>');
  const chPhoneOk = (p) => String(p || '').replace(/\D/g, '').length >= 8 && /^\s*(\+|00)/.test(p || '');
  const chEmailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e || '');
  function chMissing(q) {
    const m = [];
    if (!q.name) m.push(chT('name', 'όνομα'));
    if (!chEmailOk(q.email)) m.push(chT('email', 'email'));
    if (!chPhoneOk(q.phone)) m.push(chT('phone with country code (+357…)', 'τηλέφωνο με κωδικό χώρας (+357…)'));
    return m;
  }
  function chQueryCard(q, k, msg) {
    const miss = chMissing(q);
    const rows = q.items.map((it) => `<li><b>${esc(it.model)}</b><span>${it.measure ? chT('Size: measure on site', 'Διαστάσεις: μέτρηση στο χώρο') : `${it.width} × ${it.height} mm`} · ${chT('Qty', 'Ποσ.')} ${it.qty}</span>${it.notes ? `<small>${esc(it.notes)}</small>` : ''}</li>`).join('');
    const who = [q.name, q.email, q.phone, q.location].filter(Boolean).map(esc).join(' · ');
    return `<div class="ch-q">
      <div class="ch-q-h">${icon('file')}<b>${q.kind === 'order' ? chT('Order request', 'Αίτημα παραγγελίας') : chT('Quotation request', 'Αίτημα προσφοράς')}</b></div>
      <ul>${rows}</ul>
      ${who ? `<p class="ch-q-who">${who}</p>` : ''}
      ${q.message ? `<p class="ch-q-who">${esc(q.message)}</p>` : ''}
      ${msg.sent ? `<p class="ch-q-ok">${icon('check')}${chT('Sent. Reference', 'Στάλθηκε. Αριθμός')} <b>${esc(msg.sent)}</b></p>`
        : miss.length ? `<p class="ch-q-miss">${chT('Still needed', 'Χρειάζεται ακόμη')}: ${esc(miss.join(', '))}. ${chT('Tell the assistant.', 'Πείτε το στον βοηθό.')}</p>`
        : `<p class="ch-q-note">${chT('By sending, you agree we use these details to reply to you.', 'Με την αποστολή, συμφωνείτε να χρησιμοποιήσουμε τα στοιχεία για να σας απαντήσουμε.')} <a href="#privacy">${chT('Privacy notice', 'Πολιτική απορρήτου')}</a></p>
          <button type="button" class="ch-send-q" data-chq="${k}"${msg.sending ? ' disabled' : ''}>${icon('send')}<span>${msg.sending ? chT('Sending…', 'Αποστολή…') : chT('Send request', 'Αποστολή αιτήματος')}</span></button>`}
      ${msg.err ? `<p class="ch-q-miss">${esc(msg.err)}</p>` : ''}
    </div>`;
  }
  function chMsg(m, k) {
    const nw = k >= CH.seen ? ' nw' : '';
    if (m.role === 'user') return `<div class="ch-m me${nw}"><p>${chText(m.text || m.content)}</p></div>`;
    const live = k === CH.msgs.length - 1;
    const card = (href, im, title, sub, i) => `<a class="ch-p" href="${esc(href)}" style="--i:${i}"><b>${esc(title)}</b>${icon('right')}</a>`;
    let prods = '';
    // a list the assistant asks the customer to choose from sends the choice back to the chat; the plain product list opens the page
    // first the systems; once a system is picked, the products inside it
    const inSys = live && m.catalog === 'pick' && m.sysPick ? sysList(m.sysPick) : [];
    if (inSys.length) prods = inSys.map(({ p }, i) => `<button type="button" class="ch-p" data-chmod="${esc(p.model)}" style="--i:${i}"><b>${esc(p.model)}</b>${icon('right')}</button>`).join('');
    else if (live && m.catalog === 'pick') prods = sys().map((x, i) => `<button type="button" class="ch-p" data-chsys="${esc(x.slug)}" style="--i:${i}"><b>${esc(t(x.name))}</b>${icon('right')}</button>`).join('');
    else if (live && m.catalog) prods = sys().map((x, i) => card('#' + x.slug, x.image, t(x.name), '', i)).join('');
    else if (live) prods = (m.products || []).map((id, i) => { const r = alProd(id); return r ? card('#alp-' + id, r.p.image, r.p.model, t(r.p.name), i) : ''; }).join('');
    const wa = m.contact && waLink(u('wa_hello', { c: (S.company || {}).name })), em = m.contact && (S.company || {}).email;
    return `<div class="ch-m ai${m.err ? ' err' : ''}${nw}"><p>${chText(m.text != null ? m.text : m.content)}</p>${prods ? `<div class="ch-ps" role="list">${prods}</div>` : ''}${m.query ? chQueryCard(m.query, k, m) : ''}${m.contact && (wa || em) ? `<div class="ch-ct">${wa ? `<a class="ch-ct-b wa" href="${esc(wa)}" target="_blank" rel="noopener"><i>${waIcon}</i><span>WhatsApp</span></a>` : ''}${em ? `<a class="ch-ct-b ml" href="mailto:${esc(em)}"><i>${icon('mail')}</i><span>Email</span></a>` : ''}</div>` : ''}</div>`;
  }
  function chContact() {
    const c = S.company || {};
    return [c.phone && `${chT('Phone', 'Τηλέφωνο')}: ${c.phone}`, c.whatsapp && `WhatsApp: +${String(c.whatsapp).replace(/\D/g, '')}`, c.email && `Email: ${c.email}`].filter(Boolean).join('\n');
  }
  // three quick boxes: they show when the chat opens and under a greeting
  const chBoxes = () => `<div class="ch-opts">
      <a class="ch-opt" href="#systems" data-chnav style="--i:0"><span class="ch-opt-ic">${icon('grid')}</span><b>${chT('Products', 'Προϊόντα')}</b>${icon('right')}</a>
      <a class="ch-opt" href="#gallery" data-chnav style="--i:1"><span class="ch-opt-ic">${icon('images')}</span><b>${chT('Gallery', 'Έργα')}</b>${icon('right')}</a>
      <button type="button" class="ch-opt" data-chquote style="--i:2"><span class="ch-opt-ic">${icon('file')}</span><b>${chT('Get a quote', 'Ζητήστε προσφορά')}</b>${icon('right')}</button>
    </div>`;
  function chRender() {
    const box = $('#chat');
    if (!box) return;
    const log = $('.ch-log', box);
    const hello = `<div class="ch-hello"><span class="ch-hello-ic">${icon('bot')}</span><b>${chT('Hi, I am TriEdge AI', 'Γεια, είμαι το TriEdge AI')}</b><small>${chT('Pick an option or type your question', 'Διαλέξτε ή γράψτε την ερώτησή σας')}</small></div>`;
    log.innerHTML = (CH.msgs.length ? '' : hello + chBoxes()) + CH.msgs.map(chMsg).join('') + (CH.busy ? '<div class="ch-m ai ch-typing" aria-label="…"><i></i><i></i><i></i></div>' : '');
    CH.seen = CH.msgs.length;
    log.scrollTop = CH.msgs.length || CH.busy ? log.scrollHeight : 0;
    $('.ch-in', box).disabled = CH.busy;
  }
  function chatShell() {
    if ($('#chat')) return;
    const d = document.createElement('div');
    d.className = 'chat'; d.id = 'chat'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'false'); d.setAttribute('aria-label', chT('TriEdge AI chat', 'Συνομιλία TriEdge AI'));
    d.innerHTML = `<div class="ch-h"><span class="ch-av" aria-hidden="true">${icon('bot')}</span><div><b>TriEdge <em>AI</em></b><small><i class="ch-dot"></i>${chT('Online · English & Greek', 'Online · Αγγλικά & Ελληνικά')}</small></div><button type="button" class="ch-x" data-chx aria-label="${chT('Close chat', 'Κλείσιμο')}">${icon('close')}</button></div>
      <div class="ch-log" aria-live="polite"></div>
      <form class="ch-f" novalidate><textarea class="ch-in" rows="1" maxlength="800" placeholder="${chT('Type your question…', 'Γράψτε την ερώτησή σας…')}" aria-label="${chT('Message', 'Μήνυμα')}"></textarea><button type="submit" class="ch-go" aria-label="${chT('Send', 'Αποστολή')}">${icon('send')}</button></form>
      <p class="ch-fine">${chT('AI can make mistakes; our team confirms every detail in the written quotation.', 'Η AI μπορεί να κάνει λάθη· η ομάδα μας επιβεβαιώνει κάθε λεπτομέρεια στη γραπτή προσφορά.')}</p>`;
    document.body.appendChild(d);
    const f = $('.ch-f', d), inp = $('.ch-in', d);
    f.addEventListener('submit', (e) => { e.preventDefault(); chAsk(inp.value); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); chAsk(inp.value); } });
    inp.addEventListener('input', () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 120) + 'px'; });
  }
  function chatOpen(open) {
    chatShell();
    CH.open = open;
    const d = $('#chat');
    d.classList.toggle('open', open);
    document.documentElement.classList.toggle('ch-open', open);
    const hb = $('.help-btn');
    if (hb) { hb.setAttribute('aria-expanded', String(open)); $('#help').classList.toggle('open', open); }
    if (open) { chRender(); if (matchMedia('(hover:hover) and (pointer:fine)').matches) setTimeout(() => $('.ch-in', d).focus({ preventScroll: true }), 60); else $('.ch-x', d).focus({ preventScroll: true }); }
  }
  async function chAsk(text, shown) {
    text = String(text || '').trim();
    if (!text || CH.busy) return;
    const inp = $('#chat .ch-in');
    if (inp) { inp.value = ''; inp.style.height = 'auto'; }
    CH.msgs.push({ role: 'user', content: text.slice(0, 800), text: shown || '' });
    CH.busy = true; chRender(); chSave();
    let j = null;
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lang, messages: CH.msgs.slice(-12).map((m) => ({ role: m.role, content: m.content })) }) });
      j = await r.json().catch(() => null);
    } catch (e) {}
    CH.busy = false;
    if (j && j.ok) {
      const content = j.reply + (j.query ? `\n<query>${JSON.stringify(j.query)}</query>` : '');
      CH.msgs.push({ role: 'assistant', content, text: j.reply, products: j.products || [], catalog: !!j.catalog, query: j.query || null, contact: !!j.contact, sid: j.query ? newSid() : '' });
    } else {
      const why = j && j.error === 'limit' ? chT('You have sent many messages. Please wait a little.', 'Στείλατε πολλά μηνύματα. Περιμένετε λίγο.') : chT('Sorry, the assistant is not available right now.', 'Συγγνώμη, ο βοηθός δεν είναι διαθέσιμος τώρα.');
      CH.msgs.push({ role: 'assistant', content: why, text: `${why} ${chT('You can still reach our team on WhatsApp.', 'Μπορείτε να μιλήσετε με την ομάδα μας στο WhatsApp.')}`, err: true, local: true, contact: true });
    }
    chSave(); chRender();
  }
  async function chSendQuery(k) {
    const m = CH.msgs[k];
    if (!m || !m.query || m.sent || m.sending || chMissing(m.query).length) return;
    const q = m.query;
    m.sending = true; m.err = ''; chRender();
    const body = { sid: m.sid || newSid(), kind: q.kind, lang, source: 'chat',
      customer: { name: q.name, email: q.email, phone: q.phone, location: q.location, message: q.message, privacy: true },
      items: q.items.map((it) => ({ cat: 'custom', catName: chT('AI chat', 'Συνομιλία AI'), model: it.model, measure: it.measure, width: it.width, height: it.height, qty: it.qty, notes: it.notes })) };
    let j = null;
    try { const r = await fetch('/api/quote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); j = await r.json().catch(() => null); } catch (e) {}
    m.sending = false;
    if (j && j.ok) {
      m.sent = j.ref;
      const done = chT(`Your request is sent. Reference ${j.ref}. Our team will contact you soon.`, `Το αίτημά σας στάλθηκε. Αριθμός ${j.ref}. Η ομάδα μας θα επικοινωνήσει σύντομα.`);
      CH.msgs.push({ role: 'assistant', content: done, text: done, local: true });
    } else m.err = chT('It could not be sent. Please check the details or try again.', 'Δεν στάλθηκε. Ελέγξτε τα στοιχεία ή δοκιμάστε ξανά.');
    chSave(); chRender();
  }

  /* ---------- system detail page ---------- */
  // system page: full photo with the name, a system picker, then the products. Nothing else.
  function systemPage(s) {
    const list = sys(), i = list.indexOf(s), L = sysList(s.slug), el = lang === 'el';
    const used = new Set();
    const pic = (p, f) => { const im = alImg(p, f); if (!im || (used.has(im) && !p.image)) return ''; used.add(im); return im; };
    return `<div class="sp-bar sx-bar"><div class="wrap">
        <a class="sp-back" href="#systems">${icon('back')}${u('all_systems')}</a>
        <a class="icon-btn hb-cart" href="#quote" aria-label="${u('cart')}">${icon('cart')}<b class="cart-n" data-cartn ${QB.items.length ? '' : 'hidden'}>${QB.items.length}</b></a>
      </div></div>
      <section class="sx-hero">
        ${s.image ? `<img src="${esc(src(s.image))}" alt="" fetchpriority="high">` : ''}
        <span class="sx-grid" aria-hidden="true"></span>
        <div class="wrap sx-ht"><p class="sx-k"><i></i>${el ? 'Σύστημα' : 'System'} ${pad(i + 1)} / ${pad(list.length)}</p><h1>${esc(t(s.name))}</h1>${t(s.short) ? `<p class="sx-lead">${esc(t(s.short))}</p>` : ''}</div>
      </section>
      <div class="wrap sx-pick"><label class="sx-sel"><span class="sx-sel-k">${el ? 'Αλλαγή συστήματος' : 'Choose a system'}</span>
        <select data-sysgo aria-label="${el ? 'Αλλαγή συστήματος' : 'Choose a system'}">${list.map((x) => `<option value="${esc(x.slug)}" ${x === s ? 'selected' : ''}>${esc(t(x.name))}</option>`).join('')}</select>${icon('chev')}</label></div>
      <section class="sx-list"><div class="wrap">
        ${L.length ? `<div class="bx-grid">${L.map(({ p, s: f }, k) => { const im = pic(p, f); return `<article class="bx rv${k === 0 ? ' bx-wide' : ''}" style="--i:${k % 3}">
          <a class="bx-img" href="#alp-${esc(p.id)}" aria-label="${esc(p.model)}">${im ? `<img src="${esc(src(im))}" alt="" loading="lazy" decoding="async">` : alArt(f.art)}<span class="bx-chip">${esc(t(f.name))}</span></a>
          <div class="bx-b">
            <div class="bx-h"><h2><a href="#alp-${esc(p.id)}">${esc(p.model)}</a></h2><span class="bx-no">${pad(k + 1)}</span></div>
            <p class="bx-t">${esc(t(p.name))}</p>
            <div class="bx-act"><a class="bx-go" href="#alp-${esc(p.id)}">${u('details')}${icon('arrow')}</a><button type="button" class="bx-cart" data-cart="${esc(p.id)}">${icon('cart')}<span>${u('cart_add')}</span></button></div>
          </div>
        </article>`; }).join('')}</div>` : `<div class="sx-empty"><p>${el ? 'Για αυτό το σύστημα ζητήστε μας προσφορά.' : 'Ask us about this system and we will advise you.'}</p><a class="btn btn-accent" href="#quote">${u('quote')}</a></div>`}
      </div></section>
      ${footerMini()}`;
  }
  const footerMini = () => `<div class="foot"><div class="wrap foot-bottom"><span>© ${new Date().getFullYear()} ${esc(S.company.name)}</span><a href="#privacy">${u('privacy_l')}</a></div></div>`;

  /* ---------- configurator ---------- */
  const CFG = {};
  function cfgDefaults(s) {
    const opts = (s.configs || []).map(Number).filter((n) => n > 0);
    const kind = s.kind;
    const fallback = { slide: [2, 3, 4], vertical: [2, 3], fold: [3, 4, 5], swing: [1, 2], window: [1, 2, 3], grid: [3, 4, 5] }[kind] || [2];
    const o = opts.length ? opts : fallback;
    return { kind, opts: o, n: o[Math.min(1, o.length - 1)], p: kind === 'grid' ? 0 : 0.55, type: 'sliding', rows: 2, motor: !!s.motor };
  }
  function renderCfg(s) {
    const box = $('#cfg');
    if (!box) return;
    const st = CFG[s.slug] || (CFG[s.slug] = cfgDefaults(s));
    const nLabel = { swing: u('leaves'), window: u('sashes'), grid: u('columns') }[st.kind] || u('panels');
    const seg = (name, vals, cur, label) => `<div><span class="lbl">${label}</span><div class="seg" role="group" aria-label="${esc(label)}">${vals.map(([v, l]) => `<button type="button" data-set="${name}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${l}</button>`).join('')}</div></div>`;
    let ctl = '';
    if (st.kind === 'window') ctl += seg('type', [['sliding', u('sliding')], ['casement', u('casement')]], st.type, u('type'));
    if (st.kind === 'swing') ctl += seg('n', st.opts.map((v) => [v, v === 1 ? u('single') : v === 2 ? u('double') : v]), st.n, nLabel);
    else ctl += seg('n', st.opts.map((v) => [v, v]), st.n, nLabel);
    if (st.kind === 'grid') ctl += seg('rows', [1, 2, 3, 4].map((v) => [v, v]), st.rows, u('rows'));
    else ctl += `<div><label for="cfg-p">${u('open')} <span id="cfg-pv">${Math.round(st.p * 100)}%</span></label><input type="range" id="cfg-p" min="0" max="100" value="${Math.round(st.p * 100)}"></div>`;
    ctl += `<div class="cfg-read"><b id="cfg-read"></b><span id="cfg-read-l"></span></div>`;
    box.innerHTML = `<div class="cfg-ctl">${ctl}</div><div class="cfg-draw"><div class="cfg-cap"><span>${u('front')}</span><span>${esc(t(s.name))}</span></div><svg id="cfg-front" viewBox="0 0 640 360" role="img" aria-label="${u('front')}"></svg>
      <div class="cfg-cap" id="cfg-plan-cap"><span>${u('plan')}</span></div><svg id="cfg-plan" viewBox="0 0 640 110" role="img" aria-label="${u('plan')}"></svg><p class="cfg-note">${u('illustrative')}</p></div>`;
    drawCfg(s);
  }
  function union(iv) {
    iv = iv.map((a) => [Math.min(a[0], a[1]), Math.max(a[0], a[1])]).sort((a, b) => a[0] - b[0]);
    let tot = 0, cs = null, ce = null;
    for (const [s0, e0] of iv) {
      if (cs === null) { cs = s0; ce = e0; } else if (s0 <= ce) ce = Math.max(ce, e0); else { tot += ce - cs; cs = s0; ce = e0; }
    }
    return cs === null ? tot : tot + ce - cs;
  }
  function drawCfg(s) {
    const st = CFG[s.slug];
    const front = $('#cfg-front'), plan = $('#cfg-plan');
    if (!front) return;
    const X = 40, Y = 40, W = 560, H = 280, f = 12;
    const ix = X + f / 2, iy = Y + f / 2, iw = W - f, ih = H - f;
    const n = st.n, p = st.p;
    let g = '', pg = '', readout = '', readLabel = u('clear_opening'), showPlan = true;
    const glassPanel = (x, y, w, h, handleSide) => {
      const hx = handleSide === 'r' ? x + w - 12 : x + 6;
      return `<g><rect class="c-sash" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(w, 2).toFixed(1)}" height="${h.toFixed(1)}"/>${w > 16 ? `<rect class="c-glass" x="${(x + 7).toFixed(1)}" y="${(y + 7).toFixed(1)}" width="${(w - 14).toFixed(1)}" height="${(h - 14).toFixed(1)}"/><line class="c-shine" x1="${(x + w * 0.25).toFixed(1)}" y1="${(y + 20).toFixed(1)}" x2="${(x + w * 0.12).toFixed(1)}" y2="${(y + 70).toFixed(1)}"/>` : ''}${handleSide && w > 24 ? `<rect class="c-handle" x="${hx.toFixed(1)}" y="${(y + h / 2 - 18).toFixed(1)}" width="6" height="36" rx="2"/>` : ''}</g>`;
    };
    const head = st.motor ? `<rect class="c-head" x="${X}" y="${Y - 26}" width="${W}" height="20"/><text class="c-headtxt" x="${X + W / 2}" y="${Y - 12}">${esc(u('motor').toUpperCase())}</text>` : '';

    if (st.kind === 'slide' || (st.kind === 'window' && st.type === 'sliding')) {
      const pw = iw / n, stack = 9, xs = [];
      for (let i = 0; i < n; i++) { const xc = ix + i * pw, xo = ix + i * stack; xs.push(xc + (xo - xc) * p); }
      xs.forEach((x, i) => (g += glassPanel(x, iy, pw, ih, i === n - 1 ? 'l' : i ? 'l' : null)));
      readout = Math.round((1 - union(xs.map((x) => [x, x + pw])) / iw) * 100) + '%';
      for (let i = 0; i < n; i++) pg += `<line class="c-track" x1="${ix}" y1="${30 + (i % 3) * 14}" x2="${ix + iw}" y2="${30 + (i % 3) * 14}"/>`;
      xs.forEach((x, i) => (pg += `<line class="c-plan" x1="${(x + 3).toFixed(1)}" y1="${30 + (i % 3) * 14}" x2="${(x + pw - 3).toFixed(1)}" y2="${30 + (i % 3) * 14}"/>`));
    } else if (st.kind === 'vertical') {
      const ph = ih / n, stack = 8, ys = [];
      for (let i = 0; i < n; i++) { const yc = iy + i * ph, yo = iy + i * stack; ys.push(yc + (yo - yc) * p); }
      ys.forEach((y) => (g += glassPanel(ix, y, iw, ph, null)));
      readout = Math.round((1 - union(ys.map((y) => [y, y + ph])) / ih) * 100) + '%';
      showPlan = false;
    } else if (st.kind === 'fold') {
      const pw = iw / n, th = (p * 82 * Math.PI) / 180, w2 = pw * Math.cos(th), d = pw * Math.sin(th);
      for (let i = 0; i < n; i++) {
        const x = ix + i * w2, inset = Math.min(ih * 0.12, d * 0.12);
        const pts = i % 2 === 0 ? [[x, iy], [x + w2, iy + inset], [x + w2, iy + ih - inset], [x, iy + ih]] : [[x, iy + inset], [x + w2, iy], [x + w2, iy + ih], [x, iy + ih - inset]];
        g += `<polygon class="c-sash" points="${pts.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}"/>`;
        if (w2 > 18) g += `<polygon class="c-glass" points="${pts.map((q, k) => [q[0] + (k === 0 || k === 3 ? 7 : -7), q[1] + (k < 2 ? 7 : -7)].map((v) => v.toFixed(1)).join(',')).join(' ')}"/>`;
      }
      readout = Math.round((1 - (n * w2) / iw) * 100) + '%';
      const yb = 80, sc = 60 / pw;
      let px = ix, py = yb, pts = [[px, py]];
      for (let i = 0; i < n; i++) { px += w2; py = i % 2 === 0 ? yb - d * sc : yb; pts.push([px, py]); }
      for (let i = 0; i < n; i++) pg += `<line class="c-plan" x1="${pts[i][0].toFixed(1)}" y1="${pts[i][1].toFixed(1)}" x2="${pts[i + 1][0].toFixed(1)}" y2="${pts[i + 1][1].toFixed(1)}"/>`;
      pts.forEach((q) => (pg += `<circle class="c-hinge" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.5"/>`));
    } else if (st.kind === 'swing' || (st.kind === 'window' && st.type === 'casement')) {
      const door = st.kind === 'swing';
      const lw = iw / n, th = (p * 90 * Math.PI) / 180, w2 = lw * Math.cos(th);
      let covered = 0;
      for (let i = 0; i < n; i++) {
        const hingeLeft = n === 1 ? true : i < n / 2;
        const x0 = ix + i * lw, x = hingeLeft ? x0 : x0 + lw - w2;
        covered += w2;
        if (door) {
          g += `<rect class="c-door" x="${x.toFixed(1)}" y="${iy}" width="${Math.max(w2, 2).toFixed(1)}" height="${ih}"/>`;
          if (w2 > 30) for (let k = 1; k <= 5; k++) { const gy = iy + (ih * k) / 6; g += `<line class="c-groove" x1="${(x + w2 * 0.16).toFixed(1)}" y1="${gy.toFixed(1)}" x2="${(x + w2 * 0.84).toFixed(1)}" y2="${(gy - 4).toFixed(1)}"/>`; }
          if (w2 > 20) g += `<rect class="c-handle" x="${(hingeLeft ? x + w2 - 14 : x + 8).toFixed(1)}" y="${(iy + ih * 0.5 - 22).toFixed(1)}" width="6" height="44" rx="2"/>`;
        } else g += glassPanel(x, iy, w2, ih, hingeLeft ? 'r' : 'l');
        const hx = hingeLeft ? x0 : x0 + lw, yb = 92, r = Math.min(lw * 0.32, 80), sgn = hingeLeft ? 1 : -1;
        pg += `<path class="c-arc" d="M${hx + sgn * r} ${yb} A${r} ${r} 0 0 ${hingeLeft ? 0 : 1} ${hx} ${yb - r}"/>`;
        pg += `<line class="c-plan" x1="${hx}" y1="${yb}" x2="${(hx + sgn * r * Math.cos(th)).toFixed(1)}" y2="${(yb - r * Math.sin(th)).toFixed(1)}"/><circle class="c-hinge" cx="${hx}" cy="${yb}" r="3.5"/>`;
      }
      pg = `<line class="c-track" x1="${ix}" y1="92" x2="${ix + iw}" y2="92"/>` + pg;
      readout = Math.round((1 - covered / iw) * 100) + '%';
    } else if (st.kind === 'grid') {
      const cols = n, rows = st.rows, cw = iw / cols, rh = ih / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) g += `<rect class="c-glass" x="${(ix + c * cw + 4).toFixed(1)}" y="${(iy + r * rh + 4).toFixed(1)}" width="${(cw - 8).toFixed(1)}" height="${(rh - 8).toFixed(1)}"/>`;
      for (let c = 1; c < cols; c++) g += `<rect class="c-mull" x="${(ix + c * cw - 4).toFixed(1)}" y="${iy}" width="8" height="${ih}"/>`;
      for (let r = 1; r < rows; r++) g += `<rect class="c-mull" x="${ix}" y="${(iy + r * rh - 3).toFixed(1)}" width="${iw}" height="6"/>`;
      g += `<line class="c-shine" x1="${ix + cw * 0.3}" y1="${iy + 20}" x2="${ix + cw * 0.15}" y2="${iy + 70}"/>`;
      readout = String(cols * rows);
      readLabel = u('glass_panes');
      pg = `<line class="c-track" x1="${ix}" y1="60" x2="${ix + iw}" y2="60"/>`;
      for (let c = 0; c <= cols; c++) { const x = ix + c * cw; pg += `<rect class="c-mull" x="${(x - 4).toFixed(1)}" y="48" width="8" height="26"/>`; }
    }
    front.innerHTML = `${head}<rect class="c-frame" x="${X}" y="${Y}" width="${W}" height="${H}"/><g>${g}</g><line class="c-floor" x1="0" y1="${Y + H + 14}" x2="640" y2="${Y + H + 14}"/>`;
    plan.innerHTML = pg;
    plan.hidden = !showPlan;
    const pc = $('#cfg-plan-cap');
    if (pc) pc.hidden = !showPlan;
    $('#cfg-read').textContent = readout;
    $('#cfg-read-l').textContent = readLabel;
    const pv = $('#cfg-pv');
    if (pv) pv.textContent = Math.round(p * 100) + '%';
  }

  /* ---------- render + behaviour ---------- */
  let current = null, pendingSystem = null, panel = null;


  /* ---------- front page: a 3D aluminium door builds itself, then the scroll moves it to the side ----------
     Stage 0 (on load): the frame profiles fly in and lock, the sash, the panel and the stripes follow, the handle drops in.
     Stage A (top of the page): brand text in the middle, the door rises from the bottom, a small window left and a small door right.
     Stage B (scrolled): the door moves right and turns, the model text comes in on the left. Three.js loads from a CDN;
     without WebGL the classic photo hero is shown instead. */
  const THREE_URL = '/vendor/three-0.170.0.js'; // served by this site (MIT), no third-party CDN
  let intro = null;
  function introHero() {
    const sub = t(S.text.heroSub);
    return `<section class="intro" id="top" aria-label="${esc(S.company.name)}">
      <div class="intro-stage">
        <div class="intro-glow" aria-hidden="true"></div>
        <canvas class="intro-cv" aria-hidden="true"></canvas>
        <div class="intro-a">
          <p class="intro-eb">${esc(S.company.name)}</p>
          <h1>${esc(t(S.text.heroTitle))} <span>${esc(t(S.text.heroAccent))}</span></h1>
          <span class="intro-rule" aria-hidden="true"></span>
          ${sub ? `<p class="intro-sub">${esc(sub)}</p>` : ''}
          <a class="intro-btn" href="#quote">${u('get_quote')}${icon('arrow')}</a>
          <a class="intro-cue" href="#tz-systems" aria-label="${u('discover')}"><i></i><i></i></a>
        </div>
      </div>
    </section>`;
  }
  function privacyPage() {
    const P = (globalThis.PRIVACY || {})[lang] || (globalThis.PRIVACY || {}).en;
    if (!P) return '';
    const c = S.company, addr = t(c.address);
    const fill = (s) => esc(s).replace(/\{c\}/g, esc(c.name)).replace(/\{e\}/g, `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`).replace(/\{p\}/g, esc(c.phone || '')).replace(/\{a\}/g, addr ? ' ' + esc(addr.replace(/\n/g, ', ')) + '.' : '').replace(/www\.dataprotection\.gov\.cy/g, '<a href="https://www.dataprotection.gov.cy" target="_blank" rel="noopener">www.dataprotection.gov.cy</a>');
    const para = (list) => { let h = '', ul = []; const flush = () => { if (ul.length) { h += `<ul>${ul.join('')}</ul>`; ul = []; } }; list.forEach((x) => { if (x.startsWith('- ')) ul.push(`<li>${fill(x.slice(2))}</li>`); else { flush(); h += `<p>${fill(x)}</p>`; } }); flush(); return h; };
    const d = new Date(globalThis.PRIVACY.updated + 'T12:00:00').toLocaleDateString(lang === 'el' ? 'el-GR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    return `${pgBar('top', P.title)}
      <article class="legal"><div class="wrap legal-in">
        <p class="eyebrow">${esc(c.name)}</p><h1>${esc(P.title)}</h1><p class="legal-upd">${u('privacy_upd')}: ${esc(d)}</p>
        <p class="legal-intro">${fill(P.intro)}</p>
        ${P.sections.map(([h, list]) => `<section><h2>${esc(h)}</h2>${para(list)}</section>`).join('')}
      </div></article>
      ${footerMini()}`;
  }
  function introStop() { if (intro) { intro.stop(); intro = null; } }
  async function introStart() {
    introStop();
    const sec = $('.intro'), cv = sec && $('.intro-cv', sec);
    if (!sec || !cv) return;
    let THREE;
    try {
      const probe = document.createElement('canvas');
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('no webgl');
      THREE = await import(THREE_URL);
    } catch (e) {
      // classic photo hero instead
      sec.outerHTML = hero();
      hsShow(0);
      return;
    }
    if (!sec.isConnected) return;
    const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: innerWidth >= 760, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.15 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    cam.position.set(0, 0, 5.2);

    // studio reflections: dark room with soft light strips and one warm card (what the metal reflects)
    const pm = new THREE.PMREMGenerator(renderer);
    const env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.BoxGeometry(12, 8, 12), new THREE.MeshBasicMaterial({ color: 0x0b0c0f, side: THREE.BackSide })));
    const strip = (w, h, x, y, z, ry, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; env.add(m); };
    strip(5, 0.5, 0, 3.6, 0, 0, 0xffffff); env.children[env.children.length - 1].rotation.x = Math.PI / 2;
    strip(0.6, 5, -5.5, 0, 1, Math.PI / 2, 0xe8eef5);
    strip(0.5, 4, 5.5, 0.5, -1, -Math.PI / 2, 0xf0b25a);
    strip(4, 1.4, 0, 0, 5.8, Math.PI, 0x9aa4ae);
    strip(0.35, 6, -3, 0, 5.5, Math.PI, 0xffffff);
    strip(0.35, 6, 3, 0, 5.5, Math.PI, 0xffffff);
    scene.environment = pm.fromScene(env, 0.035).texture;
    scene.add(new THREE.HemisphereLight(0xdfe6ee, 0x1a1208, 0.55));
    const key = new THREE.DirectionalLight(0xfff1dc, 2.4); key.position.set(-2.5, 3, 4); scene.add(key);
    const rim = new THREE.PointLight(0xe39b3a, 18, 8, 2); rim.position.set(2.2, 0.6, 1.4); scene.add(rim);

    const M = {
      frame: new THREE.MeshStandardMaterial({ color: 0x4a4f56, metalness: 0.92, roughness: 0.28, envMapIntensity: 1.6 }),
      sash: new THREE.MeshStandardMaterial({ color: 0x33373c, metalness: 0.9, roughness: 0.34, envMapIntensity: 1.4 }),
      panel: new THREE.MeshStandardMaterial({ color: 0x23262a, metalness: 0.6, roughness: 0.5, envMapIntensity: 1.0 }),
      groove: new THREE.MeshStandardMaterial({ color: 0x07080a, metalness: 0.3, roughness: 0.8 }),
      steel: new THREE.MeshStandardMaterial({ color: 0xcfd3d8, metalness: 1, roughness: 0.22, envMapIntensity: 1.4 }),
      glass: new THREE.MeshStandardMaterial({ color: 0xa9c3d6, metalness: 0.2, roughness: 0.04, transparent: true, opacity: 0.42, envMapIntensity: 2.4 }),
    };
    const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
    // ring of four profiles; returns the parts so they can fly in one by one
    const ring = (W, H, tk, dp, m, z) => [
      box(W, tk, dp, m, 0, H / 2 - tk / 2, z), box(tk, H, dp, m, W / 2 - tk / 2, 0, z),
      box(W, tk, dp, m, 0, -H / 2 + tk / 2, z), box(tk, H, dp, m, -W / 2 + tk / 2, 0, z),
    ];
    function makeDoor() {
      const g = new THREE.Group(), W = 1.0, H = 2.2;
      const outer = ring(W, H, 0.075, 0.12, M.frame, 0), inner = ring(W - 0.15, H - 0.15, 0.05, 0.09, M.sash, 0.01);
      // the leaf (sash, panel, handle) turns on a hinge at the left jamb, so the door can open
      const leaf = new THREE.Group(), hx = -W / 2 + 0.075;
      leaf.position.x = hx;
      inner.forEach((p) => { p.position.x -= hx; });
      const panel = new THREE.Group();
      const pw = W - 0.25, ph = H - 0.25;
      panel.add(box(pw, ph, 0.035, M.panel, 0, 0, 0));
      for (let k = 1; k < 14; k++) panel.add(box(pw - 0.02, 0.005, 0.004, M.groove, 0, -ph / 2 + (ph / 14) * k, 0.019));
      const stripes = [];
      [0.62, 0.37, 0.12, -0.13, -0.38].forEach((fy) => {
        const sm = new THREE.MeshStandardMaterial({ color: 0xf1ede4, metalness: 0.2, roughness: 0.35, emissive: new THREE.Color(0xe39b3a), emissiveIntensity: 0 });
        const s = box(pw * 0.86, 0.022, 0.012, sm, -pw * 0.05, fy * ph / 1.55, 0.024); panel.add(s); stripes.push(s);
      });
      const handle = new THREE.Group();
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.82, 20), M.steel); bar.position.set(0, 0, 0.075); handle.add(bar);
      [-0.33, 0.33].forEach((y) => { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 12), M.steel); st.rotation.x = Math.PI / 2; st.position.set(0, y, 0.045); handle.add(st); });
      const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 16), M.steel); lock.rotation.x = Math.PI / 2; lock.position.set(0, -0.5, 0.03); handle.add(lock);
      handle.position.set(W / 2 - 0.2 - hx, -0.08, 0);
      panel.position.x = -hx;
      outer.forEach((p) => g.add(p)); inner.forEach((p) => leaf.add(p)); leaf.add(panel); leaf.add(handle); g.add(leaf);
      // warm light behind the leaf and the light it throws on the floor (seen as the door opens)
      const cv1 = document.createElement('canvas'); cv1.width = 64; cv1.height = 128;
      const c1 = cv1.getContext('2d'), g1 = c1.createRadialGradient(32, 70, 4, 32, 70, 90);
      g1.addColorStop(0, '#fff6e2'); g1.addColorStop(0.3, '#f9cf8f'); g1.addColorStop(0.75, '#e08f3f'); g1.addColorStop(1, '#a95a1f');
      c1.fillStyle = g1; c1.fillRect(0, 0, 64, 128);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.15, H - 0.15), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv1), transparent: true, opacity: 0, depthWrite: false }));
      glow.position.z = -0.05; g.add(glow);
      const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 128;
      const c2 = cv2.getContext('2d'), gr = c2.createRadialGradient(64, 0, 4, 64, 0, 128);
      gr.addColorStop(0, 'rgba(255,214,160,1)'); gr.addColorStop(0.45, 'rgba(255,190,120,.45)'); gr.addColorStop(1, 'rgba(255,190,120,0)');
      c2.fillStyle = gr; c2.fillRect(0, 0, 128, 128);
      const spill = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.9, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv2), transparent: true, opacity: 0, depthWrite: false }));
      spill.rotation.x = -Math.PI / 2; spill.position.set(0, -H / 2 + 0.005, 0.8); g.add(spill);
      return { g, outer, inner, panel, stripes, handle, leaf, glow, spill };
    }
    const door = makeDoor();
    scene.add(door.g);
    // rest positions of the parts (for the build)
    const parts = [...door.outer, ...door.inner];
    parts.forEach((p, k) => { p.userData.home = p.position.clone(); const dir = [[0, 1], [1, 0], [0, -1], [-1, 0]][k % 4]; p.userData.from = new THREE.Vector3(dir[0] * 2.4, dir[1] * 2.4, 0.8); });

    // timeline helpers
    const ez = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)); // ease out expo
    const io = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2); // ease in-out quint
    const seg = (t, a, b) => (t - a) / (b - a);
    const lerp = (a, b, k) => a + (b - a) * k;
    const t0 = performance.now(), BUILD = reduce ? 0 : 3.3;
    let vw = 1, vh = 1, aspect = 1, raf = 0, alive = true, inView = true, prog = 0, shown = false;

    function size() {
      const r = cv.getBoundingClientRect();
      vw = Math.max(1, r.width); vh = Math.max(1, r.height); aspect = vw / vh;
      renderer.setSize(vw, vh, false); cam.aspect = aspect; cam.updateProjectionMatrix();
    }
    function progress() {
      // the stage is pinned (sticky) while the section scrolls by, so the whole door story plays on one screen
      const r = sec.getBoundingClientRect(), span = Math.max(1, sec.offsetHeight - innerHeight);
      return Math.min(1, Math.max(0, -r.top / span));
    }
    let lastF = 0, drawnProg = -1;
    const slowDev = innerWidth < 760;
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      // draw only when the intro can actually be seen; 30 fps on phones
      if (!inView || document.hidden || layerBusy() || panel === 'menu') return;
      if (slowDev && now - lastF < 32) return;
      lastF = now;
      const tt = (now - t0) / 1000, b = reduce ? 10 : tt;
      // phones: once the door has built itself, draw only while the page is scrolled (idle sway is skipped)
      if (slowDev && tt > 7 && prog === drawnProg) return;
      drawnProg = prog;
      // visible size of the stage at z = 0
      const VH = 2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.z, VW = VH * aspect, narrow = aspect < 0.9;
      // ----- build -----
      parts.forEach((p, k) => { const kk = ez(seg(b, 0.15 + k * 0.12, 0.85 + k * 0.12)); p.position.lerpVectors(p.userData.from, p.userData.home, kk); p.rotation.z = (1 - kk) * (k % 2 ? 0.6 : -0.6); p.visible = kk > 0; });
      const pk = ez(seg(b, 1.3, 2.0)); door.panel.position.z = lerp(-1.2, 0, pk); door.panel.visible = pk > 0; door.panel.scale.setScalar(lerp(0.9, 1, pk));
      door.stripes.forEach((s, k) => { const a = seg(b, 1.9 + k * 0.1, 2.3 + k * 0.1); s.material.emissiveIntensity = a <= 0 ? 0 : a < 1 ? 2.2 * Math.sin(Math.PI * a) + 0.25 * a : 0.25; s.scale.x = Math.max(0.001, ez(a * 1.4)); });
      const hk = ez(seg(b, 2.3, 2.9)); door.handle.position.y = lerp(0.9, -0.08, hk); door.handle.visible = hk > 0;
      // ----- from the build pose to stage A, then the scroll to stage B -----
      const settle = io(seg(b, 2.6, BUILD + 0.2));
      const p = prog;
      const idle = reduce ? 0 : Math.sin(tt * 0.6) * 0.05;
      const sA = narrow ? 1.05 : 1.3, hA = 2.2 * sA;
      const ayA = -VH / 2 - hA / 2 + hA * (narrow ? 0.48 : 0.4);
      const sB = Math.min(sA * 1.05, (VH * (narrow ? 0.6 : 0.68)) / 2.2), bx = 0, by = -VH * 0.04;
      const buildPose = { x: 0, y: 0, s: narrow ? 0.62 : 0.95, ry: 0.35 * (1 - ez(seg(b, 0, 2.6))) };
      const ax = lerp(buildPose.x, 0, settle), ay = lerp(buildPose.y, ayA, settle), as = lerp(buildPose.s, sA, settle), ary = buildPose.ry;
      door.g.position.set(lerp(ax, bx, p), lerp(ay, by, p), 0);
      door.g.scale.setScalar(lerp(as, sB, p));
      door.g.rotation.y = lerp(ary, 0.12, p) + idle * (0.4 + p);
      door.g.rotation.x = lerp(0, 0.04, p);
      // the scroll opens the door into warm light
      const op = io(seg(p, 0.3, 0.92));
      door.leaf.rotation.y = -1.3 * op;
      door.glow.material.opacity = op;
      door.spill.material.opacity = 0.85 * op;
      rim.intensity = 18 + 26 * op;
      rim.position.set(door.g.position.x + 1.6, door.g.position.y + 0.6, 1.4);
      sec.style.setProperty('--p', p.toFixed(4));
      sec.classList.toggle('a-off', p > 0.35); sec.classList.toggle('moved', p > 0.02);
      if (!shown && b > 3.15) { shown = true; sec.classList.add('ready'); }
      renderer.render(scene, cam);
    }
    const onScrollI = () => { prog = progress(); };
    const onResize = () => { size(); prog = progress(); };
    const ob = new IntersectionObserver((es) => { inView = es[0].isIntersecting; }, { rootMargin: '80px' });
    ob.observe(sec);
    addEventListener('scroll', onScrollI, { passive: true });
    addEventListener('resize', onResize, { passive: true });
    size(); prog = progress();
    sec.classList.add('live');
    raf = requestAnimationFrame(frame);
    intro = {
      stop() {
        alive = false; cancelAnimationFrame(raf); ob.disconnect();
        removeEventListener('scroll', onScrollI); removeEventListener('resize', onResize);
        renderer.dispose(); pm.dispose();
      },
    };
  }

  /* ---------- front page sections (2026 refresh): one headline, one button, room to breathe ---------- */
  const L2 = (en, el) => (lang === 'el' ? el : en);
  // systems: one swipeable row of photos (replaces the old "What are you looking for?" tiles)
  function sysRail() {
    const list = sys();
    if (!list.length) return '';
    return `<section class="srl" id="tz-systems"><div class="wrap">
      <div class="srl-head rv"><div><p class="eyebrow">${u('systems_eyebrow')}</p><h2>${u('m_systems')}</h2></div><a class="srl-all" href="#systems">${u('view_all')}${icon('arrow')}</a></div>
      <div class="srl-rail rv-kids">${list.map((x, i) => { const n = sysList(x.slug).length; return `<a class="srl-card" style="--i:${Math.min(i, 8)}" href="#${esc(x.slug)}"><img src="${esc(src(x.image))}" alt="" loading="lazy"><span class="srl-t"><b>${esc(t(x.name))}</b>${n ? `<small>${n} ${u('al_products')}</small>` : ''}</span><i class="srl-go">${icon('arrow')}</i></a>`; }).join('')}</div>
    </div></section>`;
  }
  // about: company banner, then a short explanation in four steps
  function aboutBanner() {
    const c = S.company, banner = S.heroImage || 'img/glass-room.jpg';
    const stats = (S.stats || []).filter((x) => String(x.value || '').trim()).slice(0, 3);
    const steps = [['ab_s1', 'ab_s1b', 'ruler'], ['ab_s2', 'ab_s2b', 'palette'], ['ab_s3', 'ab_s3b', 'layers'], ['ab_s4', 'ab_s4b', 'check']];
    return `<section class="ab2" id="tz-about"><div class="wrap">
      <div class="ab2-banner rv"><img class="ab2-bg" src="${esc(src(banner))}" alt="" loading="lazy">
        <div class="ab2-in">
          <img class="ab2-logo" src="/img/logo-light.png" alt="" width="111" height="52">
          <p class="ab2-eb">${u('m_about')}</p>
          <h2>${esc(c.name)}</h2>
          <p class="ab2-tag">${esc(t(S.text.tagline) || t(S.text.introTitle))}</p>
          <ul class="ab2-chips"><li>${L2('Aluminium & glass systems', 'Συστήματα αλουμινίου & γυαλιού')}</li><li>${L2('Made to measure', 'Στα μέτρα σας')}</li><li>${L2('Cyprus', 'Κύπρος')}</li></ul>
        </div>
      </div>
      <div class="ab2-body">
        <div class="ab2-lead rv"><h3>${esc(t(S.text.introTitle))}</h3><p>${esc(t(S.text.introBody))}</p>
          ${stats.length ? `<ul class="ab2-stats">${stats.map((x) => `<li><b data-count="${esc(x.value)}">${esc(x.value)}</b><span>${esc(t(x.label))}</span></li>`).join('')}</ul>` : ''}
          <a class="srl-all" href="#about-us">${u('ab_more')}${icon('arrow')}</a></div>
        <ol class="ab2-steps rv-kids">${steps.map(([h, b, ic], k) => `<li style="--i:${k}"><span class="ab2-ic">${icon(ic)}</span><div><small>${pad(k + 1)}</small><b>${u(h)}</b><p>${u(b)}</p></div></li>`).join('')}</ol>
      </div>
    </div></section>`;
  }
  // gallery: showcase (cover flow). The middle card is big, the others step back at the sides; it moves on by itself
  function galReel() {
    const W = works();
    if (!W.length) return '';
    const six = W.slice(0, 6);
    return `<section class="sc-sec sg-sec" id="tz-gallery"><div class="wrap">
      <div class="sc-head rv"><h2>${L2('Showcase', 'Τα έργα μας')}</h2><p>${L2('Real projects, measured, made and installed by our team.', 'Πραγματικά έργα, μετρημένα, κατασκευασμένα και τοποθετημένα από την ομάδα μας.')}</p></div>
      <div class="sg-grid rv-kids">${six.map((w, k) => { const sub = [catName(w.cat), t(w.place)].filter(Boolean).join(' · '); return `<button type="button" class="sg-t" style="--i:${k}" data-work="${esc(w.id)}" aria-label="${esc(t(w.title))}${sub ? ', ' + esc(sub) : ''}"><img src="${esc(src(w.images[0]))}" alt="" loading="lazy" decoding="async"><span class="sg-cap"><b>${esc(t(w.title))}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`; }).join('')}</div>
      <div class="sg-more"><a class="sg-btn" href="#gallery"><i>${icon('images')}</i><span>${W.length > 6 ? L2(`View all ${W.length} projects`, `Όλα τα ${W.length} έργα`) : L2('Open full showcase', 'Δείτε όλα τα έργα')}</span>${icon('arrow')}</a></div>
    </div></section>`;
  }
  // Drag with a finger (or the mouse): the cards follow the finger, holding still stops it, letting go snaps to the nearest card.
  const SC = { k: 0, f: 0, timer: 0, io: null, seen: false, hold: false, moved: 0 };
  function scPos(f) {
    const sc = document.querySelector('[data-sc]');
    if (!sc) return;
    const cards = Array.from(sc.querySelectorAll('.sc-card')), n = cards.length, narrow = innerWidth < 760;
    SC.f = f;
    const near = ((Math.round(f) % n) + n) % n;
    cards.forEach((c, j) => {
      let d = j - f;
      d = ((d % n) + n) % n;
      if (d > n / 2) d -= n;
      const a = Math.abs(d), far = a > 2.4;
      c.style.transform = `translateX(${d * (narrow ? 70 : 64)}%) scale(${1 - Math.min(a, 2) * (narrow ? 0.2 : 0.17)}) rotateY(${-Math.sign(d) * Math.min(a, 2) * 14}deg)`;
      c.style.zIndex = String(Math.round(100 - a * 10));
      c.style.opacity = far ? '0' : String(Math.max(0, 1 - a * 0.18));
      c.classList.toggle('on', j === near);
      c.classList.toggle('far', far);
      c.tabIndex = j === near ? 0 : -1;
    });
    sc.querySelectorAll('.sc-dots i').forEach((b, j) => b.classList.toggle('on', j === near));
  }
  function scSet(k) { const sc = document.querySelector('[data-sc]'); if (!sc) return; const n = sc.querySelectorAll('.sc-card').length; SC.k = ((k % n) + n) % n; scPos(SC.f + (((SC.k - SC.f) % n) + n + n / 2) % n - n / 2); SC.f = SC.k; }
  function scTick() { clearInterval(SC.timer); SC.timer = setInterval(() => { if (SC.seen && !SC.hold && !document.hidden) scSet(SC.k + 1); }, 1200); }
  function scInit() {
    if (SC.io) { SC.io.disconnect(); SC.io = null; }
    clearInterval(SC.timer);
    const sc = document.querySelector('[data-sc]');
    if (!sc) return;
    SC.k = 0; SC.f = 0; scPos(0);
    const stage = sc.querySelector('.sc-stage');
    let x0 = 0, f0 = 0, w = 1, id = null;
    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      id = e.pointerId; x0 = e.clientX; f0 = Math.round(SC.f); w = (stage.getBoundingClientRect().width * (innerWidth < 760 ? 0.7 : 0.64)) || 1;
      SC.hold = true; SC.moved = 0; sc.classList.add('drag');
    });
    stage.addEventListener('pointermove', (e) => {
      if (id !== e.pointerId) return;
      const dx = e.clientX - x0;
      if (!SC.moved && Math.abs(dx) > 6) { SC.moved = 1; try { stage.setPointerCapture(id); } catch (er) {} }
      if (SC.moved) scPos(f0 - dx / w);
    });
    const up = (e) => {
      if (id !== e.pointerId) return;
      id = null; sc.classList.remove('drag');
      const n = sc.querySelectorAll('.sc-card').length;
      if (SC.moved) { SC.swiped = Date.now(); const k = Math.round(SC.f); SC.k = ((k % n) + n) % n; scPos(k); SC.f = SC.k; }
      SC.hold = false; scTick();
    };
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    if ('IntersectionObserver' in window) { SC.io = new IntersectionObserver((es) => { SC.seen = es[0].isIntersecting; }, { threshold: 0.3 }); SC.io.observe(sc); } else SC.seen = true;
    addEventListener('resize', () => scPos(SC.f), { passive: true });
    if (!reduce) scTick();
  }
  // a tap (no drag) on a side card brings it to the middle; on the middle card it opens the photos
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.sc-card');
    if (!card) return;
    if (Date.now() - (SC.swiped || 0) < 400) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (!card.classList.contains('on')) { e.preventDefault(); e.stopImmediatePropagation(); scSet(+card.dataset.k); scTick(); }
  }, true);
  function reelGo(reel, dir) {
    const S2 = $$('.reel-s', reel), B = $$('.reel-bars i', reel);
    if (!S2.length) return;
    const cur = S2.findIndex((x) => x.classList.contains('on'));
    const k = (cur + dir + S2.length) % S2.length;
    S2.forEach((x, j) => x.classList.toggle('on', j === k));
    B.forEach((x, j) => { x.classList.remove('on'); x.classList.toggle('done', j < k); });
    void B[k].offsetWidth; B[k].classList.add('on');
    const n = $('.reel-n b', reel); if (n) n.textContent = pad(k + 1);
  }
  let reelIO = null;
  function reelInit() {
    if (reelIO) { reelIO.disconnect(); reelIO = null; }
    const r = $('[data-reel]');
    if (!r) return;
    r.classList.add('off');
    if (!('IntersectionObserver' in window)) { r.classList.remove('off'); return; }
    reelIO = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('off', !e.isIntersecting)), { threshold: 0.35 });
    reelIO.observe(r);
  }
  document.addEventListener('animationend', (e) => {
    if (e.animationName !== 'reelbar') return;
    const r = e.target.closest('[data-reel]');
    if (r) reelGo(r, 1);
  });
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-reel-go]');
    if (g) { reelGo(g.closest('[data-reel]'), +g.dataset.reelGo); return; }
    const pp = e.target.closest('[data-reel-pp]');
    if (pp) { const r = pp.closest('[data-reel]'), on = r.classList.toggle('paused'); pp.setAttribute('aria-label', on ? L2('Play', 'Αναπαραγωγή') : L2('Pause', 'Παύση')); return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) { const v = cp.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast(L2('Copied', 'Αντιγράφηκε') + ': ' + v)).catch(() => toast(v)); }
  });

  /* ---------- front page intro: a lit glass house, the camera zooms in through the glass, then back out and the name appears ---------- */
  function houseIntro() {
    const c = S.company, out = S.introOuter || 'img/house-windows.jpg', inn = S.introInner || 'img/folding-interior.jpg';
    const name = String(c.name || '').replace(/\s+Ltd\.?$/i, ''), ltd = /\sLtd\.?$/i.test(c.name || '');
    // the last word is the big one (TriEdge); the words before it sit above in small caps
    const words = name.split(/\s+/).filter(Boolean), last = words.pop() || name, first = words.join(' ');
    const sub = t(S.text.tagline) || t(S.text.heroTitle);
    // with a hero video (admin → Hero background) the video is the camera move; without one, two photos are zoomed
    // phones get a lighter copy of the built-in video (same film, 960×540)
    // a light WebM (and a small MP4 for browsers without WebM) made for the uploaded hero video; phones get a portrait cut
    const HA = S.heroVideoAlt, phone = matchMedia('(max-width: 760px)').matches;
    const alt = S.heroVideo && HA && HA.for === S.heroVideo ? (phone ? [[HA.webmM, 'video/webm; codecs=vp9'], [HA.mp4M, 'video/mp4']] : [[HA.webm, 'video/webm; codecs=vp9'], [HA.mp4, 'video/mp4']]).filter(([f]) => f) : null;
    const vid = S.heroVideo || (S.introBuiltin === false ? '' : matchMedia('(max-width: 760px)').matches ? 'img/intro-house-m.mp4' : 'img/intro-house.mp4');
    return `<section class="hz${vid ? ' vid' : ''}" id="top" aria-label="${esc(c.name)}">
      <div class="hz-cam" aria-hidden="true">
        ${vid ? `<video class="hz-v${alt ? ' alt' : ''}" ${alt ? '' : `src="${esc(src(vid))}" `}${S.heroVideo ? '' : 'poster="/img/intro-house.jpg" '}muted playsinline autoplay preload="auto">${alt ? alt.map(([f, ty]) => `<source src="${esc(src(f))}" type="${ty}">`).join('') : ''}</video>`
          : `<img class="hz-bg" src="${esc(src(out))}" alt="">
        <img class="hz-a" src="${esc(src(out))}" alt="" fetchpriority="high">
        <img class="hz-b" src="${esc(src(inn))}" alt="">`}
      </div>
      <div class="hz-shade" aria-hidden="true"></div>
      <div class="hz-t hz2">
        <div class="hz2-frame">
          <i class="hz2-c tl" aria-hidden="true"></i><i class="hz2-c tr" aria-hidden="true"></i><i class="hz2-c bl" aria-hidden="true"></i><i class="hz2-c br" aria-hidden="true"></i>
          <h1><span class="hz-sr">${esc(c.name)}</span><span class="hz2-name" aria-hidden="true"><span class="hz2-l1"><span>${esc(first)}</span></span><span class="hz2-l2"><span>${esc(last)}${ltd ? '<sup>Ltd</sup>' : ''}</span></span></span></h1>
        </div>
        <div class="hz2-cta"><a class="hz2-btn" href="#quote">${u('get_quote')}${icon('arrow')}</a><a class="hz2-ghost" href="#aluminium-systems">${L2('Explore systems', 'Δείτε τα συστήματα')}</a></div>
      </div>
    </section>`;
  }
  // start the camera move once both photos are ready (or after 2.5 s at the latest)
  function hzStart() {
    const sec = document.querySelector('.hz');
    if (!sec) return;
    const v = sec.querySelector('.hz-v');
    if (v) {
      // never any sound, whatever the uploaded file has (some phone browsers ignore the muted attribute from HTML)
      v.muted = true; v.defaultMuted = true; v.volume = 0; v.setAttribute('muted', '');
      v.addEventListener('volumechange', () => { if (!v.muted || v.volume) { v.muted = true; v.volume = 0; } });
      // the name comes in over the last wide shot (1.6 s before the end, at the latest after 16 s); the last frame stays on screen
      let named = false;
      const name = () => { if (named) return; named = true; sec.classList.add('named'); };
      sec.classList.add('go');
      v.addEventListener('ended', name);
      v.addEventListener('error', name);
      v.addEventListener('timeupdate', () => { if (isFinite(v.duration) && v.currentTime >= Math.min(16, Math.max(v.duration - 1.6, v.duration * 0.86))) name(); });
      // start only once the browser has enough of the film to play it through without stopping (at the latest after 4 s)
      let started = false;
      const start = () => { if (started) return; started = true; const pl = v.play(); if (pl && pl.catch) pl.catch(name); };
      if (reduce) name();
      else if (v.readyState >= 4) start();
      else { v.addEventListener('canplaythrough', start, { once: true }); setTimeout(start, 4000); }
      setTimeout(name, 20000);
      return;
    }
    const imgs = Array.from(sec.querySelectorAll('.hz-cam img'));
    let done = false;
    const go = () => { if (done) return; done = true; sec.classList.add('go'); };
    Promise.all(imgs.map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()))).then(go);
    setTimeout(go, 2500);
  }

  /* ---------- project process and why work with us, one section ---------- */
  const PW = {
    en: { eb: 'Project management', h: 'From consultation to handover', sub: 'One coordinated journey. Every project is different, so we only include the stages your project needs.', why: 'Why work with us',
      steps: [['Consultation', 'We listen to what you want to achieve, look at photos or plans and advise on suitable systems.'], ['Planning', 'We visit, measure and agree the scope, options and budget with you.'], ['Technical confirmation', 'Systems, sizes, finishes and glass are confirmed in writing before anything is ordered.'], ['Sourcing / fabrication', 'Profiles, glass and hardware are sourced and fabricated to measure, by our team or specialist partners.'], ['Installation', 'Installation is planned and coordinated with you and, where needed, your builder or architect.'], ['Handover', 'We check the finished work with you and hand over the project.']],
      pts: [['users', 'One point of contact', 'One person who knows your project and answers your questions.'], ['layers', 'Coordinated project management', 'Measurements, orders, partners and installation planned as one project.'], ['handshake', 'Our team and a specialist network', 'Our own capabilities, plus specialist partners where the work needs them.'], ['chat', 'Clear communication', 'English or Greek, by phone, WhatsApp or email, with written quotations.'], ['building', 'Residential and commercial', 'Homes and apartments as well as offices, shops and developments.']] },
    el: { eb: 'Διαχείριση έργου', h: 'Από τη συνάντηση μέχρι την παράδοση', sub: 'Μία συντονισμένη διαδρομή. Κάθε έργο είναι διαφορετικό, γι’ αυτό περιλαμβάνουμε μόνο τα στάδια που χρειάζεται το δικό σας.', why: 'Γιατί να συνεργαστείτε μαζί μας',
      steps: [['Συνάντηση', 'Ακούμε τι θέλετε να πετύχετε, βλέπουμε φωτογραφίες ή σχέδια και προτείνουμε κατάλληλα συστήματα.'], ['Σχεδιασμός', 'Επισκεπτόμαστε τον χώρο, μετράμε και συμφωνούμε μαζί σας το εύρος, τις επιλογές και τον προϋπολογισμό.'], ['Τεχνική επιβεβαίωση', 'Συστήματα, διαστάσεις, φινιρίσματα και γυαλιά επιβεβαιώνονται γραπτώς πριν από κάθε παραγγελία.'], ['Προμήθεια / κατασκευή', 'Προφίλ, γυαλιά και μηχανισμοί προμηθεύονται και κατασκευάζονται στα μέτρα σας, από την ομάδα μας ή εξειδικευμένους συνεργάτες.'], ['Τοποθέτηση', 'Η τοποθέτηση προγραμματίζεται και συντονίζεται μαζί σας και, όπου χρειάζεται, με τον εργολάβο ή τον αρχιτέκτονά σας.'], ['Παράδοση', 'Ελέγχουμε μαζί σας το τελικό αποτέλεσμα και παραδίδουμε το έργο.']],
      pts: [['users', 'Ένα σημείο επαφής', 'Ένας άνθρωπος που γνωρίζει το έργο σας και απαντά στις ερωτήσεις σας.'], ['layers', 'Συντονισμένη διαχείριση έργου', 'Μετρήσεις, παραγγελίες, συνεργάτες και τοποθέτηση σχεδιασμένα ως ένα έργο.'], ['handshake', 'Η ομάδα μας και εξειδικευμένοι συνεργάτες', 'Οι δικές μας δυνατότητες, και εξειδικευμένοι συνεργάτες όπου τους χρειάζεται η εργασία.'], ['chat', 'Ξεκάθαρη επικοινωνία', 'Ελληνικά ή αγγλικά, τηλεφωνικά, μέσω WhatsApp ή email, με γραπτές προσφορές.'], ['building', 'Κατοικίες και επαγγελματικοί χώροι', 'Σπίτια και διαμερίσματα, αλλά και γραφεία, καταστήματα και αναπτύξεις.']] },
  };
  function processWhy() {
    const L = PW[lang] || PW.en;
    return `<section class="pw" id="process"><div class="wrap">
      <div class="pw-head rv"><div><p class="eyebrow">${esc(L.eb)}</p><h2>${esc(L.h)}</h2></div><p>${esc(L.sub)}</p></div>
      <ol class="pw-steps rv-kids">${L.steps.map(([h, p], i) => `<li style="--i:${i}"><small>${pad(i + 1)}</small><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>
      <h3 class="pw-why-h">${esc(L.why)}</h3>
      <ul class="pw-why rv-kids">${L.pts.map(([ic, h, p], i) => `<li style="--i:${i}"><i>${icon(ic)}</i><b>${esc(h)}</b><span>${esc(p)}</span></li>`).join('')}</ul>
    </div></section>`;
  }

  function render() {
    document.documentElement.lang = lang;
    introStop();
    $('#app').innerHTML = header() + '<main>' + (S.heroMode === 'photo' ? hero() : houseIntro()) + sysRail() + products() + aboutBanner() + galReel() + processWhy() + quote() + reviews() + contact() + '</main>' + footer();
    tstStart();
    hsShow(hsI);
    railArrows();
    prodArrows();
    fitNav();
    syncPanels();
    reveal($('#app'), renders++ > 0);
    reelInit();
    scInit();
    hzStart();
    // start the 3D intro once the page has painted and the phone is free, so the first screen shows at once
    if ($('.intro')) { const go = () => { if (!$('.intro')) return; if (layerBusy()) { setTimeout(go, 800); return; } introStart(); }; if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 400); }
    cartBadge();
    if (!ACCT.loaded) { ACCT.loaded = true; acctLoad(); }
  }

  // scroll reveal + count-up. Content is visible unless the script turns the effect on.
  let io = null, renders = 0;
  if (!reduce && !PREVIEW && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('rv-on');
    io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
      countUp(e.target);
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  }
  if (PREVIEW) document.documentElement.classList.add('pv');
  function reveal(scope, instant) {
    if (!io || !scope) return;
    $$('.rv, .rv-kids, .tz', scope).forEach((el) => { if (instant) el.classList.add('in', 'now'); else io.observe(el); });
  }
  function countUp(scope) {
    $$('[data-count]', scope).forEach((el) => {
      const raw = el.dataset.count, m = raw.match(/^(\D*)(\d[\d.,]*)(.*)$/);
      if (!m || el.dataset.done) return;
      el.dataset.done = '1';
      const target = parseFloat(m[2].replace(/,/g, '')), t0 = performance.now();
      if (!isFinite(target)) return;
      const step = (now) => {
        const k = Math.min(1, (now - t0) / 1500), e = 1 - Math.pow(1 - k, 3);
        el.textContent = k < 1 ? m[1] + Math.round(target * e).toLocaleString('en') + m[3] : raw;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  // configurator: opens itself once when it first scrolls into view
  function cfgDemo(s) {
    const box = $('#cfg'), st = CFG[s.slug];
    if (!box || !st || st.demo || reduce || PREVIEW || st.kind === 'grid' || !('IntersectionObserver' in window)) return;
    const ob = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      ob.disconnect();
      st.demo = true;
      const to = st.p, t0 = performance.now();
      st.p = 0;
      drawCfg(s);
      const step = (now) => {
        if (current !== s || st.touched) return;
        const k = Math.min(1, (now - t0 - 350) / 1700);
        if (k > 0) {
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          st.p = to * e;
          const r = $('#cfg-p');
          if (r) r.value = Math.round(st.p * 100);
          drawCfg(s);
        }
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.4 });
    ob.observe(box);
  }

  // hero slider: cross-fade, slow zoom, 7 s per slide, video plays only on its own slide
  let hsI = 0, hsT = null;
  function hsShow(i) {
    const sl = $$('.slide');
    clearTimeout(hsT);
    if (!sl.length) return;
    hsI = (i + sl.length) % sl.length;
    sl.forEach((s, j) => {
      const on = j === hsI;
      s.classList.toggle('on', on);
      s.setAttribute('aria-hidden', String(!on));
      const v = s.querySelector('video');
      if (!v) return;
      if (on) {
        if (!v.paused && v.readyState > 2) v.classList.add('ready');
        v.addEventListener('playing', () => v.classList.add('ready'), { once: true });
        const pr = v.play && v.play();
        if (pr && pr.catch) pr.catch(() => {});
      } else v.pause();
    });
    const n = $('#hs-n');
    if (n) n.textContent = pad(hsI + 1);
    const f = $('#hs-fill');
    if (f) { f.classList.remove('run'); void f.offsetWidth; if (!reduce && sl.length > 1) f.classList.add('run'); }
    if (!reduce && sl.length > 1 && !document.hidden) hsT = setTimeout(() => hsShow(hsI + 1), 7000);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(hsT); else hsShow(hsI); });
  let hx0 = null;
  document.addEventListener('touchstart', (e) => { hx0 = e.target.closest('.hero') && !e.target.closest('.rail') ? e.touches[0].clientX : null; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (hx0 === null) return;
    const dx = e.changedTouches[0].clientX - hx0;
    hx0 = null;
    if (Math.abs(dx) > 60 && $$('.slide').length > 1) hsShow(hsI + (dx < 0 ? 1 : -1));
  });

  function openVideo() {
    if (!S.heroVideo) return;
    let m = $('#vm');
    if (!m) {
      m = document.createElement('div');
      m.id = 'vm';
      m.className = 'vm';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      document.body.appendChild(m);
      m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('.lb-x')) closeVideo(); });
    }
    m.innerHTML = `<video src="${esc(src(S.heroVideo))}" controls autoplay playsinline></video><button type="button" class="lb-btn lb-x" aria-label="${u('close')}">&times;</button>`;
    m.hidden = false;
    lock(true, 'vm');
    m.querySelector('.lb-x').focus();
  }
  function closeVideo() { const m = $('#vm'); if (m) { m.hidden = true; m.innerHTML = ''; } lock(false, 'vm'); }

  // testimonials rotate every few seconds
  let tstTimer = null, tstI = 0;
  function tstShow(i) {
    const q = $$('#tst blockquote'), d = $$('#tst [data-tst]');
    if (!q.length) return;
    tstI = (i + q.length) % q.length;
    q.forEach((x, j) => x.classList.toggle('on', j === tstI));
    d.forEach((x, j) => x.classList.toggle('on', j === tstI));
  }
  function tstStart() {
    clearInterval(tstTimer);
    tstI = 0;
    if (!reduce && $$('#tst blockquote').length > 1) tstTimer = setInterval(() => tstShow(tstI + 1), 6500);
  }

  // desktop menu: when the links do not fit (e.g. longer Greek labels), use the mobile menu button instead
  function fitNav() {
    const h = $('#hdr'), nav = $('.nav'), cta = $('.nav-cta');
    if (!h || !nav || !cta) return;
    h.classList.remove('nav-tight');
    if (getComputedStyle(cta).display === 'none') return;
    const edge = nav.getBoundingClientRect().right - parseFloat(getComputedStyle(nav).paddingRight || 0);
    if (cta.getBoundingClientRect().right > edge + 1) h.classList.add('nav-tight');
  }
  addEventListener('resize', fitNav, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNav);
  // product row arrows
  function prodArrows() {
    const g = $('#prod-grid');
    if (!g) return;
    const upd = () => { const [a, b] = $$('[data-prail]'); const max = g.scrollWidth - g.clientWidth - 2; if (a) a.disabled = g.scrollLeft <= 2; if (b) b.disabled = g.scrollLeft >= max; };
    if (!g.dataset.w) { g.dataset.w = '1'; g.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd, { passive: true }); }
    upd();
  }
  // system cards rail
  let railUpd = null;
  addEventListener('resize', () => railUpd && railUpd(), { passive: true });
  function railArrows() {
    const r = $('#rail');
    if (!r) return;
    const upd = () => {
      const max = r.scrollWidth - r.clientWidth - 2;
      const [a, b] = $$('[data-rail]');
      if (a) a.disabled = r.scrollLeft <= 2;
      if (b) b.disabled = r.scrollLeft >= max;
      const bar = $('.rail-prog i');
      if (bar && r.scrollWidth) {
        const w = Math.min(100, (r.clientWidth / r.scrollWidth) * 100);
        bar.style.width = w + '%';
        bar.style.left = (max > 0 ? (r.scrollLeft / (r.scrollWidth - r.clientWidth)) * (100 - w) : 0) + '%';
      }
    };
    railUpd = upd;
    r.addEventListener('scroll', upd, { passive: true });
    upd();
  }

  // panels: mobile menu, desktop mega menu, search
  function setPanel(p) { panel = p; syncPanels(); }
  function syncPanels() {
    const m = $('#mnav'), g = $('#mega'), s = $('#srch');
    if (!m) return;
    m.classList.toggle('open', panel === 'menu');
    m.setAttribute('aria-hidden', String(panel !== 'menu'));
    $('#burger').setAttribute('aria-expanded', String(panel === 'menu'));
    if (g) g.hidden = panel !== 'mega';
    const pg = $('#pmega');
    if (pg) pg.hidden = panel !== 'pmega';
    const ag = $('#amega');
    if (ag) ag.hidden = panel !== 'amega';
    $$('.mega-btn').forEach((b) => b.setAttribute('aria-expanded', String(panel === b.dataset.p)));
    s.hidden = panel !== 'search';
    $('.srch-btn').setAttribute('aria-expanded', String(panel === 'search'));
    lock(panel === 'menu' || (panel === 'search' && mobile()), 'panel');
    onScroll();
  }
  // scroll cue: comes in about 1s after load, with the hero text, hides on scroll, returns only at the very top
  let cueReady = false;
  setTimeout(() => { cueReady = true; syncCue(); }, 1000);
  function syncProg() { const b = $('#sprog'); if (b) { const m = document.documentElement.scrollHeight - innerHeight; b.style.transform = `scaleX(${m > 0 ? Math.min(1, scrollY / m) : 0})`; } }
  function syncCue() { const c = $('.scroll-cue'); if (c) c.classList.toggle('show', cueReady && scrollY <= 2 && !layerBusy()); }
  function onScroll() {
    syncCue(); syncProg();
    const h = $('#hdr');
    if (!h) return;
    h.classList.toggle('solid', scrollY > 40 && !panel);
    h.classList.toggle('open-panel', !!panel);
    const past = scrollY > innerHeight * 0.6;
    document.documentElement.classList.toggle('past-hero', past);
    const sl = $('.slides');
    if (sl && !reduce && innerWidth > 760) sl.style.transform = scrollY < innerHeight ? `translate3d(0,${Math.round(scrollY * 0.14)}px,0)` : '';
    let seen = false;
    try { seen = !!sessionStorage.getItem('help-said'); } catch (e) {}
    if (past && !fabSaid && !seen && !reduce && !PREVIEW) {
      fabSaid = true;
      try { sessionStorage.setItem('help-said', '1'); } catch (e) {}
      try { if (sessionStorage.getItem('fab')) return; sessionStorage.setItem('fab', '1'); } catch (e) {}
      setTimeout(() => { const f = $('#help'); if (f && !f.classList.contains('open')) { f.classList.add('say'); setTimeout(() => { const g = $('#help'); if (g) g.classList.remove('say'); }, 4000); } }, 1200);
    }
  }
  let fabSaid = false;
  const locks = new Set();
  function lock(on, who) {
    on ? locks.add(who) : locks.delete(who);
    document.documentElement.classList.toggle('lock', locks.size > 0);
  }

  // search
  function searchIndex() {
    const both = (o) => (o ? [o.en, o.el] : []);
    const items = sys().map((s, i) => ({
      href: '#' + s.slug, img: s.image, ic: sysIcon(s), title: t(s.name), sub: t(s.short), n: pad(i + 1),
      title_n: norm(both(s.name).join(' ')),
      hay: norm([...both(s.name), ...both(s.short), ...both(s.overview), ...(s.features || []).flatMap((f) => both(f.title)), ...(s.applications || []).flatMap(both), ...(s.specs || []).flatMap((r) => [...both(r.label), r.value])].join(' ')),
    }));
    const page = (href, ic, title, sub, words) => ({ href, ic, title, sub, title_n: norm(title), hay: norm(title + ' ' + sub + ' ' + words) });
    items.push(
      page('#engineering', 'layers', UI[lang].m_engineering, u('eng_title'), 'engineering quality thermal break profile glazing seals drainage insulation τεχνολογια ποιοτητα θερμοδιακοπη μονωση'),
      page('#about', 'home', UI[lang].m_about, t(S.text.introTitle), 'about company team founder owner εταιρεια ομαδα ιδρυτης'),
      ...prods().map((x) => ({ href: '#' + x.id, img: x.image, ic: 'layers', title: x.model + ' · ' + t(x.name), sub: t(x.short), title_n: norm(x.model + ' ' + x.model.replace(/\s/g, '') + ' ' + [x.name.en, x.name.el].join(' ')), hay: norm([x.model, x.model.replace(/\s/g, ''), 'muskita', pcat(x.cat), x.name.en, x.name.el, x.short.en, x.short.el, x.desc.en, x.desc.el].join(' ')) })),
      ...ALS().map((s2) => ({ href: '#al-' + s2.id, ic: 'layers', title: t(s2.name), sub: t(s2.intro), title_n: norm(both(s2.name).join(' ')), hay: norm([...both(s2.name), ...both(s2.intro), 'aluminium systems συστηματα αλουμινιου muskita'].join(' ')) })),
      ...ALS().flatMap((s2) => s2.products.map((x) => ({ href: '#alp-' + x.id, ic: 'layers', title: x.model + ' · ' + t(x.name), sub: t(s2.name), title_n: norm(x.model + ' ' + x.model.replace(/\s/g, '') + ' ' + both(x.name).join(' ')), hay: norm([x.model, x.model.replace(/\s/g, ''), 'muskita', ...both(s2.name), ...both(x.name), ...both(x.desc), ...(x.versions || [])].join(' ')) }))),
      page('#reviews', 'star', u('reviews'), u('rev_title'), 'reviews review rating testimonials clients κριτικες αξιολογησεις πελατες'),
      page('#gallery', 'images', u('gal_page_title'), u('gal_page_sub'), 'gallery projects photos work latest portfolio εργα φωτογραφιες γκαλερι'),
      page('#quote', 'file', u('quote'), u('quote_body'), 'contact quote price cost phone whatsapp email survey measure επικοινωνια προσφορα τιμη τηλεφωνο αυτοψια')
    );
    return items;
  }
  function runSearch(box) {
    const input = box.querySelector('.sq'), res = box.querySelector('.sres');
    const q = input.value;
    const n = norm(q).trim();
    if (box.closest('#mnav')) $('#mnav').classList.toggle('searching', !!n);
    if (!n) { res.innerHTML = `<p class="s-label">${u('popular')}</p><div class="s-chips">${u('chips').map((c) => `<button type="button" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div>`; return; }
    const words = n.split(/\s+/);
    const hits = searchIndex()
      .filter((e) => words.every((w) => e.hay.includes(w)))
      .map((e) => ({ e, score: words.filter((w) => e.title_n.includes(w)).length }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((x) => x.e);
    res.innerHTML = hits.length
      ? hits.map((e) => `<a class="sr" href="${esc(e.href)}">${e.img ? `<img src="${esc(src(e.img))}" alt="" loading="lazy">` : `<span class="sr-ic">${icon(e.ic)}</span>`}<span><b>${esc(e.title)}</b><small>${esc(e.sub)}</small></span>${icon('right')}</a>`).join('')
      : `<p class="s-empty">${esc(u('no_results', { q: q.trim() }))}</p><div class="s-chips">${u('chips').map((c) => `<button type="button" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
  }

  // engineering drawing
  function focusPart(p) {
    const d = $('#drawing');
    if (!d) return;
    d.classList.toggle('focus', !!p);
    $$('.part', d).forEach((g) => g.classList.toggle('on', g.dataset.p === p));
    $$('#parts li').forEach((li) => li.classList.toggle('on', li.dataset.p === p));
  }

  // system page routing
  let pgTok = 0;
  function mount(html, label, title, instant, after) {
    const sp = $('#sp'), tok = ++pgTok;
    const put = () => {
      if (tok !== pgTok) return;
      sp.innerHTML = html;
      sp.setAttribute('role', 'dialog');
      sp.setAttribute('aria-modal', 'true');
      sp.setAttribute('aria-label', label);
      sp.scrollTop = 0;
      sp.classList.remove('enter');
      void sp.offsetWidth;
      if (!reduce) sp.classList.add('enter');
      document.title = title;
      if (after) after(sp);
    };
    const was = !sp.hidden && sp.classList.contains('open');
    put();
    sp.hidden = false;
    if (was || instant || reduce) sp.classList.add('open');
    else requestAnimationFrame(() => requestAnimationFrame(() => sp.classList.add('open')));
    lock(true, 'sp');
    sp.setAttribute('tabindex', '-1');
    // not inside the admin preview: there the page re-renders on every key press and would pull focus away from the admin's text field
    if (!PREVIEW) setTimeout(() => sp.focus({ preventScroll: true }), 50);
  }
  function openSystem(slug, instant) {
    const s = bySlug(slug);
    if (!s) return;
    prodCur = null; listOpen = '';
    current = s;
    mount(systemPage(s), t(s.name), `${t(s.name)} · ${S.company.name}`, instant, (sp) => { renderCfg(s); reveal(sp, instant && renders > 1); cfgDemo(s); });
  }
  function closeSystem() {
    const sp = $('#sp');
    if (!current) return;
    current = null;
    sp.classList.remove('open');
    lock(false, 'sp');
    document.title = `${S.company.name} · ${t(S.text.tagline)}`;
    setTimeout(() => { if (!layerBusy()) { sp.hidden = true; sp.innerHTML = ''; } }, reduce ? 0 : 720);
  }
  let galOpen = false, prodCur = null, revOpen = false, abOpen = false, listOpen = '';
  const layerBusy = () => current || galOpen || prodCur || revOpen || abOpen || listOpen;
  function openAboutPage(instant) {
    current = null; galOpen = false; prodCur = null; revOpen = false; listOpen = '';
    abOpen = true;
    mount(aboutPage(), u('ab_title'), `${u('ab_title')} · ${S.company.name}`, instant, (sp) => reveal(sp, instant && renders > 1));
  }
  function closeAboutPage() {
    if (!abOpen) return;
    abOpen = false;
    const sp = $('#sp');
    sp.classList.remove('open');
    lock(false, 'sp');
    document.title = `${S.company.name} · ${t(S.text.tagline)}`;
    setTimeout(() => { if (!layerBusy()) { sp.hidden = true; sp.innerHTML = ''; } }, reduce ? 0 : 720);
  }
  function openRevPage(instant) {
    current = null; galOpen = false; prodCur = null; listOpen = '';
    revOpen = true;
    mount(revPage(), u('rv_h'), `${u('rv_h')} · ${S.company.name}`, instant);
  }
  function closeRevPage() {
    if (!revOpen) return;
    revOpen = false;
    const sp = $('#sp');
    sp.classList.remove('open');
    lock(false, 'sp');
    document.title = `${S.company.name} · ${t(S.text.tagline)}`;
    setTimeout(() => { if (!layerBusy()) { sp.hidden = true; sp.innerHTML = ''; } }, reduce ? 0 : 720);
  }
  function openProduct(id, instant) {
    const x = byProd(id);
    if (!x) return;
    current = null;
    galOpen = false; listOpen = '';
    prodCur = x;
    mount(productPage(x), x.model, `${x.model} · ${t(x.name)} · ${S.company.name}`, instant, (sp) => reveal(sp, instant && renders > 1));
  }
  function closeProduct() {
    if (!prodCur) return;
    prodCur = null;
    const sp = $('#sp');
    sp.classList.remove('open');
    lock(false, 'sp');
    document.title = `${S.company.name} · ${t(S.text.tagline)}`;
    setTimeout(() => { if (!layerBusy()) { sp.hidden = true; sp.innerHTML = ''; } }, reduce ? 0 : 720);
  }
  function openGallery(instant) {
    current = null; listOpen = '';
    galOpen = true;
    mount(galleryPage(), u('gallery'), `${u('gal_page_title')} · ${S.company.name}`, instant, (sp) => reveal(sp, instant && renders > 1));
  }
  // systems list page and profile systems list page
  function openList(which, instant) {
    current = null; galOpen = false; prodCur = null; revOpen = false; abOpen = false;
    listOpen = which;
    const c = which.startsWith('models-') ? which.slice(7) : '';
    let title, page;
    if (which.startsWith('project-')) { const key = which.slice(8); title = t(projWorks(key)[0].project); page = projectPage(key); }
    else if (which === 'aluminium-systems') { title = u('m_alsys'); page = alSystemsPage(); }
    else if (which.startsWith('alp-')) { const r = alProd(which.slice(4)); title = `${r.p.model} · ${t(r.p.name)}`; page = alProdPage(r.p, r.s); }
    else if (which.startsWith('al-')) { const s2 = alSys(which.slice(3)); title = t(s2.name); page = alSysPage(s2); }
    else {
      title = which === 'privacy' ? u('privacy_l') : which === 'systems' ? u('m_systems') : c ? pcat(c) : u('products');
      page = which === 'privacy' ? privacyPage() : which === 'systems' ? systemsPage() : c ? modelsPage(c) : productsPage();
    }
    mount(page, title, `${title} · ${S.company.name}`, instant, (sp) => reveal(sp, instant && renders > 1));
  }
  function closeList() {
    if (!listOpen) return;
    listOpen = '';
    const sp = $('#sp');
    sp.classList.remove('open');
    lock(false, 'sp');
    document.title = `${S.company.name} · ${t(S.text.tagline)}`;
    setTimeout(() => { if (!layerBusy()) { sp.hidden = true; sp.innerHTML = ''; } }, reduce ? 0 : 720);
  }
  function closeGallery() {
    if (!galOpen) return;
    galOpen = false;
    const sp = $('#sp');
    sp.classList.remove('open');
    lock(false, 'sp');
    document.title = `${S.company.name} · ${t(S.text.tagline)}`;
    setTimeout(() => { if (!layerBusy()) { sp.hidden = true; sp.innerHTML = ''; } }, reduce ? 0 : 720);
  }
  function route(first) {
    let h = decodeURIComponent(location.hash.slice(1));
    h = { projects: 'gallery', about: 'about-us', engineering: 'about-us' }[h] || h;
    if (panel) setPanel(null);
    setHelp(false);
    if (h === 'about-us') { openAboutPage(first); return; }
    if (h === 'systems' && sys().length) { openList('systems', first); return; }
    if (h === 'privacy') { openList('privacy', first); return; }
    if (h.startsWith('project-') && projWorks(h.slice(8)).length) { openList(h, first); return; }
    if ((h === 'aluminium-systems' && ALS().length) || (h.startsWith('alp-') && alProd(h.slice(4))) || (h.startsWith('al-') && alSys(h.slice(3)))) { openList(h, first); return; }
    if (h.startsWith('models-') && prodGroups().some((g) => 'models-' + g.id === h)) { openList(h, first); return; }
    if (h === 'all-reviews' && allRevs().length) { abOpen = false; openRevPage(first); return; }
    if (h === 'gallery' && works().length) { prodCur = null; revOpen = false; abOpen = false; openGallery(first); return; }
    if (h && byProd(h)) { revOpen = false; abOpen = false; openProduct(h, first); return; }
    if (h && bySlug(h)) { galOpen = false; prodCur = null; revOpen = false; abOpen = false; openSystem(h, first); return; }
    if (revOpen) closeRevPage();
    if (abOpen) closeAboutPage();
    if (prodCur) closeProduct();
    if (galOpen) closeGallery();
    if (current) closeSystem();
    closeList();
    if (h && !first) { const el = document.getElementById(h); if (el) setTimeout(() => el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }), 20); }
  }

  // lightbox
  let lbList = [], lbI = 0, lbCaps = [], lbWork = null;
  function openLB(list, i, caps, work) {
    lbList = list; lbI = i; lbCaps = caps || []; lbWork = work || null;
    const lb = $('#lb');
    lb.hidden = false;
    lock(true, 'lb');
    showLB();
    lb.querySelector('.lb-x').focus();
  }
  function showLB() {
    const lb = $('#lb'), img = lb.querySelector('img');
    img.classList.remove('zoom');
    img.src = src(lbList[lbI]);
    const cap = lbCaps[lbI] || (current ? t(current.name) : '');
    img.alt = cap;
    lb.querySelector('.lb-cap').textContent = (cap ? cap + ' · ' : '') + (lbI + 1) + ' / ' + lbList.length;
    lb.querySelector('.lb-pv').hidden = lb.querySelector('.lb-nx').hidden = lbList.length < 2;
    let ask = lb.querySelector('.lb-ask');
    if (!ask) { ask = document.createElement('a'); ask.className = 'btn btn-wa lb-ask'; ask.target = '_blank'; ask.rel = 'noopener'; lb.appendChild(ask); }
    ask.hidden = !lbWork || !waLink();
    if (lbWork) ask.href = askWa('w', lbWork.id, t(lbWork.title));
    ask.innerHTML = waIcon + u('ask_price');
  }
  function closeLB() { $('#lb').hidden = true; lock(false, 'lb'); }
  function stepLB(d) { lbI = (lbI + d + lbList.length) % lbList.length; showLB(); }
  function setupLB() {
    const lb = $('#lb'), img = lb.querySelector('img');
    let x0 = null, moved = false;
    lb.addEventListener('click', (e) => {
      if (e.target.closest('.lb-x') || e.target === lb || e.target.classList.contains('lb-stage')) closeLB();
      else if (e.target.closest('.lb-pv')) stepLB(-1);
      else if (e.target.closest('.lb-nx')) stepLB(1);
    });
    img.addEventListener('click', (e) => {
      if (moved) { moved = false; return; }
      const r = img.getBoundingClientRect();
      img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      img.classList.toggle('zoom');
    });
    img.addEventListener('pointermove', (e) => {
      if (!img.classList.contains('zoom')) return;
      const r = img.getBoundingClientRect();
      img.style.transformOrigin = `${Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))}% ${Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100))}%`;
    });
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; moved = false; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (x0 === null || img.classList.contains('zoom')) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50 && lbList.length > 1) { moved = true; stepLB(dx < 0 ? 1 : -1); }
      x0 = null;
    });
  }

  function setLang(l) {
    if (l === lang) return;
    lang = l;
    try { localStorage.setItem('lang', l); } catch (e) {}
    const y = scrollY, keep = panel;
    render();
    scrollTo(0, y);
    if (keep) setPanel(keep);
    if (current) { const slug = current.slug, top = $('#sp').scrollTop; openSystem(slug, true); $('#sp').scrollTop = top; }
    else if (galOpen) { const top = $('#sp').scrollTop; openGallery(true); $('#sp').scrollTop = top; }
    else if (prodCur) { const top = $('#sp').scrollTop; openProduct(prodCur.id, true); $('#sp').scrollTop = top; }
  }

  /* ---------- events (delegated, bound once) ---------- */
  document.addEventListener('click', (e) => {
    const lb = e.target.closest('[data-lang]');
    if (lb) { setLang(lb.dataset.lang); return; }
    if (e.target.closest('.help-btn')) { if (chatOn()) chatOpen(!CH.open); else setHelp(!$('#help').classList.contains('open')); return; }
    if (e.target.closest('[data-chx]')) { chatOpen(false); return; }
    if (e.target.closest('a.ch-p, [data-chnav]')) chatOpen(false);
    if (e.target.closest('[data-chcontact]')) { const txt = `${chT('You can reach our team here:', 'Μπορείτε να επικοινωνήσετε με την ομάδα μας εδώ:')}\n${chContact()}`; CH.msgs.push({ role: 'user', content: chT('Contact', 'Επικοινωνία') }, { role: 'assistant', content: txt, text: txt, local: true }); chRender(); return; }
    const chs = e.target.closest('[data-chs]');
    if (chs) { chAsk(chs.dataset.chs); return; }
    // quotation: choose a system, then a product, then the AI asks for the size and details
    const pickMsg = (sysPick) => ({ role: 'assistant', content: 'Choose a product:', text: chT('Choose a product:', 'Επιλέξτε προϊόν:'), catalog: 'pick', sysPick, local: true });
    if (e.target.closest('[data-chquote]')) { if (!CH.busy) { CH.msgs.push({ role: 'user', content: 'I want a quotation', text: chT('Get a quote', 'Ζητήστε προσφορά') }, pickMsg('')); chRender(); } return; }
    const chsy = e.target.closest('[data-chsys]');
    if (chsy) { if (!CH.busy) { const x = sys().find((y) => y.slug === chsy.dataset.chsys); CH.msgs.push({ role: 'user', content: x ? t(x.name) : '', text: x ? t(x.name) : '' }, pickMsg(chsy.dataset.chsys)); chRender(); } return; }
    const chmo = e.target.closest('[data-chmod]');
    if (chmo) { chAsk(`I want a quotation for ${chmo.dataset.chmod}`, chmo.dataset.chmod); return; }
    const chq = e.target.closest('[data-chq]');
    if (chq) { chSendQuery(+chq.dataset.chq); return; }
    if (!e.target.closest('.rvc-menu')) $$('.rvc-pop:not([hidden])').forEach((p) => { p.hidden = true; });
    const rate = e.target.closest('[data-rate]');
    if (rate) { openReview(+rate.dataset.rate); return; }
    if (e.target.closest('[data-review]')) { openReview(); return; }
    const rvmb = e.target.closest('[data-rvmenu]');
    if (rvmb) { const pop = rvmb.nextElementSibling, open = pop.hidden; $$('.rvc-pop').forEach((p) => { p.hidden = true; }); pop.hidden = !open; rvmb.setAttribute('aria-expanded', String(open)); return; }
    const rva = e.target.closest('[data-rvdev],[data-rvsignout],[data-rvdel],[data-rvvote],[data-rvreport]');
    if (rva) { rvAction(rva); return; }
    const rvs = e.target.closest('[data-rvsort],[data-rvstar]');
    if (rvs) {
      if (rvs.dataset.rvsort) rvSort = rvs.dataset.rvsort; else rvStar = rvStar === +rvs.dataset.rvstar ? 0 : +rvs.dataset.rvstar;
      $$('[data-rvsort]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rvsort === rvSort)));
      $$('[data-rvstar]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.rvstar === rvStar)));
      const l = $('#rvp-list'); if (l) l.innerHTML = revPageList();
      return;
    }
    if (e.target.closest('[data-rv-close]') || e.target.id === 'rvm') { closeReview(); return; }
    const sp = e.target.closest('[data-star]');
    const rvd = e.target.closest('[data-rvf-del]');
    if (rvd) { rvPhotos.splice(+rvd.dataset.rvfDel, 1); rvDraw(); return; }
    const rvp = e.target.closest('[data-rvp]');
    if (rvp) { const r = allRevs().find((x) => x.id === rvp.dataset.rvp); if (r) openLB(r.photos, +rvp.dataset.k || 0, r.photos.map(() => r.name)); return; }
    if (sp) { const n = +sp.dataset.star; $('#rvm').dataset.rating = String(n); $$('[data-star]').forEach((b) => { const on = +b.dataset.star <= n; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(+b.dataset.star === n)); }); return; }
    if (!CH.open && $('#help') && $('#help').classList.contains('open')) setHelp(false);
    const ls = e.target.closest('.lsel-btn');
    $$('.lsel-menu').forEach((m) => { if (!ls || !ls.parentElement.contains(m)) { m.hidden = true; m.previousElementSibling.setAttribute('aria-expanded', 'false'); } });
    if (ls) { const m = ls.nextElementSibling; m.hidden = !m.hidden; ls.setAttribute('aria-expanded', String(!m.hidden)); return; }
    const sb = e.target.closest('[data-slide]');
    if (sb) { hsShow(hsI + +sb.dataset.slide); return; }
    if (e.target.closest('#burger')) { setPanel(panel === 'menu' ? null : 'menu'); return; }
    const mb = e.target.closest('.mega-btn');
    if (mb) { setPanel(panel === mb.dataset.p && !canHover() ? null : mb.dataset.p); return; }
    if (e.target.closest('.srch-btn')) { setPanel(panel === 'search' ? null : 'search'); if (panel === 'search') { const i = $('#sq-top'); i.focus(); runSearch(i.closest('[data-search]')); } return; }
    const acc = e.target.closest('.acc');
    if (acc) { const open = acc.getAttribute('aria-expanded') !== 'true'; if (open) $$('.acc[aria-expanded="true"]').forEach((o) => { if (o !== acc) { o.setAttribute('aria-expanded', 'false'); const pnl = $('#' + o.getAttribute('aria-controls')); if (pnl) pnl.classList.remove('open'); } }); acc.setAttribute('aria-expanded', String(open)); $('#' + acc.getAttribute('aria-controls')).classList.toggle('open', open); return; }
    const chip = e.target.closest('[data-chip]');
    if (chip) { const box = chip.closest('[data-search]'), i = box.querySelector('.sq'); i.value = chip.dataset.chip; runSearch(box); i.focus(); return; }
    if (panel && e.target.closest('#mnav a, #mega a, #pmega a, #srch a')) { setPanel(null); return; }
    if (panel && panel !== 'menu' && !e.target.closest('#hdr')) setPanel(null);

    const pr = e.target.closest('[data-prail]');
    if (pr) { const g = $('#prod-grid'), c = g && g.querySelector('.prod'); if (g) g.scrollBy({ left: +pr.dataset.prail * ((c ? c.offsetWidth : 280) + 14), behavior: reduce ? 'auto' : 'smooth' }); return; }
    const rb = e.target.closest('[data-rail]');
    if (rb) { const r = $('#rail'); const card = r.querySelector('.card'); r.scrollBy({ left: +rb.dataset.rail * ((card ? card.offsetWidth : 300) + 16), behavior: reduce ? 'auto' : 'smooth' }); return; }
    if (e.target.closest('[data-video]')) { openVideo(); return; }
    const pjz = e.target.closest('[data-pjz]');
    if (pjz) { const w = works().find((x) => x.id === pjz.dataset.pjz); if (w) openLB(w.images, +pjz.dataset.k, w.images.map(() => t(w.title)), w); return; }
    const pjj = e.target.closest('[data-pjj]');
    if (pjj) { e.preventDefault(); const el2 = document.getElementById('pj-' + pjj.dataset.pjj); if (el2) el2.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
    const wk = e.target.closest('[data-work]');
    if (wk) { const w = works().find((x) => x.id === wk.dataset.work); if (w) openLB(w.images, 0, w.images.map(() => t(w.title)), w); return; }
    const gchip = e.target.closest('[data-gf]');
    if (gchip) {
      const where = gchip.dataset.gf;
      gf[where] = gchip.dataset.c;
      $$(`[data-gf="${where}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === gf[where])));
      const grid = $(where === 'home' ? '#work-home' : '#work-page');
      if (grid) { grid.innerHTML = workList(where); grid.classList.remove('in', 'now'); void grid.offsetWidth; grid.classList.add('in'); if (where === 'home') grid.scrollLeft = 0; }
      return;
    }
    const td = e.target.closest('[data-tst]');
    if (td) { tstShow(+td.dataset.tst); tstStart(); tstShow(+td.dataset.tst); return; }

    const pt = e.target.closest('#parts li');
    if (pt) { focusPart(pt.classList.contains('on') && !canHover() ? null : pt.dataset.p); return; }

    const consult = e.target.closest('[data-consult]');
    if (consult) { const sy = bySlug(consult.dataset.consult); qbStart({ cat: SYS_CAT[consult.dataset.consult] || 'custom', specs: sy ? t(sy.name) : '' }); return; }
    const mx = e.target.closest('[data-mx]');
    if (mx) { const li = mx.closest('.mx-i'), open = !li.classList.contains('open'); li.classList.toggle('open', open); mx.setAttribute('aria-expanded', String(open)); return; }
    const mxf = e.target.closest('[data-mxf]');
    if (mxf) { const f = mxf.dataset.mxf, sec = mxf.closest('#sp-products'); $$('[data-mxf]', sec).forEach((b) => b.setAttribute('aria-pressed', String(b === mxf))); $$('[data-fam]', sec).filter((li) => f === 'all' || li.dataset.fam === f).forEach((li, n) => { li.style.setProperty('--i', String(Math.min(n, 12))); li.classList.remove('mx-go'); void li.offsetWidth; li.classList.add('mx-go'); }); $$('[data-fam]', sec).forEach((li) => { li.hidden = f !== 'all' && li.dataset.fam !== f; }); return; }
    const rg = e.target.closest('[data-rvgate]');
    if (rg) { const pr = +(($('#rvm') || {}).dataset || {}).rating || 0; ACCT.mode = rg.dataset.rvgate; ACCT.err = ''; ACCT.after = () => openReviewLegacy(pr); acctOpen(); return; }
    const ca = e.target.closest('[data-cart]');
    if (ca) { cartAdd(ca.dataset.cart); return; }
    const acb = e.target.closest('[data-acct]');
    if (acb) { acctAction(acb.dataset.acct, acb); return; }
    const alq = e.target.closest('[data-alq]');
    if (alq) { const r = alProd(alq.dataset.alq); if (r) qbStart({ cat: 'custom', specs: `${r.p.model} · ${t(r.p.name)} (${t(r.s.name)})` }); return; }
    const addq = e.target.closest('[data-addq]');
    if (addq) { const x = byProd(addq.dataset.addq); if (x) qbStart({ cat: x.cat, model: modelLabel(x), pid: x.id }); return; }
    const qa = e.target.closest('[data-qb]');
    if (qa) { qbAction(qa.dataset.qb, qa); return; }
    const qfd = e.target.closest('[data-qf-del]');
    if (qfd) { const d = qbReadItem(); d.files.splice(+qfd.dataset.qfDel, 1); qbRender(); return; }
    const pfb = e.target.closest('[data-pf]');
    if (pfb) { pf = pfb.dataset.pf; $$('[data-pf]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pf === pf))); const g = $('#prod-grid'); if (g) { g.innerHTML = prodCards(); g.scrollLeft = 0; g.classList.remove('in', 'now'); void g.offsetWidth; g.classList.add('in'); prodArrows(); } return; }
    const go = e.target.closest('.sp-tabs [data-go]');
    if (go) { const el = document.getElementById(go.dataset.go); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
    const pz = e.target.closest('[data-pzoom]');
    if (pz && prodCur) { openLB([prodCur.image, ...(prodCur.gallery || [])].filter(Boolean), +pz.dataset.pzoom); return; }
    const z = e.target.closest('[data-zoom]');
    if (z && current) { openLB([current.image, ...(current.gallery || [])].filter(Boolean), +z.dataset.zoom); return; }

    const set = e.target.closest('[data-set]');
    if (set && current) {
      const st = CFG[current.slug];
      st.touched = true;
      const k = set.dataset.set, v = set.dataset.v;
      st[k] = k === 'type' ? v : +v;
      if (k === 'type') st.p = 0.55;
      renderCfg(current);
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.classList.contains('sq')) { runSearch(e.target.closest('[data-search]')); return; }
    if (e.target.dataset && (e.target.dataset.qi === 'width' || e.target.dataset.qi === 'height')) { const pv = $('#qs-prev'); if (pv) pv.innerHTML = qsSvg(qbReadItem()); return; }
    if (e.target.id === 'cfg-p' && current) { const st = CFG[current.slug]; st.touched = true; st.p = e.target.value / 100; drawCfg(current); }
  });
  document.addEventListener('focusin', (e) => { if (e.target.classList.contains('sq')) runSearch(e.target.closest('[data-search]')); });
  document.addEventListener('change', async (e) => {
    if (e.target.matches('[data-qb-measure]')) { const d = qbReadItem(); d.measure = e.target.checked ? 1 : 0; qbRender(); const f = $(d.measure ? '#qi-q' : '#qi-w'); if (f) f.focus({ preventScroll: true }); return; }
    if (e.target.matches('[data-qcol]')) { const d = qbReadItem(); d.colour = e.target.value; d.colourSet = 1; const dot = $('#qs-dot'); if (dot) dot.style.background = qsDot(d.colour); const pv = $('#qs-prev'); if (pv) pv.innerHTML = qsSvg(d); qbSave(); return; }
    if (e.target.dataset && e.target.dataset.qi) { qbReadItem(); qbSave(); return; }
    if (e.target.dataset && e.target.dataset.qc) { qbReadCust(); qbSave(); return; }
    if (e.target.id === 'qb-file' && e.target.files[0]) { const d = qbReadItem(); const f = await qbUpload(e.target.files[0]); if (f) { d.files = [...(d.files || []), f].slice(0, 3); qbRender(); } return; }
    if (e.target.id === 'rv-file' && e.target.files.length) { rvUpload([...e.target.files]); return; }
  });
  document.addEventListener('toggle', (e) => { if (e.target.id === 'qb-more') QB.more = e.target.open; }, true);
  document.addEventListener('submit', (e) => {
    if (e.target.id === 'rv-form') { e.preventDefault(); submitReview(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#rvm') && !$('#rvm').hidden) { closeReview(); return; }
    if (e.key === 'Enter' && e.target.classList.contains('sq')) { const first = e.target.closest('[data-search]').querySelector('.sr'); if (first) { e.preventDefault(); first.click(); } return; }
    if (e.key === 'Enter' && e.target.matches('[data-zoom][role=button]')) e.target.click();
    if ($('#vm') && !$('#vm').hidden && e.key === 'Escape') { closeVideo(); return; }
    if (!$('#lb').hidden) {
      if (e.key === 'Escape') closeLB();
      else if (e.key === 'ArrowRight') stepLB(1);
      else if (e.key === 'ArrowLeft') stepLB(-1);
      return;
    }
    if (e.key === 'Escape') {
      if (CH.open) chatOpen(false);
      else if (panel) setPanel(null);
      else if ($('#help') && $('#help').classList.contains('open')) setHelp(false);
      else if (galOpen) location.hash = 'projects';
      else if (prodCur) location.hash = 'products';
      else if (current) location.hash = 'systems';
    }
  });
  // desktop: open the systems mega menu on hover
  let megaT;
  document.addEventListener('mouseover', (e) => {
    if (!canHover()) return;
    const mb = e.target.closest('.mega-btn'), isMega = (p) => p === 'mega' || p === 'pmega';
    if (mb) { clearTimeout(megaT); if (panel !== mb.dataset.p && panel !== 'search') setPanel(mb.dataset.p); }
    else if (e.target.closest('#mega, #pmega')) clearTimeout(megaT);
    else if (isMega(panel) && !e.target.closest('#hdr')) { clearTimeout(megaT); megaT = setTimeout(() => { if (isMega(panel)) setPanel(null); }, 250); }
    const pt = e.target.closest('#parts li');
    if (pt) focusPart(pt.dataset.p);
  });
  document.addEventListener('mouseout', (e) => { if (e.target.closest('#parts') && !e.relatedTarget?.closest?.('#parts')) focusPart(null); });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('hashchange', () => route(false));
  $('#sp').addEventListener('scroll', () => {
    const tabs = $$('.sp-tabs [data-go]');
    if (!tabs.length) return;
    let on = tabs[0];
    for (const b of tabs) { const el = document.getElementById(b.dataset.go); if (el && el.getBoundingClientRect().top < 200) on = b; }
    tabs.forEach((b) => b.classList.toggle('on', b === on));
  }, { passive: true });

  /* ---------- live preview from the admin panel ---------- */
  function applyTheme(th) {
    const ok = (v) => /^#[0-9a-f]{6}$/i.test(v || '');
    const css = ['navy', 'accent', 'bg', 'surface', 'ink'].filter((k) => ok(th[k])).map((k) => `--${k}:${th[k]}`).join(';');
    $('#theme').textContent = `:root{${css}}`;
    const hex = /^#[0-9a-f]{6}$/i.test(th.bg || '') ? th.bg : '#ffffff';
    const [r, g, b] = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);
    const glass = th.skin !== 'dark';
    document.documentElement.classList.toggle('skin-glass', glass);
    document.documentElement.dataset.tone = glass ? 'light' : 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.45 ? 'dark' : 'light';
  }
  // admin preview: jump straight to the part of the page being edited
  function previewTo(t) {
    // home sections that moved to their own pages
    if (/^\.founder/.test(t)) t = 'about-us';
    else if (/#about$/.test(t)) t = '#tz-about';
    else t = { '#projects': works().length ? 'gallery' : 'top', '#systems': 'systems' }[t] || t;
    if (byProd(t) || bySlug(t) || ['gallery', 'all-reviews', 'about-us', 'systems'].includes(t)) { if (location.hash === '#' + t) route(true); else location.hash = t; return; }
    if (layerBusy() || location.hash) { history.replaceState(null, '', location.pathname + location.search); route(true); }
    const go = () => {
      if (t === 'top') { scrollTo(0, 0); return; }
      let el = null;
      for (const s of t.split('|')) { try { el = document.querySelector(/^[#.]/.test(s) ? s : '#' + s); } catch (e) {} if (el) break; }
      if (!el) return;
      let y = 0;
      for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
      const head = ($('#hdr') || { offsetHeight: 0 }).offsetHeight;
      scrollTo(0, Math.max(0, y - head - 16));
    };
    go();
    setTimeout(go, 120);
  }
  if (PREVIEW) {
    addEventListener('message', (e) => {
      if (e.origin === location.origin && e.data && e.data.type === 'preview-go') { previewTo(String(e.data.target || 'top')); return; }
      if (e.origin !== location.origin || !e.data || e.data.type !== 'preview') return;
      S = e.data.site;
      applyTheme(S.theme || {});
      const slug = current && current.slug, y = scrollY;
      render();
      scrollTo(0, y);
      if (slug && bySlug(slug)) openSystem(slug, true);
      else if (slug) closeSystem();
      else if (galOpen) openGallery(true);
      else if (prodCur && byProd(prodCur.id)) openProduct(prodCur.id, true);
    });
    if (parent !== window) parent.postMessage({ type: 'preview-ready' }, location.origin);
  }

  setupLB();
  render();
  route(true);
  rvLoadMe();

})();
