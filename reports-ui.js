/* EkVeera — 📊 Reports (v58) — Company ↔ Candidate Requests  +  Home Service / For Rent / Tution ke Order & Payment
   Server: EkVeera_Reports.gs (actions: rpmatch, rporder — dono POST).  ekvReports.render(el, getAuth, isAdmin)
   • Admin: sab Rows + dono Staff ke Code + Staff-wise ginti.   • Staff: sirf apni (aur Team ki) Company / Candidate / Provider; dusre ka Naam-Mobile nahi.
   • "⬇️ Excel" — .xlsx (library pehli baar apne-aap judti hai); na chale to .csv.  */
(function () {
  'use strict';
  var T = function (s) { try { return typeof __t === 'function' ? __t(s) : s; } catch (e) { return s; } };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var BTN = 'padding:8px 12px;border-radius:9px;border:1px solid #cfd6e0;background:#fff;color:#1C2333;font-weight:700;font-size:13px;cursor:pointer;font-family:inherit;';
  var BTN_ON = BTN.replace('background:#fff;color:#1C2333', 'background:#0B1F3A;color:#fff') + 'border-color:#0B1F3A;';
  var BTN_G = BTN.replace('background:#fff;color:#1C2333', 'background:#1b7f3b;color:#fff') + 'border-color:#1b7f3b;';
  var INP = 'box-sizing:border-box;padding:8px;border:1px solid #cfd6e0;border-radius:8px;font-size:14px;font-family:inherit;background:#fff;color:#1C2333;';
  var TH = 'text-align:left;padding:7px 8px;background:#0B1F3A;color:#fff;font-size:12.5px;white-space:nowrap;', TD = 'padding:7px 8px;border-bottom:1px solid #e3e8ef;font-size:13px;vertical-align:top;';
  function post(o) { return Promise.resolve().then(function () { return vcSecurePost(o); }).catch(function () { return { status: 'error', message: T('Internet चेक करके दोबारा कोशिश करें।') }; }); }
  function merge(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }

  function loadXlsx() {
    return new Promise(function (res) {
      if (window.XLSX) return res(window.XLSX);
      var s = document.createElement('script'); s.src = 'vendor/xlsx.full.min.js'; s.onload = function () { res(window.XLSX || null); }; s.onerror = function () { res(null); }; document.head.appendChild(s);
    });
  }
  function download(name, sheets) {                              // sheets = [{name, rows:[{col:val}]}]
    var stamp = new Date().toISOString().slice(0, 10);
    return loadXlsx().then(function (X) {
      if (X) {
        try {
          var wb = X.utils.book_new();
          sheets.forEach(function (s) { var ws = X.utils.json_to_sheet(s.rows.length ? s.rows : [{ 'Info': T('कोई Row नहीं') }]); X.utils.book_append_sheet(wb, ws, s.name.slice(0, 31)); });
          X.writeFile(wb, 'EkVeera_' + name + '_' + stamp + '.xlsx'); return 'xlsx';
        } catch (e) { /* neeche CSV */ }
      }
      var s0 = sheets[0], cols = s0.rows.length ? Object.keys(s0.rows[0]) : ['Info'];
      var lines = [cols.join(',')].concat(s0.rows.map(function (r) { return cols.map(function (c) { return '"' + String(r[c] == null ? '' : r[c]).replace(/"/g, '""') + '"'; }).join(','); }));
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })); a.download = 'EkVeera_' + name + '_' + stamp + '.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); return 'csv';
    });
  }
  function who(x, admin) {                                       // ek taraf ka dabba: ID + (Naam, Mobile, Sheher agar dikhana hai)
    if (!x) return '';
    var t = '<b>' + esc(x.id) + '</b>';
    if (x.name) t += '<br>' + esc(x.name);
    if (x.mobile) t += '<br><a href="tel:' + esc(x.mobile) + '" style="color:#0B5CAD">' + esc(x.mobile) + '</a>';
    if (x.city) t += '<br><span style="opacity:.75">' + esc(x.city) + '</span>';
    return t;
  }
  function card(n, l) { return '<div style="flex:1 1 110px;min-width:105px;padding:10px;border-radius:12px;background:#F2F6FB;color:#1C2333;text-align:center"><div style="font-size:21px;font-weight:800">' + esc(n) + '</div><div style="font-size:12px">' + esc(l) + '</div></div>'; }

  function render(el, getAuth, isAdmin) {
    if (!el) return;
    var S = { tab: 'match', dir: '', q: '', svc: '', pay: '', data: {} };
    function A() { return getAuth(); }
    function tabs() {
      return '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px"><button type="button" data-t="match" style="' + (S.tab === 'match' ? BTN_ON : BTN) + '">🤝 ' + esc(T('Company ↔ Candidate')) + '</button>' +
        '<button type="button" data-t="order" style="' + (S.tab === 'order' ? BTN_ON : BTN) + '">🧾 ' + esc(T('Home / Rent / Tution — Order & Payment')) + '</button></div>';
    }
    function shell(body) {
      el.innerHTML = tabs() + '<div id="rpBody">' + body + '</div>';
      [].forEach.call(el.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { S.tab = b.getAttribute('data-t'); load(); }; });
    }
    function load() {
      var act = S.tab === 'match' ? 'rpmatch' : 'rporder';
      shell('<p>⏳ ' + esc(T('आ रहा है...')) + '</p>');
      post(merge({ action: act }, A())).then(function (d) {
        if (!d || d.status !== 'ok') { shell('<p style="color:#a12a1f">' + esc((d && d.message) || T('अभी नहीं खुल सका।')) + '</p>'); return; }
        S.data[S.tab] = d; draw();
      });
    }
    function draw() { if (S.tab === 'match') drawMatch(); else drawOrder(); }

    function matchRows(d) {
      var q = S.q.toLowerCase();
      return d.items.filter(function (x) {
        if (S.dir && x.dir.indexOf(S.dir) !== 0) return false;
        if (!q) return true;
        return [x.id, x.title, x.status, x.company.id, x.company.name, x.candidate.id, x.candidate.name, x.companyStaff, x.candidateStaff].join(' ').toLowerCase().indexOf(q) > -1;
      });
    }
    function drawMatch() {
      var d = S.data.match, s = d.summary, rows = matchRows(d);
      var h = '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">' + card(s.total, T('कुल')) + card(s.c2k, T('Company → Candidate')) + card(s.k2c, T('Candidate → Company')) + card(s.accepted, T('Accept')) + card(s.pending, T('जवाब बाकी')) + card(s.declined, T('मना')) + '</div>';
      h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><select id="rpDir" style="' + INP + '"><option value="">' + esc(T('सभी दिशा')) + '</option><option value="Company"' + (S.dir === 'Company' ? ' selected' : '') + '>Company → Candidate</option><option value="Candidate"' + (S.dir === 'Candidate' ? ' selected' : '') + '>Candidate → Company</option></select>' +
        '<input id="rpQ" placeholder="' + esc(T('खोजें (ID / नाम / Job / Staff)')) + '" value="' + esc(S.q) + '" style="' + INP + 'flex:1 1 180px">' +
        '<button type="button" id="rpX" style="' + BTN_G + '">⬇️ ' + esc(T('Excel')) + '</button><button type="button" id="rpR" style="' + BTN + '">🔄</button></div>';
      if (!isAdmin) h += '<p style="font-size:12.5px;opacity:.8;margin:0 0 8px">🔒 ' + esc(T('आपको सिर्फ़ अपनी (और अपनी Team की) Company / Candidate की पूरी जानकारी दिखती है; दूसरी तरफ़ सिर्फ़ ID।')) + '</p>';
      h += '<div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;min-width:' + (isAdmin ? 900 : 720) + 'px"><thead><tr><th style="' + TH + '">' + esc(T('तारीख़')) + '</th><th style="' + TH + '">' + esc(T('दिशा')) + '</th><th style="' + TH + '">Company</th><th style="' + TH + '">Candidate</th><th style="' + TH + '">Job</th><th style="' + TH + '">Status</th>' +
        (isAdmin ? '<th style="' + TH + '">Company Staff</th><th style="' + TH + '">Candidate Staff</th>' : '<th style="' + TH + '">' + esc(T('आपका')) + '</th>') + '</tr></thead><tbody>';
      rows.forEach(function (x) {
        h += '<tr><td style="' + TD + '">' + esc(x.when) + '<br><span style="opacity:.7;font-size:11.5px">' + esc(x.id) + '</span></td><td style="' + TD + '">' + esc(x.dir) + '</td><td style="' + TD + '">' + who(x.company) + '</td><td style="' + TD + '">' + who(x.candidate) + '</td><td style="' + TD + '">' + esc(x.title) + '</td><td style="' + TD + '">' + esc(x.status) + '</td>' +
          (isAdmin ? '<td style="' + TD + '">' + esc(x.companyStaff || '—') + '</td><td style="' + TD + '">' + esc(x.candidateStaff || '—') + '</td>' : '<td style="' + TD + '">' + (x.mineCompany ? '🏢 Company ' : '') + (x.mineCandidate ? '👤 Candidate' : '') + '</td>') + '</tr>';
      });
      h += '</tbody></table></div>' + (rows.length ? '' : '<p>' + esc(T('कोई Row नहीं।')) + '</p>') + (d.truncated ? '<p style="font-size:12px">' + esc(T('सबसे नई 3000 Rows दिख रही हैं।')) + '</p>' : '');
      if (isAdmin && d.byStaff && d.byStaff.length) {
        h += '<h4 style="margin:16px 0 6px">' + esc(T('Staff-wise ginti')) + '</h4><div style="overflow-x:auto"><table style="border-collapse:collapse;min-width:360px"><thead><tr><th style="' + TH + '">Staff</th><th style="' + TH + '">' + esc(T('उसकी Company की Rows')) + '</th><th style="' + TH + '">' + esc(T('उसके Candidate की Rows')) + '</th></tr></thead><tbody>' +
          d.byStaff.map(function (b) { return '<tr><td style="' + TD + '">' + esc(b.staff) + '</td><td style="' + TD + '">' + b.asCompany + '</td><td style="' + TD + '">' + b.asCandidate + '</td></tr>'; }).join('') + '</tbody></table></div>';
      }
      h += '<p style="font-size:12px;opacity:.75;margin-top:8px">' + esc(T('अपडेट:')) + ' ' + esc(d.at) + '</p>';
      shell(h);
      var dr = el.querySelector('#rpDir'), q = el.querySelector('#rpQ');
      dr.onchange = function () { S.dir = dr.value; drawMatch(); };
      q.oninput = function () { S.q = q.value; var pos = q.selectionStart; drawMatch(); var q2 = el.querySelector('#rpQ'); q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (e) {} };
      el.querySelector('#rpR').onclick = load;
      el.querySelector('#rpX').onclick = function () {
        var out = rows.map(function (x) {
          var o = { 'Date': x.when, 'Direction': x.dir, 'Request/Application ID': x.id, 'Job Title': x.title, 'Vacancy': x.vacancy, 'Status': x.status,
            'Company ID': x.company.id, 'Company Name': x.company.name, 'Company Mobile': x.company.mobile, 'Company City': x.company.city,
            'Candidate ID': x.candidate.id, 'Candidate Name': x.candidate.name, 'Candidate Mobile': x.candidate.mobile, 'Candidate City': x.candidate.city };
          if (isAdmin) { o['Company Staff'] = x.companyStaff; o['Candidate Staff'] = x.candidateStaff; } else { o['Mine'] = (x.mineCompany ? 'Company ' : '') + (x.mineCandidate ? 'Candidate' : ''); }
          return o;
        });
        var sh = [{ name: 'Company-Candidate', rows: out }];
        if (isAdmin && d.byStaff) sh.push({ name: 'Staff-wise', rows: d.byStaff.map(function (b) { return { 'Staff': b.staff, 'Company Rows': b.asCompany, 'Candidate Rows': b.asCandidate }; }) });
        download('Company_Candidate', sh);
      };
    }

    function drawOrder() {
      var d = S.data.order, rows = d.items.filter(function (x) {
        if (S.svc && x.svc !== S.svc) return false; if (S.pay && x.status !== S.pay) return false;
        var q = S.q.toLowerCase(); return !q || [x.orderId, x.providerId, x.providerName, x.customerName, x.customerMobile, x.providerStaff].join(' ').toLowerCase().indexOf(q) > -1;
      });
      var h = '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">';
      d.services.forEach(function (s) {
        h += '<div style="flex:1 1 220px;padding:12px;border-radius:14px;background:#F2F6FB;color:#1C2333"><b>' + ({ home: '🏠', rent: '📦', tut: '📚' }[s.key]) + ' ' + esc(s.label) + '</b>' +
          '<div style="font-size:13px;line-height:1.7;margin-top:4px">' + esc(T('Provider')) + ': <b>' + s.providers + '</b> (' + esc(T('Paid')) + ' ' + s.providersPaid + ')<br>' + esc(T('Leads')) + ': <b>' + s.leads + '</b> → ' + esc(T('Order')) + ' ' + s.leadsOrdered +
          '<br>' + esc(T('ग्राहक')) + ': <b>' + s.customers + '</b> · Order: <b>' + s.orders + '</b><br>✅ ' + esc(T('Paid')) + ' <b>' + s.ordersPaid + '</b> · ⏳ ' + esc(T('बाकी')) + ' <b>' + s.ordersUnpaid + '</b><br>₹ <b>' + s.amountPaid + '</b></div></div>';
      });
      h += '</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><select id="rpSvc" style="' + INP + '"><option value="">' + esc(T('सभी सेवा')) + '</option><option value="home">Home Service</option><option value="rent">For Rent</option><option value="tut">Tution</option></select>' +
        '<select id="rpPay" style="' + INP + '"><option value="">' + esc(T('सभी Payment')) + '</option><option value="Paid">Paid</option><option value="Baaki">' + esc(T('बाकी')) + '</option></select>' +
        '<input id="rpQ" placeholder="' + esc(T('खोजें')) + '" value="' + esc(S.q) + '" style="' + INP + 'flex:1 1 150px"><button type="button" id="rpX" style="' + BTN_G + '">⬇️ ' + esc(T('Excel')) + '</button><button type="button" id="rpR" style="' + BTN + '">🔄</button></div>';
      if (!isAdmin) h += '<p style="font-size:12.5px;opacity:.8;margin:0 0 8px">🔒 ' + esc(T('सिर्फ़ आपके (और आपकी Team के) Providers के Order। ग्राहक का नाम / Mobile Staff को नहीं दिखता।')) + '</p>';
      h += '<div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;min-width:' + (isAdmin ? 900 : 560) + 'px"><thead><tr><th style="' + TH + '">Order</th><th style="' + TH + '">' + esc(T('सेवा')) + '</th><th style="' + TH + '">Provider</th>' + (isAdmin ? '<th style="' + TH + '">' + esc(T('ग्राहक')) + '</th><th style="' + TH + '">Provider Staff</th>' : '') + '<th style="' + TH + '">₹</th><th style="' + TH + '">Status</th><th style="' + TH + '">' + esc(T('तारीख़')) + '</th></tr></thead><tbody>';
      rows.forEach(function (x) {
        h += '<tr><td style="' + TD + '">' + esc(x.orderId) + '</td><td style="' + TD + '">' + esc(x.label) + '</td><td style="' + TD + '"><b>' + esc(x.providerId) + '</b><br>' + esc(x.providerName) + '</td>' +
          (isAdmin ? '<td style="' + TD + '">' + esc(x.customerName) + '<br>' + (x.customerMobile ? '<a href="tel:' + esc(x.customerMobile) + '" style="color:#0B5CAD">' + esc(x.customerMobile) + '</a>' : '') + '</td><td style="' + TD + '">' + esc(x.providerStaff || '—') + '</td>' : '') +
          '<td style="' + TD + '">' + esc(x.amount) + '</td><td style="' + TD + '">' + (x.status === 'Paid' ? '✅ Paid' : '⏳ ' + esc(T('बाकी'))) + '</td><td style="' + TD + '">' + esc(x.orderedAt) + (x.paidAt ? '<br><span style="opacity:.7;font-size:11.5px">Paid: ' + esc(x.paidAt) + '</span>' : '') + '</td></tr>';
      });
      h += '</tbody></table></div>' + (rows.length ? '' : '<p>' + esc(T('कोई Order नहीं।')) + '</p>');
      if (isAdmin && d.byStaff && d.byStaff.length) {
        h += '<h4 style="margin:16px 0 6px">' + esc(T('Staff-wise (Provider के Staff के हिसाब से)')) + '</h4><div style="overflow-x:auto"><table style="border-collapse:collapse;min-width:380px"><thead><tr><th style="' + TH + '">Staff</th><th style="' + TH + '">Order</th><th style="' + TH + '">Paid</th><th style="' + TH + '">₹</th></tr></thead><tbody>' +
          d.byStaff.map(function (b) { return '<tr><td style="' + TD + '">' + esc(b.staff) + '</td><td style="' + TD + '">' + b.orders + '</td><td style="' + TD + '">' + b.paid + '</td><td style="' + TD + '">' + b.amount + '</td></tr>'; }).join('') + '</tbody></table></div>';
      }
      h += '<p style="font-size:12px;opacity:.75;margin-top:8px">' + esc(T('अपडेट:')) + ' ' + esc(d.at) + '</p>';
      shell(h);
      var sv = el.querySelector('#rpSvc'), py = el.querySelector('#rpPay'), q = el.querySelector('#rpQ'); sv.value = S.svc; py.value = S.pay;
      sv.onchange = function () { S.svc = sv.value; drawOrder(); }; py.onchange = function () { S.pay = py.value; drawOrder(); };
      q.oninput = function () { S.q = q.value; var pos = q.selectionStart; drawOrder(); var q2 = el.querySelector('#rpQ'); q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (e) {} };
      el.querySelector('#rpR').onclick = load;
      el.querySelector('#rpX').onclick = function () {
        var out = rows.map(function (x) {
          var o = { 'Order ID': x.orderId, 'Service': x.label, 'Provider ID': x.providerId, 'Provider Name': x.providerName };
          if (isAdmin) { o['Customer Name'] = x.customerName; o['Customer Mobile'] = x.customerMobile; o['Provider Staff'] = x.providerStaff; }
          o['Amount'] = x.amount; o['Status'] = x.status; o['Ordered At'] = x.orderedAt; o['Paid At'] = x.paidAt; return o;
        });
        var sh = [{ name: 'Orders', rows: out }, { name: 'Summary', rows: d.services.map(function (s) { return { 'Service': s.label, 'Providers': s.providers, 'Providers Paid': s.providersPaid, 'Leads': s.leads, 'Leads Ordered': s.leadsOrdered, 'Customers': s.customers, 'Orders': s.orders, 'Orders Paid': s.ordersPaid, 'Orders Unpaid': s.ordersUnpaid, 'Amount Paid': s.amountPaid }; }) }];
        if (isAdmin && d.byStaff) sh.push({ name: 'Staff-wise', rows: d.byStaff.map(function (b) { return { 'Staff': b.staff, 'Orders': b.orders, 'Paid': b.paid, 'Amount': b.amount }; }) });
        download('Service_Orders', sh);
      };
    }
    load();
  }
  window.ekvReports = { render: render };
  window.axReportsOpen = function () {
    var r = document.getElementById('axReportsRoot'); if (!r) return;
    if (!window.ekveeraAdminPassword) { r.innerHTML = '<p style="color:#a12a1f">' + esc(T('पहले Admin Login करें।')) + '</p>'; return; }
    render(r, function () { return { password: window.ekveeraAdminPassword }; }, true);
  };
})();
