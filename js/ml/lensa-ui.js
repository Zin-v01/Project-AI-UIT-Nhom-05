/* =========================================================================
 * LENSA ML WORKSPACE UI (js/ml/lensa-ui.js)
 * - Giao diện y hệt lensaml.com: Sidebar 17 danh mục (108 bài), vòng tiến độ,
 *   thanh đường đi (Path Pill Stepper), sân khấu 6 bước + nút tròn < / >
 * - Hỗ trợ chế độ Tự động chuyển bước (MẶC ĐỊNH) & Thủ công (NGƯỜI DÙNG TỰ CHỌN)
 * - Gồm đủ 4 phân khu: Explainers (108) · Bites (27) · Games (4) · Concept Map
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
      '#020617': '#ffffff', '#1e1b4b': '#ede9fe', '#3b0764': '#fce7f3',
      '#052e1c': '#dcfce7', '#082f49': '#e0f2fe', '#3730a3': '#4f46e5',
      '#f8fafc': '#0f172a', '#e2e8f0': '#1e293b', '#94a3b8': '#475569',
      '#64748b': '#64748b', '#4ade80': '#15803d', '#fbbf24': '#b45309',
      '#38bdf8': '#0284c7', '#a78bfa': '#6d28d9', '#f472b6': '#be185d'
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
      const cat = window.LensaCatalog.CATEGORIES.find(c => c.id === exp.cat);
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

    const tab = opts.tab || 'explainers'; // 'explainers' | 'bites' | 'games' | 'graph'
    const slug = (opts.slug && Cat.BY_SLUG[opts.slug]) ? opts.slug : 'neural-net';
    const curExp = Cat.BY_SLUG[slug];
    const openCats = new Set([curExp.cat, 'neural-nets', 'optimization', 'attention', 'llm-inference']);
    let sideFilter = '';
    let biteTag = 'all';
    let activeGame = opts.game || 'gradient-golf';
    let graphTrack = 'all';

    const renderAll = () => {
      cleanup();
      const done = getDoneSet();
      const pct = Math.round((done.size / Cat.EXPLAINERS.length) * 100);
      const circ = 2 * Math.PI * 16;
      const dashOff = circ * (1 - pct / 100);

      const topNav = `
        <div class="lm-topbar">
          <div class="lm-brand-pill">
            <span class="lm-brand-dot"></span>
            <strong>${L('Phòng thí nghiệm Trực quan', 'Interactive Visual Studio')}</strong>
            <small>108 ${L('Minh họa', 'Explainers')}</small>
          </div>
          <div class="lm-subtabs" role="tablist">
            <a class="lm-subtab ${tab === 'explainers' ? 'active' : ''}" href="#/explainers/${esc(slug)}">${L('Khám phá (108)', 'Explore (108)')}</a>
            <a class="lm-subtab ${tab === 'bites' ? 'active' : ''}" href="#/explainers?tab=bites">${L('Bites (27)', 'Bites (27)')}</a>
            <a class="lm-subtab ${tab === 'games' ? 'active' : ''}" href="#/explainers?tab=games">${L('Trò chơi (4)', 'Games (4)')}</a>
            <a class="lm-subtab ${tab === 'graph' ? 'active' : ''}" href="#/explainers?tab=graph">${L('Bản đồ khái niệm', 'Concept Map')}</a>
          </div>
          ${tab === 'explainers' ? `<button type="button" class="lm-mob-side-btn" id="lmMobSideBtn">☰ ${L('Danh mục', 'Topics')}</button>` : ''}
        </div>`;

      if (tab === 'bites') {
        const TAGS = [
          { id: 'all', vi: 'Tất cả (27)', en: 'All (27)' },
          { id: 'comparisons', vi: 'So sánh', en: 'Comparisons' },
          { id: 'in-1-picture', vi: 'Trong 1 hình', en: 'In 1 picture' },
          { id: 'applied', vi: 'Ứng dụng', en: 'Applied' },
          { id: 'plain-words', vi: 'Dễ hiểu', en: 'Plain words' }
        ];
        const filtered = biteTag === 'all' ? Cat.BITES : Cat.BITES.filter(b => b.tag === biteTag);
        appEl.innerHTML = `
          <div class="lm-root">
            ${topNav}
            <div class="lm-page-inner">
              <div class="lm-page-head">
                <span class="lm-eyebrow">${L('MINH HỌA NHANH · BITES', 'VISUAL BITES')}</span>
                <h1>${L('27 Minh họa nhanh trong 2 phút', '27 Two-Minute Visual Bites')}</h1>
                <p>${L('Nắm nhanh sự khác biệt cốt lõi giữa các khái niệm AI quan trọng nhất rồi mở bài mô phỏng đầy đủ.', 'Grasp the core intuition behind essential ML concepts in 2 minutes, then jump straight into the 6-step explainer.')}</p>
                <div class="lm-pills" style="justify-content:center;margin-top:14px">
                  ${TAGS.map(t => `<button type="button" class="lm-pill ${biteTag === t.id ? 'is-active' : ''}" data-bt="${t.id}">${L(t.vi, t.en)}</button>`).join('')}
                </div>
              </div>
              <div class="lm-bites-grid">
                ${filtered.map(b => `
                  <a class="lm-bite-card" href="#/explainers/${esc(b.slug)}">
                    <span class="lm-bite-tag">${esc(b.tag)}</span>
                    <h3>${esc(L(b.titleVi, b.titleEn))}</h3>
                    <p>${esc(L(b.subVi, b.subEn))}</p>
                    <span class="lm-bite-go">${L('Mở minh họa 6 bước →', 'Open 6-step explainer →')}</span>
                  </a>`).join('')}
              </div>
            </div>
          </div>`;
        appEl.querySelectorAll('[data-bt]').forEach(btn => btn.onclick = () => { biteTag = btn.dataset.bt; renderAll(); });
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
                <h1>${L('4 Trò chơi Toán học & AI Tương tác', '4 Interactive Math & AI Games')}</h1>
                <p>${L('Học bản chất tối ưu hóa, điều chuẩn, Self-Attention và phục vụ LLM qua trải nghiệm chơi trực tiếp.', 'Learn optimization, regularization, self-attention, and LLM serving by playing.')}</p>
              </div>
              <div class="lm-games-grid">
                ${Cat.GAMES.map(g => `
                  <button type="button" class="lm-game-card ${g.id === activeGame ? 'active' : ''}" data-gid="${g.id}">
                    <span class="lm-bite-tag" style="color:${g.color}">${esc(L(g.badge, g.badgeEn))}</span>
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

      if (tab === 'graph') {
        const tracks = [{ id: 'all', nameVi: 'Tất cả (108)', nameEn: 'All (108)', color: '#818cf8' }, ...Cat.TRACKS];
        const visibleCats = graphTrack === 'all' ? Cat.CATEGORIES : Cat.CATEGORIES.filter(c => c.track === graphTrack);
        appEl.innerHTML = `
          <div class="lm-root">
            ${topNav}
            <div class="lm-page-inner">
              <div class="lm-page-head">
                <span class="lm-eyebrow">${L('BẢN ĐỒ KHÁI NIỆM', 'CONCEPT MAP')}</span>
                <h1>${L('Bản đồ Khái niệm 108 Minh họa', 'Concept Map of All 108 Explainers')}</h1>
                <p>${L('Mỗi nút là một bài minh họa 6 bước có liên kết tiên quyết. Bấm vào bất kỳ chủ đề nào để mở ngay.', 'Every node links directly to its 6-step interactive explainer. Filter by track or click any node to jump in.')}</p>
                <div class="lm-pills" style="justify-content:center;margin-top:14px">
                  ${tracks.map(t => `<button type="button" class="lm-pill ${graphTrack === t.id ? 'is-active' : ''}" data-gt="${t.id}">${L(t.nameVi, t.nameEn)}</button>`).join('')}
                </div>
              </div>
              <div class="lm-graph-grid">
                ${visibleCats.map(c => {
                  const items = Cat.EXPLAINERS.filter(e => e.cat === c.id);
                  return `
                    <div class="lm-graph-cluster" style="border-top:3px solid ${c.color}">
                      <div class="lm-gc-head">
                        <strong style="color:${c.color}">${esc(L(c.nameVi, c.nameEn))}</strong>
                        <span>${items.length}</span>
                      </div>
                      <div class="lm-gc-nodes">
                        ${items.map(e => `
                          <a class="lm-gc-node ${done.has(e.slug) ? 'is-done' : ''}" href="#/explainers/${esc(e.slug)}">
                            ${done.has(e.slug) ? '✓ ' : ''}${esc(L(e.titleVi, e.titleEn))}
                          </a>`).join('')}
                      </div>
                    </div>`;
                }).join('')}
              </div>
            </div>
          </div>`;
        appEl.querySelectorAll('[data-gt]').forEach(btn => btn.onclick = () => { graphTrack = btn.dataset.gt; renderAll(); });
        return;
      }

      // DEFAULT TAB: EXPLAINERS (108 modules with left sidebar + 6-step stage)
      const catObj = Cat.CATEGORIES.find(c => c.id === curExp.cat) || Cat.CATEGORIES[0];
      const siblings = Cat.EXPLAINERS.filter(e => e.cat === curExp.cat);
      const allIdx = Cat.EXPLAINERS.findIndex(e => e.slug === curExp.slug);
      const prevExp = allIdx > 0 ? Cat.EXPLAINERS[allIdx - 1] : null;
      const nextExp = allIdx < Cat.EXPLAINERS.length - 1 ? Cat.EXPLAINERS[allIdx + 1] : null;
      const qLow = sideFilter.trim().toLowerCase();

      const sidebarHtml = Cat.CATEGORIES.map(c => {
        const items = Cat.EXPLAINERS.filter(e => e.cat === c.id && (!qLow || e.titleEn.toLowerCase().includes(qLow) || e.titleVi.toLowerCase().includes(qLow) || e.slug.includes(qLow)));
        if (qLow && !items.length) return '';
        const isOpen = qLow ? true : openCats.has(c.id);
        return `
          <div class="lm-cat-grp ${isOpen ? 'open' : ''}">
            <button type="button" class="lm-cat-btn" data-cat-toggle="${c.id}">
              <span><i class="lm-cat-dot" style="background:${c.color}"></i>${esc(L(c.nameVi, c.nameEn))}</span>
              <span class="lm-cat-caret">${isOpen ? '▾' : '▸'}</span>
            </button>
            <div class="lm-cat-list">
              ${items.map(e => `
                <a class="lm-side-item ${e.slug === curExp.slug ? 'active' : ''}" href="#/explainers/${esc(e.slug)}">
                  <span>${esc(L(e.titleVi, e.titleEn))}</span>
                  ${done.has(e.slug) ? '<span class="lm-done-ic">✓</span>' : ''}
                </a>`).join('')}
            </div>
          </div>`;
      }).join('');

      appEl.innerHTML = `
        <div class="lm-root">
          ${topNav}
          <div class="lm-shell" id="lmShell">
            <aside class="lm-sidebar" id="lmSidebar">
              <div class="lm-prog-box">
                <svg width="40" height="40" viewBox="0 0 40 40">
                  <circle cx="20" cy="20" r="16" fill="none" stroke="#1e293b" stroke-width="3.5"/>
                  <circle cx="20" cy="20" r="16" fill="none" stroke="#4f46e5" stroke-width="3.5" stroke-linecap="round"
                    stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" transform="rotate(-90 20 20)"/>
                </svg>
                <div>
                  <strong>${done.size} / ${Cat.EXPLAINERS.length}</strong>
                  <small>${L('minh họa đã xem', 'explainers complete')}</small>
                </div>
              </div>
              <div class="lm-side-search">
                <input type="search" id="lmSideSearch" value="${esc(sideFilter)}" placeholder="${L('Tìm 108 bài minh họa...', 'Search 108 explainers...')}">
                ${sideFilter ? `<button type="button" id="lmSideClear" title="Clear">✕</button>` : ''}
              </div>
              <div class="lm-side-tree">${sidebarHtml || `<div class="lm-empty">${L('Không tìm thấy chủ đề phù hợp.', 'No matching explainer.')}</div>`}</div>
            </aside>

            <section class="lm-main">
              <div class="lm-meta-strip">
                <div class="lm-crumb">
                  <a href="#/explainers?tab=graph">${L('Minh họa', 'Learn')}</a>
                  <span>›</span>
                  <span>${esc(L(catObj.nameVi, catObj.nameEn))}</span>
                  <span>›</span>
                  <strong>${esc(L(curExp.titleVi, curExp.titleEn))}</strong>
                </div>
                <div class="lm-meta-actions">
                  ${curExp.lessonId ? `<a class="lm-lesson-link" href="#/lesson/${esc(curExp.lessonId)}">📖 ${L('Mở bài giảng chi tiết', 'Open full lesson')}</a>` : ''}
                  <button type="button" class="lm-done-btn ${done.has(curExp.slug) ? 'is-done' : ''}" id="lmMarkDoneBtn">
                    ${done.has(curExp.slug) ? '✓ ' + L('Đã hoàn thành', 'Completed') : L('Đánh dấu đã hiểu', 'Mark complete')}
                  </button>
                </div>
              </div>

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
          if (b) { b.classList.add('is-done'); b.textContent = '✓ ' + L('Đã hoàn thành', 'Completed'); }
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
