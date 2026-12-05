/* EkVeera — Call Center Book (₹29, Razorpay, sirf EK baar Download)
   Sab niyam Server (EkVeera_Book.gs) jaanchta hai. Yahan sirf Form, Payment ka intezaar aur Download dikhaya jata hai.
   Book file website par ENCRYPTED hai; Chaabi Server tabhi deta hai jab ₹29 Razorpay se verify ho jaye. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  if (!$('book')) return;
  var KEY = 'ekv_book_order', poll = null, busy = false;
  function say(t, kind) {
    var m = $('bkMsg'); if (!m) return;
    m.className = 'bk-msg' + (kind ? ' ' + kind : ''); m.textContent = t || '';
  }
  function show(step) {
    ['Form', 'Pay', 'Dl', 'Done'].forEach(function (s) { var el = $('bkStep' + s); if (el) el.hidden = (s !== step); });
  }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(o) { try { if (o) localStorage.setItem(KEY, JSON.stringify(o)); else localStorage.removeItem(KEY); } catch (e) {} }
  function langName(l) { return l === 'en' ? 'English' : __t('हिंदी'); }
  function stopPoll() { if (poll) { clearInterval(poll); poll = null; } }

  async function api(params) {
    var d = await vcSecurePost(params);
    return d || { status: 'error' };
  }
  async function refresh(o, quiet) {
    if (!o) return;
    try {
      var d = await api({ action: 'bookstatus', orderId: o.orderId, token: o.token });
      if (d.status !== 'ok') {
        if (/नहीं मिला|सही नहीं/.test(d.message || '')) { save(null); stopPoll(); show('Form'); }
        if (!quiet) say(d.message || __t('जाँच नहीं हो पाई।'), 'err');
        return;
      }
      if (d.state === 'paid') { stopPoll(); $('bkLangName').textContent = langName(d.lang || o.lang); show('Dl'); say('', ''); }
      else if (d.state === 'downloaded') { stopPoll(); save(null); show('Done'); say('', ''); }
      else { show('Pay'); if (d.payUrl) $('bkPayLink').href = d.payUrl; if (!quiet) say(__t('Payment अभी नहीं दिखा — Pay करने के बाद थोड़ा रुकें।'), 'warn'); }
    } catch (e) { if (!quiet) say(__t('Server से जवाब नहीं मिल पाया — Internet चेक करें।'), 'err'); }
  }
  function startPoll(o) {
    stopPoll(); var n = 0;
    poll = setInterval(function () { if (++n > 240) return stopPoll(); refresh(o, true); }, 5000);
  }

  $('bkPayBtn').addEventListener('click', async function () {
    if (busy) return;
    var lang = (document.querySelector('input[name="bkLang"]:checked') || {}).value || 'hi';
    var name = ($('bkName').value || '').trim(), mob = ($('bkMobile').value || '').replace(/\D/g, '').slice(-10);
    if (name.length < 2) return say(__t('कृपया अपना नाम लिखें।'), 'err');
    if (!/^[6-9]\d{9}$/.test(mob)) return say(__t('10 अंकों का सही Mobile Number डालें।'), 'err');
    busy = true; $('bkPayBtn').disabled = true; say(__t('⏳ Payment Link बन रहा है...'), 'warn');
    try {
      var d = await api({ action: 'bookorder', lang: lang, name: name, mobile: mob, website: ($('bkWebsite') || {}).value || '' });
      if (d.status === 'ok') {
        var o = { orderId: d.orderId, token: d.token, lang: lang }; save(o);
        $('bkPayLink').href = d.payUrl; show('Pay'); say('', '');
        try { window.open(d.payUrl, '_blank', 'noopener'); } catch (e) {}
        startPoll(o);
      } else say(d.message || __t('Order नहीं हो पाया।'), 'err');
    } catch (err) { say(__t('Server से जवाब नहीं मिल पाया — Internet चेक करके दोबारा कोशिश करें।'), 'err'); }
    busy = false; $('bkPayBtn').disabled = false;
  });
  $('bkCheckBtn').addEventListener('click', function () { say(__t('⏳ जाँच रहे हैं...'), 'warn'); refresh(load(), false); });
  $('bkNewBtn').addEventListener('click', function () { save(null); show('Form'); say('', ''); });

  function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  $('bkDlBtn').addEventListener('click', async function () {
    var o = load(); if (!o || busy) return;
    busy = true; $('bkDlBtn').disabled = true; say(__t('⏳ Book तैयार हो रही है — कृपया रुकें...'), 'warn');
    try {
      if (!(window.crypto && crypto.subtle)) throw new Error('secure');
      var lang = o.lang === 'en' ? 'en' : 'hi';
      var r = await fetch('book/ekveera-callcenter-' + lang + '.enc', { cache: 'no-store' });   // पहले फ़ाइल आए, फिर Chaabi (ताकि Chaabi बेकार न जाए)
      if (!r.ok) throw new Error('file');
      var enc = new Uint8Array(await r.arrayBuffer());
      var k = await api({ action: 'bookkey', orderId: o.orderId, token: o.token });
      if (k.status !== 'ok' || !k.key) {
        say(k.message || __t('Download अभी नहीं हो पाया।'), 'err');
        if (k.code === 'used') { save(null); show('Done'); }
        busy = false; $('bkDlBtn').disabled = false; return;
      }
      var ck = await crypto.subtle.importKey('raw', b64(k.key), 'AES-GCM', false, ['decrypt']);
      var plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: enc.slice(0, 12) }, ck, enc.slice(12));
      var url = URL.createObjectURL(new Blob([plain], { type: 'application/pdf' }));
      var a = document.createElement('a'); a.href = url; a.download = k.filename || 'EkVeera_Book.pdf';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      try { await api({ action: 'bookkey', orderId: o.orderId, token: o.token, done: '1' }); } catch (e) {}
      save(null); show('Done'); say('', ''); stats();
    } catch (err) {
      say(__t('Download में दिक्कत आई। कुछ देर बाद इसी पेज पर फिर "Download" दबाएँ (10 मिनट में 3 कोशिश मिलती हैं)।'), 'err');
    }
    busy = false; $('bkDlBtn').disabled = false;
  });

  async function stats() {
    try {
      var d = await api({ action: 'bookstats' });
      if (d.status === 'ok') { $('bkDone').textContent = d.downloaded; $('bkNow').textContent = d.downloading; }
    } catch (e) {}
  }
  $('bkStatBtn').addEventListener('click', stats);
  stats(); setInterval(stats, 60000);

  var o = load();
  if (o && o.orderId) { show('Pay'); refresh(o, true).then(function () { if (!$('bkStepPay').hidden) startPoll(o); }); }
  if (location.hash === '#book') setTimeout(function () { var s = $('book'); if (s) s.scrollIntoView(); }, 300);
})();
