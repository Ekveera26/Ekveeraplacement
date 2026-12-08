/* EkVeera — 📝 "काम / सामान / विषय बताइए — मुफ़्त" Lead Form  (v57)
   -------------------------------------------------------------------------------------------------
   Server: EkVeera_Leads.gs   (actions: hlcount, hlnew)
   कैसे लगता है:  <div id="ldMount" data-service="home|rent|tut"></div>   +   <script src="leads.js"></script>
   • Ye Form BINA PAISE ka hai. Customer apna kaam + ilaka + Naam + Mobile deta hai; Sahmati ka ✔ zaroori.
   • Bharte hi (Zila chunte hi) dikhata hai "aapke ilake me N Karigar / Saman / Teacher hain" — sirf GINTI, Naam / Mobile / ID kuch nahi.
   • "Kaam" ki list us Page ki apni khoj-list se li jaati hai (sSv / sCat / sGrp) — isliye dono jagah ek hi naam rehte hain.
   • Staff ka Link (staff-ref.js) aur ?src= apne-aap Lead ke saath jaate hain (Funnel me dikhane ke liye). */
(function () {
  'use strict';
  var T = function (s) { try { return typeof __t === 'function' ? __t(s) : s; } catch (e) { return s; } };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  var WA = '919766284669';
  var CFG = {
    home: { icon: '🏠', title: 'अपना काम बताइए — बिल्कुल मुफ़्त', sub: 'कोई पैसा नहीं। काम और इलाक़ा बताइए — हमारी टीम आपको सही कारीगर तक पहुँचाने में मदद करेगी।', kind: 'कौन-सा काम?', src: 'sSv', who: 'कारीगर', find: '#customer', findTxt: '🔎 खुद कारीगर चुनें' },
    rent: { icon: '📦', title: 'क्या किराए पर चाहिए? मुफ़्त बताइए', sub: 'कोई पैसा नहीं। सामान और इलाक़ा बताइए — हमारी टीम आपको देने वाले तक पहुँचाने में मदद करेगी।', kind: 'कौन-सा सामान?', src: 'sCat', who: 'सामान देने वाले', find: '#taker', findTxt: '🔎 खुद सामान खोजें' },
    tut: { icon: '📚', title: 'क्या सीखना है? मुफ़्त बताइए', sub: 'कोई पैसा नहीं। विषय और इलाक़ा बताइए — हमारी टीम आपको सही Teacher तक पहुँचाने में मदद करेगी।', kind: 'कौन-सा विषय?', src: 'sGrp', who: 'Teacher', find: '#student', findTxt: '🔎 खुद Teacher खोजें' }
  };
  var WHEN = ['आज', 'कल', 'इस हफ़्ते', 'बाद में'];
  var STATES_FALLBACK = { MP: { n: 'मध्य प्रदेश', d: [] } };
  var DISTR = null;

  function post(o) { return Promise.resolve().then(function () { return vcSecurePost(o); }).catch(function () { return { status: 'error', message: T('Internet चेक करके दोबारा कोशिश करें।') }; }); }

  /* ---------- स्रोत (src) — Link से आया हो तो 30 दिन याद रखो ---------- */
  function mySrc() {
    var KEY = 'ekv_ld_src', OK = /^[a-z0-9_\-]{1,24}$/, v = '';
    try { v = (new URLSearchParams(location.search).get('src') || '').trim().toLowerCase(); } catch (e) {}
    if (v && !OK.test(v)) v = '';
    try {
      if (v) { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); return v; }
      var o = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (o && OK.test(o.v || '') && Date.now() - o.t < 30 * 86400000) return o.v;
    } catch (e2) {}
    return v;
  }
  function myStaff() { try { return typeof window.ekvStaffRef === 'function' ? window.ekvStaffRef() : ''; } catch (e) { return ''; } }

  function loadDistricts() {
    if (DISTR) return Promise.resolve(DISTR);
    return fetch('data/districts.json').then(function (r) { return r.json(); }).then(function (d) { DISTR = d; return d; }).catch(function () { DISTR = STATES_FALLBACK; return DISTR; });
  }

  function init(root) {
    var svc = root.getAttribute('data-service'), C = CFG[svc]; if (!C) return;
    var P = 'ld' + svc;
    var BOX = 'border:2px solid #F28C28;border-radius:16px;background:linear-gradient(180deg,#FFF8EC,#fff);padding:18px 18px 14px;margin:0 0 22px;color:#1C2333;';
    var INP = 'width:100%;box-sizing:border-box;padding:11px 12px;border:1.5px solid #cfd6e0;border-radius:10px;font-size:15px;font-family:inherit;background:#fff;color:#1C2333;';
    root.innerHTML =
      '<section id="' + P + 'Box" class="ld-box" style="' + BOX + '" aria-labelledby="' + P + 'H">' +
      '<h3 id="' + P + 'H" style="margin:0 0 4px;color:#0B1F3A;font-size:19px">' + C.icon + ' ' + esc(T(C.title)) + '</h3>' +
      '<p style="margin:0 0 12px;color:#4a5568;font-size:14px;line-height:1.55">' + esc(T(C.sub)) + '</p>' +
      '<form id="' + P + 'Form" novalidate autocomplete="on">' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">' +
      '<div><label for="' + P + 'Kind" style="font-weight:700;font-size:13.5px">' + esc(T(C.kind)) + ' <span style="color:#c0392b">*</span></label><select id="' + P + 'Kind" style="' + INP + '"></select></div>' +
      '<div><label for="' + P + 'When" style="font-weight:700;font-size:13.5px">' + esc(T('कब चाहिए?')) + '</label><select id="' + P + 'When" style="' + INP + '">' + WHEN.map(function (w) { return '<option value="' + esc(w) + '"' + (w === 'इस हफ़्ते' ? ' selected' : '') + '>' + esc(T(w)) + '</option>'; }).join('') + '</select></div>' +
      '<div><label for="' + P + 'St" style="font-weight:700;font-size:13.5px">' + esc(T('राज्य')) + '</label><select id="' + P + 'St" style="' + INP + '"></select></div>' +
      '<div><label for="' + P + 'Di" style="font-weight:700;font-size:13.5px">' + esc(T('ज़िला')) + ' <span style="color:#c0392b">*</span></label><select id="' + P + 'Di" style="' + INP + '"></select></div>' +
      '<div id="' + P + 'DiOtherWrap" hidden><label for="' + P + 'DiOther" style="font-weight:700;font-size:13.5px">' + esc(T('अपने ज़िले का नाम लिखें')) + '</label><input id="' + P + 'DiOther" type="text" maxlength="60" style="' + INP + '"></div>' +
      '<div><label for="' + P + 'Area" style="font-weight:700;font-size:13.5px">' + esc(T('गाँव / शहर / मोहल्ला')) + '</label><input id="' + P + 'Area" type="text" maxlength="80" autocomplete="address-level2" placeholder="' + esc(T('जैसे: मैहर')) + '" style="' + INP + '"></div>' +
      '</div>' +
      '<div id="' + P + 'Cnt" role="status" aria-live="polite" style="margin:10px 0 0;padding:9px 12px;border-radius:10px;background:#E4F4EA;border:1px solid #8fd6a8;color:#14532d;font-size:14px;font-weight:700" hidden></div>' +
      '<label for="' + P + 'Msg" style="display:block;margin-top:10px;font-weight:700;font-size:13.5px">' + esc(T('थोड़ा और बताइए (ज़रूरी नहीं)')) + '</label>' +
      '<textarea id="' + P + 'Msg" rows="2" maxlength="300" style="' + INP + 'resize:vertical" placeholder="' + esc(T('जैसे: पंखा बंद हो गया है')) + '"></textarea>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:10px">' +
      '<div><label for="' + P + 'Name" style="font-weight:700;font-size:13.5px">' + esc(T('आपका नाम')) + ' <span style="color:#c0392b">*</span></label><input id="' + P + 'Name" type="text" maxlength="60" autocomplete="name" style="' + INP + '"></div>' +
      '<div><label for="' + P + 'Mob" style="font-weight:700;font-size:13.5px">' + esc(T('Mobile Number')) + ' <span style="color:#c0392b">*</span></label><input id="' + P + 'Mob" type="tel" inputmode="numeric" maxlength="15" autocomplete="tel" style="' + INP + '"></div>' +
      '</div>' +
      '<input id="' + P + 'Hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
      '<label style="display:flex;gap:8px;align-items:flex-start;margin-top:12px;font-size:13px;line-height:1.55;cursor:pointer"><input id="' + P + 'Ok" type="checkbox" style="margin-top:3px;flex:none"><span>' + esc(T('मैं चाहता/चाहती हूँ कि EkVeera मुझे इस काम के लिए Call / WhatsApp करे। मेरी उम्र 18 साल या अधिक है (नहीं तो अभिभावक भरें)। जानकारी सिर्फ़ इसी काम के लिए इस्तेमाल होगी; मना करने पर आगे संदेश नहीं भेजे जाएँगे।')) + ' <a href="privacy.html" style="color:#0B5CAD">' + esc(T('Privacy Policy')) + '</a></span></label>' +
      '<button id="' + P + 'Btn" type="submit" class="btn btn-primary" style="margin-top:12px;width:100%;justify-content:center;font-size:16px;padding:13px">' + esc(T('📝 मुफ़्त बताइए')) + '</button>' +
      '<p id="' + P + 'Err" role="alert" style="margin:8px 0 0;color:#a12a1f;font-weight:700;font-size:14px"></p>' +
      '</form>' +
      '<div id="' + P + 'Done" hidden style="padding:6px 0"></div>' +
      '</section>';

    var kindEl = $(P + 'Kind'), stEl = $(P + 'St'), diEl = $(P + 'Di'), diOWrap = $(P + 'DiOtherWrap'), diO = $(P + 'DiOther'), areaEl = $(P + 'Area'), cntEl = $(P + 'Cnt'), errEl = $(P + 'Err');

    /* ---- "काम" की सूची: उसी Page की खोज-सूची से (नाम एक जैसे रहें) ---- */
    function syncKinds() {
      var srcEl = $(C.src); if (!srcEl) return;
      var keep = kindEl.value, h = '<option value="">' + esc(T('— चुनें —')) + '</option>', n = 0;
      function oneOpt(o) { if (!o.value) return ''; n++; return '<option value="' + esc(o.value) + '">' + esc(o.textContent || o.value) + '</option>'; }
      Array.prototype.forEach.call(srcEl.children, function (ch) {
        if (ch.tagName === 'OPTGROUP') { var g = Array.prototype.map.call(ch.children, oneOpt).join(''); if (g) h += '<optgroup label="' + esc(ch.label) + '">' + g + '</optgroup>'; }
        else h += oneOpt(ch);
      });
      if (n) { kindEl.innerHTML = h; if (keep) kindEl.value = keep; }
    }
    kindEl.innerHTML = '<option value="">' + esc(T('— चुनें —')) + '</option>';
    syncKinds(); setTimeout(syncKinds, 700); setTimeout(syncKinds, 2500);
    kindEl.addEventListener('focus', syncKinds); kindEl.addEventListener('pointerdown', syncKinds);
    try { var srcNode = $(C.src); if (srcNode && window.MutationObserver) new MutationObserver(syncKinds).observe(srcNode, { childList: true, subtree: true }); } catch (e) {}

    /* ---- राज्य → ज़िला ---- */
    function fillDistricts() {
      var d = DISTR || STATES_FALLBACK, code = stEl.value, list = (d[code] && d[code].d) || [];
      diEl.innerHTML = '<option value="">' + esc(T('— चुनें —')) + '</option>' + list.map(function (z) { return '<option value="' + esc(z) + '">' + esc(z) + '</option>'; }).join('') + '<option value="__other">' + esc(T('अन्य (खुद लिखें)')) + '</option>';
      diOWrap.hidden = true; diO.value = '';
    }
    loadDistricts().then(function (d) {
      var codes = Object.keys(d); if (codes.indexOf('MP') > 0) { codes.splice(codes.indexOf('MP'), 1); codes.unshift('MP'); }
      stEl.innerHTML = codes.map(function (c) { return '<option value="' + esc(c) + '">' + esc(T(d[c].n)) + '</option>'; }).join('');
      fillDistricts();
    });
    stEl.addEventListener('change', function () { fillDistricts(); countSoon(); });
    diEl.addEventListener('change', function () { diOWrap.hidden = diEl.value !== '__other'; countSoon(); });

    function stateName() { var d = DISTR || STATES_FALLBACK, c = stEl.value; return (d[c] && d[c].n) || 'मध्य प्रदेश'; }
    function districtName() { return diEl.value === '__other' ? diO.value.trim() : diEl.value; }

    /* ---- "आपके इलाक़े में N हैं" — सिर्फ़ गिनती ---- */
    var tmr = null, seq = 0;
    function countSoon() { clearTimeout(tmr); tmr = setTimeout(countNow, 450); }
    function countNow() {
      var k = kindEl.value, d = districtName(); if (!k || !d) { cntEl.hidden = true; return; }
      var mine = ++seq;
      post({ action: 'hlcount', service: svc, kind: k, state: stateName(), district: d, area: areaEl.value.trim() }).then(function (r) {
        if (mine !== seq || !r || r.status !== 'ok') return;
        cntEl.textContent = bestText(r.best); cntEl.hidden = false;
      });
    }
    function bestText(b) {
      var who = T(C.who);
      if (!b || b.level === 'none' || !b.n) return '🌱 ' + T('अभी इस इलाक़े में कोई नहीं जुड़ा — हम जोड़ रहे हैं। आप Request दर्ज कर दीजिए, जुड़ते ही बताएँगे।');
      if (b.level === 'area') return '✅ ' + T('आपके इलाक़े में') + ' ' + b.n + ' ' + who + ' ' + T('उपलब्ध हैं।');
      if (b.level === 'district') return '✅ ' + T('आपके ज़िले में') + ' ' + b.n + ' ' + who + ' ' + T('उपलब्ध हैं।');
      return '✅ ' + T('आपके राज्य में') + ' ' + b.n + ' ' + who + ' ' + T('उपलब्ध हैं — आपके ज़िले में हम और जोड़ रहे हैं।');
    }
    kindEl.addEventListener('change', countSoon); areaEl.addEventListener('input', countSoon); diO.addEventListener('input', countSoon);

    /* ---- भेजना ---- */
    var busy = false;
    $(P + 'Form').addEventListener('submit', function (ev) {
      ev.preventDefault(); if (busy) return; errEl.textContent = '';
      var kind = kindEl.value, name = $(P + 'Name').value.trim(), mob = $(P + 'Mob').value.replace(/\D/g, '').slice(-10), dist = districtName();
      if (!kind) { errEl.textContent = T(C.kind) + ' ' + T('चुनें।'); kindEl.focus(); return; }
      if (!dist || dist === '__other') { errEl.textContent = T('अपना ज़िला चुनें / लिखें।'); diEl.focus(); return; }
      if (name.length < 2) { errEl.textContent = T('अपना पूरा नाम लिखें।'); $(P + 'Name').focus(); return; }
      if (!/^[6-9]\d{9}$/.test(mob)) { errEl.textContent = T('10 अंकों का सही Mobile Number लिखें।'); $(P + 'Mob').focus(); return; }
      if (!$(P + 'Ok').checked) { errEl.textContent = T('सहमति पर ✔ लगाना ज़रूरी है।'); $(P + 'Ok').focus(); return; }
      busy = true; var btn = $(P + 'Btn'); btn.disabled = true; btn.textContent = '⏳ ' + T('भेज रहे हैं...');
      post({ action: 'hlnew', service: svc, kind: kind, state: stateName(), district: dist, area: areaEl.value.trim(), when: $(P + 'When').value, msg: $(P + 'Msg').value.trim(), name: name, mobile: mob,
             consent: '1', src: mySrc(), staff: myStaff(), website: $(P + 'Hp').value }).then(function (r) {
        busy = false; btn.disabled = false; btn.textContent = T('📝 मुफ़्त बताइए');
        if (!r || r.status !== 'ok') { errEl.textContent = (r && r.message) || T('अभी भेज नहीं सके — थोड़ी देर बाद फिर कोशिश करें।'); return; }
        done(r, kindEl.options[kindEl.selectedIndex] ? kindEl.options[kindEl.selectedIndex].textContent : kind, dist);
      });
    });

    function done(r, kindTxt, dist) {
      var wa = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('नमस्ते, मैंने EkVeera पर ' + kindTxt + ' के लिए Request की है (' + r.leadId + ')। कृपया मदद करें।');
      var box = $(P + 'Done');
      box.innerHTML = '<div style="padding:14px;border-radius:12px;background:#E4F4EA;border:1.5px solid #8fd6a8"><div style="font-size:18px;font-weight:800;color:#14532d">✅ ' + esc(T('आपकी Request दर्ज हो गई')) + '</div>' +
        '<div style="margin:6px 0"><span style="display:inline-block;background:#0B1F3A;color:#fff;border-radius:8px;padding:2px 12px;font-weight:800;letter-spacing:.5px">' + esc(r.leadId) + '</span></div>' +
        '<p style="margin:6px 0;color:#14532d;font-weight:700">' + esc(bestText(r.best)) + '</p>' +
        '<p style="margin:6px 0;color:#334155;font-size:14px">' + esc(r.duplicate ? T('आपकी Request पहले से दर्ज थी — हमारी टीम जल्दी संपर्क करेगी।') : T('हमारी टीम जल्दी आपको Call / WhatsApp करेगी। आप चाहें तो नीचे से खुद भी चुन सकते हैं।')) + '</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><a class="btn btn-primary" href="' + esc(C.find) + '">' + esc(T(C.findTxt)) + '</a>' +
        '<a class="btn" href="' + esc(wa) + '" target="_blank" rel="noopener" style="background:#1b7f3b;color:#fff;border-color:#1b7f3b">💬 ' + esc(T('WhatsApp पर टीम से बात करें')) + '</a></div>' +
        '<p style="margin:10px 0 0;font-size:12.5px;color:#556">' + esc(T('ध्यान दें: कारीगर / देने वाले का नाम और Mobile सिर्फ़ ₹29 के Order के बाद दिखता है।')) + '</p></div>';
      $(P + 'Form').hidden = true; box.hidden = false;
      try { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
    }
  }

  function boot() { Array.prototype.forEach.call(document.querySelectorAll('#ldMount,[data-ld-mount]'), init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
