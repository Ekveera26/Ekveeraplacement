/* EkVeera: Light / Dark mode. Choice phone me yaad rehti hai (localStorage); chuna nahi to phone ki apni setting (system) chalti hai.
   Sirf dikhne ka rang badalta hai, koi data ya logic nahi. */
(function () {
  'use strict';
  var KEY = 'ekv-theme', root = document.documentElement;
  function saved() { try { var v = localStorage.getItem(KEY); return v === 'dark' || v === 'light' ? v : ''; } catch (e) { return ''; } }
  function system() { return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
  function current() { return saved() || system(); }
  function apply(t) {
    root.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'dark' ? '#0A1424' : '#10233F');
    var b = document.getElementById('themeBtn');
    if (b) { b.textContent = t === 'dark' ? '☀' : '☾'; b.setAttribute('aria-label', t === 'dark' ? 'Light mode chalu karein' : 'Dark mode chalu karein'); b.setAttribute('title', t === 'dark' ? 'Light mode' : 'Dark mode'); b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false'); }
  }
  apply(current());     /* head me chalta hai, isliye page khulte hi sahi rang (flash nahi) */
  function mount() {
    if (document.getElementById('themeBtn')) return;
    var nav = document.querySelector('header .nav'); if (!nav) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'themeBtn'; b.className = 'theme-btn';
    var mm = nav.querySelector('.mobile-menu-btn'); if (mm) nav.insertBefore(b, mm); else nav.appendChild(b);
    b.addEventListener('click', function () { var t = current() === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); });
    apply(current());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  if (window.matchMedia) { var mq = window.matchMedia('(prefers-color-scheme: dark)'); var h = function () { if (!saved()) apply(system()); }; if (mq.addEventListener) mq.addEventListener('change', h); }
})();
/* chhapte (print / PDF) samay hamesha light rang, taaki kaali parat na chhape */
(function () {
  var prev = '';
  window.addEventListener('beforeprint', function () { prev = document.documentElement.getAttribute('data-theme') || ''; document.documentElement.setAttribute('data-theme', 'light'); });
  window.addEventListener('afterprint', function () { if (prev) document.documentElement.setAttribute('data-theme', prev); });
})();
