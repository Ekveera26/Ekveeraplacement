
  window.addEventListener('scroll', function () {
    const btn = document.getElementById('backToTopBtn');
    if (!btn) return;
    btn.style.display = (window.scrollY > 500) ? 'flex' : 'none';
  });



  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => observer.observe(el));

  // Countdown — अब यह Admin द्वारा Set किए गए Date/Time से चलेगा (Backend से लिया जाता है)
  let ekveeraBatchTarget = null;
  async function loadBatchTimer() {
    try {
      const res = await fetch('https://script.google.com/macros/s/AKfycbycx5J5DMOVq3hpfbVPvyD6yDHXX2C2TEA9HdptFEEmv73g5VeiJ9Ov608hnK15AlpzHA/exec?action=getbatchtimer&_=' + Date.now());
      const data = await res.json();
      const banner = document.querySelector('.countdown-banner');
      if (data.status === 'ok' && data.datetime) {
        ekveeraBatchTarget = new Date(data.datetime);
        const labelEl = document.getElementById('cd-label');
        if (labelEl && data.label) labelEl.textContent = data.label;
        if (banner) banner.style.display = 'block';
        updateCountdown();   // turant dikhao — 1 second ruk kar 0 nahi
      } else if (banner) {
        banner.style.display = 'none'; // जब तक Admin कोई Date सेट नहीं करता, बैनर छुपा रहेगा
      }
    } catch (err) { /* चुपचाप छोड़ दें */ }
  }
  function updateCountdown(){
    if (!ekveeraBatchTarget) return;
    const now = new Date();
    let diff = ekveeraBatchTarget - now;
    if (diff < 0) diff = 0;
    const d = Math.floor(diff/(1000*60*60*24));
    const h = Math.floor((diff/(1000*60*60))%24);
    const m = Math.floor((diff/(1000*60))%60);
    const s = Math.floor((diff/1000)%60);
    const dEl = document.getElementById('cd-days'), hEl = document.getElementById('cd-hours'),
          mEl = document.getElementById('cd-mins'), sEl = document.getElementById('cd-secs');
    if (dEl) dEl.textContent = d;
    if (hEl) hEl.textContent = h;
    if (mEl) mEl.textContent = m;
    if (sEl) sEl.textContent = s;
  }
  loadBatchTimer();
  setInterval(updateCountdown, 1000);
  setInterval(loadBatchTimer, 60000); // हर 1 मिनट में दोबारा चेक — ताकि नया Set किया Time भी दिख जाए

  // Live Trust Numbers
  // पहले localStorage में जो पिछली बार का Cache मिला है वही तुरंत दिखा दो (ताकि "--" कभी न दिखे,
  // न ही Number गायब होकर दोबारा आए) — फिर background में नया, ताज़ा Data लाकर उसकी जगह अपडेट कर दो।
  const EKVEERA_STATS_CACHE_KEY = 'ekveera_stats_cache_v2';
  const nz = v => (v == null || v === '' || isNaN(Number(v))) ? 0 : v;   // khali/undefined kabhi nahi — hamesha number (0 bhi)
  function paintStats(stats) {
    const cEl = document.getElementById('statTotalCandidates');
    if (!cEl) return;
    cEl.textContent = nz(stats.totalCandidates);
    document.getElementById('statTotalPlaced').textContent = nz(stats.totalPlaced);
    document.getElementById('statTotalCompanies').textContent = nz(stats.totalCompanies);
    const kEl = document.getElementById('statTotalKarigar'), uEl = document.getElementById('statTotalCustomers');
    if (kEl && stats.totalKarigar != null) kEl.textContent = stats.totalKarigar;
    if (uEl && stats.totalCustomers != null) uEl.textContent = stats.totalCustomers;
    [['statRentGivers', stats.rentGivers], ['statRentTakers', stats.rentTakers], ['statRentItems', stats.rentItems], ['statTutStudents', stats.tutStudents], ['statTutTeachers', stats.tutTeachers], ['statTutSkills', stats.tutSkills]].forEach(function (x) {
      const el = document.getElementById(x[0]); if (el && x[1] != null) el.textContent = nz(x[1]);
    });
  }
  async function loadStats() {
    const cEl = document.getElementById('statTotalCandidates');
    if (!cEl) return; // इस Page पर Stats Cards नहीं हैं — कुछ न करें

    // Step 1: Cache में जो पहले से सेव है उसे तुरंत दिखाएं (कोई flicker/"--" नहीं)
    try {
      const cached = localStorage.getItem(EKVEERA_STATS_CACHE_KEY);
      if (cached) paintStats(JSON.parse(cached));
    } catch (err) { /* cache खराब हो तो अनदेखा करें */ }

    // Step 2: पीछे से असली, ताज़ा नंबर लाकर चुपचाप अपडेट कर दें
    try {
      const res = await fetch('https://script.google.com/macros/s/AKfycbycx5J5DMOVq3hpfbVPvyD6yDHXX2C2TEA9HdptFEEmv73g5VeiJ9Ov608hnK15AlpzHA/exec?action=getstats&_=' + Date.now());
      const data = await res.json();
      if (data.status === 'ok') {
        paintStats(data);
        localStorage.setItem(EKVEERA_STATS_CACHE_KEY, JSON.stringify(data));
      }
    } catch (err) { /* चुपचाप छोड़ दें — Cache वाला नंबर वैसे ही दिख रहा है */ }
    // For Rent + Tution की गिनती (अलग Server Action) — मिलते ही Cache में जोड़ दो
    try {
      const old = JSON.parse(localStorage.getItem(EKVEERA_STATS_CACHE_KEY) || '{}');
      const rr = await vcSecurePost({ action: 'rentpubstats' }), tt = await vcSecurePost({ action: 'tutpubstats' });
      if (rr && rr.status === 'ok') { old.rentGivers = rr.givers; old.rentTakers = rr.takers; old.rentItems = rr.items; }
      if (tt && tt.status === 'ok') { old.tutStudents = tt.students; old.tutTeachers = tt.teachers; old.tutSkills = tt.skills; }
      paintStats(old); localStorage.setItem(EKVEERA_STATS_CACHE_KEY, JSON.stringify(old));
    } catch (err2) { /* चुपचाप */ }
  }
  loadStats();

  // ---- Mobile Menu के अंदर Submenu खोलना/बंद करना (जैसे "Call Center Training" के नीचे कोर्स/फीस/ID Card आदि) ----
  function toggleMobileSubmenu(id, evt) {
    if (evt) evt.preventDefault();
    const sub = document.getElementById(id);
    if (!sub) return;
    sub.style.display = (window.getComputedStyle(sub).display === 'none') ? 'flex' : 'none';
  }

  // ---- Nav Dropdown (Desktop पर hover से खुलता है, Mobile/Tap पर click से) ----
  function toggleNavDropdown(el, evt) {
    if (window.innerWidth > 850) return; // Desktop पर hover से CSS खुद खुल जाता है
    if (evt) evt.preventDefault();
    const dd = el.closest('.nav-dropdown');
    if (!dd) return;
    const wasOpen = dd.classList.contains('open');
    document.querySelectorAll('.nav-dropdown.open').forEach(d => d.classList.remove('open'));
    if (!wasOpen) dd.classList.add('open');
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav-dropdown')) {
      document.querySelectorAll('.nav-dropdown.open').forEach(d => d.classList.remove('open'));
    }
  });

  // भाषा (Hindi/English) बदलना अब i18n.js में है — Header का "हिं | EN" बटन वहीं से चलता है

  // Certificate Generator: Password browser ki file me nahi rakha jaata (koi bhi dekh leta). Asli suraksha Server par hai —
  // Reg. No. Training Database me ho + Training complete ho + Certificate pehle jaari na hua ho, tabhi Certificate banta hai.
  var certAdminPw = '';
  async function checkCertPassword(){
    const inp = document.getElementById('certPasswordInput'), er = document.getElementById('certPasswordError'), pw = (inp.value || '').trim();
    er.style.display = 'none';
    if (!pw){ er.textContent = '❌ Password डालें'; er.style.display = 'block'; return; }
    try {
      const body = new URLSearchParams({ action: 'verifyadmin', password: pw });
      let r = await (await fetch(CERT_VERIFY_WEB_APP_URL, { method: 'POST', body: body })).json();
      let tok = '';
      if (r && r.status === 'otp'){   // 🔐 2FA: Email par aaya 6-ank ka Code
        const code = (window.prompt('📧 ' + (r.message || '6-अंक का Code Email पर भेजा गया है।')) || '').replace(/\D/g, '');
        if (code.length !== 6){ er.textContent = '❌ 6 अंक का Code डालें'; er.style.display = 'block'; return; }
        r = await (await fetch(CERT_VERIFY_WEB_APP_URL, { method: 'POST', body: new URLSearchParams({ action: 'adminotp', password: pw, code: code }) })).json();
        tok = (r && r.token) || '';
      }
      if (r && r.status === 'ok'){ certAdminPw = tok ? (pw + EKV_ADM_SEP + tok) : pw; inp.value = ''; document.getElementById('certLockScreen').style.display = 'none'; document.getElementById('certGeneratorArea').style.display = 'block'; return; }
      er.textContent = '❌ ' + ((r && r.message) || 'गलत Password, दोबारा कोशिश करें'); er.style.display = 'block';
    } catch (e) { er.textContent = '⚠️ अभी जाँच नहीं हो पाई — इंटरनेट देखकर दोबारा कोशिश करें।'; er.style.display = 'block'; }
  }

  // Dynamic Certificate generator using official transparent logo
  const certLogo = new Image();
  certLogo.src = 'logo.png';

  const CERT_VERIFY_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbycx5J5DMOVq3hpfbVPvyD6yDHXX2C2TEA9HdptFEEmv73g5VeiJ9Ov608hnK15AlpzHA/exec';

  async function checkTrainingCompleted(regNo){
    const res = await fetch(CERT_VERIFY_WEB_APP_URL, { method: 'POST', cache: 'no-store', body: new URLSearchParams({ action: 'cert', code: regNo, password: certAdminPw }) });   // 🔐 Admin Password Server par jaanchta hai
    if (!res.ok) throw new Error('Verify request failed');
    return await res.json(); // { status: 'ok' | 'not_completed' | 'not_found' | 'no_training_record' | 'error', ... }
  }

  async function generateCertificate(){
    const errorEl = document.getElementById('certError');
    errorEl.style.display = 'none';

    const name = document.getElementById('certName').value.trim() || 'Student Name';
    const idNo = document.getElementById('certId').value.trim() || '—';
    const dateVal = document.getElementById('certDate').value.trim() || new Date().toLocaleDateString('en-GB');
    const location = document.getElementById('certLocation').value.trim() || 'Maihar';

    if (!document.getElementById('certId').value.trim()){
      errorEl.textContent = __t('❌ कृपया Reg. No. / ID डालें, तभी Training Database से वेरीफाई हो पाएगा।');
      errorEl.style.display = 'block';
      return;
    }

    const genBtn = document.querySelector('button[onclick="generateCertificate()"]');
    const originalBtnText = genBtn ? genBtn.textContent : '';
    if (genBtn){ genBtn.disabled = true; genBtn.textContent = __t('जांच हो रही है...'); }

    let result;
    try {
      result = await checkTrainingCompleted(idNo);
    } catch (err){
      if (genBtn){ genBtn.disabled = false; genBtn.textContent = originalBtnText; }
      errorEl.textContent = __t('⚠️ अभी वेरीफाई नहीं हो पाया (इंटरनेट/सर्वर समस्या) — कृपया थोड़ी देर बाद फिर कोशिश करें।');
      errorEl.style.display = 'block';
      return;
    }
    if (genBtn){ genBtn.disabled = false; genBtn.textContent = originalBtnText; }

    if (result.status === 'not_found'){
      errorEl.textContent = __t('❌ यह Reg. No. Candidate Database में नहीं मिला। पहले उसका Reg. No. (column N) भरें।');
      errorEl.style.display = 'block';
      return;
    }
    if (result.status === 'no_training_record'){
      errorEl.textContent = __t('❌ इस कैंडिडेट का Training Database में कोई रिकॉर्ड नहीं मिला।');
      errorEl.style.display = 'block';
      return;
    }
    if (result.status === 'not_completed'){
      errorEl.textContent = __t('⚠️ Training अभी "Completed" नहीं है (मौजूदा status: ') + (result.trainingStatus || __t('खाली')) + __t(')। पहले Training Database में status "Completed" करें।');
      errorEl.style.display = 'block';
      return;
    }
    if (result.status === 'already_issued'){
      errorEl.textContent = __t('⚠️ इस कैंडिडेट का Certificate पहले ही बन चुका है। दोबारा नहीं बन सकता।');
      errorEl.style.display = 'block';
      return;
    }
    if (result.status !== 'ok'){
      errorEl.textContent = __t('⚠️ अभी वेरीफाई नहीं हो पाया — कृपया थोड़ी देर बाद फिर कोशिश करें।');
      errorEl.style.display = 'block';
      return;
    }

    const canvas = document.getElementById('certCanvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    function star(cx, cy, r, fill){
      ctx.save();
      ctx.beginPath();
      for (let i=0;i<10;i++){
        const ang = -Math.PI/2 + i*Math.PI/5;
        const rad = i%2===0 ? r : r*0.42;
        const x = cx + rad*Math.cos(ang), y = cy + rad*Math.sin(ang);
        if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
    }

    function draw(){
      ctx.fillStyle = '#FBF7EE';
      ctx.fillRect(0,0,W,H);

      // Borders
      ctx.strokeStyle = '#C9A24B';
      ctx.lineWidth = 10;
      ctx.strokeRect(18,18,W-36,H-36);
      ctx.strokeStyle = '#E8C878';
      ctx.lineWidth = 2;
      ctx.strokeRect(32,32,W-64,H-64);
      ctx.strokeStyle = '#152241';
      ctx.lineWidth = 2;
      ctx.strokeRect(46,46,W-92,H-92);

      // Corner ornaments
      function corner(cx, cy, sx, sy){
        ctx.strokeStyle = '#C9A24B'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+sx*24,cy); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx,cy+sy*24); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx,cy,4,0,Math.PI*2); ctx.fillStyle='#C9A24B'; ctx.fill();
      }
      corner(46,46,1,1); corner(W-46,46,-1,1); corner(46,H-46,1,-1); corner(W-46,H-46,-1,-1);

      // Logo
      if (certLogo.complete && certLogo.naturalWidth > 0){
        ctx.drawImage(certLogo, 70, 55, 140, 140);
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = '#5B6478';
      ctx.font = '600 13px "Work Sans", sans-serif';
      ctx.fillText('Reg. No.:- 28916', 70, 218);

      // Header (true center)
      ctx.textAlign = 'center';
      ctx.fillStyle = '#152241';
      ctx.font = '700 42px "Space Grotesk", sans-serif';
      ctx.fillText('EKVEERA', W/2, 98);
      ctx.font = '600 14px "Work Sans", sans-serif';
      ctx.fillStyle = '#3A4258';
      ctx.fillText('PLACEMENT  &  SERVICES', W/2, 121);

      const pillW = 360, pillH = 30, pillX = W/2-pillW/2, pillY = 134;
      ctx.fillStyle = '#152241';
      ctx.beginPath();
      ctx.moveTo(pillX+pillH/2, pillY);
      ctx.lineTo(pillX+pillW-pillH/2, pillY);
      ctx.arcTo(pillX+pillW, pillY, pillX+pillW, pillY+pillH/2, pillH/2);
      ctx.arcTo(pillX+pillW, pillY+pillH, pillX+pillW-pillH/2, pillY+pillH, pillH/2);
      ctx.lineTo(pillX+pillH/2, pillY+pillH);
      ctx.arcTo(pillX, pillY+pillH, pillX, pillY+pillH/2, pillH/2);
      ctx.arcTo(pillX, pillY, pillX+pillH/2, pillY, pillH/2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#E8C878';
      ctx.font = '600 12px "Space Grotesk", sans-serif';
      ctx.fillText('TRAINING   ·   PLACEMENT   ·   SERVICES', W/2, pillY+20);

      ctx.fillStyle = '#5B6478';
      ctx.font = 'italic 400 13px "Work Sans", sans-serif';
      ctx.fillText('YOUR TRUST, OUR COMMITMENT', W/2, 186);

      ctx.strokeStyle = '#C9A24B'; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(70, 205); ctx.lineTo(W-70, 205); ctx.stroke();

      // CERTIFICATE OF COMPLETION
      ctx.fillStyle = '#152241';
      ctx.font = '700 50px "Space Grotesk", sans-serif';
      ctx.fillText('CERTIFICATE', W/2, 272);
      ctx.font = '400 15px "Work Sans", sans-serif';
      ctx.fillStyle = '#5B6478';
      ctx.fillText('OF', W/2, 297);
      ctx.fillStyle = '#C9A24B';
      ctx.font = '700 32px "Space Grotesk", sans-serif';
      ctx.fillText('COMPLETION', W/2, 332);
      star(W/2-30, 350, 6, '#C9A24B'); star(W/2, 350, 6, '#C9A24B'); star(W/2+30, 350, 6, '#C9A24B');

      // Certify line + Name
      ctx.fillStyle = '#5B6478';
      ctx.font = 'italic 400 16px "Work Sans", sans-serif';
      ctx.fillText('This is to certify that', W/2, 378);

      ctx.fillStyle = '#152241';
      ctx.font = '700 34px "Space Grotesk", sans-serif';
      ctx.fillText(name, W/2, 415);
      const nameW = ctx.measureText(name).width;
      ctx.strokeStyle = '#C9A24B'; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(W/2-nameW/2-20, 428); ctx.lineTo(W/2+nameW/2+20, 428); ctx.stroke();
      star(W/2, 428, 5, '#C9A24B');

      // Description
      ctx.fillStyle = '#5B6478';
      ctx.font = '400 14px "Work Sans", sans-serif';
      ctx.fillText('has successfully completed the comprehensive training program on', W/2, 452);
      ctx.fillStyle = '#152241';
      ctx.font = '700 19px "Space Grotesk", sans-serif';
      ctx.fillText('"Advanced Call Center Skills and Customer Service Training"', W/2, 477);
      ctx.font = '400 13px "Work Sans", sans-serif';
      ctx.fillStyle = '#5B6478';
      ctx.fillText('conducted by EkVeera Placement & Services', W/2, 497);

      // Info box (ID / Reg / Date / Location)
      const ibX = 100, ibY = 512, ibW = W-200, ibH = 46;
      ctx.strokeStyle = '#C9A24B'; ctx.lineWidth = 1.25;
      ctx.strokeRect(ibX, ibY, ibW, ibH);
      ctx.beginPath(); ctx.moveTo(W/2, ibY+7); ctx.lineTo(W/2, ibY+ibH-7); ctx.stroke();

      function infoCell(x, label, value, align){
        ctx.textAlign = align;
        ctx.fillStyle = '#5B6478';
        ctx.font = '600 10px "Work Sans", sans-serif';
        ctx.fillText(label, x, ibY+18);
        ctx.fillStyle = '#152241';
        ctx.font = '700 17px "Space Grotesk", sans-serif';
        ctx.fillText(value, x, ibY+38);
      }
      infoCell(ibX+22, 'ID NO.', idNo, 'left');
      infoCell(W/2-22, 'REG. NO.', '28916', 'right');
      infoCell(W/2+22, 'DATE OF COMPLETION', dateVal, 'left');
      infoCell(ibX+ibW-22, 'LOCATION', location, 'right');
      ctx.textAlign = 'center';

      // Signatures
      ctx.strokeStyle = '#152241'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(130, 610); ctx.lineTo(330, 610); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W-330, 610); ctx.lineTo(W-130, 610); ctx.stroke();
      ctx.fillStyle = '#152241';
      ctx.font = 'italic 700 18px "Space Grotesk", sans-serif';
      ctx.fillText('Ekveera Patel', 230, 602);
      ctx.fillText('Pankaj V.K', W-230, 602);
      ctx.font = '600 11px "Work Sans", sans-serif';
      ctx.fillStyle = '#5B6478';
      ctx.fillText('DIRECTOR', 230, 624);
      ctx.fillText('TRAINING COORDINATOR', W-230, 624);

      // Gold seal medallion
      const sx = W/2, sy = 605, sr = 38;
      const rings = [[sr,'#A9812F'],[sr-6,'#C9A24B'],[sr-13,'#E8C878'],[sr-19,'#C9A24B']];
      rings.forEach(([rr,col])=>{
        ctx.beginPath(); ctx.arc(sx,sy,rr,0,Math.PI*2);
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
      });
      star(sx, sy-4, 15, '#ffffff');
      ctx.fillStyle = '#152241';
      ctx.font = '700 9px "Work Sans", sans-serif';
      ctx.fillText('CERTIFIED', sx, sy+21);
      ctx.fillStyle = '#A9812F';
      ctx.beginPath(); ctx.moveTo(sx-20,sy+30); ctx.lineTo(sx-4,sy+16); ctx.lineTo(sx-4,sy+56); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#C9A24B';
      ctx.beginPath(); ctx.moveTo(sx+20,sy+30); ctx.lineTo(sx+4,sy+16); ctx.lineTo(sx+4,sy+56); ctx.closePath(); ctx.fill();

      // Bottom navy ribbon
      const barY0 = H-102, barY1 = H-44;
      ctx.fillStyle = '#152241';
      ctx.fillRect(46, barY0, W-92, barY1-barY0);
      const items = [
        ['EXPERT TRAINERS','Industry Experienced Professionals'],
        ['PRACTICAL LEARNING','Real-Time Scenarios & Case Studies'],
        ['PLACEMENT SUPPORT','Better Opportunities & Future'],
        ['100% COMMITMENT','Quality Training Assured Success'],
      ];
      const segW = (W-92)/4;
      items.forEach((it,i)=>{
        const cx = 46 + segW*i + segW/2;
        ctx.font = '700 13px "Space Grotesk", sans-serif';
        ctx.fillStyle = '#E8C878';
        ctx.fillText(it[0], cx, barY0+22);
        ctx.font = '400 10px "Work Sans", sans-serif';
        ctx.fillStyle = '#D7DAE6';
        ctx.fillText(it[1], cx, barY0+40);
        if (i>0){
          ctx.strokeStyle = '#33406A'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(46+segW*i, barY0+10); ctx.lineTo(46+segW*i, barY1-10); ctx.stroke();
        }
      });

      document.getElementById('certPreviewWrap').style.display = 'block';
      document.getElementById('certDownloadBtn').href = canvas.toDataURL('image/png');
      document.getElementById('certPreviewWrap').scrollIntoView({behavior:'smooth', block:'center'});
    }

    if (certLogo.complete) { draw(); } else { certLogo.onload = draw; certLogo.onerror = draw; }
  }

  // ===== Student ID Card Generator =====
  const idLogo = new Image();
  idLogo.src = 'logo.png';
  let idPhotoImg = null;

  const idPhotoEl = document.getElementById('idPhoto');
  if (idPhotoEl) idPhotoEl.addEventListener('change', function(e){
    const file = e.target.files[0];
    if (!file) { idPhotoImg = null; return; }
    const reader = new FileReader();
    reader.onload = function(ev){
      idPhotoImg = new Image();
      idPhotoImg.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  function idCardStorageKey(code){
    return 'ekveera_idcard_used_' + code.trim().toUpperCase();
  }

  // ID Card Verification Web App — Attendance Database mein live check + one-time lock
  const ID_VERIFY_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbycx5J5DMOVq3hpfbVPvyD6yDHXX2C2TEA9HdptFEEmv73g5VeiJ9Ov608hnK15AlpzHA/exec';

  async function verifyAccessCode(code, name){
    const url = ID_VERIFY_WEB_APP_URL + '?code=' + encodeURIComponent(code) + '&name=' + encodeURIComponent(name) + '&_=' + Date.now();
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('Verify request failed');
    return await res.json(); // { status: 'ok' | 'used' | 'name_mismatch' | 'not_found' | 'error', message, name }
  }

  async function generateIdCard(){
    const errorEl = document.getElementById('idCardError');
    errorEl.style.display = 'none';

    const code = document.getElementById('idAccessCode').value.trim().toUpperCase();
    const name = document.getElementById('idName').value.trim();
    const mobile = document.getElementById('idMobile').value.trim();
    const batch = document.getElementById('idBatch').value.trim() || '—';

    if (!code){
      errorEl.textContent = __t('❌ कृपया अपना Access Code डालें (Payment के बाद WhatsApp पर मिलेगा)।');
      errorEl.style.display = 'block';
      return;
    }
    if (!name){
      errorEl.textContent = __t('❌ कृपया अपना नाम डालें।');
      errorEl.style.display = 'block';
      return;
    }

    // one-time-download check (per browser/device)
    if (localStorage.getItem(idCardStorageKey(code))){
      errorEl.textContent = __t('⚠️ इस Access Code से ID Card पहले ही इस डिवाइस पर डाउनलोड किया जा चुका है। अगर कोई गड़बड़ी लगे तो WhatsApp पर संपर्क करें।');
      errorEl.style.display = 'block';
      document.getElementById('idCardPreviewWrap').style.display = 'none';
      return;
    }

    // Attendance Database mein Reg. No. check karein — bina isse ID Card nahi banega
    const genBtn = document.querySelector('button[onclick="generateIdCard()"]');
    const originalBtnText = genBtn ? genBtn.textContent : '';
    if (genBtn){ genBtn.disabled = true; genBtn.textContent = __t('जांच हो रही है...'); }

    let result;
    try {
      result = await verifyAccessCode(code, name);
    } catch (err){
      if (genBtn){ genBtn.disabled = false; genBtn.textContent = originalBtnText; }
      errorEl.textContent = __t('⚠️ अभी वेरीफाई नहीं हो पाया (इंटरनेट/सर्वर समस्या) — कृपया थोड़ी देर बाद फिर कोशिश करें।');
      errorEl.style.display = 'block';
      document.getElementById('idCardPreviewWrap').style.display = 'none';
      return;
    }
    if (genBtn){ genBtn.disabled = false; genBtn.textContent = originalBtnText; }

    if (result.status === 'used'){
      errorEl.textContent = __t('⚠️ यह Access Code से ID Card पहले ही बन चुका है। दोबारा नहीं बन सकता। किसी गड़बड़ी के लिए WhatsApp (9766284669) पर संपर्क करें।');
      errorEl.style.display = 'block';
      document.getElementById('idCardPreviewWrap').style.display = 'none';
      return;
    }
    if (result.status === 'name_mismatch'){
      errorEl.textContent = __t('❌ यह नाम इस Access Code से मेल नहीं खा रहा। कृपया वही नाम भरें जो Attendance रिकॉर्ड में दर्ज है (Batch/WhatsApp पर पूछ सकते हैं)।');
      errorEl.style.display = 'block';
      document.getElementById('idCardPreviewWrap').style.display = 'none';
      return;
    }
    if (result.status === 'not_found'){
      errorEl.textContent = __t('❌ यह Access Code अभी तक हमारे Attendance रिकॉर्ड में नहीं मिला। कृपया सही Access Code डालें, या हमें WhatsApp (9766284669) पर संपर्क करें।');
      errorEl.style.display = 'block';
      document.getElementById('idCardPreviewWrap').style.display = 'none';
      return;
    }
    if (result.status !== 'ok'){
      errorEl.textContent = __t('⚠️ अभी वेरीफाई नहीं हो पाया — कृपया थोड़ी देर बाद फिर कोशिश करें।');
      errorEl.style.display = 'block';
      document.getElementById('idCardPreviewWrap').style.display = 'none';
      return;
    }

    const canvas = document.getElementById('idCardCanvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    function draw(){
      // background
      ctx.fillStyle = '#FAF7F1';
      ctx.fillRect(0,0,W,H);

      // top navy strip
      ctx.fillStyle = '#152241';
      ctx.fillRect(0,0,W,120);
      ctx.fillStyle = '#E8A33D';
      ctx.fillRect(0,120,W,6);

      if (idLogo.complete && idLogo.naturalWidth > 0){
        ctx.drawImage(idLogo, 28, 20, 80, 80);
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff';
      ctx.font = '700 30px "Space Grotesk", sans-serif';
      ctx.fillText('EKVEERA TRAINING CENTER', 122, 55);
      ctx.font = '600 15px "Work Sans", sans-serif';
      ctx.fillStyle = '#C9CFE0';
      ctx.fillText('STUDENT IDENTITY CARD', 122, 82);

      // photo box
      const px = 40, py = 155, pw = 220, ph = 260;
      ctx.fillStyle = '#EDEBE3';
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = '#C9A24B';
      ctx.lineWidth = 3;
      ctx.strokeRect(px, py, pw, ph);
      if (idPhotoImg && idPhotoImg.complete && idPhotoImg.naturalWidth > 0){
        // cover-fit the photo into the box
        const ir = idPhotoImg.naturalWidth / idPhotoImg.naturalHeight;
        const br = pw / ph;
        let sx, sy, sw, sh;
        if (ir > br){ sh = idPhotoImg.naturalHeight; sw = sh*br; sx = (idPhotoImg.naturalWidth-sw)/2; sy = 0; }
        else { sw = idPhotoImg.naturalWidth; sh = sw/br; sx = 0; sy = (idPhotoImg.naturalHeight-sh)/2; }
        ctx.drawImage(idPhotoImg, sx, sy, sw, sh, px, py, pw, ph);
      } else {
        ctx.fillStyle = '#9AA3BC';
        ctx.font = '600 14px "Work Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PHOTO', px+pw/2, py+ph/2);
        ctx.textAlign = 'left';
      }

      // details
      const dx = 300;
      let dy = 175;
      ctx.fillStyle = '#5B6478';
      ctx.font = '600 13px "Work Sans", sans-serif';
      ctx.fillText('NAME', dx, dy);
      ctx.fillStyle = '#152241';
      ctx.font = '700 24px "Space Grotesk", sans-serif';
      ctx.fillText(name, dx, dy+30);

      dy += 75;
      ctx.fillStyle = '#5B6478';
      ctx.font = '600 13px "Work Sans", sans-serif';
      ctx.fillText('ID / ACCESS CODE', dx, dy);
      ctx.fillStyle = '#E8A33D';
      ctx.font = '700 22px "Space Grotesk", sans-serif';
      ctx.fillText(code, dx, dy+28);

      dy += 68;
      ctx.fillStyle = '#5B6478';
      ctx.font = '600 13px "Work Sans", sans-serif';
      ctx.fillText('COURSE', dx, dy);
      ctx.fillStyle = '#152241';
      ctx.font = '600 17px "Work Sans", sans-serif';
      ctx.fillText('Call Center & Customer Service Training', dx, dy+24);

      dy += 55;
      ctx.fillStyle = '#5B6478';
      ctx.font = '600 13px "Work Sans", sans-serif';
      ctx.fillText('BATCH', dx, dy);
      ctx.fillStyle = '#152241';
      ctx.font = '600 17px "Work Sans", sans-serif';
      ctx.fillText(batch, dx, dy+24);

      if (mobile){
        dy += 55;
        ctx.fillStyle = '#5B6478';
        ctx.font = '600 13px "Work Sans", sans-serif';
        ctx.fillText('MOBILE', dx, dy);
        ctx.fillStyle = '#152241';
        ctx.font = '600 17px "Work Sans", sans-serif';
        ctx.fillText(mobile, dx, dy+24);
      }

      // footer
      ctx.fillStyle = '#152241';
      ctx.fillRect(0, H-70, W, 70);
      ctx.fillStyle = '#fff';
      ctx.font = '600 13px "Work Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(__t('यह कार्ड सिर्फ Training Batch के दौरान मान्य है  ·  9766284669'), W/2, H-32);
      ctx.textAlign = 'left';

      document.getElementById('idCardPreviewWrap').style.display = 'block';
      document.getElementById('idCardDownloadBtn').href = canvas.toDataURL('image/png');
      document.getElementById('idCardDownloadBtn').setAttribute('data-code', code);
      document.getElementById('idCardPreviewWrap').scrollIntoView({behavior:'smooth', block:'center'});
    }

    if (idLogo.complete && (!idPhotoImg || idPhotoImg.complete)) { draw(); }
    else {
      idLogo.onload = draw; idLogo.onerror = draw;
      if (idPhotoImg) { idPhotoImg.onload = draw; idPhotoImg.onerror = draw; }
    }
  }

  function markIdCardDownloaded(){
    const code = document.getElementById('idCardDownloadBtn').getAttribute('data-code');
    if (code){ localStorage.setItem(idCardStorageKey(code), '1'); }
  }



function toggleMobileMenu(){
  const m=document.getElementById('mobileMenu');
  if(m) m.classList.toggle('open');
}
function copyUPI(){
  const id='9766284669@ybl';
  navigator.clipboard?.writeText(id).then(()=>{
    const b=document.querySelector('.upi-id-box button');
    if(b){const old=b.textContent;b.textContent='Copied ✓';setTimeout(()=>b.textContent=old,1400);}
  });
}

// ---- PWA: Service Worker + Update ka sawaal (Play-Store jaisa Dialog) + Offline Banner ----
(function () {
  if (!('serviceWorker' in navigator)) return;
  var askedUpdate = false, shown = false, mode = 'sw';        // mode: 'sw' (naya Service Worker) | 'content' (sirf naya Content)
  var APP_VER = (window.EKV_VERSION || 'v17');

  function injectCss() {
    if (document.getElementById('ekvUpCss')) return;
    var st = document.createElement('style'); st.id = 'ekvUpCss';
    st.textContent = '#ekvUpOv{position:fixed;inset:0;z-index:100000;background:rgba(10,20,40,.55);display:flex;align-items:center;justify-content:center;padding:18px;animation:ekvFade .18s ease-out}' +
      '@keyframes ekvFade{from{opacity:0}to{opacity:1}}' +
      '#ekvUpBox{background:#fff;color:#1b2434;border-radius:20px;max-width:340px;width:100%;padding:24px 22px 16px;box-shadow:0 18px 50px rgba(0,0,0,.35);text-align:center;font-family:"Work Sans",Arial,sans-serif}' +
      '#ekvUpBox img{width:64px;height:64px;border-radius:16px;box-shadow:0 2px 10px rgba(0,0,0,.18)}' +
      '#ekvUpBox h3{margin:14px 0 6px;font-size:19px;color:#0B1F3A}' +
      '#ekvUpBox p{margin:0 0 6px;font-size:14px;line-height:1.5;color:#4a5568}' +
      '#ekvUpBox .ver{font-size:12px;color:#8a94a6;margin-bottom:14px}' +
      '#ekvUpBox .bar{height:4px;border-radius:4px;background:#e6ebf2;overflow:hidden;margin:6px 0 14px;display:none}' +
      '#ekvUpBox .bar i{display:block;height:100%;width:40%;background:#1a73e8;border-radius:4px;animation:ekvSlide 1.1s infinite ease-in-out}' +
      '@keyframes ekvSlide{0%{margin-left:-40%}100%{margin-left:100%}}' +
      '#ekvUpBox .row{display:flex;gap:10px;justify-content:flex-end;margin-top:6px}' +
      '#ekvUpBox button{border:0;background:transparent;font:600 14.5px "Work Sans",Arial,sans-serif;padding:10px 16px;border-radius:999px;cursor:pointer}' +
      '#ekvUpBox .later{color:#1a73e8}#ekvUpBox .go{background:#1a73e8;color:#fff;padding:10px 22px}' +
      '#ekvUpBox button:disabled{opacity:.6}' +
      '#ekvOffBar{position:fixed;left:0;right:0;top:0;z-index:99990;background:#37474f;color:#fff;text-align:center;font:600 13px "Work Sans",Arial,sans-serif;padding:7px 10px;display:none}';
    document.head.appendChild(st);
  }

  // Standard "Update available" Dialog — jaise dusre Apps mein aata hai
  window.ekvAskUpdate = function (worker) {
    if (shown || document.getElementById('ekvUpOv')) return; shown = true; injectCss();
    var ov = document.createElement('div'); ov.id = 'ekvUpOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div id="ekvUpBox"><img src="icon-192.png" alt="EkVeera">' +
      '<h3>' + __t('Update उपलब्ध है') + '</h3>' +
      '<p>' + __t('EkVeera का नया Version आ गया है — नए सुधार और बेहतर स्पीड पाने के लिए अभी Update करें।') + '</p>' +
      '<div class="ver">' + __t('नया Version: ') + APP_VER + '</div><div class="bar"><i></i></div>' +
      '<div class="row"><button type="button" class="later">' + __t('बाद में') + '</button><button type="button" class="go">' + __t('Update करें') + '</button></div></div>';
    document.body.appendChild(ov);
    var go = ov.querySelector('.go'), later = ov.querySelector('.later'), bar = ov.querySelector('.bar');
    if (window.__ekvForce) { later.style.display = 'none'; }  // v26: Zaroori Update — "Baad me" nahi
    later.onclick = function () { ov.remove(); shown = false; window.__ekvSnooze = Date.now() + 10 * 60 * 1000; setTimeout(function () { try { navigator.serviceWorker.getRegistration().then(function (r) { r && r.update(); }); } catch (e) {} }, 10 * 60 * 1000); };            // 10 minute baad phir poochhega (ya agli bar App kholne par)
    go.onclick = function () {
      go.disabled = true; later.disabled = true; go.textContent = __t('Update हो रहा है…'); bar.style.display = 'block'; askedUpdate = true;
      if (mode === 'sw' && worker) {
        try { worker.postMessage('SKIP_WAITING'); } catch (e) { location.reload(); }
        setTimeout(function () { location.reload(); }, 5000);
      } else {
        var c = navigator.serviceWorker.controller;
        if (c) { c.postMessage('REFRESH_CACHE'); setTimeout(function () { location.reload(); }, 8000); } else location.reload();
      }
    };
  };

  window.addEventListener('load', function () {
    navigator.serviceWorker.register('service-worker.js', { updateViaCache: 'none' }).then(function (reg) {
      // App खोलते ही: नया Version इंतज़ार में हो तो पूछो (हर बार खोलने पर तब तक पूछता रहेगा जब तक Update न हो)
      if (reg.waiting && navigator.serviceWorker.controller) { mode = 'sw'; window.ekvAskUpdate(reg.waiting); }
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing; if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) { mode = 'sw'; window.ekvAskUpdate(nw); }
        });
      });
      var check = function () { try { reg.update().catch(function () {}); } catch (e) {} };
      check(); setInterval(check, 5 * 60 * 1000);
      /* v26: Naya Version jaldi pakadna — version.js ko seedha Server se dekho (Cache se nahi). Alag ho to turant Service Worker ko update karwao aur Dialog dikhao.
         Admin "zaroori Update" chahe to version.js me  window.EKV_FORCE = 1;  likh de — tab "Baad me" ka button nahi dikhta. */
      var probe = function () {
        if (document.hidden || navigator.onLine === false || (window.__ekvSnooze && Date.now() < window.__ekvSnooze)) return;
        fetch('version.js?probe=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
          var m = /EKV_VERSION\s*=\s*'([^']+)'/.exec(t || '');
          if (!m || !window.EKV_VERSION || m[1] === window.EKV_VERSION) return;
          window.__ekvForce = /EKV_FORCE\s*=\s*(1|true)\b/.test(t); APP_VER = m[1]; check();
          setTimeout(function () { if (!shown) { mode = 'content'; window.ekvAskUpdate(null); } }, 12000);       // Service Worker ne 12 second me khud Dialog na dikhaya to bhi dikhao
        }).catch(function () {});
      };
      setTimeout(probe, 4000); setInterval(probe, 3 * 60 * 1000);
      window.addEventListener('online', function () { check(); probe(); });
      document.addEventListener('visibilitychange', function () { if (!document.hidden) { check(); probe(); } });
    }).catch(function () {});
  });
  navigator.serviceWorker.addEventListener('message', function (e) {
    var d = e.data;
    if (d && d.type === 'CONTENT_UPDATE' && !navigator.serviceWorker.__waiting) { mode = 'content'; window.ekvAskUpdate(null); }
    if (d === 'REFRESHED') location.reload();
  });
  navigator.serviceWorker.addEventListener('controllerchange', function () { if (askedUpdate) location.reload(); });

  // Offline Banner: pages chalte hain, par Form/Search ke liye Internet chahiye
  function offBar(on) {
    injectCss(); var b = document.getElementById('ekvOffBar');
    if (!b) { b = document.createElement('div'); b.id = 'ekvOffBar'; b.textContent = __t('📴 आप Offline हैं — पेज चल रहे हैं, पर Form भरने / Search के लिए Internet चाहिए।'); document.body.appendChild(b); }
    b.style.display = on ? 'block' : 'none';
  }
  window.addEventListener('offline', function () { offBar(true); });
  window.addEventListener('online', function () { offBar(false); });
  window.addEventListener('DOMContentLoaded', function () { if (!navigator.onLine) offBar(true); });
})();
let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  const btn = document.getElementById('pwaInstallBtn');
  if (btn) btn.style.display = 'inline-flex';
  const mBtn = document.getElementById('pwaInstallBtnMobile');
  if (mBtn) mBtn.style.display = 'block';
});
function installEkVeeraApp(){
  if (!deferredInstallPrompt) {
    alert(__t('App पहले से Install है, या आपका Browser अभी Install Support नहीं करता। Chrome/Edge (Android/Desktop) में सबसे अच्छे से काम करता है।'));
    return;
  }
  deferredInstallPrompt.prompt();
  deferredInstallPrompt.userChoice.finally(() => {
    deferredInstallPrompt = null;
    const btn = document.getElementById('pwaInstallBtn');
    if (btn) btn.style.display = 'none';
    const mBtn = document.getElementById('pwaInstallBtnMobile');
    if (mBtn) mBtn.style.display = 'none';
  });
}
window.addEventListener('appinstalled', () => {
  const btn = document.getElementById('pwaInstallBtn');
  if (btn) btn.style.display = 'none';
  const mBtn = document.getElementById('pwaInstallBtnMobile');
  if (mBtn) mBtn.style.display = 'none';
});

// ---- Share App button ----
// 🔒 v31: Share ka Link SIRF "saaf" hota hai — kabhi ?admin=1, ?staffview=, ?confirm=, ?vacancy=&t= (secret Token) jaisa kuch nahi jata.
//         Sirf  Home/Page ka naam  +  ?staff=<us Staff ka apna Code>.  Staff Login hai to uska APNA Code, warna jis Staff ke Link se aaye wahi.
function ekvSafeShareUrl() {
  const PAGES = ['index.html', 'training.html', 'placement.html', 'for-rent.html', 'home-service.html', 'tution.html', 'register.html', 'help.html', 'contractor.html'];
  let base = location.origin + location.pathname.replace(/[^\/]*$/, ''), file = (location.pathname.split('/').pop() || 'index.html');
  if (PAGES.indexOf(file) < 0) file = 'index.html';
  let code = '';
  try { if (typeof ekveeraStaffName === 'string' && ekveeraStaffName) code = ekveeraStaffName; } catch (e) {}
  if (!code) { try { code = (window.ekvStaffRef ? window.ekvStaffRef() : '') || ''; } catch (e2) {} }
  code = String(code || '').trim();
  return base + file + (/^[A-Za-z0-9 _.\-]{1,40}$/.test(code) ? '?staff=' + encodeURIComponent(code) : '');
}
function shareEkVeeraApp(){
  const shareData = {
    title: 'EkVeera Training Center',
    text: __t('EkVeera Training Center — Call Center & Customer Service Training. Admission Form, ID Card, Certificate सब यहीं से करें:'),
    url: ekvSafeShareUrl()
  };
  if (navigator.share){
    navigator.share(shareData).catch(() => {});
  } else if (navigator.clipboard){
    navigator.clipboard.writeText(shareData.url).then(() => {
      const btn = document.getElementById('shareAppBtn');
      if (btn){
        const old = btn.innerHTML;
        btn.innerHTML = __t('✅ Link Copy हो गया');
        setTimeout(() => { btn.innerHTML = old; }, 1800);
      }
    });
  } else {
    window.prompt(__t('इस लिंक को कॉपी करके भेज दीजिए:'), shareData.url);
  }
}



// ---------------- टॉपिक 2: Search Features ----------------
const SEARCH_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbycx5J5DMOVq3hpfbVPvyD6yDHXX2C2TEA9HdptFEEmv73g5VeiJ9Ov608hnK15AlpzHA/exec'; // वही Web App, बस अलग action पैरामीटर के साथ

// Password जैसी संवेदनशील चीज़ें अब हमेशा POST (छुपे तरीके) से भेजी जाती हैं — कभी URL में नहीं
async function vcSecurePost(params) {
  const res = await fetch(SEARCH_WEB_APP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params)
  });
  return res.json();
}
let lastSearchCandResults = [];
let lastSearchCompResults = [];

function switchSearchTab(tab) {
  const candBox = document.getElementById('searchCandBox');
  const compBox = document.getElementById('searchCompBox');
  const candBtn = document.getElementById('tabSearchCand');
  const compBtn = document.getElementById('tabSearchComp');
  if (tab === 'candidate') {
    candBox.style.display = 'block';
    compBox.style.display = 'none';
    candBtn.classList.add('is-active');
    compBtn.classList.remove('is-active');
  } else {
    candBox.style.display = 'none';
    compBox.style.display = 'block';
    compBtn.classList.add('is-active');
    candBtn.classList.remove('is-active');
  }
}

function _rtEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function renderResultsTable(containerId, rows, opts) {
  const el = document.getElementById(containerId);
  if (!rows || !rows.length) {
    el.innerHTML = __t('<p style="padding:18px;color:#555;">कोई नतीजा नहीं मिला।</p>');
    return;
  }
  const cols = Object.keys(rows[0]);
  const withApply = !!(opts && opts.apply);
  const withSelect = !!(opts && opts.select);
  const withPickCo = !!(opts && opts.pickCo);
  const thS = 'padding:8px 10px;text-align:left;white-space:nowrap;';
  let html = '<table style="width:100%;border-collapse:collapse;font-size:13px;">';
  html += '<tr style="background:var(--navy);color:#fff;">'
    + (withSelect ? '<th style="' + thS + 'position:sticky;left:0;background:var(--navy);z-index:1;"><label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="selAllCand" onclick="selAllCand(this)" style="width:17px;height:17px;"> ' + __t('चुनें') + '</label></th>' : '')
    + (withPickCo ? '<th style="' + thS + '">' + __t('Details चुनें') + '</th>' : '')
    + (withApply ? '<th style="' + thS + '">Apply</th>' : '')
    + cols.map(c => `<th style="${thS}">${_rtEsc(c)}</th>`).join('') + '</tr>';
  const st = _rtState[containerId] = { rows: rows, cols: cols, withApply: withApply, withSelect: withSelect, withPickCo: withPickCo, shown: Math.min(rows.length, _RT_PAGE) };
  for (let i = 0; i < st.shown; i++) html += _rtRow(st, i);
  html += '</table>' + _rtMoreHtml(containerId);
  el.innerHTML = html;
  if (withSelect) _selBarUpdate();
}

// ⚡ हज़ारों Rows एक साथ बनाने से Page अटकता था — अब पहले 60 Rows, फिर "और दिखाएँ" से अगली 60 (Excel Download में सारे नतीजे जाते हैं)
const _RT_PAGE = 60;
const _rtState = {};
function _rtRow(st, i) {
  const r = st.rows[i], cols = st.cols, withSelect = st.withSelect, withPickCo = st.withPickCo, withApply = st.withApply;
  const cid = withSelect ? _candIdOf(r) : '';
  const on = withSelect && cid && _selCand.has(cid);
  const bg = on ? '#fff3d6' : (i % 2 ? '#f5f7fa' : '#fff');
  return `<tr data-i="${i}" ${withSelect && cid ? `onclick="selRowCand(${i},event)" style="cursor:pointer;background:${bg};"` : `style="background:${bg};"`}>`
    + (withSelect ? `<td style="padding:6px 10px;position:sticky;left:0;background:${bg};">${cid ? `<input type="checkbox" class="sel-cb" data-i="${i}" ${on ? 'checked' : ''} onclick="event.stopPropagation();selCbCand(this)" style="width:18px;height:18px;">` : ''}</td>` : '')
    + (withPickCo ? `<td style="padding:6px 10px;text-align:center;"><input type="checkbox" class="co-cb" data-i="${i}" ${window.ekvCoIsPicked && window.ekvCoIsPicked(i) ? 'checked' : ''} onclick="ekvCoPick(${i},this.checked)" style="width:18px;height:18px;" aria-label="Company Details"></td>` : '')
    + (withApply ? `<td style="padding:6px 10px;"><button type="button" class="apply-btn" onclick="openApply(${i})">${__t('📨 Apply करें')}</button></td>` : '')
    + cols.map(c => `<td style="padding:8px 10px;white-space:nowrap;">${_rtEsc(r[c])}</td>`).join('') + '</tr>';
}
function _rtMoreHtml(containerId) {
  const st = _rtState[containerId];
  if (!st || st.shown >= st.rows.length) return '';
  return `<div id="rtMore_${containerId}" style="padding:14px;text-align:center;"><button type="button" class="btn btn-primary" onclick="_rtMore('${containerId}')">${__t('⬇ और दिखाएँ')} (${st.rows.length - st.shown})</button></div>`;
}
function _rtMore(containerId) {
  const st = _rtState[containerId], el = document.getElementById(containerId);
  if (!st || !el) return;
  const tbl = el.querySelector('table'); if (!tbl) return;
  const from = st.shown; st.shown = Math.min(st.rows.length, st.shown + _RT_PAGE);
  let h = ''; for (let i = from; i < st.shown; i++) h += _rtRow(st, i);
  tbl.insertAdjacentHTML('beforeend', h);
  const old = document.getElementById('rtMore_' + containerId); if (old) old.remove();
  tbl.insertAdjacentHTML('afterend', _rtMoreHtml(containerId));
  if (st.withSelect) _selBarUpdate();
}

// ✅ Company: Candidate की सूची में Row दबाकर चुनना → "OK" दबाते ही IDs "चुनी हुई Candidate ID" बॉक्स में
const _selCand = new Set();
function _candIdOf(r) {
  if (!r) return '';
  const re = /^(?:TRA-)?CAND\d+$/i;
  let k, v;
  for (k in r) { if (/candidate\s*id|^id$|training.*id|reg\.?\s*no/i.test(k)) { v = String(r[k] == null ? '' : r[k]).trim(); if (re.test(v)) return v.toUpperCase(); } }
  for (k in r) { v = String(r[k] == null ? '' : r[k]).trim(); if (re.test(v)) return v.toUpperCase(); }
  for (k in r) { if (/candidate\s*id/i.test(k)) { v = String(r[k] == null ? '' : r[k]).trim(); if (v) return v.toUpperCase(); } }
  return '';
}
function _selPaint() {
  document.querySelectorAll('#searchCandResults tr[data-i]').forEach(function (tr) {
    const cb = tr.querySelector('.sel-cb'); if (!cb) return;
    const id = _candIdOf(lastSearchCandResults[+tr.getAttribute('data-i')]);
    const on = _selCand.has(id), i = +tr.getAttribute('data-i');
    cb.checked = on;
    const bg = on ? '#fff3d6' : (i % 2 ? '#f5f7fa' : '#fff');
    tr.style.background = bg;
    const td = tr.firstElementChild; if (td) td.style.background = bg;
  });
  const all = document.getElementById('selAllCand');
  if (all) {
    const ids = lastSearchCandResults.map(_candIdOf).filter(Boolean);
    all.checked = ids.length > 0 && ids.every(function (x) { return _selCand.has(x); });
  }
  _selBarUpdate();
}
function _selFlip(i) {
  const id = _candIdOf(lastSearchCandResults[i]); if (!id) return;
  if (_selCand.has(id)) _selCand.delete(id); else _selCand.add(id);
}
function selRowCand(i, ev) {
  if (ev && ev.target && /^(A|BUTTON|INPUT)$/.test(ev.target.tagName)) return;
  if (window.getSelection && String(window.getSelection()).length > 0) return;   // text copy कर रहे हों तो Row न बदले
  _selFlip(i); _selPaint();
}
function selCbCand(cb) { _selFlip(+cb.getAttribute('data-i')); _selPaint(); }
function selAllCand(cb) {
  lastSearchCandResults.map(_candIdOf).filter(Boolean).forEach(function (id) { if (cb.checked) _selCand.add(id); else _selCand.delete(id); });
  _selPaint();
}
function selClearCand() { _selCand.clear(); _selPaint(); }
function _selBarUpdate() {
  const bar = document.getElementById('candSelBar'); if (!bar) return;
  if (!_selCand.size) { bar.style.display = 'none'; bar.innerHTML = ''; return; }
  bar.style.display = 'flex';
  bar.innerHTML = '<span class="csb-n">✅ ' + _selCand.size + __t(' Candidate चुने गए') + '</span>'
    + '<button type="button" class="csb-ok" onclick="selOkCand()">' + __t('OK — IDs भर दें') + '</button>'
    + '<button type="button" class="csb-clr" onclick="selClearCand()">' + __t('सब हटाएँ') + '</button>';
}
function selOkCand() {
  const box = document.getElementById('reqIds'); if (!box || !_selCand.size) return;
  const have = box.value.split(',').map(function (s) { return s.trim().toUpperCase(); }).filter(Boolean);
  const merged = have.slice();
  _selCand.forEach(function (id) { if (merged.indexOf(id) === -1) merged.push(id); });
  box.value = merged.join(', ');
  try { updateReqPrice(); } catch (e) {}
  const msg = document.getElementById('reqResultMsg');
  if (msg) { msg.style.color = '#1b7f3b'; msg.textContent = __t('✅ चुनी हुई Candidate ID नीचे वाले बॉक्स में भर दी गई हैं। अब Company ID और Post की संख्या भरकर "Request भेजें" दबाएँ।'); }
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  box.classList.add('flash-box'); setTimeout(function () { box.classList.remove('flash-box'); }, 2200);
  _selCand.clear(); _selPaint();
}

// ⚡ तेज़ Search: पूरी सूची एक बार आती है (Server उसे Cache से देता है), फिर हर नई खोज आपके Phone/Computer में ही
// तुरंत छन जाती है — दोबारा Server तक जाना नहीं पड़ता। (सूची 3 मिनट ताज़ा मानी जाती है; बहुत बड़ी हो जाए तो पुराने तरीके से Server से खोज)
const _srchAll = {};            // action -> { t, rows } ; rows=null मतलब सूची बहुत बड़ी, Server से ही खोजेंगे
const _srchCache = {};          // (बड़ी सूची की हालत में) हर खोज का जवाब 90 सेकंड याद रखना
let _srchSeqCand = 0, _srchSeqComp = 0;
const _SRCH_MAX_ROWS = 4000, _SRCH_TTL = 180000;

function _srchRowText(o) {
  let t = '';
  for (const k in o) { if (k !== 'List' && Object.prototype.hasOwnProperty.call(o, k)) t += ' ' + o[k]; }
  return t.toLowerCase();
}
function _srchLoadAll(action) {
  const hit = _srchAll[action];
  if (hit && Date.now() - hit.t < _SRCH_TTL) return Promise.resolve(hit);
  if (hit && hit.pending) return hit.pending;
  const pending = fetch(SEARCH_WEB_APP_URL + '?action=' + action + '&q=')
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (!d || d.status !== 'ok') { delete _srchAll[action]; return d; }
      const rows = d.results || [];
      const entry = { t: Date.now(), rows: rows.length <= _SRCH_MAX_ROWS ? rows.map(function (o) { return { o: o, t: _srchRowText(o) }; }) : null };
      _srchAll[action] = entry; return entry;
    })
    .catch(function (e) { delete _srchAll[action]; throw e; });
  _srchAll[action] = Object.assign({}, hit || {}, { pending: pending, t: 0 });
  return pending;
}
function _srchFetch(action, q) {
  const key = action + '|' + q.toLowerCase();
  return _srchLoadAll(action).then(function (entry) {
    if (entry && entry.status && entry.status !== 'ok') return entry;               // Server की गलती वैसी ही लौटाएं
    if (entry && entry.rows) {                                                        // ⚡ यहीं छानना — तुरंत
      const ql = q.trim().toLowerCase();
      const out = entry.rows.filter(function (r) { return !ql || r.t.indexOf(ql) !== -1; }).map(function (r) { return r.o; });
      return { status: 'ok', count: out.length, results: out };
    }
    const hit = _srchCache[key];                                                      // बड़ी सूची: Server से खोज
    if (hit && Date.now() - hit.t < 90000) return hit.data;
    return fetch(SEARCH_WEB_APP_URL + '?action=' + action + '&limit=300&q=' + encodeURIComponent(q))
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.status === 'ok') _srchCache[key] = { t: Date.now(), data: d }; return d; });
  });
}
let _srchWarmed = 0;
function _srchWarm() {
  if (Date.now() - _srchWarmed < 100000) return;
  _srchWarmed = Date.now();
  ['searchcompany', 'searchcandidate'].forEach(function (a, i) {
    setTimeout(function () { try { _srchLoadAll(a).catch(function () {}); } catch (e) {} }, i * 300);
  });
}
// हर पेज पर: खुलते ही (फ़ुर्सत मिलने पर) Server को एक हल्का "ping" भेजकर जगा देना, ताकि पहली खोज/पहला काम धीमा न पड़े
(function () {
  if (typeof SEARCH_WEB_APP_URL === 'undefined') return;
  const go = function () { try { fetch(SEARCH_WEB_APP_URL + '?action=ping').catch(function () {}); } catch (e) {} };
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 1200);
})();
(function () {
  const target = document.getElementById('search');
  if (!target) return;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (en) { if (en.some(function (x) { return x.isIntersecting; })) { _srchWarm(); io.disconnect(); } }, { rootMargin: '300px' });
    io.observe(target);
  } else _srchWarm();
  target.addEventListener('focusin', _srchWarm);
  target.addEventListener('pointerdown', _srchWarm);
})();

async function runSearchCandidate() {
  const q = document.getElementById('searchCandInput').value.trim();
  const el = document.getElementById('searchCandResults');
  el.innerHTML = __t('<p style="padding:18px;color:#555;">खोजा जा रहा है...</p>');
  const mySeq = ++_srchSeqCand;
  try {
    const data = await _srchFetch('searchcandidate', q);
    if (mySeq !== _srchSeqCand) return;       // इस बीच नई खोज हो चुकी है — पुराना जवाब न दिखाएं
    lastSearchCandResults = data.results || [];
    renderResultsTable('searchCandResults', lastSearchCandResults, { select: true });
    if (data.truncated) el.insertAdjacentHTML('afterbegin', '<p style="padding:10px 14px;margin:10px;background:#fdecea;border:1px solid #f1b0a8;border-radius:10px;font-size:13.5px;">' + __t('कुल नतीजे ज़्यादा हैं (') + data.count + __t(') — पहले 300 दिखाए जा रहे हैं। कृपया खोज और सटीक करें (शहर / Post / Experience लिखें)।') + '</p>');
    if (lastSearchCandResults.length) {
      el.insertAdjacentHTML('afterbegin', '<p style="padding:10px 14px;margin:10px;background:#fff8e6;border:1px solid #f0d9a0;border-radius:10px;color:#172033;font-size:13.5px;line-height:1.6;">✅ ' + lastSearchCandResults.length + __t(' नतीजे मिले — जिन्हें चुनना है उनकी Row दबाएँ (✔ लग जाएगा), फिर "OK — IDs भर दें" दबाएँ; IDs नीचे अपने-आप भर जाएँगी। चाहें तो "⬇ Excel Download" भी कर सकते हैं।</p>'));
    }
  } catch (err) {
    el.innerHTML = __t('<p style="padding:18px;color:#C0392B;">कुछ गड़बड़ हो गई: ') + _rtEsc(err.message) + '</p>';
  }
}

async function runSearchCompany() {
  const q = document.getElementById('searchCompInput').value.trim();
  const el = document.getElementById('searchCompResults');
  el.innerHTML = __t('<p style="padding:18px;color:#555;">खोजा जा रहा है...</p>');
  const mySeq = ++_srchSeqComp;
  try {
    const data = await _srchFetch('searchcompany', q);
    if (mySeq !== _srchSeqComp) return;
    lastSearchCompResults = data.results || [];
    if (window.ekvCoReset) window.ekvCoReset();
    const _truncComp = !!data.truncated, _truncN = data.count;
    renderResultsTable('searchCompResults', lastSearchCompResults, { apply: true, pickCo: true });
    if (_truncComp) el.insertAdjacentHTML('afterbegin', '<p style="padding:10px 14px;margin:10px;background:#fdecea;border:1px solid #f1b0a8;border-radius:10px;font-size:13.5px;">' + __t('कुल नतीजे ज़्यादा हैं (') + _truncN + __t(') — पहले 300 दिखाए जा रहे हैं। कृपया खोज और सटीक करें (शहर / Post / Company का नाम लिखें)।') + '</p>');
    if (lastSearchCompResults.length) {
      el.insertAdjacentHTML('afterbegin', '<p style="padding:10px 14px;margin:10px;background:#fff8e6;border:1px solid #f0d9a0;border-radius:10px;color:#172033;font-size:13.5px;line-height:1.6;">✅ ' + lastSearchCompResults.length + __t(' नतीजे मिले — जो Company पसंद आए उसकी Row में <strong>"📨 Apply करें"</strong> दबाकर अपनी जानकारी भेजें (बिल्कुल Free)। Company का पता चाहिए तो <strong>"Details चुनें"</strong> में ✔ लगाएँ।</p>'));
    }
  } catch (err) {
    el.innerHTML = __t('<p style="padding:18px;color:#C0392B;">कुछ गड़बड़ हो गई: ') + err.message + '</p>';
  }
}

// 🔁 Excel Download के लिए भरोसेमंद तरीका — Manual Blob + अपना-अलग <a> टैग हर बार बनाना और
// इस्तेमाल के बाद तुरंत हटा देना, ताकि बार-बार Download करने पर भी हर बार सही से काम करे
// (सिर्फ XLSX.writeFile() पर भरोसा करने से कुछ Mobile Browsers में सिर्फ पहली बार ही Download होता है)
function vcDownloadXlsx(rows, sheetLabel, fileNamePrefix) {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetLabel);
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([wbout], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileNamePrefix + '_' + Date.now() + '.xlsx';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(function () {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
}

function downloadSearchResults(which) {
  const rows = which === 'cand' ? lastSearchCandResults : lastSearchCompResults;
  if (!rows || !rows.length) {
    alert(__t('पहले खोज लीजिए (कम-से-कम 1 नतीजा आना चाहिए), उसके बाद Download करें।'));
    return;
  }
  try {
    vcDownloadXlsx(rows, 'Results', which === 'cand' ? 'EkVeera_Candidates' : 'EkVeera_Companies');
    alert(__t('✅ Excel Download हो गया है! अपने Phone/Computer के "Downloads" Folder में देखें। (हर बार दोबारा Download कर सकते हैं)'));
  } catch (err) {
    alert(__t('Excel बनाने में दिक्कत आई: ') + err.message + __t('\n\nकृपया इस Message का Screenshot EkVeera को भेजें।'));
  }
}

// ---------------- 💰 Payment-Gated Detail Download ----------------
function updateReqPrice() {
  const numPosts = parseInt(document.getElementById('reqNumPosts').value, 10) || 0;
  const ids = document.getElementById('reqIds').value.split(',').map(s => s.trim()).filter(Boolean);
  if (numPosts <= 0 || ids.length === 0) {
    document.getElementById('reqPrice').textContent = '__';
    return;
  }
  const price = numPosts * 99 + ids.length * 29;
  document.getElementById('reqPrice').textContent = price;
}

async function sendUnlockRequest(ack) {
  const companyId = document.getElementById('reqCompanyId').value.trim();
  const numPosts = document.getElementById('reqNumPosts').value.trim();
  const ids = document.getElementById('reqIds').value.trim();
  const msgEl = document.getElementById('reqResultMsg');
  if (!companyId || !numPosts || !ids) {
    msgEl.style.color = '#ff8080';
    msgEl.textContent = __t('कृपया Company ID, Post की संख्या और कम-से-कम एक ID भरें।');
    return;
  }
  msgEl.style.color = '#9fe3a0';
  msgEl.textContent = __t('भेजा जा रहा है...');
  try {
    const url = SEARCH_WEB_APP_URL + '?action=requestunlock&companyId=' + encodeURIComponent(companyId) +
      '&numPosts=' + encodeURIComponent(numPosts) + '&ids=' + encodeURIComponent(ids) + (ack === true ? '&ack=1' : '') + '&_=' + Date.now();
    const res = await fetch(url);
    const data = await res.json();
    if (data.status === 'unregistered') {
      // v26: Register na hone ki chetavni — bina click kiye koi Payment details nahi dikhti
      msgEl.style.color = '#ffd27a';
      msgEl.textContent = '⚠️ ' + (data.message || '');
      const go = document.createElement('button');
      go.type = 'button'; go.id = 'reqUnregGo'; go.className = 'btn btn-primary'; go.style.cssText = 'display:block;margin-top:12px;';
      go.textContent = __t('✅ समझ गया — बिना Receipt के आगे बढ़ें');
      go.onclick = function () { go.disabled = true; sendUnlockRequest(true); };
      msgEl.appendChild(go);
      return;
    }
    if (data.status === 'ok') {
      document.getElementById('checkRequestId').value = data.requestId;
      document.getElementById('checkCompanyId').value = companyId;
      if (data.paymentLink) {
        msgEl.innerHTML = __t('✅ Request भेज दी गई! Request ID: <strong>') + data.requestId + __t('</strong> (राशि ₹') + data.amount + ')' +
          '<br><a class="btn btn-primary" style="margin-top:12px;display:inline-block;" href="' + data.paymentLink + __t('" target="_blank" rel="noopener">💳 अभी ₹') + data.amount + __t(' Pay करें</a>') +
          __t('<br><span style="font-size:12.5px;">Payment करके इसी Page पर वापस आ जाएं — यहां अपने-आप Check होकर नीचे Download Button दिख जाएगा, कुछ और करने की ज़रूरत नहीं।</span>');
        vcAutoPollUnlockStatus(companyId, data.requestId);
      } else {
        msgEl.textContent = __t('✅ Request भेज दी गई! Request ID: ') + data.requestId + __t(' (राशि ₹') + data.amount + __t(') — Payment Link बनाने में दिक्कत आई, कृपया WhatsApp पर संपर्क करें।');
      }
    } else {
      msgEl.style.color = '#ff8080';
      msgEl.textContent = data.message || __t('कुछ गड़बड़ हो गई।');
    }
  } catch (err) {
    msgEl.style.color = '#ff8080';
    msgEl.textContent = __t('कुछ गड़बड़ हो गई, दोबारा कोशिश करें।');
  }
}

// 🔄 Payment Link दिखने के बाद हर 5 सेकंड में अपने-आप Status Check करना — Company को खुद
// Button दबाने की ज़रूरत नहीं, Payment होते ही थोड़ी देर में अपने-आप Download Button आ जाएगा
let vcUnlockPollTimer = null;
function vcAutoPollUnlockStatus(companyId, reqId) {
  if (vcUnlockPollTimer) clearInterval(vcUnlockPollTimer);
  document.getElementById('checkCompanyId').value = companyId;
  document.getElementById('checkRequestId').value = reqId;
  let tries = 0;
  vcUnlockPollTimer = setInterval(async function () {
    tries++;
    if (tries > 36) { clearInterval(vcUnlockPollTimer); return; } // ~3 मिनट बाद अपने-आप रुक जाए
    try {
      const url = SEARCH_WEB_APP_URL + '?action=checkunlock&companyId=' + encodeURIComponent(companyId) +
        '&requestId=' + encodeURIComponent(reqId) + '&_=' + Date.now();
      const res = await fetch(url);
      const data = await res.json();
      if (data.status === 'ok' && data.requestStatus === 'Approved') {
        clearInterval(vcUnlockPollTimer);
        const msgEl = document.getElementById('checkStatusMsg');
        const dlBtn = document.getElementById('downloadDetailsBtn');
        if (msgEl) { msgEl.style.color = 'green'; msgEl.textContent = __t('✅ Payment Verify हो गया! नीचे Download बटन दबाएं।'); }
        if (dlBtn) dlBtn.style.display = 'inline-flex';
      } else if (data.status === 'ok' && data.requestStatus && data.requestStatus.indexOf('Amount Mismatch') === 0) {
        clearInterval(vcUnlockPollTimer);
        const msgEl = document.getElementById('checkStatusMsg');
        if (msgEl) { msgEl.style.color = '#C0392B'; msgEl.textContent = '⚠️ ' + data.requestStatus; }
      }
    } catch (err) { /* अगली बार फिर कोशिश हो जाएगी, अभी चुपचाप छोड़ दें */ }
  }, 5000);
}

async function checkUnlockStatus() {
  const companyId = document.getElementById('checkCompanyId').value.trim();
  const reqId = document.getElementById('checkRequestId').value.trim();
  const msgEl = document.getElementById('checkStatusMsg');
  const dlBtn = document.getElementById('downloadDetailsBtn');
  dlBtn.style.display = 'none';
  const plBtn = document.getElementById('checkPayLinkBtn'); if (plBtn) plBtn.style.display = 'none';
  if (!companyId || !reqId) {
    msgEl.textContent = __t('कृपया Company ID और Request ID दोनों भरें।');
    return;
  }
  msgEl.textContent = __t('जांचा जा रहा है...');
  try {
    const url = SEARCH_WEB_APP_URL + '?action=checkunlock&companyId=' + encodeURIComponent(companyId) +
      '&requestId=' + encodeURIComponent(reqId) + '&_=' + Date.now();
    const res = await fetch(url);
    const data = await res.json();
    if (data.status === 'ok' && data.requestStatus === 'Approved') {
      msgEl.style.color = 'green';
      msgEl.textContent = __t('✅ Approved हो चुका है! नीचे Download बटन दबाएं।');
      dlBtn.style.display = 'inline-flex';
    } else if (data.status === 'ok' && data.requestStatus && data.requestStatus.indexOf('Amount Mismatch') === 0) {
      msgEl.style.color = '#C0392B';
      msgEl.textContent = '⚠️ ' + data.requestStatus;
    } else if (data.status === 'ok') {
      msgEl.style.color = '';
      msgEl.textContent = __t('⏳ अभी भी Pending है — Payment verify होने का इंतज़ार करें। (अगर Payment अभी तक नहीं किया है तो नीचे बटन से करें)');
      showCompanyPayLink(companyId, reqId);
    } else {
      msgEl.style.color = '';
      msgEl.textContent = __t('यह Request ID/Company ID नहीं मिली।');
    }
  } catch (err) {
    msgEl.textContent = __t('कुछ गड़बड़ हो गई, दोबारा कोशिश करें।');
  }
}

// Payment बाकी हो तो उसी Request का अपना Payment Link दोबारा दिखाना (Link खो जाने पर)
async function showCompanyPayLink(companyId, reqId) {
  try {
    const d = await vcSecurePost({ action: 'getpaymentlink', kind: 'company', companyId: companyId, requestId: reqId });
    const b = document.getElementById('checkPayLinkBtn');
    if (b && d.status === 'ok' && d.payLink) {
      b.href = d.payLink;
      b.textContent = __t('💳 अभी ₹') + d.amount + __t(' Pay करें (Request ') + reqId.toUpperCase() + ')';
      b.style.display = 'inline-flex';
    }
  } catch (e) { /* Link न मिले तो बाकी सब चलता रहे */ }
}

// 👁 Company ko Resume sirf DEKHNE ke liye (Preview) — Download / Drive Link nahi
function renderResumeButtons(companyId, reqId, ids) {
  let box = document.getElementById('resumeViewBox');
  if (!box) { box = document.createElement('div'); box.id = 'resumeViewBox'; box.style.cssText = 'margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;'; const m = document.getElementById('checkStatusMsg'); if (m && m.parentNode) m.parentNode.insertBefore(box, m.nextSibling); }
  box.textContent = '';
  if (!ids.length) return;
  const h = document.createElement('div'); h.style.cssText = 'width:100%;font-size:13px;color:#334056;'; h.textContent = __t('👁 Resume देखने के लिए (सिर्फ़ Preview, Download नहीं):'); box.appendChild(h);
  ids.forEach(function (id) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.style.cssText = 'background:#fff;border:1px solid #cfd6e0;color:#0B1F3A;font-size:13px;padding:7px 12px;'; b.textContent = '👁 ' + id;
    b.onclick = function () { vcViewResume(companyId, reqId, id, b); }; box.appendChild(b);
  });
}
async function vcViewResume(companyId, reqId, candId, btn) {
  if (btn) btn.disabled = true;
  try {
    const d = await vcSecurePost({ action: 'viewresume', viewer: 'company', companyId: companyId, requestId: reqId, candidateId: candId });
    if (d.status !== 'ok') { alert(d.message || __t('Resume नहीं खुल पाया।')); return; }
    if (!d.previewable) { alert(d.message || __t('इस Resume का Preview नहीं बन सकता।')); return; }
    if (window.EKV_FILES) await window.EKV_FILES.viewOnly(d.mime, d.data, candId);
  } catch (e) { alert(__t('Server से जवाब नहीं मिल पाया — Internet चेक करके दोबारा कोशिश करें।')); }
  finally { if (btn) btn.disabled = false; }
}

async function downloadCandidateDetails() {
  const companyId = document.getElementById('checkCompanyId').value.trim();
  const reqId = document.getElementById('checkRequestId').value.trim();
  const msgEl = document.getElementById('checkStatusMsg');
  try {
    const url = SEARCH_WEB_APP_URL + '?action=getcandidatedetails&companyId=' + encodeURIComponent(companyId) +
      '&requestId=' + encodeURIComponent(reqId) + '&_=' + Date.now();
    const res = await fetch(url);
    const data = await res.json();
    if (data.status === 'ok' && data.results && data.results.length) {
      vcDownloadXlsx(data.results, 'Candidate Database', 'EkVeera_Candidate_Database_' + companyId);
      if (data.missingIds && data.missingIds.length && msgEl) {
        msgEl.style.color = '#C0392B';
        msgEl.textContent = __t('✅ Download हो गया, लेकिन इन ID का Data नहीं मिला (चेक करें, शायद Typo है): ') + data.missingIds.join(', ');
      } else if (msgEl) {
        msgEl.style.color = 'green';
        msgEl.textContent = __t('✅ Candidate Database Excel Download हो गई।');
      }
      renderResumeButtons(companyId, reqId, data.resumeIds || []);
    } else if (data.status === 'not_approved') {
      alert(__t('अभी यह Request Approved नहीं हुई है — पहले Admin से Payment Verify/Approve करवाएं।'));
    } else if (data.status === 'not_found') {
      alert(__t('यह Company ID / Request ID सही नहीं लग रही — दोबारा जांच लें।'));
    } else {
      alert(data.message || __t('Download नहीं हो पाया, दोबारा कोशिश करें।'));
    }
  } catch (err) {
    alert(__t('Server से जवाब नहीं मिल पाया — Internet चेक करके दोबारा कोशिश करें।'));
  }
}

// ---------------- 📝 Form को इसी Page पर खोलना (ताकि Submit करने के बाद Tab बदलकर वापस न आना पड़े) ----------------
function embedGoogleForm(anchorId, evt) {
  if (evt) evt.preventDefault();
  const a = document.getElementById(anchorId);
  const wrap = document.getElementById(anchorId + 'Embed');
  if (!a || !wrap) return false;

  // दोबारा दबाने पर बंद हो जाए (Toggle)
  if (wrap.style.display === 'block') {
    wrap.style.display = 'none';
    a.textContent = a.dataset.origLabel || __t('फॉर्म भरें (यहीं इसी Page पर)');
    return false;
  }

  let url = a.getAttribute('href');
  url += (url.indexOf('?') > -1 ? '&' : '?') + 'embedded=true';

  wrap.innerHTML =
    '<div style="background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px;">' +
    __t('<p style="font-size:13px;color:#596579;margin:0 0 8px;">👇 नीचे फॉर्म भरें — Submit करते ही यहीं "Your response has been recorded" दिखेगा, कहीं जाना नहीं पड़ेगा। आपकी ID यहीं स्क्रीन पर दिखेगी और App के Inbox में भी मिलेगी — उसे लिखकर या Screenshot लेकर रख लें।</p>') +
    '<iframe src="' + url + '" width="100%" height="1100" frameborder="0" style="border-radius:10px;">Loading…</iframe>' +
    '</div>';
  wrap.style.display = 'block';
  a.dataset.origLabel = a.dataset.origLabel || a.textContent;
  a.textContent = __t('🔼 फॉर्म बंद करें');
  wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return false;
}

// ---------------- 🧾 Fee Receipt अब receipt.js में है (Word .docx) ----------------

// ---------------- ⚙ Admin Unlock ----------------
// ---------------- 🔐 Admin Panel (सिर्फ ?admin=1 वाले Link से दिखता है) ----------------
var ekveeraAdminPassword = '';
var ekveeraAdminRole = '';   // v35: super / accounts / hr / training / support
var EKV_ADM_KEEP = 'ekv_adm_keep', EKV_ADM_DAYS = 30;   // v45: Login yaad rakhna
var EKV_ADM_SEP = '\u00a7\u00a7';   // Password + §§ + 2FA-Token (Server dono jaanchta hai)   // var (let nahi) taaki window.ekveeraAdminPassword bhi mile — Party / Rent / naye Admin hisse yahi padhte hain

(function () {
  const params = new URLSearchParams(window.location.search);
  const panel = document.getElementById('adminPanelSection');
  if (params.get('admin') === '1' && panel) {
    panel.style.display = 'block';
    adminAutoLogin().then(function (done) { if (!done) adminInit(); });
  } else if (params.get('admin') === '1' && !panel && !/admin\.html$/.test(location.pathname)) {
    location.replace('admin.html');   // Admin ab alag page (admin.html) par hai — purana ?admin=1 Link bhi wahin le jaata hai
  }
})();

/* ---------- 🔁 v45: Login yaad rakhna (jab tak Logout na karo / 30 din) ---------- */
function adminKeepSave(p, t) { try { localStorage.setItem(EKV_ADM_KEEP, JSON.stringify({ p: p, t: t || '', exp: Date.now() + EKV_ADM_DAYS * 864e5 })); } catch (e) {} }
function adminKeepClear() { try { localStorage.removeItem(EKV_ADM_KEEP); } catch (e) {} }
function adminKeepWanted() { const c = document.getElementById('adminKeepLogin'); return !c || c.checked; }
async function adminAutoLogin() {
  let k = null;
  try { k = JSON.parse(localStorage.getItem(EKV_ADM_KEEP) || 'null'); } catch (e) {}
  if (!k || !k.p || !(k.exp > Date.now())) { if (k) adminKeepClear(); return false; }
  try {
    const d = await vcSecurePost({ action: 'verifyadmin', probe: '1', password: k.t ? (k.p + EKV_ADM_SEP + k.t) : k.p });
    if (d && d.status === 'ok') { adminEnterPanel(k.p, k.t, d, true); return true; }
    adminKeepClear();            // Token purana / Password badla / Logout ho chuka — dobara Login
  } catch (e) { /* Internet nahi — Login yaad rakha rehta hai, abhi form dikhega */ }
  return false;
}

function adminLogin() {
  const password = document.getElementById('adminLoginPassword').value.trim();
  const msgEl = document.getElementById('adminLoginMsg');
  if (!password) {
    msgEl.style.color = 'red';
    msgEl.textContent = __t('Password डालें।');
    return;
  }
  const idEl = document.getElementById('adminLoginId'), adminId = idEl ? idEl.value.trim() : '';   // admin.html par ID bhi maangi jaati hai
  if (idEl && !adminId) { msgEl.style.color = 'red'; msgEl.textContent = __t('Admin ID डालें।'); return; }
  msgEl.style.color = '#333';
  msgEl.textContent = __t('जांचा जा रहा है...');
  vcSecurePost(idEl ? { action: 'verifyadmin', password: password, adminId: adminId } : { action: 'verifyadmin', password: password })
    .then(data => {
      if (data.status === 'ok') {
        adminEnterPanel(password, '', data, adminKeepWanted());
      } else if (data.status === 'otp') {
        adminAskOtp(password, data, adminKeepWanted());
      } else {
        msgEl.style.color = 'red';
        const lockMsg = /लॉक|locked/i.test(data.message || '');
        msgEl.textContent = (data.message || __t('गलत Password।')) + (lockMsg ? '' : __t(' — यहां वही Password चलता है जो Apps Script के Script Properties में सेट है (Super Admin: ADMIN_UNLOCK_PASSWORD)।'));
        const pw = document.getElementById('adminLoginPassword'); if (pw) { pw.value = ''; try { pw.focus(); } catch (e) {} }
      }
    })
    .catch(() => {
      msgEl.style.color = 'red';
      msgEl.textContent = __t('Server से जवाब नहीं आया — Internet चेक करें, या Apps Script का "Deploy → New version" हुआ है या नहीं देखें।');
    });
}

/* ---------- 🔐 v35: Admin 2FA (Email Code) ---------- */
function adminEnterPanel(password, token, data, keep) {
  if (keep) adminKeepSave(password, token); else if (keep === false) adminKeepClear();
  ekveeraAdminPassword = token ? (password + EKV_ADM_SEP + token) : password;
  ekveeraAdminRole = (data && data.role) || 'super';
  window.ekveeraAdminRole = ekveeraAdminRole;
  document.getElementById('adminLoginBox').style.display = 'none';
  document.getElementById('adminControlsBox').style.display = 'block';
  const o = document.getElementById('adminOtpBox'); if (o) o.remove();
  try { if (ekveeraAdminRole === 'super') adminRenderSecurity(true); } catch (e) {}
  try { adminEnterFull(); } catch (e) {}
}
function adminAskOtp(password, data, keep) {
  const box = document.getElementById('adminLoginBox'), msgEl = document.getElementById('adminLoginMsg');
  msgEl.style.color = '#1b7f3b'; msgEl.textContent = '📧 ' + (data.message || '');
  let o = document.getElementById('adminOtpBox'); if (o) o.remove();
  o = document.createElement('div'); o.id = 'adminOtpBox'; o.style.cssText = 'margin-top:10px;display:flex;gap:8px;flex-wrap:wrap';
  o.innerHTML = '<input id="adminOtpInput" type="text" inputmode="numeric" maxlength="6" placeholder="' + __t('6-अंक का Code') + '" autocomplete="one-time-code" style="flex:1;min-width:140px;padding:10px;border:1px solid #cfd8e1;border-radius:8px;font-size:18px;letter-spacing:4px"><button type="button" class="btn btn-primary" id="adminOtpBtn">' + __t('Code जाँचें') + '</button>';
  box.appendChild(o);
  const go = () => {
    const code = (document.getElementById('adminOtpInput').value || '').replace(/\D/g, '');
    if (code.length !== 6) { msgEl.style.color = 'red'; msgEl.textContent = __t('6 अंक का Code डालें।'); return; }
    msgEl.style.color = '#333'; msgEl.textContent = __t('जांचा जा रहा है...');
    vcSecurePost({ action: 'adminotp', password: password, code: code, remember: keep ? '1' : '' }).then(d => {
      if (d.status === 'ok') adminEnterPanel(password, d.token, d, keep);
      else { msgEl.style.color = 'red'; msgEl.textContent = d.message || __t('Code गलत है।'); }
    }).catch(() => { msgEl.style.color = 'red'; msgEl.textContent = __t('Server से जवाब नहीं आया।'); });
  };
  document.getElementById('adminOtpBtn').onclick = go;
  document.getElementById('adminOtpInput').onkeydown = ev => { if (ev.key === 'Enter') go(); };
  try { document.getElementById('adminOtpInput').focus(); } catch (e) {}
}

/* ---------- 🖥️ Login ke baad Admin Panel poora Page ban jaata hai (patti nahi) ---------- */
function adminEnterFull() {
  const panel = document.getElementById('adminPanelSection'), box = document.getElementById('adminControlsBox');
  if (!panel || !box) return;
  panel.classList.add('adm-full'); document.body.classList.add('adm-lock');
  if (!document.getElementById('admBar')) {
    const bar = document.createElement('div'); bar.id = 'admBar';
    bar.innerHTML = '<span>🛠️ Admin Panel' + ({ super: ' · 👑 Super Admin', accounts: ' · 💰 Accounts', hr: ' · 👥 HR', training: ' · 🎓 Training', support: ' · 🛟 Support' }[ekveeraAdminRole] || '') + '</span><button type="button" onclick="adminExitFull()">⏏ ' + __t('बाहर निकलें (Logout)') + '</button>';
    box.insertBefore(bar, box.firstChild);
  }
  panel.scrollTop = 0; try { window.scrollTo(0, 0); } catch (e) {}
}
function adminExitFull() {
  const panel = document.getElementById('adminPanelSection');
  try { if (ekveeraAdminPassword) vcSecurePost({ action: 'adminlogout', password: ekveeraAdminPassword }); } catch (e) {}   // v35: Server par purane Admin Token band
  ekveeraAdminPassword = ''; ekveeraAdminRole = ''; adminKeepClear();
  if (panel) panel.classList.remove('adm-full');
  document.body.classList.remove('adm-lock');
  const lb = document.getElementById('adminLoginBox'), cb = document.getElementById('adminControlsBox'), pw = document.getElementById('adminLoginPassword');
  if (cb) cb.style.display = 'none'; if (lb) lb.style.display = 'block'; if (pw) pw.value = '';
}

async function approveUnlockRequest() {
  const reqId = document.getElementById('adminReqId').value.trim();
  const companyId = document.getElementById('adminCompanyId').value.trim();
  const msgEl = document.getElementById('adminApproveMsg');
  msgEl.style.color = '#333';
  msgEl.textContent = __t('Approve किया जा रहा है...');
  try {
    const data = await vcSecurePost({ action: 'approveunlock', requestId: reqId, companyId: companyId, password: ekveeraAdminPassword });
    if (data.status === 'ok') {
      msgEl.style.color = 'green';
      msgEl.textContent = __t('✅ Approve हो गया।');
    } else {
      msgEl.style.color = 'red';
      msgEl.textContent = data.message || __t('Approve नहीं हो पाया।');
    }
  } catch (err) {
    msgEl.style.color = 'red';
    msgEl.textContent = __t('कुछ गड़बड़ हो गई।');
  }
}

// 💰 Pending Payment Requests ki List — tick karke ek saath Approve
async function loadPendingRequests() {
  const box = document.getElementById('adminPendList'), msg = document.getElementById('adminPendMsg');
  msg.style.color = '#333'; msg.textContent = __t('⏳ List आ रही है...'); box.innerHTML = '';
  try {
    const d = await vcSecurePost({ action: 'listpendingrequests', password: ekveeraAdminPassword });
    if (d.status !== 'ok') { msg.style.color = 'red'; msg.textContent = d.message || __t('List नहीं आ पाई।'); return; }
    if (!d.requests.length) { msg.style.color = 'green'; msg.textContent = __t('✅ कोई Request Pending नहीं है।'); return; }
    msg.textContent = '';
    let h = '<label style="display:flex;gap:8px;align-items:center;font-weight:700;margin-bottom:6px;"><input type="checkbox" id="pendAll" onclick="document.querySelectorAll(\'.pend-cb\').forEach(c=>c.checked=this.checked)"> ' + __t('सब चुनें') + ' (' + d.requests.length + ')</label>';
    h += '<div style="max-height:320px;overflow:auto;border:1px solid var(--line);border-radius:8px;">';
    d.requests.forEach(function (r) {
      h += '<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border-bottom:1px solid #eef1f5;cursor:pointer;"><input type="checkbox" class="pend-cb" value="' + _rtEsc(r.requestId) + '" style="width:18px;height:18px;margin-top:2px;">' +
        '<span><b>' + _rtEsc(r.requestId) + '</b> · ' + _rtEsc(r.companyId) + ' · ₹' + _rtEsc(r.amount) + '<br><span style="color:#596579;font-size:12px;">' + _rtEsc(r.requestedAt) + ' · IDs: ' + _rtEsc(r.ids) + '</span></span></label>';
    });
    h += '</div><button class="btn btn-primary" style="width:100%;justify-content:center;margin-top:10px;" onclick="approveSelectedRequests()">' + __t('✔ चुनी हुई Approve करें') + '</button>';
    box.innerHTML = h;
  } catch (e) { msg.style.color = 'red'; msg.textContent = __t('कुछ गड़बड़ हो गई।'); }
}
async function approveSelectedRequests() {
  const ids = Array.from(document.querySelectorAll('.pend-cb:checked')).map(c => c.value);
  const msg = document.getElementById('adminPendMsg');
  if (!ids.length) { msg.style.color = 'red'; msg.textContent = __t('पहले कम-से-कम एक Request पर ✔ लगाएँ।'); return; }
  msg.style.color = '#333'; msg.textContent = __t('Approve किया जा रहा है...');
  try {
    const d = await vcSecurePost({ action: 'approvemany', requestIds: ids.join(','), password: ekveeraAdminPassword });
    if (d.status !== 'ok') { msg.style.color = 'red'; msg.textContent = d.message || __t('Approve नहीं हो पाया।'); return; }
    msg.style.color = 'green';
    msg.textContent = '✅ ' + d.approved.length + ' ' + __t('Request Approve हो गईं।') + (d.skipped && d.skipped.length ? ' ⚠️ ' + __t('छूटीं:') + ' ' + d.skipped.join(', ') : '');
    loadPendingRequests().then(function () { msg.style.color = 'green'; });
  } catch (e) { msg.style.color = 'red'; msg.textContent = __t('कुछ गड़बड़ हो गई।'); }
}
// ↩️ Refund darj karna — Staff ka Commission apne-aap MINUS
async function recordRefund() {
  const kind = document.getElementById('adminRfKind').value, id = document.getElementById('adminRfId').value.trim();
  const via = document.getElementById('adminRfVia').value, note = document.getElementById('adminRfNote').value.trim();
  const msg = document.getElementById('adminRfMsg');
  if (!id) { msg.style.color = 'red'; msg.textContent = __t('Training ID / Request ID डालें।'); return; }
  if (!confirm(__t('पक्का? यह Payment "Refunded" दर्ज होगी और इससे बना Staff/Admin का Commission माइनस हो जाएगा।'))) return;
  msg.style.color = '#333'; msg.textContent = __t('दर्ज किया जा रहा है...');
  try {
    const d = await vcSecurePost({ action: 'refundpayment', kind: kind, id: id, via: via, note: note, password: ekveeraAdminPassword });
    msg.style.color = d.status === 'ok' ? 'green' : 'red';
    msg.textContent = d.message || (d.status === 'ok' ? __t('✅ Refund दर्ज हो गया।') : __t('दर्ज नहीं हो पाया।'));
  } catch (e) { msg.style.color = 'red'; msg.textContent = __t('कुछ गड़बड़ हो गई।'); }
}

async function setBatchTimer() {
  const label = document.getElementById('timerLabel').value.trim();
  const datetime = document.getElementById('timerDateTime').value.trim();
  const msgEl = document.getElementById('timerSetMsg');
  if (!datetime) {
    msgEl.style.color = 'red';
    msgEl.textContent = __t('Date/Time भरें।');
    return;
  }
  msgEl.style.color = '#333';
  msgEl.textContent = __t('Set किया जा रहा है...');
  try {
    const data = await vcSecurePost({ action: 'setbatchtimer', datetime: datetime, label: label, password: ekveeraAdminPassword });
    if (data.status === 'ok') {
      msgEl.style.color = 'green';
      msgEl.textContent = __t('✅ Timer Set हो गया। पेज Refresh करके देख सकते हैं।');
    } else {
      msgEl.style.color = 'red';
      msgEl.textContent = data.message || __t('Set नहीं हो पाया।');
    }
  } catch (err) {
    msgEl.style.color = 'red';
    msgEl.textContent = __t('कुछ गड़बड़ हो गई।');
  }
}

async function setBatchSchedule() {
  const batchNo = document.getElementById('schedBatchNo').value.trim();
  const date = document.getElementById('schedDate').value.trim();
  const time = document.getElementById('schedTime').value.trim();
  const msgEl = document.getElementById('schedSetMsg');
  if (!batchNo || !date) {
    msgEl.style.color = 'red';
    msgEl.textContent = __t('Batch No. और Date दोनों भरें।');
    return;
  }
  msgEl.style.color = '#333';
  msgEl.textContent = __t('Set किया जा रहा है...');
  try {
    const data = await vcSecurePost({ action: 'setbatchschedule', batchNo: batchNo, date: date, time: time, password: ekveeraAdminPassword });
    if (data.status === 'ok') {
      msgEl.style.color = 'green';
      msgEl.textContent = '✅ ' + batchNo + __t(' की Schedule Set/Update हो गई।');
      document.getElementById('schedBatchNo').value = '';
      document.getElementById('schedDate').value = '';
      document.getElementById('schedTime').value = '';
    } else {
      msgEl.style.color = 'red';
      msgEl.textContent = data.message || __t('Set नहीं हो पाया।');
    }
  } catch (err) {
    msgEl.style.color = 'red';
    msgEl.textContent = __t('कुछ गड़बड़ हो गई।');
  }
}

// ---------------- 👤 Staff Performance — Date-wise / Month-wise (Admin) ----------------
// नया Backend Action: getstaffreport (EkVeera_Staff_Report.gs) — from/to खाली हों तो सारा Data
function _spEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function _spIso(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function _spSetRange(prefix, from, to) {
  document.getElementById(prefix + 'From').value = from ? _spIso(from) : '';
  document.getElementById(prefix + 'To').value = to ? _spIso(to) : '';
}
function _spReload(prefix) {
  if (prefix === 'staff') loadStaffPerformance(); else loadMyPerformance();
}
// prefix: 'staff' (Admin Panel) या 'my' (Staff का अपना View)
function staffRangeQuick(prefix, kind) {
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth();
  const mp = document.getElementById(prefix + 'Month'); if (mp) mp.value = '';
  if (kind === 'this') _spSetRange(prefix, new Date(y, m, 1), new Date(y, m + 1, 0));
  else if (kind === 'last') _spSetRange(prefix, new Date(y, m - 1, 1), new Date(y, m, 0));
  else _spSetRange(prefix, null, null);
  _spReload(prefix);
}
function staffRangeFromMonth(prefix) {
  const v = document.getElementById(prefix + 'Month').value; // YYYY-MM
  if (!v) return;
  const parts = v.split('-').map(Number);
  _spSetRange(prefix, new Date(parts[0], parts[1] - 1, 1), new Date(parts[0], parts[1], 0));
  _spReload(prefix);
}
function _spRange(prefix) {
  return { from: document.getElementById(prefix + 'From').value, to: document.getElementById(prefix + 'To').value };
}
function _spRangeLabel(data) {
  if (data.from || data.to) return '📅 ' + (data.from || __t('शुरू')) + __t(' से ') + (data.to || __t('आज तक')) + __t(' तक की Entry');
  return __t('📅 सारा Data (कोई तारीख सीमा नहीं)');
}
const _SP_UNDATED_LABELS = { trainingCandidates: 'Admission', candidates: 'Resume', companies: 'Company', placed: 'Placed', postsFilled: 'Posts Filled' };
function _spUndatedNote(data) {
  const u = data.undated || {};
  const parts = Object.keys(u).filter(function (k) { return u[k] > 0; }).map(function (k) { return _SP_UNDATED_LABELS[k] + ': ' + u[k]; });
  if (!(data.from || data.to) || !parts.length) return '';
  return __t('⚠️ कुछ पुरानी Entry में तारीख दर्ज नहीं है, इसलिए वे इस Range में नहीं गिनी गईं (') + parts.join(', ') + __t('). "सारा Data" चुनने पर ये गिनती में आ जाती हैं।');
}
function _spDownload(fileBase, rows, details, rangeLabel, staffTitle) {
  const head = [['EkVeera Staff Performance' + (staffTitle ? ' — ' + staffTitle : '')], [rangeLabel], []];
  const cols = ['Staff ID', 'Name', 'Admission Candidate', 'Resume Upload', 'Company Joined', 'Candidate Placed', 'Posts Filled (Commission)'];
  const body = rows.map(function (r) { return [r.staffCode, r.staffName || '', r.trainingCandidates, r.candidates, r.companies, r.placed, r.postsFilled]; });
  const tot = ['TOTAL', ''];
  for (let c = 2; c <= 6; c++) tot.push(body.reduce(function (s, r) { return s + (Number(r[c]) || 0); }, 0));
  const ws = XLSX.utils.aoa_to_sheet(head.concat([cols], body, rows.length > 1 ? [tot] : []));
  ws['!cols'] = [{ wch: 20 }, { wch: 16 }, { wch: 20 }, { wch: 16 }, { wch: 16 }, { wch: 18 }, { wch: 24 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Summary');
  const det = (details || []).slice().sort(function (a, b) {
    return String(a.staffCode).localeCompare(String(b.staffCode)) || String(a.type).localeCompare(String(b.type));
  }).map(function (d) { return [d.staffCode, d.type, d.id, d.name, d.date]; });
  const ws2 = XLSX.utils.aoa_to_sheet([['Staff ID', 'Type', 'ID', 'Name', 'Date']].concat(det));
  ws2['!cols'] = [{ wch: 20 }, { wch: 22 }, { wch: 16 }, { wch: 40 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, ws2, 'Details');
  XLSX.writeFile(wb, fileBase + '_' + Date.now() + '.xlsx');
}

let lastStaffPerfResults = [];
let lastStaffPerfData = null;
async function loadStaffPerformance() {
  const el = document.getElementById('staffPerfTable');
  const noteEl = document.getElementById('staffPerfNote');
  const detEl = document.getElementById('staffPerfDetail');
  el.innerHTML = __t('<p>लोड हो रहा है...</p>'); noteEl.textContent = ''; detEl.innerHTML = '';
  try {
    const r = _spRange('staff');
    let data = await vcSecurePost({ action: 'getstaffreport', password: ekveeraAdminPassword, from: r.from, to: r.to });
    if (data.status !== 'ok' && /code missing/i.test(data.message || '')) {   // नई Staff Report file अभी नहीं जुड़ी — पुराना (बिना तारीख) चलाओ
      const old = await vcSecurePost({ action: 'getstaffperformance', password: ekveeraAdminPassword });
      data = old.status === 'ok' ? { status: 'ok', from: '', to: '', results: old.results || [], undated: {}, details: [], legacy: true } : old;
    }
    if (data.status !== 'ok') {
      el.innerHTML = '<p style="color:red;">' + _spEsc(data.message || __t('लोड नहीं हो पाया')) + '</p>';
      return;
    }
    lastStaffPerfData = data;
    lastStaffPerfResults = data.results || [];
    document.getElementById('staffPerfRange').textContent = _spRangeLabel(data);
    noteEl.textContent = _spUndatedNote(data);
    if (!lastStaffPerfResults.length) {
      el.innerHTML = __t('<p>अभी तक किसी Staff Code से कोई Entry नहीं आई है।</p>');
      document.getElementById('staffPerfDownloadBtn').style.display = 'none';
      return;
    }
    const th = 'padding:6px;';
    let html = '<table style="width:100%;border-collapse:collapse;"><tr style="background:var(--navy);color:#fff;"><th style="' + th + '">Staff</th><th style="' + th + '">Admission</th><th style="' + th + '">Resume</th><th style="' + th + '">Company</th><th style="' + th + '">Placed</th><th style="' + th + '">Posts Filled</th></tr>';
    const tot = [0, 0, 0, 0, 0];
    lastStaffPerfResults.forEach(function (r, i) {
      tot[0] += r.trainingCandidates; tot[1] += r.candidates; tot[2] += r.companies; tot[3] += r.placed; tot[4] += r.postsFilled;
      html += '<tr onclick="showStaffDetail(' + i + ')" style="cursor:pointer;background:' + (i % 2 ? '#f5f7fa' : '#fff') + ';"><td style="' + th + '"><strong>' + _spEsc(r.staffCode) + '</strong>' + (r.staffName ? '<br><span style="color:#596579;font-size:11.5px;">' + _spEsc(r.staffName) + '</span>' : '') + '</td><td style="' + th + 'text-align:center;">' + r.trainingCandidates + '</td><td style="' + th + 'text-align:center;">' + r.candidates + '</td><td style="' + th + 'text-align:center;">' + r.companies + '</td><td style="' + th + 'text-align:center;">' + r.placed + '</td><td style="' + th + 'text-align:center;font-weight:700;">' + r.postsFilled + '</td></tr>';
    });
    if (lastStaffPerfResults.length > 1) {
      html += '<tr style="background:#D9E1F2;font-weight:800;"><td style="' + th + '">TOTAL</td>' + tot.map(function (t) { return '<td style="' + th + 'text-align:center;">' + t + '</td>'; }).join('') + '</tr>';
    }
    html += __t('</table><p style="font-size:11.5px;color:#596579;margin:6px 0 0;">किसी Staff की Row दबाने पर उसकी Entry की List नीचे खुलेगी।</p>');
    el.innerHTML = html;
    document.getElementById('staffPerfDownloadBtn').style.display = 'inline-flex';
  } catch (err) {
    el.innerHTML = __t('<p style="color:red;">कुछ गड़बड़ हो गई।</p>');
  }
}

function showStaffDetail(i) {
  const r = lastStaffPerfResults[i];
  const box = document.getElementById('staffPerfDetail');
  if (!r || !lastStaffPerfData) return;
  const rows = (lastStaffPerfData.details || []).filter(function (d) { return d.staffCode === r.staffCode; });
  if (!rows.length) { box.innerHTML = '<p style="font-size:13px;">' + _spEsc(r.staffCode) + __t(' की इस Range में कोई Entry नहीं है।</p>'); return; }
  let html = '<p style="font-weight:700;margin:12px 0 6px;">📋 ' + _spEsc(r.staffCode) + __t(' की Entry (') + rows.length + __t(')</p><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:12.5px;"><tr style="background:#D9E1F2;"><th style="padding:5px;text-align:left;">तारीख</th><th style="padding:5px;text-align:left;">Type</th><th style="padding:5px;text-align:left;">ID</th><th style="padding:5px;text-align:left;">नाम</th></tr>');
  rows.forEach(function (d) {
    html += '<tr style="border-bottom:1px solid #eee;"><td style="padding:5px;">' + _spEsc(d.date || '—') + '</td><td style="padding:5px;">' + _spEsc(d.type) + '</td><td style="padding:5px;">' + _spEsc(d.id) + '</td><td style="padding:5px;">' + _spEsc(d.name) + '</td></tr>';
  });
  box.innerHTML = html + '</table></div>';
}

function downloadStaffPerformance() {
  if (!lastStaffPerfData || !lastStaffPerfResults.length) return;
  _spDownload('EkVeera_Staff_Performance', lastStaffPerfResults, lastStaffPerfData.details, _spRangeLabel(lastStaffPerfData), '');
}

// ---------------- 👤 Staff का अपना Individual View (?staffview=Naam) ----------------
let ekveeraStaffName = '';
let ekveeraStaffPassword = '';
let lastMyPerfResult = null;
let lastMyPerfData = null;

(function () {
  const params = new URLSearchParams(window.location.search);
  const staffName = params.get('staffview');
  const panel = document.getElementById('staffPanelSection');
  if (staffName && panel) {
    ekveeraStaffName = staffName;
    panel.style.display = 'block';
    const nameEl = document.getElementById('staffLoginName');
    if (nameEl) nameEl.textContent = staffName;
    staffInit();
  }
})();

function staffLogin() {
  const password = document.getElementById('staffLoginPassword').value.trim();
  const msgEl = document.getElementById('staffLoginMsg');
  if (!password) {
    msgEl.style.color = 'red';
    msgEl.textContent = __t('Password डालें।');
    return;
  }
  msgEl.style.color = '#333';
  msgEl.textContent = __t('जांचा जा रहा है...');
  ekveeraStaffPassword = password;
  loadMyPerformance(true);
}

async function loadMyPerformance(isLogin) {
  const msgEl = document.getElementById('staffLoginMsg');
  const tableEl = document.getElementById('staffDataTable');
  try {
    const r = isLogin ? { from: '', to: '' } : _spRange('my');
    let data = await vcSecurePost({ action: 'getstaffreportone', password: ekveeraStaffPassword, staff: ekveeraStaffName, from: r.from, to: r.to });
    if (data.status !== 'ok' && /code missing/i.test(data.message || '')) {   // Apps Script में नई Staff Report file अभी नहीं जुड़ी — पुराना तरीका चलाओ
      const old = await vcSecurePost({ action: 'getstaffperformanceone', password: ekveeraStaffPassword, staff: ekveeraStaffName });
      data = old.status === 'ok' ? { status: 'ok', from: '', to: '', result: old.result, undated: {}, details: [], legacy: true } : old;
    }
    if (data.status !== 'ok' && data.code === 'STAFF_LOCKED') { staffLockedNow = true; staffShowLogin(data.message, !!ekveeraStaffPassword); ekveeraStaffPassword = ''; return; }
    if (data.status !== 'ok') {
      if (isLogin) { msgEl.style.color = 'red'; msgEl.textContent = (data.message || __t('गलत Password।')) + ''; ekveeraStaffPassword = ''; const sp = document.getElementById('staffLoginPassword'); if (sp) { sp.value = ''; try { sp.focus(); } catch (e) {} } }
      else tableEl.innerHTML = '<p style="color:red;">' + _spEsc(data.message || __t('लोड नहीं हो पाया')) + '</p>';
      return;
    }
    document.getElementById('staffLoginBox').style.display = 'none';
    document.getElementById('staffDataBox').style.display = 'block';
    try { staffRenderSecurity(); } catch (e) {}
    document.getElementById('staffDataName').textContent = ekveeraStaffName;
    if (ekveeraStaffPassword) staffLockedNow = true;
    lastMyPerfResult = data.result;
    lastMyPerfData = data;
    const x = data.result;
    document.getElementById('myPerfRange').textContent = _spRangeLabel(data);
    document.getElementById('myPerfNote').textContent = _spUndatedNote(data);
    tableEl.innerHTML = `
      <table style="width:100%;border-collapse:collapse;">
        <tr style="background:#f5f7fa;"><td style="padding:8px;">Total Admission Candidate</td><td style="padding:8px;text-align:right;font-weight:700;">${x.trainingCandidates}</td></tr>
        <tr><td style="padding:8px;">Total Resume Upload</td><td style="padding:8px;text-align:right;font-weight:700;">${x.candidates}</td></tr>
        <tr style="background:#f5f7fa;"><td style="padding:8px;">Total Company Joined</td><td style="padding:8px;text-align:right;font-weight:700;">${x.companies}</td></tr>
        <tr><td style="padding:8px;">Total Candidate Placed</td><td style="padding:8px;text-align:right;font-weight:700;">${x.placed}</td></tr>
        <tr style="background:#f5f7fa;"><td style="padding:8px;">Posts Filled (Commission)</td><td style="padding:8px;text-align:right;font-weight:700;color:#2ecc71;">${x.postsFilled}</td></tr>
      </table>`;
  } catch (err) {
    if (isLogin) { msgEl.style.color = 'red'; msgEl.textContent = __t('कुछ गड़बड़ हो गई, दोबारा कोशिश करें।'); }
    else tableEl.innerHTML = __t('<p style="color:red;">कुछ गड़बड़ हो गई।</p>');
  }
}

function downloadMyPerformance() {
  if (!lastMyPerfResult || !lastMyPerfData) return;
  _spDownload('EkVeera_' + ekveeraStaffName + '_Performance', [lastMyPerfResult], lastMyPerfData.details, _spRangeLabel(lastMyPerfData), ekveeraStaffName);
}

// ---------------- 🆘 Help Section — Enquiry भेजना ----------------
let lastBatchScheduleResults = [];
async function loadBatchSchedule() {
  const el = document.getElementById('batchScheduleTable');
  el.innerHTML = __t('<p>लोड हो रहा है...</p>');
  try {
    const res = await fetch(SEARCH_WEB_APP_URL + '?action=getbatchschedule&_=' + Date.now());
    const data = await res.json();
    lastBatchScheduleResults = data.results || [];
    if (!lastBatchScheduleResults.length) {
      el.innerHTML = __t('<p style="color:var(--ink-soft);">अभी कोई Batch Schedule नहीं डाली गई है।</p>');
      return;
    }
    let html = '<table style="width:100%;border-collapse:collapse;"><tr style="background:var(--navy);color:#fff;"><th style="padding:8px;text-align:left;">Batch No.</th><th style="padding:8px;text-align:left;">Date</th><th style="padding:8px;text-align:left;">Time</th></tr>';
    lastBatchScheduleResults.forEach((r, i) => {
      html += `<tr style="background:${i % 2 ? '#f5f7fa' : '#fff'};"><td style="padding:8px;">${r['Batch No.'] || ''}</td><td style="padding:8px;">${r['Date'] || ''}</td><td style="padding:8px;">${r['Time'] || ''}</td></tr>`;
    });
    html += '</table>';
    el.innerHTML = html;
  } catch (err) {
    el.innerHTML = __t('<p style="color:#C0392B;">कुछ गड़बड़ हो गई, दोबारा कोशिश करें।</p>');
  }
}

function downloadBatchSchedule() {
  if (!lastBatchScheduleResults.length) {
    alert(__t('पहले "Batch Schedule देखें" दबाइए, उसके बाद Download करें।'));
    return;
  }
  const ws = XLSX.utils.json_to_sheet(lastBatchScheduleResults);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Batch Schedule');
  XLSX.writeFile(wb, 'EkVeera_Batch_Schedule_' + Date.now() + '.xlsx');
}

// ---------------- 🔎 अपनी ID चेक करना (Mobile/Email से) ----------------
async function checkMyId() {
  const contact = document.getElementById('checkIdContact').value.trim();
  const nameEl = document.getElementById('checkIdName'), nameV = nameEl ? nameEl.value.trim() : '';
  const el = document.getElementById('checkIdResult');
  if (!contact || nameV.split(/\s+/).filter(Boolean).length < 2) {
    el.innerHTML = __t('<p style="color:#C0392B;font-size:14px;">कृपया अपना पूरा नाम और Mobile Number या Email दोनों डालें।</p>');
    return;
  }
  el.innerHTML = __t('<p style="color:var(--ink-soft);font-size:14px;">ढूंढा जा रहा है...</p>');
  try {
    const data = await vcSecurePost({ action: 'checkmyid', name: nameV, contact: contact, scope: document.getElementById('checkIdContact').getAttribute('data-scope') || '' });   // हर पेज की अपनी IDs: placement / training
    if (data.status === 'ok' && data.results && data.results.length) {
      let html = '';
      data.results.forEach(r => {
        const _e = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
        html += `<div style="background:#E4F4EA;border-radius:8px;padding:10px 14px;margin-top:6px;font-size:14.5px;"><strong>${_e(r.type)}:</strong> ${_e(r.id)}${r.note ? ' <span style="color:#596579;font-size:13px;">— ' + _e(r.note) + '</span>' : ''}</div>`;
      });
      el.innerHTML = html;
    } else {
      el.innerHTML = __t('<p style="color:#C0392B;font-size:14px;">इस Mobile/Email से कोई ID नहीं मिली। कृपया वही Mobile/Email डालें जो फॉर्म भरते वक्त दिया था।</p>');
    }
  } catch (err) {
    el.innerHTML = __t('<p style="color:#C0392B;font-size:14px;">कुछ गड़बड़ हो गई, दोबारा कोशिश करें।</p>');
  }
}

// 🤖 v22: Enquiry का अपने-आप जवाब स्क्रीन पर दिखाना (जवाब Server का Bot देता है — EkVeera_EnquiryBot.gs)
function showEnquiryReply(data) {
  try {
    let box = document.getElementById('enqReply');
    const msgEl = document.getElementById('enqMsg');
    if (!data || !data.reply || !data.answered) { if (box) box.style.display = 'none'; return; }
    if (!box) {
      box = document.createElement('div'); box.id = 'enqReply';
      box.style.cssText = 'margin-top:12px;padding:14px 16px;background:#f0faf9;border:1px solid #1F9D95;border-radius:12px;color:#1b2430;font-size:14.5px;line-height:1.65;white-space:pre-wrap;word-break:break-word';
      msgEl.parentNode.insertBefore(box, msgEl.nextSibling);
    }
    box.textContent = '🤖 ';
    String(data.reply).split(/(https?:\/\/[^\s]+)/).forEach(function (part) {
      if (/^https?:\/\//.test(part)) { const a = document.createElement('a'); a.href = part; a.textContent = part; a.target = '_blank'; a.rel = 'noopener'; a.style.color = '#0B5CAD'; box.appendChild(a); }
      else box.appendChild(document.createTextNode(part));
    });
    box.style.display = 'block';
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (e) {}
}

async function sendEnquiry() {
  const name = document.getElementById('enqName').value.trim();
  const contact = document.getElementById('enqContact').value.trim();
  const message = document.getElementById('enqMessage').value.trim();
  const msgEl = document.getElementById('enqMsg');
  if (!name || !contact || !message) {
    msgEl.style.color = '#ff8080';
    msgEl.textContent = __t('कृपया अपना नाम, मोबाइल/ईमेल और सवाल — तीनों भरें।');
    return;
  }
  msgEl.style.color = '#1F9D95';
  msgEl.textContent = __t('भेजा जा रहा है...');
  try {
    let enqLang = 'hi'; try { enqLang = localStorage.getItem('ekveera_lang') === 'en' ? 'en' : 'hi'; } catch (e) {}
    const data = await vcSecurePost({ action: 'sendenquiry', name: name, contact: contact, message: message, lang: enqLang });
    if (data.status === 'ok') {
      msgEl.textContent = data.answered ? __t('✅ आपकी Enquiry भेज दी गई है — जवाब नीचे देखें। ज़रूरत हो तो हमारी Team भी संपर्क करेगी।') : __t('✅ आपकी Enquiry भेज दी गई है, हम जल्द संपर्क करेंगे।');
      showEnquiryReply(data);
      document.getElementById('enqName').value = '';
      document.getElementById('enqContact').value = '';
      document.getElementById('enqMessage').value = '';
    } else {
      msgEl.style.color = '#ff8080';
      msgEl.textContent = data.message || __t('कुछ गड़बड़ हो गई।');
    }
  } catch (err) {
    msgEl.style.color = '#ff8080';
    msgEl.textContent = __t('कुछ गड़बड़ हो गई, दोबारा कोशिश करें।');
  }
}

// ---------------- 📋 Candidate का Interview Result Confirm करना (ईमेल के लिंक से आने पर) ----------------
async function handleConfirmFromEmailLink() {
  const params = new URLSearchParams(window.location.search);
  const candidateId = params.get('confirm');
  const companyId = params.get('company');
  const result = params.get('result');
  if (!candidateId || !companyId || !result) return;

  const box = document.createElement('div');
  box.style = "position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:9999;display:flex;align-items:center;justify-content:center;";
  box.innerHTML = `${__t(`<div style="background:#fff;padding:30px;border-radius:12px;max-width:380px;text-align:center;">
      <h3 style="margin-top:0;">आपका जवाब दर्ज किया जा रहा है...</h3>
    </div>`)}`;
  document.body.appendChild(box);

  try {
    const url = SEARCH_WEB_APP_URL + '?action=confirmstatus&candidateId=' + encodeURIComponent(candidateId) +
      '&companyId=' + encodeURIComponent(companyId) + '&result=' + encodeURIComponent(result) + '&_=' + Date.now();
    const res = await fetch(url);
    const data = await res.json();
    if (data.status === 'ok') {
      box.innerHTML = `${__t(`<div style="background:#fff;padding:30px;border-radius:12px;max-width:380px;text-align:center;">
        <h3 style="margin-top:0;color:#2ecc71;">✅ धन्यवाद!</h3>
        <p>आपका जवाब (`)}${result === 'selected' ? __t('Selected हुआ') : __t('Selected नहीं हुआ')}${__t(`) दर्ज कर लिया गया है।</p>
      </div>`)}`;
    } else {
      box.innerHTML = `${__t(`<div style="background:#fff;padding:30px;border-radius:12px;max-width:380px;text-align:center;">
        <h3 style="margin-top:0;color:#C0392B;">कुछ गड़बड़ हो गई</h3>
        <p>`)}${data.message || __t('कृपया थोड़ी देर बाद दोबारा कोशिश करें।')}</p>
      </div>`;
    }
  } catch (err) {
    box.innerHTML = `${__t(`<div style="background:#fff;padding:30px;border-radius:12px;max-width:380px;text-align:center;">
      <h3 style="margin-top:0;color:#C0392B;">कुछ गड़बड़ हो गई</h3>
      <p>कृपया थोड़ी देर बाद दोबारा कोशिश करें।</p>
    </div>`)}`;
  }
}
handleConfirmFromEmailLink();

// ---------------- 📬 Company ka Vacancy Mail (चालू है / Close) ----------------
async function handleVacancyFromEmailLink() {
  const params = new URLSearchParams(window.location.search);
  const result = params.get('vacancy'), companyId = params.get('company'), tok = params.get('t');
  if (!result || !companyId || !tok) return;
  const box = document.createElement('div');
  box.style = "position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:9999;display:flex;align-items:center;justify-content:center;";
  const card = (h, p, c) => `<div style="background:#fff;padding:30px;border-radius:12px;max-width:400px;text-align:center;"><h3 style="margin-top:0;color:${c};">${h}</h3><p>${p}</p></div>`;
  box.innerHTML = card(__t('आपका जवाब दर्ज किया जा रहा है...'), '', '#333');
  document.body.appendChild(box);
  try {
    const res = await fetch(SEARCH_WEB_APP_URL + '?action=vacancyresponse&companyId=' + encodeURIComponent(companyId) + '&result=' + encodeURIComponent(result) + '&t=' + encodeURIComponent(tok) + '&_=' + Date.now());
    const data = await res.json();
    if (data.status === 'ok') {
      box.innerHTML = card('✅ ' + __t('धन्यवाद!'), result === 'closed'
        ? __t('आपकी Vacancy Close कर दी गई है — अब वह Candidate को नहीं दिखेगी।')
        : __t('ठीक है — आपकी Vacancy Closing Date तक दिखती रहेगी, उसके बाद अपने-आप हट जाएगी।'), '#2ecc71');
    } else {
      box.innerHTML = card(__t('कुछ गड़बड़ हो गई'), String(data.message || __t('कृपया थोड़ी देर बाद दोबारा कोशिश करें।')).replace(/[<>&]/g, ''), '#C0392B');
    }
  } catch (err) { box.innerHTML = card(__t('कुछ गड़बड़ हो गई'), __t('कृपया थोड़ी देर बाद दोबारा कोशिश करें।'), '#C0392B'); }
  box.addEventListener('click', function (ev) { if (ev.target === box) box.remove(); });
}
handleVacancyFromEmailLink();

// ---------------- 🔔 Live Admin Alert (वेबसाइट खुली रहने पर) ----------------
let ekveeraLastPendingCount = parseInt(localStorage.getItem('ekveera_last_pending_count') || '0', 10);
let ekveeraAlertsEnabled = localStorage.getItem('ekveera_alerts_enabled') === 'yes';

function enableAdminAlerts() {
  const msgEl = document.getElementById('alertEnableMsg');
  ekveeraAlertsEnabled = true;
  localStorage.setItem('ekveera_alerts_enabled', 'yes');
  if ('Notification' in window) Notification.requestPermission();
  playAlertBeep();
  msgEl.style.color = 'green';
  msgEl.textContent = __t('✅ Live Alert चालू हो गया है। यह Tab खुली रखें।');
}

function playAlertBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.35, ctx.currentTime + i * 0.5);
      osc.start(ctx.currentTime + i * 0.5);
      osc.stop(ctx.currentTime + i * 0.5 + 0.35);
    }
  } catch (err) { /* आवाज़ न बजे तो भी कोई दिक्कत नहीं */ }
}

async function pollPendingRequests() {
  if (!ekveeraAlertsEnabled) return;
  try {
    const res = await fetch(SEARCH_WEB_APP_URL + '?action=checkpendingrequests&_=' + Date.now());
    const data = await res.json();
    if (data.status !== 'ok') return;

    const banner = document.getElementById('adminPendingBanner');
    if (banner) {
      if (data.count > 0) {
        banner.style.display = 'block';
        banner.textContent = '🔔 ' + data.count + __t(' Payment Request अभी Pending है — नीचे Admin Unlock में जाकर देखें।');
      } else {
        banner.style.display = 'none';
      }
    }

    if (data.count > ekveeraLastPendingCount) {
      playAlertBeep();
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(__t('EkVeera — नई Payment Request'), { body: __t('किसी Company ने पूरी जानकारी की Request भेजी है।') });
      }
    }
    ekveeraLastPendingCount = data.count;
    localStorage.setItem('ekveera_last_pending_count', ekveeraLastPendingCount);
  } catch (err) { /* चुपचाप छोड़ दें, अगली बार फिर कोशिश होगी */ }
}
setInterval(pollPendingRequests, 20000);
pollPendingRequests();

// ---------------- 👤 Staff Referral Tracking ----------------
(function () {
  // Staff ka naam ab staff-ref.js se aata hai: Browser me link wala Staff, Installed App me Install ke samay wala Staff
  const staff = (window.ekvStaffRef ? window.ekvStaffRef() : (localStorage.getItem('ekveera_staff_ref') || ''));
  if (!staff) return;

  const formEntries = {
    formLinkTraining:  { base: 'https://docs.google.com/forms/d/e/1FAIpQLScrcEd6bqNes1bh-uJ02W32zdk8Wgj8gFmiR90UCJ0ylhyo7A/viewform', entry: 'entry.1665672028' },
    formLinkCandidate: { base: 'https://docs.google.com/forms/d/e/1FAIpQLSeWvKb8B-Yst5GjB4hFHFl-CWvjMzQeD46xAXZtmjy6Oe8qaQ/viewform', entry: 'entry.1377740379' },
    formLinkCompany:   { base: 'https://docs.google.com/forms/d/e/1FAIpQLSemiB-GFNQ0YInNTCJNxkxHztrrSv2X_tYA2TowQ3V89MMb-Q/viewform', entry: 'entry.113592844' }
  };

  Object.keys(formEntries).forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    const info = formEntries[id];
    el.href = info.base + '?usp=pp_url&' + info.entry + '=' + encodeURIComponent(staff);
  });
})();


// =====================================================================================
// 🔐 Staff apna Password (Optional) + Admin Password (Optional)  — Server: EkVeera_StaffAuth.gs
// =====================================================================================
var staffLockedNow = false;
function _saEl(tag, css, html) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; }
function _saBtn(label, fn, primary) { const b = _saEl('button', 'padding:10px 14px;border-radius:9px;font-weight:700;font-size:14px;cursor:pointer;margin:4px 6px 0 0;' + (primary ? 'background:#0B1F3A;color:#fff;border:0;' : 'background:#fff;color:#0B1F3A;border:1px solid #cfd6e0;'), label); b.type = 'button'; b.onclick = fn; return b; }
function _saInput(ph, id) { const i = _saEl('input', 'width:100%;padding:11px 12px;border:1px solid #cfd6e0;border-radius:9px;font-size:14.5px;margin-top:6px;box-sizing:border-box;'); i.type = 'password'; i.placeholder = ph; i.id = id; i.autocomplete = 'new-password'; return i; }
function _saMsg(el, text, ok) { el.style.color = ok ? '#1e7e34' : '#c0392b'; el.textContent = text; }

async function staffInit() {
  try {
    const st = await vcSecurePost({ action: 'staffauthstatus', staff: ekveeraStaffName });
    staffLockedNow = !!(st && st.locked);
    if (st && st.status === 'ok' && !st.locked) {            // Password nahi laga — pehli baar Page seedha khulta hai
      ekveeraStaffPassword = '';
      loadMyPerformance(true);
    } else if (st && st.status === 'ok') {
      staffShowLogin('', false);
      if (st.reset === 'Approved') staffShowNewPw();
    }
  } catch (e) { /* Login box dikha rahega */ }
}

function staffShowLogin(msg) {
  document.getElementById('staffDataBox').style.display = 'none';
  const box = document.getElementById('staffLoginBox'); box.style.display = 'block';
  const m = document.getElementById('staffLoginMsg'); if (msg) _saMsg(m, msg, false);
  if (!document.getElementById('staffForgotBox')) {
    const f = _saEl('div', 'margin-top:12px;font-size:13.5px;'); f.id = 'staffForgotBox';
    f.appendChild(_saBtn(__t('🔑 Password भूल गए?'), staffForgot, false));
    const out = _saEl('p', 'font-size:13px;margin:8px 0 0;'); out.id = 'staffForgotMsg'; f.appendChild(out);
    box.appendChild(f);
  }
}
async function staffForgot() {
  const out = document.getElementById('staffForgotMsg'); _saMsg(out, __t('Request भेजी जा रही है...'), true);
  try {
    const d = await vcSecurePost({ action: 'staffresetrequest', staff: ekveeraStaffName });
    if (d.status === 'ok') _saMsg(out, d.already ? __t('आपकी Request पहले ही Admin के पास है — Approve होने पर यहीं "नया Password बनाएँ" आ जाएगा।') : __t('✅ Admin को Request भेज दी गई। Admin Approve करें तब यही Page दोबारा खोलकर नया Password बनाएँ।'), true);
    else _saMsg(out, d.message || __t('Request नहीं गई।'), false);
  } catch (e) { _saMsg(out, __t('Internet चेक करके दोबारा कोशिश करें।'), false); }
}
function staffShowNewPw() {
  const box = document.getElementById('staffLoginBox'); if (document.getElementById('staffNewBox')) return;
  const w = _saEl('div', 'margin-top:14px;padding:12px;background:#E4F4EA;border-radius:10px;'); w.id = 'staffNewBox';
  w.appendChild(_saEl('div', 'font-weight:700;font-size:14px;', __t('✅ Admin ने Approve कर दिया — अब नया Password बनाएँ')));
  w.appendChild(_saInput(__t('नया Password (कम-से-कम 6 अक्षर)'), 'staffNewPw1')); w.appendChild(_saInput(__t('नया Password दोबारा'), 'staffNewPw2'));
  const out = _saEl('p', 'font-size:13px;margin:8px 0 0;');
  w.appendChild(_saBtn(__t('💾 Password सेव करें'), async function () {
    const a = document.getElementById('staffNewPw1').value, b = document.getElementById('staffNewPw2').value;
    if (a !== b) return _saMsg(out, __t('दोनों Password एक जैसे नहीं हैं।'), false);
    const d = await vcSecurePost({ action: 'staffsetpw', staff: ekveeraStaffName, newPassword: a });
    if (d.status === 'ok') { ekveeraStaffPassword = a; staffLockedNow = true; loadMyPerformance(true); } else _saMsg(out, d.message || '', false);
  }, true)); w.appendChild(out); box.appendChild(w);
}

// Data khulne ke baad: "Password lagayein / badlein" wala hissa
function staffRenderSecurity() {
  const host = document.getElementById('staffDataBox'); if (!host) return;
  let sec = document.getElementById('staffSecBox'); if (sec) sec.remove();
  sec = _saEl('div', 'margin-top:18px;padding:14px;border:1px dashed #b8c4d6;border-radius:12px;background:#f7f9fc;'); sec.id = 'staffSecBox';
  const out = _saEl('p', 'font-size:13px;margin:8px 0 0;');
  if (!staffLockedNow) {
    sec.appendChild(_saEl('div', 'font-weight:700;color:#a35c00;font-size:14px;', __t('🔓 आपका यह Page अभी बिना Password खुला है — Link जिसके पास होगा वो देख सकता है।')));
    sec.appendChild(_saEl('div', 'font-size:13px;margin-top:4px;color:#4a5568;', __t('अपना Password लगाएँगे तो सिर्फ़ आप ही देख पाएंगे। (Staff Profile वाला Password भी यही रहेगा।)')));
    sec.appendChild(_saInput(__t('अपना Password (कम-से-कम 6 अक्षर)'), 'staffSetPw1')); sec.appendChild(_saInput(__t('Password दोबारा'), 'staffSetPw2'));
    sec.appendChild(_saBtn(__t('🔒 Password लगाएँ'), async function () {
      const a = document.getElementById('staffSetPw1').value, b = document.getElementById('staffSetPw2').value;
      if (a !== b) return _saMsg(out, __t('दोनों Password एक जैसे नहीं हैं।'), false);
      const d = await vcSecurePost({ action: 'staffsetpw', staff: ekveeraStaffName, newPassword: a });
      if (d.status === 'ok') { ekveeraStaffPassword = a; staffLockedNow = true; _saMsg(out, d.message || '', true); setTimeout(staffRenderSecurity, 1200); } else _saMsg(out, d.message || '', false);
    }, true));
  } else {
    sec.appendChild(_saEl('div', 'font-weight:700;font-size:14px;', __t('🔒 आपका Page Password से सुरक्षित है')));
    sec.appendChild(_saInput(__t('पुराना Password'), 'staffOldPw')); sec.appendChild(_saInput(__t('नया Password (कम-से-कम 6 अक्षर)'), 'staffSetPw1')); sec.appendChild(_saInput(__t('नया Password दोबारा'), 'staffSetPw2'));
    sec.appendChild(_saBtn(__t('🔑 Password बदलें'), async function () {
      const o = document.getElementById('staffOldPw').value, a = document.getElementById('staffSetPw1').value, b = document.getElementById('staffSetPw2').value;
      if (a !== b) return _saMsg(out, __t('दोनों Password एक जैसे नहीं हैं।'), false);
      const d = await vcSecurePost({ action: 'staffsetpw', staff: ekveeraStaffName, oldPassword: o, newPassword: a });
      if (d.status === 'ok') { ekveeraStaffPassword = a; _saMsg(out, d.message || '', true); } else _saMsg(out, d.message || '', false);
    }, true));
  }
  sec.appendChild(out); host.appendChild(sec);
}

// ---------------- 🔐 Admin Password (Optional) ----------------
async function adminInit() {
  try {
    const st = await vcSecurePost({ action: 'adminstatus' });
    if (st && st.status === 'ok' && st.unset) {              // v21: Password Script Property me nahi laga — Admin band, andar nahi jaane dena
      const m0 = document.getElementById('adminLoginMsg');
      if (m0) { m0.style.color = '#b91c1c'; m0.textContent = __t('🔒 Admin Password अभी Set नहीं है। Apps Script → Project Settings → Script properties में ADMIN_UNLOCK_PASSWORD लगाएँ।'); }
      return;
    }
    if (st && st.status === 'ok' && !st.locked) {            // (पुराना) Password nahi laga — seedha andar
      ekveeraAdminPassword = '';
      document.getElementById('adminLoginBox').style.display = 'none';
      document.getElementById('adminControlsBox').style.display = 'block';
    }
    if (st && st.status === 'ok') adminRenderSecurity(!!st.locked);
    if (st && st.status === 'ok' && st.locked) {
      const m = document.getElementById('adminLoginMsg');
      if (m) { m.style.color = '#596579'; m.textContent = __t('Password भूल गए? Apps Script → Project Settings → Script Properties में ADMIN_UNLOCK_PASSWORD देखें / बदलें।'); }
    }
  } catch (e) {}
}
function adminRenderSecurity(locked) {
  const host = document.getElementById('adminControlsBox'); if (!host) return;
  let sec = document.getElementById('adminSecBox'); if (sec) sec.remove();
  sec = _saEl('div', 'margin:0 0 16px;padding:14px;border-radius:10px;' + (locked ? 'background:#f7f9fc;border:1px dashed #b8c4d6;' : 'background:#FFF4E0;border:1px solid #e8a33d;')); sec.id = 'adminSecBox';
  const out = _saEl('p', 'font-size:13px;margin:8px 0 0;');
  if (!locked) sec.appendChild(_saEl('div', 'font-weight:700;color:#a35c00;font-size:14px;', __t('⚠️ Admin Password अभी नहीं लगा है — इस Link वाला कोई भी सारी जानकारी देख सकता है। नीचे से Password लगा लें।')));
  else sec.appendChild(_saEl('div', 'font-weight:700;font-size:14px;', __t('🔐 Admin Password बदलें')));
  if (locked) sec.appendChild(_saInput(__t('पुराना Admin Password'), 'admOldPw'));
  sec.appendChild(_saInput(__t('नया Admin Password (कम-से-कम 6 अक्षर)'), 'admNewPw1')); sec.appendChild(_saInput(__t('नया Password दोबारा'), 'admNewPw2'));
  sec.appendChild(_saBtn(locked ? __t('🔑 Password बदलें') : __t('🔒 Password लगाएँ'), async function () {
    const a = document.getElementById('admNewPw1').value, b = document.getElementById('admNewPw2').value, o = document.getElementById('admOldPw') ? document.getElementById('admOldPw').value : '';
    if (a !== b) return _saMsg(out, __t('दोनों Password एक जैसे नहीं हैं।'), false);
    const d = await vcSecurePost({ action: 'adminsetpw', oldPassword: o, newPassword: a, password: ekveeraAdminPassword });
    if (d.status === 'ok') { { const tk = (ekveeraAdminPassword.split(EKV_ADM_SEP)[1] || ''); ekveeraAdminPassword = tk ? (a + EKV_ADM_SEP + tk) : a; adminKeepClear(); } _saMsg(out, d.message || '', true); setTimeout(function () { adminRenderSecurity(true); }, 1500); } else _saMsg(out, d.message || '', false);
  }, true));
  sec.appendChild(out); host.insertBefore(sec, host.firstChild);
  adminLoadResetRequests();
}
// 🔑 Staff ke Password Reset Requests — Admin Approve/Reject
async function adminLoadResetRequests() {
  const host = document.getElementById('adminControlsBox'); if (!host || document.getElementById('adminResetBox') || host.style.display === 'none') return;
  const bx = _saEl('div', 'margin:0 0 16px;padding:12px;border-radius:10px;background:#eef6ff;border:1px solid #b6d4f5;display:none;'); bx.id = 'adminResetBox';
  const sec = document.getElementById('adminSecBox'); host.insertBefore(bx, sec ? sec.nextSibling : host.firstChild);
  try {
    const d = await vcSecurePost({ action: 'staffresetlist', password: ekveeraAdminPassword });
    if (d.status !== 'ok' || !d.items || !d.items.length) return;
    bx.style.display = 'block'; bx.appendChild(_saEl('div', 'font-weight:700;font-size:14px;margin-bottom:6px;', __t('🔑 Staff Password Requests (') + d.items.length + ')'));
    d.items.forEach(function (it) {
      const row = _saEl('div', 'padding:8px 0;border-top:1px solid #cfe0f3;font-size:13.5px;'); row.appendChild(_saEl('div', '', '<strong>' + _spEsc(it.staffId) + '</strong> — ' + _spEsc(it.name) + ' <span style="color:#596579">(' + _spEsc(it.requestedAt) + ')</span>' + (it.note ? '<br>' + _spEsc(it.note) : '')));
      const mk = function (lbl, dec, pr) { return _saBtn(lbl, async function () { const r = await vcSecurePost({ action: 'staffresetdecide', password: ekveeraAdminPassword, requestId: it.requestId, decision: dec }); if (r.status === 'ok') { row.remove(); } else alert(r.message || ''); }, pr); };
      row.appendChild(mk(__t('✅ Approve'), 'approve', true)); row.appendChild(mk(__t('❌ Reject'), 'reject', false)); bx.appendChild(row);
    });
  } catch (e) {}
}
