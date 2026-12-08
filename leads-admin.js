/* EkVeera — 🏠 Leads (Home Service + For Rent + Tution)  —  Staff aur Admin ka kaam ka Page  (v57)
   -------------------------------------------------------------------------------------------------
   Server: EkVeera_Leads.gs  (actions: hllist, hlset, hlassign, hlfunnel, hltpl)
   ekvLeads.render(el, getAuth, isAdmin)
     getAuth() = { staffId, token, deviceId }  (Staff Login)   ya   { password }  (Admin)
   • Upar ginti-card: नई · आज Follow-up · इस हफ़्ते Order · खुली · कारीगर नहीं.
   • Har Lead: Status, Follow-up ki tarikh, Note, 📞 Call, 💬 WhatsApp (taiyar Message — bhejna Staff ka ek Tap), "ग्राहक ने मना किया (STOP)".
   • Admin: Lead kisi Staff ko saunpna + 📊 Funnel (Visit → Lead → Order → Kaam hua, Source / Staff ke hisaab se) + ✍️ Message badalna.
   ⚠️ Ye System khud Call / WhatsApp nahi karta. */
(function () {
  'use strict';
  var T = function (s) { try { return typeof __t === 'function' ? __t(s) : s; } catch (e) { return s; } };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ICON = { home: '🏠', rent: '📦', tut: '📚' }, SVC = { home: 'Home Service', rent: 'For Rent', tut: 'Tution' };
  var BTN = 'padding:8px 11px;border-radius:9px;border:1px solid #cfd6e0;background:#fff;font-weight:700;font-size:13px;cursor:pointer;font-family:inherit;color:#1C2333;';
  var BTN_B = BTN.replace('background:#fff', 'background:#0B5CAD;color:#fff;border-color:#0B5CAD');
  var BTN_G = BTN.replace('background:#fff', 'background:#1b7f3b;color:#fff;border-color:#1b7f3b');
  var BTN_R = BTN.replace('background:#fff', 'background:#fff;color:#a12a1f;border-color:#e3b3ad');
  var INP = 'box-sizing:border-box;padding:8px;border:1px solid #cfd6e0;border-radius:8px;font-size:14px;font-family:inherit;background:#fff;color:#1C2333;';

  function post(o) { return Promise.resolve().then(function () { return vcSecurePost(o); }).catch(function () { return { status: 'error', message: T('Internet चेक करके दोबारा कोशिश करें।') }; }); }
  function merge(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  function dayPlus(n) { var d = new Date(Date.now() + n * 86400000 + 5.5 * 3600000); return d.toISOString().slice(0, 10); }

  function render(el, getAuth, isAdmin) {
    if (!el) return;
    var S = { svc: '', status: 'OPEN', q: '', due: false, data: null, tab: 'list' };
    var root = el;
    function A() { return getAuth(); }
    function load() {
      root.innerHTML = '<p>⏳ ' + esc(T('Leads आ रही हैं...')) + '</p>';
      post(merge({ action: 'hllist', service: S.svc, status: S.status, q: S.q, due: S.due ? '1' : '' }, A())).then(function (d) {
        if (d && d.code === 'RELOGIN') { root.innerHTML = '<p style="color:#a12a1f">' + esc(d.message || T('कृपया दोबारा Login करें।')) + '</p>'; return; }
        if (!d || d.status !== 'ok') { root.innerHTML = '<p style="color:#a12a1f">' + esc((d && d.message) || T('अभी Leads नहीं खुल सकीं।')) + '</p>'; return; }
        S.data = d; draw();
      });
    }
    function cards(s) {
      function c(n, l, hot) { return '<div style="flex:1 1 110px;min-width:100px;padding:10px;border-radius:12px;background:' + (hot ? '#FFF4E5' : '#F1F5FA') + ';border:1.5px solid ' + (hot ? '#F28C28' : '#dfe6ef') + ';text-align:center"><div style="font-size:22px;font-weight:800;color:#0B1F3A">' + esc(n) + '</div><div style="font-size:12px;color:#556">' + esc(T(l)) + '</div></div>'; }
      return '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">' + c(s.fresh, '🆕 नई', s.fresh > 0) + c(s.due, '📞 आज Follow-up', s.due > 0) + c(s.orders7, '✅ इस हफ़्ते Order', false) + c(s.open, '📂 खुली', false) + c(s.noProvider, '🌱 कारीगर/Teacher नहीं', false) + '</div>';
    }
    function tplFor(d, key, svc) {
      var f = null; (d.templates || []).forEach(function (t) { if (t.key === key && t.service === svc) f = t; });
      if (!f) (d.templates || []).forEach(function (t) { if (t.key === key && t.service === 'all' && !f) f = t; });
      return f ? f.text : '';
    }
    function fill(txt, L) { return txt.replace(/\{नाम\}/g, (L.name || '').split(' ')[0] || L.name).replace(/\{काम\}/g, L.kind).replace(/\{जगह\}/g, L.area || L.district).replace(/\{N\}/g, String(L.n || '')); }
    function wa(L, key) { var t = fill(tplFor(S.data, key, L.service), L); return 'https://wa.me/91' + esc(L.mobile) + '?text=' + encodeURIComponent(t); }
    function lead(L) {
      var d = S.data, sel = (d.statuses || []).map(function (s) { return '<option value="' + esc(s) + '"' + (s === L.status ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('');
      var hot = L.next && L.next <= d.today && L.status !== 'काम हो गया' && L.status !== 'बंद' && !L.stop;
      var h = '<div class="ld-card" data-id="' + esc(L.id) + '" style="border:1.5px solid ' + (hot ? '#F28C28' : '#dfe6ef') + ';border-radius:12px;padding:10px 12px;margin-bottom:10px;background:' + (hot ? '#FFFBF3;color:#1C2333' : 'transparent') + '">';
      h += '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>' + (ICON[L.service] || '📋') + ' ' + esc(L.kind) + ' <span style="font-weight:600;color:#556">· ' + esc(L.area ? L.area + ', ' : '') + esc(L.district) + '</span></b><span style="font-size:12px;color:#556">' + esc(L.id) + ' · ' + esc(SVC[L.service] || L.service) + ' · ' + esc(L.created) + '</span></div>';
      if (L.purged) return h + '<p style="margin:6px 0 0;color:#667;font-size:13px">🗑️ ' + esc(T('पुरानी Lead — नाम / Mobile नियम के अनुसार मिट चुके हैं।')) + '</p></div>';
      h += '<div style="margin:5px 0;font-size:14px">👤 <b>' + esc(L.name) + '</b> · ' + esc(T('चाहिए')) + ': ' + esc(L.when) + (L.msg ? ' · “' + esc(L.msg) + '”' : '') + '</div>';
      h += '<div style="font-size:12.5px;color:#556;margin-bottom:6px">' + (L.n > 0 ? '✅ ' + esc(T('Lead के समय इलाक़े में')) + ' ' + L.n + ' ' + esc(T('उपलब्ध थे')) : '🌱 ' + esc(T('उस समय इलाक़े में कोई नहीं था'))) + (L.source ? ' · src: ' + esc(L.source) : '') + (L.staff ? ' · Staff: ' + esc(L.staff) : '') + (L.assigned ? ' · ➡️ ' + esc(L.assigned) : '') + (L.order ? ' · 🧾 ' + esc(L.order) + (L.orderPaid ? ' (Paid)' : ' (Payment बाक़ी)') : '') + '</div>';
      h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><a href="tel:+91' + esc(L.mobile) + '" style="' + BTN_B + 'text-decoration:none">📞 ' + esc(L.mobile) + '</a>' +
        [['d0', '💬 अभी'], ['d1', '💬 1 दिन'], ['d3', '💬 3 दिन'], ['d7', '💬 7 दिन'], ['rate', '⭐ Rating']].map(function (k) { return '<a data-wa="' + k[0] + '" href="' + wa(L, k[0]) + '" target="_blank" rel="noopener" style="' + BTN_G + 'text-decoration:none">' + esc(T(k[1])) + '</a>'; }).join('') + '</div>';
      h += '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><select class="ld-st" style="' + INP + '">' + sel + '</select>' +
        '<label style="font-size:12.5px;color:#556">' + esc(T('अगला Follow-up')) + ' <input class="ld-nx" type="date" value="' + esc(L.next) + '" style="' + INP + '"></label>' +
        '<button type="button" data-act="q" data-d="1" style="' + BTN + '">+1</button><button type="button" data-act="q" data-d="3" style="' + BTN + '">+3</button><button type="button" data-act="q" data-d="7" style="' + BTN + '">+7</button></div>';
      h += '<textarea class="ld-note" rows="2" maxlength="300" placeholder="' + esc(T('Note (क्या बात हुई)')) + '" style="' + INP + 'width:100%;margin-top:6px;resize:vertical">' + esc(L.note) + '</textarea>';
      h += '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px"><button type="button" data-act="save" style="' + BTN_B + '">💾 ' + esc(T('सेव')) + '</button>';
      if (isAdmin && d.staff) h += '<select class="ld-as" style="' + INP + '"><option value="">➡️ ' + esc(T('Staff को सौंपें')) + '</option>' + d.staff.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === L.assigned ? ' selected' : '') + '>' + esc(s.id + (s.name && s.name !== s.id ? ' — ' + s.name : '')) + '</option>'; }).join('') + '</select>';
      h += '<button type="button" data-act="stop" style="' + BTN_R + '">🚫 ' + esc(T('ग्राहक ने मना किया (STOP)')) + '</button><span class="ld-msg" style="font-size:13px;font-weight:700"></span></div></div>';
      return h;
    }
    function draw() {
      var d = S.data, h = '';
      if (isAdmin) h += '<div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap"><button type="button" data-tab="list" style="' + (S.tab === 'list' ? BTN_B : BTN) + '">📋 ' + esc(T('Leads')) + '</button><button type="button" data-tab="funnel" style="' + (S.tab === 'funnel' ? BTN_B : BTN) + '">📊 ' + esc(T('Funnel')) + '</button><button type="button" data-tab="tpl" style="' + (S.tab === 'tpl' ? BTN_B : BTN) + '">✍️ ' + esc(T('WhatsApp संदेश')) + '</button></div>';
      if (S.tab !== 'list') { root.innerHTML = h + '<div id="ldSub"></div>'; bindTabs(); (S.tab === 'funnel' ? funnel : tpl)(root.querySelector('#ldSub')); return; }
      h += cards(d.summary);
      h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px"><select id="ldFs" style="' + INP + '"><option value="">' + esc(T('सभी सेवाएँ')) + '</option>' + ['home', 'rent', 'tut'].map(function (s) { return '<option value="' + s + '"' + (S.svc === s ? ' selected' : '') + '>' + ICON[s] + ' ' + SVC[s] + '</option>'; }).join('') + '</select>' +
        '<select id="ldFt" style="' + INP + '"><option value="OPEN"' + (S.status === 'OPEN' ? ' selected' : '') + '>' + esc(T('खुली Leads')) + '</option><option value=""' + (S.status === '' ? ' selected' : '') + '>' + esc(T('सभी')) + '</option>' + (d.statuses || []).map(function (s) { return '<option value="' + esc(s) + '"' + (S.status === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select>' +
        '<label style="display:flex;align-items:center;gap:4px;font-size:13.5px"><input id="ldDue" type="checkbox"' + (S.due ? ' checked' : '') + '> 📞 ' + esc(T('सिर्फ़ आज Follow-up')) + '</label>' +
        '<input id="ldQ" type="search" value="' + esc(S.q) + '" placeholder="🔍 ' + esc(T('नाम / Mobile / ज़िला')) + '" style="' + INP + 'flex:1;min-width:140px"><button type="button" id="ldGo" style="' + BTN + '">🔄</button></div>';
      h += d.leads.length ? d.leads.map(lead).join('') : '<p style="padding:14px;color:#556">' + esc(T('इस फ़िल्टर में कोई Lead नहीं है।')) + '</p>';
      if (d.truncated) h += '<p style="color:#7a4b00;font-size:13px">' + esc(T('सिर्फ़ ताज़ा 400 Leads दिख रही हैं — फ़िल्टर / खोज से सीमित करें।')) + '</p>';
      root.innerHTML = h; bindTabs(); bindList();
    }
    function bindTabs() { Array.prototype.forEach.call(root.querySelectorAll('[data-tab]'), function (b) { b.onclick = function () { S.tab = b.getAttribute('data-tab'); if (S.tab === 'list') load(); else draw(); }; }); }
    function bindList() {
      function reload() { S.svc = root.querySelector('#ldFs').value; S.status = root.querySelector('#ldFt').value; S.due = root.querySelector('#ldDue').checked; S.q = root.querySelector('#ldQ').value.trim(); load(); }
      ['#ldFs', '#ldFt', '#ldDue'].forEach(function (q) { root.querySelector(q).onchange = reload; });
      root.querySelector('#ldGo').onclick = reload; root.querySelector('#ldQ').onkeydown = function (e) { if (e.key === 'Enter') reload(); };
      Array.prototype.forEach.call(root.querySelectorAll('.ld-card'), function (card) {
        var id = card.getAttribute('data-id'), msg = card.querySelector('.ld-msg');
        function say(t, ok) { if (msg) { msg.textContent = t; msg.style.color = ok ? '#1b7f3b' : '#a12a1f'; } }
        function upd(r) { if (r && r.status === 'ok') { say('✅ ' + T('सेव हो गया'), true); S.data.leads = S.data.leads.map(function (x) { return x.id === id ? r.lead : x; }); } else say((r && r.message) || T('सेव नहीं हुआ'), false); }
        Array.prototype.forEach.call(card.querySelectorAll('[data-act="q"]'), function (b) { b.onclick = function () { card.querySelector('.ld-nx').value = dayPlus(+b.getAttribute('data-d')); }; });
        card.querySelector('[data-act="save"]').onclick = function () {
          post(merge({ action: 'hlset', id: id, status: card.querySelector('.ld-st').value, next: card.querySelector('.ld-nx').value, note: card.querySelector('.ld-note').value.trim() }, A())).then(function (r) { upd(r); if (r && r.status === 'ok') setTimeout(load, 700); });
        };
        var stop = card.querySelector('[data-act="stop"]'), armed = null;
        stop.onclick = function () {
          if (!armed) { stop.textContent = '⚠️ ' + T('पक्का? दोबारा दबाएँ'); armed = setTimeout(function () { armed = null; stop.textContent = '🚫 ' + T('ग्राहक ने मना किया (STOP)'); }, 4000); return; }
          clearTimeout(armed); post(merge({ action: 'hlset', id: id, stop: '1' }, A())).then(function (r) { upd(r); if (r && r.status === 'ok') setTimeout(load, 700); });
        };
        var as = card.querySelector('.ld-as'); if (as) as.onchange = function () { post(merge({ action: 'hlassign', id: id, to: as.value }, A())).then(upd); };
      });
    }

    /* ---------- 📊 Funnel (Admin) ---------- */
    function funnel(el) {
      el.innerHTML = '<p>⏳ ...</p>';
      var days = S.days || 30;
      post(merge({ action: 'hlfunnel', days: days }, A())).then(function (f) {
        if (!f || f.status !== 'ok') { el.innerHTML = '<p style="color:#a12a1f">' + esc((f && f.message) || T('Funnel नहीं खुल सका।')) + '</p>'; return; }
        var t = f.total;
        function pct(a, b) { return b ? Math.round(a * 100 / b) + '%' : '—'; }
        function box(n, l, sub) { return '<div style="flex:1 1 110px;padding:10px;border-radius:12px;background:#F1F5FA;border:1.5px solid #dfe6ef;text-align:center"><div style="font-size:22px;font-weight:800;color:#0B1F3A">' + esc(n) + '</div><div style="font-size:12px;color:#556">' + esc(T(l)) + '</div>' + (sub ? '<div style="font-size:11.5px;color:#1b7f3b;font-weight:700">' + esc(sub) + '</div>' : '') + '</div>'; }
        function tbl(title, rows, showVisits) {
          if (!rows.length) return '';
          return '<h4 style="margin:12px 0 4px">' + esc(T(title)) + '</h4><div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;font-size:13px"><tr style="background:#0B1F3A;color:#fff"><th style="text-align:left;padding:5px">' + esc(T('नाम')) + '</th>' + (showVisits ? '<th>👁️ Visit</th>' : '') + '<th>Lead</th><th>' + esc(T('Order (Paid)')) + '</th><th>' + esc(T('काम हुआ')) + '</th><th>' + esc(T('बंद')) + '</th><th>' + esc(T('इलाक़े में कोई नहीं')) + '</th><th>Lead→Order</th></tr>' +
            rows.map(function (r) { return '<tr style="border-bottom:1px solid #dfe6ef"><td style="padding:5px;font-weight:700">' + esc(r.name) + '</td>' + (showVisits ? '<td style="text-align:center">' + esc(r.visits == null ? '—' : r.visits) + '</td>' : '') + '<td style="text-align:center">' + r.leads + '</td><td style="text-align:center">' + r.ordered + '</td><td style="text-align:center">' + r.done + '</td><td style="text-align:center">' + r.closed + '</td><td style="text-align:center">' + r.noProvider + '</td><td style="text-align:center">' + pct(r.ordered, r.leads) + '</td></tr>'; }).join('') + '</table></div>';
        }
        var h = '<div style="display:flex;gap:6px;margin-bottom:8px;align-items:center">' + [7, 30, 90, 365].map(function (n) { return '<button type="button" data-days="' + n + '" style="' + (days === n ? BTN_B : BTN) + '">' + n + ' ' + esc(T('दिन')) + '</button>'; }).join('') + '</div>';
        h += '<div style="display:flex;gap:8px;flex-wrap:wrap">' + (f.visitsKnown ? box(t.visits, '👁️ Link Visit', '') : '') + box(t.leads, '📝 Lead', f.visitsKnown ? pct(t.leads, t.visits) + ' ' + T('Visit से') : '') + box(t.ordered, '💳 Order (Paid)', pct(t.ordered, t.leads) + ' ' + T('Lead से')) + box(t.done, '✅ काम हुआ', pct(t.done, t.ordered) + ' ' + T('Order से')) + box(t.noProvider, '🌱 इलाक़े में कोई नहीं', pct(t.noProvider, t.leads)) + '</div>';
        h += tbl('Source (src) के हिसाब से', f.bySource, true) + tbl('Staff के हिसाब से', f.byStaff, true) + tbl('सेवा के हिसाब से', f.byService.map(function (r) { return merge(r, { name: ({ home: 'Home Service', rent: 'For Rent', tut: 'Tution' })[r.name] || r.name }); }), false);
        if (f.gaps.length) h += '<h4 style="margin:12px 0 4px">🌱 ' + esc(T('कहाँ कारीगर / देने वाले / Teacher जोड़ने हैं (जहाँ Lead आई पर कोई नहीं था)')) + '</h4><ul style="margin:0;padding-left:18px;font-size:13.5px">' + f.gaps.map(function (g) { return '<li>' + (ICON[g.service] || '') + ' <b>' + esc(g.kind) + '</b> — ' + esc(g.district) + ' : ' + g.n + ' Lead</li>'; }).join('') + '</ul>';
        h += '<p style="font-size:12px;color:#667;margin-top:10px">' + esc(T('Funnel में किसी का नाम / Mobile नहीं दिखता — सिर्फ़ गिनती।')) + '</p>';
        el.innerHTML = h;
        Array.prototype.forEach.call(el.querySelectorAll('[data-days]'), function (b) { b.onclick = function () { S.days = +b.getAttribute('data-days'); funnel(el); }; });
      });
    }

    /* ---------- ✍️ WhatsApp संदेश बदलना (Admin) ---------- */
    function tpl(el) {
      var KEYS = [['d0', 'तुरंत (दिन 0)'], ['d1', '1 दिन बाद'], ['d3', '3 दिन बाद'], ['d7', '7 दिन बाद'], ['rate', 'काम के बाद Rating माँगना']];
      var h = '<p style="font-size:13.5px;color:#556;margin:0 0 8px">' + esc(T('इन शब्दों की जगह अपने-आप भरेगा: {नाम}  {काम}  {जगह}  {N}। "सभी" = हर सेवा के लिए; किसी सेवा का अलग संदेश रखा तो वही चलेगा।')) + '</p>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><select id="tpK" style="' + INP + '">' + KEYS.map(function (k) { return '<option value="' + k[0] + '">' + esc(T(k[1])) + '</option>'; }).join('') + '</select>' +
        '<select id="tpS" style="' + INP + '"><option value="all">' + esc(T('सभी सेवाएँ')) + '</option><option value="home">🏠 Home Service</option><option value="rent">📦 For Rent</option><option value="tut">📚 Tution</option></select></div>' +
        '<textarea id="tpT" rows="4" maxlength="500" style="' + INP + 'width:100%;resize:vertical"></textarea><div style="margin-top:6px"><button type="button" id="tpSave" style="' + BTN_B + '">💾 ' + esc(T('संदेश सेव करें')) + '</button> <span id="tpMsg" style="font-size:13px;font-weight:700"></span></div>';
      el.innerHTML = h;
      var cur = S.data.templates || [];
      function show() { var k = el.querySelector('#tpK').value, s = el.querySelector('#tpS').value, f = null; cur.forEach(function (t) { if (t.key === k && t.service === s) f = t; }); el.querySelector('#tpT').value = f ? f.text : ''; el.querySelector('#tpT').placeholder = f ? '' : T('इस सेवा के लिए अलग संदेश नहीं है — "सभी सेवाएँ" वाला चलेगा। नया लिखने के लिए यहाँ लिखें।'); }
      el.querySelector('#tpK').onchange = show; el.querySelector('#tpS').onchange = show; show();
      el.querySelector('#tpSave').onclick = function () {
        var m = el.querySelector('#tpMsg');
        post(merge({ action: 'hltpl', key: el.querySelector('#tpK').value, service: el.querySelector('#tpS').value, text: el.querySelector('#tpT').value.trim() }, A())).then(function (r) {
          if (r && r.status === 'ok') { cur = r.templates; S.data.templates = r.templates; m.textContent = '✅ ' + T('सेव हो गया'); m.style.color = '#1b7f3b'; } else { m.textContent = (r && r.message) || T('सेव नहीं हुआ'); m.style.color = '#a12a1f'; }
        });
      };
    }
    load();
  }

  window.ekvLeads = { render: render };
  window.axLeadsOpen = function () { var r = document.getElementById('axLeadsRoot'); if (!window.ekveeraAdminPassword) { if (r) r.innerHTML = '<p style="color:#a12a1f">' + esc(T('पहले Admin Login करें।')) + '</p>'; return; } render(r, function () { return { password: window.ekveeraAdminPassword }; }, true); };
})();
