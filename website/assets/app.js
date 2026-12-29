/* Tegri Motors — сайтын үндсэн код */
(function () {
  'use strict';
  var C = window.TEGRI_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US') + '₮'; };
  var tel = function (p) { return 'tel:' + String(p).replace(/\D/g, ''); };

  /* ---------- Meta Pixel: зочин, лидийг зарын үр дүнд тоолох. Утас, нэр, имэйл дамжуулахгүй ---------- */
  if (C.pixelId) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', C.pixelId);
    window.fbq('track', 'PageView');
  }
  function pixel(name, params) { try { if (window.fbq) window.fbq('track', name, params || {}); } catch (e) {} }

  /* ---------- Google Analytics: товч дарсныг тоолох ---------- */
  function track(name, params) { try { if (window.gtag) window.gtag('event', name, params || {}); } catch (e) {} }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a, [data-intent]');
    if (!a) return;
    var page = location.pathname.replace(/^\//, '') || 'index.html';
    if (a.getAttribute('data-track') === 'brochure') {
      track('brochure_download', { car_id: a.getAttribute('data-car'), placement: a.getAttribute('data-place'), page_name: page });
    } else if (/^tel:/.test(a.getAttribute('href') || '')) {
      track('phone_call', { phone_number: a.getAttribute('href').slice(4), page_name: page });
      pixel('Contact');
    } else if (a.hasAttribute('data-intent')) {
      track('cta_click', { intent: a.getAttribute('data-intent'), page_name: page });
    }
  }, true);
  var ARROW = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var PREV = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
  var DL = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
  var PIN = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  var PHONE = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
  var MAIL = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
  var CLOCK = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var FB = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.5H16l.5-3h-3V8.6c0-.9.3-1.6 1.6-1.6h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V10.5H8v3h2.5V21z"/></svg>';
  var NEXT = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
  var CHECK = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1ec8f0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  /* ---------- Өгөгдөл ---------- */
  var CACHE_KEY = 'tegri-data-v1';
  /* Хугацаатай хямдрал: config.js доторх promo */
  function withPromo(c) {
    var P = C.promo;
    if (!P || (P.cars || []).indexOf(c.id) < 0 || Number(c.price) !== P.price) return c;
    var x = {}; Object.keys(c).forEach(function (k) { x[k] = c[k]; });
    if (Date.now() < Date.parse(P.until)) x.oldPrice = P.oldPrice; else x.price = P.oldPrice;
    return x;
  }
  function normalize(d) {
    var cars = (d.cars || []).filter(function (c) { return c && c.name && c.visible !== false; });
    cars = cars.map(withPromo);
    cars.sort(function (a, b) { return (a.order || 99) - (b.order || 99); });
    var banks = (d.banks || []).filter(function (b) { return b && b.name && b.visible !== false && b.rate > 0 && (b.downs || []).length && (b.terms || []).length; });
    banks.sort(function (a, b) { return (a.order || 99) - (b.order || 99); });
    var posts = (d.posts || []).filter(function (p) { return p && p.id && p.title && p.visible !== false; });
    posts.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    return { cars: cars, banks: banks, posts: posts };
  }
  function loadData(noCache) {
    var fb = window.TEGRI_FALLBACK || { cars: [], banks: [] };
    if (!C.API) return Promise.resolve(normalize(fb));
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) {}
    var fresh = fetch(C.API + (C.API.indexOf('?') < 0 ? '?' : '&') + 'api=site', { redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.cars) throw new Error('bad data');
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch (e) {}
        return normalize(d);
      });
    if (cached && cached.cars && !noCache) {
      // Шинэ өгөгдлийг 2.5 сек хүлээнэ; ирэхгүй бол хадгалсан хувилбарыг харуулна
      var wait = new Promise(function (res) { setTimeout(function () { res(null); }, 2500); });
      return Promise.race([fresh.catch(function () { return null; }), wait])
        .then(function (d) {
          if (d) return d;
          // Хуучин хувилбарыг харуулсан бол шинэ өгөгдөл ирэхэд өөрчлөгдсөн эсэхийг шалгаад нэг удаа дахин ачаална
          var sig = function (x) { return JSON.stringify([x.cars, x.banks, x.posts]); };
          var old = sig(cached);
          fresh.then(function () {
            var now = null;
            try { now = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) {}
            if (now && sig(now) !== old) {
              var k = 'tegri-reloaded:' + location.pathname + location.search;
              try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) { return; }
              location.reload();
            }
          }).catch(function () {});
          return normalize(cached);
        });
    }
    return fresh.catch(function () { return normalize(cached && cached.cars ? cached : fb); });
  }

  /* ---------- Хүсэлт илгээх (CRM руу) ---------- */
  function sendLead(fields) {
    if (!C.API) { console.info('[Tegri] API тохируулаагүй — илгээгээгүй:', fields); return Promise.resolve(); }
    var body = new URLSearchParams();
    Object.keys(fields).forEach(function (k) { if (fields[k] != null && fields[k] !== '') body.append(k, fields[k]); });
    body.append('page', location.pathname + location.search);
    return fetch(C.API, { method: 'POST', mode: 'no-cors', body: body }).catch(function () {});
  }
  var phoneOk = function (p) { return String(p || '').replace(/\D/g, '').length >= 8; };

  /* ---------- Нийтлэг хэсгүүд ---------- */
  function header(solid) {
    var h = document.createElement('header');
    h.className = 'hdr' + (solid ? ' solid' : '');
    h.innerHTML = '<div class="hdr-in">' +
      '<a class="hdr-logo" href="index.html" aria-label="Tegri Motors нүүр"><img src="assets/img/logo.png" alt="Tegri EV Motors" width="141" height="40"></a>' +
      '<nav class="nav" aria-label="Үндсэн цэс"><a href="index.html#cars">Машинууд</a><a href="index.html#why">Баталгаа ба бэлэг</a><a href="index.html#showroom">Шоурүүм</a><a href="#contact">Холбоо барих</a></nav>' +
      '<a class="hdr-phone" href="' + tel(C.phones[0]) + '">' + esc(C.phones[0]) + '</a>' +
      '<a class="btn btn-cyan hdr-cta" href="#contact" data-intent="Туршилтын жолоодлого">Туршилтын жолоодлого</a>' +
      '<button class="menu-btn" type="button" aria-label="Цэс нээх" aria-expanded="false"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
      '</div>';
    var dr = document.createElement('div');
    dr.className = 'drawer'; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-label', 'Цэс');
    dr.innerHTML = '<div class="drawer-top"><img src="assets/img/logo.png" alt="Tegri EV Motors" width="106" height="30"><button class="close" type="button" aria-label="Цэс хаах">×</button></div><a href="index.html#cars">Машинууд</a><a href="index.html#why">Баталгаа ба бэлэг</a><a href="index.html#showroom">Шоурүүм</a><a href="#contact">Холбоо барих</a><a href="' + tel(C.phones[0]) + '">☎ ' + esc(C.phones[0]) + '</a>';
    var btn = $('.menu-btn', h);
    var close = function () { dr.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('lock'); };
    btn.onclick = function () { dr.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('lock'); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    if (!solid) {
      var onScroll = function () { h.classList.toggle('scrolled', window.scrollY > 40); };
      window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }
    $('.close', dr).onclick = close;
    dr.addEventListener('click', function (e) { if (e.target.tagName === 'A') close(); });
    document.body.prepend(dr);
    document.body.prepend(h);
  }
  function footer() {
    var f = document.createElement('footer');
    f.className = 'ftr';
    var SR = C.showroom || {};
    f.innerHTML = '<div class="wrap"><div class="ftr-grid">' +
      '<div class="ftr-brand"><img src="assets/img/logo.png" alt="Tegri EV Motors" width="141" height="40"><p>Шинэ, 0 км цахилгаан ба plug-in hybrid машин. Баталгаа, бэлэг, банкны зээлтэй.</p>' +
      '<a class="ftr-social" href="' + esc(C.facebook) + '" target="_blank" rel="noopener">' + FB + '<span>Facebook</span></a></div>' +
      '<div class="ftr-col"><h3>Холбоо барих</h3><div class="ftr-phones">' + C.phones.map(function (p) { return '<a class="ftr-phone" href="' + tel(p) + '">' + PHONE + '<span>' + esc(p) + '</span></a>'; }).join('') + '</div>' +
      '<a class="ftr-line" href="mailto:' + esc(C.email) + '">' + MAIL + '<span>' + esc(C.email) + '</span></a></div>' +
      '<div class="ftr-col"><h3>Шоурүүм</h3><a class="ftr-line" href="' + esc(mapsUrl()) + '" target="_blank" rel="noopener">' + PIN + '<span>' + esc(C.address) + '</span></a>' +
      (SR.hours ? '<span class="ftr-line">' + CLOCK + '<span>' + esc(SR.hours) + '</span></span>' : '') + '</div>' +
      '</div><div class="ftr-bottom"><span>© ' + new Date().getFullYear() + ' ' + esc(C.company) + '</span><span>tegrimotors.mn</span></div></div>';
    document.body.appendChild(f);
  }
  /* Утгагүй мөр (жишээ нь "Хэмжээ ба жин") нь бүлгийн гарчиг болно */
  function specGroups(list) {
    var gs = [], g = null;
    list.forEach(function (x) {
      if (!x.value) { g = { name: x.label, rows: [] }; gs.push(g); return; }
      if (!g) { g = { name: '', rows: [] }; gs.push(g); }
      g.rows.push(x);
    });
    return gs.filter(function (x) { return x.rows.length; });
  }
  function mapsUrl() { var SR = C.showroom || {}; return SR.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(SR.mapsQuery || C.address); }
  function dlLabel(c) { return DL + '<span>Танилцуулга татах (PDF)</span>'; }
  function statusHtml(s) { return s ? '<span class="status' + (s === 'Бэлэн' ? ' ok' : '') + '">' + esc(s) + '</span>' : ''; }
  function priceText(c) { return c.price ? fmt(c.price) : 'Үнэ лавлах'; }
  /* Хуучин үнэ, хямдарсан дүн */
  function priceHtml(c) {
    if (!c.oldPrice) return priceText(c);
    return '<span class="was"><span class="sr">Үндсэн үнэ </span><s>' + fmt(c.oldPrice) + '</s></span><span class="now"><span class="sr">Хямдарсан үнэ </span>' + fmt(c.price) + '</span>';
  }
  function countdownHtml(c) {
    if (!c.oldPrice) return '';
    return '<div class="cd"><span class="cd-l">Шинэ жилийн хямдрал дуусахад</span><span class="cd-t" data-countdown role="timer" aria-live="off"></span></div>';
  }
  function tick() {
    var els = document.querySelectorAll('[data-countdown]');
    if (!els.length || !C.promo) return;
    var left = Date.parse(C.promo.until) - Date.now();
    if (left <= 0) { location.reload(); return; }
    var s = Math.floor(left / 1000), p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var parts = [[Math.floor(s / 86400), 'өдөр'], [p2(Math.floor(s % 86400 / 3600)), 'цаг'], [p2(Math.floor(s % 3600 / 60)), 'мин'], [p2(s % 60), 'сек']];
    var h = parts.map(function (x) { return '<span class="cd-b"><b>' + x[0] + '</b><small>' + x[1] + '</small></span>'; }).join('');
    els.forEach(function (e) { e.innerHTML = h; });
  }
  setInterval(tick, 1000);
  function carUrl(c) { return 'car.html?id=' + encodeURIComponent(c.id); }

  /* ---------- Холбоо барих форм ---------- */
  function contactForm(el, opts) {
    opts = opts || {};
    var models = (opts.cars || []).map(function (c) { return '<option' + (opts.car && opts.car.id === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('');
    el.innerHTML =
      '<div class="wrap contact-in"><div class="contact-txt"><h2 class="h2" id="contact-h">' + esc(opts.title || 'Мэдээлэл авах') + '</h2>' +
      '<p>Утасны дугаараа үлдээгээрэй. Манай зөвлөх ' + esc(C.callbackText) + ' холбогдож, үнэ, зээлийн нөхцөл, туршилтын жолоодлогын цагийг тохирно.</p></div>' +
      '<form class="form" novalidate>' +
      '<div class="field full"><label for="cf-phone">Утасны дугаар *</label><input id="cf-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="8888 8888" required><span class="err" hidden>8 оронтой утасны дугаар оруулна уу</span></div>' +
      '<div class="field"><label for="cf-name">Нэр</label><input id="cf-name" name="name" autocomplete="name" placeholder="Заавал биш"></div>' +
      '<div class="field"><label for="cf-model">Сонирхсон загвар</label><select id="cf-model" name="model">' + models + '<option>Шийдээгүй байна</option></select></div>' +
      '<div class="field full"><label for="cf-want">Юу сонирхож байна</label><select id="cf-want" name="intent"><option>Мэдээлэл авах</option><option>Туршилтын жолоодлого</option><option>Зээлийн нөхцөл</option><option>Танилцуулга авах</option><option>Бусад</option></select></div>' +
      '<button class="btn btn-cyan btn-block field full" type="submit">Илгээх</button></form></div>';
    var form = $('form', el);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var err = $('.err', form);
      if (!phoneOk(fd.get('phone'))) { err.hidden = false; $('#cf-phone').focus(); return; }
      err.hidden = true;
      var btn = $('button[type=submit]', form); btn.disabled = true; btn.textContent = 'Илгээж байна…';
      track('generate_lead', { lead_type: fd.get('intent'), car_model: fd.get('model') });
      pixel('Lead', { content_category: fd.get('intent'), content_name: fd.get('model') });
      sendLead({ type: fd.get('intent'), phone: fd.get('phone'), name: fd.get('name'), model: fd.get('model') }).then(function () {
        form.innerHTML = '<div class="done" role="status"><h3>Баярлалаа!</h3><p>Таны хүсэлтийг хүлээж авлаа. Манай зөвлөх ' + esc(C.callbackText) + ' холбогдоно.</p></div>';
      });
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-intent]');
      if (a) { var s = $('#cf-want'); if (s) s.value = a.getAttribute('data-intent'); }
    });
  }

  /* ---------- Хямдрал, шинэ машины мэдээ авах ---------- */
  function subscribeForm(el) {
    var S = C.subscribe;
    if (!el || !S) return;
    el.innerHTML = '<div class="wrap"><div class="sub-box"><div class="sub-txt"><h2 class="h2" id="sub-h">' + esc(S.title) + '</h2><p>' + esc(S.text) + '</p></div>' +
      '<form class="sub-form" novalidate>' +
      '<div class="field"><label for="sf-phone">Утасны дугаар *</label><input id="sf-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="8888 8888" required aria-describedby="sf-phone-err"><span class="err" id="sf-phone-err" hidden>8 оронтой утасны дугаар оруулна уу</span></div>' +
      '<div class="field"><label for="sf-email">Имэйл</label><input id="sf-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="Заавал биш" aria-describedby="sf-email-err"><span class="err" id="sf-email-err" hidden>Имэйл хаягаа шалгана уу</span></div>' +
      '<div class="field full"><label for="sf-model">Сонирхож буй загвар</label><select id="sf-model" name="model"><option value="">Бүх загвар</option>' + (S.models || []).map(function (m) { return '<option>' + esc(m) + '</option>'; }).join('') + '</select></div>' +
      '<div class="sub-trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>' +
      '<button class="btn btn-cyan btn-block field full" type="submit">Мэдээ авах</button>' +
      '<p class="sub-note field full">' + esc(S.note) + '</p></form></div></div>';
    var form = $('form', el);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form), mail = String(fd.get('email') || '').trim();
      var badPhone = !phoneOk(fd.get('phone')), badMail = !!mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);
      $('#sf-phone-err').hidden = !badPhone; $('#sf-email-err').hidden = !badMail;
      if (badPhone || badMail) { $(badPhone ? '#sf-phone' : '#sf-email').focus(); return; }
      var btn = $('button[type=submit]', form); btn.disabled = true; btn.textContent = 'Илгээж байна…';
      track('subscribe', { car_model: fd.get('model') || 'Бүх загвар', page_name: location.pathname.replace(/^\//, '') || 'index.html' });
      pixel('CompleteRegistration', { content_name: fd.get('model') || 'Бүх загвар' });
      sendLead({ type: 'Мэдээ, хямдрал авах', phone: fd.get('phone'), email: mail, model: fd.get('model'), website: fd.get('website'), message: 'Хямдрал, шинэ машины мэдээг мессежээр авахыг зөвшөөрсөн.' }).then(function () {
        form.innerHTML = '<div class="done field full" role="status"><h3>Бүртгэгдлээ, баярлалаа!</h3><p>Хямдрал зарлах, шинэ машин ирэх үед танд түрүүлж мэдэгдэнэ.</p></div>';
      });
    });
  }
  /* Машин, блогийн хуудсанд footer-ийн өмнө нэмнэ */
  function subscribeSection() {
    if (!C.subscribe) return;
    var s = document.createElement('section');
    s.className = 'subscribe'; s.id = 'subscribe'; s.setAttribute('aria-labelledby', 'sub-h');
    $('main').appendChild(s); subscribeForm(s);
  }

  /* ---------- Нүүр хуудас ---------- */
  function renderHome(data) {
    header(false);
    var cars = data.cars;
    var slides = cars.filter(function (c) { return c.featured; });
    if (!slides.length) slides = cars.slice(0, 5);
    var i = 0;
    var hero = $('#hero');
    function draw() {
      var c = slides[i];
      if (!c) { hero.innerHTML = '<div class="hero-noimg"></div>'; return; }
      var pic = c.heroDesktop || c.heroMobile
        ? '<picture>' + (c.heroMobile ? '<source media="(max-width:860px)" srcset="' + esc(c.heroMobile) + '">' : '') + '<img src="' + esc(c.heroDesktop || c.heroMobile) + '" alt="' + esc(c.name) + '" fetchpriority="high"></picture>'
        : '<div class="hero-noimg"></div>';
      hero.innerHTML = pic +
        '<div class="hero-in"><div class="hero-txt"><p class="kicker">' + esc(c.kicker || c.kind) + '</p><h1>' + esc(c.name) + '</h1>' +
        (c.sub ? '<p class="hero-sub">' + esc(c.sub) + '</p>' : '') +
        (c.price ? '<p class="hero-price">' + priceHtml(c) + '</p>' + countdownHtml(c) : '') +
        '<div class="hero-cta">' + (c.brochure ? '<a class="btn btn-cyan" href="' + esc(c.brochure) + '" target="_blank" rel="noopener" data-track="brochure" data-car="' + esc(c.id) + '" data-place="Нүүр баннер">' + dlLabel(c) + '</a>' : '<a class="btn btn-cyan" href="#contact" data-intent="Танилцуулга авах">' + dlLabel(c) + '</a>') +
        '<a class="link-arrow" href="' + carUrl(c) + '">Дэлгэрэнгүй үзэх ' + ARROW + '</a></div></div>' +
        (slides.length > 1 ? '<div class="hero-nav"><div class="tabs" role="tablist" aria-label="Загвар сонгох">' +
          slides.map(function (s, k) { return '<button class="tab" role="tab" type="button" aria-selected="' + (k === i) + '" data-k="' + k + '">' + esc(s.name.replace(/^BYD\s+/, '')) + '</button>'; }).join('') +
          '</div><div class="arrows"><button class="arrow" type="button" data-d="-1" aria-label="Өмнөх загвар">' + PREV + '</button><button class="arrow" type="button" data-d="1" aria-label="Дараагийн загвар">' + NEXT + '</button></div></div>' : '') +
        '</div>';
      tick();
    }
    hero.addEventListener('click', function (e) {
      var t = e.target.closest('[data-k],[data-d]'); if (!t) return;
      i = t.hasAttribute('data-k') ? +t.getAttribute('data-k') : (i + +t.getAttribute('data-d') + slides.length) % slides.length;
      draw();
    });
    draw();

    // Машинууд
    var tags = ['Бүгд'].concat(cars.map(function (c) { return c.tag; }).filter(function (t, k, a) { return t && a.indexOf(t) === k; }));
    var filter = 'Бүгд';
    var sec = $('#cars');
    sec.innerHTML = '<div class="wrap"><div class="cars-head"><h2 class="h2">Машинууд</h2><div class="filters"><div class="filters" role="group" aria-label="Төрлөөр шүүх">' +
      tags.map(function (t) { return '<button class="chip" type="button" aria-pressed="' + (t === filter) + '" data-tag="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') +
      '</div><div class="arrows"><button class="arrow dark" type="button" data-s="-1" aria-label="Өмнөх машинууд">' + PREV + '</button><button class="arrow dark fill" type="button" data-s="1" aria-label="Дараагийн машинууд">' + NEXT + '</button></div></div></div>' +
      '<div class="track" tabindex="0" aria-label="Машинуудын жагсаалт"></div><p class="swipe-hint">← Хажуу тийш гүйлгэж бүх машиныг үзнэ үү →</p></div>';
    var track = $('.track', sec);
    function drawCars() {
      track.innerHTML = cars.filter(function (c) { return filter === 'Бүгд' || c.tag === filter; }).map(function (c) {
        return '<article class="card"><a class="card-link" href="' + carUrl(c) + '" tabindex="-1" aria-hidden="true">' + (c.cardImg || c.heroDesktop ? '<img class="card-img" loading="lazy" src="' + esc(c.cardImg || c.heroDesktop) + '" alt="">' : '<div class="card-ph">Зураг удахгүй</div>') + '</a>' +
          '<div class="card-body"><span class="card-kind">' + esc(c.kind) + '</span><h3><a href="' + carUrl(c) + '">' + esc(c.name) + '</a></h3>' +
          '<div class="price-row"><p class="price">' + priceHtml(c) + '</p>' + statusHtml(c.status) + '</div>' + (c.oldPrice ? '<p class="promo-tag">−' + fmt(c.oldPrice - c.price) + ' · ' + esc(C.promo.untilText) + '</p>' : '') +
          '<a class="btn btn-dark btn-block" href="' + carUrl(c) + '">Дэлгэрэнгүй</a></div></article>';
      }).join('');
    }
    sec.addEventListener('click', function (e) {
      var t = e.target.closest('[data-tag],[data-s]'); if (!t) return;
      if (t.hasAttribute('data-tag')) {
        filter = t.getAttribute('data-tag');
        sec.querySelectorAll('[data-tag]').forEach(function (b) { b.setAttribute('aria-pressed', b === t); });
        drawCars();
      } else track.scrollBy({ left: +t.getAttribute('data-s') * 320, behavior: 'smooth' });
    });
    drawCars();

    // Шоурүүм
    var SR = C.showroom || {}, sr = $('#showroom');
    if (sr) sr.innerHTML = '<div class="wrap"><div class="sr-box"><div class="sr-img">' +
      (SR.image ? '<img src="' + esc(SR.image) + '" alt="' + esc(SR.title || 'Tegri Motors шоурүүм') + '" loading="lazy">' : '<div class="sr-ph">' + PIN + '<span>Шоурүүмийн зураг</span></div>') + '</div>' +
      '<div class="sr-txt"><span class="eyebrow">Шоурүүм</span><h2 class="h2" id="showroom-h">' + esc(SR.title || 'Шоурүүмд зочлоорой') + '</h2>' +
      '<p>' + esc(SR.text || 'Машинуудыг биеэр үзэж, туршилтын жолоодлого хийх боломжтой.') + '</p>' +
      '<ul class="sr-meta"><li>' + PIN + '<span>' + esc(C.address) + '</span></li>' + (SR.hours ? '<li>' + CLOCK + '<span>' + esc(SR.hours) + '</span></li>' : '') + '</ul>' +
      '<a class="btn btn-dark" href="' + esc(mapsUrl()) + '" target="_blank" rel="noopener">' + PIN + '<span>Байршил харах</span></a></div></div></div>';

    subscribeForm($('#subscribe'));
    contactForm($('#contact'), { cars: cars, title: 'Үнийн санал, мэдээлэл авах' });
    blogSection($('#blog'), data.posts);
    footer();
  }

  /* ---------- Тэгри блог ---------- */
  function postUrl(p) { return 'post.html?id=' + encodeURIComponent(p.id); }
  function excerpt(t, n) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t; }
  function postCard(p) {
    return '<article class="card post-card"><a class="card-link" href="' + postUrl(p) + '" tabindex="-1" aria-hidden="true">' +
      (p.cover ? '<img class="card-img" loading="lazy" src="' + esc(p.cover) + '" alt="">' : '<div class="card-ph">Тэгри блог</div>') + '</a>' +
      '<div class="card-body">' + (p.date ? '<time class="card-kind" datetime="' + esc(p.date) + '">' + esc(p.date) + '</time>' : '') +
      '<h3><a href="' + postUrl(p) + '">' + esc(p.title) + '</a></h3><p class="post-ex">' + esc(excerpt(plainText(p.body), 120)) + '</p>' +
      '<a class="link-more" href="' + postUrl(p) + '">Унших ' + ARROW + '</a></div></article>';
  }
  function blogSection(el, posts) {
    if (!el) return;
    posts = posts || [];
    if (!posts.length) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = '<div class="wrap"><div class="cars-head"><h2 class="h2" id="blog-h">Тэгри блог</h2>' +
      (posts.length > 3 ? '<div class="arrows"><button class="arrow dark" type="button" data-s="-1" aria-label="Өмнөх мэдээ">' + PREV + '</button><button class="arrow dark fill" type="button" data-s="1" aria-label="Дараагийн мэдээ">' + NEXT + '</button></div>' : '') +
      '</div><div class="track" tabindex="0" aria-label="Мэдээний жагсаалт">' + posts.slice(0, 9).map(postCard).join('') + '</div></div>';
    var track = $('.track', el);
    el.addEventListener('click', function (e) { var t = e.target.closest('[data-s]'), card = $('.post-card', track); if (t && card) track.scrollBy({ left: +t.getAttribute('data-s') * (card.offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0)), behavior: 'smooth' }); });
  }
  /* Хоосон мөрөөр догол мөр, энгийн мөр шилжилтээр <br> */
  /* Нийтлэлийн энгийн тэмдэглэгээ:
     ## Гарчиг, ### Дэд гарчиг, "- " эсвэл "• " жагсаалт, | хүснэгт |, **тод**, хоосон мөр = шинэ догол мөр */
  function inlineHtml(t) {
    return esc(t)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  }
  function bodyHtml(t) {
    var lines = String(t || '').replace(/\r/g, '').split('\n'), out = [], para = [], list = [], table = [];
    function cells(l) { return l.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); }); }
    function flush() {
      if (para.length) { out.push('<p>' + para.map(inlineHtml).join('<br>') + '</p>'); para = []; }
      if (list.length) { out.push('<ul>' + list.map(function (i) { return '<li>' + inlineHtml(i) + '</li>'; }).join('') + '</ul>'); list = []; }
      if (table.length) {
        var rows = table.filter(function (r) { return !/^\|?[\s:|-]+\|?$/.test(r.trim()) || r.indexOf('-') < 0; }).map(cells);
        var head = rows.shift() || [];
        out.push('<div class="post-table"><table><thead><tr>' + head.map(function (c) { return '<th>' + inlineHtml(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + inlineHtml(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>');
        table = [];
      }
    }
    lines.forEach(function (raw) {
      var l = raw.trim(), m;
      if (!l) { flush(); return; }
      if ((m = l.match(/^(#{2,3})\s+(.+)$/))) { flush(); out.push(m[1].length === 2 ? '<h2>' + inlineHtml(m[2]) + '</h2>' : '<h3>' + inlineHtml(m[2]) + '</h3>'); return; }
      if (l.charAt(0) === '|') { if (para.length || list.length) { var tb = table; table = []; flush(); table = tb; } table.push(l); return; }
      if ((m = l.match(/^(?:[-*•])\s+(.+)$/))) { if (para.length || table.length) { var ls = list; list = []; flush(); list = ls; } list.push(m[1]); return; }
      if (list.length || table.length) flush();
      para.push(l);
    });
    flush();
    return out.join('');
  }
  function plainText(t) {
    return String(t || '').split('\n').filter(function (l) { return !/^\s*\|?[\s:|-]+\|?\s*$/.test(l) || l.indexOf('-') < 0; })
      .map(function (l) { return l.replace(/^\s*#{2,3}\s+/, '').replace(/^\s*[-*•]\s+/, '').replace(/\|/g, ' ').replace(/\*\*/g, ''); }).join(' ');
  }
  function renderPost(data) {
    header(true);
    var id = new URLSearchParams(location.search).get('id');
    var posts = data.posts || [];
    var p = posts.filter(function (x) { return x.id === id; })[0];
    var main = $('#main');
    if (!p) {
      track('page_view', { page_title: 'Мэдээ олдсонгүй', page_location: location.href });
      main.innerHTML = '<div class="wrap" style="padding:80px 24px"><h1 class="h2">Мэдээ олдсонгүй</h1><p><a href="index.html#blog">Тэгри блог руу буцах</a></p></div>';
      footer(); return;
    }
    document.title = p.title + ' — Тэгри блог';
    track('page_view', { page_title: document.title, page_location: location.href });
    track('blog_view', { post_id: p.id, post_title: p.title });
    var md = document.querySelector('meta[name=description]');
    if (md) md.setAttribute('content', excerpt(plainText(p.body), 155));
    var gal = (p.gallery || []).filter(function (g) { return g && g.url; });
    var others = posts.filter(function (x) { return x.id !== p.id; }).slice(0, 3);
    main.innerHTML = '<article class="post"><div class="wrap post-in">' +
      '<a class="post-back" href="index.html#blog">' + PREV + '<span>Тэгри блог</span></a>' +
      (p.date ? '<time class="eyebrow" datetime="' + esc(p.date) + '">' + esc(p.date) + '</time>' : '') +
      '<h1 class="post-title">' + esc(p.title) + '</h1>' +
      (p.cover ? '<img class="post-cover" src="' + esc(p.cover) + '" alt="">' : '') +
      '<div class="post-body">' + bodyHtml(p.body) + '</div>' +
      (gal.length ? '<div class="post-gal">' + gal.map(function (g) { return '<a href="' + esc(g.url) + '" target="_blank" rel="noopener"><img loading="lazy" src="' + esc(g.url) + '" alt="' + esc(g.label || '') + '"></a>'; }).join('') + '</div>' : '') +
      '</div></article>' +
      (others.length ? '<section class="blog post-more" aria-labelledby="more-h"><div class="wrap"><div class="cars-head"><h2 class="h2" id="more-h">Бусад мэдээ</h2></div><div class="track">' + others.map(postCard).join('') + '</div></div></section>' : '') +
      '<section class="contact" id="contact" aria-labelledby="contact-h"></section>';
    contactForm($('#contact'), { cars: data.cars, title: 'Мэдээлэл авах' });
    subscribeSection();
    footer();
  }

  function pay(price, down, term, rate) {
    var P = price * (1 - down / 100), r = rate / 100;
    return P * r / (1 - Math.pow(1 + r, -term));
  }

  /* Хүүгийн нөхцөл: орлогын төрөл, машины төрөл (EV/PHEV), хугацаанаас хамаарна */
  var INCOMES = ['Цалин', 'Бизнес'];
  function rateFor(b, car, inc, term) {
    var rules = b.rules || [];
    if (!rules.length) return { min: b.rate, max: b.rate };
    var power = car.power === 'EV' ? 'EV' : 'PHEV', best = null;
    rules.forEach(function (r) {
      if ((r.inc === 'Бүгд' || r.inc === inc) && (r.car === 'Бүгд' || r.car === power) && r.max >= term && (!best || r.max < best.max)) best = r;
    });
    return best ? { min: best.rate, max: best.rateMax > best.rate ? best.rateMax : best.rate } : null;
  }
  function termsFor(b, car, inc) { return b.terms.filter(function (t) { return rateFor(b, car, inc, t); }); }
  function bankFits(b, car) { return INCOMES.some(function (i) { return termsFor(b, car, i).length; }); }
  /* Хамгийн бага сарын төлбөрийн жишээ: хамгийн бага урьдчилгаа биш, 20%-иас эхэлнэ (боломжтой бол) */
  function bestOffer(car, banks) {
    var best = null;
    banks.forEach(function (b) {
      if (!bankFits(b, car)) return;
      var d = b.downs.indexOf(20) >= 0 ? 20 : b.downs[0];
      INCOMES.forEach(function (inc) {
        var ts = termsFor(b, car, inc); if (!ts.length) return;
        var t = ts[ts.length - 1], r = rateFor(b, car, inc, t), m = pay(car.price, d, t, r.min);
        if (!best || m < best.m) best = { m: m, b: b, d: d, t: t, r: r, inc: inc };
      });
    });
    return best;
  }
  function pct(r) { return r.max > r.min ? r.min + '–' + r.max + '%' : r.min + '%'; }

  /* ---------- Машины дэлгэрэнгүй ---------- */
  function renderCar(data) {
    header(true);
    var id = new URLSearchParams(location.search).get('id');
    var car = data.cars.filter(function (c) { return c.id === id; })[0] || data.cars[0];
    var main = $('#main');
    if (!car) { track('page_view', { page_title: 'Машин олдсонгүй', page_location: location.href }); main.innerHTML = '<div class="wrap" style="padding:80px 24px"><h1>Машин олдсонгүй</h1><p><a href="index.html">Нүүр хуудас руу буцах</a></p></div>'; footer(); return; }
    document.title = car.name + ' — Tegri Motors';
    pixel('ViewContent', { content_type: 'product', content_ids: [car.id], content_name: car.name, value: car.price || 0, currency: 'MNT' });
    track('page_view', { page_title: document.title, page_location: location.href });
    var md = document.querySelector('meta[name=description]');
    if (md) md.setAttribute('content', car.name + (car.price ? ', ' + fmt(car.price) : '') + '. ' + (car.sub || car.kind || '') + ' — Tegri Motors, Улаанбаатар.');
    var gallery = (car.gallery || []).filter(function (g) { return g && g.url; });
    if (!gallery.length && (car.heroDesktop || car.cardImg)) gallery = [{ label: 'Гадна', url: car.heroDesktop || car.cardImg }];
    var gi = 0;
    var banks = data.banks.filter(function (b) { return bankFits(b, car); });
    var offer = car.price ? bestOffer(car, banks) : null;
    var teaser = offer ? '<span class="teaser-line">Зээлээр сард ≈ ' + fmt(offer.m) + '-өөс</span>' : '';

    main.innerHTML =
      '<section class="top"><div class="wrap"><nav class="crumbs" aria-label="Хуудасны зам"><a href="index.html#cars">Машинууд</a> / ' + esc(car.name) + '</nav>' +
      '<div class="top-in"><div class="gal"><div id="gal-main"></div>' + (gallery.length > 1 ? '<div class="thumbs" role="group" aria-label="Зургийн цомог"></div>' : '') + '</div>' +
      '<aside class="aside"><span class="kicker">' + esc(car.kicker || car.kind) + '</span><h1>' + esc(car.name) + '</h1>' +
      '<div><div class="small">Үнэ, НӨАТ орсон</div><div class="big">' + priceHtml(car) + '</div>' + countdownHtml(car) + teaser + '</div>' + statusHtml(car.status) +
      '<a class="btn btn-cyan btn-block" href="#contact" data-intent="Туршилтын жолоодлого">Туршилтын жолоодлого товлох</a>' +
      (car.brochure ? '<a class="dl-btn" href="' + esc(car.brochure) + '" target="_blank" rel="noopener" data-track="brochure" data-car="' + esc(car.id) + '" data-place="Машины хуудас">' + dlLabel(car) + '</a>' : '<a class="dl-btn" href="#contact" data-intent="Танилцуулга авах">' + dlLabel(car) + '</a>') +
      '<ul><li>✓ ' + esc(C.gifts[0]) + '</li><li>✓ Бэлгийн багц машин бүрт</li><li>✓ Банк, ББСБ-ын зээл</li></ul></aside></div></div></section>' +
      ((car.keySpecs || []).length ? '<section class="keyspecs" aria-label="Гол үзүүлэлтүүд"><div class="keyspecs-in wrap">' + car.keySpecs.map(function (k) { return '<div><div class="ks-v">' + esc(k.value) + ' <small>' + esc(k.unit || '') + '</small></div><div class="ks-l">' + esc(k.label) + '</div></div>'; }).join('') + '</div></section>' : '') +
      (car.price && banks.length ? '<section class="calc" id="calc" aria-labelledby="calc-h"><div class="wrap"><h2 class="h2" id="calc-h">Зээлийн тооцоолуур</h2><p class="lead">Гэрээт банк, ББСБ-аа сонгоод урьдчилгаа, хугацаагаа тохируулна уу.</p><div class="banks" role="tablist" aria-label="Гэрээт байгууллагууд"></div><div class="calc-grid" id="calc-body"></div></div></section>' : '') +
      '<section class="gifts" aria-labelledby="gifts-h"><div class="wrap"><h2 class="h2" id="gifts-h" style="color:#fff">Машин бүрт багтана</h2><p>Нэмэлт төлбөргүй, машинтай хамт.</p><div class="gift-grid">' + C.gifts.map(function (g) { return '<div class="gift">' + CHECK + '<span>' + esc(g) + '</span></div>'; }).join('') + '</div></div></section>' +
      ((car.specs || []).length ? '<section class="specs" aria-labelledby="specs-h"><div class="wrap"><h2 class="h2" id="specs-h">Техникийн үзүүлэлт</h2><div class="spec-groups">' + specGroups(car.specs).map(function (g) {
        return '<div class="spec-group">' + (g.name ? '<h3>' + esc(g.name) + '</h3>' : '') + '<table><tbody>' + g.rows.map(function (s) { return '<tr><th scope="row">' + esc(s.label) + '</th><td>' + esc(s.value) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      }).join('') + '</div></div></section>' : '') +
      '<section class="contact" id="contact" aria-labelledby="contact-h"></section>';

    function drawGal() {
      var g = gallery[gi];
      $('#gal-main').innerHTML = g ? '<img class="gal-main" src="' + esc(g.url) + '" alt="' + esc(car.name + ' — ' + (g.label || '')) + '">' : '<div class="gal-ph">Зураг удахгүй</div>';
      var th = $('.thumbs');
      if (th) th.innerHTML = gallery.map(function (x, k) { return '<button class="thumb" type="button" aria-pressed="' + (k === gi) + '" data-g="' + k + '"><img src="' + esc(x.url) + '" alt="" loading="lazy"><span>' + esc(x.label || '') + '</span></button>'; }).join('');
    }
    main.addEventListener('click', function (e) { var t = e.target.closest('[data-g]'); if (t) { gi = +t.getAttribute('data-g'); drawGal(); } });
    drawGal();

    tick();
    if (car.price && banks.length) calculator(car, banks);
    contactForm($('#contact'), { cars: data.cars, car: car, title: car.name + ' — мэдээлэл авах' });
    subscribeSection();
    footer();
  }

  function calculator(car, banks) {
    var st = { b: 0, d: null, t: null, inc: 'Цалин', loan: 'idle' };
    var tabs = $('.banks'), body = $('#calc-body');
    var bar = document.createElement('a');
    bar.className = 'calc-bar'; bar.href = '#calc-result'; bar.setAttribute('aria-hidden', 'true'); bar.tabIndex = -1;
    document.body.appendChild(bar);
    var inCalc = false, resVisible = false;
    function showBar() { bar.classList.toggle('show', inCalc && !resVisible); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { inCalc = es[0].isIntersecting; showBar(); }, { rootMargin: '-120px 0px -60% 0px' }).observe($('#calc'));
    }
    function drawTabs() {
      tabs.innerHTML = banks.map(function (b, k) {
        return '<button class="bank" type="button" role="tab" aria-selected="' + (k === st.b) + '" data-b="' + k + '"><span class="bank-mark" aria-hidden="true">' + (b.logo ? '<img src="' + esc(b.logo) + '" alt="">' : esc(b.mark || b.name.charAt(0))) + '</span><span class="bank-name">' + esc(b.name) + '</span></button>';
      }).join('');
    }
    function draw() {
      var b = banks[st.b];
      var terms = termsFor(b, car, st.inc);
      var d = b.downs.indexOf(st.d) >= 0 ? st.d : b.downs[0];
      var t = terms.indexOf(st.t) >= 0 ? st.t : terms[terms.length - 1];
      var r = terms.length ? rateFor(b, car, st.inc, t) : null;
      var m = r ? pay(car.price, d, t, r.min) : 0, mMax = r ? pay(car.price, d, t, r.max) : 0;
      var money = r ? (mMax > m + 1 ? fmt(m) + ' – ' + fmt(mMax) : fmt(m)) : '—';
      var allRates = [];
      INCOMES.forEach(function (i) { termsFor(b, car, i).forEach(function (x) { var q = rateFor(b, car, i, x); allRates.push(q.min, q.max); }); });
      var rateText = allRates.length ? pct({ min: Math.min.apply(null, allRates), max: Math.max.apply(null, allRates) }) : '—';
      var other = st.inc === 'Цалин' ? 'Бизнес' : 'Цалин';
      var loanPart;
      if (!r) loanPart = '<p class="fine" style="margin:0">' + esc(b.name) + ' ' + (st.inc === 'Цалин' ? 'цалингийн' : 'бизнесийн') + ' орлоготой хүнд энэ машинд зээл олгодоггүй.</p>' +
        (termsFor(b, car, other).length ? '<button class="btn btn-cyan btn-block" type="button" data-inc="' + other + '">' + (other === 'Бизнес' ? 'Бизнесийн' : 'Цалингийн') + ' орлогоор тооцох</button>' : '');
      else if (st.loan === 'open') {
        loanPart = '<form class="loanform" id="loanform" novalidate><strong>Зээлийн хүсэлт</strong><span style="font-size:13px;color:var(--text2)">' + esc(car.name + ' · ' + b.name + ' · ' + (st.inc === 'Цалин' ? 'цалингийн' : 'бизнесийн') + ' орлого · ' + d + '% урьдчилгаа · ' + t + ' сар · сард ' + money) + '</span>' +
          '<label class="legend" for="lf-phone">Утасны дугаар *</label><input id="lf-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="8888 8888"><span class="err" hidden>8 оронтой дугаар оруулна уу</span>' +
          '<label class="legend" for="lf-name">Нэр</label><input id="lf-name" autocomplete="name" placeholder="Заавал биш">' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn btn-ghost" type="button" data-loan="cancel">Болих</button><button class="btn btn-cyan" type="submit">Илгээх</button></div></form>';
      } else if (st.loan === 'sent') {
        loanPart = '<div class="done" role="status"><h3>Хүсэлтийг хүлээж авлаа</h3><p>Манай зээлийн зөвлөх ' + esc(C.callbackText) + ' залгаж, ' + esc(b.name) + '-нд бүрдүүлэх материалын жагсаалтыг илгээнэ.</p></div>';
      } else loanPart = '<button class="btn btn-cyan btn-block" type="button" data-loan="open">Энэ нөхцлөөр зээл хүсэх</button>';
      body.innerHTML =
        '<div class="panel p-cond"><h3>' + esc(b.name) + ' — нөхцөл</h3><dl class="kv"><dt>Зээлийн төрөл</dt><dd>' + esc(b.type || '—') + '</dd><dt>Сарын хүү</dt><dd>' + rateText + '</dd><dt>Урьдчилгаа</dt><dd>' + Math.min.apply(null, b.downs) + '% – ' + Math.max.apply(null, b.downs) + '%</dd></dl>' +
        ((b.notes || []).length ? '<ul class="notes">' + b.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
        '<div class="panel p-opts"><strong id="il">Таны орлого</strong><div class="opts" role="group" aria-labelledby="il">' +
        INCOMES.map(function (x) { return '<button class="opt" type="button" aria-pressed="' + (x === st.inc) + '" data-inc="' + x + '">' + (x === 'Цалин' ? 'Цалингийн' : 'Бизнесийн') + '</button>'; }).join('') + '</div>' +
        '<div style="display:flex;justify-content:space-between;gap:12px"><strong id="dl">Урьдчилгаа</strong><strong>' + fmt(car.price * d / 100) + '</strong></div><div class="opts" role="group" aria-labelledby="dl">' +
        b.downs.map(function (x) { return '<button class="opt" type="button" aria-pressed="' + (x === d) + '" data-d="' + x + '">' + x + '%</button>'; }).join('') + '</div>' +
        (terms.length ? '<strong id="tl">Хугацаа</strong><div class="opts" role="group" aria-labelledby="tl">' +
        terms.map(function (x) { return '<button class="opt" type="button" aria-pressed="' + (x === t) + '" data-t="' + x + '">' + x + ' сар</button>'; }).join('') + '</div>' : '') +
        '<p class="fine">Нөхцөл нь жишээ. Эцсийн хүү, урьдчилгааг банк таны орлого, зээлийн түүхээр тогтооно.</p></div>' +
        '<div class="result" id="calc-result"><span style="font-size:14px;color:#0e5b70">Сарын төлбөр · ' + esc(b.name) + (r ? ' · ' + pct(r) : '') + '</span><span class="monthly' + (mMax > m + 1 ? ' range' : '') + '" aria-live="polite">' + money + '</span>' +
        (mMax > m + 1 ? '<span class="fine" style="margin:0">Хүү таны зээлийн оноогоор ' + pct(r) + ' хооронд тогтоно.</span>' : '') +
        '<dl class="kv"><dt>Машины үнэ</dt><dd>' + fmt(car.price) + '</dd><dt>Урьдчилгаа</dt><dd>' + fmt(car.price * d / 100) + '</dd><dt>Зээлийн дүн</dt><dd>' + fmt(car.price * (1 - d / 100)) + '</dd></dl>' + loanPart + '</div>';
      bar.innerHTML = '<span class="cb-l">' + esc(b.name) + (r ? ' · ' + t + ' сар' : '') + '<small>Сарын төлбөр</small></span><span class="cb-v">' + money + '</span>';
      if ('IntersectionObserver' in window) {
        if (draw.ro) draw.ro.disconnect();
        draw.ro = new IntersectionObserver(function (es) { resVisible = es[0].isIntersecting; showBar(); }, { threshold: 0.35 });
        draw.ro.observe($('#calc-result'));
      }
      var lf = $('#loanform');
      if (lf) lf.addEventListener('submit', function (e) {
        e.preventDefault();
        var p = $('#lf-phone').value;
        if (!phoneOk(p)) { $('.err', lf).hidden = false; $('#lf-phone').focus(); return; }
        pixel('Lead', { content_category: 'Зээлийн хүсэлт', content_name: car.name });
        sendLead({ type: 'Зээлийн хүсэлт', phone: p, name: $('#lf-name').value, model: car.name, payment: 'Зээл', bank: b.name + ' (' + (st.inc === 'Цалин' ? 'цалингийн' : 'бизнесийн') + ' орлого)', down: d + '%', term: t + ' сар', monthly: money })
          .then(function () { st.loan = 'sent'; draw(); });
      });
    }
    tabs.addEventListener('click', function (e) { var x = e.target.closest('[data-b]'); if (x) { st.b = +x.getAttribute('data-b'); if (st.loan === 'sent') st.loan = 'idle'; drawTabs(); draw(); } });
    body.addEventListener('click', function (e) {
      var x = e.target.closest('[data-d],[data-t],[data-loan],[data-inc]'); if (!x) return;
      if (x.hasAttribute('data-inc')) { st.inc = x.getAttribute('data-inc'); if (st.loan === 'sent') st.loan = 'idle'; }
      if (x.hasAttribute('data-d')) st.d = +x.getAttribute('data-d');
      if (x.hasAttribute('data-t')) st.t = +x.getAttribute('data-t');
      if (x.hasAttribute('data-loan')) st.loan = x.getAttribute('data-loan') === 'open' ? 'open' : 'idle';
      draw();
      if (st.loan === 'open' && x.getAttribute('data-loan') === 'open') { var i = $('#lf-phone'); if (i) i.focus(); }
    });
    drawTabs(); draw();
  }

  window.TegriSite = { start: function (page) { loadData(page === 'post').then(function (d) { (page === 'car' ? renderCar : page === 'post' ? renderPost : renderHome)(d); }); } };
})();
