/* =========================================================================
 * INTERACTIVE VISUAL SIMULATIONS FOR TRACKS 2, 3, 4 & 5
 * (js/ml/lensa-tracks-2-5.js)
 *   - Domain-accurate 6-step progressive interactive simulations
 *   - Track 2: Core ML (Classic ML, Evaluation, Data & Features)
 *   - Track 3: Deep Learning (Training, Architectures, Computer Vision)
 *   - Track 4: LLMs & Generative AI (NLP I, NLP II, GenAI)
 *   - Track 5: AI Engineering (LLM Training, LLM Serving, ML in Production)
 *   - Bilingual VI / EN, KaTeX live formulas, 60fps interactive controls
 * ========================================================================= */
(function () {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const kit = () => window.LensaKit;
  const sig = z => 1 / (1 + Math.exp(-clamp(z, -20, 20)));

  function make6Steps(exp, isEn, defs, renderInteractive) {
    const L = (vi, en) => isEn ? en : vi;
    return defs.map((d, idx) => ({
      title: L(d.tVi, d.tEn),
      sub: L(d.sVi, d.sEn),
      caption: L(d.cVi || 'Kéo các thanh trượt hoặc chọn chế độ để quan sát mô phỏng cập nhật trực tiếp.', d.cEn || 'Drag sliders or toggle modes to inspect live simulation updates.'),
      prose: L(d.pVi, d.pEn),
      render(el) { renderInteractive(el, idx); }
    }));
  }

  /* =========================================================================
   * TRACK 2: CORE ML SIMULATIONS
   * ========================================================================= */

  // 2A. Classification vs Regression / Decision Trees / KNN / SVM / K-Means / Ensembles / PCA
  function simClassicML(exp, isEn, mode) {
    const L = (vi, en) => isEn ? en : vi;
    const render = (el, stepIdx) => {
      if (mode === 'knn') {
        const initK = [1, 3, 5, 7, 11, 5][stepIdx];
        const initQx = [245, 225, 255, 270, 240, 250][stepIdx];
        const pts = [
          [110, 82, 0], [135, 130, 0], [160, 96, 0], [182, 152, 0], [195, 78, 0],
          [215, 118, 0], [230, 148, 0], [148, 168, 0], [175, 58, 0], [208, 88, 0],
          [282, 108, 1], [305, 74, 1], [326, 134, 1], [352, 92, 1], [374, 146, 1],
          [395, 86, 1], [338, 168, 1], [295, 154, 1], [268, 82, 1], [256, 132, 1]
        ];
        kit().mountInteractive(el, {
          initial: { k: initK, qx: initQx, metric: stepIdx === 4 ? 'l1' : 'l2' },
          pills: [{ key: 'metric', items: [{ value: 'l2', label: 'Euclidean (L2)' }, { value: 'l1', label: 'Manhattan (L1)' }] }],
          sliders: [
            { key: 'k', label: L('Số láng giềng K', 'Neighbors K'), min: 1, max: 15, step: 2, fmt: v => `K = ${v}` },
            { key: 'qx', label: L('Tọa độ điểm truy vấn x', 'Query point x'), min: 130, max: 360, step: 5, fmt: v => `x = ${((v - 50) / 38).toFixed(1)}` }
          ],
          render(s) {
            const qy = 112;
            const dists = pts.map((p, i) => ({
              i, p,
              d: s.metric === 'l2' ? Math.hypot(p[0] - s.qx, p[1] - qy) : (Math.abs(p[0] - s.qx) + Math.abs(p[1] - qy))
            })).sort((a, b) => a.d - b.d);
            const nn = dists.slice(0, s.k);
            const nnSet = new Set(nn.map(n => n.i));
            const rad = nn[nn.length - 1].d;
            const votes1 = nn.filter(n => n.p[2] === 1).length;
            const votes0 = s.k - votes1;
            const pred = votes1 > votes0 ? 1 : 0;
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 210">
                <rect x="30" y="14" width="430" height="182" rx="8" fill="#0b1222" stroke="#1e293b"/>
                ${s.metric === 'l2'
                  ? `<circle cx="${s.qx}" cy="${qy}" r="${rad.toFixed(1)}" fill="rgba(129,140,248,0.12)" stroke="#818cf8" stroke-width="1.8" stroke-dasharray="4 3"/>`
                  : `<polygon points="${s.qx},${(qy - rad).toFixed(1)} ${(s.qx + rad).toFixed(1)},${qy} ${s.qx},${(qy + rad).toFixed(1)} ${(s.qx - rad).toFixed(1)},${qy}" fill="rgba(129,140,248,0.12)" stroke="#818cf8" stroke-width="1.8" stroke-dasharray="4 3"/>`}
                ${nn.map(n => `<line x1="${s.qx}" y1="${qy}" x2="${n.p[0]}" y2="${n.p[1]}" stroke="${n.p[2] ? '#fbbf24' : '#38bdf8'}" stroke-width="1.3" opacity="0.65"/>`).join('')}
                ${pts.map((p, i) => {
                  const hi = nnSet.has(i);
                  return p[2]
                    ? `<circle cx="${p[0]}" cy="${p[1]}" r="${hi ? 6.2 : 4.5}" fill="#fbbf24" stroke="${hi ? '#f8fafc' : '#020617'}" stroke-width="${hi ? 2 : 1.2}"/>`
                    : `<rect x="${p[0] - (hi ? 5.5 : 4)}" y="${p[1] - (hi ? 5.5 : 4)}" width="${hi ? 11 : 8}" height="${hi ? 11 : 8}" rx="1.5" fill="#38bdf8" stroke="${hi ? '#f8fafc' : '#020617'}" stroke-width="${hi ? 2 : 1.2}"/>`;
                }).join('')}
                <circle cx="${s.qx}" cy="${qy}" r="7" fill="${pred ? '#fbbf24' : '#38bdf8'}" stroke="#f8fafc" stroke-width="2.4"/>
                <text x="${s.qx}" y="${qy - 12}" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">Query</text>
              </svg>`,
              formula: kit().tex(`\\hat{y}(x) = \\text{mode}\\{\\mathcal{N}_{${s.k}}(x)\\} \\Rightarrow ${pred ? '\\text{Class B (Cam)}' : '\\text{Class A (Xanh)}'}`, false),
              kpis: [
                { lbl: L('Phiếu lớp Xanh', 'Blue votes'), val: `${votes0} / ${s.k}`, color: '#38bdf8' },
                { lbl: L('Phiếu lớp Cam', 'Amber votes'), val: `${votes1} / ${s.k}`, color: '#fbbf24' },
                { lbl: L('Dự đoán cuối', 'Prediction'), val: pred ? L('Lớp Cam', 'Amber') : L('Lớp Xanh', 'Blue'), color: pred ? '#fbbf24' : '#38bdf8' }
              ]
            };
          }
        });
        return;
      }

      if (mode === 'svm') {
        const initC = [1, 1, 5, 0.2, 2, 1.5][stepIdx];
        const initShift = [0, 12, 0, -6, 0, 4][stepIdx];
        const pts = [
          [112, 68, 0], [140, 118, 0], [162, 74, 0], [185, 148, 0], [198, 92, 0], [208, 126, 0],
          [286, 86, 1], [302, 134, 1], [326, 72, 1], [348, 142, 1], [372, 98, 1], [392, 152, 1]
        ];
        kit().mountInteractive(el, {
          initial: { C: initC, shift: initShift, kernel: stepIdx === 4 ? 'rbf' : 'linear' },
          pills: [{ key: 'kernel', items: [{ value: 'linear', label: 'Linear Margin' }, { value: 'rbf', label: 'RBF Kernel' }] }],
          sliders: [
            { key: 'C', label: L('Hệ số phạt C', 'Penalty C'), min: 0.1, max: 10, step: 0.1, fmt: v => `C = ${v.toFixed(1)}` },
            { key: 'shift', label: L('Dịch chuyển siêu phẳng', 'Hyperplane bias b'), min: -35, max: 35, step: 1, fmt: v => `b = ${v > 0 ? '+' : ''}${v}` }
          ],
          render(s) {
            const cx = 246 + s.shift;
            const halfM = clamp(42 / Math.pow(s.C, 0.35), 14, 62);
            const rx = 68 + halfM * 0.5, ry = 62, ecx = 172 + s.shift * 0.5, ecy = 108;
            const sv = s.kernel === 'linear'
              ? pts.filter(p => Math.abs(p[0] - cx) <= halfM + 10)
              : pts.filter(p => {
                  const rNorm = Math.hypot((p[0] - ecx) / rx, (p[1] - ecy) / ry);
                  return Math.abs(rNorm - 1) <= 0.24;
                });
            const viol = s.kernel === 'linear'
              ? pts.filter(p => (p[2] === 0 && p[0] > cx - halfM) || (p[2] === 1 && p[0] < cx + halfM)).length
              : pts.filter(p => {
                  const inside = Math.hypot((p[0] - ecx) / rx, (p[1] - ecy) / ry) < 1;
                  return (p[2] === 0 && !inside) || (p[2] === 1 && inside);
                }).length;
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 210">
                <defs><clipPath id="clipSvm"><rect x="30" y="14" width="430" height="182" rx="8"/></clipPath></defs>
                <rect x="30" y="14" width="430" height="182" rx="8" fill="#0b1222" stroke="#1e293b"/>
                <g clip-path="url(#clipSvm)">
                  ${s.kernel === 'linear' ? `
                    <rect x="30" y="14" width="${Math.max(0, cx - 30).toFixed(1)}" height="182" fill="rgba(56,189,248,0.08)"/>
                    <rect x="${cx.toFixed(1)}" y="14" width="${Math.max(0, 460 - cx).toFixed(1)}" height="182" fill="rgba(251,191,36,0.08)"/>
                    <rect x="${(cx - halfM).toFixed(1)}" y="14" width="${(2 * halfM).toFixed(1)}" height="182" fill="rgba(74,222,128,0.10)"/>
                    <line x1="${(cx - halfM).toFixed(1)}" y1="14" x2="${(cx - halfM).toFixed(1)}" y2="196" stroke="#4ade80" stroke-width="1.6" stroke-dasharray="5 3"/>
                    <line x1="${(cx + halfM).toFixed(1)}" y1="14" x2="${(cx + halfM).toFixed(1)}" y2="196" stroke="#4ade80" stroke-width="1.6" stroke-dasharray="5 3"/>
                    <line x1="${cx.toFixed(1)}" y1="14" x2="${cx.toFixed(1)}" y2="196" stroke="#818cf8" stroke-width="2.6"/>
                  ` : `
                    <ellipse cx="${(172 + s.shift * 0.5).toFixed(1)}" cy="108" rx="${(68 + halfM * 0.5).toFixed(1)}" ry="62" fill="rgba(56,189,248,0.14)" stroke="#818cf8" stroke-width="2.4"/>
                    <ellipse cx="${(172 + s.shift * 0.5).toFixed(1)}" cy="108" rx="${(82 + halfM * 0.65).toFixed(1)}" ry="74" fill="none" stroke="#4ade80" stroke-width="1.5" stroke-dasharray="5 3"/>
                  `}
                  ${pts.map(p => {
                    const isSv = sv.includes(p);
                    return (isSv ? `<circle cx="${p[0]}" cy="${p[1]}" r="9.5" fill="none" stroke="#4ade80" stroke-width="1.6"/>` : '') +
                      (p[2]
                        ? `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#fbbf24" stroke="#020617" stroke-width="1.2"/>`
                        : `<rect x="${p[0] - 4.5}" y="${p[1] - 4.5}" width="9" height="9" rx="1.5" fill="#38bdf8" stroke="#020617" stroke-width="1.2"/>`);
                  }).join('')}
                </g>
                <text x="${clamp(cx, 95, 395).toFixed(1)}" y="30" text-anchor="middle" fill="#4ade80" font-size="10">Margin 2/‖w‖ = ${(halfM * 2 / 30).toFixed(2)}</text>
              </svg>`,
              formula: kit().tex(s.kernel === 'rbf' ? 'K(x,x\') = \\exp(-\\gamma\\|x-x\'\\|^2)' : '\\min_{w,b} \\frac{1}{2}\\|w\\|^2 + C\\sum_i \\xi_i', false),
              kpis: [
                { lbl: L('Độ rộng lề 2/‖w‖', 'Margin width'), val: (halfM * 2 / 30).toFixed(2), color: '#4ade80' },
                { lbl: L('Số Vector hỗ trợ', 'Support Vectors'), val: `${sv.length}`, color: '#818cf8' },
                { lbl: L('Điểm vi phạm lề (ξ>0)', 'Margin violations'), val: `${viol}`, color: viol ? '#fbbf24' : '#4ade80' }
              ]
            };
          }
        });
        return;
      }

      if (mode === 'kmeans') {
        const initK = [2, 3, 3, 4, 3, 3][stepIdx];
        const initIter = [0, 1, 2, 4, 5, 5][stepIdx];
        const raw = [
          [110, 75], [128, 95], [102, 112], [140, 68], [135, 118], [118, 86],
          [242, 145], [262, 162], [228, 166], [256, 134], [272, 152], [238, 138],
          [358, 72], [380, 92], [346, 102], [374, 64], [392, 82], [362, 88]
        ];
        const COLS = ['#38bdf8', '#fbbf24', '#4ade80', '#f472b6'];
        kit().mountInteractive(el, {
          initial: { k: initK, iter: initIter },
          sliders: [
            { key: 'k', label: L('Số cụm K', 'Clusters K'), min: 2, max: 4, step: 1, fmt: v => `K = ${v}` },
            { key: 'iter', label: L('Vòng lặp Lloyd', 'Lloyd iteration'), min: 0, max: 5, step: 1, fmt: v => `t = ${v}` }
          ],
          render(s) {
            let cents = [[185, 110], [295, 110], [240, 62], [330, 155]].slice(0, s.k).map(c => [...c]);
            let assign = raw.map(() => 0);
            for (let it = 0; it <= s.iter; it++) {
              assign = raw.map(p => {
                let best = 0, bd = 1e9;
                cents.forEach((c, ci) => { const d = Math.hypot(p[0] - c[0], p[1] - c[1]); if (d < bd) { bd = d; best = ci; } });
                return best;
              });
              if (it < s.iter) {
                cents = cents.map((c, ci) => {
                  const grp = raw.filter((_, i) => assign[i] === ci);
                  if (!grp.length) return c;
                  return [grp.reduce((a, p) => a + p[0], 0) / grp.length, grp.reduce((a, p) => a + p[1], 0) / grp.length];
                });
              }
            }
            const inertia = raw.reduce((acc, p, i) => {
              const c = cents[assign[i]];
              return acc + ((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2) / 1000;
            }, 0);
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 210">
                <rect x="30" y="14" width="430" height="182" rx="8" fill="#0b1222" stroke="#1e293b"/>
                ${raw.map((p, i) => {
                  const c = cents[assign[i]];
                  return `<line x1="${p[0]}" y1="${p[1]}" x2="${c[0].toFixed(1)}" y2="${c[1].toFixed(1)}" stroke="${COLS[assign[i]]}" stroke-width="1" opacity="0.35"/>`;
                }).join('')}
                ${raw.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${COLS[assign[i]]}" stroke="#020617" stroke-width="1.2"/>`).join('')}
                ${cents.map((c, ci) => `
                  <circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="9" fill="#0f172a" stroke="${COLS[ci]}" stroke-width="2.5"/>
                  <text x="${c[0].toFixed(1)}" y="${(c[1] + 3.5).toFixed(1)}" text-anchor="middle" fill="${COLS[ci]}" font-size="10" font-weight="700">μ${ci + 1}</text>
                `).join('')}
              </svg>`,
              formula: kit().tex(`J = \\sum_{k=1}^{${s.k}}\\sum_{x\\in C_k}\\|x-\\mu_k\\|^2 = ${inertia.toFixed(1)}`, false),
              kpis: [
                { lbl: L('Số cụm K', 'Clusters K'), val: `${s.k}`, color: '#38bdf8' },
                { lbl: L('Vòng lặp', 'Iteration'), val: `t = ${s.iter}`, color: '#a78bfa' },
                { lbl: L('Độ quán tính (Inertia)', 'WCSS Inertia'), val: inertia.toFixed(1), color: '#4ade80' }
              ]
            };
          }
        });
        return;
      }

      if (mode === 'dtree' || mode === 'forest' || mode === 'boosting' || mode === 'stacking') {
        const initSplit = [245, 220, 260, 235, 245, 250][stepIdx];
        const initDepth = [1, 1, 2, 3, 2, 3][stepIdx];
        const pts = [
          [85, 65, 0], [115, 110, 0], [145, 80, 0], [170, 145, 0], [195, 72, 0], [210, 128, 0],
          [275, 55, 1], [310, 68, 1], [345, 58, 1], [395, 75, 1], [415, 92, 1],
          [285, 145, 0], [330, 162, 0], [375, 152, 0], [410, 168, 0]
        ];
        kit().mountInteractive(el, {
          initial: { sx: initSplit, sy: 112, depth: initDepth },
          sliders: [
            { key: 'sx', label: L('Ngưỡng tách x₁', 'Split threshold x₁'), min: 140, max: 350, step: 5, fmt: v => `x₁ = ${((v - 30) / 43).toFixed(1)}` },
            { key: 'depth', label: mode === 'boosting' ? L('Số vòng Boosting M', 'Boosting rounds M') : L('Độ sâu / Số cây', 'Depth / Trees'), min: 1, max: 4, step: 1, fmt: v => `${v}` }
          ],
          render(s) {
            const left = pts.filter(p => p[0] < s.sx);
            const right = pts.filter(p => p[0] >= s.sx);
            const gini = arr => {
              if (!arr.length) return 0;
              const p1 = arr.filter(p => p[2] === 1).length / arr.length;
              return 1 - p1 * p1 - (1 - p1) * (1 - p1);
            };
            const gRoot = gini(pts);
            const gSplit = (left.length * gini(left) + right.length * gini(right)) / pts.length;
            const gain = Math.max(0, gRoot - gSplit);
            const maj = arr => arr.filter(p => p[2] === 1).length >= arr.length / 2 ? 1 : 0;
            let correct = 0;
            const lMaj = maj(left);
            correct += left.filter(p => p[2] === lMaj).length;
            if (s.depth >= 2) {
              const rTop = right.filter(p => p[1] < s.sy);
              const rBot = right.filter(p => p[1] >= s.sy);
              const rtMaj = maj(rTop), rbMaj = maj(rBot);
              correct += rTop.filter(p => p[2] === rtMaj).length + rBot.filter(p => p[2] === rbMaj).length;
            } else {
              const rMaj = maj(right);
              correct += right.filter(p => p[2] === rMaj).length;
            }
            const trainAcc = (correct / pts.length) * 100;
            const valAcc = clamp(trainAcc - (s.depth > 3 ? 8 : 3) + (mode === 'forest' || mode === 'boosting' ? 3 : 0), 50, 98);
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 210">
                <rect x="30" y="14" width="430" height="182" rx="8" fill="#0b1222" stroke="#1e293b"/>
                <rect x="30" y="14" width="${s.sx - 30}" height="182" fill="rgba(56,189,248,0.10)"/>
                <rect x="${s.sx}" y="14" width="${460 - s.sx}" height="${s.depth >= 2 ? s.sy - 14 : 182}" fill="rgba(251,191,36,0.12)"/>
                ${s.depth >= 2 ? `<rect x="${s.sx}" y="${s.sy}" width="${460 - s.sx}" height="${196 - s.sy}" fill="rgba(56,189,248,0.10)"/>` : ''}
                <line x1="${s.sx}" y1="14" x2="${s.sx}" y2="196" stroke="#818cf8" stroke-width="2.4"/>
                ${s.depth >= 2 ? `<line x1="${s.sx}" y1="${s.sy}" x2="460" y2="${s.sy}" stroke="#f472b6" stroke-width="2.2" stroke-dasharray="5 3"/>` : ''}
                ${s.depth >= 3 ? `<line x1="${Math.min(440, s.sx + 80)}" y1="14" x2="${Math.min(440, s.sx + 80)}" y2="${s.sy}" stroke="#4ade80" stroke-width="1.6" stroke-dasharray="3 3"/>` : ''}
                ${pts.map(p => p[2]
                  ? `<circle cx="${p[0]}" cy="${p[1]}" r="5.2" fill="#fbbf24" stroke="#020617" stroke-width="1.2"/>`
                  : `<rect x="${p[0] - 4.6}" y="${p[1] - 4.6}" width="9.2" height="9.2" rx="1.6" fill="#38bdf8" stroke="#020617" stroke-width="1.2"/>`
                ).join('')}
              </svg>`,
              formula: kit().tex(exp.formula || 'G = 1 - \\sum_k p_k^2', false),
              kpis: [
                { lbl: L('Gini giảm (Info Gain)', 'Impurity Gain'), val: gain.toFixed(3), color: '#4ade80' },
                { lbl: 'Train Acc', val: `${trainAcc.toFixed(1)}%`, color: '#38bdf8' },
                { lbl: 'Val Acc', val: `${valAcc.toFixed(1)}%`, color: valAcc >= 88 ? '#4ade80' : '#fbbf24' }
              ]
            };
          }
        });
        return;
      }

      // PCA / Dimensionality Reduction / Classification vs Regression
      kit().mountInteractive(el, {
        initial: { angle: [0, 28, 34, 90, 34, 34][stepIdx], proj: stepIdx >= 2 ? 1 : 0 },
        pills: [{ key: 'proj', toggle: true, items: [{ value: 1, labelOn: L('Đang chiếu xuống PC1', 'Projecting onto PC1'), labelOff: L('Hiện hình chiếu PC1', 'Show PC1 projection') }] }],
        sliders: [{ key: 'angle', label: L('Góc trục chính θ', 'Principal axis angle θ'), min: -45, max: 135, step: 2, fmt: v => `${v}°` }],
        render(s) {
          const rad = (s.angle * Math.PI) / 180;
          const ux = Math.cos(rad), uy = -Math.sin(rad);
          const pts = Array.from({ length: 18 }, (_, i) => {
            const t = -1.7 + (i / 17) * 3.4;
            const n = Math.sin(i * 4.1) * 0.38;
            const x = t * Math.cos(0.58) - n * Math.sin(0.58);
            const y = t * Math.sin(0.58) + n * Math.cos(0.58);
            return [245 + x * 90, 108 - y * 68];
          });
          const projs = pts.map(([x, y]) => {
            const dx = x - 245, dy = y - 108;
            const dot = dx * ux + dy * uy;
            return { px: 245 + dot * ux, py: 108 + dot * uy, dot, err: (dx - dot * ux) ** 2 + (dy - dot * uy) ** 2 };
          });
          const varRet = projs.reduce((a, p) => a + p.dot * p.dot, 0);
          const varErr = projs.reduce((a, p) => a + p.err, 0);
          const ratio = (varRet / (varRet + varErr)) * 100;
          return {
            svg: `<svg class="lm-svg" viewBox="0 0 490 210">
              <defs><clipPath id="clipPca"><rect x="30" y="14" width="430" height="182" rx="8"/></clipPath></defs>
              <rect x="30" y="14" width="430" height="182" rx="8" fill="#0b1222" stroke="#1e293b"/>
              <g clip-path="url(#clipPca)">
                <line x1="${(245 - ux * 210).toFixed(1)}" y1="${(108 - uy * 210).toFixed(1)}" x2="${(245 + ux * 210).toFixed(1)}" y2="${(108 + uy * 210).toFixed(1)}" stroke="#4ade80" stroke-width="2.4"/>
                ${s.proj ? pts.map((p, i) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${projs[i].px.toFixed(1)}" y2="${projs[i].py.toFixed(1)}" stroke="#f87171" stroke-width="1.2" stroke-dasharray="3 2" opacity="0.7"/>`).join('') : ''}
                ${pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="#38bdf8"/>`).join('')}
                ${s.proj ? projs.map(p => `<circle cx="${p.px.toFixed(1)}" cy="${p.py.toFixed(1)}" r="3.6" fill="#4ade80"/>`).join('') : ''}
              </g>
            </svg>`,
            formula: kit().tex(exp.formula || 'Z = X W_k', false),
            kpis: [
              { lbl: L('Phương sai giữ lại', 'Explained Variance'), val: `${ratio.toFixed(1)}%`, color: ratio > 85 ? '#4ade80' : '#fbbf24' },
              { lbl: L('Sai số tái tạo', 'Reconstruction Loss'), val: `${(100 - ratio).toFixed(1)}%`, color: '#f87171' },
              { lbl: L('Góc tối ưu PC1', 'Optimal Angle'), val: '≈ 33°', color: '#38bdf8' }
            ]
          };
        }
      });
    };

    const T = L(exp.titleVi, exp.titleEn);
    return make6Steps(exp, isEn, [
      { tVi: `1. Bài toán và Dữ liệu của ${T}`, tEn: `1. Problem Geometry of ${exp.titleEn}`, sVi: 'Quan sát phân bố điểm dữ liệu trong không gian đặc trưng 2D', sEn: 'Inspecting how observations sit in 2D feature space', pVi: `${T} tìm quy luật phân tách hoặc cấu trúc ẩn trực tiếp từ tọa độ đặc trưng mà không cần mạng nơ-ron sâu.`, pEn: `${exp.titleEn} discovers decision structure or latent axes directly in feature space.` },
      { tVi: '2. Cơ chế ra quyết định cốt lõi', tEn: '2. Core Decision Mechanism', sVi: 'Tương tác với ngưỡng tách, lề margin hoặc bán kính lân cận', sEn: 'Manipulate the split threshold, margin, or neighborhood', pVi: 'Mỗi sự dịch chuyển nhỏ của tham số làm thay đổi ngay vùng quyết định và các điểm biên quan trọng.', pEn: 'Small parameter adjustments immediately shift the decision surface and boundary points.' },
      { tVi: '3. Đánh đổi Độ phức tạp và Tổng quát hóa', tEn: '3. Complexity vs Generalization Tradeoff', sVi: 'So sánh cấu hình đơn giản với cấu hình quá bám sát nhiễu', sEn: 'Comparing smooth boundaries against over-complex fits', pVi: 'Tham số quá khắt khe (K nhỏ, C lớn, độ sâu lớn) giúp đúng 100% tập train nhưng dễ sai trên dữ liệu mới.', pEn: 'Overly aggressive settings fit training noise at the expense of validation accuracy.' },
      { tVi: '4. Độ đo khoảng cách và Bất biến tỉ lệ', tEn: '4. Geometry, Distance and Scaling', sVi: 'Chuyển đổi giữa các metric hoặc kernel phi tuyến', sEn: 'Switching metrics, kernels, or projection axes', pVi: 'Chuẩn hóa đặc trưng và chọn đúng khoảng cách (L1/L2, RBF) quyết định trực tiếp chất lượng mô hình.', pEn: 'Feature scaling and metric/kernel choice directly shape the geometry of the solution.' },
      { tVi: '5. Các trường hợp biên và Điểm ngoại lai', tEn: '5. Edge Cases and Outliers', sVi: 'Kiểm tra độ nhạy của thuật toán trước nhiễu và điểm biên', sEn: 'Testing algorithm robustness against boundary noise', pVi: 'Quan sát cách các điểm gần biên (Support Vectors hoặc láng giềng sát ranh) chi phối kết quả.', pEn: 'Watch how boundary points govern stability and error rates.' },
      { tVi: '6. Phòng thí nghiệm tổng hợp', tEn: '6. Full Interactive Sandbox', sVi: 'Tự do tinh chỉnh mọi tham số và đối chiếu các chỉ số KPI', sEn: 'Freely tune all controls and verify live KPIs', pVi: `Bạn đã nắm vững trực giác hình học của ${T} — hãy thử so sánh với các mô hình khác trong Track 2.`, pEn: `You now have full geometric intuition for ${exp.titleEn}.` }
    ], render);
  }

  // 2B. Model Evaluation (ROC/F1, Bias-Variance, K-Fold, Learning Curves, Curse of Dim, Imbalance, Calibration, Data Drift)
  function simEvaluation(exp, isEn, variant) {
    const L = (vi, en) => isEn ? en : vi;
    const render = (el, stepIdx) => {
      if (variant === 'roc' || variant === 'imbalance' || variant === 'calib') {
        const initThr = [0.5, 0.3, 0.72, 0.5, 0.42, 0.5][stepIdx];
        const initSep = variant === 'imbalance' ? 1.8 : 2.1;
        kit().mountInteractive(el, {
          initial: { thr: initThr, sep: initSep },
          sliders: [
            { key: 'thr', label: L('Ngưỡng phân loại τ', 'Decision threshold τ'), min: 0.1, max: 0.9, step: 0.02, fmt: v => `τ = ${v.toFixed(2)}` },
            { key: 'sep', label: L('Độ tách biệt hai lớp', 'Class separation'), min: 0.6, max: 3.4, step: 0.1, fmt: v => v.toFixed(1) }
          ],
          render(s) {
            const tpr = clamp(sig((0.55 - s.thr) * 5.2 + s.sep * 0.7), 0.02, 0.99);
            const fpr = clamp(sig((0.45 - s.thr) * 5.2 - s.sep * 0.9), 0.01, 0.96);
            const prev = variant === 'imbalance' ? 0.08 : 0.5;
            const tp = tpr * prev, fp = fpr * (1 - prev), fn = (1 - tpr) * prev;
            const prec = tp / (tp + fp + 1e-6);
            const f1 = (2 * prec * tpr) / (prec + tpr + 1e-6);
            let rocPath = '';
            for (let t = 0.98; t >= 0.02; t -= 0.04) {
              const rTpr = clamp(sig((0.55 - t) * 5.2 + s.sep * 0.7), 0.01, 0.99);
              const rFpr = clamp(sig((0.45 - t) * 5.2 - s.sep * 0.9), 0.01, 0.99);
              rocPath += (rocPath ? ' L' : 'M') + `${(56 + rFpr * 370).toFixed(1)},${(184 - rTpr * 158).toFixed(1)}`;
            }
            const cx = 56 + fpr * 370, cy = 184 - tpr * 158;
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 210">
                <rect x="56" y="20" width="370" height="164" rx="6" fill="#0b1222" stroke="#1e293b"/>
                <line x1="56" y1="184" x2="426" y2="20" stroke="#334155" stroke-dasharray="4 3"/>
                <path d="${rocPath}" fill="none" stroke="#38bdf8" stroke-width="2.8"/>
                <line x1="${cx.toFixed(1)}" y1="184" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#fbbf24" stroke-dasharray="3 3"/>
                <line x1="56" y1="${cy.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#4ade80" stroke-dasharray="3 3"/>
                <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6.5" fill="#f8fafc" stroke="#818cf8" stroke-width="2.5"/>
                <text x="241" y="202" text-anchor="middle" fill="#94a3b8" font-size="10.5">False Positive Rate (FPR)</text>
                <text x="20" y="104" text-anchor="middle" fill="#94a3b8" font-size="10.5" transform="rotate(-90 20 104)">True Positive Rate (Recall)</text>
              </svg>`,
              formula: kit().tex(exp.formula || 'F_1 = \\frac{2\\cdot\\text{Prec}\\cdot\\text{Rec}}{\\text{Prec}+\\text{Rec}}', false),
              kpis: [
                { lbl: 'Precision', val: `${(prec * 100).toFixed(1)}%`, color: '#38bdf8' },
                { lbl: 'Recall (TPR)', val: `${(tpr * 100).toFixed(1)}%`, color: '#4ade80' },
                { lbl: 'F1 Score', val: f1.toFixed(3), color: '#fbbf24' }
              ]
            };
          }
        });
        return;
      }

      if (variant === 'curse') {
        kit().mountInteractive(el, {
          initial: { dim: [2, 3, 5, 10, 25, 50][stepIdx] },
          sliders: [{ key: 'dim', label: L('Số chiều không gian d', 'Dimensions d'), min: 1, max: 60, step: 1, fmt: v => `d = ${v}` }],
          render(s) {
            const bars = [1, 2, 3, 5, 10, 20, 40, 60];
            const volRatio = d => Math.pow(Math.PI, d / 2) / (Math.pow(2, d) * gammaApprox(d / 2 + 1));
            const curVol = volRatio(s.dim);
            const ptsNeeded = Math.min(1e12, Math.pow(3, s.dim));
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 205">
                <rect x="28" y="14" width="434" height="176" rx="8" fill="#0b1222" stroke="#1e293b"/>
                ${bars.map((d, i) => {
                  const v = clamp(volRatio(d), 0.002, 1);
                  const h = Math.max(4, v * 130);
                  const x = 48 + i * 50;
                  const hi = Math.abs(d - s.dim) <= (d >= 20 ? 8 : 1);
                  return `<rect x="${x}" y="${(162 - h).toFixed(1)}" width="34" height="${h.toFixed(1)}" rx="4" fill="${hi ? '#f472b6' : '#38bdf8'}"/>
                    <text x="${x + 17}" y="180" text-anchor="middle" fill="#94a3b8" font-size="10">d=${d}</text>`;
                }).join('')}
                <text x="245" y="32" text-anchor="middle" fill="#f8fafc" font-size="10.5">${L('Tỉ lệ thể tích hình cầu nội tiếp hình lập phương theo số chiều d', 'Inscribed Hypersphere / Hypercube Volume Ratio by Dimension d')}</text>
              </svg>`,
              formula: kit().tex(`\\frac{V_{\\text{ball}}(${s.dim})}{V_{\\text{cube}}(${s.dim})} \\approx ${curVol < 0.0001 ? curVol.toExponential(1) : curVol.toFixed(4)}`, false),
              kpis: [
                { lbl: L('Số chiều d', 'Dimension d'), val: `${s.dim}`, color: '#f472b6' },
                { lbl: L('Thể tích lõi', 'Core Volume'), val: curVol < 0.0001 ? '<0.01%' : `${(curVol * 100).toFixed(2)}%`, color: '#38bdf8' },
                { lbl: L('Mẫu lưới 3^d', 'Grid samples 3^d'), val: ptsNeeded > 1e6 ? ptsNeeded.toExponential(1) : Math.round(ptsNeeded).toLocaleString(), color: '#fbbf24' }
              ]
            };
          }
        });
        return;
      }

      if (variant === 'kfold' || variant === 'split') {
        kit().mountInteractive(el, {
          initial: { k: [5, 5, 5, 10, 5, 5][stepIdx], fold: stepIdx % 5 },
          sliders: [
            { key: 'k', label: L('Số phần K-Fold', 'Number of folds K'), min: 3, max: 10, step: 1, fmt: v => `K = ${v}` },
            { key: 'fold', label: L('Lần lặp Validation', 'Active Val Fold'), min: 0, max: 9, step: 1, fmt: (v, st) => `Fold ${(v % st.k) + 1}` }
          ],
          render(s) {
            const active = s.fold % s.k;
            const foldW = 410 / s.k;
            const scores = Array.from({ length: s.k }, (_, i) => 0.86 + Math.sin(i * 1.9 + s.k) * 0.045);
            const mean = scores.reduce((a, b) => a + b, 0) / s.k;
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 190">
                <rect x="28" y="14" width="434" height="162" rx="8" fill="#0b1222" stroke="#1e293b"/>
                <text x="245" y="38" text-anchor="middle" fill="#94a3b8" font-size="11">${L(`Lần lặp ${active + 1}/${s.k}: Fold ${active + 1} làm Validation, ${s.k - 1} fold còn lại làm Train`, `Split ${active + 1}/${s.k}: Fold ${active + 1} is Validation, remaining ${s.k - 1} are Train`)}</text>
                ${Array.from({ length: s.k }, (_, i) => {
                  const isVal = i === active;
                  const x = 40 + i * foldW;
                  return `<rect x="${(x + 2).toFixed(1)}" y="58" width="${(foldW - 4).toFixed(1)}" height="54" rx="6" fill="${isVal ? '#fbbf24' : '#38bdf8'}" opacity="${isVal ? 0.95 : 0.72}"/>
                    <text x="${(x + foldW / 2).toFixed(1)}" y="89" text-anchor="middle" fill="#020617" font-size="11" font-weight="700">${isVal ? 'VAL' : `F${i + 1}`}</text>
                    <text x="${(x + foldW / 2).toFixed(1)}" y="132" text-anchor="middle" fill="${isVal ? '#fbbf24' : '#94a3b8'}" font-size="10">${(scores[i] * 100).toFixed(1)}%</text>`;
                }).join('')}
              </svg>`,
              formula: kit().tex(`\\text{CV}_{${s.k}} = \\frac{1}{${s.k}}\\sum_{k=1}^{${s.k}} \\text{Score}_k = ${(mean * 100).toFixed(2)}\\%`, false),
              kpis: [
                { lbl: L('Tỉ lệ Train / Val', 'Train / Val Ratio'), val: `${Math.round(((s.k - 1) / s.k) * 100)}% / ${Math.round((1 / s.k) * 100)}%`, color: '#38bdf8' },
                { lbl: L('Điểm Fold hiện tại', 'Active Fold Acc'), val: `${(scores[active] * 100).toFixed(1)}%`, color: '#fbbf24' },
                { lbl: L('Trung bình CV', 'Mean CV Score'), val: `${(mean * 100).toFixed(2)}%`, color: '#4ade80' }
              ]
            };
          }
        });
        return;
      }

      // Bias-Variance / Overfitting / Learning Curves / Data Drift / Feature Selection
      kit().mountInteractive(el, {
        initial: { comp: [2, 5, 9, 5, 7, 5][stepIdx], data: [30, 50, 50, 85, 60, 75][stepIdx] },
        sliders: [
          { key: 'comp', label: variant === 'drift' ? L('Mức trôi dạt phân phối', 'Distribution shift') : L('Độ phức tạp mô hình', 'Model complexity'), min: 1, max: 10, step: 1, fmt: v => `${v}` },
          { key: 'data', label: L('Kích thước dữ liệu (N)', 'Training samples (N)'), min: 10, max: 100, step: 5, fmt: v => `${v}k` }
        ],
        render(s) {
          const tx = c => 46 + ((c - 1) / 9) * 398;
          const ty = e => 176 - clamp(e, 0, 1) * 145;
          let biasP = '', varP = '', totP = '';
          for (let c = 1; c <= 10; c += 0.25) {
            const b2 = 0.62 * Math.exp(-0.42 * (c - 1));
            const vr = (0.04 + 0.008 * Math.pow(c, 2.05)) * (55 / (s.data + 15));
            const tot = b2 + vr + 0.06;
            biasP += (biasP ? ' L' : 'M') + `${tx(c).toFixed(1)},${ty(b2).toFixed(1)}`;
            varP += (varP ? ' L' : 'M') + `${tx(c).toFixed(1)},${ty(vr).toFixed(1)}`;
            totP += (totP ? ' L' : 'M') + `${tx(c).toFixed(1)},${ty(tot).toFixed(1)}`;
          }
          const bNow = 0.62 * Math.exp(-0.42 * (s.comp - 1));
          const vNow = (0.04 + 0.008 * Math.pow(s.comp, 2.05)) * (55 / (s.data + 15));
          const tNow = bNow + vNow + 0.06;
          return {
            svg: `<svg class="lm-svg" viewBox="0 0 490 205">
              <defs><clipPath id="clipBv"><rect x="46" y="18" width="398" height="158" rx="6"/></clipPath></defs>
              <rect x="46" y="18" width="398" height="158" rx="6" fill="#0b1222" stroke="#1e293b"/>
              <g clip-path="url(#clipBv)">
                <path d="${biasP}" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5 3"/>
                <path d="${varP}" fill="none" stroke="#f472b6" stroke-width="2.2" stroke-dasharray="4 3"/>
                <path d="${totP}" fill="none" stroke="#4ade80" stroke-width="2.8"/>
                <line x1="${tx(s.comp).toFixed(1)}" y1="18" x2="${tx(s.comp).toFixed(1)}" y2="176" stroke="#fbbf24" stroke-dasharray="3 3"/>
                <circle cx="${tx(s.comp).toFixed(1)}" cy="${ty(tNow).toFixed(1)}" r="6" fill="#f8fafc" stroke="#4ade80" stroke-width="2.4"/>
              </g>
              <text x="64" y="34" fill="#38bdf8" font-size="10">┄ Bias²</text>
              <text x="128" y="34" fill="#f472b6" font-size="10">┄ Variance</text>
              <text x="214" y="34" fill="#4ade80" font-size="10">━ Total Test Error</text>
            </svg>`,
            formula: kit().tex(exp.formula || '\\text{Err} = \\text{Bias}^2 + \\text{Var} + \\sigma^2', false),
            kpis: [
              { lbl: 'Bias²', val: bNow.toFixed(3), color: '#38bdf8' },
              { lbl: 'Variance', val: vNow.toFixed(3), color: '#f472b6' },
              { lbl: L('Tổng sai số Test', 'Total Test Error'), val: tNow.toFixed(3), color: tNow < 0.36 ? '#4ade80' : '#fbbf24' }
            ]
          };
        }
      });
    };

    const T = L(exp.titleVi, exp.titleEn);
    return make6Steps(exp, isEn, [
      { tVi: `1. Thước đo cốt lõi của ${T}`, tEn: `1. Core Metric of ${exp.titleEn}`, sVi: 'Thiết lập đường chuẩn đánh giá trước khi tinh chỉnh mô hình', sEn: 'Establishing the baseline evaluation signal', pVi: `Độ chính xác đơn thuần (Accuracy) thường đánh lừa khi dữ liệu mất cân bằng hoặc quá khớp — ${T} cho cái nhìn trung thực hơn.`, pEn: `Raw accuracy often misleads; ${exp.titleEn} exposes true generalization performance.` },
      { tVi: '2. Tác động của Ngưỡng và Độ phức tạp', tEn: '2. Threshold and Complexity Sensitivity', sVi: 'Dịch chuyển thanh trượt để quan sát điểm cân bằng tối ưu', sEn: 'Slide the control to observe the optimal operating point', pVi: 'Mỗi sự thay đổi làm dịch chuyển tức thì điểm hoạt động trên đường cong đánh giá.', pEn: 'Every adjustment moves the live operating point along the evaluation curve.' },
      { tVi: '3. Nhận diện vùng Dưới khớp và Quá khớp', tEn: '3. Spotting Underfitting vs Overfitting', sVi: 'Khi nào cần tăng năng lực mô hình, khi nào cần thêm dữ liệu?', sEn: 'Knowing when to add capacity vs more data', pVi: 'Nếu lỗi Train và Val cùng cao → Bias cao; nếu Train thấp nhưng Val tăng vọt → Variance cao.', pEn: 'High train + val error signals high bias; a wide train-val gap signals high variance.' },
      { tVi: '4. Ảnh hưởng của Cỡ mẫu và Chia tập', tEn: '4. Sample Size and Split Stability', sVi: 'Tăng dữ liệu giúp kéo đường Variance xuống mạnh mẽ', sEn: 'More training data compresses variance significantly', pVi: 'Kiểm định chéo K-Fold giúp tận dụng tối đa dữ liệu và giảm phương sai của phép đo.', pEn: 'K-Fold cross-validation reduces estimate noise across limited datasets.' },
      { tVi: '5. Cạm bẫy rò rỉ dữ liệu và Mất cân bằng', tEn: '5. Data Leakage and Imbalance Traps', sVi: 'Tránh rò rỉ thông tin từ tập Test vào quá trình chuẩn hóa', sEn: 'Preventing leakage and misleading accuracy on skewed classes', pVi: 'Luôn fit bộ chuẩn hóa chỉ trên tập Train và dùng PR-AUC / F1 khi lớp dương hiếm.', pEn: 'Always fit scalers on train folds only and track F1 / PR-AUC on imbalanced targets.' },
      { tVi: '6. Tinh chỉnh tổng hợp', tEn: '6. Full Evaluation Sandbox', sVi: 'Kết hợp toàn bộ thông số để tìm điểm ngọt (sweet spot)', sEn: 'Combine all controls to locate the sweet spot', pVi: 'Quy trình đánh giá vững chắc là nền tảng bắt buộc trước khi bước sang mạng học sâu ở Track 3.', pEn: 'Solid evaluation discipline is essential before training deep networks in Track 3.' }
    ], render);
  }

  function gammaApprox(z) {
    if (z === 0.5) return Math.sqrt(Math.PI);
    if (z === 1) return 1;
    if (z > 1) return (z - 1) * gammaApprox(z - 1);
    return Math.sqrt(Math.PI);
  }

  /* =========================================================================
   * TRACK 3: DEEP LEARNING SIMULATIONS
   * ========================================================================= */
  function simDeepLearning(exp, isEn, variant) {
    const L = (vi, en) => isEn ? en : vi;
    const render = (el, stepIdx) => {
      if (variant === 'activation') {
        const ACTS = {
          relu: { name: 'ReLU', f: x => Math.max(0, x), df: x => (x > 0 ? 1 : 0), tex: '\\text{ReLU}(z)=\\max(0,z)' },
          gelu: { name: 'GELU', f: x => 0.5 * x * (1 + Math.tanh(0.79788456 * (x + 0.044715 * x * x * x))), df: x => { const u = 0.79788456 * (x + 0.044715 * x * x * x); const th = Math.tanh(u); const du = 0.79788456 * (1 + 3 * 0.044715 * x * x); return 0.5 * (1 + th) + 0.5 * x * (1 - th * th) * du; }, tex: '\\text{GELU}(z)=z\\Phi(z)' },
          sigmoid: { name: 'Sigmoid', f: x => sig(x), df: x => sig(x) * (1 - sig(x)), tex: '\\sigma(z)=\\frac{1}{1+e^{-z}}' },
          tanh: { name: 'Tanh', f: x => Math.tanh(x), df: x => 1 - Math.tanh(x) ** 2, tex: '\\tanh(z)=\\frac{e^z-e^{-z}}{e^z+e^{-z}}' }
        };
        const initAct = ['relu', 'sigmoid', 'tanh', 'gelu', 'relu', 'gelu'][stepIdx];
        kit().mountInteractive(el, {
          initial: { act: initAct, z: stepIdx === 4 ? -2.2 : 1.1 },
          pills: [{ key: 'act', items: Object.keys(ACTS).map(k => ({ value: k, label: ACTS[k].name })) }],
          sliders: [{ key: 'z', label: L('Đầu vào tiền kích hoạt z', 'Pre-activation z'), min: -4, max: 4, step: 0.1, fmt: v => `z = ${v.toFixed(1)}` }],
          render(s) {
            const A = ACTS[s.act];
            const tx = x => 36 + ((x + 4.2) / 8.4) * 418;
            const ty = y => 136 - y * 34;
            let pF = '', pD = '';
            for (let x = -4; x <= 4.01; x += 0.1) {
              pF += (pF ? ' L' : 'M') + `${tx(x).toFixed(1)},${ty(clamp(A.f(x), -1.6, 3.4)).toFixed(1)}`;
              pD += (pD ? ' L' : 'M') + `${tx(x).toFixed(1)},${ty(clamp(A.df(x), -0.5, 2)).toFixed(1)}`;
            }
            const fv = A.f(s.z), dv = A.df(s.z);
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 205">
                <defs><clipPath id="clipAct"><rect x="30" y="14" width="430" height="176" rx="8"/></clipPath></defs>
                <rect x="30" y="14" width="430" height="176" rx="8" fill="#0b1222" stroke="#1e293b"/>
                <g clip-path="url(#clipAct)">
                  <line x1="30" y1="${ty(0)}" x2="460" y2="${ty(0)}" stroke="#334155"/>
                  <line x1="${tx(0)}" y1="14" x2="${tx(0)}" y2="190" stroke="#334155"/>
                  <path d="${pD}" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3"/>
                  <path d="${pF}" fill="none" stroke="#38bdf8" stroke-width="2.8"/>
                  <circle cx="${tx(s.z).toFixed(1)}" cy="${ty(clamp(fv, -1.6, 3.4)).toFixed(1)}" r="5.5" fill="#4ade80" stroke="#020617" stroke-width="1.5"/>
                </g>
                <text x="42" y="30" fill="#38bdf8" font-size="10">━ f(z) = ${A.name}</text>
                <text x="170" y="30" fill="#fbbf24" font-size="10">┄ f'(z) (${L('Đạo hàm', 'Derivative')})</text>
              </svg>`,
              formula: kit().tex(A.tex, false),
              kpis: [
                { lbl: 'f(z)', val: fv.toFixed(3), color: '#38bdf8' },
                { lbl: "f'(z) Gradient", val: dv.toFixed(3), color: dv < 0.05 ? '#f87171' : '#4ade80' },
                { lbl: L('Trạng thái', 'Regime'), val: dv < 0.05 ? L('Bão hòa / Chết', 'Saturated / Dead') : L('Truyền gradient tốt', 'Active gradient'), color: dv < 0.05 ? '#f87171' : '#4ade80' }
              ]
            };
          }
        });
        return;
      }

      if (variant === 'reg') {
        kit().mountInteractive(el, {
          initial: { norm: stepIdx % 2 === 0 ? 'l1' : 'l2', lam: [0.3, 0.7, 1.2, 1.6, 0.9, 1.0][stepIdx] },
          pills: [{ key: 'norm', items: [{ value: 'l1', label: 'L1 (Lasso · Hình thoi)' }, { value: 'l2', label: 'L2 (Ridge · Hình tròn)' }] }],
          sliders: [{ key: 'lam', label: L('Cường độ phạt λ', 'Penalty strength λ'), min: 0.2, max: 2.2, step: 0.1, fmt: v => `λ = ${v.toFixed(1)}` }],
          render(s) {
            const R = clamp(68 / Math.sqrt(s.lam), 22, 82);
            const cx = 185, cy = 112;
            const ox = 315, oy = 64;
            const distO = Math.hypot(ox - cx, oy - cy);
            const w1 = s.norm === 'l1' ? 0 : ((ox - cx) / distO) * R;
            const w2 = s.norm === 'l1' ? R : ((cy - oy) / distO) * R;
            const hx = cx + w1, hy = cy - w2;
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 210">
                <rect x="30" y="14" width="430" height="182" rx="8" fill="#0b1222" stroke="#1e293b"/>
                <line x1="40" y1="${cy}" x2="450" y2="${cy}" stroke="#334155"/>
                <line x1="${cx}" y1="20" x2="${cx}" y2="190" stroke="#334155"/>
                ${[28, 54, 82, 112].map(r => `<ellipse cx="${ox}" cy="${oy}" rx="${r}" ry="${(r * 0.65).toFixed(1)}" fill="none" stroke="#38bdf8" stroke-width="1.3" opacity="0.55"/>`).join('')}
                <circle cx="${ox}" cy="${oy}" r="4.5" fill="#38bdf8"/><text x="${ox + 10}" y="${oy + 4}" fill="#38bdf8" font-size="10">w* (OLS)</text>
                ${s.norm === 'l1'
                  ? `<polygon points="${cx},${(cy - R).toFixed(1)} ${(cx + R).toFixed(1)},${cy} ${cx},${(cy + R).toFixed(1)} ${(cx - R).toFixed(1)},${cy}" fill="rgba(244,114,182,0.18)" stroke="#f472b6" stroke-width="2.4"/>`
                  : `<circle cx="${cx}" cy="${cy}" r="${R.toFixed(1)}" fill="rgba(74,222,128,0.16)" stroke="#4ade80" stroke-width="2.4"/>`}
                <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6" fill="#fbbf24" stroke="#020617" stroke-width="1.5"/>
                <text x="${(hx + 12).toFixed(1)}" y="${(hy - 6).toFixed(1)}" fill="#fbbf24" font-size="10" font-weight="700">${s.norm === 'l1' ? 'w₁ = 0 (Thưa!)' : 'w co nhỏ đều'}</text>
              </svg>`,
              formula: kit().tex(s.norm === 'l1' ? '\\mathcal{L}+\\lambda(\\|w_1\\|+|w_2|)' : '\\mathcal{L}+\\lambda(w_1^2+w_2^2)', false),
              kpis: [
                { lbl: 'w₁', val: (w1 / 40).toFixed(2), color: s.norm === 'l1' ? '#4ade80' : '#38bdf8' },
                { lbl: 'w₂', val: (Math.abs(w2) / 40).toFixed(2), color: '#fbbf24' },
                { lbl: L('Độ thưa (Sparsity)', 'Sparsity'), val: s.norm === 'l1' ? L('Cao (w₁ = 0)', 'Sparse (w₁ = 0)') : L('Mượt (Dense)', 'Smooth shrinkage'), color: '#f472b6' }
              ]
            };
          }
        });
        return;
      }

      if (variant === 'dropout' || variant === 'backprop' || variant === 'grad-prob' || variant === 'init' || variant === 'batchnorm') {
        kit().mountInteractive(el, {
          initial: { p: variant === 'dropout' ? [0.0, 0.2, 0.5, 0.5, 0.8, 0.3][stepIdx] : [0.9, 0.6, 1.4, 1.0, 0.5, 1.0][stepIdx], depth: [4, 6, 8, 8, 10, 8][stepIdx] },
          sliders: [
            { key: 'p', label: variant === 'dropout' ? L('Tỉ lệ tắt Dropout p', 'Dropout rate p') : L('Hệ số thang trọng số |w|', 'Weight scale |w|'), min: variant === 'dropout' ? 0 : 0.3, max: variant === 'dropout' ? 0.85 : 1.7, step: 0.05, fmt: v => v.toFixed(2) },
            { key: 'depth', label: L('Số lớp sâu L', 'Network depth L'), min: 2, max: 12, step: 1, fmt: v => `L = ${v}` }
          ],
          render(s) {
            if (variant === 'dropout') {
              const nodes = 8;
              const kept = Array.from({ length: nodes }, (_, i) => ((i * 37 + 13) % 100) / 100 >= s.p);
              const activeCnt = kept.filter(Boolean).length;
              const scale = 1 / Math.max(0.15, 1 - s.p);
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 190">
                  <rect x="28" y="14" width="434" height="162" rx="8" fill="#0b1222" stroke="#1e293b"/>
                  ${kept.map((on, i) => {
                    const x = 68 + i * 50;
                    return `<line x1="${x}" y1="45" x2="${x}" y2="145" stroke="${on ? '#4ade80' : '#334155'}" stroke-width="${on ? 2 : 1}" stroke-dasharray="${on ? 'none' : '3 3'}"/>
                      <circle cx="${x}" cy="95" r="15" fill="${on ? '#052e1c' : '#1e293b'}" stroke="${on ? '#4ade80' : '#f87171'}" stroke-width="2"/>
                      <text x="${x}" y="99" text-anchor="middle" fill="${on ? '#4ade80' : '#f87171'}" font-size="11" font-weight="700">${on ? 'ON' : '✕'}</text>`;
                  }).join('')}
                </svg>`,
                formula: kit().tex(`\\tilde{h} = \\frac{m\\odot h}{1 - ${s.p.toFixed(2)}} = ${scale.toFixed(2)}\\,(m\\odot h)`, false),
                kpis: [
                  { lbl: L('Nơ-ron hoạt động', 'Active neurons'), val: `${activeCnt} / ${nodes}`, color: '#4ade80' },
                  { lbl: L('Hệ số bù Inverted', 'Inverted scale'), val: `${scale.toFixed(2)}×`, color: '#38bdf8' },
                  { lbl: L('Tỉ lệ tắt p', 'Drop rate p'), val: `${Math.round(s.p * 100)}%`, color: '#fbbf24' }
                ]
              };
            }
            const vals = Array.from({ length: s.depth }, (_, i) => Math.pow(s.p, i));
            const maxV = Math.max(1, ...vals);
            const endG = vals[vals.length - 1];
            const status = endG < 0.08 ? L('Triệt tiêu (Vanishing)', 'Vanishing!') : (endG > 8 ? L('Bùng nổ (Exploding)', 'Exploding!') : L('Ổn định (Healthy)', 'Stable!'));
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 195">
                <rect x="28" y="14" width="434" height="166" rx="8" fill="#0b1222" stroke="#1e293b"/>
                ${vals.map((v, i) => {
                  const bw = 380 / s.depth;
                  const h = clamp((v / maxV) * 120, 4, 120);
                  const x = 54 + i * bw;
                  const col = endG < 0.08 ? '#f87171' : (endG > 8 ? '#fbbf24' : '#4ade80');
                  return `<rect x="${(x + 3).toFixed(1)}" y="${(154 - h).toFixed(1)}" width="${Math.max(8, bw - 8).toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${col}"/>
                    <text x="${(x + bw / 2).toFixed(1)}" y="170" text-anchor="middle" fill="#94a3b8" font-size="9.5">L${i + 1}</text>`;
                }).join('')}
              </svg>`,
              formula: kit().tex(`\\|\\nabla_{L_1}\\| \\propto (${s.p.toFixed(2)})^{${s.depth - 1}} = ${endG > 999 ? endG.toExponential(1) : endG.toFixed(3)}`, false),
              kpis: [
                { lbl: L('Biên độ Gradient lớp đầu', 'Layer-1 Gradient'), val: endG > 999 ? endG.toExponential(1) : endG.toFixed(3), color: endG < 0.08 || endG > 8 ? '#f87171' : '#4ade80' },
                { lbl: L('Chiều sâu mạng', 'Depth L'), val: `${s.depth} layers`, color: '#38bdf8' },
                { lbl: L('Chẩn đoán', 'Diagnosis'), val: status, color: endG < 0.08 || endG > 8 ? '#fbbf24' : '#4ade80' }
              ]
            };
          }
        });
        return;
      }

      if (variant === 'optimizers' || variant === 'lr-sched') {
        kit().mountInteractive(el, {
          initial: { opt: ['sgd', 'momentum', 'adam', 'adam', 'sgd', 'adam'][stepIdx], lr: [0.15, 0.2, 0.35, 0.5, 0.25, 0.3][stepIdx] },
          pills: [{ key: 'opt', items: [{ value: 'sgd', label: 'SGD' }, { value: 'momentum', label: 'Momentum' }, { value: 'adam', label: 'AdamW' }] }],
          sliders: [{ key: 'lr', label: L('Tốc độ học α', 'Learning rate α'), min: 0.05, max: 0.7, step: 0.05, fmt: v => `α = ${v.toFixed(2)}` }],
          render(s) {
            let x = 78, y = 162, vx = 0, vy = 0, mx = 0, my = 0, v2x = 0, v2y = 0;
            const gx0 = 385, gy0 = 96;
            const pts = [[x, y]];
            for (let t = 1; t <= 18; t++) {
              const dx = (x - gx0) * 0.08, dy = (y - gy0) * 0.42;
              if (s.opt === 'sgd') { x -= s.lr * dx * 8; y -= s.lr * dy * 8; }
              else if (s.opt === 'momentum') { vx = 0.75 * vx - s.lr * dx * 6; vy = 0.75 * vy - s.lr * dy * 4; x += vx; y += vy; }
              else {
                mx = 0.8 * mx + 0.2 * dx; my = 0.8 * my + 0.2 * dy;
                v2x = 0.9 * v2x + 0.1 * dx * dx; v2y = 0.9 * v2y + 0.1 * dy * dy;
                x -= s.lr * 36 * (mx / (Math.sqrt(v2x) + 1e-4));
                y -= s.lr * 24 * (my / (Math.sqrt(v2y) + 1e-4));
              }
              x = clamp(x, 42, 448); y = clamp(y, 26, 184);
              pts.push([x, y]);
            }
            const dist = Math.hypot(x - gx0, y - gy0);
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 205">
                <rect x="28" y="14" width="434" height="176" rx="8" fill="#0b1222" stroke="#1e293b"/>
                ${[1, 2, 3, 4].map(k => `<ellipse cx="${gx0}" cy="${gy0}" rx="${k * 76}" ry="${k * 20}" fill="none" stroke="#1e293b" stroke-width="1.4"/>`).join('')}
                <circle cx="${gx0}" cy="${gy0}" r="7" fill="#052e1c" stroke="#4ade80" stroke-width="2"/>
                <polyline points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#fbbf24" stroke-width="2.4"/>
                ${pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === pts.length - 1 ? 5.5 : 2.8}" fill="${i === pts.length - 1 ? '#4ade80' : '#818cf8'}"/>`).join('')}
              </svg>`,
              formula: kit().tex(exp.formula || 'm_t = \\beta_1 m_{t-1} + (1-\\beta_1)g_t', false),
              kpis: [
                { lbl: L('Bộ tối ưu', 'Optimizer'), val: s.opt.toUpperCase(), color: '#818cf8' },
                { lbl: L('Khoảng cách tới đáy', 'Residual Dist'), val: dist.toFixed(1), color: dist < 25 ? '#4ade80' : '#fbbf24' },
                { lbl: L('Hội tụ sau 18 bước', '18-step status'), val: dist < 25 ? L('Đã tới đáy!', 'Converged!') : L('Cần thêm bước', 'Descending'), color: dist < 25 ? '#4ade80' : '#38bdf8' }
              ]
            };
          }
        });
        return;
      }

      // Architectures & Vision: CNN / Pooling / ResNet / RNN / LSTM / VAE / GAN / Detection / Segmentation / Diffusion
      kit().mountInteractive(el, {
        initial: { pos: [0, 3, 7, 10, 14, 5][stepIdx], ctrl: [0.3, 0.5, 0.7, 0.85, 0.5, 0.65][stepIdx] },
        sliders: [
          { key: 'pos', label: variant === 'rnn' || variant === 'lstm' ? L('Bước thời gian t', 'Timestep t') : (variant === 'diffusion' ? L('Bước khử nhiễu t', 'Denoising step t') : L('Vị trí quét / Lớp', 'Kernel pos / Layer')), min: 0, max: 15, step: 1, fmt: v => `${v + 1}` },
          { key: 'ctrl', label: variant === 'lstm' ? L('Cổng quên Forget f_t', 'Forget gate f_t') : (variant === 'detect' ? L('Ngưỡng IoU', 'IoU threshold') : L('Cường độ tín hiệu', 'Signal strength')), min: 0.1, max: 1.0, step: 0.05, fmt: v => v.toFixed(2) }
        ],
        render(s) {
          if (variant === 'rnn' || variant === 'lstm') {
            const steps = ['The', 'movie', 'was', 'not', 'very', 'good'];
            const cur = s.pos % steps.length;
            const mem = Math.pow(s.ctrl, cur);
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 190">
                <rect x="24" y="14" width="442" height="162" rx="8" fill="#0b1222" stroke="#1e293b"/>
                <line x1="56" y1="62" x2="434" y2="62" stroke="#4ade80" stroke-width="3" opacity="${clamp(mem + 0.2, 0.25, 1)}"/>
                ${steps.map((w, i) => {
                  const x = 62 + i * 72;
                  const hi = i === cur;
                  return `<rect x="${x - 24}" y="78" width="48" height="36" rx="8" fill="${hi ? '#1e1b4b' : '#0f172a'}" stroke="${hi ? '#818cf8' : '#334155'}" stroke-width="${hi ? 2.4 : 1.3}"/>
                    <text x="${x}" y="100" text-anchor="middle" fill="${hi ? '#f8fafc' : '#94a3b8'}" font-size="11" font-weight="700">h${i + 1}</text>
                    <text x="${x}" y="140" text-anchor="middle" fill="${hi ? '#fbbf24' : '#64748b'}" font-size="11">${w}</text>`;
                }).join('')}
                <text x="245" y="42" text-anchor="middle" fill="#4ade80" font-size="10.5">${variant === 'lstm' ? 'Cell State Highway c_t (Forget Gate f_t = ' + s.ctrl.toFixed(2) + ')' : 'Recurrent Hidden State h_t'}</text>
              </svg>`,
              formula: kit().tex(exp.formula || 'c_t = f_t\\odot c_{t-1} + i_t\\odot\\tilde{c}_t', false),
              kpis: [
                { lbl: L('Token hiện tại', 'Current token'), val: `"${steps[cur]}"`, color: '#fbbf24' },
                { lbl: L('Ký ức còn giữ từ t=1', 'Retained memory'), val: `${(mem * 100).toFixed(1)}%`, color: mem > 0.35 ? '#4ade80' : '#f87171' },
                { lbl: L('Bước thời gian', 'Timestep'), val: `t = ${cur + 1} / 6`, color: '#38bdf8' }
              ]
            };
          }
          if (variant === 'detect' || variant === 'seg') {
            const dx = (s.pos - 7) * 5;
            const bx = 170 + dx, by = 52;
            const gx = 190, gy = 58, w = 120, h = 92;
            const ix = Math.max(0, Math.min(bx + w, gx + w) - Math.max(bx, gx));
            const iy = Math.max(0, Math.min(by + h, gy + h) - Math.max(by, gy));
            const inter = ix * iy;
            const iou = inter / (2 * w * h - inter);
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 195">
                <rect x="28" y="14" width="434" height="166" rx="8" fill="#0b1222" stroke="#1e293b"/>
                <rect x="${gx}" y="${gy}" width="${w}" height="${h}" rx="6" fill="rgba(74,222,128,0.16)" stroke="#4ade80" stroke-width="2.4"/>
                <rect x="${bx}" y="${by}" width="${w}" height="${h}" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2.4" stroke-dasharray="5 3"/>
                <text x="${gx + w / 2}" y="${gy - 8}" text-anchor="middle" fill="#4ade80" font-size="10">Ground Truth</text>
                <text x="${bx + w / 2}" y="${by + h + 16}" text-anchor="middle" fill="#38bdf8" font-size="10">Predicted Box</text>
              </svg>`,
              formula: kit().tex(`\\text{IoU} = \\frac{|A\\cap B|}{|A\\cup B|} = ${iou.toFixed(3)}`, false),
              kpis: [
                { lbl: 'IoU Score', val: iou.toFixed(3), color: iou >= s.ctrl ? '#4ade80' : '#f87171' },
                { lbl: L('Ngưỡng chấp nhận', 'Threshold'), val: s.ctrl.toFixed(2), color: '#fbbf24' },
                { lbl: L('Kết quả', 'Detection'), val: iou >= s.ctrl ? 'True Positive ✓' : 'False Positive ✕', color: iou >= s.ctrl ? '#4ade80' : '#f87171' }
              ]
            };
          }
          if (variant === 'diffusion') {
            const noise = 1 - s.pos / 15;
            const dots = Array.from({ length: 28 }, (_, i) => {
              const ang = (i / 28) * Math.PI * 2;
              const tx = 245 + Math.cos(ang) * 78;
              const ty = 104 + Math.sin(ang) * 56;
              const nx = 60 + ((i * 73) % 370);
              const ny = 28 + ((i * 41) % 150);
              return [tx * (1 - noise) + nx * noise, ty * (1 - noise) + ny * noise];
            });
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 205">
                <rect x="28" y="14" width="434" height="176" rx="8" fill="#0b1222" stroke="#1e293b"/>
                ${dots.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.8" fill="${noise < 0.25 ? '#4ade80' : '#a78bfa'}"/>`).join('')}
                <text x="245" y="34" text-anchor="middle" fill="#94a3b8" font-size="10.5">${L(`Bước khử nhiễu ${s.pos}/15 · Mức nhiễu còn lại: ${Math.round(noise * 100)}%`, `Denoising step ${s.pos}/15 · Noise level: ${Math.round(noise * 100)}%`)}</text>
              </svg>`,
              formula: kit().tex(exp.formula || 'x_t = \\sqrt{\\bar{\\alpha}_t}x_0 + \\sqrt{1-\\bar{\\alpha}_t}\\epsilon', false),
              kpis: [
                { lbl: L('Bước khử nhiễu', 'Reverse step'), val: `${s.pos} / 15`, color: '#a78bfa' },
                { lbl: L('Tỉ lệ tín hiệu √ᾱ', 'Signal √ᾱ'), val: `${Math.round((1 - noise) * 100)}%`, color: '#4ade80' },
                { lbl: L('Tỉ lệ nhiễu ε', 'Noise ε'), val: `${Math.round(noise * 100)}%`, color: '#fbbf24' }
              ]
            };
          }
          // Default Architecture: 2D Convolution / Pooling / ResNet / VAE / GAN
          const cr = Math.floor(s.pos / 4), cc = s.pos % 4;
          const grid = Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => (r === 1 || r === 4 || c === 1 || c === 4) ? 1 : 0));
          return {
            svg: `<svg class="lm-svg" viewBox="0 0 490 205">
              <rect x="24" y="14" width="442" height="176" rx="8" fill="#0b1222" stroke="#1e293b"/>
              <text x="114" y="32" text-anchor="middle" fill="#94a3b8" font-size="10.5">Input Feature (6×6)</text>
              ${grid.map((row, r) => row.map((val, c) => {
                const inW = r >= cr && r < cr + 3 && c >= cc && c < cc + 3;
                return `<rect x="${42 + c * 24}" y="${40 + r * 23}" width="21" height="21" rx="3" fill="${inW ? 'rgba(129,140,248,0.48)' : (val ? '#1e293b' : '#0f172a')}" stroke="${inW ? '#818cf8' : '#334155'}"/>`;
              }).join('')).join('')}
              <text x="255" y="112" text-anchor="middle" fill="#fbbf24" font-size="18" font-weight="700">∗ →</text>
              <text x="368" y="32" text-anchor="middle" fill="#4ade80" font-size="10.5">Feature Map (4×4)</text>
              ${Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => {
                const cur = r === cr && c === cc;
                return `<rect x="${312 + c * 28}" y="${48 + r * 28}" width="25" height="25" rx="4" fill="${cur ? '#052e1c' : '#1e293b'}" stroke="${cur ? '#4ade80' : '#334155'}" stroke-width="${cur ? 2 : 1}"/>`;
              }).join('')).join('')}
            </svg>`,
            formula: kit().tex(exp.formula || '(I*K)[i,j]=\\sum I[i+m,j+n]K[m,n]', false),
            kpis: [
              { lbl: L('Vị trí quét (r,c)', 'Position (r,c)'), val: `(${cr}, ${cc})`, color: '#818cf8' },
              { lbl: L('Độ kích hoạt', 'Activation'), val: (0.4 + s.ctrl * 0.55).toFixed(2), color: '#4ade80' },
              { lbl: L('Trường tiếp nhận', 'Receptive Field'), val: '3 × 3', color: '#fbbf24' }
            ]
          };
        }
      });
    };

    const T = L(exp.titleVi, exp.titleEn);
    return make6Steps(exp, isEn, [
      { tVi: `1. Vai trò của ${T} trong Học sâu`, tEn: `1. Role of ${exp.titleEn} in Deep Learning`, sVi: 'Giải quyết nút thắt khi mạng nơ-ron tăng chiều sâu và số tham số', sEn: 'Solving bottlenecks as neural networks grow deeper', pVi: `${T} là thành phần then chốt giúp mạng sâu trích xuất đặc trưng phân cấp và huấn luyện ổn định.`, pEn: `${exp.titleEn} is a core building block that enables stable deep representation learning.` },
      { tVi: '2. Cơ chế lan truyền tín hiệu và Đạo hàm', tEn: '2. Forward Signal and Gradient Dynamics', sVi: 'Quan sát trực tiếp cách đầu ra và gradient thay đổi theo thông số', sEn: 'Inspecting forward activations and backward gradients live', pVi: 'Kéo thanh trượt để kiểm chứng vùng tuyến tính, vùng bão hòa hoặc cường độ truyền ngược.', pEn: 'Drag controls to observe linear vs saturated regimes and gradient flow.' },
      { tVi: '3. So sánh các biến thể kiến trúc', tEn: '3. Comparing Architectural Variants', sVi: 'Chuyển nhanh giữa các hàm/kỹ thuật để thấy rõ ưu nhược điểm', sEn: 'Toggle between variants to see exact behavioral differences', pVi: 'Mỗi biến thể giải quyết một điểm yếu cụ thể (ví dụ GELU mượt hơn ReLU, AdamW vượt thung lũng hẹp nhanh hơn SGD).', pEn: 'Each variant addresses a concrete failure mode in optimization or expressiveness.' },
      { tVi: '4. Ảnh hưởng của Chiều sâu và Quy mô', tEn: '4. Scaling with Network Depth', sVi: 'Điều gì xảy ra khi xếp chồng nhiều lớp liên tiếp?', sEn: 'What happens when stacking many layers?', pVi: 'Khi độ sâu tăng, sai lệch nhỏ ở mỗi lớp nhân lên theo cấp số nhân — đó là lý do cần Normalization và Skip Connections.', pEn: 'Across deep stacks, small per-layer scaling errors compound exponentially.' },
      { tVi: '5. Các chế độ lỗi thường gặp', tEn: '5. Failure Modes and Stability Fixes', sVi: 'Nhận diện sớm dấu hiệu chết nơ-ron, quá khớp hoặc mất ổn định', sEn: 'Spotting dead units, vanishing signals, or instability early', pVi: 'Sử dụng khởi tạo đúng, chuẩn hóa lớp và điều chuẩn hợp lý giúp giữ biên độ tín hiệu quanh 1.', pEn: 'Proper initialization, normalization, and regularization keep activations well-conditioned.' },
      { tVi: '6. Thử nghiệm tự do', tEn: '6. Full Deep Learning Sandbox', sVi: 'Tự do kết hợp mọi thông số trước khi sang bài tiếp theo', sEn: 'Explore all parameters freely', pVi: `Bạn đã nắm được trực giác cốt lõi của ${T} trong hệ sinh thái Học sâu.`, pEn: `You now have hands-on intuition for ${exp.titleEn}.` }
    ], render);
  }

  /* =========================================================================
   * TRACK 4 & 5: LLMs, GENERATIVE AI & AI ENGINEERING SIMULATIONS
   * ========================================================================= */
  function simLlmEngineering(exp, isEn, variant) {
    const L = (vi, en) => isEn ? en : vi;
    const render = (el, stepIdx) => {
      if (variant === 'bpe' || variant === 'bow' || variant === 'tfidf' || variant === 'ner' || variant === 'bert') {
        const stages = [
          ['l', 'o', 'w', '_', 'l', 'o', 'w', 'e', 'r', '_', 'n', 'e', 'w', 'e', 's', 't'],
          ['lo', 'w', '_', 'lo', 'w', 'e', 'r', '_', 'n', 'e', 'w', 'e', 's', 't'],
          ['low', '_', 'low', 'e', 'r', '_', 'n', 'e', 'w', 'e', 's', 't'],
          ['low', '_', 'low', 'er', '_', 'n', 'e', 'w', 'es', 't'],
          ['low', '_', 'low', 'er', '_', 'n', 'e', 'w', 'est'],
          ['low', '_', 'lower', '_', 'new', 'est']
        ];
        kit().mountInteractive(el, {
          initial: { merges: stepIdx },
          sliders: [{ key: 'merges', label: L('Số bước gộp BPE / Lớp xử lý', 'BPE merge steps / Stage'), min: 0, max: 5, step: 1, fmt: v => `Step ${v}` }],
          render(s) {
            const toks = stages[s.merges] || stages[0];
            const widths = toks.map(t => Math.max(22, t.length * 9.5 + 12));
            const totalW = widths.reduce((a, b) => a + b, 0) + (toks.length - 1) * 5;
            let curX = Math.max(26, (490 - totalW) / 2);
            const boxes = toks.map((t, i) => {
              const w = widths[i];
              const x = curX;
              curX += w + 5;
              return { t, x, w };
            });
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 165">
                <defs><clipPath id="clipBpe"><rect x="20" y="14" width="450" height="136" rx="8"/></clipPath></defs>
                <rect x="20" y="14" width="450" height="136" rx="8" fill="#0b1222" stroke="#1e293b"/>
                <g clip-path="url(#clipBpe)">
                  <text x="245" y="38" text-anchor="middle" fill="#94a3b8" font-size="11">${L('Chuỗi token sau bước gộp', 'Token sequence after merges')} (${toks.length} tokens)</text>
                  ${boxes.map(b => `<rect x="${b.x.toFixed(1)}" y="62" width="${b.w.toFixed(1)}" height="34" rx="6" fill="${b.t.length > 2 ? '#082f49' : '#1e293b'}" stroke="${b.t.length > 2 ? '#38bdf8' : '#64748b'}" stroke-width="1.6"/>
                    <text x="${(b.x + b.w / 2).toFixed(1)}" y="83" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-family="JetBrains Mono">${b.t}</text>`).join('')}
                </g>
              </svg>`,
              formula: kit().tex(exp.formula || '\\text{merge}(a,b)=\\arg\\max\\text{freq}(a,b)', false),
              kpis: [
                { lbl: L('Số token', 'Token count'), val: `${toks.length}`, color: '#4ade80' },
                { lbl: L('Tỉ lệ nén', 'Compression'), val: `${(16 / toks.length).toFixed(2)}×`, color: '#38bdf8' },
                { lbl: L('Bước gộp', 'Merge step'), val: `${s.merges} / 5`, color: '#fbbf24' }
              ]
            };
          }
        });
        return;
      }

      if (variant === 'lora') {
        kit().mountInteractive(el, {
          initial: { r: [4, 8, 16, 32, 64, 8][stepIdx], d: 4096 },
          sliders: [
            { key: 'r', label: L('Hạng thấp LoRA (Rank r)', 'LoRA Rank r'), min: 2, max: 128, step: 2, fmt: v => `r = ${v}` },
            { key: 'd', label: L('Chiều mô hình d', 'Model dim d'), min: 1024, max: 8192, step: 1024, fmt: v => `d = ${v}` }
          ],
          render(s) {
            const fullP = s.d * s.d;
            const loraP = 2 * s.d * s.r;
            const pct = (loraP / fullP) * 100;
            const rw = clamp(s.r * 0.45, 10, 48);
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 190">
                <rect x="24" y="14" width="442" height="162" rx="8" fill="#0b1222" stroke="#1e293b"/>
                <rect x="48" y="42" width="110" height="110" rx="6" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
                <text x="103" y="94" text-anchor="middle" fill="#cbd5e1" font-size="12" font-weight="700">W₀ (Frozen)</text>
                <text x="103" y="112" text-anchor="middle" fill="#94a3b8" font-size="10">${s.d}×${s.d}</text>
                <text x="190" y="102" text-anchor="middle" fill="#fbbf24" font-size="22" font-weight="700">+</text>
                <rect x="220" y="42" width="${rw.toFixed(1)}" height="110" rx="5" fill="#1e1b4b" stroke="#818cf8" stroke-width="2"/>
                <text x="${(220 + rw / 2).toFixed(1)}" y="100" text-anchor="middle" fill="#a78bfa" font-size="10" font-weight="700">B</text>
                <text x="${(236 + rw).toFixed(1)}" y="102" text-anchor="middle" fill="#94a3b8" font-size="16">×</text>
                <rect x="${(254 + rw).toFixed(1)}" y="${(97 - rw / 2).toFixed(1)}" width="110" height="${rw.toFixed(1)}" rx="5" fill="#052e1c" stroke="#4ade80" stroke-width="2"/>
                <text x="${(309 + rw).toFixed(1)}" y="101" text-anchor="middle" fill="#4ade80" font-size="10" font-weight="700">A (${s.r}×${s.d})</text>
              </svg>`,
              formula: kit().tex(`W' = W_0 + \\frac{\\alpha}{${s.r}} B A \\;\\;(${pct.toFixed(2)}\\%\\text{ params})`, false),
              kpis: [
                { lbl: 'Full W₀ Params', val: `${(fullP / 1e6).toFixed(1)}M`, color: '#94a3b8' },
                { lbl: 'LoRA (A+B) Params', val: `${(loraP / 1e3).toFixed(0)}K`, color: '#4ade80' },
                { lbl: L('Tiết kiệm tham số', 'Param Reduction'), val: `${(100 - pct).toFixed(2)}%`, color: '#38bdf8' }
              ]
            };
          }
        });
        return;
      }

      if (variant === 'quant') {
        const FORMATS = [
          { id: 'fp32', name: 'FP32 (32-bit)', bits: 32, exp: 8, man: 23, ppl: 5.42 },
          { id: 'fp16', name: 'FP16 (16-bit)', bits: 16, exp: 5, man: 10, ppl: 5.43 },
          { id: 'bf16', name: 'BF16 (16-bit)', bits: 16, exp: 8, man: 7, ppl: 5.43 },
          { id: 'int8', name: 'INT8 (8-bit)', bits: 8, exp: 0, man: 7, ppl: 5.48 },
          { id: 'int4', name: 'INT4 (4-bit)', bits: 4, exp: 0, man: 3, ppl: 5.65 }
        ];
        kit().mountInteractive(el, {
          initial: { fmt: ['fp32', 'fp16', 'bf16', 'int8', 'int4', 'int4'][stepIdx], paramsB: 7 },
          pills: [{ key: 'fmt', items: FORMATS.map(f => ({ value: f.id, label: f.id.toUpperCase() })) }],
          sliders: [{ key: 'paramsB', label: L('Kích thước mô hình (Tỉ tham số)', 'Model size (Billions)'), min: 7, max: 70, step: 7, fmt: v => `${v}B` }],
          render(s) {
            const F = FORMATS.find(f => f.id === s.fmt) || FORMATS[2];
            const gb = (s.paramsB * F.bits) / 8;
            const bw = 400 / F.bits;
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 170">
                <rect x="24" y="14" width="442" height="142" rx="8" fill="#0b1222" stroke="#1e293b"/>
                <text x="245" y="40" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">${F.name} Bit Layout</text>
                ${Array.from({ length: F.bits }, (_, i) => {
                  const col = i === 0 ? '#f472b6' : (i <= F.exp ? '#fbbf24' : '#38bdf8');
                  return `<rect x="${(45 + i * bw).toFixed(1)}" y="58" width="${Math.max(4, bw - 2).toFixed(1)}" height="42" rx="3" fill="${col}"/>`;
                }).join('')}
                <text x="65" y="124" fill="#f472b6" font-size="10">■ Sign (1)</text>
                <text x="165" y="124" fill="#fbbf24" font-size="10">■ Exponent (${F.exp})</text>
                <text x="305" y="124" fill="#38bdf8" font-size="10">■ Mantissa / Int (${F.man})</text>
              </svg>`,
              formula: kit().tex(`\\text{VRAM}_{\\text{weights}} = ${s.paramsB}\\text{B} \\times \\frac{${F.bits}}{8}\\text{ B} = ${gb.toFixed(1)}\\text{ GB}`, false),
              kpis: [
                { lbl: 'Weights VRAM', val: `${gb.toFixed(1)} GB`, color: gb <= 24 ? '#4ade80' : '#fbbf24' },
                { lbl: L('Nén so với FP32', 'vs FP32'), val: `${(32 / F.bits).toFixed(0)}× smaller`, color: '#38bdf8' },
                { lbl: 'Perplexity', val: F.ppl.toFixed(2), color: '#a78bfa' }
              ]
            };
          }
        });
        return;
      }

      if (variant === 'moe' || variant === 'speculative' || variant === 'flash' || variant === 'cont-batch' || variant === 'dist-train' || variant === 'scaling' || variant === 'rag' || variant === 'hnsw') {
        kit().mountInteractive(el, {
          initial: { k: [2, 2, 4, 2, 1, 2][stepIdx], scale: [4, 8, 8, 12, 16, 8][stepIdx] },
          sliders: [
            { key: 'k', label: variant === 'moe' ? L('Số chuyên gia kích hoạt Top-k', 'Active experts Top-k') : L('Tham số chính k', 'Primary factor k'), min: 1, max: 4, step: 1, fmt: v => `k = ${v}` },
            { key: 'scale', label: variant === 'moe' ? L('Tổng số chuyên gia N', 'Total experts N') : L('Quy mô hệ thống', 'System scale'), min: 4, max: 16, step: 2, fmt: v => `${v}` }
          ],
          render(s) {
            const N = Math.min(8, s.scale);
            const active = Math.min(N, s.k);
            const pct = (active / s.scale) * 100;
            return {
              svg: `<svg class="lm-svg" viewBox="0 0 490 190">
                <rect x="24" y="14" width="442" height="162" rx="8" fill="#0b1222" stroke="#1e293b"/>
                <rect x="195" y="28" width="100" height="28" rx="7" fill="#1e1b4b" stroke="#818cf8" stroke-width="2"/>
                <text x="245" y="46" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">${variant === 'rag' ? 'Query + Retriever' : (variant === 'flash' ? 'SRAM Tiling' : 'Router / Scheduler')}</text>
                ${Array.from({ length: N }, (_, i) => {
                  const x = 44 + i * (402 / N);
                  const w = Math.max(30, 380 / N - 8);
                  const on = i < active;
                  return `<line x1="245" y1="56" x2="${(x + w / 2).toFixed(1)}" y2="96" stroke="${on ? '#4ade80' : '#334155'}" stroke-width="${on ? 2.2 : 1}" stroke-dasharray="${on ? 'none' : '3 3'}"/>
                    <rect x="${x.toFixed(1)}" y="96" width="${w.toFixed(1)}" height="54" rx="6" fill="${on ? '#052e1c' : '#0f172a'}" stroke="${on ? '#4ade80' : '#334155'}" stroke-width="${on ? 2 : 1}"/>
                    <text x="${(x + w / 2).toFixed(1)}" y="127" text-anchor="middle" fill="${on ? '#4ade80' : '#64748b'}" font-size="10.5" font-weight="700">${variant === 'rag' ? `Doc ${i + 1}` : `E${i + 1}`}</text>`;
                }).join('')}
              </svg>`,
              formula: kit().tex(exp.formula || 'y = \\sum_{i\\in\\text{Top-}k} G(x)_i E_i(x)', false),
              kpis: [
                { lbl: L('Đơn vị kích hoạt', 'Active units'), val: `${s.k} / ${s.scale}`, color: '#4ade80' },
                { lbl: L('Tỉ lệ tính toán FLOPs', 'Compute Ratio'), val: `${pct.toFixed(1)}%`, color: '#38bdf8' },
                { lbl: L('Tăng tốc ước tính', 'Est. Speedup'), val: `${(s.scale / s.k).toFixed(1)}×`, color: '#fbbf24' }
              ]
            };
          }
        });
        return;
      }

      // Sampling: Temperature / Top-k / Top-p / Softmax / Structured Outputs / RLHF / Distillation / Word2Vec / Embeddings
      const toks = ['Paris', 'Lyon', 'France', 'Europe', 'city', 'river'];
      const logits = [3.6, 2.2, 1.7, 1.2, 0.8, 0.3];
      kit().mountInteractive(el, {
        initial: { T: [1.0, 0.35, 1.7, 0.85, 0.85, 0.7][stepIdx], topP: [1.0, 1.0, 1.0, 0.8, 0.6, 0.9][stepIdx] },
        sliders: [
          { key: 'T', label: 'Temperature T', min: 0.2, max: 2.2, step: 0.05, fmt: v => `T = ${v.toFixed(2)}` },
          { key: 'topP', label: 'Top-p (Nucleus)', min: 0.3, max: 1.0, step: 0.05, fmt: v => `p = ${v.toFixed(2)}` }
        ],
        render(s) {
          const exps = logits.map(z => Math.exp(z / s.T));
          const sum = exps.reduce((a, b) => a + b, 0);
          const probs = exps.map(e => e / sum);
          let cum = 0;
          const kept = probs.map((p, i) => {
            const ok = i === 0 || cum < s.topP;
            cum += p;
            return ok;
          });
          const ent = -probs.reduce((a, p) => a + p * Math.log2(p + 1e-9), 0);
          return {
            svg: `<svg class="lm-svg" viewBox="0 0 490 198">
              <rect x="24" y="14" width="442" height="172" rx="8" fill="#0b1222" stroke="#1e293b"/>
              ${probs.map((p, i) => {
                const x = 44 + i * 68, h = clamp(p * 124, 4, 124);
                return `<rect x="${x}" y="${(156 - h).toFixed(1)}" width="46" height="${h.toFixed(1)}" rx="5" fill="${kept[i] ? (i === 0 ? '#4ade80' : '#818cf8') : '#334155'}" opacity="${kept[i] ? 1 : 0.42}"/>
                  <text x="${x + 23}" y="${(150 - h).toFixed(1)}" text-anchor="middle" fill="#f8fafc" font-size="10" font-family="JetBrains Mono">${(p * 100).toFixed(0)}%</text>
                  <text x="${x + 23}" y="176" text-anchor="middle" fill="#94a3b8" font-size="10.5">${toks[i]}</text>`;
              }).join('')}
            </svg>`,
            formula: kit().tex(exp.formula || 'P(y_i) = \\frac{e^{z_i/T}}{\\sum_j e^{z_j/T}}', false),
            kpis: [
              { lbl: 'Top-1 Prob', val: `${(probs[0] * 100).toFixed(1)}%`, color: '#4ade80' },
              { lbl: L('Token giữ lại', 'Kept tokens'), val: `${kept.filter(Boolean).length} / 6`, color: '#38bdf8' },
              { lbl: 'Entropy', val: `${ent.toFixed(2)} bits`, color: '#fbbf24' }
            ]
          };
        }
      });
    };

    const T = L(exp.titleVi, exp.titleEn);
    return make6Steps(exp, isEn, [
      { tVi: `1. Bài toán thực tế của ${T}`, tEn: `1. Why ${exp.titleEn} Matters`, sVi: 'Giải quyết nút thắt tính toán, bộ nhớ hoặc chất lượng sinh văn bản', sEn: 'Solving compute, memory, or generation bottlenecks in LLMs', pVi: `${T} là một trong những kỹ thuật lõi giúp mô hình ngôn ngữ lớn vận hành hiệu quả ở quy mô thực tế.`, pEn: `${exp.titleEn} is a core technique that makes modern LLMs accurate, fast, and deployable.` },
      { tVi: '2. Cơ chế hoạt động trực quan', tEn: '2. Live Visual Mechanism', sVi: 'Kéo các thanh điều khiển để quan sát phân phối / cấu trúc phản ứng tức thì', sEn: 'Manipulate the controls to watch the distribution or structure react live', pVi: 'Thay đổi tham số sẽ cập nhật ngay các đại lượng cốt lõi như tỉ lệ nén, VRAM, xác suất hoặc độ tăng tốc.', pEn: 'Adjusting parameters instantaneously updates compression, VRAM, probabilities, or speedup.' },
      { tVi: '3. Khám phá vùng cực biên', tEn: '3. Exploring Extreme Regimes', sVi: 'Quan sát sự đánh đổi giữa chất lượng và tốc độ / bộ nhớ', sEn: 'Inspecting the quality vs speed and memory tradeoff', pVi: 'Mỗi lựa chọn kỹ thuật đều có cái giá: nén quá mạnh làm tăng Perplexity, nhiệt độ quá cao gây ảo giác.', pEn: 'Every engineering knob carries a tradeoff between fidelity, latency, and memory.' },
      { tVi: '4. Quy mô hóa cho mô hình hàng chục tỉ tham số', tEn: '4. Scaling to 7B–70B+ Models', sVi: 'Khi ngữ cảnh và số tham số tăng, yếu tố nào chiếm ưu thế?', sEn: 'What dominates as context length and parameter count grow?', pVi: 'Ở quy mô lớn, băng thông bộ nhớ HBM và quản lý tài nguyên GPU thường quan trọng hơn cả tốc độ nhân ma trận.', pEn: 'At scale, HBM bandwidth and GPU scheduling often dominate raw FLOPs.' },
      { tVi: '5. Kết hợp trong hệ thống Production', tEn: '5. Combining Techniques in Production', sVi: 'Phối hợp nhịp nhàng với KV Cache, Quantization và Continuous Batching', sEn: 'How this composes with KV Cache, Quantization, and Batching', pVi: 'Các hệ thống phục vụ LLM hiện đại kết hợp đồng thời nhiều kỹ thuật để đạt SLA độ trễ thấp nhất.', pEn: 'Production LLM stacks layer these techniques together to hit tight latency SLAs.' },
      { tVi: '6. Phòng thí nghiệm tổng hợp', tEn: '6. Full Engineering Sandbox', sVi: 'Tự do kiểm thử mọi kịch bản trước khi bước sang Case Study Track 6', sEn: 'Experiment freely before tackling Track 6 Case Studies', pVi: `Bạn đã sẵn sàng áp dụng ${T} vào các bài toán Thiết kế Hệ thống AI ở Track 6.`, pEn: `You are ready to apply ${exp.titleEn} in Track 6 AI System Design case studies.` }
    ], render);
  }

  function getSteps(exp, isEn) {
    if (!exp) return null;
    // Track 2: Classic ML & Applied
    if (exp.engine === 'classic-ml') return simClassicML(exp, isEn, exp.variant);
    if (exp.engine === 'evaluation') return simEvaluation(exp, isEn, exp.variant);
    // Track 3: Deep Learning & Architectures
    if (exp.engine === 'deep-learning' || exp.engine === 'architectures') return simDeepLearning(exp, isEn, exp.variant);
    // Track 4 & 5: NLP / LLMs / GenAI / AI Engineering
    if (exp.engine === 'nlp-llm') return simLlmEngineering(exp, isEn, exp.variant);
    return null;
  }

  window.LensaTracks25 = { getSteps };
})();
