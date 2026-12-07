/* EkVeera — सुरक्षा कवच (v56 Audit)
   Clickjacking रोक: कोई और वेबसाइट हमारे पेज को अपने अंदर (iframe में) छुपाकर दिखाए तो पेज खुद बाहर निकल आता है।
   (GitHub Pages पर Server Header नहीं लगा सकते, इसलिए यह उसकी जगह का इंतज़ाम है।) */
(function () {
  try {
    if (window.top !== window.self) {
      document.documentElement.style.display = 'none';
      window.top.location.replace(window.self.location.href);
    }
  } catch (e) { document.documentElement.style.display = 'none'; }
})();

/* ♿ Accessibility (WCAG 4.1.2): जिस Input / Select / Textarea का कोई नाम (label) नहीं, उसे Placeholder या Title से नाम दे देते हैं —
   Screen Reader बोल सके कि यह खाना किसलिए है। बाद में बनने वाले Form (Pop-up वगैरह) के लिए भी चलता है। */
(function () {
  function fix(root) {
    try {
      var list = (root || document).querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea');
      for (var i = 0; i < list.length; i++) {
        var n = list[i];
        if (n.getAttribute('aria-label') || n.getAttribute('aria-labelledby') || n.getAttribute('title') || (n.labels && n.labels.length) || n.closest('label')) continue;
        var t = n.getAttribute('placeholder') || n.name || n.id || '';
        if (!t && n.options && n.options.length) t = (n.options[0].textContent || '').trim();             // Select: पहला विकल्प ("राज्य चुनें…")
        if (!t) { var pv = n.previousElementSibling || (n.parentElement && n.parentElement.previousElementSibling); if (pv) t = (pv.textContent || '').trim().slice(0, 60); }
        if (!t) t = n.tagName.toLowerCase();
        if (t) n.setAttribute('aria-label', String(t).replace(/[_-]+/g, ' '));
      }
    } catch (e) {}
  }
  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(function () { fix(document); }, 300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { fix(document); }); else fix(document);
  try { new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
})();
