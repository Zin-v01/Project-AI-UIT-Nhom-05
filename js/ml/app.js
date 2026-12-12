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
    const navSyl = document.querySelector('[data-i18n="nav_syllabus"]');
    if (navHome) navHome.textContent = isEn ? 'Home' : 'Trang chủ';
    if (navLessons) navLessons.textContent = isEn ? 'Lessons' : 'Bài học';
    if (navSyl) navSyl.textContent = isEn ? 'Syllabus' : 'Đề Cương';
    const footDict = {
      foot_sub: isEn ? 'Machine Learning (CS114)' : 'Máy Học (Machine Learning · CS114)',
      foot_desc: isEn
        ? 'Artificial Intelligence course project (CS106.G11.CN2.TTNT) by Group 05 building a bilingual Machine Learning platform with KaTeX math, interactive diagrams, PyTorch notebooks, and Slides export.'
        : 'Đồ án môn Trí tuệ nhân tạo (CS106.G11.CN2.TTNT) xây dựng hệ thống học tập tương tác song ngữ Việt–Anh cho môn Máy Học (Machine Learning), tích hợp công thức KaTeX, hình vẽ trực quan, mã nguồn PyTorch và công cụ xuất Slides/Notebook.',
      foot_nav_title: isEn ? 'Navigation' : 'Điều hướng',
      foot_notation: isEn ? 'Mathematical Notation' : 'Ký hiệu toán học',
      foot_refs: isEn ? 'References' : 'Tài liệu tham khảo',
      foot_team_title: isEn ? 'Group 05 · AI Project' : 'Nhóm 05 · Đồ án TTNT',
      foot_advisor_lbl: isEn ? 'Advisor:' : 'GVHD:',
      foot_leader: isEn ? 'Leader' : 'Nhóm trưởng',
      foot_tools_title: isEn ? 'Study Tools' : 'Tiện ích học tập',
      foot_cmd: isEn ? 'Quick Search (Ctrl + K)' : 'Tra cứu nhanh (Ctrl + K)',
      foot_sync: isEn ? 'Backup and Cloud Sync' : 'Sao lưu và Đồng bộ dữ liệu',
      foot_lang: isEn ? 'Switch Language (VI / EN)' : 'Chuyển ngôn ngữ (VI / EN)',
      foot_theme: isEn ? 'Light / Dark Mode' : 'Chế độ Sáng / Tối',
      foot_copy: isEn ? 'Artificial Intelligence Course Project · Group 05 · Advisor: Assoc. Prof. Dr. Nguyễn Đình Hiển' : 'Đồ án môn Trí tuệ nhân tạo · Nhóm 05 · GVHD: PGS.TS. Nguyễn Đình Hiển',
      foot_credit: isEn ? 'Course: Machine Learning' : 'Môn học: Máy Học (Machine Learning)'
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
  function getProgressStats() {
    const done = getDoneSet();
    const total = ML.lessons.length;
    const doneCount = ML.lessons.filter(l => done.has(l.id)).length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;
    const nextUnread = ML.lessons.find(l => !done.has(l.id)) || ML.lessons[0];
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
    // 4. Gắn link trực tiếp cho trích dẫn tài liệu tham khảo [1]..[28]
    const refs = ML.references || {};
    safe = safe.replace(/\[(\d{1,2})\]/g, (m, num) => {
      const r = refs[Number(num)];
      if (!r) return m;
      return `<a class="ref-link" href="${esc(r.url)}" target="_blank" rel="noopener" title="[${num}] ${esc(r.title)}">[${num}]</a>`;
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

  /* ===================== 0. TRANG CHỦ HIỆN ĐẠI, ĐƠN GIẢN, DỄ TIẾP CẬN (PHONG CÁCH NỀN TẢNG HỌC TRỰC TUYẾN) ===================== */
  function renderLanding() {
    const isEn = getLang() === 'en';
    const totalLessons = ML.lessons.length;
    const totalChapters = ML.parts.length;

    const trackDesc = {
      'grp-preface':  { vi: 'Nhập môn ML, cài đặt môi trường, Python/NumPy và ký hiệu toán học.', en: 'ML pipeline, Python/NumPy setup, and mathematical notation.' },
      'grp-basics':   { vi: 'Kiến thức cơ sở, Hồi quy, Phân loại, MLP, Tính toán DL, CNN và Chuỗi.', en: 'Preliminaries, Linear models, MLPs, Computation, CNNs, and Sequences.' },
      'grp-advanced': { vi: 'Tối ưu hóa (AdamW, Muon), Attention, Transformers, SSM, RL, GAN và Diffusion.', en: 'Optimization, Attention, Transformers, SSMs, RL, GANs, and Diffusion.' },
      'grp-llm':      { vi: 'Word2Vec, GloVe, Subword, Tiền huấn luyện và Tinh chỉnh BERT, Sentiment và NLI.', en: 'word2vec, GloVe, Subwords, BERT Pretraining, Sentiment, and NLI.' },
      'grp-img':      { vi: 'Tăng cường ảnh, Fine-Tuning, Anchor Box, SSD, R-CNN, U-Net, FCN và Style Transfer.', en: 'Augmentation, Fine-Tuning, Anchors, SSD, R-CNNs, U-Net, FCN, and Style Transfer.' },
      'grp-math':     { vi: 'Đại số tuyến tính, Giải tích và AD, Tối ưu, Xác suất, Lý thuyết thông tin và ODE/SDE.', en: 'Linear Algebra, Calculus and AD, Optimization, Probability, Info Theory, and ODEs/SDEs.' },
      'grp-tools':    { vi: 'Jupyter, Colab/Kaggle, GPU/Cloud, Huấn luyện phân tán, Serving và API.', en: 'Notebooks, Colab/Kaggle, Cloud GPUs, Distributed Training, and Serving.' },
      'grp-attic':    { vi: 'Quá trình Gauss (GP), Tối ưu siêu tham số (ASHA) và Hệ thống gợi ý (MF, BPR, DeepFM).', en: 'Gaussian Processes, Hyperparameter Optimization (ASHA), and Recommender Systems.' }
    };

    const featuredIds = ['bai-2b', 'bai-2d', 'd2l-6-6', 'd2l-8-4', 'bai-19b', 'd2l-28-1'];
    const featuredLessons = featuredIds.map(id => lessonById[id]).filter(Boolean);
    const mainGroups = (ML.groups || []).filter(g => g.id !== 'grp-refs');
    const prog = getProgressStats();
    const lastRead = window.MLStore?.getLastRead();
    const resumeLesson = (lastRead && lessonById[lastRead.lessonId]) ? lessonById[lastRead.lessonId] : prog.nextUnread;
    const isResuming = Boolean(lastRead && lessonById[lastRead.lessonId]);

    const resumeId = resumeLesson ? resumeLesson.id : 'bai-2b';
    const resumePart = resumeLesson ? (partById[resumeLesson.part] || null) : null;
    const ctaLabel = isResuming
      ? (isEn ? 'Continue learning' : 'Tiếp tục học')
      : (prog.doneCount > 0 ? (isEn ? 'Continue learning' : 'Tiếp tục học') : (isEn ? 'Start learning' : 'Bắt đầu học'));
    const ringR = 26;
    const ringC = 2 * Math.PI * ringR;
    const ringOff = ringC * (1 - prog.pct / 100);
    const quickTopics = isEn
      ? ['Linear Regression', 'CNN', 'Transformer', 'Backpropagation', 'SVM', 'PCA']
      : ['Hồi quy tuyến tính', 'CNN', 'Transformer', 'Lan truyền ngược', 'SVM', 'PCA'];

    app.innerHTML = `
      <div class="hm-home">
        <!-- HERO -->
        <section class="hm-hero">
          <div class="hm-wrap hm-hero-grid">
            <div class="hm-hero-main">
              <span class="hm-eyebrow">${isEn ? 'Machine Learning · CS114' : 'Học Máy · CS114'}</span>
              <h1>${isEn ? 'Machine Learning and Deep Learning' : 'Học máy và Học Sâu'}</h1>
              <p class="hm-sub">${isEn
                ? 'Articles on machine learning and deep learning from fundamentals to advanced topics, with visual illustrations and reference code in PyTorch, TensorFlow, JAX, MXNet.'
                : 'Bài viết về học máy, học sâu cơ bản đến nâng cao, hình minh họa trực quan và code tham khảo PyTorch, TensorFlow, JAX, MXNet.'}</p>

              <div class="hm-cta-row">
                <a class="hm-btn hm-btn-primary" href="#/lesson/${resumeId}">${ctaLabel} →</a>
                <a class="hm-btn hm-btn-ghost" href="#/syllabus">${isEn ? 'View syllabus' : 'Xem đề cương'}</a>
              </div>

              <form class="hm-search" id="ocwHeroSearch" autocomplete="off">
                <span class="hm-search-ic" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                </span>
                <input type="search" id="ocwSearchInput" placeholder="${isEn ? 'What do you want to learn today?' : 'Hôm nay bạn muốn học gì?'}" autocomplete="off">
                <button type="submit" class="hm-search-btn">${isEn ? 'Search' : 'Tìm kiếm'}</button>
                <div class="ml-suggest rf-suggest" id="ocwSuggest"></div>
              </form>
              <div class="hm-quick">
                <span>${isEn ? 'Popular:' : 'Phổ biến:'}</span>
                ${quickTopics.map(t => `<a href="#/search?q=${encodeURIComponent(t)}">${esc(t)}</a>`).join('')}
              </div>
            </div>

            <aside class="hm-resume">
              <div class="hm-resume-top">
                <svg class="hm-ring" width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
                  <circle cx="32" cy="32" r="${ringR}" class="hm-ring-bg"></circle>
                  <circle cx="32" cy="32" r="${ringR}" class="hm-ring-fg" stroke-dasharray="${ringC.toFixed(2)}" stroke-dashoffset="${ringOff.toFixed(2)}"></circle>
                  <text x="32" y="36" text-anchor="middle">${prog.pct}%</text>
                </svg>
                <div>
                  <div class="hm-resume-lbl">${isEn ? 'Your progress' : 'Tiến độ của bạn'}</div>
                  <div class="hm-resume-cnt"><strong>${prog.doneCount}</strong> / ${prog.total} ${isEn ? 'lessons' : 'bài học'}</div>
                </div>
              </div>
              <div class="hm-resume-next">
                <span class="hm-resume-kicker">${isResuming ? (isEn ? 'Pick up where you left off' : 'Tiếp tục từ chỗ đang đọc') : (isEn ? 'Recommended next' : 'Bài nên học tiếp')}</span>
                <a class="hm-resume-lesson" href="#/lesson/${resumeId}">
                  <span class="hm-resume-num">${resumeLesson ? esc(resumeLesson.num) : '1.1'}</span>
                  <span class="hm-resume-title">${resumeLesson ? esc(L(resumeLesson.title, resumeLesson.titleEn)) : ''}</span>
                </a>
                ${resumePart ? `<span class="hm-resume-part">${esc(L(resumePart.title, resumePart.titleEn))}</span>` : ''}
              </div>
              <a class="hm-btn hm-btn-primary hm-btn-block" href="#/lesson/${resumeId}">${ctaLabel} →</a>
              <ul class="hm-facts">
                <li><strong>${totalLessons}</strong><span>${isEn ? 'lessons' : 'bài học'}</span></li>
                <li><strong>${totalChapters}</strong><span>${isEn ? 'chapters' : 'chương'}</span></li>
                <li><strong>4</strong><span>frameworks</span></li>
              </ul>
            </aside>
          </div>
        </section>

        <!-- HOW IT WORKS -->
        <section class="hm-section">
          <div class="hm-wrap">
            <div class="hm-sec-head hm-center">
              <h2>${isEn ? 'How you will learn' : 'Cách bạn sẽ học'}</h2>
              <p>${isEn ? 'Each lesson follows the same simple rhythm, so you always know what to do next.' : 'Mọi bài học đều theo cùng một nhịp đơn giản để bạn luôn biết bước tiếp theo.'}</p>
            </div>
            <div class="hm-steps">
              <div class="hm-step">
                <span class="hm-step-n">1</span>
                <h3>${isEn ? 'Read the concept' : 'Đọc khái niệm'}</h3>
                <p>${isEn ? 'Short explanations with figures and formulas rendered clearly in KaTeX.' : 'Giải thích ngắn gọn kèm hình vẽ và công thức toán hiển thị rõ ràng.'}</p>
              </div>
              <div class="hm-step">
                <span class="hm-step-n">2</span>
                <h3>${isEn ? 'Study the code' : 'Xem mã tham khảo'}</h3>
                <p>${isEn ? 'Switch between PyTorch, TensorFlow, JAX and MXNet, or open the notebook.' : 'Chuyển nhanh giữa PyTorch, TensorFlow, JAX, MXNet hoặc tải notebook về chạy.'}</p>
              </div>
              <div class="hm-step">
                <span class="hm-step-n">3</span>
                <h3>${isEn ? 'Practice and review' : 'Luyện tập và ôn lại'}</h3>
                <p>${isEn ? 'Exercises, quizzes, slides and notes help you remember what matters.' : 'Bài tập, trắc nghiệm, slides và ghi chú giúp ghi nhớ kiến thức cốt lõi.'}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- LEARNING PATH -->
        <section class="hm-section hm-section-alt">
          <div class="hm-wrap">
            <div class="hm-sec-head">
              <div>
                <h2>${isEn ? 'Learning path' : 'Lộ trình học'}</h2>
                <p>${isEn ? 'Start from the basics and move forward at your own pace.' : 'Bắt đầu từ nền tảng và tiến lên theo tốc độ của riêng bạn.'}</p>
              </div>
              <a class="hm-more" href="#/lessons">${isEn ? 'All lessons' : 'Tất cả bài học'} →</a>
            </div>
            <div class="hm-path">
              ${mainGroups.map((grp, gi) => {
                const gParts = ML.parts.filter(p => p.group === grp.id);
                const gLessons = ML.lessons.filter(l => gParts.some(p => p.id === l.part));
                const gDone = gLessons.filter(l => prog.done.has(l.id)).length;
                const gPct = gLessons.length ? Math.round((gDone / gLessons.length) * 100) : 0;
                const d = trackDesc[grp.id] || { vi: '', en: '' };
                const firstCode = gParts[0] ? L(gParts[0].code, gParts[0].codeEn) : '';
                const lastCode = gParts.length > 1 ? L(gParts[gParts.length - 1].code, gParts[gParts.length - 1].codeEn) : '';
                const rangeLabel = lastCode && firstCode !== lastCode
                  ? `Ch. ${firstCode}–${lastCode}`
                  : (firstCode === 'Mở đầu' || firstCode === 'Preface' ? firstCode : `Ch. ${firstCode}`);
                const levelLbl = gi <= 1
                  ? (isEn ? 'Beginner' : 'Cơ bản')
                  : (gi <= 4 ? (isEn ? 'Intermediate' : 'Trung cấp') : (isEn ? 'Advanced' : 'Nâng cao'));
                return `
                  <a class="hm-track" href="#/lessons?group=${encodeURIComponent(grp.id)}">
                    <span class="hm-track-n">${String(gi + 1).padStart(2, '0')}</span>
                    <div class="hm-track-body">
                      <div class="hm-track-meta">
                        <span>${esc(rangeLabel)}</span>
                        <span class="hm-dot"></span>
                        <span>${gLessons.length} ${isEn ? 'lessons' : 'bài'}</span>
                        <span class="hm-level">${levelLbl}</span>
                      </div>
                      <h3>${renderGrpTitle(grp)}</h3>
                      <p>${esc(isEn ? d.en : d.vi)}</p>
                      <div class="hm-track-prog">
                        <div class="hm-track-bar"><div style="width:${gPct}%"></div></div>
                        <span>${gDone}/${gLessons.length}</span>
                      </div>
                    </div>
                    <span class="hm-track-arrow" aria-hidden="true">→</span>
                  </a>`;
              }).join('')}
            </div>
          </div>
        </section>

        <!-- FEATURED LESSONS -->
        <section class="hm-section">
          <div class="hm-wrap">
            <div class="hm-sec-head">
              <div>
                <h2>${isEn ? 'Popular lessons' : 'Bài học nổi bật'}</h2>
                <p>${isEn ? 'Good starting points chosen from across the course.' : 'Những điểm khởi đầu tốt được chọn từ toàn bộ khóa học.'}</p>
              </div>
            </div>
            <div class="hm-feat-grid">
              ${featuredLessons.map(l => {
                const pObj = partById[l.part] || { title: '', titleEn: '' };
                const isDone = prog.done.has(l.id);
                return `
                  <a class="hm-feat ${isDone ? 'is-done' : ''}" href="#/lesson/${l.id}">
                    <div class="hm-feat-top">
                      <span class="hm-feat-num">${esc(l.num)}</span>
                      ${isDone ? `<span class="hm-feat-done" title="${isEn ? 'Completed' : 'Đã hoàn thành'}">${renderTickSvg(true)}</span>` : ''}
                    </div>
                    <strong>${esc(L(l.title, l.titleEn))}</strong>
                    <span class="hm-feat-part">${esc(L(pObj.title, pObj.titleEn))}</span>
                  </a>`;
              }).join('')}
            </div>
          </div>
        </section>

        <!-- FEATURES -->
        <section class="hm-section hm-section-alt">
          <div class="hm-wrap">
            <div class="hm-feature-grid">
              <div class="hm-feature">
                <span class="hm-feature-ic">VI/EN</span>
                <h3>${isEn ? 'Bilingual' : 'Song ngữ'}</h3>
                <p>${isEn ? 'Switch between Vietnamese and English at any time.' : 'Chuyển đổi Tiếng Việt và Tiếng Anh bất cứ lúc nào.'}</p>
              </div>
              <div class="hm-feature">
                <span class="hm-feature-ic">&lt;/&gt;</span>
                <h3>${isEn ? 'Four frameworks' : 'Bốn framework'}</h3>
                <p>${isEn ? 'Reference code for PyTorch, TensorFlow, JAX and MXNet.' : 'Mã tham khảo cho PyTorch, TensorFlow, JAX và MXNet.'}</p>
              </div>
              <div class="hm-feature">
                <span class="hm-feature-ic">▤</span>
                <h3>Slides, PDF, Notebook</h3>
                <p>${isEn ? 'View slides in the browser or download PowerPoint, LaTeX and notebooks.' : 'Xem slides ngay trên web hoặc tải PowerPoint, LaTeX và notebook.'}</p>
              </div>
              <div class="hm-feature">
                <span class="hm-feature-ic">✓</span>
                <h3>${isEn ? 'Track your progress' : 'Theo dõi tiến độ'}</h3>
                <p>${isEn ? 'Lessons are ticked automatically when you reach the end.' : 'Bài học tự động được đánh dấu khi bạn đọc đến cuối trang.'}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- CTA BAND -->
        <section class="hm-cta-band">
          <div class="hm-wrap hm-cta-inner">
            <div>
              <h2>${isEn ? 'Ready to begin?' : 'Sẵn sàng bắt đầu?'}</h2>
              <p>${isEn ? 'Open the first lesson and learn at your own pace.' : 'Mở bài học đầu tiên và học theo tốc độ của bạn.'}</p>
            </div>
            <div class="hm-cta-row">
              <a class="hm-btn hm-btn-light" href="#/lesson/${resumeId}">${ctaLabel} →</a>
              <a class="hm-btn hm-btn-outline-light" href="#/lessons">${isEn ? 'Browse lessons' : 'Xem mục lục'}</a>
            </div>
          </div>
        </section>
      </div>
    `;

    const ocwInput = document.getElementById('ocwSearchInput');
    const ocwSugBox = document.getElementById('ocwSuggest');
    let ocwIdx = -1;
    const hideOcwSug = () => { if (ocwSugBox) ocwSugBox.classList.remove('open'); ocwIdx = -1; };

    ocwInput?.addEventListener('input', () => {
      const q = ocwInput.value.trim();
      const list = SearchEngine.suggest(q, 8);
      if (!q || !list.length) { hideOcwSug(); return; }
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
    sc.src = `${file}?v=20261212h`;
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
    const embeddedVizId = window.MLVizV2 ? window.MLVizV2.LESSON_TO_VIZ[lesson.id] : '';
    let activeFw = getActiveFw();

    let cellCounter = 0;
    let eqSeq = 0;
    const chapPrefix = String(lesson.num || '').replace(/[^\d.]/g, '') || String(Math.floor(lesson.chapter || 1));
    const renderBlocks = blocks => (blocks || []).map(b => {
      if (b.type === 'p') return `<p class="ml-p">${renderRichText(L(b.text, b.textEn))}</p>`;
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
    const embeddedVizHtml = embeddedVizId ? `
      <section class="v2-embed-sec">
        <div data-viz-v2="${esc(embeddedVizId)}"></div>
      </section>` : '';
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

          ${sectionsHtml}

          ${embeddedVizHtml}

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

        ${res.expansions.length ? `
          <div class="sr-exp-bar">
            <span>Từ khóa mở rộng:</span>
            ${res.expansions.map(x => `<a class="qs-chip" href="#/search?q=${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}
          </div>` : ''}

        <div class="sr-tabs">
          <a class="ml-pill ${tab === 'all' ? 'active' : ''}" href="${tabHref('all')}">Tất cả (${totalFound})</a>
          <a class="ml-pill ${tab === 'lesson' ? 'active' : ''}" href="${tabHref('lesson')}">1. Nội dung bài học (${res.lessons.length})</a>
          <a class="ml-pill ${tab === 'concept' ? 'active' : ''}" href="${tabHref('concept')}">2a. Khái niệm (${res.concepts.length})</a>
          <a class="ml-pill ${tab === 'property' ? 'active' : ''}" href="${tabHref('property')}">2b. Tính chất (${res.properties.length})</a>
          <a class="ml-pill ${tab === 'exercise' ? 'active' : ''}" href="${tabHref('exercise')}">2c. Bài tập &amp; Phương pháp giải (${res.exercises.length})</a>
          <a class="ml-pill ${tab === 'related' ? 'active' : ''}" href="${tabHref('related')}">3. Kiến thức liên quan (${prereqs.length + related.length})</a>
        </div>

        ${totalFound === 0 ? `
          <div class="ml-panel">
            <p style="margin:0 0 10px;color:var(--text-soft)">Không tìm thấy kết quả cho "<strong>${esc(query)}</strong>". Thử các từ khóa phổ biến:</p>
            <div class="home-quick-search">
              ${['CNN', 'Transformer', 'RNN', 'Deep Learning', 'Linear Regression', 'Sigmoid', 'Overfitting', 'SVM', 'PCA', 'GAN'].map(kw =>
                `<a class="qs-chip" href="#/search?q=${encodeURIComponent(kw)}">${kw}</a>`
              ).join('')}
            </div>
          </div>` : ''}

        <!-- NGUYÊN TẮC 1: TRA CỨU THEO NỘI DUNG BÀI HỌC -->
        ${showLessons && res.lessons.length ? `
          <section class="sr-section">
            <div class="sr-sec-head">
              <span class="sr-sec-num">1</span>
              <h2>Tra cứu theo nội dung bài học</h2>
            </div>
            <div class="sr-lesson-grid">
              ${res.lessons.map(l => `
                <a class="sr-lesson-card" href="${l.href}">
                  <span class="tag tag-blue">${esc(l.label)}</span>
                  <strong>${esc(l.title)}</strong>
                  <small>${esc(l.sub)}</small>
                </a>
              `).join('')}
            </div>
          </section>` : ''}

        <!-- NGUYÊN TẮC 2: TRA CỨU THEO PHÂN LOẠI KIẾN THỨC -->
        ${(showConcept && res.concepts.length) || (showProperty && res.properties.length) || (showExercise && res.exercises.length) ? `
          <section class="sr-section">
            <div class="sr-sec-head">
              <span class="sr-sec-num">2</span>
              <h2>Tra cứu theo phân loại kiến thức</h2>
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

        <!-- NGUYÊN TẮC 3: TRA CỨU THEO KIẾN THỨC LIÊN QUAN -->
        ${showRelated && (prereqs.length || related.length) ? `
          <section class="sr-section">
            <div class="sr-sec-head">
              <span class="sr-sec-num">3</span>
              <h2>Tra cứu theo kiến thức liên quan</h2>
            </div>
            <div class="sr-rel-flow">
              ${prereqs.length ? `
                <div class="sr-rel-col">
                  <div class="sr-rel-col-head">Kiến thức tiên quyết (Nên học trước)</div>
                  ${prereqs.map(t => `
                    <a class="sr-rel-node" href="#/lesson/${t.lessonId}">
                      <strong>${esc(t.title)}</strong>
                      <span>Mở bài học →</span>
                    </a>
                  `).join('')}
                </div>` : ''}

              ${res.matchedTopics.length ? `
                <div class="sr-rel-col sr-rel-center">
                  <div class="sr-rel-col-head">Chủ đề đang tra cứu</div>
                  ${res.matchedTopics.map(t => `
                    <a class="sr-rel-node is-center" href="#/lesson/${t.lessonId}">
                      <strong>${esc(t.title)}</strong>
                      <span>Đi tới bài chính →</span>
                    </a>
                  `).join('')}
                </div>` : ''}

              ${related.length ? `
                <div class="sr-rel-col">
                  <div class="sr-rel-col-head">Kiến thức liên quan &amp; Mở rộng</div>
                  ${related.map(t => `
                    <a class="sr-rel-node" href="#/lesson/${t.lessonId}">
                      <strong>${esc(t.title)}</strong>
                      <span>Khám phá tiếp →</span>
                    </a>
                  `).join('')}
                </div>` : ''}
            </div>
          </section>` : ''}
      </div>
    `;
  }

  /* ===================== AUTOCOMPLETE và SỰ KIỆN TOÀN CỤC ===================== */
  let sugIdx = -1;
  const hideSuggest = () => { suggestBox.classList.remove('open'); sugIdx = -1; };

  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim();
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
            <div class="cmd-sec-lbl">${isEn ? 'Recent Searches' : 'Tìm kiếm gần đây'}</div>
            <div class="cmd-chips">
              ${recent.map(r => `<button type="button" class="cmd-chip" data-cmd-fill="${esc(r)}">${esc(r)}</button>`).join('')}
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
  document.querySelector('[data-foot-cmd]')?.addEventListener('click', openCmdPalette);
  document.querySelector('[data-foot-sync]')?.addEventListener('click', openSyncModal);
  document.querySelector('[data-foot-lang]')?.addEventListener('click', () => {
    setLang(getLang() === 'vi' ? 'en' : 'vi');
    applyLangChrome();
    route();
  });
  document.querySelector('[data-foot-theme]')?.addEventListener('click', () => {
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
    if (window.MLVizV2) window.MLVizV2.mountAll(app);
  });

  /* ===================== ROUTER ===================== */
  function setActiveNav(key) {
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === key));
  }

  function route() {
    hideSuggest();
    hidePopover();
    closeCmdPalette();
    if (scrollSpyCleanup) { scrollSpyCleanup(); scrollSpyCleanup = null; }
    if (window.MLVizV2) window.MLVizV2.clearTimers();

    const raw = (location.hash || '#/').slice(1);
    const [pathPart, qs] = raw.split('?');
    const parts = pathPart.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
    const params = new URLSearchParams(qs || '');

    window.scrollTo(0, 0);
    if (!parts.length) { setActiveNav('home'); renderLanding(); return; }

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
