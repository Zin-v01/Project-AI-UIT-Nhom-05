/* =========================================================================
 * ML STUDY – ỨNG DỤNG SPA (BÀI HỌC ĐẦY ĐỦ · JUPYTER · KATEX · TRA CỨU 3 NGUYÊN TẮC)
 * Tuyến đường:
 *  #/                       : Lộ trình học theo Chương và Phần (hiển thị dọc chi tiết khi ít phần)
 *  #/lesson/<id>[?sec=...]  : Chi tiết Phần/Bài học (đầy đủ sách, hình, Jupyter, KaTeX, Viz)
 *  #/syllabus[?doc=&page=]  : Đề Cương (Mục tiêu/Đánh giá thu gọn + Lịch trình + Quiz01 + PDF)
 *  #/search?q=...[&tab=...] : Tra cứu theo 3 nguyên tắc (Nội dung · Phân loại · Liên quan)
 * ========================================================================= */
(function () {
  const ML = window.ML;
  const app = document.getElementById('mlApp');
  const searchInput = document.getElementById('mlSearchInput');
  const suggestBox = document.getElementById('mlSuggest');

  const ROMAN_VAL = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10 };
  function parseNumOrder(l) {
    const raw = String(l.num || l.chapter || '999').trim();
    const low = raw.toLowerCase();
    if (ROMAN_VAL[low]) return [[0, 0], [ROMAN_VAL[low], 0]];
    const parts = raw.split('.').map(x => {
      const m = /^(\d+)([a-z]?)$/i.exec(x.trim());
      if (!m) return [999, 0];
      return [parseInt(m[1], 10), m[2] ? m[2].toLowerCase().charCodeAt(0) : 0];
    });
    return parts;
  }
  ML.lessons.sort((a, b) => {
    const pa = parseNumOrder(a);
    const pb = parseNumOrder(b);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
      const [na, sa] = pa[i] || [0, 0];
      const [nb, sb] = pb[i] || [0, 0];
      if (na !== nb) return na - nb;
      if (sa !== sb) return sa - sb;
    }
    return (a.chapter ?? 999) - (b.chapter ?? 999);
  });

  const STORAGE_KEY = 'ml_study_done_v2';
  const TOC_HIDE_KEY = 'ml_study_toc_hidden';
  const RTOC_HIDE_KEY = 'ml_study_rtoc_hidden';
  const FW_KEY = 'ml_study_framework';
  const LANG_KEY = 'ml_study_lang';
  const THEME_KEY = 'ml_study_theme';
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const lessonById = Object.fromEntries(ML.lessons.map(l => [l.id, l]));
  const partById = Object.fromEntries(ML.parts.map(p => [p.id, p]));

  function getLang() {
    try { return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'vi'; } catch { return 'vi'; }
  }
  function setLang(val) {
    try { localStorage.setItem(LANG_KEY, val); } catch {}
  }
  function getTheme() {
    try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
  }
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem(THEME_KEY, t); } catch {}
    const ic = document.getElementById('lblThemeIcon');
    if (ic) ic.textContent = t === 'dark' ? '☀️' : '🌙';
  }
  function applyLangChrome() {
    const lang = getLang();
    const isEn = lang === 'en';
    document.documentElement.lang = lang;
    const lbl = document.getElementById('lblLangCode');
    if (lbl) lbl.textContent = isEn ? 'EN' : 'VI';
    const navHome = document.querySelector('[data-i18n="nav_home"]');
    const navLessons = document.querySelector('[data-i18n="nav_lessons"]');
    const navExp = document.querySelector('[data-i18n="nav_explainers"]');
    const navSyl = document.querySelector('[data-i18n="nav_syllabus"]');
    if (navHome) navHome.textContent = isEn ? 'Home' : 'Trang chủ';
    if (navLessons) navLessons.textContent = isEn ? 'Lessons' : 'Bài học';
    if (navExp) navExp.textContent = isEn ? 'Visuals' : 'Minh họa';
    if (navSyl) navSyl.textContent = isEn ? 'Syllabus' : 'Đề Cương';
    const footLangLbl = document.getElementById('lblFootLang');
    if (footLangLbl) footLangLbl.textContent = isEn ? 'English' : 'Tiếng Việt';
    const footDict = {
      foot_desc: isEn
        ? 'Interactive machine learning and deep learning with genuine browser-side calculations and visual simulations.'
        : 'Hệ thống học tập Máy học và Học sâu tương tác với tính toán và minh họa trực tiếp ngay trên trình duyệt.',
      foot_built_lbl: isEn ? 'Built by' : 'Thực hiện bởi',
      foot_advisor_head: isEn ? 'Faculty Advisor' : 'Giảng viên hướng dẫn',
      foot_col_explore: isEn ? 'EXPLORE' : 'KHÁM PHÁ',
      foot_exp_all: isEn ? 'All Lessons' : 'Tất cả bài học',
      foot_exp_paths: isEn ? 'Learning Paths' : 'Lộ trình học',
      foot_exp_labs: isEn ? 'Interactive Visual Labs' : 'Phòng thí nghiệm trực quan',
      foot_exp_syllabus: isEn ? 'Course Syllabus' : 'Đề cương môn học',
      foot_exp_notation: isEn ? 'Math Notation' : 'Ký hiệu toán học',
      foot_col_cml: isEn ? 'CLASSICAL ML' : 'HỌC MÁY CỔ ĐIỂN',
      foot_col_dl: isEn ? 'DEEP LEARNING' : 'HỌC SÂU',
      foot_about: isEn ? 'About' : 'Giới thiệu',
      foot_backup: isEn ? 'Backup' : 'Sao lưu',
      foot_refs: isEn ? 'References' : 'Tham khảo',
      foot_disclaimer: isEn
        ? 'Web platform supporting the Machine Learning course'
        : 'Trang web hỗ trợ học tập môn Học máy'
    };
    Object.entries(footDict).forEach(([k, v]) => {
      document.querySelectorAll(`[data-i18n="${k}"]`).forEach(el => { el.textContent = v; });
    });
    const syncBtn = document.getElementById('btnSyncModal');
    if (syncBtn) syncBtn.title = isEn ? 'Backup and Cloud Sync' : 'Sao lưu và Đồng bộ dữ liệu học tập';
    if (searchInput) {
      searchInput.placeholder = isEn
        ? 'Search lessons...'
        : 'Tìm bài học...';
    }
  }
  const L = (vi, en) => (getLang() === 'en' && en) ? en : vi;
  const renderGrpTitle = grp => {
    const isEn = getLang() === 'en';
    if (isEn) return esc(grp.titleEn || grp.title);
    return grp.enOnly
      ? `${esc(grp.title)} <span class="grp-en-note">(tiếng Anh)</span>`
      : esc(grp.title);
  };

  function getActiveFw() {
    try { return localStorage.getItem(FW_KEY) || 'PyTorch'; } catch { return 'PyTorch'; }
  }
  function setActiveFw(fw) {
    try { localStorage.setItem(FW_KEY, fw); } catch {}
  }

  applyTheme(getTheme());
  applyLangChrome();

  document.getElementById('btnLangToggle')?.addEventListener('click', () => {
    setLang(getLang() === 'vi' ? 'en' : 'vi');
    applyLangChrome();
    route();
  });
  document.getElementById('btnThemeToggle')?.addEventListener('click', () => {
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
    if (window.MLVizV2) window.MLVizV2.mountAll(app);
  });

  let scrollSpyCleanup = null;
  let landingCleanup = null;

  function isTocHidden() {
    try { return localStorage.getItem(TOC_HIDE_KEY) === '1'; } catch { return false; }
  }
  function setTocHidden(val) {
    try { localStorage.setItem(TOC_HIDE_KEY, val ? '1' : '0'); } catch {}
  }
  function isRightTocHidden() {
    try { return localStorage.getItem(RTOC_HIDE_KEY) === '1'; } catch { return false; }
  }
  function setRightTocHidden(val) {
    try { localStorage.setItem(RTOC_HIDE_KEY, val ? '1' : '0'); } catch {}
  }

  // Khởi tạo bộ máy tra cứu 3 nguyên tắc
  const SearchEngine = window.MLKnowledge.buildSearchEngine(ML.lessons);

  function getDoneSet() {
    try { return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')); }
    catch { return new Set(); }
  }
  function saveDoneSet(set) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...set])); } catch {}
  }
  function markDone(id) {
    const set = getDoneSet();
    if (set.has(id)) return false;
    set.add(id);
    saveDoneSet(set);
    window.MLStore?.syncProgressRemote(id, true);
    return true;
  }
  function unmarkDone(id) {
    const set = getDoneSet();
    if (!set.has(id)) return false;
    set.delete(id);
    saveDoneSet(set);
    window.MLStore?.syncProgressRemote(id, false);
    return true;
  }
  function toggleDone(id) {
    const set = getDoneSet();
    if (set.has(id)) set.delete(id); else set.add(id);
    saveDoneSet(set);
    const nowDone = set.has(id);
    window.MLStore?.syncProgressRemote(id, nowDone);
    return nowDone;
  }
  function resetProgress() {
    saveDoneSet(new Set());
  }
  const READING_AUTO_IDS = new Set(['bai-0', 'bai-1', 'bai-2', 'd2l-0-4', 'bai-20-1']);
  function renderTickSvg(isDone) {
    return isDone
      ? '<span class="ml-tick is-done" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="9.5" fill="#6cc04a"/><path d="M5.8 10.3l2.7 2.8 5.8-6" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'
      : '<span class="ml-tick" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8.8" stroke="currentColor" stroke-width="1.6"/></svg></span>';
  }
  const EXCLUDED_PROG_GROUPS = new Set(['grp-math', 'grp-tools', 'grp-attic']);
  function isCountedLesson(l) {
    const p = partById[l.part];
    return !p || !EXCLUDED_PROG_GROUPS.has(p.group);
  }
  function getProgressStats() {
    const done = getDoneSet();
    const counted = ML.lessons.filter(isCountedLesson);
    const total = counted.length;
    const doneCount = counted.filter(l => done.has(l.id)).length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;
    const nextUnread = counted.find(l => !done.has(l.id)) || counted[0] || ML.lessons[0];
    return { done, total, doneCount, pct, nextUnread };
  }

  let toastTimer = null;
  function showProgressToast(msg, undoCb) {
    let el = document.getElementById('mlProgToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mlProgToast';
      el.className = 'ml-prog-toast';
      document.body.appendChild(el);
    }
    const isEn = getLang() === 'en';
    el.innerHTML = `<span>${esc(msg)}</span>${undoCb ? `<button type="button" class="ml-toast-undo">${isEn ? 'Undo' : 'Hoàn tác'}</button>` : ''}`;
    if (undoCb) {
      el.querySelector('.ml-toast-undo')?.addEventListener('click', () => {
        undoCb();
        el.classList.remove('open');
      });
    }
    el.classList.add('open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('open'), 4500);
  }

  function renderMathInline(tex) {
    const clean = String(tex || '').replace(/\\tag\{[^}]*\}/g, '').trim();
    if (window.katex) {
      try { return window.katex.renderToString(clean, { displayMode: false, throwOnError: false }); }
      catch {}
    }
    return `<code>${esc(clean)}</code>`;
  }

  const noAmp = s => String(s || '').replace(/\s*&\s*/g, getLang() === 'en' ? ' and ' : ' và ');
  function renderTitleText(raw) {
    let text = noAmp(raw);
    const tokens = [];
    text = text.replace(/\\\((.+?)\\\)/g, (_, tex) => {
      const idx = tokens.length;
      tokens.push(renderMathInline(tex));
      return `@@TTOK${idx}@@`;
    });
    text = text.replace(/\$([^$]+)\$/g, (_, tex) => {
      const idx = tokens.length;
      tokens.push(renderMathInline(tex));
      return `@@TTOK${idx}@@`;
    });
    return esc(text).replace(/@@TTOK(\d+)@@/g, (_, i) => tokens[Number(i)]);
  }

  function renderRichText(raw) {
    let text = String(raw || '');
    const tokens = [];
    // 0. Hỗ trợ công thức \(...\) và \[...\] nếu có trong văn bản
    text = text.replace(/\\\((.+?)\\\)/g, (_, tex) => {
      const idx = tokens.length;
      tokens.push(renderMathInline(tex));
      return `@@TOK${idx}@@`;
    });
    // 1. Giữ nguyên công thức LaTeX inline $...$
    text = text.replace(/\$([^$]+)\$/g, (_, tex) => {
      const idx = tokens.length;
      tokens.push(renderMathInline(tex));
      return `@@TOK${idx}@@`;
    });
    // 2a. Liên kết nội bộ tới bài học [nhãn](#/lesson/<id>) có hover preview
    text = text.replace(/\[([^\]]+)\]\((#\/lesson\/([^)\s]+))\)/g, (_, lbl, href, lid) => {
      const idx = tokens.length;
      tokens.push(`<a class="xref-link" href="${esc(href)}" data-lesson-preview="${esc(lid)}">${esc(lbl)}</a>`);
      return `@@TOK${idx}@@`;
    });
    // 2b. Chuyển liên kết markdown [nhãn](https://...) thành thẻ <a> mở tab mới
    text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, lbl, url) => {
      const idx = tokens.length;
      tokens.push(`<a class="ext-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(lbl)} ↗</a>`);
      return `@@TOK${idx}@@`;
    });
    let safe = esc(text);
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    safe = safe.replace(/^(Slicing|Loops?|Nhận xét[:.]?|Ví dụ[:.]?|Lưu ý[:.]?|Lời khuyên[:.]?|Tóm tắt[:.]?|Chú ý[:.]?)(\s)/, '<strong>$1</strong>$2');
    safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');
    // 3a. Liên kết nhảy và xem trước khi rơ chuột cho Hình X.Y hoặc Hình X.Y.Z / Figure X.Y.Z
    safe = safe.replace(/((?:hình|figure)\s+(\d+)\.(\d+)(?:\.(\d+))?)/gi, (_, full, a, b, c) => {
      const id = c ? `fig-${a}-${b}-${c}` : `fig-${a}-${b}`;
      return `<a class="fig-ref xref-link" href="javascript:void(0)" data-fig-jump="${id}">${full}</a>`;
    });
    // 3b. Liên kết nhảy và xem trước khi rơ chuột cho Phương trình (X.Y.Z) / Công thức (X.Y) / Equation X.Y.Z
    safe = safe.replace(/((?:phương trình|công thức|equation)\s*\(?(\d+)\.(\d+)(?:\.(\d+))?\)?)/gi, (_, full, a, b, c) => {
      const id = c ? `eq-${a}-${b}-${c}` : `eq-${a}-${b}`;
      return `<a class="eq-ref xref-link" href="javascript:void(0)" data-eq-jump="${id}">${full}</a>`;
    });
    // 4. Gắn link trực tiếp cho trích dẫn tài liệu tham khảo [1]..[28] (tránh nhận nhầm chỉ số ma trận như x[1])
    const refs = ML.references || {};
    safe = safe.replace(/(^|[\s(])\[(\d{1,2})\](?![(\[_])/g, (m, pre, num) => {
      const r = refs[Number(num)];
      if (!r) return m;
      return `${pre}<a class="ref-link" href="${esc(r.url)}" target="_blank" rel="noopener" title="[${num}] ${esc(r.title)}">[${num}]</a>`;
    });
    // 5. Gắn link trực tiếp cho tên file GitHub / công cụ nổi bật
    const fLinks = ML.fileLinks || {};
    for (const [kw, url] of Object.entries(fLinks)) {
      const rx = new RegExp(`(?<![\\w/.="'])(${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?![\\w/="'])`, 'g');
      safe = safe.replace(rx, `<a class="ext-link" href="${esc(url)}" target="_blank" rel="noopener">$1 ↗</a>`);
    }
    safe = safe.replace(/@@TOK(\d+)@@/g, (_, i) => tokens[Number(i)]);
    return safe;
  }

  function renderMathBlock(tex, label, opts = {}) {
    let eqNum = opts.eqNum || '';
    let cleanTex = String(tex || '');
    const mTag = cleanTex.match(/\\tag\{([^}]+)\}/);
    if (mTag) {
      if (!eqNum) eqNum = mTag[1].trim();
      cleanTex = cleanTex.replace(/\\tag\{[^}]*\}/g, '').trim();
    }
    let rendered = `<code>${esc(cleanTex)}</code>`;
    if (window.katex) {
      try { rendered = window.katex.renderToString(cleanTex, { displayMode: true, throwOnError: false }); }
      catch {}
    }
    const safeTex = cleanTex.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const idAttr = opts.eqId ? ` id="${esc(opts.eqId)}"` : '';
    return `
      <div class="d2l-eq-row"${idAttr}>
        <div class="d2l-eq-left"></div>
        <div class="d2l-eq-formula">
          <div class="math-render">${rendered}</div>
          ${label ? `<div class="d2l-eq-label">${esc(label)}</div>` : ''}
        </div>
        <div class="d2l-eq-right">
          ${eqNum ? `<span class="d2l-eq-num">(${esc(eqNum)})</span>` : ''}
          <button type="button" class="d2l-eq-copy" data-copy-tex="${safeTex}" title="Sao chép LaTeX">Copy</button>
        </div>
      </div>`;
  }

  /* ===================== 0. BIỂU TƯỢNG RIÊNG CHO TỪNG THUẬT TOÁN & TRANG CHỦ ===================== */
  function renderAlgoIconSvg(key) {
    const ICONS = {
      // 1. Linear Regression: trục tọa độ + điểm phân tán + đường hồi quy thẳng
      linreg: `<svg viewBox="0 0 40 40" fill="none"><line x1="7" y1="32" x2="34" y2="32" stroke="#94a3b8" stroke-width="1.5"/><line x1="8" y1="7" x2="8" y2="33" stroke="#94a3b8" stroke-width="1.5"/><line x1="10" y1="29" x2="33" y2="10" stroke="#0284c7" stroke-width="2.3" stroke-linecap="round"/><circle cx="13" cy="24" r="2.3" fill="#14b8a6"/><circle cx="18" cy="25" r="2.3" fill="#0ea5e9"/><circle cx="22" cy="17" r="2.3" fill="#14b8a6"/><circle cx="28" cy="16" r="2.3" fill="#0ea5e9"/><circle cx="31" cy="10" r="2.3" fill="#6366f1"/></svg>`,
      // 2. Logistic Regression: đường cong chữ S Sigmoid + ngưỡng phân lớp 0.5
      logreg: `<svg viewBox="0 0 40 40" fill="none"><line x1="6" y1="31" x2="34" y2="31" stroke="#cbd5e1" stroke-width="1.2"/><line x1="6" y1="10" x2="34" y2="10" stroke="#cbd5e1" stroke-width="1.2" stroke-dasharray="2 2"/><line x1="20" y1="7" x2="20" y2="33" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="3 2"/><path d="M7 30 C15 30, 17 26, 20 20.5 C23 15, 25 11, 33 11" stroke="#0284c7" stroke-width="2.5" stroke-linecap="round"/><circle cx="11" cy="30" r="2.1" fill="#14b8a6"/><circle cx="15" cy="30" r="2.1" fill="#14b8a6"/><circle cx="25" cy="11" r="2.1" fill="#6366f1"/><circle cx="30" cy="11" r="2.1" fill="#6366f1"/></svg>`,
      // 3. KNN: vòng tròn bán kính K nét đứt quanh điểm truy vấn và tia nối K láng giềng
      knn: `<svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="11" stroke="#0284c7" stroke-width="1.5" stroke-dasharray="3 2.5" fill="#e0f2fe" fill-opacity="0.45"/><line x1="20" y1="20" x2="14" y2="15" stroke="#64748b" stroke-width="1.3"/><line x1="20" y1="20" x2="26" y2="14" stroke="#64748b" stroke-width="1.3"/><line x1="20" y1="20" x2="24" y2="27" stroke="#64748b" stroke-width="1.3"/><circle cx="14" cy="15" r="2.4" fill="#14b8a6"/><circle cx="26" cy="14" r="2.4" fill="#14b8a6"/><circle cx="24" cy="27" r="2.4" fill="#6366f1"/><circle cx="9" cy="29" r="2.1" fill="#94a3b8"/><circle cx="32" cy="28" r="2.1" fill="#94a3b8"/><polygon points="20,16.2 23.5,20 20,23.8 16.5,20" fill="#e11d48"/></svg>`,
      // 4. K-Means Clustering: 3 cụm điểm tách biệt quanh 3 tâm cụm
      kmeans: `<svg viewBox="0 0 40 40" fill="none"><circle cx="12" cy="13" r="6" fill="#0284c7" fill-opacity="0.13"/><circle cx="10" cy="11" r="2" fill="#0284c7"/><circle cx="15" cy="12" r="2" fill="#0284c7"/><circle cx="12" cy="16" r="2" fill="#0284c7"/><circle cx="28" cy="14" r="6" fill="#14b8a6" fill-opacity="0.15"/><circle cx="26" cy="12" r="2" fill="#0d9488"/><circle cx="31" cy="13" r="2" fill="#0d9488"/><circle cx="28" cy="17" r="2" fill="#0d9488"/><circle cx="20" cy="28" r="6.2" fill="#6366f1" fill-opacity="0.14"/><circle cx="17.5" cy="27" r="2" fill="#6366f1"/><circle cx="22.5" cy="27" r="2" fill="#6366f1"/><circle cx="20" cy="31" r="2" fill="#6366f1"/></svg>`,
      // 5. Decision Tree: cây phân nhánh nhị phân từ nút gốc xuống các nút lá
      dtree: `<svg viewBox="0 0 40 40" fill="none"><path d="M20 11 L12 20 M20 11 L28 20 M12 22 L8 30 M12 22 L16 30 M28 22 L24 30 M28 22 L32 30" stroke="#64748b" stroke-width="1.6" stroke-linecap="round"/><rect x="16" y="6" width="8" height="6" rx="1.8" fill="#0284c7"/><rect x="8.5" y="18" width="7" height="5.5" rx="1.5" fill="#0ea5e9"/><rect x="24.5" y="18" width="7" height="5.5" rx="1.5" fill="#0ea5e9"/><circle cx="8" cy="31.5" r="2.4" fill="#14b8a6"/><circle cx="16" cy="31.5" r="2.4" fill="#6366f1"/><circle cx="24" cy="31.5" r="2.4" fill="#14b8a6"/><circle cx="32" cy="31.5" r="2.4" fill="#6366f1"/></svg>`,
      // 6. Neural Network (MLP): mạng đa tầng Input -> Hidden -> Output
      mlp: `<svg viewBox="0 0 40 40" fill="none"><g stroke="#94a3b8" stroke-width="1.15" opacity="0.85"><line x1="9" y1="12" x2="20" y2="9"/><line x1="9" y1="12" x2="20" y2="20"/><line x1="9" y1="12" x2="20" y2="31"/><line x1="9" y1="20" x2="20" y2="9"/><line x1="9" y1="20" x2="20" y2="20"/><line x1="9" y1="20" x2="20" y2="31"/><line x1="9" y1="28" x2="20" y2="9"/><line x1="9" y1="28" x2="20" y2="20"/><line x1="9" y1="28" x2="20" y2="31"/><line x1="20" y1="9" x2="31" y2="15"/><line x1="20" y1="9" x2="31" y2="25"/><line x1="20" y1="20" x2="31" y2="15"/><line x1="20" y1="20" x2="31" y2="25"/><line x1="20" y1="31" x2="31" y2="15"/><line x1="20" y1="31" x2="31" y2="25"/></g><circle cx="9" cy="12" r="2.6" fill="#0ea5e9"/><circle cx="9" cy="20" r="2.6" fill="#0ea5e9"/><circle cx="9" cy="28" r="2.6" fill="#0ea5e9"/><circle cx="20" cy="9" r="2.8" fill="#0284c7"/><circle cx="20" cy="20" r="2.8" fill="#0284c7"/><circle cx="20" cy="31" r="2.8" fill="#0284c7"/><circle cx="31" cy="15" r="2.8" fill="#14b8a6"/><circle cx="31" cy="25" r="2.8" fill="#6366f1"/></svg>`,
      // 7. Gradient Descent: parabol hàm mất mát J(θ) và quỹ đạo bước nhảy xuống cực tiểu
      gd: `<svg viewBox="0 0 40 40" fill="none"><path d="M7 9 Q20 46 33 9" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round"/><path d="M10 14 L13.5 21 L17 25.5 L20 27.5" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="2 1.5"/><circle cx="10" cy="14" r="2.3" fill="#f59e0b"/><circle cx="14" cy="21.2" r="2.2" fill="#f59e0b"/><circle cx="20" cy="27.5" r="3" fill="#14b8a6"/></svg>`,
      // 8. Backpropagation: lan truyền ngược đạo hàm dây chuyền từ Output về Input
      backprop: `<svg viewBox="0 0 40 40" fill="none"><line x1="11" y1="15" x2="29" y2="15" stroke="#cbd5e1" stroke-width="1.5"/><circle cx="10" cy="15" r="2.8" fill="#0ea5e9"/><circle cx="20" cy="15" r="2.8" fill="#0284c7"/><circle cx="30" cy="15" r="2.8" fill="#6366f1"/><path d="M30 23 C25 29, 15 29, 11 23" stroke="#e11d48" stroke-width="2.1" stroke-linecap="round"/><polyline points="14.5,22 10.5,22.8 11.8,26.6" stroke="#e11d48" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      // 9. CNN: lưới ảnh đầu vào + cửa sổ tích chập Kernel chiếu sang Feature Map
      cnn: `<svg viewBox="0 0 40 40" fill="none"><rect x="6" y="9" width="16" height="16" rx="2" stroke="#94a3b8" stroke-width="1.3" fill="#f8fafc"/><line x1="11.3" y1="9" x2="11.3" y2="25" stroke="#cbd5e1" stroke-width="1"/><line x1="16.6" y1="9" x2="16.6" y2="25" stroke="#cbd5e1" stroke-width="1"/><line x1="6" y1="14.3" x2="22" y2="14.3" stroke="#cbd5e1" stroke-width="1"/><line x1="6" y1="19.6" x2="22" y2="19.6" stroke="#cbd5e1" stroke-width="1"/><rect x="11.3" y="14.3" width="10.7" height="10.7" rx="1.2" fill="#0ea5e9" fill-opacity="0.28" stroke="#0284c7" stroke-width="1.9"/><line x1="22" y1="14.3" x2="28" y2="18" stroke="#0284c7" stroke-width="1.2" stroke-dasharray="2 1.5"/><line x1="22" y1="25" x2="28" y2="26" stroke="#0284c7" stroke-width="1.2" stroke-dasharray="2 1.5"/><rect x="27" y="17" width="8" height="10" rx="1.8" fill="#14b8a6" fill-opacity="0.25" stroke="#0d9488" stroke-width="1.9"/></svg>`,
      // 10. RNN / LSTM: chuỗi ô trạng thái theo thời gian kèm vòng lặp hồi quy
      rnn: `<svg viewBox="0 0 40 40" fill="none"><rect x="6" y="18" width="7.5" height="9" rx="2" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.6"/><rect x="16.2" y="18" width="7.5" height="9" rx="2" fill="#0284c7"/><rect x="26.5" y="18" width="7.5" height="9" rx="2" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.6"/><line x1="13.5" y1="22.5" x2="16.2" y2="22.5" stroke="#0284c7" stroke-width="1.6"/><line x1="23.7" y1="22.5" x2="26.5" y2="22.5" stroke="#0284c7" stroke-width="1.6"/><path d="M22.5 18 C25 10, 15 10, 17.5 18" stroke="#6366f1" stroke-width="1.8" stroke-linecap="round"/><polyline points="15.4,15.8 17.6,18 19.2,15.5" stroke="#6366f1" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      // 11. GAN: hai mạng đối kháng Generator G vs Discriminator D
      gan: `<svg viewBox="0 0 40 40" fill="none"><rect x="6" y="13" width="10" height="14" rx="2.5" fill="#0284c7"/><text x="11" y="23" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff">G</text><rect x="24" y="13" width="10" height="14" rx="2.5" fill="#0d9488"/><text x="29" y="23" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff">D</text><path d="M17.5 17 H22.5" stroke="#0284c7" stroke-width="1.9" stroke-linecap="round"/><polyline points="20.8,15 22.8,17 20.8,19" stroke="#0284c7" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M22.5 23 H17.5" stroke="#e11d48" stroke-width="1.9" stroke-linecap="round"/><polyline points="19.2,21 17.2,23 19.2,25" stroke="#e11d48" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      // 12. Transformer: chùm tia chú ý chéo Self-Attention (Q <-> K)
      transformer: `<svg viewBox="0 0 40 40" fill="none"><line x1="11" y1="11" x2="29" y2="11" stroke="#0284c7" stroke-width="2.2"/><line x1="11" y1="11" x2="29" y2="20" stroke="#38bdf8" stroke-width="1.4" opacity="0.75"/><line x1="11" y1="20" x2="29" y2="11" stroke="#38bdf8" stroke-width="1.3" opacity="0.7"/><line x1="11" y1="20" x2="29" y2="29" stroke="#0284c7" stroke-width="2.3"/><line x1="11" y1="29" x2="29" y2="20" stroke="#14b8a6" stroke-width="1.9"/><line x1="11" y1="29" x2="29" y2="29" stroke="#6366f1" stroke-width="1.5"/><circle cx="11" cy="11" r="2.7" fill="#0284c7"/><circle cx="11" cy="20" r="2.7" fill="#0284c7"/><circle cx="11" cy="29" r="2.7" fill="#0284c7"/><circle cx="29" cy="11" r="2.7" fill="#14b8a6"/><circle cx="29" cy="20" r="2.7" fill="#14b8a6"/><circle cx="29" cy="29" r="2.7" fill="#6366f1"/></svg>`,
      // 13. LLM Architecture: các khối Transformer Decoder xếp tầng + phân phối xác suất token đầu ra
      llm: `<svg viewBox="0 0 40 40" fill="none"><rect x="10" y="27" width="20" height="5" rx="1.6" fill="#0284c7"/><rect x="10" y="20" width="20" height="5" rx="1.6" fill="#0ea5e9"/><rect x="10" y="13" width="20" height="5" rx="1.6" fill="#6366f1"/><rect x="13" y="7" width="3" height="4" rx="0.8" fill="#14b8a6"/><rect x="18.5" y="5" width="3" height="6" rx="0.8" fill="#0d9488"/><rect x="24" y="8" width="3" height="3" rx="0.8" fill="#94a3b8"/></svg>`,
      // 14. Embedding: hệ trục không gian 3D (x, y, z) cùng các vector từ nhúng
      embedding: `<svg viewBox="0 0 40 40" fill="none"><line x1="15" y1="24" x2="15" y2="7" stroke="#94a3b8" stroke-width="1.4"/><line x1="15" y1="24" x2="33" y2="24" stroke="#94a3b8" stroke-width="1.4"/><line x1="15" y1="24" x2="7" y2="32" stroke="#94a3b8" stroke-width="1.4"/><line x1="15" y1="24" x2="28" y2="12" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round"/><circle cx="28" cy="12" r="2.4" fill="#0284c7"/><line x1="15" y1="24" x2="29" y2="18" stroke="#14b8a6" stroke-width="2.1" stroke-linecap="round"/><circle cx="29" cy="18" r="2.3" fill="#14b8a6"/><line x1="15" y1="24" x2="11" y2="14" stroke="#6366f1" stroke-width="2" stroke-linecap="round"/><circle cx="11" cy="14" r="2.2" fill="#6366f1"/></svg>`,
      // 15. Model Interpretability: biểu đồ thác đóng góp đặc trưng SHAP (+/- quanh đường cơ sở)
      interpret: `<svg viewBox="0 0 40 40" fill="none"><line x1="20" y1="7" x2="20" y2="33" stroke="#64748b" stroke-width="1.5" stroke-dasharray="2.5 2"/><rect x="20" y="9" width="12" height="4.5" rx="1.2" fill="#0284c7"/><rect x="11" y="16" width="9" height="4.5" rx="1.2" fill="#e11d48"/><rect x="20" y="23" width="9" height="4.5" rx="1.2" fill="#14b8a6"/><rect x="14" y="29" width="6" height="3.8" rx="1.2" fill="#6366f1"/></svg>`
    };
    if (typeof key === 'string' && ICONS[key]) return ICONS[key];
    const order = ['linreg', 'logreg', 'mlp', 'cnn', 'transformer', 'kmeans', 'dtree', 'gd', 'embedding', 'rnn'];
    return ICONS[order[(Number(key) || 0) % order.length]];
  }
  const renderCardMiniIconSvg = renderAlgoIconSvg;

  function renderLanding(jumpSec) {
    if (landingCleanup) { landingCleanup(); landingCleanup = null; }
    const isEn = getLang() === 'en';
    const trackDesc = {
      'grp-preface':  { vi: 'Nhập môn ML, cài đặt môi trường, Python/NumPy và hệ thống ký hiệu toán học.', en: 'ML pipeline, Python/NumPy setup, and mathematical notation.' },
      'grp-basics':   { vi: 'Kiến thức cơ sở, Hồi quy, Phân loại, MLP, Tính toán Học sâu, Mạng tích chập CNN và Mô hình Chuỗi.', en: 'Preliminaries, Linear models, MLPs, Deep Learning Computation, CNNs, and Sequence Models.' },
      'grp-advanced': { vi: 'Tối ưu hóa (AdamW, Muon), Cơ chế Chú ý, Transformers, SSM/Mamba, Học tăng cường RL, GAN và Diffusion.', en: 'Optimization, Attention, Transformers, SSMs, Reinforcement Learning, GANs, and Diffusion.' },
      'grp-llm':      { vi: 'Nhúng từ Word2Vec, GloVe, Subword, Tiền huấn luyện và Tinh chỉnh BERT, Phân tích cảm xúc và NLI.', en: 'word2vec, GloVe, Subwords, BERT Pretraining and Fine-tuning, Sentiment Analysis, and NLI.' },
      'grp-img':      { vi: 'Tăng cường ảnh, Fine-Tuning, Anchor Box, Phát hiện vật thể SSD/R-CNN, Phân vùng FCN/U-Net và Style Transfer.', en: 'Image Augmentation, Fine-Tuning, Anchor Boxes, SSD, R-CNNs, U-Net, FCN, and Neural Style.' },
      'grp-math':     { vi: 'Tài liệu toán nền tảng: Đại số tuyến tính, Giải tích và Vi phân tự động, Tối ưu lồi, Xác suất, Lý thuyết thông tin và ODE/SDE.', en: 'Foundational reference on Linear Algebra, Calculus, Optimization, Probability, Information Theory, and ODEs/SDEs.' },
      'grp-tools':    { vi: 'Tài liệu công cụ thực hành: Jupyter, Colab/Kaggle, Đám mây GPU, Huấn luyện phân tán, Triển khai mô hình và API.', en: 'Practical tooling reference: Notebooks, Colab/Kaggle, Cloud GPUs, Distributed Training, and Model Serving.' },
      'grp-attic':    { vi: 'Chuyên đề tham khảo mở rộng: Quá trình Gauss (GP), Tối ưu siêu tham số (ASHA), KNN, Decision Tree, Random Forest và Hệ gợi ý.', en: 'Extended reference topics: Gaussian Processes, Hyperparameter Optimization, KNN, Decision Trees, Ensembles, and RecSys.' }
    };

    const getGroupLevel = gid => {
      if (gid === 'grp-tools' || gid === 'grp-attic') {
        return { lbl: isEn ? 'Reference' : 'Tham khảo', cls: 'is-ref' };
      }
      if (gid === 'grp-math') {
        return { lbl: isEn ? 'Intermediate' : 'Trung cấp', cls: 'is-mid' };
      }
      if (gid === 'grp-preface' || gid === 'grp-basics') {
        return { lbl: isEn ? 'Beginner' : 'Cơ bản', cls: 'is-beg' };
      }
      if (gid === 'grp-advanced' || gid === 'grp-llm' || gid === 'grp-img') {
        return { lbl: isEn ? 'Advanced' : 'Nâng cao', cls: 'is-adv' };
      }
      return { lbl: isEn ? 'Intermediate' : 'Trung cấp', cls: 'is-mid' };
    };

    const TOPIC_LABS = [
      { topic: 'Neural Networks',          algo: 'mlp',         slug: 'neural-net' },
      { topic: 'Self-Attention',           algo: 'transformer', slug: 'attention-mechanisms' },
      { topic: 'Gradient Descent',         algo: 'gd',          slug: 'gradient-descent' },
      { topic: 'KV Cache & LLM Serving',   algo: 'llm',         slug: 'kv-cache' },
      { topic: 'Linear Regression & Loss', algo: 'linreg',      slug: 'loss-functions' },
      { topic: 'Logistic & Decision Bounds', algo: 'logreg',    slug: 'bias-decision-boundaries' },
      { topic: 'K-Nearest Neighbors',      algo: 'knn',         slug: 'knn' },
      { topic: 'K-Means Clustering',       algo: 'kmeans',      slug: 'k-means' },
      { topic: 'Decision Trees',           algo: 'dtree',       slug: 'decision-trees' },
      { topic: 'Backpropagation',          algo: 'backprop',    slug: 'backprop' },
      { topic: 'CNN & Convolution',        algo: 'cnn',         slug: 'cnn' },
      { topic: 'RNN / LSTM',               algo: 'rnn',         slug: 'lstm' },
      { topic: 'GANs & Diffusion',         algo: 'gan',         slug: 'gans' },
      { topic: 'Word2Vec & Embeddings',    algo: 'embedding',   slug: 'word2vec' },
      { topic: 'Evaluation & Calibration', algo: 'interpret',   slug: 'model-evaluation' }
    ];

    const mainGroups = (ML.groups || []).filter(g => g.id !== 'grp-refs');
    const prog = getProgressStats();
    const lastRead = window.MLStore?.getLastRead();
    const resumeLesson = (lastRead && lessonById[lastRead.lessonId]) ? lessonById[lastRead.lessonId] : prog.nextUnread;
    const resumeId = resumeLesson ? resumeLesson.id : 'bai-2b';

    const tracksData = mainGroups.map((grp, gi) => {
      const gParts = ML.parts.filter(p => p.group === grp.id);
      const gLessons = ML.lessons.filter(l => gParts.some(p => p.id === l.part));
      const gDone = gLessons.filter(l => prog.done.has(l.id)).length;
      const d = trackDesc[grp.id] || { vi: '', en: '' };
      const lvl = getGroupLevel(grp.id);
      // Pick up to 4 representative cards (parts or key lessons) for the Seeing Theory right card stack
      let cards = [];
      if (gParts.length >= 2) {
        cards = gParts.slice(0, 4).map((p, pi) => {
          const pItems = ML.lessons.filter(l => l.part === p.id);
          const firstLid = pItems[0] ? pItems[0].id : 'bai-2b';
          const pDone = pItems.filter(l => prog.done.has(l.id)).length;
          return {
            title: `${L(p.code, p.codeEn)} · ${L(p.title, p.titleEn)}`,
            sub: `${pDone}/${pItems.length} ${isEn ? 'lessons' : 'bài học'}`,
            href: `#/lesson/${firstLid}`,
            ic: (gi + pi) % 6,
            done: pItems.length > 0 && pDone === pItems.length
          };
        });
      } else {
        cards = gLessons.slice(0, 4).map((l, li) => ({
          title: `${l.num} ${L(l.title, l.titleEn)}`,
          sub: isEn ? 'Open interactive lesson' : 'Mở bài học',
          href: `#/lesson/${l.id}`,
          ic: (gi + li) % 6,
          done: prog.done.has(l.id)
        }));
      }
      return { grp, gi, gParts, gLessons, gDone, desc: isEn ? d.en : d.vi, lvl, cards };
    });

    app.innerHTML = `
      <div class="st-home" id="stHomeRoot">
        <!-- DYNAMIC PARTICLE STAGE (HERO + INTERACTIVE CHAPTERS CAROUSEL) -->
        <div class="st-dark-universe" id="stUniverse">
          <canvas class="st-particle-canvas" id="stParticleCanvas"></canvas>

          <!-- STAGE 1: SEEING-THEORY HERO -->
          <section class="st-hero-stage" id="stHeroSec">
            <div class="st-hero-center">
              <span class="st-eyebrow">${isEn ? 'Machine Learning · CS114' : 'Học Máy · CS114'}</span>
              <h1 class="st-hero-title">${isEn ? 'Machine Learning and Deep Learning' : 'Học máy và Học Sâu'}</h1>
              <p class="st-hero-sub">${isEn
                ? 'Learn Machine Learning and Deep Learning from theoretical foundations to real-world implementation with Python, PyTorch, and TensorFlow.'
                : 'Học Machine Learning, Deep Learning từ nền tảng lý thuyết đến triển khai thực tế với Python, PyTorch và TensorFlow.'}</p>

              <div class="st-hero-actions">
                <button type="button" class="st-pill-start" id="btnStScrollStart">${isEn ? 'Start' : 'Bắt đầu'}</button>
                <a class="st-pill-resume" href="#/lesson/${resumeId}">
                  ${prog.doneCount > 0 ? (isEn ? 'Continue' : 'Đọc tiếp') : (isEn ? 'First lesson' : 'Vào bài học')} (${prog.doneCount}/${prog.total}) →
                </a>
              </div>

              <form class="st-search-bar" id="ocwHeroSearch" autocomplete="off">
                <span class="st-search-ic" aria-hidden="true">⌕</span>
                <input type="search" id="ocwSearchInput" placeholder="${isEn ? 'Search lessons, formulas, visual labs (CNN, Transformer, GAN...)' : 'Tìm nhanh bài học, công thức, mô phỏng (CNN, Transformer, GAN...)'}" autocomplete="off">
                <div class="ml-suggest rf-suggest st-suggest" id="ocwSuggest"></div>
              </form>
            </div>
            <button type="button" class="st-scroll-cue" id="btnStChevron" aria-label="Scroll to chapters">⌄</button>
          </section>

          <!-- STAGE 2: SEEING-THEORY CHAPTERS CAROUSEL -->
          <section class="st-chapters-stage" id="stChaptersSec">
            <div class="st-track-tabs" id="stTrackTabs" role="tablist">
              ${tracksData.map((t, i) => `
                <button type="button" class="st-track-tab ${i === 0 ? 'active' : ''}" data-st-tab="${i}">
                  <span>${renderGrpTitle(t.grp)}</span>
                  <small class="st-tab-lvl ${t.lvl.cls}">${esc(t.lvl.lbl)}</small>
                </button>`).join('')}
            </div>

            <div class="st-carousel-wrap">
              <button type="button" class="st-nav-arrow is-prev" id="btnStPrev" aria-label="Previous track">‹</button>
              <div class="st-stage-grid" id="stStageGrid"></div>
              <button type="button" class="st-nav-arrow is-next" id="btnStNext" aria-label="Next track">›</button>
            </div>
          </section>
        </div>

        <!-- STAGE 3: INTERACTIVE AI VISUAL LABS MATRIX + ECOSYSTEM -->
        <section class="st-labs-section" id="stLabsSec">
          <div class="st-container">
            <div class="st-sec-header">
              <div>
                <span class="st-sec-kicker">${isEn ? 'INTERACTIVE ALGORITHM SIMULATIONS' : 'MINH HỌA THUẬT TOÁN TƯƠNG TÁC'}</span>
                <h2>${isEn ? 'Explore Lessons with Live Visual Labs' : 'Trực quan hóa thuật toán ngay trong bài học'}</h2>
                <p>${isEn
                  ? 'Click any topic below to open its lesson with an interactive visual simulation lab.'
                  : 'Chọn một chủ đề để mở trực tiếp bài học kèm bản thí nghiệm tương tác trực quan.'}</p>
              </div>
              <a class="st-outline-link" href="#/explainers">${isEn ? 'All 108 Interactive Explainers →' : 'Mở toàn bộ 108 Minh họa trực quan →'}</a>
            </div>

            <div class="st-topics-grid">
              ${TOPIC_LABS.map(it => `
                <a class="st-topic-card" href="#/explainers/${it.slug}">
                  <span class="st-topic-ic">${renderAlgoIconSvg(it.algo)}</span>
                  <div class="st-topic-body">
                    <strong>${esc(it.topic)}</strong>
                  </div>
                  <span class="st-topic-go">→</span>
                </a>`).join('')}
            </div>
          </div>
        </section>
      </div>
    `;

    // Interactive Track Carousel Renderer (mặc định mở Phần 1: Mở đầu khi vừa vào trang)
    let curTrackIdx = 0;
    const stageGrid = document.getElementById('stStageGrid');
    const renderTrackSlide = idx => {
      curTrackIdx = (idx + tracksData.length) % tracksData.length;
      const t = tracksData[curTrackIdx];
      document.querySelectorAll('#stTrackTabs [data-st-tab]').forEach((b, bi) => b.classList.toggle('active', bi === curTrackIdx));
      if (!stageGrid) return;
      stageGrid.innerHTML = `
        <div class="st-chap-info">
          <div class="st-chap-meta">
            <span>${isEn ? `Part ${curTrackIdx + 1}` : `Phần ${curTrackIdx + 1}`}</span>
            <span class="st-lvl-badge ${t.lvl.cls}">${esc(t.lvl.lbl)}</span>
            <span class="st-chap-prog">${t.gDone}/${t.gLessons.length} ${isEn ? 'done' : 'đã học'}</span>
          </div>
          <h2>${renderGrpTitle(t.grp)}</h2>
          <p>${esc(t.desc)}</p>
          <div class="st-chap-btns">
            <a class="st-go-pill" href="#/lessons?group=${encodeURIComponent(t.grp.id)}">
              ${isEn ? 'Open this section' : 'Vào học phần này'} (${t.gLessons.length} ${isEn ? 'lessons' : 'bài'})
            </a>
          </div>
        </div>
        <div class="st-chap-cards">
          ${t.cards.map(c => `
            <a class="st-white-card" href="${c.href}">
              <span class="st-wc-circle">${renderCardMiniIconSvg(c.ic)}</span>
              <span class="st-wc-text">
                <strong>${esc(c.title)}</strong>
                <small>${esc(c.sub)}</small>
              </span>
              ${c.done ? `<span class="st-wc-tick">${renderTickSvg(true)}</span>` : ''}
            </a>`).join('')}
        </div>
      `;
    };
    renderTrackSlide(curTrackIdx);

    document.querySelectorAll('#stTrackTabs [data-st-tab]').forEach(b => {
      b.addEventListener('click', () => renderTrackSlide(Number(b.dataset.stTab)));
    });
    document.getElementById('btnStPrev')?.addEventListener('click', () => renderTrackSlide(curTrackIdx - 1));
    document.getElementById('btnStNext')?.addEventListener('click', () => renderTrackSlide(curTrackIdx + 1));

    const scrollToChapters = () => document.getElementById('stChaptersSec')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById('btnStScrollStart')?.addEventListener('click', scrollToChapters);
    document.getElementById('btnStChevron')?.addEventListener('click', scrollToChapters);

    // Search Autocomplete on Hero + Recent Searches with delete
    const ocwInput = document.getElementById('ocwSearchInput');
    const ocwSugBox = document.getElementById('ocwSuggest');
    let ocwIdx = -1;
    const hideOcwSug = () => { if (ocwSugBox) ocwSugBox.classList.remove('open'); ocwIdx = -1; };
    const renderOcwRecent = () => {
      if (!ocwSugBox) return;
      const recent = window.MLStore ? window.MLStore.getRecentSearches() : [];
      if (!recent.length) { hideOcwSug(); return; }
      ocwSugBox.innerHTML = `
        <div class="ml-hist-head">
          <span>${isEn ? 'Recent searches' : 'Lịch sử tìm kiếm'}</span>
          <button type="button" class="ml-hist-clear" data-hist-clear="ocw">${isEn ? 'Clear all' : 'Xóa tất cả'}</button>
        </div>
        ${recent.map((r, i) => `
          <div class="ml-hist-row">
            <a class="ml-sug-item ml-hist-link" data-i="${i}" href="#/search?q=${encodeURIComponent(r)}">
              <span class="ml-sug-num">🕘</span>
              <span class="ml-sug-title">${esc(r)}</span>
            </a>
            <button type="button" class="ml-hist-del" data-hist-del="${esc(r)}" data-hist-src="ocw" title="${isEn ? 'Remove' : 'Xóa mục này'}" aria-label="Remove">✕</button>
          </div>`).join('')}`;
      ocwSugBox.classList.add('open');
      ocwIdx = -1;
    };

    ocwInput?.addEventListener('focus', () => {
      if (!ocwInput.value.trim()) renderOcwRecent();
    });

    ocwInput?.addEventListener('input', () => {
      const q = ocwInput.value.trim();
      if (!q) { renderOcwRecent(); return; }
      const list = SearchEngine.suggest(q, 8);
      if (!list.length) { hideOcwSug(); return; }
      ocwSugBox.innerHTML = list.map((r, i) => `
        <a class="ml-sug-item" data-i="${i}" href="${r.href}">
          <span class="ml-sug-num ${r.cls || ''}">${esc(r.badge)}</span>
          <span class="ml-sug-title">${esc(r.title)}</span>
          <span class="ml-sug-sub">${esc(r.sub)}</span>
        </a>
      `).join('') + `<a class="ml-sug-all" href="#/search?q=${encodeURIComponent(q)}">${isEn ? `View all search results for "${esc(q)}" →` : `Xem toàn bộ kết quả tra cứu cho "${esc(q)}" →`}</a>`;
      ocwSugBox.classList.add('open');
      ocwIdx = -1;
    });

    ocwSugBox?.addEventListener('click', e => {
      const del = e.target.closest('[data-hist-del]');
      if (del) {
        e.preventDefault(); e.stopPropagation();
        window.MLStore?.removeRecentSearch(del.dataset.histDel);
        renderOcwRecent();
        return;
      }
      if (e.target.closest('[data-hist-clear]')) {
        e.preventDefault(); e.stopPropagation();
        window.MLStore?.clearRecentSearches();
        hideOcwSug();
      }
    });

    ocwInput?.addEventListener('keydown', e => {
      const items = ocwSugBox?.querySelectorAll('.ml-sug-item') || [];
      if (!ocwSugBox?.classList.contains('open') || !items.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); ocwIdx = (ocwIdx + 1) % items.length; }
      else if (e.key === 'ArrowUp') { e.preventDefault(); ocwIdx = (ocwIdx - 1 + items.length) % items.length; }
      else if (e.key === 'Escape') { hideOcwSug(); return; }
      else if (e.key === 'Enter' && ocwIdx >= 0) { e.preventDefault(); location.hash = items[ocwIdx].getAttribute('href'); hideOcwSug(); return; }
      else return;
      items.forEach((el, i) => el.classList.toggle('active', i === ocwIdx));
    });

    document.getElementById('ocwHeroSearch')?.addEventListener('submit', e => {
      e.preventDefault();
      const q = (ocwInput?.value || '').trim();
      hideOcwSug();
      location.hash = q ? `#/search?q=${encodeURIComponent(q)}` : '#/lessons';
    });

    // Seeing-Theory Interactive Circle-Packing Physics Canvas (60fps, cursor repulsion + scroll shift)
    const canvas = document.getElementById('stParticleCanvas');
    const universe = document.getElementById('stUniverse');
    if (canvas && universe) {
      const ctx = canvas.getContext('2d');
      const PALETTE = ['#38bdf8', '#0ea5e9', '#14b8a6', '#60a5fa', '#818cf8', '#2dd4bf', '#7dd3fc'];
      let W = 1200, H = 800, rafId = null;
      const mouse = { x: -9999, y: -9999, active: false };
      const N = 185;
      const nodes = [];

      const resize = () => {
        W = Math.max(320, universe.clientWidth || window.innerWidth);
        H = Math.max(520, window.innerHeight);
        canvas.width = W;
        canvas.height = H;
      };
      resize();

      for (let i = 0; i < N; i++) {
        const ang = i * 2.39996; // Golden angle spiral initial packing
        const dist = Math.sqrt(i) * 14;
        const r = i % 11 === 0 ? 14.5 : (i % 4 === 0 ? 10.5 : (5.5 + (i % 5) * 1.3));
        nodes.push({
          x: W * 0.5 + Math.cos(ang) * dist,
          y: H * 0.5 + Math.sin(ang) * dist,
          vx: 0,
          vy: 0,
          r,
          color: PALETTE[i % PALETTE.length]
        });
      }

      const onMove = e => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.active = mouse.y >= -40 && mouse.y <= H + 40;
      };
      const onLeave = () => { mouse.active = false; mouse.x = -9999; mouse.y = -9999; };
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('resize', resize);
      universe.addEventListener('pointerleave', onLeave);

      const tick = () => {
        ctx.clearRect(0, 0, W, H);
        const scrollRatio = Math.min(1, Math.max(0, (window.scrollY || 0) / Math.max(300, window.innerHeight * 0.85)));
        const targetX = W * 0.5;
        const targetY = H * 0.5;

        for (let i = 0; i < N; i++) {
          const a = nodes[i];
          a.vx += (targetX - a.x) * 0.0034;
          a.vy += (targetY - a.y) * 0.0034;

          if (mouse.active) {
            const dx = a.x - mouse.x, dy = a.y - mouse.y;
            const d2 = dx * dx + dy * dy;
            const repR = 148;
            if (d2 > 0.1 && d2 < repR * repR) {
              const d = Math.sqrt(d2);
              const f = ((repR - d) / repR) * 2.55;
              a.vx += (dx / d) * f;
              a.vy += (dy / d) * f;
            }
          }
        }

        // Pairwise circle collision separation
        for (let i = 0; i < N; i++) {
          const a = nodes[i];
          for (let j = i + 1; j < N; j++) {
            const b = nodes[j];
            const dx = b.x - a.x, dy = b.y - a.y;
            const minDist = a.r + b.r + 2.4;
            const d2 = dx * dx + dy * dy;
            if (d2 < minDist * minDist && d2 > 0.001) {
              const d = Math.sqrt(d2);
              const push = (minDist - d) * 0.16;
              const nx = (dx / d) * push, ny = (dy / d) * push;
              a.vx -= nx; a.vy -= ny;
              b.vx += nx; b.vy += ny;
            }
          }
        }

        const isDarkNow = document.documentElement.getAttribute('data-theme') === 'dark';
        const baseAlpha = isDarkNow ? 0.42 : 0.30;
        const fadeAlpha = isDarkNow ? 0.16 : 0.11;
        for (let i = 0; i < N; i++) {
          const a = nodes[i];
          a.vx *= 0.84;
          a.vy *= 0.84;
          a.x += a.vx;
          a.y += a.vy;
          ctx.fillStyle = a.color;
          ctx.globalAlpha = Math.max(0.1, baseAlpha - scrollRatio * fadeAlpha);
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);

      landingCleanup = () => {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('resize', resize);
      };
    }

    if (jumpSec === 'chapters') {
      setTimeout(() => document.getElementById('stChaptersSec')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    } else if (jumpSec === 'labs') {
      setTimeout(() => document.getElementById('stLabsSec')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }
  }

  /* ===================== 1. DANH MỤC TOÀN BỘ BÀI HỌC (#/lessons) ===================== */
  let activeFilter = 'all';
  let statusFilter = 'all';

  function renderHome(filterParam) {
    if (filterParam) activeFilter = filterParam;
    const isEn = getLang() === 'en';
    const prog = getProgressStats();
    const { done, total, doneCount, pct, nextUnread } = prog;
    const bookmarks = window.MLStore ? window.MLStore.getBookmarks() : new Set();
    const savedCount = ML.lessons.filter(l => bookmarks.has(l.id)).length;
    const isGroupFilter = (ML.groups || []).some(g => g.id === activeFilter);

    const matchStatus = l => {
      if (statusFilter === 'done') return done.has(l.id);
      if (statusFilter === 'todo') return !done.has(l.id);
      if (statusFilter === 'saved') return bookmarks.has(l.id);
      return true;
    };

    const groups = ML.parts
      .filter(p => activeFilter === 'all' || (isGroupFilter ? p.group === activeFilter : activeFilter === p.id))
      .map(p => ({
        part: p,
        list: ML.lessons.filter(l => l.part === p.id && matchStatus(l))
      }))
      .filter(g => g.list.length > 0);

    const renderPartCard = (l, useVerticalDetail) => {
      const visibleSecs = (l.sections || []).filter(s => !s.num.endsWith('.0'));
      const defaultOpen = activeFilter !== 'all' ? 'open' : '';
      const lTitle = L(l.title, l.titleEn);
      const isDone = done.has(l.id);
      const isSaved = bookmarks.has(l.id);

      return `
        <details class="part-card part-acc ${isDone ? 'is-done' : ''} ${useVerticalDetail ? 'part-card-vertical' : ''}" ${defaultOpen}>
          <summary class="part-acc-sum">
            <div class="part-acc-left">
              <span class="part-acc-caret" aria-hidden="true">▸</span>
              <button type="button" class="done-chk-btn ${isDone ? 'is-done' : ''}" data-toggle-done="${esc(l.id)}" data-stop-toggle title="${isDone ? (isEn ? 'Mark as unread' : 'Bỏ đánh dấu đã xong') : (isEn ? 'Mark as completed' : 'Đánh dấu đã xong')}">${isDone ? '✓' : ''}</button>
              <a class="part-card-title" href="#/lesson/${l.id}" data-stop-toggle>${esc(l.num)} ${esc(lTitle)}</a>
            </div>
            <div class="part-card-badges">
              ${isSaved ? `<span class="tag tag-amber">★ ${isEn ? 'Saved' : 'Đã lưu'}</span>` : ''}
              ${isDone ? `<span class="tag tag-green">✓ ${isEn ? 'Completed' : 'Đã xong'}</span>` : ''}
              ${l.syllabusTag ? `<span class="tag tag-blue">${esc(l.syllabusTag)}</span>` : ''}
              <span class="part-acc-count">${visibleSecs.length} ${isEn ? 'sections' : 'mục'}</span>
              <a class="btn btn-ghost btn-sm" href="#/lesson/${l.id}" data-stop-toggle>${isEn ? 'Open' : 'Vào học'} →</a>
            </div>
          </summary>
          <div class="part-acc-body">
            ${useVerticalDetail ? `
              <div class="v-toc-list">
                ${visibleSecs.map(s => {
                  const si = (l.sections || []).indexOf(s);
                  const subs = s.subsections || [];
                  return `
                    <div class="v-toc-group">
                      <a class="v-toc-main" href="#/lesson/${l.id}?sec=sec-${si}">
                        <span class="v-toc-num">${esc(s.num)}</span>
                        <span class="v-toc-txt">${esc(L(s.title, s.titleEn))}</span>
                        <span class="v-toc-dots"></span>
                        ${s.page ? `<span class="v-toc-pg">${isEn ? 'p.' : 'tr.'} ${s.page}</span>` : ''}
                      </a>
                      ${subs.length ? `
                        <div class="v-toc-subs">
                          ${subs.map((ss, ssi) => `
                            <a class="v-toc-sub" href="#/lesson/${l.id}?sec=sec-${si}-${ssi}">
                              <span class="v-toc-sub-num">${esc(ss.num)}</span>
                              <span class="v-toc-txt">${esc(L(ss.title, ss.titleEn))}</span>
                              <span class="v-toc-dots"></span>
                              ${ss.page ? `<span class="v-toc-pg">${isEn ? 'p.' : 'tr.'} ${ss.page}</span>` : ''}
                            </a>
                          `).join('')}
                        </div>` : ''}
                    </div>`;
                }).join('')}
              </div>` : `
              <div class="sublesson-chips">
                ${visibleSecs.map(s => {
                  const si = (l.sections || []).indexOf(s);
                  return `<a class="sub-chip" href="#/lesson/${l.id}?sec=sec-${si}"><b>${esc(s.num)}</b> ${esc(L(s.title, s.titleEn))}</a>`;
                }).join('')}
              </div>`}
          </div>
        </details>`;
    };

    app.innerHTML = `
      <div class="ml-wrap">
        <div class="home-top-bar">
          <div class="home-top-title">
            <h1>${isEn ? 'Dive into Deep Learning and Machine Learning (CS114)' : 'Học sâu và Học máy (CS114)'}</h1>
            <div class="home-quick-search">
              <span>${isEn ? 'Quick search:' : 'Tra cứu nhanh:'}</span>
              ${['Tensor', 'Linear Algebra', 'Autograd', 'CNN', 'Transformer', 'Sigmoid', 'Gradient Descent'].map(kw =>
                `<a class="qs-chip" href="#/search?q=${encodeURIComponent(kw)}">${kw}</a>`
              ).join('')}
            </div>
          </div>
          <div class="home-top-right">
            <div class="home-prog">
              <div class="home-prog-txt">
                <span>${isEn ? 'Progress' : 'Tiến độ'}</span>
                <span>${doneCount}/${total} (${pct}%)</span>
              </div>
              <div class="home-prog-bar"><div class="home-prog-fill" style="width:${pct}%"></div></div>
            </div>
            <a class="btn btn-primary" href="#/lesson/${nextUnread ? nextUnread.id : 'bai-2b'}">${doneCount > 0 ? (isEn ? 'Continue' : 'Tiếp tục học') : (isEn ? 'Start learning' : 'Bắt đầu học')} →</a>
          </div>
        </div>

        <div class="home-layout">
          <aside class="home-rail" id="homeRail">
            <div class="home-rail-label">${isEn ? 'Chapters' : 'Chương mục'}</div>
            <button type="button" class="rail-btn ${activeFilter === 'all' ? 'active' : ''}" data-filter="all">
              <span>${isEn ? 'All Chapters' : 'Tất cả chương'}</span><span class="rail-cnt">${total}</span>
            </button>
            <div class="rail-divider"></div>
            ${(ML.groups || []).map(grp => {
              const gParts = ML.parts.filter(p => p.group === grp.id);
              const gCnt = gParts.reduce((sum, p) => sum + ML.lessons.filter(l => l.part === p.id).length, 0);
              if (grp.id === 'grp-refs') {
                return `<a class="rail-btn rail-ref-link" href="#/lesson/bai-20-1"><span>${esc(L(grp.title, grp.titleEn))}</span></a>`;
              }
              const isOpen = (activeFilter === grp.id) || gParts.some(p => p.id === activeFilter);
              return `
                <details class="rail-grp-acc" ${isOpen ? 'open' : ''}>
                  <summary class="rail-grp-sum">
                    <span>${renderGrpTitle(grp)}</span>
                    <span class="rail-sum-right"><span class="rail-cnt">${gCnt}</span><span class="rail-chev">›</span></span>
                  </summary>
                  <div class="rail-grp-items">
                    <button type="button" class="rail-btn rail-sub-all ${activeFilter === grp.id ? 'active' : ''}" data-filter="${grp.id}">
                      <span>${isEn ? 'All in group' : 'Tất cả trong nhóm'}</span><span class="rail-cnt">${gCnt}</span>
                    </button>
                    ${gParts.map(p => {
                      const cnt = ML.lessons.filter(l => l.part === p.id).length;
                      return `
                        <button type="button" class="rail-btn ${activeFilter === p.id ? 'active' : ''}" data-filter="${p.id}">
                          <span><b>${esc(L(p.code, p.codeEn))}</b> ${esc(L(p.title, p.titleEn))}</span><span class="rail-cnt">${cnt}</span>
                        </button>`;
                    }).join('')}
                  </div>
                </details>`;
            }).join('')}
          </aside>

          <div>
            <div class="home-list-bar">
              <div class="status-filter-row" id="statusFilterRow">
                <button type="button" class="sf-btn ${statusFilter === 'all' ? 'active' : ''}" data-sf="all">${isEn ? 'All' : 'Tất cả'} (${total})</button>
                <button type="button" class="sf-btn ${statusFilter === 'todo' ? 'active' : ''}" data-sf="todo">${isEn ? 'Unread' : 'Chưa xong'} (${total - doneCount})</button>
                <button type="button" class="sf-btn ${statusFilter === 'done' ? 'active' : ''}" data-sf="done">${isEn ? 'Completed' : 'Đã xong'} (${doneCount})</button>
                <button type="button" class="sf-btn ${statusFilter === 'saved' ? 'active' : ''}" data-sf="saved">★ ${isEn ? 'Saved' : 'Đã lưu'} (${savedCount})</button>
                ${doneCount > 0 ? `<button type="button" class="sf-btn sf-reset" id="btnResetProg">${isEn ? 'Reset' : 'Đặt lại'}</button>` : ''}
              </div>
              <div style="display:flex;gap:6px">
                <button type="button" class="btn btn-ghost btn-sm" id="btnExpandAll">${isEn ? 'Expand all' : 'Mở tất cả'}</button>
                <button type="button" class="btn btn-ghost btn-sm" id="btnCollapseAll">${isEn ? 'Collapse all' : 'Thu gọn tất cả'}</button>
              </div>
            </div>
            ${groups.map(({ part, list }) => {
              const isFew = (activeFilter !== 'all') || (list.length <= 2);
              return `
                <section class="group-block">
                  <div class="group-head">
                    <span class="group-code">${esc(L(part.code, part.codeEn))}</span>
                    <h2>${esc(L(part.title, part.titleEn))}</h2>
                  </div>
                  <div class="part-list">
                    ${list.map(l => renderPartCard(l, isFew)).join('')}
                  </div>
                </section>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('homeRail').addEventListener('click', e => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      activeFilter = btn.dataset.filter;
      renderHome();
    });
    document.getElementById('btnExpandAll').addEventListener('click', () => {
      app.querySelectorAll('.part-acc').forEach(d => { d.open = true; });
    });
    document.getElementById('btnCollapseAll').addEventListener('click', () => {
      app.querySelectorAll('.part-acc').forEach(d => { d.open = false; });
    });
    app.querySelectorAll('[data-stop-toggle]').forEach(a => {
      a.addEventListener('click', e => e.stopPropagation());
    });
    app.querySelectorAll('[data-toggle-done]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        toggleDone(btn.dataset.toggleDone);
        renderHome();
      });
    });
    document.getElementById('statusFilterRow')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-sf]');
      if (!btn) return;
      statusFilter = btn.dataset.sf;
      renderHome();
    });
    document.getElementById('btnResetProg')?.addEventListener('click', () => {
      const ok = window.confirm(isEn ? 'Reset all learning progress?' : 'Bạn muốn đặt lại toàn bộ tiến độ học tập về 0?');
      if (ok) { resetProgress(); statusFilter = 'all'; renderHome(); }
    });
  }

  /* Ghi nhớ các nhóm mục lục người dùng tự mở trong phiên (mặc định TẤT CẢ thu gọn giống d2l.ai) */
  const userOpenedGroups = new Set();

  /* Nạp nội dung đầy đủ từ data/d2l-full/<id>.js khi người dùng mở bài học */
  window.MLFullCache = window.MLFullCache || {};
  function getActiveSections(lesson) {
    if (!lesson) return [];
    const isEn = getLang() === 'en';
    if (lesson._fullMerged) {
      if (isEn && lesson._sectionsEn && lesson._sectionsEn.length) return lesson._sectionsEn;
      if (!isEn && lesson._sectionsVi && lesson._sectionsVi.length) return lesson._sectionsVi;
      if (!isEn && lesson._sectionsEn && lesson._sectionsEn.length) {
        // Với các chương tiếng Anh trên d2l.ai (Language/Image Models, Attic): giữ phần tóm tắt VI + toàn bộ bài đầy đủ
        const viIntro = lesson._origSections || [];
        return [...viIntro, ...lesson._sectionsEn];
      }
    }
    return lesson.sections || [];
  }

  function ensureFullLessonLoaded(lesson, cb) {
    if (!lesson || lesson._fullMerged) { cb(); return; }
    const manifest = window.MLFullManifest || {};
    const file = manifest[lesson.id];
    if (!file) { cb(); return; }
    const applyCached = () => {
      const payload = window.MLFullCache[lesson.id];
      if (payload && !lesson._fullMerged) {
        lesson._origSections = lesson.sections || [];
        lesson._sectionsVi = Array.isArray(payload.sectionsVi) && payload.sectionsVi.length ? payload.sectionsVi : null;
        lesson._sectionsEn = Array.isArray(payload.sectionsEn) && payload.sectionsEn.length ? payload.sectionsEn : null;
        lesson._fullMerged = true;
      }
      cb();
    };
    if (window.MLFullCache[lesson.id]) { applyCached(); return; }
    const sc = document.createElement('script');
    sc.src = `${file}?v=20261213c`;
    sc.async = true;
    sc.onload = applyCached;
    sc.onerror = () => { lesson._fullMerged = true; cb(); };
    document.head.appendChild(sc);
  }

  /* ===================== 2. CHI TIẾT PHẦN / BÀI HỌC (BỐ CỤC CHUẨN D2L.AI, KHÔNG COMMENT) ===================== */
  function renderLesson(id, targetSec) {
    if (scrollSpyCleanup) { scrollSpyCleanup(); scrollSpyCleanup = null; }
    const isEn = getLang() === 'en';
    const lesson = lessonById[id] || ML.lessons[0];
    if (window.MLFullManifest && window.MLFullManifest[lesson.id] && !lesson._fullMerged) {
      ensureFullLessonLoaded(lesson, () => renderLesson(lesson.id, targetSec));
      return;
    }
    const partObj = partById[lesson.part] || { code: '1', title: 'Machine Learning', titleEn: 'Machine Learning', group: 'grp-basics' };
    const grpObj = (ML.groups || []).find(g => g.id === partObj.group) || { title: 'Cơ bản', titleEn: 'Basics' };
    const idx = ML.lessons.findIndex(l => l.id === lesson.id);
    const prev = idx > 0 ? ML.lessons[idx - 1] : null;
    const next = idx < ML.lessons.length - 1 ? ML.lessons[idx + 1] : null;
    // Tự động đánh dấu ✓ khi mở các trang đọc: hướng dẫn, tài liệu, ký hiệu, tài liệu tham khảo
    if (READING_AUTO_IDS.has(lesson.id)) {
      markDone(lesson.id);
    }
    const done = getDoneSet();
    const isDone = done.has(lesson.id);
    const progNow = getProgressStats();
    const isSaved = window.MLStore ? window.MLStore.getBookmarks().has(lesson.id) : false;
    const hasNote = Boolean(window.MLStore && window.MLStore.getNote(lesson.id).trim());
    const embeddedLensaSlug = window.LensaCatalog ? window.LensaCatalog.LESSON_TO_LENSA[lesson.id] : '';
    const embeddedVizId = window.MLVizV2 ? window.MLVizV2.LESSON_TO_VIZ[lesson.id] : '';
    let activeFw = getActiveFw();

    let cellCounter = 0;
    let eqSeq = 0;
    const chapPrefix = String(lesson.num || '').replace(/[^\d.]/g, '') || String(Math.floor(lesson.chapter || 1));
    const normEqCmp = s => String(s || '').trim().replace(/^\$\$|\$\$$/g, '').replace(/^\$|\$$/g, '').replace(/\s+/g, '').replace(/[.,;]+$/, '');
    const renderBlocks = blocks => (blocks || []).map((b, bi, arr) => {
      if (b.type === 'p') {
        const rawTxt = L(b.text, b.textEn) || '';
        const nxt = arr[bi + 1];
        if (nxt && nxt.type === 'math' && normEqCmp(rawTxt) && normEqCmp(rawTxt) === normEqCmp(nxt.tex)) return '';
        return `<p class="ml-p">${renderRichText(rawTxt)}</p>`;
      }
      if (b.type === 'ul') return `<ul class="ml-ul">${(L(b.items, b.itemsEn) || []).map(x => `<li>${renderRichText(x)}</li>`).join('')}</ul>`;
      if (b.type === 'ol') return `<ol class="ml-ul ml-ol">${(L(b.items, b.itemsEn) || []).map(x => `<li>${renderRichText(x)}</li>`).join('')}</ol>`;
      if (b.type === 'math') {
        eqSeq++;
        const eqNum = b.eqNum || `${chapPrefix}.${eqSeq}`;
        const eqId = b.eqId || `eq-${eqNum.replace(/\./g, '-')}`;
        return renderMathBlock(b.tex, L(b.label, b.labelEn), { eqId, eqNum });
      }
      if (b.type === 'code') {
        cellCounter++;
        return window.MLJupyter.renderCellHtml(b.code, cellCounter, { framework: b.framework || '', output: b.output || '', readonly: Boolean(b.readonly) });
      }
      if (b.type === 'tabset') {
        const tabs = b.tabs || [];
        return `
          <div class="d2l-tabset" data-fw-group>
            <div class="d2l-tab-bar" role="tablist">
              ${tabs.map((t, ti) => {
                const isAct = t.framework.toLowerCase() === activeFw.toLowerCase() || (!tabs.some(x => x.framework.toLowerCase() === activeFw.toLowerCase()) && ti === 0);
                return `<button type="button" class="d2l-tab-btn ${isAct ? 'active' : ''}" data-fw-pick="${esc(t.framework)}">${esc(t.framework)}</button>`;
              }).join('')}
            </div>
            <div class="d2l-tab-panels">
              ${tabs.map((t, ti) => {
                const isAct = t.framework.toLowerCase() === activeFw.toLowerCase() || (!tabs.some(x => x.framework.toLowerCase() === activeFw.toLowerCase()) && ti === 0);
                let innerHtml = '';
                if (Array.isArray(t.blocks)) {
                  innerHtml = renderBlocks(t.blocks);
                } else {
                  cellCounter++;
                  innerHtml = window.MLJupyter.renderCellHtml(t.code, cellCounter, { framework: t.framework, output: t.output || '' });
                }
                return `<div class="d2l-tab-pane ${isAct ? 'active' : ''}" data-fw-pane="${esc(t.framework)}">${innerHtml}</div>`;
              }).join('')}
            </div>
          </div>`;
      }
      if (b.type === 'svg') {
        const svgHtml = window.MLD2L ? window.MLD2L.getSvg(b.id) : '';
        if (!svgHtml) return '';
        const idAttr = b.figId ? ` id="${esc(b.figId)}"` : '';
        const cap = L(b.caption, b.captionEn);
        return `
          <figure class="d2l-fig-clean"${idAttr}>
            ${svgHtml}
            ${cap ? `<figcaption>${renderRichText(cap)}</figcaption>` : ''}
          </figure>`;
      }
      if (b.type === 'sim' || b.type === 'calc') return '';
      if (b.type === 'callout') {
        const kind = b.kind || 'tip';
        const ic = kind === 'warn' ? '⚠' : (kind === 'summary' ? '✓' : '💡');
        return `
          <div class="d2l-callout is-${esc(kind)}">
            <div class="d2l-callout-title"><span>${ic}</span> ${esc(L(b.title, b.titleEn) || (isEn ? 'Note' : 'Ghi chú'))}</div>
            <p>${renderRichText(L(b.text, b.textEn))}</p>
          </div>`;
      }
      if (b.type === 'exercises') {
        return `
          <ol class="d2l-exercises">
            ${(b.items || []).map(it => `
              <li>
                ${it.tag ? `<span class="d2l-ex-tag is-${esc(it.tag)}">[${esc(it.tag)}]</span>` : ''}
                <span>${renderRichText(L(it.text, it.textEn))}</span>
              </li>`).join('')}
          </ol>`;
      }
      if (b.type === 'table') {
        const headers = b.headers || [];
        const rows = b.rows || [];
        return `
          <div class="ml-table-wrap">
            <table class="ml-table ml-book-table">
              ${headers.length ? `<thead><tr>${headers.map(h => `<th>${renderRichText(h)}</th>`).join('')}</tr></thead>` : ''}
              <tbody>
                ${rows.map(r => `<tr>${r.map(c => `<td>${renderRichText(c)}</td>`).join('')}</tr>`).join('')}
              </tbody>
            </table>
          </div>`;
      }
      if (b.type === 'img') {
        const idAttr = b.figId ? ` id="${esc(b.figId)}"` : '';
        const cap = L(b.caption, b.captionEn) || '';
        return `
          <figure class="ml-fig"${idAttr}>
            <img src="${esc(b.src)}" alt="${esc(cap || lesson.title)}" loading="lazy" data-zoom-src="${esc(b.src)}" data-zoom-cap="${esc(cap)}">
            ${cap ? `<figcaption>${renderRichText(cap)}</figcaption>` : ''}
          </figure>`;
      }
      if (b.type === 'viz') return `<div data-viz="${esc(b.id)}"></div>`;
      return '';
    }).join('');

    /* Cây mục lục bên trái 3 tầng Y HỆT Ảnh 1 (Lời nói đầu > | Cơ bản v -> 1 Kiến thức cơ sở -> 1.1 Thao tác dữ liệu | Nâng cao >) */
    const sidebarHtml = `
      <aside class="lesson-sidebar d2l-sidebar">
        <div class="d2l-side-brand">
          <a href="#/" class="d2l-side-logo-link">
            <span class="d2l-book-ic">ML</span>
            <span><strong>ML STUDY</strong><small>Machine Learning · CS114</small></span>
          </a>
          <button type="button" class="toc-icon-btn" id="btnHideToc" title="${isEn ? 'Hide sidebar' : 'Ẩn mục lục'}" aria-label="Hide sidebar">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="11 17 6 12 11 7"></polyline><polyline points="18 17 13 12 18 7"></polyline></svg>
          </button>
        </div>
        <div class="d2l-side-tree" id="d2lSideTree">
          ${(ML.groups || []).map(grp => {
            if (grp.id === 'grp-refs') {
              return `<a class="d2l-grp-direct ${lesson.id === 'bai-20-1' ? 'active' : ''}" href="#/lesson/bai-20-1">${esc(L(grp.title, grp.titleEn))}</a>`;
            }
            const gParts = ML.parts.filter(p => p.group === grp.id);
            const openAttr = userOpenedGroups.has(grp.id) ? 'open' : '';
            return `
              <details class="d2l-grp" data-grp-id="${esc(grp.id)}" ${openAttr}>
                <summary class="d2l-grp-sum"><span>${renderGrpTitle(grp)}</span></summary>
                <div class="d2l-grp-body">
                  ${gParts.map(p => {
                    const items = ML.lessons.filter(l => l.part === p.id);
                    if (!items.length) return '';
                    return `
                      <div class="d2l-chap-block">
                        <div class="d2l-chap-head"><span class="d2l-chap-num">${esc(L(p.code, p.codeEn))}</span> ${esc(L(p.title, p.titleEn))}</div>
                        <div class="d2l-chap-list">
                          ${items.map(l => `
                            <div class="d2l-sec-row ${l.id === lesson.id ? 'active' : ''}">
                              <button type="button" class="side-tick-btn" data-side-tick="${esc(l.id)}" title="${done.has(l.id) ? (isEn ? 'Completed (click to toggle)' : 'Đã hoàn thành (bấm để bỏ chọn)') : (isEn ? 'Mark completed' : 'Đánh dấu hoàn thành')}">${renderTickSvg(done.has(l.id))}</button>
                              <a class="side-link d2l-sec-link ${l.id === lesson.id ? 'active' : ''}" href="#/lesson/${l.id}" data-side-lid="${esc(l.id)}">
                                <span class="d2l-sec-num">${esc(l.num)}</span>
                                <span class="d2l-sec-txt">${esc(L(l.title, l.titleEn))}</span>
                              </a>
                            </div>
                          `).join('')}
                        </div>
                      </div>`;
                  }).join('')}
                </div>
              </details>`;
          }).join('')}
        </div>
      </aside>
    `;

    const activeSecs = getActiveSections(lesson);

    const rightTocHtml = `
      <aside class="lesson-toc-right d2l-margin-sidebar">
        <div class="d2l-toc-wrap" id="d2lTocWrap">
          <button type="button" class="d2l-toc-drop-btn" id="btnTocDrop" aria-expanded="false">
            <span>${isEn ? 'Table of contents' : 'Mục lục'}</span>
            <span class="d2l-toc-caret">▾</span>
          </button>
          <div class="d2l-margin-body" id="d2lMarginBody">
            <div class="toc-r-head-bar">
              <div class="toc-r-title">${isEn ? 'Table of contents' : 'Mục lục'}</div>
              <button type="button" class="toc-icon-btn" id="btnHideRightToc" title="${isEn ? 'Hide outline' : 'Ẩn thanh công cụ phải'}" aria-label="Hide outline">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="13 17 18 12 13 7"></polyline><polyline points="6 17 11 12 6 7"></polyline></svg>
              </button>
            </div>
            <nav class="d2l-toc-nav" id="d2lTocNav">
              ${activeSecs.map((s, si) => {
                const mainLink = s.num.endsWith('.0') ? '' : `<a class="toc-r-link" href="javascript:void(0)" data-scroll="sec-${si}">${esc(s.num)} ${renderTitleText(L(s.title, s.titleEn))}</a>`;
                const subLinks = (s.subsections || []).map((ss, ssi) =>
                  `<a class="toc-r-link sub" href="javascript:void(0)" data-scroll="sec-${si}-${ssi}">${esc(ss.num)} ${renderTitleText(L(ss.title, ss.titleEn))}</a>`
                ).join('');
                return mainLink + subLinks;
              }).join('')}
            </nav>

            <!-- Lưu bài và Ghi chú -->
            <div class="d2l-notebook-launcher">
              <div class="d2l-study-tools" style="margin-top:0">
                <button type="button" class="d2l-study-btn ${isSaved ? 'is-active' : ''}" id="btnBookmarkLesson">
                  ${isSaved ? (isEn ? '★ Saved' : '★ Đã lưu') : (isEn ? '☆ Save' : '☆ Lưu bài')}
                </button>
                <button type="button" class="d2l-study-btn ${hasNote ? 'is-active' : ''}" id="btnOpenNotes">
                  📝 ${isEn ? 'Notes' : 'Ghi chú'}${hasNote ? ' •' : ''}
                </button>
              </div>
            </div>

            <!-- Slides · Framework (đồng bộ PyTorch / TensorFlow / JAX / MXNet) -->
            <div class="d2l-toc-slides d2l-notebook-launcher">
              <div class="d2l-notebook-label">Slides · <span id="lblSlideFw" data-fw-lbl>${esc(activeFw)}</span></div>
              <div class="d2l-notebook-actions">
                <button type="button" class="d2l-notebook-action" id="btnSlideHtml" title="${isEn ? 'Open HTML slides' : 'Mở trình chiếu HTML Slides'}">HTML</button>
                <button type="button" class="d2l-notebook-action" id="btnSlidePdf" title="${isEn ? 'Open PDF slides (Beamer)' : 'Mở bản trình chiếu PDF Beamer'}">PDF</button>
                <button type="button" class="d2l-notebook-action" id="btnSlidePptx" title="${isEn ? 'Download PowerPoint (.pptx)' : 'Tải file PowerPoint (.pptx)'}">PowerPoint</button>
                <button type="button" class="d2l-notebook-action" id="btnSlideTex" title="${isEn ? 'Download Beamer LaTeX' : 'Tải mã nguồn Beamer LaTeX'}">LaTeX</button>
              </div>
            </div>

            <!-- Run notebook · Framework (đồng bộ PyTorch / TensorFlow / JAX / MXNet) -->
            <div class="d2l-notebook-launcher d2l-notebook-sidebar">
              <div class="d2l-notebook-label">Run notebook · <span id="lblNbFw" data-fw-lbl>${esc(activeFw)}</span></div>
              <div class="d2l-notebook-actions d2l-nb-grid">
                <a class="d2l-notebook-action" id="btnOpenColab" href="#" target="_blank" rel="noopener noreferrer" title="${isEn ? 'Open pre-built notebook in Google Colab' : 'Mở trực tiếp notebook có sẵn trên Google Colab'}">Colab</a>
                <a class="d2l-notebook-action" id="btnOpenKaggle" href="#" target="_blank" rel="noopener noreferrer" title="${isEn ? 'Open pre-built notebook in Kaggle' : 'Mở trực tiếp notebook có sẵn trên Kaggle'}">Kaggle</a>
                <button type="button" class="d2l-notebook-action d2l-nb-full" id="btnDownloadNb" title="${isEn ? 'Download Jupyter Notebook (.ipynb)' : 'Tải Jupyter Notebook (.ipynb)'}">Download</button>
              </div>
            </div>
          </div>
        </div>
      </aside>
    `;

    const sectionsHtml = activeSecs.map((s, si) => {
      const isIntro = s.num.endsWith('.0');
      return `
        <section class="sec-block" id="sec-${si}">
          ${isIntro ? '' : `<h2><span class="sec-num">${esc(s.num)}</span><span>${renderTitleText(L(s.title, s.titleEn))}</span></h2>`}
          ${renderBlocks(s.blocks)}
          ${(s.subsections || []).map((ss, ssi) => `
            <div class="subsec-block" id="sec-${si}-${ssi}">
              <h3><span class="sec-num">${esc(ss.num)}</span><span>${renderTitleText(L(ss.title, ss.titleEn))}</span></h3>
              ${renderBlocks(ss.blocks)}
            </div>
          `).join('')}
        </section>`;
    }).join('');

    const tocHidden = isTocHidden();
    const rtocHidden = isRightTocHidden();
    const embeddedVizHtml = embeddedLensaSlug ? `
      <section class="v2-embed-sec">
        <div data-lensa-embed="${esc(embeddedLensaSlug)}"></div>
      </section>` : (embeddedVizId ? `
      <section class="v2-embed-sec">
        <div data-viz-v2="${esc(embeddedVizId)}"></div>
      </section>` : '');
    const partCodeLbl = L(partObj.code, partObj.codeEn);
    const grpNameLbl = L(grpObj.title, grpObj.titleEn);
    const partTrail = partCodeLbl === grpNameLbl
      ? esc(L(partObj.title, partObj.titleEn))
      : `${esc(partCodeLbl)} ${esc(L(partObj.title, partObj.titleEn))}`;

    app.innerHTML = `
      <div class="lesson-shell d2l-shell ${tocHidden ? 'toc-hidden' : ''} ${rtocHidden ? 'rtoc-hidden' : ''}" id="lessonShell">
        <div class="mob-drawer-backdrop" id="mobDrawerBackdrop"></div>
        <div class="toc-reopen-col">
          <button type="button" class="toc-reopen-btn" id="btnShowToc" title="${isEn ? 'Show sidebar' : 'Hiện mục lục'}" aria-label="Show sidebar">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          </button>
        </div>
        ${sidebarHtml}
        <article class="lesson-article d2l-article">
          <div class="mob-toc-bar">
            <button type="button" class="mob-toc-btn" id="btnMobToc">☰ ${isEn ? 'Chapters' : 'Mục lục'}</button>
            <button type="button" class="mob-toc-btn" id="btnMobRtoc">≡ ${isEn ? 'On this page' : 'Trong bài và Công cụ'}</button>
          </div>
          <header class="lesson-head d2l-head">
            <div class="d2l-head-top-row">
              <div class="d2l-breadcrumb" style="margin:0">
                <a href="#/lessons?group=${encodeURIComponent(grpObj.id || '')}">${renderGrpTitle(grpObj)}</a>
                <span>›</span>
                <span>${partTrail}</span>
              </div>
              <div class="ml-learned-pill" title="${isEn ? 'Completed lessons' : 'Số bài đã hoàn thành'}">
                <span class="ml-lp-lbl">${isEn ? 'Completed' : 'Mục đã học'}</span>
                <span class="ml-lp-track"><span class="ml-lp-fill" id="overallProgFill" style="width:${progNow.pct}%"></span></span>
                <strong class="ml-lp-cnt" id="overallProgLbl">${progNow.doneCount}/${progNow.total}</strong>
              </div>
            </div>
            <h1 class="lesson-part-name">${esc(lesson.num)} ${esc(noAmp(L(lesson.title, lesson.titleEn)))}</h1>
          </header>

          ${embeddedVizHtml}

          ${sectionsHtml}

          <nav class="lesson-foot d2l-page-nav" aria-label="Lesson navigation">
            <div class="d2l-nav-left">
              ${prev ? `<a class="d2l-nav-link" href="#/lesson/${prev.id}"><small>← ${isEn ? 'Previous' : 'Bài trước'}</small><strong>${esc(prev.num)} ${esc(L(prev.title, prev.titleEn))}</strong></a>` : '<span></span>'}
            </div>
            <div class="d2l-nav-right">
              ${next ? `<a class="d2l-nav-link is-next" href="#/lesson/${next.id}"><small>${isEn ? 'Next' : 'Bài tiếp theo'} →</small><strong>${esc(next.num)} ${esc(L(next.title, next.titleEn))}</strong></a>` : '<span></span>'}
            </div>
          </nav>
        </article>
        ${rightTocHtml}
        <div class="rtoc-reopen-col">
          <button type="button" class="toc-reopen-btn" id="btnShowRightToc" title="${isEn ? 'Show outline' : 'Hiện mục lục bài này'}" aria-label="Show outline">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
          </button>
        </div>
      </div>
    `;

    window.MLJupyter.mountNotebook(app);
    window.MLVisualizers.mountAll(app);
    if (window.LensaUI) {
      app.querySelectorAll('[data-lensa-embed]').forEach(el => window.LensaUI.mountEmbedded(el, el.dataset.lensaEmbed));
    }
    if (window.MLVizV2) window.MLVizV2.mountAll(app);

    // Đồng bộ chuyển đổi 4 Framework (PyTorch | TensorFlow | JAX | MXNet) toàn bài và đồng bộ Slides / Run notebook 100% nội bộ (không redirect sang d2l.ai)
    const exp = window.MLExporters;
    const syncFrameworkLabels = fw => {
      const slLbl = document.getElementById('lblSlideFw');
      const nbLbl = document.getElementById('lblNbFw');
      if (slLbl) slLbl.textContent = fw;
      if (nbLbl) nbLbl.textContent = fw;
      if (exp && exp.getNotebookUrls) {
        const urls = exp.getNotebookUrls(lesson, fw, getLang());
        const colabA = document.getElementById('btnOpenColab');
        const kaggleA = document.getElementById('btnOpenKaggle');
        if (colabA) colabA.href = urls.colab;
        if (kaggleA) kaggleA.href = urls.kaggle;
      }
    };
    syncFrameworkLabels(activeFw);

    app.querySelectorAll('[data-fw-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const fw = btn.dataset.fwPick;
        activeFw = fw;
        setActiveFw(fw);
        app.querySelectorAll('[data-fw-group]').forEach(grp => {
          const hasFw = grp.querySelector(`[data-fw-pick="${fw}"]`);
          if (!hasFw) return;
          grp.querySelectorAll('[data-fw-pick]').forEach(b => b.classList.toggle('active', b.dataset.fwPick === fw));
          grp.querySelectorAll('[data-fw-pane]').forEach(p => p.classList.toggle('active', p.dataset.fwPane === fw));
        });
        syncFrameworkLabels(fw);
      });
    });

    // Slides và Notebook handlers: hiển thị và xuất 100% trực tiếp trong trang web theo Framework đang chọn (PyTorch / TensorFlow / JAX / MXNet) và ngôn ngữ (VI / EN)
    document.getElementById('btnSlideHtml')?.addEventListener('click', () => {
      if (exp) exp.openHtmlSlides(lesson, activeFw, getLang());
    });
    document.getElementById('btnSlidePdf')?.addEventListener('click', () => {
      if (exp) exp.openBeamerPdf(lesson, activeFw, getLang());
    });
    document.getElementById('btnSlidePptx')?.addEventListener('click', () => {
      if (exp) exp.downloadPptx(lesson, activeFw, getLang());
    });
    document.getElementById('btnSlideTex')?.addEventListener('click', () => {
      if (exp) exp.downloadLatex(lesson, activeFw, getLang());
    });
    document.getElementById('btnDownloadNb')?.addEventListener('click', () => {
      if (exp) exp.downloadNotebook(lesson, activeFw, getLang());
    });

    const shell = document.getElementById('lessonShell');
    document.getElementById('d2lSideTree')?.querySelectorAll('details.d2l-grp').forEach(det => {
      det.addEventListener('toggle', () => {
        const gid = det.dataset.grpId;
        if (!gid) return;
        if (det.open) userOpenedGroups.add(gid); else userOpenedGroups.delete(gid);
      });
    });
    document.getElementById('btnHideToc').addEventListener('click', () => { shell.classList.add('toc-hidden'); shell.classList.remove('mob-toc-open'); setTocHidden(true); });
    document.getElementById('btnShowToc').addEventListener('click', () => { shell.classList.remove('toc-hidden'); setTocHidden(false); });
    document.getElementById('btnHideRightToc').addEventListener('click', () => { shell.classList.add('rtoc-hidden'); shell.classList.remove('mob-rtoc-open'); setRightTocHidden(true); });
    document.getElementById('btnShowRightToc').addEventListener('click', () => { shell.classList.remove('rtoc-hidden'); setRightTocHidden(false); });

    const closeMobDrawers = () => { shell.classList.remove('mob-toc-open', 'mob-rtoc-open'); };
    document.getElementById('btnMobToc')?.addEventListener('click', () => {
      shell.classList.remove('mob-rtoc-open');
      shell.classList.toggle('mob-toc-open');
    });
    document.getElementById('btnMobRtoc')?.addEventListener('click', () => {
      shell.classList.remove('mob-toc-open');
      shell.classList.toggle('mob-rtoc-open');
    });
    document.getElementById('mobDrawerBackdrop')?.addEventListener('click', closeMobDrawers);

    // Bookmark và Ghi chú cá nhân
    document.getElementById('btnBookmarkLesson')?.addEventListener('click', ev => {
      if (!window.MLStore) return;
      const saved = window.MLStore.toggleBookmark(lesson.id);
      const b = ev.currentTarget;
      b.classList.toggle('is-active', saved);
      b.textContent = saved ? (isEn ? '★ Saved' : '★ Đã lưu') : (isEn ? '☆ Save' : '☆ Lưu bài');
    });
    document.getElementById('btnOpenNotes')?.addEventListener('click', () => {
      closeMobDrawers();
      openNotesDrawer(lesson);
    });

    // Đồng bộ trạng thái Hoàn thành: chỉ hiện dấu tick tròn xanh ở mục lục bên trái + thanh Mục đã học
    let manuallyUnmarkedThisVisit = false;
    const syncDoneUI = (completed, targetId = lesson.id) => {
      const stats = getProgressStats();
      const lbl = document.getElementById('overallProgLbl');
      const fill = document.getElementById('overallProgFill');
      if (lbl) lbl.textContent = `${stats.doneCount}/${stats.total}`;
      if (fill) fill.style.width = `${stats.pct}%`;
      const sideBtn = app.querySelector(`[data-side-tick="${targetId}"]`);
      if (sideBtn) sideBtn.innerHTML = renderTickSvg(completed);
    };

    app.querySelectorAll('[data-side-tick]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const tid = btn.dataset.sideTick;
        const nowDone = toggleDone(tid);
        if (tid === lesson.id) manuallyUnmarkedThisVisit = !nowDone;
        syncDoneUI(nowDone, tid);
      });
    });

    // Scroll-spy + Lăn xuống (hoặc dừng sau khi lăn xuống) ẩn toàn bộ cột phải (chỉ còn Table of contents ▾);
    // lăn lên (hoặc dừng sau khi lăn lên) hiện lại đầy đủ + Tự động đánh dấu hoàn thành khi lăn đến cuối trang (lăn lên không đảo ngược)
    const tocLinks = [...app.querySelectorAll('#d2lTocNav [data-scroll]')];
    const targets = tocLinks.map(a => ({ a, el: document.getElementById(a.dataset.scroll) })).filter(x => x.el);
    const articleEl = app.querySelector('.d2l-article');
    const tocWrap = document.getElementById('d2lTocWrap');
    const btnTocDrop = document.getElementById('btnTocDrop');
    let tocManualOpen = false;
    let hasUserScrolled = false;
    let lastScrollY = window.scrollY;
    let scrollDirAcc = 0;
    let lastSaveTs = 0;

    btnTocDrop?.addEventListener('click', () => {
      tocManualOpen = !tocManualOpen;
      tocWrap?.classList.toggle('is-open', tocManualOpen);
      btnTocDrop.setAttribute('aria-expanded', tocManualOpen ? 'true' : 'false');
    });

    const onScroll = () => {
      const curY = Math.max(0, window.scrollY || 0);
      const dy = curY - lastScrollY;
      lastScrollY = curY;
      if (curY > 24) hasUserScrolled = true;

      if (tocWrap) {
        if (curY <= 24) {
          scrollDirAcc = 0;
          tocWrap.classList.remove('is-scrolled', 'is-open');
          tocManualOpen = false;
          btnTocDrop?.setAttribute('aria-expanded', 'false');
        } else if (dy !== 0) {
          if ((dy > 0 && scrollDirAcc < 0) || (dy < 0 && scrollDirAcc > 0)) scrollDirAcc = 0;
          scrollDirAcc += dy;
          if (scrollDirAcc >= 10 && curY > 40) {
            scrollDirAcc = 0;
            if (!tocWrap.classList.contains('is-scrolled')) {
              tocWrap.classList.add('is-scrolled');
              tocManualOpen = false;
              tocWrap.classList.remove('is-open');
              btnTocDrop?.setAttribute('aria-expanded', 'false');
            }
          } else if (scrollDirAcc <= -10) {
            scrollDirAcc = 0;
            if (tocWrap.classList.contains('is-scrolled')) {
              tocWrap.classList.remove('is-scrolled', 'is-open');
              tocManualOpen = false;
              btnTocDrop?.setAttribute('aria-expanded', 'false');
            }
          }
        }
      }
      if (targets.length) {
        let cur = targets[0];
        for (const t of targets) {
          if (t.el.getBoundingClientRect().top <= 115) cur = t;
        }
        tocLinks.forEach(a => a.classList.toggle('active', cur && a === cur.a));
      }
      if (articleEl) {
        const r = articleEl.getBoundingClientRect();
        const scrollable = Math.max(1, r.height - window.innerHeight * 0.65);
        const passed = Math.max(0, -r.top + window.innerHeight * 0.35);
        const readPct = Math.min(100, Math.max(0, Math.round((passed / scrollable) * 100)));
        const now = Date.now();
        if (window.MLStore && now - lastSaveTs > 700) {
          lastSaveTs = now;
          window.MLStore.saveLastRead(lesson.id, curY, readPct);
        }

        const reachedBottom = (r.bottom <= window.innerHeight + 60) ||
          (curY + window.innerHeight >= document.documentElement.scrollHeight - 40);
        if (hasUserScrolled && reachedBottom && !manuallyUnmarkedThisVisit && !getDoneSet().has(lesson.id)) {
          if (markDone(lesson.id)) {
            syncDoneUI(true);
          }
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    scrollSpyCleanup = () => window.removeEventListener('scroll', onScroll);

    // Chỉ giữ link nhảy hình/phương trình cho các mục có mặt trong bài học hiện tại
    app.querySelectorAll('[data-fig-jump]').forEach(a => {
      if (!document.getElementById(a.dataset.figJump)) a.replaceWith(document.createTextNode(a.textContent));
    });
    app.querySelectorAll('[data-eq-jump]').forEach(a => {
      if (!document.getElementById(a.dataset.eqJump)) a.replaceWith(document.createTextNode(a.textContent));
    });

    app.querySelectorAll('[data-scroll]').forEach(a => {
      a.addEventListener('click', () => {
        const el = document.getElementById(a.dataset.scroll);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    if (targetSec) {
      setTimeout(() => {
        const el = document.getElementById(targetSec);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }

  /* ===================== 3. TRANG ĐỀ CƯƠNG (TỰ ĐỘNG TICK KHI MỞ TRANG) ===================== */
  function renderSyllabus() {
    const sy = ML.syllabus;
    const isEn = getLang() === 'en';
    markDone('syllabus-cs114');
    const progNow = getProgressStats();

    app.innerHTML = `
      <div class="ml-wrap">
        <div class="home-top-bar" style="margin-bottom:18px">
          <div class="home-top-title">
            <h1 style="margin:0 0 2px">Đề Cương · ${esc(sy.code)} ${esc(sy.name)}</h1>
            <span>${esc(sy.school)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
            <div class="ml-learned-pill">
              <span class="ml-lp-lbl">${isEn ? 'Completed' : 'Mục đã học'}</span>
              <span class="ml-lp-track"><span class="ml-lp-fill" style="width:${progNow.pct}%"></span></span>
              <strong class="ml-lp-cnt">${progNow.doneCount}/${progNow.total}</strong>
            </div>
            <a class="btn btn-ghost btn-sm" href="#/">← Về trang chủ</a>
          </div>
        </div>

        <div class="ml-panel ml-project-panel">
          <div class="ml-proj-head">
            <div>
              <span class="v2-eyebrow">ĐỒ ÁN MÔN TRÍ TUỆ NHÂN TẠO · CS106.G11.CN2.TTNT</span>
              <h2 style="margin:4px 0 2px">Hệ thống học tập môn Máy Học (Machine Learning)</h2>
              <p class="ml-proj-sub">Thực hiện: <strong>Nhóm 05</strong> · Giảng viên hướng dẫn: <strong>PGS.TS. Nguyễn Đình Hiển</strong></p>
            </div>
          </div>
          <div class="ml-table-wrap">
            <table class="ml-table">
              <thead>
                <tr>
                  <th style="width:60px">STT</th>
                  <th>Họ và tên</th>
                  <th style="width:130px">MSSV</th>
                  <th style="width:190px">Lớp</th>
                  <th style="width:220px">Vai trò</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>1</td><td><strong>Đồng Phú Vinh</strong></td><td><code>26210109</code></td><td>CS106.G11.CN2.TTNT</td><td>Nhóm trưởng</td></tr>
                <tr><td>2</td><td><strong>Lê Hoàng Lâm</strong></td><td><code>26210042</code></td><td>CS106.G11.CN2.TTNT</td><td>Thành viên</td></tr>
                <tr><td>3</td><td><strong>Nguyễn Thanh Toàn</strong></td><td><code>26210091</code></td><td>CS106.G11.CN2.TTNT</td><td>Thành viên</td></tr>
                <tr><td>4</td><td><strong>Nguyễn Đình Nhật</strong></td><td><code>26210056</code></td><td>CS106.G11.CN2.TTNT</td><td>Thành viên</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="acc-grid">
          <details class="ml-acc">
            <summary>Mục tiêu môn học (Learning Objectives)</summary>
            <div class="ml-acc-body"><ul>${sy.objectives.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>
          </details>
          <details class="ml-acc">
            <summary>Kết quả đầu ra (Learning Outcomes)</summary>
            <div class="ml-acc-body"><ul>${sy.outcomes.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>
          </details>
          <details class="ml-acc">
            <summary>Hình thức đánh giá</summary>
            <div class="ml-acc-body"><ul>${sy.assessment.map(a => `<li><strong>${esc(a.label)}:</strong> ${esc(a.desc)}</li>`).join('')}</ul></div>
          </details>
          <details class="ml-acc">
            <summary>Yêu cầu thực hành</summary>
            <div class="ml-acc-body"><ul>${sy.practiceReqs.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
          </details>
          <details class="ml-acc">
            <summary>Tài liệu tham khảo</summary>
            <div class="ml-acc-body"><ul>${sy.references.map(r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a></li>`).join('')}</ul></div>
          </details>
          <details class="ml-acc">
            <summary>Khóa học trực tuyến (MOOC Coursera)</summary>
            <div class="ml-acc-body"><ul>${sy.moocs.map(m => `<li><a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.title)}</a></li>`).join('')}</ul></div>
          </details>
        </div>

        <div class="ml-panel">
          <h2>Lộ trình giảng dạy (T1 – T45, TH-B1 – TH-B3)</h2>
          <div class="ml-table-wrap">
            <table class="ml-table">
              <thead>
                <tr>
                  <th style="width:88px">Tiết</th>
                  <th style="width:25%">Chủ đề</th>
                  <th>Nội dung chính</th>
                  <th style="width:26%">Bài học tương ứng</th>
                </tr>
              </thead>
              <tbody>
                ${sy.schedule.map(row => `
                  <tr>
                    <td><strong>${esc(row.period)}</strong></td>
                    <td><strong>${esc(row.title)}</strong></td>
                    <td><ul style="margin:0;padding-left:16px">${row.topics.map(t => `<li>${esc(t)}</li>`).join('')}</ul></td>
                    <td>
                      <div class="ml-sched-links">
                        ${row.lessons.map(lid => {
                          const l = lessonById[lid];
                          return l ? `<a class="ml-sched-link" href="#/lesson/${l.id}">${esc(l.num)}. ${esc(l.title)}</a>` : '';
                        }).join('')}
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <details class="ml-acc" style="margin-bottom:18px">
          <summary>Quiz 01 (Tiết T2–T6) – Phân biệt Supervised vs Unsupervised</summary>
          <div class="ml-acc-body" id="quiz01Box">
            ${sy.quiz01.map((q, qi) => `
              <div class="ml-quiz-item" data-qi="${qi}">
                <p class="ml-quiz-q">Câu ${qi + 1}: ${esc(q.q)}</p>
                <div class="ml-quiz-opts">
                  ${q.options.map((opt, oi) => `<button type="button" class="ml-quiz-btn" data-oi="${oi}">${esc(opt)}</button>`).join('')}
                </div>
                <div class="ml-quiz-exp" id="qexp-${qi}"></div>
              </div>
            `).join('')}
          </div>
        </details>

        ${(ML.quizzes || []).map(quiz => {
          const isEnQ = getLang() === 'en';
          const savedScores = window.MLStore ? window.MLStore.getQuizScores() : {};
          const prev = savedScores[quiz.id];
          return `
            <details class="ml-acc ml-quiz-bank" data-quiz-id="${esc(quiz.id)}" style="margin-bottom:14px">
              <summary>
                <span>${esc(isEnQ && quiz.titleEn ? quiz.titleEn : quiz.title)}</span>
                <span class="quiz-score-badge" data-quiz-score="${esc(quiz.id)}">${prev ? `${prev.score}/${prev.total} ✓` : `${quiz.questions.length} ${isEnQ ? 'questions' : 'câu'}`}</span>
              </summary>
              <div class="ml-acc-body">
                ${quiz.questions.map((q, qi) => {
                  const opts = (isEnQ && q.optionsEn) ? q.optionsEn : q.options;
                  return `
                    <div class="ml-quiz-item" data-qb-id="${esc(quiz.id)}" data-qi="${qi}">
                      <p class="ml-quiz-q">${isEnQ ? 'Q' : 'Câu'} ${qi + 1}: ${renderRichText(isEnQ && q.qEn ? q.qEn : q.q)}</p>
                      <div class="ml-quiz-opts">
                        ${opts.map((opt, oi) => `<button type="button" class="ml-quiz-btn" data-qb-oi="${oi}">${renderRichText(opt)}</button>`).join('')}
                      </div>
                      <div class="ml-quiz-exp" id="qbexp-${esc(quiz.id)}-${qi}"></div>
                    </div>`;
                }).join('')}
              </div>
            </details>`;
        }).join('')}
      </div>
    `;

    document.getElementById('quiz01Box').addEventListener('click', e => {
      const btn = e.target.closest('.ml-quiz-btn');
      if (!btn) return;
      const item = btn.closest('.ml-quiz-item');
      const qi = Number(item.dataset.qi), oi = Number(btn.dataset.oi);
      const q = sy.quiz01[qi];
      item.querySelectorAll('.ml-quiz-btn').forEach((b, i) => {
        b.classList.remove('correct', 'wrong');
        if (i === q.answer) b.classList.add('correct');
        else if (i === oi) b.classList.add('wrong');
      });
      const ok = oi === q.answer;
      document.getElementById(`qexp-${qi}`).innerHTML =
        `<strong style="color:${ok ? 'var(--green)' : '#b91c1c'}">${ok ? '✓ Chính xác!' : '✕ Chưa đúng.'}</strong> ${esc(q.explain)}`;
    });

    const quizAnswersState = {};
    app.querySelectorAll('.ml-quiz-bank').forEach(det => {
      const qid = det.dataset.quizId;
      const quizObj = (ML.quizzes || []).find(x => x.id === qid);
      if (!quizObj) return;
      quizAnswersState[qid] = {};
      det.addEventListener('click', e => {
        const btn = e.target.closest('[data-qb-oi]');
        if (!btn) return;
        const isEnQ = getLang() === 'en';
        const item = btn.closest('.ml-quiz-item');
        const qi = Number(item.dataset.qi), oi = Number(btn.dataset.qbOi);
        const q = quizObj.questions[qi];
        item.querySelectorAll('[data-qb-oi]').forEach((b, i) => {
          b.classList.remove('correct', 'wrong');
          if (i === q.answer) b.classList.add('correct');
          else if (i === oi) b.classList.add('wrong');
        });
        const ok = oi === q.answer;
        quizAnswersState[qid][qi] = ok ? 1 : 0;
        const expEl = document.getElementById(`qbexp-${qid}-${qi}`);
        if (expEl) {
          expEl.innerHTML = `<strong style="color:${ok ? 'var(--green)' : '#b91c1c'}">${ok ? (isEnQ ? '✓ Correct!' : '✓ Chính xác!') : (isEnQ ? '✕ Incorrect.' : '✕ Chưa đúng.')}</strong> ${renderRichText(isEnQ && q.explainEn ? q.explainEn : q.explain)}`;
        }
        const score = Object.values(quizAnswersState[qid]).reduce((a, b) => a + b, 0);
        const total = quizObj.questions.length;
        const badge = det.querySelector(`[data-quiz-score="${qid}"]`);
        if (badge) badge.textContent = `${score}/${total} ✓`;
        window.MLStore?.saveQuizScore(qid, score, total);
      });
    });
  }

  /* ===================== 4. TRA CỨU 3 NGUYÊN TẮC (NỘI DUNG · PHÂN LOẠI · LIÊN QUAN) ===================== */
  function renderSearch(query, activeTab = 'all') {
    searchInput.value = query;
    if (query && query.trim().length >= 2) window.MLStore?.addRecentSearch(query.trim());
    const res = SearchEngine.search(query);
    const prereqs = res.prereqs || [];
    const related = res.related || [];
    const totalFound = res.lessons.length + res.concepts.length + res.properties.length + res.exercises.length + prereqs.length + related.length;
    const tab = activeTab || (res.intent || 'all');

    const tabHref = t => `#/search?q=${encodeURIComponent(query)}&tab=${t}`;
    const showLessons = tab === 'all' || tab === 'lesson';
    const showConcept = tab === 'all' || tab === 'concept';
    const showProperty = tab === 'all' || tab === 'property';
    const showExercise = tab === 'all' || tab === 'exercise';
    const showRelated = tab === 'all' || tab === 'related';

    const renderKnowledgeCard = item => {
      const l = lessonById[item.lessonId];
      const badgeMap = {
        concept:  { lbl: 'Khái niệm', cls: 'sr-b-concept' },
        property: { lbl: 'Tính chất', cls: 'sr-b-prop' },
        exercise: { lbl: 'Dạng bài tập + Phương pháp giải', cls: 'sr-b-ex' }
      };
      const bm = badgeMap[item.type];
      return `
        <div class="sr-card">
          <div class="sr-card-top">
            <span class="sr-badge ${bm.cls}">${bm.lbl}</span>
            ${l ? `<a class="sr-lesson-ref" href="#/lesson/${l.id}">${esc(l.num)}. ${esc(l.title)} →</a>` : ''}
          </div>
          <h3>${esc(item.title)}</h3>
          ${item.body ? `<p class="ml-p" style="margin-bottom:8px">${renderRichText(item.body)}</p>` : ''}
          ${item.tex ? renderMathBlock(item.tex, '') : ''}
          ${item.problem ? `
            <div class="sr-ex-box">
              <div><strong>Đề bài tiêu biểu:</strong> ${esc(item.problem)}</div>
              <div style="margin-top:6px"><strong>Phương pháp giải:</strong></div>
              <ol class="sr-ex-steps">${(item.method || []).map(st => `<li>${esc(st)}</li>`).join('')}</ol>
            </div>` : ''}
        </div>`;
    };

    app.innerHTML = `
      <div class="ml-wrap">
        <div class="home-top-bar" style="margin-bottom:16px">
          <div class="home-top-title">
            <h1>Tra cứu: "${esc(query)}"</h1>
            <span>Tìm thấy <strong>${totalFound}</strong> kết quả theo 3 nguyên tắc: Nội dung bài học · Phân loại kiến thức · Kiến thức liên quan</span>
          </div>
          <a class="btn btn-ghost btn-sm" href="#/">← Về danh sách bài học</a>
        </div>

        ${(() => {
          const recent = window.MLStore ? window.MLStore.getRecentSearches() : [];
          if (!recent.length) return '';
          const isEnNow = getLang() === 'en';
          return `
            <div class="sr-exp-bar sr-hist-bar" id="srHistBar">
              <span>${isEnNow ? 'Recent searches:' : 'Lịch sử tìm kiếm:'}</span>
              ${recent.map(r => `
                <span class="qs-chip-wrap">
                  <a class="qs-chip" href="#/search?q=${encodeURIComponent(r)}">${esc(r)}</a>
                  <button type="button" class="qs-chip-del" data-sr-del="${esc(r)}" title="${isEnNow ? 'Delete' : 'Xóa'}" aria-label="Delete">✕</button>
                </span>`).join('')}
              <button type="button" class="sr-hist-clear-btn" id="btnSrClearHist">${isEnNow ? 'Clear history' : 'Xóa lịch sử'}</button>
            </div>`;
        })()}

        ${res.expansions.length ? `
          <div class="sr-exp-bar">
            <span>Từ khóa mở rộng:</span>
            ${res.expansions.map(x => `<a class="qs-chip" href="#/search?q=${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}
          </div>` : ''}

        <div class="sr-tabs">
          <a class="ml-pill ${tab === 'all' ? 'active' : ''}" href="${tabHref('all')}">Tất cả (${totalFound})</a>
          <a class="ml-pill ${tab === 'concept' ? 'active' : ''}" href="${tabHref('concept')}">Khái niệm (${res.concepts.length})</a>
          <a class="ml-pill ${tab === 'property' ? 'active' : ''}" href="${tabHref('property')}">Tính chất (${res.properties.length})</a>
          <a class="ml-pill ${tab === 'exercise' ? 'active' : ''}" href="${tabHref('exercise')}">Bài tập &amp; Phương pháp giải (${res.exercises.length})</a>
          <a class="ml-pill ${tab === 'related' ? 'active' : ''}" href="${tabHref('related')}">Kiến thức liên quan (${prereqs.length + related.length})</a>
        </div>

        ${totalFound === 0 ? `
          <div class="ml-panel">
            <p style="margin:0 0 10px;color:var(--text-soft)">Không tìm thấy kết quả cho "<strong>${esc(query)}</strong>". Thử các từ khóa phổ biến:</p>
            <div class="home-quick-search">
              ${['CNN', 'Transformer', 'RNN', 'Deep Learning', 'Linear Regression', 'Sigmoid', 'Overfitting', 'SVM', 'PCA', 'GAN'].map(kw =>
                `<a class="qs-chip" href="#/search?q=${encodeURIComponent(kw)}">${kw}</a>`
              ).join('')}
            </div>
          </div>` : (() => {
            const rawTerms = [
              ...query.trim().split(/\s+/).filter(t => t.length >= 2),
              ...(res.fullNames || [])
            ];
            const hlText = txt => {
              let out = esc(txt);
              rawTerms.forEach(tk => {
                const safe = tk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                out = out.replace(new RegExp(`(${safe})`, 'gi'), '<mark class="sr-hl-mark">$1</mark>');
              });
              return out;
            };
            const cmpNum = (a, b) => {
              const pa = String(a || '').split(/[^0-9]+/).filter(Boolean).map(Number);
              const pb = String(b || '').split(/[^0-9]+/).filter(Boolean).map(Number);
              const len = Math.max(pa.length, pb.length);
              for (let i = 0; i < len; i++) {
                const na = pa[i] ?? -1, nb = pb[i] ?? -1;
                if (na !== nb) return na - nb;
              }
              return String(a || '').localeCompare(String(b || ''));
            };
            const folderIc = '<svg class="ft-ic ft-ic-dir" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z"/></svg>';
            const fileIc = '<svg class="ft-ic ft-ic-file" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>';

            // Left pane: Classic Folder Tree (natural chapter/section numeric order)
            const partOrder = new Map((ML.parts || []).map((p, idx) => [p.id, idx]));
            const partMap = new Map();
            res.lessons.forEach(item => {
              const lObj = lessonById[item.lessonId];
              const pId = item.part || (lObj ? lObj.part : 'other');
              const pObj = partById[pId] || { id: pId, code: 'Học phần', title: 'Kiến thức chung' };
              if (!partMap.has(pId)) partMap.set(pId, { part: pObj, lessons: new Map(), hasTitle: false, order: partOrder.get(pId) ?? 999 });
              const pEntry = partMap.get(pId);
              if (item.matchTier === 'title') pEntry.hasTitle = true;
              const lid = item.lessonId || item.href;
              if (!pEntry.lessons.has(lid)) {
                pEntry.lessons.set(lid, {
                  lesson: lObj || { id: lid, num: item.label, title: item.title },
                  sections: []
                });
              }
              const lEntry = pEntry.lessons.get(lid);
              if (item.kind !== 'lesson') lEntry.sections.push(item);
            });
            const sortedParts = [...partMap.values()].sort((a, b) => {
              if (a.hasTitle !== b.hasTitle) return a.hasTitle ? -1 : 1;
              return a.order - b.order;
            });

            const treeHtml = sortedParts.map(({ part, lessons }) => {
              const pTitle = part.code && part.title && part.code !== part.title
                ? `${part.code} · ${part.title}`
                : (part.title || part.code || 'Học phần');
              const sortedLessons = [...lessons.values()].sort((a, b) => cmpNum(a.lesson.num, b.lesson.num));
              const lessonLis = sortedLessons.map(({ lesson, sections }) => {
                const sortedSecs = [...sections].sort((a, b) => cmpNum(a.label, b.label));
                return `
                <li class="ft-node">
                  <div class="ft-row">
                    <button type="button" class="ft-link ft-dir-link" data-sr-preview-lesson="${esc(lesson.id)}" data-sr-preview-sec="">
                      ${sortedSecs.length ? folderIc : fileIc}
                      <span class="ft-code">${esc(lesson.num || '')}</span>
                      <span class="ft-name">${hlText(lesson.title || '')}</span>
                    </button>
                  </div>
                  ${sortedSecs.length ? `
                    <ul class="ft-list">
                      ${sortedSecs.map(sec => {
                        const secMatch = String(sec.href || '').match(/sec=([^&]+)/);
                        const secParam = secMatch ? secMatch[1] : '';
                        return `
                          <li class="ft-node">
                            <div class="ft-row">
                              <button type="button" class="ft-link ft-file-link" data-sr-preview-lesson="${esc(lesson.id)}" data-sr-preview-sec="${esc(secParam)}">
                                ${fileIc}
                                <span class="ft-code">${esc(sec.label)}</span>
                                <span class="ft-name">${hlText(sec.title)}</span>
                              </button>
                            </div>
                          </li>`;
                      }).join('')}
                    </ul>` : ''}
                </li>`;
              }).join('');

              return `
                <li class="ft-node">
                  <details class="ft-det" open>
                    <summary class="ft-row ft-sum">
                      ${folderIc}
                      <strong class="ft-part-name">${esc(pTitle)}</strong>
                    </summary>
                    <ul class="ft-list">${lessonLis}</ul>
                  </details>
                </li>`;
            }).join('');

            const hasKnowledge = (showConcept && res.concepts.length) || (showProperty && res.properties.length) || (showExercise && res.exercises.length);
            const hasRelated = showRelated && (prereqs.length || related.length);

            const defaultRightHtml = `
              ${hasKnowledge ? `
                <section class="sr-section" style="margin-top:0">
                  <div class="sr-sec-head">
                    <span class="sr-sec-num">1</span>
                    <h2>Phân loại kiến thức</h2>
                  </div>

                  ${showConcept && res.concepts.length ? `
                    <h3 class="sr-sub-title">• Khái niệm</h3>
                    <div class="sr-card-list">${res.concepts.map(renderKnowledgeCard).join('')}</div>` : ''}

                  ${showProperty && res.properties.length ? `
                    <h3 class="sr-sub-title">• Tính chất</h3>
                    <div class="sr-card-list">${res.properties.map(renderKnowledgeCard).join('')}</div>` : ''}

                  ${showExercise && res.exercises.length ? `
                    <h3 class="sr-sub-title">• Dạng bài tập + Phương pháp giải</h3>
                    <div class="sr-card-list">${res.exercises.map(renderKnowledgeCard).join('')}</div>` : ''}
                </section>` : ''}

              ${hasRelated ? `
                <section class="sr-section" style="${hasKnowledge ? '' : 'margin-top:0'}">
                  <div class="sr-sec-head">
                    <span class="sr-sec-num">${hasKnowledge ? '2' : '1'}</span>
                    <h2>Kiến thức liên quan</h2>
                  </div>
                  <div class="sr-rel-flow">
                    ${prereqs.length ? `
                      <div class="sr-rel-col">
                        <div class="sr-rel-col-head">Kiến thức tiên quyết (Nên học trước)</div>
                        ${prereqs.map(t => `
                          <button type="button" class="sr-rel-node sr-rel-btn" data-sr-preview-lesson="${esc(t.lessonId)}" data-sr-preview-sec="">
                            <strong>${esc(t.title)}</strong>
                            <span>Xem nội dung →</span>
                          </button>
                        `).join('')}
                      </div>` : ''}

                    ${res.matchedTopics.length ? `
                      <div class="sr-rel-col sr-rel-center">
                        <div class="sr-rel-col-head">Chủ đề đang tra cứu</div>
                        ${res.matchedTopics.map(t => `
                          <button type="button" class="sr-rel-node sr-rel-btn is-center" data-sr-preview-lesson="${esc(t.lessonId)}" data-sr-preview-sec="">
                            <strong>${esc(t.title)}</strong>
                            <span>Xem bài chính →</span>
                          </button>
                        `).join('')}
                      </div>` : ''}

                    ${related.length ? `
                      <div class="sr-rel-col">
                        <div class="sr-rel-col-head">Kiến thức liên quan &amp; Mở rộng</div>
                        ${related.map(t => `
                          <button type="button" class="sr-rel-node sr-rel-btn" data-sr-preview-lesson="${esc(t.lessonId)}" data-sr-preview-sec="">
                            <strong>${esc(t.title)}</strong>
                            <span>Xem tiếp →</span>
                          </button>
                        `).join('')}
                      </div>` : ''}
                  </div>
                </section>` : ''}

              ${!hasKnowledge && !hasRelated ? `
                <div class="ml-panel" style="text-align:center;padding:36px 20px;color:var(--muted)">
                  Chọn một bài học hoặc mục con ở cây thư mục bên trái để xem nội dung chi tiết ngay tại đây.
                </div>` : ''}
            `;

            let savedTreeW = '';
            let treeHidden = false;
            try {
              const w = parseInt(localStorage.getItem('ml_sr_tree_w') || '', 10);
              if (w >= 220 && w <= 760) savedTreeW = `--sr-left-w:${w}px`;
              treeHidden = localStorage.getItem('ml_sr_tree_hidden') === '1';
            } catch {}

            return `
              <div class="sr-split-shell${treeHidden ? ' tree-hidden' : ''}" id="srSplitShell" style="${savedTreeW}">
                <div class="sr-tree-reopen-col">
                  <button type="button" class="sr-tree-reopen-btn" id="btnSrShowTree" title="Hiện cây thư mục bài học" aria-label="Hiện cây thư mục bài học">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                    <span class="sr-reopen-lbl">Hiện cây thư mục</span>
                  </button>
                </div>
                <aside class="sr-split-left">
                  <div class="sr-split-head">
                    <strong>Cây thư mục bài học</strong>
                    <div class="sr-split-head-right">
                      <span>${res.lessons.length} mục</span>
                      <button type="button" class="sr-tree-toggle-btn" id="btnSrHideTree" title="Ẩn cây thư mục" aria-label="Ẩn cây thư mục">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="11 17 6 12 11 7"></polyline><polyline points="18 17 13 12 18 7"></polyline></svg>
                      </button>
                    </div>
                  </div>
                  <div class="ft-box sr-ft-pane" id="srFolderTree">
                    ${res.lessons.length
                      ? `<ul class="ft-list ft-root-list">${treeHtml}</ul>`
                      : `<div class="lm-empty">Không có bài học nào khớp từ khóa.</div>`}
                  </div>
                </aside>
                <div class="sr-split-resizer" id="srSplitResizer" title="Kéo để chỉnh kích thước khung cây thư mục (nhấp đúp để đặt lại)" role="separator" aria-orientation="vertical"></div>
                <section class="sr-split-right" id="srRightPane">
                  ${defaultRightHtml}
                </section>
              </div>`;
          })()}
      </div>
    `;

    // Bind live preview in the right pane when clicking any item in the left folder tree
    const rightPane = document.getElementById('srRightPane');
    const folderTree = document.getElementById('srFolderTree');
    const defaultRightSaved = rightPane ? rightPane.innerHTML : '';

    const openPreviewInRightPane = (lessonId, targetSec) => {
      if (!rightPane) return;
      const lesson = lessonById[lessonId];
      if (!lesson) return;
      if (folderTree) {
        folderTree.querySelectorAll('.ft-link.is-active').forEach(el => el.classList.remove('is-active'));
        const activeBtn = folderTree.querySelector(`[data-sr-preview-lesson="${CSS.escape(lessonId)}"][data-sr-preview-sec="${CSS.escape(targetSec || '')}"]`)
          || folderTree.querySelector(`[data-sr-preview-lesson="${CSS.escape(lessonId)}"]`);
        if (activeBtn) activeBtn.classList.add('is-active');
      }

      const paintLesson = () => {
        const isEnNow = getLang() === 'en';
        const L = (vi, en) => (isEnNow && en) ? en : vi;
        const secs = getActiveSections(lesson);
        const partObj = partById[lesson.part] || { code: '', title: '' };
        const fullHref = `#/lesson/${lesson.id}${targetSec ? `?sec=${encodeURIComponent(targetSec)}` : ''}`;

        const extractExcerptBlocks = (blocks, maxBlocks = 3, maxChars = 700) => {
          const list = Array.isArray(blocks) ? blocks : [];
          const picked = [];
          let chars = 0;
          let skipped = false;
          for (const b of list) {
            if (!b || !b.type) continue;
            // Prioritize readable summary content: paragraphs, lists, callouts, key formulas
            if (b.type === 'code' || b.type === 'notebook' || b.type === 'viz' || b.type === 'img') {
              skipped = true;
              continue;
            }
            const rawText = b.text || (Array.isArray(b.items) ? b.items.join(' ') : '') || b.tex || '';
            if (picked.length > 0 && chars + rawText.length > maxChars) {
              skipped = true;
              break;
            }
            picked.push(b);
            chars += rawText.length;
            if (picked.length >= maxBlocks) {
              if (list.length > picked.length) skipped = true;
              break;
            }
          }
          // Fallback if section only has non-text blocks (e.g. an image or formula)
          if (!picked.length && list.length) {
            picked.push(list[0]);
            skipped = list.length > 1;
          }
          return {
            html: renderBlocks(picked),
            truncated: skipped || list.length > picked.length
          };
        };

        let previewHtml = '';
        let previewLabel = '';
        let subLinksHtml = '';
        const secMatch = String(targetSec || '').match(/^sec-(\d+)(?:-(\d+))?$/);

        if (secMatch) {
          const si = parseInt(secMatch[1], 10);
          const ssi = secMatch[2] !== undefined ? parseInt(secMatch[2], 10) : -1;
          const s = secs[si];
          if (s && ssi >= 0 && s.subsections && s.subsections[ssi]) {
            const ss = s.subsections[ssi];
            previewLabel = `${ss.num} ${L(ss.title, ss.titleEn)}`.trim();
            const part = extractExcerptBlocks(ss.blocks, 3, 700);
            previewHtml = `
              <section class="sec-block sr-pv-sec" id="sr-pv-sec-${si}-${ssi}">
                <h3><span class="sec-num">${esc(ss.num)}</span><span>${renderTitleText(L(ss.title, ss.titleEn))}</span></h3>
                ${part.html || `<p class="sr-pv-empty">${isEnNow ? 'Click "View details" to read the full content of this subsection.' : 'Nhấn "Xem chi tiết" để đọc đầy đủ nội dung mục này.'}</p>`}
              </section>`;
          } else if (s) {
            previewLabel = s.num.endsWith('.0') ? L(s.title, s.titleEn) : `${s.num} ${L(s.title, s.titleEn)}`.trim();
            const mainPart = extractExcerptBlocks(s.blocks, 3, 700);
            let subHtml = '';
            const subs = s.subsections || [];
            if (!mainPart.html && subs.length) {
              const firstSub = subs[0];
              const subPart = extractExcerptBlocks(firstSub.blocks, 2, 550);
              subHtml = `
                <div class="subsec-block sr-pv-subsec">
                  <h3><span class="sec-num">${esc(firstSub.num)}</span><span>${renderTitleText(L(firstSub.title, firstSub.titleEn))}</span></h3>
                  ${subPart.html}
                </div>`;
            }
            if (subs.length) {
              subLinksHtml = `
                <div class="sr-pv-subchips">
                  <span class="sr-pv-subchips-lbl">${isEnNow ? 'Subsections:' : 'Các mục con:'}</span>
                  ${subs.slice(0, 6).map((ss, idx) => `
                    <button type="button" class="sr-pv-chip" data-sr-preview-lesson="${esc(lesson.id)}" data-sr-preview-sec="sec-${si}-${idx}">
                      <b>${esc(ss.num)}</b> ${esc(L(ss.title, ss.titleEn))}
                    </button>
                  `).join('')}
                </div>`;
            }
            previewHtml = `
              <section class="sec-block sr-pv-sec" id="sr-pv-sec-${si}">
                ${s.num.endsWith('.0') ? '' : `<h2><span class="sec-num">${esc(s.num)}</span><span>${renderTitleText(L(s.title, s.titleEn))}</span></h2>`}
                ${mainPart.html}
                ${subHtml}
              </section>`;
          }
        }

        if (!previewHtml && secs.length) {
          const introBlocks = [];
          for (const s of secs) {
            if (s.blocks && s.blocks.length) {
              introBlocks.push(...s.blocks);
              if (introBlocks.length >= 3) break;
            }
          }
          const summaryText = L(lesson.summary || '', lesson.summaryEn || '');
          const mainPart = extractExcerptBlocks(introBlocks, 3, 700);
          previewHtml = `
            <section class="sec-block sr-pv-sec">
              ${summaryText ? `<p class="sr-pv-lead">${renderRichText(summaryText)}</p>` : ''}
              ${mainPart.html}
            </section>`;
          const nonZeroSecs = secs.map((s, idx) => ({ s, idx })).filter(({ s }) => !s.num.endsWith('.0'));
          if (nonZeroSecs.length) {
            subLinksHtml = `
              <div class="sr-pv-subchips">
                <span class="sr-pv-subchips-lbl">${isEnNow ? 'Sections in this lesson:' : 'Nội dung chính trong bài:'}</span>
                ${nonZeroSecs.slice(0, 6).map(({ s, idx }) => `
                  <button type="button" class="sr-pv-chip" data-sr-preview-lesson="${esc(lesson.id)}" data-sr-preview-sec="sec-${idx}">
                    <b>${esc(s.num)}</b> ${esc(L(s.title, s.titleEn))}
                  </button>
                `).join('')}
              </div>`;
          }
        }

        rightPane.innerHTML = `
          <div class="sr-pv-wrap sr-pv-summary-card">
            <div class="sr-pv-bar">
              <button type="button" class="btn btn-ghost btn-sm" id="btnSrBackClass">← ${isEnNow ? 'Knowledge summary' : 'Phân loại kiến thức'}</button>
              <a class="btn btn-primary btn-sm" href="${fullHref}">${isEnNow ? 'View details →' : 'Xem chi tiết →'}</a>
            </div>
            <div class="sr-pv-head">
              ${partObj.title ? `<span class="sr-pv-crumb">${esc(partObj.code ? `${partObj.code} · ` : '')}${esc(L(partObj.title, partObj.titleEn))}</span>` : ''}
              <h2 class="sr-pv-title">${esc(lesson.num)} ${esc(L(lesson.title, lesson.titleEn))}</h2>
              ${previewLabel ? `<div class="sr-pv-tag">${isEnNow ? 'Summary of:' : 'Tóm tắt mục:'} <strong>${esc(previewLabel)}</strong></div>` : ''}
            </div>
            <div class="sr-pv-body lesson-article sr-pv-excerpt">${previewHtml}</div>
            ${subLinksHtml}
            <div class="sr-pv-footer">
              <span class="sr-pv-hint">${isEnNow ? 'Opening excerpt of the selected topic.' : 'Đoạn tóm tắt nội dung mục đang chọn.'}</span>
              <a class="btn btn-primary btn-sm" href="${fullHref}">${isEnNow ? 'View full lesson →' : 'Xem chi tiết bài học →'}</a>
            </div>
          </div>`;

        bindPreviewButtons(rightPane);

        document.getElementById('btnSrBackClass')?.addEventListener('click', () => {
          rightPane.innerHTML = defaultRightSaved;
          if (folderTree) folderTree.querySelectorAll('.ft-link.is-active').forEach(el => el.classList.remove('is-active'));
          bindPreviewButtons(rightPane);
        });

        const topY = rightPane.getBoundingClientRect().top + window.scrollY - 78;
        if (Math.abs(window.scrollY - topY) > 40) {
          window.scrollTo({ top: Math.max(0, topY), behavior: 'smooth' });
        }
      };

      if (window.MLFullManifest && window.MLFullManifest[lesson.id] && !lesson._fullMerged) {
        rightPane.innerHTML = `<div class="ml-panel" style="text-align:center;padding:36px 20px;color:var(--muted)">Đang tải nội dung bài học...</div>`;
        ensureFullLessonLoaded(lesson, paintLesson);
      } else {
        paintLesson();
      }
    };

    const bindPreviewButtons = root => {
      if (!root) return;
      root.querySelectorAll('[data-sr-preview-lesson]').forEach(btn => {
        btn.addEventListener('click', () => {
          openPreviewInRightPane(btn.dataset.srPreviewLesson, btn.dataset.srPreviewSec || '');
        });
      });
    };
    bindPreviewButtons(app);

    // Toggle hide/show left Folder Tree pane
    const splitShell = document.getElementById('srSplitShell');
    const resizer = document.getElementById('srSplitResizer');
    document.getElementById('btnSrHideTree')?.addEventListener('click', () => {
      splitShell?.classList.add('tree-hidden');
      try { localStorage.setItem('ml_sr_tree_hidden', '1'); } catch {}
    });
    document.getElementById('btnSrShowTree')?.addEventListener('click', () => {
      splitShell?.classList.remove('tree-hidden');
      try { localStorage.removeItem('ml_sr_tree_hidden'); } catch {}
    });
    // Draggable splitter to resize the left Folder Tree pane
    if (splitShell && resizer) {
      let dragging = false;
      const setWidth = clientX => {
        const rect = splitShell.getBoundingClientRect();
        const maxW = Math.min(760, Math.round(rect.width * 0.65));
        const w = Math.max(220, Math.min(maxW, Math.round(clientX - rect.left)));
        splitShell.style.setProperty('--sr-left-w', `${w}px`);
        try { localStorage.setItem('ml_sr_tree_w', String(w)); } catch {}
      };
      resizer.addEventListener('pointerdown', e => {
        dragging = true;
        resizer.classList.add('is-dragging');
        resizer.setPointerCapture(e.pointerId);
        document.body.style.userSelect = 'none';
      });
      resizer.addEventListener('pointermove', e => {
        if (!dragging) return;
        setWidth(e.clientX);
      });
      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        resizer.classList.remove('is-dragging');
        document.body.style.userSelect = '';
      };
      resizer.addEventListener('pointerup', endDrag);
      resizer.addEventListener('pointercancel', endDrag);
      resizer.addEventListener('dblclick', () => {
        splitShell.style.removeProperty('--sr-left-w');
        try { localStorage.removeItem('ml_sr_tree_w'); } catch {}
      });
    }

    const histBar = document.getElementById('srHistBar');
    if (histBar) {
      histBar.addEventListener('click', e => {
        const del = e.target.closest('[data-sr-del]');
        if (del) {
          window.MLStore?.removeRecentSearch(del.dataset.srDel);
          const wrap = del.closest('.qs-chip-wrap');
          if (wrap) wrap.remove();
          if (!histBar.querySelector('.qs-chip-wrap')) histBar.remove();
          return;
        }
        if (e.target.closest('#btnSrClearHist')) {
          window.MLStore?.clearRecentSearches();
          histBar.remove();
        }
      });
    }
  }

  /* ===================== AUTOCOMPLETE và SỰ KIỆN TOÀN CỤC ===================== */
  let sugIdx = -1;
  const hideSuggest = () => { suggestBox.classList.remove('open'); sugIdx = -1; };

  const renderNavRecent = () => {
    const recent = window.MLStore ? window.MLStore.getRecentSearches() : [];
    if (!recent.length) { hideSuggest(); return; }
    const isEnNow = getLang() === 'en';
    suggestBox.innerHTML = `
      <div class="ml-hist-head">
        <span>${isEnNow ? 'Recent searches' : 'Lịch sử tìm kiếm'}</span>
        <button type="button" class="ml-hist-clear" data-hist-clear="nav">${isEnNow ? 'Clear all' : 'Xóa tất cả'}</button>
      </div>
      ${recent.map((r, i) => `
        <div class="ml-hist-row">
          <a class="ml-sug-item ml-hist-link" data-i="${i}" href="#/search?q=${encodeURIComponent(r)}">
            <span class="ml-sug-num">🕘</span>
            <span class="ml-sug-title">${esc(r)}</span>
          </a>
          <button type="button" class="ml-hist-del" data-hist-del="${esc(r)}" data-hist-src="nav" title="${isEnNow ? 'Remove' : 'Xóa mục này'}" aria-label="Remove">✕</button>
        </div>`).join('')}`;
    suggestBox.classList.add('open');
    sugIdx = -1;
  };

  searchInput.addEventListener('focus', () => {
    if (!searchInput.value.trim()) renderNavRecent();
  });

  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim();
    if (!q) { renderNavRecent(); return; }
    const list = SearchEngine.suggest(q, 8);
    if (!list.length) { hideSuggest(); return; }
    suggestBox.innerHTML = list.map((r, i) => `
      <a class="ml-sug-item" data-i="${i}" href="${r.href}">
        <span class="ml-sug-num ${r.cls || ''}">${esc(r.badge)}</span>
        <span class="ml-sug-title">${esc(r.title)}</span>
        <span class="ml-sug-sub">${esc(r.sub)}</span>
      </a>
    `).join('') + `<a class="ml-sug-all" href="#/search?q=${encodeURIComponent(q)}">Tra cứu đầy đủ (Bài học · Phân loại · Liên quan) cho "${esc(q)}" →</a>`;
    suggestBox.classList.add('open');
    sugIdx = -1;
  });

  suggestBox.addEventListener('click', e => {
    const del = e.target.closest('[data-hist-del]');
    if (del) {
      e.preventDefault(); e.stopPropagation();
      window.MLStore?.removeRecentSearch(del.dataset.histDel);
      renderNavRecent();
      return;
    }
    if (e.target.closest('[data-hist-clear]')) {
      e.preventDefault(); e.stopPropagation();
      window.MLStore?.clearRecentSearches();
      hideSuggest();
    }
  });

  searchInput.addEventListener('keydown', e => {
    const items = suggestBox.querySelectorAll('.ml-sug-item');
    if (!suggestBox.classList.contains('open') || !items.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); sugIdx = (sugIdx + 1) % items.length; }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sugIdx = (sugIdx - 1 + items.length) % items.length; }
    else if (e.key === 'Escape') { hideSuggest(); return; }
    else if (e.key === 'Enter' && sugIdx >= 0) { e.preventDefault(); location.hash = items[sugIdx].getAttribute('href'); hideSuggest(); return; }
    else return;
    items.forEach((el, i) => el.classList.toggle('active', i === sugIdx));
  });

  document.getElementById('mlSearchForm').addEventListener('submit', e => {
    e.preventDefault();
    const q = searchInput.value.trim();
    hideSuggest();
    if (q) location.hash = '#/search?q=' + encodeURIComponent(q);
  });

  const lb = document.getElementById('mlLightbox');
  const lbImg = document.getElementById('mlLbImg');
  const lbCap = document.getElementById('mlLbCap');
  const closeLb = () => lb.classList.remove('open');
  document.getElementById('mlLbClose').addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });

  document.addEventListener('click', e => {
    if (!e.target.closest('#mlSearchForm')) hideSuggest();
    if (!e.target.closest('#ocwHeroSearch')) document.getElementById('ocwSuggest')?.classList.remove('open');
    const texBtn = e.target.closest('[data-copy-tex]');
    if (texBtn) {
      if (navigator.clipboard) navigator.clipboard.writeText(texBtn.dataset.copyTex);
      texBtn.textContent = 'Đã chép ✓';
      setTimeout(() => { texBtn.textContent = 'Copy'; }, 1200);
    }
    const zoomImg = e.target.closest('[data-zoom-src]');
    if (zoomImg) {
      lbImg.src = zoomImg.dataset.zoomSrc;
      lbCap.textContent = zoomImg.dataset.zoomCap || '';
      lb.classList.add('open');
    }
    const figJump = e.target.closest('[data-fig-jump]');
    if (figJump) {
      const target = document.getElementById(figJump.dataset.figJump);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.remove('fig-flash');
        void target.offsetWidth;
        target.classList.add('fig-flash');
        setTimeout(() => target.classList.remove('fig-flash'), 1600);
      }
    }
    const eqJump = e.target.closest('[data-eq-jump]');
    if (eqJump) {
      const target = document.getElementById(eqJump.dataset.eqJump);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.remove('fig-flash');
        void target.offsetWidth;
        target.classList.add('fig-flash');
        setTimeout(() => target.classList.remove('fig-flash'), 1600);
      }
    }
  });

  /* ===================== HOVER PREVIEW POPOVER CHUẨN D2L.AI (ẢNH 1) ===================== */
  const popover = document.createElement('div');
  popover.id = 'd2lHoverPopover';
  popover.className = 'd2l-popover';
  popover.setAttribute('role', 'tooltip');
  document.body.appendChild(popover);

  let popHideTimer = null;
  const hidePopover = () => { popover.classList.remove('open'); };
  const scheduleHidePop = () => { clearTimeout(popHideTimer); popHideTimer = setTimeout(hidePopover, 160); };
  popover.addEventListener('mouseenter', () => clearTimeout(popHideTimer));
  popover.addEventListener('mouseleave', scheduleHidePop);

  function showPopoverFor(triggerEl, htmlContent) {
    clearTimeout(popHideTimer);
    popover.innerHTML = htmlContent;
    popover.classList.add('open');
    const r = triggerEl.getBoundingClientRect();
    const pw = Math.min(500, popover.offsetWidth || 440);
    const ph = popover.offsetHeight || 160;
    let left = r.left + r.width / 2 - pw / 2;
    left = Math.max(12, Math.min(window.innerWidth - pw - 12, left));
    let top = r.bottom + 10;
    if (top + ph > window.innerHeight - 12 && r.top - ph - 10 > 12) {
      top = r.top - ph - 10;
    }
    popover.style.left = `${Math.round(left)}px`;
    popover.style.top = `${Math.round(top)}px`;
  }

  document.addEventListener('mouseover', e => {
    const figLink = e.target.closest('[data-fig-jump]');
    if (figLink) {
      const target = document.getElementById(figLink.dataset.figJump);
      if (target) showPopoverFor(figLink, `<div class="d2l-pop-fig">${target.innerHTML}</div>`);
      return;
    }
    const eqLink = e.target.closest('[data-eq-jump]');
    if (eqLink) {
      const target = document.getElementById(eqLink.dataset.eqJump);
      if (target) {
        const f = target.querySelector('.math-render')?.innerHTML || '';
        const n = target.querySelector('.d2l-eq-num')?.textContent || '';
        showPopoverFor(eqLink, `<div class="d2l-pop-eq"><div class="d2l-pop-eq-math">${f}</div>${n ? `<span class="d2l-pop-eq-num">${esc(n)}</span>` : ''}</div>`);
      }
      return;
    }
    const lessonLink = e.target.closest('[data-lesson-preview]');
    if (lessonLink) {
      const lid = lessonLink.dataset.lessonPreview;
      const l = lessonById[lid];
      if (l) {
        let firstText = '';
        for (const s of (l.sections || [])) {
          const pb = (s.blocks || []).find(b => b.type === 'p');
          if (pb) { firstText = L(pb.text, pb.textEn).replace(/\$[^$]+\$/g, '…').replace(/\*\*/g, ''); break; }
        }
        const secList = (l.sections || []).filter(s => !s.num.endsWith('.0')).slice(0, 4).map(s => `<li>${esc(s.num)} ${esc(L(s.title, s.titleEn))}</li>`).join('');
        showPopoverFor(lessonLink, `
          <div class="d2l-pop-sec">
            <strong>${esc(l.num)} ${esc(L(l.title, l.titleEn))}</strong>
            ${firstText ? `<p class="d2l-pop-p">${esc(firstText.slice(0, 175))}${firstText.length > 175 ? '…' : ''}</p>` : ''}
            ${secList ? `<ul class="d2l-pop-ul">${secList}</ul>` : ''}
          </div>`);
      }
    }
  });

  document.addEventListener('mouseout', e => {
    if (e.target.closest('[data-fig-jump], [data-eq-jump], [data-lesson-preview]')) {
      scheduleHidePop();
    }
  });

  /* ===================== COMMAND PALETTE (CTRL+K / /), NOTES DRAWER and CLOUD SYNC MODAL ===================== */
  let cmdOverlay = null;
  function closeCmdPalette() {
    if (cmdOverlay) cmdOverlay.classList.remove('open');
  }
  function openCmdPalette() {
    const isEn = getLang() === 'en';
    if (!cmdOverlay) {
      cmdOverlay = document.createElement('div');
      cmdOverlay.id = 'mlCmdPalette';
      cmdOverlay.className = 'cmd-overlay';
      cmdOverlay.innerHTML = `
        <div class="cmd-box" role="dialog" aria-modal="true" aria-label="Quick Search">
          <div class="cmd-head">
            <span class="cmd-ic">⌕</span>
            <input type="search" id="cmdInput" autocomplete="off" spellcheck="false">
            <button type="button" class="cmd-esc" id="cmdCloseBtn">Esc</button>
          </div>
          <div class="cmd-body" id="cmdBody"></div>
        </div>`;
      document.body.appendChild(cmdOverlay);
      cmdOverlay.addEventListener('click', e => { if (e.target === cmdOverlay) closeCmdPalette(); });
      cmdOverlay.querySelector('#cmdCloseBtn').addEventListener('click', closeCmdPalette);
    }

    const inp = cmdOverlay.querySelector('#cmdInput');
    const body = cmdOverlay.querySelector('#cmdBody');
    inp.placeholder = isEn
      ? 'Type to search lessons, formulas, and concepts (fuzzy match)...'
      : 'Gõ để tra cứu bài học, công thức và khái niệm (hỗ trợ gõ gần đúng)...';
    inp.value = '';
    let activeIdx = 0;

    const renderCmdBody = q => {
      const clean = q.trim();
      if (!clean) {
        const recent = window.MLStore ? window.MLStore.getRecentSearches() : [];
        const quickLessons = ['bai-0', 'd2l-0-4', 'bai-2b', 'bai-3', 'bai-8', 'bai-19b'].map(id => lessonById[id]).filter(Boolean);
        body.innerHTML = `
          ${recent.length ? `
            <div class="cmd-sec-row">
              <div class="cmd-sec-lbl">${isEn ? 'Recent Searches' : 'Tìm kiếm gần đây'}</div>
              <button type="button" class="cmd-hist-clear" data-cmd-clear-hist>${isEn ? 'Clear all' : 'Xóa tất cả'}</button>
            </div>
            <div class="cmd-chips">
              ${recent.map(r => `
                <span class="cmd-chip-wrap">
                  <button type="button" class="cmd-chip" data-cmd-fill="${esc(r)}">${esc(r)}</button>
                  <button type="button" class="cmd-chip-del" data-cmd-del="${esc(r)}" title="${isEn ? 'Delete' : 'Xóa'}" aria-label="Delete">✕</button>
                </span>`).join('')}
            </div>` : ''}
          <div class="cmd-sec-lbl">${isEn ? 'Quick Jump' : 'Truy cập nhanh'}</div>
          <div class="cmd-list">
            ${quickLessons.map((l, i) => `
              <a class="cmd-row ${i === 0 ? 'active' : ''}" href="#/lesson/${esc(l.id)}">
                <span class="ml-sug-num b-lesson">${esc(l.num)}</span>
                <span class="cmd-row-title">${esc(L(l.title, l.titleEn))}</span>
                <span class="cmd-row-sub">→</span>
              </a>`).join('')}
          </div>`;
        activeIdx = 0;
        return;
      }

      const list = SearchEngine.suggest(clean, 10);
      if (!list.length) {
        body.innerHTML = `<div class="cmd-empty">${isEn ? `No results for "${esc(clean)}".` : `Không tìm thấy kết quả cho "${esc(clean)}".`}</div>`;
        return;
      }
      body.innerHTML = `
        <div class="cmd-list">
          ${list.map((r, i) => `
            <a class="cmd-row ${i === 0 ? 'active' : ''}" href="${r.href}">
              <span class="ml-sug-num ${r.cls || ''}">${esc(r.badge)}</span>
              <span class="cmd-row-title">${esc(r.title)}</span>
              <span class="cmd-row-sub">${esc(r.sub)}</span>
            </a>`).join('')}
          <a class="cmd-row cmd-row-all" href="#/search?q=${encodeURIComponent(clean)}">
            <span class="ml-sug-num">⌕</span>
            <span class="cmd-row-title">${isEn ? `Search all results for "${esc(clean)}"` : `Xem toàn bộ kết quả cho "${esc(clean)}"`}</span>
            <span class="cmd-row-sub">Enter ↵</span>
          </a>
        </div>`;
      activeIdx = 0;
    };

    inp.oninput = () => renderCmdBody(inp.value);
    inp.onkeydown = e => {
      const rows = [...body.querySelectorAll('.cmd-row')];
      if (e.key === 'Escape') { e.preventDefault(); closeCmdPalette(); return; }
      if (!rows.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); activeIdx = (activeIdx + 1) % rows.length; }
      else if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx = (activeIdx - 1 + rows.length) % rows.length; }
      else if (e.key === 'Enter') {
        e.preventDefault();
        const q = inp.value.trim();
        if (q) window.MLStore?.addRecentSearch(q);
        const href = rows[activeIdx]?.getAttribute('href');
        closeCmdPalette();
        if (href) location.hash = href;
        return;
      } else return;
      rows.forEach((r, i) => r.classList.toggle('active', i === activeIdx));
      rows[activeIdx]?.scrollIntoView({ block: 'nearest' });
    };

    body.onclick = e => {
      const del = e.target.closest('[data-cmd-del]');
      if (del) {
        e.preventDefault(); e.stopPropagation();
        window.MLStore?.removeRecentSearch(del.dataset.cmdDel);
        renderCmdBody(inp.value);
        return;
      }
      if (e.target.closest('[data-cmd-clear-hist]')) {
        e.preventDefault(); e.stopPropagation();
        window.MLStore?.clearRecentSearches();
        renderCmdBody(inp.value);
        return;
      }
      const fill = e.target.closest('[data-cmd-fill]');
      if (fill) {
        inp.value = fill.dataset.cmdFill;
        renderCmdBody(inp.value);
        inp.focus();
        return;
      }
      const row = e.target.closest('.cmd-row');
      if (row) {
        if (inp.value.trim()) window.MLStore?.addRecentSearch(inp.value.trim());
        closeCmdPalette();
      }
    };

    renderCmdBody('');
    cmdOverlay.classList.add('open');
    setTimeout(() => inp.focus(), 20);
  }

  document.getElementById('btnOpenCmd')?.addEventListener('click', e => {
    e.preventDefault();
    openCmdPalette();
  });

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdOverlay?.classList.contains('open')) closeCmdPalette();
      else openCmdPalette();
    } else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (tag !== 'input' && tag !== 'textarea' && !document.activeElement?.isContentEditable) {
        e.preventDefault();
        openCmdPalette();
      }
    } else if (e.key === 'Escape') {
      closeCmdPalette();
      document.getElementById('mlNotesDrawer')?.classList.remove('open');
      document.getElementById('mlSyncModal')?.classList.remove('open');
    }
  });

  /* Personal Notes Slide-Over Drawer */
  function openNotesDrawer(lesson) {
    const isEn = getLang() === 'en';
    let drawer = document.getElementById('mlNotesDrawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'mlNotesDrawer';
      drawer.className = 'notes-overlay';
      document.body.appendChild(drawer);
      drawer.addEventListener('click', e => { if (e.target === drawer) drawer.classList.remove('open'); });
    }
    const existing = window.MLStore ? window.MLStore.getNote(lesson.id) : '';
    drawer.innerHTML = `
      <div class="notes-panel" role="dialog" aria-label="Personal Notes">
        <div class="notes-head">
          <div>
            <strong>📝 ${isEn ? 'Lesson Notes' : 'Ghi chú cá nhân'}</strong>
            <small>${esc(lesson.num)} ${esc(L(lesson.title, lesson.titleEn))}</small>
          </div>
          <button type="button" class="toc-icon-btn" id="btnCloseNotes" aria-label="Close">✕</button>
        </div>
        <textarea id="notesTextarea" class="notes-ta" placeholder="${isEn ? 'Write key takeaways, formulas, or questions for this lesson... (auto-saved locally)' : 'Ghi lại ý chính, công thức cần nhớ hoặc câu hỏi cho bài học này... (tự động lưu tức thì)'}">${esc(existing)}</textarea>
        <div class="notes-foot">
          <span id="notesSavedLbl">${existing.trim() ? (isEn ? '✓ Saved locally' : '✓ Đã lưu trên máy') : (isEn ? 'Auto-saves as you type' : 'Tự động lưu khi bạn gõ')}</span>
          <button type="button" class="btn btn-ghost btn-sm" id="btnClearNote">${isEn ? 'Clear' : 'Xóa ghi chú'}</button>
        </div>
      </div>`;
    drawer.classList.add('open');

    const ta = drawer.querySelector('#notesTextarea');
    const lbl = drawer.querySelector('#notesSavedLbl');
    const syncNoteBtn = has => {
      const b = document.getElementById('btnOpenNotes');
      if (b) {
        b.classList.toggle('is-active', has);
        b.textContent = `📝 ${isEn ? 'Notes' : 'Ghi chú'}${has ? ' •' : ''}`;
      }
    };
    ta.addEventListener('input', () => {
      window.MLStore?.saveNote(lesson.id, ta.value);
      syncNoteBtn(Boolean(ta.value.trim()));
      if (lbl) lbl.textContent = isEn ? '✓ Saved' : '✓ Đã lưu';
    });
    drawer.querySelector('#btnClearNote')?.addEventListener('click', () => {
      ta.value = '';
      window.MLStore?.saveNote(lesson.id, '');
      syncNoteBtn(false);
      if (lbl) lbl.textContent = isEn ? 'Cleared' : 'Đã xóa ghi chú';
    });
    drawer.querySelector('#btnCloseNotes')?.addEventListener('click', () => drawer.classList.remove('open'));
    setTimeout(() => ta.focus(), 40);
  }

  /* Cloud Sync and Offline Backup Modal */
  function openSyncModal() {
    const isEn = getLang() === 'en';
    let modal = document.getElementById('mlSyncModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'mlSyncModal';
      modal.className = 'cmd-overlay';
      document.body.appendChild(modal);
      modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
    }
    const stats = getProgressStats();
    const bmCnt = window.MLStore ? window.MLStore.getBookmarks().size : 0;
    const noteCnt = window.MLStore ? Object.keys(window.MLStore.getNotesMap()).length : 0;
    const quizCnt = window.MLStore ? Object.keys(window.MLStore.getQuizScores()).length : 0;
    const cfg = window.MLStore ? window.MLStore.getConfig() : { url: '', anonKey: '' };
    const sess = window.MLStore ? window.MLStore.getSession() : null;

    modal.innerHTML = `
      <div class="sync-box" role="dialog" aria-modal="true" aria-label="Backup and Cloud Sync">
        <div class="notes-head">
          <div>
            <strong>☁ ${isEn ? 'Study Data: Backup and Cloud Sync' : 'Sao lưu và Đồng bộ dữ liệu học tập'}</strong>
            <small>${isEn ? 'Local-first (works 100% offline) + optional Supabase Free Tier' : 'Lưu tức thì trên trình duyệt (offline 100%) + tùy chọn đồng bộ Supabase miễn phí'}</small>
          </div>
          <button type="button" class="toc-icon-btn" id="btnCloseSync" aria-label="Close">✕</button>
        </div>

        <div class="sync-stats">
          <div><strong>${stats.doneCount}/${stats.total}</strong><span>${isEn ? 'Completed' : 'Bài đã xong'}</span></div>
          <div><strong>${bmCnt}</strong><span>${isEn ? 'Bookmarks' : 'Bài đã lưu'}</span></div>
          <div><strong>${noteCnt}</strong><span>${isEn ? 'Notes' : 'Ghi chú'}</span></div>
          <div><strong>${quizCnt}</strong><span>${isEn ? 'Quizzes' : 'Quiz đã làm'}</span></div>
        </div>

        <div class="sync-sec">
          <h3>${isEn ? '1. Offline Backup (JSON File)' : '1. Sao lưu ngoại tuyến (File JSON)'}</h3>
          <p>${isEn ? 'Export all progress, bookmarks, notes, and quiz scores to move between devices without an account.' : 'Xuất toàn bộ tiến độ, bài đã lưu, ghi chú và điểm trắc nghiệm sang file JSON để chuyển máy không cần tài khoản.'}</p>
          <div class="sync-actions">
            <button type="button" class="btn btn-primary btn-sm" id="btnExportJson">↓ ${isEn ? 'Export Backup (.json)' : 'Tải file sao lưu (.json)'}</button>
            <label class="btn btn-ghost btn-sm" style="cursor:pointer">
              ↑ ${isEn ? 'Import Backup (.json)' : 'Khôi phục từ file (.json)'}
              <input type="file" id="inpImportJson" accept=".json,application/json" style="display:none">
            </label>
          </div>
          <div class="sync-msg" id="syncLocalMsg"></div>
        </div>

        <details class="sync-sec sync-cloud-det" ${sess ? 'open' : ''}>
          <summary>${isEn ? '2. Optional Free Cloud Sync (Supabase)' : '2. Tùy chọn đồng bộ đám mây miễn phí (Supabase)'} ${sess ? '· ✓ Connected' : ''}</summary>
          <div class="sync-cloud-body">
            ${sess && sess.user ? `
              <p class="sync-ok">✓ ${isEn ? 'Signed in as' : 'Đang đồng bộ tài khoản'}: <b>${esc(sess.user.email || sess.user.id)}</b></p>
              <div class="sync-actions">
                <button type="button" class="btn btn-primary btn-sm" id="btnPullCloud">↻ ${isEn ? 'Pull from Cloud' : 'Tải dữ liệu từ Cloud'}</button>
                <button type="button" class="btn btn-ghost btn-sm" id="btnLogoutCloud">${isEn ? 'Sign out' : 'Đăng xuất'}</button>
              </div>
            ` : `
              <p>${isEn ? 'Paste your free Supabase Project URL và Anon Key (run supabase/schema.sql once in SQL Editor), then sign in via Magic Link:' : 'Nhập Supabase Project URL và Anon Key miễn phí (chạy sẵn file supabase/schema.sql), sau đó đăng nhập bằng Email Magic Link:'}</p>
              <div class="sync-form">
                <input type="url" id="sbUrlInp" placeholder="https://your-project.supabase.co" value="${esc(cfg.url || '')}">
                <input type="text" id="sbKeyInp" placeholder="Supabase Anon Public Key" value="${esc(cfg.anonKey || '')}">
                <div class="sync-row">
                  <input type="email" id="sbEmailInp" placeholder="${isEn ? 'Your email for Magic Link' : 'Email nhận liên kết đăng nhập'}">
                  <button type="button" class="btn btn-primary btn-sm" id="btnSbMagic">${isEn ? 'Send Link' : 'Gửi Magic Link'}</button>
                </div>
              </div>
            `}
            <div class="sync-msg" id="syncCloudMsg"></div>
          </div>
        </details>
      </div>`;

    modal.classList.add('open');
    modal.querySelector('#btnCloseSync')?.addEventListener('click', () => modal.classList.remove('open'));
    modal.querySelector('#btnExportJson')?.addEventListener('click', () => {
      window.MLStore?.exportBackupJson();
      const m = modal.querySelector('#syncLocalMsg');
      if (m) m.textContent = isEn ? '✓ Backup file downloaded.' : '✓ Đã tải xuống file sao lưu JSON.';
    });
    modal.querySelector('#inpImportJson')?.addEventListener('change', ev => {
      const f = ev.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          window.MLStore?.importBackupJson(String(reader.result || ''));
          const m = modal.querySelector('#syncLocalMsg');
          if (m) m.textContent = isEn ? '✓ Restored successfully! Refreshing view...' : '✓ Khôi phục thành công! Đang cập nhật giao diện...';
          setTimeout(() => { modal.classList.remove('open'); route(); }, 700);
        } catch {
          const m = modal.querySelector('#syncLocalMsg');
          if (m) m.textContent = isEn ? '✕ Invalid JSON backup file.' : '✕ File JSON không hợp lệ.';
        }
      };
      reader.readAsText(f);
    });
    modal.querySelector('#btnSbMagic')?.addEventListener('click', async () => {
      const url = modal.querySelector('#sbUrlInp')?.value.trim();
      const key = modal.querySelector('#sbKeyInp')?.value.trim();
      const email = modal.querySelector('#sbEmailInp')?.value.trim();
      const m = modal.querySelector('#syncCloudMsg');
      if (!url || !key || !email) {
        if (m) m.textContent = isEn ? 'Please enter URL, Anon Key, and Email.' : 'Vui lòng nhập đủ Supabase URL, Anon Key và Email.';
        return;
      }
      window.MLStore?.saveConfig(url, key);
      try {
        await window.MLStore.sendMagicLink(email);
        if (m) m.textContent = isEn ? '✓ Magic Link sent! Check your email inbox.' : '✓ Đã gửi Magic Link! Hãy mở hộp thư email để xác nhận.';
      } catch (err) {
        if (m) m.textContent = `✕ ${err.message}`;
      }
    });
    modal.querySelector('#btnPullCloud')?.addEventListener('click', async () => {
      const ok = await window.MLStore?.pullAllFromCloud();
      const m = modal.querySelector('#syncCloudMsg');
      if (m) m.textContent = ok ? (isEn ? '✓ Synced from Cloud!' : '✓ Đã đồng bộ dữ liệu từ Cloud!') : (isEn ? '✕ Could not reach Cloud.' : '✕ Không thể kết nối Cloud.');
      if (ok) setTimeout(() => { modal.classList.remove('open'); route(); }, 600);
    });
    modal.querySelector('#btnLogoutCloud')?.addEventListener('click', () => {
      window.MLStore?.clearSession();
      openSyncModal();
    });
  }

  document.getElementById('btnSyncModal')?.addEventListener('click', openSyncModal);
  document.querySelectorAll('[data-foot-cmd]').forEach(b => b.addEventListener('click', openCmdPalette));
  document.querySelectorAll('[data-foot-sync]').forEach(b => b.addEventListener('click', openSyncModal));
  document.querySelectorAll('[data-foot-lang]').forEach(b => b.addEventListener('click', () => {
    setLang(getLang() === 'vi' ? 'en' : 'vi');
    applyLangChrome();
    route();
  }));
  document.querySelectorAll('[data-foot-theme]').forEach(b => b.addEventListener('click', () => {
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
    if (window.MLVizV2) window.MLVizV2.mountAll(app);
  }));

  /* ===================== ROUTER ===================== */
  function setActiveNav(key) {
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === key));
  }

  function route() {
    hideSuggest();
    hidePopover();
    closeCmdPalette();
    if (scrollSpyCleanup) { scrollSpyCleanup(); scrollSpyCleanup = null; }
    if (landingCleanup) { landingCleanup(); landingCleanup = null; }
    if (window.MLVizV2) window.MLVizV2.clearTimers();
    if (window.LensaUI) window.LensaUI.cleanup();

    const raw = (location.hash || '#/').slice(1);
    const [pathPart, qs] = raw.split('?');
    const parts = pathPart.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
    const params = new URLSearchParams(qs || '');

    window.scrollTo(0, 0);
    if (!parts.length) { setActiveNav('home'); renderLanding(params.get('sec') || ''); return; }

    switch (parts[0]) {
      case 'lessons': {
        setActiveNav('lessons');
        const gParam = params.get('group');
        const pParam = params.get('part');
        let targetId = '';
        if (gParam) {
          const gParts = ML.parts.filter(p => p.group === gParam);
          const firstInGrp = ML.lessons.find(l => gParts.some(p => p.id === l.part));
          if (firstInGrp) {
            userOpenedGroups.add(gParam);
            targetId = firstInGrp.id;
          }
        } else if (pParam) {
          const pObj = partById[pParam];
          const firstInPart = ML.lessons.find(l => l.part === pParam);
          if (firstInPart) {
            if (pObj && pObj.group) userOpenedGroups.add(pObj.group);
            targetId = firstInPart.id;
          }
        } else {
          userOpenedGroups.clear();
          const last = window.MLStore?.getLastRead();
          targetId = (last && lessonById[last.lessonId]) ? last.lessonId : (ML.lessons[0]?.id || 'bai-0');
        }
        renderLesson(targetId || ML.lessons[0]?.id || 'bai-0', '');
        break;
      }
      case 'lesson':
        setActiveNav('lessons');
        renderLesson(parts[1], params.get('sec') || '');
        break;
      case 'explainers':
      case 'visuals':
        setActiveNav('explainers');
        if (window.LensaUI) {
          window.LensaUI.mountWorkspace(app, {
            slug: parts[1] || '',
            tab: params.get('tab') || (parts[1] ? 'explainers' : 'tracks'),
            track: params.get('track') || '',
            path: params.get('path') || '',
            game: params.get('game') || ''
          });
        }
        break;
      case 'syllabus':
      case 'docs':
        setActiveNav('syllabus');
        renderSyllabus();
        break;
      case 'search':
        setActiveNav('');
        renderSearch(params.get('q') || '', params.get('tab') || '');
        break;
      default:
        setActiveNav('home');
        renderLanding();
    }
  }

  window.addEventListener('hashchange', route);
  route();
})();
