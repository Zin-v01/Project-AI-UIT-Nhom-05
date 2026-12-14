/* =========================================================================
 * BỘ XUẤT TÀI LIỆU D2L-STYLE 100% NỘI BỘ và SONG NGỮ (VI / EN)
 * - Không bao giờ redirect sang d2l.ai — mọi file sinh trực tiếp từ data web
 * - Ngôn ngữ VI xuất 100% Tiếng Việt · Ngôn ngữ EN xuất 100% English:
 *   1. HTML Slides (Trình chiếu tương tác Reveal.js trong trang)
 *   2. PDF Slides (Mỗi trang đúng 1 slide 16:9 chuẩn mẫu linear-algebra.pdf)
 *   3. PowerPoint (.pptx OOXML chuẩn ECMA-376 mở trực tiếp trên MS PowerPoint)
 *   4. LaTeX Beamer (-latex.zip đầy đủ deck.tex + d2l-beamer.tex + sizes.tex + figures/)
 *   5. Jupyter Notebook (.ipynb chuẩn nbformat 4.5 + mở trực tiếp Colab/Kaggle)
 * ========================================================================= */
(function () {
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const xmlEsc = s => String(s || '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g, '')
    .replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&apos;', '"': '&quot;' }[c]));
  const getSvg = id => (window.MLD2LDiagrams && window.MLD2LDiagrams[id]) || '';
  const pickLang = (lang, vi, en) => (lang === 'en' && en) ? en : (vi || en || '');

  function stripMd(s) {
    return String(s || '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim();
  }

  /* Chuyển công thức LaTeX phổ biến sang ký hiệu Toán Unicode đẹp cho PowerPoint */
  const SUB_MAP = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', i: 'ᵢ', j: 'ⱼ', k: 'ₖ', n: 'ₙ', m: 'ₘ', t: 'ₜ', x: 'ₓ', a: 'ₐ', e: 'ₑ', o: 'ₒ', r: 'ᵣ', u: 'ᵤ', v: 'ᵥ', '+': '₊', '-': '₋', '=': '₌' };
  const SUP_MAP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', n: 'ⁿ', i: 'ⁱ', T: '⊤', '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾' };
  const TEX_SYM = {
    '\\alpha': 'α', '\\beta': 'β', '\\gamma': 'γ', '\\delta': 'δ', '\\epsilon': 'ε', '\\varepsilon': 'ε',
    '\\zeta': 'ζ', '\\eta': 'η', '\\theta': 'θ', '\\vartheta': 'θ', '\\iota': 'ι', '\\kappa': 'κ',
    '\\lambda': 'λ', '\\mu': 'μ', '\\nu': 'ν', '\\xi': 'ξ', '\\pi': 'π', '\\rho': 'ρ', '\\sigma': 'σ',
    '\\tau': 'τ', '\\phi': 'φ', '\\varphi': 'φ', '\\chi': 'χ', '\\psi': 'ψ', '\\omega': 'ω',
    '\\Gamma': 'Γ', '\\Delta': 'Δ', '\\Theta': 'Θ', '\\Lambda': 'Λ', '\\Sigma': 'Σ', '\\Phi': 'Φ', '\\Psi': 'Ψ', '\\Omega': 'Ω',
    '\\mathbb{R}': 'ℝ', '\\mathbb{N}': 'ℕ', '\\mathbb{Z}': 'ℤ', '\\mathbb{E}': '𝔼', '\\mathbb{P}': 'ℙ', '\\mathbb{C}': 'ℂ',
    '\\mathcal{L}': 'ℒ', '\\mathcal{N}': '𝒩', '\\mathcal{O}': '𝒪', '\\mathcal{D}': '𝒟', '\\mathcal{X}': '𝒳', '\\mathcal{Y}': '𝒴',
    '\\ell': 'ℓ', '\\top': '⊤', '\\bot': '⊥', '\\infty': '∞', '\\nabla': '∇', '\\partial': '∂',
    '\\sum': '∑', '\\prod': '∏', '\\int': '∫', '\\sqrt': '√',
    '\\in': '∈', '\\notin': '∉', '\\subset': '⊂', '\\subseteq': '⊆', '\\cup': '∪', '\\cap': '∩',
    '\\le': '≤', '\\leq': '≤', '\\ge': '≥', '\\geq': '≥', '\\neq': '≠', '\\ne': '≠', '\\approx': '≈', '\\equiv': '≡', '\\sim': '∼', '\\propto': '∝',
    '\\times': '×', '\\cdot': '·', '\\odot': '⊙', '\\oplus': '⊕', '\\otimes': '⊗', '\\pm': '±', '\\mp': '∓',
    '\\to': '→', '\\rightarrow': '→', '\\leftarrow': '←', '\\Rightarrow': '⇒', '\\implies': '⟹', '\\iff': '⟺', '\\mapsto': '↦',
    '\\ldots': '…', '\\cdots': '⋯', '\\dots': '…', '\\forall': '∀', '\\exists': '∃',
    '\\|': '‖', '\\langle': '⟨', '\\rangle': '⟩', '\\lfloor': '⌊', '\\rfloor': '⌋', '\\lceil': '⌈', '\\rceil': '⌉'
  };

  function texToUnicode(tex) {
    let s = String(tex || '');
    s = s.replace(/\\(?:mathbf|boldsymbol|mathrm|mathit|mathsf|mathtt|textbf|textrm|text|operatorname)\{([^{}]*)\}/g, '$1');
    s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');
    s = s.replace(/\\hat\{([^{}]+)\}/g, '$1̂').replace(/\\bar\{([^{}]+)\}/g, '$1̄').replace(/\\tilde\{([^{}]+)\}/g, '$1̃').replace(/\\vec\{([^{}]+)\}/g, '$1⃗');
    s = s.replace(/\\left|\\right|\\!|\\,|\\;|\\:|\\quad|\\qquad/g, ' ');
    Object.keys(TEX_SYM).sort((a, b) => b.length - a.length).forEach(k => {
      s = s.split(k).join(TEX_SYM[k]);
    });
    s = s.replace(/\^\{?(th|st|nd|rd)\}?/gi, '$1');
    s = s.replace(/\^\{([^{}]+)\}/g, (_, g) => [...g].every(c => SUP_MAP[c]) ? [...g].map(c => SUP_MAP[c]).join('') : `^(${g})`);
    s = s.replace(/\^([0-9niT+-])(?![a-zA-Z])/g, (_, c) => SUP_MAP[c] || `^${c}`);
    s = s.replace(/_\{([^{}]+)\}/g, (_, g) => [...g].every(c => SUB_MAP[c]) ? [...g].map(c => SUB_MAP[c]).join('') : `_${g}`);
    s = s.replace(/_([0-9ijknmtxaeoruv+-])/g, (_, c) => SUB_MAP[c] || `_${c}`);
    s = s.replace(/\\[a-zA-Z]+/g, m => m.slice(1)).replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
    return s;
  }

  function formatPptxText(md) {
    return stripMd(String(md || '').replace(/\$\$([^$]+)\$\$/g, (_, t) => texToUnicode(t)).replace(/\$([^$]+)\$/g, (_, t) => texToUnicode(t)));
  }

  /* Inline SVG logo chuẩn Ảnh 2 (biểu tượng M + vòng tròn quỹ đạo đồng bộ toàn trang) */
  function renderLogoMarkSvg(w, h) {
    return `<svg width="${w}" height="${h}" viewBox="0 0 48 30" fill="none" aria-hidden="true">
      <path d="M5 24V7L15 21L23 9" stroke="#0369a1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="33" cy="15" r="9.5" stroke="#0ea5e9" stroke-width="3.6"/>
      <path d="M25 21C29 15 35 11 43 9" stroke="#0369a1" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`;
  }

  function renderBrandLogoHtml(large) {
    const w = large ? 62 : 28;
    const h = large ? 39 : 18;
    return `
      <span class="bm-brand-mark ${large ? 'is-lg' : 'is-sm'}">
        ${renderLogoMarkSvg(w, h)}
        <span class="bm-brand-txt">
          <strong>ML STUDY</strong>
          <small>MACHINE LEARNING</small>
        </span>
      </span>`;
  }

  /* Highlight code sáng màu chuẩn trang 3, 7, 12 của linear-algebra.pdf (Pygments friendly/D2L) */
  const PY_KW = new Set(['def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'import', 'from', 'as', 'with', 'try', 'except', 'finally', 'raise', 'assert', 'yield', 'lambda', 'and', 'or', 'not', 'is', 'None', 'True', 'False', 'pass', 'break', 'continue']);
  const PY_BI = new Set(['print', 'len', 'range', 'enumerate', 'zip', 'list', 'dict', 'set', 'tuple', 'int', 'float', 'str', 'bool', 'sum', 'min', 'max', 'abs', 'round', 'type', 'super', 'isinstance', 'getattr', 'setattr']);

  function tokenizePython(code) {
    const tokens = [];
    const src = String(code || '');
    const re = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b|\b([A-Za-z_]\w*)\b|([+\-*/%=<>!&|^~@]+)|(\s+)|(.)/g;
    let m;
    while ((m = re.exec(src)) !== null) {
      if (m[1]) tokens.push({ type: 'com', val: m[1] });
      else if (m[2]) tokens.push({ type: 'str', val: m[2] });
      else if (m[3]) tokens.push({ type: 'num', val: m[3] });
      else if (m[4]) {
        const w = m[4];
        const after = src.slice(re.lastIndex);
        if (PY_KW.has(w)) tokens.push({ type: 'kw', val: w });
        else if (PY_BI.has(w)) tokens.push({ type: 'bi', val: w });
        else if (/^\s*\(/.test(after)) tokens.push({ type: 'fn', val: w });
        else tokens.push({ type: 'id', val: w });
      } else if (m[5]) tokens.push({ type: 'op', val: m[5] });
      else if (m[6]) tokens.push({ type: 'ws', val: m[6] });
      else tokens.push({ type: 'punc', val: m[7] });
    }
    return tokens;
  }

  function highlightLightHtml(code) {
    return tokenizePython(code).map(tk => {
      const v = esc(tk.val);
      if (tk.type === 'com') return `<span style="color:#60a0b0;font-style:italic">${v}</span>`;
      if (tk.type === 'str') return `<span style="color:#4070a0">${v}</span>`;
      if (tk.type === 'num') return `<span style="color:#40a070">${v}</span>`;
      if (tk.type === 'kw') return `<span style="color:#007020;font-weight:700">${v}</span>`;
      if (tk.type === 'bi') return `<span style="color:#008000">${v}</span>`;
      if (tk.type === 'fn') return `<span style="color:#06287e">${v}</span>`;
      if (tk.type === 'op') return `<span style="color:#666666">${v}</span>`;
      return v;
    }).join('');
  }

  function getExportSections(lesson, lang) {
    if (!lesson) return [];
    if (lesson._fullMerged) {
      if (lang === 'en' && lesson._sectionsEn && lesson._sectionsEn.length) return lesson._sectionsEn;
      if (lang !== 'en' && lesson._sectionsVi && lesson._sectionsVi.length) return lesson._sectionsVi;
      if (lang !== 'en' && lesson._sectionsEn && lesson._sectionsEn.length) return [...(lesson._origSections || []), ...lesson._sectionsEn];
    }
    return lesson.sections || [];
  }

  function getLessonFrameworks(lesson, lang) {
    const secs = getExportSections(lesson, lang);
    const seen = [];
    const scan = blocks => (blocks || []).forEach(b => {
      if (b.type === 'tabset') {
        (b.tabs || []).forEach(t => {
          if (t.framework && !seen.includes(t.framework)) seen.push(t.framework);
        });
      }
    });
    secs.forEach(s => { scan(s.blocks); (s.subsections || []).forEach(ss => scan(ss.blocks)); });
    return seen;
  }

  /* Chia nội dung bài học thành từng trang slide 16:9 cân đối (không tràn khung, giống linear-algebra.pdf) */
  function collectLessonSlides(lesson, framework = 'PyTorch', lang = 'vi') {
    const isEn = lang === 'en';
    const slides = [];
    const secs = getExportSections(lesson, lang);
    const visibleSecs = secs.filter(s => !String(s.num || '').endsWith('.0'));
    const cleanT = s => String(s || '').replace(/\s*&\s*/g, isEn ? ' and ' : ' và ').trim();
    const rawLessonTitle = cleanT(pickLang(lang, lesson.title, lesson.titleEn));
    const topicNames = visibleSecs.slice(0, 6).map(s => cleanT(pickLang(lang, s.title, s.titleEn)));

    slides.push({
      kind: 'cover',
      num: String(lesson.num || ''),
      kicker: `ML STUDY · §${lesson.num}`,
      badge: `ML Study · §${lesson.num} · ${framework}`,
      title: rawLessonTitle,
      subtitle: topicNames.join(' · '),
      bullets: visibleSecs.slice(0, 8).map(s => `${s.num} ${cleanT(pickLang(lang, s.title, s.titleEn))}`)
    });

    const pushSec = (num, title, kickerLabel, blocks) => {
      const paras = [], math = [], codes = [], svgs = [], imgs = [], tables = [];
      const mathSet = new Set();
      const collectMath = list => (list || []).forEach(b => {
        if (b.type === 'math' && b.tex) mathSet.add(String(b.tex).replace(/\s+/g, ''));
        else if (b.type === 'tabset') (b.tabs || []).forEach(tb => { if (Array.isArray(tb.blocks)) collectMath(tb.blocks); });
      });
      collectMath(blocks);
      const ingest = list => (list || []).forEach(b => {
        if (b.type === 'p') {
          const t = String(pickLang(lang, b.text, b.textEn) || '').trim();
          const normT = t.replace(/^\$+|\$+$/g, '').replace(/\s+/g, '');
          if (t && !mathSet.has(normT)) paras.push(t);
        } else if (b.type === 'ul' || b.type === 'ol') {
          (pickLang(lang, b.items, b.itemsEn) || []).forEach(x => { if (x) paras.push(String(x).trim()); });
        } else if (b.type === 'exercises') {
          (b.items || []).slice(0, 4).forEach((it, idx) => {
            const t = pickLang(lang, it.text, it.textEn);
            if (t) paras.push(`**${idx + 1}.** ${t}`);
          });
        } else if (b.type === 'callout') {
          const ct = pickLang(lang, b.title, b.titleEn) || (isEn ? 'Note' : 'Ghi chú');
          const cb = pickLang(lang, b.text, b.textEn) || '';
          if (cb) paras.push(`**${ct}:** ${cb}`);
        } else if (b.type === 'math' && b.tex) {
          math.push({ tex: b.tex });
        } else if (b.type === 'svg' && getSvg(b.id)) {
          svgs.push({ id: b.id, cap: pickLang(lang, b.caption, b.captionEn) || '' });
        } else if (b.type === 'img' && b.src) {
          imgs.push({ src: b.src, cap: pickLang(lang, b.caption, b.captionEn) || '' });
        } else if (b.type === 'table' && ((b.headers && b.headers.length) || (b.rows && b.rows.length))) {
          tables.push({ headers: b.headers || [], rows: (b.rows || []).slice(0, 8) });
        } else if (b.type === 'code' && String(b.code || '').trim()) {
          codes.push({ fw: b.framework || framework, code: String(b.code).trim(), output: String(b.output || '').trim() });
        } else if (b.type === 'tabset') {
          const t = (b.tabs || []).find(x => x.framework.toLowerCase() === framework.toLowerCase()) || (b.tabs || [])[0];
          if (t) {
            if (Array.isArray(t.blocks)) ingest(t.blocks);
            else if (t.code && String(t.code).trim()) {
              codes.push({ fw: t.framework, code: String(t.code).trim(), output: String(t.output || '').trim() });
            }
          }
        }
      });
      ingest(blocks);

      if (!paras.length && !math.length && !codes.length && !svgs.length && !imgs.length && !tables.length) return;

      const cleanTitle = cleanT(title);
      const baseKicker = cleanT(kickerLabel || `§${num}`);
      const trimPara = p => {
        const s = String(p || '');
        if (s.length <= 360) return s;
        const cut = s.slice(0, 355);
        const lastDot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '));
        return lastDot > 160 ? cut.slice(0, lastDot + 1) : (cut + '…');
      };

      const cChunks = [];
      for (let i = 0; i < codes.length; i++) {
        const cur = codes[i];
        const lines = cur.code.split('\n').length;
        if (lines <= 6 && i + 1 < codes.length && codes[i + 1].code.split('\n').length <= 6) {
          cChunks.push([cur, codes[i + 1]]);
          i++;
        } else {
          cChunks.push([cur]);
        }
      }
      const mediaPool = [
        ...svgs.map(x => ({ kind: 'svg', val: x })),
        ...imgs.map(x => ({ kind: 'img', val: x }))
      ];

      // Phân chia đoạn văn đồng đều theo số trang thực tế để không có trang quá trống hoặc dồn cục
      const hasAnyMediaOrCode = cChunks.length > 0 || mediaPool.length > 0;
      const targetPerSlide = hasAnyMediaOrCode ? 3 : 4;
      const minPagesForText = Math.max(1, Math.ceil(paras.length / targetPerSlide));
      const numSlides = Math.min(5, Math.max(minPagesForText, cChunks.length, mediaPool.length, tables.length ? 1 : 0));

      const trimmedParas = paras.map(trimPara);
      const evenPChunks = Array.from({ length: numSlides }, () => []);
      trimmedParas.forEach((p, idx) => {
        const bucket = Math.min(numSlides - 1, Math.floor((idx * numSlides) / Math.max(1, trimmedParas.length)));
        evenPChunks[bucket].push(p);
      });

      const evenMath = Array.from({ length: numSlides }, () => []);
      math.slice(0, numSlides * 2).forEach((m, idx) => {
        const bucket = Math.min(numSlides - 1, Math.floor(idx / 2));
        evenMath[bucket].push(m);
      });

      for (let si = 0; si < numSlides; si++) {
        const slParas = evenPChunks[si] || [];
        const slMath = evenMath[si] || [];
        const slCodes = cChunks[si] || [];
        const med = mediaPool[si];
        const slSvgs = med && med.kind === 'svg' ? [med.val] : [];
        const slImgs = med && med.kind === 'img' ? [med.val] : [];
        const slTable = si === 0 && tables.length ? tables[0] : null;
        if (!slParas.length && !slMath.length && !slCodes.length && !slSvgs.length && !slImgs.length && !slTable) continue;
        slides.push({
          kind: 'content',
          num,
          kicker: `${num} · ${baseKicker}`,
          title: numSlides > 1 && si > 0 ? `${cleanTitle} (${si + 1}/${numSlides})` : cleanTitle,
          paras: slParas,
          math: slMath,
          codes: slCodes,
          svgs: slSvgs,
          imgs: slImgs,
          table: slTable
        });
      }
    };

    secs.forEach(s => {
      const sTitle = pickLang(lang, s.title, s.titleEn);
      if (String(s.num || '').endsWith('.0')) {
        if ((s.blocks || []).length) pushSec(String(lesson.num || '1'), rawLessonTitle, isEn ? 'MOTIVATION' : 'ĐỘNG LỰC', s.blocks);
      } else {
        pushSec(s.num, sTitle, sTitle, s.blocks);
      }
      (s.subsections || []).forEach(ss => {
        pushSec(ss.num, pickLang(lang, ss.title, ss.titleEn), sTitle, ss.blocks);
      });
    });

    // Gộp các slide quá thưa (chỉ có 1-2 ý ngắn, không ảnh/code/bảng) với slide liền kề để tránh trang trắng thừa
    const balanced = [];
    const isLightTextOnly = sl => sl && sl.kind === 'content'
      && !sl.codes.length && !sl.svgs.length && !sl.imgs.length && !sl.table
      && sl.math.length <= 1 && sl.paras.length <= 2
      && sl.paras.join('').length <= 360;

    for (let i = 0; i < slides.length; i++) {
      const cur = slides[i];
      const prev = balanced[balanced.length - 1];
      if (isLightTextOnly(cur) && prev && prev.kind === 'content'
        && !prev.table && !prev.codes.length && !prev.svgs.length && !prev.imgs.length
        && (prev.paras.length + cur.paras.length) <= 5
        && (prev.math.length + cur.math.length) <= 2) {
        const prefix = cur.title && cur.title !== prev.title ? `**${cur.title}:** ` : '';
        cur.paras.forEach((p, pi) => prev.paras.push(pi === 0 && prefix && !p.startsWith('**') ? (prefix + p) : p));
        cur.math.forEach(m => prev.math.push(m));
        continue;
      }
      balanced.push(cur);
    }
    return balanced;
  }

  /* ===================== 1. HTML SLIDES (100% PHONG CÁCH D2L REVEAL.JS · NỘI BỘ) ===================== */
  function openHtmlSlides(lesson, framework = 'PyTorch', lang = 'vi') {
    const isEn = lang === 'en';
    let curFw = framework || 'PyTorch';
    const availFws = getLessonFrameworks(lesson, lang);
    let slides = collectLessonSlides(lesson, curFw, lang);
    const cleanTitle = pickLang(lang, lesson.title, lesson.titleEn).replace(/\s*&\s*/g, isEn ? ' and ' : ' và ');
    const renderInlineMath = txt => String(txt || '').replace(/\$([^$]+)\$/g, (_, t) => {
      if (window.katex) { try { return window.katex.renderToString(t, { displayMode: false, throwOnError: false }); } catch {} }
      return `<code>${esc(t)}</code>`;
    }).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');

    let idx = 0;
    let showOverview = false;
    let showMenu = false;
    let drawMode = false;
    let boardMode = false; // false | 'white' | 'dark'
    let presenterMode = false;
    let penColor = '#0ea5e9';
    let eraserMode = false;
    let penSize = 3;
    let timerSecs = 0;
    let timerRunning = true;
    let timerInterval = null;
    const slideCanvasData = {};
    let boardCanvasData = null;

    const PEN_COLORS = [
      { id: 'gray',   hex: '#4b5563', darkHex: '#e2e8f0', name: isEn ? 'Gray / White' : 'Xám / Trắng' },
      { id: 'blue',   hex: '#0ea5e9', darkHex: '#38bdf8', name: isEn ? 'Blue' : 'Xanh dương' },
      { id: 'red',    hex: '#e11d48', darkHex: '#f43f5e', name: isEn ? 'Red' : 'Đỏ' },
      { id: 'green',  hex: '#22c55e', darkHex: '#4ade80', name: isEn ? 'Green' : 'Xanh lá' },
      { id: 'orange', hex: '#f97316', darkHex: '#fb923c', name: isEn ? 'Orange' : 'Cam' },
      { id: 'purple', hex: '#9333ea', darkHex: '#a855f7', name: isEn ? 'Purple' : 'Tím' },
      { id: 'yellow', hex: '#eab308', darkHex: '#facc15', name: isEn ? 'Yellow' : 'Vàng' }
    ];

    let modal = document.getElementById('d2lSlidesModal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'd2lSlidesModal';
    modal.className = 'd2l-slides-overlay d2l-reveal-mode';
    document.body.appendChild(modal);

    const fmtElapsed = sec => {
      const h = String(Math.floor(sec / 3600)).padStart(2, '0');
      const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      return `<span class="rv-t-dim">${h}:${m}:</span>${s}`;
    };
    const fmtClock = () => {
      try { return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
      catch { return ''; }
    };

    const ensureTimer = () => {
      if (timerInterval) clearInterval(timerInterval);
      timerInterval = setInterval(() => {
        if (!document.body.contains(modal)) { clearInterval(timerInterval); timerInterval = null; return; }
        if (presenterMode && timerRunning) timerSecs++;
        const elT = modal.querySelector('#rvPresTimer');
        const elC = modal.querySelector('#rvPresClock');
        if (elT) elT.innerHTML = fmtElapsed(timerSecs);
        if (elC) elC.textContent = fmtClock();
      }, 1000);
    };
    ensureTimer();

    const saveCurrentCanvas = () => {
      const can = modal.querySelector('#d2lRvDrawCanvas');
      if (!can || !can.width) return;
      try {
        const url = can.toDataURL('image/png');
        if (boardMode) boardCanvasData = url;
        else slideCanvasData[idx] = url;
      } catch {}
    };

    const mountDrawCanvas = () => {
      const can = modal.querySelector('#d2lRvDrawCanvas');
      if (!can) return;
      const rect = can.parentElement.getBoundingClientRect();
      can.width = Math.max(300, Math.round(rect.width));
      can.height = Math.max(200, Math.round(rect.height));
      const ctx = can.getContext('2d');
      const saved = boardMode ? boardCanvasData : slideCanvasData[idx];
      if (saved) {
        const im = new Image();
        im.onload = () => { ctx.drawImage(im, 0, 0, can.width, can.height); };
        im.src = saved;
      }
      let drawing = false;
      const getPos = e => {
        const r = can.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
      };
      can.onpointerdown = e => {
        if (!drawMode && !boardMode) return;
        can.setPointerCapture?.(e.pointerId);
        drawing = true;
        const [x, y] = getPos(e);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (eraserMode) {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.lineWidth = 22;
        } else {
          ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = penColor;
          ctx.lineWidth = penSize;
        }
        ctx.lineTo(x + 0.1, y + 0.1);
        ctx.stroke();
      };
      can.onpointermove = e => {
        if (!drawing || (!drawMode && !boardMode)) return;
        const [x, y] = getPos(e);
        ctx.lineTo(x, y);
        ctx.stroke();
      };
      const endStroke = () => {
        if (!drawing) return;
        drawing = false;
        ctx.globalCompositeOperation = 'source-over';
        saveCurrentCanvas();
      };
      can.onpointerup = endStroke;
      can.onpointercancel = endStroke;
    };

    const renderSlideContentHtml = sl => {
      if (!sl) return `<div class="d2l-rv-cover"><p class="d2l-rv-sub">${isEn ? 'End of presentation' : 'Kết thúc bài trình chiếu'}</p></div>`;
      if (sl.kind === 'cover') {
        return `
          <div class="d2l-rv-cover">
            <h1 class="d2l-rv-title">${esc(cleanTitle)}</h1>
            <div class="d2l-rv-kicker">ML STUDY · §${esc(lesson.num)}</div>
            <p class="d2l-rv-sub">${esc(isEn ? `Machine Learning (${curFw})` : `Học Máy (${curFw})`)}</p>
            ${sl.subtitle ? `<p class="d2l-rv-topics">${esc(sl.subtitle)}</p>` : ''}
          </div>`;
      }
      const mathHtml = sl.math.map(m => `<div class="d2l-sl-math">${window.katex ? window.katex.renderToString(m.tex, { displayMode: true, throwOnError: false }) : `<code>${esc(m.tex)}</code>`}</div>`).join('');
      const svgHtml = sl.svgs.map(s => getSvg(s.id) ? `<div class="d2l-sl-svg">${getSvg(s.id)}</div>` : '').join('');
      const imgHtml = !svgHtml && sl.imgs.length ? `<div class="d2l-sl-img"><img src="${esc(sl.imgs[0].src)}" alt=""></div>` : '';
      const codeHtml = sl.codes.map(c => `
        <div class="bm-code-wrap">
          <pre class="bm-code-light"><code>${highlightLightHtml(c.code)}</code></pre>
          ${c.output ? `<pre class="bm-code-out">${esc(c.output)}</pre>` : ''}
        </div>`).join('');
      const tblHtml = sl.table ? `
        <table class="bm-table">
          ${sl.table.headers.length ? `<thead><tr>${sl.table.headers.map(h => `<th>${renderInlineMath(h)}</th>`).join('')}</tr></thead>` : ''}
          <tbody>${sl.table.rows.map(r => `<tr>${r.map(c => `<td>${renderInlineMath(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>` : '';
      const hasRight = Boolean(codeHtml || svgHtml || imgHtml);
      return `
        <div class="d2l-rv-content">
          <div class="bm-frame-title">${esc(sl.title)}</div>
          <div class="bm-frame-rule"></div>
          <div class="bm-frame-kicker">${esc(sl.kicker)}</div>
          <div class="d2l-sl-grid ${hasRight && (sl.paras.length || mathHtml || tblHtml) ? 'has-media' : ''}">
            ${(sl.paras.length || mathHtml || tblHtml) ? `
              <div class="d2l-sl-text">
                ${sl.paras.length ? `<ul class="bm-bullets">${sl.paras.map(p => `<li>${renderInlineMath(p)}</li>`).join('')}</ul>` : ''}
                ${mathHtml}
                ${tblHtml}
              </div>` : ''}
            ${hasRight ? `<div class="d2l-sl-media">${svgHtml}${imgHtml}${codeHtml}</div>` : ''}
          </div>
        </div>`;
    };

    const renderSlide = () => {
      slides = collectLessonSlides(lesson, curFw, lang);
      if (idx >= slides.length) idx = Math.max(0, slides.length - 1);
      const sl = slides[idx];
      const nextSl = idx + 1 < slides.length ? slides[idx + 1] : null;
      const pct = Math.round(((idx + 1) / slides.length) * 100);
      const canDraw = (drawMode || Boolean(boardMode)) && !showOverview;

      let bodyHtml = '';
      if (showOverview) {
        bodyHtml = `
          <div class="d2l-sl-overview-grid">
            ${slides.map((s, si) => `
              <button type="button" class="d2l-sl-thumb ${si === idx ? 'active' : ''}" data-sl-jump="${si}">
                <span class="d2l-sl-tnum">${si + 1} / ${slides.length}</span>
                <strong>${esc(s.kind === 'cover' ? cleanTitle : `${s.num} ${s.title}`)}</strong>
                <small>${esc(s.kind === 'cover' ? (isEn ? 'Title Slide' : 'Trang tiêu đề') : (s.paras[0] ? stripMd(s.paras[0]).slice(0, 72) : ''))}</small>
              </button>`).join('')}
          </div>`;
      } else if (boardMode) {
        bodyHtml = `<div class="rv-board-surface ${boardMode === 'dark' ? 'is-chalk' : 'is-white'}"></div>`;
      } else {
        bodyHtml = renderSlideContentHtml(sl);
      }

      const paletteHtml = canDraw ? `
        <div class="rv-pen-dock" role="toolbar" aria-label="${isEn ? 'Drawing tools' : 'Công cụ vẽ'}">
          ${PEN_COLORS.map(c => {
            const swatch = boardMode === 'dark' ? c.darkHex : c.hex;
            const isAct = !eraserMode && penColor.toLowerCase() === swatch.toLowerCase();
            return `<button type="button" class="rv-pen-swatch ${isAct ? 'active' : ''}" data-pen-color="${swatch}" title="${esc(c.name)}" style="background:${swatch}"></button>`;
          }).join('')}
          <button type="button" class="rv-pen-eraser ${eraserMode ? 'active' : ''}" data-pen-eraser title="${isEn ? 'Eraser' : 'Tẩy xóa'}"></button>
          <button type="button" class="rv-pen-clear" data-pen-clear title="${isEn ? 'Clear all drawings' : 'Xóa toàn bộ nét vẽ'}">🗑</button>
        </div>` : '';

      const menuDrawerHtml = showMenu ? `
        <aside class="d2l-rv-drawer">
          <div class="d2l-rv-drawer-head">
            <strong>${isEn ? 'Slides Outline' : 'Danh sách Slide'}</strong>
            <button type="button" class="d2l-rv-ic" data-sl-menu>✕</button>
          </div>
          <div class="d2l-rv-drawer-list">
            ${slides.map((s, si) => `
              <button type="button" class="d2l-rv-drawer-item ${si === idx ? 'active' : ''}" data-sl-jump="${si}">
                <span>${si + 1}.</span> ${esc(s.kind === 'cover' ? cleanTitle : `${s.num} ${s.title}`)}
              </button>`).join('')}
          </div>
        </aside>` : '';

      const boardSwitchHtml = boardMode ? `
        <div class="rv-board-switch">
          <button type="button" class="rv-bsw-btn ${boardMode === 'white' ? 'active' : ''}" data-board-theme="white">${isEn ? 'Whiteboard' : 'Bảng trắng'}</button>
          <button type="button" class="rv-bsw-btn ${boardMode === 'dark' ? 'active' : ''}" data-board-theme="dark">${isEn ? 'Chalkboard' : 'Bảng đen'}</button>
          <button type="button" class="rv-bsw-btn" data-sl-board>${isEn ? 'Close Board' : 'Đóng bảng'}</button>
        </div>` : '';

      const stageCoreHtml = `
        <div class="d2l-rv-stage ${boardMode ? 'has-board' : ''}">
          ${menuDrawerHtml}
          ${paletteHtml}
          ${bodyHtml}
          ${canDraw ? `<canvas id="d2lRvDrawCanvas" class="d2l-rv-draw-canvas ${eraserMode ? 'is-eraser' : ''}"></canvas>` : ''}
          ${boardSwitchHtml}
        </div>`;

      const presenterPaneHtml = presenterMode ? `
        <aside class="rv-presenter-side">
          <div class="rv-pres-upcoming">
            <div class="rv-pres-tag">${isEn ? 'Upcoming' : 'Slide kế tiếp'}</div>
            <div class="rv-pres-preview">
              ${nextSl
                ? `<h4>${esc(nextSl.kind === 'cover' ? cleanTitle : `${nextSl.num} ${nextSl.title}`)}</h4>
                   ${nextSl.paras?.length ? `<ul>${nextSl.paras.slice(0, 3).map(p => `<li>${esc(stripMd(p).slice(0, 95))}</li>`).join('')}</ul>` : ''}`
                : `<p class="rv-pres-end">${isEn ? 'End of slides' : 'Đã đến slide cuối cùng'}</p>`}
            </div>
          </div>
          <div class="rv-pres-timebar">
            <div class="rv-pres-tcol">
              <small>TIME</small>
              <button type="button" class="rv-pres-timer" id="rvPresTimer" title="${isEn ? 'Click to pause/resume' : 'Bấm để tạm dừng / tiếp tục'}">${fmtElapsed(timerSecs)}</button>
            </div>
            <div class="rv-pres-tcol is-right">
              <button type="button" class="rv-pres-rst" id="rvPresRst" title="${isEn ? 'Reset timer' : 'Đặt lại giờ'}">↻</button>
              <span class="rv-pres-clock" id="rvPresClock">${fmtClock()}</span>
            </div>
          </div>
          <div class="rv-pres-notes">
            <div class="rv-pres-notes-lbl">${isEn ? 'Speaker Notes' : 'Ghi chú thuyết trình'}</div>
            <p>${esc(sl.kind === 'cover'
              ? `${cleanTitle} (${slides.length} slides)`
              : (sl.paras?.length ? sl.paras.map(p => stripMd(p)).join(' · ') : sl.title))}</p>
          </div>
        </aside>` : '';

      modal.innerHTML = `
        <div class="d2l-rv-shell ${presenterMode ? 'is-presenter' : ''}">
          <header class="d2l-rv-topbar">
            <div class="d2l-rv-brand" data-sl-close title="${isEn ? 'Back to lesson' : 'Quay về bài học'}">
              ${renderLogoMarkSvg(34, 22)}
              <span><strong>ML STUDY</strong><small>MACHINE LEARNING</small></span>
            </div>
            <div class="d2l-rv-navlinks">
              ${availFws.length > 1 ? `
                <select class="d2l-rv-fwsel" id="rvFwSelect" aria-label="Framework">
                  ${availFws.map(f => `<option value="${esc(f)}" ${f.toLowerCase() === curFw.toLowerCase() ? 'selected' : ''}>${esc(f)}</option>`).join('')}
                </select>` : ''}
              <button type="button" class="d2l-rv-link" data-sl-close>${isEn ? 'Book Chapter' : 'Bài học'}</button>
              <button type="button" class="d2l-rv-link" data-sl-overview>${isEn ? 'Slides' : 'Tổng quan'}</button>
              <button type="button" class="d2l-rv-link" data-sl-pdf>PDF</button>
              <button type="button" class="d2l-rv-link" data-sl-pptx>PowerPoint</button>
              <button type="button" class="d2l-rv-link" data-sl-tex>LaTeX</button>
              <button type="button" class="d2l-rv-fs" data-sl-fs>⛶ ${isEn ? 'Fullscreen' : 'Toàn màn hình'}</button>
            </div>
          </header>
          <div class="rv-main-layout ${presenterMode ? 'is-split' : ''}">
            ${stageCoreHtml}
            ${presenterPaneHtml}
          </div>
          <footer class="d2l-rv-foot">
            <div class="d2l-rv-icons">
              <button type="button" class="d2l-rv-ic ${showMenu ? 'active' : ''}" data-sl-menu title="${isEn ? 'Slide menu' : 'Mục lục slide'}">☰</button>
              <button type="button" class="d2l-rv-ic ${boardMode ? 'active' : ''}" data-sl-board title="${isEn ? 'Whiteboard / Chalkboard (B)' : 'Chế độ bảng trắng / bảng đen (B)'}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20l4-4 4 4M12 2v2"/></svg>
              </button>
              <button type="button" class="d2l-rv-ic ${drawMode ? 'active' : ''}" data-sl-draw title="${isEn ? 'Multi-color pen & eraser (C)' : 'Bút nhiều màu & tẩy xóa (C)'}">✎</button>
              <button type="button" class="d2l-rv-ic ${presenterMode ? 'active' : ''}" data-sl-presenter title="${isEn ? 'Presenter mode (S)' : 'Chế độ thuyết trình (S)'}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><circle cx="12" cy="9" r="2"/><path d="M9 14c.8-1.5 5.2-1.5 6 0M8 21h8M12 17v4"/></svg>
              </button>
              <button type="button" class="d2l-rv-ic ${showOverview ? 'active' : ''}" data-sl-overview title="${isEn ? 'Overview grid (O)' : 'Tổng quan lưới (O)'}">▦</button>
              <button type="button" class="d2l-rv-ic" data-sl-prev ${idx === 0 ? 'disabled' : ''} title="${isEn ? 'Previous slide' : 'Slide trước'}">‹</button>
              <button type="button" class="d2l-rv-ic" data-sl-next ${idx === slides.length - 1 ? 'disabled' : ''} title="${isEn ? 'Next slide' : 'Slide tiếp'}">›</button>
              <button type="button" class="d2l-rv-ic" data-sl-fs title="${isEn ? 'Fullscreen (F)' : 'Toàn màn hình (F)'}">⛶</button>
            </div>
            <div class="d2l-rv-counter">${idx + 1} / ${slides.length}</div>
          </footer>
          <div class="d2l-rv-prog"><div style="width:${pct}%"></div></div>
        </div>`;

      modal.querySelectorAll('[data-sl-close]').forEach(b => b.addEventListener('click', close));
      modal.querySelectorAll('[data-sl-menu]').forEach(b => b.addEventListener('click', () => { saveCurrentCanvas(); showMenu = !showMenu; renderSlide(); }));
      modal.querySelectorAll('[data-sl-overview]').forEach(b => b.addEventListener('click', () => { saveCurrentCanvas(); showOverview = !showOverview; showMenu = false; boardMode = false; renderSlide(); }));
      modal.querySelector('[data-sl-draw]')?.addEventListener('click', () => { saveCurrentCanvas(); drawMode = !drawMode; showOverview = false; renderSlide(); });
      modal.querySelectorAll('[data-sl-board]').forEach(b => b.addEventListener('click', () => {
        saveCurrentCanvas();
        boardMode = boardMode ? false : 'white';
        if (boardMode) { showOverview = false; drawMode = true; }
        renderSlide();
      }));
      modal.querySelectorAll('[data-board-theme]').forEach(b => b.addEventListener('click', () => {
        saveCurrentCanvas();
        boardMode = b.dataset.boardTheme;
        if (boardMode === 'dark' && penColor === '#4b5563') penColor = '#e2e8f0';
        if (boardMode === 'white' && penColor === '#e2e8f0') penColor = '#4b5563';
        renderSlide();
      }));
      modal.querySelector('[data-sl-presenter]')?.addEventListener('click', () => { saveCurrentCanvas(); presenterMode = !presenterMode; renderSlide(); });
      modal.querySelectorAll('[data-pen-color]').forEach(b => b.addEventListener('click', () => {
        penColor = b.dataset.penColor;
        eraserMode = false;
        modal.querySelectorAll('.rv-pen-swatch').forEach(s => s.classList.toggle('active', s === b));
        modal.querySelector('.rv-pen-eraser')?.classList.remove('active');
        modal.querySelector('#d2lRvDrawCanvas')?.classList.remove('is-eraser');
      }));
      modal.querySelector('[data-pen-eraser]')?.addEventListener('click', ev => {
        eraserMode = !eraserMode;
        ev.currentTarget.classList.toggle('active', eraserMode);
        modal.querySelectorAll('.rv-pen-swatch').forEach(s => s.classList.toggle('active', !eraserMode && s.dataset.penColor === penColor));
        modal.querySelector('#d2lRvDrawCanvas')?.classList.toggle('is-eraser', eraserMode);
      });
      modal.querySelector('[data-pen-clear]')?.addEventListener('click', () => {
        const can = modal.querySelector('#d2lRvDrawCanvas');
        if (can) can.getContext('2d').clearRect(0, 0, can.width, can.height);
        if (boardMode) boardCanvasData = null; else delete slideCanvasData[idx];
      });
      modal.querySelector('#rvPresTimer')?.addEventListener('click', () => { timerRunning = !timerRunning; });
      modal.querySelector('#rvPresRst')?.addEventListener('click', () => {
        timerSecs = 0;
        const elT = modal.querySelector('#rvPresTimer');
        if (elT) elT.innerHTML = fmtElapsed(0);
      });
      modal.querySelectorAll('[data-sl-jump]').forEach(b => b.addEventListener('click', () => { saveCurrentCanvas(); idx = Number(b.dataset.slJump); showOverview = false; showMenu = false; boardMode = false; renderSlide(); }));
      modal.querySelector('#rvFwSelect')?.addEventListener('change', e => { curFw = e.target.value; renderSlide(); });
      modal.querySelector('[data-sl-pdf]')?.addEventListener('click', () => openBeamerPdf(lesson, curFw, lang));
      modal.querySelector('[data-sl-pptx]')?.addEventListener('click', () => downloadPptx(lesson, curFw, lang));
      modal.querySelector('[data-sl-tex]')?.addEventListener('click', () => downloadLatex(lesson, curFw, lang));
      modal.querySelector('[data-sl-prev]')?.addEventListener('click', () => { if (idx > 0) { saveCurrentCanvas(); idx--; showOverview = false; renderSlide(); } });
      modal.querySelector('[data-sl-next]')?.addEventListener('click', () => { if (idx < slides.length - 1) { saveCurrentCanvas(); idx++; showOverview = false; renderSlide(); } });
      modal.querySelectorAll('[data-sl-fs]').forEach(b => b.addEventListener('click', () => {
        if (!document.fullscreenElement) modal.requestFullscreen?.().catch(() => {});
        else document.exitFullscreen?.().catch(() => {});
      }));
      if (canDraw) setTimeout(mountDrawCanvas, 15);
    };

    const onKey = e => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight' || e.key === ' ') { if (idx < slides.length - 1) { e.preventDefault(); saveCurrentCanvas(); idx++; showOverview = false; renderSlide(); } }
      else if (e.key === 'ArrowLeft') { if (idx > 0) { saveCurrentCanvas(); idx--; showOverview = false; renderSlide(); } }
      else if (e.key.toLowerCase() === 'o') { saveCurrentCanvas(); showOverview = !showOverview; renderSlide(); }
      else if (e.key.toLowerCase() === 'b') { saveCurrentCanvas(); boardMode = boardMode ? false : 'white'; if (boardMode) drawMode = true; renderSlide(); }
      else if (e.key.toLowerCase() === 'c') { saveCurrentCanvas(); drawMode = !drawMode; renderSlide(); }
      else if (e.key.toLowerCase() === 's') { saveCurrentCanvas(); presenterMode = !presenterMode; renderSlide(); }
      else if (e.key.toLowerCase() === 'f') {
        if (!document.fullscreenElement) modal.requestFullscreen?.().catch(() => {});
        else document.exitFullscreen?.().catch(() => {});
      }
    };
    const close = () => {
      if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      document.removeEventListener('keydown', onKey);
      modal.remove();
    };
    document.addEventListener('keydown', onKey);
    renderSlide();
  }

  /* ===================== 2. PDF SLIDES (MỖI TRANG 1 SLIDE 16:9 Y HỆT linear-algebra.pdf) ===================== */
  const BEAMER_SLIDE_CSS = `
    .bm-slide {
      width: 960px; height: 540px; background: #ffffff; color: #15181c;
      font-family: "Source Sans 3", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
      display: flex; flex-direction: column; overflow: hidden; position: relative;
      padding: 28px 40px 20px; box-sizing: border-box;
    }
    .bm-slide.bm-cover { justify-content: center; align-items: center; text-align: center; padding: 44px 72px; }
    .bm-brand-mark { display: inline-flex; align-items: center; gap: 12px; color: #2b3038; text-align: left; }
    .bm-brand-mark.is-lg { margin-bottom: 34px; gap: 15px; }
    .bm-brand-mark.is-lg .bm-brand-txt strong { display: block; font-size: 22px; font-weight: 500; letter-spacing: 0.16em; line-height: 1.15; color: #262b33; }
    .bm-brand-mark.is-lg .bm-brand-txt small { display: block; font-size: 13px; font-weight: 400; letter-spacing: 0.18em; color: #4b5563; margin-top: 2px; }
    .bm-brand-mark.is-sm { gap: 7px; }
    .bm-brand-mark.is-sm .bm-brand-txt strong { display: block; font-size: 9px; font-weight: 600; letter-spacing: 0.14em; line-height: 1.05; color: #3a4049; }
    .bm-brand-mark.is-sm .bm-brand-txt small { display: block; font-size: 6.8px; letter-spacing: 0.14em; color: #6a717b; }
    .bm-cover-kicker { color: #2196f3; font-size: 13.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 14px; }
    .bm-cover-title { margin: 0 0 18px; font-size: 38px; font-weight: 700; color: #15181c; line-height: 1.18; letter-spacing: -0.015em; }
    .bm-cover-sub { margin: 0; max-width: 760px; font-size: 16.5px; line-height: 1.55; color: #3a4049; font-weight: 400; }
    .bm-frame-title { font-size: 23.5px; font-weight: 700; color: #0f172a; line-height: 1.22; margin: 0 0 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .bm-frame-rule { height: 2px; background: linear-gradient(90deg, #0284c7, #bae6fd); width: 100%; margin-bottom: 8px; flex-shrink: 0; }
    .bm-frame-kicker { font-size: 10.5px; font-weight: 700; letter-spacing: 0.1em; color: #0284c7; text-transform: uppercase; margin-bottom: 12px; flex-shrink: 0; }
    .bm-body {
      flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr; gap: 22px;
      align-items: stretch; align-content: stretch; overflow: hidden;
    }
    .bm-body.two-col { grid-template-columns: minmax(0, 1.04fr) minmax(0, 0.96fr); align-items: start; }
    .bm-col {
      min-width: 0; max-height: 100%; overflow: hidden;
      display: flex; flex-direction: column; justify-content: flex-start; gap: 10px;
    }
    .bm-col.is-media-col { justify-content: center; }
    .bm-col.is-balanced-full { justify-content: flex-start; gap: 12px; padding-top: 2px; }
    .bm-bullets { margin: 0; padding-left: 18px; list-style: none; display: flex; flex-direction: column; gap: 9px; }
    .bm-bullets li { position: relative; margin: 0; font-size: 14.5px; line-height: 1.52; color: #15181c; }
    .bm-bullets li::before { content: "•"; position: absolute; left: -15px; top: 0; color: #0284c7; font-weight: 800; }
    .bm-card-grid {
      display: grid; grid-template-columns: 1fr; gap: 11px; margin: 0; padding: 0; list-style: none;
    }
    .bm-card-grid.is-two-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .bm-card-item {
      background: #f8fbff; border: 1px solid #dce8f5; border-left: 3.5px solid #0284c7;
      border-radius: 9px; padding: 11px 15px; font-size: 14.5px; line-height: 1.54; color: #15181c;
    }
    .bm-card-grid.is-spacious .bm-card-item { padding: 15px 18px; font-size: 15.5px; line-height: 1.6; }
    .bm-math {
      margin: 4px 0; padding: 10px 14px; text-align: center; font-size: 15px; overflow: hidden;
      background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;
    }
    .bm-svg svg { max-width: 100%; max-height: 280px; width: auto; height: auto; display: block; margin: 0 auto; }
    .bm-img img { max-width: 100%; max-height: 280px; width: auto; height: auto; display: block; margin: 0 auto; object-fit: contain; }
    .bm-code-wrap { margin-bottom: 8px; }
    .bm-code-light {
      margin: 0; padding: 9px 12px; background: #f5f7fa; border-left: 2.5px solid #bbdefb;
      color: #15181c; font-family: "Inconsolata", "JetBrains Mono", Consolas, monospace;
      font-size: 12px; line-height: 1.42; white-space: pre-wrap; word-break: break-word; overflow: hidden;
    }
    .bm-code-out {
      margin: 0; padding: 7px 11px; background: #ffffff; border: 1px solid #d0d7de; border-top: none;
      color: #3a4049; font-family: "Inconsolata", "JetBrains Mono", Consolas, monospace;
      font-size: 11.5px; line-height: 1.38; white-space: pre-wrap; word-break: break-word;
    }
    .bm-table { width: 100%; border-collapse: collapse; font-size: 12.5px; border-top: 2px solid #15181c; border-bottom: 2px solid #15181c; margin-top: 4px; }
    .bm-table th { text-align: left; padding: 6px 8px; font-weight: 700; border-bottom: 1px solid #64748b; color: #15181c; }
    .bm-table td { padding: 5px 8px; vertical-align: top; color: #15181c; line-height: 1.38; }
    .bm-foot {
      margin-top: auto; padding-top: 8px; display: flex; align-items: center; justify-content: space-between;
      font-size: 10.5px; color: #6a717b; flex-shrink: 0;
    }
  `;

  function openBeamerPdf(lesson, framework = 'PyTorch', lang = 'vi') {
    const isEn = lang === 'en';
    const availableFws = getLessonFrameworks(lesson, lang);
    let curFw = availableFws.find(f => f.toLowerCase() === String(framework || '').toLowerCase()) || framework || 'PyTorch';
    const cleanTitle = pickLang(lang, lesson.title, lesson.titleEn).replace(/\s*&\s*/g, isEn ? ' and ' : ' và ');
    const footerLeft = `§${lesson.num} ${cleanTitle} · ML Study (${curFw})`;
    const baseHref = (typeof location !== 'undefined' && location.href) ? location.href.split('#')[0].replace(/[^/]*$/, '') : '';
    const renderMath = (t, disp) => {
      if (window.katex) { try { return window.katex.renderToString(t, { displayMode: disp, throwOnError: false }); } catch {} }
      return `<code>${esc(t)}</code>`;
    };
    const fmtInline = txt => String(txt || '')
      .replace(/\$([^$]+)\$/g, (_, t) => renderMath(t, false))
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');

    document.getElementById('d2lPdfModal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'd2lPdfModal';
    modal.className = 'd2l-pdf-overlay';
    document.body.appendChild(modal);

    const buildPagesHtml = (slides, absoluteImg) => slides.map(sl => {
      if (sl.kind === 'cover') {
        return `
          <section class="bm-slide bm-cover">
            ${renderBrandLogoHtml(true)}
            <div class="bm-cover-kicker">${esc(sl.kicker)}</div>
            <h1 class="bm-cover-title">${esc(sl.title)}</h1>
            ${sl.subtitle ? `<p class="bm-cover-sub">${esc(sl.subtitle)}</p>` : ''}
          </section>`;
      }
      const mathHtml = sl.math.map(m => `<div class="bm-math">${renderMath(m.tex, true)}</div>`).join('');
      const svgHtml = sl.svgs.map(s => getSvg(s.id) ? `<div class="bm-svg">${getSvg(s.id)}</div>` : '').join('');
      const imgPrefix = absoluteImg ? baseHref : '';
      const imgHtml = !svgHtml && sl.imgs.length ? `<div class="bm-img"><img src="${esc(imgPrefix + sl.imgs[0].src)}" alt=""></div>` : '';
      const codeHtml = sl.codes.map(c => `
        <div class="bm-code-wrap">
          <pre class="bm-code-light"><code>${highlightLightHtml(c.code)}</code></pre>
          ${c.output ? `<pre class="bm-code-out">${esc(c.output)}</pre>` : ''}
        </div>`).join('');
      const tblHtml = sl.table ? `
        <table class="bm-table">
          ${sl.table.headers.length ? `<thead><tr>${sl.table.headers.map(h => `<th>${fmtInline(h)}</th>`).join('')}</tr></thead>` : ''}
          <tbody>${sl.table.rows.map(r => `<tr>${r.map(c => `<td>${fmtInline(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>` : '';
      const hasLeft = Boolean(sl.paras.length || mathHtml || tblHtml);
      const hasRight = Boolean(svgHtml || imgHtml || codeHtml);
      const useCards = !hasRight && !tblHtml && sl.paras.length > 0;
      const twoGridCls = (useCards && sl.paras.length >= 4 && !mathHtml) ? 'is-two-grid' : '';
      const spaciousCls = (useCards && sl.paras.length <= 2 && sl.math.length <= 1) ? 'is-spacious' : '';
      const parasHtml = sl.paras.length
        ? (useCards
            ? `<ul class="bm-card-grid ${twoGridCls} ${spaciousCls}">${sl.paras.map(p => `<li class="bm-card-item">${fmtInline(p)}</li>`).join('')}</ul>`
            : `<ul class="bm-bullets">${sl.paras.map(p => `<li>${fmtInline(p)}</li>`).join('')}</ul>`)
        : '';
      return `
        <section class="bm-slide">
          <h2 class="bm-frame-title">${esc(sl.title)}</h2>
          <div class="bm-frame-rule"></div>
          <div class="bm-frame-kicker">${esc(sl.kicker)}</div>
          <div class="bm-body ${hasLeft && hasRight ? 'two-col' : ''}">
            ${hasLeft ? `
              <div class="bm-col ${!hasRight ? 'is-balanced-full' : ''}">
                ${parasHtml}
                ${mathHtml}
                ${tblHtml}
              </div>` : ''}
            ${hasRight ? `<div class="bm-col is-media-col">${svgHtml}${imgHtml}${codeHtml}</div>` : ''}
          </div>
          <footer class="bm-foot">
            <span>${esc(footerLeft)}</span>
            ${renderBrandLogoHtml(false)}
          </footer>
        </section>`;
    }).join('');

    const printBeamer = slides => {
      const htmlDoc = `<!DOCTYPE html><html lang="${lang}"><head><meta charset="UTF-8"><title>${esc(lesson.num + ' ' + cleanTitle)} – Slides (${esc(curFw)})</title>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
        <style>
          * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          @page { size: 10in 5.625in; margin: 0; }
          html, body { margin: 0; padding: 0; width: 960px; background: #ffffff; }
          .bm-deck { display: block; margin: 0; padding: 0; }
          ${BEAMER_SLIDE_CSS}
          .bm-slide { width: 960px; height: 540px; page-break-after: always; break-after: page; page-break-inside: avoid; break-inside: avoid; box-shadow: none !important; border-radius: 0 !important; }
          .bm-slide:last-child { page-break-after: auto; break-after: auto; }
        </style></head><body><div class="bm-deck">${buildPagesHtml(slides, true)}</div></body></html>`;
      document.getElementById('d2lPdfPrintFrame')?.remove();
      const fr = document.createElement('iframe');
      fr.id = 'd2lPdfPrintFrame';
      fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
      document.body.appendChild(fr);
      const doc = fr.contentWindow.document;
      doc.open(); doc.write(htmlDoc); doc.close();
      let printed = false;
      const runPrint = () => {
        if (printed) return;
        printed = true;
        try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch {}
      };
      fr.onload = () => setTimeout(runPrint, 280);
      setTimeout(runPrint, 900);
    };

    const renderModal = () => {
      const slides = collectLessonSlides(lesson, curFw, lang);
      const fwSelectHtml = availableFws.length > 1 ? `
        <select class="d2l-rv-fwsel" id="pdfFwSelect" title="Framework">
          ${availableFws.map(f => `<option value="${esc(f)}" ${f.toLowerCase() === curFw.toLowerCase() ? 'selected' : ''}>${esc(f)}</option>`).join('')}
        </select>` : '';

      modal.innerHTML = `
        <style id="d2lBeamerInlineStyle">${BEAMER_SLIDE_CSS}</style>
        <div class="d2l-pdf-shell">
          <header class="d2l-rv-topbar">
            <div class="d2l-rv-brand" data-pdf-close title="${isEn ? 'Back to lesson' : 'Quay lại bài học'}">
              ${renderLogoMarkSvg(34, 22)}
              <span><strong>ML STUDY</strong><small>SLIDES PDF · ${esc(curFw.toUpperCase())}</small></span>
            </div>
            <div class="d2l-rv-navlinks">
              ${fwSelectHtml}
              <button type="button" class="d2l-rv-link" data-pdf-html>HTML Slides</button>
              <button type="button" class="d2l-rv-link" data-pdf-pptx>PowerPoint</button>
              <button type="button" class="d2l-rv-link" data-pdf-tex>LaTeX</button>
              <button type="button" class="d2l-rv-fs" data-pdf-print>⬇ ${isEn ? 'Save / Print PDF (16:9)' : 'Xuất / Lưu PDF (16:9)'}</button>
              <button type="button" class="d2l-rv-fs" data-pdf-close>✕ ${isEn ? 'Close' : 'Đóng'}</button>
            </div>
          </header>
          <div class="d2l-pdf-scroll">
            <div class="d2l-pdf-meta">§${esc(lesson.num)} ${esc(cleanTitle)} · ${slides.length} ${isEn ? 'slides (16:9 widescreen)' : 'trang slide (tỷ lệ 16:9)'} · ${esc(curFw)}</div>
            <div class="d2l-pdf-deck">${buildPagesHtml(slides, false)}</div>
          </div>
        </div>
      `;

      modal.querySelectorAll('[data-pdf-close]').forEach(b => b.addEventListener('click', close));
      modal.querySelector('[data-pdf-print]')?.addEventListener('click', () => printBeamer(slides));
      modal.querySelector('[data-pdf-html]')?.addEventListener('click', () => { close(); openHtmlSlides(lesson, curFw, lang); });
      modal.querySelector('[data-pdf-pptx]')?.addEventListener('click', () => downloadPptx(lesson, curFw, lang));
      modal.querySelector('[data-pdf-tex]')?.addEventListener('click', () => downloadLatex(lesson, curFw, lang));
      modal.querySelector('#pdfFwSelect')?.addEventListener('change', e => {
        curFw = e.target.value;
        renderModal();
      });
    };

    const onKey = e => { if (e.key === 'Escape') close(); };
    const close = () => {
      document.removeEventListener('keydown', onKey);
      modal.remove();
    };
    document.addEventListener('keydown', onKey);
    renderModal();
  }

  /* ===================== BỘ ĐÓNG GÓI ZIP NHỊ PHÂN CHUẨN PKZIP (HỖ TRỢ TEXT + PNG BINARY, DOS DATE HỢP LỆ) ===================== */
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function buildZipBlob(files, mime) {
    const enc = new TextEncoder();
    const parts = [], central = [];
    let offset = 0;
    const dosTime = 0x6000; // 12:00:00
    const dosDate = 0x5821; // 2024-01-01 (valid non-zero month/day required by Windows OPC!)
    files.forEach(f => {
      const nameB = enc.encode(f.name);
      const dataB = f.bytes instanceof Uint8Array ? f.bytes : enc.encode(String(f.content || ''));
      const crc = crc32(dataB);
      const lh = new ArrayBuffer(30 + nameB.length);
      const dv = new DataView(lh);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(6, 0x0800, true);
      dv.setUint16(8, 0, true);
      dv.setUint16(10, dosTime, true);
      dv.setUint16(12, dosDate, true);
      dv.setUint32(14, crc, true);
      dv.setUint32(18, dataB.length, true);
      dv.setUint32(22, dataB.length, true);
      dv.setUint16(26, nameB.length, true);
      dv.setUint16(28, 0, true);
      new Uint8Array(lh, 30).set(nameB);
      parts.push(new Uint8Array(lh), dataB);

      const ch = new ArrayBuffer(46 + nameB.length);
      const cdv = new DataView(ch);
      cdv.setUint32(0, 0x02014b50, true);
      cdv.setUint16(4, 20, true);
      cdv.setUint16(6, 20, true);
      cdv.setUint16(8, 0x0800, true);
      cdv.setUint16(10, 0, true);
      cdv.setUint16(12, dosTime, true);
      cdv.setUint16(14, dosDate, true);
      cdv.setUint32(16, crc, true);
      cdv.setUint32(20, dataB.length, true);
      cdv.setUint32(24, dataB.length, true);
      cdv.setUint16(28, nameB.length, true);
      cdv.setUint16(30, 0, true);
      cdv.setUint16(32, 0, true);
      cdv.setUint16(34, 0, true);
      cdv.setUint16(36, 0, true);
      cdv.setUint32(38, 0, true);
      cdv.setUint32(42, offset, true);
      new Uint8Array(ch, 46).set(nameB);
      central.push(new Uint8Array(ch));
      offset += lh.byteLength + dataB.length;
    });
    const cdSize = central.reduce((s, a) => s + a.byteLength, 0);
    const eocd = new ArrayBuffer(22);
    const edv = new DataView(eocd);
    edv.setUint32(0, 0x06054b50, true);
    edv.setUint16(4, 0, true);
    edv.setUint16(6, 0, true);
    edv.setUint16(8, files.length, true);
    edv.setUint16(10, files.length, true);
    edv.setUint32(12, cdSize, true);
    edv.setUint32(16, offset, true);
    edv.setUint16(20, 0, true);
    return new Blob([...parts, ...central, new Uint8Array(eocd)], { type: mime });
  }

  /* Sinh PNG 100% hợp lệ chuẩn RFC-2083 bằng thuần JS (dùng cho LaTeX ml-logo.png khi không có Canvas) */
  function makeValidRgbaPng(w, h, drawPixel) {
    const raw = new Uint8Array(h * (1 + w * 4));
    let p = 0;
    for (let y = 0; y < h; y++) {
      raw[p++] = 0; // filter none
      for (let x = 0; x < w; x++) {
        const [r, g, b, a] = drawPixel(x, y);
        raw[p++] = r; raw[p++] = g; raw[p++] = b; raw[p++] = a;
      }
    }
    // Store uncompressed zlib blocks (max 65535 bytes per block)
    const blocks = [];
    blocks.push(new Uint8Array([0x78, 0x01]));
    for (let off = 0; off < raw.length; off += 65535) {
      const len = Math.min(65535, raw.length - off);
      const last = (off + len >= raw.length) ? 1 : 0;
      const hdr = new Uint8Array(5);
      hdr[0] = last;
      hdr[1] = len & 0xFF; hdr[2] = (len >>> 8) & 0xFF;
      const nlen = (~len) & 0xFFFF;
      hdr[3] = nlen & 0xFF; hdr[4] = (nlen >>> 8) & 0xFF;
      blocks.push(hdr, raw.subarray(off, off + len));
    }
    let s1 = 1, s2 = 0;
    for (let i = 0; i < raw.length; i++) { s1 = (s1 + raw[i]) % 65521; s2 = (s2 + s1) % 65521; }
    const adler = new Uint8Array([(s2 >>> 8) & 0xFF, s2 & 0xFF, (s1 >>> 8) & 0xFF, s1 & 0xFF]);
    blocks.push(adler);
    const idatLen = blocks.reduce((s, b) => s + b.length, 0);
    const idatData = new Uint8Array(idatLen);
    let ioff = 0;
    blocks.forEach(b => { idatData.set(b, ioff); ioff += b.length; });

    const makeChunk = (typeStr, data) => {
      const out = new Uint8Array(12 + data.length);
      const dv = new DataView(out.buffer);
      dv.setUint32(0, data.length, false);
      for (let i = 0; i < 4; i++) out[4 + i] = typeStr.charCodeAt(i);
      out.set(data, 8);
      dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)), false);
      return out;
    };
    const ihdr = new Uint8Array(13);
    const idv = new DataView(ihdr.buffer);
    idv.setUint32(0, w, false); idv.setUint32(4, h, false);
    ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
    const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
    const c1 = makeChunk('IHDR', ihdr), c2 = makeChunk('IDAT', idatData), c3 = makeChunk('IEND', new Uint8Array(0));
    const res = new Uint8Array(sig.length + c1.length + c2.length + c3.length);
    res.set(sig, 0); res.set(c1, sig.length); res.set(c2, sig.length + c1.length); res.set(c3, sig.length + c1.length + c2.length);
    return res;
  }

  function buildFallbackLogoPng() {
    return makeValidRgbaPng(120, 36, (x, y) => {
      // Vẽ chữ M + vòng tròn quỹ đạo màu xanh (#0369a1 / #0ea5e9)
      const inLeftStem = x >= 6 && x <= 9 && y >= 7 && y <= 28;
      const inDiag1 = y >= 7 && y <= 25 && Math.abs((x - 7) - (y - 7) * 0.65) < 1.8;
      const inDiag2 = y >= 10 && y <= 25 && Math.abs((x - 18) - (25 - y) * 0.55) < 1.8;
      const distC = Math.hypot(x - 36, y - 18);
      const inRing = distC >= 8.2 && distC <= 11.4;
      const inArc = x >= 27 && x <= 47 && Math.abs((y - 25) + (x - 27) * 0.65) < 1.5;
      if (inLeftStem || inDiag1 || inDiag2 || inArc) return [3, 105, 161, 255];
      if (inRing) return [14, 165, 233, 255];
      return [255, 255, 255, 255];
    });
  }

  function dataUrlToBytes(dataUrl) {
    const b64 = String(dataUrl || '').split(',')[1] || '';
    if (!b64 || typeof atob !== 'function') return null;
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  async function renderBrandLogoPngBytes() {
    try {
      if (typeof document === 'undefined' || !document.createElement) return buildFallbackLogoPng();
      const can = document.createElement('canvas');
      can.width = 460; can.height = 110;
      const ctx = can.getContext('2d');
      if (!ctx) return buildFallbackLogoPng();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, can.width, can.height);
      // Vẽ biểu tượng Ảnh 2 (M + vòng tròn quỹ đạo) tỷ lệ x2.4
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 9.5;
      ctx.beginPath();
      ctx.moveTo(16, 78);
      ctx.lineTo(16, 28);
      ctx.lineTo(42, 68);
      ctx.lineTo(62, 34);
      ctx.stroke();

      ctx.strokeStyle = '#0EA5E9';
      ctx.lineWidth = 8.6;
      ctx.beginPath();
      ctx.arc(88, 52, 24, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 6.4;
      ctx.beginPath();
      ctx.moveTo(68, 68);
      ctx.quadraticCurveTo(86, 44, 114, 36);
      ctx.stroke();

      ctx.fillStyle = '#262B33';
      ctx.font = '600 32px "Segoe UI", Arial, sans-serif';
      ctx.fillText('ML STUDY', 132, 52);
      ctx.fillStyle = '#525B66';
      ctx.font = '400 18px "Segoe UI", Arial, sans-serif';
      ctx.fillText('MACHINE LEARNING', 133, 82);
      return dataUrlToBytes(can.toDataURL('image/png')) || buildFallbackLogoPng();
    } catch {
      return buildFallbackLogoPng();
    }
  }

  async function rasterizeAssetToPng(srcOrSvg, isSvg) {
    try {
      if (typeof document === 'undefined' || typeof Image === 'undefined') return null;
      let url = srcOrSvg;
      let revoke = false;
      if (isSvg) {
        let svgTxt = String(srcOrSvg || '').trim();
        if (!svgTxt) return null;
        if (!/xmlns=/.test(svgTxt)) svgTxt = svgTxt.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
        const blob = new Blob([svgTxt], { type: 'image/svg+xml;charset=utf-8' });
        url = URL.createObjectURL(blob);
        revoke = true;
      }
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = url;
      });
      const w = Math.max(240, Math.min(1400, img.naturalWidth || img.width || 720));
      const h = Math.max(160, Math.min(1000, img.naturalHeight || img.height || 440));
      const can = document.createElement('canvas');
      can.width = w; can.height = h;
      const ctx = can.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      if (revoke) URL.revokeObjectURL(url);
      const bytes = dataUrlToBytes(can.toDataURL('image/png'));
      return bytes ? { bytes, w, h } : null;
    } catch {
      return null;
    }
  }

  /* ===================== 3. POWERPOINT (.PPTX OOXML CHUẨN ECMA-376 · MỞ TRỰC TIẾP TRÊN POWERPOINT) ===================== */
  function buildPptxCodeRunsXml(code, sz = 950) {
    const lines = String(code || '').split('\n').slice(0, 16);
    const out = [];
    lines.forEach((line, li) => {
      const toks = tokenizePython(line.slice(0, 78));
      if (!toks.length) {
        out.push(`<a:r><a:rPr lang="en-US" sz="${sz}" dirty="0"><a:latin typeface="Consolas"/></a:rPr><a:t xml:space="preserve"> </a:t></a:r>`);
      } else {
        toks.forEach(tk => {
          let clr = '15181C', bAttr = '', iAttr = '';
          if (tk.type === 'kw') { clr = '007020'; bAttr = ' b="1"'; }
          else if (tk.type === 'bi') { clr = '008000'; }
          else if (tk.type === 'fn') { clr = '06287E'; }
          else if (tk.type === 'num') { clr = '40A070'; }
          else if (tk.type === 'str') { clr = '4070A0'; }
          else if (tk.type === 'com') { clr = '60A0B0'; iAttr = ' i="1"'; }
          else if (tk.type === 'op') { clr = '666666'; }
          out.push(`<a:r><a:rPr lang="en-US" sz="${sz}"${bAttr}${iAttr} dirty="0"><a:solidFill><a:srgbClr val="${clr}"/></a:solidFill><a:latin typeface="Consolas"/></a:rPr><a:t xml:space="preserve">${xmlEsc(tk.val)}</a:t></a:r>`);
        });
      }
      if (li < lines.length - 1) out.push('<a:br/>');
    });
    return `<a:p><a:pPr marL="0" indent="0"><a:buNone/></a:pPr>${out.join('')}</a:p>`;
  }

  function buildPptxBulletParaXml(rawMd) {
    const clean = String(rawMd || '').replace(/\$\$([^$]+)\$\$/g, (_, t) => texToUnicode(t)).replace(/\$([^$]+)\$/g, (_, t) => texToUnicode(t)).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    const parts = clean.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
    const runs = parts.map(seg => {
      if (seg.startsWith('**') && seg.endsWith('**')) {
        return `<a:r><a:rPr lang="en-US" sz="1350" b="1" dirty="0"><a:solidFill><a:srgbClr val="15181C"/></a:solidFill></a:rPr><a:t xml:space="preserve">${xmlEsc(seg.slice(2, -2))}</a:t></a:r>`;
      }
      if (seg.startsWith('`') && seg.endsWith('`')) {
        return `<a:r><a:rPr lang="en-US" sz="1250" dirty="0"><a:solidFill><a:srgbClr val="1E293B"/></a:solidFill><a:latin typeface="Consolas"/></a:rPr><a:t xml:space="preserve">${xmlEsc(seg.slice(1, -1))}</a:t></a:r>`;
      }
      return `<a:r><a:rPr lang="en-US" sz="1350" dirty="0"><a:solidFill><a:srgbClr val="15181C"/></a:solidFill></a:rPr><a:t xml:space="preserve">${xmlEsc(seg.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1'))}</a:t></a:r>`;
    }).join('');
    return `<a:p><a:pPr marL="182880" indent="-182880"><a:spcBef><a:spcPts val="500"/></a:spcBef><a:buClr><a:srgbClr val="2196F3"/></a:buClr><a:buChar char="•"/></a:pPr>${runs || '<a:endParaRPr lang="en-US"/>'}</a:p>`;
  }

  function makePptxVectorBrandXml(baseId, x, y, large) {
    const boxSz = large ? 480000 : 210000;
    const lineW = large ? 28575 : 15875;
    const txX = x + boxSz + (large ? 130000 : 65000);
    const txW = large ? 2350000 : 1120000;
    const sz1 = large ? 1700 : 760;
    const sz2 = large ? 980 : 520;
    const spc1 = large ? 220 : 120;
    const spc2 = large ? 200 : 110;
    const markSz = large ? 1300 : 620;
    return `
    <p:sp>
      <p:nvSpPr><p:cNvPr id="${baseId}" name="BrandIcon"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr>
        <a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${boxSz}" cy="${boxSz}"/></a:xfrm>
        <a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 12000"/></a:avLst></a:prstGeom>
        <a:noFill/>
        <a:ln w="${lineW}"><a:solidFill><a:srgbClr val="2196F3"/></a:solidFill></a:ln>
      </p:spPr>
      <p:txBody><a:bodyPr anchor="ctr" lIns="0" rIns="0" tIns="0" bIns="0"/><a:lstStyle/><a:p><a:pPr algn="ctr"><a:buNone/></a:pPr><a:r><a:rPr lang="en-US" sz="${markSz}" b="1" dirty="0"><a:solidFill><a:srgbClr val="2196F3"/></a:solidFill></a:rPr><a:t>ML</a:t></a:r></a:p></p:txBody>
    </p:sp>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="${baseId + 1}" name="BrandText"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="${txX}" y="${y}"/><a:ext cx="${txW}" cy="${boxSz}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody>
        <a:bodyPr anchor="ctr" lIns="0" rIns="0" tIns="0" bIns="0" wrap="none"/>
        <a:lstStyle/>
        <a:p><a:pPr algn="l"><a:buNone/></a:pPr><a:r><a:rPr lang="en-US" sz="${sz1}" b="1" spc="${spc1}" dirty="0"><a:solidFill><a:srgbClr val="262B33"/></a:solidFill></a:rPr><a:t>ML STUDY</a:t></a:r></a:p>
        <a:p><a:pPr algn="l"><a:buNone/></a:pPr><a:r><a:rPr lang="en-US" sz="${sz2}" spc="${spc2}" dirty="0"><a:solidFill><a:srgbClr val="525B66"/></a:solidFill></a:rPr><a:t>MACHINE LEARNING</a:t></a:r></a:p>
      </p:txBody>
    </p:sp>`;
  }

  function makePptxSlideXml(sl, footerLeft, figInfo) {
    // Khung 16:9 chuẩn lenet.pptx: cx = 9144000 (10 in), cy = 5143500 (5.625 in)
    if (sl.kind === 'cover') {
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
    <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    ${makePptxVectorBrandXml(20, 3260000, 1020000, true)}
    <p:sp>
      <p:nvSpPr><p:cNvPr id="3" name="CoverKicker"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="685800" y="1920000"/><a:ext cx="7772400" cy="360000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr wrap="square" anchor="ctr"/><a:lstStyle/><a:p><a:pPr algn="ctr"><a:buNone/></a:pPr><a:r><a:rPr lang="en-US" sz="1200" b="1" cap="all" spc="140" dirty="0"><a:solidFill><a:srgbClr val="2196F3"/></a:solidFill></a:rPr><a:t>${xmlEsc(sl.kicker)}</a:t></a:r></a:p></p:txBody>
    </p:sp>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="4" name="CoverTitle"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="548640" y="2320000"/><a:ext cx="8046720" cy="1050000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr wrap="square" anchor="ctr"><a:normAutofit/></a:bodyPr><a:lstStyle/><a:p><a:pPr algn="ctr"><a:buNone/></a:pPr><a:r><a:rPr lang="en-US" sz="3200" b="1" dirty="0"><a:solidFill><a:srgbClr val="15181C"/></a:solidFill></a:rPr><a:t>${xmlEsc(sl.title)}</a:t></a:r></a:p></p:txBody>
    </p:sp>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="5" name="CoverSubtitle"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="822960" y="3440000"/><a:ext cx="7498080" cy="900000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:pPr algn="ctr"><a:buNone/></a:pPr><a:r><a:rPr lang="en-US" sz="1350" dirty="0"><a:solidFill><a:srgbClr val="3A4049"/></a:solidFill></a:rPr><a:t>${xmlEsc(sl.subtitle || '')}</a:t></a:r></a:p></p:txBody>
    </p:sp>
  </p:spTree></p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>`;
    }

    const hasCode = sl.codes && sl.codes.length > 0;
    const hasFig = Boolean(figInfo && figInfo.relId);
    const hasRight = hasCode || hasFig;
    const bulletXml = [
      ...sl.paras.map(buildPptxBulletParaXml),
      ...sl.math.map(m => `<a:p><a:pPr algn="ctr" marL="0" indent="0"><a:spcBef><a:spcPts val="600"/></a:spcBef><a:buNone/></a:pPr><a:r><a:rPr lang="en-US" sz="1400" i="1" dirty="0"><a:solidFill><a:srgbClr val="0F172A"/></a:solidFill><a:latin typeface="Cambria Math"/></a:rPr><a:t>${xmlEsc(texToUnicode(m.tex))}</a:t></a:r></a:p>`),
      ...(sl.table ? sl.table.rows.slice(0, 6).map(r => buildPptxBulletParaXml(`**${r[0] || ''}:** ${r.slice(1).join('  ·  ')}`)) : [])
    ].join('');

    const leftW = hasRight ? 4060000 : 8412480;
    const rightX = 4580000;
    const rightW = 4198240;

    let rightShapesXml = '';
    let nextShapeId = 10;
    let codeTopBound = 1020000;
    let codeMaxH = 3520000;

    if (hasFig) {
      const boxH = hasCode ? 1750000 : 3350000;
      const ratio = (figInfo.w && figInfo.h) ? (figInfo.w / figInfo.h) : 1.5;
      let drawW = rightW;
      let drawH = Math.round(drawW / ratio);
      if (drawH > boxH) { drawH = boxH; drawW = Math.round(drawH * ratio); }
      const drawX = rightX + Math.max(0, Math.round((rightW - drawW) / 2));
      const drawY = 1020000 + Math.max(0, Math.round((boxH - drawH) / 2));
      rightShapesXml += `
    <p:pic>
      <p:nvPicPr><p:cNvPr id="${nextShapeId++}" name="Figure"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>
      <p:blipFill><a:blip r:embed="${figInfo.relId}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>
      <p:spPr><a:xfrm><a:off x="${drawX}" y="${drawY}"/><a:ext cx="${drawW}" cy="${drawH}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
    </p:pic>`;
      codeTopBound = 2860000;
      codeMaxH = 1700000;
    }

    if (hasCode) {
      const joinedCode = sl.codes.map(c => c.output ? `${c.code}\n# => ${c.output.replace(/\n/g, '\n#    ')}` : c.code).join('\n\n');
      const lineCnt = Math.min(16, Math.max(1, joinedCode.split('\n').length));
      const codeH = Math.min(codeMaxH, Math.max(420000, lineCnt * 195000 + 210000));
      const codeY = hasFig ? codeTopBound : (codeTopBound + Math.max(0, Math.round((codeMaxH - codeH) * 0.25)));
      rightShapesXml += `
    <p:sp>
      <p:nvSpPr><p:cNvPr id="${nextShapeId++}" name="CodeShade"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr>
        <a:xfrm><a:off x="${rightX}" y="${codeY}"/><a:ext cx="${rightW}" cy="${codeH}"/></a:xfrm>
        <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
        <a:solidFill><a:srgbClr val="F5F7FA"/></a:solidFill>
        <a:ln w="9525"><a:solidFill><a:srgbClr val="D0D7DE"/></a:solidFill></a:ln>
      </p:spPr>
      <p:txBody><a:bodyPr lIns="114300" rIns="91440" tIns="91440" bIns="91440" wrap="square"><a:normAutofit/></a:bodyPr><a:lstStyle/>${buildPptxCodeRunsXml(joinedCode, 940)}</p:txBody>
    </p:sp>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="${nextShapeId++}" name="CodeAccent"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="${rightX}" y="${codeY}"/><a:ext cx="25400" cy="${codeH}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="BBDEFB"/></a:solidFill></p:spPr>
      <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody>
    </p:sp>`;
    }

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
    <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="2" name="SlideTitle"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="365760" y="160000"/><a:ext cx="8412480" cy="540000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr anchor="b" lIns="0" rIns="0" tIns="0" bIns="36000" wrap="square"><a:normAutofit/></a:bodyPr><a:lstStyle/><a:p><a:pPr><a:buNone/></a:pPr><a:r><a:rPr lang="en-US" sz="2100" b="1" dirty="0"><a:solidFill><a:srgbClr val="15181C"/></a:solidFill></a:rPr><a:t>${xmlEsc(sl.title)}</a:t></a:r></a:p></p:txBody>
    </p:sp>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="3" name="TitleRule"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="365760" y="720000"/><a:ext cx="8412480" cy="14000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="BBDEFB"/></a:solidFill></p:spPr>
      <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody>
    </p:sp>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="4" name="ContentCol"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="365760" y="810000"/><a:ext cx="${leftW}" cy="3820000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr lIns="0" rIns="45720" tIns="0" bIns="0" wrap="square"><a:normAutofit/></a:bodyPr><a:lstStyle/>
        <a:p><a:pPr marL="0" indent="0"><a:buNone/></a:pPr><a:r><a:rPr lang="en-US" sz="900" b="1" cap="all" spc="110" dirty="0"><a:solidFill><a:srgbClr val="2196F3"/></a:solidFill></a:rPr><a:t>${xmlEsc(sl.kicker)}</a:t></a:r></a:p>
        ${bulletXml || '<a:p><a:endParaRPr lang="en-US"/></a:p>'}
      </p:txBody>
    </p:sp>
    ${rightShapesXml}
    <p:sp>
      <p:nvSpPr><p:cNvPr id="5" name="FooterLeft"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="365760" y="4760000"/><a:ext cx="6200000" cy="260000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr lIns="0" rIns="0" tIns="0" bIns="0" anchor="ctr"/><a:lstStyle/><a:p><a:pPr><a:buNone/></a:pPr><a:r><a:rPr lang="en-US" sz="900" dirty="0"><a:solidFill><a:srgbClr val="6A717B"/></a:solidFill></a:rPr><a:t>${xmlEsc(footerLeft)}</a:t></a:r></a:p></p:txBody>
    </p:sp>
    ${makePptxVectorBrandXml(24, 7380000, 4760000, false)}
  </p:spTree></p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>`;
  }

  async function buildPptxBlobAsync(lesson, framework = 'PyTorch', lang = 'vi') {
    const isEn = lang === 'en';
    const slides = collectLessonSlides(lesson, framework, lang);
    const cleanTitle = pickLang(lang, lesson.title, lesson.titleEn).replace(/\s*&\s*/g, isEn ? ' and ' : ' và ');
    const footerLeft = `§${lesson.num} ${cleanTitle}  ·  ML Study (${framework})`;
    const files = [];
    const slideOverrides = [];
    const sldIdList = [];
    const presRels = [
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>',
      '<Relationship Id="rIdPresProps" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/presProps" Target="presProps.xml"/>',
      '<Relationship Id="rIdViewProps" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/viewProps" Target="viewProps.xml"/>',
      '<Relationship Id="rIdTheme1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>',
      '<Relationship Id="rIdTableStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/tableStyles" Target="tableStyles.xml"/>'
    ];

    let mediaCounter = 1;

    for (let idx = 0; idx < slides.length; idx++) {
      const sl = slides[idx];
      const n = idx + 1;
      const relEntries = [
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>'
      ];
      let figInfo = null;
      if (sl.kind === 'content') {
        let pngObj = null;
        if (sl.svgs && sl.svgs.length && getSvg(sl.svgs[0].id)) {
          pngObj = await rasterizeAssetToPng(getSvg(sl.svgs[0].id), true);
        } else if (sl.imgs && sl.imgs.length) {
          pngObj = await rasterizeAssetToPng(sl.imgs[0].src, false);
        }
        if (pngObj && pngObj.bytes) {
          const mediaName = `image${mediaCounter++}.png`;
          files.push({ name: `ppt/media/${mediaName}`, bytes: pngObj.bytes });
          relEntries.push(`<Relationship Id="rIdFig" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${mediaName}"/>`);
          figInfo = { relId: 'rIdFig', w: pngObj.w, h: pngObj.h };
        }
      }

      files.push({ name: `ppt/slides/slide${n}.xml`, content: makePptxSlideXml(sl, footerLeft, figInfo) });
      files.push({
        name: `ppt/slides/_rels/slide${n}.xml.rels`,
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${relEntries.join('')}</Relationships>`
      });
      slideOverrides.push(`<Override PartName="/ppt/slides/slide${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`);
      sldIdList.push(`<p:sldId id="${256 + idx}" r:id="rIdSlide${n}"/>`);
      presRels.push(`<Relationship Id="rIdSlide${n}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${n}.xml"/>`);
    }

    const lvlDefs = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(lv =>
      `<a:lvl${lv}pPr marL="${(lv - 1) * 457200}" algn="l" defTabSz="457200" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="${Math.max(1200, 1800 - (lv - 1) * 100)}" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl${lv}pPr>`
    ).join('');

    const nowIso = '2026-12-12T00:00:00Z';
    files.push(
      {
        name: '[Content_Types].xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/presProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presProps+xml"/><Override PartName="/ppt/viewProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.viewProps+xml"/><Override PartName="/ppt/tableStyles.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.tableStyles+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>${slideOverrides.join('')}</Types>`
      },
      {
        name: '_rels/.rels',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`
      },
      {
        name: 'docProps/core.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xmlEsc(lesson.num + ' ' + cleanTitle)}</dc:title><dc:creator>ML Study</dc:creator><cp:lastModifiedBy>ML Study</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:modified></cp:coreProperties>`
      },
      {
        name: 'docProps/app.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"><TotalTime>1</TotalTime><Application>Microsoft Office PowerPoint</Application><PresentationFormat>On-screen Show (16:9)</PresentationFormat><Slides>${slides.length}</Slides><Notes>0</Notes><HiddenSlides>0</HiddenSlides><MMClips>0</MMClips><ScaleCrop>false</ScaleCrop><Company>ML Study</Company><LinksUpToDate>false</LinksUpToDate><SharedDoc>false</SharedDoc><HyperlinksChanged>false</HyperlinksChanged><AppVersion>16.0000</AppVersion></Properties>`
      },
      {
        name: 'ppt/presentation.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" saveSubsetFonts="1" autoCompressPictures="0"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${sldIdList.join('')}</p:sldIdLst><p:sldSz cx="9144000" cy="5143500" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle><a:defPPr><a:defRPr lang="en-US"/></a:defPPr>${lvlDefs}</p:defaultTextStyle></p:presentation>`
      },
      {
        name: 'ppt/_rels/presentation.xml.rels',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${presRels.join('')}</Relationships>`
      },
      {
        name: 'ppt/presProps.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentationPr xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"/>`
      },
      {
        name: 'ppt/viewProps.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:viewPr xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:normalViewPr><p:restoredLeft sz="15620"/><p:restoredTop sz="94660"/></p:normalViewPr><p:slideViewPr><p:cSldViewPr><p:cViewPr varScale="1"><p:scale><a:sx n="100" d="100"/><a:sy n="100" d="100"/></p:scale><p:origin x="0" y="0"/></p:cViewPr></p:cSldViewPr></p:slideViewPr><p:gridSpacing cx="72008" cy="72008"/></p:viewPr>`
      },
      {
        name: 'ppt/tableStyles.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:tblStyleLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>`
      },
      {
        name: 'ppt/slideMasters/slideMaster1.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle><a:lvl1pPr algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="2800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mj-lt"/><a:ea typeface="+mj-ea"/><a:cs typeface="+mj-cs"/></a:defRPr></a:lvl1pPr></p:titleStyle><p:bodyStyle>${lvlDefs}</p:bodyStyle><p:otherStyle>${lvlDefs}</p:otherStyle></p:txStyles></p:sldMaster>`
      },
      {
        name: 'ppt/slideMasters/_rels/slideMaster1.xml.rels',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/></Relationships>`
      },
      {
        name: 'ppt/slideLayouts/slideLayout1.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank" preserve="1"><p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`
      },
      {
        name: 'ppt/slideLayouts/_rels/slideLayout1.xml.rels',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>`
      },
      {
        name: 'ppt/theme/theme1.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="D2L"><a:themeElements><a:clrScheme name="D2L"><a:dk1><a:srgbClr val="15181C"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="3A4049"/></a:dk2><a:lt2><a:srgbClr val="F5F7FA"/></a:lt2><a:accent1><a:srgbClr val="2196F3"/></a:accent1><a:accent2><a:srgbClr val="1976D2"/></a:accent2><a:accent3><a:srgbClr val="2F855A"/></a:accent3><a:accent4><a:srgbClr val="7C3AED"/></a:accent4><a:accent5><a:srgbClr val="0891B2"/></a:accent5><a:accent6><a:srgbClr val="DC2626"/></a:accent6><a:hlink><a:srgbClr val="1976D2"/></a:hlink><a:folHlink><a:srgbClr val="6D28D9"/></a:folHlink></a:clrScheme><a:fontScheme name="D2L"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="D2L"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="9525" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/></a:ln><a:ln w="25400" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/></a:ln><a:ln w="38100" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/></a:theme>`
      }
    );

    return buildZipBlob(files, 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
  }

  function downloadPptx(lesson, framework = 'PyTorch', lang = 'vi') {
    const fname = `${lesson.num}_${lesson.id}_${framework.toLowerCase()}_${lang}.pptx`;
    return buildPptxBlobAsync(lesson, framework, lang).then(blob => {
      triggerDownload(blob, fname);
      return blob;
    });
  }

  /* ===================== 4. LATEX BEAMER PACKAGE (-latex.zip Y HỆT linear-algebra-latex.zip) ===================== */
  function texEscapeText(str) {
    return String(str || '').replace(/[\\&%$#_{}~^]/g, ch => ({
      '\\': '\\textbackslash{}',
      '&': '\\&',
      '%': '\\%',
      '$': '\\$',
      '#': '\\#',
      '_': '\\_',
      '{': '\\{',
      '}': '\\}',
      '~': '\\textasciitilde{}',
      '^': '\\textasciicircum{}'
    }[ch] || ch));
  }

  function mdToLatex(md) {
    const src = String(md || '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    const chunks = src.split(/(\$\$[^$]+\$\$|\$[^$]+\$|\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
    return chunks.map(seg => {
      if (seg.startsWith('$$') && seg.endsWith('$$')) return `\\[${seg.slice(2, -2)}\\]`;
      if (seg.startsWith('$') && seg.endsWith('$')) return `\\(${seg.slice(1, -1)}\\)`;
      if (seg.startsWith('**') && seg.endsWith('**')) return `\\textbf{${mdToLatex(seg.slice(2, -2))}}`;
      if (seg.startsWith('`') && seg.endsWith('`')) return `\\texttt{${texEscapeText(seg.slice(1, -1))}}`;
      return texEscapeText(seg);
    }).join('');
  }

  function verbEscapeHighlighting(str) {
    return String(str || '').replace(/[\\{}]/g, c => ({ '\\': '\\textbackslash{}', '{': '\\{', '}': '\\}' }[c]));
  }

  function codeToShadedLatex(code, output) {
    const lines = String(code || '').split('\n');
    const hlLines = lines.map(line => {
      return tokenizePython(line).map(tk => {
        const v = verbEscapeHighlighting(tk.val);
        if (tk.type === 'kw') return `\\KeywordTok{${v}}`;
        if (tk.type === 'bi') return `\\BuiltInTok{${v}}`;
        if (tk.type === 'fn') return `\\FunctionTok{${v}}`;
        if (tk.type === 'num') return tk.val.includes('.') ? `\\FloatTok{${v}}` : `\\DecValTok{${v}}`;
        if (tk.type === 'str') return `\\StringTok{${v}}`;
        if (tk.type === 'com') return `\\CommentTok{${v}}`;
        if (tk.type === 'op') return `\\OperatorTok{${v}}`;
        return `\\NormalTok{${v}}`;
      }).join('');
    }).join('\n');

    let block = `\\begin{Shaded}\n\\begin{Highlighting}[]\n${hlLines}\n\\end{Highlighting}\n\\end{Shaded}`;
    if (output && String(output).trim()) {
      block += `\n\n\\begin{Output}\n${String(output).trim()}\n\\end{Output}`;
    }
    return block;
  }

  const D2L_BEAMER_STY = `% D2L Beamer theme (compatible with XeLaTeX / LuaLaTeX / pdfLaTeX)
% Proportions follow 10 x 5.625 in scaled to Beamer 16:9 (160 x 90 mm):
% body 11.3 pt, title 15.1 pt, footer 6.3 pt.
\\usefonttheme{professionalfonts}
\\usepackage{iftex}
\\ifPDFTeX
  \\newcommand\\dtlletterspace[2]{#2}
\\else
  \\IfFontExistsTF{SourceSans3-Regular.ttf}{%
    \\setsansfont{SourceSans3}[Extension=.ttf, UprightFont=*-Regular, BoldFont=*-Bold, ItalicFont=*-Italic, BoldItalicFont=*-Bold]}{%
  \\IfFontExistsTF{Source Sans 3}{\\setsansfont{Source Sans 3}}{%
  \\IfFontExistsTF{Inter}{\\setsansfont{Inter}}{%
  \\IfFontExistsTF{Segoe UI}{\\setsansfont{Segoe UI}}{%
  \\IfFontExistsTF{Arial}{\\setsansfont{Arial}}{}}}}}
  \\IfFontExistsTF{Inconsolata-Regular.ttf}{%
    \\setmonofont{Inconsolata}[Extension=.ttf, UprightFont=*-Regular, BoldFont=*-Bold]}{%
  \\IfFontExistsTF{Inconsolata}{\\setmonofont{Inconsolata}}{%
  \\IfFontExistsTF{JetBrains Mono}{\\setmonofont{JetBrains Mono}}{%
  \\IfFontExistsTF{Consolas}{\\setmonofont{Consolas}}{}}}}
  \\newcommand\\dtlletterspace[2]{{\\addfontfeature{LetterSpace=#1}#2}}
\\fi
\\usepackage{xfp}
\\usepackage{fvextra}
\\usepackage{framed}
\\usepackage{graphicx}
\\usepackage{booktabs}

\\definecolor{d2link}{HTML}{15181C}
\\definecolor{d2link2}{HTML}{3A4049}
\\definecolor{d2link3}{HTML}{6A717B}
\\definecolor{d2lblue}{HTML}{2196F3}
\\definecolor{d2lbluedark}{HTML}{1976D2}
\\definecolor{d2lbluelight}{HTML}{BBDEFB}
\\definecolor{d2lrule}{HTML}{D0D7DE}
\\definecolor{shadecolor}{HTML}{F5F7FA}

\\setbeamercolor{normal text}{fg=d2link}
\\setbeamercolor{frametitle}{fg=d2link}
\\setbeamercolor{title}{fg=d2link}
\\setbeamercolor{itemize item}{fg=d2lblue}
\\setbeamercolor{itemize subitem}{fg=d2lblue}
\\setbeamercolor{enumerate item}{fg=d2lbluedark}
\\setbeamertemplate{itemize item}{\\raisebox{0.08em}{\\scalebox{0.9}{\\textbullet}}}
\\setbeamertemplate{itemize subitem}{\\raisebox{0.12em}{\\scalebox{0.7}{\\textbullet}}}
\\setbeamertemplate{navigation symbols}{}
\\setbeamersize{text margin left=0.64cm, text margin right=0.64cm}
\\hypersetup{colorlinks, urlcolor=d2lbluedark, linkcolor=d2lbluedark}

\\makeatletter
\\def\\dtl@base{11.0}
\\def\\dtl@s{11.0}
\\newlength\\dtlimgmax
\\setlength\\dtlimgmax{0.75\\textheight}
\\def\\dtlcodefont{\\fontsize{8.6}{10.0}\\selectfont}
\\def\\dtl@sub{\\fontsize{10.2}{12.2}}
\\setbeamerfont{itemize/enumerate body}{size=}
\\setbeamerfont{itemize/enumerate subbody}{size=\\dtl@sub}
\\setbeamerfont{itemize/enumerate subsubbody}{size=\\dtl@sub}
\\newcommand\\dtlstart[1]{%
  \\ifcsname d2lsz@#1\\endcsname
    \\edef\\dtl@s{\\csname d2lsz@#1\\endcsname}\\else\\edef\\dtl@s{\\dtl@base}\\fi
  \\ifcsname d2lim@#1\\endcsname
    \\setlength\\dtlimgmax{\\csname d2lim@#1\\endcsname pt}%
  \\else\\setlength\\dtlimgmax{0.65\\textheight}\\fi
  \\fontsize{\\dtl@s}{\\fpeval{1.22*\\dtl@s}}\\selectfont
  \\edef\\dtlcodefont{\\noexpand\\fontsize{\\fpeval{0.78*\\dtl@s}}{\\fpeval{0.92*\\dtl@s}}\\noexpand\\selectfont}%
  \\setlength\\parskip{0.42em}%
  \\setlength\\abovedisplayskip{0.4em}\\setlength\\belowdisplayskip{0.4em}}
\\newcommand\\dtlend[1]{\\par}

\\newcommand\\dtlkicker[1]{%
  {\\fontsize{\\fpeval{max(0.64*\\dtl@s,5.5)}}{\\fpeval{max(0.78*\\dtl@s,6.5)}}\\selectfont
   \\color{d2lblue}\\bfseries\\dtlletterspace{5}{\\MakeUppercase{#1}}\\par\\vskip 0.2em}}

\\ifcsname Shaded\\endcsname\\else\\newenvironment{Shaded}{}{}\\fi
\\renewenvironment{Shaded}{\\vskip 0.25em
  \\def\\FrameCommand{{\\color{d2lbluelight}\\vrule width 1.6pt}\\fboxsep=3pt\\colorbox{shadecolor}}%
  \\MakeFramed{\\advance\\hsize-\\width\\FrameRestore}}{\\endMakeFramed}
\\ifcsname Highlighting\\endcsname\\else
  \\DefineVerbatimEnvironment{Highlighting}{Verbatim}{}\\fi
\\RecustomVerbatimEnvironment{Highlighting}{Verbatim}{commandchars=\\\\\\{\\}, fontsize=\\dtlcodefont, breaklines}
\\DefineVerbatimEnvironment{Output}{Verbatim}{fontsize=\\dtlcodefont, breaklines, frame=single, framerule=0.4pt, rulecolor=\\color{d2lrule}, framesep=2.5pt, formatcom=\\color{d2link2}}

\\ifdefined\\pandoc@box\\else\\newsavebox\\pandoc@box\\fi
\\providecommand*\\pandocbounded[1]{#1}
\\renewcommand*\\pandocbounded[1]{%
  \\sbox\\pandoc@box{#1}%
  \\Gscale@div\\@tempa{\\dtlimgmax}{\\dimexpr\\ht\\pandoc@box+\\dp\\pandoc@box\\relax}%
  \\Gscale@div\\@tempb{\\linewidth}{\\wd\\pandoc@box}%
  \\ifdim\\@tempb\\p@<\\@tempa\\p@\\let\\@tempa\\@tempb\\fi
  \\leavevmode\\hfill\\scalebox{\\@tempa}{\\usebox\\pandoc@box}\\hfill\\null}

\\newsavebox\\dtl@tbox
\\newdimen\\dtl@ts
\\newcommand\\dtlfittitle[1]{%
  \\sbox\\dtl@tbox{\\fontsize{15.1}{18}\\selectfont\\bfseries #1}%
  \\dtl@ts=15.1pt
  \\ifdim\\wd\\dtl@tbox>0.985\\linewidth
    \\dtl@ts=\\dimexpr 14.85pt*\\numexpr\\linewidth\\relax/\\numexpr\\wd\\dtl@tbox\\relax\\relax
    \\ifdim\\dtl@ts<10.1pt \\dtl@ts=10.1pt\\fi
  \\fi
  \\begin{minipage}[b]{\\linewidth}\\raggedright
    \\fontsize{\\strip@pt\\dtl@ts}{\\fpeval{1.12*\\strip@pt\\dtl@ts}}\\selectfont
    \\bfseries #1\\end{minipage}}
\\setbeamertemplate{frametitle}{%
  \\parskip=0pt
  \\vbox to 1.10cm{\\vfill\\hbox{\\dtlfittitle{\\insertframetitle}}\\vskip 0.16cm}%
  \\nointerlineskip
  \\hbox{\\color{d2lbluelight}\\rule{\\linewidth}{0.9pt}}%
  \\vskip 0.10cm}

\\setbeamertemplate{footline}{%
  \\hbox to \\paperwidth{\\hspace{0.64cm}%
    \\raisebox{0.13cm}{\\fontsize{6.5}{7.5}\\selectfont\\color{d2link3}\\dtlfooter}%
    \\hfill\\IfFileExists{\\dtllogo}{\\includegraphics[height=0.44cm]{\\dtllogo}}{}\\hspace{0.5cm}}%
  \\vskip 0.24cm}

\\setbeamertemplate{title page}{%
  \\vfill
  \\begin{center}
  \\IfFileExists{\\dtllogo}{\\includegraphics[width=4.6cm]{\\dtllogo}\\par\\vskip 0.65cm}{}%
  {\\fontsize{8.5}{10}\\selectfont\\color{d2lblue}\\bfseries
   \\dtlletterspace{4}{\\MakeUppercase{\\dtlcover}}\\par}\\vskip 0.3cm
  {\\fontsize{22}{26}\\selectfont\\bfseries\\inserttitle\\par}
  \\ifx\\insertsubtitle\\@empty\\else
    \\vskip 0.35cm
    \\begin{minipage}{0.82\\linewidth}\\centering
    \\fontsize{10}{13.5}\\selectfont\\color{d2link2}\\insertsubtitle\\end{minipage}\\par
  \\fi
  \\end{center}
  \\vfill}
\\makeatother
`;

  async function buildLatexZipBlobAsync(lesson, framework = 'PyTorch', lang = 'vi') {
    const isEn = lang === 'en';
    const slides = collectLessonSlides(lesson, framework, lang);
    const cleanTitle = pickLang(lang, lesson.title, lesson.titleEn).replace(/\s*&\s*/g, isEn ? ' and ' : ' và ');
    const slug = String(lesson.id || 'slides').replace(/[^a-zA-Z0-9_-]/g, '-');
    const cover = slides[0] || { title: cleanTitle, subtitle: '' };
    const zipFiles = [];

    const logoBytes = await renderBrandLogoPngBytes();
    zipFiles.push({ name: `${slug}/ml-logo.png`, bytes: logoBytes });
    zipFiles.push({ name: `${slug}/d2l-beamer.tex`, content: D2L_BEAMER_STY });

    const sizeDefs = [];
    const limDefs = [];
    const framesTex = [];
    let figSeq = 1;

    for (let i = 1; i < slides.length; i++) {
      const sl = slides[i];
      const frameNum = i;
      const density = (sl.paras ? sl.paras.join('').length : 0) + (sl.codes ? sl.codes.reduce((s, c) => s + c.code.length, 0) : 0);
      const sz = density > 520 ? '9.25' : (density > 340 ? '10.0' : '10.75');
      const im = density > 520 ? '124.0' : (density > 340 ? '138.0' : '152.0');
      sizeDefs.push(`\\expandafter\\def\\csname d2lsz@${frameNum}\\endcsname{${sz}}`);
      limDefs.push(`\\expandafter\\def\\csname d2lim@${frameNum}\\endcsname{${im}}`);

      let figPath = '';
      let pngObj = null;
      if (sl.svgs && sl.svgs.length && getSvg(sl.svgs[0].id)) {
        pngObj = await rasterizeAssetToPng(getSvg(sl.svgs[0].id), true);
      } else if (sl.imgs && sl.imgs.length) {
        pngObj = await rasterizeAssetToPng(sl.imgs[0].src, false);
      }
      if (pngObj && pngObj.bytes) {
        const fn = `figures/fig-${String(figSeq++).padStart(2, '0')}.png`;
        zipFiles.push({ name: `${slug}/${fn}`, bytes: pngObj.bytes });
        figPath = fn;
      }

      const leftItems = [];
      if (sl.paras && sl.paras.length) {
        leftItems.push('\\begin{itemize}\n\\tightlist');
        sl.paras.forEach(p => leftItems.push(`\\item\n  ${mdToLatex(p)}`));
        leftItems.push('\\end{itemize}');
      }
      if (sl.math && sl.math.length) {
        sl.math.forEach(m => leftItems.push(`\\[\n${m.tex}\n\\]`));
      }
      if (sl.table) {
        const colCnt = Math.max(1, sl.table.headers.length || (sl.table.rows[0] ? sl.table.rows[0].length : 1));
        const colSpec = Array(colCnt).fill('l').join('');
        const tLines = [`{\\footnotesize\\begin{tabular}{${colSpec}}`, '\\toprule'];
        if (sl.table.headers.length) {
          tLines.push(sl.table.headers.map(h => `\\textbf{${mdToLatex(h)}}`).join(' & ') + ' \\\\');
          tLines.push('\\midrule');
        }
        sl.table.rows.forEach(r => {
          tLines.push(r.slice(0, colCnt).map(c => mdToLatex(c)).join(' & ') + ' \\\\');
        });
        tLines.push('\\bottomrule', '\\end{tabular}}');
        leftItems.push(tLines.join('\n'));
      }

      const rightItems = [];
      if (figPath) rightItems.push(`\\pandocbounded{\\includegraphics[keepaspectratio]{${figPath}}}`);
      if (sl.codes && sl.codes.length) {
        sl.codes.forEach(c => rightItems.push(codeToShadedLatex(c.code, c.output)));
      }

      let bodyBlock = '';
      if (leftItems.length && rightItems.length) {
        bodyBlock = [
          '\\begin{columns}[c]',
          '\\begin{column}{0.49\\linewidth}',
          leftItems.join('\n\n'),
          '\\end{column}',
          '',
          '\\begin{column}{0.47\\linewidth}',
          rightItems.join('\n\n'),
          '\\end{column}',
          '\\end{columns}'
        ].join('\n');
      } else {
        bodyBlock = [...leftItems, ...rightItems].join('\n\n');
      }

      framesTex.push([
        `\\begin{frame}[fragile]{${mdToLatex(sl.title)}}`,
        `\\dtlstart{${frameNum}}`,
        '',
        `\\dtlkicker{${mdToLatex(sl.kicker)}}`,
        '',
        bodyBlock,
        '',
        `\\dtlend{${frameNum}}`,
        '\\end{frame}'
      ].join('\n'));
    }

    zipFiles.push({
      name: `${slug}/sizes.tex`,
      content: `% Per-frame body size (pt) and image height cap (pt)\n${sizeDefs.join('\n')}\n${limDefs.join('\n')}\n`
    });

    const mainTex = `% Options for packages loaded elsewhere
\\PassOptionsToPackage{unicode}{hyperref}
\\PassOptionsToPackage{hyphens}{url}
\\documentclass[
  ignorenonframetext,
  aspectratio=169,
  t]{beamer}
\\usepackage{iftex}
\\ifPDFTeX
  \\usepackage[T5,T1]{fontenc}
  \\usepackage[utf8]{inputenc}
  \\usepackage{lmodern}
\\else
  \\usepackage{fontspec}
\\fi
\\usepackage{amsmath,amssymb}
\\usepackage{color}
\\usepackage{fancyvrb}
\\newcommand{\\VerbBar}{|}
\\newcommand{\\VERB}{\\Verb[commandchars=\\\\\\{\\}]}
\\DefineVerbatimEnvironment{Highlighting}{Verbatim}{commandchars=\\\\\\{\\}}
\\newenvironment{Shaded}{}{}
\\newcommand{\\BuiltInTok}[1]{\\textcolor[rgb]{0.00,0.50,0.00}{#1}}
\\newcommand{\\CommentTok}[1]{\\textcolor[rgb]{0.38,0.63,0.69}{\\textit{#1}}}
\\newcommand{\\DecValTok}[1]{\\textcolor[rgb]{0.25,0.63,0.44}{#1}}
\\newcommand{\\FloatTok}[1]{\\textcolor[rgb]{0.25,0.63,0.44}{#1}}
\\newcommand{\\FunctionTok}[1]{\\textcolor[rgb]{0.02,0.16,0.49}{#1}}
\\newcommand{\\KeywordTok}[1]{\\textcolor[rgb]{0.00,0.44,0.13}{\\textbf{#1}}}
\\newcommand{\\NormalTok}[1]{#1}
\\newcommand{\\OperatorTok}[1]{\\textcolor[rgb]{0.40,0.40,0.40}{#1}}
\\newcommand{\\StringTok}[1]{\\textcolor[rgb]{0.25,0.44,0.63}{#1}}
\\setlength{\\emergencystretch}{3em}
\\providecommand{\\tightlist}{\\setlength{\\itemsep}{2pt}\\setlength{\\parskip}{0pt}}

\\def\\dtllogo{ml-logo.png}
\\def\\dtlfooter{\\S${texEscapeText(lesson.num)} ${mdToLatex(cleanTitle)}  \\cdot  ML Study (${texEscapeText(framework)})}
\\def\\dtlcover{ML Study  \\cdot  \\S${texEscapeText(lesson.num)}}
\\input{d2l-beamer}
\\InputIfFileExists{sizes}{}{}

\\hypersetup{
  pdftitle={${texEscapeText(cleanTitle)}},
  hidelinks,
  pdfcreator={ML Study Beamer Exporter}}

\\title{\\texorpdfstring{${mdToLatex(cover.title)}}{${texEscapeText(cover.title)}}}
\\subtitle{\\texorpdfstring{${mdToLatex(cover.subtitle || '')}}{${texEscapeText(cover.subtitle || '')}}}
\\author{}
\\date{}

\\begin{document}
\\begin{frame}[plain]
\\titlepage
\\end{frame}

${framesTex.join('\n\n')}

\\end{document}
`;

    zipFiles.push({ name: `${slug}/${slug}.tex`, content: mainTex });
    zipFiles.push({
      name: `${slug}/README.txt`,
      content: [
        `${cleanTitle} (§${lesson.num}) — ML Study (${framework}, ${lang.toUpperCase()})`,
        `Beamer 16:9 slide deck source; builds cleanly with XeLaTeX (recommended) or on Overleaf:`,
        ``,
        `    xelatex ${slug}.tex`,
        ``,
        `Files:`,
        `  - ${slug}.tex      : Main Beamer 16:9 slide deck`,
        `  - d2l-beamer.tex   : D2L / ML Study Beamer theme`,
        `  - sizes.tex        : Per-frame fitted font and figure sizes`,
        `  - ml-logo.png      : Brand logo for title page and footline`,
        `  - figures/         : Bundled slide figures (if present in lesson)`
      ].join('\n') + '\n'
    });

    return { blob: buildZipBlob(zipFiles, 'application/zip'), slug };
  }

  function downloadLatex(lesson, framework = 'PyTorch', lang = 'vi') {
    return buildLatexZipBlobAsync(lesson, framework, lang).then(({ blob, slug }) => {
      const fname = `${lesson.num}_${slug}_${framework.toLowerCase()}_${lang}-latex.zip`;
      triggerDownload(blob, fname);
      return blob;
    });
  }

  /* ===================== 5. JUPYTER NOTEBOOK (.IPYNB) SONG NGỮ VÀ COLAB / KAGGLE TRỰC TIẾP ===================== */
  const GH_REPO = 'Zin-v01/ml-study';
  const GH_BRANCH = 'main';

  function resolveNotebookFwKey(lesson, framework = 'PyTorch', lang = 'vi') {
    const avail = getLessonFrameworks(lesson, lang).map(f => String(f || '').toLowerCase().trim()).filter(Boolean);
    const pref = String(framework || 'pytorch').toLowerCase().trim();
    if (avail.includes(pref)) return pref;
    return avail[0] || 'pytorch';
  }

  function getNotebookUrls(lesson, framework = 'PyTorch', lang = 'vi') {
    const langKey = lang === 'en' ? 'en' : 'vi';
    const fwKey = resolveNotebookFwKey(lesson, framework, langKey);
    const relPath = `notebooks/${fwKey}/${langKey}/${lesson.id}.ipynb`;
    const rawUrl = `https://raw.githubusercontent.com/${GH_REPO}/${GH_BRANCH}/${relPath}`;
    return {
      fwKey,
      relPath,
      rawUrl,
      colab: `https://colab.research.google.com/github/${GH_REPO}/blob/${GH_BRANCH}/${relPath}`,
      kaggle: `https://www.kaggle.com/kernels/welcome?src=${encodeURIComponent(rawUrl)}`
    };
  }

  function downloadNotebook(lesson, framework = 'PyTorch', lang = 'vi') {
    const isEn = lang === 'en';
    const fwKey = resolveNotebookFwKey(lesson, framework, lang);
    const titleStr = `${lesson.num} ${pickLang(lang, lesson.title, lesson.titleEn)}`;
    const cells = [{
      cell_type: 'markdown', metadata: {},
      source: [`# ${titleStr}\n`, '\n', `> ML Study · ${framework} (${isEn ? 'English' : 'Tiếng Việt'})\n`]
    }];
    let usesD2L = false;
    const pushBlocks = blocks => {
      (blocks || []).forEach(b => {
        if (b.type === 'p') cells.push({ cell_type: 'markdown', metadata: {}, source: [pickLang(lang, b.text, b.textEn) + '\n'] });
        else if (b.type === 'ul') cells.push({ cell_type: 'markdown', metadata: {}, source: (pickLang(lang, b.items, b.itemsEn) || []).map(x => `- ${x}\n`) });
        else if (b.type === 'ol') cells.push({ cell_type: 'markdown', metadata: {}, source: (pickLang(lang, b.items, b.itemsEn) || []).map((x, idx) => `${idx + 1}. ${x}\n`) });
        else if (b.type === 'math') cells.push({ cell_type: 'markdown', metadata: {}, source: [`$$\n${b.tex}\n$$\n`] });
        else if (b.type === 'callout') cells.push({ cell_type: 'markdown', metadata: {}, source: [`> **${pickLang(lang, b.title, b.titleEn)}:** ${pickLang(lang, b.text, b.textEn)}\n`] });
        else if (b.type === 'code') {
          const codeStr = String(b.code || '');
          if (/\bd2l\b/.test(codeStr)) usesD2L = true;
          cells.push({ cell_type: 'code', execution_count: null, metadata: {}, outputs: [], source: codeStr.split('\n').map((ln, i, a) => i < a.length - 1 ? ln + '\n' : ln) });
        } else if (b.type === 'tabset') {
          const t = (b.tabs || []).find(x => x.framework.toLowerCase() === fwKey) || (b.tabs || [])[0];
          if (t) {
            if (t.code) {
              const codeStr = String(t.code || '');
              if (/\bd2l\b/.test(codeStr)) usesD2L = true;
              cells.push({ cell_type: 'code', execution_count: null, metadata: {}, outputs: [], source: codeStr.split('\n').map((ln, i, a) => i < a.length - 1 ? ln + '\n' : ln) });
            } else if (Array.isArray(t.blocks)) pushBlocks(t.blocks);
          }
        }
      });
    };
    getExportSections(lesson, lang).forEach(s => {
      if (!s.num.endsWith('.0')) cells.push({ cell_type: 'markdown', metadata: {}, source: [`## ${s.num} ${pickLang(lang, s.title, s.titleEn)}\n`] });
      pushBlocks(s.blocks);
      (s.subsections || []).forEach(ss => {
        cells.push({ cell_type: 'markdown', metadata: {}, source: [`### ${ss.num} ${pickLang(lang, ss.title, ss.titleEn)}\n`] });
        pushBlocks(ss.blocks);
      });
    });
    if (usesD2L) {
      const pkgs = ["'d2l==1.0.3'"];
      if (fwKey === 'jax') pkgs.push("'flax'", "'optax'");
      if (fwKey === 'mxnet') pkgs.push("'mxnet'");
      cells.splice(1, 0, {
        cell_type: 'code', execution_count: null, metadata: {}, outputs: [],
        source: [
          `${isEn ? '# Install d2l helper package on Colab / Kaggle (runs once)' : '# Cài đặt gói d2l trên Colab / Kaggle (chỉ chạy nếu môi trường chưa có)'}\n`,
          `import importlib.util, subprocess, sys\n`,
          `if importlib.util.find_spec('d2l') is None:\n`,
          `    subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-q', ${pkgs.join(', ')}])`
        ]
      });
    }
    const nb = {
      nbformat: 4, nbformat_minor: 5,
      metadata: { kernelspec: { display_name: `Python 3 (${framework})`, language: 'python', name: 'python3' } },
      cells
    };
    const fname = `${lesson.num}_${lesson.id}_${fwKey}_${lang}.ipynb`;
    triggerDownload(new Blob([JSON.stringify(nb, null, 2)], { type: 'application/x-ipynb+json;charset=utf-8' }), fname);
    return fname;
  }

  function launchNotebook(lesson, framework = 'PyTorch', lang = 'vi', platform = 'colab') {
    const urls = getNotebookUrls(lesson, framework, lang);
    const targetUrl = platform === 'kaggle' ? urls.kaggle : urls.colab;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    return targetUrl;
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  window.MLExporters = {
    openHtmlSlides,
    openBeamerPdf,
    downloadPptx,
    downloadLatex,
    downloadNotebook,
    launchNotebook,
    getNotebookUrls,
    buildPptxBlobAsync,
    buildLatexZipBlobAsync
  };
})();
