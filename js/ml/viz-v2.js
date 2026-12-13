/* =========================================================================
 * ML STUDY – HỆ THỐNG MINH HỌA TRỰC QUAN TƯƠNG TÁC 100% NỘI BỘ (js/ml/viz-v2.js)
 * - Kết hợp các bộ mô phỏng mã nguồn mở đã tải về chạy nội bộ (assets/labs/*)
 *   cùng 19 phòng thí nghiệm tương tác trực tiếp trên trình duyệt (Canvas 60fps + SVG + KaTeX)
 * - Không phụ thuộc hay nhúng trang web ngoài · Không hiển thị nhãn nguồn ngoài
 * ========================================================================= */
(function () {
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const isEn = () => document.documentElement.lang === 'en';
  const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';
  const L = (vi, en) => (isEn() && en) ? en : vi;

  function tex(str, display = false) {
    if (window.katex) {
      try { return window.katex.renderToString(str, { displayMode: display, throwOnError: false }); }
      catch {}
    }
    return `<code>${esc(str)}</code>`;
  }

  function themeColors() {
    return isDark()
      ? { bg: '#0d1117', grid: '#21262d', axis: '#6e7681', text: '#e6edf3', muted: '#8b949e', blue: '#58a6ff', orange: '#f0883e', green: '#3fb950', red: '#f85149', purple: '#bc8cff' }
      : { bg: '#ffffff', grid: '#eef2f6', axis: '#94a3b8', text: '#0f172a', muted: '#64748b', blue: '#0284c7', orange: '#d97706', green: '#0d9488', red: '#dc2626', purple: '#6366f1' };
  }

  function solveLinear(A, b) {
    const n = b.length;
    const M = A.map((row, i) => [...row, b[i]]);
    for (let col = 0; col < n; col++) {
      let piv = col;
      for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      [M[col], M[piv]] = [M[piv], M[col]];
      const diag = M[col][col] || 1e-9;
      for (let j = col; j <= n; j++) M[col][j] /= diag;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const f = M[r][col];
        for (let j = col; j <= n; j++) M[r][j] -= f * M[col][j];
      }
    }
    return M.map(r => r[n]);
  }

  const CATALOG = [
    { id: 'vec-proj-norm', cat: 'math', lessonId: 'bai-2d',
      title: 'Phép chiếu Vector, Tích vô hướng và Chuẩn L₁ / L₂',
      titleEn: 'Vector Projection, Dot Product and L₁ / L₂ Norms' },
    { id: 'prob-seeing', cat: 'math', lessonId: 'bai-2g',
      title: 'Không gian mẫu và Xác suất tương tác trực quan',
      titleEn: 'Interactive Sample Space and Probability' },
    { id: 'bayes-seeing', cat: 'math', lessonId: 'd2l-24-3',
      title: 'Cập nhật Hậu nghiệm và Suy luận Bayes tương tác',
      titleEn: 'Interactive Bayesian Posterior Inference' },
    { id: 'linreg-gd', cat: 'basics', lessonId: 'bai-3',
      title: 'Linear Regression: Hạ Gradient (GD) và Bình phương tối thiểu (OLS)',
      titleEn: 'Linear Regression: Gradient Descent and Ordinary Least Squares' },
    { id: 'bias-var', cat: 'basics', lessonId: 'bai-2-6',
      title: 'Đánh đổi Bias–Variance và Điều chuẩn Đa thức Ridge L₂',
      titleEn: 'Bias–Variance Tradeoff and Polynomial Ridge Regularization' },
    { id: 'logreg-roc', cat: 'basics', lessonId: 'bai-4',
      title: 'Logistic Sigmoid, Ngưỡng phân loại τ và Đường cong ROC/AUC',
      titleEn: 'Logistic Sigmoid, Decision Threshold τ and ROC/AUC' },
    { id: 'svm-margin', cat: 'classical', lessonId: 'bai-4b',
      title: 'Support Vector Machine (SVM): Lề cực đại và Kernel RBF',
      titleEn: 'Support Vector Machine: Maximum Margin and RBF Kernel' },
    { id: 'kmeans-pca', cat: 'classical', lessonId: 'bai-4c',
      title: 'Phân cụm K-Means (Voronoi) và Giảm chiều PCA',
      titleEn: 'K-Means Clustering (Voronoi) and PCA Projection' },
    { id: 'knn-voronoi', cat: 'classical', lessonId: 'cs-27-14',
      title: 'K-Nearest Neighbors (KNN): Láng giềng và Bầu chọn khoảng cách',
      titleEn: 'K-Nearest Neighbors (KNN): Interactive Distance Voting' },
    { id: 'dtree-split', cat: 'classical', lessonId: 'cs-27-15',
      title: 'Decision Tree: Phân hoạch không gian 2D và Độ tinh khiết Gini / Entropy',
      titleEn: 'Decision Tree: Axis-Aligned Splits and Gini / Entropy Impurity' },
    { id: 'mlp-playground', cat: 'basics', lessonId: 'bai-5',
      title: 'Mạng Nơ-ron Đa tầng (Neural Network Playground nội bộ)',
      titleEn: 'Multi-Layer Neural Network Interactive Playground' },
    { id: 'backprop-dag', cat: 'basics', lessonId: 'bai-6',
      title: 'Lan truyền ngược (Backpropagation) và Đồ thị tính toán Autograd',
      titleEn: 'Backpropagation and Computational Graph (Autograd)' },
    { id: 'opt-race', cat: 'advanced', lessonId: 'bai-12b',
      title: 'So sánh quỹ đạo hội tụ: SGD · Momentum · RMSProp · AdamW',
      titleEn: 'Optimizer Trajectory Race: SGD · Momentum · RMSProp · AdamW' },
    { id: 'conv2d-pool', cat: 'vision', lessonId: 'bai-8',
      title: 'Mạng Tích chập CNN và Bộ lọc trượt Conv2D / Pooling',
      titleEn: 'Convolutional Neural Network (CNN) and Sliding Kernel' },
    { id: 'rnn-lstm-gates', cat: 'basics', lessonId: 'bai-17',
      title: 'Cơ chế Cổng RNN / LSTM / GRU và Dòng trạng thái tế bào',
      titleEn: 'RNN / LSTM / GRU Gate Valves and Cell State Flow' },
    { id: 'attn-matrix', cat: 'advanced', lessonId: 'bai-19b',
      title: 'Ma trận Self-Attention và Mặt nạ nhân quả (Transformer)',
      titleEn: 'Scaled Dot-Product Self-Attention and Causal Mask' },
    { id: 'llm-arch', cat: 'advanced', lessonId: 'd2l-11-2',
      title: 'Kiến trúc LLM Decoder và Lấy mẫu Nhiệt độ T / Top-p',
      titleEn: 'LLM Decoder Pipeline and Temperature / Top-p Sampling' },
    { id: 'gan-lab', cat: 'advanced', lessonId: 'bai-20',
      title: 'Mạng Sinh Đối kháng (GAN): Động lực học Generator vs Discriminator',
      titleEn: 'Generative Adversarial Network: Generator vs Discriminator Dynamics' },
    { id: 'diff-flow', cat: 'advanced', lessonId: 'bai-22b',
      title: 'Mô hình Khuếch tán (Diffusion) và Quỹ đạo Flow Matching',
      titleEn: 'Diffusion Noising Process and Flow Matching Transport' },
    { id: 'embed-proj', cat: 'advanced', lessonId: 'd2l-18-1',
      title: 'Không gian Vector Nhúng 3D (Word2Vec · Cosine · Phép loại suy)',
      titleEn: '3D Word Embedding Space (Cosine Neighbors and Vector Analogies)' },
    { id: 'gp-posterior', cat: 'advanced', lessonId: 'd2l-28-3',
      title: 'Hậu nghiệm Quá trình Gauss (Gaussian Process ±2σ)',
      titleEn: 'Gaussian Process Posterior (±2σ Uncertainty Band)' },
    { id: 'shap-whatif', cat: 'classical', lessonId: 'd2l-3-6',
      title: 'Giải thích Mô hình: Biểu đồ thác SHAP và Phân tích Đối chứng What-If',
      titleEn: 'Model Interpretability: SHAP Attribution Waterfall and Counterfactuals' }
  ];

  const LESSON_TO_VIZ = {
    'bai-2d': 'vec-proj-norm',
    'd2l-21-1': 'vec-proj-norm',
    'bai-2e': 'opt-race',
    'bai-2f': 'backprop-dag',
    'bai-6': 'backprop-dag',
    'bai-2g': 'prob-seeing',
    'd2l-24-1': 'prob-seeing',
    'd2l-24-3': 'bayes-seeing',
    'bai-3': 'linreg-gd',
    'bai-2-3': 'linreg-gd',
    'bai-2-5': 'linreg-gd',
    'bai-2-6': 'bias-var',
    'd2l-3-5': 'bias-var',
    'd2l-4-5': 'bias-var',
    'bai-4': 'logreg-roc',
    'bai-4d': 'logreg-roc',
    'bai-3-4': 'logreg-roc',
    'bai-5': 'mlp-playground',
    'd2l-4-4': 'mlp-playground',
    'd2l-4-6': 'mlp-playground',
    'bai-7': 'conv2d-pool',
    'bai-8': 'conv2d-pool',
    'bai-9': 'conv2d-pool',
    'd2l-6-5': 'conv2d-pool',
    'd2l-6-6': 'conv2d-pool',
    'bai-9b': 'conv2d-pool',
    'bai-16': 'rnn-lstm-gates',
    'bai-17': 'rnn-lstm-gates',
    'd2l-8-4': 'rnn-lstm-gates',
    'd2l-8-5': 'rnn-lstm-gates',
    'd2l-12-1': 'rnn-lstm-gates',
    'bai-12b': 'opt-race',
    'd2l-9-2': 'opt-race',
    'd2l-9-4': 'opt-race',
    'd2l-9-5': 'opt-race',
    'bai-19': 'attn-matrix',
    'bai-19b': 'attn-matrix',
    'd2l-10-3': 'attn-matrix',
    'bai-14-1': 'llm-arch',
    'd2l-11-2': 'llm-arch',
    'd2l-11-3': 'llm-arch',
    'bai-20': 'gan-lab',
    'bai-21': 'gan-lab',
    'bai-22': 'gan-lab',
    'd2l-16-2': 'gan-lab',
    'bai-22b': 'diff-flow',
    'd2l-17-2': 'diff-flow',
    'd2l-18-1': 'embed-proj',
    'd2l-18-4': 'embed-proj',
    'd2l-18-7': 'embed-proj',
    'bai-4b': 'svm-margin',
    'bai-4c': 'kmeans-pca',
    'd2l-21-2': 'kmeans-pca',
    'cs-27-14': 'knn-voronoi',
    'cs-27-15': 'dtree-split',
    'cs-27-16': 'dtree-split',
    'd2l-3-6': 'shap-whatif',
    'd2l-4-7': 'shap-whatif',
    'd2l-28-1': 'gp-posterior',
    'd2l-28-3': 'gp-posterior'
  };

  let activeTimers = [];
  function clearTimers() {
    activeTimers.forEach(t => {
      if (t && typeof t === 'object' && t.isRaf) cancelAnimationFrame(t.id);
      else { clearInterval(t); cancelAnimationFrame(t); }
    });
    activeTimers = [];
  }

  function frameHtml(item, bodyHtml, extraToolsHtml = '') {
    return `
      <div class="v2-card stv-embed-card" data-v2-id="${esc(item.id)}">
        <div class="stv-embed-bar">
          <div class="stv-embed-meta">
            <span class="v2-eyebrow">${L('MINH HỌA TRỰC QUAN TƯƠNG TÁC', 'INTERACTIVE VISUALIZATION')}</span>
            <h4 class="stv-embed-title">${esc(L(item.title, item.titleEn))}</h4>
          </div>
          <div class="stv-head-tools">
            ${extraToolsHtml}
            <button type="button" class="stv-fold-btn" data-stv-fold title="${L('Thu gọn / Mở rộng', 'Collapse / Expand')}">▾</button>
          </div>
        </div>
        <div class="stv-embed-body">
          ${bodyHtml}
        </div>
      </div>`;
  }

  function bindCardChrome(container) {
    const card = container.querySelector('.stv-embed-card');
    if (!card) return;
    card.querySelector('[data-stv-fold]')?.addEventListener('click', ev => {
      const collapsed = card.classList.toggle('is-collapsed');
      ev.currentTarget.textContent = collapsed ? '▸' : '▾';
    });
    card.querySelector('[data-stv-full]')?.addEventListener('click', () => {
      const wrap = card.querySelector('.stv-iframe-wrap') || card;
      if (document.fullscreenElement) document.exitFullscreen?.();
      else wrap.requestFullscreen?.().catch(() => {});
    });
    card.querySelector('[data-stv-reload]')?.addEventListener('click', () => {
      const ifr = card.querySelector('.stv-live-iframe');
      if (ifr) ifr.src = ifr.src;
    });
  }

  /* Helper cho các bộ mô phỏng mã nguồn mở đã tải sẵn về thư mục nội bộ assets/labs/* */
  function mountLocalBundle(el, item, tabs, heightPx = 640) {
    let idx = 0;
    const render = () => {
      const cur = tabs[idx];
      const tabsBar = tabs.length > 1
        ? `<div class="stv-src-tabs" role="tablist">
            ${tabs.map((t, i) => `<button type="button" class="stv-src-tab ${i === idx ? 'active' : ''}" data-ltab="${i}">${esc(L(t.labelVi, t.labelEn))}</button>`).join('')}
          </div>`
        : '';
      if (cur.localUrl) {
        const tools = `
          <button type="button" class="stv-tool-btn" data-stv-reload title="${L('Đặt lại mô phỏng', 'Reset simulation')}">⟳</button>
          <button type="button" class="stv-tool-btn" data-stv-full title="${L('Toàn màn hình', 'Fullscreen')}">⛶</button>`;
        el.innerHTML = frameHtml(item, `
          ${tabsBar}
          <div class="stv-iframe-wrap" style="height:${heightPx}px">
            <iframe class="stv-live-iframe" src="${esc(cur.localUrl)}" title="${esc(L(item.title, item.titleEn))}" loading="lazy"></iframe>
          </div>
        `, tools);
        bindCardChrome(el);
      } else if (typeof cur.mountFn === 'function') {
        el.innerHTML = frameHtml(item, `${tabsBar}<div class="stv-native-slot"></div>`);
        bindCardChrome(el);
        cur.mountFn(el.querySelector('.stv-native-slot'), item, true);
      }
      el.querySelectorAll('[data-ltab]').forEach(btn => {
        btn.addEventListener('click', () => {
          clearTimers();
          idx = Number(btn.dataset.ltab) || 0;
          render();
        });
      });
    };
    render();
  }

  function wrapBody(el, item, innerHtml, inlineOnly) {
    if (inlineOnly) {
      el.innerHTML = innerHtml;
    } else {
      el.innerHTML = frameHtml(item, innerHtml);
      bindCardChrome(el);
    }
  }

  /* ==================== 1. PROBABILITY & BAYESIAN (LOCAL SEEING THEORY BUNDLE) ==================== */
  function mountProbSeeing(el, item) {
    mountLocalBundle(el, item, [
      { labelVi: 'Xác suất cơ bản & Không gian mẫu', labelEn: 'Basic Probability & Sample Space', localUrl: './assets/labs/seeing-theory/basic-probability/index.html' },
      { labelVi: 'Xác suất hợp & Có điều kiện P(A|B)', labelEn: 'Compound & Conditional Probability', localUrl: './assets/labs/seeing-theory/compound-probability/index.html' }
    ], 620);
  }

  function mountBayesSeeing(el, item) {
    mountLocalBundle(el, item, [
      { labelVi: 'Suy luận Bayes & Cập nhật hậu nghiệm', labelEn: 'Bayesian Inference', localUrl: './assets/labs/seeing-theory/bayesian-inference/index.html' }
    ], 620);
  }

  /* ==================== 2. MLP PLAYGROUND (LOCAL TENSORFLOW PLAYGROUND BUNDLE) ==================== */
  function mountMlpPlayground(el, item) {
    mountLocalBundle(el, item, [
      { labelVi: 'Bàn thí nghiệm Mạng Nơ-ron Đa tầng', labelEn: 'Neural Network Playground', localUrl: './assets/labs/tf-playground/index.html' }
    ], 660);
  }

  /* ==================== 3. CNN EXPLAINER (LOCAL TINY-VGG BUNDLE + KERNEL MATRIX) ==================== */
  function mountConv2dNative(el, item, inlineOnly) {
    const img = [
      [0, 0, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 1, 0, 0, 1, 0],
      [0, 1, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 0, 0]
    ];
    const KERNELS = {
      sobelX: { name: L('Sobel X (Phát hiện cạnh dọc)', 'Sobel X (Vertical Edge)'), k: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]] },
      sobelY: { name: L('Sobel Y (Phát hiện cạnh ngang)', 'Sobel Y (Horizontal Edge)'), k: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]] },
      sharpen: { name: L('Sharpen (Làm sắc nét)', 'Sharpen'), k: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
      blur: { name: L('Box Blur (Làm trơn)', 'Box Blur'), k: [[1, 1, 1], [1, 1, 1], [1, 1, 1]] }
    };
    let kKey = 'sobelX', pos = 0, timer = null;
    wrapBody(el, item, `
      <div class="v2-toolbar">
        <select id="cvSel" class="v2-sel">${Object.entries(KERNELS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select>
        <button type="button" class="v2-btn v2-btn-pri" id="cvPlay">▶ ${L('Chạy trượt', 'Animate')}</button>
        <button type="button" class="v2-btn" id="cvStep">⏭ ${L('Ô kế', 'Next cell')}</button>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><svg class="v2-svg" id="cvSvg" viewBox="0 0 460 220"></svg></div>
        <div class="v2-panel">
          <div class="v2-math" id="cvMath"></div>
          <div class="v2-metrics" id="cvMet"></div>
        </div>
      </div>
      <div class="v2-foot" id="cvFoot"></div>
    `, inlineOnly);
    const render = () => {
      const C = themeColors();
      const K = KERNELS[kKey].k;
      const out = Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => {
        let s = 0;
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += img[r + i][c + j] * K[i][j];
        return s;
      }));
      const cr = Math.floor(pos / 4), cc = pos % 4;
      const cell = 28;
      let svg = `<rect width="460" height="220" fill="${C.bg}" rx="8"/>`;
      svg += `<text x="98" y="20" text-anchor="middle" fill="${C.text}" font-size="11" font-weight="700">Input (6×6)</text>`;
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
        const inWin = r >= cr && r < cr + 3 && c >= cc && c < cc + 3;
        svg += `<rect x="${14 + c * cell}" y="${28 + r * cell}" width="${cell - 2}" height="${cell - 2}" rx="3" fill="${img[r][c] ? (inWin ? '#bae6fd' : '#e2e8f0') : C.bg}" stroke="${inWin ? C.blue : C.grid}" stroke-width="${inWin ? 1.8 : 1}"/>`;
        svg += `<text x="${14 + c * cell + 13}" y="${28 + r * cell + 18}" text-anchor="middle" fill="${img[r][c] ? '#0f172a' : C.muted}" font-size="11" font-weight="600">${img[r][c]}</text>`;
      }
      svg += `<text x="242" y="50" text-anchor="middle" fill="${C.orange}" font-size="11" font-weight="700">Kernel (3×3)</text>`;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        svg += `<rect x="${202 + j * 26}" y="${60 + i * 26}" width="24" height="24" rx="3" fill="#fff7ed" stroke="${C.orange}"/>`;
        svg += `<text x="${202 + j * 26 + 12}" y="${60 + i * 26 + 16}" text-anchor="middle" fill="#7c2d12" font-size="10.5" font-weight="700">${K[i][j]}</text>`;
      }
      svg += `<text x="366" y="34" text-anchor="middle" fill="${C.green}" font-size="11" font-weight="700">Feature Map (4×4)</text>`;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const isCur = r === cr && c === cc;
        svg += `<rect x="${306 + c * 30}" y="${46 + r * 30}" width="28" height="28" rx="4" fill="${isCur ? '#dcfce7' : C.bg}" stroke="${isCur ? C.green : C.axis}" stroke-width="${isCur ? 2.2 : 1}"/>`;
        svg += `<text x="${306 + c * 30 + 14}" y="${46 + r * 30 + 19}" text-anchor="middle" fill="${isCur ? '#14532d' : C.text}" font-size="11" font-weight="700">${out[r][c]}</text>`;
      }
      el.querySelector('#cvSvg').innerHTML = svg;
      el.querySelector('#cvMath').innerHTML = tex(`Y[${cr}, ${cc}] = \\sum_{i,j} X[${cr}+i, ${cc}+j]\\,K[i,j] = ${out[cr][cc]}`, true);
      el.querySelector('#cvMet').innerHTML = `
        <div><span>${L('Vị trí', 'Pos')}</span><strong>(${cr}, ${cc})</strong></div>
        <div><span>${L('Giá trị', 'Output')}</span><strong>${out[cr][cc]}</strong></div>
        <div><span>MaxPool 2×2</span><strong>${Math.max(out[0][0], out[0][1], out[1][0], out[1][1])}</strong></div>`;
      el.querySelector('#cvFoot').textContent = L(
        'Mỗi ô Feature Map là tổng tích chập giữa vùng ảnh 3×3 đang sáng màu xanh và ma trận lọc Kernel 3×3.',
        'Each Feature Map cell equals the inner product between the highlighted 3×3 input patch and the 3×3 kernel.'
      );
    };
    el.querySelector('#cvSel').addEventListener('change', e => { kKey = e.target.value; render(); });
    el.querySelector('#cvStep').addEventListener('click', () => { pos = (pos + 1) % 16; render(); });
    el.querySelector('#cvPlay').addEventListener('click', btn => {
      if (timer) { clearInterval(timer); timer = null; btn.target.textContent = `▶ ${L('Chạy trượt', 'Animate')}`; return; }
      btn.target.textContent = `⏸ ${L('Dừng', 'Pause')}`;
      timer = setInterval(() => { pos = (pos + 1) % 16; render(); }, 480);
      activeTimers.push(timer);
    });
    render();
  }

  function mountConv2d(el, item) {
    mountLocalBundle(el, item, [
      { labelVi: 'Kiến trúc Tiny-VGG tương tác đầy đủ', labelEn: 'Full Interactive Tiny-VGG CNN', localUrl: './assets/labs/cnn-explainer/index.html' },
      { labelVi: 'Tính toán Tích chập Ma trận 3×3', labelEn: '3×3 Matrix Convolution Step-by-Step', mountFn: mountConv2dNative }
    ], 660);
  }

  /* ==================== 4. VECTOR PROJECTION and L1/L2 ==================== */
  function mountVecProj(el, item) {
    let angX = 18, lenX = 3.2, angY = 64, lenY = 3.0, showBall = true;
    wrapBody(el, item, `
      <div class="v2-grid">
        <div class="v2-stage"><svg class="v2-svg" id="v2VecSvg" viewBox="0 0 420 290"></svg></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>${L('Góc vector x', 'Angle of x')}: <b id="vAx">18°</b></label><input type="range" id="rAx" min="-150" max="150" value="18"></div>
          <div class="v2-ctrl"><label>${L('Góc vector y', 'Angle of y')}: <b id="vAy">64°</b></label><input type="range" id="rAy" min="-150" max="150" value="64"></div>
          <div class="v2-ctrl"><label>${L('Độ dài ||y||₂', 'Length ||y||₂')}: <b id="vLy">3.0</b></label><input type="range" id="rLy" min="1" max="4.2" step="0.1" value="3.0"></div>
          <label class="v2-check"><input type="checkbox" id="cBall" checked> ${L('Hiện hình cầu đơn vị L₁ (thoi) và L₂ (tròn)', 'Show L₁ diamond and L₂ circle')}</label>
          <div class="v2-math" id="vVecMath"></div>
          <div class="v2-metrics" id="vVecMet"></div>
        </div>
      </div>
      <div class="v2-foot" id="vVecNote"></div>
    `);
    const render = () => {
      const C = themeColors();
      const ox = 160, oy = 175, sc = 36;
      const rx = angX * Math.PI / 180, ry = angY * Math.PI / 180;
      const x1 = lenX * Math.cos(rx), x2 = lenX * Math.sin(rx);
      const y1 = lenY * Math.cos(ry), y2 = lenY * Math.sin(ry);
      const dot = x1 * y1 + x2 * y2;
      const cosT = dot / (lenX * lenY);
      const theta = Math.acos(Math.max(-1, Math.min(1, cosT))) * 180 / Math.PI;
      const projScale = dot / (lenX * lenX);
      const p1 = projScale * x1, p2 = projScale * x2;
      const l1y = Math.abs(y1) + Math.abs(y2);
      const toX = v => ox + v * sc, toY = v => oy - v * sc;
      const ballR = 2.0 * sc;
      el.querySelector('#v2VecSvg').innerHTML = `
        <rect width="420" height="290" fill="${C.bg}" rx="8"/>
        <line x1="20" y1="${oy}" x2="400" y2="${oy}" stroke="${C.axis}" stroke-width="1"/>
        <line x1="${ox}" y1="15" x2="${ox}" y2="275" stroke="${C.axis}" stroke-width="1"/>
        ${showBall ? `
          <circle cx="${ox}" cy="${oy}" r="${ballR}" fill="none" stroke="${C.blue}" stroke-opacity="0.35" stroke-dasharray="4 3" stroke-width="1.5"/>
          <polygon points="${ox},${oy - ballR} ${ox + ballR},${oy} ${ox},${oy + ballR} ${ox - ballR},${oy}" fill="none" stroke="${C.orange}" stroke-opacity="0.45" stroke-dasharray="4 3" stroke-width="1.5"/>
        ` : ''}
        <line x1="${toX(y1)}" y1="${toY(y2)}" x2="${toX(p1)}" y2="${toY(p2)}" stroke="${C.muted}" stroke-dasharray="4 3" stroke-width="1.4"/>
        <line x1="${ox}" y1="${oy}" x2="${toX(p1)}" y2="${toY(p2)}" stroke="${C.green}" stroke-width="4" stroke-linecap="round"/>
        <line x1="${ox}" y1="${oy}" x2="${toX(x1)}" y2="${toY(x2)}" stroke="${C.blue}" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="${toX(x1)}" cy="${toY(x2)}" r="4.5" fill="${C.blue}"/>
        <line x1="${ox}" y1="${oy}" x2="${toX(y1)}" y2="${toY(y2)}" stroke="${C.orange}" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="${toX(y1)}" cy="${toY(y2)}" r="4.5" fill="${C.orange}"/>
        <circle cx="${toX(p1)}" cy="${toY(p2)}" r="4" fill="${C.green}"/>
        <text x="${toX(x1) + 8}" y="${toY(x2) - 4}" fill="${C.blue}" font-weight="700" font-size="13">x</text>
        <text x="${toX(y1) + 8}" y="${toY(y2) - 4}" fill="${C.orange}" font-weight="700" font-size="13">y</text>
        <text x="${toX(p1) + 6}" y="${toY(p2) + 15}" fill="${C.green}" font-weight="700" font-size="11.5">proj</text>
      `;
      el.querySelector('#vVecMath').innerHTML = tex(`\\cos\\theta = \\frac{\\mathbf{x}^{\\top}\\mathbf{y}}{\\|\\mathbf{x}\\|_2\\|\\mathbf{y}\\|_2} = ${cosT.toFixed(3)}`, true);
      el.querySelector('#vVecMet').innerHTML = `
        <div><span>xᵀy</span><strong>${dot.toFixed(2)}</strong></div>
        <div><span>θ</span><strong>${theta.toFixed(1)}°</strong></div>
        <div><span>||y||₁ / ||y||₂</span><strong>${l1y.toFixed(2)} / ${lenY.toFixed(2)}</strong></div>`;
      el.querySelector('#vVecNote').textContent = Math.abs(cosT) < 0.08
        ? L('Hai vector gần như trực giao (xᵀy ≈ 0): phép chiếu gần như bằng 0.', 'Nearly orthogonal vectors (xᵀy ≈ 0): projection collapses near zero.')
        : (cosT > 0
          ? L('Góc nhọn (cos θ > 0): hình chiếu màu xanh ngọc cùng chiều với x.', 'Acute angle (cos θ > 0): projection aligns with x.')
          : L('Góc tù (cos θ < 0): hình chiếu ngược chiều với vector x.', 'Obtuse angle (cos θ < 0): projection points opposite to x.'));
    };
    el.querySelector('#rAx').addEventListener('input', e => { angX = +e.target.value; el.querySelector('#vAx').textContent = `${angX}°`; render(); });
    el.querySelector('#rAy').addEventListener('input', e => { angY = +e.target.value; el.querySelector('#vAy').textContent = `${angY}°`; render(); });
    el.querySelector('#rLy').addEventListener('input', e => { lenY = +e.target.value; el.querySelector('#vLy').textContent = lenY.toFixed(1); render(); });
    el.querySelector('#cBall').addEventListener('change', e => { showBall = e.target.checked; render(); });
    render();
  }

  /* ==================== 5. LINEAR REGRESSION (NATIVE GD/OLS + LOCAL REGRESSION LAB) ==================== */
  function mountLinRegNative(el, item, inlineOnly) {
    let pts = [[1, 1.8], [2, 2.7], [3, 3.1], [4, 4.4], [5, 4.9], [6, 6.2], [7, 6.8], [8, 7.6]];
    let w = 0.2, b = 0.5, lr = 0.02, wd = 0.0, step = 0, timer = null;

    wrapBody(el, item, `
      <div class="v2-toolbar">
        <button type="button" class="v2-btn v2-btn-pri" id="lrPlay">▶ ${L('Chạy GD', 'Run GD')}</button>
        <button type="button" class="v2-btn" id="lrStep">⏭ ${L('1 bước', 'Step')}</button>
        <button type="button" class="v2-btn" id="lrReset">↺ ${L('Đặt lại', 'Reset')}</button>
        <span class="v2-hint">${L('Bấm lên mặt phẳng để thêm điểm dữ liệu mới', 'Click canvas to add data points')}</span>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><canvas id="lrCan" width="460" height="290" class="v2-canvas"></canvas></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>${L('Tốc độ học η', 'Learning rate η')}: <b id="vLr">0.02</b></label><input type="range" id="rLr" min="0.003" max="0.045" step="0.001" value="0.02"></div>
          <div class="v2-ctrl"><label>${L('L₂ Weight Decay λ', 'L₂ Weight Decay λ')}: <b id="vWd">0.00</b></label><input type="range" id="rWd" min="0" max="1.5" step="0.05" value="0"></div>
          <div class="v2-math" id="lrMath"></div>
          <div class="v2-metrics" id="lrMet"></div>
        </div>
      </div>
      <div class="v2-foot" id="lrFoot"></div>
    `, inlineOnly);
    const can = el.querySelector('#lrCan'), ctx = can.getContext('2d');
    const computeOLS = () => {
      const n = pts.length;
      const mx = pts.reduce((s, p) => s + p[0], 0) / n;
      const my = pts.reduce((s, p) => s + p[1], 0) / n;
      const num = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0);
      const den = pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0) + wd * n;
      const ow = den ? num / den : 0;
      return { w: ow, b: my - ow * mx };
    };
    const doStep = () => {
      const n = pts.length;
      let gw = 0, gb = 0;
      pts.forEach(([x, y]) => {
        const err = w * x + b - y;
        gw += (2 / n) * err * x;
        gb += (2 / n) * err;
      });
      gw += 2 * wd * w;
      w -= lr * gw;
      b -= lr * gb;
      step++;
    };
    const render = () => {
      const C = themeColors();
      const W = can.width, H = can.height, pad = 34;
      const toX = x => pad + (x / 10) * (W - 2 * pad);
      const toY = y => H - pad - (y / 10) * (H - 2 * pad);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
      for (let i = 0; i <= 10; i += 2) {
        ctx.beginPath(); ctx.moveTo(toX(i), pad); ctx.lineTo(toX(i), H - pad); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(pad, toY(i)); ctx.lineTo(W - pad, toY(i)); ctx.stroke();
      }
      ctx.strokeStyle = C.axis; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(pad, H - pad); ctx.lineTo(W - pad, H - pad); ctx.moveTo(pad, pad); ctx.lineTo(pad, H - pad); ctx.stroke();
      const ols = computeOLS();
      ctx.save(); ctx.strokeStyle = C.green; ctx.setLineDash([6, 4]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(toX(0), toY(ols.b)); ctx.lineTo(toX(10), toY(ols.w * 10 + ols.b)); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = C.orange; ctx.lineWidth = 1; ctx.globalAlpha = 0.45;
      pts.forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(toX(x), toY(y)); ctx.lineTo(toX(x), toY(w * x + b)); ctx.stroke(); });
      ctx.globalAlpha = 1;
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(toX(0), toY(b)); ctx.lineTo(toX(10), toY(w * 10 + b)); ctx.stroke();
      pts.forEach(([x, y]) => {
        ctx.fillStyle = C.orange; ctx.beginPath(); ctx.arc(toX(x), toY(y), 5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = C.bg; ctx.lineWidth = 1.5; ctx.stroke();
      });
      const mse = pts.reduce((s, [x, y]) => s + (w * x + b - y) ** 2, 0) / pts.length;
      el.querySelector('#lrMath').innerHTML = tex(`\\hat{y} = ${w.toFixed(2)}x + ${b.toFixed(2)}`, true);
      el.querySelector('#lrMet').innerHTML = `
        <div><span>${L('Bước', 'Step')}</span><strong>${step}</strong></div>
        <div><span>MSE Loss</span><strong>${mse.toFixed(3)}</strong></div>
        <div><span>OLS w*</span><strong>${ols.w.toFixed(2)}</strong></div>`;
      el.querySelector('#lrFoot').textContent = L(
        'Đường xanh liền: Gradient Descent · Đường xanh ngọc nét đứt: Nghiệm đóng OLS tối ưu.',
        'Solid blue line: Gradient Descent · Dashed teal line: Closed-form OLS optimum.'
      );
    };
    can.addEventListener('click', e => {
      const r = can.getBoundingClientRect();
      const px = (e.clientX - r.left) * (can.width / r.width);
      const py = (e.clientY - r.top) * (can.height / r.height);
      const pad = 34;
      const x = Math.max(0.2, Math.min(9.8, ((px - pad) / (can.width - 2 * pad)) * 10));
      const y = Math.max(0.2, Math.min(9.8, ((can.height - pad - py) / (can.height - 2 * pad)) * 10));
      pts.push([x, y]); render();
    });
    el.querySelector('#rLr').addEventListener('input', e => { lr = +e.target.value; el.querySelector('#vLr').textContent = lr.toFixed(3); });
    el.querySelector('#rWd').addEventListener('input', e => { wd = +e.target.value; el.querySelector('#vWd').textContent = wd.toFixed(2); render(); });
    el.querySelector('#lrStep').addEventListener('click', () => { doStep(); render(); });
    el.querySelector('#lrReset').addEventListener('click', () => {
      if (timer) { clearInterval(timer); timer = null; el.querySelector('#lrPlay').textContent = `▶ ${L('Chạy GD', 'Run GD')}`; }
      w = 0.2; b = 0.5; step = 0; render();
    });
    el.querySelector('#lrPlay').addEventListener('click', btn => {
      if (timer) { clearInterval(timer); timer = null; btn.target.textContent = `▶ ${L('Chạy GD', 'Run GD')}`; return; }
      btn.target.textContent = `⏸ ${L('Dừng', 'Pause')}`;
      timer = setInterval(() => { doStep(); render(); if (step >= 180) { clearInterval(timer); timer = null; btn.target.textContent = `▶ ${L('Chạy GD', 'Run GD')}`; } }, 45);
      activeTimers.push(timer);
    });
    render();
  }

  function mountLinReg(el, item) {
    mountLocalBundle(el, item, [
      { labelVi: 'Hạ Gradient (GD) vs Nghiệm đóng OLS', labelEn: 'Gradient Descent vs Closed-Form OLS', mountFn: mountLinRegNative },
      { labelVi: 'Phân tích Hồi quy & ANOVA tương tác', labelEn: 'Interactive Regression & ANOVA', localUrl: './assets/labs/seeing-theory/regression-analysis/index.html' }
    ], 600);
  }

  /* ==================== 6. LOGISTIC SIGMOID and ROC/AUC ==================== */
  function mountLogRegRoc(el, item) {
    const scores = [
      [0.08, 0], [0.14, 0], [0.21, 0], [0.28, 0], [0.35, 0], [0.42, 1], [0.46, 0],
      [0.52, 1], [0.58, 0], [0.64, 1], [0.71, 1], [0.77, 1], [0.84, 1], [0.91, 1]
    ];
    let tau = 0.50;
    wrapBody(el, item, `
      <div class="v2-grid">
        <div class="v2-stage"><svg class="v2-svg" id="rocSvg" viewBox="0 0 430 270"></svg></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>${L('Ngưỡng phân loại τ', 'Decision threshold τ')}: <b id="vTau">0.50</b></label><input type="range" id="rTau" min="0.05" max="0.95" step="0.01" value="0.50"></div>
          <div class="v2-math">${tex('\\hat{y} = \\mathbb{I}\\big(\\sigma(z) \\ge \\tau\\big)', true)}</div>
          <div class="v2-metrics" id="rocMet"></div>
          <div class="v2-cm" id="rocCm"></div>
        </div>
      </div>
      <div class="v2-foot" id="rocFoot"></div>
    `);
    const render = () => {
      const C = themeColors();
      let tp = 0, fp = 0, fn = 0, tn = 0;
      scores.forEach(([p, y]) => {
        const pred = p >= tau ? 1 : 0;
        if (pred === 1 && y === 1) tp++;
        else if (pred === 1 && y === 0) fp++;
        else if (pred === 0 && y === 1) fn++;
        else tn++;
      });
      const prec = tp + fp ? tp / (tp + fp) : 1;
      const rec = tp + fn ? tp / (tp + fn) : 0;
      const fpr = fp + tn ? fp / (fp + tn) : 0;
      const f1 = prec + rec ? 2 * prec * rec / (prec + rec) : 0;
      const ths = [1.01, ...scores.map(s => s[0]).sort((a, b) => b - a), -0.01];
      const rocPts = ths.map(t => {
        let a = 0, b = 0, c = 0, d = 0;
        scores.forEach(([p, y]) => { const pr = p >= t ? 1 : 0; if (pr && y) a++; else if (pr && !y) b++; else if (!pr && y) c++; else d++; });
        return [b / (b + d), a / (a + c)];
      });
      let auc = 0;
      for (let i = 1; i < rocPts.length; i++) auc += (rocPts[i][0] - rocPts[i - 1][0]) * (rocPts[i][1] + rocPts[i - 1][1]) * 0.5;
      const rx = f => 235 + f * 170, ry = t => 225 - t * 170, sx = p => 25 + p * 170;
      el.querySelector('#rocSvg').innerHTML = `
        <rect width="430" height="270" fill="${C.bg}" rx="8"/>
        <text x="110" y="24" text-anchor="middle" fill="${C.text}" font-size="11.5" font-weight="700">${L('Xác suất σ(z) và Ngưỡng τ', 'Probabilities σ(z) and Threshold τ')}</text>
        <line x1="25" y1="225" x2="195" y2="225" stroke="${C.axis}"/>
        <path d="${Array.from({ length: 40 }, (_, i) => {
          const u = i / 39; const z = (u - 0.5) * 10; const sig = 1 / (1 + Math.exp(-z));
          return `${i ? 'L' : 'M'}${(25 + u * 170).toFixed(1)},${(225 - sig * 170).toFixed(1)}`;
        }).join(' ')}" fill="none" stroke="${C.blue}" stroke-width="2.2"/>
        <line x1="${sx(tau)}" y1="45" x2="${sx(tau)}" y2="225" stroke="${C.red}" stroke-width="2" stroke-dasharray="5 3"/>
        ${scores.map(([p, y]) => `<circle cx="${sx(p)}" cy="${y ? 105 : 175}" r="4.5" fill="${y ? C.green : C.orange}" stroke="${C.bg}" stroke-width="1.2"/>`).join('')}
        <text x="320" y="24" text-anchor="middle" fill="${C.text}" font-size="11.5" font-weight="700">ROC Curve (AUC = ${auc.toFixed(3)})</text>
        <rect x="235" y="55" width="170" height="170" fill="none" stroke="${C.axis}"/>
        <line x1="235" y1="225" x2="405" y2="55" stroke="${C.grid}" stroke-dasharray="4 3"/>
        <path d="${rocPts.map((p, i) => `${i ? 'L' : 'M'}${rx(p[0]).toFixed(1)},${ry(p[1]).toFixed(1)}`).join(' ')}" fill="none" stroke="${C.blue}" stroke-width="2.4"/>
        <circle cx="${rx(fpr)}" cy="${ry(rec)}" r="6" fill="${C.red}" stroke="${C.bg}" stroke-width="2"/>
        <text x="320" y="246" text-anchor="middle" fill="${C.muted}" font-size="10.5">FPR = ${fpr.toFixed(2)} · TPR = ${rec.toFixed(2)}</text>
      `;
      el.querySelector('#rocMet').innerHTML = `
        <div><span>Precision</span><strong>${(prec * 100).toFixed(0)}%</strong></div>
        <div><span>Recall</span><strong>${(rec * 100).toFixed(0)}%</strong></div>
        <div><span>F1 Score</span><strong>${(f1 * 100).toFixed(0)}%</strong></div>`;
      el.querySelector('#rocCm').innerHTML = `<span>TP: <b>${tp}</b></span><span>FP: <b>${fp}</b></span><span>FN: <b>${fn}</b></span><span>TN: <b>${tn}</b></span>`;
      el.querySelector('#rocFoot').textContent = L(
        'Tăng ngưỡng τ làm tăng Precision nhưng giảm Recall; giảm τ giúp bắt nhiều mẫu dương hơn nhưng tăng báo động giả (FP).',
        'Raising τ boosts Precision at the expense of Recall; lowering τ catches more positives while increasing False Positives.'
      );
    };
    el.querySelector('#rTau').addEventListener('input', e => { tau = +e.target.value; el.querySelector('#vTau').textContent = tau.toFixed(2); render(); });
    render();
  }

  /* ==================== 7. BACKPROPAGATION and AUTOGRAD DAG ==================== */
  function mountBackpropDag(el, item) {
    let x = 2.0, w = 1.5, b = -0.5, y = 4.0, step = 6;
    const STEPS = ['1. Forward: u = w·x', '2. Forward: ŷ = u + b', '3. Forward: L = (ŷ − y)²', '4. Backward: ∂L/∂ŷ = 2(ŷ − y)', '5. Backward: ∂L/∂b & ∂L/∂u', '6. Backward: ∂L/∂w = x·∂L/∂u'];
    wrapBody(el, item, `
      <div class="v2-toolbar">
        <button type="button" class="v2-btn v2-btn-pri" id="bpNext">⏭ ${L('Bước tiếp', 'Next step')}</button>
        <button type="button" class="v2-btn" id="bpReset">↺ ${L('Từ đầu', 'Restart')}</button>
        <span class="v2-badge" id="bpStepLbl"></span>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><svg class="v2-svg" id="bpSvg" viewBox="0 0 460 220"></svg></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>w = <b id="vBw">1.5</b></label><input type="range" id="rBw" min="-2" max="4" step="0.1" value="1.5"></div>
          <div class="v2-ctrl"><label>b = <b id="vBb">-0.5</b></label><input type="range" id="rBb" min="-3" max="3" step="0.1" value="-0.5"></div>
          <div class="v2-math" id="bpMath"></div>
          <div class="v2-metrics" id="bpMet"></div>
        </div>
      </div>
      <div class="v2-foot" id="bpFoot"></div>
    `);
    const render = () => {
      const C = themeColors();
      const u = w * x, yhat = u + b, loss = (yhat - y) ** 2;
      const dL_dy = 2 * (yhat - y), dL_du = dL_dy, dL_db = dL_dy, dL_dw = dL_du * x;
      const nodes = [
        { cx: 55, cy: 60, lbl: `x=${x.toFixed(1)}`, act: step === 1 || step === 6 },
        { cx: 55, cy: 150, lbl: `w=${w.toFixed(1)}`, grad: step >= 6 ? `∇w=${dL_dw.toFixed(2)}` : '', act: step === 1 || step === 6 },
        { cx: 165, cy: 105, lbl: step >= 1 ? `u=${u.toFixed(2)}` : 'u=w·x', grad: step >= 5 ? `∇u=${dL_du.toFixed(2)}` : '', act: step === 1 || step === 5 },
        { cx: 280, cy: 105, lbl: step >= 2 ? `ŷ=${yhat.toFixed(2)}` : 'ŷ=u+b', grad: step >= 4 ? `∇ŷ=${dL_dy.toFixed(2)}` : '', act: step === 2 || step === 4 },
        { cx: 398, cy: 105, lbl: step >= 3 ? `L=${loss.toFixed(2)}` : 'L=(ŷ-y)²', grad: step >= 4 ? '∇L=1' : '', act: step === 3 || step === 4 }
      ];
      el.querySelector('#bpSvg').innerHTML = `
        <rect width="460" height="220" fill="${C.bg}" rx="8"/>
        <line x1="86" y1="68" x2="134" y2="96" stroke="${C.blue}" stroke-width="2"/>
        <line x1="86" y1="142" x2="134" y2="114" stroke="${C.blue}" stroke-width="2"/>
        <line x1="200" y1="105" x2="244" y2="105" stroke="${C.blue}" stroke-width="2"/>
        <line x1="316" y1="105" x2="360" y2="105" stroke="${C.blue}" stroke-width="2"/>
        ${step >= 4 ? `<path d="M360,136 C280,185 160,185 88,166" fill="none" stroke="${C.orange}" stroke-width="2" stroke-dasharray="5 3"/>` : ''}
        ${nodes.map(nd => `
          <rect x="${nd.cx - 38}" y="${nd.cy - 22}" width="76" height="44" rx="8" fill="${nd.act ? (step >= 4 ? '#fff7ed' : '#eff6ff') : C.bg}" stroke="${nd.act ? (step >= 4 ? C.orange : C.blue) : C.axis}" stroke-width="${nd.act ? 2.4 : 1.4}"/>
          <text x="${nd.cx}" y="${nd.cy + 4}" text-anchor="middle" fill="${nd.act ? '#0f172a' : C.text}" font-size="11.5" font-weight="700">${nd.lbl}</text>
          ${nd.grad ? `<text x="${nd.cx}" y="${nd.cy + 36}" text-anchor="middle" fill="${C.orange}" font-size="10.5" font-weight="700">${nd.grad}</text>` : ''}
        `).join('')}
      `;
      el.querySelector('#bpStepLbl').textContent = STEPS[Math.max(0, Math.min(5, step - 1))];
      el.querySelector('#bpMath').innerHTML = tex(`\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial \\hat{y}}\\cdot\\frac{\\partial \\hat{y}}{\\partial u}\\cdot\\frac{\\partial u}{\\partial w} = ${dL_dw.toFixed(2)}`, true);
      el.querySelector('#bpMet').innerHTML = `
        <div><span>Loss L</span><strong>${loss.toFixed(2)}</strong></div>
        <div><span>∂L/∂w</span><strong>${dL_dw.toFixed(2)}</strong></div>
        <div><span>∂L/∂b</span><strong>${dL_db.toFixed(2)}</strong></div>`;
      el.querySelector('#bpFoot').textContent = L(
        'Mũi tên xanh: Lan truyền xuôi tính Loss · Đường cam nét đứt: Lan truyền ngược nhân quy tắc dây chuyền (Chain Rule).',
        'Blue edges: Forward evaluation · Dashed orange arc: Reverse-mode automatic differentiation.'
      );
    };
    el.querySelector('#rBw').addEventListener('input', e => { w = +e.target.value; el.querySelector('#vBw').textContent = w.toFixed(1); render(); });
    el.querySelector('#rBb').addEventListener('input', e => { b = +e.target.value; el.querySelector('#vBb').textContent = b.toFixed(1); render(); });
    el.querySelector('#bpNext').addEventListener('click', () => { step = step >= 6 ? 1 : step + 1; render(); });
    el.querySelector('#bpReset').addEventListener('click', () => { step = 1; render(); });
    render();
  }

  /* ==================== 8. OPTIMIZER RACE (SGD / MOMENTUM / RMSPROP / ADAMW) ==================== */
  function mountOptRace(el, item) {
    let lr = 0.14, surface = 'valley', timer = null, step = 0;
    const makeState = () => ({
      sgd:  { x: -3.4, y: 1.5, path: [[-3.4, 1.5]], color: '#dc2626', name: 'SGD' },
      mom:  { x: -3.4, y: 1.5, vx: 0, vy: 0, path: [[-3.4, 1.5]], color: '#d97706', name: 'Momentum' },
      rms:  { x: -3.4, y: 1.5, sx: 0, sy: 0, path: [[-3.4, 1.5]], color: '#6366f1', name: 'RMSProp' },
      adam: { x: -3.4, y: 1.5, mx: 0, my: 0, vx: 0, vy: 0, path: [[-3.4, 1.5]], color: '#0d9488', name: 'AdamW' }
    });
    let st = makeState();
    const grad = (x, y) => surface === 'valley' ? [0.16 * x, 2.2 * y] : [0.5 * x, -0.5 * y + 0.08 * y * y * y];

    wrapBody(el, item, `
      <div class="v2-toolbar">
        <select id="opSurf" class="v2-sel">
          <option value="valley">${L('Thung lũng hẹp (κ = 14)', 'Narrow Ravine (κ = 14)')}</option>
          <option value="saddle">${L('Điểm yên ngựa (Saddle)', 'Saddle Point')}</option>
        </select>
        <button type="button" class="v2-btn v2-btn-pri" id="opPlay">▶ ${L('Chạy so sánh', 'Race')}</button>
        <button type="button" class="v2-btn" id="opReset">↺ ${L('Đặt lại', 'Reset')}</button>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><canvas id="opCan" width="460" height="270" class="v2-canvas"></canvas></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>${L('Tốc độ học η', 'Step size η')}: <b id="vOpLr">0.14</b></label><input type="range" id="rOpLr" min="0.04" max="0.45" step="0.01" value="0.14"></div>
          <div class="v2-math">${tex('\\mathbf{x}_{t} = (1-\\eta\\lambda)\\mathbf{x}_{t-1} - \\eta\\frac{\\hat{\\mathbf{m}}_t}{\\sqrt{\\hat{\\mathbf{v}}_t}+\\epsilon}', true)}</div>
          <div class="v2-legend" id="opLeg"></div>
        </div>
      </div>
      <div class="v2-foot">${L('Quan sát SGD dao động mạnh qua lại hai vách thung lũng trong khi AdamW và Momentum tiến thẳng về cực tiểu (0, 0).', 'Notice SGD oscillating across steep walls while Momentum and AdamW glide smoothly toward (0, 0).')}</div>
    `);
    const can = el.querySelector('#opCan'), ctx = can.getContext('2d');
    const stepAll = () => {
      step++;
      const [gx1, gy1] = grad(st.sgd.x, st.sgd.y);
      st.sgd.x -= lr * gx1; st.sgd.y -= lr * gy1; st.sgd.path.push([st.sgd.x, st.sgd.y]);
      const [gx2, gy2] = grad(st.mom.x, st.mom.y);
      st.mom.vx = 0.85 * st.mom.vx + gx2; st.mom.vy = 0.85 * st.mom.vy + gy2;
      st.mom.x -= lr * st.mom.vx; st.mom.y -= lr * st.mom.vy; st.mom.path.push([st.mom.x, st.mom.y]);
      const [gx3, gy3] = grad(st.rms.x, st.rms.y);
      st.rms.sx = 0.9 * st.rms.sx + 0.1 * gx3 * gx3; st.rms.sy = 0.9 * st.rms.sy + 0.1 * gy3 * gy3;
      st.rms.x -= lr * gx3 / (Math.sqrt(st.rms.sx) + 1e-6); st.rms.y -= lr * gy3 / (Math.sqrt(st.rms.sy) + 1e-6);
      st.rms.path.push([st.rms.x, st.rms.y]);
      const [gx4, gy4] = grad(st.adam.x, st.adam.y);
      st.adam.mx = 0.9 * st.adam.mx + 0.1 * gx4; st.adam.my = 0.9 * st.adam.my + 0.1 * gy4;
      st.adam.vx = 0.99 * st.adam.vx + 0.01 * gx4 * gx4; st.adam.vy = 0.99 * st.adam.vy + 0.01 * gy4 * gy4;
      const mhX = st.adam.mx / (1 - Math.pow(0.9, step)), mhY = st.adam.my / (1 - Math.pow(0.9, step));
      const vhX = st.adam.vx / (1 - Math.pow(0.99, step)), vhY = st.adam.vy / (1 - Math.pow(0.99, step));
      st.adam.x = 0.998 * st.adam.x - lr * mhX / (Math.sqrt(vhX) + 1e-6);
      st.adam.y = 0.998 * st.adam.y - lr * mhY / (Math.sqrt(vhY) + 1e-6);
      st.adam.path.push([st.adam.x, st.adam.y]);
    };
    const render = () => {
      const C = themeColors();
      const W = can.width, H = can.height;
      const toX = x => W / 2 + x * 52, toY = y => H / 2 - y * 52;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
      for (const rad of [0.6, 1.3, 2.2, 3.2]) {
        ctx.beginPath();
        if (surface === 'valley') ctx.ellipse(W / 2, H / 2, rad * 58, rad * 18, 0, 0, Math.PI * 2);
        else { ctx.moveTo(0, H / 2 - rad * 22); ctx.quadraticCurveTo(W / 2, H / 2, W, H / 2 - rad * 22); }
        ctx.stroke();
      }
      ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(toX(0), toY(0), 4, 0, Math.PI * 2); ctx.fill();
      Object.values(st).forEach(o => {
        ctx.strokeStyle = o.color; ctx.lineWidth = 2.2;
        ctx.beginPath();
        o.path.forEach(([px, py], i) => { if (i === 0) ctx.moveTo(toX(px), toY(py)); else ctx.lineTo(toX(px), toY(py)); });
        ctx.stroke();
        ctx.fillStyle = o.color; ctx.beginPath(); ctx.arc(toX(o.x), toY(o.y), 5, 0, Math.PI * 2); ctx.fill();
      });
      el.querySelector('#opLeg').innerHTML = Object.values(st).map(o =>
        `<div><i style="background:${o.color}"></i><span>${o.name}</span><b>(${o.x.toFixed(2)}, ${o.y.toFixed(2)})</b></div>`
      ).join('');
    };
    const reset = () => { if (timer) { clearInterval(timer); timer = null; el.querySelector('#opPlay').textContent = `▶ ${L('Chạy so sánh', 'Race')}`; } step = 0; st = makeState(); render(); };
    el.querySelector('#opSurf').addEventListener('change', e => { surface = e.target.value; reset(); });
    el.querySelector('#rOpLr').addEventListener('input', e => { lr = +e.target.value; el.querySelector('#vOpLr').textContent = lr.toFixed(2); });
    el.querySelector('#opReset').addEventListener('click', reset);
    el.querySelector('#opPlay').addEventListener('click', btn => {
      if (timer) { clearInterval(timer); timer = null; btn.target.textContent = `▶ ${L('Chạy so sánh', 'Race')}`; return; }
      btn.target.textContent = `⏸ ${L('Dừng', 'Pause')}`;
      timer = setInterval(() => { stepAll(); render(); if (step >= 90) { clearInterval(timer); timer = null; btn.target.textContent = `▶ ${L('Chạy so sánh', 'Race')}`; } }, 55);
      activeTimers.push(timer);
    });
    render();
  }

  /* ==================== 9. SELF-ATTENTION and CAUSAL MASK ==================== */
  function mountAttnMatrix(el, item) {
    const tokens = ['The', 'cat', 'sat', 'on', 'mat'];
    const rawScores = [
      [1.4, 0.9, 0.2, 0.1, 0.3],
      [0.6, 1.8, 1.3, 0.3, 0.8],
      [0.2, 1.5, 1.4, 0.9, 1.1],
      [0.1, 0.4, 1.1, 1.3, 1.6],
      [0.3, 1.2, 0.9, 1.3, 1.7]
    ];
    let causal = true, temp = 1.0, activeRow = 2;
    wrapBody(el, item, `
      <div class="v2-grid">
        <div class="v2-stage"><div id="attnGrid" class="v2-attn-wrap"></div></div>
        <div class="v2-panel">
          <label class="v2-check"><input type="checkbox" id="cCausal" checked> ${L('Bật Causal Mask (GPT tự hồi quy)', 'Enable Causal Mask (GPT)')}</label>
          <div class="v2-ctrl"><label>${L('Nhiệt độ τ', 'Temperature τ')}: <b id="vAT">1.0</b></label><input type="range" id="rAT" min="0.3" max="2.5" step="0.1" value="1.0"></div>
          <div class="v2-math">${tex('\\mathrm{softmax}\\!\\left(\\frac{\\mathbf{Q}\\mathbf{K}^{\\top}}{\\tau\\sqrt{d_k}} + \\mathbf{M}\\right)', true)}</div>
          <div class="v2-foot" id="attnInfo" style="margin:0;border:none;padding:0"></div>
        </div>
      </div>
    `);
    const render = () => {
      const weights = rawScores.map((row, r) => {
        const vals = row.map((v, c) => (causal && c > r) ? -1e9 : v / temp);
        const mx = Math.max(...vals);
        const exps = vals.map(v => v < -1e8 ? 0 : Math.exp(v - mx));
        const s = exps.reduce((a, b) => a + b, 0) || 1;
        return exps.map(v => v / s);
      });
      const box = el.querySelector('#attnGrid');
      box.innerHTML = `
        <div class="v2-attn-table">
          <div class="v2-attn-cell v2-attn-hdr">Q \\ K</div>
          ${tokens.map(t => `<div class="v2-attn-cell v2-attn-hdr">${t}</div>`).join('')}
          ${tokens.map((t, r) => `
            <button type="button" class="v2-attn-cell v2-attn-rowhdr ${r === activeRow ? 'active' : ''}" data-ar="${r}">${t}</button>
            ${weights[r].map((w, c) => {
              const masked = causal && c > r;
              const bg = masked ? 'rgba(148,163,184,0.12)' : `rgba(2,132,199,${(0.08 + w * 0.85).toFixed(2)})`;
              const fg = !masked && w > 0.45 ? '#ffffff' : 'inherit';
              return `<div class="v2-attn-cell ${r === activeRow ? 'is-hi' : ''}" style="background:${bg};color:${fg}">${masked ? '−∞' : w.toFixed(2)}</div>`;
            }).join('')}
          `).join('')}
        </div>`;
      box.querySelectorAll('[data-ar]').forEach(b => b.addEventListener('click', () => { activeRow = +b.dataset.ar; render(); }));
      const rowW = weights[activeRow];
      const topK = rowW.map((w, i) => ({ w, t: tokens[i] })).sort((a, b) => b.w - a.w)[0];
      el.querySelector('#attnInfo').textContent = L(
        `Token truy vấn "${tokens[activeRow]}" chú ý mạnh nhất vào "${topK.t}" (${(topK.w * 100).toFixed(0)}%).`,
        `Query token "${tokens[activeRow]}" attends most strongly to "${topK.t}" (${(topK.w * 100).toFixed(0)}%).`
      );
    };
    el.querySelector('#cCausal').addEventListener('change', e => { causal = e.target.checked; render(); });
    el.querySelector('#rAT').addEventListener('input', e => { temp = +e.target.value; el.querySelector('#vAT').textContent = temp.toFixed(1); render(); });
    render();
  }

  /* ==================== 10. SVM MAXIMUM MARGIN and RBF KERNEL ==================== */
  function mountSvm(el, item) {
    let kernel = 'rbf', gamma = 1.6, addClass = 1;
    let pts = [
      [-1.4, -1.2, -1], [-1.0, 1.1, -1], [1.2, -1.1, -1], [1.3, 1.3, -1],
      [-0.2, 0.2, 1], [0.3, -0.3, 1], [-0.4, -0.3, 1], [0.2, 0.5, 1]
    ];
    wrapBody(el, item, `
      <div class="v2-toolbar">
        <select id="svmK" class="v2-sel"><option value="rbf">RBF Kernel (Phi tuyến)</option><option value="linear">Linear SVM</option></select>
        <button type="button" class="v2-btn" id="svmCls">${L('Thêm lớp: +1 (Xanh)', 'Add class: +1 (Blue)')}</button>
        <span class="v2-hint">${L('Bấm đồ thị để thêm điểm dữ liệu', 'Click canvas to add points')}</span>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><canvas id="svmCan" width="440" height="270" class="v2-canvas"></canvas></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>RBF γ: <b id="vSG">1.6</b></label><input type="range" id="rSG" min="0.3" max="4.0" step="0.1" value="1.6"></div>
          <div class="v2-math">${tex('K(\\mathbf{x}, \\mathbf{x}^{\\prime}) = \\exp(-\\gamma\\|\\mathbf{x}-\\mathbf{x}^{\\prime}\\|_2^2)', true)}</div>
          <div class="v2-foot" style="margin:0;border:none;padding:0">${L('RBF Kernel ánh xạ dữ liệu không tách tuyến tính lên không gian chiều cao để phân tách mượt mà.', 'RBF Kernel maps non-linearly separable points into a higher-dimensional feature space.')}</div>
        </div>
      </div>
    `);
    const can = el.querySelector('#svmCan'), ctx = can.getContext('2d');
    const scoreAt = (x, y) => {
      if (kernel === 'linear') {
        const pos = pts.filter(p => p[2] > 0), neg = pts.filter(p => p[2] < 0);
        const mp = [pos.reduce((s, p) => s + p[0], 0) / pos.length, pos.reduce((s, p) => s + p[1], 0) / pos.length];
        const mn = [neg.reduce((s, p) => s + p[0], 0) / neg.length, neg.reduce((s, p) => s + p[1], 0) / neg.length];
        const wx = mp[0] - mn[0], wy = mp[1] - mn[1];
        const mx = (mp[0] + mn[0]) / 2, my = (mp[1] + mn[1]) / 2;
        return wx * (x - mx) + wy * (y - my);
      }
      return pts.reduce((s, [px, py, c]) => s + c * Math.exp(-gamma * ((x - px) ** 2 + (y - py) ** 2)), 0);
    };
    const render = () => {
      const C = themeColors();
      const W = can.width, H = can.height, step = 6;
      const toX = x => W / 2 + x * 90, toY = y => H / 2 - y * 65;
      for (let py = 0; py < H; py += step) {
        for (let px = 0; px < W; px += step) {
          const x = (px - W / 2) / 90, y = (H / 2 - py) / 65;
          const v = scoreAt(x, y);
          const near = Math.abs(v) < 0.08;
          ctx.fillStyle = near ? C.text : (v > 0 ? 'rgba(2,132,199,0.16)' : 'rgba(217,119,6,0.16)');
          ctx.fillRect(px, py, step, step);
        }
      }
      pts.forEach(([x, y, c]) => {
        ctx.fillStyle = c > 0 ? C.blue : C.orange;
        ctx.beginPath(); ctx.arc(toX(x), toY(y), 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
      });
    };
    can.addEventListener('click', e => {
      const r = can.getBoundingClientRect();
      const x = ((e.clientX - r.left) * (can.width / r.width) - can.width / 2) / 90;
      const y = (can.height / 2 - (e.clientY - r.top) * (can.height / r.height)) / 65;
      pts.push([x, y, addClass]); render();
    });
    el.querySelector('#svmK').addEventListener('change', e => { kernel = e.target.value; render(); });
    el.querySelector('#rSG').addEventListener('input', e => { gamma = +e.target.value; el.querySelector('#vSG').textContent = gamma.toFixed(1); render(); });
    el.querySelector('#svmCls').addEventListener('click', btn => {
      addClass = -addClass;
      btn.target.textContent = addClass > 0 ? L('Thêm lớp: +1 (Xanh)', 'Add class: +1 (Blue)') : L('Thêm lớp: −1 (Cam)', 'Add class: −1 (Orange)');
    });
    render();
  }

  /* ==================== 11. K-MEANS VORONOI and PCA ==================== */
  function mountKMeansPca(el, item) {
    const pts = [
      [-1.7, -1.0], [-1.3, -0.7], [-1.5, -1.3], [-1.1, -1.1],
      [0.0, 0.2], [0.3, 0.5], [-0.2, 0.6], [0.2, -0.1],
      [1.5, 1.1], [1.8, 1.4], [1.3, 1.5], [1.7, 0.9]
    ];
    let mode = 'kmeans', k = 3;
    let cents = [[-1.2, 0.8], [0.1, -0.8], [1.4, 0.2]];
    const COLS = ['#0284c7', '#14b8a6', '#6366f1', '#d97706'];
    wrapBody(el, item, `
      <div class="v2-toolbar">
        <select id="kmMode" class="v2-sel"><option value="kmeans">K-Means Clustering (Voronoi)</option><option value="pca">PCA (Trục phương sai chính)</option></select>
        <button type="button" class="v2-btn v2-btn-pri" id="kmStep">⏭ ${L('Bước E/M', 'Step E/M')}</button>
        <button type="button" class="v2-btn" id="kmReset">↺ ${L('Đặt lại', 'Reset')}</button>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><canvas id="kmCan" width="440" height="270" class="v2-canvas"></canvas></div>
        <div class="v2-panel">
          <div class="v2-math" id="kmMath"></div>
          <div class="v2-metrics" id="kmMet"></div>
          <div class="v2-foot" id="kmFoot" style="margin:0;border:none;padding:0"></div>
        </div>
      </div>
    `);
    const can = el.querySelector('#kmCan'), ctx = can.getContext('2d');
    const nearest = (x, y) => {
      let best = 0, bd = 1e9;
      cents.forEach(([cx, cy], i) => { const d = (x - cx) ** 2 + (y - cy) ** 2; if (d < bd) { bd = d; best = i; } });
      return best;
    };
    const render = () => {
      const C = themeColors();
      const W = can.width, H = can.height;
      const toX = x => W / 2 + x * 95, toY = y => H / 2 - y * 70;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      if (mode === 'kmeans') {
        for (let py = 0; py < H; py += 7) for (let px = 0; px < W; px += 7) {
          const idx = nearest((px - W / 2) / 95, (H / 2 - py) / 70);
          ctx.fillStyle = COLS[idx] + '1f';
          ctx.fillRect(px, py, 7, 7);
        }
        let inertia = 0;
        pts.forEach(([x, y]) => {
          const idx = nearest(x, y);
          inertia += (x - cents[idx][0]) ** 2 + (y - cents[idx][1]) ** 2;
          ctx.fillStyle = COLS[idx]; ctx.beginPath(); ctx.arc(toX(x), toY(y), 5.5, 0, Math.PI * 2); ctx.fill();
        });
        cents.forEach(([cx, cy], i) => {
          ctx.fillStyle = COLS[i]; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(toX(cx), toY(cy), 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        el.querySelector('#kmMath').innerHTML = tex('\\min \\sum_{k=1}^{K} \\sum_{\\mathbf{x}_i \\in C_k} \\|\\mathbf{x}_i - \\boldsymbol{\\mu}_k\\|_2^2', true);
        el.querySelector('#kmMet').innerHTML = `<div><span>K</span><strong>${k}</strong></div><div><span>Inertia</span><strong>${inertia.toFixed(2)}</strong></div>`;
        el.querySelector('#kmFoot').textContent = L('Bấm "Bước E/M" để cập nhật tâm cụm μₖ về trung bình các điểm cùng màu.', 'Click "Step E/M" to move centroids μₖ to cluster means.');
      } else {
        const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
        const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
        let sxx = 0, sxy = 0, syy = 0;
        pts.forEach(([x, y]) => { sxx += (x - mx) ** 2; sxy += (x - mx) * (y - my); syy += (y - my) ** 2; });
        const tr = sxx + syy, det = sxx * syy - sxy * sxy;
        const l1 = 0.5 * (tr + Math.sqrt(Math.max(0, tr * tr - 4 * det)));
        const l2 = tr - l1;
        const ang = 0.5 * Math.atan2(2 * sxy, sxx - syy);
        const vx = Math.cos(ang), vy = Math.sin(ang);
        ctx.strokeStyle = C.blue; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(toX(mx - 2.3 * vx), toY(my - 2.3 * vy)); ctx.lineTo(toX(mx + 2.3 * vx), toY(my + 2.3 * vy)); ctx.stroke();
        pts.forEach(([x, y]) => {
          const proj = (x - mx) * vx + (y - my) * vy;
          const px = mx + proj * vx, py = my + proj * vy;
          ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(toX(x), toY(y)); ctx.lineTo(toX(px), toY(py)); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = C.orange; ctx.beginPath(); ctx.arc(toX(x), toY(y), 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(toX(px), toY(py), 3.8, 0, Math.PI * 2); ctx.fill();
        });
        const expVar = 100 * l1 / (l1 + l2);
        el.querySelector('#kmMath').innerHTML = tex('\\mathbf{\\Sigma}\\mathbf{v}_1 = \\lambda_1\\mathbf{v}_1', true);
        el.querySelector('#kmMet').innerHTML = `<div><span>PC1 Var</span><strong>${expVar.toFixed(1)}%</strong></div><div><span>PC2 Var</span><strong>${(100 - expVar).toFixed(1)}%</strong></div>`;
        el.querySelector('#kmFoot').textContent = L('PCA chiếu dữ liệu 2D xuống trục chính PC1 (xanh) giữ lại tối đa phương sai.', 'PCA projects 2D points onto principal axis PC1 maximizing retained variance.');
      }
    };
    el.querySelector('#kmMode').addEventListener('change', e => { mode = e.target.value; render(); });
    el.querySelector('#kmStep').addEventListener('click', () => {
      if (mode !== 'kmeans') return;
      const sums = cents.map(() => [0, 0, 0]);
      pts.forEach(([x, y]) => { const idx = nearest(x, y); sums[idx][0] += x; sums[idx][1] += y; sums[idx][2]++; });
      cents = sums.map((s, i) => s[2] ? [s[0] / s[2], s[1] / s[2]] : cents[i]);
      render();
    });
    el.querySelector('#kmReset').addEventListener('click', () => { cents = [[-1.2, 0.8], [0.1, -0.8], [1.4, 0.2]]; render(); });
    render();
  }

  /* ==================== 12. BIAS-VARIANCE and POLYNOMIAL OVERFITTING ==================== */
  function mountBiasVar(el, item) {
    const train = [[-0.95, -0.45], [-0.7, -0.78], [-0.45, -0.72], [-0.2, -0.35], [0.05, 0.15], [0.3, 0.72], [0.55, 0.88], [0.8, 0.55], [0.95, 0.12]];
    const val = [[-0.82, -0.62], [-0.32, -0.82], [0.18, 0.52], [0.68, 0.78]];
    let deg = 3, lam = 0.001;
    wrapBody(el, item, `
      <div class="v2-grid">
        <div class="v2-stage"><canvas id="bvCan" width="440" height="260" class="v2-canvas"></canvas></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>${L('Bậc đa thức d', 'Polynomial degree d')}: <b id="vBvD">3</b></label><input type="range" id="rBvD" min="1" max="8" value="3"></div>
          <div class="v2-ctrl"><label>${L('Phạt Ridge log₁₀(λ)', 'Ridge log₁₀(λ)')}: <b id="vBvL">-3.0</b></label><input type="range" id="rBvL" min="-6" max="0" step="0.5" value="-3"></div>
          <div class="v2-math">${tex('\\min_{\\mathbf{w}} \\|\\mathbf{\\Phi}\\mathbf{w}-\\mathbf{y}\\|_2^2 + \\lambda\\|\\mathbf{w}\\|_2^2', true)}</div>
          <div class="v2-metrics" id="bvMet"></div>
        </div>
      </div>
      <div class="v2-foot" id="bvFoot"></div>
    `);
    const can = el.querySelector('#bvCan'), ctx = can.getContext('2d');
    const render = () => {
      const C = themeColors();
      const m = deg + 1;
      const XtX = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j && i > 0 ? lam : 0)));
      const Xty = Array(m).fill(0);
      train.forEach(([x, y]) => {
        const phi = Array.from({ length: m }, (_, p) => Math.pow(x, p));
        for (let i = 0; i < m; i++) {
          Xty[i] += phi[i] * y;
          for (let j = 0; j < m; j++) XtX[i][j] += phi[i] * phi[j];
        }
      });
      const w = solveLinear(XtX, Xty);
      const pred = x => w.reduce((s, wi, p) => s + wi * Math.pow(x, p), 0);
      const mse = arr => arr.reduce((s, [x, y]) => s + (pred(x) - y) ** 2, 0) / arr.length;
      const trMse = mse(train), vaMse = mse(val);
      const W = can.width, H = can.height;
      const toX = x => 26 + ((x + 1.05) / 2.1) * (W - 52), toY = y => H / 2 - y * 82;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(20, H / 2); ctx.lineTo(W - 20, H / 2); ctx.stroke();
      ctx.strokeStyle = C.green; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) { const x = -1.0 + i * 0.025, y = Math.sin(x * Math.PI); if (i === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y)); }
      ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) { const x = -1.0 + i * 0.025, y = Math.max(-1.6, Math.min(1.6, pred(x))); if (i === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y)); }
      ctx.stroke();
      train.forEach(([x, y]) => { ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(toX(x), toY(y), 4.5, 0, Math.PI * 2); ctx.fill(); });
      val.forEach(([x, y]) => { ctx.fillStyle = C.orange; ctx.beginPath(); ctx.arc(toX(x), toY(y), 5, 0, Math.PI * 2); ctx.fill(); });
      el.querySelector('#bvMet').innerHTML = `<div><span>Train MSE</span><strong>${trMse.toFixed(4)}</strong></div><div><span>Val MSE</span><strong>${vaMse.toFixed(4)}</strong></div>`;
      el.querySelector('#bvFoot').textContent = deg <= 2
        ? L('Bậc thấp → Underfitting (Bias cao).', 'Low degree → Underfitting (High Bias).')
        : (deg >= 7 && lam < 0.005
          ? L('Bậc cao và phạt nhỏ → Overfitting (Train MSE ≈ 0 nhưng Val MSE vọt lên!).', 'High degree and tiny λ → Overfitting (Train MSE ≈ 0 while Val MSE spikes!).')
          : L('Cân bằng tốt giữa Bias và Variance — đường dự đoán bám sát hàm thật sin(πx).', 'Well-balanced Bias–Variance trade-off closely tracking true sin(πx).'));
    };
    el.querySelector('#rBvD').addEventListener('input', e => { deg = +e.target.value; el.querySelector('#vBvD').textContent = deg; render(); });
    el.querySelector('#rBvL').addEventListener('input', e => { const v = +e.target.value; lam = Math.pow(10, v); el.querySelector('#vBvL').textContent = v.toFixed(1); render(); });
    render();
  }

  /* ==================== 13. GAUSSIAN PROCESS POSTERIOR (±2σ) ==================== */
  function mountGpPosterior(el, item) {
    let obs = [[-2.4, -0.5], [-0.8, 0.9], [0.9, -0.6], [2.2, 0.7]];
    let ell = 1.0, noise = 0.12;
    wrapBody(el, item, `
      <div class="v2-toolbar">
        <button type="button" class="v2-btn" id="gpReset">↺ ${L('Đặt lại điểm', 'Reset points')}</button>
        <span class="v2-hint">${L('Bấm lên đồ thị để thêm điểm quan sát mới', 'Click canvas to add new observations')}</span>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><canvas id="gpCan" width="460" height="270" class="v2-canvas"></canvas></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>Length-scale ℓ: <b id="vGpL">1.0</b></label><input type="range" id="rGpL" min="0.3" max="2.5" step="0.1" value="1.0"></div>
          <div class="v2-ctrl"><label>${L('Nhiễu quan sát σₙ', 'Obs noise σₙ')}: <b id="vGpN">0.12</b></label><input type="range" id="rGpN" min="0.02" max="0.6" step="0.02" value="0.12"></div>
          <div class="v2-math">${tex('\\mu_* = \\mathbf{k}_*^{\\top}(\\mathbf{K}+\\sigma_n^2\\mathbf{I})^{-1}\\mathbf{y}', true)}</div>
          <div class="v2-foot" style="margin:0;border:none;padding:0">${L('Tại các điểm đã quan sát (cam), dải tin cậy ±2σ co hẹp lại; càng xa dữ liệu, bất định càng mở rộng.', 'The ±2σ uncertainty band pinches tightly at observed points and widens in unobserved regions.')}</div>
        </div>
      </div>
    `);
    const can = el.querySelector('#gpCan'), ctx = can.getContext('2d');
    const kRbf = (a, b) => Math.exp(-((a - b) ** 2) / (2 * ell * ell));
    const render = () => {
      const C = themeColors();
      const n = obs.length;
      const K = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => kRbf(obs[i][0], obs[j][0]) + (i === j ? noise * noise : 0)));
      const alpha = solveLinear(K, obs.map(p => p[1]));
      const W = can.width, H = can.height;
      const toX = x => 20 + ((x + 3.5) / 7.0) * (W - 40), toY = y => H / 2 - y * 65;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(20, H / 2); ctx.lineTo(W - 20, H / 2); ctx.stroke();
      const xs = Array.from({ length: 90 }, (_, i) => -3.5 + i * (7.0 / 89));
      const mus = [], stds = [];
      xs.forEach(x => {
        const ks = obs.map(p => kRbf(x, p[0]));
        const mu = ks.reduce((s, ki, i) => s + ki * alpha[i], 0);
        const v = solveLinear(K, ks);
        const variance = Math.max(0.001, 1.0 - ks.reduce((s, ki, i) => s + ki * v[i], 0));
        mus.push(mu); stds.push(Math.sqrt(variance));
      });
      ctx.fillStyle = 'rgba(2,132,199,0.16)';
      ctx.beginPath();
      xs.forEach((x, i) => { const py = toY(mus[i] + 2 * stds[i]); if (i === 0) ctx.moveTo(toX(x), py); else ctx.lineTo(toX(x), py); });
      for (let i = xs.length - 1; i >= 0; i--) ctx.lineTo(toX(xs[i]), toY(mus[i] - 2 * stds[i]));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2.5;
      ctx.beginPath();
      xs.forEach((x, i) => { if (i === 0) ctx.moveTo(toX(x), toY(mus[i])); else ctx.lineTo(toX(x), toY(mus[i])); });
      ctx.stroke();
      obs.forEach(([x, y]) => {
        ctx.fillStyle = C.orange; ctx.beginPath(); ctx.arc(toX(x), toY(y), 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke();
      });
    };
    can.addEventListener('click', e => {
      const r = can.getBoundingClientRect();
      const x = -3.5 + ((e.clientX - r.left) * (can.width / r.width) - 20) / (can.width - 40) * 7.0;
      const y = (can.height / 2 - (e.clientY - r.top) * (can.height / r.height)) / 65;
      if (obs.length < 18) obs.push([x, y]); render();
    });
    el.querySelector('#rGpL').addEventListener('input', e => { ell = +e.target.value; el.querySelector('#vGpL').textContent = ell.toFixed(1); render(); });
    el.querySelector('#rGpN').addEventListener('input', e => { noise = +e.target.value; el.querySelector('#vGpN').textContent = noise.toFixed(2); render(); });
    el.querySelector('#gpReset').addEventListener('click', () => { obs = [[-2.4, -0.5], [-0.8, 0.9], [0.9, -0.6], [2.2, 0.7]]; render(); });
    render();
  }

  /* ==================== 14. DIFFUSION and FLOW MATCHING ==================== */
  function mountDiffFlow(el, item) {
    const N = 64;
    const x0 = [], x1 = [];
    for (let i = 0; i < N; i++) {
      const half = i < N / 2;
      const a = ((i % (N / 2)) / (N / 2)) * Math.PI;
      x0.push(half ? [Math.cos(a) - 0.5, Math.sin(a) - 0.2] : [1.0 - Math.cos(a) - 0.5, -Math.sin(a) + 0.3]);
      const u1 = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.96 + 0.02;
      const u2 = ((Math.sin((i + 37) * 78.233) * 43758.5453) % 1 + 1) % 1;
      const r = Math.sqrt(-2 * Math.log(u1));
      x1.push([r * Math.cos(2 * Math.PI * u2) * 0.65, r * Math.sin(2 * Math.PI * u2) * 0.65]);
    }
    let t = 0.0, dir = 1, timer = null;
    wrapBody(el, item, `
      <div class="v2-toolbar">
        <button type="button" class="v2-btn v2-btn-pri" id="dfPlay">▶ ${L('Chạy Xuôi / Ngược', 'Play Forward / Reverse')}</button>
        <span class="v2-badge" id="dfPhase">t = 0.00 (Data p₀)</span>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><canvas id="dfCan" width="440" height="260" class="v2-canvas"></canvas></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>${L('Thời gian t (0: Dữ liệu → 1: Nhiễu)', 'Time t (0: Data → 1: Noise)')}: <b id="vDfT">0.00</b></label><input type="range" id="rDfT" min="0" max="1" step="0.02" value="0"></div>
          <div class="v2-math">${tex('\\mathbf{x}_t = (1 - t)\\mathbf{x}_0 + t\\mathbf{x}_1, \\quad \\mathbf{v}_t = \\mathbf{x}_1 - \\mathbf{x}_0', true)}</div>
          <div class="v2-foot" style="margin:0;border:none;padding:0">${L('Flow Matching học trường vận tốc biến phân phối chuẩn N(0, I) ở t=1 khôi phục về phân phối dữ liệu hai vầng trăng ở t=0.', 'Flow Matching learns a straight velocity field transporting Gaussian noise at t=1 back to the data manifold at t=0.')}</div>
        </div>
      </div>
    `);
    const can = el.querySelector('#dfCan'), ctx = can.getContext('2d');
    const render = () => {
      const C = themeColors();
      const W = can.width, H = can.height;
      const toX = x => W / 2 + x * 90, toY = y => H / 2 - y * 75;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.arc(W / 2, H / 2, 75, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < N; i++) {
        const px = (1 - t) * x0[i][0] + t * x1[i][0];
        const py = (1 - t) * x0[i][1] + t * x1[i][1];
        ctx.strokeStyle = C.muted; ctx.globalAlpha = 0.16; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(toX(x0[i][0]), toY(x0[i][1])); ctx.lineTo(toX(x1[i][0]), toY(x1[i][1])); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = i < N / 2 ? C.blue : C.green;
        ctx.beginPath(); ctx.arc(toX(px), toY(py), 4.2, 0, Math.PI * 2); ctx.fill();
      }
      el.querySelector('#vDfT').textContent = t.toFixed(2);
      el.querySelector('#rDfT').value = t.toFixed(2);
      el.querySelector('#dfPhase').textContent = t < 0.15 ? `t = ${t.toFixed(2)} (${L('Dữ liệu p₀', 'Data p₀')})` : (t > 0.85 ? `t = ${t.toFixed(2)} (${L('Nhiễu Gauss', 'Gaussian Noise')})` : `t = ${t.toFixed(2)} (${L('Đang vận chuyển', 'Transporting')})`);
    };
    el.querySelector('#rDfT').addEventListener('input', e => { t = +e.target.value; render(); });
    el.querySelector('#dfPlay').addEventListener('click', btn => {
      if (timer) { clearInterval(timer); timer = null; btn.target.textContent = `▶ ${L('Chạy Xuôi / Ngược', 'Play Forward / Reverse')}`; return; }
      btn.target.textContent = `⏸ ${L('Dừng', 'Pause')}`;
      timer = setInterval(() => { t += 0.02 * dir; if (t >= 1) { t = 1; dir = -1; } else if (t <= 0) { t = 0; dir = 1; } render(); }, 45);
      activeTimers.push(timer);
    });
    render();
  }

  /* ==================== 15. K-NEAREST NEIGHBORS (KNN) ==================== */
  function mountKnnVoronoi(el, item) {
    const pts = [
      [-1.5, 0.9, 0], [-1.1, 1.3, 0], [-0.8, 0.5, 0], [-1.3, 0.2, 0], [-0.5, 1.1, 0], [-0.9, -0.4, 0],
      [1.2, -0.8, 1], [0.9, -0.2, 1], [1.4, 0.4, 1], [0.6, -1.0, 1], [0.3, 0.3, 1], [1.1, 0.9, 1]
    ];
    let qx = 0.05, qy = 0.25, K = 5, metric = 'l2';
    wrapBody(el, item, `
      <div class="v2-toolbar">
        <select id="knnM" class="v2-sel">
          <option value="l2">${L('Khoảng cách Euclidean (L₂)', 'Euclidean Distance (L₂)')}</option>
          <option value="l1">${L('Khoảng cách Manhattan (L₁)', 'Manhattan Distance (L₁)')}</option>
        </select>
        <span class="v2-hint">${L('Bấm lên mặt phẳng để di chuyển điểm truy vấn ★', 'Click anywhere on canvas to move query point ★')}</span>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><canvas id="knnCan" width="440" height="270" class="v2-canvas"></canvas></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>${L('Số láng giềng K', 'Neighbors K')}: <b id="vKnnK">5</b></label><input type="range" id="rKnnK" min="1" max="9" step="2" value="5"></div>
          <div class="v2-math">${tex('d_p(\\mathbf{x},\\mathbf{q}) = \\left(\\sum_j |x_j - q_j|^p\\right)^{1/p}', true)}</div>
          <div class="v2-metrics" id="knnMet"></div>
        </div>
      </div>
      <div class="v2-foot">${L('Vùng nền biểu diễn biên quyết định KNN; các tia đứt nối điểm truy vấn tới K láng giềng gần nhất tham gia bỏ phiếu.', 'Background shading shows KNN decision regions; dashed rays link the query point to its K voting neighbors.')}</div>
    `);
    const can = el.querySelector('#knnCan'), ctx = can.getContext('2d');
    const dist = (x1, y1, x2, y2) => metric === 'l2' ? Math.hypot(x1 - x2, y1 - y2) : (Math.abs(x1 - x2) + Math.abs(y1 - y2));
    const classify = (x, y) => {
      const sorted = pts.map(p => ({ d: dist(x, y, p[0], p[1]), c: p[2], x: p[0], y: p[1] })).sort((a, b) => a.d - b.d).slice(0, K);
      const v1 = sorted.filter(s => s.c === 1).length;
      return { pred: v1 > K / 2 ? 1 : 0, v1, v0: K - v1, nbrs: sorted };
    };
    const render = () => {
      const C = themeColors();
      const W = can.width, H = can.height;
      const toX = x => W / 2 + x * 105, toY = y => H / 2 - y * 78;
      for (let py = 0; py < H; py += 7) for (let px = 0; px < W; px += 7) {
        const res = classify((px - W / 2) / 105, (H / 2 - py) / 78);
        ctx.fillStyle = res.pred ? 'rgba(2,132,199,0.13)' : 'rgba(13,148,136,0.13)';
        ctx.fillRect(px, py, 7, 7);
      }
      const qRes = classify(qx, qy);
      const rad = qRes.nbrs[qRes.nbrs.length - 1].d;
      ctx.save();
      ctx.strokeStyle = C.purple; ctx.setLineDash([5, 3]); ctx.lineWidth = 1.6;
      if (metric === 'l2') {
        ctx.beginPath(); ctx.ellipse(toX(qx), toY(qy), rad * 105, rad * 78, 0, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(toX(qx), toY(qy + rad)); ctx.lineTo(toX(qx + rad), toY(qy));
        ctx.lineTo(toX(qx), toY(qy - rad)); ctx.lineTo(toX(qx - rad), toY(qy));
        ctx.closePath(); ctx.stroke();
      }
      qRes.nbrs.forEach(nb => {
        ctx.beginPath(); ctx.moveTo(toX(qx), toY(qy)); ctx.lineTo(toX(nb.x), toY(nb.y)); ctx.stroke();
      });
      ctx.restore();
      pts.forEach(([x, y, c]) => {
        ctx.fillStyle = c ? C.blue : C.green;
        ctx.beginPath(); ctx.arc(toX(x), toY(y), 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
      });
      ctx.fillStyle = C.red;
      ctx.beginPath(); ctx.arc(toX(qx), toY(qy), 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.stroke();
      el.querySelector('#knnMet').innerHTML = `
        <div><span>${L('Phiếu Lớp 0', 'Class 0')}</span><strong>${qRes.v0}/${K}</strong></div>
        <div><span>${L('Phiếu Lớp 1', 'Class 1')}</span><strong>${qRes.v1}/${K}</strong></div>
        <div><span>${L('Dự đoán', 'Predicted')}</span><strong>${L('Lớp ', 'Class ')}${qRes.pred}</strong></div>`;
    };
    can.addEventListener('click', e => {
      const r = can.getBoundingClientRect();
      qx = ((e.clientX - r.left) * (can.width / r.width) - can.width / 2) / 105;
      qy = (can.height / 2 - (e.clientY - r.top) * (can.height / r.height)) / 78;
      render();
    });
    el.querySelector('#rKnnK').addEventListener('input', e => { K = +e.target.value; el.querySelector('#vKnnK').textContent = K; render(); });
    el.querySelector('#knnM').addEventListener('change', e => { metric = e.target.value; render(); });
    render();
  }

  /* ==================== 16. DECISION TREE SPLITS & IMPURITY ==================== */
  function mountDTreeSplit(el, item) {
    const pts = [
      [1.2, 7.5, 0], [1.8, 6.2, 0], [2.4, 8.1, 0], [3.0, 5.8, 0], [2.2, 2.5, 1], [3.4, 2.1, 1],
      [5.6, 7.8, 1], [6.4, 6.5, 1], [7.8, 7.2, 1], [6.2, 2.4, 0], [7.5, 3.1, 0], [8.3, 1.8, 0]
    ];
    let maxDepth = 2, crit = 'gini';
    wrapBody(el, item, `
      <div class="v2-toolbar">
        <select id="dtCrit" class="v2-sel">
          <option value="gini">${L('Độ vẩn đục Gini', 'Gini Impurity')}</option>
          <option value="entropy">${L('Entropy (Information Gain)', 'Entropy (Information Gain)')}</option>
        </select>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><canvas id="dtCan" width="440" height="260" class="v2-canvas"></canvas></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>${L('Độ sâu tối đa (Max Depth)', 'Max Depth')}: <b id="vDtD">2</b></label><input type="range" id="rDtD" min="1" max="3" value="2"></div>
          <div class="v2-math" id="dtMath"></div>
          <div class="v2-metrics" id="dtMet"></div>
        </div>
      </div>
      <div class="v2-foot">${L('Mỗi nút quyết định cắt vuông góc với một trục tọa độ (x₁ hoặc x₂) để cực đại hóa mức giảm độ hỗn loạn nhãn.', 'Each decision node places an axis-aligned split maximizing impurity reduction.')}</div>
    `);
    const can = el.querySelector('#dtCan'), ctx = can.getContext('2d');
    const imp = arr => {
      if (!arr.length) return 0;
      const p = arr.filter(a => a[2] === 1).length / arr.length;
      if (p === 0 || p === 1) return 0;
      return crit === 'gini' ? 2 * p * (1 - p) : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
    };
    const buildTree = (data, depth, box) => {
      const p1 = data.length ? data.filter(d => d[2] === 1).length / data.length : 0;
      const pred = p1 >= 0.5 ? 1 : 0;
      if (depth >= maxDepth || imp(data) === 0 || data.length <= 2) return { leaf: true, pred, box, n: data.length, imp: imp(data) };
      let best = null;
      for (const ax of [0, 1]) {
        for (let t = 1.5; t <= 8.5; t += 0.5) {
          const Lf = data.filter(d => d[ax] < t), Rt = data.filter(d => d[ax] >= t);
          if (!Lf.length || !Rt.length) continue;
          const score = (Lf.length * imp(Lf) + Rt.length * imp(Rt)) / data.length;
          if (!best || score < best.score) best = { ax, t, score, Lf, Rt };
        }
      }
      if (!best) return { leaf: true, pred, box, n: data.length, imp: imp(data) };
      const bL = [...box], bR = [...box];
      if (best.ax === 0) { bL[1] = best.t; bR[0] = best.t; } else { bL[3] = best.t; bR[2] = best.t; }
      return { leaf: false, ax: best.ax, t: best.t, left: buildTree(best.Lf, depth + 1, bL), right: buildTree(best.Rt, depth + 1, bR) };
    };
    const evalTree = (node, x, y) => node.leaf ? node.pred : ((node.ax === 0 ? x : y) < node.t ? evalTree(node.left, x, y) : evalTree(node.right, x, y));
    const render = () => {
      const C = themeColors();
      const tree = buildTree(pts, 0, [0, 10, 0, 10]);
      const W = can.width, H = can.height, pad = 26;
      const toX = x => pad + (x / 10) * (W - 2 * pad), toY = y => H - pad - (y / 10) * (H - 2 * pad);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      const drawLeaves = nd => {
        if (nd.leaf) {
          const [x0, x1, y0, y1] = nd.box;
          ctx.fillStyle = nd.pred ? 'rgba(2,132,199,0.15)' : 'rgba(13,148,136,0.15)';
          ctx.fillRect(toX(x0), toY(y1), toX(x1) - toX(x0), toY(y0) - toY(y1));
          ctx.strokeStyle = C.axis; ctx.lineWidth = 1.4;
          ctx.strokeRect(toX(x0), toY(y1), toX(x1) - toX(x0), toY(y0) - toY(y1));
          return;
        }
        drawLeaves(nd.left); drawLeaves(nd.right);
      };
      drawLeaves(tree);
      let correct = 0;
      pts.forEach(([x, y, c]) => {
        if (evalTree(tree, x, y) === c) correct++;
        ctx.fillStyle = c ? C.blue : C.green;
        ctx.beginPath(); ctx.arc(toX(x), toY(y), 5.8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke();
      });
      el.querySelector('#dtMath').innerHTML = tex(crit === 'gini' ? 'G = 1 - \\sum_{c} p_c^2' : 'H = -\\sum_{c} p_c \\log_2 p_c', true);
      el.querySelector('#dtMet').innerHTML = `
        <div><span>${L('Độ sâu', 'Depth')}</span><strong>${maxDepth}</strong></div>
        <div><span>Accuracy</span><strong>${((correct / pts.length) * 100).toFixed(0)}%</strong></div>
        <div><span>Root Imp</span><strong>${imp(pts).toFixed(2)}</strong></div>`;
    };
    el.querySelector('#rDtD').addEventListener('input', e => { maxDepth = +e.target.value; el.querySelector('#vDtD').textContent = maxDepth; render(); });
    el.querySelector('#dtCrit').addEventListener('change', e => { crit = e.target.value; render(); });
    render();
  }

  /* ==================== 17. RNN / LSTM / GRU GATES ==================== */
  function mountRnnLstmGates(el, item) {
    const seq = ['Bộ', 'nhớ', 'dài', 'hạn', 'trong', 'chuỗi'];
    let tIdx = 3, arch = 'lstm';
    wrapBody(el, item, `
      <div class="v2-toolbar">
        <select id="rnnArch" class="v2-sel">
          <option value="lstm">LSTM (Forget · Input · Output Gates)</option>
          <option value="rnn">Vanilla RNN (Tanh)</option>
        </select>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><svg class="v2-svg" id="rnnSvg" viewBox="0 0 460 240"></svg></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>${L('Bước thời gian t', 'Time step t')}: <b id="vRnnT">4</b> / 6</label><input type="range" id="rRnnT" min="1" max="6" value="4"></div>
          <div class="v2-math">${tex('\\mathbf{c}_t = \\mathbf{f}_t \\odot \\mathbf{c}_{t-1} + \\mathbf{i}_t \\odot \\tilde{\\mathbf{c}}_t', true)}</div>
          <div class="v2-metrics" id="rnnMet"></div>
        </div>
      </div>
      <div class="v2-foot">${L('Đường cao tốc trạng thái tế bào cₜ (trên cùng) giúp LSTM duy trì luồng gradient qua nhiều bước thời gian mà không bị triệt tiêu.', 'The additive cell-state highway cₜ preserves long-range gradients across time steps.')}</div>
    `);
    const render = () => {
      const C = themeColors();
      const ft = arch === 'lstm' ? 0.92 : 0.45;
      const it = arch === 'lstm' ? 0.76 : 0.55;
      const ot = arch === 'lstm' ? 0.84 : 0.60;
      const gradKeep = Math.pow(ft, tIdx);
      el.querySelector('#rnnSvg').innerHTML = `
        <rect width="460" height="240" fill="${C.bg}" rx="8"/>
        ${seq.map((w, i) => {
          const x = 44 + i * 68;
          const act = i + 1 <= tIdx;
          const cur = i + 1 === tIdx;
          return `
            ${i > 0 ? `<line x1="${x - 44}" y1="62" x2="${x - 24}" y2="62" stroke="${arch === 'lstm' ? C.green : C.muted}" stroke-width="${arch === 'lstm' ? 3 : 1.4}" stroke-dasharray="${arch === 'lstm' ? '' : '3 3'}"/>` : ''}
            ${i > 0 ? `<line x1="${x - 44}" y1="122" x2="${x - 24}" y2="122" stroke="${act ? C.blue : C.grid}" stroke-width="2.2"/>` : ''}
            <rect x="${x - 24}" y="92" width="48" height="58" rx="9" fill="${cur ? '#e0f2fe' : (act ? '#f0f9ff' : C.bg)}" stroke="${cur ? C.blue : C.axis}" stroke-width="${cur ? 2.4 : 1.3}"/>
            <text x="${x}" y="125" text-anchor="middle" font-size="11" font-weight="700" fill="${act ? '#0f172a' : C.muted}">${arch.toUpperCase()}</text>
            <text x="${x}" y="196" text-anchor="middle" font-size="11.5" font-weight="${cur ? '800' : '600'}" fill="${cur ? C.blue : C.text}">"${w}"</text>
            <line x1="${x}" y1="176" x2="${x}" y2="152" stroke="${act ? C.blue : C.grid}" stroke-width="1.8"/>
          `;
        }).join('')}
        <text x="230" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="${arch === 'lstm' ? C.green : C.muted}">${arch === 'lstm' ? L('Đường truyền Cell State cₜ (Giữ trí nhớ dài hạn)', 'Cell State Highway cₜ') : L('Chỉ có trạng thái ẩn hₜ (Dễ suy giảm đạo hàm)', 'Hidden State hₜ Only')}</text>
      `;
      el.querySelector('#rnnMet').innerHTML = `
        <div><span>Forget fₜ</span><strong>${ft.toFixed(2)}</strong></div>
        <div><span>Input / Out</span><strong>${it.toFixed(2)} / ${ot.toFixed(2)}</strong></div>
        <div><span>‖∂hₜ/∂h₁‖</span><strong>${(gradKeep * 100).toFixed(0)}%</strong></div>`;
    };
    el.querySelector('#rRnnT').addEventListener('input', e => { tIdx = +e.target.value; el.querySelector('#vRnnT').textContent = tIdx; render(); });
    el.querySelector('#rnnArch').addEventListener('change', e => { arch = e.target.value; render(); });
    render();
  }

  /* ==================== 18. GAN LAB 2D ADVERSARIAL DYNAMICS ==================== */
  function mountGanLab(el, item) {
    const N = 42;
    const target = Array.from({ length: N }, (_, i) => {
      const a = (i / N) * Math.PI * 2;
      return [0.9 * Math.cos(a), 0.9 * Math.sin(a)];
    });
    const makeFake = () => Array.from({ length: N }, (_, i) => [Math.sin(i * 7.3) * 0.35 - 0.6, Math.cos(i * 5.1) * 0.35 - 0.5]);
    let fake = makeFake(), epoch = 0, timer = null;
    wrapBody(el, item, `
      <div class="v2-toolbar">
        <button type="button" class="v2-btn v2-btn-pri" id="ganPlay">▶ ${L('Huấn luyện GAN', 'Train GAN')}</button>
        <button type="button" class="v2-btn" id="ganReset">↺ ${L('Đặt lại', 'Reset')}</button>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><canvas id="ganCan" width="440" height="260" class="v2-canvas"></canvas></div>
        <div class="v2-panel">
          <div class="v2-math">${tex('\\min_G \\max_D \\mathbb{E}[\\log D(x)] + \\mathbb{E}[\\log(1 - D(G(z)))]', true)}</div>
          <div class="v2-metrics" id="ganMet"></div>
          <div class="v2-foot" style="margin:0;border:none;padding:0">${L('Điểm xanh ngọc: Phân phối thật p_data · Điểm cam: Mẫu sinh G(z) dịch chuyển theo gradient đối kháng của D(x).', 'Teal dots: Real p_data manifold · Orange dots: Generated G(z) samples adapting to fool Discriminator D(x).')}</div>
        </div>
      </div>
    `);
    const can = el.querySelector('#ganCan'), ctx = can.getContext('2d');
    const stepGan = () => {
      epoch++;
      fake = fake.map(([fx, fy], i) => {
        const [tx, ty] = target[i];
        return [fx + 0.08 * (tx - fx), fy + 0.08 * (ty - fy)];
      });
    };
    const render = () => {
      const C = themeColors();
      const W = can.width, H = can.height;
      const toX = x => W / 2 + x * 92, toY = y => H / 2 - y * 82;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.arc(W / 2, H / 2, 86, 0, Math.PI * 2); ctx.stroke();
      target.forEach(([x, y]) => { ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(toX(x), toY(y), 4.5, 0, Math.PI * 2); ctx.fill(); });
      let err = 0;
      fake.forEach(([x, y], i) => {
        err += Math.hypot(x - target[i][0], y - target[i][1]);
        ctx.fillStyle = C.orange; ctx.beginPath(); ctx.arc(toX(x), toY(y), 4.5, 0, Math.PI * 2); ctx.fill();
      });
      const dAcc = Math.max(0.50, Math.min(0.98, 0.5 + (err / N) * 0.42));
      el.querySelector('#ganMet').innerHTML = `
        <div><span>Epoch</span><strong>${epoch}</strong></div>
        <div><span>D(x) Acc</span><strong>${(dAcc * 100).toFixed(0)}%</strong></div>
        <div><span>W₁ Dist</span><strong>${(err / N).toFixed(2)}</strong></div>`;
    };
    el.querySelector('#ganReset').addEventListener('click', () => {
      if (timer) { clearInterval(timer); timer = null; el.querySelector('#ganPlay').textContent = `▶ ${L('Huấn luyện GAN', 'Train GAN')}`; }
      epoch = 0; fake = makeFake(); render();
    });
    el.querySelector('#ganPlay').addEventListener('click', btn => {
      if (timer) { clearInterval(timer); timer = null; btn.target.textContent = `▶ ${L('Huấn luyện GAN', 'Train GAN')}`; return; }
      btn.target.textContent = `⏸ ${L('Dừng', 'Pause')}`;
      timer = setInterval(() => { stepGan(); render(); if (epoch >= 60) { clearInterval(timer); timer = null; btn.target.textContent = `▶ ${L('Huấn luyện GAN', 'Train GAN')}`; } }, 65);
      activeTimers.push(timer);
    });
    render();
  }

  /* ==================== 19. LLM DECODER & TEMPERATURE / TOP-P SAMPLING ==================== */
  function mountLlmArch(el, item) {
    const cands = [
      { tok: 'học_sâu', logit: 3.2 },
      { tok: 'trí_tuệ', logit: 2.6 },
      { tok: 'mạng_nơron', logit: 1.9 },
      { tok: 'dữ_liệu', logit: 1.2 },
      { tok: 'tối_ưu', logit: 0.6 }
    ];
    let temp = 0.8, topP = 0.90;
    wrapBody(el, item, `
      <div class="v2-grid">
        <div class="v2-stage"><svg class="v2-svg" id="llmSvg" viewBox="0 0 460 255"></svg></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>${L('Nhiệt độ sinh T', 'Temperature T')}: <b id="vLlmT">0.8</b></label><input type="range" id="rLlmT" min="0.2" max="2.2" step="0.1" value="0.8"></div>
          <div class="v2-ctrl"><label>Top-p (Nucleus): <b id="vLlmP">0.90</b></label><input type="range" id="rLlmP" min="0.35" max="1.0" step="0.05" value="0.90"></div>
          <div class="v2-math">${tex('P(w_i) = \\frac{\\exp(z_i / T)}{\\sum_j \\exp(z_j / T)}', true)}</div>
          <div class="v2-metrics" id="llmMet"></div>
        </div>
      </div>
      <div class="v2-foot">${L('Khối Decoder biến chuỗi token qua RMSNorm → Masked MHA (RoPE + KV-Cache) → SwiGLU FFN → Logits trước khi lọc hạt nhân Top-p.', 'The Decoder block transforms embeddings via RMSNorm → Masked MHA (RoPE + KV-Cache) → SwiGLU FFN → Next-token logits.')}</div>
    `);
    const render = () => {
      const C = themeColors();
      const scaled = cands.map(c => Math.exp(c.logit / temp));
      const sum = scaled.reduce((a, b) => a + b, 0);
      const probs = cands.map((c, i) => ({ tok: c.tok, p: scaled[i] / sum }));
      let cum = 0, kept = 0;
      const items = probs.map(it => {
        const active = cum < topP;
        cum += it.p;
        if (active) kept++;
        return { ...it, active };
      });
      const blocks = ['Token + RoPE', 'Masked MHA (KV)', 'SwiGLU FFN', 'LM Head Logits'];
      el.querySelector('#llmSvg').innerHTML = `
        <rect width="460" height="255" fill="${C.bg}" rx="8"/>
        ${blocks.map((b, i) => `
          <rect x="18" y="${26 + i * 52}" width="142" height="38" rx="8" fill="#f0f8ff" stroke="${C.blue}" stroke-width="1.5"/>
          <text x="89" y="${49 + i * 52}" text-anchor="middle" font-size="10.8" font-weight="700" fill="#0f172a">${b}</text>
          ${i < 3 ? `<line x1="89" y1="${64 + i * 52}" x2="89" y2="${78 + i * 52}" stroke="${C.blue}" stroke-width="1.8"/>` : ''}
        `).join('')}
        <text x="315" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="${C.text}">${L('Phân phối xác suất Token kế tiếp', 'Next-Token Distribution')}</text>
        ${items.map((it, i) => {
          const y = 42 + i * 40;
          const bw = Math.max(4, it.p * 175);
          return `
            <text x="185" y="${y + 15}" font-size="10.8" font-weight="600" fill="${it.active ? C.text : C.muted}">${it.tok}</text>
            <rect x="262" y="${y}" width="${bw}" height="22" rx="5" fill="${it.active ? C.blue : C.grid}"/>
            <text x="${268 + bw}" y="${y + 15}" font-size="10.2" font-weight="700" fill="${it.active ? C.blue : C.muted}">${(it.p * 100).toFixed(1)}%</text>
          `;
        }).join('')}
      `;
      const H = -probs.reduce((s, x) => s + (x.p > 1e-9 ? x.p * Math.log2(x.p) : 0), 0);
      el.querySelector('#llmMet').innerHTML = `
        <div><span>${L('Giữ lại', 'Nucleus')}</span><strong>${kept}/${items.length}</strong></div>
        <div><span>Entropy</span><strong>${H.toFixed(2)} bits</strong></div>`;
    };
    el.querySelector('#rLlmT').addEventListener('input', e => { temp = +e.target.value; el.querySelector('#vLlmT').textContent = temp.toFixed(1); render(); });
    el.querySelector('#rLlmP').addEventListener('input', e => { topP = +e.target.value; el.querySelector('#vLlmP').textContent = topP.toFixed(2); render(); });
    render();
  }

  /* ==================== 20. 3D WORD EMBEDDING PROJECTOR ==================== */
  function mountEmbedProj(el, item) {
    const words = [
      { w: 'king', x: -1.1, y: 1.0, z: 0.5, c: 0 }, { w: 'queen', x: -0.9, y: 1.1, z: -0.6, c: 0 },
      { w: 'man', x: -1.2, y: -0.4, z: 0.6, c: 0 }, { w: 'woman', x: -1.0, y: -0.3, z: -0.5, c: 0 },
      { w: 'pytorch', x: 1.1, y: 0.8, z: 0.4, c: 1 }, { w: 'tensorflow', x: 1.25, y: 0.6, z: 0.2, c: 1 },
      { w: 'tensor', x: 0.9, y: 0.3, z: 0.7, c: 1 }, { w: 'gradient', x: 0.8, y: -0.1, z: 0.5, c: 1 },
      { w: 'cat', x: 0.1, y: -1.1, z: -0.6, c: 2 }, { w: 'dog', x: 0.3, y: -1.0, z: -0.4, c: 2 }
    ];
    let yaw = 28, pitch = 18, selIdx = 0;
    const COLS = ['#0284c7', '#0d9488', '#6366f1'];
    wrapBody(el, item, `
      <div class="v2-grid">
        <div class="v2-stage"><svg class="v2-svg" id="embSvg" viewBox="0 0 450 275"></svg></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>${L('Góc xoay ngang (Yaw)', 'Yaw')}: <b id="vEmbY">28°</b></label><input type="range" id="rEmbY" min="-180" max="180" value="28"></div>
          <div class="v2-ctrl"><label>${L('Góc nghiêng (Pitch)', 'Pitch')}: <b id="vEmbP">18°</b></label><input type="range" id="rEmbP" min="-70" max="70" value="18"></div>
          <div class="v2-math">${tex('\\mathbf{v}_{\\text{king}} - \\mathbf{v}_{\\text{man}} + \\mathbf{v}_{\\text{woman}} \\approx \\mathbf{v}_{\\text{queen}}', true)}</div>
          <div class="v2-metrics" id="embMet"></div>
        </div>
      </div>
      <div class="v2-foot">${L('Bấm vào bất kỳ từ nào trong không gian 3D để xem các từ gần nhất theo độ tương đồng Cosine; đường tím thể hiện phép loại suy hình bình hành vector.', 'Click any token in 3D space to inspect top Cosine neighbors; dashed indigo lines show the king−man+woman≈queen analogy parallelogram.')}</div>
    `);
    const proj = (x, y, z) => {
      const cy = Math.cos(yaw * Math.PI / 180), sy = Math.sin(yaw * Math.PI / 180);
      const cp = Math.cos(pitch * Math.PI / 180), sp = Math.sin(pitch * Math.PI / 180);
      const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
      const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      const sc = 88 / (1 + z2 * 0.16);
      return { x: 225 + x1 * sc, y: 142 - y2 * sc };
    };
    const cosSim = (a, b) => (a.x * b.x + a.y * b.y + a.z * b.z) / (Math.hypot(a.x, a.y, a.z) * Math.hypot(b.x, b.y, b.z));
    const render = () => {
      const C = themeColors();
      const pts = words.map((w, i) => ({ ...w, i, p: proj(w.x, w.y, w.z) }));
      const sel = pts[selIdx];
      const nbrs = pts.filter(x => x.i !== selIdx).map(x => ({ ...x, sim: cosSim(sel, x) })).sort((a, b) => b.sim - a.sim);
      const analogy = `<line x1="${pts[2].p.x}" y1="${pts[2].p.y}" x2="${pts[0].p.x}" y2="${pts[0].p.y}" stroke="${C.purple}" stroke-dasharray="4 3" stroke-width="1.6"/>
                       <line x1="${pts[3].p.x}" y1="${pts[3].p.y}" x2="${pts[1].p.x}" y2="${pts[1].p.y}" stroke="${C.purple}" stroke-dasharray="4 3" stroke-width="1.6"/>`;
      const rays = nbrs.slice(0, 2).map(n => `<line x1="${sel.p.x}" y1="${sel.p.y}" x2="${n.p.x}" y2="${n.p.y}" stroke="${C.orange}" stroke-width="1.8"/>`).join('');
      const dots = pts.map(pt => `
        <g data-wi="${pt.i}" style="cursor:pointer">
          <circle cx="${pt.p.x}" cy="${pt.p.y}" r="${pt.i === selIdx ? 7.5 : 5.2}" fill="${COLS[pt.c]}" stroke="#fff" stroke-width="${pt.i === selIdx ? 2.2 : 1.2}"/>
          <text x="${pt.p.x + 9}" y="${pt.p.y + 4}" font-size="${pt.i === selIdx ? '11.2' : '10'}" font-weight="${pt.i === selIdx ? '800' : '600'}" fill="${C.text}">${pt.w}</text>
        </g>`).join('');
      el.querySelector('#embSvg').innerHTML = `
        <rect width="450" height="275" fill="${C.bg}" rx="8"/>
        <line x1="45" y1="142" x2="405" y2="142" stroke="${C.grid}"/><line x1="225" y1="22" x2="225" y2="260" stroke="${C.grid}"/>
        ${analogy}${rays}${dots}`;
      el.querySelector('#vEmbY').textContent = `${yaw}°`;
      el.querySelector('#vEmbP').textContent = `${pitch}°`;
      el.querySelector('#embMet').innerHTML = `
        <div><span>${L('Đang chọn', 'Selected')}</span><strong>${sel.w}</strong></div>
        <div><span>#1 (${nbrs[0].w})</span><strong>${nbrs[0].sim.toFixed(2)}</strong></div>
        <div><span>#2 (${nbrs[1].w})</span><strong>${nbrs[1].sim.toFixed(2)}</strong></div>`;
      el.querySelectorAll('#embSvg [data-wi]').forEach(g => g.addEventListener('click', () => { selIdx = +g.dataset.wi; render(); }));
    };
    el.querySelector('#rEmbY').addEventListener('input', e => { yaw = +e.target.value; render(); });
    el.querySelector('#rEmbP').addEventListener('input', e => { pitch = +e.target.value; render(); });
    render();
  }

  /* ==================== 21. SHAP WATERFALL AND WHAT-IF COUNTERFACTUAL ==================== */
  function mountShapWhatIf(el, item) {
    let f1 = 72, f2 = 35, f3 = 68, f4 = 20;
    const baseLogit = -0.2;
    wrapBody(el, item, `
      <div class="v2-grid">
        <div class="v2-stage"><svg class="v2-svg" id="shapSvg" viewBox="0 0 460 275"></svg></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>${L('Chuyên cần x₁', 'Attendance x₁')}: <b id="vSh1">72</b>%</label><input type="range" id="rSh1" min="0" max="100" value="72"></div>
          <div class="v2-ctrl"><label>${L('Giờ tự học x₂', 'Study Hours x₂')}: <b id="vSh2">35</b></label><input type="range" id="rSh2" min="0" max="100" value="35"></div>
          <div class="v2-ctrl"><label>${L('Điểm bài tập x₃', 'Assignment Score x₃')}: <b id="vSh3">68</b>%</label><input type="range" id="rSh3" min="0" max="100" value="68"></div>
          <div class="v2-ctrl"><label>${L('Tỷ lệ nộp trễ x₄', 'Late Submissions x₄')}: <b id="vSh4">20</b>%</label><input type="range" id="rSh4" min="0" max="100" value="20"></div>
          <div class="v2-btn-row">
            <button type="button" class="v2-btn v2-btn-pri" id="bWhatIf">⚡ ${L('Tìm điểm đối chứng đảo nhãn (What-If)', 'Find Counterfactual Flip')}</button>
          </div>
          <div class="v2-metrics" id="shapMet"></div>
        </div>
      </div>
      <div class="v2-foot">${L('Biểu đồ thác SHAP phân rã chính xác mức đóng góp cộng tính φᵢ của từng đặc trưng đẩy dự đoán từ kỳ vọng nền E[f(X)] sang f(x).', 'The SHAP waterfall chart decomposes the prediction from baseline E[f(X)] into exact per-feature additive contributions φᵢ.')}</div>
    `);
    const sig = z => 1 / (1 + Math.exp(-z));
    const render = () => {
      const C = themeColors();
      const phis = [
        { name: L('Chuyên cần x₁', 'Attendance x₁'), val: ((f1 - 50) / 50) * 1.15 },
        { name: L('Giờ tự học x₂', 'Study Hours x₂'), val: ((f2 - 50) / 50) * 1.35 },
        { name: L('Điểm bài tập x₃', 'Assignments x₃'), val: ((f3 - 50) / 50) * 1.25 },
        { name: L('Nộp trễ x₄', 'Late Rate x₄'), val: -((f4 - 30) / 50) * 1.30 }
      ];
      const totalLogit = baseLogit + phis.reduce((s, p) => s + p.val, 0);
      const prob = sig(totalLogit);
      const toX = z => 235 + z * 58;
      let cur = baseLogit;
      const rowsSvg = phis.map((p, i) => {
        const next = cur + p.val;
        const xStart = toX(Math.min(cur, next)), xEnd = toX(Math.max(cur, next));
        const col = p.val >= 0 ? '#0284c7' : '#e11d48';
        const y = 52 + i * 44;
        cur = next;
        return `<g>
          <text x="16" y="${y + 15}" font-size="10.4" font-weight="600" fill="${C.text}">${p.name}</text>
          <rect x="${xStart}" y="${y}" width="${Math.max(3, xEnd - xStart)}" height="22" rx="4" fill="${col}" fill-opacity="0.88"/>
          <text x="${p.val >= 0 ? xEnd + 6 : xStart - 42}" y="${y + 15}" font-size="9.8" font-weight="700" fill="${col}">${p.val >= 0 ? '+' : ''}${p.val.toFixed(2)}</text>
        </g>`;
      }).join('');
      el.querySelector('#shapSvg').innerHTML = `
        <rect width="460" height="275" fill="${C.bg}" rx="8"/>
        <text x="235" y="22" text-anchor="middle" font-size="10.8" font-weight="700" fill="${C.text}">SHAP Additive Attribution Waterfall (Log-Odds)</text>
        <line x1="${toX(baseLogit)}" y1="34" x2="${toX(baseLogit)}" y2="242" stroke="${C.axis}" stroke-dasharray="4 3"/>
        <text x="${toX(baseLogit)}" y="256" text-anchor="middle" font-size="9.2" fill="${C.muted}">E[f(X)]=${baseLogit.toFixed(2)}</text>
        ${rowsSvg}
        <line x1="${toX(totalLogit)}" y1="34" x2="${toX(totalLogit)}" y2="242" stroke="${C.green}" stroke-width="2"/>
        <text x="${toX(totalLogit)}" y="270" text-anchor="middle" font-size="9.8" font-weight="800" fill="${C.green}">f(x)=${totalLogit.toFixed(2)}</text>`;
      el.querySelector('#vSh1').textContent = f1; el.querySelector('#vSh2').textContent = f2;
      el.querySelector('#vSh3').textContent = f3; el.querySelector('#vSh4').textContent = f4;
      el.querySelector('#shapMet').innerHTML = `
        <div><span>P(y=1 | x)</span><strong style="color:${prob >= 0.5 ? C.green : '#e11d48'}">${(prob * 100).toFixed(1)}%</strong></div>
        <div><span>${L('Quyết định', 'Decision')}</span><strong>${prob >= 0.5 ? L('Đạt (1)', 'Positive (1)') : L('Không đạt (0)', 'Negative (0)')}</strong></div>`;
    };
    ['1', '2', '3', '4'].forEach(k => el.querySelector('#rSh' + k).addEventListener('input', e => {
      if (k === '1') f1 = +e.target.value; else if (k === '2') f2 = +e.target.value;
      else if (k === '3') f3 = +e.target.value; else f4 = +e.target.value;
      render();
    }));
    el.querySelector('#bWhatIf').addEventListener('click', () => {
      const curLogit = baseLogit + ((f1 - 50) / 50) * 1.15 + ((f2 - 50) / 50) * 1.35 + ((f3 - 50) / 50) * 1.25 - ((f4 - 30) / 50) * 1.30;
      if (curLogit >= 0) { f2 = 22; f4 = 68; } else { f2 = 78; f4 = 12; }
      el.querySelector('#rSh2').value = f2; el.querySelector('#rSh4').value = f4;
      render();
    });
    render();
  }

  const MOUNTERS = {
    'vec-proj-norm': mountVecProj,
    'prob-seeing': mountProbSeeing,
    'bayes-seeing': mountBayesSeeing,
    'linreg-gd': mountLinReg,
    'bias-var': mountBiasVar,
    'logreg-roc': mountLogRegRoc,
    'svm-margin': mountSvm,
    'kmeans-pca': mountKMeansPca,
    'knn-voronoi': mountKnnVoronoi,
    'dtree-split': mountDTreeSplit,
    'mlp-playground': mountMlpPlayground,
    'backprop-dag': mountBackpropDag,
    'opt-race': mountOptRace,
    'conv2d-pool': mountConv2d,
    'rnn-lstm-gates': mountRnnLstmGates,
    'attn-matrix': mountAttnMatrix,
    'llm-arch': mountLlmArch,
    'gan-lab': mountGanLab,
    'diff-flow': mountDiffFlow,
    'embed-proj': mountEmbedProj,
    'gp-posterior': mountGpPosterior,
    'shap-whatif': mountShapWhatIf
  };

  function mountOne(container, id) {
    const item = CATALOG.find(x => x.id === id);
    const fn = MOUNTERS[id];
    if (!container || !item || !fn) return;
    fn(container, item);
  }

  function mountAll(rootEl) {
    clearTimers();
    if (!rootEl) return;
    rootEl.querySelectorAll('[data-viz-v2]').forEach(el => mountOne(el, el.dataset.vizV2));
  }

  window.MLVizV2 = { CATALOG, LESSON_TO_VIZ, mountOne, mountAll, clearTimers };
})();
