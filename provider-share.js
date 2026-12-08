/* EkVeera — 📣 "Mera Share Link" (v57) — Karigar / Giver / Teacher apne Customer lane ke liye
   -------------------------------------------------------------------------------------------------
   "Meri Listing" (#mOut) me ID dikhte hi ek chhota Dabba judta hai:
     • Apna Link (…?src=kar-KAR001) — Copy / WhatsApp par bhejna / Poster (PNG) download.
     • "Mere Link se N logon ne bataya, M ne Order kiya" — sirf GINTI (EkVeera_Leads.gs → hlmine).
   Link kholne wale ko usi Seva ka "मुफ़्त बताइए" Form milta hai aur Lead ka Source usi ID par darj hota hai.
   ⚠️ Is Link se Karigar ka Naam / Mobile kisi ko nahi dikhta. Customer ka Naam / Mobile Karigar ko nahi dikhta. */
(function () {
  'use strict';
  var T = function (s) { try { return typeof __t === 'function' ? __t(s) : s; } catch (e) { return s; } };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var KIND = {
    KAR: { page: 'home-service.html', pre: 'kar', line: 'घर बैठे भरोसेमंद कारीगर', who: 'कारीगर', ask: 'आपको कौन-सा काम करवाना है?' },
    GIV: { page: 'for-rent.html', pre: 'giv', line: 'किराए पर सामान — पास में', who: 'सामान देने वाला', ask: 'आपको क्या किराए पर चाहिए?' },
    TCH: { page: 'tution.html', pre: 'tch', line: 'अपने इलाक़े में सीखें', who: 'Teacher', ask: 'आपको क्या सीखना है?' }
  };
  function post(o) { return Promise.resolve().then(function () { return vcSecurePost(o); }).catch(function () { return null; }); }
  function linkFor(id) {
    var k = KIND[id.slice(0, 3)]; if (!k) return '';
    var base = location.origin + location.pathname.replace(/[^\/]*$/, '');
    return base + k.page + '?src=' + k.pre + '-' + id.toLowerCase() + '#ldMount';
  }
  function copy(t) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t); return true; } } catch (e) {}
    try { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(a); a.select(); var ok = document.execCommand('copy'); document.body.removeChild(a); return ok; } catch (e2) { return false; }
  }
  function wrap(ctx, text, maxW) {                      // canvas me Hindi line-todna
    var words = String(text).split(' '), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function poster(id, link, name) {
    var k = KIND[id.slice(0, 3)], c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    var x = c.getContext('2d'), F = '"Noto Sans Devanagari","Mukta","Segoe UI",system-ui,sans-serif', g = x.createLinearGradient(0, 0, 0, 1350);
    g.addColorStop(0, '#0B1F3A'); g.addColorStop(1, '#12365f'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = '#F28C28'; x.fillRect(0, 0, 1080, 18); x.fillRect(0, 1332, 1080, 18);
    x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '800 74px ' + F; x.fillText('EkVeera', 540, 150);
    x.fillStyle = '#F28C28'; x.font = '700 40px ' + F; x.fillText(T('Home Service · For Rent · Tution'), 540, 210);
    x.fillStyle = '#fff'; x.font = '800 92px ' + F; var y = 400; wrap(x, T(k.line), 900).forEach(function (l) { x.fillText(l, 540, y); y += 116; });
    x.fillStyle = '#dbe6f3'; x.font = '600 50px ' + F; y += 30; wrap(x, T(k.ask), 900).forEach(function (l) { x.fillText(l, 540, y); y += 70; });
    x.fillStyle = '#fff'; x.fillRect(90, y + 40, 900, 250); x.fillStyle = '#0B1F3A'; x.font = '800 48px ' + F;
    x.fillText(T('मुफ़्त बताइए — हम जोड़ देंगे'), 540, y + 120);
    x.fillStyle = '#c25b00'; x.font = '700 34px ' + F; var ly = y + 185; wrap(x, link.replace(/^https?:\/\//, '').replace(/#.*$/, ''), 860).forEach(function (l) { x.fillText(l, 540, ly); ly += 44; });
    x.fillStyle = '#b9c9de'; x.font = '600 36px ' + F; x.fillText((name ? name + ' · ' : '') + id, 540, 1250);
    return c;
  }

  function mount(host, id, mob) {
    var k = KIND[id.slice(0, 3)], link = linkFor(id); if (!k || !link) return;
    var d = document.createElement('div'); d.className = 'psh';
    d.style.cssText = 'margin-top:14px;padding:12px;border-radius:12px;background:#FFF8EC;border:1.5px solid #F28C28;color:#1C2333';
    d.innerHTML = '<b>📣 ' + esc(T('अपने ग्राहक खुद लाइए — मेरा Share Link')) + '</b>' +
      '<p style="margin:6px 0;font-size:13px;color:#4a5568">' + esc(T('अपने पुराने ग्राहकों और जान-पहचान वालों को यह Link भेजें। Link खोलने वाला मुफ़्त में अपना काम बता सकता है। आपका नाम / Mobile किसी को नहीं दिखता।')) + '</p>' +
      '<input class="psh-l" readonly value="' + esc(link) + '" style="width:100%;box-sizing:border-box;padding:9px;border:1px solid #cfd6e0;border-radius:8px;font-size:13px;background:#fff;color:#1C2333" aria-label="Share Link">' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button type="button" class="btn psh-c">📋 ' + esc(T('Link Copy करें')) + '</button>' +
      '<a class="btn psh-w" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(T('नमस्ते! ' + k.line + ' — मुफ़्त बताइए, EkVeera आपकी मदद करेगा: ') + link) + '" style="background:#1b7f3b;color:#fff;border-color:#1b7f3b">💬 ' + esc(T('WhatsApp पर भेजें')) + '</a>' +
      '<button type="button" class="btn psh-p">🖼️ ' + esc(T('Poster (फ़ोटो) बनाएँ')) + '</button></div>' +
      '<div class="psh-m" style="margin-top:6px;font-size:13px;font-weight:700"></div><div class="psh-s" style="margin-top:6px;font-size:13.5px;color:#14532d;font-weight:700"></div>';
    host.appendChild(d);
    var msg = d.querySelector('.psh-m');
    d.querySelector('.psh-c').onclick = function () { msg.style.color = copy(link) ? '#1b7f3b' : '#a12a1f'; msg.textContent = copy(link) ? '✅ ' + T('Link Copy हो गया') : T('Copy नहीं हुआ — Link को दबाकर रखें'); };
    d.querySelector('.psh-l').onclick = function () { this.select(); };
    d.querySelector('.psh-p').onclick = function () {
      try {
        var nm = ''; try { var h = host.querySelector('.rent-detail h3'); nm = h ? h.textContent.replace(/^\S+\s*—\s*/, '').split(' ')[0] : ''; } catch (e) {}
        var c = poster(id, link, nm), a = document.createElement('a'); a.download = 'EkVeera-' + id + '.png'; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); document.body.removeChild(a);
        msg.style.color = '#1b7f3b'; msg.textContent = '✅ ' + T('Poster तैयार — Download हो गया');
      } catch (e2) { msg.style.color = '#a12a1f'; msg.textContent = T('Poster नहीं बन सका'); }
    };
    post({ action: 'hlmine', id: id, mobile: mob }).then(function (r) {
      var s = d.querySelector('.psh-s'); if (!r || r.status !== 'ok') return;
      s.textContent = r.leads ? '📈 ' + T('आपके Link से अब तक') + ' ' + r.leads + ' ' + T('लोगों ने काम बताया') + (r.ordered ? ' · ' + r.ordered + ' ' + T('ने Order किया') : '') : T('अभी तक आपके Link से किसी ने नहीं बताया — Link भेजना शुरू कीजिए।');
    });
  }

  function check(out) {
    var det = out.querySelector('.rent-detail h3'); if (!det || out.querySelector('.psh')) return;
    var m = det.textContent.match(/^\s*((?:KAR|GIV|TCH)\d{3,8})\b/); if (!m) return;
    var mobEl = document.getElementById('mMob'), mob = mobEl ? mobEl.value.replace(/\D/g, '').slice(-10) : ''; if (mob.length !== 10) return;
    mount(out.querySelector('.rent-detail').parentNode === out ? out : out, m[1], mob);
  }
  function boot() {
    var out = document.getElementById('mOut'); if (!out) return;
    var busy = false;
    new MutationObserver(function () { if (busy) return; busy = true; try { check(out); } finally { setTimeout(function () { busy = false; }, 50); } }).observe(out, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
