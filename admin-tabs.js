/* EkVeera — Admin page: Login ke baad saare hisse ek-ke-neeche-ek ki jagah UPAR ki patti (horizontal tabs) me.
   Koi hissa hataya/badla nahi jaata — har hissa apna data-pane number pata hai aur ek samay me ek hi dikhta hai (A2Z Admin jaisa). */
(function () {
  'use strict';
  var BOX = 'adminControlsBox', cur = '', labels = '', timer = 0, styleEl = null;
  function $(i) { return document.getElementById(i); }
  function txt(e) { return String((e && e.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function isHidden(e) { return e.style && e.style.display === 'none'; }
  function short(t) {
    if (/Live Alert/i.test(t)) return '🔔 Live Alert';
    t = String(t || '').replace(/\(.*?\)/g, ' ').split(/ — | – |: /)[0].replace(/\s+/g, ' ').trim();
    return t.length > 26 ? t.slice(0, 25).trim() + '…' : t;
  }
  function labelOf(nodes) {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.tagName === 'DETAILS') { var s = n.querySelector(':scope > summary'); if (s) return short(txt(s)); }
    }
    for (var j = 0; j < nodes.length; j++) {            // pehla mota (heading jaisa) <p>
      var p = nodes[j].tagName === 'P' ? nodes[j] : null;
      if (p && /font-weight:\s*(700|800)/.test(p.getAttribute('style') || '') && txt(p)) return short(txt(p));
    }
    for (var k = 0; k < nodes.length; k++) { var h = nodes[k].querySelector && nodes[k].querySelector('h3,h4,summary'); if (h && txt(h)) return short(txt(h)); }
    for (var m = 0; m < nodes.length; m++) if (txt(nodes[m])) return short(txt(nodes[m]));
    return '';
  }
  function build() {
    var box = $(BOX); if (!box || box.style.display === 'none') return;
    var groups = [], g = null;
    function startG() { g = { nodes: [] }; groups.push(g); }
    function addDetails(d) { groups.push({ nodes: [d] }); g = null; }
    Array.prototype.forEach.call(box.children, function (c) {
      if (c.id === 'admBar' || /Banner$/.test(c.id) || c.id === 'admTabs') return;     // hamesha dikhne wale
      if (c.tagName === 'HR') { g = null; return; }
      if (c.tagName === 'DETAILS') { addDetails(c); return; }
      if (c.id === 'adminExtraBox') { g = null; Array.prototype.forEach.call(c.children, function (d) { if (d.tagName === 'DETAILS') addDetails(d); else { if (!g) startG(); g.nodes.push(d); } }); g = null; return; }
      if (!g) startG(); g.nodes.push(c);
    });
    var list = [];
    groups.forEach(function (gr) {
      var vis = gr.nodes.filter(function (n) { return !isHidden(n); });
      if (!vis.length) return;
      var label = labelOf(vis); if (!label) return;
      list.push({ label: label, nodes: gr.nodes });
    });
    // Password wala hissa sabse peeche; Dashboard sabse aage
    list.sort(function (a, b) { var A = /Password/i.test(a.label) ? 1 : /Dashboard/i.test(a.label) ? -1 : 0, B = /Password/i.test(b.label) ? 1 : /Dashboard/i.test(b.label) ? -1 : 0; return A - B; });
    list.forEach(function (it, i) {
      it.nodes.forEach(function (n) { n.setAttribute('data-pane', String(i)); if (n.tagName === 'DETAILS') n.open = true; });
    });
    var sig = list.map(function (x) { return x.label; }).join('|');
    var bar = $('admTabs');
    if (!bar) {
      bar = document.createElement('nav'); bar.id = 'admTabs'; bar.setAttribute('role', 'tablist');
      var anchor = $('admBar'); if (anchor && anchor.parentNode === box) box.insertBefore(bar, anchor.nextSibling); else box.insertBefore(bar, box.firstChild);
      bar.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button[data-t]'); if (b) select(b.getAttribute('data-t'), true); });
    }
    box.classList.add('adm-tabbed');
    if (sig !== labels) {
      labels = sig;
      bar.innerHTML = list.map(function (x, i) { return '<button type="button" role="tab" data-t="' + i + '">' + x.label.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</button>'; }).join('');
      if (!cur || +cur >= list.length) cur = '0';
    }
    select(cur, false);
  }
  function select(i, scroll) {
    cur = String(i);
    if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'admTabsCss'; document.head.appendChild(styleEl); }
    styleEl.textContent = '#' + BOX + '.adm-tabbed [data-pane]:not([data-pane="' + cur + '"]){display:none!important}';
    var bar = $('admTabs'); if (!bar) return;
    Array.prototype.forEach.call(bar.children, function (b) { var on = b.getAttribute('data-t') === cur; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); if (on && scroll) try { b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch (e) {} });
    if (scroll) {
      var p = $('adminPanelSection'); if (p) p.scrollTop = 0;
      try { if (window.innerWidth < 760) { var pane = document.querySelector('#' + BOX + ' [data-pane="' + cur + '"]'); if (pane && pane.scrollIntoView) pane.scrollIntoView({ block: 'start' }); } else window.scrollTo(0, 0); } catch (e) {}
    }
    try { var ev = document.createEvent('Event'); ev.initEvent('admtab', true, false); document.dispatchEvent(ev); } catch (e) {}
  }
  window.admSelectTab = select;
  function later() { clearTimeout(timer); timer = setTimeout(build, 250); }
  function start() {
    var box = $(BOX); if (!box) return;
    new MutationObserver(function (m) { if (m.some(function (r) { return r.target.id !== 'admTabs' && !(r.target.parentNode && r.target.parentNode.id === 'admTabs'); })) later(); }).observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
    build();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  // Logout ke baad agli Login par naye sire se
  window.addEventListener('pageshow', later);
  window.addEventListener('resize', later);
})();
