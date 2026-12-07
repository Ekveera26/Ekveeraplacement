/* EkVeera — Website ke Registration Forms (Google Form ki jagah)
   1) candidate = Resume For Upload   2) training = Admission For Training   3) company = Requirement Of Candidate
   Data backend (EkVeera_Registration.gs) ke zariye usi Response sheet mein jata hai jismein Google Form jata tha.
   Ye file app.js ke BAAD load hoti hai (SEARCH_WEB_APP_URL app.js se aata hai). */
(function () {
  'use strict';

  var WA = '919766284669';
  var GENDER = [['Male', __t('पुरुष (Male)')], ['Female', __t('महिला (Female)')], ['Other', __t('अन्य (Other)')]];
  var QUAL = ['8th Pass', '10th Pass', '12th Pass', 'ITI / Diploma', 'Graduate', 'Post Graduate', 'Other'];
  var QUAL_TRAIN = ['12th Pass', 'ITI / Diploma', 'Graduate', 'Post Graduate', 'Other'];
  var JOBTYPE = ['Full Time', 'Part Time', 'Work From Home', __t('Any / कोई भी')];
  var JOBTYPE_CO = ['Full Time', 'Part Time', 'Work From Home', 'Contract'];
  var INDUSTRY = ['Call Center / BPO', 'IT / Software', 'Manufacturing / Factory', 'Retail / Shop', 'Hotel / Restaurant', 'Hospital / Medical', 'School / Education', 'Construction', 'Transport / Logistics', 'Security Services', 'Bank / Finance / Insurance', 'Other'];
  var CATEGORY = ['Customer Support / Call Center', 'Sales / Marketing', 'Computer Operator / Data Entry', 'Accounts / Finance', 'Admin / HR / Office', 'Technician / ITI', 'Driver / Delivery', 'Security / Guard', 'Helper / Labour', 'Teaching / Training', 'Other'];
  var SALARY_CAND = [__t('₹8,000 से कम'), '₹8,000 - ₹12,000', '₹12,000 - ₹18,000', '₹18,000 - ₹25,000', __t('₹25,000 से ज़्यादा'), __t('Negotiable / बातचीत से')];

  var FORMS = {
    candidate: {
      title: '📄 Resume For Upload — Candidate Registration',
      intro: __t('अपनी जानकारी और Resume भरें। जमा करते ही आपकी <strong>Candidate ID (जैसे CAND001)</strong> यहीं स्क्रीन पर दिख जाएगी — उसे लिखकर या Screenshot लेकर रख लें।'),
      consent: __t('मैं अपनी जानकारी सभी प्रकार की Company को देने के लिए EkVeera Placement & Services को अनुमति देता/देती हूं।'),
      groups: [
        [__t('👤 आपकी जानकारी'), [
          { k: 'name', l: __t('पूरा नाम'), t: 'text', req: 1, max: 80, ph: __t('जैसे: Ramesh Kumar') },
          { k: 'mobile number', l: 'Mobile Number', t: 'tel', req: 1, ph: __t('10 अंकों का नंबर'), mob: 1 },
          { k: 'email id', l: 'Email ID', t: 'email', req: 1, max: 120, ph: 'name@gmail.com', help: __t('Login Code इसी Email पर आएगा — सही Email डालें') },
          { k: 'gender', l: __t('लिंग (Gender)'), t: 'select', opts: GENDER },
          { k: 'age', l: __t('उम्र (Age)'), t: 'number', min: 14, max: 70, ph: __t('जैसे: 24') },
          { k: 'city', l: __t('शहर / गांव (City)'), t: 'text', req: 1, max: 60, ph: __t('जैसे: Satna') }
        ]],
        [__t('🎓 योग्यता और अनुभव'), [
          { k: 'qualification', l: __t('योग्यता (Qualification)'), t: 'select', req: 1, opts: QUAL },
          { k: 'experience (years)', l: __t('अनुभव (कितने साल) — Fresher हों तो 0'), t: 'number', min: 0, max: 50, ph: '0' },
          { k: 'key skills', l: __t('मुख्य Skills'), t: 'text', req: 1, max: 200, ph: __t('जैसे: MS Excel, Typing, Communication'), full: 1 }
        ]],
        [__t('💼 कैसी Job चाहिए'), [
          { k: 'job category', l: __t('Trade / काम का प्रकार (किस तरह की Job चाहिए)'), t: 'select', req: 1, opts: CATEGORY },
          { k: 'job description', l: __t('कैसी Job / कौन सा काम चाहिए'), t: 'textarea', max: 300, ph: __t('जैसे: Computer Operator, Tele Caller, Office Boy...'), full: 1 },
          { k: 'salary range (₹)', l: __t('उम्मीद की Salary'), t: 'select', opts: SALARY_CAND },
          { k: 'job type', l: __t('Job का प्रकार'), t: 'select', opts: JOBTYPE }
        ]],
        ['📎 Resume', [
          { k: 'file', l: __t('अपना Resume Upload करें (PDF / Word / फोटो, 100 KB से कम)'), t: 'file', full: 1, help: __t('✅ Resume देना ज़रूरी नहीं है — जो देना चाहें वही अपलोड करें, बाकी इसे खाली छोड़कर आगे बढ़ें।') + ' ' + __t('⚠️ नोट: आपकी फ़ाइल का साइज़ 100 KB से कम होना चाहिए, नहीं तो अपलोड नहीं होगी। बड़ी फोटो/Word फ़ाइल चुनने पर वह अपने-आप 100 KB से छोटी कर दी जाती है और पहले उसका Preview दिखता है — पूरी फ़ाइल देखकर ही आगे बढ़ें।') },
          { k: 'remarks', l: __t('कोई और बात (वैकल्पिक)'), t: 'textarea', max: 300, full: 1 }
        ]]
      ]
    },
    training: {
      title: '🎓 Admission For Training',
      intro: __t('15 दिन की Call Center Training (रोज़ 1 घंटा, Google Meet) — <strong>Fee ₹99</strong>। प्रवेश योग्यता: 12वीं पास या Graduate। जमा करते ही आपकी <strong>Training ID (जैसे TRA-CAND001)</strong> और Payment Link यहीं दिख जाएगा।'),
      consent: __t('मैं अपनी जानकारी सभी प्रकार की Company को देने के लिए EkVeera Placement & Services को अनुमति देता/देती हूं।'),
      groups: [
        [__t('👤 आपकी जानकारी'), [
          { k: 'name', l: __t('पूरा नाम'), t: 'text', req: 1, max: 80, ph: __t('जैसे: Ramesh Kumar'), help: __t('ID Card और Certificate पर यही नाम आएगा') },
          { k: 'mobile number', l: 'Mobile Number', t: 'tel', req: 1, ph: __t('10 अंकों का नंबर'), mob: 1 },
          { k: 'email id', l: 'Email ID', t: 'email', req: 1, max: 120, ph: 'name@gmail.com', help: __t('Login Code इसी Email पर आएगा — सही Email डालें (ID, Batch और Payment बटन स्क्रीन पर दिखेंगे)') },
          { k: 'gender', l: __t('लिंग (Gender)'), t: 'select', opts: GENDER },
          { k: 'age', l: __t('उम्र (Age)'), t: 'number', min: 14, max: 70, ph: __t('जैसे: 20') },
          { k: 'city', l: __t('शहर / गांव (City)'), t: 'text', req: 1, max: 60, ph: __t('जैसे: Maihar') }
        ]],
        [__t('🎓 योग्यता'), [
          { k: 'qualification', l: __t('योग्यता (Qualification)'), t: 'select', req: 1, opts: QUAL_TRAIN },
          { k: 'remarks', l: __t('कोई और बात (वैकल्पिक)'), t: 'textarea', max: 300, full: 1 }
        ]]
      ]
    },
    company: {
      title: '🏢 Requirement Of Candidate — Company Registration',
      intro: __t('अपनी Company और Job की Requirement भरें। जमा करते ही आपकी <strong>Company ID (जैसे COMP001)</strong> यहीं दिख जाएगी — उसे लिखकर या Screenshot लेकर रख लें।'),
      consent: __t('मैं अपनी जानकारी सभी प्रकार के Candidate को देने के लिए EkVeera Placement & Services को अनुमति देता/देती हूं।'),
      groups: [
        [__t('🏢 Company की जानकारी'), [
          { k: 'company name', l: __t('Company का नाम'), t: 'text', req: 1, max: 120 },
          { k: 'industry type', l: __t('Industry का प्रकार'), t: 'select', opts: INDUSTRY },
          { k: 'contact person', l: __t('संपर्क व्यक्ति का नाम'), t: 'text', req: 1, max: 80 },
          { k: 'contact number', l: 'Contact Number (Mobile)', t: 'tel', req: 1, ph: __t('10 अंकों का नंबर'), mob: 1 },
          { k: 'email id', l: 'Email ID', t: 'email', req: 1, max: 120, ph: 'hr@company.com', help: __t('Login Code इसी Email पर आएगा — सही Email डालें') },
          { k: 'city', l: __t('शहर (City)'), t: 'text', req: 1, max: 60 },
          { k: 'address', l: __t('पूरा पता'), t: 'textarea', max: 250, full: 1 }
        ]],
        [__t('💼 Job की Requirement'), [
          { k: 'job title', l: __t('Job का पद (Job Title)'), t: 'text', req: 1, max: 100, ph: __t('जैसे: Tele Caller') },
          { k: 'job category', l: 'Job Category', t: 'select', opts: CATEGORY },
          { k: 'job type', l: __t('Job का प्रकार'), t: 'select', opts: JOBTYPE_CO },
          { k: 'no. of openings', l: __t('कितने Candidate चाहिए'), t: 'number', req: 1, min: 1, max: 5000, ph: __t('जैसे: 10') },
          { k: 'salary offered (₹)', l: __t('Salary (₹ प्रति माह)'), t: 'text', req: 1, max: 40, ph: __t('जैसे: 12000 या 10000-15000') },
          { k: 'closing date', l: __t('Requirement की आखिरी तारीख (Closing Date)'), t: 'date', req: 1, help: __t('इस तारीख के बाद आपकी Job Candidates को नहीं दिखेगी') },
          { k: 'job description', l: __t('Job का विवरण (काम क्या होगा)'), t: 'textarea', max: 400, full: 1 }
        ]],
        [__t('🎯 Candidate से अपेक्षा'), [
          { k: 'min qualification', l: __t('न्यूनतम योग्यता'), t: 'select', opts: QUAL },
          { k: 'min experience', l: __t('न्यूनतम अनुभव (साल) — Fresher हो तो 0'), t: 'number', min: 0, max: 50, ph: '0' },
          { k: 'required skills', l: __t('ज़रूरी Skills'), t: 'text', max: 200, ph: __t('जैसे: Hindi typing, Communication'), full: 1 },
          { k: 'remarks', l: __t('कोई और बात (वैकल्पिक)'), t: 'textarea', max: 300, full: 1 }
        ]]
      ]
    }
  };

  /* ---------- CSS (isi file se judta hai — alag CSS file nahi chahiye) ---------- */
  var css = '.rf-host{display:none;margin-top:26px}.rf-box{background:#fff;border:1px solid var(--line,#dde3ec);border-radius:16px;padding:22px 22px 26px;max-width:860px;margin:0 auto;box-shadow:0 8px 28px rgba(15,31,58,.07)}' +
    '.rf-h{margin:0 0 6px;color:var(--navy,#0B1F3A);font-size:21px}.rf-intro{font-size:14px;color:#4a5568;margin:0 0 16px;line-height:1.55}' +
    '.rf-grp{margin:18px 0 6px;padding:8px 12px;background:#D9E1F2;border-radius:8px;font-weight:700;color:#0B1F3A;font-size:14.5px}' +
    '.rf-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px 14px;margin-top:10px;align-items:start}.rf-f{display:flex;flex-direction:column;gap:5px}.rf-f.full{grid-column:1/-1}' +
    '.rf-f label{font-size:13px;font-weight:600;color:#2d3748}.rf-f label i{color:#c0392b;font-style:normal}' +
    '.rf-f input,.rf-f select,.rf-f textarea{padding:11px 12px;border:1px solid #cfd6e0;border-radius:10px;font-size:15px;font-family:inherit;background:#fff;width:100%;box-sizing:border-box}' +
    '.rf-f input:focus,.rf-f select:focus,.rf-f textarea:focus{outline:2px solid #1F9D95;border-color:#1F9D95}.rf-f textarea{min-height:74px;resize:vertical}' +
    '.rf-f small{font-size:12px;color:#6b778c}.rf-f.bad input,.rf-f.bad select,.rf-f.bad textarea{border-color:#c0392b;background:#fff6f5}.rf-err{color:#c0392b;font-size:12px;font-weight:600}' +
    '.rf-staff{background:#eef6ff;border:1px dashed #7aa7d9;border-radius:10px;padding:9px 12px;font-size:13px;color:#1f3b63;margin:12px 0 0;display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
    '.rf-staff input{background:#e5eaf1!important;color:#33415c;font-weight:700;cursor:not-allowed;max-width:220px;padding:6px 10px;border:1px solid #c5cfdd;border-radius:8px}' +
    '.rf-agree{margin-top:16px;padding:12px 14px;background:#fff9e6;border:1px solid #e1c26a;border-radius:10px;font-size:13.5px;line-height:1.6}.rf-agree ul{margin:6px 0 8px;padding-left:20px}.rf-agree a{font-weight:700;display:inline-block;margin-bottom:8px}.rf-agree-ck{display:flex;gap:10px;align-items:flex-start;margin-top:4px;cursor:pointer}.rf-agree-ck input{margin-top:3px;width:18px;height:18px;flex:0 0 auto}'+
    '.rf-consent{margin-top:16px;padding:12px 14px;background:#fff9e6;border:1px solid #efd98a;border-radius:10px;font-size:13.5px;display:flex;gap:10px;align-items:flex-start}.rf-consent input{margin-top:3px;width:18px;height:18px;flex:none}' +
    '.rf-warn{margin-top:12px;font-size:12.5px;color:#a33131;font-weight:600}.rf-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}' +
    '.rf-msg{margin-top:12px;font-size:14px;font-weight:700}.rf-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0}' +
    '.rf-ok{text-align:center;padding:10px 6px}.rf-ok h3{color:#11766F;margin:6px 0 4px;font-size:22px}.rf-id{display:inline-block;margin:10px 0;padding:14px 26px;font-size:30px;font-weight:800;letter-spacing:1px;color:#0B1F3A;background:#E4F4EA;border:2px solid #8fd6a8;border-radius:14px}' +
    '.rf-ok p{color:#4a5568;font-size:14.5px;margin:6px 0}.rf-ok .btn{margin:6px 4px}.rf-tip{background:#fff9e6;border:1px solid #efd98a;border-radius:10px;padding:10px 14px;margin:12px auto;max-width:520px;font-size:13.5px;text-align:left}' +
    '@media (max-width:640px){.rf-grid{grid-template-columns:1fr}.rf-box{padding:16px 14px 22px}.rf-id{font-size:24px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function staffCode() {
    var s = '';
    try { s = (window.ekvStaffRef ? window.ekvStaffRef() : (localStorage.getItem('ekveera_staff_ref') || '')).trim(); } catch (e) {}
    return /^[A-Za-z0-9 _.\-]{1,40}$/.test(s) ? s : '';
  }
  function todayIso() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  // 🚪 Cloudflare Front Door ka address (version.js me likha jaata hai). Khali = purana raasta.
  var INTAKE_URL = String(window.EKV_INTAKE_URL || '').replace(/\/+$/, '');
  var cur = null, openedAt = 0, sending = false, saveT = null, editCtx = null, submitKey = '';
  function newKey() { try { return (crypto.randomUUID ? crypto.randomUUID() : '') || ''; } catch (e) { return ''; } }

  function draftKey(f) { return 'ekveera_reg_draft_' + f; }
  function saveDraft() {
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      if (!cur || editCtx) return;
      var d = {};
      FORMS[cur].groups.forEach(function (g) { g[1].forEach(function (f) {
        if (f.t === 'file') return; var i = $('rf_' + f.k.replace(/\W/g, '_')); if (i) d[f.k] = i.value;
        var oi = $('rf_' + f.k.replace(/\W/g, '_') + '__other'); if (oi) d[f.k + '__other'] = oi.value; }); });
      try { localStorage.setItem(draftKey(cur), JSON.stringify(d)); } catch (e) {}
    }, 400);
  }
  function loadDraft(f) { try { return JSON.parse(localStorage.getItem(draftKey(f)) || '{}'); } catch (e) { return {}; } }

  // File chunte hi: 100 KB se bada ho to chhota karo (bina kaate) + Preview dikhao + tabhi lagao jab Candidate "theek hai" dabaye
  async function onFilePicked(inp, f) {
    var w = inp.parentNode, old = w.querySelector('.rf-fnote'); if (old) old.remove();
    w.classList.remove('bad'); var er = w.querySelector('.rf-err'); if (er) er.remove();
    var file = inp.files && inp.files[0]; if (!file) return;
    if (!window.EKV_FILES) return;
    var res = await window.EKV_FILES.process(file, { allow: ['image', 'pdf', 'docx', 'doc'] });
    if (res.error) { inp.value = ''; markBad(f, res.error); return; }
    if (res.cancelled) { inp.value = ''; return; }
    try { var dt = new DataTransfer(); dt.items.add(res.file); inp.files = dt.files; } catch (e) { if (res.file.size !== file.size) { inp.value = ''; markBad(f, __t('इस Browser में फ़ाइल अपने-आप छोटी नहीं हो सकी — कृपया 100 KB से छोटी फ़ाइल चुनें।')); return; } }
    var n = el('small', 'rf-fnote', '✅ ' + esc(res.file.name) + ' — ' + Math.max(1, Math.round(res.file.size / 1024)) + ' KB'); w.appendChild(n);
  }

  function fieldEl(f, val, otherVal) {
    var id = 'rf_' + f.k.replace(/\W/g, '_');
    var w = el('div', 'rf-f' + (f.full ? ' full' : ''));
    w.appendChild(el('label', null, esc(f.l) + (f.req ? ' <i>*</i>' : '')));
    w.lastChild.setAttribute('for', id);
    var inp;
    if (f.t === 'select') {
      inp = document.createElement('select');
      var o0 = document.createElement('option'); o0.value = ''; o0.textContent = __t('-- चुनें --'); inp.appendChild(o0);
      f.opts.forEach(function (o) {
        var v = Array.isArray(o) ? o[0] : o, lb = Array.isArray(o) ? o[1] : o;
        var op = document.createElement('option'); op.value = v; op.textContent = lb; inp.appendChild(op);
      });
      inp.value = val || '';
    } else if (f.t === 'textarea') {
      inp = document.createElement('textarea'); inp.value = val || ''; if (f.max) inp.maxLength = f.max;
    } else if (f.t === 'file') {
      inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      inp.addEventListener('change', function () { onFilePicked(inp, f); });
    } else {
      inp = document.createElement('input'); inp.type = f.t === 'tel' ? 'tel' : f.t; inp.value = val || '';
      if (f.max && f.t === 'text') inp.maxLength = f.max; if (f.t === 'email') inp.maxLength = 120;
      if (f.t === 'tel') { inp.maxLength = 15; inp.inputMode = 'numeric'; }
      if (f.t === 'number') { inp.inputMode = 'numeric'; if (f.min != null) inp.min = f.min; if (f.max != null) inp.max = f.max; }
      if (f.t === 'date') inp.min = todayIso();
    }
    inp.id = id; if (f.ph) inp.placeholder = f.ph;
    inp.addEventListener('input', function () { w.classList.remove('bad'); var e = w.querySelector('.rf-err'); if (e) e.remove(); saveDraft(); });
    inp.addEventListener('change', function () { w.classList.remove('bad'); var e = w.querySelector('.rf-err'); if (e) e.remove(); });
    w.appendChild(inp);
    if (f.t === 'file') {      // Resume nahi hai? -> seedha "Resume banayein" (file chunne wale box ke theek neeche)
      var rl = document.createElement('a'); rl.href = 'resume-builder.html'; rl.className = 'rf-resume-link';
      rl.style.cssText = 'display:block;margin-top:8px;font-size:13.5px;font-weight:700;color:#0f6b66;text-decoration:none;';
      rl.textContent = __t('📄 Resume नहीं है? यहीं Free में Word Resume बनाएं →'); w.appendChild(rl);
    }
    // "Other" चुनने पर खाली लिखने का बॉक्स (Candidate / Company अपनी ज़रूरत खुद लिख सकें)
    if (f.t === 'select' && f.opts.some(function (o) { return (Array.isArray(o) ? o[0] : o) === 'Other'; })) {
      var ow = el('div', 'rf-other'), oi = document.createElement('input');
      oi.type = 'text'; oi.id = id + '__other'; oi.maxLength = 40; oi.autocomplete = 'off';
      oi.placeholder = __t('यहां अपना विकल्प खुद लिखें'); oi.value = otherVal || '';
      ow.appendChild(oi); ow.appendChild(el('small', null, __t('✍️ आपने "Other" चुना है — कृपया यहां खुद लिखें')));
      var syncOther = function () { var on = inp.value === 'Other'; ow.style.display = on ? 'block' : 'none'; if (!on) oi.value = ''; };
      inp.addEventListener('change', function () { syncOther(); if (inp.value === 'Other') { try { oi.focus(); } catch (e) {} } });
      oi.addEventListener('input', function () { w.classList.remove('bad'); var e = w.querySelector('.rf-err'); if (e) e.remove(); saveDraft(); });
      w.appendChild(ow); syncOther();
    }
    if (f.help) w.appendChild(el('small', null, esc(f.help)));
    return w;
  }

  // Edit ke liye: Server se aaya purana data -> form ke Draft jaisa ("Other - xyz" ko Other + likha hua mein todkar)
  function editDraft(cfg, vals) {
    var d = {};
    cfg.groups.forEach(function (g) { g[1].forEach(function (f) {
      var v = vals[f.k]; if (v == null || f.t === 'file') return; v = String(v);
      if (f.t === 'select' && /^Other - /.test(v) && f.opts.some(function (o) { return (Array.isArray(o) ? o[0] : o) === 'Other'; })) { d[f.k] = 'Other'; d[f.k + '__other'] = v.replace(/^Other - /, ''); }
      else d[f.k] = v;
    }); });
    return d;
  }

  var jobBox = null;
  /* ---------- v44: ek Company ke Kai Job/Trade (Fitter, Welder, Helper...) ---------- */
  function jobLinesBox(max) {
    var wrap = el('div', 'rf-jobs'), list = el('div', null, ''), n = 0;
    wrap.dataset.max = String(max);
    function addRow() {
      if (list.children.length >= max) { return; }
      var r = el('div', 'rf-jobrow', '');
      r.style.cssText = 'display:grid;grid-template-columns:2fr 1fr 1.3fr auto;gap:6px;margin:6px 0;align-items:center;';
      [['text', __t('पद (जैसे: Welder)'), 100, 'jt'], ['number', __t('कितने'), 5, 'jn'], ['text', __t('Salary ₹/माह'), 40, 'js']].forEach(function (c) {
        var i = document.createElement('input'); i.type = c[0]; i.placeholder = c[1]; i.className = c[3]; i.autocomplete = 'off';
        if (c[0] === 'number') { i.min = 1; i.max = 5000; } else i.maxLength = c[2];
        i.style.cssText = 'width:100%;padding:9px;border:1px solid #cfd6e0;border-radius:8px;font-size:14px;box-sizing:border-box;'; r.appendChild(i);
      });
      var x = el('button', 'btn', '✕'); x.type = 'button'; x.title = 'हटाएं'; x.style.cssText = 'background:#fff;border:1px solid #cfd6e0;color:#c0392b;padding:6px 10px;';
      x.onclick = function () { r.remove(); upd(); }; r.appendChild(x); list.appendChild(r); upd();
    }
    var add = el('button', 'btn', __t('➕ एक और पद / Trade जोड़ें')); add.type = 'button'; add.style.cssText = 'background:#fff;border:1px dashed #11766F;color:#11766F;font-weight:700;margin-top:4px;';
    function upd() { add.style.display = list.children.length >= max ? 'none' : ''; }
    add.onclick = addRow;
    wrap.appendChild(list); wrap.appendChild(add);
    wrap.collect = function () {
      var out = [], bad = '';
      Array.prototype.forEach.call(list.children, function (r) {
        var t = r.querySelector('.jt').value.trim(), nn = r.querySelector('.jn').value.trim(), sal = r.querySelector('.js').value.trim();
        if (!t && !nn && !sal) return;
        if (!t || !(Number(nn) >= 1 && Number(nn) <= 5000) || !sal) { bad = __t('हर अतिरिक्त पद में पद का नाम, कितने चाहिए (संख्या) और Salary तीनों भरें।'); return; }
        out.push({ t: t, n: Number(nn), s: sal });
      });
      return { bad: bad, json: out.length ? JSON.stringify(out) : '' };
    };
    return wrap;
  }

  window.regOpen = function (name, edit) {
    var cfg = FORMS[name], host = $('regHost'); if (!cfg || !host) return;
    editCtx = edit && edit.id ? edit : null; jobBox = null;
    cur = name; openedAt = Date.now(); sending = false; submitKey = newKey();
    var draft = editCtx ? editDraft(cfg, editCtx.values || {}) : loadDraft(name), sc = editCtx ? '' : staffCode();
    host.textContent = '';
    var box = el('div', 'rf-box');
    box.appendChild(el('h3', 'rf-h', editCtx ? __t('✏️ अपनी जानकारी Edit करें') + ' (' + esc(editCtx.id) + ')' : esc(cfg.title)));
    if (editCtx) box.appendChild(el('div', 'rf-tip', __t('ℹ️ पहली बार फॉर्म भरने के 12 घंटे तक ही Edit हो सकता है। Mobile Number और Resume यहाँ नहीं बदलते।') + (editCtx.editUntil ? ' ' + __t('Edit की आख़िरी सीमा: ') + esc(editCtx.editUntil) : '')));
    else box.appendChild(el('p', 'rf-intro', cfg.intro));
    var warn = el('p', 'rf-warn', __t('⚠️ कृपया अपनी सही और सत्य जानकारी ही भरें। गलत/फ़र्ज़ी जानकारी पर कानूनी कार्रवाई हो सकती है। (Security Purpose)'));
    box.appendChild(warn);
    if (sc) {
      var s = el('div', 'rf-staff', __t('🔒 <span>आपको यह Link जिस Staff से मिला:</span>'));
      var si = document.createElement('input'); si.type = 'text'; si.id = 'rf_staff'; si.value = sc; si.readOnly = true; si.tabIndex = -1; si.setAttribute('aria-readonly', 'true');
      s.appendChild(si); s.appendChild(el('span', null, __t('<small>(बदला नहीं जा सकता)</small>')));
      box.appendChild(s);
    }
    cfg.groups.forEach(function (g) {
      box.appendChild(el('div', 'rf-grp', esc(g[0])));
      var grid = el('div', 'rf-grid');
      g[1].forEach(function (f) {
        if (editCtx && f.t === 'file') return;                      // Edit mein Resume nahi badalta
        var fe = fieldEl(f, draft[f.k], draft[f.k + '__other']);
        if (editCtx && f.mob) { var mi = fe.querySelector('input'); if (mi) { mi.readOnly = true; mi.tabIndex = -1; } }
        grid.appendChild(fe);
      });
      box.appendChild(grid);
    });
    if (name === 'company' && !editCtx) {
      box.appendChild(el('div', 'rf-grp', __t('➕ इसी Company के और पद (Fitter, Welder, Helper, Carpenter...) — वैकल्पिक')));
      box.appendChild(el('div', 'rf-tip', __t('ℹ️ ऊपर का पद + यहां जोड़े गए पद — सब एक ही Company ID में रहेंगे। Duty Time सब का एक ही रहेगा (अगले कदम में Benefits Form में भरेंगे)। ज़्यादा से ज़्यादा 9 और पद।')));
      jobBox = jobLinesBox(9); box.appendChild(jobBox);
    }
    var hp = el('div', 'rf-hp'); hp.innerHTML = '<label>Website<input type="text" id="rf_website" tabindex="-1" autocomplete="off"></label>'; box.appendChild(hp);
    if (name === 'company' && !editCtx) {
      var ag = el('div', 'rf-agree');
      ag.innerHTML = '<b>' + esc(__t('🤝 Company Service Agreement (ज़रूरी पढ़ें)')) + '</b><ul><li>' + esc(__t('शुल्क: EkVeera द्वारा आपकी Company के लिए तय दर प्रति Candidate (सिर्फ़ जो Join करे)')) + '</li><li>' + esc(__t('EkVeera की ज़िम्मेदारी: Join से 30 दिन (1 महीना)')) + '</li><li>' + esc(__t('30 दिन के अंदर Candidate छोड़े तो 1 बदले का Candidate (Replacement)')) + '</li><li>' + esc(__t('30 दिन के बाद छोड़े तो EkVeera की कोई ज़िम्मेदारी नहीं')) + '</li></ul>' +
        '<a href="company-agreement.html" target="_blank" rel="noopener">' + esc(__t('📄 पूरा Agreement पढ़ें / भरें / Print करें')) + '</a>' +
        '<label class="rf-agree-ck"><input type="checkbox" id="rf_agree"><span>' + esc(__t('मैंने Company Service Agreement की शर्तें पढ़ ली हैं और स्वीकार करता/करती हूं।')) + ' <i style="color:#c0392b;font-style:normal">*</i></span></label>';
      box.appendChild(ag);
    }
    if ((name === 'candidate' || name === 'training') && !editCtx) {      // v56 (Audit / DPDP): 18 से कम उम्र पर अभिभावक की सहमति
      var gw = el('label', 'rf-consent'); gw.id = 'rf_guardian_wrap'; gw.style.display = 'none';
      gw.innerHTML = '<input type="checkbox" id="rf_guardian"><span>' + esc(__t('मैं 18 वर्ष से कम उम्र का/की हूँ और मेरे माता-पिता / अभिभावक ने मेरी जानकारी देने की सहमति दी है।')) + ' <i style="color:#c0392b;font-style:normal">*</i></span>';
      box.appendChild(gw);
      var ag0 = $('rf_age'); if (ag0) { var tg = function () { var n = Number(ag0.value); gw.style.display = (n > 0 && n < 18) ? 'flex' : 'none'; }; ag0.addEventListener('input', tg); ag0.addEventListener('change', tg); }
    }
    var cons = el('label', 'rf-consent'); cons.innerHTML = '<input type="checkbox" id="rf_consent"><span>' + esc(cfg.consent) + ' <i style="color:#c0392b;font-style:normal">*</i></span>'; box.appendChild(cons);
    var acts = el('div', 'rf-actions');
    var sb = el('button', 'btn btn-primary', editCtx ? __t('💾 बदलाव सेव करें') : __t('✅ जमा करें')); sb.type = 'button'; sb.id = 'rfSubmit'; sb.style.cssText = 'flex:1;min-width:200px;justify-content:center;'; sb.onclick = submit;
    var cb = el('button', 'btn', __t('बंद करें')); cb.type = 'button'; cb.style.cssText = 'background:#fff;border:1px solid #cfd6e0;color:#0B1F3A;'; cb.onclick = function () { host.style.display = 'none'; cur = null; editCtx = null; };
    acts.appendChild(sb); acts.appendChild(cb); box.appendChild(acts);
    box.appendChild(el('p', 'rf-msg', '')); box.lastChild.id = 'rfMsg';
    host.appendChild(box); host.style.display = 'block';
    if (editCtx) { var cc = $('rf_consent'); if (cc) cc.checked = true; }
    if (name === 'candidate' && !editCtx) applyBuiltResume(box);
    setTimeout(function () { host.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  };

  // Resume Builder se aaya ho to: bana hua Word Resume file-box mein lagao + naam/mobile/email pehle se bharo
  function applyBuiltResume(box) {
    var built = null, pre = null;
    try { built = JSON.parse(sessionStorage.getItem('ekveera_built_resume') || 'null'); pre = JSON.parse(localStorage.getItem('ekveera_resume_prefill') || 'null'); } catch (e) {}
    if (pre) Object.keys(pre).forEach(function (k) { var i = $('rf_' + k.replace(/\W/g, '_')); if (i && !i.value && pre[k]) { i.value = pre[k]; i.dispatchEvent(new Event('input')); } });
    if (!built || !built.b64) return;
    try {
      var bin = atob(built.b64), u8 = new Uint8Array(bin.length); for (var n = 0; n < bin.length; n++) u8[n] = bin.charCodeAt(n);
      var file = new File([u8], built.name, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      var dt = new DataTransfer(); dt.items.add(file); var fi = $('rf_file'); fi.files = dt.files;
      fi.parentNode.appendChild(el('small', null, __t('✅ आपका बनाया हुआ Resume (<strong>') + esc(built.name) + __t('</strong>) अपने-आप लग गया है — चाहें तो दूसरा चुन सकते हैं।')));
      if (file.size > 100 * 1024 && window.EKV_FILES) {
        window.EKV_FILES.process(file, { allow: ['docx'], noPreview: true }).then(function (r) {
          if (r && r.file) { try { var d2 = new DataTransfer(); d2.items.add(r.file); fi.files = d2.files; } catch (e) {} }
          else { fi.value = ''; markBad({ k: 'file' }, (r && r.error) || __t('Resume 100 KB से बड़ा है — दूसरी फ़ाइल चुनें।')); }
        });
      }
      sessionStorage.removeItem('ekveera_built_resume');
    } catch (e) { /* पुराना Browser: ख़ुद फ़ाइल चुननी होगी */ }
  }

  function setMsg(t, ok) { var m = $('rfMsg'); if (!m) return; m.style.color = ok ? '#11766F' : '#c0392b'; m.textContent = t; }
  function markBad(f, text) {
    var i = $('rf_' + f.k.replace(/\W/g, '_')); if (!i) return; var w = i.parentNode; w.classList.add('bad');
    var e = w.querySelector('.rf-err'); if (e) e.remove(); w.appendChild(el('span', 'rf-err', esc(text)));
  }
  function fileToB64(file) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1] || ''); }; r.onerror = rej; r.readAsDataURL(file); });
  }

  async function submit() {
    if (sending || !cur) return;
    var cfg = FORMS[cur], params = { action: 'submitregistration', form: cur }, firstBad = null, file = null;
    document.querySelectorAll('.rf-f.bad').forEach(function (w) { w.classList.remove('bad'); var e = w.querySelector('.rf-err'); if (e) e.remove(); });
    cfg.groups.forEach(function (g) { g[1].forEach(function (f) {
      var i = $('rf_' + f.k.replace(/\W/g, '_')); if (!i) return;
      var v = f.t === 'file' ? '' : String(i.value || '').trim(), bad = '';
      if (f.t === 'file') {
        file = i.files && i.files[0];
        if (!file && f.req) bad = __t('कृपया Resume चुनें');
        else if (file) {
          if (!/\.(pdf|docx?|jpe?g|png|webp)$/i.test(file.name)) bad = __t('सिर्फ़ PDF, Word या फोटो (JPG/PNG) फ़ाइल चुनें');
          else if (file.size > 100 * 1024) bad = __t('फ़ाइल 100 KB से छोटी होनी चाहिए — दोबारा चुनें (बड़ी फोटो/Word अपने-आप छोटी हो जाती है)');
        }
      } else if (f.t === 'select' && v === 'Other') {
        var oi = $('rf_' + f.k.replace(/\W/g, '_') + '__other'), ot = oi ? String(oi.value || '').replace(/\s+/g, ' ').trim() : '';
        if (!ot) { bad = __t('"Other" चुना है — नीचे खाली बॉक्स में अपनी जानकारी लिखें'); if (oi) { markBad(f, bad); bad = ''; if (!firstBad) firstBad = oi; } }
        else v = 'Other - ' + ot;
      } else if (f.req && !v) bad = __t('यह ज़रूरी है');
      else if (v && f.mob && v.replace(/\D/g, '').length < 10) bad = __t('10 अंकों का सही नंबर डालें');
      else if (v && f.t === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) bad = __t('सही Email डालें (name@gmail.com)');
      else if (v && f.t === 'number' && (isNaN(Number(v)) || (f.min != null && Number(v) < f.min) || (f.max != null && Number(v) > f.max))) bad = __t('सही संख्या डालें');
      else if (v && f.t === 'date' && v < todayIso()) bad = __t('आज या आगे की तारीख चुनें');
      if (bad) { markBad(f, bad); if (!firstBad) firstBad = i; }
      else if (f.t !== 'file') params[f.k] = v;
    }); });
    if (cur === 'company' && jobBox && !editCtx) { var jc = jobBox.collect(); if (jc.bad) { setMsg(jc.bad, false); jobBox.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; } if (jc.json) params.extrajobs = jc.json; }
    var sc = $('rf_staff'); params['staff code'] = sc ? sc.value : '';
    if (editCtx) { params.action = 'updateregistration'; params.id = editCtx.id; params.mobile = editCtx.mobile; delete params['staff code']; }
    else if (submitKey) params.submitKey = submitKey;
    if (firstBad) { setMsg(__t('कृपया लाल निशान वाली जानकारी ठीक करें।'), false); firstBad.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (cur === 'company' && !editCtx && $('rf_agree') && !$('rf_agree').checked) { setMsg(__t('आगे बढ़ने के लिए Company Service Agreement पढ़कर उसकी सहमति (✔) पर टिक करें।'), false); $('rf_agree').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    var gwEl = $('rf_guardian_wrap'), ageEl = $('rf_age');
    if (gwEl && ageEl && Number(ageEl.value) > 0 && Number(ageEl.value) < 18) {
      if (!$('rf_guardian').checked) { setMsg(__t('18 वर्ष से कम उम्र के लिए माता-पिता / अभिभावक की सहमति (✔) ज़रूरी है।'), false); gwEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      params['guardian consent'] = 'yes';
    }
    if (!$('rf_consent').checked) { setMsg(__t('आगे बढ़ने के लिए नीचे सहमति (✔) पर टिक करें।'), false); $('rf_consent').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    params.consent = 'yes'; params.website = $('rf_website').value; params.elapsed = String(Math.round((Date.now() - openedAt) / 1000));

    sending = true;
    var btn = $('rfSubmit'), old = btn.textContent; btn.disabled = true; btn.textContent = __t('⏳ जमा हो रहा है...');
    setMsg(__t('कृपया रुकें — आपकी जानकारी सुरक्षित की जा रही है, ID बनने में 10–40 सेकंड लग सकते हैं। पेज बंद न करें।'), true);
    var ctrl = new AbortController(), to = setTimeout(function () { ctrl.abort(); }, 150000);
    try {
      if (file) params.fileBase64 = await fileToB64(file);
      var data = null;
      if (INTAKE_URL && !editCtx) {                       // 🚪 Front Door (Cloudflare) — Bheed me bhi turant; na chale to purana raasta
        try {
          var ir = await fetch(INTAKE_URL + '/intake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(params), signal: ctrl.signal });
          if (ir.status < 500) { data = await ir.json(); if (data && data.status === 'queued') data.viaD1 = true; }
        } catch (e0) { data = null; }
      }
      if (!data) {
        var res = await fetch(SEARCH_WEB_APP_URL, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(params), signal: ctrl.signal });
        data = await res.json();
      }
      if (data && data.status === 'ok' && editCtx) { var nm0 = cur; editCtx = null; showEdited(nm0, data); return; }
      if (data && data.status === 'ok') { try { localStorage.removeItem(draftKey(cur)); } catch (e) {} showSuccess(cur, data, params); return; }
      if (data && data.status === 'duplicate') { showDuplicate(cur, data, params); return; }
      if (data && data.status === 'queued' && data.ticket) { waitTicket(cur, data, params); return; }
      setMsg((data && data.message) || __t('कुछ गड़बड़ हो गई — दोबारा कोशिश करें।'), false);
    } catch (err) {
      setMsg(err && err.name === 'AbortError'
        ? __t('जवाब आने में ज़्यादा समय लग रहा है। कृपया दोबारा फॉर्म न भरें — 2 मिनट बाद "अपनी ID यहीं देखें" बॉक्स में अपना Mobile/Email डालकर ID देखें।')
        : __t('Internet चेक करके दोबारा कोशिश करें।'), false);
    } finally { clearTimeout(to); sending = false; btn.disabled = false; btn.textContent = old; }
  }

  // 🛟 Bheed me Form Queue me surakshit hota hai — Ticket se ID aane tak ruko (har 8 second jaanch, 5 minute tak)
  async function waitTicket(name, q, params) {
    var tries = 0, ticket = q.ticket;
    setMsg(__t('✅ आपका फॉर्म सुरक्षित मिल गया है। अभी भीड़ ज़्यादा है, इसलिए ID बनने में थोड़ा समय लग रहा है — कृपया यह पेज बंद न करें और दोबारा फॉर्म न भरें।'), true);
    try { localStorage.setItem('ekv_ticket_' + name, ticket); } catch (e) {}
    while (tries++ < 40) {
      await new Promise(function (r) { setTimeout(r, 8000); });
      try {
        var res = q.viaD1 && INTAKE_URL ? await fetch(INTAKE_URL + '/intake/status?ticket=' + encodeURIComponent(ticket))
          : await fetch(SEARCH_WEB_APP_URL, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ action: 'regticket', ticket: ticket }) });
        var d = await res.json();
        if (d && d.status === 'ok') { try { localStorage.removeItem(draftKey(name)); localStorage.removeItem('ekv_ticket_' + name); } catch (e) {} showSuccess(name, d, params); return; }
        if (d && d.status === 'duplicate') { showDuplicate(name, d, params); return; }
        if (d && d.status === 'error') { setMsg(d.message || __t('कुछ गड़बड़ हो गई — दोबारा कोशिश करें।'), false); return; }
      } catch (e) { /* Internet atka — agli baar phir */ }
    }
    setMsg(__t('आपका फॉर्म सुरक्षित है। ID आने में देर हो रही है — कृपया दोबारा फॉर्म न भरें; ID थोड़ी देर में बन जाएगी, या 10 मिनट बाद "अपनी ID यहीं देखें" से देखें।'), true);
  }

  function showSuccess(name, data, params) {
    var host = $('regHost'); host.textContent = '';
    var box = el('div', 'rf-box'), ok = el('div', 'rf-ok');
    var label = name === 'training' ? 'Training ID' : name === 'company' ? 'Company ID' : 'Candidate ID';
    ok.appendChild(el('div', null, '<div style="font-size:46px">✅</div>'));
    ok.appendChild(el('h3', null, __t('धन्यवाद! आपका फॉर्म जमा हो गया')));
    if (window.ekvThanks) ekvThanks(ok, { name: (params && (params['name'] || params['contact person'] || params['company name'])) || '', kind: name });
    ok.appendChild(el('p', null, __t('आपकी <strong>') + label + '</strong>:'));
    ok.appendChild(el('div', 'rf-id', esc(data.id || __t('— (Email देखें)'))));
    var cp = el('div', null, ''); var cpb = el('button', 'btn', __t('📋 ID Copy करें')); cpb.type = 'button'; cpb.style.cssText = 'background:#fff;border:1px solid #cfd6e0;color:#0B1F3A;';
    cpb.onclick = function () { try { navigator.clipboard.writeText(data.id); cpb.textContent = __t('✅ Copy हो गई'); } catch (e) { window.prompt(__t('ID Copy करें:'), data.id); } };
    if (data.id) { cp.appendChild(cpb); ok.appendChild(cp); }
    if (data.resumeWarn) ok.appendChild(el('div', 'rf-tip', '⚠️ ' + esc(data.resumeWarn)));
    ok.appendChild(el('p', null, __t('📌 यह ID लिखकर या Screenshot लेकर रख लें। खो जाए तो इसी Mobile से "अपनी ID यहीं देखें" में फिर मिल जाएगी।')));
    if (data.id) {
      ok.appendChild(el('div', 'rf-tip', __t('✏️ कोई गलती हो गई? फॉर्म जमा होने के 12 घंटे के अंदर आप अपनी जानकारी Edit कर सकते हैं।')));
      var eb0 = el('button', 'btn', __t('✏️ जानकारी Edit करें')); eb0.type = 'button'; eb0.style.cssText = 'background:#fff;border:1px solid #cfd6e0;color:#0B1F3A;';
      eb0.onclick = function () { openEdit(name, data.id, params[FORMS[name].mobKey || 'mobile number'] || params['contact number'] || ''); }; ok.appendChild(eb0);
    }
    if (name === 'training') {
      if (data.batch) ok.appendChild(el('p', null, __t('📅 आपका Batch: <strong>') + esc(data.batch) + __t('</strong> (शुरू होने की तारीख के लिए Help → "मेरा Batch कब शुरू होगा")')));
      if (data.payLink) {
        ok.appendChild(el('div', 'rf-tip', __t('💳 <strong>अगला कदम — ₹99 Training Fee:</strong> नीचे बटन से Pay करें (UPI / Card / Netbanking)। Payment के बाद अपना नाम + Payment Screenshot WhatsApp पर भेजें — तब आपको ID Card का Access Code मिलेगा।')));
        var pb = el('a', 'btn btn-primary', __t('💳 अभी ₹99 Pay करें')); pb.href = data.payLink; pb.target = '_blank'; pb.rel = 'noopener'; ok.appendChild(pb);
      } else {
        ok.appendChild(el('div', 'rf-tip', __t('💳 ₹99 Fee का Payment बटन अभी नहीं बन पाया — नीचे WhatsApp बटन से हमें बताएं, हम Link भेज देंगे।')));
      }
      var wa = el('a', 'btn', __t('💬 Screenshot WhatsApp पर भेजें')); wa.style.cssText = 'background:#25D366;color:#fff;';
      wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(__t('Namaste EkVeera, maine ₹99 training fee pay ki hai. Meri Training ID: ') + (data.id || '') + __t('. Payment screenshot share kar raha hoon.'));
      wa.target = '_blank'; wa.rel = 'noopener'; ok.appendChild(wa);
    } else if (name === 'company') {
      ok.appendChild(el('div', 'rf-tip', __t('📋 <strong>अगला कदम:</strong> Candidate को बताने के लिए हमें आपसे यह जानकारी भी चाहिए — Duty Time, Salary, चाय-नाश्ता-खाना, रहना आदि (Company Benefits Form)।')));
      var nb = el('button', 'btn btn-primary', __t('📋 अभी Benefits Form भरें')); nb.type = 'button';
      nb.onclick = function () {
        host.style.display = 'none';
        var a = $('cfCompanyId'), b = $('cfCompanyName'), c = $('cfMobile'), d = $('cfContactName'), em = $('cfEmail');
        if (a) { a.value = data.id || ''; b.value = params['company name'] || ''; c.value = params['contact number'] || ''; d.value = params['contact person'] || ''; em.value = params['email id'] || '';
          [a, b, c, d, em].forEach(function (x) { x.dispatchEvent(new Event('input')); }); }
        if (window.cfShowPanel) window.cfShowPanel('online'); else location.href = 'placement.html?cid=' + encodeURIComponent(data.id || '') + '#companyinfo';
      };
      ok.appendChild(nb);
      if (data.extra) ok.appendChild(el('div', 'rf-tip', __t('✅ कुल ') + (Number(data.extra) + 1) + __t(' पद इस Company ID में जुड़ गए।')));
      var mb = el('button', 'btn', __t('➕ इसी Company के और पद जोड़ें')); mb.type = 'button'; mb.style.cssText = 'background:#fff;border:1px dashed #11766F;color:#11766F;font-weight:700;';
      mb.onclick = function () {
        mb.style.display = 'none';
        var bx = el('div', 'rf-tip', ''), jb = jobLinesBox(9), go = el('button', 'btn btn-primary', __t('✅ ये पद जोड़ें')), mm = el('p', null, '');
        go.type = 'button'; bx.appendChild(jb); bx.appendChild(go); bx.appendChild(mm); mb.parentNode.insertBefore(bx, mb.nextSibling);
        go.onclick = async function () {
          var c = jb.collect(); if (c.bad || !c.json) { mm.style.color = '#c0392b'; mm.textContent = c.bad || __t('कम से कम एक पद भरें।'); return; }
          go.disabled = true; mm.style.color = '#555'; mm.textContent = __t('⏳ जोड़ रहे हैं...');
          try {
            var rs = await fetch(SEARCH_WEB_APP_URL, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ action: 'addvacancies', form: 'company', id: data.id, mobile: params['contact number'] || '', extrajobs: c.json }) });
            var d2 = await rs.json();
            if (d2 && d2.status === 'ok') { mm.style.color = '#11766F'; mm.textContent = __t('✅ जुड़ गए। इस Company में अब कुल पद: ') + d2.total; }
            else { mm.style.color = '#c0392b'; mm.textContent = (d2 && d2.message) || __t('कुछ गड़बड़ हुई — दोबारा कोशिश करें।'); go.disabled = false; }
          } catch (e) { mm.style.color = '#c0392b'; mm.textContent = __t('Internet चेक करके दोबारा कोशिश करें।'); go.disabled = false; }
        };
      };
      ok.appendChild(mb);
    } else {
      var sb = el('button', 'btn btn-primary', __t('🏢 अब Company / Job खोजें')); sb.type = 'button';
      sb.onclick = function () { host.style.display = 'none'; if (window.switchSearchTab) switchSearchTab('company'); var s = $('search'); if (s) s.scrollIntoView({ behavior: 'smooth' }); };
      ok.appendChild(sb);
      ok.appendChild(el('div', 'rf-tip', __t('💡 आपकी जानकारी Companies को Search में दिखेगी (आपका नाम/Mobile/Email छुपा रहता है)। Company पसंद करेगी तो आपसे संपर्क किया जाएगा।')));
    }
    var again = el('button', 'btn', __t('नया फॉर्म भरें')); again.type = 'button'; again.style.cssText = 'background:#fff;border:1px solid #cfd6e0;color:#0B1F3A;';
    again.onclick = function () { regOpen(name); }; ok.appendChild(again);
    box.appendChild(ok); host.appendChild(box); host.style.display = 'block';
    host.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Server se purani jaankari laakar Edit form kholna (ID + Mobile ka milan Server karta hai)
  async function openEdit(name, id, mobile) {
    var host = $('regHost'); if (!host) return;
    setMsg(__t('जांचा जा रहा है...'), true);
    try {
      var d = await (await fetch(SEARCH_WEB_APP_URL, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ action: 'getregistration', form: name, id: id, mobile: mobile }) })).json();
      if (d && d.status === 'ok' && d.editable) { regOpen(name, { id: id, mobile: mobile, values: d.values || {}, editUntil: d.editUntil || '' }); return; }
      setMsg((d && d.message) || __t('अब Edit नहीं हो सकता (12 घंटे पूरे हो चुके हैं)।'), false);
    } catch (e) { setMsg(__t('Internet चेक करके दोबारा कोशिश करें।'), false); }
  }
  window.regEdit = openEdit;

  // ✏️ Form ke paas wale box se: ID + Mobile daalkar OK -> bhara hua form khule (12 ghante ke andar)
  window.regEditGo = function (name) {
    var idEl = $('edId_' + name), mobEl = $('edMob_' + name);
    var id = idEl ? idEl.value.trim().toUpperCase() : '', mob = mobEl ? mobEl.value.replace(/\D/g, '').slice(-10) : '';
    if (!id || mob.length !== 10) { alert(__t('अपनी ID और 10 अंकों का Mobile Number डालें।')); return; }
    openEdit(name, id, mob);
  };

  // Pehle se bhara hua form: "aapka form ho chuka hai" + (12 ghante ke andar) Edit ka option
  function showDuplicate(name, data, params) {
    var host = $('regHost'); host.textContent = '';
    var box = el('div', 'rf-box'), ok = el('div', 'rf-ok');
    ok.appendChild(el('div', null, '<div style="font-size:46px">ℹ️</div>'));
    ok.appendChild(el('h3', null, __t('आपका फॉर्म पहले ही भरा जा चुका है')));
    if (data.id) { ok.appendChild(el('p', null, __t('आपकी ID:'))); ok.appendChild(el('div', 'rf-id', esc(data.id))); }
    ok.appendChild(el('p', null, esc(data.message || '')));
    if (data.editable) {
      var eb = el('button', 'btn btn-primary', __t('✏️ जानकारी Edit करें')); eb.type = 'button';
      eb.onclick = function () { openEdit(name, data.id, params['mobile number'] || params['contact number'] || ''); }; ok.appendChild(eb);
    } else {
      var wa = el('a', 'btn', __t('💬 बदलाव के लिए WhatsApp करें')); wa.style.cssText = 'background:#25D366;color:#fff;';
      wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Namaste EkVeera, meri ID ' + (data.id || '') + ' ki jaankari badalni hai.'); wa.target = '_blank'; wa.rel = 'noopener'; ok.appendChild(wa);
    }
    var cl = el('button', 'btn', __t('बंद करें')); cl.type = 'button'; cl.style.cssText = 'background:#fff;border:1px solid #cfd6e0;color:#0B1F3A;margin-left:8px;';
    cl.onclick = function () { host.style.display = 'none'; cur = null; }; ok.appendChild(cl);
    box.appendChild(ok); host.appendChild(box); host.style.display = 'block';
    host.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function showEdited(name, data) {
    var host = $('regHost'); host.textContent = '';
    var box = el('div', 'rf-box'), ok = el('div', 'rf-ok');
    ok.appendChild(el('div', null, '<div style="font-size:46px">✅</div>'));
    ok.appendChild(el('h3', null, __t('आपकी जानकारी अपडेट हो गई')));
    if (data.id) ok.appendChild(el('div', 'rf-id', esc(data.id)));
    var cl = el('button', 'btn btn-primary', __t('ठीक है')); cl.type = 'button'; cl.onclick = function () { host.style.display = 'none'; cur = null; }; ok.appendChild(cl);
    box.appendChild(ok); host.appendChild(box); host.style.display = 'block';
  }

  // Training page: Payment Link kho gaya to Training ID + Mobile se dobara paana
  window.regGetPayLink = async function () {
    var id = $('plTid'), mob = $('plMob'), msg = $('plMsg'), btn = $('plBtn');
    if (!id || !mob) return;
    btn.style.display = 'none'; msg.style.color = '#334056';
    if (!id.value.trim() || mob.value.replace(/\D/g, '').length < 10) { msg.style.color = '#c0392b'; msg.textContent = __t('Training ID और 10 अंकों का Mobile Number डालें।'); return; }
    msg.textContent = __t('जांचा जा रहा है...');
    try {
      var d = await (await fetch(SEARCH_WEB_APP_URL, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ action: 'getpaymentlink', kind: 'training', id: id.value.trim(), mobile: mob.value.trim() }) })).json();
      if (d.status !== 'ok') { msg.style.color = '#c0392b'; msg.textContent = d.message || __t('Link नहीं मिला।'); return; }
      if (d.paid) { msg.style.color = '#11766F'; msg.textContent = __t('✅ आपका ₹99 Payment हो चुका है। अब ID Card के Access Code के लिए नीचे WhatsApp बटन दबाएं।'); return; }
      msg.style.color = '#11766F'; msg.textContent = (d.name ? d.name + ', ' : '') + __t('यह रहा आपका Payment Link:'); btn.href = d.payLink; btn.style.display = 'inline-flex';
    } catch (e) { msg.style.color = '#c0392b'; msg.textContent = __t('Internet चेक करके दोबारा कोशिश करें।'); }
  };

  // Link se seedha khulna:  ?open=candidate | company | training  (Help Center bhi yahi use karta hai)
  function init() {
    try {
      var o = new URLSearchParams(location.search).get('open');
      if (o && FORMS[o] && $('regHost')) setTimeout(function () { regOpen(o); }, 500);
    } catch (e) {}
  }
  window.__rf = { FORMS: FORMS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
