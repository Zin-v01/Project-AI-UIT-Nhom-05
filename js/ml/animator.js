/* =========================================================================
 * ML ANIMATOR – SÂN KHẤU HOẠT ẢNH CÓ MŨI TÊN CHỈ CHIỀU và THÔNG SỐ TỪNG LỚP
 * - Mặc định trước bước 1 (step = -1): tiến trình 0%, chưa tô sáng dòng code
 * - Mỗi mũi tên thể hiện rõ chiều tính toán (Forward → / Backprop ← / Update ✓)
 * - Hiển thị trực tiếp các tham số / giá trị tại từng nút, từng lớp
 * - Thanh điều khiển và tiến trình màu cam VisuAlgo + lia đúng 1 dòng code
 * ========================================================================= */
(function () {
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- THANH ĐIỀU KHIỂN và TIẾN TRÌNH KIỂU VISUALGO ---------- */
  function renderPlayerBar({ step, total, playing, loop, speed = 1, lineNo = null }) {
    const safeTotal = Math.max(1, total);
    const curDisplay = step < 0 ? 0 : step + 1;
    const pct = step < 0 ? 0 : Math.round(((step + 1) / safeTotal) * 100);
    return `
      <div class="va-bar" data-va-bar>
        <div class="va-btns">
          <button type="button" class="va-btn" data-va-first title="Về trạng thái ban đầu (trước bước 1)" aria-label="Về ban đầu">⏮</button>
          <button type="button" class="va-btn" data-va-prev title="Bước trước" aria-label="Bước trước">◀</button>
          <button type="button" class="va-btn va-play ${playing ? 'is-playing' : ''}" data-va-play title="${playing ? 'Tạm dừng' : 'Chạy tự động'}" aria-label="${playing ? 'Tạm dừng' : 'Chạy tự động'}">${playing ? '⏸' : '▶'}</button>
          <button type="button" class="va-btn" data-va-next title="Bước tiếp" aria-label="Bước tiếp">▶</button>
          <button type="button" class="va-btn" data-va-last title="Tới bước cuối" aria-label="Tới bước cuối">⏭</button>
          <button type="button" class="va-btn va-loop ${loop ? 'active' : ''}" data-va-loop title="${loop ? 'Đang bật lặp lại' : 'Tắt lặp lại (dừng khi xong)'}" aria-pressed="${loop ? 'true' : 'false'}">↻</button>
        </div>
        <div class="va-progress-wrap" data-va-scrub title="Bấm hoặc kéo để chọn bước bất kỳ">
          <div class="va-track">
            <div class="va-fill" style="width:${pct}%"></div>
            <div class="va-thumb" style="left:${pct}%"></div>
          </div>
        </div>
        <div class="va-meta">
          <button type="button" class="va-speed" data-va-speed title="Đổi tốc độ chạy">${speed}×</button>
          <span class="va-count">${curDisplay}/${safeTotal}${lineNo !== null && step >= 0 ? ` · D${lineNo + 1}` : ''}</span>
        </div>
      </div>`;
  }

  /* ---------- LIA THANH SÁNG VÀNG MƯỢT ĐÚNG 1 DÒNG CODE ---------- */
  function moveGlideBar(codeContainer, activeLineIndex, animateFromPrev = true) {
    if (!codeContainer) return;
    let bar = codeContainer.querySelector('.code-glide-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'code-glide-bar';
      codeContainer.prepend(bar);
    }
    const lines = codeContainer.querySelectorAll('.mac-line, .jp-line');
    if (activeLineIndex < 0 || activeLineIndex >= lines.length) {
      bar.style.opacity = '0';
      codeContainer._prevGlideTop = undefined;
      return;
    }
    const targetLine = lines[activeLineIndex];
    const newTop = targetLine.offsetTop;
    const newH = targetLine.offsetHeight || 22;
    const prevTop = codeContainer._prevGlideTop;

    if (animateFromPrev && typeof prevTop === 'number' && prevTop !== newTop) {
      bar.style.transition = 'none';
      bar.style.top = prevTop + 'px';
      bar.style.height = newH + 'px';
      bar.style.opacity = '1';
      void bar.offsetHeight;
      bar.style.transition = 'top 0.28s cubic-bezier(0.22, 1, 0.36, 1), height 0.2s ease, opacity 0.15s ease';
    } else {
      bar.style.transition = 'top 0.28s cubic-bezier(0.22, 1, 0.36, 1), height 0.2s ease, opacity 0.15s ease';
    }
    bar.style.top = newTop + 'px';
    bar.style.height = newH + 'px';
    bar.style.opacity = '1';
    codeContainer._prevGlideTop = newTop;

    const scroller = codeContainer.closest('.jp-code-scroll, .mac-body');
    if (scroller && scroller.scrollHeight > scroller.clientHeight + 4) {
      const targetScroll = Math.max(0, newTop - scroller.clientHeight * 0.42);
      scroller.scrollTo({ top: targetScroll, behavior: 'smooth' });
    }
  }

  /* ---------- TỰ ĐỘNG NHẬN DIỆN LOẠI HOẠT ẢNH TỪ CODE và BIẾN ---------- */
  function detectKind(code, vars) {
    const c = String(code || '');
    if (/class NeuralNetwork|fit_partial|backprop|XOR/i.test(c)) return 'nn';
    if (/Conv2D|MaxPooling|mnist|darknet|yolov3|UNet|VGG16/i.test(c)) return 'cnn';
    if (/LogisticRegression|sigmoid|dataset\.csv/i.test(c)) return 'logistic';
    if (/LinearRegression|data_linear\.csv|learning_rate|gradient/i.test(c)) return 'linear';
    if (/SVC\(|make_moons/i.test(c)) return 'svm';
    if (/KMeans|PCA\(|load_iris/i.test(c)) return 'kmeans';
    if (/LSTM|RNN|SimpleRNN|Embedding/i.test(c)) return 'rnn';
    if (/Attention|Query|Transformer/i.test(c)) return 'attention';
    if (/gan\.|train_on_batch|LeakyReLU|z_dim/i.test(c)) return 'gan';
    if (/np\.dot|np\.array\(\[\[/i.test(c)) return 'matrix';
    if (vars) {
      const vals = Object.values(vars);
      if (vals.some(v => /^\[\[/.test(String(v)))) return 'matrix';
      if (vals.some(v => /^\[/.test(String(v)))) return 'array';
      if (vals.some(v => /^\{/.test(String(v)))) return 'dict';
    }
    return 'pipeline';
  }

  /* SVG Arrowhead markers chuẩn dùng chung cho mọi đồ thị có hướng */
  const ARROW_DEFS = `
    <defs>
      <marker id="arrBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M0,1 L9,5 L0,9 z" fill="#0284c7"/>
      </marker>
      <marker id="arrOrange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M0,1 L9,5 L0,9 z" fill="#ea580c"/>
      </marker>
      <marker id="arrGreen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M0,1 L9,5 L0,9 z" fill="#059669"/>
      </marker>
      <marker id="arrSlate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,1 L9,5 L0,9 z" fill="#64748b"/>
      </marker>
    </defs>`;

  /* ---------- VẼ SÂN KHẤU HOẠT ẢNH TRỰC QUAN CÓ MŨI TÊN và THÔNG SỐ TỪNG LỚP ---------- */
  function renderStage(kind, opts = {}) {
    const {
      step = -1, total = 1, lineText = '', desc = '',
      vars = {}, prevVars = {}, custom = {}
    } = opts;
    const isIdle = step < 0;
    const progress = isIdle ? 0 : (total > 1 ? (step + 1) / total : 1);
    const ln = String(lineText || '');
    const pillText = isIdle ? 'Trạng thái ban đầu · Bấm › hoặc chọn bước bên trên' : (desc || `Bước ${step + 1} / ${total}`);

    // 1. ARRAY / LIST / SLICING
    if (kind === 'array') {
      let arrName = '', items = [];
      for (const [k, v] of Object.entries(vars)) {
        const s = String(v);
        if (s.startsWith('[') && !s.startsWith('[[')) {
          arrName = k;
          const inner = s.slice(1, -1).trim();
          items = inner ? inner.split(/,\s*|\s+/).filter(Boolean).slice(0, 10) : [];
        }
      }
      const sliceM = ln.match(/\[(-?\d*):(-?\d*)\]/);
      const idxM = !sliceM && ln.match(/\[(-?\d+)\]/);
      const changedKeys = new Set(Object.keys(vars).filter(k => vars[k] !== prevVars[k]));
      let hiStart = -1, hiEnd = -1;
      if (!isIdle) {
        if (sliceM) {
          hiStart = sliceM[1] === '' ? 0 : (Number(sliceM[1]) < 0 ? items.length + Number(sliceM[1]) : Number(sliceM[1]));
          hiEnd = sliceM[2] === '' ? items.length : (Number(sliceM[2]) < 0 ? items.length + Number(sliceM[2]) : Number(sliceM[2]));
        } else if (idxM) {
          const k = Number(idxM[1]);
          hiStart = k < 0 ? items.length + k : k;
          hiEnd = hiStart + 1;
        }
      }
      const isNumArr = items.length > 0 && items.every(x => !isNaN(Number(x)));
      const maxVal = isNumArr ? Math.max(...items.map(x => Math.abs(Number(x))), 1) : 1;

      return `
        <div class="anim-stage anim-arr">
          <div class="anim-pill">${esc(pillText)}</div>
          <div class="anim-bars">
            ${items.length ? items.map((val, idx) => {
              const isHi = !isIdle && ((idx >= hiStart && idx < hiEnd) || (hiStart === -1 && changedKeys.has(arrName) && idx === items.length - 1 && ln.includes('append')));
              const hPx = isNumArr ? Math.max(36, Math.round((Math.abs(Number(val)) / maxVal) * 72) + 26) : 44;
              return `
                <div class="anim-col ${isHi ? 'is-hi' : ''}">
                  ${isHi ? '<span class="anim-ptr">▼</span>' : '<span class="anim-ptr-sp"></span>'}
                  <div class="anim-bar-box" style="height:${hPx}px">${esc(val)}</div>
                  <span class="anim-idx">${idx}</span>
                </div>`;
            }).join('') : '<div class="anim-empty-note">Khởi tạo danh sách []</div>'}
          </div>
          ${arrName ? `<div class="anim-sub-tag">Biến <code>${esc(arrName)}</code> · len = ${items.length}</div>` : ''}
        </div>`;
    }

    // 2. DICTIONARY
    if (kind === 'dict') {
      let dName = '', pairs = [];
      for (const [k, v] of Object.entries(vars)) {
        const s = String(v);
        if (s.startsWith('{') && s.endsWith('}')) {
          dName = k;
          const inner = s.slice(1, -1).trim();
          if (inner) {
            pairs = inner.split(/,\s*/).map(p => {
              const parts = p.split(':');
              return [parts[0]?.trim() || '', parts.slice(1).join(':').trim()];
            }).slice(0, 6);
          }
        }
      }
      return `
        <div class="anim-stage">
          <div class="anim-pill">${esc(pillText)}</div>
          <div class="anim-dict-row">
            ${pairs.map(([k, v]) => {
              const isHi = !isIdle && ln.includes(k.replace(/['"]/g, ''));
              return `<div class="anim-dict-card ${isHi ? 'is-hi' : ''}"><span class="dk">${esc(k)}</span><span class="da">→</span><span class="dv">${esc(v)}</span></div>`;
            }).join('') || '<div class="anim-empty-note">Dictionary {}</div>'}
          </div>
          ${dName ? `<div class="anim-sub-tag">Dictionary <code>${esc(dName)}</code> · ${pairs.length} mục</div>` : ''}
        </div>`;
    }

    // 3. MATRIX (có mũi tên chiều tính hàng A → cột B → C)
    if (kind === 'matrix') {
      const mode = custom.mode || (step === 1 ? 'elem' : 'dot');
      const matA = custom.A || [[1, 2], [3, 4]];
      const matB = custom.B || [[5, 6], [7, 8]];
      const matC = custom.C || (mode === 'dot' ? [[19, 22], [43, 50]] : [[5, 12], [21, 32]]);
      const opSym = mode === 'dot' ? '×' : '⊙';
      const drawM = (M, cls, hiRow = -1, hiCol = -1) =>
        `<div class="anim-mat ${cls}">${M.map((row, r) => row.map((v, c) =>
          `<span class="${!isIdle && (r === hiRow || c === hiCol) ? 'is-hi' : ''}">${v}</span>`).join('')).join('')}</div>`;
      return `
        <div class="anim-stage">
          <div class="anim-pill">${esc(pillText)}</div>
          <div class="anim-mat-flow">
            <div><small>${esc(custom.lblA || 'A (2×2)')}</small>${drawM(matA, '', mode === 'dot' ? 0 : 0, mode === 'dot' ? -1 : 0)}</div>
            <span class="anim-op-badge">${opSym}</span>
            <div><small>${esc(custom.lblB || 'B (2×2)')}</small>${drawM(matB, '', mode === 'dot' ? -1 : 0, 0)}</div>
            <span class="anim-op-badge">→</span>
            <div><small>${esc(custom.lblC || 'C (2×2)')}</small>${drawM(matC, 'is-res', 0, 0)}</div>
          </div>
          <div class="anim-sub-tag">${esc(custom.note || (isIdle ? 'Sẵn sàng nhân ma trận' : (mode === 'dot' ? 'Hàng 1 của A · Cột 1 của B → C[0,0] = 1·5 + 2·7 = 19' : 'Từng vị trí tương ứng → C[0,0] = 1·5 = 5')))}</div>
        </div>`;
    }

    // 4. LINEAR REGRESSION / LOSS / L1-L2
    if (kind === 'linear') {
      const w0 = custom.w0 ?? 0, w1 = custom.w1 ?? 12;
      const pts = custom.pts || [{ x: 30, y: 450 }, { x: 40, y: 600 }, { x: 50, y: 760 }];
      const tx = x => 44 + ((x - 24) / 32) * 260;
      const ty = y => 126 - ((y - 250) / 620) * 100;
      const showErr = !isIdle && step >= 1;
      const lossTxt = custom.loss !== undefined ? `J = ${custom.loss}` : `w₀=${w0}, w₁=${w1}`;
      return `
        <div class="anim-stage">
          <div class="anim-pill">${esc(pillText)}</div>
          <svg viewBox="0 0 340 148" class="anim-svg">
            ${ARROW_DEFS}
            <line x1="44" y1="126" x2="318" y2="126" stroke="#64748b" stroke-width="1.2" marker-end="url(#arrSlate)"/>
            <line x1="44" y1="126" x2="44" y2="14" stroke="#64748b" stroke-width="1.2" marker-end="url(#arrSlate)"/>
            <line x1="${tx(26)}" y1="${ty(w0 + w1 * 26)}" x2="${tx(54)}" y2="${ty(w0 + w1 * 54)}" stroke="#dc2626" stroke-width="2.2"/>
            ${pts.map((p, i) => {
              const yh = w0 + w1 * p.x;
              const err = yh - p.y;
              return `
                ${showErr ? `<line x1="${tx(p.x)}" y1="${ty(p.y)}" x2="${tx(p.x)}" y2="${ty(yh)}" stroke="#ea580c" stroke-width="1.6" stroke-dasharray="3 2" marker-end="url(#arrOrange)"/>` : ''}
                <circle cx="${tx(p.x)}" cy="${ty(p.y)}" r="4.5" fill="#0284c7"/>
                <circle cx="${tx(p.x)}" cy="${ty(yh)}" r="3.5" fill="#dc2626"/>
                <text x="${tx(p.x)}" y="${ty(p.y) - 7}" font-size="8.5" font-weight="700" text-anchor="middle" fill="#0369a1">y${i+1}=${p.y}</text>
                ${showErr ? `<text x="${tx(p.x) + 18}" y="${(ty(p.y) + ty(yh)) / 2 + 3}" font-size="8" font-weight="700" fill="#c2410c">e${i+1}=${err.toFixed(0)}</text>` : ''}`;
            }).join('')}
            <text x="180" y="143" font-size="9" font-weight="600" text-anchor="middle" fill="#334155">x (m²) · ŷ = ${w0} + ${w1}x · ${esc(lossTxt)}</text>
            <text x="14" y="20" font-size="9" fill="#475569">y</text>
          </svg>
        </div>`;
    }

    // 5. GRADIENT DESCENT (mũi tên hướng trượt + thông số x, f'(x), f(x), η)
    if (kind === 'gd') {
      const xVal = custom.x !== undefined ? custom.x : (isIdle ? 10 : Number((10 * Math.pow(0.8, step + 1)).toFixed(2)));
      const grad = custom.grad !== undefined ? custom.grad : Number((2 * xVal).toFixed(2));
      const fx = Number((xVal * xVal).toFixed(2));
      const lr = custom.lr ?? 0.1;
      const tx = x => 170 + (x / 11) * 135;
      const ty = x => 118 - ((x * x) / 112) * 94;
      let path = '';
      for (let x = -10.2; x <= 10.2; x += 0.6) path += (path ? ' L' : 'M') + `${tx(x).toFixed(1)},${ty(x).toFixed(1)}`;
      const clamped = Math.max(-10, Math.min(10, xVal));
      const bx = tx(clamped), by = ty(clamped);
      const dir = clamped >= 0 ? -1 : 1;
      return `
        <div class="anim-stage">
          <div class="anim-pill">${esc(pillText)}</div>
          <svg viewBox="0 0 340 144" class="anim-svg">
            ${ARROW_DEFS}
            <line x1="26" y1="118" x2="314" y2="118" stroke="#64748b" stroke-width="1.2" marker-end="url(#arrSlate)"/>
            <line x1="170" y1="14" x2="170" y2="118" stroke="#cbd5e1" stroke-dasharray="3 2"/>
            <path d="${path}" fill="none" stroke="#0284c7" stroke-width="2.2"/>
            <circle cx="170" cy="118" r="3.5" fill="#059669"/>
            ${!isIdle ? `<line x1="${bx}" y1="${by}" x2="${bx + dir * 34}" y2="${Math.min(116, by + 16)}" stroke="#ea580c" stroke-width="2.2" marker-end="url(#arrOrange)"/>` : ''}
            <circle cx="${bx}" cy="${by}" r="6.5" fill="#f59e0b" stroke="#fff" stroke-width="2" class="${isIdle ? '' : 'anim-pulse'}"/>
            <rect x="6" y="6" width="136" height="44" rx="6" fill="rgba(255,255,255,0.92)" stroke="#bae6fd"/>
            <text x="12" y="20" font-size="8.8" font-weight="700" fill="#0f172a">x = ${xVal} · η = ${lr}</text>
            <text x="12" y="33" font-size="8.8" font-weight="700" fill="#ea580c">f'(x) = 2x = ${grad}</text>
            <text x="12" y="45" font-size="8.8" font-weight="700" fill="#0284c7">f(x) = x² = ${fx}</text>
            <text x="170" y="135" font-size="9" font-weight="600" text-anchor="middle" fill="#059669">Đích cực tiểu x* = 0, f(0) = 0</text>
          </svg>
        </div>`;
    }

    // 6. LOGISTIC / ACTIVATION
    if (kind === 'logistic') {
      const z = custom.z !== undefined ? custom.z : (isIdle ? 0 : (-2.2 + progress * 4.2));
      const sig = v => 1 / (1 + Math.exp(-v));
      const yh = sig(z);
      const tx = v => 42 + ((v + 5) / 10) * 260;
      const ty = p => 116 - p * 90;
      let path = '';
      for (let v = -5; v <= 5.01; v += 0.25) path += (path ? ' L' : 'M') + `${tx(v).toFixed(1)},${ty(sig(v)).toFixed(1)}`;
      return `
        <div class="anim-stage">
          <div class="anim-pill">${esc(pillText)}</div>
          <svg viewBox="0 0 340 140" class="anim-svg">
            ${ARROW_DEFS}
            <line x1="42" y1="116" x2="312" y2="116" stroke="#64748b" stroke-width="1.2" marker-end="url(#arrSlate)"/>
            <line x1="${tx(0)}" y1="116" x2="${tx(0)}" y2="14" stroke="#94a3b8" marker-end="url(#arrSlate)"/>
            <line x1="42" y1="${ty(0.5)}" x2="306" y2="${ty(0.5)}" stroke="#cbd5e1" stroke-dasharray="3 3"/>
            <path d="${path}" fill="none" stroke="#ea580c" stroke-width="2.3"/>
            <line x1="${tx(z)}" y1="116" x2="${tx(z)}" y2="${ty(yh) + 7}" stroke="#0284c7" stroke-width="1.4" stroke-dasharray="3 2" marker-end="url(#arrBlue)"/>
            <circle cx="${tx(z)}" cy="${ty(yh)}" r="6" fill="#0284c7" stroke="#fff" stroke-width="2"/>
            <text x="36" y="${ty(1)+3}" font-size="8.5" text-anchor="end" fill="#64748b">1.0</text>
            <text x="36" y="${ty(0.5)+3}" font-size="8.5" text-anchor="end" fill="#64748b">0.5</text>
            <text x="36" y="${ty(0)+3}" font-size="8.5" text-anchor="end" fill="#64748b">0.0</text>
            <text x="172" y="133" font-size="9" font-weight="700" text-anchor="middle" fill="#0369a1">z = ${Number(z).toFixed(2)} → σ(z) = ${yh.toFixed(4)}</text>
          </svg>
        </div>`;
    }

    // 7. NEURAL NETWORK và BACKPROPAGATION — MŨI TÊN CHỈ CHIỀU RÕ RÀNG + THÔNG SỐ TỪNG LỚP!
    if (kind === 'nn') {
      const phase = isIdle ? 'idle' : (custom.phase || (/dA|dW|db|backprop|reversed|derivative|delta|grad/i.test(ln) ? 'back' : (/self\.W\[i\]|cập nhật|w_new/i.test(ln) ? 'update' : 'fwd')));
      const xVal = custom.x !== undefined ? custom.x : 1.0;
      const w1Val = custom.w1 !== undefined ? custom.w1 : 0.5;
      const a1Val = custom.a1 !== undefined ? custom.a1 : 0.6225;
      const w2Val = custom.w2 !== undefined ? custom.w2 : -0.4;
      const yhVal = custom.yh !== undefined ? custom.yh : 0.4381;
      const yVal = custom.y !== undefined ? custom.y : 1;
      const dw2Val = custom.dw2 !== undefined ? custom.dw2 : null;
      const dw1Val = custom.dw1 !== undefined ? custom.dw1 : null;
      const dOutVal = custom.dOut !== undefined ? custom.dOut : null;
      const w1New = custom.w1New !== undefined ? custom.w1New : null;
      const w2New = custom.w2New !== undefined ? custom.w2New : null;

      // 3-layer clear diagram with directional arrowheads and layer parameters
      const isBack = phase === 'back' || phase === 'back_out' || phase === 'back_hid';
      const isUpd = phase === 'update';
      const isFwd1 = phase === 'fwd1' || phase === 'fwd';
      const isFwd2 = phase === 'fwd2' || phase === 'fwd';
      const isBackOut = phase === 'back_out' || phase === 'back';
      const isBackHid = phase === 'back_hid' || phase === 'back';

      const e1Color = isUpd ? '#059669' : (isBackHid ? '#ea580c' : (isFwd1 ? '#0284c7' : '#94a3b8'));
      const e2Color = isUpd ? '#059669' : (isBackOut ? '#ea580c' : (isFwd2 ? '#0284c7' : '#94a3b8'));
      const e1Mark = isUpd ? 'url(#arrGreen)' : (isBackHid ? 'url(#arrOrange)' : (isFwd1 ? 'url(#arrBlue)' : 'url(#arrSlate)'));
      const e2Mark = isUpd ? 'url(#arrGreen)' : (isBackOut ? 'url(#arrOrange)' : (isFwd2 ? 'url(#arrBlue)' : 'url(#arrSlate)'));

      // Hướng vẽ đường thẳng theo đúng chiều mũi tên: Forward (trái → phải), Backprop (phải → trái)
      const e1Line = isBackHid
        ? `<line x1="150" y1="68" x2="80" y2="68" stroke="${e1Color}" stroke-width="2.6" stroke-dasharray="6 3" marker-end="${e1Mark}" class="anim-edge-fwd"/>`
        : `<line x1="76" y1="68" x2="146" y2="68" stroke="${e1Color}" stroke-width="${isFwd1 || isUpd ? 2.6 : 1.6}" ${isFwd1 ? 'stroke-dasharray="6 3" class="anim-edge-fwd"' : ''} marker-end="${e1Mark}"/>`;
      const e2Line = isBackOut
        ? `<line x1="254" y1="68" x2="196" y2="68" stroke="${e2Color}" stroke-width="2.6" stroke-dasharray="6 3" marker-end="${e2Mark}" class="anim-edge-fwd"/>`
        : `<line x1="192" y1="68" x2="250" y2="68" stroke="${e2Color}" stroke-width="${isFwd2 || isUpd ? 2.6 : 1.6}" ${isFwd2 ? 'stroke-dasharray="6 3" class="anim-edge-fwd"' : ''} marker-end="${e2Mark}"/>`;

      const dirBanner = isIdle
        ? 'Trạng thái ban đầu (Input → Hidden → Output)'
        : (isBack ? '◀ Chiều lan truyền ngược (Backpropagation: Output → Hidden → Input)'
          : (isUpd ? '✓ Cập nhật trọng số w₁, w₂ tại từng kết nối'
            : '▶ Chiều lan truyền xuôi (Feedforward: Input → Hidden → Output)'));

      const e1Top = isUpd && w1New !== null ? `w₁→${w1New}` : `w₁=${w1Val}`;
      const e1Bot = isBackHid && dw1Val !== null ? `∂L/∂w₁=${dw1Val}` : (isFwd1 ? `z₁=${(xVal * w1Val).toFixed(2)}` : '');
      const e2Top = isUpd && w2New !== null ? `w₂→${w2New}` : `w₂=${w2Val}`;
      const e2Bot = isBackOut && dw2Val !== null ? `∂L/∂w₂=${dw2Val}` : (isBackOut && dOutVal !== null ? `δ=${dOutVal}` : (isFwd2 ? `z₂=${(a1Val * w2Val).toFixed(2)}` : ''));

      return `
        <div class="anim-stage">
          <div class="anim-pill">${esc(pillText)}</div>
          <svg viewBox="0 0 340 152" class="anim-svg">
            ${ARROW_DEFS}
            <!-- Nhãn từng lớp -->
            <text x="54" y="18" font-size="8.5" font-weight="700" text-anchor="middle" fill="#64748b">INPUT</text>
            <text x="170" y="18" font-size="8.5" font-weight="700" text-anchor="middle" fill="#64748b">HIDDEN (σ)</text>
            <text x="278" y="18" font-size="8.5" font-weight="700" text-anchor="middle" fill="#64748b">OUTPUT (σ)</text>

            <!-- Kết nối có mũi tên chỉ chiều tính toán -->
            ${e1Line}
            ${e2Line}

            <!-- Thông số trọng số / đạo hàm trên từng cạnh -->
            <text x="112" y="56" font-size="8.8" font-weight="700" text-anchor="middle" fill="${e1Color}">${esc(e1Top)}</text>
            ${e1Bot ? `<text x="112" y="84" font-size="8.2" font-weight="700" text-anchor="middle" fill="${isBackHid ? '#c2410c' : '#0369a1'}">${esc(e1Bot)}</text>` : ''}

            <text x="224" y="56" font-size="8.8" font-weight="700" text-anchor="middle" fill="${e2Color}">${esc(e2Top)}</text>
            ${e2Bot ? `<text x="224" y="84" font-size="8.2" font-weight="700" text-anchor="middle" fill="${isBackOut ? '#c2410c' : '#0369a1'}">${esc(e2Bot)}</text>` : ''}

            <!-- Node Input -->
            <circle cx="54" cy="68" r="21" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
            <text x="54" y="65" text-anchor="middle" font-size="10" font-weight="800" fill="#0369a1">x</text>
            <text x="54" y="78" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0f172a">${xVal}</text>

            <!-- Node Hidden -->
            <circle cx="170" cy="68" r="22" fill="${isFwd1 || isBackHid ? '#fef08a' : '#fffbeb'}" stroke="${isBackHid ? '#ea580c' : '#d97706'}" stroke-width="${isFwd1 || isBackHid ? 2.6 : 1.8}"/>
            <text x="170" y="65" text-anchor="middle" font-size="10" font-weight="800" fill="#92400e">a₁</text>
            <text x="170" y="78" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0f172a">${isIdle ? '?' : a1Val}</text>

            <!-- Node Output -->
            <circle cx="278" cy="68" r="22" fill="${isFwd2 || isBackOut ? '#ede9fe' : '#f8fafc'}" stroke="${isBackOut ? '#ea580c' : '#7c3aed'}" stroke-width="${isFwd2 || isBackOut ? 2.6 : 1.8}"/>
            <text x="278" y="65" text-anchor="middle" font-size="10" font-weight="800" fill="#5b21b6">ŷ</text>
            <text x="278" y="78" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0f172a">${isIdle || phase === 'fwd1' ? '?' : yhVal}</text>
            <text x="278" y="106" text-anchor="middle" font-size="8.5" font-weight="700" fill="#059669">Nhãn y = ${yVal}</text>

            <!-- Chú thích chiều tính toán -->
            <text x="170" y="138" font-size="8.8" font-weight="700" text-anchor="middle" fill="${isBack ? '#c2410c' : (isUpd ? '#059669' : '#0284c7')}">${esc(dirBanner)}</text>
          </svg>
        </div>`;
    }

    // 8. CNN PIPELINE
    if (kind === 'cnn') {
      const stages = ['Ảnh vào', 'Conv2D', 'Pooling', 'Dense', 'Output'];
      const activeIdx = isIdle ? -1 : Math.min(stages.length - 1, Math.floor(progress * stages.length));
      return `
        <div class="anim-stage">
          <div class="anim-pill">${esc(pillText)}</div>
          <div class="anim-pipe">
            ${stages.map((st, idx) => `
              <div class="anim-pipe-node ${idx === activeIdx ? 'is-hi' : (idx < activeIdx ? 'is-done' : '')}">
                <span>${idx + 1}</span><b>${st}</b>
              </div>${idx < stages.length - 1 ? '<span class="anim-pipe-arr">→</span>' : ''}`).join('')}
          </div>
        </div>`;
    }

    // 9. SVM (mũi tên độ rộng lề + thông số Margin, Hinge Loss)
    if (kind === 'svm') {
      const margin = custom.margin ?? '2.00';
      const score = custom.score ?? '1.00';
      const hinge = custom.hinge ?? '0.00';
      return `
        <div class="anim-stage">
          <div class="anim-pill">${esc(pillText)}</div>
          <svg viewBox="0 0 340 140" class="anim-svg">
            ${ARROW_DEFS}
            <polygon points="105,14 185,14 245,114 165,114" fill="rgba(2,132,199,0.12)"/>
            <line x1="145" y1="14" x2="205" y2="114" stroke="#0f172a" stroke-width="2.2"/>
            <line x1="105" y1="14" x2="165" y2="114" stroke="#0284c7" stroke-width="1.4" stroke-dasharray="4 3"/>
            <line x1="185" y1="14" x2="245" y2="114" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="4 3"/>
            <line x1="138" y1="68" x2="210" y2="44" stroke="#059669" stroke-width="1.8" marker-start="url(#arrGreen)" marker-end="url(#arrGreen)"/>
            <circle cx="80" cy="44" r="4.5" fill="#0284c7"/><circle cx="122" cy="42" r="5.5" fill="#0284c7" stroke="#facc15" stroke-width="2"/>
            <circle cx="250" cy="48" r="4.5" fill="#dc2626"/><circle cx="215" cy="64" r="5.5" fill="#dc2626" stroke="#facc15" stroke-width="2"/>
            <text x="170" y="132" font-size="8.8" font-weight="700" text-anchor="middle" fill="#0369a1">Margin = ${margin} · y·f(x) = ${score} · Hinge = ${hinge}</text>
          </svg>
        </div>`;
    }

    // 10. K-MEANS và PCA (mũi tên dịch tâm cụm và trục chiếu PC1)
    if (kind === 'kmeans') {
      const c1x = isIdle ? 76 : 98, c1y = isIdle ? 68 : 60;
      const c2x = isIdle ? 260 : 242, c2y = isIdle ? 54 : 66;
      return `
        <div class="anim-stage">
          <div class="anim-pill">${esc(pillText)}</div>
          <svg viewBox="0 0 340 140" class="anim-svg">
            ${ARROW_DEFS}
            ${step >= 2 ? '<line x1="36" y1="100" x2="306" y2="30" stroke="#7c3aed" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#arrBlue)"/>' : ''}
            ${!isIdle ? `<line x1="76" y1="68" x2="${c1x - 8}" y2="${c1y + 2}" stroke="#0284c7" stroke-width="1.6" marker-end="url(#arrBlue)"/>` : ''}
            ${!isIdle ? `<line x1="260" y1="54" x2="${c2x + 8}" y2="${c2y - 3}" stroke="#ea580c" stroke-width="1.6" marker-end="url(#arrOrange)"/>` : ''}
            <circle cx="92" cy="50" r="4.5" fill="#0284c7"/><circle cx="108" cy="68" r="4.5" fill="#0284c7"/>
            <circle cx="234" cy="54" r="4.5" fill="#ea580c"/><circle cx="250" cy="74" r="4.5" fill="#ea580c"/>
            <circle cx="${c1x}" cy="${c1y}" r="8" fill="#0369a1" stroke="#fde047" stroke-width="2"/>
            <circle cx="${c2x}" cy="${c2y}" r="8" fill="#c2410c" stroke="#fde047" stroke-width="2"/>
            <text x="${c1x}" y="${c1y + 3}" font-size="8.5" font-weight="800" text-anchor="middle" fill="#fff">μ₁</text>
            <text x="${c2x}" y="${c2y + 3}" font-size="8.5" font-weight="800" text-anchor="middle" fill="#fff">μ₂</text>
            <text x="170" y="132" font-size="8.8" font-weight="700" text-anchor="middle" fill="#475569">${esc(custom.note || 'Mũi tên chỉ hướng dịch chuyển tâm cụm μ₁, μ₂')}</text>
          </svg>
        </div>`;
    }

    // 11. RNN / LSTM (mũi tên rõ ràng giữa các bước thời gian + giá trị x_t, s_t, c_t)
    if (kind === 'rnn') {
      const activeT = isIdle ? -1 : Math.min(2, step % 3);
      const seq = custom.seq || [{ xt: 1.0, s: 0.54, c: 0.48 }, { xt: 0.5, s: 0.47, c: 0.61 }, { xt: -0.8, s: -0.25, c: 0.49 }];
      return `
        <div class="anim-stage">
          <div class="anim-pill">${esc(pillText)}</div>
          <svg viewBox="0 0 340 138" class="anim-svg">
            ${ARROW_DEFS}
            <line x1="34" y1="24" x2="306" y2="24" stroke="#059669" stroke-width="2.4" stroke-dasharray="5 3" marker-end="url(#arrGreen)" class="${isIdle ? '' : 'anim-edge-fwd'}"/>
            <text x="170" y="14" font-size="8.5" font-weight="700" text-anchor="middle" fill="#059669">LSTM Cell State cₜ (truyền dài hạn →)</text>
            ${seq.map((it, i) => {
              const cx = 74 + i * 96;
              const isAct = i === activeT;
              return `
                <rect x="${cx - 30}" y="44" width="60" height="40" rx="8" fill="${isAct ? '#fef08a' : '#e0f2fe'}" stroke="${isAct ? '#d97706' : '#0284c7'}" stroke-width="${isAct ? 2.4 : 1.6}"/>
                <text x="${cx}" y="60" font-size="9.5" font-weight="800" text-anchor="middle" fill="#0f172a">t=${i+1}: s=${it.s}</text>
                <text x="${cx}" y="75" font-size="8.2" font-weight="700" text-anchor="middle" fill="#059669">c=${it.c}</text>
                <text x="${cx}" y="122" font-size="9" font-weight="700" text-anchor="middle" fill="#475569">x${i+1}=${it.xt}</text>
                <line x1="${cx}" y1="110" x2="${cx}" y2="87" stroke="#64748b" stroke-width="1.6" marker-end="url(#arrSlate)"/>
                ${i < 2 ? `<line x1="${cx + 31}" y1="64" x2="${cx + 63}" y2="64" stroke="#0284c7" stroke-width="2" marker-end="url(#arrBlue)"/>` : ''}`;
            }).join('')}
          </svg>
        </div>`;
    }

    // 12. ATTENTION (mũi tên có hướng Q → Key → αᵢ)
    if (kind === 'attention') {
      const ws = custom.weights || [0.55, 0.30, 0.15];
      const toks = ['Tôi', 'học', 'AI'];
      return `
        <div class="anim-stage">
          <div class="anim-pill">${esc(pillText)}</div>
          <svg viewBox="0 0 340 138" class="anim-svg">
            ${ARROW_DEFS}
            ${toks.map((tk, i) => {
              const x = 68 + i * 102;
              const sw = Math.max(1.5, (ws[i] || 0.2) * 5.5);
              return `
                <line x1="170" y1="32" x2="${x}" y2="82" stroke="#0284c7" stroke-width="${sw.toFixed(1)}" marker-end="url(#arrBlue)"/>
                <rect x="${x - 30}" y="86" width="60" height="28" rx="7" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.6"/>
                <text x="${x}" y="104" font-size="10.5" font-weight="700" text-anchor="middle" fill="#0f172a">${tk}</text>
                <text x="${x}" y="128" font-size="8.8" font-weight="700" text-anchor="middle" fill="#0369a1">α${i + 1} = ${(ws[i] || 0).toFixed(3)}</text>`;
            }).join('')}
            <rect x="116" y="6" width="108" height="26" rx="12" fill="#0f172a"/>
            <text x="170" y="23" font-size="9.5" font-weight="700" text-anchor="middle" fill="#fde68a">Query Q → Keys</text>
          </svg>
        </div>`;
    }

    // 13. GAN
    if (kind === 'gan') {
      const isG = step === 1, isD = step === 0;
      const dr = custom.dr ?? '0.90', df = custom.df ?? '0.20';
      return `
        <div class="anim-stage">
          <div class="anim-pill">${esc(pillText)}</div>
          <div class="anim-pipe">
            <div class="anim-pipe-node ${isG ? 'is-hi' : ''}"><span>z</span><b>Noise</b></div>
            <span class="anim-pipe-arr">→</span>
            <div class="anim-pipe-node ${isG ? 'is-hi' : ''}"><span>G</span><b>Generator</b></div>
            <span class="anim-pipe-arr">→</span>
            <div class="anim-pipe-node ${isD ? 'is-hi' : ''}"><span>D</span><b>D(x)=${dr} · D(G)=${df}</b></div>
          </div>
        </div>`;
    }

    // 14. ANOMALY
    if (kind === 'anomaly') {
      const z = Math.max(-3.5, Math.min(3.5, custom.z ?? 2.6));
      const tx = v => 170 + v * 38;
      const ty = v => 110 - Math.exp(-0.5 * v * v) * 82;
      let path = '';
      for (let v = -3.6; v <= 3.61; v += 0.15) path += (path ? ' L' : 'M') + `${tx(v).toFixed(1)},${ty(v).toFixed(1)}`;
      const isAnom = Math.abs(z) > 2.1;
      return `
        <div class="anim-stage">
          <div class="anim-pill">${esc(pillText)}</div>
          <svg viewBox="0 0 340 134" class="anim-svg">
            ${ARROW_DEFS}
            <line x1="26" y1="110" x2="314" y2="110" stroke="#64748b" stroke-width="1.2" marker-end="url(#arrSlate)"/>
            <path d="${path}" fill="none" stroke="#0284c7" stroke-width="2.2"/>
            <line x1="${tx(z)}" y1="110" x2="${tx(z)}" y2="${ty(z) + 7}" stroke="${isAnom ? '#dc2626' : '#059669'}" stroke-width="1.6" marker-end="${isAnom ? 'url(#arrOrange)' : 'url(#arrGreen)'}"/>
            <circle cx="${tx(z)}" cy="${ty(z)}" r="6" fill="${isAnom ? '#dc2626' : '#059669'}" stroke="#fff" stroke-width="2"/>
            <text x="170" y="128" font-size="8.8" font-weight="700" text-anchor="middle" fill="${isAnom ? '#dc2626' : '#059669'}">x=${custom.x ?? 14.5} · μ=${custom.mu ?? 10} · σ=${custom.sd ?? 1.5} → ${isAnom ? 'Bất thường' : 'Bình thường'}</text>
          </svg>
        </div>`;
    }

    // 15. DEFAULT PIPELINE / SCALAR VARIABLES
    const entries = Object.entries(vars || {}).slice(0, 6);
    const changed = new Set(entries.filter(([k, v]) => prevVars[k] !== v).map(([k]) => k));
    return `
      <div class="anim-stage">
        <div class="anim-pill">${esc(pillText)}</div>
        <div class="anim-var-stage">
          ${entries.length ? entries.map(([k, v]) => `
            <div class="anim-var-tile ${!isIdle && changed.has(k) ? 'is-hi' : ''}">
              <span class="av-k">${esc(k)}</span>
              <span class="av-v">${esc(String(v).slice(0, 28))}</span>
            </div>`).join('') : `<div class="anim-pipe">
              <div class="anim-pipe-node ${!isIdle && progress < 0.35 ? 'is-hi' : (progress >= 0.35 ? 'is-done' : '')}"><span>1</span><b>Nạp lệnh</b></div>
              <span class="anim-pipe-arr">→</span>
              <div class="anim-pipe-node ${progress >= 0.35 && progress < 0.8 ? 'is-hi' : (progress >= 0.8 ? 'is-done' : '')}"><span>2</span><b>Thực thi</b></div>
              <span class="anim-pipe-arr">→</span>
              <div class="anim-pipe-node ${progress >= 0.8 ? 'is-hi' : ''}"><span>3</span><b>Xuất kết quả</b></div>
            </div>`}
        </div>
      </div>`;
  }

  /* ---------- GẮN SỰ KIỆN CHO THANH TIẾN TRÌNH VISUALGO ---------- */
  function bindPlayerBar(barEl, { total, getState, setStep, onTogglePlay, onToggleLoop, onCycleSpeed }) {
    if (!barEl) return;
    const go = idx => setStep(Math.max(-1, Math.min(total - 1, idx)));
    barEl.querySelector('[data-va-first]')?.addEventListener('click', () => go(-1));
    barEl.querySelector('[data-va-prev]')?.addEventListener('click', () => go(getState().step - 1));
    barEl.querySelector('[data-va-next]')?.addEventListener('click', () => go(getState().step + 1));
    barEl.querySelector('[data-va-last]')?.addEventListener('click', () => go(total - 1));
    barEl.querySelector('[data-va-play]')?.addEventListener('click', () => onTogglePlay());
    barEl.querySelector('[data-va-loop]')?.addEventListener('click', () => onToggleLoop());
    barEl.querySelector('[data-va-speed]')?.addEventListener('click', () => onCycleSpeed());

    const scrub = barEl.querySelector('[data-va-scrub]');
    if (scrub) {
      const pickAt = clientX => {
        const rect = scrub.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
        if (ratio <= 0.02) { go(-1); return; }
        go(Math.min(total - 1, Math.floor(ratio * total)));
      };
      scrub.addEventListener('click', e => pickAt(e.clientX));
      scrub.addEventListener('pointerdown', e => {
        pickAt(e.clientX);
        const onMove = mv => pickAt(mv.clientX);
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    }
  }

  window.MLAnimator = {
    renderPlayerBar,
    bindPlayerBar,
    moveGlideBar,
    detectKind,
    renderStage
  };
})();
