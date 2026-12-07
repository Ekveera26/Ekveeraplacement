/* EkVeera — होम पेज का "Live Board" (v55)
   • 💼 खाली पद  : Trade के हिसाब से कितने पद खाली, कितनी Company, कौन-सी जगह — Company का सिर्फ़ ID दिखता है।
   • 👥 Candidate : Trade के हिसाब से कितने Candidate उपलब्ध — सिर्फ़ Candidate ID दिखता है।
   • 📩 मेरी Requests : Candidate को Company की भेजी Request दिखती है — Accept करते ही Apply हो जाता है।
   Privacy: Company का नाम / पता / Mobile / Email और Candidate का नाम / Mobile / Email / Resume यहाँ कभी नहीं आते।
   backend: EkVeera_Board.gs  (openingsboard, candidateboard, companyvacancies, invitecandidate, myrequests, respondrequest) */
(function () {
  'use strict';
  var root = document.getElementById('ekvBoard');
  if (!root) return;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function T(s) { return typeof __t === 'function' ? __t(s) : s; }
  function post(params) { return vcSecurePost(params); }
  function el(id) { return document.getElementById(id); }

  var ICON = { 'Customer Support / Call Center': '📞', 'Sales / Marketing': '📈', 'Computer Operator / Data Entry': '💻', 'Accounts / Finance': '🧾', 'Admin / HR / Office': '🗂️',
    'Technician / ITI': '🛠️', 'Driver / Delivery': '🚚', 'Security / Guard': '🛡️', 'Helper / Labour': '🧰', 'Teaching / Training': '🎓', 'Other': '🔖' };
  var CACHE_KEY = 'ekveera_board_cache_v1', ME_KEY = 'ekveera_apply_me';
  var state = { tab: 'jobs', place: '', jobs: null, cands: null, open: {}, loading: false, err: '' };

  /* ---------- Cache (पिछली बार का बोर्ड तुरंत दिखे) ---------- */
  try { var cc = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); if (cc) { state.jobs = (cc.jobs && Array.isArray(cc.jobs.trades)) ? cc.jobs : null; state.cands = (cc.cands && Array.isArray(cc.cands.trades)) ? cc.cands : null; } } catch (e) {}
  function saveCache() { try { localStorage.setItem(CACHE_KEY, JSON.stringify({ jobs: state.jobs, cands: state.cands })); } catch (e) {} }
  var SES_KEY = 'ekveera_board_me';   // 🔒 Audit/DPDP: Mobile सिर्फ़ इसी Tab की Session में रहता है (Tab बंद होते ही मिट जाता है), हमेशा के लिए Browser में नहीं
  function me() {
    try { var a = JSON.parse(sessionStorage.getItem(SES_KEY) || 'null'); if (a && a.id) return a; } catch (e) {}
    try { return JSON.parse(localStorage.getItem(ME_KEY) || '{}') || {}; } catch (e) { return {}; }   // पुराने Apply बटन की याद सिर्फ़ पढ़ते हैं
  }
  function saveMe(id, mob) { try { sessionStorage.setItem(SES_KEY, JSON.stringify({ id: id, mob: mob })); } catch (e) {} }

  /* ---------- Data लाना ---------- */
  async function load(which) {
    state.loading = true; state.err = ''; paint();
    try {
      if (which === 'jobs' || which === 'all') { var a = await post({ action: 'openingsboard' }); if (a && a.status === 'ok' && Array.isArray(a.trades)) state.jobs = a; else state.err = (a && a.message) || ''; }
      if (which === 'cands' || which === 'all') { var b = await post({ action: 'candidateboard' }); if (b && b.status === 'ok' && Array.isArray(b.trades)) state.cands = b; else if (!state.err) state.err = (b && b.message) || ''; }
      saveCache();
    } catch (e) { state.err = T('Internet चेक करके दोबारा कोशिश करें।'); }
    state.loading = false; paint();
  }

  /* ---------- जगह का Filter ---------- */
  function placeMatch(p) { var q = state.place.trim().toLowerCase(); return !q || String(p || '').toLowerCase().indexOf(q) > -1; }
  function tradeView(t) {                                 // Filter के बाद इस Trade की गिनती / जगहें / Rows
    var q = state.place.trim();
    if (!q) return { count: t.count, places: t.places, items: t.items, companies: t.companies };
    var places = (t.places || []).filter(function (p) { return placeMatch(p.place); });
    var count = places.reduce(function (s, p) { return s + p.count; }, 0);
    var items = (t.items || []).filter(function (i) { return placeMatch(i.city); });
    var comps = {}; items.forEach(function (i) { if (i.companyId) comps[i.companyId] = 1; });
    return { count: count, places: places, items: items, companies: Object.keys(comps).length };
  }
  function placesText(places) {
    if (!places || !places.length) return '';
    var shown = places.slice(0, 4).map(function (p) { return esc(p.place) + ' <b>' + p.count + '</b>'; }).join(' · ');
    return '📍 ' + shown + (places.length > 4 ? ' · +' + (places.length - 4) + ' ' + esc(T('और जगह')) : '');
  }

  /* ---------- Screen बनाना ---------- */
  function tabsHtml() {
    function b(k, label) { return '<button type="button" role="tab" id="bdTab_' + k + '" aria-selected="' + (state.tab === k) + '" aria-controls="bdPanel" class="bd-tab' + (state.tab === k ? ' is-on' : '') + '" data-act="tab" data-k="' + k + '">' + esc(label) + '</button>'; }
    return '<div class="bd-tabs" role="tablist">' + b('jobs', T('💼 खाली पद (Jobs)')) + b('cands', T('👥 उपलब्ध Candidate')) + b('req', T('📩 मेरी Requests')) + '</div>';
  }
  function toolbarHtml() {
    return '<div class="bd-tool"><input id="bdPlace" type="search" class="bd-in" maxlength="40" value="' + esc(state.place) + '" placeholder="' + esc(T('📍 जगह से खोजें (जैसे Satna)')) + '" aria-label="' + esc(T('जगह से खोजें')) + '">' +
      '<button type="button" class="bd-ref" data-act="refresh" title="' + esc(T('ताज़ा करें')) + '">🔄 ' + esc(T('ताज़ा करें')) + '</button></div>';
  }

  function jobsHtml() {
    var d = state.jobs;
    if (!d) return '<p class="bd-empty">' + esc(state.loading ? T('लोड हो रहा है…') : (state.err || T('अभी जानकारी नहीं आ पाई — "ताज़ा करें" दबाएँ।'))) + '</p>';
    var views = d.trades.map(function (t, ti) { return { t: t, ti: ti, v: tradeView(t) }; }).filter(function (x) { return x.v.count > 0; });
    var sumCount = views.reduce(function (s, x) { return s + x.v.count; }, 0), comps = {};
    views.forEach(function (x) { (x.v.items || []).forEach(function (i) { comps[i.companyId] = 1; }); });
    var sumComp = state.place.trim() ? Object.keys(comps).length : d.totalCompanies;
    var h = '<div class="bd-sum"><span>💼 ' + esc(T('कुल खाली पद')) + ': <b>' + sumCount + '</b></span><span>🏢 ' + esc(T('Company')) + ': <b>' + sumComp + '</b></span><span class="bd-asof">' + esc(T('अपडेट')) + ': ' + esc(d.asOf || '') + '</span></div>';
    if (!views.length) return h + '<p class="bd-empty">' + esc(state.place.trim() ? T('इस जगह पर अभी कोई खाली पद नहीं है।') : T('अभी कोई खाली पद नहीं है। नई Vacancy आते ही यहाँ दिखेगी।')) + '</p>';
    h += '<div class="bd-grid">';
    views.forEach(function (x) {
      var key = 'j' + x.ti, open = !!state.open[key], v = x.v;
      h += '<div class="bd-card' + (open ? ' is-open' : '') + '"><button type="button" class="bd-card-h" data-act="toggle" data-key="' + key + '" aria-expanded="' + open + '">' +
        '<span class="bd-ic">' + (ICON[x.t.trade] || '🔖') + '</span><span class="bd-tt">' + esc(x.t.trade) + '</span>' +
        '<span class="bd-num"><b>' + v.count + '</b><small>' + esc(T('खाली पद')) + '</small></span></button>' +
        '<div class="bd-meta">🏢 <b>' + (v.companies || 0) + '</b> ' + esc(T('Company')) + '</div><div class="bd-meta">' + placesText(v.places) + '</div>';
      if (open) {
        h += '<div class="bd-list">';
        if (!v.items.length) h += '<p class="bd-empty">' + esc(T('इस सूची में अभी Rows नहीं हैं।')) + '</p>';
        v.items.forEach(function (i, ii) {
          h += '<div class="bd-row"><div class="bd-row-main"><strong>' + esc(i.title) + '</strong><span>🏢 ' + esc(i.companyId) + (i.city ? ' · 📍 ' + esc(i.city) : '') + ' · 🪑 ' + i.left + ' ' + esc(T('पद')) +
            (i.salary ? ' · 💰 ' + esc(i.salary) : '') + (i.jobType ? ' · ' + esc(i.jobType) : '') + (i.closing ? ' · 🗓️ ' + esc(T('आख़िरी तारीख')) + ' ' + esc(i.closing) : '') + '</span></div>' +
            '<button type="button" class="bd-btn" data-act="apply" data-ti="' + x.ti + '" data-vid="' + esc(i.vacancyId) + '">' + esc(T('📨 Apply करें')) + '</button></div>';
        });
        h += '</div>';
      }
      h += '</div>';
    });
    h += '</div>';
    if (d.truncated) h += '<p class="bd-note">' + esc(T('सबसे नई Vacancy दिखाई जा रही हैं — बाकी देखने के लिए ऊपर जगह से खोजें।')) + '</p>';
    return h;
  }

  function candsHtml() {
    var d = state.cands;
    if (!d) return '<p class="bd-empty">' + esc(state.loading ? T('लोड हो रहा है…') : (state.err || T('अभी जानकारी नहीं आ पाई — "ताज़ा करें" दबाएँ।'))) + '</p>';
    var views = d.trades.map(function (t, ti) { return { t: t, ti: ti, v: tradeView(t) }; }).filter(function (x) { return x.v.count > 0; });
    var sumCount = views.reduce(function (s, x) { return s + x.v.count; }, 0);
    var h = '<div class="bd-sum"><span>👥 ' + esc(T('उपलब्ध Candidate')) + ': <b>' + sumCount + '</b></span><span class="bd-asof">' + esc(T('अपडेट')) + ': ' + esc(d.asOf || '') + '</span></div>' +
      '<p class="bd-note bd-lock">🔒 ' + esc(T('Candidate का नाम, Mobile, Email और Resume गोपनीय हैं — यहाँ सिर्फ़ Candidate ID और काम की जानकारी दिखती है।')) + '</p>';
    if (!views.length) return h + '<p class="bd-empty">' + esc(state.place.trim() ? T('इस जगह पर अभी कोई Candidate उपलब्ध नहीं है।') : T('अभी कोई Candidate उपलब्ध नहीं है।')) + '</p>';
    h += '<div class="bd-grid">';
    views.forEach(function (x) {
      var key = 'c' + x.ti, open = !!state.open[key], v = x.v;
      h += '<div class="bd-card' + (open ? ' is-open' : '') + '"><button type="button" class="bd-card-h" data-act="toggle" data-key="' + key + '" aria-expanded="' + open + '">' +
        '<span class="bd-ic">' + (ICON[x.t.trade] || '🔖') + '</span><span class="bd-tt">' + esc(x.t.trade) + '</span>' +
        '<span class="bd-num"><b>' + v.count + '</b><small>' + esc(T('Candidate')) + '</small></span></button>' +
        '<div class="bd-meta">' + placesText(v.places) + '</div>';
      if (open) {
        h += '<div class="bd-list">';
        if (!v.items.length) h += '<p class="bd-empty">' + esc(T('इस सूची में अभी Rows नहीं हैं।')) + '</p>';
        v.items.forEach(function (i) {
          h += '<div class="bd-row"><div class="bd-row-main"><strong>' + esc(i.candidateId) + (i.trained ? ' · 🎓 ' + esc(T('Call Center Trained')) : '') + '</strong><span>' +
            (i.city ? '📍 ' + esc(i.city) : '') + (i.qualification ? ' · 🎓 ' + esc(i.qualification) : '') + (i.age ? ' · ' + esc(T('उम्र')) + ' ' + esc(i.age) : '') +
            (i.experience !== '' && i.experience != null && !i.trained ? ' · ' + esc(T('अनुभव')) + ' ' + esc(i.experience) + ' ' + esc(T('साल')) : '') + '</span></div>' +
            '<button type="button" class="bd-btn" data-act="invite" data-ti="' + x.ti + '" data-cid="' + esc(i.candidateId) + '">' + esc(T('📩 Request भेजें')) + '</button></div>';
        });
        h += '</div>';
      }
      h += '</div>';
    });
    h += '</div>';
    if (d.truncated) h += '<p class="bd-note">' + esc(T('सबसे नए Candidate दिखाए जा रहे हैं — बाकी देखने के लिए ऊपर जगह से खोजें।')) + '</p>';
    return h;
  }

  var reqState = { items: null, msg: '', ok: '' }, reqDraft = { id: '', mob: '' };
  function reqHtml() {
    var m = me(); if (reqDraft.id) m.id = reqDraft.id; if (reqDraft.mob) m.mob = reqDraft.mob;
    var h = '<div class="bd-box"><p class="bd-note">' + esc(T('अगर किसी Company ने आपको Request भेजी है तो अपनी Candidate ID और फॉर्म में दिया Mobile डालकर यहाँ देखें।')) + '</p>' +
      '<div class="bd-form"><input id="rqId" class="bd-in" maxlength="14" autocomplete="off" placeholder="' + esc(T('आपकी ID (जैसे CAND001 या TRA-CAND001)')) + '" value="' + esc(m.id || '') + '">' +
      '<input id="rqMob" class="bd-in" inputmode="numeric" maxlength="12" autocomplete="off" placeholder="' + esc(T('फॉर्म में दिया 10 अंकों का Mobile')) + '" value="' + esc(m.mob || '') + '">' +
      '<button type="button" class="bd-btn bd-btn-main" data-act="myreq">' + esc(T('मेरी Requests देखें')) + '</button></div>' +
      '<p class="bd-msg" id="rqMsg" role="status">' + esc(reqState.msg) + '</p></div>';
    if (reqState.items) {
      if (!reqState.items.length) h += '<p class="bd-empty">' + esc(T('अभी आपके लिए कोई Request नहीं है।')) + '</p>';
      reqState.items.forEach(function (r, i) {
        var done = /^(accepted|declined)/i.test(r.status), stTxt = /accepted/i.test(r.status) ? T('✅ आपने Accept किया') : (/declined/i.test(r.status) ? T('✖ आपने मना किया') : T('🆕 नई Request'));
        h += '<div class="bd-row"><div class="bd-row-main"><strong>' + esc(r.title || 'Job') + '</strong><span>🏢 ' + esc(r.companyId) + (r.city ? ' · 📍 ' + esc(r.city) : '') + (r.salary ? ' · 💰 ' + esc(r.salary) : '') + ' · ' + esc(stTxt) +
          (r.applicationId ? ' · ' + esc(r.applicationId) : '') + (!done && !r.open ? ' · ' + esc(T('(यह Vacancy अब बंद / भर चुकी है)')) : '') + '</span></div>';
        if (!done && r.open) h += '<div class="bd-acts"><button type="button" class="bd-btn bd-btn-main" data-act="accept" data-i="' + i + '">' + esc(T('✅ Accept (Apply करें)')) + '</button><button type="button" class="bd-btn" data-act="decline" data-i="' + i + '">' + esc(T('✖ मना करें')) + '</button></div>';
        h += '</div>';
      });
    }
    return h;
  }

  function paint() {
    var keepFocus = document.activeElement && document.activeElement.id === 'bdPlace', pos = keepFocus ? document.activeElement.selectionStart : 0;
    var body = state.tab === 'jobs' ? jobsHtml() : (state.tab === 'cands' ? candsHtml() : reqHtml());
    root.innerHTML = tabsHtml() + (state.tab === 'req' ? '' : toolbarHtml()) + '<div class="bd-body" id="bdPanel" role="tabpanel" aria-labelledby="bdTab_' + state.tab + '">' + body + '</div><div class="bd-live" id="bdLive" role="status" aria-live="polite"></div>';
    labelize(root);
    var sm = root.querySelector('.bd-sum'); var lv = el('bdLive'); if (lv && sm && state.place) lv.textContent = sm.innerText;   // फ़िल्टर बदलने पर Screen Reader को गिनती सुनाई दे
    if (keepFocus && el('bdPlace')) { var i = el('bdPlace'); i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) {} }
  }

  // हर Input को नाम (aria-label) — Placeholder अकेला Label नहीं माना जाता (WCAG 1.3.1 / 4.1.2)
  function labelize(scope) {
    var list = scope.querySelectorAll('input:not([type=checkbox]):not(.bd-hp),select');
    for (var i = 0; i < list.length; i++) { var n = list[i]; if (!n.getAttribute('aria-label') && !n.labels.length) n.setAttribute('aria-label', n.getAttribute('placeholder') || n.getAttribute('title') || 'input'); }
  }
  /* ---------- Popup ---------- */
  var modal = null, lastFocus = null;
  function openModal(html) {
    closeModal(); lastFocus = document.activeElement;
    modal = document.createElement('div'); modal.className = 'bd-modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = '<div class="bd-modal-in"><button type="button" class="bd-x" data-act="close" aria-label="' + esc(T('बंद करें')) + '">✕</button>' + html + '</div>';
    document.body.appendChild(modal); document.body.style.overflow = 'hidden';
    var hh = modal.querySelector('h3'); if (hh) { hh.id = 'bdModalTitle'; modal.setAttribute('aria-labelledby', 'bdModalTitle'); }
    labelize(modal);
    modal.addEventListener('keydown', function (e) {                   // Tab Popup के अंदर ही घूमे (Focus Trap)
      if (e.key !== 'Tab') return;
      var f = modal.querySelectorAll('button:not([disabled]),input:not(.bd-hp):not([type=hidden]),select,a[href]'); f = Array.prototype.filter.call(f, function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var a = f[0], b = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
    });
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    var f = modal.querySelector('input,select'); if (f) setTimeout(function () { try { f.focus(); } catch (e) {} }, 60);
  }
  function closeModal() { var had = !!modal; if (modal && modal.parentNode) modal.parentNode.removeChild(modal); modal = null; document.body.style.overflow = ''; if (had && lastFocus && lastFocus.focus && document.contains(lastFocus)) { try { lastFocus.focus(); } catch (e) {} } }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  function say(id, text, good) { var m = el(id); if (!m) return; m.textContent = text || ''; m.className = 'bd-msg' + (good ? ' is-ok' : ' is-err'); m.setAttribute('role', good ? 'status' : 'alert'); }

  /* ---------- Candidate: Apply ---------- */
  function openApply(item) {
    var m = me();
    openModal('<h3>' + esc(T('📨 इस Job के लिए Apply करें')) + '</h3><p class="bd-jobline">' + esc(item.title) + (item.city ? ' • ' + esc(item.city) : '') + ' &nbsp;(' + esc(item.companyId) + ')</p>' +
      '<p class="bd-note">' + esc(T('Apply वही Candidate कर सकता है जिसने Resume वाला फॉर्म भरा हो। Company को आपका नाम / Mobile / Email नहीं दिखेगा — सिर्फ़ शहर, योग्यता, अनुभव जैसी जानकारी जाएगी।')) + '</p>' +
      '<div id="apForm"><input id="apId" class="bd-in" maxlength="14" autocomplete="off" placeholder="' + esc(T('आपकी ID (जैसे CAND001 या TRA-CAND001)')) + '" value="' + esc(m.id || '') + '">' +
      '<input id="apMob" class="bd-in" inputmode="numeric" maxlength="12" autocomplete="off" placeholder="' + esc(T('फॉर्म में दिया 10 अंकों का Mobile')) + '" value="' + esc(m.mob || '') + '">' +
      '<input id="apWeb" class="bd-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<label class="bd-chk"><input type="checkbox" id="apOk"> ' + esc(T('मैं अपनी यह जानकारी इस Company को देने की अनुमति देता/देती हूँ।')) + '</label>' +
      '<button type="button" class="bd-btn bd-btn-main" id="apGo" data-act="doapply">' + esc(T('📨 Apply भेजें')) + '</button><p class="bd-msg" id="apMsg" role="status"></p>' +
      '<p class="bd-fill">' + esc(T('अभी तक फॉर्म नहीं भरा / ID नहीं है?')) + ' <a href="placement.html?do=regCandidate">' + esc(T('पहले Resume वाला फॉर्म भरें →')) + '</a></p></div>' +
      '<div id="apDone" style="display:none" class="bd-done"></div>');
    modal._item = item;
  }
  async function doApply() {
    var it = modal && modal._item; if (!it) return;
    var id = el('apId').value.replace(/\s+/g, '').toUpperCase(), mob = el('apMob').value.replace(/\D/g, '').slice(-10);
    if (!/^(CAND|TRA-CAND)\d+$/.test(id)) {
      say('apMsg', T('Apply के लिए पहले Resume वाला फॉर्म भरना ज़रूरी है — फॉर्म भरने पर आपको ID मिलेगी (जैसे CAND001)। नीचे दिए लिंक से फॉर्म भरें।'));
      return;
    }
    if (mob.length !== 10) { say('apMsg', T('फॉर्म में दिया 10 अंकों का Mobile Number डालें।')); return; }
    if (!el('apOk').checked) { say('apMsg', T('नीचे सहमति (✔) पर टिक करें।')); return; }
    var btn = el('apGo'); btn.disabled = true; say('apMsg', T('⏳ भेजा जा रहा है...'), true);
    try {
      var d = await post({ action: 'applytojob', candidateId: id, mobile: mob, vacancyId: it.vacancyId, companyId: it.companyId, consent: 'yes', website: el('apWeb').value });
      if (d.status === 'ok') {
        saveMe(id, mob); el('apForm').style.display = 'none'; var dn = el('apDone'); dn.style.display = 'block';
        dn.innerHTML = '<p class="bd-big">✅ ' + esc(T('Apply हो गया!')) + '</p><p>' + esc(T('आपका Application ID')) + ': <b>' + esc(d.applicationId) + '</b></p><p>' + esc(T('"') + (d.title || it.title) + T('" (') + d.companyId + T(') के लिए आपका Application भेज दिया गया है।')) + '</p>';
        load('jobs');
      } else { say('apMsg', d.message || T('Apply नहीं हो पाया।')); }
    } catch (e) { say('apMsg', T('Internet चेक करके दोबारा कोशिश करें।')); }
    btn.disabled = false;
  }

  /* ---------- Company: Candidate को Request ---------- */
  function openInvite(item) {
    openModal('<h3>' + esc(T('📩 Candidate को Request भेजें')) + '</h3><p class="bd-jobline">' + esc(item.candidateId) + (item.city ? ' • ' + esc(item.city) : '') + (item.qualification ? ' • ' + esc(item.qualification) : '') + '</p>' +
      '<p class="bd-note">' + esc(T('सिर्फ़ Register की हुई Company Request भेज सकती है। Candidate को आपकी Company का नाम, पता, Mobile या Email नहीं दिखेगा — सिर्फ़ आपकी Company ID दिखेगी।')) + '</p>' +
      '<div id="ivForm"><input id="ivCo" class="bd-in" maxlength="12" autocomplete="off" placeholder="' + esc(T('आपकी Company ID (जैसे COMP001)')) + '">' +
      '<input id="ivMob" class="bd-in" inputmode="numeric" maxlength="12" autocomplete="off" placeholder="' + esc(T('Requirement फॉर्म में दिया Contact Mobile')) + '">' +
      '<button type="button" class="bd-btn" id="ivLoad" data-act="ivload">' + esc(T('मेरी Vacancy दिखाएँ')) + '</button>' +
      '<div id="ivStep2" style="display:none"><select id="ivVac" class="bd-in"></select>' +
      '<input id="ivWeb" class="bd-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<label class="bd-chk"><input type="checkbox" id="ivOk"> ' + esc(T('मैं मानता/मानती हूँ कि यह Request सिर्फ़ एक Direct Company की ओर से है।')) + '</label>' +
      '<button type="button" class="bd-btn bd-btn-main" id="ivGo" data-act="doinvite">' + esc(T('📩 Request भेजें')) + '</button></div>' +
      '<p class="bd-msg" id="ivMsg" role="status"></p>' +
      '<p class="bd-fill">' + esc(T('Company Register नहीं है / Vacancy नहीं डाली?')) + ' <a href="placement.html?do=regCompany">' + esc(T('पहले Requirement फॉर्म भरें →')) + '</a></p></div>' +
      '<div id="ivDone" style="display:none" class="bd-done"></div>');
    modal._item = item;
  }
  async function ivLoad() {
    var co = el('ivCo').value.replace(/\s+/g, '').toUpperCase(), mob = el('ivMob').value.replace(/\D/g, '').slice(-10);
    if (!/^COMP\d+$/.test(co)) { say('ivMsg', T('अपनी Company ID डालें (जैसे COMP001)।')); return; }
    if (mob.length !== 10) { say('ivMsg', T('Requirement फॉर्म में दिया Contact Mobile (10 अंक) डालें।')); return; }
    var b = el('ivLoad'); b.disabled = true; say('ivMsg', T('देखा जा रहा है...'), true);
    try {
      var d = await post({ action: 'companyvacancies', companyId: co, mobile: mob });
      if (d.status !== 'ok') { say('ivMsg', d.message || T('लोड नहीं हो पाया।')); }
      else if (!(d.items && d.items.length)) { say('ivMsg', T('आपकी कोई खुली Vacancy नहीं मिली। पहले नीचे के लिंक से Requirement फॉर्म भरकर Vacancy डालें।')); }
      else {
        var s = el('ivVac'); s.innerHTML = '';
        d.items.forEach(function (v) { var o = document.createElement('option'); o.value = v.vacancyId; o.textContent = (v.title || 'Job') + (v.city ? ' • ' + v.city : '') + ' • ' + v.left + ' ' + T('पद') + ' (' + v.vacancyId + ')'; s.appendChild(o); });
        el('ivStep2').style.display = 'block'; say('ivMsg', T('अब वह Vacancy चुनें जिसके लिए Candidate चाहिए।'), true);
      }
    } catch (e) { say('ivMsg', T('Internet चेक करके दोबारा कोशिश करें।')); }
    b.disabled = false;
  }
  async function doInvite() {
    var it = modal && modal._item; if (!it) return;
    var co = el('ivCo').value.replace(/\s+/g, '').toUpperCase(), mob = el('ivMob').value.replace(/\D/g, '').slice(-10);
    if (!el('ivVac').value) { say('ivMsg', T('पहले अपनी Vacancy चुनें।')); return; }
    if (!el('ivOk').checked) { say('ivMsg', T('नीचे सहमति (✔) पर टिक करें।')); return; }
    var b = el('ivGo'); b.disabled = true; say('ivMsg', T('⏳ भेजा जा रहा है...'), true);
    try {
      var d = await post({ action: 'invitecandidate', companyId: co, mobile: mob, candidateId: it.candidateId, vacancyId: el('ivVac').value, consent: 'yes', website: el('ivWeb').value });
      if (d.status === 'ok') {
        el('ivForm').style.display = 'none'; var dn = el('ivDone'); dn.style.display = 'block';
        dn.innerHTML = '<p class="bd-big">✅ ' + esc(T('Request भेज दी गई!')) + '</p><p>' + esc(T('Request ID')) + ': <b>' + esc(d.requestId) + '</b></p><p>' + esc(T('Candidate जब Accept करेगा तो उसका Application आपकी Company के "Applications" में आ जाएगा (Placement पेज पर)।')) + '</p>';
      } else { say('ivMsg', d.message || T('Request नहीं जा पाई।')); }
    } catch (e) { say('ivMsg', T('Internet चेक करके दोबारा कोशिश करें।')); }
    b.disabled = false;
  }

  /* ---------- Candidate: मेरी Requests ---------- */
  async function myReq() {
    var id = el('rqId').value.replace(/\s+/g, '').toUpperCase(), mob = el('rqMob').value.replace(/\D/g, '').slice(-10);
    if (!/^(CAND|TRA-CAND)\d+$/.test(id)) { reqState.msg = T('अपनी ID सही डालें (जैसे CAND001 या TRA-CAND001)।'); reqState.items = null; paint(); return; }
    if (mob.length !== 10) { reqState.msg = T('फॉर्म में दिया 10 अंकों का Mobile Number डालें।'); reqState.items = null; paint(); return; }
    saveMe(id, mob); reqState.msg = T('देखा जा रहा है...'); paint();
    try {
      var d = await post({ action: 'myrequests', candidateId: id, mobile: mob });
      if (d.status === 'ok' && Array.isArray(d.items)) { reqState.items = d.items; reqState.msg = ''; } else { reqState.items = null; reqState.msg = d.message || T('लोड नहीं हो पाया।'); }
    } catch (e) { reqState.items = null; reqState.msg = T('Internet चेक करके दोबारा कोशिश करें।'); }
    paint();
  }
  async function answerReq(i, ans) {
    var r = reqState.items && reqState.items[i]; if (!r) return;
    var m = me(); reqState.msg = T('⏳ भेजा जा रहा है...'); paint();
    try {
      var d = await post({ action: 'respondrequest', candidateId: m.id, mobile: m.mob, requestId: r.requestId, answer: ans, website: '' });
      if (d.status === 'ok') {
        reqState.msg = ans === 'accept' ? T('✅ Accept हो गया — आपका Application Company को भेज दिया गया है।') + ' (' + d.applicationId + ')' : T('ठीक है, यह Request हटा दी गई।');
        await myReqSilent();
      } else { reqState.msg = d.message || T('जवाब नहीं जा पाया।'); }
    } catch (e) { reqState.msg = T('Internet चेक करके दोबारा कोशिश करें।'); }
    paint();
  }
  async function myReqSilent() { var m = me(); try { var d = await post({ action: 'myrequests', candidateId: m.id, mobile: m.mob }); if (d.status === 'ok') reqState.items = d.items; } catch (e) {} }

  /* ---------- Click / Input ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-act]'); if (!b) return;
    if (!root.contains(b) && !(modal && modal.contains(b))) return;
    var act = b.getAttribute('data-act');
    if (act === 'tab') { state.tab = b.getAttribute('data-k'); paint(); }
    else if (act === 'toggle') { var k = b.getAttribute('data-key'); state.open[k] = !state.open[k]; paint(); }
    else if (act === 'refresh') { load(state.tab === 'cands' ? 'cands' : 'jobs'); }
    else if (act === 'apply') {
      var tr = state.jobs && state.jobs.trades[+b.getAttribute('data-ti')], vid = b.getAttribute('data-vid');
      var it = tr && tr.items.filter(function (x) { return x.vacancyId === vid; })[0]; if (it) openApply(it);
    } else if (act === 'invite') {
      var tc = state.cands && state.cands.trades[+b.getAttribute('data-ti')], cid = b.getAttribute('data-cid');
      var ic = tc && tc.items.filter(function (x) { return x.candidateId === cid; })[0]; if (ic) openInvite(ic);
    }
    else if (act === 'close') closeModal();
    else if (act === 'doapply') doApply();
    else if (act === 'ivload') ivLoad();
    else if (act === 'doinvite') doInvite();
    else if (act === 'myreq') myReq();
    else if (act === 'accept') answerReq(+b.getAttribute('data-i'), 'accept');
    else if (act === 'decline') answerReq(+b.getAttribute('data-i'), 'decline');
  });
  var tm = null;
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'rqId') reqDraft.id = e.target.value;
    if (e.target && e.target.id === 'rqMob') reqDraft.mob = e.target.value;
    if (e.target && e.target.id === 'bdPlace') { var v = e.target.value; clearTimeout(tm); tm = setTimeout(function () { state.place = v; paint(); }, 250); }
  });

  /* ---------- शुरुआत ---------- */
  paint();
  load('all');
  setInterval(function () { if (document.visibilityState === 'visible' && !modal && state.tab !== 'req') load(state.tab === 'cands' ? 'cands' : 'jobs'); }, 120000);   // हर 2 मिनट में ताज़ा
})();
