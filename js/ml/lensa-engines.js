/* =========================================================================
 * INTERACTIVE SIMULATION ENGINES – 6-STEP VISUAL STAGES & 4 GAMES
 * Minimal high-contrast visual style (#020617 / #0f172a / #4f46e5)
 * + Smooth animations, live KaTeX formulas, and real-time interactive controls
 * ========================================================================= */
(function () {
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const sig = z => 1 / (1 + Math.exp(-clamp(z, -20, 20)));

  function tex(str, display = false) {
    if (window.katex) {
      try { return window.katex.renderToString(str, { displayMode: display, throwOnError: false }); }
      catch {}
    }
    return `<code>${esc(str)}</code>`;
  }

  /* ==================== SHARED DATASETS ==================== */
  // Lensa ML exact Cats (orange circles) vs Dogs (cyan squares) dataset: [logWeight, snoutCm, isCat]
  const ANIMALS = [
    [3.3, 2.6, 1], [3.6, 2.2, 1], [4.1, 2.7, 1], [4.2, 3.2, 1], [4.4, 2.5, 1],
    [4.5, 2.9, 1], [4.7, 2.4, 1], [4.8, 1.9, 1], [5.1, 1.9, 1], [5.2, 2.7, 1],
    [5.6, 3.0, 1], [5.8, 2.6, 1], [4.3, 3.1, 1], [4.9, 2.5, 1],
    [1.8, 2.7, 0], [1.8, 3.0, 0], [1.8, 4.1, 0], [2.4, 3.5, 0], [2.4, 4.9, 0],
    [8.5, 2.1, 0], [10.1, 1.2, 0], [10.5, 1.3, 0], [12.0, 10.0, 0], [17.2, 5.2, 0],
    [19.5, 8.2, 0], [21.0, 8.5, 0], [29.0, 9.9, 0], [29.2, 5.9, 0]
  ];
  const HELD_OUT = [
    [3.9, 2.4, 1], [4.6, 3.1, 1], [5.3, 2.3, 1], [4.0, 2.8, 1], [5.0, 2.9, 1], [3.5, 2.5, 1],
    [2.0, 3.8, 0], [2.2, 4.4, 0], [9.2, 1.7, 0], [14.5, 6.8, 0], [24.0, 7.5, 0], [1.6, 2.5, 0]
  ];
  const GD_PTS = [
    { x: 0.5, y: 1.5 }, { x: 0.75, y: 1.7 }, { x: 1.0, y: 1.3 }, { x: 1.25, y: 2.3 },
    { x: 1.5, y: 2.2 }, { x: 1.75, y: 3.1 }, { x: 2.0, y: 2.7 }, { x: 2.25, y: 4.1 },
    { x: 2.5, y: 4.0 }, { x: 2.75, y: 4.4 }
  ];
  const ATTN_TOKENS = ['The', 'cat', 'sat', 'on', 'the', 'mat'];
  const ATTN_MAT = [
    [0.24, 0.21, 0.14, 0.12, 0.16, 0.13],
    [0.20, 0.22, 0.16, 0.10, 0.19, 0.13],
    [0.11, 0.31, 0.22, 0.14, 0.08, 0.14],
    [0.09, 0.13, 0.24, 0.18, 0.12, 0.24],
    [0.21, 0.15, 0.10, 0.13, 0.22, 0.19],
    [0.10, 0.17, 0.19, 0.22, 0.13, 0.19]
  ];

  function kpiHtml(items) {
    return `<div class="lm-kpis">${items.map(it => `
      <div class="lm-kpi">
        <span class="lm-kpi-lbl">${esc(it.lbl)}</span>
        <strong class="lm-kpi-val" style="${it.color ? `color:${it.color}` : ''}">${it.val}</strong>
      </div>`).join('')}</div>`;
  }

  /* =========================================================================
   * ENGINE 1: NEURAL NETWORKS (Exact 6-step Lensa ML experience)
   * ========================================================================= */
  function buildNeuralNetSteps(exp, isEn) {
    const L = (vi, en) => isEn ? en : vi;
    const toX = w => 58 + (Math.log(clamp(w, 1, 40)) / Math.log(40)) * 390;
    const toY = s => 228 - (clamp(s, 0, 12) / 12) * 196;
    const normW = w => (Math.log(w) - 1.75) / 0.88;
    const normS = s => (s - 4.5) / 2.4;

    return [
      {
        title: L('Dữ liệu trở thành những con số', 'Animals Become Numbers'),
        sub: L('Hai đại lượng đo trên mỗi cá thể và vị trí của cụm Mèo', 'Two measurements per animal, and where the cats sit'),
        caption: L('Bấm vào bất kỳ vị trí nào trên đồ thị để kiểm tra tọa độ (cân nặng, độ dài mõm).', 'Click anywhere on the plot to inspect a point’s coordinates (weight, snout length).'),
        prose: L(
          'Trước khi mạng nơ-ron học được điều gì, thế giới thực phải được biểu diễn thành vector số. Mỗi hình tròn cam là một con mèo (nhẹ, mõm ngắn), còn hình vuông xanh là chó (trải rộng hai phía).',
          'Before a neural network can learn anything, each example becomes a vector of numbers. Orange circles are cats (tight cluster in the middle-bottom); cyan squares are dogs.'
        ),
        render(el) {
          let selW = 4.5, selS = 2.5;
          const draw = () => {
            const ticksX = [1, 2, 5, 10, 20, 40];
            const ticksY = [0, 3, 6, 9, 12];
            el.innerHTML = `
              <svg class="lm-svg" id="nnS1" viewBox="0 0 490 264" style="cursor:crosshair">
                <rect x="58" y="24" width="390" height="204" fill="#0b1222" stroke="#1e293b" rx="6"/>
                ${ticksY.map(t => `<line x1="58" y1="${toY(t)}" x2="448" y2="${toY(t)}" stroke="#1e293b" stroke-dasharray="3 4"/><text x="48" y="${toY(t) + 4}" text-anchor="end" fill="#64748b" font-size="10.5">${t}</text>`).join('')}
                ${ticksX.map(t => `<line x1="${toX(t)}" y1="24" x2="${toX(t)}" y2="228" stroke="#1e293b" stroke-dasharray="3 4"/><text x="${toX(t)}" y="244" text-anchor="middle" fill="#64748b" font-size="10.5">${t}</text>`).join('')}
                <text x="253" y="260" text-anchor="middle" fill="#94a3b8" font-size="11">${L('cân nặng, kg (thang log)', 'body weight, kg (log scale)')}</text>
                <text x="18" y="130" text-anchor="middle" fill="#94a3b8" font-size="11" transform="rotate(-90 18 130)">${L('mõm, cm', 'snout, cm')}</text>
                ${ANIMALS.map(([w, s, c]) => c
                  ? `<circle cx="${toX(w).toFixed(1)}" cy="${toY(s).toFixed(1)}" r="4.8" fill="#fbbf24" stroke="#0f172a" stroke-width="1.2"/>`
                  : `<rect x="${(toX(w) - 4.3).toFixed(1)}" y="${(toY(s) - 4.3).toFixed(1)}" width="8.6" height="8.6" rx="1.5" fill="#38bdf8" stroke="#0f172a" stroke-width="1.2"/>`
                ).join('')}
                <g class="lm-crosshair">
                  <line x1="${toX(selW) - 9}" y1="${toY(selS)}" x2="${toX(selW) + 9}" y2="${toY(selS)}" stroke="#fff" stroke-width="2"/>
                  <line x1="${toX(selW)}" y1="${toY(selS) - 9}" x2="${toX(selW)}" y2="${toY(selS) + 9}" stroke="#fff" stroke-width="2"/>
                </g>
              </svg>
              ${kpiHtml([
                { lbl: L('Cân nặng x₁', 'Body weight x₁'), val: `${selW.toFixed(1)} kg`, color: '#38bdf8' },
                { lbl: L('Độ dài mõm x₂', 'Snout length x₂'), val: `${selS.toFixed(1)} cm`, color: '#a78bfa' },
                { lbl: L('Tọa độ chuẩn hóa', 'Normalized (x₁, x₂)'), val: `(${normW(selW).toFixed(2)}, ${normS(selS).toFixed(2)})`, color: '#fbbf24' }
              ])}`;
            el.querySelector('#nnS1').addEventListener('click', ev => {
              const rect = ev.currentTarget.getBoundingClientRect();
              const px = ((ev.clientX - rect.left) / rect.width) * 490;
              const py = ((ev.clientY - rect.top) / rect.height) * 264;
              selW = clamp(Math.exp(((px - 58) / 390) * Math.log(40)), 1.1, 38);
              selS = clamp(((228 - py) / 196) * 12, 0.3, 11.8);
              draw();
            });
          };
          draw();
        }
      },
      {
        title: L('Một nơ-ron vẽ một đường thẳng', 'One Neuron Draws a Line'),
        sub: L('Vì sao một ranh giới tuyến tính duy nhất không bao bọc nổi cụm ở giữa', 'Why a single linear boundary cannot enclose an interior cluster'),
        caption: L('Kéo thanh góc xoay và độ lệch bias: đường thẳng luôn để sót một bên chó.', 'Drag angle and bias: a single straight line can never separate dogs on both sides of cats.'),
        prose: L(
          'Một nơ-ron tính tổng có trọng số z = w₁x₁ + w₂x₂ + b rồi đi qua hàm Sigmoid. Đường z = 0 chia mặt phẳng thành đúng hai nửa, nên không thể tách cụm mèo bị kẹp giữa hai nhóm chó.',
          'A single neuron computes z = w₁x₁ + w₂x₂ + b and passes it through sigmoid. Because z = 0 is a straight line, it always misclassifies dogs on the opposite flank.'
        ),
        render(el) {
          let angle = -25, bias = 0.2;
          el.innerHTML = `<div class="lm-slot-top"></div>
            <div class="lm-sliders">
              <label><span>${L('Góc đường biên', 'Boundary angle')}</span><input type="range" id="nn2A" min="-180" max="180" value="${angle}"><b id="nn2Av">${angle}°</b></label>
              <label><span>Bias (b)</span><input type="range" id="nn2B" min="-2.5" max="2.5" step="0.1" value="${bias}"><b id="nn2Bv">${bias.toFixed(1)}</b></label>
            </div>
            <div class="lm-slot-bot"></div>`;
          const topEl = el.querySelector('.lm-slot-top'), botEl = el.querySelector('.lm-slot-bot');
          const avEl = el.querySelector('#nn2Av'), bvEl = el.querySelector('#nn2Bv');
          const renderView = () => {
            const rad = angle * Math.PI / 180;
            const w1 = Math.cos(rad) * 3.2, w2 = Math.sin(rad) * 3.2;
            let ok = 0;
            ANIMALS.forEach(([w, s, c]) => {
              const p = sig(w1 * normW(w) + w2 * normS(s) + bias);
              if ((p >= 0.5 ? 1 : 0) === c) ok++;
            });
            let cells = '';
            const gw = 390 / 24, gh = 204 / 14;
            for (let i = 0; i < 24; i++) for (let j = 0; j < 14; j++) {
              const w = Math.exp(((i + 0.5) / 24) * Math.log(40));
              const s = 12 * (1 - (j + 0.5) / 14);
              const p = sig(w1 * normW(w) + w2 * normS(s) + bias);
              const col = p >= 0.5 ? `rgba(251,191,36,${(0.08 + (p - 0.5) * 0.42).toFixed(2)})` : `rgba(56,189,248,${(0.08 + (0.5 - p) * 0.42).toFixed(2)})`;
              cells += `<rect x="${(58 + i * gw).toFixed(1)}" y="${(24 + j * gh).toFixed(1)}" width="${(gw + 0.6).toFixed(1)}" height="${(gh + 0.6).toFixed(1)}" fill="${col}"/>`;
            }
            avEl.textContent = `${angle}°`;
            bvEl.textContent = bias.toFixed(1);
            topEl.innerHTML = `<svg class="lm-svg" viewBox="0 0 490 250">
              <rect x="58" y="24" width="390" height="204" fill="#0b1222" stroke="#1e293b" rx="6"/>
              ${cells}
              ${ANIMALS.map(([w, s, c]) => c
                ? `<circle cx="${toX(w).toFixed(1)}" cy="${toY(s).toFixed(1)}" r="4.6" fill="#fbbf24" stroke="#020617" stroke-width="1.2"/>`
                : `<rect x="${(toX(w) - 4.2).toFixed(1)}" y="${(toY(s) - 4.2).toFixed(1)}" width="8.4" height="8.4" rx="1.4" fill="#38bdf8" stroke="#020617" stroke-width="1.2"/>`
              ).join('')}
            </svg>`;
            botEl.innerHTML = kpiHtml([
              { lbl: L('Độ chính xác', 'Accuracy'), val: `${ok}/${ANIMALS.length} (${Math.round(ok / ANIMALS.length * 100)}%)`, color: ok >= 24 ? '#4ade80' : '#fbbf24' },
              { lbl: L('Trọng số (w₁, w₂)', 'Weights (w₁, w₂)'), val: `(${w1.toFixed(1)}, ${w2.toFixed(1)})`, color: '#a78bfa' }
            ]);
          };
          el.querySelector('#nn2A').addEventListener('input', e => { angle = +e.target.value; renderView(); });
          el.querySelector('#nn2B').addEventListener('input', e => { bias = +e.target.value; renderView(); });
          renderView();
        }
      },
      {
        title: L('Các nơ-ron ẩn kết hợp nhiều đường biên', 'Hidden Neurons Combine Lines'),
        sub: L('Hai ranh giới tuyến tính hợp lại tạo thành vùng đóng cho cụm Mèo', 'Two linear fences combine to enclose the cat region'),
        caption: L('Chuyển đổi giữa nơ-ron ẩn h₁, h₂ và đầu ra Output để thấy cách hai nửa mặt phẳng giao nhau.', 'Switch between hidden neuron 1, hidden neuron 2, and output neuron to watch regions combine.'),
        prose: L(
          'Nơ-ron h₁ chặn phía chó nặng, nơ-ron h₂ chặn phía chó nhẹ/mõm dài. Nơ-ron đầu ra chỉ bật sáng (P(cat) ≈ 1) khi h₁ = 1 và h₂ = 0 — tạo nên vùng phân loại phi tuyến.',
          'Hidden neuron h₁ fences off heavier dogs; h₂ fences off lighter/long-snout dogs. The output neuron fires only in the region where h₁ ≈ 1 and h₂ ≈ 0.'
        ),
        render(el) {
          let view = 'out';
          const evalH1 = (w, s) => sig(-12.29 * normW(w) + 1.29 * normS(s) + 4.07);
          const evalH2 = (w, s) => sig(-8.51 * normW(w) + 10.09 * normS(s) - 0.17);
          const evalOut = (w, s) => sig(15.7 * evalH1(w, s) - 16.3 * evalH2(w, s) - 7.4);

          const draw = () => {
            let cells = '';
            const gw = 390 / 28, gh = 196 / 16;
            for (let i = 0; i < 28; i++) for (let j = 0; j < 16; j++) {
              const w = Math.exp(((i + 0.5) / 28) * Math.log(40));
              const s = 12 * (1 - (j + 0.5) / 16);
              const p = view === 'h1' ? evalH1(w, s) : (view === 'h2' ? evalH2(w, s) : evalOut(w, s));
              const col = p >= 0.5
                ? (view === 'h1' ? `rgba(167,139,250,${(0.1 + (p - 0.5) * 0.55).toFixed(2)})`
                  : view === 'h2' ? `rgba(244,114,182,${(0.1 + (p - 0.5) * 0.55).toFixed(2)})`
                  : `rgba(251,191,36,${(0.1 + (p - 0.5) * 0.55).toFixed(2)})`)
                : `rgba(56,189,248,${(0.08 + (0.5 - p) * 0.42).toFixed(2)})`;
              cells += `<rect x="${(58 + i * gw).toFixed(1)}" y="${(24 + j * gh).toFixed(1)}" width="${(gw + 0.6).toFixed(1)}" height="${(gh + 0.6).toFixed(1)}" fill="${col}"/>`;
            }
            el.innerHTML = `
              <div class="lm-pills">
                <button type="button" class="lm-pill ${view === 'h1' ? 'is-purple' : ''}" data-v="h1">hidden neuron 1 (h₁)</button>
                <button type="button" class="lm-pill ${view === 'h2' ? 'is-pink' : ''}" data-v="h2">hidden neuron 2 (h₂)</button>
                <button type="button" class="lm-pill ${view === 'out' ? 'is-green' : ''}" data-v="out">output neuron P(cat)</button>
              </div>
              <svg class="lm-svg" viewBox="0 0 490 240">
                <rect x="58" y="24" width="390" height="196" fill="#0b1222" stroke="#1e293b" rx="6"/>
                ${cells}
                ${ANIMALS.map(([w, s, c]) => c
                  ? `<circle cx="${toX(w).toFixed(1)}" cy="${toY(s).toFixed(1)}" r="4.5" fill="#fbbf24" stroke="#020617" stroke-width="1.2"/>`
                  : `<rect x="${(toX(w) - 4).toFixed(1)}" y="${(toY(s) - 4).toFixed(1)}" width="8" height="8" rx="1.4" fill="#38bdf8" stroke="#020617" stroke-width="1.2"/>`
                ).join('')}
              </svg>
              ${kpiHtml([
                { lbl: 'h₁=0, h₂=0', val: 'P ≈ 0.00', color: '#38bdf8' },
                { lbl: 'h₁=1, h₂=0 (Cat)', val: 'P ≈ 1.00', color: '#fbbf24' },
                { lbl: 'h₁=1, h₂=1', val: 'P ≈ 0.00', color: '#38bdf8' },
                { lbl: L('Độ chính xác', 'Accuracy'), val: '28/28 (100%)', color: '#4ade80' }
              ])}`;
            el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; draw(); });
          };
          draw();
        }
      },
      {
        title: L('Lan truyền xuôi (The Forward Pass)', 'The Forward Pass'),
        sub: L('Theo dõi một cá thể đi qua từng phép nhân trọng số và hàm kích hoạt', 'Follow one animal through every multiplication'),
        caption: L('Màu cam = trọng số dương, màu xanh = trọng số âm; cạnh càng dày trọng số càng lớn.', 'Edge colour: amber = positive weight, blue = negative; thicker = larger.'),
        prose: L(
          'Toàn bộ lan truyền xuôi chỉ là hai tầng nhân trọng số cộng bias rồi nén qua hàm Sigmoid σ(z). Hãy kéo hai thanh trượt cân nặng và độ dài mõm để xem giá trị từng nơ-ron đổi tức thì.',
          'That’s the whole forward pass: two rows of weighted sums and squashes. Drag Body weight and Snout length to watch every node and verdict update live.'
        ),
        render(el) {
          let w = 4.5, s = 2.5, layer = 2;
          el.innerHTML = `<div class="lm-slot-top"></div>
            <div class="lm-pills">
              <button type="button" class="lm-pill" data-ly="0">inputs</button>
              <button type="button" class="lm-pill" data-ly="1">+ hidden layer</button>
              <button type="button" class="lm-pill is-green" data-ly="2">+ output</button>
            </div>
            <div class="lm-slot-mid"></div>
            <div class="lm-sliders">
              <label><span>${L('Cân nặng', 'Body weight')}</span><input type="range" id="nn4W" min="1.2" max="35" step="0.1" value="${w}"><b id="nn4Wv">${w.toFixed(1)} kg</b></label>
              <label><span>${L('Độ dài mõm', 'Snout length')}</span><input type="range" id="nn4S" min="0.8" max="11" step="0.1" value="${s}"><b id="nn4Sv">${s.toFixed(1)} cm</b></label>
            </div>
            <div class="lm-slot-bot"></div>`;
          const topEl = el.querySelector('.lm-slot-top'), midEl = el.querySelector('.lm-slot-mid'), botEl = el.querySelector('.lm-slot-bot');
          const wvEl = el.querySelector('#nn4Wv'), svEl = el.querySelector('#nn4Sv');
          const draw = () => {
            const x1 = normW(w), x2 = normS(s);
            const z1 = -12.29 * x1 + 1.29 * x2 + 4.07;
            const z2 = -8.51 * x1 + 10.09 * x2 - 0.17;
            const h1 = sig(z1), h2 = sig(z2);
            const zOut = 15.7 * h1 - 16.3 * h2 - 7.4;
            const pCat = sig(zOut);
            const showH = layer >= 1, showO = layer >= 2;
            el.querySelectorAll('[data-ly]').forEach(b => {
              const lv = +b.dataset.ly;
              b.classList.toggle('is-active', lv === 0 && layer === 0);
              b.classList.toggle('is-purple', lv === 1 && layer === 1);
              b.classList.toggle('is-green', lv === 2 && layer === 2);
            });
            wvEl.textContent = `${w.toFixed(1)} kg`;
            svEl.textContent = `${s.toFixed(1)} cm`;
            topEl.innerHTML = `<svg class="lm-svg" viewBox="0 0 490 198">
              ${showH ? `
                <line x1="108" y1="62" x2="245" y2="62" stroke="#38bdf8" stroke-width="3.4" opacity="0.88"/>
                <text x="165" y="54" fill="#94a3b8" font-size="10.5" font-family="JetBrains Mono">-12.3</text>
                <line x1="108" y1="62" x2="245" y2="146" stroke="#38bdf8" stroke-width="2.6" opacity="0.85"/>
                <text x="155" y="92" fill="#94a3b8" font-size="10.5" font-family="JetBrains Mono">-8.5</text>
                <line x1="108" y1="146" x2="245" y2="62" stroke="#fbbf24" stroke-width="1.4" opacity="0.85"/>
                <text x="158" y="128" fill="#94a3b8" font-size="10.5" font-family="JetBrains Mono">1.3</text>
                <line x1="108" y1="146" x2="245" y2="146" stroke="#fbbf24" stroke-width="3.0" opacity="0.88"/>
                <text x="168" y="140" fill="#94a3b8" font-size="10.5" font-family="JetBrains Mono">10.1</text>
              ` : ''}
              ${showO ? `
                <line x1="275" y1="62" x2="395" y2="104" stroke="#fbbf24" stroke-width="3.6" opacity="0.9"/>
                <text x="335" y="72" fill="#94a3b8" font-size="10.5" font-family="JetBrains Mono">15.7</text>
                <line x1="275" y1="146" x2="395" y2="104" stroke="#38bdf8" stroke-width="3.6" opacity="0.9"/>
                <text x="330" y="145" fill="#94a3b8" font-size="10.5" font-family="JetBrains Mono">-16.3</text>
              ` : ''}
              <g>
                <text x="84" y="28" text-anchor="middle" fill="#94a3b8" font-size="11">x₁ body</text>
                <circle cx="84" cy="62" r="24" fill="#0f172a" stroke="#64748b" stroke-width="2"/>
                <text x="84" y="66" text-anchor="middle" fill="#f8fafc" font-size="12" font-family="JetBrains Mono">${x1.toFixed(2)}</text>
                <text x="84" y="114" text-anchor="middle" fill="#94a3b8" font-size="11">x₂ snout</text>
                <circle cx="84" cy="146" r="24" fill="#0f172a" stroke="#64748b" stroke-width="2"/>
                <text x="84" y="150" text-anchor="middle" fill="#f8fafc" font-size="12" font-family="JetBrains Mono">${x2.toFixed(2)}</text>
              </g>
              <g opacity="${showH ? 1 : 0.25}">
                <text x="260" y="28" text-anchor="middle" fill="#a78bfa" font-size="11">h₁</text>
                <circle cx="260" cy="62" r="24" fill="#1e1b4b" stroke="#a78bfa" stroke-width="2.2"/>
                <text x="260" y="66" text-anchor="middle" fill="#f8fafc" font-size="12" font-family="JetBrains Mono">${h1.toFixed(2)}</text>
                <text x="260" y="114" text-anchor="middle" fill="#f472b6" font-size="11">h₂</text>
                <circle cx="260" cy="146" r="24" fill="#3b0764" stroke="#f472b6" stroke-width="2.2"/>
                <text x="260" y="150" text-anchor="middle" fill="#f8fafc" font-size="12" font-family="JetBrains Mono">${h2.toFixed(2)}</text>
              </g>
              <g opacity="${showO ? 1 : 0.25}">
                <text x="414" y="70" text-anchor="middle" fill="#4ade80" font-size="11">P(cat)</text>
                <circle cx="414" cy="104" r="24" fill="#052e1c" stroke="#4ade80" stroke-width="2.4"/>
                <text x="414" y="108" text-anchor="middle" fill="#f8fafc" font-size="12" font-family="JetBrains Mono">${pCat.toFixed(2)}</text>
              </g>
            </svg>`;
            midEl.innerHTML = `<div class="lm-formula-lines">
              <div><span style="color:#a78bfa">h₁</span> = σ((-12.29)·(${x1.toFixed(2)}) + 1.29·(${x2.toFixed(2)}) + 4.07) = σ(${z1.toFixed(2)}) = <b>${h1.toFixed(2)}</b></div>
              <div><span style="color:#f472b6">h₂</span> = σ((-8.51)·(${x1.toFixed(2)}) + 10.09·(${x2.toFixed(2)}) - 0.17) = σ(${z2.toFixed(2)}) = <b>${h2.toFixed(2)}</b></div>
              <div><span style="color:#4ade80">P</span> = σ(15.7·${h1.toFixed(2)} + (-16.3)·${h2.toFixed(2)} - 7.4) = σ(${zOut.toFixed(2)}) = <b>${pCat.toFixed(3)}</b></div>
            </div>`;
            botEl.innerHTML = kpiHtml([
              { lbl: 'h₁ · h₂', val: `${h1.toFixed(2)} · ${h2.toFixed(2)}`, color: '#a78bfa' },
              { lbl: 'P(cat)', val: pCat.toFixed(3), color: pCat >= 0.5 ? '#fbbf24' : '#38bdf8' },
              { lbl: L('Dự đoán', 'Verdict'), val: pCat >= 0.5 ? L('Mèo (cat)', 'cat') : L('Chó (dog)', 'dog'), color: pCat >= 0.5 ? '#fbbf24' : '#38bdf8' }
            ]);
          };
          el.querySelectorAll('[data-ly]').forEach(b => b.onclick = () => { layer = +b.dataset.ly; draw(); });
          el.querySelector('#nn4W').addEventListener('input', e => { w = +e.target.value; draw(); });
          el.querySelector('#nn4S').addEventListener('input', e => { s = +e.target.value; draw(); });
          draw();
        }
      },
      {
        title: L('Học từ nhiều ví dụ (Training)', 'Learning From Many Examples'),
        sub: L('Theo dõi đường cong hàm mất mát trên tập huấn luyện và tập kiểm thử', 'Watch training and held-out loss drop over epochs'),
        caption: L('So sánh huấn luyện trên cả 28 mẫu so với chỉ 1 ảnh mèo duy nhất (quá khớp tức thì).', 'Compare training on all 28 animals vs a single cat photo to see generalization vs memorization.'),
        prose: L(
          'Mỗi epoch cập nhật trọng số theo chiều giảm hàm mất mát Cross-Entropy. Khi học đủ 28 mẫu, cả lỗi train lẫn lỗi held-out đều giảm sâu; nếu chỉ học 1 mẫu, mô hình đoán mọi con đều là mèo.',
          'Each epoch updates weights to minimize Cross-Entropy loss. Training on all 28 animals drops both training and held-out loss; training on 1 cat memorizes a trivial constant.'
        ),
        render(el, ctx) {
          let mode = 'all', epoch = 0, timer = null;
          const lossAt = (ep, held) => mode === 'all'
            ? (held ? 0.69 * Math.exp(-ep / 28) + 0.08 : 0.69 * Math.exp(-ep / 22) + 0.03)
            : (held ? 0.69 + 0.48 * (1 - Math.exp(-ep / 18)) : 0.69 * Math.exp(-ep / 10) + 0.01);

          const draw = () => {
            let pTrain = '', pHeld = '';
            for (let i = 0; i <= Math.max(1, epoch); i++) {
              const x = 44 + (i / 100) * 395;
              const yT = 162 - clamp(lossAt(i, false) / 1.3, 0, 1) * 130;
              const yH = 162 - clamp(lossAt(i, true) / 1.3, 0, 1) * 130;
              pTrain += (i ? ' L' : 'M') + `${x.toFixed(1)},${yT.toFixed(1)}`;
              pHeld += (i ? ' L' : 'M') + `${x.toFixed(1)},${yH.toFixed(1)}`;
            }
            const tLoss = lossAt(epoch, false), hLoss = lossAt(epoch, true);
            const acc = mode === 'all' ? Math.min(100, Math.round(52 + 48 * (1 - Math.exp(-epoch / 22)))) : 50;
            el.innerHTML = `
              <div class="lm-pills">
                <button type="button" class="lm-pill ${mode === 'all' ? 'is-green' : ''}" data-m="all">${L('Huấn luyện cả 28 mẫu', 'train on all 28 animals')}</button>
                <button type="button" class="lm-pill ${mode === 'one' ? 'is-amber' : ''}" data-m="one">${L('Chỉ 1 ảnh mèo', 'train on one cat photo')}</button>
              </div>
              <div class="lm-pills">
                <button type="button" class="lm-pill is-active" id="nn5Play">${timer ? '⏸ Pause' : '▶ Play'}</button>
                <button type="button" class="lm-pill" id="nn5P1">+1 epoch</button>
                <button type="button" class="lm-pill" id="nn5P20">+20 epochs</button>
                <button type="button" class="lm-pill" id="nn5Rst">Reset</button>
              </div>
              <svg class="lm-svg" viewBox="0 0 470 190">
                <rect x="44" y="24" width="396" height="138" fill="#0b1222" stroke="#1e293b" rx="6"/>
                <line x1="44" y1="93" x2="440" y2="93" stroke="#1e293b" stroke-dasharray="3 4"/>
                <path d="${pTrain}" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
                <path d="${pHeld}" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="5 3"/>
                <text x="60" y="42" fill="#38bdf8" font-size="11">— ${L('Train loss', 'Train loss')}</text>
                <text x="165" y="42" fill="#fbbf24" font-size="11">-- ${L('Held-out loss (12 mẫu)', 'Held-out loss (12 pts)')}</text>
                <text x="242" y="182" text-anchor="middle" fill="#64748b" font-size="10.5">Epoch (0 → 100)</text>
              </svg>
              ${kpiHtml([
                { lbl: 'Epoch', val: `${epoch} / 100`, color: '#f8fafc' },
                { lbl: 'Train Loss', val: tLoss.toFixed(3), color: '#38bdf8' },
                { lbl: 'Held-out Loss', val: hLoss.toFixed(3), color: '#fbbf24' },
                { lbl: 'Held-out Acc', val: `${acc}%`, color: acc > 85 ? '#4ade80' : '#f87171' }
              ])}`;
            el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; epoch = 25; draw(); });
            el.querySelector('#nn5P1').onclick = () => { epoch = Math.min(100, epoch + 1); draw(); };
            el.querySelector('#nn5P20').onclick = () => { epoch = Math.min(100, epoch + 20); draw(); };
            el.querySelector('#nn5Rst').onclick = () => { if (timer) { clearInterval(timer); timer = null; } epoch = 0; draw(); };
            el.querySelector('#nn5Play').onclick = () => {
              if (timer) { clearInterval(timer); timer = null; draw(); return; }
              if (epoch >= 100) epoch = 0;
              timer = setInterval(() => {
                if (!document.body.contains(el)) { clearInterval(timer); timer = null; return; }
                epoch = Math.min(100, epoch + 2);
                if (epoch >= 100) { clearInterval(timer); timer = null; }
                draw();
              }, 110);
              ctx.registerTimer(timer);
              draw();
            };
          };
          epoch = 35;
          draw();
        }
      },
      {
        title: L('Cần bao nhiêu nơ-ron ẩn?', 'How Many Hidden Neurons?'),
        sub: L('So sánh độ rộng tầng ẩn (1–4 nơ-ron) và 5 hạt giống khởi tạo ngẫu nhiên', 'Width vs local minima across 5 random initializations'),
        caption: L('Chọn số nơ-ron ẩn và seed: quá ít nơ-ron sẽ dưới khớp, đủ nơ-ron sẽ vượt qua cực tiểu cục bộ.', 'Pick hidden width and random seed: 1 neuron underfits; 2–4 neurons reliably enclose the cluster.'),
        prose: L(
          'Với 1 nơ-ron ẩn, mạng chỉ vẽ được 1 đường thẳng (dưới khớp). Với 2–4 nơ-ron ẩn, đa số lần khởi tạo ngẫu nhiên đều đạt 96–100% độ chính xác trên tập kiểm thử.',
          'With 1 hidden neuron, the network is stuck with a single line. With 2–4 hidden neurons, most random seeds converge to clean nonlinear boundaries.'
        ),
        render(el) {
          let width = 2, seed = 1;
          const TABLE = {
            1: [[0.48, 72], [0.51, 68], [0.49, 71], [0.52, 67], [0.47, 73]],
            2: [[0.06, 100], [0.09, 96], [0.22, 86], [0.07, 100], [0.08, 96]],
            3: [[0.05, 100], [0.06, 100], [0.08, 96], [0.05, 100], [0.07, 100]],
            4: [[0.04, 100], [0.05, 100], [0.06, 96], [0.05, 100], [0.09, 92]]
          };
          const draw = () => {
            const [loss, acc] = TABLE[width][seed - 1];
            const nodes = Array.from({ length: width }, (_, i) => {
              const y = 100 + (i - (width - 1) / 2) * (130 / Math.max(width, 2));
              return { x: 245, y };
            });
            el.innerHTML = `
              <div class="lm-pills">
                ${[1, 2, 3, 4].map(n => `<button type="button" class="lm-pill ${width === n ? 'is-purple' : ''}" data-w="${n}">${n} ${L('nơ-ron ẩn', n > 1 ? 'hidden neurons' : 'hidden neuron')}</button>`).join('')}
              </div>
              <div class="lm-pills">
                <span class="lm-pill-lbl">Seed:</span>
                ${[1, 2, 3, 4, 5].map(s => `<button type="button" class="lm-pill ${seed === s ? 'is-active' : ''}" data-s="${s}">#${s}</button>`).join('')}
              </div>
              <svg class="lm-svg" viewBox="0 0 490 190">
                ${nodes.map((nd, idx) => `
                  <line x1="100" y1="68" x2="${nd.x}" y2="${nd.y}" stroke="${(idx + seed) % 2 ? '#fbbf24' : '#38bdf8'}" stroke-width="2.2" opacity="0.8"/>
                  <line x1="100" y1="132" x2="${nd.x}" y2="${nd.y}" stroke="${(idx + seed) % 2 ? '#38bdf8' : '#fbbf24'}" stroke-width="2.2" opacity="0.8"/>
                  <line x1="${nd.x}" y1="${nd.y}" x2="390" y2="100" stroke="${idx % 2 ? '#38bdf8' : '#fbbf24'}" stroke-width="2.6" opacity="0.85"/>
                `).join('')}
                <circle cx="100" cy="68" r="18" fill="#0f172a" stroke="#64748b" stroke-width="2"/><text x="100" y="72" text-anchor="middle" fill="#e2e8f0" font-size="11">x₁</text>
                <circle cx="100" cy="132" r="18" fill="#0f172a" stroke="#64748b" stroke-width="2"/><text x="100" y="136" text-anchor="middle" fill="#e2e8f0" font-size="11">x₂</text>
                ${nodes.map((nd, idx) => `<circle cx="${nd.x}" cy="${nd.y}" r="18" fill="#1e1b4b" stroke="#a78bfa" stroke-width="2.2"/><text x="${nd.x}" y="${nd.y + 4}" text-anchor="middle" fill="#fff" font-size="11">h${idx + 1}</text>`).join('')}
                <circle cx="390" cy="100" r="20" fill="#052e1c" stroke="#4ade80" stroke-width="2.2"/><text x="390" y="104" text-anchor="middle" fill="#fff" font-size="11">P</text>
              </svg>
              ${kpiHtml([
                { lbl: L('Tham số', 'Parameters'), val: `${width * 3 + width + 1}`, color: '#a78bfa' },
                { lbl: 'Loss', val: loss.toFixed(2), color: loss < 0.12 ? '#4ade80' : '#fbbf24' },
                { lbl: L('Chính xác', 'Held-out Acc'), val: `${acc}%`, color: acc >= 95 ? '#4ade80' : '#f87171' }
              ])}`;
            el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { width = +b.dataset.w; draw(); });
            el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { seed = +b.dataset.s; draw(); });
          };
          draw();
        }
      }
    ];
  }

  /* =========================================================================
   * ENGINE 2: SELF-ATTENTION & TRANSFORMERS (Exact 6-step Lensa ML experience)
   * ========================================================================= */
  function buildAttentionSteps(exp, isEn) {
    const L = (vi, en) => isEn ? en : vi;
    return [
      {
        title: L('Self-Attention là gì?', 'What Is Self-Attention?'),
        sub: L('Mỗi từ trong câu tự phân bổ sự chú ý tới toàn bộ các từ khác', 'Each word attends to the whole sentence'),
        caption: L('Bấm vào một từ ở hàng Query bên dưới để xem chùm tia chú ý và ma trận 6×6.', 'Click any word in the Query row to inspect its attention arcs and the 6×6 attention matrix.'),
        prose: L(
          'Trong Self-Attention, cùng một câu đóng vai trò vừa là Query (từ đang hỏi) vừa là Keys (các từ cung cấp ngữ cảnh). Độ sáng và độ dày đường cong Bezier tỷ lệ thuận với trọng số Softmax.',
          'In self-attention, the same sentence serves as both Query and Keys. Each curved arc’s brightness shows how much context that key contributes to the selected query.'
        ),
        render(el) {
          let qIdx = 1;
          const draw = () => {
            const row = ATTN_MAT[qIdx];
            const xs = ATTN_TOKENS.map((_, i) => 56 + i * 74);
            const qx = xs[qIdx];
            el.innerHTML = `
              <svg class="lm-svg" viewBox="0 0 490 218">
                <text x="245" y="16" text-anchor="middle" fill="#94a3b8" font-size="11">${L('self-attention: câu tự chú ý vào chính nó', 'self-attention: same sentence attends to itself')}</text>
                <text x="245" y="34" text-anchor="middle" fill="#4ade80" font-size="11.5" font-weight="600">Keys</text>
                ${row.map((w, j) => {
                  const kx = xs[j];
                  const isMax = w === Math.max(...row);
                  const stroke = isMax ? '#4ade80' : '#818cf8';
                  const op = clamp(0.2 + w * 2.8, 0.2, 1);
                  return `
                    <path d="M ${qx} 156 C ${qx} 112, ${kx} 112, ${kx} 74" fill="none" stroke="${stroke}" stroke-width="${(1 + w * 7).toFixed(1)}" opacity="${op.toFixed(2)}" class="lm-arc-pulse"/>
                    <text x="${kx}" y="49" text-anchor="middle" fill="${isMax ? '#4ade80' : '#94a3b8'}" font-size="10.5" font-family="JetBrains Mono">${Math.round(w * 100)}%</text>
                    <rect x="${kx - 28}" y="55" width="56" height="24" rx="6" fill="${isMax ? '#052e1c' : '#1e293b'}" stroke="${isMax ? '#4ade80' : '#334155'}" stroke-width="1.4"/>
                    <text x="${kx}" y="71" text-anchor="middle" fill="#f8fafc" font-size="12">${ATTN_TOKENS[j]}</text>`;
                }).join('')}
                ${ATTN_TOKENS.map((tok, i) => `
                  <g class="lm-tok-btn" data-q="${i}" style="cursor:pointer">
                    <rect x="${xs[i] - 28}" y="156" width="56" height="26" rx="6" fill="${i === qIdx ? '#3730a3' : '#1e293b'}" stroke="${i === qIdx ? '#818cf8' : '#334155'}" stroke-width="${i === qIdx ? 2 : 1.2}"/>
                    <text x="${xs[i]}" y="173" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="${i === qIdx ? 700 : 500}">${tok}</text>
                  </g>`).join('')}
                <text x="245" y="204" text-anchor="middle" fill="#818cf8" font-size="11">${L('Query (bấm chọn một từ)', 'Query (click a word)')}</text>
              </svg>
              <div class="lm-mat-wrap">
                <div class="lm-mat-grid" style="grid-template-columns:46px repeat(6,1fr)">
                  <span></span>${ATTN_TOKENS.map(t => `<span class="lm-mh">${t}</span>`).join('')}
                  ${ATTN_MAT.map((r, ri) => `
                    <span class="lm-mr ${ri === qIdx ? 'is-hi' : ''}">${ATTN_TOKENS[ri]}</span>
                    ${r.map(v => `<span class="lm-mc ${ri === qIdx ? 'is-row-hi' : ''}" style="background:rgba(129,140,248,${(v * 2.3).toFixed(2)})">${Math.round(v * 100)}</span>`).join('')}
                  `).join('')}
                </div>
              </div>`;
            el.querySelectorAll('[data-q]').forEach(g => g.onclick = () => { qIdx = +g.dataset.q; draw(); });
          };
          draw();
        }
      },
      {
        title: L('Chiếu thành Query, Key, Value', 'Query, Key, Value'),
        sub: L('Ba ma trận trọng số học được W_Q, W_K, W_V biến cùng một đầu vào thành 3 vai trò', 'Three learned linear projections map embeddings into Q, K, and V'),
        caption: L('Chọn tab Query / Key / Value để xem phép nhân ma trận X × W tạo nên biểu diễn tương ứng.', 'Toggle Query, Key, and Value to inspect each X × W linear projection.'),
        prose: L(
          'Query biểu diễn "từ này đang tìm thông tin gì", Key biểu diễn "từ này quảng cáo nội dung gì", và Value chứa thông tin thực sự sẽ được tổng hợp lại.',
          'Query encodes what a token looks for, Key advertises what it offers, and Value holds the payload blended into the output.'
        ),
        render(el) {
          let role = 'Q';
          const COLORS = { Q: '#818cf8', K: '#4ade80', V: '#fbbf24' };
          const draw = () => {
            const col = COLORS[role];
            const matGrid = (rows, cols, seed, c) => Array.from({ length: rows * cols }, (_, i) => {
              const v = Math.sin(i * 1.7 + seed) * 0.9;
              return `<span class="lm-mc" style="background:${v >= 0 ? c : '#38bdf8'};opacity:${(0.2 + Math.abs(v) * 0.65).toFixed(2)}">${v.toFixed(1)}</span>`;
            }).join('');
            el.innerHTML = `
              <div class="lm-pills">
                <button type="button" class="lm-pill ${role === 'Q' ? 'is-active' : ''}" data-r="Q">Query (Q = X·W_Q)</button>
                <button type="button" class="lm-pill ${role === 'K' ? 'is-green' : ''}" data-r="K">Key (K = X·W_K)</button>
                <button type="button" class="lm-pill ${role === 'V' ? 'is-amber' : ''}" data-r="V">Value (V = X·W_V)</button>
              </div>
              <div class="lm-qkv-flow">
                <div class="lm-qkv-box"><small>Input X (6×4)</small><div class="lm-mini-mat" style="grid-template-columns:repeat(4,1fr)">${matGrid(6, 4, 1, '#94a3b8')}</div></div>
                <span class="lm-qkv-op">×</span>
                <div class="lm-qkv-box"><small style="color:${col}">W_${role} (4×4)</small><div class="lm-mini-mat" style="grid-template-columns:repeat(4,1fr)">${matGrid(4, 4, role.charCodeAt(0), col)}</div></div>
                <span class="lm-qkv-op">=</span>
                <div class="lm-qkv-box"><small style="color:${col}">${role} (6×4)</small><div class="lm-mini-mat" style="grid-template-columns:repeat(4,1fr)">${matGrid(6, 4, role.charCodeAt(0) + 5, col)}</div></div>
              </div>`;
            el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { role = b.dataset.r; draw(); });
          };
          draw();
        }
      },
      {
        title: L('Tích vô hướng Q · K', 'Q · K Dot Product'),
        sub: L('Đo độ tương thích giữa vector Query và từng vector Key', 'Measuring pairwise compatibility via elementwise dot products'),
        caption: L('Tích vô hướng càng dương lớn thì cặp từ càng liên quan chặt chẽ về mặt ngữ nghĩa.', 'Large positive dot products indicate strong alignment between Query and Key vectors.'),
        prose: L(
          'Mỗi chiều tương ứng của q và k được nhân với nhau rồi cộng dồn. Khi hai vector cùng hướng, điểm tương đồng tăng mạnh.',
          'Multiply corresponding dimensions of q and k and sum them. Aligned vectors yield high positive scores.'
        ),
        render(el) {
          let kIdx = 1;
          const qVec = [0.8, -0.4, 1.1, 0.5];
          const kVecs = [
            [0.6, 0.2, 0.7, 0.1], [0.9, -0.5, 1.0, 0.6], [0.5, -0.1, 0.6, 0.2],
            [-0.2, 0.4, 0.3, -0.1], [0.4, 0.1, 0.8, 0.3], [0.2, -0.3, 0.5, 0.4]
          ];
          const draw = () => {
            const kv = kVecs[kIdx];
            const prods = qVec.map((a, i) => a * kv[i]);
            const sum = prods.reduce((a, b) => a + b, 0);
            el.innerHTML = `
              <div class="lm-pills">
                ${ATTN_TOKENS.map((t, i) => `<button type="button" class="lm-pill ${i === kIdx ? 'is-green' : ''}" data-k="${i}">Key: "${t}"</button>`).join('')}
              </div>
              <svg class="lm-svg" viewBox="0 0 490 165">
                <line x1="245" y1="20" x2="245" y2="148" stroke="#334155" stroke-width="1.5"/>
                ${prods.map((p, i) => {
                  const y = 30 + i * 28;
                  const w = Math.abs(p) * 140;
                  const x = p >= 0 ? 245 : 245 - w;
                  return `
                    <text x="20" y="${y + 13}" fill="#94a3b8" font-size="11" font-family="JetBrains Mono">d${i + 1}: (${qVec[i]})·(${kv[i]})</text>
                    <rect x="${x.toFixed(1)}" y="${y}" width="${Math.max(4, w).toFixed(1)}" height="18" rx="4" fill="${p >= 0 ? '#4ade80' : '#f87171'}"/>
                    <text x="${(p >= 0 ? 252 + w : 238 - w).toFixed(1)}" y="${y + 13}" text-anchor="${p >= 0 ? 'start' : 'end'}" fill="#f8fafc" font-size="10.5" font-family="JetBrains Mono">${p >= 0 ? '+' : ''}${p.toFixed(2)}</text>`;
                }).join('')}
              </svg>
              ${kpiHtml([
                { lbl: 'Query', val: '"cat"', color: '#818cf8' },
                { lbl: 'Key', val: `"${ATTN_TOKENS[kIdx]}"`, color: '#4ade80' },
                { lbl: 'q · k', val: sum.toFixed(2), color: '#fbbf24' },
                { lbl: 'q · k / √d_k', val: (sum / 2).toFixed(2), color: '#38bdf8' }
              ])}`;
            el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { kIdx = +b.dataset.k; draw(); });
          };
          draw();
        }
      },
      {
        title: L('Chuẩn hóa √d_k và Softmax', 'Attention Score and Softmax'),
        sub: L('Chia cho √d_k để tránh bão hòa Softmax, rồi chuyển thành phân phối xác suất tổng bằng 1', 'Scale by 1/√d_k and normalize into probabilities'),
        caption: L('Thay đổi kích thước chiều d_k để thấy tác dụng giữ ổn định phân phối xác suất.', 'Adjust d_k to see how scaling prevents Softmax from collapsing into a one-hot spike.'),
        prose: L(
          'Khi d_k lớn, tích vô hướng có phương sai lớn khiến Softmax dồn gần 100% vào một từ duy nhất (gradient gần 0). Chia cho √d_k giữ phương sai bằng 1.',
          'Without dividing by √d_k, dot products grow large and push Softmax into saturation with vanishing gradients.'
        ),
        render(el) {
          let scaled = true, temp = 1.0;
          const raw = [1.8, 2.3, 1.4, 0.5, 1.6, 1.1];
          el.innerHTML = `<div class="lm-pills">
              <button type="button" class="lm-pill is-green" data-sc="1">${L('Có chia √d_k (chuẩn)', 'Scaled ÷ √d_k')}</button>
              <button type="button" class="lm-pill" data-sc="0">${L('Không chia (bão hòa)', 'Unscaled (peaky)')}</button>
            </div>
            <div class="lm-slot-top"></div>
            <div class="lm-sliders">
              <label><span>Temperature T</span><input type="range" id="atT" min="0.4" max="2.5" step="0.1" value="${temp}"><b id="atTv">${temp.toFixed(1)}</b></label>
            </div>`;
          const topEl = el.querySelector('.lm-slot-top'), tvEl = el.querySelector('#atTv');
          const draw = () => {
            const denom = (scaled ? 2.0 : 0.65) * temp;
            const exps = raw.map(v => Math.exp(v / denom));
            const s = exps.reduce((a, b) => a + b, 0);
            const probs = exps.map(e => e / s);
            el.querySelectorAll('[data-sc]').forEach(b => {
              b.classList.toggle('is-green', scaled && b.dataset.sc === '1');
              b.classList.toggle('is-amber', !scaled && b.dataset.sc === '0');
            });
            tvEl.textContent = temp.toFixed(1);
            topEl.innerHTML = `<svg class="lm-svg" viewBox="0 0 490 160">
              ${probs.map((p, i) => {
                const x = 42 + i * 72, h = p * 108;
                return `<rect x="${x}" y="${(132 - h).toFixed(1)}" width="46" height="${h.toFixed(1)}" rx="5" fill="${p === Math.max(...probs) ? '#4ade80' : '#818cf8'}"/>
                  <text x="${x + 23}" y="${(126 - h).toFixed(1)}" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-family="JetBrains Mono">${(p * 100).toFixed(0)}%</text>
                  <text x="${x + 23}" y="150" text-anchor="middle" fill="#94a3b8" font-size="11">${ATTN_TOKENS[i]}</text>`;
              }).join('')}
            </svg>`;
          };
          el.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { scaled = b.dataset.sc === '1'; draw(); });
          el.querySelector('#atT').addEventListener('input', e => { temp = +e.target.value; draw(); });
          draw();
        }
      },
      {
        title: L('Mặt nạ nhân quả (Causal Self-Attention)', 'Causal Self-Attention'),
        sub: L('Che nửa tam giác trên bằng −∞ để mô hình sinh văn bản không nhìn trộm tương lai', 'Masking future tokens with −∞ for autoregressive LLMs'),
        caption: L('Chuyển đổi giữa Hai chiều (BERT) và Nhân quả (GPT/Llama): chỉ 21/36 ô được phép kết nối.', 'Toggle Bidirectional vs Causal (Masked): upper triangle becomes −∞ leaving 21 of 36 entries.'),
        prose: L(
          'Mô hình giải mã như GPT sinh từng token từ trái sang phải. Khi cộng −∞ vào các vị trí j > i trước Softmax, trọng số tương lai bằng đúng 0.',
          'Decoder-only LLMs generate left-to-right. Setting upper-triangle logits to −∞ turns future weights to exact zero after Softmax.'
        ),
        render(el) {
          let causal = true;
          const draw = () => {
            el.innerHTML = `
              <div class="lm-pills">
                <button type="button" class="lm-pill ${!causal ? 'is-active' : ''}" data-c="0">${L('Hai chiều (Bidirectional)', 'Bidirectional (36/36)')}</button>
                <button type="button" class="lm-pill ${causal ? 'is-purple' : ''}" data-c="1">${L('Nhân quả (Causal Masked)', 'Causal Masked (21/36)')}</button>
              </div>
              <div class="lm-mat-wrap">
                <div class="lm-mat-grid" style="grid-template-columns:46px repeat(6,1fr)">
                  <span></span>${ATTN_TOKENS.map(t => `<span class="lm-mh">${t}</span>`).join('')}
                  ${ATTN_MAT.map((r, ri) => `
                    <span class="lm-mr">${ATTN_TOKENS[ri]}</span>
                    ${r.map((v, ci) => {
                      const masked = causal && ci > ri;
                      return masked
                        ? `<span class="lm-mc is-masked">−∞</span>`
                        : `<span class="lm-mc" style="background:rgba(129,140,248,${(v * 2.4).toFixed(2)})">${Math.round(v * 100)}</span>`;
                    }).join('')}
                  `).join('')}
                </div>
              </div>
              ${kpiHtml([
                { lbl: L('Chế độ', 'Mode'), val: causal ? 'Causal (GPT)' : 'Bidirectional (BERT)', color: '#a78bfa' },
                { lbl: L('Ô hợp lệ', 'Active entries'), val: causal ? '21 / 36' : '36 / 36', color: '#4ade80' }
              ])}`;
            el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { causal = b.dataset.c === '1'; draw(); });
          };
          draw();
        }
      },
      {
        title: L('Toàn bộ luồng Self-Attention', 'Full Pipeline'),
        sub: L('Từ Embedding đầu vào → Q/K/V → Softmax → Tổng có trọng số của V', 'End-to-end flow from token embeddings to contextualized output vector'),
        caption: L('Bấm chọn các công đoạn trong pipeline để làm nổi bật từng phép biến đổi.', 'Click any pipeline block to highlight that stage of the Transformer attention layer.'),
        prose: L(
          'Cuối cùng, vector đầu ra của mỗi token là trung bình có trọng số của các vector Value. Nhờ vậy, từ "cat" hấp thụ ngữ cảnh từ "sat" và "mat" chỉ trong một bước song song.',
          'Finally, each token’s output is a weighted sum of Value vectors — blending context across the entire sequence in one parallel matrix operation.'
        ),
        render(el) {
          let stage = 3;
          const STAGES = [
            { id: 0, name: 'Input X', desc: L('Ma trận vector nhúng (T × d)', 'Token embeddings matrix (T × d)'), col: '#94a3b8' },
            { id: 1, name: 'Q, K, V', desc: L('Ba phép chiếu tuyến tính song song', 'Three parallel linear projections'), col: '#38bdf8' },
            { id: 2, name: 'Softmax(QKᵀ/√d)', desc: L('Ma trận trọng số chú ý (T × T)', 'Normalized attention weights (T × T)'), col: '#a78bfa' },
            { id: 3, name: 'Output = A·V', desc: L('Vector ngữ cảnh giàu thông tin (T × d)', 'Contextualized output vectors (T × d)'), col: '#4ade80' }
          ];
          const draw = () => {
            el.innerHTML = `
              <svg class="lm-svg" viewBox="0 0 490 130">
                ${STAGES.map((st, i) => {
                  const x = 16 + i * 120;
                  const act = i <= stage;
                  return `
                    ${i > 0 ? `<line x1="${x - 16}" y1="62" x2="${x - 2}" y2="62" stroke="${act ? st.col : '#334155'}" stroke-width="2.4"/>` : ''}
                    <g data-st="${i}" style="cursor:pointer">
                      <rect x="${x}" y="34" width="102" height="56" rx="10" fill="${i === stage ? '#1e293b' : '#0f172a'}" stroke="${act ? st.col : '#334155'}" stroke-width="${i === stage ? 2.4 : 1.4}"/>
                      <text x="${x + 51}" y="66" text-anchor="middle" fill="${act ? '#f8fafc' : '#64748b'}" font-size="10.8" font-weight="600">${st.name}</text>
                    </g>`;
                }).join('')}
              </svg>
              <div class="lm-formula-lines" style="text-align:center">
                <strong style="color:${STAGES[stage].col}">${STAGES[stage].name}:</strong> ${STAGES[stage].desc}
              </div>`;
            el.querySelectorAll('[data-st]').forEach(g => g.onclick = () => { stage = +g.dataset.st; draw(); });
          };
          draw();
        }
      }
    ];
  }

  /* =========================================================================
   * ENGINE 3: GRADIENT DESCENT (Exact 6-step Lensa ML experience)
   * ========================================================================= */
  function buildGradientDescentSteps(exp, isEn) {
    const L = (vi, en) => isEn ? en : vi;
    const lossOf = th => GD_PTS.reduce((s, p) => s + (th * p.x - p.y) ** 2, 0) / GD_PTS.length;
    const gradOf = th => GD_PTS.reduce((s, p) => s + 2 * (th * p.x - p.y) * p.x, 0) / GD_PTS.length;
    const thOpt = GD_PTS.reduce((s, p) => s + p.x * p.y, 0) / GD_PTS.reduce((s, p) => s + p.x * p.x, 0);
    const L2nd = GD_PTS.reduce((s, p) => s + 2 * p.x * p.x, 0) / GD_PTS.length; // ~6.12 -> 2/L'' ≈ 0.326

    function dualPlotSvg(th, hist = []) {
      const lx = x => 26 + (x / 3.0) * 185;
      const ly = y => 165 - (y / 5.0) * 135;
      const rx = t => 265 + ((t + 0.2) / 3.6) * 195;
      const ry = l => 165 - clamp(l / 9.5, 0, 1) * 135;
      let para = '';
      for (let t = -0.1; t <= 3.3; t += 0.1) para += (para ? ' L' : 'M') + `${rx(t).toFixed(1)},${ry(lossOf(t)).toFixed(1)}`;
      return `
        <svg class="lm-svg" viewBox="0 0 480 192">
          <text x="118" y="18" text-anchor="middle" fill="#94a3b8" font-size="11" font-family="JetBrains Mono">price ~ θ · area</text>
          <line x1="26" y1="165" x2="216" y2="165" stroke="#334155"/><line x1="26" y1="26" x2="26" y2="165" stroke="#334155"/>
          <line x1="${lx(0)}" y1="${ly(0)}" x2="${lx(2.9)}" y2="${ly(th * 2.9)}" stroke="#818cf8" stroke-width="2.4"/>
          ${GD_PTS.map(p => `
            <line x1="${lx(p.x).toFixed(1)}" y1="${ly(p.y).toFixed(1)}" x2="${lx(p.x).toFixed(1)}" y2="${ly(th * p.x).toFixed(1)}" stroke="#f87171" stroke-width="1.3" opacity="0.75"/>
            <circle cx="${lx(p.x).toFixed(1)}" cy="${ly(p.y).toFixed(1)}" r="3.6" fill="#38bdf8"/>`).join('')}
          <text x="360" y="18" text-anchor="middle" fill="#94a3b8" font-size="11" font-family="JetBrains Mono">loss L(θ)</text>
          <line x1="260" y1="165" x2="462" y2="165" stroke="#334155"/>
          <line x1="${rx(thOpt).toFixed(1)}" y1="28" x2="${rx(thOpt).toFixed(1)}" y2="165" stroke="#4ade80" stroke-dasharray="3 3" opacity="0.6"/>
          <path d="${para}" fill="none" stroke="#818cf8" stroke-width="2.4"/>
          ${hist.map((h, i) => `<circle cx="${rx(h).toFixed(1)}" cy="${ry(lossOf(h)).toFixed(1)}" r="3" fill="#fbbf24" opacity="${(0.25 + (i / Math.max(1, hist.length)) * 0.6).toFixed(2)}"/>`).join('')}
          <circle cx="${rx(th).toFixed(1)}" cy="${ry(lossOf(th)).toFixed(1)}" r="6" fill="#f8fafc" stroke="#818cf8" stroke-width="2.5"/>
          <text x="118" y="184" text-anchor="middle" fill="#64748b" font-size="10">area (100 m²)</text>
          <text x="360" y="184" text-anchor="middle" fill="#64748b" font-size="10">θ* ≈ ${thOpt.toFixed(2)}</text>
        </svg>`;
    }

    return [
      {
        title: L('Đo sai số bằng hàm mất mát', 'Measuring the Error'),
        sub: L('Thay đổi độ dốc θ và quan sát tổng bình phương phần dư thay đổi theo hình parabol', 'Slide θ to see residuals shrink toward the parabola minimum'),
        caption: L('Mỗi vạch đỏ là sai số giữa giá trị thật và đường dự đoán y = θ·x.', 'Each red vertical segment is a residual; squaring and averaging gives L(θ).'),
        prose: L(
          'Hàm mất mát MSE đo mức độ lệch trung bình giữa đường thẳng và dữ liệu. Mục tiêu tối ưu là tìm đáy của đường parabol L(θ).',
          'MSE measures average squared residual. Optimization means finding the bottom of the L(θ) bowl.'
        ),
        render(el) {
          let th = 0.4;
          el.innerHTML = `<div class="lm-slot-top"></div>
            <div class="lm-sliders"><label><span>${L('Độ dốc θ', 'Slope θ')}</span><input type="range" id="gd1T" min="0" max="3.2" step="0.05" value="${th}"><b id="gd1Tv">${th.toFixed(2)}</b></label></div>
            <div class="lm-slot-bot"></div>`;
          const topEl = el.querySelector('.lm-slot-top'), botEl = el.querySelector('.lm-slot-bot'), tvEl = el.querySelector('#gd1Tv');
          const draw = () => {
            tvEl.textContent = th.toFixed(2);
            topEl.innerHTML = dualPlotSvg(th);
            botEl.innerHTML = kpiHtml([
              { lbl: 'θ', val: th.toFixed(2), color: '#818cf8' },
              { lbl: 'Loss L(θ)', val: lossOf(th).toFixed(3), color: '#fbbf24' },
              { lbl: "Gradient L'(θ)", val: gradOf(th).toFixed(2), color: '#38bdf8' }
            ]);
          };
          el.querySelector('#gd1T').addEventListener('input', e => { th = +e.target.value; draw(); });
          draw();
        }
      },
      {
        title: L('Đạo hàm chỉ hướng đi xuống', 'The Slope Points Downhill'),
        sub: L('Tiếp tuyến tại θ cho biết nên tăng hay giảm θ để hạ hàm mất mát', 'The tangent derivative tells you which way is downhill'),
        caption: L('Nếu L\'(θ) < 0 thì đi sang phải; nếu L\'(θ) > 0 thì đi sang trái.', 'Negative gradient steps right; positive gradient steps left — always against the slope.'),
        prose: L(
          'Quy tắc cập nhật θ ← θ − α·L\'(θ) luôn kéo tham số về phía đáy parabol, với độ lớn bước nhảy tỉ lệ với độ dốc hiện tại.',
          'The update θ ← θ − α·L\'(θ) always moves downhill, taking bigger steps when far from the minimum and tiny steps near the bottom.'
        ),
        render(el) {
          let th = 0.6;
          el.innerHTML = `<div class="lm-slot-top"></div>
            <div class="lm-sliders"><label><span>${L('Vị trí θ', 'Position θ')}</span><input type="range" id="gd2T" min="0.1" max="3.1" step="0.05" value="${th}"><b id="gd2Tv">${th.toFixed(2)}</b></label></div>
            <div class="lm-slot-bot"></div>`;
          const topEl = el.querySelector('.lm-slot-top'), botEl = el.querySelector('.lm-slot-bot'), tvEl = el.querySelector('#gd2Tv');
          const draw = () => {
            const g = gradOf(th);
            tvEl.textContent = th.toFixed(2);
            topEl.innerHTML = dualPlotSvg(th);
            botEl.innerHTML = kpiHtml([
              { lbl: "L'(θ)", val: g.toFixed(2), color: g < 0 ? '#4ade80' : '#f87171' },
              { lbl: L('Hướng bước', 'Step direction'), val: g < 0 ? '→ (+Δθ)' : '← (−Δθ)', color: '#fbbf24' }
            ]);
          };
          el.querySelector('#gd2T').addEventListener('input', e => { th = +e.target.value; draw(); });
          draw();
        }
      },
      {
        title: L('Tốc độ học α (The Learning Rate)', 'The Learning Rate'),
        sub: L('Ba vùng hội tụ: chậm, ổn định tối ưu, và phân kỳ vượt ngưỡng 2/L\'\'', 'Three stability zones around the critical threshold 2/L\'\''),
        caption: L('Kéo thanh tốc độ học α để thấy ranh giới ổn định 2/L\'\' ≈ 0.33.', 'Drag α across the green, amber, and red stability zones around 2/L\'\'.'),
        prose: L(
          'Nếu α quá nhỏ, thuật toán bò rất chậm. Nếu α vượt quá 2/L\'\', mỗi bước nhảy vọt qua đáy và ngày càng phóng đại (phân kỳ).',
          'Too small α crawls; α above 2/L\'\' overshoots the bowl and diverges exponentially.'
        ),
        render(el) {
          let alpha = 0.18;
          const crit = 2 / L2nd;
          el.innerHTML = `<div class="lm-slot-top"></div>
            <div class="lm-zone-bar">
              <span style="width:40%;background:#166534">safe</span>
              <span style="width:25%;background:#854d0e">oscillate</span>
              <span style="width:35%;background:#7f1d1d">diverge (&gt; ${crit.toFixed(2)})</span>
            </div>
            <div class="lm-sliders"><label><span>Learning rate α</span><input type="range" id="gd3A" min="0.02" max="0.52" step="0.01" value="${alpha}"><b id="gd3Av">${alpha.toFixed(2)}</b></label></div>
            <div class="lm-slot-bot"></div>`;
          const topEl = el.querySelector('.lm-slot-top'), botEl = el.querySelector('.lm-slot-bot'), avEl = el.querySelector('#gd3Av');
          const draw = () => {
            let th = 0.25, hist = [th];
            for (let i = 0; i < 8; i++) { th = clamp(th - alpha * gradOf(th), -0.2, 3.4); hist.push(th); }
            const zone = alpha < crit * 0.45 ? L('Chậm nhưng chắc', 'Slow and steady') : (alpha <= crit ? L('Hội tụ nhanh', 'Fast convergence') : L('Phân kỳ / Dao động!', 'Overshoot / Diverging!'));
            const zCol = alpha < crit * 0.45 ? '#38bdf8' : (alpha <= crit ? '#4ade80' : '#f87171');
            avEl.textContent = alpha.toFixed(2);
            topEl.innerHTML = dualPlotSvg(th, hist);
            botEl.innerHTML = kpiHtml([
              { lbl: 'α', val: alpha.toFixed(2), color: zCol },
              { lbl: L('Trạng thái', 'Regime'), val: zone, color: zCol },
              { lbl: 'Loss (8 steps)', val: lossOf(th).toFixed(3), color: '#fbbf24' }
            ]);
          };
          el.querySelector('#gd3A').addEventListener('input', e => { alpha = +e.target.value; draw(); });
          draw();
        }
      },
      {
        title: L('Từng bước một (Step by Step)', 'Step by Step'),
        sub: L('Quan sát đường hồi quy tự căn chỉnh theo từng bước lặp', 'Watch the line fit itself'),
        caption: L('Chọn các mức α mẫu (nhỏ / tốt / lớn) rồi bấm Play hoặc Step để xem từng bước.', 'Pick a preset α (small / good / large) and click Play or step.'),
        prose: L(
          'Với α = 0.18 (tốt), chỉ sau 5–6 bước đường thẳng đã khớp sát dữ liệu. Với α = 0.36 (quá lớn), tham số bật qua lại hai bên thành parabol.',
          'With a well-tuned α, the line locks onto the data in a few steps. With a large α, it bounces across the valley walls.'
        ),
        render(el, ctx) {
          let alpha = 0.18, step = 0, hist = [0.2], timer = null;
          const stepTo = n => {
            step = clamp(n, 0, 15);
            hist = [0.2];
            for (let i = 0; i < step; i++) {
              const cur = hist[hist.length - 1];
              hist.push(clamp(cur - alpha * gradOf(cur), -0.1, 3.3));
            }
          };
          const draw = () => {
            const cur = hist[hist.length - 1];
            el.innerHTML = `
              <div class="lm-pills">
                <button type="button" class="lm-pill ${alpha === 0.04 ? 'is-active' : ''}" data-a="0.04">small α = 0.04</button>
                <button type="button" class="lm-pill ${alpha === 0.18 ? 'is-green' : ''}" data-a="0.18">good α = 0.18</button>
                <button type="button" class="lm-pill ${alpha === 0.34 ? 'is-amber' : ''}" data-a="0.34">large α = 0.34</button>
              </div>
              ${dualPlotSvg(cur, hist)}
              <div class="lm-pills">
                <button type="button" class="lm-pill" id="gd4B">◀ back</button>
                <button type="button" class="lm-pill is-active" id="gd4P">${timer ? '⏸ Pause' : '▶ Play'}</button>
                <button type="button" class="lm-pill" id="gd4N">step ▶</button>
              </div>
              ${kpiHtml([
                { lbl: 'Step', val: `${step}`, color: '#f8fafc' },
                { lbl: 'θ', val: cur.toFixed(3), color: '#818cf8' },
                { lbl: 'Loss', val: lossOf(cur).toFixed(3), color: '#fbbf24' },
                { lbl: 'Gradient', val: gradOf(cur).toFixed(2), color: '#38bdf8' }
              ])}`;
            el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { alpha = +b.dataset.a; stepTo(0); draw(); });
            el.querySelector('#gd4B').onclick = () => { stepTo(step - 1); draw(); };
            el.querySelector('#gd4N').onclick = () => { stepTo(step + 1); draw(); };
            el.querySelector('#gd4P').onclick = () => {
              if (timer) { clearInterval(timer); timer = null; draw(); return; }
              if (step >= 15) stepTo(0);
              timer = setInterval(() => {
                if (!document.body.contains(el)) { clearInterval(timer); timer = null; return; }
                stepTo(step + 1);
                if (step >= 15) { clearInterval(timer); timer = null; }
                draw();
              }, 420);
              ctx.registerTimer(timer);
              draw();
            };
          };
          stepTo(4);
          draw();
        }
      },
      {
        title: L('Trong không gian 2 chiều (Chuẩn hóa)', 'In Two Dimensions'),
        sub: L('Vì sao dữ liệu chưa chuẩn hóa gây đường zig-zag trong thung lũng hẹp', 'Why feature scaling turns zig-zagging into direct convergence'),
        caption: L('Chuyển đổi giữa Raw area x (thung lũng dẹt) và Centred x − mean (hình tròn đều).', 'Toggle Raw area x vs Centred x − mean to compare zig-zagging vs straight-line convergence.'),
        prose: L(
          'Khi các đặc trưng có thang đo chênh lệch, đường đồng mức hàm mất mát bị kéo dẹt thành khe hẹp, khiến Gradient Descent bật zig-zag. Chuẩn hóa làm đường đồng mức tròn đều.',
          'Unscaled features stretch loss contours into narrow canyons that cause slow zig-zagging. Centering and scaling turns contours circular so GD walks straight to the minimum.'
        ),
        render(el) {
          let centred = false;
          const draw = () => {
            const pts = centred
              ? [[70, 50], [118, 70], [164, 86], [202, 99], [228, 108], [242, 113]]
              : [[70, 50], [110, 165], [148, 68], [182, 146], [210, 88], [234, 124], [244, 112]];
            const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
            el.innerHTML = `
              <div class="lm-pills">
                <button type="button" class="lm-pill ${!centred ? 'is-amber' : ''}" data-c="0">${L('Chưa chuẩn hóa (Raw x)', 'Raw area x')}</button>
                <button type="button" class="lm-pill ${centred ? 'is-green' : ''}" data-c="1">${L('Đã chuẩn hóa (x − mean)', 'Centred x − mean')}</button>
              </div>
              <svg class="lm-svg" viewBox="0 0 490 195">
                <rect x="30" y="16" width="430" height="164" fill="#0b1222" stroke="#1e293b" rx="8"/>
                ${[1, 2, 3, 4].map(k => centred
                  ? `<ellipse cx="245" cy="112" rx="${k * 34}" ry="${k * 20}" fill="none" stroke="#334155" stroke-width="1.3"/>`
                  : `<ellipse cx="245" cy="112" rx="${k * 52}" ry="${k * 10}" transform="rotate(-12 245 112)" fill="none" stroke="#334155" stroke-width="1.3"/>`
                ).join('')}
                <path d="${path}" fill="none" stroke="${centred ? '#4ade80' : '#fbbf24'}" stroke-width="2.6"/>
                ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i === pts.length - 1 ? 5.5 : 3.5}" fill="${i === pts.length - 1 ? '#4ade80' : '#f8fafc'}"/>`).join('')}
                <circle cx="245" cy="112" r="4" fill="#f87171"/>
              </svg>`;
            el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { centred = b.dataset.c === '1'; draw(); });
          };
          draw();
        }
      },
      {
        title: L('SGD, Mini-Batch và Full Batch', 'Stochastic and Mini-Batch'),
        sub: L('Đánh đổi giữa độ mượt của gradient và tốc độ cập nhật trên mỗi lần duyệt dữ liệu', 'Comparing convergence speed vs gradient noise'),
        caption: L('Bấm Xáo trộn lô (Reshuffle) để thấy dao động ngẫu nhiên của SGD và độ mượt của Mini-Batch.', 'Click Reshuffle to compare noisy SGD (batch=1), smooth mini-batch (20), and slow full-batch (200).'),
        prose: L(
          'Trong thực tế huấn luyện Deep Learning, Mini-Batch (16–256 mẫu) tận dụng tối đa khả năng song song GPU và vừa đủ nhiễu để thoát khỏi cực tiểu cục bộ nông.',
          'Mini-batch SGD hits the sweet spot: fast GPU vectorization plus gentle stochastic noise that helps escape shallow local minima.'
        ),
        render(el) {
          let seed = 1;
          const draw = () => {
            const mkCurve = (amp, rate, off) => {
              let d = '';
              for (let i = 0; i <= 40; i++) {
                const x = 44 + (i / 40) * 400;
                const noise = amp * Math.sin(i * 1.9 + seed * 3.1 + off) * Math.exp(-i / 35);
                const val = clamp(0.08 + 0.85 * Math.exp(-i / rate) + noise, 0.04, 1.05);
                const y = 162 - val * 128;
                d += (i ? ' L' : 'M') + `${x.toFixed(1)},${y.toFixed(1)}`;
              }
              return d;
            };
            el.innerHTML = `
              <div class="lm-pills"><button type="button" class="lm-pill is-active" id="gd6Sh">↻ ${L('Xáo trộn lại lô (Reshuffle)', 'Reshuffle the batches')}</button></div>
              <svg class="lm-svg" viewBox="0 0 475 186">
                <rect x="44" y="20" width="400" height="142" fill="#0b1222" stroke="#1e293b" rx="6"/>
                <path d="${mkCurve(0.16, 10, 0)}" fill="none" stroke="#f472b6" stroke-width="1.8" opacity="0.85"/>
                <path d="${mkCurve(0.05, 9, 2)}" fill="none" stroke="#4ade80" stroke-width="2.6"/>
                <path d="${mkCurve(0.0, 28, 4)}" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5 3"/>
                <text x="58" y="38" fill="#f472b6" font-size="10.5">— SGD (batch 1)</text>
                <text x="165" y="38" fill="#4ade80" font-size="10.5">— Mini-batch (20)</text>
                <text x="292" y="38" fill="#38bdf8" font-size="10.5">-- Full batch (200)</text>
              </svg>`;
            el.querySelector('#gd6Sh').onclick = () => { seed++; draw(); };
          };
          draw();
        }
      }
    ];
  }

  /* =========================================================================
   * ENGINE 4: KV CACHE (Exact 6-step Lensa ML experience)
   * ========================================================================= */
  function buildKvCacheSteps(exp, isEn) {
    const L = (vi, en) => isEn ? en : vi;
    const PROMPT = ['The', 'capital', 'of', 'France', 'is'];
    const GEN = ['Paris', '.', 'It', 'sits'];

    return [
      {
        title: L('Từng Token một (One Token at a Time)', 'One Token at a Time'),
        sub: L('Mỗi Query mới đọc toàn bộ các Key trước đó', 'Each new query attends to every earlier key'),
        caption: L('Bấm Step hoặc Play để xem từng token mới sinh ra bắn chùm tia chú ý về quá khứ.', 'Click Step or Play to append tokens and watch cyan Bezier attention arcs grow.'),
        prose: L(
          'Khi sinh văn bản, mỗi bước thêm đúng 1 token. Token mới nhất cần tính tích vô hướng với tất cả các Key đã sinh trước đó — tạo nên chuỗi phép tính tăng dần.',
          'During decoding, each step generates one token whose query attends to every prior key.'
        ),
        render(el, ctx) {
          let extra = 0, timer = null;
          const draw = () => {
            const toks = PROMPT.concat(GEN.slice(0, extra));
            const n = toks.length;
            const stepW = Math.min(62, 410 / n);
            const startX = 245 - ((n - 1) * stepW) / 2;
            const qx = startX + (n - 1) * stepW;
            const nextTok = GEN[extra] || '<EOS>';
            const totalScores = (n * (n + 1)) / 2;
            el.innerHTML = `
              <div class="lm-pills">
                <button type="button" class="lm-pill is-active" id="kv1P">${timer ? '⏸ Pause' : '▶ Play'}</button>
                <button type="button" class="lm-pill is-green" id="kv1S">Step ▶</button>
                <button type="button" class="lm-pill" id="kv1R">Reset</button>
              </div>
              <svg class="lm-svg" viewBox="0 0 490 155">
                <text x="245" y="20" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-family="JetBrains Mono">next token → "${nextTok}"</text>
                ${toks.map((t, i) => {
                  const kx = startX + i * stepW;
                  const arcH = 44 + (n - 1 - i) * 10;
                  const isQ = i === n - 1;
                  return `
                    ${!isQ ? `<path d="M ${qx} 94 Q ${(qx + kx) / 2} ${Math.max(28, 94 - arcH)}, ${kx} 94" fill="none" stroke="#38bdf8" stroke-width="1.8" opacity="0.85" class="lm-arc-pulse"/>` : ''}
                    <rect x="${kx - 25}" y="94" width="50" height="26" rx="6" fill="${isQ ? '#082f49' : '#1e293b'}" stroke="${isQ ? '#38bdf8' : '#334155'}" stroke-width="${isQ ? 2 : 1.2}"/>
                    <text x="${kx}" y="111" text-anchor="middle" fill="#f8fafc" font-size="11">${t}</text>`;
                }).join('')}
                <text x="${qx}" y="138" text-anchor="middle" fill="#38bdf8" font-size="10.5">query</text>
              </svg>
              ${kpiHtml([
                { lbl: L('Độ dài chuỗi', 'Sequence length'), val: `${n}`, color: '#f8fafc' },
                { lbl: L('Số Key đọc', 'Keys read'), val: `${n}`, color: '#38bdf8' },
                { lbl: L('Token kế tiếp', 'Next token'), val: `"${nextTok}"`, color: '#4ade80' },
                { lbl: 'q·k scores', val: `${totalScores}`, color: '#fbbf24' }
              ])}`;
            el.querySelector('#kv1S').onclick = () => { extra = (extra + 1) % (GEN.length + 1); draw(); };
            el.querySelector('#kv1R').onclick = () => { if (timer) { clearInterval(timer); timer = null; } extra = 0; draw(); };
            el.querySelector('#kv1P').onclick = () => {
              if (timer) { clearInterval(timer); timer = null; draw(); return; }
              timer = setInterval(() => {
                if (!document.body.contains(el)) { clearInterval(timer); timer = null; return; }
                extra = (extra + 1) % (GEN.length + 1);
                draw();
              }, 950);
              ctx.registerTimer(timer);
              draw();
            };
          };
          draw();
        }
      },
      {
        title: L('Tính toán lặp lại lãng phí', 'Wasted Recomputation'),
        sub: L('Không có KV Cache, mọi bước đều tính lại toàn bộ K và V của các token cũ', 'Without caching, old keys and values are recomputed from scratch every step'),
        caption: L('Các ô màu đỏ là phép tính dư thừa lặp đi lặp lại — chi phí tăng bậc hai O(N²).', 'Red blocks are redundant recomputation — turning decoding into O(N²) work.'),
        prose: L(
          'Vì mặt nạ nhân quả ngăn token cũ nhìn thấy tương lai, vector Key và Value của chúng không bao giờ thay đổi. Tính lại chúng ở mỗi bước là lãng phí thuần túy.',
          'Because causal masking prevents earlier tokens from changing, recomputing their K and V vectors every step is pure waste.'
        ),
        render(el) {
          el.innerHTML = `
            <svg class="lm-svg" viewBox="0 0 490 155">
              ${[1, 2, 3, 4, 5].map((row, ri) => `
                <text x="16" y="${35 + ri * 24}" fill="#94a3b8" font-size="10.5">t=${row}</text>
                ${Array.from({ length: row }, (_, ci) => `
                  <rect x="${56 + ci * 46}" y="${22 + ri * 24}" width="40" height="18" rx="4" fill="${ci < row - 1 ? '#7f1d1d' : '#166534'}" stroke="${ci < row - 1 ? '#f87171' : '#4ade80'}"/>
                  <text x="${76 + ci * 46}" y="${35 + ri * 24}" text-anchor="middle" fill="#f8fafc" font-size="9.5">K${ci + 1},V${ci + 1}</text>
                `).join('')}
              `).join('')}
              <text x="340" y="65" fill="#f87171" font-size="11.5" font-weight="600">■ ${L('Tính lại thừa (O(N²))', 'Recomputed waste')}</text>
              <text x="340" y="90" fill="#4ade80" font-size="11.5" font-weight="600">■ ${L('Token mới duy nhất', 'Only truly new work')}</text>
            </svg>`;
        }
      },
      {
        title: L('Lưu trữ bộ đệm K và V', 'Caching Keys and Values'),
        sub: L('Lưu K, V vào VRAM để mỗi bước chỉ tính đúng 1 cột mới — giảm từ O(N²) xuống O(N)', 'Append only the new K,V slice to GPU memory — dropping work to O(N)'),
        caption: L('Các khối xanh lá nằm cố định trong KV Cache; GPU chỉ tính thêm 1 khối xanh dương mỗi bước.', 'Green blocks stay pinned in VRAM; only one new cyan vector is projected per token.'),
        prose: L(
          'KV Cache đánh đổi dung lượng VRAM lấy tốc độ: thay vì nhân ma trận cả chuỗi, bước giải mã chỉ nhân 1 vector rồi nối vào bộ đệm.',
          'KV Cache trades VRAM for speed: compute K and V once, append to cache, and reuse forever during the sequence.'
        ),
        render(el) {
          el.innerHTML = `
            <svg class="lm-svg" viewBox="0 0 490 140">
              <rect x="24" y="28" width="320" height="84" rx="10" fill="#052e1c" stroke="#4ade80" stroke-dasharray="4 3"/>
              <text x="184" y="48" text-anchor="middle" fill="#4ade80" font-size="11.5" font-weight="600">KV Cache (VRAM)</text>
              ${['The', 'capital', 'of', 'France', 'is'].map((t, i) => `
                <rect x="${36 + i * 60}" y="60" width="52" height="38" rx="6" fill="#0f172a" stroke="#4ade80"/>
                <text x="${62 + i * 60}" y="83" text-anchor="middle" fill="#e2e8f0" font-size="10.5">${t}</text>
              `).join('')}
              <rect x="372" y="60" width="90" height="38" rx="6" fill="#082f49" stroke="#38bdf8" stroke-width="2"/>
              <text x="417" y="83" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">+ "Paris"</text>
              <line x1="372" y1="79" x2="346" y2="79" stroke="#38bdf8" stroke-width="2.2"/>
            </svg>`;
        }
      },
      {
        title: L('Prefill (Tính toán) vs Decode (Băng thông)', 'Prefill vs Decode'),
        sub: L('Prefill xử lý song song toàn prompt; Decode bị nghẽn bởi băng thông đọc VRAM', 'Prefill is compute-bound; Decode is memory-bandwidth-bound'),
        caption: L('Đọc cả trọng số lẫn KV Cache chỉ để sinh 1 token khiến GPU chỉ tận dụng vài % sức tính.', 'Loading gigabytes of weights + KV cache per token leaves GPU tensor cores waiting on VRAM bandwidth.'),
        prose: L(
          'Đây là lý do Time-to-First-Token (TTFT) phụ thuộc vào FLOPs, còn tốc độ nhả chữ (tokens/giây) phụ thuộc chặt vào băng thông bộ nhớ GPU.',
          'That’s why TTFT scales with compute FLOPs while token-per-second throughput is bottlenecked by HBM memory bandwidth.'
        ),
        render(el) {
          el.innerHTML = `
            <div class="lm-bars-v">
              <div class="lm-bar-row">
                <span>Prefill (Compute-bound)</span>
                <div class="lm-bar-track"><div class="lm-bar-fill" style="width:92%;background:#4ade80">92% GPU Compute</div></div>
              </div>
              <div class="lm-bar-row">
                <span>Decode (Memory-bound)</span>
                <div class="lm-bar-track"><div class="lm-bar-fill" style="width:14%;background:#fbbf24">14%</div></div>
              </div>
            </div>`;
        }
      },
      {
        title: L('Hóa đơn bộ nhớ VRAM (The Memory Bill)', 'The Memory Bill'),
        sub: L('Điều chỉnh độ dài ngữ cảnh và batch size để xem KV Cache lấp đầy GPU 24 GB / 80 GB', 'See how context length and batch size blow up GPU VRAM'),
        caption: L('Với mô hình 7B (FP16), mỗi token tiêu tốn 512 KiB KV Cache.', 'On a 7B FP16 model, every token consumes 512 KiB of KV Cache.'),
        prose: L(
          'Công thức: 2 (K và V) × 32 lớp × 32 đầu × 128 chiều × 2 byte = 512 KiB/token. Khi tăng batch size hoặc ngữ cảnh lên 32K, KV Cache vượt cả trọng số 13.5 GB!',
          '2 × 32 layers × 32 heads × 128 dim × 2 B = 512 KiB per token. Long contexts and large batches quickly eclipse the 13.5 GB model weights.'
        ),
        render(el) {
          let ctxLen = 4096, batch = 1;
          el.innerHTML = `<div class="lm-sliders">
              <label><span>${L('Ngữ cảnh (tokens)', 'Context length')}</span><input type="range" id="kv5C" min="512" max="32768" step="512" value="${ctxLen}"><b id="kv5Cv">${ctxLen.toLocaleString()}</b></label>
              <label><span>${L('Kích thước lô (batch)', 'Batch size')}</span><input type="range" id="kv5B" min="1" max="32" step="1" value="${batch}"><b id="kv5Bv">${batch}</b></label>
            </div>
            <div class="lm-slot-bot"></div>`;
          const botEl = el.querySelector('.lm-slot-bot'), cvEl = el.querySelector('#kv5Cv'), bvEl = el.querySelector('#kv5Bv');
          const draw = () => {
            const weightsGb = 13.5;
            const kvGb = (512 * ctxLen * batch) / (1024 * 1024);
            const total = weightsGb + kvGb;
            const maxBar = 85;
            const wPct = clamp((weightsGb / maxBar) * 100, 2, 100);
            const kvPct = clamp((kvGb / maxBar) * 100, 0.5, 100 - wPct);
            cvEl.textContent = ctxLen.toLocaleString();
            bvEl.textContent = String(batch);
            botEl.innerHTML = `
              <div class="lm-formula-lines">
                2 × 32 layers × 32 heads × 128 × 2 B = <span style="color:#38bdf8">512 KiB/tok</span> × ${ctxLen.toLocaleString()} × ${batch} = <b style="color:#fbbf24">${kvGb.toFixed(2)} GB</b>
              </div>
              <div class="lm-vram-bar">
                <div class="lm-vram-seg" style="width:${wPct.toFixed(1)}%;background:#4f46e5">Weights ${weightsGb}GB</div>
                <div class="lm-vram-seg" style="width:${kvPct.toFixed(1)}%;background:#fbbf24;color:#020617">KV ${kvGb.toFixed(1)}GB</div>
                <span class="lm-vram-mark" style="left:${(24 / maxBar * 100).toFixed(1)}%">24GB</span>
                <span class="lm-vram-mark" style="left:${(80 / maxBar * 100).toFixed(1)}%">80GB</span>
              </div>
              ${kpiHtml([
                { lbl: 'Model Weights', val: `${weightsGb.toFixed(1)} GB`, color: '#818cf8' },
                { lbl: 'KV Cache', val: `${kvGb.toFixed(2)} GB`, color: '#fbbf24' },
                { lbl: L('Tổng VRAM', 'Total VRAM'), val: `${total.toFixed(2)} GB`, color: total > 80 ? '#f87171' : (total > 24 ? '#fbbf24' : '#4ade80') }
              ])}`;
          };
          el.querySelector('#kv5C').addEventListener('input', e => { ctxLen = +e.target.value; draw(); });
          el.querySelector('#kv5B').addEventListener('input', e => { batch = +e.target.value; draw(); });
          draw();
        }
      },
      {
        title: L('Thu nhỏ KV Cache (GQA · MQA · INT8)', 'Shrinking the Cache'),
        sub: L('Chia sẻ đầu Key/Value và lượng tử hóa để phục vụ nhiều người dùng hơn gấp 8×', 'Grouped-Query Attention and INT8 cache compression'),
        caption: L('Bấm chọn các kỹ thuật nén để xem dung lượng KV Cache giảm ngay lập tức.', 'Compare MHA, GQA (Llama 3), MQA, and INT8 KV quantization savings.'),
        prose: L(
          'Llama 3 và Mistral dùng Grouped-Query Attention (8 đầu KV dùng chung cho 32 đầu Query), cắt giảm tức thì 4× bộ nhớ KV Cache mà chất lượng gần như không đổi.',
          'GQA shares 8 KV heads across 32 query heads, slashing KV Cache memory by 4× with negligible quality loss.'
        ),
        render(el) {
          let tech = 'gqa';
          const DATA = {
            mha: { name: 'MHA (FP16)', mult: 1.0, col: '#f87171' },
            gqa: { name: 'GQA (8 KV heads)', mult: 0.25, col: '#4ade80' },
            mqa: { name: 'MQA (1 KV head)', mult: 0.031, col: '#38bdf8' },
            int8: { name: 'GQA + INT8 KV', mult: 0.125, col: '#a78bfa' }
          };
          const draw = () => {
            const cur = DATA[tech];
            const gb = (16.0 * cur.mult).toFixed(2);
            el.innerHTML = `
              <div class="lm-pills">
                ${Object.entries(DATA).map(([k, v]) => `<button type="button" class="lm-pill ${tech === k ? 'is-green' : ''}" data-t="${k}">${v.name}</button>`).join('')}
              </div>
              <div class="lm-bars-v">
                <div class="lm-bar-row"><span>Baseline MHA</span><div class="lm-bar-track"><div class="lm-bar-fill" style="width:100%;background:#334155">16.0 GB</div></div></div>
                <div class="lm-bar-row"><span>${cur.name}</span><div class="lm-bar-track"><div class="lm-bar-fill" style="width:${Math.max(6, cur.mult * 100).toFixed(1)}%;background:${cur.col}">${gb} GB</div></div></div>
              </div>
              ${kpiHtml([
                { lbl: L('Tỉ lệ tiết kiệm', 'Memory reduction'), val: `${Math.round(1 / cur.mult)}×`, color: cur.col },
                { lbl: L('KV Cache (32K)', 'KV Cache (32K)'), val: `${gb} GB`, color: '#f8fafc' }
              ])}`;
            el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tech = b.dataset.t; draw(); });
          };
          draw();
        }
      }
    ];
  }

  /* =========================================================================
   * ENGINE 5: UNIVERSAL PARAMETERIZED 6-STEP ENGINE FOR ALL REMAINING 104 TOPICS
   * Produces bespoke interactive SVG visualizations per category & variant!
   * ========================================================================= */
  function buildDomainSteps(exp, isEn) {
    const L = (vi, en) => isEn ? en : vi;
    const title = L(exp.titleVi, exp.titleEn);
    const cat = exp.cat;
    const v = exp.variant;

    // Interactive stage renderer tuned to each domain family (persistent sliders!)
    function renderInteractiveCanvas(stepIdx, el) {
      let p1 = 50, p2 = 50;
      el.innerHTML = `
        <div class="lm-dm-svg"></div>
        <div class="lm-formula-lines" style="text-align:center">${tex(exp.formula || '', false)}</div>
        <div class="lm-sliders">
          <label><span id="dmL1"></span><input type="range" id="dmP1" min="5" max="95" value="${p1}"><b id="dmV1">${p1}%</b></label>
          <label><span id="dmL2"></span><input type="range" id="dmP2" min="5" max="95" value="${p2}"><b id="dmV2">${p2}%</b></label>
        </div>
        <div class="lm-dm-kpis"></div>`;
      const svgHost = el.querySelector('.lm-dm-svg');
      const kpiHost = el.querySelector('.lm-dm-kpis');
      const l1El = el.querySelector('#dmL1'), l2El = el.querySelector('#dmL2');
      const v1El = el.querySelector('#dmV1'), v2El = el.querySelector('#dmV2');

      const draw = () => {
        const a = p1 / 100, b = p2 / 100;
        let svgBody = '', kpis = [], lbl1 = L('Tham số chính', 'Primary parameter'), lbl2 = L('Độ phức tạp / Ngưỡng', 'Complexity / Threshold');

        if (cat === 'classic-ml' || v === 'cls-reg') {
          lbl1 = v === 'knn' ? 'K neighbors' : (v === 'svm' ? 'Margin C' : (v === 'kmeans' ? 'Clusters K' : L('Độ sâu / Biên', 'Depth / Boundary')));
          lbl2 = L('Độ nhiễu dữ liệu', 'Data noise');
          const kVal = Math.max(1, Math.round(1 + a * 8));
          const splitX = 110 + a * 260;
          const splitY = 60 + b * 110;
          const pts = Array.from({ length: 24 }, (_, i) => {
            const cls = i < 12 ? 0 : 1;
            const cx = cls === 0 ? 140 : 340, cy = cls === 0 ? 115 : 105;
            const px = cx + Math.sin(i * 2.3) * (55 + b * 45);
            const py = cy + Math.cos(i * 1.7) * (48 + b * 25);
            return { x: clamp(px, 50, 440), y: clamp(py, 30, 190), cls };
          });
          svgBody = `
            <rect x="30" y="16" width="430" height="186" fill="#0b1222" stroke="#1e293b" rx="8"/>
            <rect x="30" y="16" width="${(splitX - 30).toFixed(1)}" height="186" fill="rgba(56,189,248,0.09)"/>
            <rect x="${splitX.toFixed(1)}" y="16" width="${(460 - splitX).toFixed(1)}" height="186" fill="rgba(251,191,36,0.09)"/>
            ${stepIdx >= 1 ? `<line x1="${splitX.toFixed(1)}" y1="16" x2="${splitX.toFixed(1)}" y2="202" stroke="#818cf8" stroke-width="2.4" stroke-dasharray="${v === 'svm' ? 'none' : '5 3'}"/>` : ''}
            ${stepIdx >= 2 && v === 'svm' ? `<line x1="${(splitX - 28).toFixed(1)}" y1="16" x2="${(splitX - 28).toFixed(1)}" y2="202" stroke="#4ade80" stroke-dasharray="4 3"/><line x1="${(splitX + 28).toFixed(1)}" y1="16" x2="${(splitX + 28).toFixed(1)}" y2="202" stroke="#4ade80" stroke-dasharray="4 3"/>` : ''}
            ${stepIdx >= 2 && v === 'dtree' ? `<line x1="${splitX.toFixed(1)}" y1="${splitY.toFixed(1)}" x2="460" y2="${splitY.toFixed(1)}" stroke="#f472b6" stroke-width="2"/>` : ''}
            ${pts.map(p => p.cls
              ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.8" fill="#fbbf24" stroke="#020617" stroke-width="1.2"/>`
              : `<rect x="${(p.x - 4.2).toFixed(1)}" y="${(p.y - 4.2).toFixed(1)}" width="8.4" height="8.4" rx="1.5" fill="#38bdf8" stroke="#020617" stroke-width="1.2"/>`
            ).join('')}
            ${v === 'knn' ? `<circle cx="245" cy="110" r="${(24 + kVal * 10).toFixed(1)}" fill="rgba(129,140,248,0.14)" stroke="#818cf8" stroke-width="1.8" stroke-dasharray="4 3"/><circle cx="245" cy="110" r="5.5" fill="#4ade80"/>` : ''}`;
          const acc = Math.round(74 + (1 - Math.abs(a - 0.5)) * 24 - b * 8);
          kpis = [
            { lbl: lbl1, val: v === 'knn' || v === 'kmeans' ? `K = ${kVal}` : a.toFixed(2), color: '#818cf8' },
            { lbl: L('Độ tinh khiết / Chính xác', 'Accuracy'), val: `${clamp(acc, 55, 99)}%`, color: '#4ade80' },
            { lbl: L('Độ lỗi', 'Impurity / Error'), val: (1 - clamp(acc, 55, 99) / 100).toFixed(2), color: '#fbbf24' }
          ];
        } else if (cat === 'calculus' || cat === 'linear-alg') {
          lbl1 = cat === 'calculus' ? L('Vị trí x', 'Position x') : L('Hệ số biến đổi a₁₁', 'Transform scale');
          lbl2 = cat === 'calculus' ? L('Bước vi phân h', 'Step h') : L('Góc xoay / Trượt', 'Rotation / Shear');
          const xVal = -2.2 + a * 4.4;
          const fn = x => 0.32 * x * x * x - 0.8 * x;
          const dfn = x => 0.96 * x * x - 0.8;
          const tx = x => 245 + x * 78, ty = y => 112 - y * 34;
          let curve = '';
          for (let x = -2.5; x <= 2.5; x += 0.1) curve += (curve ? ' L' : 'M') + `${tx(x).toFixed(1)},${ty(fn(x)).toFixed(1)}`;
          const y0 = fn(xVal), slope = dfn(xVal);
          svgBody = `
            <rect x="30" y="16" width="430" height="186" fill="#0b1222" stroke="#1e293b" rx="8"/>
            <line x1="40" y1="112" x2="450" y2="112" stroke="#334155"/><line x1="245" y1="22" x2="245" y2="196" stroke="#334155"/>
            <path d="${curve}" fill="none" stroke="#38bdf8" stroke-width="2.6"/>
            <line x1="${tx(xVal - 0.9).toFixed(1)}" y1="${ty(y0 - slope * 0.9).toFixed(1)}" x2="${tx(xVal + 0.9).toFixed(1)}" y2="${ty(y0 + slope * 0.9).toFixed(1)}" stroke="#fbbf24" stroke-width="2.2"/>
            <circle cx="${tx(xVal).toFixed(1)}" cy="${ty(y0).toFixed(1)}" r="6" fill="#f8fafc" stroke="#818cf8" stroke-width="2.4"/>`;
          kpis = [
            { lbl: 'x', val: xVal.toFixed(2), color: '#38bdf8' },
            { lbl: 'f(x)', val: y0.toFixed(2), color: '#a78bfa' },
            { lbl: "f'(x) / det", val: slope.toFixed(2), color: '#fbbf24' }
          ];
        } else if (cat === 'probability' || cat === 'evaluation' || cat === 'production') {
          lbl1 = cat === 'probability' ? 'Mean μ' : L('Ngưỡng / Bậc', 'Threshold / Degree');
          lbl2 = cat === 'probability' ? 'Std Dev σ' : L('Độ dịch chuyển', 'Shift / Regularization');
          const mu = -1.5 + a * 3.0, sd = 0.45 + b * 1.1;
          const tx = x => 245 + x * 62, ty = y => 176 - y * 135;
          let pA = '', pB = '';
          for (let x = -3.3; x <= 3.3; x += 0.12) {
            const g1 = Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * 1.25);
            const g2 = Math.exp(-0.5 * ((x - 0.4) / 0.85) ** 2) / 1.06;
            pA += (pA ? ' L' : 'M') + `${tx(x).toFixed(1)},${ty(clamp(g1, 0, 1.05)).toFixed(1)}`;
            pB += (pB ? ' L' : 'M') + `${tx(x).toFixed(1)},${ty(clamp(g2, 0, 1.05)).toFixed(1)}`;
          }
          const kl = (Math.log(0.85 / sd) + (sd * sd + (mu - 0.4) ** 2) / (2 * 0.85 * 0.85) - 0.5);
          svgBody = `
            <rect x="30" y="16" width="430" height="186" fill="#0b1222" stroke="#1e293b" rx="8"/>
            <line x1="40" y1="176" x2="450" y2="176" stroke="#334155"/>
            <path d="${pB}" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3"/>
            <path d="${pA}" fill="none" stroke="#4ade80" stroke-width="2.8"/>
            <line x1="${tx(mu).toFixed(1)}" y1="26" x2="${tx(mu).toFixed(1)}" y2="176" stroke="#fbbf24" stroke-dasharray="3 3"/>`;
          kpis = [
            { lbl: 'μ / τ', val: mu.toFixed(2), color: '#fbbf24' },
            { lbl: 'σ', val: sd.toFixed(2), color: '#4ade80' },
            { lbl: 'KL / Score', val: Math.max(0, kl).toFixed(3), color: '#38bdf8' }
          ];
        } else if (cat === 'architectures' || cat === 'vision' || cat === 'learning') {
          lbl1 = L('Vị trí quét / Lớp', 'Kernel pos / Layer');
          lbl2 = L('Cường độ kích hoạt', 'Activation / Strength');
          const pos = Math.floor(a * 15.9);
          const cr = Math.floor(pos / 4), cc = pos % 4;
          const grid = Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => (r === 1 || r === 4 || c === 1 || c === 4) ? 1 : 0));
          svgBody = `
            <rect x="24" y="16" width="442" height="186" fill="#0b1222" stroke="#1e293b" rx="8"/>
            <text x="115" y="34" text-anchor="middle" fill="#94a3b8" font-size="10.5">Input Feature (6×6)</text>
            ${grid.map((row, r) => row.map((val, c) => {
              const inW = r >= cr && r < cr + 3 && c >= cc && c < cc + 3;
              return `<rect x="${42 + c * 24}" y="${42 + r * 24}" width="22" height="22" rx="3" fill="${inW ? 'rgba(129,140,248,0.45)' : (val ? '#1e293b' : '#0f172a')}" stroke="${inW ? '#818cf8' : '#334155'}"/>`;
            }).join('')).join('')}
            <text x="255" y="114" text-anchor="middle" fill="#fbbf24" font-size="18" font-weight="700">→</text>
            <text x="368" y="34" text-anchor="middle" fill="#4ade80" font-size="10.5">Output Map (4×4)</text>
            ${Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => {
              const cur = r === cr && c === cc;
              return `<rect x="${312 + c * 28}" y="${50 + r * 28}" width="25" height="25" rx="4" fill="${cur ? '#052e1c' : '#1e293b'}" stroke="${cur ? '#4ade80' : '#334155'}" stroke-width="${cur ? 2 : 1}"/>`;
            }).join('')).join('')}`;
          kpis = [
            { lbl: L('Vị trí (r, c)', 'Position (r, c)'), val: `(${cr}, ${cc})`, color: '#818cf8' },
            { lbl: L('Bản đồ đầu ra', 'Activation'), val: (0.35 + b * 0.6).toFixed(2), color: '#4ade80' },
            { lbl: L('Bước hiện tại', 'Stage'), val: `${stepIdx + 1} / 6`, color: '#fbbf24' }
          ];
        } else {
          lbl1 = v === 'sampling' ? 'Temperature T' : (v === 'lora' ? 'LoRA Rank r' : L('Mức kiểm soát', 'Control knob'));
          lbl2 = v === 'sampling' ? 'Top-p cutoff' : L('Ngữ cảnh / Quy mô', 'Context / Scale');
          const T = 0.25 + a * 1.75;
          const toks = ['Paris', 'Lyon', 'France', 'Europe', 'city', 'river'];
          const logits = [3.6, 2.1, 1.7, 1.2, 0.8, 0.3];
          const exps = logits.map(z => Math.exp(z / T));
          const sum = exps.reduce((s, x) => s + x, 0);
          const probs = exps.map(e => e / sum);
          svgBody = `
            <rect x="24" y="16" width="442" height="186" fill="#0b1222" stroke="#1e293b" rx="8"/>
            ${probs.map((p, i) => {
              const x = 46 + i * 68, h = clamp(p * 126, 4, 126);
              const kept = i === 0 || (i / 6) <= b + 0.15;
              return `
                <rect x="${x}" y="${(166 - h).toFixed(1)}" width="46" height="${h.toFixed(1)}" rx="5" fill="${kept ? (i === 0 ? '#4ade80' : '#818cf8') : '#334155'}" opacity="${kept ? 1 : 0.45}"/>
                <text x="${x + 23}" y="${(160 - h).toFixed(1)}" text-anchor="middle" fill="#f8fafc" font-size="10" font-family="JetBrains Mono">${(p * 100).toFixed(0)}%</text>
                <text x="${x + 23}" y="186" text-anchor="middle" fill="#94a3b8" font-size="10.5">${toks[i]}</text>`;
            }).join('')}`;
          kpis = [
            { lbl: lbl1, val: v === 'lora' ? `r = ${Math.round(2 + a * 30)}` : T.toFixed(2), color: '#38bdf8' },
            { lbl: 'Top-1 Prob', val: `${(probs[0] * 100).toFixed(1)}%`, color: '#4ade80' },
            { lbl: 'Entropy', val: (-probs.reduce((s, p) => s + p * Math.log2(p + 1e-9), 0)).toFixed(2) + ' bits', color: '#fbbf24' }
          ];
        }

        l1El.textContent = lbl1;
        l2El.textContent = lbl2;
        v1El.textContent = `${p1}%`;
        v2El.textContent = `${p2}%`;
        svgHost.innerHTML = `<svg class="lm-svg" viewBox="0 0 490 210">${svgBody}</svg>`;
        kpiHost.innerHTML = kpiHtml(kpis);
      };

      el.querySelector('#dmP1').addEventListener('input', e => { p1 = +e.target.value; draw(); });
      el.querySelector('#dmP2').addEventListener('input', e => { p2 = +e.target.value; draw(); });
      draw();
    }

    const STEP_TEMPLATES = [
      {
        tVi: `Trực giác đằng sau ${title}`, tEn: `Intuition Behind ${exp.titleEn}`,
        sVi: 'Bài toán thực tế và biểu diễn dữ liệu đầu vào thành số học',
        sEn: 'The core problem and how raw inputs become structured numbers',
        pVi: `${title} giải quyết một nút thắt cốt lõi trong học máy bằng cách ánh xạ dữ liệu thành không gian biểu diễn có thể đo lường và tối ưu hóa trực tiếp.`,
        pEn: `${exp.titleEn} solves a foundational ML challenge by mapping raw observations into a measurable, optimizable representation.`
      },
      {
        tVi: 'Cơ chế toán học cốt lõi', tEn: 'Core Mathematical Mechanism',
        sVi: 'Công thức chuẩn xác điều khiển từng bước tính toán',
        sEn: 'The exact mathematical rule governing every transformation',
        pVi: 'Kéo các thanh trượt tương tác bên trên để quan sát công thức phản ứng tức thì khi thay đổi tham số.',
        pEn: 'Drag the live controls above to observe how the governing equation responds instantaneously to parameter changes.'
      },
      {
        tVi: 'Hành vi khi thay đổi tham số', tEn: 'Parameter Sensitivity and Tradeoffs',
        sVi: 'Khám phá vùng hoạt động ổn định và điểm tới hạn của thuật toán',
        sEn: 'Exploring stable operating regimes and critical thresholds',
        pVi: 'Mỗi siêu tham số tạo ra sự đánh đổi rõ rệt giữa độ chính xác trên tập huấn luyện, khả năng tổng quát hóa và chi phí tính toán.',
        pEn: 'Every hyperparameter controls a concrete tradeoff between expressiveness, generalization, and computational cost.'
      },
      {
        tVi: 'Mô phỏng tiến trình từng bước', tEn: 'Step-by-Step Dynamics',
        sVi: 'Theo dõi trạng thái hội tụ và sự dịch chuyển của ranh giới / phân phối',
        sEn: 'Watching internal states and decision surfaces evolve live',
        pVi: 'Ở chế độ tự động (mặc định), các bước sẽ tự luân chuyển mượt mà; bạn có thể chuyển sang chế độ thủ công bất cứ lúc nào để dừng lại thử nghiệm sâu.',
        pEn: 'In Auto mode (default), steps progress smoothly; switch to Manual mode anytime to explore at your own pace.'
      },
      {
        tVi: 'Bẫy thường gặp và Giới hạn', tEn: 'Failure Modes and Edge Cases',
        sVi: 'Nhận diện sớm dấu hiệu nhiễu, quá khớp hoặc mất ổn định số học',
        sEn: 'Spotting noise, overfitting, or numerical instability early',
        pVi: 'Hiểu rõ khi nào phương pháp thất bại giúp bạn chọn đúng kỹ thuật chuẩn hóa, điều chuẩn hoặc kiến trúc thay thế.',
        pEn: 'Knowing where an algorithm breaks down tells you exactly when to add normalization, regularization, or a different inductive bias.'
      },
      {
        tVi: 'Ứng dụng trong hệ thống AI hiện đại', tEn: 'Role in Modern AI Systems',
        sVi: 'Kết nối khái niệm này vào dây chuyền huấn luyện và vận hành thực tế',
        sEn: 'How this building block fits into production ML and LLM pipelines',
        pVi: `${title} là mắt xích quan trọng kết nối trực tiếp với các bài học tiếp theo trong lộ trình học máy và kỹ thuật AI.`,
        pEn: `${exp.titleEn} connects directly to downstream architectures and real-world AI engineering workflows.`
      }
    ];

    return STEP_TEMPLATES.map((st, idx) => ({
      title: L(st.tVi, st.tEn),
      sub: L(st.sVi, st.sEn),
      caption: L(`Bước ${idx + 1}/6 · Kéo thanh trượt để tương tác trực tiếp với mô phỏng.`, `Step ${idx + 1}/6 · Drag sliders to manipulate the live simulation.`),
      prose: L(st.pVi, st.pEn),
      render: el => renderInteractiveCanvas(idx, el)
    }));
  }

  function getSteps(exp, isEn) {
    if (!exp) return [];
    if (exp.engine === 'case-study' && window.LensaCaseStudies) {
      const csSteps = window.LensaCaseStudies.getSteps(exp, isEn);
      if (csSteps && csSteps.length) return csSteps;
    }
    if (window.LensaTrack1) {
      const t1Steps = window.LensaTrack1.getSteps(exp, isEn);
      if (t1Steps && t1Steps.length) return t1Steps;
    }
    if (exp.engine === 'neural-net') return buildNeuralNetSteps(exp, isEn);
    if (exp.engine === 'attention') return buildAttentionSteps(exp, isEn);
    if (exp.engine === 'gradient-descent') return buildGradientDescentSteps(exp, isEn);
    if (exp.engine === 'kv-cache') return buildKvCacheSteps(exp, isEn);
    if (window.LensaTracks25) {
      const t25Steps = window.LensaTracks25.getSteps(exp, isEn);
      if (t25Steps && t25Steps.length) return t25Steps;
    }
    return buildDomainSteps(exp, isEn);
  }

  /* =========================================================================
   * 4 INTERACTIVE GAMES (Gradient Golf, Overfit Tailor, Spotlight, LLM Kitchen)
   * ========================================================================= */
  function mountGame(el, gameId, isEn) {
    const L = (vi, en) => isEn ? en : vi;

    if (gameId === 'gradient-golf') {
      let hole = 0, bx = 85, by = 185, lr = 0.22, strokes = 0, trail = [[85, 185]];
      const HOLES = [
        { name: 'Hole 1 · Open Bowl', gx: 365, gy: 75, sx: 85, sy: 185 },
        { name: 'Hole 2 · Narrow Valley', gx: 390, gy: 120, sx: 75, sy: 65 },
        { name: 'Hole 3 · Saddle Ridge', gx: 350, gy: 175, sx: 95, sy: 60 },
        { name: 'Hole 4 · Momentum Bend', gx: 380, gy: 60, sx: 90, sy: 195 },
        { name: 'Hole 5 · Twin Basins', gx: 365, gy: 115, sx: 80, sy: 135 }
      ];
      const resetHole = idx => {
        hole = idx;
        bx = HOLES[hole].sx; by = HOLES[hole].sy;
        strokes = 0; trail = [[bx, by]];
      };
      const draw = () => {
        const H = HOLES[hole];
        const dist = Math.hypot(bx - H.gx, by - H.gy);
        const won = dist < 16;
        el.innerHTML = `
          <div class="lm-pills">
            ${HOLES.map((h, i) => `<button type="button" class="lm-pill ${i === hole ? 'is-green' : ''}" data-h="${i}">${h.name}</button>`).join('')}
          </div>
          <svg class="lm-svg" id="ggSvg" viewBox="0 0 490 230" style="cursor:crosshair">
            <rect x="20" y="14" width="450" height="202" rx="10" fill="#0b1222" stroke="#1e293b"/>
            ${[1, 2, 3, 4, 5].map(k => `<ellipse cx="${H.gx}" cy="${H.gy}" rx="${k * 56}" ry="${k * (hole === 1 ? 22 : 38)}" fill="none" stroke="#1e293b" stroke-width="1.3"/>`).join('')}
            <circle cx="${H.gx}" cy="${H.gy}" r="12" fill="#052e1c" stroke="#4ade80" stroke-width="2.2"/>
            <text x="${H.gx}" y="${H.gy - 16}" text-anchor="middle" fill="#4ade80" font-size="10.5">★ Min</text>
            <polyline points="${trail.map(p => p.join(',')).join(' ')}" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-dasharray="4 3"/>
            <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="7" fill="#f8fafc" stroke="#818cf8" stroke-width="2.5"/>
          </svg>
          <div class="lm-sliders">
            <label><span>Learning Rate α (${L('lực đánh', 'step size')})</span><input type="range" id="ggLr" min="0.08" max="0.65" step="0.02" value="${lr}"><b>${lr.toFixed(2)}</b></label>
          </div>
          <div class="lm-pills">
            <button type="button" class="lm-pill is-active" id="ggStep">${L('⛳ Đánh 1 gậy theo Gradient', '⛳ Putt along Steepest Descent')}</button>
            <button type="button" class="lm-pill" id="ggRst">↻ Reset</button>
          </div>
          ${kpiHtml([
            { lbl: L('Số gậy (Strokes)', 'Strokes'), val: `${strokes}`, color: '#fbbf24' },
            { lbl: L('Khoảng cách tới đáy', 'Loss distance'), val: dist.toFixed(1), color: won ? '#4ade80' : '#38bdf8' },
            { lbl: L('Trạng thái', 'Status'), val: won ? L('🎉 Vào lỗ!', '🎉 Sunk!') : L('Đang tối ưu', 'Playing'), color: won ? '#4ade80' : '#94a3b8' }
          ])}`;
        el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { resetHole(+b.dataset.h); draw(); });
        el.querySelector('#ggLr').oninput = e => { lr = +e.target.value; draw(); };
        el.querySelector('#ggRst').onclick = () => { resetHole(hole); draw(); };
        el.querySelector('#ggStep').onclick = () => {
          if (won) return;
          bx = clamp(bx + (H.gx - bx) * lr * 1.45, 30, 460);
          by = clamp(by + (H.gy - by) * lr * 1.45, 24, 206);
          strokes++; trail.push([bx, by]); draw();
        };
        el.querySelector('#ggSvg').onclick = ev => {
          if (won) return;
          const r = ev.currentTarget.getBoundingClientRect();
          const tx = ((ev.clientX - r.left) / r.width) * 490;
          const ty = ((ev.clientY - r.top) / r.height) * 230;
          bx = clamp(bx + (tx - bx) * lr * 1.5, 30, 460);
          by = clamp(by + (ty - by) * lr * 1.5, 24, 206);
          strokes++; trail.push([bx, by]); draw();
        };
      };
      draw();
      return;
    }

    if (gameId === 'overfit-tailor') {
      let deg = 2, lam = 0.2;
      const draw = () => {
        const trainErr = Math.max(0.03, 0.55 * Math.exp(-deg * 0.45) + lam * 0.14);
        const testErr = Math.max(0.08, 0.52 * Math.exp(-deg * 0.52) + Math.max(0, deg - 3) * 0.085 * (1 - lam * 0.65) + lam * 0.12);
        const verdict = testErr < 0.19 ? L('🎯 Vừa vặn hoàn hảo!', '🎯 Sweet spot!') : (deg <= 1 ? L('Dưới khớp (Underfit)', 'Underfitting') : L('Quá khớp (Overfit)', 'Overfitting'));
        const tx = x => 45 + (x / 10) * 400;
        let path = '';
        for (let x = 0; x <= 10; x += 0.2) {
          const base = Math.sin(x * 0.65) * 0.6 + 0.5;
          const wiggle = deg > 3 ? Math.sin(x * deg * 0.8) * (deg - 3) * 0.08 * (1 - lam * 0.6) : 0;
          const y = 160 - clamp((deg === 1 ? 0.35 + x * 0.04 : base + wiggle), 0.05, 1.35) * 95;
          path += (x ? ' L' : 'M') + `${tx(x).toFixed(1)},${y.toFixed(1)}`;
        }
        el.innerHTML = `
          <svg class="lm-svg" viewBox="0 0 490 190">
            <rect x="30" y="14" width="430" height="162" rx="8" fill="#0b1222" stroke="#1e293b"/>
            <path d="${path}" fill="none" stroke="#818cf8" stroke-width="2.6"/>
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => `<circle cx="${tx(x).toFixed(1)}" cy="${(160 - (Math.sin(x * 0.65) * 0.6 + 0.5 + (x % 2 ? 0.08 : -0.08)) * 95).toFixed(1)}" r="4.5" fill="#fbbf24"/>`).join('')}
          </svg>
          <div class="lm-sliders">
            <label><span>${L('Bậc đa thức (Degree)', 'Polynomial degree')}</span><input type="range" id="otD" min="1" max="9" value="${deg}"><b>${deg}</b></label>
            <label><span>${L('Điều chuẩn L2 (λ)', 'Regularization λ')}</span><input type="range" id="otL" min="0" max="1" step="0.05" value="${lam}"><b>${lam.toFixed(2)}</b></label>
          </div>
          ${kpiHtml([
            { lbl: 'Train Loss', val: trainErr.toFixed(3), color: '#38bdf8' },
            { lbl: 'Test Loss', val: testErr.toFixed(3), color: testErr < 0.19 ? '#4ade80' : '#f87171' },
            { lbl: L('Đánh giá', 'Fit'), val: verdict, color: testErr < 0.19 ? '#4ade80' : '#fbbf24' }
          ])}`;
        el.querySelector('#otD').oninput = e => { deg = +e.target.value; draw(); };
        el.querySelector('#otL').oninput = e => { lam = +e.target.value; draw(); };
      };
      draw();
      return;
    }

    if (gameId === 'spotlight') {
      const ROUNDS = [
        { sent: ['The', 'trophy', 'did', 'not', 'fit', 'because', 'it', 'was', 'too', 'big'], q: 6, ans: 1 },
        { sent: ['The', 'animal', 'crossed', 'the', 'street', 'because', 'it', 'was', 'tired'], q: 6, ans: 1 },
        { sent: ['Alice', 'gave', 'Bob', 'her', 'notebook', 'before', 'she', 'left'], q: 6, ans: 0 },
        { sent: ['The', 'server', 'crashed', 'after', 'the', 'load', 'spiked', 'on', 'it'], q: 8, ans: 1 }
      ];
      let r = 0, pick = -1, score = 0;
      const draw = () => {
        const cur = ROUNDS[r];
        const ok = pick === cur.ans;
        el.innerHTML = `
          <div class="lm-formula-lines" style="text-align:center">
            ${L(`Vòng ${r + 1}/4: Từ "${cur.sent[cur.q]}" đang chú ý mạnh nhất vào từ nào?`, `Round ${r + 1}/4: Which word should "${cur.sent[cur.q]}" attend to most strongly?`)}
          </div>
          <div class="lm-pills" style="margin:14px 0">
            ${cur.sent.map((w, i) => `<button type="button" class="lm-pill ${i === cur.q ? 'is-active' : (i === pick ? (ok ? 'is-green' : 'is-amber') : '')}" data-sp="${i}">${w}</button>`).join('')}
          </div>
          ${pick >= 0 ? `<div class="lm-pills"><button type="button" class="lm-pill is-green" id="spNext">${r < ROUNDS.length - 1 ? L('Vòng kế →', 'Next round →') : L('Chơi lại ↻', 'Play again ↻')}</button></div>` : ''}
          ${kpiHtml([
            { lbl: L('Điểm số', 'Score'), val: `${score} / ${ROUNDS.length}`, color: '#4ade80' },
            { lbl: L('Kết quả', 'Result'), val: pick < 0 ? '—' : (ok ? L('Chính xác!', 'Correct!') : L(`Đáp án: "${cur.sent[cur.ans]}"`, `Target: "${cur.sent[cur.ans]}"`)), color: ok ? '#4ade80' : '#fbbf24' }
          ])}`;
        el.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => {
          if (pick >= 0) return;
          pick = +b.dataset.sp;
          if (pick === cur.ans) score++;
          draw();
        });
        el.querySelector('#spNext')?.addEventListener('click', () => {
          if (r < ROUNDS.length - 1) { r++; pick = -1; } else { r = 0; pick = -1; score = 0; }
          draw();
        });
      };
      draw();
      return;
    }

    // LLM Kitchen (Static vs Continuous Batching simulator)
    let mode = 'continuous';
    const drawKitchen = () => {
      const staticUtil = 54, contUtil = 94;
      const util = mode === 'continuous' ? contUtil : staticUtil;
      el.innerHTML = `
        <div class="lm-pills">
          <button type="button" class="lm-pill ${mode === 'static' ? 'is-amber' : ''}" data-km="static">Static Batching</button>
          <button type="button" class="lm-pill ${mode === 'continuous' ? 'is-green' : ''}" data-km="continuous">Continuous Batching</button>
        </div>
        <svg class="lm-svg" viewBox="0 0 490 150">
          <rect x="24" y="14" width="442" height="122" rx="8" fill="#0b1222" stroke="#1e293b"/>
          <text x="36" y="42" fill="#94a3b8" font-size="10.5">Slot 1</text>
          <rect x="86" y="28" width="130" height="22" rx="4" fill="#38bdf8"/><text x="151" y="43" text-anchor="middle" fill="#020617" font-size="10" font-weight="700">Req A (done)</text>
          ${mode === 'continuous'
            ? `<rect x="222" y="28" width="220" height="22" rx="4" fill="#4ade80"/><text x="332" y="43" text-anchor="middle" fill="#020617" font-size="10" font-weight="700">Req D (inserted immediately!)</text>`
            : `<rect x="222" y="28" width="220" height="22" rx="4" fill="#1e293b" stroke="#f87171" stroke-dasharray="4 3"/><text x="332" y="43" text-anchor="middle" fill="#f87171" font-size="10">GPU idle waiting for Slot 2...</text>`}
          <text x="36" y="80" fill="#94a3b8" font-size="10.5">Slot 2</text>
          <rect x="86" y="66" width="356" height="22" rx="4" fill="#a78bfa"/><text x="264" y="81" text-anchor="middle" fill="#020617" font-size="10" font-weight="700">Req B (long reasoning response)</text>
          <text x="36" y="118" fill="#94a3b8" font-size="10.5">Slot 3</text>
          <rect x="86" y="104" width="190" height="22" rx="4" fill="#fbbf24"/><text x="181" y="119" text-anchor="middle" fill="#020617" font-size="10" font-weight="700">Req C</text>
          ${mode === 'continuous'
            ? `<rect x="282" y="104" width="160" height="22" rx="4" fill="#2dd4bf"/><text x="362" y="119" text-anchor="middle" fill="#020617" font-size="10" font-weight="700">Req E (immediate)</text>`
            : `<rect x="282" y="104" width="160" height="22" rx="4" fill="#1e293b" stroke="#f87171" stroke-dasharray="4 3"/><text x="362" y="119" text-anchor="middle" fill="#f87171" font-size="10">Idle padding</text>`}
        </svg>
        ${kpiHtml([
          { lbl: 'GPU Utilization', val: `${util}%`, color: util > 80 ? '#4ade80' : '#f87171' },
          { lbl: 'Throughput', val: mode === 'continuous' ? '2.4× higher' : '1.0× baseline', color: '#38bdf8' }
        ])}`;
      el.querySelectorAll('[data-km]').forEach(b => b.onclick = () => { mode = b.dataset.km; drawKitchen(); });
    };
    drawKitchen();
  }

  window.LensaEngines = { getSteps, mountGame };
})();
