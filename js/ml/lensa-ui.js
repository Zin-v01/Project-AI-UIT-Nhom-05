/* =========================================================================
 * INTERACTIVE VISUAL STUDIO WORKSPACE UI (js/ml/lensa-ui.js)
 * - 6 Tracks · 18 Paths · 110 Explainers · 3 Case Studies · 27 Bites · 4 Games · Concept Map
 * - 6-step progressive interactive stage with Auto/Manual controls,
 *   Track-grouped sidebar, prerequisite/unlocks graph & inline lesson embeds
 * ========================================================================= */
(function () {
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const isEn = () => document.documentElement.lang === 'en';
  const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';
  const L = (vi, en) => (isEn() && en) ? en : vi;

  function adaptSvgTheme(rootEl) {
    if (!rootEl || isDark()) return;
    const FILL_MAP = {
      '#0b1222': '#f8fafc', '#0f172a': '#ffffff', '#1e293b': '#f1f5f9',
      '#020617': '#ffffff', '#1e1b4b': '#e0f2fe', '#3b0764': '#f0f9ff',
      '#052e1c': '#ecfdf5', '#082f49': '#e0f2fe', '#3730a3': '#0284c7',
      '#4f46e5': '#0284c7', '#818cf8': '#0284c7',
      '#f8fafc': '#0f172a', '#e2e8f0': '#1e293b', '#94a3b8': '#475569',
      '#64748b': '#64748b', '#4ade80': '#0d9488', '#fbbf24': '#b45309',
      '#38bdf8': '#0284c7', '#a78bfa': '#0369a1', '#f472b6': '#0284c7'
    };
    const STROKE_MAP = {
      '#1e293b': '#e2e8f0', '#334155': '#cbd5e1', '#0f172a': '#ffffff',
      '#020617': '#ffffff', '#64748b': '#94a3b8'
    };
    rootEl.querySelectorAll('svg *').forEach(node => {
      const f = (node.getAttribute('fill') || '').toLowerCase();
      if (FILL_MAP[f]) {
        // Keep bright white text on colored solid fills (like indigo/green badges)
        if (node.tagName.toLowerCase() === 'text' && f === '#f8fafc') {
          const prev = node.previousElementSibling;
          const pf = prev ? (prev.getAttribute('fill') || '').toLowerCase() : '';
          if (pf === '#4f46e5' || pf === '#3730a3' || pf === '#7f1d1d' || pf === '#166534') return;
        }
        node.setAttribute('fill', FILL_MAP[f]);
      }
      const st = (node.getAttribute('stroke') || '').toLowerCase();
      if (STROKE_MAP[st]) node.setAttribute('stroke', STROKE_MAP[st]);
    });
  }

  const DONE_KEY = 'ml_study_lensa_done_v1';
  const MODE_KEY = 'ml_study_lensa_mode_v1'; // 'auto' (default) | 'manual'

  function getDoneSet() {
    try { return new Set(JSON.parse(localStorage.getItem(DONE_KEY) || '[]')); }
    catch { return new Set(); }
  }
  function markDone(slug) {
    const s = getDoneSet();
    s.add(slug);
    try { localStorage.setItem(DONE_KEY, JSON.stringify([...s])); } catch {}
    return s;
  }
  function getStepMode() {
    try {
      const m = localStorage.getItem(MODE_KEY);
      return m === 'manual' ? 'manual' : 'auto';
    } catch { return 'auto'; }
  }
  function setStepMode(m) {
    try { localStorage.setItem(MODE_KEY, m === 'manual' ? 'manual' : 'auto'); } catch {}
  }

  let activeTimers = [];
  let keydownHandler = null;
  let themeObservers = [];

  function cleanup() {
    activeTimers.forEach(t => { clearInterval(t); clearTimeout(t); });
    activeTimers = [];
    themeObservers.forEach(o => o.disconnect());
    themeObservers = [];
    if (keydownHandler) {
      document.removeEventListener('keydown', keydownHandler);
      keydownHandler = null;
    }
  }

  function registerTimer(t) {
    activeTimers.push(t);
    return t;
  }

  /* ==================== REUSABLE 6-STEP STAGE PLAYER ==================== */
  function mountStagePlayer(slot, exp, opts = {}) {
    const { compact = false, onComplete = null } = opts;
    const steps = window.LensaEngines.getSteps(exp, isEn());
    if (!steps.length) return;

    let stepIdx = 0;
    let mode = getStepMode(); // 'auto' by default
    let paused = false;
    let hidden = false;
    let speed = 1;
    const SPEEDS = [0.75, 1, 1.5, 2];
    const BASE_MS = 6500;
    let autoTimer = null;
    let stageTimers = [];

    const clearStageTimers = () => {
      stageTimers.forEach(t => { clearInterval(t); clearTimeout(t); });
      stageTimers = [];
    };
    const stopAuto = () => {
      if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
    };

    const scheduleAuto = () => {
      stopAuto();
      if (mode !== 'auto' || paused || hidden) return;
      const ms = Math.round(BASE_MS / speed);
      const fill = slot.querySelector('.lm-auto-fill');
      if (fill) {
        fill.style.transition = 'none';
        fill.style.width = '0%';
        void fill.offsetWidth;
        fill.style.transition = `width ${ms}ms linear`;
        fill.style.width = '100%';
      }
      autoTimer = registerTimer(setTimeout(() => {
        if (!document.body.contains(slot) || hidden) return;
        stepIdx = (stepIdx + 1) % steps.length;
        if (stepIdx === steps.length - 1) {
          markDone(exp.slug);
          if (onComplete) onComplete();
        }
        renderStep();
      }, ms));
    };

    const renderStep = () => {
      stopAuto();
      clearStageTimers();
      const st = steps[stepIdx];
      const cat = exp.isCaseStudy
        ? { nameVi: 'CASE STUDY · 6 BƯỚC · THIẾT KẾ HỆ THỐNG AI', nameEn: 'CASE STUDY · 6 STEPS · AI SYSTEM DESIGN' }
        : window.LensaCatalog.CATEGORIES.find(c => c.id === exp.cat);
      if (compact) slot.classList.toggle('is-hidden', hidden);

      slot.innerHTML = `
        <div class="lm-stage-wrap ${compact ? 'is-compact' : ''}">
          <div class="lm-stage-head">
            <span class="lm-eyebrow">${esc(L(cat ? cat.nameVi : 'MINH HỌA TRỰC QUAN', cat ? cat.nameEn : 'INTERACTIVE VISUAL'))}</span>
            ${compact
              ? `<div class="lm-compact-top">
                   <h3 class="lm-stage-title is-sm">${esc(L(exp.titleVi, exp.titleEn))}</h3>
                   <div class="lm-compact-actions">
                     <button type="button" class="lm-hide-btn" id="lmHideEmbedBtn">${hidden ? L('Hiện minh họa ▾', 'Show visual ▾') : L('Ẩn minh họa ▴', 'Hide visual ▴')}</button>
                     <a class="lm-open-full" href="#/explainers/${esc(exp.slug)}">${L('Mở phòng thí nghiệm trực quan ↗', 'Open interactive lab ↗')}</a>
                   </div>
                 </div>`
              : `<h1 class="lm-stage-title">${esc(L(exp.titleVi, exp.titleEn))}</h1>`}
          </div>

          <div class="lm-embed-collapsible">
            <div class="lm-stage-head">
              <!-- Mode Toggle: Tự động vs Thủ công -->
              <div class="lm-mode-bar">
                <div class="lm-mode-switch" role="group" aria-label="${L('Chế độ chuyển bước', 'Step progression mode')}">
                  <button type="button" class="lm-mode-btn ${mode === 'auto' ? 'active' : ''}" data-lm-mode="auto">
                    ⚡ ${L('Tự động', 'Auto')}
                  </button>
                  <button type="button" class="lm-mode-btn ${mode === 'manual' ? 'active' : ''}" data-lm-mode="manual">
                    ✋ ${L('Thủ công', 'Manual')}
                  </button>
                </div>
                ${mode === 'auto' ? `
                  <div class="lm-auto-tools">
                    <button type="button" class="lm-mini-ctl" id="lmAutoToggle" title="${paused ? L('Tiếp tục tự động', 'Resume auto') : L('Tạm dừng', 'Pause')}">
                      ${paused ? '▶ ' + L('Chạy tiếp', 'Resume') : '⏸ ' + L('Tạm dừng', 'Pause')}
                    </button>
                    <button type="button" class="lm-mini-ctl" id="lmSpeedBtn" title="${L('Tốc độ chuyển bước', 'Auto speed')}">${speed}×</button>
                  </div>` : ''}
              </div>

              <!-- 6-dot progress bar -->
              <div class="lm-dots" role="tablist">
                ${steps.map((_, i) => `
                  <button type="button" class="lm-dot ${i === stepIdx ? 'active' : ''} ${i < stepIdx ? 'visited' : ''}" data-lm-step="${i}" title="${L('Bước', 'Step')} ${i + 1} / ${steps.length}" aria-label="Step ${i + 1}"></button>
                `).join('')}
              </div>
              ${mode === 'auto' ? `<div class="lm-auto-track"><div class="lm-auto-fill"></div></div>` : ''}

              <div class="lm-step-badge">${L(`Bước ${stepIdx + 1} / ${steps.length}`, `Step ${stepIdx + 1} of ${steps.length}`)}</div>
              <h2 class="lm-step-h2">${esc(st.title)}</h2>
              <p class="lm-step-sub">${esc(st.sub)}</p>
            </div>

            <div class="lm-stage-row">
              <button type="button" class="lm-arrow-btn lm-prev" id="lmPrevBtn" aria-label="${L('Bước trước', 'Previous step')}" ${stepIdx === 0 && mode === 'manual' ? 'disabled' : ''}>‹</button>
              <div class="lm-card lm-fade-in">
                <div class="lm-viz-body" id="lmVizBody"></div>
                <div class="lm-caption">${esc(st.caption)}</div>
              </div>
              <button type="button" class="lm-arrow-btn lm-next" id="lmNextBtn" aria-label="${L('Bước tiếp theo', 'Next step')}">›</button>
            </div>

            <p class="lm-prose">${esc(st.prose)}</p>
          </div>
        </div>`;

      slot.querySelector('#lmHideEmbedBtn')?.addEventListener('click', () => {
        hidden = !hidden;
        renderStep();
      });

      if (hidden) return;

      const vizBody = slot.querySelector('#lmVizBody');
      st.render(vizBody, {
        registerTimer: t => { stageTimers.push(t); activeTimers.push(t); return t; }
      });
      adaptSvgTheme(vizBody);
      const innerObs = new MutationObserver(() => adaptSvgTheme(vizBody));
      innerObs.observe(vizBody, { childList: true, subtree: true });
      themeObservers.push(innerObs);

      // Pause auto-step briefly if user interacts directly with sliders/controls inside the card
      vizBody.addEventListener('pointerdown', () => {
        if (mode === 'auto' && !paused) {
          stopAuto();
          const fill = slot.querySelector('.lm-auto-fill');
          if (fill) { fill.style.transition = 'none'; fill.style.width = '0%'; }
        }
      });

      slot.querySelectorAll('[data-lm-mode]').forEach(btn => {
        btn.onclick = () => {
          mode = btn.dataset.lmMode;
          setStepMode(mode);
          paused = false;
          renderStep();
        };
      });

      slot.querySelector('#lmAutoToggle')?.addEventListener('click', () => {
        paused = !paused;
        renderStep();
      });

      slot.querySelector('#lmSpeedBtn')?.addEventListener('click', () => {
        speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
        renderStep();
      });

      slot.querySelectorAll('[data-lm-step]').forEach(btn => {
        btn.onclick = () => {
          stepIdx = +btn.dataset.lmStep;
          if (stepIdx === steps.length - 1) { markDone(exp.slug); if (onComplete) onComplete(); }
          renderStep();
        };
      });

      slot.querySelector('#lmPrevBtn').onclick = () => {
        stepIdx = (stepIdx - 1 + steps.length) % steps.length;
        renderStep();
      };

      slot.querySelector('#lmNextBtn').onclick = () => {
        stepIdx = (stepIdx + 1) % steps.length;
        if (stepIdx === steps.length - 1) { markDone(exp.slug); if (onComplete) onComplete(); }
        renderStep();
      };

      if (!compact) {
        if (keydownHandler) document.removeEventListener('keydown', keydownHandler);
        keydownHandler = e => {
          const tag = (document.activeElement?.tagName || '').toLowerCase();
          if (tag === 'input' || tag === 'textarea') return;
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            stepIdx = (stepIdx + 1) % steps.length;
            renderStep();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            stepIdx = (stepIdx - 1 + steps.length) % steps.length;
            renderStep();
          }
        };
        document.addEventListener('keydown', keydownHandler);
      }

      if (mode === 'auto' && !paused) scheduleAuto();
    };

    renderStep();
    const obs = new MutationObserver(() => {
      if (document.body.contains(slot) && !hidden) renderStep();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    themeObservers.push(obs);
  }

  /* ==================== FULL WORKSPACE (#/explainers) ==================== */
  function mountWorkspace(appEl, opts = {}) {
    cleanup();
    const Cat = window.LensaCatalog;
    if (!Cat || !window.LensaEngines) return;

    const rawTab = opts.tab || (opts.slug ? 'explainers' : 'tracks');
    const tab = rawTab === 'graph' ? 'tracks' : rawTab; // 'tracks' | 'explainers' | 'cases' | 'bites' | 'games'
    const slug = (opts.slug && Cat.BY_SLUG[opts.slug]) ? opts.slug : 'neural-net';
    const curExp = Cat.BY_SLUG[slug];
    const openCats = new Set([curExp.isCaseStudy ? 'ai-system-design' : curExp.cat]);
    let sideFilter = '';
    let hubFilter = '';
    let biteTag = 'all';
    let selectedBiteId = '';
    let activeGame = opts.game || 'gradient-golf';
    const totalModules = Cat.EXPLAINERS.length + (Cat.CASE_STUDIES ? Cat.CASE_STUDIES.length : 0);
    const tickIcon = () => '<span class="lm-tick-icon" aria-hidden="true"><svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7.5" fill="rgba(34, 197, 94, 0.12)" stroke="currentColor" stroke-width="1.6"/><path d="M5.6 9.2l2.2 2.3 4.6-4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';

    // Precompute downstream dependents ("unlocks") for every explainer
    const UNLOCKS = {};
    Cat.EXPLAINERS.forEach(e => {
      (e.prereqs || []).forEach(p => {
        if (!UNLOCKS[p]) UNLOCKS[p] = [];
        UNLOCKS[p].push(e.slug);
      });
    });
    (Cat.CASE_STUDIES || []).forEach(cs => {
      (cs.buildsOn || []).forEach(p => {
        if (!UNLOCKS[p]) UNLOCKS[p] = [];
        UNLOCKS[p].push(cs.slug);
      });
    });

    const renderAll = () => {
      cleanup();
      const done = getDoneSet();
      const pct = Math.round((done.size / totalModules) * 100);
      const circ = 2 * Math.PI * 16;
      const dashOff = circ * (1 - pct / 100);

      const topNav = `
        <div class="lm-topbar">
          <div class="lm-brand-pill">
            <span class="lm-brand-dot"></span>
            <strong>${L('Phòng thí nghiệm Trực quan', 'Interactive Visual Studio')}</strong>
            <small>${Cat.EXPLAINERS.length} ${L('Minh họa', 'Explainers')} · ${(Cat.CASE_STUDIES || []).length} Case Studies</small>
          </div>
          <div class="lm-subtabs" role="tablist">
            <a class="lm-subtab ${tab === 'tracks' ? 'active' : ''}" href="#/explainers?tab=tracks">${L('Tổng quan (6 Track)', 'Overview (6 Tracks)')}</a>
            <a class="lm-subtab ${tab === 'explainers' ? 'active' : ''}" href="#/explainers/${esc(curExp.isCaseStudy ? 'neural-net' : slug)}">${L(`Minh họa (${Cat.EXPLAINERS.length})`, `Explainers (${Cat.EXPLAINERS.length})`)}</a>
            <a class="lm-subtab ${tab === 'cases' ? 'active' : ''}" href="#/explainers?tab=cases">${L('Case Studies (3)', 'Case Studies (3)')}</a>
            <a class="lm-subtab ${tab === 'bites' ? 'active' : ''}" href="#/explainers?tab=bites">${L('Bites (27)', 'Bites (27)')}</a>
            <a class="lm-subtab ${tab === 'games' ? 'active' : ''}" href="#/explainers?tab=games">${L('Trò chơi (4)', 'Games (4)')}</a>
          </div>
          ${tab === 'explainers' ? `<button type="button" class="lm-mob-side-btn" id="lmMobSideBtn">☰ ${L('Danh mục', 'Topics')}</button>` : ''}
        </div>`;

      /* ==================== TAB: 6-TRACK ROADMAP HUB ==================== */
      if (tab === 'tracks') {
        const DOORS = [
          { labelVi: 'Mới bắt đầu từ Toán', labelEn: 'Start from Math', subVi: 'Đạo hàm, Ma trận, Xác suất', subEn: 'Calculus, Linear Alg, Probability', slug: 'derivative', color: '#f472b6' },
          { labelVi: 'Học máy Thực hành', labelEn: 'Core ML and Classic', subVi: 'Gradient Descent, SVM, Cây quyết định', subEn: 'Gradient Descent, SVM, Trees', slug: 'gradient-descent', color: '#38bdf8' },
          { labelVi: 'Mạng Nơ-ron và Học sâu', labelEn: 'Deep Learning', subVi: 'Neural Nets, Backprop, CNN', subEn: 'Neural Nets, Backprop, CNN', slug: 'neural-net', color: '#818cf8' },
          { labelVi: 'LLM và Transformer', labelEn: 'LLMs and Attention', subVi: 'Self-Attention, GPT, LoRA, RAG', subEn: 'Self-Attention, GPT, LoRA, RAG', slug: 'attention-mechanisms', color: '#a855f7' },
          { labelVi: 'Kỹ thuật và Hệ thống AI', labelEn: 'AI Engineering', subVi: 'KV Cache, Quantization, Case Studies', subEn: 'KV Cache, Quantization, Case Studies', slug: 'kv-cache', color: '#22c55e' }
        ];

        const qHub = hubFilter.trim().toLowerCase();
        const hubMatches = qHub
          ? [...Cat.EXPLAINERS, ...(Cat.CASE_STUDIES || [])].filter(e =>
              e.titleVi.toLowerCase().includes(qHub) || e.titleEn.toLowerCase().includes(qHub) || e.slug.includes(qHub)
            ).slice(0, 12)
          : [];

        const trackBlocks = Cat.TRACKS.map(tr => {
          if (tr.isCaseStudyTrack) {
            const cases = Cat.CASE_STUDIES || [];
            const trDone = cases.filter(c => done.has(c.slug)).length;
            const trPct = cases.length ? Math.round((trDone / cases.length) * 100) : 0;
            return `
              <section class="lm-track-sec" id="lm-track-${tr.id}">
                <div class="lm-track-head">
                  <div class="lm-track-num">${tr.num}</div>
                  <div class="lm-track-meta">
                    <div class="lm-track-title-row">
                      <h2>${esc(L(tr.nameVi, tr.nameEn))}</h2>
                      <span class="lm-track-prog-pill">${trDone}/${cases.length} ${tickIcon()}</span>
                    </div>
                    <p>${esc(L(tr.descVi, tr.descEn))}</p>
                    <div class="lm-track-bar"><span style="width:${trPct}%;background:var(--lm-accent)"></span></div>
                    <div class="lm-track-stats">
                      <span>${cases.length} ${L('bài toán thực chiến tương tác', 'interactive case studies')}</span>
                      <span>·</span>
                      <a href="#/explainers?tab=cases">${L('Khám phá →', 'Explore →')}</a>
                    </div>
                  </div>
                </div>
                <div class="lm-path-grid">
                  ${cases.map(cs => {
                    const builds = (cs.buildsOn || []).map(s => Cat.BY_SLUG[s]).filter(Boolean).map(e => L(e.titleVi, e.titleEn)).join(', ');
                    return `
                      <a class="lm-path-card is-case" href="#/explainers/${esc(cs.slug)}">
                        <span class="lm-pc-eyebrow">${L('CASE STUDY · THỰC CHIẾN', 'CASE STUDY')}${done.has(cs.slug) ? ` · ${tickIcon()}` : ''}</span>
                        <h3>${esc(L(cs.titleVi, cs.titleEn))}</h3>
                        <p>${esc(L(cs.descVi, cs.descEn))}</p>
                        ${builds ? `<div class="lm-pc-builds">${L('Xây dựng trên:', 'Builds on')} ${esc(builds)}</div>` : ''}
                      </a>`;
                  }).join('')}
                </div>
              </section>`;
          }

          const paths = Cat.CATEGORIES.filter(c => c.track === tr.id);
          const trackExps = paths.flatMap(p => Cat.EXPLAINERS.filter(e => e.cat === p.id));
          const trDone = trackExps.filter(e => done.has(e.slug)).length;
          const trPct = trackExps.length ? Math.round((trDone / trackExps.length) * 100) : 0;
          const firstSlug = trackExps[0] ? trackExps[0].slug : 'neural-net';
          return `
            <section class="lm-track-sec" id="lm-track-${tr.id}">
              <div class="lm-track-head">
                <div class="lm-track-num">${tr.num}</div>
                <div class="lm-track-meta">
                  <div class="lm-track-title-row">
                    <h2>${esc(L(tr.nameVi, tr.nameEn))}</h2>
                    <span class="lm-track-prog-pill">${trDone}/${trackExps.length} ${tickIcon()}</span>
                  </div>
                  <p>${esc(L(tr.descVi, tr.descEn))}</p>
                  <div class="lm-track-bar"><span style="width:${trPct}%;background:var(--lm-accent)"></span></div>
                  <div class="lm-track-stats">
                    <span>${paths.length} ${L('chủ đề', 'topics')} · ${trackExps.length} ${L('bài minh họa', 'explainers')}</span>
                    <span>·</span>
                    <a href="#/explainers/${esc(firstSlug)}">${L('Khám phá →', 'Explore →')}</a>
                  </div>
                </div>
              </div>
              <div class="lm-path-grid">
                ${paths.map(p => {
                  const items = Cat.EXPLAINERS.filter(e => e.cat === p.id);
                  const pDone = items.filter(e => done.has(e.slug)).length;
                  const pPct = items.length ? Math.round((pDone / items.length) * 100) : 0;
                  const targetSlug = items[0] ? items[0].slug : 'neural-net';
                  return `
                    <a class="lm-path-card" href="#/explainers/${esc(targetSlug)}">
                      <span class="lm-pc-eyebrow">${L(`${items.length} MINH HỌA`, `${items.length} EXPLAINERS`)}${pDone ? ` · ${pDone}/${items.length} ${tickIcon()}` : ''}</span>
                      <h3>${esc(L(p.nameVi, p.nameEn))}</h3>
                      <p>${esc(L(p.descVi, p.descEn))}</p>
                      <div class="lm-pc-previews">
                        ${items.slice(0, 3).map(it => `<span class="lm-pc-chip">${esc(L(it.titleVi, it.titleEn))}</span>`).join('')}
                        ${items.length > 3 ? `<span class="lm-pc-chip is-more">+${items.length - 3}</span>` : ''}
                      </div>
                      <div class="lm-pc-bar"><span style="width:${pPct}%;background:var(--lm-accent)"></span></div>
                    </a>`;
                }).join('')}
              </div>
            </section>`;
        }).join('');

        appEl.innerHTML = `
          <div class="lm-root">
            ${topNav}
            <div class="lm-page-inner lm-tracks-wrap">
              <div class="lm-page-head" style="margin-bottom:22px">
                <h1>${L('Minh họa Học Máy và AI', 'Interactive ML and AI Visuals')}</h1>
                <div class="lm-hub-toolbar">
                  <div class="lm-hub-search">
                    <input type="search" id="lmHubSearch" value="${esc(hubFilter)}" placeholder="${L(`Tìm nhanh trong ${totalModules} chủ đề minh họa...`, `Quick search across ${totalModules} visual topics...`)}">
                    ${hubFilter ? `<button type="button" id="lmHubClear" title="Clear">✕</button>` : ''}
                  </div>
                </div>
                ${qHub ? `
                  <div class="lm-hub-results">
                    ${hubMatches.length
                      ? hubMatches.map(e => `<a class="lm-hub-res-item" href="#/explainers/${esc(e.slug)}"><strong>${esc(L(e.titleVi, e.titleEn))}</strong><span>${e.isCaseStudy ? 'Case Study' : esc(e.cat)}</span></a>`).join('')
                      : `<div class="lm-empty">${L('Không tìm thấy chủ đề phù hợp.', 'No matching topics found.')}</div>`}
                  </div>` : ''}
              </div>

              <div class="lm-doors-strip">
                <div class="lm-doors-lbl">${L('CHỌN LỘ TRÌNH BẮT ĐẦU PHÙ HỢP VỚI BẠN', 'CHOOSE YOUR STARTING PATH')}</div>
                <div class="lm-doors-grid">
                  ${DOORS.map(d => `
                    <a class="lm-door-card" href="#/explainers/${esc(d.slug)}">
                      <strong>${esc(L(d.labelVi, d.labelEn))}</strong>
                      <small>${esc(L(d.subVi, d.subEn))}</small>
                    </a>`).join('')}
                </div>
              </div>

              <div class="lm-tracks-prog-row">
                <div class="lm-hub-prog-pill is-inline">
                  <span>${L('Tiến độ hoàn thành', 'Overall progress')}</span>
                  <span class="lm-hub-prog-bar"><i style="width:${pct}%"></i></span>
                  <strong>${done.size}/${totalModules} (${pct}%)</strong>
                </div>
              </div>

              ${trackBlocks}
            </div>
          </div>`;

        const hInp = appEl.querySelector('#lmHubSearch');
        hInp?.addEventListener('input', () => {
          hubFilter = hInp.value;
          renderAll();
          const ni = appEl.querySelector('#lmHubSearch');
          if (ni) { ni.focus(); ni.setSelectionRange(hubFilter.length, hubFilter.length); }
        });
        appEl.querySelector('#lmHubClear')?.addEventListener('click', () => { hubFilter = ''; renderAll(); });
        return;
      }

      /* ==================== TAB: AI SYSTEM DESIGN CASE STUDIES ==================== */
      if (tab === 'cases') {
        const cases = Cat.CASE_STUDIES || [];
        appEl.innerHTML = `
          <div class="lm-root">
            ${topNav}
            <div class="lm-page-inner">
              <div class="lm-page-head">
                <span class="lm-eyebrow">${L('TRACK 6 · THIẾT KẾ HỆ THỐNG AI', 'TRACK 6 · AI SYSTEM DESIGN')}</span>
                <h1>${L('3 Bài toán Thiết kế Hệ thống AI Thực chiến', '3 End-to-End AI System Design Case Studies')}</h1>
                <p>${L('Kết hợp kiến thức từ 5 chủ đề trước vào hệ thống hoàn chỉnh với giới hạn thực tế về GPU, độ trễ SLA, chi phí và chất lượng.', 'Combine concepts from all 5 earlier tracks into production systems under real GPU, latency, cost, and quality constraints.')}</p>
              </div>
              <div class="lm-path-grid">
                ${cases.map(cs => `
                  <div class="lm-path-card is-case is-static">
                    <span class="lm-pc-eyebrow">${L('CASE STUDY · THỰC CHIẾN', 'CASE STUDY')}</span>
                    <h3>${esc(L(cs.titleVi, cs.titleEn))}</h3>
                    <p>${esc(L(cs.descVi, cs.descEn))}</p>
                    <div class="lm-cs-chips">
                      ${(cs.buildsOn || []).map(s => {
                        const ref = Cat.BY_SLUG[s];
                        return ref ? `<a class="lm-cs-chip" href="#/explainers/${esc(ref.slug)}">${esc(L(ref.titleVi, ref.titleEn))}</a>` : '';
                      }).join('')}
                    </div>
                    <a class="lm-cs-launch" href="#/explainers/${esc(cs.slug)}">${L('Mở mô phỏng 6 bước →', 'Launch 6-step simulator →')}</a>
                  </div>`).join('')}
              </div>
            </div>
          </div>`;
        return;
      }

      if (tab === 'bites') {
        const TAGS = [
          { id: 'all', vi: 'Tất cả (27)', en: 'All (27)' },
          { id: 'comparisons', vi: 'So sánh', en: 'Comparisons' },
          { id: 'in-1-picture', vi: 'Trong 1 hình', en: 'In 1 picture' },
          { id: 'applied', vi: 'Ứng dụng', en: 'Applied' },
          { id: 'plain-words', vi: 'Dễ hiểu', en: 'Plain words' }
        ];
        const filtered = biteTag === 'all' ? Cat.BITES : Cat.BITES.filter(b => b.tag === biteTag);
        const selBite = selectedBiteId ? Cat.BITES.find(b => b.id === selectedBiteId) : null;
        const selExp = selBite ? Cat.BY_SLUG[selBite.slug] : null;
        const selFormula = selExp && selExp.formula && window.LensaKit ? window.LensaKit.tex(selExp.formula, false) : '';

        appEl.innerHTML = `
          <div class="lm-root">
            ${topNav}
            <div class="lm-page-inner">
              <div class="lm-page-head">
                <span class="lm-eyebrow">${L('MINH HỌA NHANH · BITES', 'VISUAL BITES')}</span>
                <h1>${L('27 Minh họa nhanh trong 2 phút', '27 Two-Minute Visual Bites')}</h1>
                <p>${L('Bấm vào bất kỳ thẻ nào để xem tóm tắt trực quan ngay tại chỗ, hoặc mở thẳng bài mô phỏng 6 bước đầy đủ.', 'Click any bite to inspect its quick visual breakdown right here, or jump straight into the full 6-step explainer.')}</p>
                <div class="lm-pills" style="justify-content:center;margin-top:14px">
                  ${TAGS.map(t => `<button type="button" class="lm-pill ${biteTag === t.id ? 'is-active' : ''}" data-bt="${t.id}">${L(t.vi, t.en)}</button>`).join('')}
                </div>
              </div>
              ${selBite ? `
                <div class="lm-bite-spotlight lm-fade-in">
                  <div class="lm-bs-head">
                    <div>
                      <span class="lm-bite-tag">${esc(selBite.tag)}</span>
                      <h2>${esc(L(selBite.titleVi, selBite.titleEn))}</h2>
                    </div>
                    <button type="button" class="lm-mini-ctl" id="lmBiteClose">✕ ${L('Đóng', 'Close')}</button>
                  </div>
                  <p class="lm-bs-desc">${esc(L(selBite.subVi, selBite.subEn))}</p>
                  ${selFormula ? `<div class="lm-formula-lines" style="text-align:center">${selFormula}</div>` : ''}
                  <div class="lm-bs-stage" id="lmBiteMiniStage"></div>
                  <div class="lm-bs-foot">
                    <a class="lm-cs-launch" href="#/explainers/${esc(selBite.slug)}">${L('Mở mô phỏng đầy đủ 6 bước →', 'Open full 6-step explainer →')}</a>
                    ${selExp && selExp.lessonId ? `<a class="lm-lesson-link" href="#/lesson/${esc(selExp.lessonId)}">📖 ${L('Đọc bài giảng', 'Read lesson')}</a>` : ''}
                  </div>
                </div>` : ''}
              <div class="lm-bites-grid">
                ${filtered.map(b => `
                  <div class="lm-bite-card ${selectedBiteId === b.id ? 'is-selected' : ''}" data-bite-pick="${esc(b.id)}" role="button" tabindex="0">
                    <span class="lm-bite-tag">${esc(b.tag)}</span>
                    <h3>${esc(L(b.titleVi, b.titleEn))}</h3>
                    <p>${esc(L(b.subVi, b.subEn))}</p>
                    <div class="lm-bite-actions">
                      <span class="lm-bite-go">${selectedBiteId === b.id ? L('Đang xem nhanh ↑', 'Inspecting ↑') : L('Xem nhanh 2 phút ▾', 'Quick 2-min view ▾')}</span>
                      <a class="lm-bite-open" href="#/explainers/${esc(b.slug)}" onclick="event.stopPropagation()">${L('6 bước →', '6 steps →')}</a>
                    </div>
                  </div>`).join('')}
              </div>
            </div>
          </div>`;

        if (selBite && selExp) {
          const miniSlot = appEl.querySelector('#lmBiteMiniStage');
          const bSteps = window.LensaEngines.getSteps(selExp, isEn());
          if (miniSlot && bSteps && bSteps[1]) {
            bSteps[1].render(miniSlot, { registerTimer });
            adaptSvgTheme(miniSlot);
          }
          appEl.querySelector('#lmBiteClose')?.addEventListener('click', () => { selectedBiteId = ''; renderAll(); });
        }
        appEl.querySelectorAll('[data-bt]').forEach(btn => btn.onclick = () => { biteTag = btn.dataset.bt; renderAll(); });
        appEl.querySelectorAll('[data-bite-pick]').forEach(card => {
          const pick = () => {
            selectedBiteId = selectedBiteId === card.dataset.bitePick ? '' : card.dataset.bitePick;
            renderAll();
            if (selectedBiteId) appEl.querySelector('.lm-bite-spotlight')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          };
          card.onclick = pick;
          card.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
        });
        return;
      }

      if (tab === 'games') {
        const gObj = Cat.GAMES.find(g => g.id === activeGame) || Cat.GAMES[0];
        appEl.innerHTML = `
          <div class="lm-root">
            ${topNav}
            <div class="lm-page-inner">
              <div class="lm-page-head">
                <span class="lm-eyebrow">${L('TRÒ CHƠI TƯƠNG TÁC · GAMES', 'INTERACTIVE GAMES')}</span>
                <h1>${L('4 Trò chơi Toán học và AI Tương tác', '4 Interactive Math and AI Games')}</h1>
                <p>${L('Học bản chất tối ưu hóa, điều chuẩn, Self-Attention và phục vụ LLM qua trải nghiệm chơi trực tiếp.', 'Learn optimization, regularization, self-attention, and LLM serving by playing.')}</p>
              </div>
              <div class="lm-games-grid">
                ${Cat.GAMES.map(g => `
                  <button type="button" class="lm-game-card ${g.id === activeGame ? 'active' : ''}" data-gid="${g.id}">
                    <span class="lm-bite-tag">${esc(L(g.badge, g.badgeEn))}</span>
                    <h3>${esc(L(g.titleVi, g.titleEn))}</h3>
                    <p>${esc(L(g.descVi, g.descEn))}</p>
                  </button>`).join('')}
              </div>
              <div class="lm-game-arena">
                <div class="lm-game-arena-head">
                  <h2>${esc(L(gObj.titleVi, gObj.titleEn))}</h2>
                  <p>${esc(L(gObj.descVi, gObj.descEn))}</p>
                </div>
                <div id="lmGameSlot"></div>
              </div>
            </div>
          </div>`;
        const gSlot = appEl.querySelector('#lmGameSlot');
        window.LensaEngines.mountGame(gSlot, activeGame, isEn());
        adaptSvgTheme(gSlot);
        const gObs = new MutationObserver(() => adaptSvgTheme(gSlot));
        gObs.observe(gSlot, { childList: true, subtree: true });
        themeObservers.push(gObs);
        const gThemeObs = new MutationObserver(() => {
          if (document.body.contains(gSlot)) {
            window.LensaEngines.mountGame(gSlot, activeGame, isEn());
            adaptSvgTheme(gSlot);
          }
        });
        gThemeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        themeObservers.push(gThemeObs);
        appEl.querySelectorAll('[data-gid]').forEach(btn => btn.onclick = () => { activeGame = btn.dataset.gid; renderAll(); });
        return;
      }

      // DEFAULT TAB: EXPLAINERS & CASE STUDIES (110 modules + 3 Case Studies with 6-Track sidebar + 6-step stage)
      const allModules = [...Cat.EXPLAINERS, ...(Cat.CASE_STUDIES || [])];
      const catObj = curExp.isCaseStudy
        ? { id: 'ai-system-design', nameVi: 'Thiết kế Hệ thống AI (Case Studies)', nameEn: 'AI System Design (Case Studies)', color: '#eab308' }
        : (Cat.CATEGORIES.find(c => c.id === curExp.cat) || Cat.CATEGORIES[0]);
      const siblings = curExp.isCaseStudy ? (Cat.CASE_STUDIES || []) : Cat.EXPLAINERS.filter(e => e.cat === curExp.cat);
      const allIdx = allModules.findIndex(e => e.slug === curExp.slug);
      const prevExp = allIdx > 0 ? allModules[allIdx - 1] : null;
      const nextExp = allIdx < allModules.length - 1 ? allModules[allIdx + 1] : null;
      const qLow = sideFilter.trim().toLowerCase();

      const sidebarHtml = Cat.TRACKS.map(tr => {
        const groups = tr.isCaseStudyTrack
          ? [{ id: 'ai-system-design', nameVi: 'Case Studies (Thực chiến)', nameEn: 'Case Studies', color: tr.color, isCaseGroup: true }]
          : Cat.CATEGORIES.filter(c => c.track === tr.id);

        const grpHtml = groups.map(c => {
          const src = c.isCaseGroup ? (Cat.CASE_STUDIES || []) : Cat.EXPLAINERS.filter(e => e.cat === c.id);
          const items = src.filter(e => !qLow || e.titleEn.toLowerCase().includes(qLow) || e.titleVi.toLowerCase().includes(qLow) || e.slug.includes(qLow));
          if (qLow && !items.length) return '';
          const cDone = src.filter(e => done.has(e.slug)).length;
          const isOpen = qLow ? true : openCats.has(c.id);
          return `
            <div class="lm-cat-grp ${isOpen ? 'open' : ''}">
              <button type="button" class="lm-cat-btn" data-cat-toggle="${c.id}">
                <span><i class="lm-cat-dot" style="background:var(--lm-accent)"></i>${esc(L(c.nameVi, c.nameEn))}</span>
                <span class="lm-cat-right"><em class="lm-cat-cnt">${cDone}/${src.length}</em><span class="lm-cat-caret">${isOpen ? '▾' : '▸'}</span></span>
              </button>
              <div class="lm-cat-list">
                ${items.map(e => `
                  <a class="lm-side-item ${e.slug === curExp.slug ? 'active' : ''}" href="#/explainers/${esc(e.slug)}">
                    <span>${esc(L(e.titleVi, e.titleEn))}</span>
                    ${done.has(e.slug) ? tickIcon() : ''}
                  </a>`).join('')}
              </div>
            </div>`;
        }).join('');

        if (!grpHtml.trim()) return '';
        return `
          <div class="lm-side-track">
            <div class="lm-side-track-hd" style="color:var(--lm-accent-text)">
              <span>Track ${tr.num} · ${esc(L(tr.nameVi, tr.nameEn))}</span>
            </div>
            ${grpHtml}
          </div>`;
      }).join('');

      const prereqList = curExp.isCaseStudy ? (curExp.buildsOn || []) : (curExp.prereqs || []);
      const unlockList = UNLOCKS[curExp.slug] || [];
      const buildsOnHtml = (prereqList.length || unlockList.length)
        ? `<div class="lm-builds-bar">
             ${prereqList.length ? `
               <div class="lm-builds-row">
                 <span class="lm-builds-lbl">${L('Xây dựng trên:', 'Builds on:')}</span>
                 ${prereqList.map(s => {
                   const ref = Cat.BY_SLUG[s];
                   return ref ? `<a class="lm-cs-chip is-pre" href="#/explainers/${esc(ref.slug)}">← ${esc(L(ref.titleVi, ref.titleEn))}</a>` : '';
                 }).join('')}
               </div>` : ''}
             ${unlockList.length ? `
               <div class="lm-builds-row">
                 <span class="lm-builds-lbl">${L('Mở khóa tiếp:', 'Unlocks:')}</span>
                 ${unlockList.slice(0, 5).map(s => {
                   const ref = Cat.BY_SLUG[s];
                   return ref ? `<a class="lm-cs-chip is-next" href="#/explainers/${esc(ref.slug)}">${esc(L(ref.titleVi, ref.titleEn))} →</a>` : '';
                 }).join('')}
               </div>` : ''}
           </div>`
        : '';

      appEl.innerHTML = `
        <div class="lm-root">
          ${topNav}
          <div class="lm-shell" id="lmShell">
            <aside class="lm-sidebar" id="lmSidebar">
              <div class="lm-prog-box">
                <svg width="40" height="40" viewBox="0 0 40 40">
                  <circle cx="20" cy="20" r="16" fill="none" stroke="var(--lm-border-strong)" stroke-width="3.5"/>
                  <circle cx="20" cy="20" r="16" fill="none" stroke="var(--lm-accent)" stroke-width="3.5" stroke-linecap="round"
                    stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" transform="rotate(-90 20 20)"/>
                </svg>
                <div>
                  <strong>${done.size} / ${totalModules}</strong>
                  <small>${L('mô-đun đã hoàn thành', 'modules complete')}</small>
                </div>
              </div>
              <div class="lm-side-search">
                <input type="search" id="lmSideSearch" value="${esc(sideFilter)}" placeholder="${L(`Tìm ${totalModules} bài minh họa và case study...`, `Search ${totalModules} explainers and cases...`)}">
                ${sideFilter ? `<button type="button" id="lmSideClear" title="Clear">✕</button>` : ''}
              </div>
              <div class="lm-side-tree">${sidebarHtml || `<div class="lm-empty">${L('Không tìm thấy chủ đề phù hợp.', 'No matching explainer.')}</div>`}</div>
            </aside>

            <section class="lm-main">
              <div class="lm-meta-strip">
                <div class="lm-crumb">
                  <a href="#/explainers?tab=tracks">${L('Tổng quan', 'Overview')}</a>
                  <span>›</span>
                  <span>${esc(L(catObj.nameVi, catObj.nameEn))}</span>
                  <span>›</span>
                  <strong>${esc(L(curExp.titleVi, curExp.titleEn))}</strong>
                </div>
                <div class="lm-meta-actions">
                  ${curExp.lessonId ? `<a class="lm-lesson-link" href="#/lesson/${esc(curExp.lessonId)}">📖 ${L('Mở bài giảng chi tiết', 'Open full lesson')}</a>` : ''}
                  <button type="button" class="lm-done-btn ${done.has(curExp.slug) ? 'is-done' : ''}" id="lmMarkDoneBtn">
                    ${done.has(curExp.slug) ? tickIcon() + ' ' + L('Đã hoàn thành', 'Completed') : L('Đánh dấu đã hiểu', 'Mark complete')}
                  </button>
                </div>
              </div>

              ${buildsOnHtml}

              <!-- Horizontal Path Pill Stepper -->
              <div class="lm-path-pills">
                ${siblings.map((e, i) => `
                  <a class="lm-path-pill ${e.slug === curExp.slug ? 'active' : ''}" href="#/explainers/${esc(e.slug)}">
                    <span class="lm-pp-num">${i + 1}</span>
                    <span>${esc(L(e.titleVi, e.titleEn))}</span>
                  </a>`).join('')}
              </div>

              <!-- Interactive 6-Step Stage -->
              <div id="lmStageSlot"></div>

              <!-- Footer Prev / Next Explainers -->
              <div class="lm-foot-nav">
                ${prevExp ? `<a class="lm-fn-card" href="#/explainers/${esc(prevExp.slug)}"><small>← ${L('Chủ đề trước', 'Previous')}</small><strong>${esc(L(prevExp.titleVi, prevExp.titleEn))}</strong></a>` : '<span></span>'}
                ${nextExp ? `<a class="lm-fn-card is-next" href="#/explainers/${esc(nextExp.slug)}"><small>${L('Chủ đề tiếp theo', 'Next')} →</small><strong>${esc(L(nextExp.titleVi, nextExp.titleEn))}</strong></a>` : '<span></span>'}
              </div>
            </section>
          </div>
        </div>`;

      mountStagePlayer(appEl.querySelector('#lmStageSlot'), curExp, {
        compact: false,
        onComplete: () => {
          const b = appEl.querySelector('#lmMarkDoneBtn');
          if (b) { b.classList.add('is-done'); b.innerHTML = tickIcon() + ' ' + L('Đã hoàn thành', 'Completed'); }
        }
      });

      appEl.querySelectorAll('[data-cat-toggle]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.dataset.catToggle;
          if (openCats.has(id)) openCats.delete(id); else openCats.add(id);
          btn.closest('.lm-cat-grp').classList.toggle('open');
          btn.querySelector('.lm-cat-caret').textContent = openCats.has(id) ? '▾' : '▸';
        };
      });

      const sInp = appEl.querySelector('#lmSideSearch');
      sInp?.addEventListener('input', () => {
        sideFilter = sInp.value;
        renderAll();
        const newInp = appEl.querySelector('#lmSideSearch');
        if (newInp) { newInp.focus(); newInp.setSelectionRange(sideFilter.length, sideFilter.length); }
      });
      appEl.querySelector('#lmSideClear')?.addEventListener('click', () => { sideFilter = ''; renderAll(); });
      appEl.querySelector('#lmMobSideBtn')?.addEventListener('click', () => {
        appEl.querySelector('#lmSidebar')?.classList.toggle('mob-open');
      });
      appEl.querySelector('#lmMarkDoneBtn')?.addEventListener('click', () => {
        markDone(curExp.slug);
        renderAll();
      });
    };

    renderAll();
  }

  /* ==================== EMBEDDED LESSON STAGE ==================== */
  function mountEmbedded(container, slug) {
    const Cat = window.LensaCatalog;
    if (!container || !Cat || !window.LensaEngines) return;
    const exp = Cat.BY_SLUG[slug] || Cat.BY_SLUG['neural-net'];
    container.innerHTML = '<div class="lm-embed-shell"></div>';
    mountStagePlayer(container.querySelector('.lm-embed-shell'), exp, { compact: true });
  }

  window.LensaUI = { mountWorkspace, mountEmbedded, cleanup };
})();
