/* =========================================================================
 * ML STUDY – HỆ THỐNG MINH HỌA THUẬT TOÁN TƯƠNG TÁC v2 (js/ml/viz-v2.js)
 * 12 mô-đun trực quan hóa thời gian thực (SVG + Canvas 60fps + KaTeX)
 * Song ngữ VI / EN · Sáng và Tối · Gắn trong bài học và Trang Hub #/visuals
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
      : { bg: '#ffffff', grid: '#eef2f6', axis: '#94a3b8', text: '#0f172a', muted: '#64748b', blue: '#0d85e6', orange: '#d97706', green: '#059669', red: '#dc2626', purple: '#7c3aed' };
  }

  /* Giải hệ tuyến tính Ax = b bằng khử Gauss có chọn trụ (dùng cho Ridge và GP Posterior) */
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
    { id: 'vec-proj-norm', cat: 'math', lessonId: 'bai-2d', tags: 'vector cosine projection norm l1 l2 linear algebra',
      title: 'Phép chiếu Vector, Cosine và Chuẩn L₁ / L₂', titleEn: 'Vector Projection, Cosine and L₁ / L₂ Norms',
      desc: 'Điều chỉnh góc và độ dài hai vector để quan sát tức thì tích vô hướng, hình chiếu trực giao và đường tròn L₂ / hình thoi L₁.',
      descEn: 'Adjust two vectors interactively to inspect dot product, orthogonal projection, cosine similarity, and L₁ vs L₂ unit balls.' },
    { id: 'linreg-gd', cat: 'basics', lessonId: 'bai-3', tags: 'linear regression gradient descent ols mse l2',
      title: 'Linear Regression và Hạ Gradient (GD vs OLS)', titleEn: 'Linear Regression and Gradient Descent',
      desc: 'Bấm trực tiếp lên mặt phẳng để thêm điểm dữ liệu, chạy từng bước Gradient Descent và đối chiếu với nghiệm đóng OLS.',
      descEn: 'Click the canvas to add data points, step through Gradient Descent, and compare against closed-form OLS.' },
    { id: 'logreg-roc', cat: 'basics', lessonId: 'bai-4', tags: 'logistic sigmoid roc auc confusion matrix precision recall threshold',
      title: 'Logistic Sigmoid, Ngưỡng phân loại và ROC/AUC', titleEn: 'Logistic Sigmoid, Threshold and ROC/AUC',
      desc: 'Kéo ngưỡng quyết định τ để thấy ngay sự đánh đổi Precision–Recall, ma trận nhầm lẫn và vị trí trên đường cong ROC.',
      descEn: 'Slide decision threshold τ to watch live confusion matrix counts, Precision/Recall/F1, and the ROC curve marker.' },
    { id: 'backprop-dag', cat: 'basics', lessonId: 'bai-2f', tags: 'backpropagation autograd chain rule computational graph gradient',
      title: 'Lan truyền ngược và Đồ thị tính toán (Autograd)', titleEn: 'Backpropagation and Computational Graph',
      desc: 'Chạy từng bước Forward và Backward trên mạng nơ-ron nhỏ để theo dõi giá trị và đạo hàm riêng trên từng cạnh.',
      descEn: 'Step through Forward and Backward passes on a computational graph with exact live values and local gradients.' },
    { id: 'conv2d-pool', cat: 'vision', lessonId: 'bai-8', tags: 'cnn convolution conv2d kernel sobel stride padding pooling',
      title: 'Tích chập Conv2D, Bộ lọc Sobel và Pooling', titleEn: 'Conv2D Sliding Kernel and Feature Map',
      desc: 'Quan sát kernel 3×3 trượt qua ma trận ảnh với bộ lọc phát hiện cạnh Sobel / làm mờ / làm nét kèm phép nhân từng ô.',
      descEn: 'Watch a 3×3 kernel slide across an image matrix with Sobel edge, blur, and sharpen filters plus exact elementwise sums.' },
    { id: 'opt-race', cat: 'advanced', lessonId: 'bai-12b', tags: 'sgd momentum rmsprop adam adamw optimizer ravine saddle',
      title: 'Đua 4 Bộ tối ưu: SGD · Momentum · RMSProp · AdamW', titleEn: 'Optimizer Race: SGD · Momentum · RMSProp · AdamW',
      desc: 'So sánh quỹ đạo hội tụ trực tiếp của 4 bộ tối ưu trên bề mặt thung lũng hẹp điều kiện xấu và điểm yên ngựa.',
      descEn: 'Race all four optimizers live across an ill-conditioned narrow valley and a non-convex saddle point.' },
    { id: 'attn-matrix', cat: 'advanced', lessonId: 'bai-19b', tags: 'transformer self attention causal mask softmax qkv temperature',
      title: 'Ma trận Self-Attention và Causal Mask (Transformer)', titleEn: 'Self-Attention Heatmap and Causal Mask',
      desc: 'Bấm chọn từng token truy vấn, bật/tắt mặt nạ nhân quả (GPT) và chỉnh nhiệt độ τ để quan sát trọng số Softmax.',
      descEn: 'Select query tokens, toggle GPT causal masking, and vary temperature τ to inspect Scaled Dot-Product Attention.' },
    { id: 'svm-margin', cat: 'classical', lessonId: 'bai-4b', tags: 'svm support vector margin rbf kernel trick classification',
      title: 'SVM Maximum Margin và Kernel RBF', titleEn: 'SVM Maximum Margin and RBF Kernel',
      desc: 'Bấm thêm điểm hai lớp, chuyển đổi giữa Linear SVM và RBF Kernel để quan sát ranh giới phi tuyến và các Support Vectors.',
      descEn: 'Add points for two classes and toggle Linear vs RBF kernels to inspect decision margins and support vectors.' },
    { id: 'kmeans-pca', cat: 'classical', lessonId: 'bai-4c', tags: 'kmeans clustering voronoi pca eigenvalue dimensionality reduction',
      title: 'K-Means Clustering (Voronoi) và Giảm chiều PCA', titleEn: 'K-Means Clustering and PCA Projection',
      desc: 'Chạy từng bước E-step ↔ M-step của K-Means với vùng Voronoi hoặc chuyển sang PCA xem trục phương sai chính.',
      descEn: 'Step through K-Means E-step/M-step Voronoi updates or switch to PCA to visualize principal eigenvectors and projections.' },
    { id: 'bias-var', cat: 'basics', lessonId: 'bai-2-6', tags: 'bias variance overfitting underfitting polynomial ridge regularization',
      title: 'Bias–Variance và Quá khớp Đa thức (Ridge L₂)', titleEn: 'Bias–Variance and Polynomial Overfitting',
      desc: 'Thay đổi bậc đa thức d và hệ số phạt Ridge λ để trực quan hóa Underfitting, điểm tối ưu và Overfitting.',
      descEn: 'Vary polynomial degree d and Ridge penalty λ to see Underfitting, optimal fit, and Overfitting live.' },
    { id: 'gp-posterior', cat: 'advanced', lessonId: 'd2l-28-3', tags: 'gaussian process gp rbf kernel posterior uncertainty bayesian',
      title: 'Hậu nghiệm Quá trình Gauss (GP ±2σ)', titleEn: 'Gaussian Process Posterior (±2σ Band)',
      desc: 'Bấm lên đồ thị thêm điểm quan sát, chỉnh length-scale ℓ và nhiễu σₙ để xem dải bất định ±2σ co chặt lại tại điểm dữ liệu.',
      descEn: 'Click to place observations and tune RBF length-scale ℓ and noise σₙ to watch the ±2σ posterior band adapt live.' },
    { id: 'diff-flow', cat: 'advanced', lessonId: 'bai-22b', tags: 'diffusion ddpm flow matching sde ode denoising generative',
      title: 'Mô hình Khuếch tán (Diffusion) và Flow Matching', titleEn: 'Diffusion Noising and Flow Matching Paths',
      desc: 'Kéo thanh thời gian t (0 → 1) hoặc bấm Chạy để quan sát phân phối dữ liệu 2D khuếch tán thành nhiễu Gauss và sinh ngược lại.',
      descEn: 'Scrub time t ∈ [0, 1] or play to watch a 2D two-moons distribution transport to Gaussian noise and denoise back.' }
  ];

  // Ánh xạ bài học -> mô-đun Minh họa v2 tương ứng (nhúng gọn cuối bài học)
  const LESSON_TO_VIZ = {
    'bai-2d': 'vec-proj-norm',
    'bai-2f': 'backprop-dag',
    'bai-3': 'linreg-gd',
    'bai-2-6': 'bias-var',
    'bai-4': 'logreg-roc',
    'bai-8': 'conv2d-pool',
    'bai-12b': 'opt-race',
    'bai-19b': 'attn-matrix',
    'bai-22b': 'diff-flow',
    'bai-4b': 'svm-margin',
    'bai-4c': 'kmeans-pca',
    'd2l-28-3': 'gp-posterior'
  };

  let activeTimers = [];
  function clearTimers() {
    activeTimers.forEach(t => { clearInterval(t); cancelAnimationFrame(t); });
    activeTimers = [];
  }

  function frameHtml(item, bodyHtml) {
    return `
      <div class="v2-card" data-v2-id="${item.id}">
        <div class="v2-head">
          <div>
            <span class="v2-eyebrow">${L('MINH HỌA TƯƠNG TÁC', 'INTERACTIVE VISUALIZATION')}</span>
            <h4>${esc(L(item.title, item.titleEn))}</h4>
          </div>
        </div>
        ${bodyHtml}
      </div>`;
  }

  /* ==================== 1. VECTOR PROJECTION and L1/L2 ==================== */
  function mountVecProj(el, item) {
    let angX = 18, lenX = 3.2, angY = 64, lenY = 3.0, showBall = true;
    el.innerHTML = frameHtml(item, `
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
      const svg = el.querySelector('#v2VecSvg');
      svg.innerHTML = `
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
          ? L('Góc nhọn (cos θ > 0): hình chiếu màu xanh lá cùng chiều với x.', 'Acute angle (cos θ > 0): green projection aligns with x.')
          : L('Góc tù (cos θ < 0): hình chiếu ngược chiều với vector x.', 'Obtuse angle (cos θ < 0): projection points opposite to x.'));
    };
    el.querySelector('#rAx').addEventListener('input', e => { angX = +e.target.value; el.querySelector('#vAx').textContent = `${angX}°`; render(); });
    el.querySelector('#rAy').addEventListener('input', e => { angY = +e.target.value; el.querySelector('#vAy').textContent = `${angY}°`; render(); });
    el.querySelector('#rLy').addEventListener('input', e => { lenY = +e.target.value; el.querySelector('#vLy').textContent = lenY.toFixed(1); render(); });
    el.querySelector('#cBall').addEventListener('change', e => { showBall = e.target.checked; render(); });
    render();
  }

  /* ==================== 2. LINEAR REGRESSION and GRADIENT DESCENT ==================== */
  function mountLinReg(el, item) {
    let pts = [[1, 1.8], [2, 2.7], [3, 3.1], [4, 4.4], [5, 4.9], [6, 6.2], [7, 6.8], [8, 7.6]];
    let w = 0.2, b = 0.5, lr = 0.02, wd = 0.0, step = 0, timer = null;

    el.innerHTML = frameHtml(item, `
      <div class="v2-toolbar">
        <button type="button" class="v2-btn v2-btn-pri" id="lrPlay">▶ ${L('Chạy GD', 'Run GD')}</button>
        <button type="button" class="v2-btn" id="lrStep">⏭ ${L('1 bước', 'Step')}</button>
        <button type="button" class="v2-btn" id="lrReset">↺ ${L('Đặt lại', 'Reset')}</button>
        <span class="v2-hint">${L('Bấm lên đồ thị để thêm điểm dữ liệu', 'Click canvas to add data points')}</span>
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
    `);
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

      // OLS dashed line
      const ols = computeOLS();
      ctx.save(); ctx.strokeStyle = C.green; ctx.setLineDash([6, 4]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(toX(0), toY(ols.b)); ctx.lineTo(toX(10), toY(ols.w * 10 + ols.b)); ctx.stroke();
      ctx.restore();

      // GD solid line + residual lines
      ctx.strokeStyle = C.orange; ctx.lineWidth = 1; ctx.globalAlpha = 0.45;
      pts.forEach(([x, y]) => {
        ctx.beginPath(); ctx.moveTo(toX(x), toY(y)); ctx.lineTo(toX(x), toY(w * x + b)); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(toX(0), toY(b)); ctx.lineTo(toX(10), toY(w * 10 + b)); ctx.stroke();

      // Data points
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
        'Đường xanh liền: Gradient Descent · Đường xanh lá nét đứt: Nghiệm đóng OLS tối ưu.',
        'Solid blue line: Gradient Descent · Dashed green line: Closed-form OLS optimum.'
      );
    };

    can.addEventListener('click', e => {
      const r = can.getBoundingClientRect();
      const px = (e.clientX - r.left) * (can.width / r.width);
      const py = (e.clientY - r.top) * (can.height / r.height);
      const pad = 34;
      const x = Math.max(0.2, Math.min(9.8, ((px - pad) / (can.width - 2 * pad)) * 10));
      const y = Math.max(0.2, Math.min(9.8, ((can.height - pad - py) / (can.height - 2 * pad)) * 10));
      pts.push([x, y]);
      render();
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

  /* ==================== 3. LOGISTIC SIGMOID and ROC/AUC ==================== */
  function mountLogRegRoc(el, item) {
    const scores = [
      [0.08, 0], [0.14, 0], [0.21, 0], [0.28, 0], [0.35, 0], [0.42, 1], [0.46, 0],
      [0.52, 1], [0.58, 0], [0.64, 1], [0.71, 1], [0.77, 1], [0.84, 1], [0.91, 1]
    ];
    let tau = 0.50;
    el.innerHTML = frameHtml(item, `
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

      // Build ROC points
      const ths = [1.01, ...scores.map(s => s[0]).sort((a, b) => b - a), -0.01];
      const rocPts = ths.map(t => {
        let a = 0, b = 0, c = 0, d = 0;
        scores.forEach(([p, y]) => { const pr = p >= t ? 1 : 0; if (pr && y) a++; else if (pr && !y) b++; else if (!pr && y) c++; else d++; });
        return [b / (b + d), a / (a + c)];
      });
      let auc = 0;
      for (let i = 1; i < rocPts.length; i++) auc += (rocPts[i][0] - rocPts[i - 1][0]) * (rocPts[i][1] + rocPts[i - 1][1]) * 0.5;

      const rx = f => 235 + f * 170, ry = t => 225 - t * 170;
      const sx = p => 25 + p * 170;
      el.querySelector('#rocSvg').innerHTML = `
        <rect width="430" height="270" fill="${C.bg}" rx="8"/>
        <!-- Left: Sigmoid and threshold -->
        <text x="110" y="24" text-anchor="middle" fill="${C.text}" font-size="11.5" font-weight="700">${L('Xác suất σ(z) và Ngưỡng τ', 'Probabilities σ(z) and Threshold τ')}</text>
        <line x1="25" y1="225" x2="195" y2="225" stroke="${C.axis}"/>
        <path d="${Array.from({ length: 40 }, (_, i) => {
          const u = i / 39; const z = (u - 0.5) * 10; const sig = 1 / (1 + Math.exp(-z));
          return `${i ? 'L' : 'M'}${(25 + u * 170).toFixed(1)},${(225 - sig * 170).toFixed(1)}`;
        }).join(' ')}" fill="none" stroke="${C.blue}" stroke-width="2.2"/>
        <line x1="${sx(tau)}" y1="45" x2="${sx(tau)}" y2="225" stroke="${C.red}" stroke-width="2" stroke-dasharray="5 3"/>
        ${scores.map(([p, y]) => `<circle cx="${sx(p)}" cy="${y ? 105 : 175}" r="4.5" fill="${y ? C.green : C.orange}" stroke="${C.bg}" stroke-width="1.2"/>`).join('')}
        <!-- Right: ROC -->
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
        'Tăng ngưỡng τ làm tăng Precision nhưng giảm Recall; giảm τ giúp bắt nhiều mẫu dương hơn (Recall tăng) nhưng tăng báo động giả (FP).',
        'Raising τ boosts Precision at the expense of Recall; lowering τ catches more positives while increasing False Positives.'
      );
    };
    el.querySelector('#rTau').addEventListener('input', e => { tau = +e.target.value; el.querySelector('#vTau').textContent = tau.toFixed(2); render(); });
    render();
  }

  /* ==================== 4. BACKPROPAGATION and AUTOGRAD DAG ==================== */
  function mountBackpropDag(el, item) {
    let x = 2.0, w = 1.5, b = -0.5, y = 4.0, step = 6;
    const STEPS_VI = ['1. Forward: u = w·x', '2. Forward: ŷ = u + b', '3. Forward: L = (ŷ − y)²', '4. Backward: dL/dŷ = 2(ŷ − y)', '5. Backward: dL/db and dL/du', '6. Backward: dL/dw = x·dL/du'];
    const STEPS_EN = ['1. Forward: u = w·x', '2. Forward: ŷ = u + b', '3. Forward: L = (ŷ − y)²', '4. Backward: dL/dŷ = 2(ŷ − y)', '5. Backward: dL/db and dL/du', '6. Backward: dL/dw = x·dL/du'];
    el.innerHTML = frameHtml(item, `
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
      const labels = isEn() ? STEPS_EN : STEPS_VI;
      el.querySelector('#bpStepLbl').textContent = labels[Math.max(0, Math.min(5, step - 1))];
      el.querySelector('#bpMath').innerHTML = tex(`\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial \\hat{y}}\\cdot\\frac{\\partial \\hat{y}}{\\partial u}\\cdot\\frac{\\partial u}{\\partial w} = ${dL_dw.toFixed(2)}`, true);
      el.querySelector('#bpMet').innerHTML = `
        <div><span>Loss L</span><strong>${loss.toFixed(2)}</strong></div>
        <div><span>∂L/∂w</span><strong>${dL_dw.toFixed(2)}</strong></div>
        <div><span>∂L/∂b</span><strong>${dL_db.toFixed(2)}</strong></div>`;
      el.querySelector('#bpFoot').textContent = L(
        'Mũi tên xanh: Lan truyền xuôi tính Loss · Mũi tên cam nét đứt: Lan truyền ngược nhân quy tắc dây chuyền tính gradient.',
        'Blue arrows: Forward pass computing loss · Dashed orange arc: Reverse-mode VJP backpropagation.'
      );
    };
    el.querySelector('#rBw').addEventListener('input', e => { w = +e.target.value; el.querySelector('#vBw').textContent = w.toFixed(1); render(); });
    el.querySelector('#rBb').addEventListener('input', e => { b = +e.target.value; el.querySelector('#vBb').textContent = b.toFixed(1); render(); });
    el.querySelector('#bpNext').addEventListener('click', () => { step = step >= 6 ? 1 : step + 1; render(); });
    el.querySelector('#bpReset').addEventListener('click', () => { step = 1; render(); });
    render();
  }

  /* ==================== 5. CONV2D SLIDING KERNEL ==================== */
  function mountConv2d(el, item) {
    const img = [
      [0, 0, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 1, 0, 0, 1, 0],
      [0, 1, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 0, 0]
    ];
    const KERNELS = {
      sobelX: { name: 'Sobel X (Cạnh dọc)', k: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]] },
      sobelY: { name: 'Sobel Y (Cạnh ngang)', k: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]] },
      sharpen: { name: 'Sharpen (Làm nét)', k: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
      blur: { name: 'Box Blur (Làm mờ)', k: [[1, 1, 1], [1, 1, 1], [1, 1, 1]] }
    };
    let kKey = 'sobelX', pos = 0, timer = null;
    el.innerHTML = frameHtml(item, `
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
    `);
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
        'Mỗi ô đầu ra là tích chập giữa cửa sổ 3×3 màu xanh trên ảnh và bộ lọc 3×3 màu cam.',
        'Each output cell is the inner product between the highlighted 3×3 input patch and the 3×3 kernel.'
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

  /* ==================== 6. OPTIMIZER RACE (SGD / MOMENTUM / RMSPROP / ADAMW) ==================== */
  function mountOptRace(el, item) {
    let lr = 0.14, surface = 'valley', timer = null, step = 0;
    const makeState = () => ({
      sgd:  { x: -3.4, y: 1.5, path: [[-3.4, 1.5]], color: '#dc2626', name: 'SGD' },
      mom:  { x: -3.4, y: 1.5, vx: 0, vy: 0, path: [[-3.4, 1.5]], color: '#d97706', name: 'Momentum' },
      rms:  { x: -3.4, y: 1.5, sx: 0, sy: 0, path: [[-3.4, 1.5]], color: '#7c3aed', name: 'RMSProp' },
      adam: { x: -3.4, y: 1.5, mx: 0, my: 0, vx: 0, vy: 0, path: [[-3.4, 1.5]], color: '#059669', name: 'AdamW' }
    });
    let st = makeState();
    const grad = (x, y) => surface === 'valley' ? [0.16 * x, 2.2 * y] : [0.5 * x, -0.5 * y + 0.08 * y * y * y];

    el.innerHTML = frameHtml(item, `
      <div class="v2-toolbar">
        <select id="opSurf" class="v2-sel">
          <option value="valley">${L('Thung lũng hẹp (κ = 14)', 'Narrow Ravine (κ = 14)')}</option>
          <option value="saddle">${L('Điểm yên ngựa (Saddle)', 'Saddle Point')}</option>
        </select>
        <button type="button" class="v2-btn v2-btn-pri" id="opPlay">▶ ${L('Đua', 'Race')}</button>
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
    const reset = () => { if (timer) { clearInterval(timer); timer = null; el.querySelector('#opPlay').textContent = `▶ ${L('Đua', 'Race')}`; } step = 0; st = makeState(); render(); };
    el.querySelector('#opSurf').addEventListener('change', e => { surface = e.target.value; reset(); });
    el.querySelector('#rOpLr').addEventListener('input', e => { lr = +e.target.value; el.querySelector('#vOpLr').textContent = lr.toFixed(2); });
    el.querySelector('#opReset').addEventListener('click', reset);
    el.querySelector('#opPlay').addEventListener('click', btn => {
      if (timer) { clearInterval(timer); timer = null; btn.target.textContent = `▶ ${L('Đua', 'Race')}`; return; }
      btn.target.textContent = `⏸ ${L('Dừng', 'Pause')}`;
      timer = setInterval(() => { stepAll(); render(); if (step >= 90) { clearInterval(timer); timer = null; btn.target.textContent = `▶ ${L('Đua', 'Race')}`; } }, 55);
      activeTimers.push(timer);
    });
    render();
  }

  /* ==================== 7. SELF-ATTENTION and CAUSAL MASK ==================== */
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
    el.innerHTML = frameHtml(item, `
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
              const bg = masked ? 'rgba(148,163,184,0.12)' : `rgba(13,133,230,${(0.08 + w * 0.85).toFixed(2)})`;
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

  /* ==================== 8. SVM MAXIMUM MARGIN and RBF KERNEL ==================== */
  function mountSvm(el, item) {
    let kernel = 'rbf', gamma = 1.6, addClass = 1;
    let pts = [
      [-1.4, -1.2, -1], [-1.0, 1.1, -1], [1.2, -1.1, -1], [1.3, 1.3, -1],
      [-0.2, 0.2, 1], [0.3, -0.3, 1], [-0.4, -0.3, 1], [0.2, 0.5, 1]
    ];
    el.innerHTML = frameHtml(item, `
      <div class="v2-toolbar">
        <select id="svmK" class="v2-sel"><option value="rbf">RBF Kernel (Phi tuyến)</option><option value="linear">Linear SVM</option></select>
        <button type="button" class="v2-btn" id="svmCls">${L('Thêm lớp: +1 (Xanh)', 'Add class: +1 (Blue)')}</button>
        <span class="v2-hint">${L('Bấm đồ thị để thêm điểm', 'Click canvas to add points')}</span>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><canvas id="svmCan" width="440" height="270" class="v2-canvas"></canvas></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>RBF γ: <b id="vSG">1.6</b></label><input type="range" id="rSG" min="0.3" max="4.0" step="0.1" value="1.6"></div>
          <div class="v2-math">${tex('K(\\mathbf{x}, \\mathbf{x}^{\\prime}) = \\exp(-\\gamma\\|\\mathbf{x}-\\mathbf{x}^{\\prime}\\|_2^2)', true)}</div>
          <div class="v2-foot" style="margin:0;border:none;padding:0">${L('RBF Kernel ánh xạ dữ liệu không tách tuyến tính sang không gian chiều cao để phân tách mượt mà.', 'RBF Kernel maps non-linearly separable points into a higher-dimensional feature space.')}</div>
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
          ctx.fillStyle = near ? C.text : (v > 0 ? 'rgba(13,133,230,0.16)' : 'rgba(217,119,6,0.16)');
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

  /* ==================== 9. K-MEANS VORONOI and PCA ==================== */
  function mountKMeansPca(el, item) {
    const pts = [
      [-1.7, -1.0], [-1.3, -0.7], [-1.5, -1.3], [-1.1, -1.1],
      [0.0, 0.2], [0.3, 0.5], [-0.2, 0.6], [0.2, -0.1],
      [1.5, 1.1], [1.8, 1.4], [1.3, 1.5], [1.7, 0.9]
    ];
    let mode = 'kmeans', k = 3;
    let cents = [[-1.2, 0.8], [0.1, -0.8], [1.4, 0.2]];
    const COLS = ['#0d85e6', '#d97706', '#059669', '#7c3aed'];
    el.innerHTML = frameHtml(item, `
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

  /* ==================== 10. BIAS-VARIANCE and POLYNOMIAL OVERFITTING ==================== */
  function mountBiasVar(el, item) {
    const train = [[-0.95, -0.45], [-0.7, -0.78], [-0.45, -0.72], [-0.2, -0.35], [0.05, 0.15], [0.3, 0.72], [0.55, 0.88], [0.8, 0.55], [0.95, 0.12]];
    const val = [[-0.82, -0.62], [-0.32, -0.82], [0.18, 0.52], [0.68, 0.78]];
    let deg = 3, lam = 0.001;
    el.innerHTML = frameHtml(item, `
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
      const toX = x => 26 + ((x + 1.05) / 2.1) * (W - 52);
      const toY = y => H / 2 - y * 82;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(20, H / 2); ctx.lineTo(W - 20, H / 2); ctx.stroke();

      // True sine dashed
      ctx.strokeStyle = C.green; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const x = -1.0 + i * 0.025; const y = Math.sin(x * Math.PI);
        if (i === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
      }
      ctx.stroke(); ctx.setLineDash([]);

      // Fitted curve
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const x = -1.0 + i * 0.025; const y = Math.max(-1.6, Math.min(1.6, pred(x)));
        if (i === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
      }
      ctx.stroke();

      train.forEach(([x, y]) => { ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(toX(x), toY(y), 4.5, 0, Math.PI * 2); ctx.fill(); });
      val.forEach(([x, y]) => { ctx.fillStyle = C.orange; ctx.beginPath(); ctx.arc(toX(x), toY(y), 5, 0, Math.PI * 2); ctx.fill(); });
      el.querySelector('#bvMet').innerHTML = `<div><span>Train MSE</span><strong>${trMse.toFixed(4)}</strong></div><div><span>Val MSE</span><strong>${vaMse.toFixed(4)}</strong></div>`;
      el.querySelector('#bvFoot').textContent = deg <= 2
        ? L('Bậc thấp → Underfitting (Bias cao).', 'Low degree → Underfitting (High Bias).')
        : (deg >= 7 && lam < 0.005
          ? L('Bậc cao và phạt nhỏ → Overfitting (Train MSE ≈ 0 nhưng Val MSE vọt lên!).', 'High degree và tiny λ → Overfitting (Train MSE ≈ 0 while Val MSE spikes!).')
          : L('Cân bằng tốt giữa Bias và Variance — đường dự đoán bám sát hàm thật sin(πx).', 'Well-balanced Bias–Variance trade-off closely tracking true sin(πx).'));
    };
    el.querySelector('#rBvD').addEventListener('input', e => { deg = +e.target.value; el.querySelector('#vBvD').textContent = deg; render(); });
    el.querySelector('#rBvL').addEventListener('input', e => { const v = +e.target.value; lam = Math.pow(10, v); el.querySelector('#vBvL').textContent = v.toFixed(1); render(); });
    render();
  }

  /* ==================== 11. GAUSSIAN PROCESS POSTERIOR (±2σ) ==================== */
  function mountGpPosterior(el, item) {
    let obs = [[-2.4, -0.5], [-0.8, 0.9], [0.9, -0.6], [2.2, 0.7]];
    let ell = 1.0, noise = 0.12;
    el.innerHTML = frameHtml(item, `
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
          <div class="v2-foot" style="margin:0;border:none;padding:0">${L('Tại các điểm đã quan sát (cam), dải tin cậy ±2σ thu hẹp lại; càng xa dữ liệu, bất định càng mở rộng.', 'The ±2σ uncertainty band pinches tightly at observed orange points and widens in unobserved regions.')}</div>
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
      const toX = x => 20 + ((x + 3.5) / 7.0) * (W - 40);
      const toY = y => H / 2 - y * 65;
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

      // ±2σ band
      ctx.fillStyle = 'rgba(13,133,230,0.16)';
      ctx.beginPath();
      xs.forEach((x, i) => { const py = toY(mus[i] + 2 * stds[i]); if (i === 0) ctx.moveTo(toX(x), py); else ctx.lineTo(toX(x), py); });
      for (let i = xs.length - 1; i >= 0; i--) ctx.lineTo(toX(xs[i]), toY(mus[i] - 2 * stds[i]));
      ctx.closePath(); ctx.fill();

      // Mean curve
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2.5;
      ctx.beginPath();
      xs.forEach((x, i) => { if (i === 0) ctx.moveTo(toX(x), toY(mus[i])); else ctx.lineTo(toX(x), toY(mus[i])); });
      ctx.stroke();

      // Observations
      obs.forEach(([x, y]) => {
        ctx.fillStyle = C.orange; ctx.beginPath(); ctx.arc(toX(x), toY(y), 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke();
      });
    };
    can.addEventListener('click', e => {
      const r = can.getBoundingClientRect();
      const x = -3.5 + ((e.clientX - r.left) * (can.width / r.width) - 20) / (can.width - 40) * 7.0;
      const y = (can.height / 2 - (e.clientY - r.top) * (can.height / r.height)) / 65;
      if (obs.length < 18) obs.push([x, y]);
      render();
    });
    el.querySelector('#rGpL').addEventListener('input', e => { ell = +e.target.value; el.querySelector('#vGpL').textContent = ell.toFixed(1); render(); });
    el.querySelector('#rGpN').addEventListener('input', e => { noise = +e.target.value; el.querySelector('#vGpN').textContent = noise.toFixed(2); render(); });
    el.querySelector('#gpReset').addEventListener('click', () => { obs = [[-2.4, -0.5], [-0.8, 0.9], [0.9, -0.6], [2.2, 0.7]]; render(); });
    render();
  }

  /* ==================== 12. DIFFUSION and FLOW MATCHING ==================== */
  function mountDiffFlow(el, item) {
    // Deterministic two-moons data x0 + Gaussian endpoints x1
    const N = 64;
    const x0 = [], x1 = [];
    for (let i = 0; i < N; i++) {
      const half = i < N / 2;
      const a = ((i % (N / 2)) / (N / 2)) * Math.PI;
      x0.push(half ? [Math.cos(a) - 0.5, Math.sin(a) - 0.2] : [1.0 - Math.cos(a) - 0.5, -Math.sin(a) + 0.3]);
      // Deterministic pseudo-Gaussian via Box-Muller using seeded trig
      const u1 = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.96 + 0.02;
      const u2 = ((Math.sin((i + 37) * 78.233) * 43758.5453) % 1 + 1) % 1;
      const r = Math.sqrt(-2 * Math.log(u1));
      x1.push([r * Math.cos(2 * Math.PI * u2) * 0.65, r * Math.sin(2 * Math.PI * u2) * 0.65]);
    }
    let t = 0.0, dir = 1, timer = null;
    el.innerHTML = frameHtml(item, `
      <div class="v2-toolbar">
        <button type="button" class="v2-btn v2-btn-pri" id="dfPlay">▶ ${L('Chạy Xuôi / Ngược', 'Play Forward / Reverse')}</button>
        <span class="v2-badge" id="dfPhase">t = 0.00 (Data p₀)</span>
      </div>
      <div class="v2-grid">
        <div class="v2-stage"><canvas id="dfCan" width="440" height="260" class="v2-canvas"></canvas></div>
        <div class="v2-panel">
          <div class="v2-ctrl"><label>${L('Thời gian t (0: Dữ liệu → 1: Nhiễu)', 'Time t (0: Data → 1: Noise)')}: <b id="vDfT">0.00</b></label><input type="range" id="rDfT" min="0" max="1" step="0.02" value="0"></div>
          <div class="v2-math">${tex('\\mathbf{x}_t = (1 - t)\\mathbf{x}_0 + t\\mathbf{x}_1, \\quad \\mathbf{v}_t = \\mathbf{x}_1 - \\mathbf{x}_0', true)}</div>
          <div class="v2-foot" style="margin:0;border:none;padding:0">${L('Flow Matching học trường vận tốc thẳng biến phân phối chuẩn N(0, I) ở t=1 trở về phân phối dữ liệu ở t=0.', 'Flow Matching learns a straight velocity field transporting Gaussian noise at t=1 back to the data manifold at t=0.')}</div>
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
        ctx.fillStyle = i < N / 2 ? C.blue : C.orange;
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
      timer = setInterval(() => {
        t += 0.02 * dir;
        if (t >= 1) { t = 1; dir = -1; }
        else if (t <= 0) { t = 0; dir = 1; }
        render();
      }, 45);
      activeTimers.push(timer);
    });
    render();
  }

  const MOUNTERS = {
    'vec-proj-norm': mountVecProj,
    'linreg-gd': mountLinReg,
    'logreg-roc': mountLogRegRoc,
    'backprop-dag': mountBackpropDag,
    'conv2d-pool': mountConv2d,
    'opt-race': mountOptRace,
    'attn-matrix': mountAttnMatrix,
    'svm-margin': mountSvm,
    'kmeans-pca': mountKMeansPca,
    'bias-var': mountBiasVar,
    'gp-posterior': mountGpPosterior,
    'diff-flow': mountDiffFlow
  };

  function mountOne(container, id) {
    const item = CATALOG.find(x => x.id === id);
    const fn = MOUNTERS[id];
    if (!container || !item || !fn) return;
    fn(container, item);
  }

  function mountAll(rootEl) {
    clearTimers();
    rootEl.querySelectorAll('[data-viz-v2]').forEach(el => mountOne(el, el.dataset.vizV2));
  }

  window.MLVizV2 = { CATALOG, LESSON_TO_VIZ, mountOne, mountAll, clearTimers };
})();
