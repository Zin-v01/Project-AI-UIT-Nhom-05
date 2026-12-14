/* =========================================================================
 * MINH HỌA TOÁN HỌC TÍNH TỪNG BƯỚC và CODE ĐỒNG BỘ TỪNG BƯỚC
 * - Áp dụng thống nhất cho TẤT CẢ phép toán và thuật toán trong khóa học:
 *   Linear Model/Loss, Gradient Descent, Ma trận, L1 vs L2, Normal Equation,
 *   Logistic/Sigmoid/Chain Rule, SVM, K-Means/PCA, Neural Net XOR, Backprop,
 *   CNN (0–9), Activation/BatchNorm, RNN/LSTM, Attention/Transformer, GAN, Anomaly
 * - Nút "▶ Chạy" tự động chạy từng bước, có thể "⏸ Dừng" hoặc bấm chọn BẤT KỲ bước nào!
 * ========================================================================= */
(function () {
  function renderTex(tex, display = false) {
    if (window.katex) {
      try {
        return window.katex.renderToString(tex, { displayMode: display, throwOnError: false });
      } catch {}
    }
    return `<code>${tex}</code>`;
  }

  /* Cửa sổ code macOS tô vàng ĐÚNG 1 DÒNG kiểu lia_code.mp4 (khi activeLine <= 0: trạng thái ban đầu chưa chạy) */
  function renderMacCode(filename, lines, activeLines = -1, bannerText = '') {
    const activeLine = Array.isArray(activeLines) ? (activeLines.length ? activeLines[0] : -1) : (typeof activeLines === 'number' ? activeLines : -1);
    const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const codeHtml = lines.map((ln, idx) => {
      const lineNo = idx + 1;
      const isAct = lineNo === activeLine;
      const hi = window.Syntax ? window.Syntax.highlight(ln, 'python') : esc(ln);
      return `<div class="mac-line${isAct ? ' active' : ''}">
        <span class="mac-ln">${isAct ? `<span class="mac-arrow">▸</span>${lineNo}` : lineNo}</span>
        <span class="mac-lc">${hi || ' '}</span>
      </div>`;
    }).join('');
    return `
      <div class="mac-wrap">
        ${bannerText ? `<div class="mac-step-pill">${bannerText}</div>` : ''}
        <div class="mac-win">
          <div class="mac-bar">
            <span class="mac-dots"><i class="d-red"></i><i class="d-yel"></i><i class="d-grn"></i></span>
            <span class="mac-title">${esc(filename)}</span>
          </div>
          <div class="mac-body">${codeHtml}</div>
        </div>
      </div>`;
  }

  const VIZ_ANIM_KIND = {
    'linear-model-loss': 'linear',
    'gradient-descent': 'gd',
    'matrix-ops': 'matrix',
    'loss-l1-l2': 'linear',
    'normal-eq': 'matrix',
    'backprop-worked': 'nn',
    'nn-xor': 'nn',
    'activation-lab': 'logistic',
    'svm-worked': 'svm',
    'kmeans-pca': 'kmeans',
    'rnn-lstm': 'rnn',
    'attention-worked': 'attention',
    'gan-worked': 'gan',
    'recsys-anomaly': 'anomaly'
  };

  /* Thanh điều khiển chuẩn phong cách trực quan hiện đại: Chấm tiến độ + Tự động / Thủ công + Code & Tính tay */
  function renderStepControls(stepLabels, activeIdx, isPlaying, isLoop = false, speed = 1) {
    const curStep = activeIdx < 0 ? 0 : activeIdx + 1;
    const total = Math.max(1, stepLabels.length);
    return `
      <div class="viz-player-wrap viz-studio-bar" data-va-bar>
        <div class="viz-studio-top">
          <div class="lm-mode-switch" role="group">
            <button type="button" class="lm-mode-btn ${isPlaying ? 'active' : ''}" data-va-auto>⚡ Tự động</button>
            <button type="button" class="lm-mode-btn ${!isPlaying ? 'active' : ''}" data-va-manual>✋ Thủ công</button>
          </div>
          <div class="viz-studio-nav">
            <button type="button" class="viz-cir-btn" data-va-prev title="Bước trước" aria-label="Bước trước">‹</button>
            <span class="lm-step-badge viz-step-cnt">Bước ${curStep} / ${total}</span>
            <button type="button" class="viz-cir-btn is-pri" data-va-next title="Bước tiếp theo" aria-label="Bước tiếp theo">›</button>
            <button type="button" class="lm-mini-ctl" data-va-speed title="Đổi tốc độ">${speed}×</button>
            <button type="button" class="lm-mini-ctl ${isLoop ? 'is-on' : ''}" data-va-loop title="Lặp lại">↻</button>
          </div>
        </div>
        <div class="lm-dots viz-studio-dots">
          ${stepLabels.map((lbl, idx) =>
            `<button type="button" class="lm-dot ${idx === activeIdx ? 'active' : ''} ${idx < activeIdx ? 'visited' : ''}" data-pick-step="${idx}" title="${lbl}"></button>`
          ).join('')}
        </div>
        <div class="viz-step-pills">
          ${stepLabels.map((lbl, idx) =>
            `<button type="button" class="viz-sp ${idx === activeIdx ? 'active' : ''}" data-pick-step="${idx}">${lbl}</button>`
          ).join('')}
        </div>
      </div>`;
  }

  function bindStepPlayer(el, totalSteps, getState, setState, onRender, intervalMs = 1700, animCustom = null) {
    const SPEEDS = [0.7, 1, 1.5, 2];
    const stop = () => {
      const st = getState();
      if (st.timer) { clearInterval(st.timer); st.timer = null; }
      st.playing = false;
    };
    const start = () => {
      const st = getState();
      stop();
      if (st.step < 0 || st.step >= totalSteps - 1) setState(0);
      st.playing = true;
      const delay = Math.round(intervalMs / (st.speed || 1));
      st.timer = setInterval(() => {
        if (!document.body.contains(el)) { stop(); return; }
        const cur = getState();
        if (cur.step >= totalSteps - 1) {
          if (cur.loop) {
            setState(0);
            onRender();
          } else {
            stop();
            onRender();
          }
        } else {
          setState(cur.step + 1);
          onRender();
        }
      }, delay);
      onRender();
    };

    // Chèn sân khấu hoạt ảnh + Code cân đối, không bị khuất
    const vizId = el.dataset.viz;
    const animKind = VIZ_ANIM_KIND[vizId];
    const macWrap = el.querySelector('.mac-wrap');
    if (window.MLAnimator && animKind && macWrap && !el.querySelector('.viz-split')) {
      const st = getState();
      const bannerTxt = st.step < 0 ? '' : (macWrap.querySelector('.mac-step-pill')?.textContent || '');
      const custom = Object.assign({}, animCustom || {});
      if (vizId === 'gradient-descent' && custom.x === undefined) {
        let x = st.x0 ?? 10;
        const lr = st.lr ?? 0.1;
        if (st.step >= 0) { for (let k = 0; k <= st.step; k++) x = x - lr * 2 * x; }
        custom.x = Number(x.toFixed(2));
        custom.grad = Number((2 * x).toFixed(2));
        custom.lr = lr;
      }
      if (vizId === 'linear-model-loss' && custom.w0 === undefined) {
        custom.w0 = st.w0 ?? 0; custom.w1 = st.w1 ?? 12;
      }
      if (vizId === 'recsys-anomaly' && custom.z === undefined) {
        custom.x = st.x ?? 14.5; custom.mu = st.mu ?? 10; custom.sd = st.sd ?? 1.5;
        custom.z = (custom.x - custom.mu) / Math.max(0.1, custom.sd);
      }
      if (vizId === 'gan-worked' && custom.dr === undefined) {
        custom.dr = (st.dr ?? 0.9).toFixed(2); custom.df = (st.df ?? 0.2).toFixed(2);
      }
      const split = document.createElement('div');
      split.className = 'viz-split viz-studio-split';
      const slot = document.createElement('div');
      slot.className = 'viz-anim-slot';
      slot.innerHTML = window.MLAnimator.renderStage(animKind, {
        step: st.step,
        total: totalSteps,
        desc: bannerTxt,
        custom
      });
      macWrap.parentNode.insertBefore(split, macWrap);
      split.appendChild(slot);
      split.appendChild(macWrap);
    }

    // Lia thanh sáng vàng mượt mà ĐÚNG 1 DÒNG CODE (khi step < 0 thì tắt thanh sáng)
    const macBody = el.querySelector('.mac-body');
    if (window.MLAnimator && macBody) {
      const lines = [...macBody.querySelectorAll('.mac-line')];
      const actIdx = lines.findIndex(l => l.classList.contains('active'));
      if (typeof el._prevMacGlideTop === 'number') macBody._prevGlideTop = el._prevMacGlideTop;
      window.MLAnimator.moveGlideBar(macBody, actIdx, true);
      el._prevMacGlideTop = macBody._prevGlideTop;
    }

    // Gắn sự kiện thanh điều khiển phong cách trực quan
    const vaBar = el.querySelector('[data-va-bar]');
    if (vaBar) {
      vaBar.querySelector('[data-va-auto]')?.addEventListener('click', () => {
        const st = getState();
        if (!st.playing) { st.loop = true; start(); }
      });
      vaBar.querySelector('[data-va-manual]')?.addEventListener('click', () => {
        stop();
        const st = getState();
        if (st.step < 0) setState(0);
        onRender();
      });
      vaBar.querySelector('[data-va-prev]')?.addEventListener('click', () => {
        stop();
        const st = getState();
        setState(st.step <= 0 ? totalSteps - 1 : st.step - 1);
        onRender();
      });
      vaBar.querySelector('[data-va-next]')?.addEventListener('click', () => {
        stop();
        const st = getState();
        setState(st.step < 0 ? 0 : (st.step + 1) % totalSteps);
        onRender();
      });
      vaBar.querySelector('[data-va-loop]')?.addEventListener('click', () => {
        const st = getState();
        st.loop = !st.loop;
        onRender();
      });
      vaBar.querySelector('[data-va-speed]')?.addEventListener('click', () => {
        const st = getState();
        const curIdx = SPEEDS.indexOf(st.speed || 1);
        st.speed = SPEEDS[(curIdx + 1) % SPEEDS.length];
        if (st.playing) start(); else onRender();
      });
    }

    el.querySelectorAll('[data-pick-step]').forEach(btn => {
      btn.addEventListener('click', () => {
        stop();
        setState(Number(btn.dataset.pickStep));
        onRender();
      });
    });
  }

  /* =====================================================================
   * 1. LINEAR REGRESSION: MODEL và LOSS FUNCTION MSE (MỤC 3.2)
   * ===================================================================== */
  function mountLinearModelLoss(el) {
    const CODE = [
      'def linear_loss(x, y, w0, w1):',
      '    y_hat = w0 + w1 * x                     # 1. Dự đoán ŷ = w₀ + w₁·x',
      '    err   = y_hat - y                       # 2. Sai số từng căn nhà',
      '    loss  = 0.5 * np.mean(err ** 2)         # 3. Tính MSE Loss J(w₀, w₁)',
      '    return y_hat, loss'
    ];
    const pts = [{ x: 30, y: 450 }, { x: 40, y: 600 }, { x: 50, y: 760 }];
    const state = { step: -1, playing: false, timer: null, w0: 0, w1: 12 };
    const stepLabels = ['Bước 1: Dự đoán ŷ', 'Bước 2: Sai số eᵢ', 'Bước 3: Tính Loss J'];

    const render = () => {
      const { w0, w1, step, playing } = state;
      const preds = pts.map(p => w0 + w1 * p.x);
      const errs = pts.map((p, i) => preds[i] - p.y);
      const sqs = errs.map(e => e * e);
      const loss = sqs.reduce((a, b) => a + b, 0) / (2 * pts.length);
      const lMap = [[2], [3], [4]];
      const bMap = [
        `Bước 1 · Dự đoán ŷ = [${preds.join(', ')}]`,
        `Bước 2 · Sai số e = [${errs.join(', ')}]`,
        `Bước 3 · Hàm mất mát J(w₀=${w0}, w₁=${w1}) = ${loss.toFixed(2)}`
      ];
      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head">
            <div><span class="viz-badge">Minh họa</span><h4>Linear Regression · Tính Model và Hàm mất mát MSE</h4></div>
          </div>
          <div class="viz-inputs-grid">
            <label>w₀ (bias) <input type="number" step="5" data-k="w0" value="${w0}"></label>
            <label>w₁ (độ dốc) <input type="number" step="1" data-k="w1" value="${w1}"></label>
          </div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('linear_loss.py', CODE, step < 0 ? -1 : lMap[step], step < 0 ? 'Sẵn sàng · Bấm ▶ để chạy từng dòng code' : bMap[step])}
          <div class="viz-worked-body">
            <div class="viz-step-row ${step === 0 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">1. Tính ŷᵢ</span>
              <div class="viz-step-math">${renderTex(`\\hat{y}_1 = ${w0} + ${w1}(30) = ${preds[0]}, \\quad \\hat{y}_2 = ${w0} + ${w1}(40) = ${preds[1]}, \\quad \\hat{y}_3 = ${w0} + ${w1}(50) = ${preds[2]}`, true)}</div>
            </div>
            <div class="viz-step-row ${step === 1 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">2. Tính sai số</span>
              <div class="viz-step-math">${renderTex(`e_1 = ${preds[0]} - 450 = ${errs[0]},\\; e_2 = ${preds[1]} - 600 = ${errs[1]},\\; e_3 = ${preds[2]} - 760 = ${errs[2]}`, true)}</div>
            </div>
            <div class="viz-step-row ${step === 2 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">3. Tính Loss J</span>
              <div class="viz-step-math">${renderTex(`\\begin{aligned} J &= \\frac{1}{2\\cdot 3}\\big[(${errs[0]})^2 + (${errs[1]})^2 + (${errs[2]})^2\\big] \\\\ &= \\frac{${sqs[0]} + ${sqs[1]} + ${sqs[2]}}{6} = \\mathbf{${loss.toFixed(2)}} \\end{aligned}`, true)}</div>
            </div>
          </div>
        </div>`;
      el.querySelectorAll('[data-k]').forEach(inp => inp.addEventListener('change', () => {
        state[inp.dataset.k] = parseFloat(inp.value) || 0;
        render();
      }));
      bindStepPlayer(el, 3, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  /* =====================================================================
   * 2. GRADIENT DESCENT TRÊN f(x) = x² (MỤC 3.3)
   * ===================================================================== */
  function mountGradientDescent(el) {
    const CODE = [
      'x = 10.0; lr = 0.1',
      'for step in range(1, 6):',
      '    grad = 2 * x                 # 1. Tính đạo hàm f\'(x) = 2x',
      '    x    = x - lr * grad         # 2. Cập nhật x ← x - η·f\'(x)',
      '    fx   = x ** 2                # 3. Tính giá trị mới f(x) = x²'
    ];
    const state = { step: -1, playing: false, timer: null, x0: 10, lr: 0.1 };
    const stepLabels = ['Lần 1', 'Lần 2', 'Lần 3', 'Lần 4', 'Lần 5'];

    const render = () => {
      const { x0, lr, step, playing } = state;
      const trace = [];
      let cur = x0;
      for (let i = 1; i <= 5; i++) {
        const g = 2 * cur;
        const nxt = cur - lr * g;
        trace.push({ i, prev: cur, grad: g, x: nxt, fx: nxt * nxt });
        cur = nxt;
      }
      const c = trace[Math.max(0, step)];
      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head">
            <div><span class="viz-badge">Minh họa</span><h4>Gradient Descent · Tính cực tiểu hóa hàm ${renderTex('f(x) = x^2')}</h4></div>
          </div>
          <div class="viz-inputs-grid">
            <label>Khởi tạo x₀ <input type="number" step="1" data-k="x0" value="${x0}"></label>
            <label>Learning rate η <input type="number" step="0.05" min="0.01" max="1.2" data-k="lr" value="${lr}"></label>
          </div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('gradient_descent.py', CODE, step < 0 ? -1 : 4, step < 0 ? 'Sẵn sàng · Bấm ▶ để chạy từng dòng code' : `Lần ${c.i} · x = ${c.prev.toFixed(2)} → x_new = ${c.x.toFixed(2)} · f(x) = ${c.fx.toFixed(2)}`)}
          <div class="viz-worked-body">
            <div class="viz-step-row is-hi">
              <span class="viz-step-lbl">Tính Lần ${c.i}</span>
              <div class="viz-step-math">
                ${renderTex(`f'(${c.prev.toFixed(2)}) = 2\\cdot(${c.prev.toFixed(2)}) = ${c.grad.toFixed(2)}`, true)}
                ${renderTex(`x_{${c.i}} = ${c.prev.toFixed(2)} - ${lr}\\cdot(${c.grad.toFixed(2)}) = \\mathbf{${c.x.toFixed(2)}} \\implies f(x_{${c.i}}) = (${c.x.toFixed(2)})^2 = \\mathbf{${c.fx.toFixed(2)}}`, true)}
              </div>
            </div>
            <div class="ml-table-wrap">
              <table class="ml-table">
                <thead><tr><th>Lần</th><th>x trước</th><th>Đạo hàm f'(x)</th><th>x mới</th><th>f(x) = x²</th></tr></thead>
                <tbody>
                  ${trace.map((r, idx) => `<tr style="${idx === step ? 'background:#fffbeb;font-weight:700' : ''}"><td>${r.i}</td><td>${r.prev.toFixed(2)}</td><td>${r.grad.toFixed(2)}</td><td>${r.x.toFixed(2)}</td><td>${r.fx.toFixed(2)}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>`;
      el.querySelectorAll('[data-k]').forEach(inp => inp.addEventListener('change', () => {
        state[inp.dataset.k] = parseFloat(inp.value) || 0;
        render();
      }));
      bindStepPlayer(el, 5, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  /* =====================================================================
   * 3. PHÉP NHÂN MA TRẬN và ELEMENT-WISE (MỤC 3.4)
   * ===================================================================== */
  function mountMatrixOps(el) {
    const CODE = [
      'A = np.array([[1, 2], [3, 4]])',
      'B = np.array([[5, 6], [7, 8]])',
      'C_dot = np.dot(A, B)        # 1. Nhân ma trận (hàng A · cột B)',
      'C_ew  = A * B               # 2. Nhân element-wise (từng vị trí)'
    ];
    const A = [[1, 2], [3, 4]], B = [[5, 6], [7, 8]];
    const state = { step: -1, playing: false, timer: null };
    const stepLabels = ['Bước 1: Nhân ma trận (np.dot)', 'Bước 2: Nhân Element-wise (A * B)'];

    const render = () => {
      const { step, playing } = state;
      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head">
            <div><span class="viz-badge">Minh họa</span><h4>Phép nhân Ma trận vs Nhân từng phần tử (Element-wise)</h4></div>
          </div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('matrix_ops.py', CODE, step < 0 ? -1 : (step === 0 ? 3 : 4), step === 0 ? 'Bước 1 · np.dot(A, B) = [[19, 22], [43, 50]]' : 'Bước 2 · A * B = [[5, 12], [21, 32]]')}
          <div class="viz-worked-body">
            <div class="viz-step-row ${step === 0 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">1. Nhân ma trận</span>
              <div class="viz-step-math">
                ${renderTex(`\\begin{pmatrix}1 & 2\\\\3 & 4\\end{pmatrix}\\begin{pmatrix}5 & 6\\\\7 & 8\\end{pmatrix} = \\begin{pmatrix}1\\cdot 5 + 2\\cdot 7 & 1\\cdot 6 + 2\\cdot 8 \\\\ 3\\cdot 5 + 4\\cdot 7 & 3\\cdot 6 + 4\\cdot 8\\end{pmatrix} = \\begin{pmatrix}\\mathbf{19} & \\mathbf{22} \\\\ \\mathbf{43} & \\mathbf{50}\\end{pmatrix}`, true)}
              </div>
            </div>
            <div class="viz-step-row ${step === 1 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">2. Element-wise (⊗)</span>
              <div class="viz-step-math">
                ${renderTex(`\\begin{pmatrix}1 & 2\\\\3 & 4\\end{pmatrix} \\odot \\begin{pmatrix}5 & 6\\\\7 & 8\\end{pmatrix} = \\begin{pmatrix}1\\cdot 5 & 2\\cdot 6 \\\\ 3\\cdot 7 & 4\\cdot 8\\end{pmatrix} = \\begin{pmatrix}\\mathbf{5} & \\mathbf{12} \\\\ \\mathbf{21} & \\mathbf{32}\\end{pmatrix}`, true)}
              </div>
            </div>
          </div>
        </div>`;
      bindStepPlayer(el, 2, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  /* =====================================================================
   * 4. SO SÁNH L1 (MAE) vs L2 (MSE) VỚI OUTLIER (MỤC 3.5)
   * ===================================================================== */
  function mountLossL1L2(el) {
    const CODE = [
      'data = np.array([1, 2, 4, outlier])',
      'x_l1 = np.median(data)                     # 1. Cực tiểu L1 (Trung vị)',
      'l1_val = np.sum(np.abs(data - x_l1))       #    Tổng trị tuyệt đối MAE',
      'x_l2 = np.mean(data)                       # 2. Cực tiểu L2 (Trung bình)',
      'l2_val = np.sum((data - x_l2) ** 2)        #    Tổng bình phương MSE'
    ];
    const state = { step: -1, playing: false, timer: null, outVal: 33 };
    const stepLabels = ['Bước 1: Tính L1 (MAE)', 'Bước 2: Tính L2 (MSE)'];

    const render = () => {
      const { outVal, step, playing } = state;
      const arr = [1, 2, 4, outVal].sort((a, b) => a - b);
      const xL1 = (arr[1] + arr[2]) / 2;
      const l1 = arr.reduce((s, v) => s + Math.abs(v - xL1), 0);
      const xL2 = arr.reduce((a, b) => a + b, 0) / 4;
      const l2 = arr.reduce((s, v) => s + (v - xL2) ** 2, 0);
      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head">
            <div><span class="viz-badge">Minh họa</span><h4>So sánh L1 Loss (MAE) và L2 Loss (MSE) khi có Outlier</h4></div>
          </div>
          <div class="viz-inputs-grid">
            <label>Giá trị điểm Outlier <input type="number" step="5" data-k="outVal" value="${outVal}"></label>
          </div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('loss_l1_l2.py', CODE, step < 0 ? -1 : (step === 0 ? 3 : 5), step === 0 ? `L1 đạt min tại Trung vị x = ${xL1} (L1 = ${l1.toFixed(1)})` : `L2 đạt min tại Trung bình x = ${xL2.toFixed(2)} (L2 = ${l2.toFixed(1)})`)}
          <div class="viz-worked-body">
            <div class="viz-step-row ${step === 0 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">1. Tính L1 (MAE)</span>
              <div class="viz-step-math">
                ${renderTex(`x_{L_1}^* = \\text{median}(${arr.join(', ')}) = \\mathbf{${xL1}}, \\qquad L_1 = ${arr.map(v => `|${xL1} - ${v}|`).join(' + ')} = \\mathbf{${l1.toFixed(1)}}`, true)}
              </div>
            </div>
            <div class="viz-step-row ${step === 1 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">2. Tính L2 (MSE)</span>
              <div class="viz-step-math">
                ${renderTex(`x_{L_2}^* = \\frac{${arr.join(' + ')}}{4} = \\mathbf{${xL2.toFixed(2)}}, \\qquad L_2 = \\sum (x_{L_2}^* - x_i)^2 = \\mathbf{${l2.toFixed(1)}}`, true)}
              </div>
            </div>
          </div>
        </div>`;
      el.querySelector('[data-k="outVal"]').addEventListener('change', e => { state.outVal = parseFloat(e.target.value) || 33; render(); });
      bindStepPlayer(el, 2, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  /* =====================================================================
   * 5. NORMAL EQUATION – GIẢI BẰNG ĐẠI SỐ TUYẾN TÍNH (MỤC 3.6)
   * ===================================================================== */
  function mountNormalEq(el) {
    const CODE = [
      'X = np.array([[1, 1], [1, 2], [1, 3]])    # Thêm cột bias 1',
      'y = np.array([[3], [5], [7]])             # Nhãn thật (y = 1 + 2x)',
      'XtX = X.T @ X                             # 1. Tính XᵀX (2x2)',
      'Xty = X.T @ y                             # 2. Tính Xᵀy (2x1)',
      'w   = np.linalg.inv(XtX) @ Xty            # 3. Nghiệm w = (XᵀX)⁻¹ Xᵀy'
    ];
    const state = { step: -1, playing: false, timer: null };
    const stepLabels = ['Bước 1: Tính XᵀX', 'Bước 2: Tính Xᵀy', 'Bước 3: Nghiệm w'];

    const render = () => {
      const { step, playing } = state;
      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head">
            <div><span class="viz-badge">Minh họa</span><h4>Giải Linear Regression bằng Đại số tuyến tính (Normal Equation)</h4></div>
          </div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('normal_equation.py', CODE, step < 0 ? -1 : step + 3, step < 0 ? 'Sẵn sàng · Bấm ▶ để chạy từng dòng code' : (step === 0 ? 'Bước 1 · XᵀX = [[3, 6], [6, 14]]' : (step === 1 ? 'Bước 2 · Xᵀy = [[15], [34]]' : 'Bước 3 · Nghiệm chính xác w₀ = 1, w₁ = 2 (y = 1 + 2x)')))}
          <div class="viz-worked-body">
            <div class="viz-step-row ${step === 0 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">1. Tính XᵀX</span>
              <div class="viz-step-math">${renderTex(`\\mathbf{X}^T\\mathbf{X} = \\begin{pmatrix}1 & 1 & 1\\\\1 & 2 & 3\\end{pmatrix}\\begin{pmatrix}1 & 1\\\\1 & 2\\\\1 & 3\\end{pmatrix} = \\begin{pmatrix}3 & 6\\\\6 & 14\\end{pmatrix}`, true)}</div>
            </div>
            <div class="viz-step-row ${step === 1 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">2. Tính Xᵀy</span>
              <div class="viz-step-math">${renderTex(`\\mathbf{X}^T\\mathbf{y} = \\begin{pmatrix}1 & 1 & 1\\\\1 & 2 & 3\\end{pmatrix}\\begin{pmatrix}3\\\\5\\\\7\\end{pmatrix} = \\begin{pmatrix}15\\\\34\\end{pmatrix}`, true)}</div>
            </div>
            <div class="viz-step-row ${step === 2 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">3. Nghịch đảo &amp; Tìm w</span>
              <div class="viz-step-math">${renderTex(`\\mathbf{w} = \\frac{1}{3\\cdot 14 - 6^2}\\begin{pmatrix}14 & -6\\\\-6 & 3\\end{pmatrix}\\begin{pmatrix}15\\\\34\\end{pmatrix} = \\frac{1}{6}\\begin{pmatrix}6\\\\12\\end{pmatrix} = \\begin{pmatrix}\\mathbf{1}\\\\\\mathbf{2}\\end{pmatrix}`, true)}</div>
            </div>
          </div>
        </div>`;
      bindStepPlayer(el, 3, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  /* =====================================================================
   * 6. LOGISTIC REGRESSION + SIGMOID + CHAIN RULE (MỤC 4.5)
   * ===================================================================== */
  function mountSigmoidWorked(el) {
    const CODE = [
      'def logistic_step(x, y, w, b, lr):',
      '    z = np.dot(w, x) + b                 # 1. Tổng tuyến tính',
      '    y_hat = 1 / (1 + np.exp(-z))         #    Hàm Sigmoid σ(z)',
      '    loss = -(y*np.log(y_hat) + (1-y)*np.log(1-y_hat))',
      '    delta = y_hat - y                    # 3. Chain Rule: ∂L/∂z',
      '    dw, db = delta * x, delta            #    Gradient theo w, b',
      '    w_new, b_new = w - lr*dw, b - lr*db  # 4. Cập nhật tham số',
      '    return w_new, b_new, loss            # 5. Kiểm tra Loss mới'
    ];
    const defaults = { x1: 2.0, x2: -1.0, y: 1, w1: 0.5, w2: -0.3, b: 0.1, lr: 0.1 };
    const state = { ...defaults, step: -1, playing: false, timer: null };
    const stepLabels = ['Bước 1: Forward', 'Bước 2: Loss', 'Bước 3: Gradient', 'Bước 4: Cập nhật', 'Bước 5: Loss mới'];

    const drawSvg = (z, yhat, zNew, yhatNew) => {
      const W = 240, H = 140, pL = 30, pR = 14, pT = 14, pB = 24;
      const pw = W - pL - pR, ph = H - pT - pB;
      const tx = v => pL + ((Math.max(-5, Math.min(5, v)) + 5) / 10) * pw;
      const ty = v => pT + (1 - v) * ph;
      let path = '';
      for (let i = 0; i <= 80; i++) {
        const xv = -5 + (10 * i) / 80;
        const yv = 1 / (1 + Math.exp(-xv));
        path += (i === 0 ? 'M' : 'L') + tx(xv).toFixed(1) + ',' + ty(yv).toFixed(1);
      }
      return `
        <svg viewBox="0 0 ${W} ${H}" class="viz-svg">
          <line x1="${pL}" y1="${ty(0)}" x2="${W - pR}" y2="${ty(0)}" stroke="#334155" stroke-width="1.2"/>
          <line x1="${tx(0)}" y1="${pT - 4}" x2="${tx(0)}" y2="${ty(0)}" stroke="#334155" stroke-width="1.2"/>
          <line x1="${pL}" y1="${ty(0.5)}" x2="${tx(0)}" y2="${ty(0.5)}" stroke="#94a3b8" stroke-dasharray="3,3"/>
          <path d="${path}" fill="none" stroke="#ea580c" stroke-width="2.4"/>
          <circle cx="${tx(0)}" cy="${ty(0.5)}" r="3" fill="#0f172a"/>
          <circle cx="${tx(z)}" cy="${ty(yhat)}" r="4.5" fill="#0284c7" stroke="#fff" stroke-width="1.5"/>
          <circle cx="${tx(zNew)}" cy="${ty(yhatNew)}" r="4.5" fill="#059669" stroke="#fff" stroke-width="1.5"/>
          <text x="${tx(0) - 6}" y="${pT - 2}" font-size="10" font-style="italic" fill="#0f172a">σ(z)</text>
          <text x="${W - pR + 3}" y="${ty(0) + 3}" font-size="10" font-style="italic" fill="#0f172a">z</text>
          <text x="${pL - 4}" y="${ty(1) + 3}" font-size="9" text-anchor="end" fill="#475569">1.0</text>
          <text x="${pL - 4}" y="${ty(0.5) + 3}" font-size="9" text-anchor="end" fill="#475569">0.5</text>
          <text x="${pL - 4}" y="${ty(0) + 3}" font-size="9" text-anchor="end" fill="#475569">0.0</text>
          <rect x="${pL + 2}" y="${pT + 1}" width="88" height="25" rx="4" fill="rgba(255,255,255,0.9)" stroke="#e2e8f0" stroke-width="0.7"/>
          <text x="${pL + 6}" y="${pT + 11}" font-size="8.5" fill="#0284c7">● Trước (z=${z.toFixed(2)})</text>
          <text x="${pL + 6}" y="${pT + 22}" font-size="8.5" fill="#059669">● Sau (z'=${zNew.toFixed(2)})</text>
        </svg>`;
    };

    const render = () => {
      const { x1, x2, y, w1, w2, b, lr, step, playing } = state;
      const sig = v => 1 / (1 + Math.exp(-v));
      const f = (v, d = 4) => Number(v.toFixed(d)).toString();
      const z = w1 * x1 + w2 * x2 + b;
      const yhat = sig(z);
      const loss = -(y * Math.log(Math.max(1e-12, yhat)) + (1 - y) * Math.log(Math.max(1e-12, 1 - yhat)));
      const delta = yhat - y;
      const gw1 = delta * x1, gw2 = delta * x2, gb = delta;
      const w1n = w1 - lr * gw1, w2n = w2 - lr * gw2, bn = b - lr * gb;
      const zNew = w1n * x1 + w2n * x2 + bn;
      const yhatNew = sig(zNew);
      const lossNew = -(y * Math.log(Math.max(1e-12, yhatNew)) + (1 - y) * Math.log(Math.max(1e-12, 1 - yhatNew)));
      const pctDrop = loss > 1e-9 ? ((loss - lossNew) / loss) * 100 : 0;

      const lMap = [[2], [4], [6], [7], [8]];
      const bMap = [
        `Bước 1 · Forward pass: z = ${f(z, 4)} → ŷ = σ(${f(z, 2)}) = ${f(yhat, 4)}`,
        `Bước 2 · Binary Cross-Entropy Loss: L = ${f(loss, 4)}`,
        `Bước 3 · Gradients (Chain Rule): δ = ${f(delta, 4)}, ∇w = (${f(gw1, 4)}, ${f(gw2, 4)})`,
        `Bước 4 · Cập nhật: w_new = (${f(w1n, 4)}, ${f(w2n, 4)}), b_new = ${f(bn, 4)}`,
        `Bước 5 · Loss giảm từ ${f(loss, 4)} → ${f(lossNew, 4)} (${Math.abs(pctDrop).toFixed(1)}%)`
      ];

      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head">
            <div>
              <span class="viz-badge">Minh họa</span>
              <h4>Logistic Regression · Hàm Sigmoid và Tính 1 bước Gradient Descent</h4>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-reset>↺ Giá trị mẫu</button>
          </div>
          <div class="viz-sig-formulas" style="margin-bottom:10px">
            <div>${renderTex('\\sigma(z) = \\frac{1}{1 + e^{-z}}, \\quad L = -\\big[y\\ln\\hat{y} + (1-y)\\ln(1-\\hat{y})\\big]', true)}</div>
            <div>${renderTex('\\nabla_{\\mathbf{w}} L = (\\hat{y} - y)\\mathbf{x}, \\qquad \\frac{\\partial L}{\\partial b} = \\hat{y} - y', true)}</div>
          </div>
          <div class="viz-inputs-grid">
            <label>x₁ <input type="number" step="0.1" data-k="x1" value="${x1}"></label>
            <label>x₂ <input type="number" step="0.1" data-k="x2" value="${x2}"></label>
            <label>Nhãn y <select data-k="y"><option value="1" ${y===1?'selected':''}>1</option><option value="0" ${y===0?'selected':''}>0</option></select></label>
            <label>w₁ <input type="number" step="0.1" data-k="w1" value="${w1}"></label>
            <label>w₂ <input type="number" step="0.1" data-k="w2" value="${w2}"></label>
            <label>Bias b <input type="number" step="0.1" data-k="b" value="${b}"></label>
            <label>Learning rate η <input type="number" step="0.05" min="0.01" max="2" data-k="lr" value="${lr}"></label>
          </div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          <div class="viz-split"><div class="anim-stage viz-sig-plot">${drawSvg(z, yhat, zNew, yhatNew)}</div>${renderMacCode('logistic_gd.py', CODE, step < 0 ? -1 : lMap[step], step < 0 ? 'Sẵn sàng · Bấm ▶ để chạy từng dòng code' : bMap[step])}</div>
          <div class="viz-worked-body">
            <div class="viz-step-row ${step === 0 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">1. Tính Forward</span>
              <div class="viz-step-math">
                ${renderTex(`z = (${f(w1,2)})(${f(x1,2)}) + (${f(w2,2)})(${f(x2,2)}) + ${f(b,2)} = ${f(z,4)}, \\quad \\hat{y} = \\frac{1}{1 + e^{-(${f(z,4)})}} = \\mathbf{${f(yhat,4)}}`, true)}
              </div>
            </div>
            <div class="viz-step-row ${step === 1 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">2. Tính Loss</span>
              <div class="viz-step-math">${renderTex(`L = -\\big[${y}\\ln(${f(yhat,4)}) + ${1 - y}\\ln(${f(1 - yhat,4)})\\big] = \\mathbf{${f(loss,4)}}`, true)}</div>
            </div>
            <div class="viz-step-row ${step === 2 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">3. Tính Gradient</span>
              <div class="viz-step-math">${renderTex(`\\delta = ${f(yhat,4)} - ${y} = ${f(delta,4)}, \\quad \\nabla_{\\mathbf{w}} L = \\begin{pmatrix}${f(gw1,4)}\\\\${f(gw2,4)}\\end{pmatrix}, \\quad \\frac{\\partial L}{\\partial b} = ${f(gb,4)}`, true)}</div>
            </div>
            <div class="viz-step-row ${step === 3 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">4. Cập nhật tham số</span>
              <div class="viz-step-math">${renderTex(`\\mathbf{w}_{\\text{new}} = \\begin{pmatrix}${f(w1n,4)}\\\\${f(w2n,4)}\\end{pmatrix}, \\qquad b_{\\text{new}} = ${f(bn,4)}`, true)}</div>
            </div>
            <div class="viz-step-row ${step === 4 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">5. Kiểm tra Loss mới</span>
              <div class="viz-step-math">
                ${renderTex(`z_{\\text{new}} = ${f(zNew,4)}, \\quad \\hat{y}_{\\text{new}} = ${f(yhatNew,4)}, \\quad L_{\\text{new}} = \\mathbf{${f(lossNew,4)}}`, true)}
                <div class="viz-summary-pill">⇒ ${renderTex(`L: ${f(loss,4)} \\to ${f(lossNew,4)}`)} <strong style="color:${pctDrop >= 0 ? '#059669' : '#dc2626'}">(${pctDrop >= 0 ? 'giảm' : 'tăng'} ${Math.abs(pctDrop).toFixed(1)}%)</strong></div>
              </div>
            </div>
          </div>
        </div>`;

      el.querySelectorAll('[data-k]').forEach(inp => inp.addEventListener('change', () => {
        state[inp.dataset.k] = parseFloat(inp.value) || 0;
        render();
      }));
      el.querySelector('[data-reset]').addEventListener('click', () => {
        if (state.timer) { clearInterval(state.timer); state.timer = null; }
        Object.assign(state, defaults, { step: -1, playing: false });
        render();
      });
      bindStepPlayer(el, 5, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  /* =====================================================================
   * 7. BACKPROPAGATION TÍNH TỪNG LỚP (MỤC 6.1) — 6 BƯỚC ĐÚNG 1 DÒNG/BƯỚC
   * ===================================================================== */
  function mountBackpropWorked(el) {
    const CODE = [
      'def backprop_step(x, y, w1, w2, lr=0.5):',
      '    a1 = sigmoid(x * w1)                    # 1. Forward lớp Hidden',
      '    y_hat = sigmoid(a1 * w2)                # 2. Forward lớp Output',
      '    d_out = y_hat - y                       # 3. Sai số δ₂ lớp Output',
      '    dw2 = a1 * d_out                        # 4. Đạo hàm ∂L/∂w₂',
      '    dw1 = x * (d_out * w2) * a1 * (1 - a1)  # 5. Chain Rule về Hidden',
      '    w2, w1 = w2 - lr * dw2, w1 - lr * dw1   # 6. Cập nhật trọng số'
    ];
    const state = { step: -1, playing: false, timer: null, x: 1.0, y: 1, w1: 0.5, w2: 0.8, lr: 0.5 };
    const stepLabels = ['1. Hidden a₁', '2. Output ŷ', '3. Sai số δ₂', '4. ∂L/∂w₂', '5. ∂L/∂w₁', '6. Cập nhật'];
    const sig = z => 1 / (1 + Math.exp(-z));

    const render = () => {
      const { x, y, w1, w2, lr, step, playing } = state;
      const a1 = sig(x * w1);
      const yhat = sig(a1 * w2);
      const dOut = yhat - y;
      const dw2 = a1 * dOut;
      const dw1 = x * (dOut * w2) * a1 * (1 - a1);
      const w2n = w2 - lr * dw2, w1n = w1 - lr * dw1;
      const lMap = [2, 3, 4, 5, 6, 7];
      const bMap = [
        `Bước 1 · Forward Hidden: z₁ = ${(x*w1).toFixed(2)} → a₁ = ${a1.toFixed(4)}`,
        `Bước 2 · Forward Output: z₂ = ${(a1*w2).toFixed(3)} → ŷ = ${yhat.toFixed(4)}`,
        `Bước 3 · Sai số Output: δ₂ = ŷ - y = ${dOut.toFixed(4)}`,
        `Bước 4 · Backprop Output: ∂L/∂w₂ = a₁·δ₂ = ${dw2.toFixed(4)}`,
        `Bước 5 · Backprop Hidden (Chain Rule): ∂L/∂w₁ = ${dw1.toFixed(4)}`,
        `Bước 6 · Cập nhật: w₁→${w1n.toFixed(4)}, w₂→${w2n.toFixed(4)}`
      ];
      const phaseMap = ['fwd1', 'fwd2', 'back_out', 'back_out', 'back_hid', 'update'];
      const animCustom = {
        phase: step < 0 ? 'idle' : phaseMap[step],
        x, y, w1, w2,
        a1: a1.toFixed(4),
        yh: yhat.toFixed(4),
        dOut: dOut.toFixed(4),
        dw2: dw2.toFixed(4),
        dw1: dw1.toFixed(4),
        w1New: w1n.toFixed(4),
        w2New: w2n.toFixed(4)
      };

      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head">
            <div><span class="viz-badge">Minh họa</span><h4>Backpropagation · Tính lan truyền ngược 2 lớp</h4></div>
          </div>
          <div class="viz-inputs-grid">
            <label>x <input type="number" step="0.5" data-k="x" value="${x}"></label>
            <label>y <select data-k="y"><option value="1" ${y===1?'selected':''}>1</option><option value="0" ${y===0?'selected':''}>0</option></select></label>
            <label>w₁ <input type="number" step="0.1" data-k="w1" value="${w1}"></label>
            <label>w₂ <input type="number" step="0.1" data-k="w2" value="${w2}"></label>
            <label>η <input type="number" step="0.1" min="0.05" data-k="lr" value="${lr}"></label>
          </div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('backprop_step.py', CODE, step < 0 ? -1 : lMap[step], step < 0 ? 'Sẵn sàng · Bấm ▶ để chạy từng dòng code' : bMap[step])}
          <div class="viz-worked-body">
            <div class="viz-step-row ${step === 0 || step === 1 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">1–2. Lan truyền xuôi (Forward)</span>
              <div class="viz-step-math">${renderTex(`a_1 = \\sigma(${x}\\cdot ${w1}) = ${a1.toFixed(4)}, \\qquad \\hat{y} = \\sigma(${a1.toFixed(4)}\\cdot ${w2}) = \\mathbf{${yhat.toFixed(4)}}`, true)}</div>
            </div>
            <div class="viz-step-row ${step === 2 || step === 3 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">3–4. Lan truyền ngược lớp Output (w₂)</span>
              <div class="viz-step-math">${renderTex(`\\delta_2 = \\hat{y} - y = ${dOut.toFixed(4)} \\implies \\frac{\\partial L}{\\partial w_2} = a_1\\cdot\\delta_2 = \\mathbf{${dw2.toFixed(4)}}`, true)}</div>
            </div>
            <div class="viz-step-row ${step === 4 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">5. Lan truyền ngược lớp Hidden (w₁)</span>
              <div class="viz-step-math">${renderTex(`\\frac{\\partial L}{\\partial w_1} = x\\cdot(\\delta_2 w_2)\\cdot a_1(1-a_1) = \\mathbf{${dw1.toFixed(4)}}`, true)}</div>
            </div>
            <div class="viz-step-row ${step === 5 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">6. Cập nhật trọng số</span>
              <div class="viz-step-math">${renderTex(`w_2^{\\text{new}} = ${w2} - ${lr}(${dw2.toFixed(4)}) = \\mathbf{${w2n.toFixed(4)}}, \\qquad w_1^{\\text{new}} = ${w1} - ${lr}(${dw1.toFixed(4)}) = \\mathbf{${w1n.toFixed(4)}}`, true)}</div>
            </div>
          </div>
        </div>`;
      el.querySelectorAll('[data-k]').forEach(inp => inp.addEventListener('change', () => { state[inp.dataset.k] = parseFloat(inp.value) || 0; render(); }));
      bindStepPlayer(el, 6, () => state, s => { state.step = s; }, render, 1400, animCustom);
    };
    render();
  }

  /* =====================================================================
   * 8. BÊN TRONG MẠNG CNN (ĐỦ SỐ 0–9 · ▶ CHẠY / ⏸ DỪNG · TÍNH)
   * ===================================================================== */
  function mountInsideCNN(el) {
    const DIGITS = {
      '0': ['00000000000000','00003799730000','00039966993000','00199300399100','00498000089400','00696000069600','00795000059700','00795000059700','00696000069600','00498000089400','00199300399100','00039966993000','00003799730000','00000000000000'],
      '1': ['00000000000000','00000048300000','00000399600000','00002899600000','00000299600000','00000099600000','00000099600000','00000099600000','00000099600000','00000099600000','00000099600000','00003799863000','00004899984000','00000000000000'],
      '2': ['00000000000000','00026999962000','00189733698100','00274000089200','00000000298100','00000002895000','00000039940000','00000399400000','00003993000000','00039930000000','00299400000000','00499999998200','00389999997100','00000000000000'],
      '3': ['00000000000000','00037999962000','00289622698100','00021000089200','00000000398100','00000279972000','00000499960000','00000000598100','00000000199300','00000000299200','00274000498100','00289744896000','00037999851000','00000000000000'],
      '4': ['00000000000000','00000003894000','00000028994000','00000289694000','00002894394000','00028930394000','00289300394000','00599999999600','00489999999500','00000000394000','00000000394000','00000000394000','00000000394000','00000000000000'],
      '5': ['00000000000000','00059999997000','00059999996000','00059400000000','00059400000000','00059899851000','00048999995000','00000000398100','00000000199200','00000000299200','00263000498100','00289744896000','00037999851000','00000000000000'],
      '6': ['00000000000000','00000379973000','00003996420000','00039930000000','00299200000000','00498379962000','00599999996000','00598300298200','00598000089300','00498000089300','00299300298200','00049977994000','00003799730000','00000000000000'],
      '7': ['00000000000000','00000000000000','00489999998300','00378888999500','00000000399400','00000001897000','00000006993000','00000029970000','00000079920000','00000299600000','00000799200000','00001995000000','00004981000000','00000000000000'],
      '8': ['00000000000000','00003899830000','00039955993000','00059400495000','00049600694000','00006999960000','00005999950000','00049600694000','00289200298200','00398000089300','00299300399200','00049977994000','00003899830000','00000000000000'],
      '9': ['00000000000000','00003899830000','00039966993000','00299200299200','00398000089300','00299200299300','00049988999300','00003788599300','00000000299200','00000000399100','00000002996000','00026899840000','00038997300000','00000000000000']
    };
    const FILTERS = [
      { name: 'Filter 1 · Cạnh dọc',    k: [[-0.75, 0.10, 0.80], [-0.82, 0.15, 0.85], [-0.70, 0.05, 0.78]] },
      { name: 'Filter 2 · Cạnh ngang',  k: [[0.54, 0.69, 0.60], [-0.11, 0.02, 0.35], [-0.96, -0.68, -0.93]] },
      { name: 'Filter 3 · Đường chéo /', k: [[-0.65, -0.20, 0.85], [-0.25, 0.75, 0.25], [0.85, -0.20, -0.65]] },
      { name: 'Filter 4 · Nét đậm',     k: [[0.35, 0.55, 0.35], [0.55, 0.90, 0.55], [0.35, 0.55, 0.35]] }
    ];
    const CNN_CODE = [
      'def cnn_predict(image, kernel, W_fc, b_fc):',
      '    X = image / 255.0                         # 1. Chuẩn hóa pixel [0, 1]',
      '    for r in range(H - 2):                    # 2. Trượt cửa sổ 3x3',
      '        for c in range(W - 2):',
      '            fm[r, c] = np.sum(X[r:r+3, c:c+3] * kernel)',
      '    A = np.maximum(0, fm)                     # 3. Hàm kích hoạt ReLU',
      '    P = max_pool_2x2(A)                       #    Nén Max-Pooling 2x2',
      '    logits = W_fc @ P.flatten() + b_fc        # 4. Fully Connected',
      '    probs  = softmax(logits)                  #    Xác suất 10 lớp (0–9)',
      '    kernel -= lr * dL_dkernel                 # 5. Backprop cập nhật Filter'
    ];
    const STAGES = ['pixels', 'filter', 'pool', 'decide', 'learn'];
    const stageLabels = ['1. Pixels', '2. Filter 3×3', '3. ReLU and Pool', '4. Softmax', '5. Learn'];
    const state = { step: -1, playing: false, timer: null, curDigit: '7', fIdx: 1, pos: 18, learnIdx: 2, slidePlaying: false, slideTimer: null };

    const getGrid = () => DIGITS[state.curDigit].map(row => row.split('').map(c => Math.round((Number(c) / 9) * 255)));
    const conv2d = (grid, k) => {
      const n = grid.length - 2;
      const out = Array.from({ length: n }, () => Array(n).fill(0));
      for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++) {
          let sum = 0;
          for (let dr = 0; dr < 3; dr++)
            for (let dc = 0; dc < 3; dc++) sum += (grid[r + dr][c + dc] / 255) * k[dr][dc];
          out[r][c] = sum;
        }
      return out;
    };
    const reluPool = fm => {
      const n = Math.floor(fm.length / 2);
      return Array.from({ length: n }, (_, r) =>
        Array.from({ length: n }, (_, c) => Math.max(0, fm[2*r][2*c], fm[2*r][2*c+1], fm[2*r+1][2*c], fm[2*r+1][2*c+1]))
      );
    };
    const getLogitsForDigit = dStr => {
      const d = Number(dStr);
      const neighbor = { 0: 6, 1: 7, 2: 3, 3: 8, 4: 9, 5: 3, 6: 0, 7: 1, 8: 3, 9: 4 }[d];
      return Array.from({ length: 10 }, (_, i) => i === d ? 10.24 : (i === neighbor ? 1.85 : Number((-3.2 - ((i * 3 + d) % 7) * 1.15).toFixed(2))));
    };
    const getLearnSteps = dStr => {
      const wrongPred = String((Number(dStr) + 3) % 10);
      return [
        { step: 0,   seen: 0,     acc: 5.6,  pred: wrongPred, conf: 12.6, ok: false, grad: -0.42, k: [[0.23, 0.24, 0.03], [-0.14, -0.20, -0.34], [-0.09, 0.15, -0.28]] },
        { step: 60,  seen: 3840,  acc: 85.1, pred: dStr,      conf: 96.4, ok: true,  grad: -0.14, k: [[0.34, 0.35, 0.14], [-0.02, -0.10, 0.07], [-0.18, 0.05, -0.45]] },
        { step: 407, seen: 59968, acc: 94.7, pred: dStr,      conf: 99.9, ok: true,  grad: -0.01, k: [[0.54, 0.69, 0.60], [-0.11, 0.02, 0.35], [-0.96, -0.68, -0.93]] }
      ];
    };
    const stopSlide = () => { state.slidePlaying = false; if (state.slideTimer) { clearInterval(state.slideTimer); state.slideTimer = null; } };
    const cellColor = val => {
      const v = Math.max(-2.2, Math.min(2.2, val)) / 2.2;
      return v >= 0 ? `rgba(37,99,235,${(0.08 + Math.min(1, v) * 0.88).toFixed(2)})` : `rgba(217,119,6,${(0.08 + Math.min(1, -v) * 0.85).toFixed(2)})`;
    };
    const drawGridHtml = (mat, mode, activeR = -1, activeC = -1, cellPx = 17, winSize = 3) => {
      const n = mat.length;
      let html = `<div class="cnn-grid" style="grid-template-columns:repeat(${n},${cellPx}px)">`;
      for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++) {
          const val = mat[r][c];
          let bg = mode === 'gray' ? `rgb(${255-val},${255-val},${255-val})` : cellColor(val);
          let cls = 'cnn-cell';
          if (activeR >= 0 && r >= activeR && r < activeR + winSize && c >= activeC && c < activeC + winSize) {
            cls += (mode !== 'gray' && winSize === 1) ? ' is-cur' : ' in-win';
          }
          html += `<div class="${cls}" style="width:${cellPx}px;height:${cellPx}px;background:${bg}" title="${mode==='gray'?`Pixel (${r},${c})=${val}`:`Ô (${r},${c})=${val.toFixed(2)}`}" data-r="${r}" data-c="${c}"></div>`;
        }
      return html + '</div>';
    };

    const render = () => {
      const stage = STAGES[Math.max(0, state.step)];
      const { curDigit, fIdx, pos, learnIdx, playing, slidePlaying } = state;
      const grid = getGrid();
      const k = FILTERS[fIdx].k;
      const fm = conv2d(grid, k);
      const fmN = fm.length;
      const ar = Math.floor(pos / fmN), ac = pos % fmN;

      let activeCodeLines = [2], codeBanner = '', stageBody = '', handMathHtml = '';

      if (stage === 'pixels') {
        activeCodeLines = [2];
        codeBanner = `Bước 1 · Chuẩn hóa ảnh chữ số "${curDigit}" từ [0..255] → [0..1]`;
        const p3 = [0,1,2].map(dr => [0,1,2].map(dc => grid[2+dr][5+dc]));
        const p3Norm = p3.map(row => row.map(v => (v/255).toFixed(2)));
        stageBody = `
          <div class="cnn-two-col">
            <div>${drawGridHtml(grid, 'gray', 2, 5, 18, 3)}<div class="cnn-caption">Ảnh "${curDigit}" (${grid.length}×${grid.length})</div></div>
            <div class="cnn-math-box">
              <div class="cnn-box-label">Vùng 3×3 trích từ ảnh gốc (khung xanh)</div>
              <div class="cnn-mini-mat">${p3.flat().map(v => `<div style="background:rgb(${255-v},${255-v},${255-v});color:${v>130?'#fff':'#0f172a'}">${v}</div>`).join('')}</div>
            </div>
          </div>`;
        handMathHtml = `<p>Chia mỗi giá trị pixel cho <code>255</code> để đưa về đoạn ${renderTex('[0, 1]')}:</p>
          ${renderTex(`\\mathbf{X}_{[2:5,\\, 5:8]} = \\frac{1}{255}\\begin{pmatrix}${p3.map(r => r.join(' & ')).join(' \\\\ ')}\\end{pmatrix} = \\begin{pmatrix}${p3Norm.map(r => r.join(' & ')).join(' \\\\ ')}\\end{pmatrix}`, true)}`;
      } else if (stage === 'filter') {
        activeCodeLines = [5];
        const patch = []; let dotSum = 0;
        for (let dr = 0; dr < 3; dr++)
          for (let dc = 0; dc < 3; dc++) {
            const pv = grid[ar+dr][ac+dc] / 255, kv = k[dr][dc];
            patch.push({ pv, kv, prod: pv * kv }); dotSum += pv * kv;
          }
        codeBanner = `Bước 2 · Conv2D tại (r=${ar}, c=${ac}) → tổng tích = ${dotSum >= 0 ? '+' : ''}${dotSum.toFixed(2)}`;
        stageBody = `
          <div class="cnn-ctrl-row" style="margin:0 0 12px">
            <select class="cnn-select" data-filter-sel>${FILTERS.map((fl, i) => `<option value="${i}" ${i===fIdx?'selected':''}>${fl.name}</option>`).join('')}</select>
            <button type="button" class="btn ${slidePlaying ? 'btn-stop' : 'btn-ghost'} btn-sm" data-slide>${slidePlaying ? '⏸ Dừng trượt' : '▶ Trượt cửa sổ'}</button>
            <button type="button" class="btn btn-ghost btn-sm" data-prev-pos>◀ Lùi 1 ô</button>
            <button type="button" class="btn btn-ghost btn-sm" data-step-pos>Tiến 1 ô ▶</button>
            <span class="cnn-pos-tag">Ô (${ar}, ${ac}) · ${pos + 1}/${fmN * fmN}</span>
          </div>
          <div class="cnn-three-col">
            <div>${drawGridHtml(grid, 'gray', ar, ac, 15, 3)}<div class="cnn-caption">Ảnh "${curDigit}" + cửa sổ 3×3</div></div>
            <div class="cnn-math-box">
              <div class="cnn-box-label">9 pixel ⊗ 9 trọng số Filter</div>
              <div class="cnn-dot-eq">
                <div class="cnn-mini-mat sm">${patch.map(p => `<div style="background:rgb(${Math.round(255*(1-p.pv))},${Math.round(255*(1-p.pv))},${Math.round(255*(1-p.pv))});color:${p.pv>0.5?'#fff':'#0f172a'}">${p.pv.toFixed(2)}</div>`).join('')}</div>
                <span class="cnn-op">⊗</span>
                <div class="cnn-mini-mat sm">${patch.map(p => `<div style="background:${cellColor(p.kv * 2)};color:#0f172a">${p.kv>=0?'+':''}${p.kv.toFixed(2)}</div>`).join('')}</div>
              </div>
              <div class="cnn-dot-res">Kết quả = <strong style="color:${dotSum>=0?'#1d4ed8':'#b45309'}">${dotSum>=0?'+':''}${dotSum.toFixed(2)}</strong></div>
            </div>
            <div>${drawGridHtml(fm, 'heat', ar, ac, 17, 1)}<div class="cnn-caption">Feature Map (${fmN}×${fmN}) — bấm ô bất kỳ</div></div>
          </div>`;
        const rowTex = [0,1,2].map(r0 => [0,1,2].map(c0 => { const p = patch[r0*3+c0]; return `(${p.pv.toFixed(2)} \\times ${p.kv>=0?p.kv.toFixed(2):`(${p.kv.toFixed(2)})`})`; }).join(' + '));
        const rowSums = [0,1,2].map(r0 => (patch[r0*3].prod + patch[r0*3+1].prod + patch[r0*3+2].prod).toFixed(2));
        handMathHtml = `<p>Nhân từng cặp phần tử vùng ${renderTex('3\\times 3')} tại ${renderTex(`(r=${ar},\\, c=${ac})`)} rồi cộng 9 tích:</p>
          ${renderTex(`\\begin{aligned} Y_{${ar},${ac}} &= ${rowTex[0]} \\\\ &+ ${rowTex[1]} \\\\ &+ ${rowTex[2]} \\\\ &= (${rowSums[0]}) + (${rowSums[1]}) + (${rowSums[2]}) = \\mathbf{${dotSum.toFixed(2)}} \\end{aligned}`, true)}`;
      } else if (stage === 'pool') {
        activeCodeLines = [6];
        const allFms = FILTERS.map(fl => { const raw = conv2d(grid, fl.k); return { name: fl.name, raw, pooled: reluPool(raw) }; });
        const pr = 2, pc = 4;
        const rawB = [fm[pr][pc], fm[pr][pc+1], fm[pr+1][pc], fm[pr+1][pc+1]];
        const reluB = rawB.map(v => Math.max(0, v));
        const maxV = Math.max(...reluB);
        codeBanner = `Bước 3 · ReLU biến số âm → 0, Max-Pool 2×2 chọn giá trị lớn nhất = ${maxV.toFixed(2)}`;
        stageBody = `<div class="cnn-pool-grid">${allFms.map(it => `<div class="cnn-pool-card"><div class="cnn-box-label">${it.name}</div><div class="cnn-pool-pair"><div>${drawGridHtml(it.raw,'heat',pr,pc,10,2)}<small>Conv</small></div><span class="cnn-op">→</span><div>${drawGridHtml(it.pooled,'heat',pr/2,pc/2,17,1)}<small>Pool</small></div></div></div>`).join('')}</div>`;
        handMathHtml = `<p>Xét khối ${renderTex('2\\times 2')} (khung xanh) của <strong>${FILTERS[fIdx].name}</strong>:</p>
          ${renderTex(`\\begin{pmatrix}${rawB[0].toFixed(2)} & ${rawB[1].toFixed(2)} \\\\ ${rawB[2].toFixed(2)} & ${rawB[3].toFixed(2)}\\end{pmatrix} \\xrightarrow{\\text{ReLU}} \\begin{pmatrix}${reluB[0].toFixed(2)} & ${reluB[1].toFixed(2)} \\\\ ${reluB[2].toFixed(2)} & ${reluB[3].toFixed(2)}\\end{pmatrix} \\xrightarrow{\\text{MaxPool}} \\mathbf{${maxV.toFixed(2)}}`, true)}`;
      } else if (stage === 'decide') {
        activeCodeLines = [9];
        const logits = getLogitsForDigit(curDigit);
        const maxL = Math.max(...logits);
        const exps = logits.map(v => Math.exp(v - maxL));
        const sumE = exps.reduce((a, b) => a + b, 0);
        const probs = exps.map(e => (e / sumE) * 100);
        const winner = logits.indexOf(maxL);
        const second = logits.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v)[1];
        codeBanner = `Bước 4 · Softmax chọn lớp ${winner} với xác suất ${probs[winner].toFixed(2)}%`;
        stageBody = `<div class="cnn-bars">${logits.map((sc, d) => `<div class="cnn-bar-row ${d===winner?'is-win':''}"><span class="cnn-bar-digit">${d}</span><div class="cnn-bar-track"><div class="cnn-bar-fill" style="width:${Math.min(100,Math.max(4,((sc+14)/26)*100)).toFixed(1)}%"></div></div><span class="cnn-bar-score">${sc>=0?'+':''}${sc.toFixed(2)}</span><span class="cnn-bar-prob">${probs[d]<0.01?'<0.01%':probs[d].toFixed(2)+'%'}</span></div>`).join('')}</div>`;
        handMathHtml = `<p>Trừ ${renderTex(`z_{\\max} = ${maxL.toFixed(2)}`)} để tính Softmax:</p>
          ${renderTex(`\\sum_{j=0}^{9} e^{z_j - z_{\\max}} = ${sumE.toFixed(4)} \\implies P(y=${winner}) = \\frac{1.0000}{${sumE.toFixed(4)}} = \\mathbf{${probs[winner].toFixed(2)}\\%}, \\quad P(y=${second.i}) = ${probs[second.i].toFixed(2)}\\%`, true)}`;
      } else {
        activeCodeLines = [10];
        const lSteps = getLearnSteps(curDigit);
        const ls = lSteps[learnIdx];
        const fmLearn = conv2d(grid, ls.k);
        const lr = 0.05, wOld = ls.k[0][0], wNew = wOld - lr * ls.grad;
        codeBanner = `Bước 5 · Backpropagation Step ${ls.step} · Dự đoán "${ls.pred}" (${ls.conf}%) · Test Acc ${ls.acc}%`;
        stageBody = `
          <div class="cnn-ctrl-row" style="margin:0 0 12px">${lSteps.map((st, idx) => `<button type="button" class="ml-pill ${idx===learnIdx?'active':''}" data-learn="${idx}">Step ${st.step} (${st.acc}%)</button>`).join('')}</div>
          <div class="cnn-two-col">
            <div class="cnn-math-box">
              <div class="cnn-box-label">Filter 2 · Step ${ls.step} (${ls.seen.toLocaleString()} ảnh)</div>
              <div class="cnn-mini-mat">${ls.k.flat().map(v => `<div style="background:${cellColor(v*2)};color:#0f172a">${v>=0?'+':''}${v.toFixed(2)}</div>`).join('')}</div>
              <div class="cnn-learn-stat"><div>Đầu vào: <strong>${curDigit}</strong> → Dự đoán: <strong>${ls.pred}</strong> (${ls.conf}%) <span class="tag ${ls.ok?'tag-green':'tag-core'}">${ls.ok?'ĐÚNG':'SAI'}</span></div><div>Test Accuracy: <strong>${ls.acc}%</strong></div></div>
            </div>
            <div>${drawGridHtml(fmLearn, 'heat', -1, -1, 17, 1)}<div class="cnn-caption">Feature Map của "${curDigit}" tại Step ${ls.step}</div></div>
          </div>`;
        handMathHtml = `<p>Cập nhật trọng số ${renderTex('w_{0,0}')} với ${renderTex(`\\eta = ${lr}`)} và ${renderTex(`\\frac{\\partial L}{\\partial w_{0,0}} = ${ls.grad}`)}:</p>
          ${renderTex(`w_{0,0}^{\\text{new}} = ${wOld.toFixed(2)} - ${lr}\\times(${ls.grad}) = \\mathbf{${wNew.toFixed(4)}}`, true)}`;
      }

      el.innerHTML = `
        <div class="viz-card viz-cnn">
          <div class="viz-head">
            <div><span class="viz-badge">Minh họa</span><h4>Bên trong mạng CNN: Nhận dạng chữ số viết tay (0 – 9)</h4></div>
            <div class="cnn-digit-pick">
              <span>Chọn số:</span>
              <div class="cnn-digit-row">${['0','1','2','3','4','5','6','7','8','9'].map(d => `<button type="button" class="cnn-d-btn ${d===curDigit?'active':''}" data-digit="${d}">${d}</button>`).join('')}</div>
            </div>
          </div>
          ${renderStepControls(stageLabels, state.step, playing, state.loop, state.speed || 1)}
          <div class="viz-split viz-split-cnn">
            <div class="cnn-stage-body">${stageBody}</div>
            <div class="cnn-code-pane">${renderMacCode('cnn_forward.py', CNN_CODE, state.step < 0 ? -1 : activeCodeLines, state.step < 0 ? 'Trạng thái ban đầu · Bấm ▶ để chạy từng bước CNN' : codeBanner)}</div>
          </div>
          <div class="hand-math-box" style="margin-top:12px"><div class="hand-math-head">✎ Tính từng bước</div><div class="hand-math-body">${handMathHtml}</div></div>
        </div>`;

      el.querySelectorAll('[data-digit]').forEach(b => b.addEventListener('click', () => { stopSlide(); state.curDigit = b.dataset.digit; render(); }));
      const fsel = el.querySelector('[data-filter-sel]');
      if (fsel) fsel.addEventListener('change', () => { state.fIdx = Number(fsel.value); render(); });
      const sBtn = el.querySelector('[data-slide]');
      if (sBtn) sBtn.addEventListener('click', () => {
        if (state.slidePlaying) { stopSlide(); render(); }
        else {
          if (state.pos >= fmN * fmN - 1) state.pos = 0;
          state.slidePlaying = true;
          state.slideTimer = setInterval(() => {
            if (!document.body.contains(el)) { stopSlide(); return; }
            if (state.pos >= fmN * fmN - 1) {
              if (state.loop) { state.pos = 0; render(); }
              else { stopSlide(); render(); }
            } else {
              state.pos++;
              render();
            }
          }, 220);
          render();
        }
      });
      const pp = el.querySelector('[data-prev-pos]'); if (pp) pp.addEventListener('click', () => { stopSlide(); state.pos = (state.pos - 1 + fmN * fmN) % (fmN * fmN); render(); });
      const np = el.querySelector('[data-step-pos]'); if (np) np.addEventListener('click', () => { stopSlide(); state.pos = (state.pos + 1) % (fmN * fmN); render(); });
      el.querySelectorAll('[data-learn]').forEach(b => b.addEventListener('click', () => { state.learnIdx = Number(b.dataset.learn); render(); }));
      if (stage === 'filter') {
        const grids = el.querySelectorAll('.cnn-grid');
        if (grids[1]) grids[1].addEventListener('click', e => { const c = e.target.closest('.cnn-cell'); if (!c) return; stopSlide(); state.pos = Number(c.dataset.r) * fmN + Number(c.dataset.c); render(); });
      }
      bindStepPlayer(el, 5, () => state, s => { stopSlide(); state.step = s; }, render, 2200);
    };
    render();
  }

  /* =====================================================================
   * 9. NEURAL NETWORK 2-2-1 XOR (▶ Chạy / ⏸ Dừng + Chọn bước)
   * ===================================================================== */
  function mountNNXor(el) {
    const CODE = [
      'def forward_xor(x1, x2):',
      '    z1 = 15 - 10*x1 - 10*x2            # 1. Hidden 1: NOT(x1 AND x2)',
      '    a1 = sigmoid(z1)',
      '    z2 = -5 + 10*x1 + 10*x2            # 2. Hidden 2: x1 OR x2',
      '    a2 = sigmoid(z2)',
      '    z3 = -15 + 10*a1 + 10*a2           # 3. Output: a1 AND a2',
      '    return sigmoid(z3)'
    ];
    const state = { step: -1, playing: false, timer: null, x1: 1, x2: 0 };
    const stepLabels = ['Bước 1: Hidden NOT(AND)', 'Bước 2: Hidden OR', 'Bước 3: Output AND'];
    const sig = z => 1 / (1 + Math.exp(-z));

    const render = () => {
      const { x1, x2, step, playing } = state;
      const expected = x1 ^ x2;
      const z1 = 15 - 10 * x1 - 10 * x2, a1 = sig(z1);
      const z2 = -5 + 10 * x1 + 10 * x2, a2 = sig(z2);
      const z3 = -15 + 10 * a1 + 10 * a2, yhat = sig(z3);
      const lMap = [[2, 3], [4, 5], [6, 7]];
      const bMap = [`Bước 1 · z₁ = ${z1} → a₁ = ${a1.toFixed(4)}`, `Bước 2 · z₂ = ${z2} → a₂ = ${a2.toFixed(4)}`, `Bước 3 · ŷ = ${yhat.toFixed(4)} → Dự đoán ${yhat >= 0.5 ? 1 : 0}`];
      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head"><div><span class="viz-badge">Minh họa</span><h4>Mạng Neural Network 2–2–1 giải bài toán XOR</h4></div></div>
          <div class="viz-inputs-grid">
            <label>Bit A (x₁) <select data-k="x1"><option value="0" ${x1===0?'selected':''}>0</option><option value="1" ${x1===1?'selected':''}>1</option></select></label>
            <label>Bit B (x₂) <select data-k="x2"><option value="0" ${x2===0?'selected':''}>0</option><option value="1" ${x2===1?'selected':''}>1</option></select></label>
          </div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('xor_nn.py', CODE, step < 0 ? -1 : lMap[step], step < 0 ? 'Sẵn sàng · Bấm ▶ để chạy từng dòng code' : bMap[step])}
          <div class="viz-worked-body">
            <div class="viz-step-row ${step === 0 ? 'is-hi' : ''}"><span class="viz-step-lbl">1. Hidden 1 · NOT(AND)</span><div class="viz-step-math">${renderTex(`z_1^{(1)} = 15 - 10(${x1}) - 10(${x2}) = ${z1} \\implies a_1^{(1)} = \\sigma(${z1}) = ${a1.toFixed(4)}`, true)}</div></div>
            <div class="viz-step-row ${step === 1 ? 'is-hi' : ''}"><span class="viz-step-lbl">2. Hidden 2 · OR</span><div class="viz-step-math">${renderTex(`z_2^{(1)} = -5 + 10(${x1}) + 10(${x2}) = ${z2} \\implies a_2^{(1)} = \\sigma(${z2}) = ${a2.toFixed(4)}`, true)}</div></div>
            <div class="viz-step-row ${step === 2 ? 'is-hi' : ''}"><span class="viz-step-lbl">3. Output · AND</span><div class="viz-step-math">${renderTex(`z^{(2)} = -15 + 10(${a1.toFixed(3)}) + 10(${a2.toFixed(3)}) = ${z3.toFixed(2)} \\implies \\hat{y} = ${yhat.toFixed(4)}`, true)}<div class="viz-summary-pill">Kết quả: <code>${x1} XOR ${x2} = ${expected}</code> · Dự đoán: <strong>${yhat >= 0.5 ? 1 : 0}</strong></div></div></div>
          </div>
        </div>`;
      el.querySelectorAll('[data-k]').forEach(s => s.addEventListener('change', () => { state[s.dataset.k] = Number(s.value); render(); }));
      bindStepPlayer(el, 3, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  /* =====================================================================
   * 10. ACTIVATION và BATCH NORMALIZATION (▶ Chạy / ⏸ Dừng + Chọn bước)
   * ===================================================================== */
  function mountActivationLab(el) {
    const CODE = [
      'def forward_block(x_batch, gamma=1.0, beta=0.0):',
      '    mu = np.mean(x_batch)                  # 1. Trung bình mini-batch',
      '    var = np.var(x_batch)                  # 2. Phương sai mini-batch',
      '    x_hat = (x_batch - mu) / np.sqrt(var + 1e-5)',
      '    z = gamma * x_hat + beta               # 3. Scale and Shift BatchNorm',
      '    return np.maximum(0, z)                # 4. Activation ReLU'
    ];
    const state = { step: -1, playing: false, timer: null, x: 2.0, L: 20 };
    const stepLabels = ['Bước 1: BatchNorm μ, σ²', 'Bước 2: Chuẩn hóa x̂', 'Bước 3: So sánh Activation'];

    const render = () => {
      const { x, L, step, playing } = state;
      const s = 1 / (1 + Math.exp(-x)), ds = s * (1 - s);
      const t = Math.tanh(x), dt = 1 - t * t;
      const r = Math.max(0, x), dr = x > 0 ? 1 : 0;
      const lr = x >= 0 ? x : 0.01 * x, dlr = x >= 0 ? 1 : 0.01;
      const vanish = Math.pow(0.25, L).toExponential(2);
      const b0 = x, b1 = x + 2, b2 = x + 4;
      const mu = (b0 + b1 + b2) / 3;
      const vr = ((b0 - mu) ** 2 + (b1 - mu) ** 2 + (b2 - mu) ** 2) / 3;
      const xh0 = (b0 - mu) / Math.sqrt(vr + 1e-5);
      const lMap = [[2, 3], [4, 5], [6]];
      const bMap = [`Bước 1 · μ = ${mu.toFixed(2)}, σ² = ${vr.toFixed(2)}`, `Bước 2 · x̂⁽¹⁾ = ${xh0.toFixed(3)}`, `Bước 3 · ReLU(${x}) = ${r.toFixed(2)} · Vanishing (0.25)^${L} = ${vanish}`];
      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head"><div><span class="viz-badge">Minh họa</span><h4>Activation Functions, Vanishing Gradient và Batch Normalization</h4></div></div>
          <div class="viz-inputs-grid">
            <label>Đầu vào x <input type="number" step="0.5" data-k="x" value="${x}"></label>
            <label>Số lớp ẩn L <input type="number" step="1" min="1" max="30" data-k="L" value="${L}"></label>
          </div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('batchnorm_relu.py', CODE, step < 0 ? -1 : lMap[step], step < 0 ? 'Sẵn sàng · Bấm ▶ để chạy từng dòng code' : bMap[step])}
          <div class="viz-worked-body">
            <div class="viz-step-row ${step === 0 || step === 1 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">1–2. Tính BatchNorm</span>
              <div class="viz-step-math">${renderTex(`\\mu_B = \\frac{${b0}+${b1}+${b2}}{3} = ${mu.toFixed(2)}, \\quad \\sigma_B^2 = ${vr.toFixed(2)}, \\quad \\hat{x}^{(1)} = \\frac{${b0}-${mu.toFixed(2)}}{\\sqrt{${vr.toFixed(2)}}} = \\mathbf{${xh0.toFixed(3)}}`, true)}</div>
            </div>
            <div class="viz-step-row ${step === 2 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">3. Bảng Activation</span>
              <div class="ml-table-wrap" style="margin:0">
                <table class="ml-table">
                  <thead><tr><th>Hàm</th><th>Công thức</th><th>f(${x})</th><th>Đạo hàm f'(${x})</th></tr></thead>
                  <tbody>
                    <tr><td><strong>Sigmoid</strong></td><td>${renderTex('\\frac{1}{1+e^{-x}}')}</td><td>${s.toFixed(4)}</td><td>${ds.toFixed(4)}</td></tr>
                    <tr><td><strong>Tanh</strong></td><td>${renderTex('\\frac{e^x-e^{-x}}{e^x+e^{-x}}')}</td><td>${t.toFixed(4)}</td><td>${dt.toFixed(4)}</td></tr>
                    <tr><td><strong>ReLU</strong></td><td>${renderTex('\\max(0, x)')}</td><td>${r.toFixed(4)}</td><td>${dr.toFixed(4)}</td></tr>
                    <tr><td><strong>Leaky ReLU</strong></td><td>${renderTex('\\max(0.01x, x)')}</td><td>${lr.toFixed(4)}</td><td>${dlr.toFixed(4)}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div class="viz-summary-pill">Vanishing Gradient với ${L} lớp Sigmoid: ${renderTex(`(0.25)^{${L}} = ${vanish}`)} ≈ 0.</div>
          </div>
        </div>`;
      el.querySelectorAll('[data-k]').forEach(i => i.addEventListener('change', () => { state[i.dataset.k] = parseFloat(i.value) || 0; render(); }));
      bindStepPlayer(el, 3, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  /* =====================================================================
   * 11. SVM – MARGIN và HINGE LOSS (▶ Chạy / ⏸ Dừng + Chọn bước)
   * ===================================================================== */
  function mountSVMWorked(el) {
    const CODE = [
      'def svm_step(x, y, w, b, C=1.0):',
      '    norm_w = np.linalg.norm(w)              # 1. Tính chuẩn ||w||₂',
      '    margin = 2.0 / norm_w                   #    Độ rộng lề = 2 / ||w||₂',
      '    score  = y * (np.dot(w, x) + b)         # 2. Kiểm tra ràng buộc lề',
      '    hinge  = max(0.0, 1.0 - score)          # 3. Hinge Loss và Hàm mục tiêu',
      '    obj    = 0.5 * (norm_w ** 2) + C * hinge'
    ];
    const state = { step: -1, playing: false, timer: null, w1: 0.6, w2: 0.8, b: -1.0, x1: 2.0, x2: 1.0, y: 1, C: 1.0 };
    const stepLabels = ['Bước 1: Margin', 'Bước 2: Kiểm tra điểm', 'Bước 3: Hinge Loss'];

    const render = () => {
      const { w1, w2, b, x1, x2, y, C, step, playing } = state;
      const normW = Math.sqrt(w1 * w1 + w2 * w2) || 1e-6;
      const margin = 2 / normW;
      const fx = w1 * x1 + w2 * x2 + b, yf = y * fx;
      const hinge = Math.max(0, 1 - yf), obj = 0.5 * normW * normW + C * hinge;
      const lMap = [[2, 3], [4], [5, 6]];
      const bMap = [`Bước 1 · Margin = ${margin.toFixed(3)}`, `Bước 2 · y·f(x) = ${yf.toFixed(3)}`, `Bước 3 · Hinge Loss = ${hinge.toFixed(3)} → J = ${obj.toFixed(3)}`];
      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head"><div><span class="viz-badge">Minh họa</span><h4>SVM · Tính Độ rộng lề (Margin) và Hinge Loss</h4></div></div>
          <div class="viz-inputs-grid">
            <label>w₁ <input type="number" step="0.2" data-k="w1" value="${w1}"></label>
            <label>w₂ <input type="number" step="0.2" data-k="w2" value="${w2}"></label>
            <label>b <input type="number" step="0.2" data-k="b" value="${b}"></label>
            <label>x₁ <input type="number" step="0.5" data-k="x1" value="${x1}"></label>
            <label>x₂ <input type="number" step="0.5" data-k="x2" value="${x2}"></label>
            <label>y <select data-k="y"><option value="1" ${y===1?'selected':''}>+1</option><option value="-1" ${y===-1?'selected':''}>-1</option></select></label>
            <label>C <input type="number" step="0.5" min="0.1" data-k="C" value="${C}"></label>
          </div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('svm_margin.py', CODE, step < 0 ? -1 : lMap[step], step < 0 ? 'Sẵn sàng · Bấm ▶ để chạy từng dòng code' : bMap[step])}
          <div class="viz-worked-body">
            <div class="viz-step-row ${step === 0 ? 'is-hi' : ''}"><span class="viz-step-lbl">1. Margin</span><div class="viz-step-math">${renderTex(`\\|\\mathbf{w}\\|_2 = ${normW.toFixed(3)} \\implies \\text{Margin} = \\frac{2}{${normW.toFixed(3)}} = \\mathbf{${margin.toFixed(3)}}`, true)}</div></div>
            <div class="viz-step-row ${step === 1 ? 'is-hi' : ''}"><span class="viz-step-lbl">2. Kiểm tra lề</span><div class="viz-step-math">${renderTex(`f(\\mathbf{x}) = ${fx.toFixed(3)} \\implies y\\cdot f(\\mathbf{x}) = \\mathbf{${yf.toFixed(3)}}`, true)}</div></div>
            <div class="viz-step-row ${step === 2 ? 'is-hi' : ''}"><span class="viz-step-lbl">3. Hinge Loss</span><div class="viz-step-math">${renderTex(`L_{\\text{hinge}} = \\max(0, 1 - ${yf.toFixed(3)}) = ${hinge.toFixed(3)}, \\quad J = \\mathbf{${obj.toFixed(3)}}`, true)}</div></div>
          </div>
        </div>`;
      el.querySelectorAll('[data-k]').forEach(i => i.addEventListener('change', () => { state[i.dataset.k] = parseFloat(i.value) || 0; render(); }));
      bindStepPlayer(el, 3, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  /* =====================================================================
   * 12. K-MEANS và PCA (▶ Chạy / ⏸ Dừng + Chọn bước)
   * ===================================================================== */
  function mountKMeansPCA(el) {
    const CODE = [
      'def kmeans_and_pca(points, centroids):',
      '    dists  = [[euclid(p, c) for c in centroids] for p in points]',
      '    labels = [argmin(d) for d in dists]     # 1. Gán cụm gần nhất',
      '    new_c  = [mean(points[labels==k]) for k in range(K)] # 2. Tâm mới',
      '    Z_pca  = (points - mean(points)) @ u1   # 3. Chiếu PCA xuống 1D'
    ];
    const pts = [[1, 1], [2, 1], [4, 3], [5, 4]];
    const c1 = [1, 1], c2 = [4, 3];
    const state = { step: -1, playing: false, timer: null };
    const stepLabels = ['Bước 1: Gán cụm (K-Means)', 'Bước 2: Cập nhật tâm', 'Bước 3: Chiếu PCA 1D'];
    const dist = (a, b) => Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2);

    const render = () => {
      const { step, playing } = state;
      const rows = pts.map((p, idx) => { const d1 = dist(p, c1), d2 = dist(p, c2); return { idx: idx + 1, p, d1, d2, cls: d1 <= d2 ? 1 : 2 }; });
      const nc1 = [1.5, 1.0], nc2 = [4.5, 3.5];
      const lMap = [[2, 3], [4], [5]];
      const bMap = ['Bước 1 · Gán P1, P2 → Cụm 1; P3, P4 → Cụm 2', 'Bước 2 · Tâm mới μ₁ = (1.5, 1.0), μ₂ = (4.5, 3.5)', 'Bước 3 · Chiếu 2D → 1D theo trục chính u₁ = (0.80, 0.60)'];
      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head"><div><span class="viz-badge">Minh họa</span><h4>K-Means Clustering (K = 2) và Chiếu giảm chiều PCA</h4></div></div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('kmeans_pca.py', CODE, step < 0 ? -1 : lMap[step], step < 0 ? 'Sẵn sàng · Bấm ▶ để chạy từng dòng code' : bMap[step])}
          <div class="viz-worked-body">
            <div class="viz-step-row ${step === 0 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">1. Bảng khoảng cách</span>
              <div class="ml-table-wrap" style="margin:0">
                <table class="ml-table">
                  <thead><tr><th>Điểm</th><th>d(p, μ₁)</th><th>d(p, μ₂)</th><th>Gán cụm</th></tr></thead>
                  <tbody>${rows.map(r => `<tr><td>P${r.idx}(${r.p[0]}, ${r.p[1]})</td><td>${r.d1.toFixed(2)}</td><td>${r.d2.toFixed(2)}</td><td><strong>Cụm ${r.cls}</strong></td></tr>`).join('')}</tbody>
                </table>
              </div>
            </div>
            <div class="viz-step-row ${step === 1 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">2. Tính tâm mới</span>
              <div class="viz-step-math">${renderTex(`\\boldsymbol{\\mu}_1^{\\text{new}} = \\left(\\frac{1+2}{2},\\; \\frac{1+1}{2}\\right) = (\\mathbf{1.5},\\; \\mathbf{1.0}), \\qquad \\boldsymbol{\\mu}_2^{\\text{new}} = \\left(\\frac{4+5}{2},\\; \\frac{3+4}{2}\\right) = (\\mathbf{4.5},\\; \\mathbf{3.5})`, true)}</div>
            </div>
            <div class="viz-step-row ${step === 2 ? 'is-hi' : ''}">
              <span class="viz-step-lbl">3. Tính chiếu PCA</span>
              <div class="viz-step-math">${renderTex(`\\bar{\\mathbf{x}} = (3.0, 2.25), \\quad z_1 = \\tilde{\\mathbf{x}}_1\\cdot\\mathbf{u}_1 = (-2.0)(0.80) + (-1.25)(0.60) = \\mathbf{-2.35}`, true)}</div>
            </div>
          </div>
        </div>`;
      bindStepPlayer(el, 3, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  /* =====================================================================
   * 13. RNN và LSTM (▶ Chạy / ⏸ Dừng + Chọn bước thời gian t=1,2,3)
   * ===================================================================== */
  function mountRNNLSTM(el) {
    const CODE = [
      'def rnn_and_lstm_step(x_t, s_prev, c_prev):',
      '    s_t = np.tanh(U * x_t + W * s_prev)       # RNN hidden state',
      '    f_t, i_t, o_t = sigmoid(z_f), sigmoid(z_i), sigmoid(z_o)',
      '    c_t = f_t * c_prev + i_t * np.tanh(z_g)   # LSTM Cell State',
      '    h_t = o_t * np.tanh(c_t)                  # LSTM Hidden State'
    ];
    const seq = [1.0, 0.5, -0.8];
    const state = { step: -1, playing: false, timer: null };
    const stepLabels = ['Bước t = 1 (x₁=1.0)', 'Bước t = 2 (x₂=0.5)', 'Bước t = 3 (x₃=-0.8)'];
    const sig = z => 1 / (1 + Math.exp(-z));

    const render = () => {
      const { step, playing } = state;
      const U = 0.8, W = 0.5;
      let s = 0, c = 0; const trace = [];
      for (let i = 0; i < seq.length; i++) {
        const xt = seq[i], sPrev = s, cPrev = c;
        s = Math.tanh(U * xt + W * sPrev);
        const ft = sig(0.6 * xt + 0.5), it = sig(0.7 * xt + 0.2), ot = sig(0.5 * xt + 0.4), gt = Math.tanh(0.8 * xt);
        c = ft * cPrev + it * gt;
        trace.push({ step: i + 1, xt, sPrev, s, cPrev, ft, it, ot, gt, c, h: ot * Math.tanh(c) });
      }
      const cur = trace[Math.max(0, step)];
      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head"><div><span class="viz-badge">Minh họa</span><h4>RNN và LSTM · Tính qua từng bước thời gian t = 1, 2, 3</h4></div></div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('rnn_lstm_step.py', CODE, step < 0 ? -1 : (step === 0 ? 2 : (step === 1 ? 4 : 5)), `t = ${cur.step} · x = ${cur.xt} → RNN s = ${cur.s.toFixed(3)} · LSTM c = ${cur.c.toFixed(3)}`)}
          <div class="viz-worked-body">
            <div class="viz-step-row is-hi"><span class="viz-step-lbl">1. Tính RNN (t=${cur.step})</span><div class="viz-step-math">${renderTex(`s_${cur.step} = \\tanh(${U}(${cur.xt}) + ${W}(${cur.sPrev.toFixed(3)})) = \\mathbf{${cur.s.toFixed(4)}}`, true)}</div></div>
            <div class="viz-step-row"><span class="viz-step-lbl">2. Tính LSTM (t=${cur.step})</span><div class="viz-step-math">${renderTex(`c_${cur.step} = (${cur.ft.toFixed(3)})(${cur.cPrev.toFixed(3)}) + (${cur.it.toFixed(3)})(${cur.gt.toFixed(3)}) = \\mathbf{${cur.c.toFixed(4)}}, \\quad h_${cur.step} = \\mathbf{${cur.h.toFixed(4)}}`, true)}</div></div>
          </div>
        </div>`;
      bindStepPlayer(el, 3, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  /* =====================================================================
   * 14. ATTENTION và TRANSFORMER (▶ Chạy / ⏸ Dừng + Chọn bước)
   * ===================================================================== */
  function mountAttentionWorked(el) {
    const CODE = [
      'def scaled_dot_attention(q, K, V):',
      '    scores  = (K @ q) / np.sqrt(len(q))     # 1. Điểm Q·K / √d',
      '    weights = softmax(scores)               # 2. Trọng số chú ý α',
      '    context = weights @ V                   # 3. Tổ hợp ∑ αᵢ·vᵢ'
    ];
    const words = [{ w: 'I', k: [1.0, 0.0], v: [1.0, 0.2] }, { w: 'love', k: [0.5, 1.0], v: [0.4, 0.9] }, { w: 'teaching', k: [0.0, 1.0], v: [0.2, 1.0] }];
    const state = { step: -1, playing: false, timer: null, q1: 1.0, q2: 0.5 };
    const stepLabels = ['Bước 1: Điểm Q·K', 'Bước 2: Softmax α', 'Bước 3: Vector Context'];

    const render = () => {
      const { q1, q2, step, playing } = state;
      const dk = Math.sqrt(2);
      const scores = words.map(it => (it.k[0] * q1 + it.k[1] * q2) / dk);
      const exps = scores.map(Math.exp), sumE = exps.reduce((a, b) => a + b, 0);
      const alphas = exps.map(e => e / sumE);
      const ctx0 = words.reduce((s, it, i) => s + alphas[i] * it.v[0], 0);
      const ctx1 = words.reduce((s, it, i) => s + alphas[i] * it.v[1], 0);
      const bMap = [`Bước 1 · scores = [${scores.map(x => x.toFixed(2)).join(', ')}]`, `Bước 2 · α = [${alphas.map(a => (a*100).toFixed(1)+'%').join(', ')}]`, `Bước 3 · Context = [${ctx0.toFixed(3)}, ${ctx1.toFixed(3)}]`];
      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head"><div><span class="viz-badge">Minh họa</span><h4>Cơ chế Attention (Query – Key – Value) và Transformer</h4></div></div>
          <div class="viz-inputs-grid">
            <label>Query q₁ <input type="number" step="0.5" data-k="q1" value="${q1}"></label>
            <label>Query q₂ <input type="number" step="0.5" data-k="q2" value="${q2}"></label>
          </div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('attention.py', CODE, step < 0 ? -1 : step + 2, step < 0 ? 'Sẵn sàng · Bấm ▶ để chạy từng dòng code' : bMap[step])}
          <div class="viz-worked-body">
            <div class="viz-step-row ${step === 0 ? 'is-hi' : ''}"><span class="viz-step-lbl">1. Điểm Q·K / √2</span><div class="viz-step-math">${renderTex(words.map((it, i) => `s_{\\text{${it.w}}} = ${scores[i].toFixed(3)}`).join(', \\quad '), true)}</div></div>
            <div class="viz-step-row ${step === 1 ? 'is-hi' : ''}"><span class="viz-step-lbl">2. Softmax α</span><div class="viz-step-math">${renderTex(words.map((it, i) => `\\alpha_{\\text{${it.w}}} = \\mathbf{${(alphas[i]*100).toFixed(1)}\\%}`).join(', \\qquad '), true)}</div></div>
            <div class="viz-step-row ${step === 2 ? 'is-hi' : ''}"><span class="viz-step-lbl">3. Context</span><div class="viz-step-math">${renderTex(`\\text{Context} = \\sum_{i=1}^{3} \\alpha_i \\mathbf{v}_i = \\mathbf{\\big[${ctx0.toFixed(3)},\\; ${ctx1.toFixed(3)}\\big]}`, true)}</div></div>
          </div>
        </div>`;
      el.querySelectorAll('[data-k]').forEach(i => i.addEventListener('change', () => { state[i.dataset.k] = parseFloat(i.value) || 0; render(); }));
      bindStepPlayer(el, 3, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  /* =====================================================================
   * 15. GAN MINIMAX LOSS (▶ Chạy / ⏸ Dừng + Chọn bước)
   * ===================================================================== */
  function mountGANWorked(el) {
    const CODE = [
      'def gan_loss_step(D_real, D_fake):',
      '    loss_D = -(np.log(D_real) + np.log(1 - D_fake)) # 1. Train D',
      '    loss_G = -np.log(D_fake)                        # 2. Train G'
    ];
    const state = { step: -1, playing: false, timer: null, dr: 0.90, df: 0.20 };
    const stepLabels = ['Bước 1: Train Discriminator', 'Bước 2: Train Generator'];

    const render = () => {
      const { dr, df, step, playing } = state;
      const lD = -(Math.log(dr) + Math.log(1 - df)), lG = -Math.log(df);
      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head"><div><span class="viz-badge">Minh họa</span><h4>GAN · Tính Hàm mất mát Generator vs Discriminator</h4></div></div>
          <div class="viz-inputs-grid">
            <label>D(x) ảnh thật <input type="number" step="0.05" min="0.05" max="0.99" data-k="dr" value="${dr}"></label>
            <label>D(G(z)) ảnh giả <input type="number" step="0.05" min="0.05" max="0.99" data-k="df" value="${df}"></label>
          </div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('gan_loss.py', CODE, step < 0 ? -1 : step + 2, step < 0 ? 'Sẵn sàng · Bấm ▶ để chạy từng dòng code' : (step === 0 ? `Bước 1 · Loss Discriminator L_D = ${lD.toFixed(4)}` : `Bước 2 · Loss Generator L_G = ${lG.toFixed(4)}`))}
          <div class="viz-worked-body">
            <div class="viz-step-row ${step === 0 ? 'is-hi' : ''}"><span class="viz-step-lbl">1. Loss D</span><div class="viz-step-math">${renderTex(`L_D = -\\big[\\ln(${dr.toFixed(2)}) + \\ln(1 - ${df.toFixed(2)})\\big] = \\mathbf{${lD.toFixed(4)}}`, true)}</div></div>
            <div class="viz-step-row ${step === 1 ? 'is-hi' : ''}"><span class="viz-step-lbl">2. Loss G</span><div class="viz-step-math">${renderTex(`L_G = -\\ln(${df.toFixed(2)}) = \\mathbf{${lG.toFixed(4)}}`, true)}</div></div>
          </div>
        </div>`;
      el.querySelectorAll('[data-k]').forEach(i => i.addEventListener('change', () => { state[i.dataset.k] = Math.min(0.99, Math.max(0.01, parseFloat(i.value) || 0.5)); render(); }));
      bindStepPlayer(el, 2, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  /* =====================================================================
   * 16. RECOMMENDATION và ANOMALY DETECTION (▶ Chạy / ⏸ Dừng + Chọn bước)
   * ===================================================================== */
  function mountRecSysAnomaly(el) {
    const CODE = [
      'def gaussian_anomaly(x, mu, sigma, eps=0.02):',
      '    prob = norm_pdf(x, mu, sigma)           # 1. Tính xác suất p(x)',
      '    is_anomaly = prob < eps                 # 2. So sánh ngưỡng ε'
    ];
    const state = { step: -1, playing: false, timer: null, x: 14.5, mu: 10.0, sd: 1.5, eps: 0.02 };
    const stepLabels = ['Bước 1: Tính p(x)', 'Bước 2: So sánh ε'];

    const render = () => {
      const { x, mu, sd, eps, step, playing } = state;
      const p = (1 / (Math.sqrt(2 * Math.PI) * sd)) * Math.exp(-((x - mu) ** 2) / (2 * sd * sd));
      const anom = p < eps;
      el.innerHTML = `
        <div class="viz-card viz-paper">
          <div class="viz-head"><div><span class="viz-badge">Minh họa</span><h4>Anomaly Detection (Gaussian) · Tính xác suất p(x) và Ngưỡng ε</h4></div></div>
          <div class="viz-inputs-grid">
            <label>x <input type="number" step="0.5" data-k="x" value="${x}"></label>
            <label>μ <input type="number" step="0.5" data-k="mu" value="${mu}"></label>
            <label>σ <input type="number" step="0.2" min="0.2" data-k="sd" value="${sd}"></label>
            <label>ε <input type="number" step="0.005" min="0.001" data-k="eps" value="${eps}"></label>
          </div>
          ${renderStepControls(stepLabels, step, playing, state.loop, state.speed || 1)}
          ${renderMacCode('anomaly_gaussian.py', CODE, step < 0 ? -1 : step + 2, step < 0 ? 'Sẵn sàng · Bấm ▶ để chạy từng dòng code' : (step === 0 ? `Bước 1 · p(${x}) = ${p.toFixed(5)}` : `Bước 2 · ${anom ? 'Cảnh báo BẤT THƯỜNG!' : 'Mẫu bình thường ✓'}`))}
          <div class="viz-worked-body">
            <div class="viz-step-row ${step === 0 ? 'is-hi' : ''}"><span class="viz-step-lbl">1. Tính p(x)</span><div class="viz-step-math">${renderTex(`p(${x}) = \\frac{1}{\\sqrt{2\\pi}\\cdot ${sd}} \\exp\\!\\left(-\\frac{(${x} - ${mu})^2}{2\\cdot ${sd}^2}\\right) = \\mathbf{${p.toFixed(5)}}`, true)}</div></div>
            <div class="viz-step-row ${step === 1 ? 'is-hi' : ''}"><span class="viz-step-lbl">2. Kết luận</span><div class="viz-step-math"><div class="viz-summary-pill">${anom ? `⚠ p(x) = ${p.toFixed(5)} < ${eps} → BẤT THƯỜNG` : `✓ p(x) = ${p.toFixed(5)} ≥ ${eps} → Bình thường`}</div></div></div>
          </div>
        </div>`;
      el.querySelectorAll('[data-k]').forEach(i => i.addEventListener('change', () => { state[i.dataset.k] = parseFloat(i.value) || 0.1; render(); }));
      bindStepPlayer(el, 2, () => state, s => { state.step = s; }, render);
    };
    render();
  }

  function mountAll(rootEl) {
    rootEl.querySelectorAll('[data-viz]').forEach(el => {
      const id = el.dataset.viz;
      if (id === 'linear-model-loss') mountLinearModelLoss(el);
      else if (id === 'gradient-descent' || id === 'linear-gd') mountGradientDescent(el);
      else if (id === 'matrix-ops') mountMatrixOps(el);
      else if (id === 'loss-l1-l2') mountLossL1L2(el);
      else if (id === 'normal-eq') mountNormalEq(el);
      else if (id === 'sigmoid-worked') mountSigmoidWorked(el);
      else if (id === 'backprop-worked') mountBackpropWorked(el);
      else if (id === 'cnn-inside') mountInsideCNN(el);
      else if (id === 'nn-xor') mountNNXor(el);
      else if (id === 'activation-lab') mountActivationLab(el);
      else if (id === 'svm-worked') mountSVMWorked(el);
      else if (id === 'kmeans-pca') mountKMeansPCA(el);
      else if (id === 'rnn-lstm') mountRNNLSTM(el);
      else if (id === 'attention-worked') mountAttentionWorked(el);
      else if (id === 'gan-worked') mountGANWorked(el);
      else if (id === 'recsys-anomaly') mountRecSysAnomaly(el);
    });
  }

  window.MLVisualizers = { mountAll };
})();
