/* =========================================================================
 * BỘ XUẤT TÀI LIỆU D2L-STYLE 100% NỘI BỘ và SONG NGỮ (VI / EN)
 * - Không bao giờ redirect sang d2l.ai — mọi file sinh trực tiếp từ data web
 * - Ngôn ngữ VI xuất 100% Tiếng Việt · Ngôn ngữ EN xuất 100% English:
 *   1. HTML Slides (Trình chiếu tương tác trong trang)
 *   2. PDF Beamer (Bản trình chiếu PDF kiểu D2L Beamer sẵn sàng Lưu PDF)
 *   3. PowerPoint (.pptx thật, mở trực tiếp bằng PowerPoint / Google Slides)
 *   4. LaTeX Beamer (.tex chuẩn biên dịch Beamer 16:9)
 *   5. Jupyter Notebook (.ipynb chuẩn nbformat 4.5 + hướng dẫn mở Colab/Kaggle)
 * ========================================================================= */
(function () {
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const xmlEsc = s => String(s || '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '').replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&apos;', '"': '&quot;' }[c]));
  const getSvg = id => (window.MLD2LDiagrams && window.MLD2LDiagrams[id]) || '';

  const pickLang = (lang, vi, en) => (lang === 'en' && en) ? en : vi;

  function stripMd(s) {
    return String(s || '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim();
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

  function collectLessonSlides(lesson, framework = 'PyTorch', lang = 'vi') {
    const isEn = lang === 'en';
    const slides = [];
    const secs = getExportSections(lesson, lang);
    const visibleSecs = secs.filter(s => !s.num.endsWith('.0'));
    const cleanT = s => String(s || '').replace(/\s*&\s*/g, isEn ? ' and ' : ' và ');
    slides.push({
      kind: 'cover',
      badge: `ML Study · ${framework} · ${isEn ? 'English' : 'Tiếng Việt'}`,
      title: `${lesson.num} ${cleanT(pickLang(lang, lesson.title, lesson.titleEn))}`,
      bullets: visibleSecs.slice(0, 8).map(s => `${s.num} ${cleanT(pickLang(lang, s.title, s.titleEn))}`)
    });

    const pushSec = (num, title, blocks) => {
      const paras = [], math = [], codes = [], svgs = [], imgs = [];
      const ingest = list => (list || []).forEach(b => {
        if (b.type === 'p' && paras.length < 3) paras.push(pickLang(lang, b.text, b.textEn));
        else if ((b.type === 'ul' || b.type === 'ol') && paras.length < 4) (pickLang(lang, b.items, b.itemsEn) || []).slice(0, 4).forEach(x => paras.push('• ' + x));
        else if (b.type === 'callout' && paras.length < 3) paras.push(`${pickLang(lang, b.title, b.titleEn)}: ${pickLang(lang, b.text, b.textEn)}`);
        else if (b.type === 'math' && math.length < 2) math.push(b);
        else if (b.type === 'svg' && svgs.length < 1) svgs.push({ id: b.id, cap: pickLang(lang, b.caption, b.captionEn) });
        else if (b.type === 'img' && imgs.length < 1) imgs.push({ src: b.src, cap: pickLang(lang, b.caption, b.captionEn) || '' });
        else if (b.type === 'code' && codes.length < 1) codes.push({ fw: b.framework || framework, code: b.code });
        else if (b.type === 'tabset') {
          const t = (b.tabs || []).find(x => x.framework.toLowerCase() === framework.toLowerCase()) || (b.tabs || [])[0];
          if (t) {
            if (Array.isArray(t.blocks)) ingest(t.blocks);
            else if (t.code && codes.length < 1) codes.push({ fw: t.framework, code: t.code });
          }
        }
      });
      ingest(blocks);
      if (paras.length || math.length || codes.length || svgs.length || imgs.length) {
        slides.push({ kind: 'content', num, title: cleanT(title), paras, math, codes, svgs, imgs });
      }
    };

    secs.forEach(s => {
      if (!s.num.endsWith('.0')) pushSec(s.num, pickLang(lang, s.title, s.titleEn), s.blocks);
      (s.subsections || []).forEach(ss => pushSec(ss.num, pickLang(lang, ss.title, ss.titleEn), ss.blocks));
    });
    return slides;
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
    let modal = document.getElementById('d2lSlidesModal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'd2lSlidesModal';
    modal.className = 'd2l-slides-overlay d2l-reveal-mode';
    document.body.appendChild(modal);

    const mountDrawCanvas = () => {
      const can = modal.querySelector('#d2lRvDrawCanvas');
      if (!can) return;
      const rect = can.parentElement.getBoundingClientRect();
      can.width = Math.max(300, Math.round(rect.width));
      can.height = Math.max(200, Math.round(rect.height));
      const ctx = can.getContext('2d');
      ctx.strokeStyle = '#0d85e6';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      let drawing = false;
      const getPos = e => {
        const r = can.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
      };
      can.onpointerdown = e => {
        if (!drawMode) return;
        drawing = true;
        const [x, y] = getPos(e);
        ctx.beginPath(); ctx.moveTo(x, y);
      };
      can.onpointermove = e => {
        if (!drawing || !drawMode) return;
        const [x, y] = getPos(e);
        ctx.lineTo(x, y); ctx.stroke();
      };
      can.onpointerup = can.onpointerleave = () => { drawing = false; };
    };

    const renderSlide = () => {
      slides = collectLessonSlides(lesson, curFw, lang);
      if (idx >= slides.length) idx = Math.max(0, slides.length - 1);
      const sl = slides[idx];
      const pct = Math.round(((idx + 1) / slides.length) * 100);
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
      } else if (sl.kind === 'cover') {
        const topicsLine = sl.bullets.slice(0, 5).map(b => b.replace(/^[\d.IVX]+\s+/, '')).join(' · ');
        bodyHtml = `
          <div class="d2l-rv-cover">
            <h1 class="d2l-rv-title">${esc(cleanTitle)}</h1>
            <div class="d2l-rv-kicker">ML STUDY · §${esc(lesson.num)}</div>
            <p class="d2l-rv-sub">${esc(isEn ? `Machine Learning (${curFw})` : `Máy Học (${curFw})`)}</p>
            ${topicsLine ? `<p class="d2l-rv-topics">${esc(topicsLine)}</p>` : ''}
          </div>`;
      } else {
        const mathHtml = sl.math.map(m => `<div class="d2l-sl-math">${window.katex ? window.katex.renderToString(m.tex, { displayMode: true, throwOnError: false }) : `<code>${esc(m.tex)}</code>`}</div>`).join('');
        const svgHtml = sl.svgs.map(s => getSvg(s.id) ? `<div class="d2l-sl-svg">${getSvg(s.id)}</div>` : '').join('');
        const imgHtml = !svgHtml && sl.imgs.length ? `<div class="d2l-sl-img"><img src="${esc(sl.imgs[0].src)}" alt=""></div>` : '';
        const codeHtml = sl.codes.map(c => `<pre class="d2l-sl-code"><code>${window.Syntax ? window.Syntax.highlight(c.code, 'python') : esc(c.code)}</code></pre>`).join('');
        bodyHtml = `
          <div class="d2l-rv-content">
            <div class="d2l-sl-head"><span class="d2l-sl-num">${esc(sl.num)}</span><h3>${esc(sl.title)}</h3></div>
            <div class="d2l-sl-grid ${codeHtml || svgHtml || imgHtml ? 'has-media' : ''}">
              <div class="d2l-sl-text">${sl.paras.map(p => `<p>${renderInlineMath(p)}</p>`).join('')}${mathHtml}</div>
              ${(codeHtml || svgHtml || imgHtml) ? `<div class="d2l-sl-media">${svgHtml}${imgHtml}${codeHtml}</div>` : ''}
            </div>
          </div>`;
      }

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

      modal.innerHTML = `
        <div class="d2l-rv-shell">
          <header class="d2l-rv-topbar">
            <div class="d2l-rv-brand" data-sl-close title="${isEn ? 'Back to lesson' : 'Quay về bài học'}">
              <span class="d2l-rv-logo">ML</span>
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
          <div class="d2l-rv-stage">
            ${menuDrawerHtml}
            ${bodyHtml}
            ${drawMode ? '<canvas id="d2lRvDrawCanvas" class="d2l-rv-draw-canvas"></canvas>' : ''}
          </div>
          <footer class="d2l-rv-foot">
            <div class="d2l-rv-icons">
              <button type="button" class="d2l-rv-ic ${showMenu ? 'active' : ''}" data-sl-menu title="${isEn ? 'Slide menu' : 'Mục lục slide'}">☰</button>
              <button type="button" class="d2l-rv-ic ${showOverview ? 'active' : ''}" data-sl-overview title="${isEn ? 'Overview grid (O)' : 'Tổng quan lưới (O)'}">▦</button>
              <button type="button" class="d2l-rv-ic ${drawMode ? 'active' : ''}" data-sl-draw title="${isEn ? 'Annotate / Pen' : 'Bút ghi chú trên slide'}">✎</button>
              <button type="button" class="d2l-rv-ic" data-sl-prev ${idx === 0 ? 'disabled' : ''} title="${isEn ? 'Previous slide' : 'Slide trước'}">‹</button>
              <button type="button" class="d2l-rv-ic" data-sl-next ${idx === slides.length - 1 ? 'disabled' : ''} title="${isEn ? 'Next slide' : 'Slide tiếp'}">›</button>
              <button type="button" class="d2l-rv-ic" data-sl-fs title="${isEn ? 'Fullscreen (F)' : 'Toàn màn hình (F)'}">⛶</button>
            </div>
            <div class="d2l-rv-counter">${idx + 1} / ${slides.length}</div>
          </footer>
          <div class="d2l-rv-prog"><div style="width:${pct}%"></div></div>
        </div>`;

      modal.querySelectorAll('[data-sl-close]').forEach(b => b.addEventListener('click', close));
      modal.querySelectorAll('[data-sl-menu]').forEach(b => b.addEventListener('click', () => { showMenu = !showMenu; renderSlide(); }));
      modal.querySelectorAll('[data-sl-overview]').forEach(b => b.addEventListener('click', () => { showOverview = !showOverview; showMenu = false; drawMode = false; renderSlide(); }));
      modal.querySelector('[data-sl-draw]')?.addEventListener('click', () => { drawMode = !drawMode; showOverview = false; renderSlide(); });
      modal.querySelectorAll('[data-sl-jump]').forEach(b => b.addEventListener('click', () => { idx = Number(b.dataset.slJump); showOverview = false; showMenu = false; renderSlide(); }));
      modal.querySelector('#rvFwSelect')?.addEventListener('change', e => { curFw = e.target.value; renderSlide(); });
      modal.querySelector('[data-sl-pdf]')?.addEventListener('click', () => openBeamerPdf(lesson, curFw, lang));
      modal.querySelector('[data-sl-pptx]')?.addEventListener('click', () => downloadPptx(lesson, curFw, lang));
      modal.querySelector('[data-sl-tex]')?.addEventListener('click', () => downloadLatex(lesson, curFw, lang));
      modal.querySelector('[data-sl-prev]')?.addEventListener('click', () => { if (idx > 0) { idx--; showOverview = false; renderSlide(); } });
      modal.querySelector('[data-sl-next]')?.addEventListener('click', () => { if (idx < slides.length - 1) { idx++; showOverview = false; renderSlide(); } });
      modal.querySelectorAll('[data-sl-fs]').forEach(b => b.addEventListener('click', () => {
        if (!document.fullscreenElement) modal.requestFullscreen?.().catch(() => {});
        else document.exitFullscreen?.().catch(() => {});
      }));
      if (drawMode) setTimeout(mountDrawCanvas, 15);
    };

    const onKey = e => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight' || e.key === ' ') { if (idx < slides.length - 1) { e.preventDefault(); idx++; showOverview = false; renderSlide(); } }
      else if (e.key === 'ArrowLeft') { if (idx > 0) { idx--; showOverview = false; renderSlide(); } }
      else if (e.key.toLowerCase() === 'o') { showOverview = !showOverview; renderSlide(); }
      else if (e.key.toLowerCase() === 'f') {
        if (!document.fullscreenElement) modal.requestFullscreen?.().catch(() => {});
        else document.exitFullscreen?.().catch(() => {});
      }
    };
    const close = () => {
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      document.removeEventListener('keydown', onKey);
      modal.remove();
    };
    document.addEventListener('keydown', onKey);
    renderSlide();
  }

  /* ===================== 2. PDF BEAMER SLIDES (HIỆN TRỰC TIẾP TRONG TRANG WEB · VI / EN) ===================== */
  function openBeamerPdf(lesson, framework = 'PyTorch', lang = 'vi') {
    const isEn = lang === 'en';
    const availableFws = getLessonFrameworks(lesson, lang);
    let curFw = availableFws.find(f => f.toLowerCase() === String(framework || '').toLowerCase()) || framework || 'PyTorch';
    const titleStr = `${lesson.num} ${pickLang(lang, lesson.title, lesson.titleEn)}`;
    const baseHref = location.href.split('#')[0].replace(/[^/]*$/, '');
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

    const buildPagesHtml = (slides, absoluteImg) => slides.map((sl, i) => {
      if (sl.kind === 'cover') {
        return `
          <section class="bm-slide bm-cover">
            <div class="bm-banner"><h1>${esc(sl.title)}</h1><p>${esc(sl.badge)}</p></div>
            <ul class="bm-outline">${sl.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
            <footer class="bm-foot"><span>ML Study · CS114 (${esc(curFw)})</span><span>${i + 1} / ${slides.length}</span></footer>
          </section>`;
      }
      const mathHtml = sl.math.map(m => `<div class="bm-math">${renderMath(m.tex, true)}</div>`).join('');
      const svgHtml = sl.svgs.map(s => getSvg(s.id) ? `<div class="bm-svg">${getSvg(s.id)}</div>` : '').join('');
      const imgPrefix = absoluteImg ? baseHref : '';
      const imgHtml = !svgHtml && sl.imgs.length ? `<div class="bm-img"><img src="${esc(imgPrefix + sl.imgs[0].src)}" alt=""></div>` : '';
      const codeHtml = sl.codes.map(c => `<pre class="bm-code">${esc(c.code)}</pre>`).join('');
      return `
        <section class="bm-slide">
          <header class="bm-head"><span>${esc(sl.num)}</span> ${esc(sl.title)}</header>
          <div class="bm-body ${svgHtml || imgHtml || codeHtml ? 'two-col' : ''}">
            <div>${sl.paras.map(p => `<p>${fmtInline(p)}</p>`).join('')}${mathHtml}</div>
            ${(svgHtml || imgHtml || codeHtml) ? `<div>${svgHtml}${imgHtml}${codeHtml}</div>` : ''}
          </div>
          <footer class="bm-foot"><span>${esc(titleStr)} · ${esc(curFw)}</span><span>${i + 1} / ${slides.length}</span></footer>
        </section>`;
    }).join('');

    const printBeamer = slides => {
      const htmlDoc = `<!DOCTYPE html><html lang="${lang}"><head><meta charset="UTF-8"><title>${esc(titleStr)} – Slides PDF (${esc(curFw)})</title>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
        <style>
          *{box-sizing:border-box} body{margin:0;background:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a}
          .bm-deck{display:flex;flex-direction:column;gap:0;align-items:center}
          .bm-slide{width:100vw;height:100vh;background:#fff;display:flex;flex-direction:column;overflow:hidden;page-break-after:always}
          .bm-banner{background:linear-gradient(135deg,#0d85e6,#09589e);color:#fff;padding:38px 44px;margin:34px 44px 18px;border-radius:10px}
          .bm-banner h1{margin:0 0 8px;font-size:28px} .bm-banner p{margin:0;opacity:.9;font-size:15px}
          .bm-outline{margin:0 54px;columns:2;font-size:15px;line-height:1.8;color:#334155}
          .bm-head{background:#0d85e6;color:#fff;padding:14px 28px;font-size:20px;font-weight:700}
          .bm-head span{opacity:.85;margin-right:6px}
          .bm-body{flex:1;padding:22px 30px;font-size:14.5px;line-height:1.6;overflow:hidden;display:grid;grid-template-columns:1fr;gap:20px}
          .bm-body.two-col{grid-template-columns:1fr 1fr}
          .bm-body p{margin:0 0 10px} .bm-math{margin:8px 0;text-align:center}
          .bm-svg svg{max-width:100%;max-height:240px;display:block;margin:0 auto}
          .bm-img img{max-width:100%;max-height:240px;display:block;margin:0 auto;border-radius:6px}
          .bm-code{background:#1a1b26;color:#e2e8f0;padding:12px;border-radius:7px;font-size:11.5px;line-height:1.45;overflow:hidden;white-space:pre-wrap}
          .bm-foot{margin-top:auto;padding:8px 26px;background:#f1f5f9;border-top:1px solid #e2e8f0;font-size:12px;color:#475569;display:flex;justify-content:space-between}
          @page{size:landscape;margin:0}
        </style></head><body><div class="bm-deck">${buildPagesHtml(slides, true)}</div></body></html>`;
      const oldFr = document.getElementById('d2lPdfPrintFrame');
      if (oldFr) oldFr.remove();
      const fr = document.createElement('iframe');
      fr.id = 'd2lPdfPrintFrame';
      fr.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden';
      document.body.appendChild(fr);
      const doc = fr.contentWindow.document;
      doc.open(); doc.write(htmlDoc); doc.close();
      setTimeout(() => {
        try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch {}
      }, 350);
    };

    const renderModal = () => {
      const slides = collectLessonSlides(lesson, curFw, lang);
      const fwSelectHtml = availableFws.length > 1 ? `
        <select class="d2l-rv-fwsel" id="pdfFwSelect" title="Framework">
          ${availableFws.map(f => `<option value="${esc(f)}" ${f.toLowerCase() === curFw.toLowerCase() ? 'selected' : ''}>${esc(f)}</option>`).join('')}
        </select>` : '';

      modal.innerHTML = `
        <div class="d2l-pdf-shell">
          <header class="d2l-rv-topbar">
            <div class="d2l-rv-brand" data-pdf-close title="${isEn ? 'Back to lesson' : 'Quay lại bài học'}">
              <span class="d2l-rv-logo">ML</span>
              <span><strong>ML STUDY</strong><small>BEAMER PDF · ${esc(curFw.toUpperCase())}</small></span>
            </div>
            <div class="d2l-rv-navlinks">
              ${fwSelectHtml}
              <button type="button" class="d2l-rv-link" data-pdf-html>HTML Slides</button>
              <button type="button" class="d2l-rv-link" data-pdf-pptx>PowerPoint</button>
              <button type="button" class="d2l-rv-link" data-pdf-tex>LaTeX</button>
              <button type="button" class="d2l-rv-fs" data-pdf-print>🖨 ${isEn ? 'Print / Save PDF' : 'In / Lưu PDF'}</button>
              <button type="button" class="d2l-rv-fs" data-pdf-close>✕ ${isEn ? 'Close' : 'Đóng'}</button>
            </div>
          </header>
          <div class="d2l-pdf-scroll">
            <div class="d2l-pdf-meta">${esc(titleStr)} · ${slides.length} ${isEn ? 'slides' : 'trang slide'} (${esc(curFw)} · ${isEn ? 'English' : 'Tiếng Việt'})</div>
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

  /* ===================== 3. REAL POWERPOINT (.PPTX OOXML) GENERATOR ===================== */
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
    files.forEach(f => {
      const nameB = enc.encode(f.name);
      const dataB = enc.encode(f.content);
      const crc = crc32(dataB);
      const lh = new ArrayBuffer(30 + nameB.length);
      const dv = new DataView(lh);
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0x0800, true);
      dv.setUint16(8, 0, true); dv.setUint32(14, crc, true);
      dv.setUint32(18, dataB.length, true); dv.setUint32(22, dataB.length, true);
      dv.setUint16(26, nameB.length, true);
      new Uint8Array(lh, 30).set(nameB);
      parts.push(new Uint8Array(lh), dataB);

      const ch = new ArrayBuffer(46 + nameB.length);
      const cdv = new DataView(ch);
      cdv.setUint32(0, 0x02014b50, true); cdv.setUint16(4, 20, true); cdv.setUint16(6, 20, true);
      cdv.setUint16(8, 0x0800, true); cdv.setUint16(10, 0, true); cdv.setUint32(16, crc, true);
      cdv.setUint32(20, dataB.length, true); cdv.setUint32(24, dataB.length, true);
      cdv.setUint16(28, nameB.length, true); cdv.setUint32(42, offset, true);
      new Uint8Array(ch, 46).set(nameB);
      central.push(new Uint8Array(ch));
      offset += lh.byteLength + dataB.length;
    });
    const cdSize = central.reduce((s, a) => s + a.byteLength, 0);
    const eocd = new ArrayBuffer(22);
    const edv = new DataView(eocd);
    edv.setUint32(0, 0x06054b50, true);
    edv.setUint16(8, files.length, true); edv.setUint16(10, files.length, true);
    edv.setUint32(12, cdSize, true); edv.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(eocd)], { type: mime });
  }

  function makePptxSlideXml(title, kicker, lines, codeBlock, footerTxt, isCover) {
    if (isCover) {
      const subLines = lines.slice(0, 8).map(ln =>
        `<a:p><a:pPr marL="171450" indent="-171450"><a:buChar char="•"/></a:pPr><a:r><a:rPr lang="en-US" sz="1450" dirty="0"><a:solidFill><a:srgbClr val="334155"/></a:solidFill></a:rPr><a:t>${xmlEsc(ln.slice(0, 160))}</a:t></a:r></a:p>`
      ).join('');
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
    <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="2" name="AccentBar"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="548640" y="1320000"/><a:ext cx="1200000" cy="76200"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="2196F3"/></a:solidFill></p:spPr>
      <p:txBody><a:bodyPr/><a:lstStyle/><a:p/></p:txBody>
    </p:sp>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="3" name="CoverTitle"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="548640" y="1500000"/><a:ext cx="11094720" cy="1100000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="3200" b="1"><a:solidFill><a:srgbClr val="0F172A"/></a:solidFill></a:rPr><a:t>${xmlEsc(title)}</a:t></a:r></a:p><a:p><a:r><a:rPr lang="en-US" sz="1200" b="1" cap="all" spc="120"><a:solidFill><a:srgbClr val="2196F3"/></a:solidFill></a:rPr><a:t>${xmlEsc(kicker)}</a:t></a:r></a:p></p:txBody>
    </p:sp>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="4" name="Outline"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="548640" y="2800000"/><a:ext cx="11094720" cy="3300000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${subLines || '<a:p/>'}</p:txBody>
    </p:sp>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="5" name="Footer"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="548640" y="6350000"/><a:ext cx="11094720" cy="365760"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="1000"><a:solidFill><a:srgbClr val="64748B"/></a:solidFill></a:rPr><a:t>${xmlEsc(footerTxt)}</a:t></a:r></a:p></p:txBody>
    </p:sp>
  </p:spTree></p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>`;
    }

    const hasCode = Boolean(codeBlock && codeBlock.trim());
    const bodyWidth = hasCode ? 6000000 : 11094720;
    const pXml = lines.slice(0, 10).map(ln =>
      `<a:p><a:pPr marL="171450" indent="-171450"><a:spcBef><a:spcPts val="450"/></a:spcBef><a:buChar char="•"/></a:pPr><a:r><a:rPr lang="en-US" sz="1450" dirty="0"><a:solidFill><a:srgbClr val="1E293B"/></a:solidFill></a:rPr><a:t>${xmlEsc(ln.slice(0, 240))}</a:t></a:r></a:p>`
    ).join('');
    const codeLines = hasCode ? codeBlock.split('\n').slice(0, 16).map(cl =>
      `<a:p><a:r><a:rPr lang="en-US" sz="1050"><a:solidFill><a:srgbClr val="0F172A"/></a:solidFill><a:latin typeface="Consolas"/></a:rPr><a:t>${xmlEsc(cl.slice(0, 74))}</a:t></a:r></a:p>`
    ).join('') : '';

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
    <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="2" name="SlideTitle"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="548640" y="280000"/><a:ext cx="11094720" cy="680000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="2400" b="1"><a:solidFill><a:srgbClr val="0F172A"/></a:solidFill></a:rPr><a:t>${xmlEsc(title)}</a:t></a:r></a:p></p:txBody>
    </p:sp>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="3" name="AccentRule"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="548640" y="990000"/><a:ext cx="11094720" cy="28000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="2196F3"/></a:solidFill></p:spPr>
      <p:txBody><a:bodyPr/><a:lstStyle/><a:p/></p:txBody>
    </p:sp>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="4" name="Content"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="548640" y="1140000"/><a:ext cx="${bodyWidth}" cy="5000000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>
        <a:p><a:pPr lvl="0"><a:buNone/></a:pPr><a:r><a:rPr lang="en-US" sz="950" b="1" cap="all" spc="120"><a:solidFill><a:srgbClr val="2196F3"/></a:solidFill></a:rPr><a:t>${xmlEsc(kicker)}</a:t></a:r></a:p>
        ${pXml || '<a:p/>'}
      </p:txBody>
    </p:sp>
    ${hasCode ? `
    <p:sp>
      <p:nvSpPr><p:cNvPr id="5" name="CodeBox"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="6800000" y="1180000"/><a:ext cx="4843360" cy="4850000"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="F8FAFC"/></a:solidFill><a:ln w="12700"><a:solidFill><a:srgbClr val="CBD5E1"/></a:solidFill></a:ln></p:spPr>
      <p:txBody><a:bodyPr lIns="140000" rIns="140000" tIns="140000" bIns="140000" wrap="square"/><a:lstStyle/>${codeLines}</p:txBody>
    </p:sp>` : ''}
    <p:sp>
      <p:nvSpPr><p:cNvPr id="6" name="Footer"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="548640" y="6350000"/><a:ext cx="11094720" cy="365760"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="1000"><a:solidFill><a:srgbClr val="64748B"/></a:solidFill></a:rPr><a:t>${xmlEsc(footerTxt)}</a:t></a:r></a:p></p:txBody>
    </p:sp>
  </p:spTree></p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>`;
  }

  function downloadPptx(lesson, framework = 'PyTorch', lang = 'vi') {
    const slides = collectLessonSlides(lesson, framework, lang);
    const files = [];
    const slideOverrides = [];
    const sldIdList = [];
    const presRels = [];

    slides.forEach((sl, idx) => {
      const n = idx + 1;
      const head = sl.kind === 'cover' ? sl.title : `${sl.num} ${sl.title}`;
      const kicker = sl.kind === 'cover'
        ? `ML Study · CS114 (${lang === 'en' ? 'English' : 'Tiếng Việt'})`
        : `${lesson.num} ${pickLang(lang, lesson.title, lesson.titleEn)}`;
      const bodyLines = sl.kind === 'cover'
        ? sl.bullets
        : [
            ...sl.paras.map(stripMd),
            ...sl.math.map(m => `Formula: ${m.tex}`)
          ];
      const codeTxt = sl.kind === 'cover' ? '' : (sl.codes[0] ? sl.codes[0].code : '');
      const foot = `ML Study · ${lesson.num} ${pickLang(lang, lesson.title, lesson.titleEn)} (${framework})   |   ${n}/${slides.length}`;
      files.push({ name: `ppt/slides/slide${n}.xml`, content: makePptxSlideXml(head, kicker, bodyLines, codeTxt, foot, sl.kind === 'cover') });
      files.push({
        name: `ppt/slides/_rels/slide${n}.xml.rels`,
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/></Relationships>`
      });
      slideOverrides.push(`<Override PartName="/ppt/slides/slide${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`);
      sldIdList.push(`<p:sldId id="${256 + idx}" r:id="rId${idx + 2}"/>`);
      presRels.push(`<Relationship Id="rId${idx + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${n}.xml"/>`);
    });

    files.push(
      {
        name: '[Content_Types].xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>${slideOverrides.join('')}</Types>`
      },
      {
        name: '_rels/.rels',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>`
      },
      {
        name: 'ppt/presentation.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${sldIdList.join('')}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`
      },
      {
        name: 'ppt/_rels/presentation.xml.rels',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>${presRels.join('')}</Relationships>`
      },
      {
        name: 'ppt/slideMasters/slideMaster1.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`
      },
      {
        name: 'ppt/slideMasters/_rels/slideMaster1.xml.rels',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/></Relationships>`
      },
      {
        name: 'ppt/slideLayouts/slideLayout1.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`
      },
      {
        name: 'ppt/slideLayouts/_rels/slideLayout1.xml.rels',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>`
      },
      {
        name: 'ppt/theme/theme1.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="D2L"><a:themeElements><a:clrScheme name="D2L"><a:dk1><a:srgbClr val="0F172A"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="334155"/></a:dk2><a:lt2><a:srgbClr val="F8FAFC"/></a:lt2><a:accent1><a:srgbClr val="0D85E6"/></a:accent1><a:accent2><a:srgbClr val="C86D1F"/></a:accent2><a:accent3><a:srgbClr val="2F855A"/></a:accent3><a:accent4><a:srgbClr val="7C3AED"/></a:accent4><a:accent5><a:srgbClr val="0891B2"/></a:accent5><a:accent6><a:srgbClr val="DC2626"/></a:accent6><a:hlink><a:srgbClr val="0D85E6"/></a:hlink><a:folHlink><a:srgbClr val="6D28D9"/></a:folHlink></a:clrScheme><a:fontScheme name="D2L"><a:majorFont><a:latin typeface="Calibri"/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/></a:minorFont></a:fontScheme><a:fmtScheme name="D2L"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`
      }
    );

    const blob = buildZipBlob(files, 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    triggerDownload(blob, `${lesson.num}_${lesson.id}_${framework.toLowerCase()}_${lang}.pptx`);
  }

  /* ===================== 4. LATEX BEAMER (.TEX) SONG NGỮ ===================== */
  function downloadLatex(lesson, framework = 'PyTorch', lang = 'vi') {
    const slides = collectLessonSlides(lesson, framework, lang);
    const titleStr = `${lesson.num} ${pickLang(lang, lesson.title, lesson.titleEn)}`;
    const lines = [
      '\\documentclass[aspectratio=169]{beamer}',
      '\\usetheme{Madrid}',
      lang === 'vi' ? '\\usepackage[utf8]{inputenc}\n\\usepackage[vietnamese]{babel}' : '\\usepackage[utf8]{inputenc}\n\\usepackage[english]{babel}',
      '\\usepackage{amsmath, amssymb, listings}',
      `\\title{${titleStr}}`,
      `\\subtitle{ML Study · ${framework} (${lang.toUpperCase()})}`,
      '\\begin{document}',
      '\\frame{\\titlepage}'
    ];
    slides.slice(1).forEach(sl => {
      lines.push(`\\begin{frame}[fragile]{${sl.num} ${sl.title}}`);
      sl.paras.forEach(p => lines.push(stripMd(p) + '\\\\[4pt]'));
      sl.math.forEach(m => lines.push(`\\[\n${m.tex}\n\\]`));
      sl.codes.forEach(c => lines.push(`\\begin{lstlisting}[language=Python]\n${c.code}\n\\end{lstlisting}`));
      lines.push('\\end{frame}');
    });
    lines.push('\\end{document}');
    triggerDownload(new Blob([lines.join('\n')], { type: 'application/x-tex;charset=utf-8' }), `${lesson.num}_${lesson.id}_${framework.toLowerCase()}_${lang}.tex`);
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

  window.MLExporters = { openHtmlSlides, openBeamerPdf, downloadPptx, downloadLatex, downloadNotebook, launchNotebook, getNotebookUrls };
})();
