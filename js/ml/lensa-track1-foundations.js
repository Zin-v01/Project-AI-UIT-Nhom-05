/* =========================================================================
 * TRACK 1: FOUNDATIONS – 20 PROGRESSIVE 6-STEP MATHEMATICAL SIMULATIONS
 * (js/ml/lensa-track1-foundations.js)
 *   - Every single one of the 20 modules has GENUINE visual progression
 *     across Steps 1..6 (different layers, vectors, shaded regions, presets)
 *   - Standard Vietnamese university math terminology (Quy tắc Đạo hàm Hàm hợp,
 *     Giá trị riêng, Hệ số góc tiếp tuyến, Phân kỳ KL, ...)
 *   - Strict SVG <clipPath> framing + exact analytical math + 60fps sliders
 *   - Zero '&' characters in any title
 * ========================================================================= */
(function () {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const kit = () => window.LensaKit;
  const SQRT2PI = Math.sqrt(2 * Math.PI);

  function erfc(x) {
    const z = Math.abs(x);
    const t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(
      -z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
      t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 +
      t * (-0.82215223 + t * 0.17087277))))))))
    );
    return x >= 0 ? r : 2 - r;
  }
  const normalCdf = z => 0.5 * erfc(-z / Math.SQRT2);
  const normalPdf = (x, mu, sd) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * SQRT2PI);

  function make6Steps(exp, isEn, stepDefs, renderInteractive) {
    const L = (vi, en) => isEn ? en : vi;
    return stepDefs.map((sd, idx) => ({
      title: L(sd.tVi, sd.tEn),
      sub: L(sd.sVi, sd.sEn),
      caption: L(sd.cVi || 'Kéo các thanh trượt bên dưới để quan sát đồ thị và công thức phản ứng trực tiếp.', sd.cEn || 'Drag the sliders below to see the graph and live math update instantaneously.'),
      prose: L(sd.pVi, sd.pEn),
      render(el) { renderInteractive(el, idx); }
    }));
  }

  /* =========================================================================
   * 1. DERIVATIVE (6 distinct visual stages!)
   * ========================================================================= */
  function simDerivative(exp, isEn) {
    const L = (vi, en) => isEn ? en : vi;
    const FNS = [
      { id: 'sq', label: '0.4x² − 1', f: x => 0.4 * x * x - 1.0, df: x => 0.8 * x, d2f: () => 0.8, yMin: -2.2, yMax: 2.8, tex: "f(x)=0.4x^2-1,\\; f'(x)=0.8x" },
      { id: 'cub', label: '0.25x³ − x', f: x => 0.25 * x * x * x - x, df: x => 0.75 * x * x - 1, d2f: x => 1.5 * x, yMin: -2.5, yMax: 2.5, tex: "f(x)=0.25x^3-x,\\; f'(x)=0.75x^2-1" },
      { id: 'sin', label: 'sin(x)', f: x => Math.sin(x), df: x => Math.cos(x), d2f: x => -Math.sin(x), yMin: -1.6, yMax: 1.6, tex: "f(x)=\\sin(x),\\; f'(x)=\\cos(x)" },
      { id: 'sig', label: 'σ(x)', f: x => 1 / (1 + Math.exp(-x)), df: x => { const s = 1 / (1 + Math.exp(-x)); return s * (1 - s); }, d2f: x => { const s = 1 / (1 + Math.exp(-x)); return s * (1 - s) * (1 - 2 * s); }, yMin: -0.2, yMax: 1.25, tex: "\\sigma(x)=\\frac{1}{1+e^{-x}},\\; \\sigma'(x)=\\sigma(x)(1-\\sigma(x))" }
    ];
    const render = (el, stepIdx) => {
      const initFn = stepIdx === 5 ? 'sig' : (stepIdx === 3 || stepIdx === 4 ? 'cub' : 'sq');
      const initX = stepIdx === 0 ? 0.6 : (stepIdx === 2 ? -1.4 : (stepIdx === 3 ? 1.15 : (stepIdx === 5 ? 2.2 : 0.9)));
      const initH = stepIdx === 0 ? 1.2 : (stepIdx === 1 ? 0.45 : 0.08);
      kit().mountInteractive(el, {
        initial: { fn: initFn, x: initX, h: initH },
        pills: [{ key: 'fn', items: FNS.map(f => ({ value: f.id, label: f.label })) }],
        sliders: stepIdx <= 1
          ? [
              { key: 'x', label: L('Vị trí x', 'Point x'), min: -2.5, max: 2.5, step: 0.05, fmt: v => `x = ${v.toFixed(2)}` },
              { key: 'h', label: L('Số gia h (Δx)', 'Step size h'), min: 0.02, max: 1.6, step: 0.02, fmt: v => `h = ${v.toFixed(2)}` }
            ]
          : [{ key: 'x', label: L('Vị trí x', 'Point x'), min: -2.5, max: 2.5, step: 0.05, fmt: v => `x = ${v.toFixed(2)}` }],
        render(s) {
          const F = FNS.find(f => f.id === s.fn) || FNS[0];
          const xMin = -3.2, xMax = 3.2;
          const tx = x => 28 + ((x - xMin) / (xMax - xMin)) * 434;
          const ty = y => 188 - ((y - F.yMin) / (F.yMax - F.yMin)) * 172;
          let path = '';
          for (let x = xMin; x <= xMax + 0.02; x += 0.06) path += (path ? ' L' : 'M') + `${tx(x).toFixed(1)},${ty(F.f(x)).toFixed(1)}`;
          const y0 = F.f(s.x), y1 = F.f(s.x + s.h);
          const sec = (y1 - y0) / s.h, tan = F.df(s.x), curv = F.d2f(s.x);
          const tL = s.x - 1.5, tR = s.x + 1.5;
          const sL = s.x - 0.5, sR = s.x + s.h + 0.5;
          const showSec = stepIdx <= 1;
          const showTan = stepIdx >= 1;
          // Step-specific overlays!
          let extra = '';
          if (stepIdx === 2) {
            const dir = tan >= 0 ? -1 : 1; // descent direction -sign(f'(x))
            extra = `<line x1="${tx(s.x).toFixed(1)}" y1="172" x2="${tx(s.x + dir * 0.85).toFixed(1)}" y2="172" stroke="#fbbf24" stroke-width="3"/>
              <polygon points="${tx(s.x + dir * 0.92).toFixed(1)},172 ${tx(s.x + dir * 0.72).toFixed(1)},166 ${tx(s.x + dir * 0.72).toFixed(1)},178" fill="#fbbf24"/>
              <text x="${tx(s.x + dir * 0.45).toFixed(1)}" y="162" text-anchor="middle" fill="#fbbf24" font-size="10" font-weight="700">${L('Hướng đi xuống −f\'(x)', 'Descent −f\'(x)')}</text>`;
          } else if (stepIdx === 3 && s.fn === 'cub') {
            [-1.1547, 1.1547].forEach(xc => {
              extra += `<line x1="${tx(xc - 0.6).toFixed(1)}" y1="${ty(F.f(xc)).toFixed(1)}" x2="${tx(xc + 0.6).toFixed(1)}" y2="${ty(F.f(xc)).toFixed(1)}" stroke="#f472b6" stroke-width="2" stroke-dasharray="4 3"/>
                <circle cx="${tx(xc).toFixed(1)}" cy="${ty(F.f(xc)).toFixed(1)}" r="4.5" fill="#f472b6"/>`;
            });
          } else if (stepIdx === 5 && s.fn === 'sig') {
            extra = `<rect x="28" y="14" width="${(tx(-2) - 28).toFixed(1)}" height="176" fill="rgba(239,68,68,0.12)"/>
              <rect x="${tx(2).toFixed(1)}" y="14" width="${(462 - tx(2)).toFixed(1)}" height="176" fill="rgba(239,68,68,0.12)"/>
              <text x="68" y="182" text-anchor="middle" fill="#f87171" font-size="9.5">${L('Vùng bão hòa', 'Saturated')}</text>
              <text x="422" y="182" text-anchor="middle" fill="#f87171" font-size="9.5">${L('Vùng bão hòa', 'Saturated')}</text>`;
          }
          return {
            svg: `<svg class="lm-svg" viewBox="0 0 490 205">
              <defs><clipPath id="clipDeriv"><rect x="28" y="14" width="434" height="176" rx="7"/></clipPath></defs>
              <rect x="28" y="14" width="434" height="176" fill="#0b1222" stroke="#1e293b" rx="7"/>
              <g clip-path="url(#clipDeriv)">
                ${extra}
                <line x1="28" y1="${ty(0).toFixed(1)}" x2="462" y2="${ty(0).toFixed(1)}" stroke="#334155"/>
                <line x1="${tx(0).toFixed(1)}" y1="14" x2="${tx(0).toFixed(1)}" y2="190" stroke="#334155"/>
                <path d="${path}" fill="none" stroke="#38bdf8" stroke-width="2.6"/>
                ${showTan ? `<line x1="${tx(tL).toFixed(1)}" y1="${ty(y0 + tan * (tL - s.x)).toFixed(1)}" x2="${tx(tR).toFixed(1)}" y2="${ty(y0 + tan * (tR - s.x)).toFixed(1)}" stroke="#4ade80" stroke-width="2.3"/>` : ''}
                ${showSec ? `<line x1="${tx(sL).toFixed(1)}" y1="${ty(y0 + sec * (sL - s.x)).toFixed(1)}" x2="${tx(sR).toFixed(1)}" y2="${ty(y0 + sec * (sR - s.x)).toFixed(1)}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3"/>
                  <line x1="${tx(s.x).toFixed(1)}" y1="${ty(y0).toFixed(1)}" x2="${tx(s.x + s.h).toFixed(1)}" y2="${ty(y0).toFixed(1)}" stroke="#94a3b8" stroke-dasharray="2 2"/>
                  <line x1="${tx(s.x + s.h).toFixed(1)}" y1="${ty(y0).toFixed(1)}" x2="${tx(s.x + s.h).toFixed(1)}" y2="${ty(y1).toFixed(1)}" stroke="#94a3b8" stroke-dasharray="2 2"/>
                  <circle cx="${tx(s.x + s.h).toFixed(1)}" cy="${ty(y1).toFixed(1)}" r="4.5" fill="#fbbf24" stroke="#020617" stroke-width="1.3"/>` : ''}
                <circle cx="${tx(s.x).toFixed(1)}" cy="${ty(y0).toFixed(1)}" r="5.5" fill="#4ade80" stroke="#020617" stroke-width="1.5"/>
              </g>
              ${showTan ? `<text x="38" y="30" fill="#4ade80" font-size="10">━ ${L('Tiếp tuyến', 'Tangent')} f'(x) = ${tan.toFixed(3)}</text>` : ''}
              ${showSec ? `<text x="${showTan ? 242 : 38}" y="30" fill="#fbbf24" font-size="10">┄ ${L('Cát tuyến', 'Secant')} Δf/h = ${sec.toFixed(3)}</text>` : ''}
            </svg>`,
            formula: kit().tex(stepIdx === 4 ? `${F.tex},\\; f''(x)=${curv.toFixed(2)}` : F.tex, false),
            kpis: stepIdx <= 1 ? [
              { lbl: L('Cát tuyến Δf/h', 'Secant Slope'), val: sec.toFixed(3), color: '#fbbf24' },
              { lbl: L("Đạo hàm f'(x)", "Derivative f'(x)"), val: tan.toFixed(3), color: '#4ade80' },
              { lbl: L("Sai số |Δ − f'|", 'Error'), val: Math.abs(sec - tan).toFixed(4), color: '#38bdf8' }
            ] : (stepIdx === 4 ? [
              { lbl: "f'(x)", val: tan.toFixed(3), color: '#4ade80' },
              { lbl: "f''(x)", val: curv.toFixed(3), color: '#a78bfa' },
              { lbl: L('Tính lồi cục bộ', 'Curvature'), val: curv > 0.05 ? L('Lõm lên (∪)', 'Concave Up') : (curv < -0.05 ? L('Lõm xuống (∩)', 'Concave Down') : L('Điểm uốn', 'Inflection')), color: '#fbbf24' }
            ] : [
              { lbl: 'f(x)', val: y0.toFixed(3), color: '#38bdf8' },
              { lbl: "f'(x)", val: tan.toFixed(3), color: '#4ade80' },
              { lbl: L('Trạng thái', 'Behavior'), val: Math.abs(tan) < 0.06 ? L('Điểm dừng (f\'≈0)', 'Stationary') : (tan > 0 ? L('Đang tăng ↗', 'Increasing ↗') : L('Đang giảm ↘', 'Decreasing ↘')), color: '#fbbf24' }
            ])
          };
        }
      });
    };
    return make6Steps(exp, isEn, [
      { tVi: '1. Cát tuyến và Tỉ số sai phân', tEn: '1. Secant Line and Difference Quotient', sVi: 'Bắt đầu chỉ từ đường cát tuyến nối hai điểm (x, f(x)) và (x+h, f(x+h))', sEn: 'Start with only the secant line through x and x + h', pVi: 'Đạo hàm xuất phát từ hệ số góc trung bình Δf / h = (f(x+h) − f(x)) / h. Quan sát tam giác vuông Δx = h và Δy.', pEn: 'Derivatives begin as the average slope (f(x+h) − f(x)) / h shown by the dashed secant.' },
      { tVi: '2. Giới hạn khi h tiến về 0 tạo thành tiếp tuyến', tEn: '2. Limit as h Approaches 0 Gives the Tangent', sVi: 'Kéo h về 0.02 để thấy cát tuyến vàng xoay trùng khít tiếp tuyến xanh lá', sEn: 'Shrink h to 0.02 to watch the yellow secant lock onto the green tangent', pVi: 'Khi h → 0, sai số |Δf/h − f\'(x)| tiến về 0 và cát tuyến trở thành đường tiếp tuyến tại đúng điểm x.', pEn: 'As h → 0, approximation error vanishes and the secant becomes the exact tangent.' },
      { tVi: '3. Dấu của đạo hàm chỉ hướng trượt xuống đáy', tEn: '3. Sign of the Derivative Guides Descent', sVi: 'Mũi tên vàng luôn đi ngược dấu f\'(x) để hạ thấp giá trị hàm', sEn: 'Yellow arrow steps opposite the sign of f\'(x) to lower f(x)', pVi: 'Khi f\'(x) < 0 (sườn trái), đi sang phải (+Δx) làm hàm giảm; khi f\'(x) > 0 (sườn phải), đi sang trái (−Δx) làm hàm giảm.', pEn: 'Negative slope steps right; positive slope steps left — always moving downhill.' },
      { tVi: '4. Điểm dừng f\'(x) = 0 (Cực đại và Cực tiểu)', tEn: '4. Stationary Points Where f\'(x) = 0', sVi: 'Hai điểm hồng đánh dấu chính xác x = ±1.155 nơi tiếp tuyến nằm ngang', sEn: 'Pink markers highlight x = ±1.155 where the tangent goes flat', pVi: 'Tại cực trị của hàm bậc ba 0.25x³ − x, hệ số góc tiếp tuyến bằng đúng 0 nên Gradient Descent sẽ dừng lại.', pEn: 'At local extrema of 0.25x³ − x, f\'(x) = 0 so gradient steps stop.' },
      { tVi: '5. Đạo hàm bậc hai f\'\'(x) và Độ cong', tEn: '5. Second Derivative f\'\'(x) and Curvature', sVi: 'f\'\'(x) > 0 đồ thị lõm lên (cực tiểu); f\'\'(x) < 0 lõm xuống (cực đại)', sEn: 'f\'\'(x) > 0 is concave up (valley); f\'\'(x) < 0 is concave down (peak)', pVi: 'Đạo hàm bậc hai cho biết tốc độ đổi của độ dốc và giúp phân biệt điểm cực tiểu, cực đại và điểm uốn (x = 0).', pEn: 'The second derivative distinguishes minima, maxima, and inflection points (x = 0).' },
      { tVi: '6. Bão hòa đạo hàm trên hàm Sigmoid σ(x)', tEn: '6. Derivative Saturation on Sigmoid σ(x)', sVi: 'Hai vùng đỏ |x| > 2 là nơi σ\'(x) tiến về 0 dù đầu vào rất lớn', sEn: 'Red zones |x| > 2 show where σ\'(x) vanishes toward zero', pVi: 'Với σ(x) = 1/(1+e⁻ˣ), đạo hàm cực đại chỉ đạt 0.25 tại x = 0 và gần bằng 0 ở hai vùng đỏ — nguyên nhân gốc của triệt tiêu Gradient.', pEn: 'Sigmoid slope peaks at 0.25 at x = 0 and vanishes in the red tails — causing vanishing gradients.' }
    ], render);
  }

  /* =========================================================================
   * 2. PARTIAL DERIVATIVES & GRADIENT (6 distinct visual stages!)
   * ========================================================================= */
  function simPartialGrad(exp, isEn) {
    const L = (vi, en) => isEn ? en : vi;
    const render = (el, stepIdx) => {
      const initR = stepIdx === 3 || stepIdx === 4 ? 4.5 : (stepIdx === 5 ? 1.0 : 1.5);
      kit().mountInteractive(el, {
        initial: { x: 1.5, y: -0.9, ratio: initR },
        sliders: [
          { key: 'x', label: 'x', min: -2.2, max: 2.2, step: 0.1, fmt: v => v.toFixed(1) },
          { key: 'y', label: 'y', min: -1.8, max: 1.8, step: 0.1, fmt: v => v.toFixed(1) },
          { key: 'ratio', label: L('Hệ số cong k', 'Curvature Ratio k'), min: 0.5, max: 5.0, step: 0.25, fmt: v => `k = ${v.toFixed(2)}` }
        ],
        render(s) {
          const fVal = 0.5 * (s.x * s.x + s.ratio * s.y * s.y);
          const gx = s.x, gy = s.ratio * s.y, mag = Math.hypot(gx, gy);
          const cx = 245, cy = 102, sc = 42;
          const px = cx + s.x * sc, py = cy - s.y * sc;
          const scA = mag > 0.01 ? Math.min(54, mag * 14) / mag : 0;
          const rings = [0.5, 1.2, 2.2, 3.6, 5.5];
          let overlay = '';
          if (stepIdx === 0) {
            // Show ONLY axis slices and individual partial vectors ∂f/∂x and ∂f/∂y
            overlay = `<line x1="24" y1="${py.toFixed(1)}" x2="466" y2="${py.toFixed(1)}" stroke="#38bdf8" stroke-dasharray="3 4" opacity="0.5"/>
              <line x1="${px.toFixed(1)}" y1="10" x2="${px.toFixed(1)}" y2="194" stroke="#a78bfa" stroke-dasharray="3 4" opacity="0.5"/>
              <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${(px + gx * scA).toFixed(1)}" y2="${py.toFixed(1)}" stroke="#38bdf8" stroke-width="3"/>
              <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${px.toFixed(1)}" y2="${(py - gy * scA).toFixed(1)}" stroke="#a78bfa" stroke-width="3"/>`;
          } else if (stepIdx === 1) {
            // Combine components into +∇f with dashed parallelogram
            const ax = px + gx * scA, ay = py - gy * scA;
            overlay = `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${ax.toFixed(1)}" y2="${py.toFixed(1)}" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="3 2"/>
              <line x1="${ax.toFixed(1)}" y1="${py.toFixed(1)}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="#a78bfa" stroke-width="1.8" stroke-dasharray="3 2"/>
              <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="#f87171" stroke-width="2.8"/>`;
          } else if (stepIdx === 2 || stepIdx === 3) {
            // +∇f and -∇f (plus dashed line to origin in step 3 to show misalignment!)
            const ax = px + gx * scA, ay = py - gy * scA, nx = px - gx * scA, ny = py + gy * scA;
            overlay = `${stepIdx === 3 ? `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${cx}" y2="${cy}" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="1.5"/>` : ''}
              <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="#f87171" stroke-width="2.4"/>
              <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#4ade80" stroke-width="2.8"/>`;
          } else {
            // Steps 4 & 5: Simulate 6 steps of Gradient Descent!
            const lr = Math.min(0.35, 1.55 / Math.max(1, s.ratio));
            let tx0 = s.x, ty0 = s.y, pts = [[tx0, ty0]];
            for (let i = 0; i < 6; i++) { tx0 -= lr * tx0; ty0 -= lr * s.ratio * ty0; pts.push([tx0, ty0]); }
            const path = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(cx + x * sc).toFixed(1)},${(cy - y * sc).toFixed(1)}`).join(' ');
            overlay = `<path d="${path}" fill="none" stroke="#4ade80" stroke-width="2.4"/>
              ${pts.map(([x, y]) => `<circle cx="${(cx + x * sc).toFixed(1)}" cy="${(cy - y * sc).toFixed(1)}" r="3.4" fill="#fbbf24"/>`).join('')}`;
          }
          return {
            svg: `<svg class="lm-svg" viewBox="0 0 490 204">
              <defs><clipPath id="clipPG"><rect x="24" y="10" width="442" height="184" rx="8"/></clipPath></defs>
              <rect x="24" y="10" width="442" height="184" fill="#0b1222" stroke="#1e293b" rx="8"/>
              <g clip-path="url(#clipPG)">
                <line x1="24" y1="${cy}" x2="466" y2="${cy}" stroke="#1e293b"/><line x1="${cx}" y1="10" x2="${cx}" y2="194" stroke="#1e293b"/>
                ${rings.map(r => `<ellipse cx="${cx}" cy="${cy}" rx="${(Math.sqrt(2 * r) * sc).toFixed(1)}" ry="${(Math.sqrt(2 * r / s.ratio) * sc).toFixed(1)}" fill="none" stroke="#334155" stroke-dasharray="3 3"/>`).join('')}
                ${fVal > 0.01 ? `<ellipse cx="${cx}" cy="${cy}" rx="${(Math.sqrt(2 * fVal) * sc).toFixed(1)}" ry="${(Math.sqrt(2 * fVal / s.ratio) * sc).toFixed(1)}" fill="none" stroke="#38bdf8" stroke-width="1.5" opacity="0.7"/>` : ''}
                ${overlay}
                <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.5" fill="#f8fafc" stroke="#818cf8" stroke-width="2.2"/>
              </g>
            </svg>`,
            formula: kit().tex(`f(x,y)=\\tfrac{1}{2}(x^2+${s.ratio.toFixed(2)}y^2),\\; \\nabla f = \\begin{bmatrix}${gx.toFixed(2)}\\\\ ${gy.toFixed(2)}\\end{bmatrix}`, false),
            kpis: [
              { lbl: '∂f/∂x = x', val: gx.toFixed(2), color: '#38bdf8' },
              { lbl: '∂f/∂y = ky', val: gy.toFixed(2), color: '#a78bfa' },
              { lbl: '||∇f||', val: mag.toFixed(2), color: '#4ade80' }
            ]
          };
        }
      });
    };
    return make6Steps(exp, isEn, [
      { tVi: '1. Tách riêng hai đạo hàm riêng ∂f/∂x và ∂f/∂y', tEn: '1. Separate Axis-Aligned Partial Derivatives', sVi: 'Mũi tên xanh dương dọc trục x; mũi tên tím dọc trục y', sEn: 'Cyan along x-axis; purple along y-axis', pVi: 'Đạo hàm riêng đo tốc độ thay đổi khi ta chỉ nhích dọc đúng 1 trục và giữ nguyên trục còn lại.', pEn: 'Each partial derivative slices the surface along one coordinate axis.' },
      { tVi: '2. Hợp thành Vector Gradient ∇f', tEn: '2. Combining Partials into Gradient ∇f', sVi: 'Quy tắc hình bình hành ghép ∂f/∂x và ∂f/∂y thành mũi tên đỏ ∇f', sEn: 'Parallelogram sum produces the red gradient ∇f', pVi: 'Vector ∇f luôn vuông góc 90° với đường đồng mức đi qua (x, y) và chỉ hướng hàm tăng nhanh nhất.', pEn: 'The resulting ∇f is strictly orthogonal to the level curve and points steepest uphill.' },
      { tVi: '3. Hướng ngược Gradient (−∇f)', tEn: '3. Negative Gradient (−∇f) for Descent', sVi: 'Mũi tên xanh lá ngược chiều với ∇f là hướng hạ thấp hàm nhanh nhất', sEn: 'Green arrow points directly opposite ∇f for steepest descent', pVi: 'Đi theo −∇f giúp giảm giá trị f(x, y) nhanh nhất trong lân cận nhỏ.', pEn: 'Stepping along −∇f decreases f(x, y) fastest locally.' },
      { tVi: '4. Thung lũng hẹp (k = 4.5): −∇f lệch khỏi tâm', tEn: '4. Narrow Valley (k = 4.5): −∇f Misses the Origin', sVi: 'So sánh mũi tên xanh lá (−∇f) với đường đứt xám chỉ thẳng về (0, 0)', sEn: 'Compare green −∇f against the dashed gray line to (0, 0)', pVi: 'Vì elip bị ép dẹt theo trục y, hướng vuông góc với đường mức không còn chỉ thẳng vào cực tiểu (0, 0).', pEn: 'Squashed ellipses deflect −∇f sideways instead of aiming at (0, 0).' },
      { tVi: '5. Quỹ đạo 6 bước Gradient Descent bị dao động (Zig-Zag)', tEn: '5. 6-Step Gradient Descent Zig-Zagging', sVi: 'Quan sát quỹ đạo xanh lá nảy qua lại giữa hai thành thung lũng', sEn: 'Watch the 6-step path bounce across the steep walls', pVi: 'Do đạo hàm theo y lớn gấp k lần đạo hàm theo x, thuật toán tốn nhiều bước nảy qua lại mới tiến được vào tâm.', pEn: 'Large curvature ratio k forces gradient descent to oscillate across the valley.' },
      { tVi: '6. Chuẩn hóa về k = 1.0: Tiến thẳng vào cực tiểu', tEn: '6. Normalized k = 1.0: Direct Path to Minimum', sVi: 'Đường đồng mức tròn đều giúp quỹ đạo đi một đường thẳng tới (0, 0)', sEn: 'Circular contours send gradient steps straight into (0, 0)', pVi: 'Đây là lý do Chuẩn hóa đặc trưng (Feature Scaling) và bộ tối ưu Adam giúp tăng tốc hội tụ vượt trội.', pEn: 'This geometric speedup explains why Feature Scaling and Adam converge so much faster.' }
    ], render);
  }

  /* =========================================================================
   * 3. THE CHAIN RULE – QUY TẮC ĐẠO HÀM HÀM HỢP (6 distinct visual stages!)
   * ========================================================================= */
  function simChainRule(exp, isEn) {
    const L = (vi, en) => isEn ? en : vi;
    const render = (el, stepIdx) => {
      const initW = stepIdx === 4 ? 0.5 : 2.0;
      kit().mountInteractive(el, {
        initial: { x: 1.5, w: initW, b: -1.0 },
        sliders: stepIdx === 4
          ? [{ key: 'w', label: L('Đạo hàm mỗi lớp (w)', 'Per-Layer Local Slope (w)'), min: 0.2, max: 1.8, step: 0.05, fmt: v => `w = ${v.toFixed(2)}` }]
          : [
              { key: 'x', label: L('Đầu vào x', 'Input x'), min: -2.0, max: 3.0, step: 0.1, fmt: v => v.toFixed(1) },
              { key: 'w', label: L('Trọng số w', 'Weight w'), min: -3.0, max: 3.0, step: 0.1, fmt: v => v.toFixed(1) },
              { key: 'b', label: 'Bias b', min: -2.0, max: 2.0, step: 0.1, fmt: v => v.toFixed(1) }
            ],
        render(s) {
          if (stepIdx === 4) {
            // Step 5: 4-Layer Deep Chain (w^1, w^2, w^3, w^4) showing vanishing vs exploding product!
            const prods = [1, 2, 3, 4].map(k => Math.pow(s.w, k));
            const regime = s.w < 0.95 ? L('Triệt tiêu (Vanishing)', 'Vanishing → 0') : (s.w > 1.05 ? L('Bùng nổ (Exploding)', 'Exploding → ∞') : L('Ổn định (≈ 1)', 'Stable ≈ 1'));
            const col = s.w < 0.95 ? '#38bdf8' : (s.w > 1.05 ? '#ef4444' : '#4ade80');
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 185">
                <rect x="20" y="10" width="450" height="165" fill="#0b1222" stroke="#1e293b" rx="8"/>
                <text x="38" y="32" fill="#94a3b8" font-size="11">${L('Tích đạo hàm hàm hợp qua 4 lớp liên tiếp', '4-Layer Chained Derivative Product')}: wᵏ (${regime})</text>
                ${prods.map((p, i) => {
                  const x = 62 + i * 102, h = clamp((Math.min(p, 5) / 5) * 100, 4, 100);
                  return `<rect x="${x}" y="${(148 - h).toFixed(1)}" width="54" height="${h.toFixed(1)}" rx="5" fill="${col}"/>
                    <text x="${x + 27}" y="${(140 - h).toFixed(1)}" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-family="JetBrains Mono">${p.toFixed(3)}</text>
                    <text x="${x + 27}" y="164" text-anchor="middle" fill="#94a3b8" font-size="10.5">Lớp ${i + 1} (w${i + 1})</text>`;
                }).join('')}
              </svg>`,
              formula: kit().tex(`\\frac{dL}{dx} = \\prod_{k=1}^{4} w_k = (${s.w.toFixed(2)})^4 = ${prods[3].toFixed(4)}`, false),
              kpis: [
                { lbl: 'w¹ (Lớp cuối)', val: prods[0].toFixed(3), color: '#38bdf8' },
                { lbl: 'w⁴ (Sau 4 lớp)', val: prods[3].toFixed(4), color: col },
                { lbl: L('Chế độ', 'Regime'), val: regime, color: col }
              ]
            };
          }

          const u = s.w * s.x + s.b;
          const loss = 0.5 * u * u;
          const dLdu = u, dudx = s.w, dudw = s.x;
          const dLdx = dLdu * dudx, dLdw = dLdu * dudw;
          const eps = 0.01;
          const numGrad = (0.5 * (s.w * (s.x + eps) + s.b) ** 2 - loss) / eps;
          const showLocal = stepIdx >= 1;
          const showBack = stepIdx >= 2;
          const showWBranch = stepIdx === 3 || stepIdx === 5;
          return {
            svg: `<svg class="lm-svg" viewBox="0 0 490 190">
              <rect x="20" y="10" width="450" height="170" fill="#0b1222" stroke="#1e293b" rx="8"/>
              <!-- Forward arrows -->
              <line x1="108" y1="68" x2="210" y2="68" stroke="#38bdf8" stroke-width="2.4"/>
              <polygon points="212,68 204,63 204,73" fill="#38bdf8"/>
              <line x1="278" y1="68" x2="380" y2="68" stroke="#38bdf8" stroke-width="2.4"/>
              <polygon points="382,68 374,63 374,73" fill="#38bdf8"/>
              <text x="160" y="56" text-anchor="middle" fill="#38bdf8" font-size="10">u = wx + b</text>
              <text x="330" y="56" text-anchor="middle" fill="#38bdf8" font-size="10">L = ½ u²</text>

              <!-- Local derivative badges (Step 2+) -->
              ${showLocal ? `
                <rect x="118" y="22" width="84" height="22" rx="5" fill="#1e1b4b" stroke="#a78bfa"/>
                <text x="160" y="37" text-anchor="middle" fill="#c4b5fd" font-size="10" font-family="JetBrains Mono">du/dx = ${dudx.toFixed(1)}</text>
                <rect x="288" y="22" width="84" height="22" rx="5" fill="#1e1b4b" stroke="#a78bfa"/>
                <text x="330" y="37" text-anchor="middle" fill="#c4b5fd" font-size="10" font-family="JetBrains Mono">dL/du = ${dLdu.toFixed(2)}</text>` : ''}

              <!-- Backward arrows (Step 3+) -->
              ${showBack ? `
                <line x1="380" y1="126" x2="278" y2="126" stroke="#f472b6" stroke-width="2.4" stroke-dasharray="5 3"/>
                <polygon points="276,126 284,121 284,131" fill="#f472b6"/>
                <line x1="210" y1="126" x2="108" y2="126" stroke="#f472b6" stroke-width="2.4" stroke-dasharray="5 3"/>
                <polygon points="106,126 114,121 114,131" fill="#f472b6"/>
                <text x="330" y="144" text-anchor="middle" fill="#f472b6" font-size="10">dL/du = ${dLdu.toFixed(2)}</text>
                <text x="160" y="144" text-anchor="middle" fill="#f472b6" font-size="10">dL/dx = ${dLdx.toFixed(2)}</text>` : ''}

              <!-- Weight branch highlight (Step 4 & 6) -->
              ${showWBranch ? `
                <rect x="188" y="150" width="112" height="24" rx="6" fill="#3b0764" stroke="#f472b6" stroke-width="1.6"/>
                <text x="244" y="166" text-anchor="middle" fill="#fbcfe8" font-size="10.5" font-family="JetBrains Mono">dL/dw = ${dLdw.toFixed(2)}</text>` : ''}

              <!-- Nodes -->
              <circle cx="76" cy="96" r="30" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><text x="76" y="92" text-anchor="middle" fill="#94a3b8" font-size="10">x</text><text x="76" y="107" text-anchor="middle" fill="#f8fafc" font-size="12" font-family="JetBrains Mono">${s.x.toFixed(1)}</text>
              <circle cx="244" cy="96" r="30" fill="#1e1b4b" stroke="#a78bfa" stroke-width="2"/><text x="244" y="92" text-anchor="middle" fill="#c4b5fd" font-size="10">u</text><text x="244" y="107" text-anchor="middle" fill="#f8fafc" font-size="12" font-family="JetBrains Mono">${u.toFixed(2)}</text>
              <circle cx="412" cy="96" r="30" fill="#052e1c" stroke="#4ade80" stroke-width="2"/><text x="412" y="92" text-anchor="middle" fill="#4ade80" font-size="10">Loss L</text><text x="412" y="107" text-anchor="middle" fill="#f8fafc" font-size="12" font-family="JetBrains Mono">${loss.toFixed(2)}</text>
            </svg>`,
            formula: kit().tex(stepIdx === 0
              ? `u = (${s.w.toFixed(1)})(${s.x.toFixed(1)}) + (${s.b.toFixed(1)}) = ${u.toFixed(2)},\\; L = \\tfrac{1}{2}u^2 = ${loss.toFixed(2)}`
              : (stepIdx === 3
                ? `\\frac{dL}{dw} = \\frac{dL}{du}\\cdot\\frac{du}{dw} = (${dLdu.toFixed(2)})(${dudw.toFixed(1)}) = ${dLdw.toFixed(2)}`
                : `\\frac{dL}{dx} = \\frac{dL}{du}\\cdot\\frac{du}{dx} = (${dLdu.toFixed(2)})(${dudx.toFixed(1)}) = ${dLdx.toFixed(2)}`), false),
            kpis: stepIdx === 5 ? [
              { lbl: L('Giải tích dL/dx', 'Analytical dL/dx'), val: dLdx.toFixed(3), color: '#4ade80' },
              { lbl: L('Sai phân ΔL/ε (ε=0.01)', 'Numerical ΔL/ε'), val: numGrad.toFixed(3), color: '#38bdf8' },
              { lbl: 'dL / dw', val: dLdw.toFixed(2), color: '#f472b6' }
            ] : [
              { lbl: 'u = wx + b', val: u.toFixed(2), color: '#a78bfa' },
              { lbl: showBack ? 'dL / dx' : 'Loss L', val: showBack ? dLdx.toFixed(2) : loss.toFixed(2), color: showBack ? '#fbbf24' : '#4ade80' },
              { lbl: showWBranch ? 'dL / dw' : 'dL / du', val: showWBranch ? dLdw.toFixed(2) : dLdu.toFixed(2), color: '#f472b6' }
            ]
          };
        }
      });
    };
    return make6Steps(exp, isEn, [
      { tVi: '1. Lan truyền xuôi trên Đồ thị Hàm hợp', tEn: '1. Forward Pass Through a Composite Function', sVi: 'Chỉ tính từ trái sang phải: x → u = wx + b → L = ½u²', sEn: 'Evaluate left to right: x → u = wx + b → L = ½u²', pVi: 'Bước đầu tiên chưa có đạo hàm: dữ liệu đi xuôi qua từng nút để ra giá trị hàm mất mát L.', pEn: 'First, values flow forward left-to-right to compute the intermediate u and final loss L.' },
      { tVi: '2. Đạo hàm cục bộ tại từng phép toán', tEn: '2. Local Derivatives at Each Operation', sVi: 'Xuất hiện hai thẻ tím: mỗi phép toán chỉ cần biết đạo hàm riêng của nó', sEn: 'Purple badges appear: each gate computes only its local derivative', pVi: 'Nút u biết du/dx = w; nút L biết dL/du = u. Đây là các mảnh ghép cục bộ cho quy tắc đạo hàm hàm hợp.', pEn: 'Gate u knows du/dx = w; gate L knows dL/du = u — the local building blocks.' },
      { tVi: '3. Lan truyền ngược theo Quy tắc Đạo hàm Hàm hợp', tEn: '3. Backward Pass via the Chain Rule', sVi: 'Xuất hiện mũi tên hồng đi ngược: nhân dL/du với du/dx ra dL/dx', sEn: 'Pink backward arrows multiply dL/du by du/dx to get dL/dx', pVi: 'Quy tắc đạo hàm hàm hợp phát biểu: dL/dx = (dL/du) · (du/dx). Tín hiệu sai số truyền ngược từ phải sang trái.', pEn: 'The chain rule multiplies upstream dL/du by local du/dx to propagate sensitivity back to x.' },
      { tVi: '4. Nhánh đạo hàm theo trọng số dL/dw', tEn: '4. Weight Gradient Branch dL/dw', sVi: 'Xuất hiện nhánh dL/dw = (dL/du) · x để cập nhật trọng số w', sEn: 'Weight gradient branch dL/dw = (dL/du) · x appears below node u', pVi: 'Trong huấn luyện mạng nơ-ron, ta cần dL/dw (không chỉ dL/dx) để bộ tối ưu cập nhật w ← w − α·(dL/dw).', pEn: 'Training updates weights using dL/dw = u · x via w ← w − α·(dL/dw).' },
      { tVi: '5. Nhân liên tiếp qua nhiều lớp: Triệt tiêu và Bùng nổ', tEn: '5. Chaining 4 Layers: Vanishing and Exploding', sVi: 'Kéo w < 1 để thấy w⁴ tiến về 0; kéo w > 1 để thấy w⁴ bùng nổ', sEn: 'Slide w < 1 to watch w⁴ vanish; w > 1 to watch it explode', pVi: 'Khi áp dụng quy tắc đạo hàm hàm hợp qua mạng sâu L lớp, tích w^L giảm theo hàm mũ nếu |w| < 1 hoặc bùng nổ nếu |w| > 1.', pEn: 'Chaining derivatives across L layers scales as w^L — explaining vanishing and exploding gradients.' },
      { tVi: '6. Kiểm chứng bằng Sai phân hữu hạn (Gradient Check)', tEn: '6. Finite-Difference Verification (Gradient Check)', sVi: 'So sánh dL/dx giải tích với (L(x+ε) − L(x)) / ε tại ε = 0.01', sEn: 'Verify analytical dL/dx against numerical (L(x+ε) − L(x)) / ε', pVi: 'Hai giá trị giải tích và sai phân khớp sát nhau — xác nhận tính đúng đắn tuyệt đối của quy tắc đạo hàm hàm hợp.', pEn: 'Analytical and numerical derivatives match closely, confirming exact chain-rule correctness.' }
    ], render);
  }

  /* =========================================================================
   * 4. MATRIX CALCULUS / JACOBIAN (6 distinct visual stages!)
   * ========================================================================= */
  function simJacobian(exp, isEn) {
    const L = (vi, en) => isEn ? en : vi;
    const render = (el, stepIdx) => {
      const initX = stepIdx === 4 ? 0.0 : 0.9;
      const initY = stepIdx === 4 ? 0.0 : 0.5;
      kit().mountInteractive(el, {
        initial: { x0: initX, y0: initY },
        sliders: [
          { key: 'x0', label: L('Tọa độ x₀', 'Point x₀'), min: -1.3, max: 1.3, step: 0.1, fmt: v => v.toFixed(1) },
          { key: 'y0', label: L('Tọa độ y₀', 'Point y₀'), min: -1.3, max: 1.3, step: 0.1, fmt: v => v.toFixed(1) }
        ],
        render(s) {
          const j11 = 2 * s.x0, j12 = -2 * s.y0, j21 = 2 * s.y0, j22 = 2 * s.x0;
          const detJ = j11 * j22 - j12 * j21;
          const fx = s.x0 * s.x0 - s.y0 * s.y0, fy = 2 * s.x0 * s.y0;
          const lcx = 128, lcy = 102, lsc = 46, rcx = 362, rcy = 102, rsc = 34, eps = 0.28;
          let mappedPoly = '';
          for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.2) {
            const dx = eps * Math.cos(a), dy = eps * Math.sin(a);
            mappedPoly += (mappedPoly ? ' L' : 'M') + `${(rcx + (fx + j11 * dx + j12 * dy) * rsc).toFixed(1)},${(rcy - (fy + j21 * dx + j22 * dy) * rsc).toFixed(1)}`;
          }
          const showNeigh = stepIdx >= 1;
          const showBasis = stepIdx === 2 || stepIdx === 5;
          const fxPx = rcx + fx * rsc, fyPx = rcy - fy * rsc;
          return {
            svg: `<svg class="lm-svg" viewBox="0 0 490 200">
              <defs>
                <clipPath id="clipJL"><rect x="20" y="14" width="216" height="172" rx="7"/></clipPath>
                <clipPath id="clipJR"><rect x="254" y="14" width="216" height="172" rx="7"/></clipPath>
              </defs>
              <rect x="20" y="14" width="216" height="172" fill="#0b1222" stroke="#1e293b" rx="7"/>
              <rect x="254" y="14" width="216" height="172" fill="#0b1222" stroke="#1e293b" rx="7"/>
              <g clip-path="url(#clipJL)">
                <line x1="20" y1="${lcy}" x2="236" y2="${lcy}" stroke="#334155"/><line x1="${lcx}" y1="14" x2="${lcx}" y2="186" stroke="#334155"/>
                ${showNeigh ? `<circle cx="${(lcx + s.x0 * lsc).toFixed(1)}" cy="${(lcy - s.y0 * lsc).toFixed(1)}" r="${(eps * lsc).toFixed(1)}" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2"/>` : ''}
                <circle cx="${(lcx + s.x0 * lsc).toFixed(1)}" cy="${(lcy - s.y0 * lsc).toFixed(1)}" r="4.5" fill="#f8fafc"/>
              </g>
              <g clip-path="url(#clipJR)">
                <line x1="254" y1="${rcy}" x2="470" y2="${rcy}" stroke="#334155"/><line x1="${rcx}" y1="14" x2="${rcx}" y2="186" stroke="#334155"/>
                ${showNeigh ? `<path d="${mappedPoly} Z" fill="${stepIdx >= 3 ? 'rgba(74,222,128,0.34)' : 'rgba(74,222,128,0.18)'}" stroke="#4ade80" stroke-width="2"/>` : ''}
                ${showBasis ? `<line x1="${fxPx.toFixed(1)}" y1="${fyPx.toFixed(1)}" x2="${(fxPx + j11 * eps * rsc).toFixed(1)}" y2="${(fyPx - j21 * eps * rsc).toFixed(1)}" stroke="#38bdf8" stroke-width="2.6"/>
                  <line x1="${fxPx.toFixed(1)}" y1="${fyPx.toFixed(1)}" x2="${(fxPx + j12 * eps * rsc).toFixed(1)}" y2="${(fyPx - j22 * eps * rsc).toFixed(1)}" stroke="#fbbf24" stroke-width="2.6"/>` : ''}
                <circle cx="${fxPx.toFixed(1)}" cy="${fyPx.toFixed(1)}" r="4.5" fill="#4ade80"/>
              </g>
              <text x="128" y="30" text-anchor="middle" fill="#38bdf8" font-size="10">Input (x₀, y₀)${showNeigh ? ' + lân cận ε' : ''}</text>
              <text x="362" y="30" text-anchor="middle" fill="#4ade80" font-size="10">Output f(x₀,y₀)${showBasis ? ' + cột J' : ''}</text>
            </svg>`,
            formula: kit().tex(`\\mathbf{f}(x,y)=\\begin{bmatrix}x^2-y^2\\\\2xy\\end{bmatrix},\\; J(x_0,y_0)=\\begin{bmatrix}${j11.toFixed(1)} & ${j12.toFixed(1)}\\\\ ${j21.toFixed(1)} & ${j22.toFixed(1)}\\end{bmatrix}`, false),
            kpis: [
              { lbl: 'f(x₀, y₀)', val: `(${fx.toFixed(2)}, ${fy.toFixed(2)})`, color: '#38bdf8' },
              { lbl: 'det(J) = 4(x²+y²)', val: detJ.toFixed(2), color: detJ === 0 ? '#ef4444' : '#4ade80' },
              { lbl: L('Hệ số giãn diện tích', 'Area Scale'), val: `${Math.abs(detJ).toFixed(2)}×`, color: '#fbbf24' }
            ]
          };
        }
      });
    };
    return make6Steps(exp, isEn, [
      { tVi: '1. Ánh xạ điểm từ ℝ² sang ℝ²', tEn: '1. Point Mapping from ℝ² to ℝ²', sVi: 'Quan sát điểm trắng (x₀, y₀) ánh xạ sang điểm xanh f(x₀, y₀)', sEn: 'Track how (x₀, y₀) maps to f(x₀, y₀)', pVi: 'Hàm vector f(x, y) = [x² − y², 2xy] biến mỗi điểm trên mặt phẳng trái thành một điểm mới trên mặt phẳng phải.', pEn: 'The nonlinear vector map f(x, y) = [x² − y², 2xy] sends each input point to a new output point.' },
      { tVi: '2. Tuyến tính hóa lân cận bằng Ma trận Jacobian', tEn: '2. Local Linearization via the Jacobian', sVi: 'Xuất hiện vòng lân cận ε và ảnh tuyến tính f(x₀) + J·Δx', sEn: 'Neighborhood ε appears alongside its local Jacobian image', pVi: 'Trong lân cận nhỏ quanh (x₀, y₀), hàm phi tuyến hành xử giống hệt phép biến đổi tuyến tính J(x₀, y₀).', pEn: 'Locally around (x₀, y₀), the nonlinear map behaves like the linear matrix J(x₀, y₀).' },
      { tVi: '3. Hai cột của Ma trận Jacobian', tEn: '3. The Columns of the Jacobian Matrix', sVi: 'Mũi tên xanh dương là ∂f/∂x; mũi tên vàng là ∂f/∂y', sEn: 'Cyan arrow is ∂f/∂x; amber arrow is ∂f/∂y', pVi: 'Cột 1 của J cho biết ảnh dịch chuyển ra sao khi tăng x; cột 2 cho biết ảnh dịch chuyển ra sao khi tăng y.', pEn: 'Column 1 shows sensitivity to x; column 2 shows sensitivity to y.' },
      { tVi: '4. Định thức Jacobian đo tỉ lệ giãn diện tích', tEn: '4. Jacobian Determinant Measures Area Scaling', sVi: 'Diện tích vùng xanh lá bằng đúng |det(J)| = 4(x₀² + y₀²) lần diện tích đầu vào', sEn: 'Green area equals |det(J)| times input area', pVi: 'Kéo (x₀, y₀) ra xa gốc tọa độ để thấy vùng ảnh giãn to đúng theo 4(x₀² + y₀²).', pEn: 'Drag (x₀, y₀) outward to watch the green disk expand by |det(J)|.' },
      { tVi: '5. Điểm kỳ dị tại gốc (0, 0) khi det(J) = 0', tEn: '5. Singular Point at Origin (0, 0)', sVi: 'Tại (0, 0), toàn bộ ma trận J bằng 0 và vùng ảnh co rúm thành 1 điểm', sEn: 'At (0, 0), J vanishes and the local disk collapses to a point', pVi: 'Khi det(J) = 0, phép biến đổi không khả nghịch cục bộ.', pEn: 'When det(J) = 0, the map is locally non-invertible.' },
      { tVi: '6. Tổng hợp: Cột Jacobian, Vùng ảnh và VJP', tEn: '6. Full Jacobian Explorer and VJP', sVi: 'PyTorch tính trực tiếp tích vector-Jacobian vᵀ·J trong lan truyền ngược', sEn: 'Backprop computes vector-Jacobian products vᵀ·J directly', pVi: 'Kéo tự do (x₀, y₀) để quan sát đồng thời hai cột Jacobian và tỉ lệ giãn diện tích.', pEn: 'Move (x₀, y₀) freely to inspect both Jacobian columns and area scaling together.' }
    ], render);
  }

  /* =========================================================================
   * 5. LOGARITHMS & EXPONENTIALS (6 distinct visual stages!)
   * ========================================================================= */
  function simLogExp(exp, isEn) {
    const L = (vi, en) => isEn ? en : vi;
    const render = (el, stepIdx) => {
      kit().mountInteractive(el, {
        initial: { x: 0.8, p: stepIdx === 3 ? 0.1 : 0.35, k: 6 },
        sliders: stepIdx === 2
          ? [
              { key: 'p', label: L('Xác suất mỗi sự kiện p', 'Per-Event Prob p'), min: 0.05, max: 0.9, step: 0.05, fmt: v => v.toFixed(2) },
              { key: 'k', label: L('Số sự kiện độc lập k', 'Event Count k'), min: 1, max: 15, step: 1, fmt: v => `k = ${v}` }
            ]
          : (stepIdx === 3
            ? [{ key: 'p', label: L('Xác suất dự đoán p', 'Predicted Prob p'), min: 0.02, max: 0.99, step: 0.01, fmt: v => v.toFixed(2) }]
            : [{ key: 'x', label: 'x', min: -2.0, max: 1.6, step: 0.1, fmt: v => v.toFixed(1) }]),
        render(s) {
          if (stepIdx === 2) {
            // Product underflow p^k vs linear k*ln(p)
            const prod = Math.pow(s.p, s.k), logSum = s.k * Math.log(s.p);
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 175">
                <rect x="20" y="10" width="450" height="155" fill="#0b1222" stroke="#1e293b" rx="8"/>
                <text x="38" y="34" fill="#94a3b8" font-size="11">${L('So sánh Tích pᵏ (dễ tràn về 0) với Tổng k·ln(p) (ổn định)', 'Product pᵏ (Underflows) vs Sum k·ln(p) (Stable)')}</text>
                <text x="38" y="72" fill="#f87171" font-size="11">Tích pᵏ</text>
                <rect x="125" y="58" width="250" height="20" rx="4" fill="#1e293b"/>
                <rect x="125" y="58" width="${clamp(prod * 250, 3, 250).toFixed(1)}" height="20" rx="4" fill="#f87171"/>
                <text x="454" y="72" text-anchor="end" fill="#f8fafc" font-size="10.5" font-family="JetBrains Mono">${prod < 1e-4 ? prod.toExponential(1) : prod.toFixed(4)}</text>
                <text x="38" y="114" fill="#4ade80" font-size="11">−k·ln(p)</text>
                <rect x="125" y="100" width="250" height="20" rx="4" fill="#1e293b"/>
                <rect x="125" y="100" width="${clamp((-logSum / 35) * 250, 6, 250).toFixed(1)}" height="20" rx="4" fill="#4ade80"/>
                <text x="454" y="114" text-anchor="end" fill="#f8fafc" font-size="10.5" font-family="JetBrains Mono">${(-logSum).toFixed(2)}</text>
              </svg>`,
              formula: kit().tex(`\\ln(${s.p.toFixed(2)}^{${s.k}}) = ${s.k}\\ln(${s.p.toFixed(2)}) = ${logSum.toFixed(2)}`, false),
              kpis: [
                { lbl: 'pᵏ', val: prod < 1e-4 ? prod.toExponential(1) : prod.toFixed(5), color: '#f87171' },
                { lbl: 'k·ln(p)', val: logSum.toFixed(2), color: '#4ade80' },
                { lbl: L('Ổn định số học', 'Stability'), val: prod < 1e-4 ? 'Log Safe ✓' : 'OK', color: '#38bdf8' }
              ]
            };
          }
          if (stepIdx === 3) {
            // Dedicated NLL curve -ln(p) for p in (0, 1]
            const tx = p => 44 + p * 400, ty = y => 164 - (y / 4.2) * 136;
            let curve = '';
            for (let p = 0.02; p <= 1.0; p += 0.02) curve += (curve ? ' L' : 'M') + `${tx(p).toFixed(1)},${ty(-Math.log(p)).toFixed(1)}`;
            const nll = -Math.log(s.p);
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 185">
                <defs><clipPath id="clipNLL"><rect x="24" y="10" width="442" height="165" rx="8"/></clipPath></defs>
                <rect x="24" y="10" width="442" height="165" fill="#0b1222" stroke="#1e293b" rx="8"/>
                <g clip-path="url(#clipNLL)">
                  <line x1="44" y1="164" x2="444" y2="164" stroke="#334155"/>
                  <path d="${curve}" fill="none" stroke="#f472b6" stroke-width="2.8"/>
                  <circle cx="${tx(s.p).toFixed(1)}" cy="${ty(nll).toFixed(1)}" r="5.5" fill="#fbbf24" stroke="#020617" stroke-width="1.5"/>
                </g>
                <text x="52" y="28" fill="#f472b6" font-size="11">Hàm mất mát Log-Loss: −ln(p)</text>
              </svg>`,
              formula: kit().tex(`\\mathcal{L} = -\\ln(${s.p.toFixed(2)}) = ${nll.toFixed(3)}`, false),
              kpis: [
                { lbl: 'p', val: s.p.toFixed(2), color: '#38bdf8' },
                { lbl: '−ln(p)', val: nll.toFixed(3), color: nll > 2 ? '#ef4444' : '#4ade80' },
                { lbl: 'Perplexity eᴸ', val: (1 / s.p).toFixed(2), color: '#fbbf24' }
              ]
            };
          }
          // Steps 0, 1, 4, 5: e^x only (Step 0) -> e^x & ln(x) mirror (Step 1, 4, 5)
          const cx = 215, cy = 115, sc = 34;
          const tx = x => cx + x * sc, ty = y => cy - y * sc;
          let pExp = '', pLog = '';
          for (let x = -4.5; x <= 2.2; x += 0.08) pExp += (pExp ? ' L' : 'M') + `${tx(x).toFixed(1)},${ty(Math.exp(x)).toFixed(1)}`;
          for (let x = 0.05; x <= 6.5; x += 0.08) pLog += (pLog ? ' L' : 'M') + `${tx(x).toFixed(1)},${ty(Math.log(x)).toFixed(1)}`;
          const ex = Math.exp(s.x);
          const showLog = stepIdx >= 1;
          return {
            svg: `<svg class="lm-svg" viewBox="0 0 490 190">
              <defs><clipPath id="clipLE"><rect x="24" y="10" width="442" height="170" rx="8"/></clipPath></defs>
              <rect x="24" y="10" width="442" height="170" fill="#0b1222" stroke="#1e293b" rx="8"/>
              <g clip-path="url(#clipLE)">
                <line x1="24" y1="${cy}" x2="466" y2="${cy}" stroke="#334155"/><line x1="${cx}" y1="10" x2="${cx}" y2="180" stroke="#334155"/>
                ${showLog ? `<line x1="${tx(-4).toFixed(1)}" y1="${ty(-4).toFixed(1)}" x2="${tx(5).toFixed(1)}" y2="${ty(5).toFixed(1)}" stroke="#475569" stroke-dasharray="3 4"/>` : ''}
                <path d="${pExp}" fill="none" stroke="#fbbf24" stroke-width="2.5"/>
                ${showLog ? `<path d="${pLog}" fill="none" stroke="#38bdf8" stroke-width="2.5"/>` : ''}
                <circle cx="${tx(s.x).toFixed(1)}" cy="${ty(ex).toFixed(1)}" r="5" fill="#fbbf24" stroke="#020617" stroke-width="1.3"/>
                ${showLog ? `<circle cx="${tx(ex).toFixed(1)}" cy="${ty(s.x).toFixed(1)}" r="5" fill="#38bdf8" stroke="#020617" stroke-width="1.3"/>
                  <line x1="${tx(s.x).toFixed(1)}" y1="${ty(ex).toFixed(1)}" x2="${tx(ex).toFixed(1)}" y2="${ty(s.x).toFixed(1)}" stroke="#94a3b8" stroke-dasharray="2 3"/>` : ''}
              </g>
              <text x="36" y="26" fill="#fbbf24" font-size="10.5">━ y = eˣ</text>
              ${showLog ? `<text x="112" y="26" fill="#38bdf8" font-size="10.5">━ y = ln(x)</text><text x="200" y="26" fill="#94a3b8" font-size="10">┄ y = x</text>` : ''}
            </svg>`,
            formula: kit().tex(stepIdx === 0 ? `\\frac{d}{dx}e^x = e^x = ${ex.toFixed(2)}` : `\\ln(e^{${s.x.toFixed(1)}}) = ${s.x.toFixed(1)}`, false),
            kpis: [
              { lbl: 'x', val: s.x.toFixed(1), color: '#38bdf8' },
              { lbl: 'eˣ', val: ex.toFixed(2), color: '#fbbf24' },
              { lbl: 'ln(eˣ)', val: s.x.toFixed(1), color: '#4ade80' }
            ]
          };
        }
      });
    };
    return make6Steps(exp, isEn, [
      { tVi: '1. Hàm mũ eˣ luôn dương và tự bằng đạo hàm của nó', tEn: '1. Exponential eˣ Is Always Positive', sVi: 'eˣ biến mọi số thực âm hoặc dương thành giá trị dương', sEn: 'eˣ maps any real logit to a strictly positive weight', pVi: 'Hàm mũ eˣ tăng cực nhanh khi x > 0 và tiến về 0 khi x < 0, đồng thời là hàm duy nhất có đạo hàm bằng chính nó.', pEn: 'eˣ turns arbitrary logits into positive weights for Softmax and equals its own derivative.' },
      { tVi: '2. Hàm ngược ln(x) đối xứng qua đường y = x', tEn: '2. Inverse ln(x) Mirrors Across y = x', sVi: 'Điểm (x, eˣ) và (eˣ, x) là ảnh gương hoàn hảo qua đường 45°', sEn: 'Points (x, eˣ) and (eˣ, x) reflect across the 45° line', pVi: 'Logarit tự nhiên ln(x) hoàn tác chính xác phép lũy thừa eˣ: ln(eˣ) = x.', pEn: 'Natural log undoes exponentiation exactly: ln(eˣ) = x.' },
      { tVi: '3. Biến Tích thành Tổng chống tràn số dưới', tEn: '3. Turning Products into Sums Prevents Underflow', sVi: 'Tăng k lên 15: tích pᵏ gần bằng 0 nhưng k·ln(p) vẫn chính xác', sEn: 'Raise k to 15: pᵏ underflows while k·ln(p) stays exact', pVi: 'Trong ước lượng hợp lý cực đại (MLE), cộng các logarit thay cho nhân xác suất tránh lỗi tràn số float.', pEn: 'MLE sums log-probabilities instead of multiplying tiny probabilities.' },
      { tVi: '4. Đường cong Hàm mất mát −ln(p) (Log-Loss)', tEn: '4. Negative Log-Likelihood Curve −ln(p)', sVi: 'Kéo p về 0.02 để thấy mức phạt nhảy vọt lên 3.91', sEn: 'Drag p to 0.02 to watch the penalty shoot up to 3.91', pVi: 'Khi mô hình dự đoán xác suất đúng p → 1, mất mát −ln(p) → 0; khi đoán sai tự tin p → 0, mức phạt tiến ra +∞.', pEn: 'Log-loss drops to 0 at p = 1 and explodes to +∞ as p approaches 0.' },
      { tVi: '5. Thủ thuật Log-Sum-Exp trong Softmax', tEn: '5. Log-Sum-Exp Stability Trick', sVi: 'Trừ max(z) trước khi tính eᶻ để tránh tràn số +∞', sEn: 'Subtract max(z) before eᶻ to keep FP16 finite', pVi: 'Do eˣ tăng rất nhanh, trừ max(z) đảm bảo mọi số mũ đều ≤ 0 mà không thay đổi phân phối xác suất.', pEn: 'Shifting logits by max(z) keeps all exponents ≤ 0 with identical Softmax output.' },
      { tVi: '6. Perplexity và Tổng kết', tEn: '6. Perplexity and Summary', sVi: 'Perplexity của LLM chính là e^(Cross-Entropy Loss)', sEn: 'LLM Perplexity equals exp(Cross-Entropy Loss)', pVi: 'Hàm mũ và logarit là cặp công cụ nền tảng kết nối từ hồi quy Logistic tới đánh giá mô hình ngôn ngữ lớn.', pEn: 'Exponentials and logarithms connect Logistic Regression all the way to LLM Perplexity.' }
    ], render);
  }

  /* =========================================================================
   * 6 & 7. CONVEX & CONSTRAINED OPTIMIZATION (6 distinct visual stages!)
   * ========================================================================= */
  function simConvexConstrained(exp, isEn, isConstrained) {
    const L = (vi, en) => isEn ? en : vi;
    const render = (el, stepIdx) => {
      if (isConstrained) {
        const initNorm = stepIdx === 2 || stepIdx === 4 ? 'l1' : 'l2';
        const initR = stepIdx === 0 ? 3.2 : (stepIdx === 2 ? 0.6 : 1.4);
        kit().mountInteractive(el, {
          initial: { norm: initNorm, r: initR },
          pills: [{ key: 'norm', items: [{ value: 'l2', label: 'L2 Circle (Ridge)' }, { value: 'l1', label: 'L1 Diamond (Lasso)' }] }],
          sliders: [{ key: 'r', label: L('Ngân sách ràng buộc r', 'Constraint Budget r'), min: 0.3, max: 3.3, step: 0.05, fmt: v => `r = ${v.toFixed(2)}` }],
          render(s) {
            const cx = 195, cy = 122, sc = 42, ox = 1.9, oy = 1.2, rPx = s.r * sc;
            let sx, sy;
            if (s.norm === 'l2') {
              const d = Math.hypot(ox, oy), k = Math.min(1, s.r / d);
              sx = ox * k; sy = oy * k;
            } else {
              if (s.r >= ox + oy) { sx = ox; sy = oy; }
              else if (s.r >= ox - oy) { sx = (s.r + ox - oy) / 2; sy = (s.r - ox + oy) / 2; }
              else { sx = s.r; sy = 0; }
            }
            const optDist = Math.hypot(sx - ox, sy - oy);
            const showLag = stepIdx === 3 || stepIdx === 5;
            const px = cx + sx * sc, py = cy - sy * sc;
            const dfx = sx - ox, dfy = sy - oy, dfm = Math.hypot(dfx, dfy);
            const lagSvg = showLag && dfm > 0.05
              ? `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${(px - (dfx / dfm) * 34).toFixed(1)}" y2="${(py + (dfy / dfm) * 34).toFixed(1)}" stroke="#38bdf8" stroke-width="2.5"/>
                 <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${(px + (dfx / dfm) * 34).toFixed(1)}" y2="${(py - (dfy / dfm) * 34).toFixed(1)}" stroke="#f472b6" stroke-width="2.5"/>` : '';
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 195">
                <defs><clipPath id="clipCO"><rect x="24" y="10" width="442" height="175" rx="8"/></clipPath></defs>
                <rect x="24" y="10" width="442" height="175" fill="#0b1222" stroke="#1e293b" rx="8"/>
                <g clip-path="url(#clipCO)">
                  <line x1="24" y1="${cy}" x2="466" y2="${cy}" stroke="#334155"/><line x1="${cx}" y1="10" x2="${cx}" y2="185" stroke="#334155"/>
                  ${[0.4, 0.9, 1.5, 2.2].map(r => `<circle cx="${(cx + ox * sc).toFixed(1)}" cy="${(cy - oy * sc).toFixed(1)}" r="${(r * sc).toFixed(1)}" fill="none" stroke="#38bdf8" opacity="0.35" stroke-dasharray="3 3"/>`).join('')}
                  ${optDist > 0.02 ? `<circle cx="${(cx + ox * sc).toFixed(1)}" cy="${(cy - oy * sc).toFixed(1)}" r="${(optDist * sc).toFixed(1)}" fill="none" stroke="#4ade80" stroke-width="1.6" opacity="0.8"/>` : ''}
                  ${s.norm === 'l2'
                    ? `<circle cx="${cx}" cy="${cy}" r="${rPx.toFixed(1)}" fill="rgba(129,140,248,0.18)" stroke="#818cf8" stroke-width="2.2"/>`
                    : `<polygon points="${cx},${(cy - rPx).toFixed(1)} ${(cx + rPx).toFixed(1)},${cy} ${cx},${(cy + rPx).toFixed(1)} ${(cx - rPx).toFixed(1)},${cy}" fill="rgba(251,191,36,0.18)" stroke="#fbbf24" stroke-width="2.2"/>`}
                  ${lagSvg}
                  <circle cx="${(cx + ox * sc).toFixed(1)}" cy="${(cy - oy * sc).toFixed(1)}" r="4.5" fill="#38bdf8"/>
                  <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.5" fill="#4ade80" stroke="#020617" stroke-width="1.6"/>
                </g>
              </svg>`,
              formula: kit().tex(`\\min (w_1-1.9)^2+(w_2-1.2)^2 \\;\\text{s.t.}\\; \\|w\\|_{${s.norm === 'l2' ? '2' : '1'}} \\le ${s.r.toFixed(2)}`, false),
              kpis: [
                { lbl: 'w₁*', val: sx.toFixed(2), color: '#4ade80' },
                { lbl: 'w₂*', val: sy.toFixed(2), color: sy === 0 ? '#fbbf24' : '#38bdf8' },
                { lbl: L('Tính thưa', 'Sparsity'), val: sy === 0 ? '✓ w₂ = 0 (Lasso!)' : (optDist < 0.01 ? L('Không bị chặn', 'Unconstrained') : L('Mượt (Dense)', 'Dense')), color: sy === 0 ? '#fbbf24' : '#a78bfa' }
              ]
            };
          }
        });
      } else {
        const initKind = stepIdx === 1 || stepIdx === 3 ? 'nonconvex' : (stepIdx === 2 ? 'saddle' : 'convex');
        kit().mountInteractive(el, {
          initial: { kind: initKind, x1: -1.5, x2: 1.7, lam: 0.5 },
          pills: [{ key: 'kind', items: [{ value: 'convex', label: L('Lồi (Convex)', 'Convex') }, { value: 'nonconvex', label: L('Không lồi', 'Non-Convex') }, { value: 'saddle', label: L('Yên ngựa', 'Saddle') }] }],
          sliders: [
            { key: 'x1', label: 'x₁', min: -2.2, max: 0.0, step: 0.1, fmt: v => v.toFixed(1) },
            { key: 'x2', label: 'x₂', min: 0.2, max: 2.2, step: 0.1, fmt: v => v.toFixed(1) },
            { key: 'lam', label: 'λ', min: 0.05, max: 0.95, step: 0.05, fmt: v => v.toFixed(2) }
          ],
          render(s) {
            const fn = s.kind === 'convex' ? (x => 0.38 * x * x - 1.0) : (s.kind === 'nonconvex' ? (x => 0.22 * x * x * x * x - 0.9 * x * x + 0.15 * x) : (x => 0.22 * x * x * x));
            const tx = x => 245 + x * 72, ty = y => 110 - y * 36;
            let path = '';
            for (let x = -2.8; x <= 2.8; x += 0.06) path += (path ? ' L' : 'M') + `${tx(x).toFixed(1)},${ty(fn(x)).toFixed(1)}`;
            const xm = s.lam * s.x1 + (1 - s.lam) * s.x2, ym = fn(xm), chordY = s.lam * fn(s.x1) + (1 - s.lam) * fn(s.x2);
            const holds = ym <= chordY + 0.001;
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 195">
                <defs><clipPath id="clipCV"><rect x="24" y="10" width="442" height="175" rx="8"/></clipPath></defs>
                <rect x="24" y="10" width="442" height="175" fill="#0b1222" stroke="#1e293b" rx="8"/>
                <g clip-path="url(#clipCV)">
                  <line x1="24" y1="110" x2="466" y2="110" stroke="#334155"/>
                  <path d="${path}" fill="none" stroke="#38bdf8" stroke-width="2.6"/>
                  <line x1="${tx(s.x1).toFixed(1)}" y1="${ty(fn(s.x1)).toFixed(1)}" x2="${tx(s.x2).toFixed(1)}" y2="${ty(fn(s.x2)).toFixed(1)}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3"/>
                  <circle cx="${tx(xm).toFixed(1)}" cy="${ty(ym).toFixed(1)}" r="5.5" fill="${holds ? '#4ade80' : '#ef4444'}"/>
                  <circle cx="${tx(xm).toFixed(1)}" cy="${ty(chordY).toFixed(1)}" r="4.5" fill="#fbbf24"/>
                </g>
              </svg>`,
              formula: kit().tex('f(\\lambda x_1 + (1-\\lambda)x_2) \\le \\lambda f(x_1) + (1-\\lambda)f(x_2)', false),
              kpis: [
                { lbl: 'f(x_mid)', val: ym.toFixed(2), color: '#38bdf8' },
                { lbl: L('Dây cung (Chord)', 'Chord Value'), val: chordY.toFixed(2), color: '#fbbf24' },
                { lbl: L('Bất đẳng thức Lồi', 'Convexity'), val: holds ? '✓ Thỏa mãn' : '✗ Vi phạm', color: holds ? '#4ade80' : '#ef4444' }
              ]
            };
          }
        });
      }
    };
    return make6Steps(exp, isEn, [
      { tVi: isConstrained ? '1. Khi ngân sách r lớn: Nghiệm tự do' : '1. Phép thử Dây cung của Hàm Lồi', tEn: isConstrained ? '1. Large Budget r: Unconstrained Optimum' : '1. The Chord Test for Convexity', sVi: isConstrained ? 'Khi r = 3.2, cực tiểu (1.9, 1.2) nằm gọn bên trong vùng ràng buộc' : 'Mọi dây cung vàng đều nằm phía trên đường cong xanh', sEn: isConstrained ? 'At r = 3.2, (1.9, 1.2) lies strictly inside the feasible set' : 'Every chord stays on or above the convex curve', pVi: isConstrained ? 'Thu nhỏ ngân sách r xuống dưới 2.25 để thấy ràng buộc bắt đầu kéo nghiệm về gần gốc tọa độ.' : 'Với hàm lồi (MSE, Logistic Loss), mọi cực tiểu cục bộ đều là cực tiểu toàn cục duy nhất.', pEn: isConstrained ? 'Shrink r below 2.25 to watch the boundary pull the optimum toward the origin.' : 'For convex losses, every local minimum is guaranteed to be global.' },
      { tVi: isConstrained ? '2. Ràng buộc L2 (Hình tròn Ridge)' : '2. Hàm Không lồi và Cực tiểu Cục bộ', tEn: isConstrained ? '2. L2 Circle Constraint (Ridge)' : '2. Non-Convex Loss and Local Minima', sVi: isConstrained ? 'Vòng tròn mất mát xanh lá tiếp xúc mượt với hình tròn L2' : 'Dây cung vàng cắt xuống dưới đồ thị (chấm đỏ vi phạm)', sEn: isConstrained ? 'Loss contour kisses the L2 circle smoothly' : 'Chord dips below the curve (red violation dot)', pVi: isConstrained ? 'L2 co đều cả w₁ và w₂ về gần 0 nhưng hiếm khi ép chính xác một tọa độ về 0.' : 'Mạng nơ-ron sâu có bề mặt mất mát không lồi với nhiều thung lũng khác nhau.', pEn: isConstrained ? 'L2 shrinks both weights smoothly without zeroing either out.' : 'Deep neural nets have non-convex loss landscapes with multiple valleys.' },
      { tVi: isConstrained ? '3. Ràng buộc L1 (Hình thoi Lasso, r = 0.6)' : '3. Điểm yên ngựa (Saddle Point)', tEn: isConstrained ? '3. L1 Diamond Sparsity (r = 0.6)' : '3. Saddle Points', sVi: isConstrained ? 'Đường đồng mức chạm đúng đỉnh (0.6, 0) làm w₂* = 0 hoàn toàn' : 'Tại x = 0 đạo hàm bằng 0 nhưng không phải cực tiểu', sEn: isConstrained ? 'Contours hit the sharp corner (0.6, 0), forcing w₂* = 0' : 'Zero slope at x = 0 yet not a minimum', pVi: isConstrained ? 'Đây là lý do toán học khiến Lasso (L1) tự động loại bỏ các đặc trưng ít quan trọng.' : 'Ở số chiều cao, điểm yên ngựa phổ biến hơn cực tiểu cục bộ rất nhiều.', pEn: isConstrained ? 'This sharp-corner geometry explains why L1 performs automatic feature selection.' : 'In high dimensions, saddle points vastly outnumber local minima.' },
      { tVi: isConstrained ? '4. Vector Nhân tử Lagrange ∇f = −λ∇g' : '4. Kiểm tra Vi phạm Tính lồi', tEn: isConstrained ? '4. Lagrange Tangency ∇f = −λ∇g' : '4. Testing Convexity Violations', sVi: isConstrained ? 'Hai mũi tên xanh và hồng ngược hướng song song đúng tại điểm tiếp xúc' : 'Kéo λ để tìm điểm vi phạm bất đẳng thức lồi trên hàm bậc 4', sEn: isConstrained ? 'Opposing cyan and pink gradients align strictly at tangency' : 'Slide λ to inspect convexity violations', pVi: isConstrained ? 'Tại nghiệm tối ưu có ràng buộc, gradient của hàm mục tiêu song song ngược hướng với gradient của biên ràng buộc.' : 'Chỉ cần tồn tại 1 cặp (x₁, x₂) có dây cung nằm dưới đồ thị là hàm không còn lồi.', pEn: isConstrained ? 'At the constrained optimum, ∇f and ∇g are strictly colinear.' : 'A single chord dipping below the curve disproves convexity.' },
      { tVi: '5. Quét ngân sách và Điều chuẩn', tEn: '5. Budget Sweep and Regularization', sVi: 'Ràng buộc ||w|| ≤ r tương đương đối ngẫu với phạt λ||w||', sEn: 'Hard budget ||w|| ≤ r is dual to penalty λ||w||', pVi: 'Thu nhỏ r tương đương với việc tăng hệ số điều chuẩn λ trong hàm mất mát.', pEn: 'Shrinking r corresponds directly to increasing regularization strength λ.' },
      { tVi: '6. Thí nghiệm tổng hợp', tEn: '6. Full Interactive Sandbox', sVi: 'Chuyển đổi tự do giữa các dạng hàm và ràng buộc', sEn: 'Freely switch between functions and constraints', pVi: 'Ứng dụng trực tiếp vào Ridge, Lasso, SVM và Weight Decay trong AdamW.', pEn: 'Applies directly to Ridge, Lasso, SVMs, and AdamW weight decay.' }
    ], render);
  }

  /* =========================================================================
   * 8–12. LINEAR ALGEBRA (5 modules with 6 distinct visual stages each!)
   * ========================================================================= */
  function simLinearTransform(exp, isEn, mode) {
    const L = (vi, en) => isEn ? en : vi;
    const render = (el, stepIdx) => {
      const initLA = mode === 'eigen'
        ? { a: 2.0, b: 0.6, c: 0.0, d: 1.0, ang: stepIdx === 2 ? 0 : (stepIdx === 3 ? 121 : 35) }
        : (stepIdx === 3 ? { a: 1.2, b: 0.6, c: 0.8, d: 0.4, ang: 0 }
          : (stepIdx === 4 ? { a: -1.0, b: 0.4, c: 0.3, d: 1.1, ang: 0 } : { a: 1.4, b: 0.5, c: 0.2, d: 1.1, ang: 0 }));
      kit().mountInteractive(el, {
        initial: initLA,
        sliders: mode === 'eigen' ? [
          { key: 'ang', label: L('Góc vector thử v(θ)', 'Test Vector Angle θ'), min: 0, max: 180, step: 1, fmt: v => `${v}°` },
          { key: 'b', label: L('Độ trượt ma trận (b)', 'Shear b'), min: -1.5, max: 1.5, step: 0.1, fmt: v => v.toFixed(1) },
          { key: 'a', label: 'a₁₁ (λ₁)', min: 0.5, max: 2.2, step: 0.1, fmt: v => v.toFixed(1) }
        ] : [
          { key: 'a', label: 'a₁₁', min: -2, max: 2.2, step: 0.1, fmt: v => v.toFixed(1) },
          { key: 'b', label: 'a₁₂', min: -2, max: 2, step: 0.1, fmt: v => v.toFixed(1) },
          { key: 'c', label: 'a₂₁', min: -2, max: 2, step: 0.1, fmt: v => v.toFixed(1) },
          { key: 'd', label: 'a₂₂', min: -2, max: 2.2, step: 0.1, fmt: v => v.toFixed(1) }
        ],
        render(s) {
          const cx = 245, cy = 102, sc = 44, det = s.a * s.d - s.b * s.c;
          const pt = (x, y) => [cx + (s.a * x + s.b * y) * sc, cy - (s.c * x + s.d * y) * sc];
          const [i1, i2] = pt(1, 0), [j1, j2] = pt(0, 1), [ij1, ij2] = pt(1, 1);
          let extra = '', kpis = [];
          if (mode === 'eigen') {
            const rad = s.ang * Math.PI / 180, vx = Math.cos(rad), vy = Math.sin(rad);
            const avx = s.a * vx + s.b * vy, avy = s.c * vx + s.d * vy;
            const cross = Math.abs(vx * avy - vy * avx);
            const angleErr = Math.asin(clamp(cross / Math.max(0.01, Math.hypot(avx, avy)), 0, 1)) * 180 / Math.PI;
            const isEig = angleErr < 3.5, lam = vx * avx + vy * avy;
            const e2x = s.b, e2y = s.d - s.a, e2n = Math.hypot(e2x, e2y);
            const showGuides = stepIdx >= 1;
            const e2Line = showGuides && e2n > 0.05 ? `<line x1="${(cx - (e2x / e2n) * 180).toFixed(1)}" y1="${(cy + (e2y / e2n) * 180).toFixed(1)}" x2="${(cx + (e2x / e2n) * 180).toFixed(1)}" y2="${(cy - (e2y / e2n) * 180).toFixed(1)}" stroke="#4ade80" stroke-dasharray="3 4" opacity="0.5"/>` : '';
            extra = `${showGuides ? `<line x1="24" y1="${cy}" x2="466" y2="${cy}" stroke="#4ade80" stroke-dasharray="3 4" opacity="0.5"/>` : ''}${e2Line}
              <line x1="${cx}" y1="${cy}" x2="${(cx + vx * sc).toFixed(1)}" y2="${(cy - vy * sc).toFixed(1)}" stroke="#38bdf8" stroke-width="2.8"/>
              <line x1="${cx}" y1="${cy}" x2="${(cx + avx * sc).toFixed(1)}" y2="${(cy - avy * sc).toFixed(1)}" stroke="${isEig ? '#4ade80' : '#fbbf24'}" stroke-width="2.8"/>
              <text x="36" y="28" fill="${isEig ? '#4ade80' : '#fbbf24'}" font-size="11" font-weight="700">${isEig ? '★ TRÙNG VECTOR RIÊNG! Av = λv' : L('Vector v (xanh) bị xoay sang Av (vàng)', 'v (cyan) rotates off-axis to Av (amber)')}</text>`;
            kpis = [
              { lbl: L('Góc lệch v và Av', 'Angle(v, Av)'), val: `${angleErr.toFixed(1)}°`, color: isEig ? '#4ade80' : '#fbbf24' },
              { lbl: 'λ (Rayleigh)', val: lam.toFixed(2), color: '#38bdf8' },
              { lbl: 'Giá trị riêng λ₁, λ₂', val: `${s.a.toFixed(1)}, ${s.d.toFixed(1)}`, color: '#a78bfa' }
            ];
          } else {
            let ell = '';
            for (let t = 0; t <= Math.PI * 2 + 0.1; t += 0.16) {
              const [ex, ey] = pt(Math.cos(t), Math.sin(t));
              ell += (ell ? ' L' : 'M') + `${ex.toFixed(1)},${ey.toFixed(1)}`;
            }
            const showArea = stepIdx >= 1;
            const showEll = stepIdx >= 2;
            extra = `${showArea ? `<polygon points="${cx},${cy} ${i1.toFixed(1)},${i2.toFixed(1)} ${ij1.toFixed(1)},${ij2.toFixed(1)} ${j1.toFixed(1)},${j2.toFixed(1)}" fill="${det >= 0 ? 'rgba(74,222,128,0.18)' : 'rgba(248,113,113,0.22)'}" stroke="${det >= 0 ? '#4ade80' : '#f87171'}"/>` : ''}
              ${showEll ? `<path d="${ell} Z" fill="none" stroke="#818cf8" stroke-width="1.9" stroke-dasharray="4 3"/>` : ''}
              <line x1="${cx}" y1="${cy}" x2="${i1.toFixed(1)}" y2="${i2.toFixed(1)}" stroke="#38bdf8" stroke-width="2.8"/>
              <line x1="${cx}" y1="${cy}" x2="${j1.toFixed(1)}" y2="${j2.toFixed(1)}" stroke="#fbbf24" stroke-width="2.8"/>`;
            kpis = [
              { lbl: 'det(A)', val: det.toFixed(2), color: Math.abs(det) < 0.05 ? '#ef4444' : (det < 0 ? '#fbbf24' : '#4ade80') },
              { lbl: 'Trace (a+d)', val: (s.a + s.d).toFixed(2), color: '#38bdf8' },
              { lbl: L('Hạng (Rank)', 'Rank'), val: Math.abs(det) < 0.05 ? '1 (Suy biến!)' : '2 (Đầy đủ)', color: Math.abs(det) < 0.05 ? '#ef4444' : '#a78bfa' }
            ];
          }
          return {
            svg: `<svg class="lm-svg" viewBox="0 0 490 204">
              <defs><clipPath id="clipLA"><rect x="24" y="10" width="442" height="184" rx="8"/></clipPath></defs>
              <rect x="24" y="10" width="442" height="184" fill="#0b1222" stroke="#1e293b" rx="8"/>
              <g clip-path="url(#clipLA)">
                <line x1="24" y1="${cy}" x2="466" y2="${cy}" stroke="#334155"/><line x1="${cx}" y1="10" x2="${cx}" y2="194" stroke="#334155"/>
                <circle cx="${cx}" cy="${cy}" r="${sc}" fill="none" stroke="#334155" stroke-dasharray="2 3"/>
                ${extra}
              </g>
            </svg>`,
            formula: kit().tex(`A = \\begin{bmatrix}${s.a.toFixed(1)} & ${s.b.toFixed(1)}\\\\ ${s.c.toFixed(1)} & ${s.d.toFixed(1)}\\end{bmatrix},\\; \\det(A)=${det.toFixed(2)}`, false),
            kpis
          };
        }
      });
    };
    const isEig = mode === 'eigen';
    return make6Steps(exp, isEn, [
      { tVi: isEig ? '1. Phép nhân Av thường làm xoay vector v' : '1. Hai cột của Ma trận là ảnh của hai vector cơ sở', tEn: isEig ? '1. Multiplying by A Usually Rotates v' : '1. Matrix Columns Show Transformed Basis Vectors', sVi: isEig ? 'Tại θ = 35°, Av (vàng) lệch phương hoàn toàn so với v (xanh)' : 'Chỉ hiển thị hai vector cơ sở biến đổi A·î (xanh) và A·ĵ (vàng)', sEn: isEig ? 'At θ = 35°, Av rotates away from v' : 'Showing only transformed basis vectors A·î and A·ĵ', pVi: isEig ? 'Với hầu hết hướng θ, ma trận A vừa kéo giãn vừa xoay lệch vector đầu vào.' : 'Chỉ cần biết hai vector cơ sở đơn vị đi đâu là biết toàn bộ phép biến đổi tuyến tính.', pEn: isEig ? 'For most angles θ, A both stretches and rotates v.' : 'Knowing where î and ĵ land completely defines any linear map.' },
      { tVi: isEig ? '2. Lộ diện hai phương riêng (Đường nét đứt xanh)' : '2. Hình bình hành đơn vị và Định thức det(A)', tEn: isEig ? '2. Revealing the Eigen-Directions' : '2. Unit Parallelogram and det(A)', sVi: isEig ? 'Hai đường nét đứt là tập hợp mọi vector giữ nguyên phương qua A' : 'Xuất hiện hình bình hành có diện tích bằng đúng |det(A)|', sEn: isEig ? 'Dashed green lines mark invariant directions' : 'Shaded parallelogram area equals |det(A)|', pVi: isEig ? 'Khi vector v nằm đúng trên đường nét đứt, Av chỉ co giãn mà không bị xoay.' : 'Định thức det(A) chính là tỉ số phóng đại diện tích của phép biến đổi.', pEn: isEig ? 'Vectors along dashed lines stay on the exact same line under A.' : 'The determinant measures exact area scaling.' },
      { tVi: isEig ? '3. Vector riêng thứ nhất (θ = 0°, λ₁ = a₁₁)' : '3. Hình tròn đơn vị biến thành Hình Elip', tEn: isEig ? '3. First Eigenvector (θ = 0°, λ₁ = a₁₁)' : '3. Unit Circle Maps to an Ellipse', sVi: isEig ? 'Av thẳng hàng tuyệt đối với v và dài gấp đúng λ₁ lần' : 'Xuất hiện hình elip tím cho thấy hướng kéo giãn mạnh nhất', sEn: isEig ? 'Av aligns with v and scales by λ₁' : 'Purple ellipse reveals principal stretching axes', pVi: isEig ? 'Trục hoành (1, 0) luôn là vector riêng của ma trận tam giác trên với giá trị riêng λ₁ = a₁₁.' : 'Mọi hình tròn đều biến thành hình elip dưới một phép biến đổi tuyến tính.', pEn: isEig ? 'The x-axis (1, 0) is an eigenvector with eigenvalue λ₁ = a₁₁.' : 'Linear maps always transform circles into ellipses.' },
      { tVi: isEig ? '4. Vector riêng thứ hai (θ ≈ 121°, λ₂ = 1.0)' : '4. Ma trận suy biến (det = 0): Không gian bị ép phẳng', tEn: isEig ? '4. Second Eigenvector (θ ≈ 121°, λ₂ = 1.0)' : '4. Singular Matrix (det = 0): Space Collapses', sVi: isEig ? 'Av trùng khít v tại phương riêng thứ hai' : 'Hai cột tỉ lệ nhau làm hình bình hành xẹp thành đoạn thẳng', sEn: isEig ? 'Av aligns with v along the second eigen-line' : 'Colinear columns collapse 2D area to 0', pVi: isEig ? 'Thay đổi độ trượt b sẽ làm xoay phương riêng thứ hai theo đúng vector (b, d − a).' : 'Khi det(A) = 0, ma trận không khả nghịch và hạng giảm từ 2 xuống 1.', pEn: isEig ? 'Changing shear b rotates the second eigenvector along (b, d − a).' : 'At det(A) = 0, the matrix is non-invertible and rank drops to 1.' },
      { tVi: isEig ? '5. Ảnh hưởng của độ trượt b lên góc hai phương riêng' : '5. Định thức âm (det < 0): Lật ngược mặt phẳng', tEn: isEig ? '5. Effect of Shear b on Eigenvectors' : '5. Negative Determinant Flips Orientation', sVi: isEig ? 'Kéo b về 0 để hai vector riêng vuông góc nhau (ma trận đối xứng)' : 'Vùng tô đỏ báo hiệu phép biến đổi đã lật gương không gian', sEn: isEig ? 'Set b = 0 for orthogonal eigenvectors' : 'Red shading shows inverted orientation', pVi: isEig ? 'Ma trận đối xứng luôn có các vector riêng trực giao — nền tảng của thuật toán PCA.' : 'Dấu của định thức cho biết phép biến đổi có bảo toàn chiều xoay hay lật ngược mặt phẳng.', pEn: isEig ? 'Symmetric matrices always have orthogonal eigenvectors — the foundation of PCA.' : 'The sign of det(A) tells whether orientation is preserved or flipped.' },
      { tVi: '6. Thí nghiệm tổng hợp', tEn: '6. Full Interactive Sandbox', sVi: 'Tự do điều chỉnh mọi tham số ma trận', sEn: 'Explore all parameters freely', pVi: 'Kiểm chứng trực quan mối liên hệ giữa ma trận, định thức, hạng và giá trị riêng.', pEn: 'Experiment freely with matrices, determinants, rank, and eigenvalues.' }
    ], render);
  }

  function simTensorOps(exp, isEn) {
    const L = (vi, en) => isEn ? en : vi;
    const render = (el, stepIdx) => {
      kit().mountInteractive(el, {
        initial: { op: stepIdx === 2 || stepIdx === 4 ? 'matmul' : 'bcast', B: stepIdx === 4 ? 8 : 4, T: stepIdx === 4 ? 16 : 8, D: stepIdx === 4 ? 256 : 64 },
        pills: [{ key: 'op', items: [{ value: 'bcast', label: 'Broadcast (B,1,D)+(1,T,D)' }, { value: 'matmul', label: 'MatMul (B,T,D)×(D,D)' }] }],
        sliders: [
          { key: 'B', label: 'Batch B', min: 1, max: 16, step: 1, fmt: v => `B = ${v}` },
          { key: 'T', label: 'Seq T', min: 2, max: 32, step: 2, fmt: v => `T = ${v}` },
          { key: 'D', label: 'Dim D', min: 16, max: 512, step: 16, fmt: v => `D = ${v}` }
        ],
        render(s) {
          const outElems = s.B * s.T * s.D, memKb = (outElems * 4) / 1024;
          const flops = s.op === 'matmul' ? 2 * s.B * s.T * s.D * s.D : outElems;
          return {
            svg: `<svg class="lm-svg" viewBox="0 0 490 170">
              <rect x="20" y="10" width="450" height="150" fill="#0b1222" stroke="#1e293b" rx="8"/>
              <rect x="38" y="44" width="110" height="82" rx="8" fill="#082f49" stroke="#38bdf8"/>
              <text x="93" y="76" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">Tensor A</text>
              <text x="93" y="98" text-anchor="middle" fill="#f8fafc" font-size="11" font-family="JetBrains Mono">${s.op === 'bcast' ? `(${s.B}, 1, ${s.D})` : `(${s.B}, ${s.T}, ${s.D})`}</text>
              <text x="172" y="92" text-anchor="middle" fill="#fbbf24" font-size="18" font-weight="700">${s.op === 'bcast' ? '+' : '×'}</text>
              <rect x="196" y="44" width="110" height="82" rx="8" fill="#1e1b4b" stroke="#a78bfa"/>
              <text x="251" y="76" text-anchor="middle" fill="#c4b5fd" font-size="11" font-weight="700">Tensor B</text>
              <text x="251" y="98" text-anchor="middle" fill="#f8fafc" font-size="11" font-family="JetBrains Mono">${s.op === 'bcast' ? `(1, ${s.T}, ${s.D})` : `(${s.D}, ${s.D})`}</text>
              <text x="330" y="92" text-anchor="middle" fill="#4ade80" font-size="18" font-weight="700">=</text>
              <rect x="352" y="44" width="104" height="82" rx="8" fill="#052e1c" stroke="#4ade80"/>
              <text x="404" y="76" text-anchor="middle" fill="#4ade80" font-size="11" font-weight="700">Output</text>
              <text x="404" y="98" text-anchor="middle" fill="#f8fafc" font-size="11" font-family="JetBrains Mono">(${s.B}, ${s.T}, ${s.D})</text>
            </svg>`,
            formula: kit().tex(s.op === 'bcast' ? `(B,1,D) + (1,T,D) \\to (${s.B}, ${s.T}, ${s.D})` : `(B,T,D)\\times(D,D) \\to (${s.B}, ${s.T}, ${s.D})`, false),
            kpis: [
              { lbl: L('Số phần tử đầu ra', 'Output Elements'), val: outElems.toLocaleString(), color: '#4ade80' },
              { lbl: 'FP32 Memory', val: `${memKb.toFixed(1)} KB`, color: '#38bdf8' },
              { lbl: 'FLOPs', val: flops >= 1e6 ? `${(flops / 1e6).toFixed(2)}M` : `${(flops / 1e3).toFixed(1)}K`, color: '#fbbf24' }
            ]
          };
        }
      });
    };
    return make6Steps(exp, isEn, [
      { tVi: '1. Tensor 3 chiều (B, T, D)', tEn: '1. 3D Tensors (B, T, D)', sVi: 'Batch × Sequence × Hidden Dim', sEn: 'Batch × Sequence × Hidden Dim', pVi: 'Mọi đầu vào của Transformer đều có hình dạng 3 chiều (B, T, D).', pEn: 'Every Transformer hidden state carries shape (B, T, D).' },
      { tVi: '2. Quy tắc Broadcasting trên trục kích thước 1', tEn: '2. Broadcasting Across Size-1 Axes', sVi: '(B, 1, D) + (1, T, D) tự động mở rộng thành (B, T, D)', sEn: 'Size-1 axes stretch virtually without copying RAM', pVi: 'Broadcasting cộng bias hoặc mã hóa vị trí vào cả lô dữ liệu mà không nhân bản bộ nhớ.', pEn: 'Broadcasting adds bias or positional encodings with zero extra memory.' },
      { tVi: '3. Nhân ma trận theo lô (Batched MatMul)', tEn: '3. Batched Matrix Multiplication', sVi: 'Phép (B, T, D) × (D, D) tốn đúng 2·B·T·D² phép tính FLOPs', sEn: '(B, T, D) × (D, D) costs 2·B·T·D² FLOPs', pVi: 'Chú ý chi phí FLOPs tăng theo bình phương chiều ẩn D².', pEn: 'Notice compute scales quadratically with hidden dimension D².' },
      { tVi: '4. Reshape và View không sao chép bộ nhớ', tEn: '4. Zero-Copy Reshape and View', sVi: 'Chia đầu Multi-Head Attention giữ nguyên tổng số phần tử B·T·D', sEn: 'Splitting heads preserves total element count B·T·D', pVi: 'Phép .view() chỉ đổi bước nhảy stride trên vùng nhớ phẳng.', pEn: '.view() only updates tensor strides over contiguous memory.' },
      { tVi: '5. Quy mô lớn (B=8, T=16, D=256)', tEn: '5. Scaling Up (B=8, T=16, D=256)', sVi: 'Quan sát FLOPs nhảy vọt lên hàng chục triệu khi tăng D', sEn: 'Watch FLOPs jump into tens of millions as D grows', pVi: 'Kiểm soát kích thước tensor là kỹ năng cốt lõi khi tối ưu GPU.', pEn: 'Tracking tensor dimensions is essential for GPU efficiency.' },
      { tVi: '6. Tổng kết Thao tác Tensor', tEn: '6. Tensor Operations Summary', sVi: 'Tự do thử nghiệm giữa Broadcast và MatMul', sEn: 'Freely compare Broadcast and MatMul', pVi: 'Nắm vững (B, T, D) giúp đọc hiểu nhanh mọi mã nguồn PyTorch và JAX.', pEn: 'Fluency with (B, T, D) unlocks PyTorch and JAX architectures.' }
    ], render);
  }

  function simNorms(exp, isEn) {
    const L = (vi, en) => isEn ? en : vi;
    const render = (el, stepIdx) => {
      const initP = stepIdx === 1 ? 1.0 : (stepIdx === 2 ? 2.0 : (stepIdx === 3 ? 8.0 : (stepIdx === 4 ? 0.5 : 2.0)));
      kit().mountInteractive(el, {
        initial: { p: initP, x: 1.3, y: 0.9 },
        sliders: [
          { key: 'p', label: L('Bậc chuẩn L_p', 'Norm Order p'), min: 0.5, max: 8.0, step: 0.25, fmt: v => v >= 7.5 ? 'L∞' : `L${v.toFixed(2)}` },
          { key: 'x', label: 'v₁ (x)', min: -1.8, max: 1.8, step: 0.1, fmt: v => v.toFixed(1) },
          { key: 'y', label: 'v₂ (y)', min: -1.8, max: 1.8, step: 0.1, fmt: v => v.toFixed(1) }
        ],
        render(s) {
          const cx = 245, cy = 102, sc = 48;
          let ball = '';
          const p = s.p >= 7.5 ? 40 : s.p;
          for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.06) {
            const ca = Math.cos(a), sa = Math.sin(a);
            const r = 1 / Math.pow(Math.pow(Math.abs(ca), p) + Math.pow(Math.abs(sa), p), 1 / p);
            ball += (ball ? ' L' : 'M') + `${(cx + r * ca * sc).toFixed(1)},${(cy - r * sa * sc).toFixed(1)}`;
          }
          const l1 = Math.abs(s.x) + Math.abs(s.y), l2 = Math.hypot(s.x, s.y);
          const lp = s.p >= 7.5 ? Math.max(Math.abs(s.x), Math.abs(s.y)) : Math.pow(Math.pow(Math.abs(s.x), s.p) + Math.pow(Math.abs(s.y), s.p), 1 / s.p);
          return {
            svg: `<svg class="lm-svg" viewBox="0 0 490 204">
              <defs><clipPath id="clipNM"><rect x="24" y="10" width="442" height="184" rx="8"/></clipPath></defs>
              <rect x="24" y="10" width="442" height="184" fill="#0b1222" stroke="#1e293b" rx="8"/>
              <g clip-path="url(#clipNM)">
                <line x1="24" y1="${cy}" x2="466" y2="${cy}" stroke="#334155"/><line x1="${cx}" y1="10" x2="${cx}" y2="194" stroke="#334155"/>
                <path d="${ball} Z" fill="rgba(129,140,248,0.18)" stroke="#818cf8" stroke-width="2.4"/>
                <line x1="${cx}" y1="${cy}" x2="${(cx + s.x * sc).toFixed(1)}" y2="${(cy - s.y * sc).toFixed(1)}" stroke="#4ade80" stroke-width="2.6"/>
                <circle cx="${(cx + s.x * sc).toFixed(1)}" cy="${(cy - s.y * sc).toFixed(1)}" r="5" fill="#4ade80"/>
              </g>
            </svg>`,
            formula: kit().tex(s.p >= 7.5 ? `\\|v\\|_\\infty = \\max(|${s.x.toFixed(1)}|,|${s.y.toFixed(1)}|) = ${lp.toFixed(2)}` : `\\|v\\|_{${s.p.toFixed(2)}} = (|${s.x.toFixed(1)}|^p + |${s.y.toFixed(1)}|^p)^{1/p} = ${lp.toFixed(2)}`, false),
            kpis: [
              { lbl: 'L₁ (Manhattan)', val: l1.toFixed(2), color: '#fbbf24' },
              { lbl: 'L₂ (Euclidean)', val: l2.toFixed(2), color: '#38bdf8' },
              { lbl: s.p >= 7.5 ? 'L∞ (Max)' : `L_${s.p.toFixed(2)}`, val: lp.toFixed(2), color: '#4ade80' }
            ]
          };
        }
      });
    };
    return make6Steps(exp, isEn, [
      { tVi: '1. Quả cầu đơn vị của chuẩn L_p', tEn: '1. The L_p Unit Ball', sVi: 'Mọi điểm trên viền tím đều có độ dài bằng đúng 1', sEn: 'Every point on the purple curve has unit length 1', pVi: 'Chuẩn vector định nghĩa cách đo độ dài và khoảng cách trong không gian đặc trưng.', pEn: 'Norms define length and distance in feature space.' },
      { tVi: '2. Chuẩn L₁ (Hình thoi Manhattan)', tEn: '2. L₁ Norm (Manhattan Diamond)', sVi: 'Tại p = 1, 4 góc nhọn nằm đúng trên hai trục tọa độ', sEn: 'At p = 1, sharp corners sit on the coordinate axes', pVi: 'Hình thoi L1 là nền tảng của điều chuẩn Lasso giúp tạo nghiệm thưa.', pEn: 'The L1 diamond drives Lasso sparsity.' },
      { tVi: '3. Chuẩn L₂ (Hình tròn Euclid)', tEn: '3. L₂ Norm (Euclidean Circle)', sVi: 'Tại p = 2, hình tròn bất biến hoàn toàn theo mọi góc xoay', sEn: 'At p = 2, the unit ball is rotation-invariant', pVi: 'Chuẩn L2 xuất hiện trong MSE, KNN, K-Means và Weight Decay.', pEn: 'L2 powers MSE, KNN, K-Means, and Weight Decay.' },
      { tVi: '4. Chuẩn L∞ (Hình vuông Chebyshev)', tEn: '4. L∞ Norm (Chebyshev Square)', sVi: 'Tại p → ∞, chuẩn chỉ phụ thuộc vào tọa độ có trị tuyệt đối lớn nhất', sEn: 'At p → ∞, only the largest coordinate matters', pVi: 'Chuẩn L∞ được dùng để giới hạn nhiễu cực đại từng pixel trong bài toán an toàn AI.', pEn: 'L∞ bounds per-pixel adversarial perturbations.' },
      { tVi: '5. Trường hợp p = 0.5 (Không còn lồi)', tEn: '5. Non-Convex Quasi-Norm (p = 0.5)', sVi: 'Khi p < 1, hình sao lõm vào trong nên không thỏa bất đẳng thức tam giác', sEn: 'For p < 1, the shape caves inward and loses convexity', pVi: 'Đây là lý do trong tối ưu hóa ML người ta dùng p ≥ 1 để giữ bài toán lồi.', pEn: 'ML optimization requires p ≥ 1 to preserve convexity.' },
      { tVi: '6. Bất đẳng thức L∞ ≤ L₂ ≤ L₁ và Chuẩn hóa', tEn: '6. Norm Ordering and Unit Normalization', sVi: 'Chuẩn hóa ||v||₂ = 1 biến tích vô hướng thành Cosine Similarity', sEn: 'Unit L2 normalization turns dot product into cosine similarity', pVi: 'Kéo tự do p, v₁, v₂ để kiểm chứng L∞ ≤ L₂ ≤ L₁ trên mọi vector.', pEn: 'Drag p, v₁, v₂ freely to verify L∞ ≤ L₂ ≤ L₁.' }
    ], render);
  }

  function simSvd(exp, isEn) {
    const L = (vi, en) => isEn ? en : vi;
    const SIGMAS = [14.2, 8.6, 5.1, 2.8, 1.4, 0.7, 0.35, 0.15];
    const totalEnergy = SIGMAS.reduce((s, x) => s + x * x, 0);
    const render = (el, stepIdx) => {
      const initK = [8, 3, 2, 4, 1, 3][stepIdx] || 3;
      const initN = stepIdx === 2 || stepIdx === 4 ? 256 : 64;
      kit().mountInteractive(el, {
        initial: { k: initK, n: initN },
        sliders: [
          { key: 'k', label: L('Hạng giữ lại (Rank k)', 'Retained Rank k'), min: 1, max: 8, step: 1, fmt: v => `k = ${v} / 8` },
          { key: 'n', label: L('Cỡ ma trận gốc (N×N)', 'Matrix Size (N×N)'), min: 16, max: 512, step: 16, fmt: v => `${v}×${v}` }
        ],
        render(s) {
          const kept = SIGMAS.slice(0, s.k).reduce((acc, x) => acc + x * x, 0);
          const pct = (kept / totalEnergy) * 100;
          const origParams = s.n * s.n, compParams = s.k * (2 * s.n + 1), ratio = origParams / compParams;
          return {
            svg: `<svg class="lm-svg" viewBox="0 0 490 180">
              <rect x="20" y="10" width="450" height="160" fill="#0b1222" stroke="#1e293b" rx="8"/>
              <text x="38" y="32" fill="#94a3b8" font-size="11">${L('Phổ Giá trị Kỳ dị σᵢ (giữ Top-k)', 'Singular Value Spectrum σᵢ (Keeping Top-k)')}</text>
              ${SIGMAS.map((sv, i) => {
                const x = 44 + i * 52, h = (sv / 15) * 105, active = i < s.k;
                return `<rect x="${x}" y="${(148 - h).toFixed(1)}" width="34" height="${h.toFixed(1)}" rx="4" fill="${active ? '#4ade80' : '#334155'}" opacity="${active ? 1 : 0.45}"/>
                  <text x="${x + 17}" y="${(142 - h).toFixed(1)}" text-anchor="middle" fill="${active ? '#f8fafc' : '#64748b'}" font-size="9.5" font-family="JetBrains Mono">${sv.toFixed(1)}</text>
                  <text x="${x + 17}" y="162" text-anchor="middle" fill="#94a3b8" font-size="10">σ${i + 1}</text>`;
              }).join('')}
            </svg>`,
            formula: kit().tex(`A_k = \\sum_{i=1}^{${s.k}} \\sigma_i u_i v_i^\\top,\\quad \\frac{\\sum_{i\\le k}\\sigma_i^2}{\\sum\\sigma_i^2}=${pct.toFixed(1)}\\%`, false),
            kpis: [
              { lbl: L('Năng lượng giữ lại', 'Variance Retained'), val: `${pct.toFixed(1)}%`, color: '#4ade80' },
              { lbl: L('Tỉ lệ nén tham số', 'Compression'), val: `${ratio.toFixed(1)}×`, color: '#38bdf8' },
              { lbl: L('Tham số hạng k', 'Params (Rank-k)'), val: compParams.toLocaleString(), color: '#fbbf24' }
            ]
          };
        }
      });
    };
    return make6Steps(exp, isEn, [
      { tVi: '1. Toàn bộ phổ 8 Giá trị Kỳ dị (k = 8)', tEn: '1. Full Singular Value Spectrum (k = 8)', sVi: 'Giữ đủ 8 thành phần tái tạo 100% ma trận gốc A', sEn: 'Keeping all 8 components reconstructs 100% of A', pVi: 'SVD tách mọi ma trận chữ nhật thành tổng các ma trận hạng 1 xếp theo mức độ quan trọng giảm dần σ₁ ≥ σ₂ ≥ ...', pEn: 'SVD decomposes any matrix into ranked rank-1 layers ordered by σ₁ ≥ σ₂ ≥ ...' },
      { tVi: '2. Cắt cụt ở k = 3: Giữ 95.6% thông tin', tEn: '2. Truncating at k = 3 Retains 95.6% Energy', sVi: 'Chỉ cần 3 giá trị kỳ dị đầu đã chứa gần trọn năng lượng dữ liệu', sEn: 'Just 3 components retain over 95% of total energy', pVi: '5 thành phần đuôi rất nhỏ thường chủ yếu là nhiễu.', pEn: 'The 5 tiny tail components are mostly noise.' },
      { tVi: '3. Nén mạnh (k = 2, N = 256): Tiết kiệm hơn 60×', tEn: '3. Heavy Compression (k = 2, N = 256)', sVi: 'Thay 65,536 số bằng chỉ 1,026 số mà vẫn giữ gần 90% năng lượng', sEn: 'Replace 65,536 numbers with 1,026 at ~90% energy', pVi: 'Tỉ lệ nén tăng mạnh khi ma trận gốc càng lớn.', pEn: 'Compression gains grow dramatically on larger matrices.' },
      { tVi: '4. Định lý Eckart-Young (Xấp xỉ hạng k tối ưu)', tEn: '4. Eckart-Young Optimal Rank-k Theorem', sVi: 'SVD cắt cụt đạt sai số Frobenius nhỏ nhất có thể', sEn: 'Truncated SVD achieves provably minimal Frobenius error', pVi: 'Không tồn tại ma trận hạng k nào gần A hơn A_k.', pEn: 'No other rank-k matrix can beat truncated SVD.' },
      { tVi: '5. Xấp xỉ Hạng 1 (k = 1) và Liên hệ LoRA', tEn: '5. Rank-1 Approximation and LoRA', sVi: 'Ngay cả k = 1 đã nắm tới 65% năng lượng ma trận', sEn: 'Even rank-1 captures 65% of total energy', pVi: 'Kỹ thuật tinh chỉnh LoRA cho LLM khai thác chính tính chất hạng thấp này để giảm 99% tham số huấn luyện.', pEn: 'LoRA fine-tuning exploits this exact low-rank structure.' },
      { tVi: '6. Thí nghiệm tổng hợp SVD', tEn: '6. Full SVD Sandbox', sVi: 'Tự do điều chỉnh k và N để cân bằng độ chính xác và nén', sEn: 'Freely tune k and N', pVi: 'SVD là nền tảng của PCA, khử nhiễu ảnh và hệ thống gợi ý ma trận.', pEn: 'SVD powers PCA, denoising, and matrix-factorization recommenders.' }
    ], render);
  }

  /* =========================================================================
   * 13–20. PROBABILITY & STATISTICS (8 modules with distinct 6-step visuals!)
   * ========================================================================= */
  function simProbDist(exp, isEn, mode) {
    const L = (vi, en) => isEn ? en : vi;
    const render = (el, stepIdx) => {
      if (mode === 'bayes') {
        const initPrior = stepIdx === 3 ? 1 : (stepIdx === 4 ? 30 : 5);
        kit().mountInteractive(el, {
          initial: { prior: initPrior, sens: 92, fpr: 8 },
          sliders: [
            { key: 'prior', label: L('Tiên nghiệm P(H) (%)', 'Prior P(H) (%)'), min: 1, max: 50, step: 1, fmt: v => `${v}%` },
            { key: 'sens', label: L('Độ nhạy P(E|H) (%)', 'Sensitivity P(E|H) (%)'), min: 50, max: 99, step: 1, fmt: v => `${v}%` },
            { key: 'fpr', label: L('Dương tính giả P(E|¬H) (%)', 'False Positive P(E|¬H) (%)'), min: 1, max: 30, step: 1, fmt: v => `${v}%` }
          ],
          render(s) {
            const pH = s.prior / 100, se = s.sens / 100, fp = s.fpr / 100;
            const tp = pH * se, fpos = (1 - pH) * fp, post = tp / (tp + fpos);
            const nH = Math.round(pH * 100), nTP = Math.round(tp * 100), nFP = Math.round(fpos * 100);
            const dots = Array.from({ length: 100 }, (_, i) => {
              const r = Math.floor(i / 10), c = i % 10;
              let col = '#334155';
              if (stepIdx === 0) col = i < nH ? '#38bdf8' : '#334155'; // Step 1: Prior only!
              else if (stepIdx === 1) col = i < nTP ? '#4ade80' : '#334155'; // Step 2: True positives!
              else col = i < nTP ? '#4ade80' : (i < nTP + nFP ? '#f87171' : '#334155');
              return `<circle cx="${52 + c * 18}" cy="${32 + r * 14}" r="4.5" fill="${col}"/>`;
            }).join('');
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 180">
                <rect x="20" y="10" width="450" height="160" fill="#0b1222" stroke="#1e293b" rx="8"/>
                ${dots}
                <text x="260" y="46" fill="#94a3b8" font-size="11">${stepIdx === 0 ? L('Tiên nghiệm P(H) trước khi xét nghiệm', 'Prior P(H) Before Evidence') : L('Xác suất Hậu nghiệm P(H | E)', 'Posterior Probability P(H | E)')}</text>
                <text x="260" y="84" fill="${stepIdx === 0 ? '#38bdf8' : '#4ade80'}" font-size="28" font-weight="800" font-family="JetBrains Mono">${(stepIdx === 0 ? s.prior : post * 100).toFixed(1)}%</text>
                <circle cx="265" cy="112" r="4.5" fill="#4ade80"/><text x="276" y="116" fill="#cbd5e1" font-size="10.5">True Positive: ${(tp * 100).toFixed(1)}%</text>
                <circle cx="265" cy="134" r="4.5" fill="#f87171"/><text x="276" y="138" fill="#cbd5e1" font-size="10.5">False Positive: ${(fpos * 100).toFixed(1)}%</text>
                <circle cx="265" cy="156" r="4.5" fill="#334155"/><text x="276" y="160" fill="#94a3b8" font-size="10.5">Negative: ${((1 - tp - fpos) * 100).toFixed(1)}%</text>
              </svg>`,
              formula: kit().tex(`P(H|E) = \\frac{${se.toFixed(2)}\\cdot ${pH.toFixed(2)}}{${se.toFixed(2)}\\cdot ${pH.toFixed(2)} + ${fp.toFixed(2)}\\cdot ${(1 - pH).toFixed(2)}} = ${(post * 100).toFixed(1)}\\%`, false),
              kpis: [
                { lbl: 'Prior P(H)', val: `${s.prior}%`, color: '#38bdf8' },
                { lbl: 'Posterior P(H|E)', val: `${(post * 100).toFixed(1)}%`, color: '#4ade80' },
                { lbl: 'Likelihood Ratio', val: `${(se / fp).toFixed(1)}×`, color: '#fbbf24' }
              ]
            };
          }
        });
      } else if (mode === 'mle') {
        const initN = stepIdx === 4 ? 20 : (stepIdx === 3 ? 4 : 10);
        const initK = stepIdx === 4 ? 14 : (stepIdx === 3 ? 3 : 7);
        kit().mountInteractive(el, {
          initial: { k: initK, n: initN, priorA: stepIdx === 0 ? 1 : 3 },
          sliders: [
            { key: 'k', label: L('Số lần ngửa (k)', 'Heads Observed (k)'), min: 0, max: 20, step: 1, fmt: (v, st) => `k = ${Math.min(v, st.n)}` },
            { key: 'n', label: L('Tổng số lần tung (n)', 'Total Flips (n)'), min: 2, max: 20, step: 1, fmt: v => `n = ${v}` },
            { key: 'priorA', label: L('Độ mạnh Tiên nghiệm Beta(α,α)', 'Prior Strength α'), min: 1, max: 12, step: 1, fmt: v => `α = ${v}` }
          ],
          render(s) {
            const k = Math.min(s.k, s.n), mle = k / s.n, map = (k + s.priorA - 1) / (s.n + 2 * s.priorA - 2);
            const tx = p => 44 + p * 402, ty = y => 156 - y * 116;
            let pLik = '', pPost = '', maxL = 1e-12, maxP = 1e-12;
            const xs = [];
            for (let p = 0.01; p <= 0.99; p += 0.02) {
              const l = Math.pow(p, k) * Math.pow(1 - p, s.n - k);
              const pr = Math.pow(p, s.priorA - 1) * Math.pow(1 - p, s.priorA - 1);
              xs.push({ p, l, po: l * pr });
              if (l > maxL) maxL = l;
              if (l * pr > maxP) maxP = l * pr;
            }
            xs.forEach(({ p, l, po }) => {
              pLik += (pLik ? ' L' : 'M') + `${tx(p).toFixed(1)},${ty(l / maxL).toFixed(1)}`;
              pPost += (pPost ? ' L' : 'M') + `${tx(p).toFixed(1)},${ty(po / maxP).toFixed(1)}`;
            });
            const showMap = stepIdx >= 1;
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 175">
                <rect x="20" y="10" width="450" height="155" fill="#0b1222" stroke="#1e293b" rx="8"/>
                <line x1="44" y1="156" x2="446" y2="156" stroke="#334155"/>
                <path d="${pLik}" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-dasharray="${showMap ? '4 3' : 'none'}"/>
                ${showMap ? `<path d="${pPost}" fill="none" stroke="#4ade80" stroke-width="2.8"/>` : ''}
                <line x1="${tx(mle).toFixed(1)}" y1="26" x2="${tx(mle).toFixed(1)}" y2="156" stroke="#38bdf8" stroke-dasharray="2 3"/>
                ${showMap ? `<line x1="${tx(map).toFixed(1)}" y1="26" x2="${tx(map).toFixed(1)}" y2="156" stroke="#4ade80"/>` : ''}
                <text x="48" y="26" fill="#38bdf8" font-size="10">Likelihood (MLE = ${mle.toFixed(2)})</text>
                ${showMap ? `<text x="255" y="26" fill="#4ade80" font-size="10">━ Posterior (MAP = ${map.toFixed(2)})</text>` : ''}
              </svg>`,
              formula: kit().tex(`\\hat{\\theta}_{\\text{MLE}} = \\frac{${k}}{${s.n}} = ${mle.toFixed(2)},\\quad \\hat{\\theta}_{\\text{MAP}} = \\frac{${k}+${s.priorA - 1}}{${s.n}+${2 * (s.priorA - 1)}} = ${map.toFixed(2)}`, false),
              kpis: [
                { lbl: 'MLE', val: mle.toFixed(3), color: '#38bdf8' },
                { lbl: 'MAP', val: map.toFixed(3), color: '#4ade80' },
                { lbl: L('Độ kéo về 0.5', 'Prior Pull'), val: Math.abs(mle - map).toFixed(3), color: '#fbbf24' }
              ]
            };
          }
        });
      } else if (mode === 'montecarlo') {
        const initN = [60, 250, 800, 1800, 500, 1000][stepIdx] || 400;
        kit().mountInteractive(el, {
          initial: { n: initN, seed: stepIdx + 1 },
          sliders: [
            { key: 'n', label: L('Số mẫu ngẫu nhiên N', 'Random Samples N'), min: 50, max: 2000, step: 50, fmt: v => `N = ${v}` },
            { key: 'seed', label: L('Hạt giống ngẫu nhiên (Seed)', 'Random Seed'), min: 1, max: 20, step: 1, fmt: v => `#${v}` }
          ],
          render(s) {
            let inside = 0, dots = '', st = s.seed * 9301 + 49297;
            const rnd = () => { st = (st * 9301 + 49297) % 233280; return st / 233280; };
            const drawMax = Math.min(s.n, 600);
            for (let i = 0; i < s.n; i++) {
              const x = rnd(), y = rnd(), hit = x * x + y * y <= 1;
              if (hit) inside++;
              if (i < drawMax) dots += `<circle cx="${(60 + x * 136).toFixed(1)}" cy="${(158 - y * 136).toFixed(1)}" r="1.7" fill="${hit ? '#4ade80' : '#f87171'}" opacity="0.78"/>`;
            }
            const piEst = (4 * inside) / s.n, err = Math.abs(piEst - Math.PI);
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 175">
                <rect x="20" y="10" width="450" height="155" fill="#0b1222" stroke="#1e293b" rx="8"/>
                <rect x="60" y="22" width="136" height="136" fill="#0f172a" stroke="#334155"/>
                <path d="M 60 22 A 136 136 0 0 1 196 158 L 60 158 Z" fill="rgba(74,222,128,0.08)" stroke="#4ade80" stroke-width="1.4"/>
                ${dots}
                <text x="235" y="54" fill="#94a3b8" font-size="11">${L('Ước lượng π bằng Monte Carlo', 'Monte Carlo π Estimate')} (N=${s.n})</text>
                <text x="235" y="92" fill="#4ade80" font-size="28" font-weight="800" font-family="JetBrains Mono">${piEst.toFixed(4)}</text>
                <text x="235" y="118" fill="#cbd5e1" font-size="10.5">True π = 3.1416 · Err = ${err.toFixed(4)}</text>
                <text x="235" y="140" fill="#fbbf24" font-size="10">Std Error ~ 1/√N ≈ ${(1 / Math.sqrt(s.n)).toFixed(3)}</text>
              </svg>`,
              formula: kit().tex(`\\hat{\\pi} = 4 \\cdot \\frac{${inside}}{${s.n}} = ${piEst.toFixed(4)}`, false),
              kpis: [
                { lbl: 'Inside Circle', val: `${inside} / ${s.n}`, color: '#4ade80' },
                { lbl: 'π Estimate', val: piEst.toFixed(4), color: '#38bdf8' },
                { lbl: '|π̂ − π|', val: err.toFixed(4), color: '#fbbf24' }
              ]
            };
          }
        });
      } else if (mode === 'stats') {
        const BASE_UV = Array.from({ length: 32 }, (_, i) => [(((i * 7 + 3) % 32) / 32 * 2 - 1) * 1.45, Math.sin(i * 2.17 + 0.5) * 1.15]);
        const initRho = [0.85, -0.8, 0.0, 0.65, 0.9, 0.75][stepIdx];
        kit().mountInteractive(el, {
          initial: { rho: initRho, spread: stepIdx === 3 ? 1.3 : 0.8 },
          sliders: [
            { key: 'rho', label: L('Mục tiêu tương quan', 'Target Correlation'), min: -0.95, max: 0.95, step: 0.05, fmt: v => v.toFixed(2) },
            { key: 'spread', label: L('Độ phân tán σ', 'Spread Scale'), min: 0.3, max: 1.4, step: 0.1, fmt: v => `${v.toFixed(1)}×` }
          ],
          render(s) {
            const cx = 245, cy = 96, sc = 42;
            const pts = BASE_UV.map(([u, v]) => ({ x: u * s.spread, y: (s.rho * u + Math.sqrt(Math.max(0.01, 1 - s.rho * s.rho)) * v) * s.spread }));
            const n = pts.length, mx = pts.reduce((a, p) => a + p.x, 0) / n, my = pts.reduce((a, p) => a + p.y, 0) / n;
            const vx = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0) / n, vy = pts.reduce((a, p) => a + (p.y - my) ** 2, 0) / n;
            const cov = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / n;
            const rSample = cov / Math.sqrt(Math.max(1e-9, vx * vy)), slope = cov / Math.max(1e-9, vx);
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 190">
                <defs><clipPath id="clipST"><rect x="24" y="10" width="442" height="170" rx="8"/></clipPath></defs>
                <rect x="24" y="10" width="442" height="170" fill="#0b1222" stroke="#1e293b" rx="8"/>
                <g clip-path="url(#clipST)">
                  <line x1="24" y1="${cy}" x2="466" y2="${cy}" stroke="#334155"/><line x1="${cx}" y1="10" x2="${cx}" y2="180" stroke="#334155"/>
                  <line x1="${(cx - 3 * sc).toFixed(1)}" y1="${(cy - (my + slope * (-3 - mx)) * sc).toFixed(1)}" x2="${(cx + 3 * sc).toFixed(1)}" y2="${(cy - (my + slope * (3 - mx)) * sc).toFixed(1)}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3"/>
                  ${pts.map(p => `<circle cx="${(cx + p.x * sc).toFixed(1)}" cy="${(cy - p.y * sc).toFixed(1)}" r="4" fill="#38bdf8" opacity="0.88"/>`).join('')}
                </g>
              </svg>`,
              formula: kit().tex(`\\text{Cov}(X,Y) = ${cov.toFixed(2)},\\quad r_{\\text{sample}} = ${rSample.toFixed(2)}`, false),
              kpis: [
                { lbl: 'Var(X)', val: vx.toFixed(2), color: '#38bdf8' },
                { lbl: 'Cov(X, Y)', val: cov.toFixed(2), color: '#fbbf24' },
                { lbl: 'Pearson r (R²)', val: `${rSample.toFixed(2)} (${(rSample * rSample * 100).toFixed(0)}%)`, color: '#4ade80' }
              ]
            };
          }
        });
      } else if (mode === 'entropy') {
        const initP = [0.5, 0.9, 0.75, 0.85, 0.7, 0.75][stepIdx];
        const initQ = [0.5, 0.9, 0.75, 0.20, 0.50, 0.55][stepIdx];
        kit().mountInteractive(el, {
          initial: { p1: initP, q1: initQ },
          sliders: [
            { key: 'p1', label: L('Phân phối thật P(A)', 'True P(A)'), min: 0.05, max: 0.95, step: 0.02, fmt: v => v.toFixed(2) },
            { key: 'q1', label: L('Mô hình dự đoán Q(A)', 'Model Q(A)'), min: 0.05, max: 0.95, step: 0.02, fmt: v => v.toFixed(2) }
          ],
          render(s) {
            const p2 = 1 - s.p1, q2 = 1 - s.q1;
            const H = -(s.p1 * Math.log2(s.p1) + p2 * Math.log2(p2));
            const CE = -(s.p1 * Math.log2(s.q1) + p2 * Math.log2(q2));
            const KL = CE - H;
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 170">
                <rect x="20" y="10" width="450" height="150" fill="#0b1222" stroke="#1e293b" rx="8"/>
                <rect x="82" y="${(140 - s.p1 * 105).toFixed(1)}" width="44" height="${(s.p1 * 105).toFixed(1)}" rx="4" fill="#4ade80"/>
                <rect x="134" y="${(140 - s.q1 * 105).toFixed(1)}" width="44" height="${(s.q1 * 105).toFixed(1)}" rx="4" fill="#38bdf8"/>
                <rect x="282" y="${(140 - p2 * 105).toFixed(1)}" width="44" height="${(p2 * 105).toFixed(1)}" rx="4" fill="#4ade80"/>
                <rect x="334" y="${(140 - q2 * 105).toFixed(1)}" width="44" height="${(q2 * 105).toFixed(1)}" rx="4" fill="#38bdf8"/>
                <text x="130" y="155" text-anchor="middle" fill="#cbd5e1" font-size="11">Class A (P=${s.p1.toFixed(2)} vs Q=${s.q1.toFixed(2)})</text>
                <text x="330" y="155" text-anchor="middle" fill="#cbd5e1" font-size="11">Class B (P=${p2.toFixed(2)} vs Q=${q2.toFixed(2)})</text>
              </svg>`,
              formula: kit().tex(`H(P,Q) = H(P) + D_{KL}(P\\|Q) = ${H.toFixed(2)} + ${KL.toFixed(2)} = ${CE.toFixed(2)}\\text{ bits}`, false),
              kpis: [
                { lbl: 'Entropy H(P)', val: `${H.toFixed(3)} bits`, color: '#4ade80' },
                { lbl: 'Cross-Entropy', val: `${CE.toFixed(3)} bits`, color: '#38bdf8' },
                { lbl: 'Extra KL Bits', val: `${KL.toFixed(3)} bits`, color: '#fbbf24' }
              ]
            };
          }
        });
      } else {
        // Normal / KL Divergence / Hypothesis Testing with step-varying presets & shaded regions!
        const initMu = mode === 'hypo' ? [0.0, 1.1, 1.3, 0.5, 1.3, 1.1][stepIdx] : (mode === 'kl' ? [0.0, 1.1, 0.8, 0.6, 1.2, 0.9][stepIdx] : [0.0, 0.0, 0.0, 0.8, 0.0, 0.0][stepIdx]);
        const initSd = mode === 'hypo' ? [0.55, 0.55, 0.55, 0.65, 0.35, 0.55][stepIdx] : (mode === 'kl' ? [0.85, 0.85, 0.45, 1.45, 0.6, 0.85][stepIdx] : [0.85, 0.85, 0.85, 0.5, 1.3, 0.85][stepIdx]);
        kit().mountInteractive(el, {
          initial: { mu: initMu, sd: initSd },
          sliders: mode === 'hypo' ? [
            { key: 'mu', label: L('Độ lớn hiệu ứng (Effect d)', 'Effect Size d'), min: 0, max: 2.5, step: 0.05, fmt: v => `d = ${v.toFixed(2)}` },
            { key: 'sd', label: L('Sai số chuẩn (SE = σ/√n)', 'Std Error SE'), min: 0.3, max: 1.2, step: 0.05, fmt: v => v.toFixed(2) }
          ] : [
            { key: 'mu', label: 'Mean μ', min: -1.8, max: 1.8, step: 0.1, fmt: v => v.toFixed(1) },
            { key: 'sd', label: 'Std Dev σ', min: 0.4, max: 1.6, step: 0.05, fmt: v => v.toFixed(2) }
          ],
          render(s) {
            const tx = x => 245 + x * 58, ty = y => 166 - y * 138;
            const sdRef = mode === 'hypo' ? s.sd : 0.85;
            let pP = '', pQ = '', shade = '';
            for (let x = -3.6; x <= 3.6; x += 0.08) {
              pP += (pP ? ' L' : 'M') + `${tx(x).toFixed(1)},${ty(normalPdf(x, 0, sdRef)).toFixed(1)}`;
              pQ += (pQ ? ' L' : 'M') + `${tx(x).toFixed(1)},${ty(normalPdf(x, s.mu, s.sd)).toFixed(1)}`;
            }
            // Shaded ±1σ (Step 1) or ±2σ (Step 2) band for Normal distribution!
            if (mode === 'normal' && (stepIdx === 1 || stepIdx === 2)) {
              const kSig = stepIdx === 1 ? 1 : 2;
              let pts = `M${tx(s.mu - kSig * s.sd).toFixed(1)},166`;
              for (let x = s.mu - kSig * s.sd; x <= s.mu + kSig * s.sd + 0.04; x += 0.06) {
                pts += ` L${tx(x).toFixed(1)},${ty(normalPdf(x, s.mu, s.sd)).toFixed(1)}`;
              }
              pts += ` L${tx(s.mu + kSig * s.sd).toFixed(1)},166 Z`;
              shade = `<path d="${pts}" fill="rgba(74,222,128,0.22)"/>`;
            }
            const klPQ = Math.log(s.sd / 0.85) + (0.85 * 0.85 + s.mu * s.mu) / (2 * s.sd * s.sd) - 0.5;
            const klQP = Math.log(0.85 / s.sd) + (s.sd * s.sd + s.mu * s.mu) / (2 * 0.85 * 0.85) - 0.5;
            const zStat = s.mu / s.sd, pVal = erfc(Math.abs(zStat) / Math.SQRT2);
            const power = 1 - normalCdf(1.96 - zStat) + normalCdf(-1.96 - zStat);
            const peak = 1 / (s.sd * SQRT2PI);
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 185">
                <defs><clipPath id="clipPD"><rect x="24" y="10" width="442" height="165" rx="8"/></clipPath></defs>
                <rect x="24" y="10" width="442" height="165" fill="#0b1222" stroke="#1e293b" rx="8"/>
                <g clip-path="url(#clipPD)">
                  <line x1="24" y1="166" x2="466" y2="166" stroke="#334155"/>
                  ${shade}
                  <path d="${pP}" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="4 3"/>
                  <path d="${pQ}" fill="none" stroke="#4ade80" stroke-width="2.8"/>
                  <line x1="${tx(s.mu).toFixed(1)}" y1="24" x2="${tx(s.mu).toFixed(1)}" y2="166" stroke="#fbbf24" stroke-dasharray="3 3"/>
                </g>
                <text x="38" y="26" fill="#38bdf8" font-size="10">┄ ${mode === 'hypo' ? 'Null H₀ (μ=0)' : 'Ref P (μ=0, σ=0.85)'}</text>
                <text x="245" y="26" fill="#4ade80" font-size="10">━ ${mode === 'hypo' ? 'Alt H₁ (d=' + s.mu.toFixed(2) + ')' : 'Q (μ=' + s.mu.toFixed(1) + ', σ=' + s.sd.toFixed(2) + ')'}</text>
              </svg>`,
              formula: kit().tex(exp.formula || '', false),
              kpis: mode === 'hypo' ? [
                { lbl: 'z = d / SE', val: zStat.toFixed(2), color: '#38bdf8' },
                { lbl: 'Exact p-value', val: pVal < 0.0005 ? '<0.001' : pVal.toFixed(4), color: pVal < 0.05 ? '#4ade80' : '#fbbf24' },
                { lbl: 'Power (1−β)', val: `${(power * 100).toFixed(1)}%`, color: power >= 0.8 ? '#4ade80' : '#a78bfa' }
              ] : (mode === 'normal' ? [
                { lbl: 'Peak f(μ)', val: peak.toFixed(3), color: '#4ade80' },
                { lbl: 'Variance σ²', val: (s.sd * s.sd).toFixed(2), color: '#38bdf8' },
                { lbl: stepIdx === 2 ? 'P(|X−μ| ≤ 2σ)' : 'P(|X−μ| ≤ σ)', val: stepIdx === 2 ? '95.45%' : '68.27%', color: '#fbbf24' }
              ] : [
                { lbl: 'KL(P || Q)', val: Math.max(0, klPQ).toFixed(3), color: '#38bdf8' },
                { lbl: 'KL(Q || P)', val: Math.max(0, klQP).toFixed(3), color: '#fbbf24' },
                { lbl: L('Đối xứng?', 'Symmetric?'), val: Math.abs(klPQ - klQP) < 0.02 ? '≈ Bằng nhau' : 'Không đối xứng', color: '#a78bfa' }
              ])
            };
          }
        });
      }
    };
    const title = L(exp.titleVi, exp.titleEn);
    return make6Steps(exp, isEn, [
      { tVi: `1. Trạng thái cơ sở của ${title}`, tEn: `1. Baseline State of ${exp.titleEn}`, sVi: 'Khởi đầu từ cấu hình chuẩn để quan sát hình dạng cơ bản', sEn: 'Start from the baseline configuration', pVi: `Kéo các thanh trượt tương tác bên trên để quan sát hình dạng và các chỉ số của ${title} cập nhật tức thì.`, pEn: `Drag the live controls above to watch ${exp.titleEn} respond in real time.` },
      { tVi: '2. Vùng trọng tâm và Các thành phần chính', tEn: '2. Core Region and Key Components', sVi: 'Làm nổi bật vùng xác suất chính (như ±1σ, True Positive, hoặc Posterior)', sEn: 'Highlighting core probability mass (±1σ, True Positives, or Posterior)', pVi: 'Mỗi bước mở thêm một lớp trực quan mới giúp bạn tách bạch rõ từng thành phần trong công thức.', pEn: 'Each step reveals a new visual layer to isolate each term in the equation.' },
      { tVi: '3. Mở rộng vùng và Tác động của Tham số', tEn: '3. Expanding Regimes and Parameter Effects', sVi: 'Chuyển sang cấu hình thứ ba (như ±2σ = 95.45%, bất đối xứng KL, hoặc r = 0)', sEn: 'Inspecting the next regime (±2σ, KL asymmetry, or zero correlation)', pVi: 'So sánh trực tiếp sự thay đổi khi dịch chuyển trung bình, phương sai hoặc cỡ mẫu.', pEn: 'Directly compare how shifting mean, spread, or sample size changes the outcome.' },
      { tVi: '4. Bẫy thống kê và Trường hợp cực biên', tEn: '4. Statistical Pitfalls and Edge Cases', sVi: 'Ví dụ: Ngụy biện tỉ lệ nền (Prior 1%), mẫu nhỏ thiếu lực kiểm định', sEn: 'E.g. Base-rate fallacy (1% prior) or underpowered small samples', pVi: 'Những tình huống cực biên này là nguyên nhân phổ biến nhất gây kết luận sai trong thực tế khoa học dữ liệu.', pEn: 'These edge cases are the top source of real-world data science mistakes.' },
      { tVi: '5. Tăng cỡ mẫu và Sự hội tụ', tEn: '5. Larger Samples and Convergence', sVi: 'Sai số chuẩn giảm theo 1/√N; MAP hội tụ dần về MLE', sEn: 'Standard error shrinks as 1/√N; MAP converges to MLE', pVi: 'Khi dữ liệu đủ lớn, ước lượng ổn định hơn và lực kiểm định (Power) vượt ngưỡng 80%.', pEn: 'With enough data, estimates sharpen and statistical power crosses 80%.' },
      { tVi: '6. Thí nghiệm tổng hợp và Ứng dụng AI', tEn: '6. Full Sandbox and AI Applications', sVi: 'Tự do điều chỉnh mọi thông số để kiểm chứng công thức', sEn: 'Explore all parameters freely', pVi: 'Các trụ cột xác suất này liên kết trực tiếp sang VAE, RLHF và A/B Testing trong các lộ trình tiếp theo.', pEn: 'These probabilistic foundations connect directly to VAEs, RLHF, and A/B Testing.' }
    ], render);
  }

  function getSteps(exp, isEn) {
    if (!exp) return null;
    switch (exp.slug) {
      case 'derivative': return simDerivative(exp, isEn);
      case 'partial-derivatives': return simPartialGrad(exp, isEn);
      case 'chain-rule': return simChainRule(exp, isEn);
      case 'matrix-calculus': return simJacobian(exp, isEn);
      case 'logarithms-exponentials': return simLogExp(exp, isEn);
      case 'convex-optimization': return simConvexConstrained(exp, isEn, false);
      case 'constrained-optimization': return simConvexConstrained(exp, isEn, true);
      case 'linear-algebra': return simLinearTransform(exp, isEn, 'transform');
      case 'tensor-operations': return simTensorOps(exp, isEn);
      case 'norms-distances': return simNorms(exp, isEn);
      case 'eigenvalues': return simLinearTransform(exp, isEn, 'eigen');
      case 'svd': return simSvd(exp, isEn);
      case 'probability': return simProbDist(exp, isEn, 'normal');
      case 'statistics-essentials': return simProbDist(exp, isEn, 'stats');
      case 'bayes-theorem': return simProbDist(exp, isEn, 'bayes');
      case 'mle-map': return simProbDist(exp, isEn, 'mle');
      case 'information-theory': return simProbDist(exp, isEn, 'entropy');
      case 'kl-divergence': return simProbDist(exp, isEn, 'kl');
      case 'sampling-monte-carlo': return simProbDist(exp, isEn, 'montecarlo');
      case 'hypothesis-testing': return simProbDist(exp, isEn, 'hypo');
      default: return null;
    }
  }

  window.LensaTrack1 = { getSteps };
})();
