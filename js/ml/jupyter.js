/* =========================================================================
 * JUPYTER NOTEBOOK IN-BROWSER RUNNER & STEP-BY-STEP EXECUTOR (js/ml/jupyter.js)
 * - Chạy trực tiếp Python cơ bản, List/Slicing, Dict, Loop, Def, NumPy, Matplotlib
 *   và mô phỏng thực tế Colab/Pandas/Sklearn/Keras ngay trên trình duyệt (0ms, offline).
 * - Hỗ trợ chạy từng bước (Step-by-step) với tô sáng dòng đang chạy + bảng biến trực tiếp.
 * - Vẽ biểu đồ Matplotlib thật bằng HTML5 Canvas trong ô Output của cell.
 * ========================================================================= */
(function () {
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- LỚP MẢNG NUMPY & PYTORCH TENSOR (NDARRAY) HỖ TRỢ 1D/2D/3D, SLICING, DOT, BROADCASTING, AUTOGRAD ---------- */
  let _nextObjId = 140218001000;
  class NDArray {
    constructor(data, opts = {}) {
      this.data = NDArray.clone(data);
      this.shape = NDArray.computeShape(this.data);
      this.isTensor = Boolean(opts.isTensor);
      this.dtype = opts.dtype || (this.isTensor ? 'torch.float32' : 'float64');
      this.requires_grad = Boolean(opts.requires_grad);
      this.grad = null;
      this._id = _nextObjId += 64;
      this._gradFn = opts.gradFn || null;
    }
    static clone(d) {
      return Array.isArray(d) ? d.map(NDArray.clone) : Number(d);
    }
    static computeShape(d) {
      if (!Array.isArray(d)) return [];
      if (!d.length) return [0];
      return [d.length, ...NDArray.computeShape(d[0])];
    }
    get T() {
      if (this.shape.length !== 2) return new NDArray(this.data, { isTensor: this.isTensor, dtype: this.dtype });
      const [r, c] = this.shape;
      const out = Array.from({ length: c }, (_, j) => Array.from({ length: r }, (_, i) => this.data[i][j]));
      return new NDArray(out, { isTensor: this.isTensor, dtype: this.dtype });
    }
    flat() {
      const res = [];
      const rec = a => Array.isArray(a) ? a.forEach(rec) : res.push(a);
      rec(this.data);
      return res;
    }
    numel() { return this.flat().length; }
    item() {
      const f = this.flat();
      return f.length ? f[0] : 0;
    }
    numpy() { return new NDArray(this.data, { isTensor: false }); }
    clone() { return new NDArray(this.data, { isTensor: this.isTensor, dtype: this.dtype }); }
    detach() { return new NDArray(this.data, { isTensor: this.isTensor, dtype: this.dtype, requires_grad: false }); }
    sum(dim = null) {
      const s = NP.sum(this, dim);
      if (this.isTensor) {
        if (s instanceof NDArray) { s.isTensor = true; return s; }
        return new NDArray(s, { isTensor: true, dtype: this.dtype });
      }
      return s;
    }
    mean() {
      const f = this.flat();
      const m = f.reduce((a, b) => a + b, 0) / Math.max(1, f.length);
      return this.isTensor ? new NDArray(m, { isTensor: true, dtype: this.dtype }) : m;
    }
    backward() {
      if (typeof this._gradFn === 'function') this._gradFn();
      return null;
    }
    reshape(...dims) {
      const flat = this.flat();
      let d = dims.length === 1 && Array.isArray(dims[0]) ? dims[0] : dims;
      const opts = { isTensor: this.isTensor, dtype: this.dtype };
      if (d.length === 1) return new NDArray(flat, opts);
      if (d.length === 3) {
        let [d0, d1, d2] = d;
        if (d0 === -1) d0 = Math.floor(flat.length / (d1 * d2));
        if (d1 === -1) d1 = Math.floor(flat.length / (d0 * d2));
        if (d2 === -1) d2 = Math.floor(flat.length / (d0 * d1));
        const out = [];
        let p = 0;
        for (let i = 0; i < d0; i++) {
          const mat = [];
          for (let j = 0; j < d1; j++) { mat.push(flat.slice(p, p + d2)); p += d2; }
          out.push(mat);
        }
        return new NDArray(out, opts);
      }
      let [r, c] = d;
      if (r === -1) r = Math.floor(flat.length / c);
      if (c === -1) c = Math.floor(flat.length / r);
      const out = [];
      for (let i = 0; i < r; i++) out.push(flat.slice(i * c, (i + 1) * c));
      return new NDArray(out, opts);
    }
    view(...dims) { return this.reshape(...dims); }
    dot(other) { return NP.dot(this, other); }
    toString() {
      const fmtNum = v => {
        if (typeof v === 'boolean') return v ? 'True' : 'False';
        if (Math.abs(v - Math.round(v)) < 1e-9) return this.isTensor && this.dtype === 'torch.float32' ? `${Math.round(v)}.` : String(Math.round(v));
        return Number(v.toFixed(4)).toString();
      };
      let body;
      if (this.shape.length === 0) body = fmtNum(this.data);
      else if (this.shape.length === 1) body = '[' + this.data.map(fmtNum).join(this.isTensor ? ', ' : ' ') + ']';
      else if (this.shape.length === 2) {
        const sep = this.isTensor ? ', ' : ' ';
        const pad = this.isTensor ? '        ' : ' ';
        body = '[' + this.data.map((row, i) => (i ? pad : '') + '[' + row.map(fmtNum).join(sep) + ']').join(this.isTensor ? ',\n' : '\n') + ']';
      } else {
        body = JSON.stringify(this.data);
      }
      return this.isTensor ? `tensor(${body})` : body;
    }
  }

  function applyOp(a, b, fn) {
    const isA = a instanceof NDArray, isB = b instanceof NDArray;
    const tOpts = { isTensor: (isA && a.isTensor) || (isB && b.isTensor), dtype: (isA && a.dtype) || (isB && b.dtype) || 'torch.float32' };
    if (!isA && !isB) return fn(a, b);
    if (isA && !isB) {
      const rec = d => Array.isArray(d) ? d.map(rec) : fn(d, b);
      return new NDArray(rec(a.data), tOpts);
    }
    if (!isA && isB) {
      const rec = d => Array.isArray(d) ? d.map(rec) : fn(a, d);
      return new NDArray(rec(b.data), tOpts);
    }
    // Same shape
    if (a.shape.join(',') === b.shape.join(',')) {
      const rec = (x, y) => Array.isArray(x) ? x.map((v, i) => rec(v, y[i])) : fn(x, y);
      return new NDArray(rec(a.data, b.data), tOpts);
    }
    // Broadcasting: 2D (r,c) op 1D (c,)
    if (a.shape.length === 2 && b.shape.length === 1 && a.shape[1] === b.shape[0]) {
      return new NDArray(a.data.map(row => row.map((v, j) => fn(v, b.data[j]))), tOpts);
    }
    // Broadcasting: 2D (r,c) op 2D (1,c) or (r,1)
    if (a.shape.length === 2 && b.shape.length === 2) {
      const r = Math.max(a.shape[0], b.shape[0]);
      const c = Math.max(a.shape[1], b.shape[1]);
      const out = Array.from({ length: r }, (_, i) =>
        Array.from({ length: c }, (_, j) =>
          fn(a.data[a.shape[0] === 1 ? 0 : i][a.shape[1] === 1 ? 0 : j],
             b.data[b.shape[0] === 1 ? 0 : i][b.shape[1] === 1 ? 0 : j])
        )
      );
      return new NDArray(out, tOpts);
    }
    return a;
  }

  const NP = {
    pi: Math.PI,
    float64: 'float64',
    array: d => new NDArray(d instanceof NDArray ? d.data : d),
    zeros: sh => {
      const s = Array.isArray(sh) ? sh : [sh];
      if (s.length === 1) return new NDArray(Array(s[0]).fill(0));
      return new NDArray(Array.from({ length: s[0] }, () => Array(s[1]).fill(0)));
    },
    ones: sh => {
      const s = Array.isArray(sh) ? sh : [sh];
      if (s.length === 1) return new NDArray(Array(s[0]).fill(1));
      return new NDArray(Array.from({ length: s[0] }, () => Array(s[1]).fill(1)));
    },
    full: (sh, val) => {
      const s = Array.isArray(sh) ? sh : [sh];
      if (s.length === 1) return new NDArray(Array(s[0]).fill(val));
      return new NDArray(Array.from({ length: s[0] }, () => Array(s[1]).fill(val)));
    },
    eye: n => new NDArray(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0))),
    empty_like: a => NP.zeros(a.shape),
    arange: (start, stop, step = 1) => {
      if (stop === undefined) { stop = start; start = 0; }
      const out = [];
      for (let v = start; v < stop - 1e-12; v += step) out.push(Number(v.toFixed(6)));
      return new NDArray(out);
    },
    linspace: (start, stop, num = 50) => {
      const out = [];
      for (let i = 0; i < num; i++) out.push(start + (stop - start) * i / Math.max(1, num - 1));
      return new NDArray(out);
    },
    sin: a => applyOp(a, 0, x => Math.sin(x)),
    cos: a => applyOp(a, 0, x => Math.cos(x)),
    exp: a => applyOp(a, 0, x => Math.exp(x)),
    log: a => applyOp(a, 0, x => Math.log(Math.max(1e-12, x))),
    sqrt: a => applyOp(a, 0, x => Math.sqrt(x)),
    add: (a, b) => applyOp(a, b, (x, y) => x + y),
    subtract: (a, b) => applyOp(a, b, (x, y) => x - y),
    multiply: (a, b) => applyOp(a, b, (x, y) => x * y),
    divide: (a, b) => applyOp(a, b, (x, y) => x / y),
    dot: (a, b) => {
      const A = a instanceof NDArray ? a : new NDArray(a);
      const B = b instanceof NDArray ? b : new NDArray(b);
      if (A.shape.length === 1 && B.shape.length === 1) {
        return A.data.reduce((s, v, i) => s + v * B.data[i], 0);
      }
      if (A.shape.length === 2 && B.shape.length === 1) {
        return new NDArray(A.data.map(row => row.reduce((s, v, j) => s + v * B.data[j], 0)));
      }
      if (A.shape.length === 2 && B.shape.length === 2) {
        const [m, k] = A.shape, n = B.shape[1];
        const out = Array.from({ length: m }, (_, i) =>
          Array.from({ length: n }, (_, j) => {
            let s = 0;
            for (let t = 0; t < k; t++) s += A.data[i][t] * B.data[t][j];
            return s;
          })
        );
        return new NDArray(out);
      }
      return 0;
    },
    sum: (a, axis = null) => {
      const A = a instanceof NDArray ? a : new NDArray(a);
      if (axis === null || axis === undefined) return A.flat().reduce((s, v) => s + v, 0);
      if (A.shape.length === 2 && axis === 0) {
        const [r, c] = A.shape;
        return new NDArray(Array.from({ length: c }, (_, j) => {
          let s = 0; for (let i = 0; i < r; i++) s += A.data[i][j]; return s;
        }));
      }
      if (A.shape.length === 2 && axis === 1) {
        return new NDArray(A.data.map(row => row.reduce((s, v) => s + v, 0)));
      }
      return A.flat().reduce((s, v) => s + v, 0);
    },
    hstack: tup => {
      const arrs = tup.map(a => a instanceof NDArray ? a : new NDArray(a));
      const r = arrs[0].shape[0];
      const out = Array.from({ length: r }, (_, i) => arrs.flatMap(a => Array.isArray(a.data[i]) ? a.data[i] : [a.data[i]]));
      return new NDArray(out);
    },
    random: {
      random: sh => {
        const s = Array.isArray(sh) ? sh : [sh];
        const r = () => Number(Math.random().toFixed(4));
        if (s.length === 1) return new NDArray(Array.from({ length: s[0] }, r));
        return new NDArray(Array.from({ length: s[0] }, () => Array.from({ length: s[1] }, r)));
      },
      rand: n => NP.random.random([Math.min(n, 200)]),
      randn: (r, c) => {
        const g = () => Number(((Math.random() + Math.random() + Math.random() - 1.5) * 1.15).toFixed(4));
        if (c === undefined) return new NDArray(Array.from({ length: r }, g));
        return new NDArray(Array.from({ length: r }, () => Array.from({ length: c }, g)));
      }
    }
  };

  /* ---------- MÔ PHỎNG PYTORCH (torch.*) CHO CÁC BÀI D2L.ai ---------- */
  const makeShapeArr = (dims, fillFn) => {
    if (!dims.length) return fillFn();
    const [d, ...rest] = dims;
    return Array.from({ length: d }, () => makeShapeArr(rest, fillFn));
  };
  const TORCH = {
    float32: 'torch.float32',
    float64: 'torch.float64',
    int64: 'torch.int64',
    bfloat16: 'torch.bfloat16',
    tensor: (d, kw = {}) => {
      const raw = d instanceof NDArray ? d.data : d;
      return new NDArray(raw, { isTensor: true, dtype: kw.dtype || 'torch.float32', requires_grad: Boolean(kw.requires_grad) });
    },
    from_numpy: a => new NDArray(a instanceof NDArray ? a.data : a, { isTensor: true }),
    arange: (start, stop, step, kw = {}) => {
      if (typeof stop === 'object' && stop !== null) { kw = stop; stop = undefined; step = 1; }
      if (typeof step === 'object' && step !== null) { kw = step; step = 1; }
      const s = step ?? 1;
      const arr = NP.arange(start, stop, s);
      return new NDArray(arr.data, { isTensor: true, dtype: kw.dtype || 'torch.float32', requires_grad: Boolean(kw.requires_grad) });
    },
    zeros: (dims, kw = {}) => {
      const sh = Array.isArray(dims) ? dims : [dims];
      return new NDArray(makeShapeArr(sh, () => 0), { isTensor: true, dtype: kw.dtype || 'torch.float32' });
    },
    ones: (dims, kw = {}) => {
      const sh = Array.isArray(dims) ? dims : [dims];
      return new NDArray(makeShapeArr(sh, () => 1), { isTensor: true, dtype: kw.dtype || 'torch.float32' });
    },
    zeros_like: a => TORCH.zeros(a.shape),
    randn: (dims, kw = {}) => {
      const sh = Array.isArray(dims) ? dims : [dims];
      const g = () => Number(((Math.random() + Math.random() + Math.random() - 1.5) * 1.15).toFixed(4));
      return new NDArray(makeShapeArr(sh, g), { isTensor: true, dtype: kw.dtype || 'torch.float32' });
    },
    exp: a => applyOp(a, 0, x => Number(Math.exp(x).toFixed(4))),
    cat: (tup, dim = 0) => {
      const arrs = (Array.isArray(tup) ? tup : [tup]).map(a => a instanceof NDArray ? a : new NDArray(a, { isTensor: true }));
      if (dim === 0) return new NDArray(arrs.flatMap(a => a.data), { isTensor: true });
      if (dim === 1 && arrs[0].shape.length === 2) {
        const r = arrs[0].shape[0];
        const out = Array.from({ length: r }, (_, i) => arrs.flatMap(a => a.data[i]));
        return new NDArray(out, { isTensor: true });
      }
      return arrs[0].clone();
    },
    dot: (a, b) => {
      const v = NP.dot(a, b);
      const t = new NDArray(v, { isTensor: true });
      if (a instanceof NDArray && a.requires_grad && a === b) {
        t._gradFn = () => { a.grad = applyOp(a, 2, (x, c) => x * c); };
      }
      return t;
    },
    mv: (A, x) => { const r = NP.dot(A, x); r.isTensor = true; return r; },
    mm: (A, B) => { const r = NP.dot(A, B); r.isTensor = true; return r; },
    norm: a => {
      const f = (a instanceof NDArray ? a.flat() : [a]);
      return new NDArray(Number(Math.sqrt(f.reduce((s, v) => s + v * v, 0)).toFixed(4)), { isTensor: true });
    }
  };

  /* ---------- FORMAT GIÁ TRỊ PYTHON ĐỂ HIỂN THỊ CHUẨN ---------- */
  function pyRepr(v, topLevel = false) {
    if (v === null || v === undefined) return 'None';
    if (typeof v === 'boolean') return v ? 'True' : 'False';
    if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(Number(v.toFixed(6)));
    if (typeof v === 'string') return topLevel ? v : `'${v}'`;
    if (v instanceof NDArray) return v.toString();
    if (Array.isArray(v)) return '[' + v.map(x => pyRepr(x, false)).join(', ') + ']';
    if (v && v.__isTuple) return '(' + v.items.map(x => pyRepr(x, false)).join(', ') + (v.items.length === 1 ? ',' : '') + ')';
    if (typeof v === 'object') {
      return '{' + Object.entries(v).map(([k, val]) => `'${k}': ${pyRepr(val, false)}`).join(', ') + '}';
    }
    return String(v);
  }

  function pyType(v) {
    if (typeof v === 'boolean') return "<class 'bool'>";
    if (typeof v === 'number') return Number.isInteger(v) ? "<class 'int'>" : "<class 'float'>";
    if (typeof v === 'string') return "<class 'str'>";
    if (v instanceof NDArray) return v.isTensor ? "<class 'torch.Tensor'>" : "<class 'numpy.ndarray'>";
    if (Array.isArray(v)) return "<class 'list'>";
    if (typeof v === 'object') return "<class 'dict'>";
    return "<class 'object'>";
  }

  /* ---------- BỘ VẼ MATPLOTLIB TRỰC TIẾP TRÊN CANVAS (KHÔNG ĐÈ CHỮ / TRỤC / CHÚ GIẢI) ---------- */
  function renderPlotsCanvas(plots, container) {
    if (!plots || !plots.length) return;
    const w = 560, hEach = 246, totalH = hEach * plots.length;
    const canvas = document.createElement('canvas');
    canvas.width = w * 2;
    canvas.height = totalH * 2;
    canvas.style.width = '100%';
    canvas.style.maxWidth = '580px';
    canvas.style.height = 'auto';
    canvas.className = 'jp-canvas';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, totalH);

    const fmtTick = (v, span) => {
      if (Math.abs(v) < 1e-9) return '0';
      if (span >= 100) return String(Math.round(v));
      if (span >= 10) return Number(v.toFixed(1)).toString();
      return Number(v.toFixed(2)).toString();
    };

    const palette = ['#0284c7', '#ea580c', '#059669', '#7c3aed', '#dc2626'];
    plots.forEach((p, idx) => {
      const yOff = idx * hEach;
      let xs = [], ys = [];
      p.series.forEach(s => { xs.push(...s.x); ys.push(...s.y); });
      if (!xs.length) return;
      let minX = Math.min(...xs), maxX = Math.max(...xs);
      let minY = Math.min(...ys), maxY = Math.max(...ys);
      if (maxX === minX) { minX -= 1; maxX += 1; }
      if (maxY === minY) { minY -= 1; maxY += 1; }
      const mx = (maxX - minX) * 0.06, my = (maxY - minY) * 0.12;
      minX -= mx; maxX += mx; minY -= my; maxY += my;

      const spanY = maxY - minY, spanX = maxX - minX;
      ctx.font = '10px system-ui';
      const yTicks = Array.from({ length: 5 }, (_, g) => {
        const val = maxY - (spanY * g) / 4;
        return { g, lbl: fmtTick(val, spanY) };
      });
      const maxYTickW = Math.max(...yTicks.map(t => ctx.measureText(t.lbl).width), 22);

      const hasLegend = Boolean(p.legend && p.legend.length);
      const padL = Math.max(58, Math.ceil(maxYTickW) + (p.ylabel ? 34 : 16));
      const padR = 20;
      const padT = (p.title ? 28 : 10) + (hasLegend ? 22 : 6);
      const padB = p.xlabel ? 42 : 24;
      const pw = w - padL - padR, ph = hEach - padT - padB;

      const tx = x => padL + ((x - minX) / spanX) * pw;
      const ty = y => yOff + padT + ph - ((y - minY) / spanY) * ph;

      // Grid ngang + nhãn trục Y (cách xa tiêu đề trục Y)
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 0.8;
      yTicks.forEach(({ g, lbl }) => {
        const gy = yOff + padT + (ph * g) / 4;
        ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy); ctx.stroke();
        ctx.fillStyle = '#64748b'; ctx.font = '10px system-ui'; ctx.textAlign = 'right';
        ctx.fillText(lbl, padL - 8, gy + 3.5);
      });

      // Grid dọc + nhãn trục X
      for (let g = 0; g <= 4; g++) {
        const gx = padL + (pw * g) / 4;
        const valX = minX + (spanX * g) / 4;
        ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(gx, yOff + padT); ctx.lineTo(gx, yOff + padT + ph); ctx.stroke();
        ctx.fillStyle = '#64748b'; ctx.font = '10px system-ui'; ctx.textAlign = 'center';
        ctx.fillText(fmtTick(valX, spanX), gx, yOff + padT + ph + 14);
      }

      // Khung biểu đồ
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1;
      ctx.strokeRect(padL, yOff + padT, pw, ph);

      // Vẽ dữ liệu (clip trong khung để không bao giờ tràn ra trục)
      ctx.save();
      ctx.beginPath();
      ctx.rect(padL + 0.5, yOff + padT + 0.5, pw - 1, ph - 1);
      ctx.clip();
      p.series.forEach((s, si) => {
        const color = s.color || palette[si % palette.length];
        if (s.kind === 'scatter') {
          ctx.fillStyle = color;
          for (let i = 0; i < s.x.length; i++) {
            ctx.beginPath(); ctx.arc(tx(s.x[i]), ty(s.y[i]), 3.2, 0, Math.PI * 2); ctx.fill();
          }
        } else {
          ctx.strokeStyle = color; ctx.lineWidth = 2.1;
          ctx.beginPath();
          for (let i = 0; i < s.x.length; i++) {
            const px = tx(s.x[i]), py = ty(s.y[i]);
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      });
      ctx.restore();

      // Tiêu đề chính phía trên
      if (p.title) {
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
        ctx.fillText(p.title, padL + pw / 2, yOff + 18);
      }

      // Chú giải (Legend) xếp ngang thành 1 hàng riêng PHÍA TRÊN khung đồ thị — tuyệt đối không đè lên điểm/đường
      if (hasLegend) {
        ctx.font = '10px system-ui';
        const items = p.legend.map((lb, li) => ({
          lb,
          color: p.series[li]?.color || palette[li % palette.length],
          kind: p.series[li]?.kind || 'line',
          width: 16 + ctx.measureText(lb).width + 14
        }));
        const totalLegW = items.reduce((s, it) => s + it.width, 0) - 14;
        let curX = padL + Math.max(0, (pw - totalLegW) / 2);
        const legY = yOff + (p.title ? 36 : 16);
        items.forEach(it => {
          ctx.fillStyle = it.color;
          if (it.kind === 'scatter') {
            ctx.beginPath(); ctx.arc(curX + 5, legY - 3, 3.2, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillRect(curX, legY - 4.5, 11, 3);
          }
          ctx.fillStyle = '#334155'; ctx.textAlign = 'left';
          ctx.fillText(it.lb, curX + 15, legY);
          curX += it.width;
        });
      }

      // Nhãn trục X & Y tách biệt hoàn toàn khỏi các con số tick
      if (p.xlabel) {
        ctx.fillStyle = '#334155'; ctx.font = '10.5px system-ui'; ctx.textAlign = 'center';
        ctx.fillText(p.xlabel, padL + pw / 2, yOff + hEach - 8);
      }
      if (p.ylabel) {
        ctx.save(); ctx.translate(14, yOff + padT + ph / 2); ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = '#334155'; ctx.font = '10.5px system-ui'; ctx.textAlign = 'center';
        ctx.fillText(p.ylabel, 0, 0); ctx.restore();
      }
    });
    container.appendChild(canvas);
  }

  /* ---------- BỘ THỰC THI PYTHON TỪNG BƯỚC NHẸ & TIN CẬY ---------- */
  function stripComment(line) {
    let inStr = null;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inStr) {
        if (ch === '\\') { i++; continue; }
        if (ch === inStr) inStr = null;
      } else {
        if (ch === "'" || ch === '"') inStr = ch;
        else if (ch === '#') return line.slice(0, i);
      }
    }
    return line;
  }

  function splitTopLevel(str, sep = ',') {
    const out = [];
    let cur = '', depth = 0, inStr = null;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (inStr) {
        cur += ch;
        if (ch === '\\' && i + 1 < str.length) { cur += str[++i]; continue; }
        if (ch === inStr) inStr = null;
      } else {
        if (ch === "'" || ch === '"') { inStr = ch; cur += ch; }
        else if ('([{'.includes(ch)) { depth++; cur += ch; }
        else if (')]}'.includes(ch)) { depth--; cur += ch; }
        else if (ch === sep && depth === 0) { out.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  /* Thực thi cell và trả về danh sách các bước { lineNo, stdout, varsSnapshot, plots } */
  function executeCell(code, sharedEnv) {
    const rawLines = code.replace(/\r\n/g, '\n').split('\n');
    const steps = [];
    const env = Object.assign({}, sharedEnv || {});
    const plots = [];
    let curPlot = null;
    const ensurePlot = () => {
      if (!curPlot) { curPlot = { series: [], title: '', xlabel: '', ylabel: '', legend: [] }; plots.push(curPlot); }
      return curPlot;
    };

    const snapVars = () => {
      const out = {};
      for (const [k, v] of Object.entries(env)) {
        if (k.startsWith('__') || typeof v === 'function') continue;
        const s = pyRepr(v, false);
        out[k] = s.length > 56 ? s.slice(0, 53) + '...' : s;
      }
      return out;
    };

    const explainLine = rawLine => {
      const s = stripComment(rawLine).trim();
      if (!s) return '';
      if (/^from\s+(\S+)\s+import\s+(.+)/.test(s)) {
        const m = s.match(/^from\s+(\S+)\s+import\s+(.+)/);
        return `Nạp thành phần ${m[2]} từ thư viện ${m[1]}.`;
      }
      if (/^import\s+(.+)/.test(s)) return `Nạp thư viện ${s.slice(7).trim()} vào chương trình.`;
      if (/^def\s+(\w+)/.test(s)) return `Định nghĩa hàm ${s.match(/^def\s+(\w+)/)[1]}(...) để tái sử dụng.`;
      if (/^class\s+(\w+)/.test(s)) return `Khai báo lớp đối tượng ${s.match(/^class\s+(\w+)/)[1]}.`;
      if (/^for\s+(.+?)\s+in\s+(.+):/.test(s)) {
        const m = s.match(/^for\s+(.+?)\s+in\s+(.+):/);
        return `Vòng lặp duyệt biến ${m[1]} qua từng phần tử của ${m[2]}.`;
      }
      if (/^if\s+/.test(s)) return `Kiểm tra điều kiện rẽ nhánh (${s.replace(/:$/, '')}).`;
      if (/^elif\s+/.test(s)) return `Kiểm tra điều kiện nhánh phụ (${s.replace(/:$/, '')}).`;
      if (/^else:/.test(s)) return `Thực thi nhánh ngược lại khi các điều kiện trên đều sai.`;
      if (/^return\s+/.test(s)) return `Trả kết quả ${s.slice(7).trim()} ra khỏi hàm.`;
      if (/^print\(/.test(s)) return `In giá trị biểu thức trong print(...) ra ô kết quả Out.`;
      if (/^del\s+/.test(s)) return `Xóa phần tử ${s.slice(4).trim()} khỏi cấu trúc dữ liệu.`;
      if (s.includes('.append(')) return `Thêm phần tử mới vào cuối danh sách (List).`;
      if (s.includes('.pop(')) return `Lấy ra và xóa phần tử cuối cùng khỏi danh sách.`;
      if (s.includes('np.array(')) return `Tạo mảng đa chiều NumPy (ndarray) để tính toán vector/ma trận.`;
      if (s.includes('np.dot(') || s.includes('.dot(')) return `Thực hiện phép nhân ma trận / tích vô hướng bằng NumPy.`;
      if (s.includes('np.sum(')) return `Tính tổng các phần tử trong mảng NumPy (theo toàn mảng hoặc trục axis).`;
      if (s.includes('np.zeros(') || s.includes('np.ones(') || s.includes('np.eye(') || s.includes('np.full(')) return `Khởi tạo mảng NumPy với các giá trị mặc định ban đầu.`;
      if (s.includes('plt.plot(')) return `Vẽ đường đồ thị 2D nối các điểm tọa độ (x, y).`;
      if (s.includes('plt.scatter(')) return `Vẽ biểu đồ phân tán các điểm dữ liệu lên mặt phẳng tọa độ.`;
      if (s.includes('plt.subplot(')) return `Chia khung hình thành lưới đồ thị con (subplot).`;
      if (s.includes('plt.show(')) return `Hiển thị hoàn chỉnh biểu đồ Matplotlib ra ô Out.`;
      if (s.startsWith('plt.')) return `Thiết lập nhãn trục / tiêu đề / chú giải cho biểu đồ Matplotlib.`;
      if (s.includes('load_iris')) return `Nạp bộ dữ liệu Iris (150 mẫu hoa diên vĩ, 4 đặc trưng số).`;
      if (s.includes('make_moons')) return `Sinh 300 điểm dữ liệu phi tuyến hình 2 bán nguyệt (make_moons).`;
      if (s.includes('read_csv')) return `Đọc bảng dữ liệu huấn luyện từ file CSV vào bộ nhớ.`;
      if (s.includes('train_test_split')) return `Chia tách dữ liệu thành 2 tập Train (huấn luyện) và Test (kiểm thử).`;
      if (s.includes('StandardScaler')) return `Chuẩn hóa dữ liệu về trung bình 0 và độ lệch chuẩn 1 (StandardScaler).`;
      if (s.includes('KMeans(')) return `Khởi tạo mô hình gom cụm K-Means với K = 3 tâm cụm (k-means++).`;
      if (s.includes('PCA(')) return `Khởi tạo phép giảm chiều PCA giữ lại 2 thành phần chính có phương sai lớn nhất.`;
      if (s.includes('SVC(')) return `Khởi tạo mô hình phân loại Support Vector Machine (SVM) với nhân RBF.`;
      if (s.includes('LinearRegression(')) return `Khởi tạo mô hình Hồi quy tuyến tính (Linear Regression).`;
      if (s.includes('LogisticRegression(')) return `Khởi tạo mô hình Phân loại Logistic Regression.`;
      if (s.includes('Sequential(')) return `Khởi tạo kiến trúc mạng nơ-ron tuần tự (Keras Sequential).`;
      if (s.includes('Conv2D(')) return `Thêm lớp tích chập 2D (Conv2D) trượt bộ lọc trích xuất đặc trưng ảnh.`;
      if (s.includes('MaxPooling2D(')) return `Thêm lớp MaxPooling2D giảm kích thước Feature Map xuống một nửa.`;
      if (s.includes('Dense(')) return `Thêm lớp kết nối đầy đủ (Fully Connected) để tổng hợp đặc trưng / phân loại.`;
      if (s.includes('.compile(')) return `Cấu hình hàm mất mát (loss), thuật toán tối ưu (optimizer) và độ đo (metrics).`;
      if (s.includes('.fit_predict(')) return `Huấn luyện mô hình và gán nhãn cụm trực tiếp cho từng điểm dữ liệu.`;
      if (s.includes('.fit_transform(')) return `Tính ma trận chiếu PCA và biến đổi dữ liệu sang không gian mới ít chiều hơn.`;
      if (s.includes('.fit(')) return `Huấn luyện mô hình trên tập dữ liệu để tìm bộ tham số tối ưu.`;
      if (s.includes('.predict(')) return `Dùng mô hình vừa học để dự đoán đầu ra cho dữ liệu mới.`;
      if (s.includes('.evaluate(') || s.includes('.score(')) return `Đánh giá độ chính xác (Accuracy) của mô hình trên tập kiểm thử Test.`;
      if (s.includes('drive.mount')) return `Kết nối Google Colab với Google Drive để đọc/lưu file dữ liệu.`;
      if (s.startsWith('%cd')) return `Chuyển thư mục làm việc hiện tại sang thư mục dự án trên Drive.`;
      if (s.startsWith('!ls')) return `Liệt kê danh sách các file và thư mục hiện có.`;
      if (s.includes('pip install') || s.includes('conda install')) return `Cài đặt thêm thư viện Python phục vụ Machine Learning.`;
      if (s.includes('=') && !s.includes('==')) {
        const lhs = s.split('=')[0].trim();
        return `Tính toán vế phải và cập nhật giá trị cho biến ${lhs}.`;
      }
      return `Thực thi câu lệnh: ${s.slice(0, 60)}`;
    };

    // Fast-path for Keras model.summary() output tables
    const trimmedAll = code.trim();
    if (/^Layer \(type\)\s+Output Shape/i.test(trimmedAll)) {
      steps.push({ lineNo: 0, stdout: trimmedAll, vars: { model: 'Keras Functional Model' }, desc: 'Hiển thị bảng tóm tắt kiến trúc mạng (model.summary()).' });
      return { steps, env, plots };
    }

    // Fast-path for Colab / Linux shell commands (bỏ qua các dòng comment # ở đầu)
    const nonCommentLines = rawLines.map(rl => stripComment(rl).trim()).filter(Boolean);
    const firstCmd = nonCommentLines[0] || '';
    if (/^(!|%cd|cd |mkdir |from google\.colab|conda |pip )/.test(firstCmd) && !/\bnp\.|\bplt\.|\bdef \b|\bfor \b/.test(nonCommentLines.join('\n'))) {
      rawLines.forEach((rl, i) => {
        const s = stripComment(rl).trim();
        if (!s) return;
        let out = '';
        if (s.includes('drive.mount')) out = "Mounted at /content/gdrive";
        else if (/^(%cd|cd )/.test(s)) out = '/content/' + s.replace(/^(%cd|cd)\s+/, '').trim().replace(/['"]/g, '');
        else if (/^!\s*ls/.test(s)) out = s.includes('backup') ? "yolov3_1000.weights   yolov3_2000.weights   yolov3_last.weights" : "data_linear.csv   dataset.csv   mnist_cnn.ipynb   weights/";
        else if (s.includes('unzip')) out = "Archive: darknet.zip → inflating darknet/ ... done ✓";
        else if (s.includes('mkdir')) out = "Đã tạo thư mục lưu weights ✓";
        else if (s.includes('pip install') || s.includes('conda install')) out = "Successfully installed packages ✓";
        else if (s.startsWith('!nvidia-smi')) out = "Tesla T4 · CUDA 12.2 · Memory: 0MiB / 15360MiB";
        else if (s.startsWith('!')) out = `Đã thực thi lệnh: ${s}`;
        steps.push({ lineNo: i, stdout: out, vars: {}, desc: explainLine(rl) });
      });
      return { steps, env, plots };
    }

    // Specialized line-by-line tracer for ML/Sklearn/Keras/Pandas/GAN/UNet/NN/Darknet scripts
    if (/(data_linear\.csv|LinearRegression\(|LogisticRegression\(|keras\.|tensorflow\.|sklearn\.|make_moons|load_iris|VGG16|Sequential\(|Conv2D\(|load_model\(|model\.fit\(|\.compile\(|train_on_batch\(|g\.predict\(|rotation_range=|img = img \/ 255|class NeuralNetwork|darknet)/.test(code)) {
      return executeMLScript(rawLines, code, env, explainLine);
    }

    // General Python / NumPy / Matplotlib step-by-step evaluator
    const evalExpr = expr => {
      const e = expr.trim();
      if (!e) return undefined;
      if (e === 'True') return true;
      if (e === 'False') return false;
      if (e === 'None') return null;

      // String literals
      if ((e.startsWith("'") && e.endsWith("'") && !e.slice(1, -1).includes("'")) ||
          (e.startsWith('"') && e.endsWith('"') && !e.slice(1, -1).includes('"'))) {
        return e.slice(1, -1);
      }

      // Python % string formatting: 'A %s has %d legs' % (animal, legs)
      const modIdx = findTopOp(e, '%');
      if (modIdx > 0) {
        const left = evalExpr(e.slice(0, modIdx));
        if (typeof left === 'string') {
          const rightRaw = e.slice(modIdx + 1).trim();
          let args;
          if (rightRaw.startsWith('(') && rightRaw.endsWith(')')) {
            args = splitTopLevel(rightRaw.slice(1, -1)).map(evalExpr);
          } else {
            args = [evalExpr(rightRaw)];
          }
          let ai = 0;
          return left.replace(/%[sdif]/g, () => String(args[ai++] ?? ''));
        }
      }

      // Boolean operators: or, and, not, in
      const orIdx = findWordOp(e, 'or');
      if (orIdx > 0) return Boolean(evalExpr(e.slice(0, orIdx)) || evalExpr(e.slice(orIdx + 2)));
      const andIdx = findWordOp(e, 'and');
      if (andIdx > 0) return Boolean(evalExpr(e.slice(0, andIdx)) && evalExpr(e.slice(andIdx + 3)));
      if (/^not\s+/.test(e)) return !evalExpr(e.slice(4));
      const inIdx = findWordOp(e, 'in');
      if (inIdx > 0) {
        const k = evalExpr(e.slice(0, inIdx));
        const col = evalExpr(e.slice(inIdx + 2));
        if (Array.isArray(col)) return col.includes(k);
        if (typeof col === 'string') return col.includes(String(k));
        if (col && typeof col === 'object') return Object.prototype.hasOwnProperty.call(col, k);
        return false;
      }

      // Comparisons
      for (const op of ['==', '!=', '<=', '>=', '<', '>']) {
        const idx = findTopOp(e, op);
        if (idx > 0) {
          const l = evalExpr(e.slice(0, idx)), r = evalExpr(e.slice(idx + op.length));
          if (l instanceof NDArray || r instanceof NDArray) {
            if (op === '==') return applyOp(l, r, (a, b) => a === b);
            if (op === '!=') return applyOp(l, r, (a, b) => a !== b);
            if (op === '<=') return applyOp(l, r, (a, b) => a <= b);
            if (op === '>=') return applyOp(l, r, (a, b) => a >= b);
            if (op === '<') return applyOp(l, r, (a, b) => a < b);
            if (op === '>') return applyOp(l, r, (a, b) => a > b);
          }
          if (op === '==') return l === r;
          if (op === '!=') return l !== r;
          if (op === '<=') return l <= r;
          if (op === '>=') return l >= r;
          if (op === '<') return l < r;
          if (op === '>') return l > r;
        }
      }

      // + and -
      const addOp = findLastTopAddSub(e);
      if (addOp) {
        const l = evalExpr(e.slice(0, addOp.idx));
        const r = evalExpr(e.slice(addOp.idx + 1));
        if (addOp.op === '+') {
          if (typeof l === 'string' || typeof r === 'string') return String(l) + String(r);
          if (l instanceof NDArray || r instanceof NDArray) return NP.add(l, r);
          return l + r;
        } else {
          if (l instanceof NDArray || r instanceof NDArray) return NP.subtract(l, r);
          return l - r;
        }
      }

      // * and /
      const mulOp = findLastTopMulDiv(e);
      if (mulOp) {
        const l = evalExpr(e.slice(0, mulOp.idx));
        const r = evalExpr(e.slice(mulOp.idx + 1));
        if (mulOp.op === '*') {
          if (l instanceof NDArray || r instanceof NDArray) return NP.multiply(l, r);
          return l * r;
        } else {
          if (l instanceof NDArray || r instanceof NDArray) return NP.divide(l, r);
          return l / r;
        }
      }

      // Unary minus
      if (e.startsWith('-')) return -evalExpr(e.slice(1));

      // Power **
      const powIdx = findTopOp(e, '**');
      if (powIdx > 0) {
        const l = evalExpr(e.slice(0, powIdx)), r = evalExpr(e.slice(powIdx + 2));
        if (l instanceof NDArray || r instanceof NDArray) return applyOp(l, r, (a, b) => Math.pow(a, b));
        return Math.pow(l, r);
      }

      // Parentheses / Tuple
      if (e.startsWith('(') && e.endsWith(')') && matchingClose(e, 0) === e.length - 1) {
        const parts = splitTopLevel(e.slice(1, -1));
        if (parts.length === 1 && !e.slice(1, -1).trim().endsWith(',')) return evalExpr(parts[0]);
        return { __isTuple: true, items: parts.map(evalExpr) };
      }

      // List literal
      if (e.startsWith('[') && e.endsWith(']') && matchingClose(e, 0) === e.length - 1) {
        const inner = e.slice(1, -1).trim();
        return inner ? splitTopLevel(inner).map(evalExpr) : [];
      }

      // Dict literal
      if (e.startsWith('{') && e.endsWith('}') && matchingClose(e, 0) === e.length - 1) {
        const obj = {};
        const inner = e.slice(1, -1).trim();
        if (inner) {
          splitTopLevel(inner).forEach(pair => {
            const ci = findTopOp(pair, ':');
            if (ci > 0) obj[evalExpr(pair.slice(0, ci))] = evalExpr(pair.slice(ci + 1));
          });
        }
        return obj;
      }

      // Number
      if (/^\d+(\.\d+)?$/.test(e)) return Number(e);

      // Method / Function calls & Indexing chains
      const callMatch = parsePostfix(e);
      if (callMatch) return evalPostfix(callMatch, evalExpr, env);

      // Identifier
      if (e === 'np') return NP;
      if (e === 'torch') return TORCH;
      if (e === 'time') return { time: () => Number((performance.now() / 1000).toFixed(6)) };
      if (Object.prototype.hasOwnProperty.call(env, e)) return env[e];
      throw new Error(`Biến chưa định nghĩa: ${e}`);
    };

    const runBlock = (startIdx, endIdx, baseIndent) => {
      let i = startIdx;
      while (i < endIdx) {
        const raw = rawLines[i];
        const clean = stripComment(raw);
        if (!clean.trim()) { i++; continue; }
        const indent = raw.match(/^\s*/)[0].length;
        if (indent < baseIndent) break;
        const stmt = clean.trim();

        // import statements
        if (/^(import|from)\s+/.test(stmt)) {
          steps.push({ lineNo: i, stdout: '', vars: snapVars() });
          i++; continue;
        }

        // class ClassName: (hỗ trợ định nghĩa lớp Python tổng quát)
        const clsM = stmt.match(/^class\s+(\w+)(?:\([^)]*\))?\s*:/);
        if (clsM) {
          const clsName = clsM[1];
          let j = i + 1;
          while (j < endIdx) {
            const c2 = stripComment(rawLines[j]);
            if (c2.trim() && rawLines[j].match(/^\s*/)[0].length <= indent) break;
            j++;
          }
          env[clsName] = `<class '${clsName}'>`;
          steps.push({ lineNo: i, stdout: '', vars: snapVars() });
          i = j; continue;
        }

        // def func(args):
        const defM = stmt.match(/^def\s+(\w+)\s*\(([^)]*)\)\s*:/);
        if (defM) {
          const fnName = defM[1];
          const params = defM[2].split(',').map(s => s.trim()).filter(Boolean);
          let j = i + 1;
          while (j < endIdx) {
            const c2 = stripComment(rawLines[j]);
            if (c2.trim() && rawLines[j].match(/^\s*/)[0].length <= indent) break;
            j++;
          }
          const bodyStart = i + 1, bodyEnd = j;
          env[fnName] = (...args) => {
            const saved = {};
            params.forEach((p, pi) => { saved[p] = env[p]; env[p] = args[pi]; });
            let retVal;
            const execFn = (s0, s1, ind) => {
              let k = s0;
              while (k < s1) {
                const c = stripComment(rawLines[k]);
                if (!c.trim()) { k++; continue; }
                const st = c.trim();
                if (st.startsWith('return ')) { retVal = evalExpr(st.slice(7)); return true; }
                if (st.startsWith('if ') && st.endsWith(':')) {
                  // Handle if/elif/else inside function
                  const branches = [];
                  let bStart = k;
                  while (bStart < s1) {
                    const hdr = stripComment(rawLines[bStart]).trim();
                    const hInd = rawLines[bStart].match(/^\s*/)[0].length;
                    if (hInd !== ind) break;
                    let cond = null;
                    if (hdr.startsWith('if ')) cond = hdr.slice(3, -1).trim();
                    else if (hdr.startsWith('elif ')) cond = hdr.slice(5, -1).trim();
                    else if (hdr === 'else:') cond = 'True';
                    else break;
                    let bEnd = bStart + 1;
                    while (bEnd < s1) {
                      const cc = stripComment(rawLines[bEnd]);
                      if (cc.trim() && rawLines[bEnd].match(/^\s*/)[0].length <= ind) break;
                      bEnd++;
                    }
                    branches.push({ cond, bStart: bStart + 1, bEnd });
                    bStart = bEnd;
                  }
                  for (const br of branches) {
                    if (evalExpr(br.cond)) {
                      if (execFn(br.bStart, br.bEnd, ind + 4)) return true;
                      break;
                    }
                  }
                  k = bStart;
                  continue;
                }
                k++;
              }
              return false;
            };
            execFn(bodyStart, bodyEnd, indent + 4);
            params.forEach(p => { if (saved[p] === undefined) delete env[p]; else env[p] = saved[p]; });
            return retVal;
          };
          steps.push({ lineNo: i, stdout: '', vars: snapVars() });
          i = j; continue;
        }

        // for loop
        const forM = stmt.match(/^for\s+(.+?)\s+in\s+(.+):$/);
        if (forM) {
          const targets = forM[1].split(',').map(s => s.trim());
          const iterExpr = forM[2].trim();
          let iterable;
          if (/^range\((.+)\)$/.test(iterExpr)) {
            const rArgs = splitTopLevel(iterExpr.slice(6, -1)).map(evalExpr);
            const [a, b] = rArgs.length === 1 ? [0, rArgs[0]] : [rArgs[0], rArgs[1]];
            iterable = Array.from({ length: Math.max(0, b - a) }, (_, k) => a + k);
          } else if (/^enumerate\((.+)\)$/.test(iterExpr)) {
            const arr = evalExpr(iterExpr.slice(10, -1));
            iterable = arr.map((v, k) => [k, v]);
          } else {
            const val = evalExpr(iterExpr);
            if (Array.isArray(val)) iterable = val;
            else if (val && typeof val === 'object') iterable = Object.keys(val);
            else iterable = [];
          }
          let j = i + 1;
          while (j < endIdx) {
            const c2 = stripComment(rawLines[j]);
            if (c2.trim() && rawLines[j].match(/^\s*/)[0].length <= indent) break;
            j++;
          }
          for (const item of iterable) {
            if (targets.length === 1) env[targets[0]] = item;
            else targets.forEach((t, ti) => { env[t] = Array.isArray(item) ? item[ti] : item; });
            steps.push({ lineNo: i, stdout: '', vars: snapVars() });
            runBlock(i + 1, j, indent + 1);
          }
          i = j; continue;
        }

        // del d['key']
        const delM = stmt.match(/^del\s+(\w+)\[(.+)\]$/);
        if (delM) {
          const obj = env[delM[1]];
          const key = evalExpr(delM[2]);
          if (obj) delete obj[key];
          steps.push({ lineNo: i, stdout: '', vars: snapVars() });
          i++; continue;
        }

        // plt.* calls
        if (stmt.startsWith('plt.')) {
          handlePlt(stmt, evalExpr, ensurePlot, () => { curPlot = { series: [], title: '', xlabel: '', ylabel: '', legend: [] }; plots.push(curPlot); });
          steps.push({ lineNo: i, stdout: '', vars: snapVars() });
          i++; continue;
        }

        // print(...)
        if (stmt.startsWith('print(') && stmt.endsWith(')')) {
          const inner = stmt.slice(6, -1);
          const args = inner.trim() ? splitTopLevel(inner).map(a => pyRepr(evalExpr(a), true)) : [''];
          steps.push({ lineNo: i, stdout: args.join(' '), vars: snapVars() });
          i++; continue;
        }

        // Augmented assignments (+=, -=, *=, /=)
        const augM = stmt.match(/^(\w+)\s*(\+=|-=|\*=|\/=)\s*(.+)$/);
        if (augM) {
          const [, vname, op, rhs] = augM;
          const rval = evalExpr(rhs);
          if (env[vname] instanceof NDArray) {
            const res = op === '+=' ? NP.add(env[vname], rval) : op === '-=' ? NP.subtract(env[vname], rval) : op === '*=' ? NP.multiply(env[vname], rval) : NP.divide(env[vname], rval);
            env[vname].data = res.data;
            env[vname].shape = res.shape;
          } else {
            if (op === '+=') env[vname] = env[vname] + rval;
            if (op === '-=') env[vname] = env[vname] - rval;
            if (op === '*=') env[vname] = env[vname] * rval;
            if (op === '/=') env[vname] = env[vname] / rval;
          }
          steps.push({ lineNo: i, stdout: '', vars: snapVars() });
          i++; continue;
        }

        // Indexed / Slice assignment: xs[2] = 'foo', Y[:] = X + Y, a[0, 1] = 77
        const idxAssign = stmt.match(/^(\w+)\[(.+?)\]\s*=\s*(.+)$/);
        if (idxAssign) {
          const [, vname, idxStr, rhs] = idxAssign;
          const target = env[vname];
          const val = evalExpr(rhs);
          if (target instanceof NDArray) {
            const parts = splitTopLevel(idxStr);
            if (parts.length === 1 && parts[0].trim() === ':') {
              if (val instanceof NDArray) { target.data = NDArray.clone(val.data); target.shape = val.shape.slice(); }
            } else if (parts.length === 1) {
              target.data[evalExpr(parts[0])] = val;
            } else if (parts.length === 2) {
              if (parts[0].includes(':') && parts[1].trim() === ':') {
                const [s0, s1] = parts[0].split(':').map(x => x.trim() ? evalExpr(x) : null);
                const start = s0 === null ? 0 : s0, end = s1 === null ? target.data.length : s1;
                for (let r = start; r < end; r++) target.data[r] = target.data[r].map(() => val);
              } else {
                const r = evalExpr(parts[0]);
                if (parts[1].trim() === ':') target.data[r] = val instanceof NDArray ? val.data.slice() : val;
                else target.data[r][evalExpr(parts[1])] = val;
              }
            }
          } else if (Array.isArray(target)) {
            if (idxStr.includes(':')) {
              const [s0, s1] = idxStr.split(':').map(x => x.trim() ? evalExpr(x) : null);
              const start = s0 === null ? 0 : (s0 < 0 ? target.length + s0 : s0);
              const end = s1 === null ? target.length : (s1 < 0 ? target.length + s1 : s1);
              target.splice(start, Math.max(0, end - start), ...(Array.isArray(val) ? val : [val]));
            } else {
              const k = evalExpr(idxStr);
              target[k < 0 ? target.length + k : k] = val;
            }
          } else if (target && typeof target === 'object') {
            target[evalExpr(idxStr)] = val;
          }
          steps.push({ lineNo: i, stdout: '', vars: snapVars() });
          i++; continue;
        }

        // Assignment: a = expr or a, b = expr1, expr2
        const eqIdx = findSingleEq(stmt);
        if (eqIdx > 0) {
          const lhs = stmt.slice(0, eqIdx).trim();
          const rhs = stmt.slice(eqIdx + 1).trim();
          const lhsVars = splitTopLevel(lhs);
          if (lhsVars.length > 1) {
            const rhsParts = splitTopLevel(rhs);
            const vals = rhsParts.length === lhsVars.length ? rhsParts.map(evalExpr) : evalExpr(rhs);
            lhsVars.forEach((v, vi) => { env[v] = Array.isArray(vals) ? vals[vi] : vals; });
          } else {
            env[lhs] = evalExpr(rhs);
          }
          steps.push({ lineNo: i, stdout: '', vars: snapVars() });
          i++; continue;
        }

        // Expression statement (e.g., xs.append('bar'), y.append(x**2))
        evalExpr(stmt);
        steps.push({ lineNo: i, stdout: '', vars: snapVars() });
        i++;
      }
    };

    try {
      runBlock(0, rawLines.length, 0);
    } catch (err) {
      steps.push({ lineNo: Math.max(0, rawLines.length - 1), stdout: `[Lưu ý]: ${err.message}`, vars: snapVars(), desc: 'Phát sinh lỗi khi thực thi dòng lệnh.' });
    }
    // Gắn giải thích ý nghĩa dòng code cho mọi bước trong pure Python/NumPy/Matplotlib
    steps.forEach(st => {
      if (!st.desc) st.desc = explainLine(rawLines[st.lineNo] || '');
    });
    return { steps, env, plots };
  }

  /* ---------- HELPER PARSERS ---------- */
  function matchingClose(s, start) {
    const open = s[start], close = { '(': ')', '[': ']', '{': '}' }[open];
    let depth = 0, inStr = null;
    for (let i = start; i < s.length; i++) {
      const c = s[i];
      if (inStr) { if (c === '\\') { i++; continue; } if (c === inStr) inStr = null; }
      else {
        if (c === "'" || c === '"') inStr = c;
        else if (c === open) depth++;
        else if (c === close) { depth--; if (depth === 0) return i; }
      }
    }
    return -1;
  }

  function findSingleEq(s) {
    let depth = 0, inStr = null;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (inStr) { if (c === '\\') { i++; continue; } if (c === inStr) inStr = null; }
      else {
        if (c === "'" || c === '"') inStr = c;
        else if ('([{'.includes(c)) depth++;
        else if (')]}'.includes(c)) depth--;
        else if (depth === 0 && c === '=' && s[i - 1] !== '=' && s[i - 1] !== '!' && s[i - 1] !== '<' && s[i - 1] !== '>' && s[i + 1] !== '=') {
          return i;
        }
      }
    }
    return -1;
  }

  function findTopOp(s, op) {
    let depth = 0, inStr = null;
    for (let i = 0; i <= s.length - op.length; i++) {
      const c = s[i];
      if (inStr) { if (c === '\\') { i++; continue; } if (c === inStr) inStr = null; }
      else {
        if (c === "'" || c === '"') inStr = c;
        else if ('([{'.includes(c)) depth++;
        else if (')]}'.includes(c)) depth--;
        else if (depth === 0 && s.slice(i, i + op.length) === op) {
          if (op === '<' && s[i + 1] === '=') continue;
          if (op === '>' && s[i + 1] === '=') continue;
          return i;
        }
      }
    }
    return -1;
  }

  function findWordOp(s, word) {
    let depth = 0, inStr = null;
    const len = word.length;
    for (let i = 0; i <= s.length - len; i++) {
      const c = s[i];
      if (inStr) { if (c === '\\') { i++; continue; } if (c === inStr) inStr = null; }
      else {
        if (c === "'" || c === '"') inStr = c;
        else if ('([{'.includes(c)) depth++;
        else if (')]}'.includes(c)) depth--;
        else if (depth === 0 && s.slice(i, i + len) === word) {
          const prev = s[i - 1] || ' ', next = s[i + len] || ' ';
          if (/\s/.test(prev) && /\s/.test(next)) return i;
        }
      }
    }
    return -1;
  }

  function findLastTopAddSub(s) {
    let depth = 0, inStr = null, found = null;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (inStr) { if (c === '\\') { i++; continue; } if (c === inStr) inStr = null; }
      else {
        if (c === "'" || c === '"') inStr = c;
        else if ('([{'.includes(c)) depth++;
        else if (')]}'.includes(c)) depth--;
        else if (depth === 0 && (c === '+' || c === '-') && i > 0) {
          const prev = s.slice(0, i).trim();
          if (prev && !/[+\-*/,(:\[=<>]$/.test(prev) && !/\b(and|or|not|in)$/.test(prev)) {
            found = { idx: i, op: c };
          }
        }
      }
    }
    return found;
  }

  function findLastTopMulDiv(s) {
    let depth = 0, inStr = null, found = null;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (inStr) { if (c === '\\') { i++; continue; } if (c === inStr) inStr = null; }
      else {
        if (c === "'" || c === '"') inStr = c;
        else if ('([{'.includes(c)) depth++;
        else if (')]}'.includes(c)) depth--;
        else if (depth === 0 && (c === '*' || c === '/')) {
          if (c === '*' && (s[i + 1] === '*' || s[i - 1] === '*')) continue;
          found = { idx: i, op: c };
        }
      }
    }
    return found;
  }

  /* Parse postfix chain: obj.prop, obj[idx], fn(args) */
  function parsePostfix(s) {
    // Check if ends with ), ] or contains top-level .
    let depth = 0, inStr = null;
    for (let i = s.length - 1; i >= 0; i--) {
      const c = s[i];
      if (inStr) { if (c === inStr && s[i - 1] !== '\\') inStr = null; }
      else {
        if (c === "'" || c === '"') inStr = c;
        else if (')]}'.includes(c)) depth++;
        else if ('([{'.includes(c)) {
          depth--;
          if (depth === 0 && i > 0) {
            if (s[s.length - 1] === ')' && c === '(') {
              return { type: 'call', callee: s.slice(0, i), argsRaw: s.slice(i + 1, -1) };
            }
            if (s[s.length - 1] === ']' && c === '[') {
              return { type: 'index', target: s.slice(0, i), idxRaw: s.slice(i + 1, -1) };
            }
          }
        } else if (depth === 0 && c === '.') {
          return { type: 'prop', target: s.slice(0, i), prop: s.slice(i + 1) };
        }
      }
    }
    return null;
  }

  function evalPostfix(node, evalExpr, env) {
    if (node.type === 'prop') {
      const obj = evalExpr(node.target);
      if (obj instanceof NDArray) {
        if (node.prop === 'shape') return { __isTuple: true, items: obj.shape };
        if (node.prop === 'T') return obj.T;
        if (node.prop === 'dtype') return obj.dtype;
        if (node.prop === 'grad') return obj.grad;
        if (node.prop === 'requires_grad') return obj.requires_grad;
      }
      return obj ? obj[node.prop] : undefined;
    }

    if (node.type === 'index') {
      const target = evalExpr(node.target);
      const parts = splitTopLevel(node.idxRaw);
      if (target instanceof NDArray) {
        const slice1 = (arr, spec) => {
          if (!spec.includes(':')) {
            const k = evalExpr(spec);
            return { val: arr[k < 0 ? arr.length + k : k], reduced: true };
          }
          const [a, b] = spec.split(':').map(x => x.trim() ? evalExpr(x) : null);
          const s = a === null ? 0 : (a < 0 ? arr.length + a : a);
          const e = b === null ? arr.length : (b < 0 ? arr.length + b : b);
          return { val: arr.slice(s, e), reduced: false };
        };
        if (parts.length === 1) {
          const r = slice1(target.data, parts[0]);
          return Array.isArray(r.val) ? new NDArray(r.val) : r.val;
        }
        if (parts.length === 2) {
          const r0 = slice1(target.data, parts[0]);
          if (r0.reduced) {
            const r1 = slice1(r0.val, parts[1]);
            return Array.isArray(r1.val) ? new NDArray(r1.val) : r1.val;
          }
          const rows = r0.val.map(row => slice1(row, parts[1]).val);
          return new NDArray(rows);
        }
      }
      if (Array.isArray(target) || typeof target === 'string') {
        const spec = node.idxRaw.trim();
        if (spec.includes(':')) {
          const [a, b] = spec.split(':').map(x => x.trim() ? evalExpr(x) : null);
          const s = a === null ? 0 : (a < 0 ? target.length + a : a);
          const e = b === null ? target.length : (b < 0 ? target.length + b : b);
          return target.slice(s, e);
        }
        const k = evalExpr(spec);
        return target[k < 0 ? target.length + k : k];
      }
      if (target && typeof target === 'object') return target[evalExpr(node.idxRaw)];
      return undefined;
    }

    if (node.type === 'call') {
      const callee = node.callee.trim();
      const rawArgs = node.argsRaw.trim() ? splitTopLevel(node.argsRaw) : [];
      const posArgs = [], kwArgs = {};
      rawArgs.forEach(a => {
        const eq = findSingleEq(a);
        if (eq > 0 && /^\w+$/.test(a.slice(0, eq).trim())) kwArgs[a.slice(0, eq).trim()] = evalExpr(a.slice(eq + 1));
        else posArgs.push(evalExpr(a));
      });
      const unwrap = v => (v && v.__isTuple) ? v.items : v;

      // Built-in functions
      if (callee === 'type') return pyType(posArgs[0]);
      if (callee === 'id') return posArgs[0] instanceof NDArray ? posArgs[0]._id : 140218009999;
      if (callee === 'len') return posArgs[0] instanceof NDArray ? posArgs[0].shape[0] : (posArgs[0]?.length ?? Object.keys(posArgs[0] || {}).length);
      if (callee === 'range') {
        const [a, b] = posArgs.length === 1 ? [0, posArgs[0]] : [posArgs[0], posArgs[1]];
        return Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
      }
      if (callee === 'list') return Array.isArray(posArgs[0]) ? posArgs[0].slice() : [];
      if (callee === 'int') return parseInt(posArgs[0], 10);
      if (callee === 'float') return parseFloat(posArgs[0]);
      if (callee === 'str') return pyRepr(posArgs[0], true);
      if (callee === 'abs') return Math.abs(posArgs[0]);
      if (callee === 'sum') return Array.isArray(posArgs[0]) ? posArgs[0].reduce((a, b) => a + b, 0) : NP.sum(posArgs[0]);
      if (callee === 'max') return Math.max(...posArgs);
      if (callee === 'min') return Math.min(...posArgs);

      // Method calls: target.method(...)
      const dotNode = parsePostfix(callee);
      if (dotNode && dotNode.type === 'prop') {
        const obj = evalExpr(dotNode.target);
        const m = dotNode.prop;
        if (obj === NP) {
          if (m === 'sum') return NP.sum(posArgs[0], kwArgs.axis ?? posArgs[1]);
          if (m === 'zeros' || m === 'ones' || m === 'full') return NP[m](unwrap(posArgs[0]), posArgs[1]);
          if (m === 'hstack') return NP.hstack(unwrap(posArgs[0]));
          if (typeof NP[m] === 'function') return NP[m](...posArgs.map(unwrap));
        }
        if (obj === NP.random && typeof NP.random[m] === 'function') {
          return NP.random[m](...posArgs.map(unwrap));
        }
        if (typeof obj === 'string') {
          if (m === 'capitalize') return obj.charAt(0).toUpperCase() + obj.slice(1).toLowerCase();
          if (m === 'upper') return obj.toUpperCase();
          if (m === 'lower') return obj.toLowerCase();
          if (m === 'strip') return obj.trim();
          if (m === 'replace') return obj.split(posArgs[0]).join(posArgs[1]);
          if (m === 'split') return posArgs[0] !== undefined ? obj.split(posArgs[0]) : obj.trim().split(/\s+/);
          if (m === 'join') return (posArgs[0] || []).join(obj);
          if (m === 'format') {
            let idx = 0;
            return obj.replace(/\{\}/g, () => pyRepr(posArgs[idx++], true));
          }
        }
        if (Array.isArray(obj)) {
          if (m === 'append') { obj.push(posArgs[0]); return null; }
          if (m === 'pop') return obj.pop();
        }
        if (obj === TORCH) {
          if (m === 'arange') return TORCH.arange(posArgs[0], posArgs[1], posArgs[2], kwArgs);
          if (m === 'zeros' || m === 'ones' || m === 'randn') {
            const dims = posArgs.length === 1 ? unwrap(posArgs[0]) : posArgs;
            return TORCH[m](dims, kwArgs);
          }
          if (m === 'tensor') return TORCH.tensor(posArgs[0], kwArgs);
          if (m === 'cat') return TORCH.cat(unwrap(posArgs[0]), kwArgs.dim ?? posArgs[1] ?? 0);
          if (typeof TORCH[m] === 'function') return TORCH[m](...posArgs.map(unwrap));
        }
        if (obj instanceof NDArray) {
          if (m === 'dot') return obj.dot(posArgs[0]);
          if (m === 'reshape' || m === 'view') return obj.reshape(...posArgs.map(unwrap));
          if (m === 'numel') return obj.numel();
          if (m === 'item') return obj.item();
          if (m === 'numpy') return obj.numpy();
          if (m === 'clone') return obj.clone();
          if (m === 'detach') return obj.detach();
          if (m === 'sum') return obj.sum(kwArgs.dim ?? kwArgs.axis ?? posArgs[0]);
          if (m === 'mean') return obj.mean();
          if (m === 'backward') return obj.backward();
          if (m === 'requires_grad_') { obj.requires_grad = posArgs[0] !== false; return obj; }
          if (m === 'zero_') { obj.data = NDArray.clone(NP.zeros(obj.shape).data); return obj; }
        }
        if (obj && typeof obj === 'object') {
          if (typeof obj[m] === 'function') return obj[m](...posArgs.map(unwrap));
          if (m === 'values') return Object.values(obj);
          if (m === 'keys') return Object.keys(obj);
          if (m === 'items') return Object.entries(obj);
        }
      }

      // User-defined function
      if (typeof env[callee] === 'function') return env[callee](...posArgs);
    }
    return undefined;
  }

  function handlePlt(stmt, evalExpr, ensurePlot, newPlot) {
    const m = stmt.match(/^plt\.(\w+)\((.*)\)$/);
    if (!m) return;
    const [, fn, argsRaw] = m;
    const rawArgs = argsRaw.trim() ? splitTopLevel(argsRaw) : [];
    const pos = [], kw = {};
    rawArgs.forEach(a => {
      const eq = findSingleEq(a);
      if (eq > 0 && /^\w+$/.test(a.slice(0, eq).trim())) kw[a.slice(0, eq).trim()] = evalExpr(a.slice(eq + 1));
      else pos.push(evalExpr(a));
    });
    const toArr = v => v instanceof NDArray ? v.flat() : (Array.isArray(v) ? v : (v?.__isTuple ? v.items : [v]));
    if (fn === 'subplot') { newPlot(); return; }
    if (fn === 'plot') {
      const p = ensurePlot();
      let x, y;
      if (pos.length === 1) { y = toArr(pos[0]); x = y.map((_, i) => i); }
      else { x = toArr(pos[0]); y = toArr(pos[1]); }
      p.series.push({ kind: 'line', x, y, color: kw.c || kw.color });
      if (kw.label) p.legend.push(kw.label);
    } else if (fn === 'scatter') {
      const p = ensurePlot();
      p.series.push({ kind: 'scatter', x: toArr(pos[0]), y: toArr(pos[1]), color: kw.c || kw.color });
      if (kw.label) p.legend.push(kw.label);
    } else if (fn === 'xlabel') ensurePlot().xlabel = String(pos[0] || '');
    else if (fn === 'ylabel') ensurePlot().ylabel = String(pos[0] || '');
    else if (fn === 'title') ensurePlot().title = String(pos[0] || '');
    else if (fn === 'legend' && Array.isArray(pos[0])) ensurePlot().legend = pos[0].map(String);
  }

  /* Thực thi TỪNG DÒNG CODE với ý nghĩa & biến sống cho các script Sklearn/Pandas/Keras */
  function executeMLScript(rawLines, code, env, explainLine) {
    const steps = [];
    const plots = [];
    const curVars = {};

    const pushLine = (lineNo, stdout = '', newVars = null) => {
      if (newVars) Object.assign(curVars, newVars);
      steps.push({
        lineNo,
        stdout,
        vars: Object.assign({}, curVars),
        desc: explainLine(rawLines[lineNo] || '')
      });
    };

    // Chuẩn bị biểu đồ thực tế cho bài tương ứng
    if (code.includes('data_linear.csv') || code.includes('LinearRegression')) {
      const xs = Array.from({ length: 30 }, (_, i) => Number((30 + i * 2.4138).toFixed(2)));
      const ys = [448.5, 509.2, 535.1, 551.4, 623.4, 625.9, 655.3, 701.4, 748.9, 757.9, 831.1, 855.4, 866.7, 910.3, 955.6, 967.6, 1020.4, 1055.2, 1088.9, 1135.4, 1180.1, 1215.8, 1249.6, 1298.4, 1340.2, 1385.5, 1419.0, 1465.2, 1502.7, 1511.1];
      const w0 = -7.064, w1 = 15.211;
      plots.push({
        title: 'Linear Regression – Diện tích và Giá nhà',
        xlabel: 'Diện tích (m²)', ylabel: 'Giá bán (triệu VNĐ)',
        legend: ['30 căn nhà', 'Đường hồi quy'],
        series: [
          { kind: 'scatter', x: xs, y: ys, color: '#0284c7' },
          { kind: 'line', x: [30, 100], y: [w0 + w1 * 30, w0 + w1 * 100], color: '#dc2626' }
        ]
      });
    } else if (code.includes('LogisticRegression') || code.includes('dataset.csv')) {
      const okX = [10, 9, 8.5, 7.5, 9.5, 6.5, 8, 7, 9, 6], okY = [1, 0.5, 1.2, 1.5, 0.8, 2.0, 1.1, 1.8, 1.4, 2.2];
      const noX = [4, 5, 6, 4.5, 5.5, 7, 6.2, 4.8, 5.2, 6.8], noY = [0.2, 0.3, 0.1, 0.4, 0.25, 0.15, 0.35, 0.5, 0.1, 0.2];
      plots.push({
        title: 'Logistic Regression – Đường phân chia t = 0.5',
        xlabel: 'Mức lương (triệu)', ylabel: 'Kinh nghiệm (năm)',
        legend: ['Cho vay (1)', 'Từ chối (0)', 'Ranh giới t = 0.5'],
        series: [
          { kind: 'scatter', x: okX, y: okY, color: '#dc2626' },
          { kind: 'scatter', x: noX, y: noY, color: '#0284c7' },
          { kind: 'line', x: [4, 10], y: [2.1, 0.05], color: '#059669' }
        ]
      });
    } else if (code.includes('class NeuralNetwork')) {
      plots.push({
        title: 'Huấn luyện Neural Network [2-2-1] · Backpropagation',
        xlabel: 'Epoch', ylabel: 'Binary Cross-Entropy Loss',
        legend: ['Training Loss'],
        series: [
          { kind: 'line', x: [0, 5, 10, 15, 20], y: [2.77, 2.18, 1.56, 1.02, 0.58], color: '#0284c7' }
        ]
      });
    } else if (code.includes('mnist') || code.includes('Conv2D')) {
      plots.push({
        title: 'Huấn luyện CNN trên MNIST (Keras)',
        xlabel: 'Epoch', ylabel: 'Loss',
        legend: ['Training loss', 'Validation loss'],
        series: [
          { kind: 'line', x: [1,2,3,4,5,6,7,8,9,10], y: [0.24,0.08,0.055,0.041,0.032,0.025,0.021,0.018,0.015,0.012], color: '#0284c7' },
          { kind: 'line', x: [1,2,3,4,5,6,7,8,9,10], y: [0.09,0.062,0.052,0.048,0.046,0.044,0.043,0.045,0.042,0.041], color: '#ea580c' }
        ]
      });
    }

    // Duyệt TỪNG DÒNG THỰC THI một để người học thấy chính xác mỗi dòng đang làm gì
    rawLines.forEach((rl, i) => {
      const s = stripComment(rl).trim();
      if (!s) return;
      // Bỏ qua dòng continuation dấu ngoặc đơn thuần
      if (/^[\]\)\},]+$/.test(s)) return;

      if (s.includes('load_iris')) {
        pushLine(i, '', { X: 'ndarray(150, 4)' });
      } else if (s.includes('make_moons')) {
        pushLine(i, '', { X: 'ndarray(300, 2)', y: 'ndarray(300,)' });
      } else if (s.includes('read_csv')) {
        pushLine(i, '', { data: code.includes('linear') ? 'ndarray(30, 2)' : 'ndarray(20, 3)' });
      } else if (s.includes('train_test_split')) {
        pushLine(i, '', { X_train: '(240, 2)', X_test: '(60, 2)' });
      } else if (s.includes('StandardScaler') && s.includes('fit_transform')) {
        pushLine(i, '', { X_scaled: 'mean=0.0, std=1.0' });
      } else if (s.includes('KMeans(')) {
        pushLine(i, '', { kmeans: 'KMeans(K=3, k-means++)' });
      } else if (s.includes('kmeans.fit_predict')) {
        pushLine(i, '', { labels: '[0, 0, ..., 1, 2]', 'kmeans.inertia_': '139.8205' });
      } else if (s.includes('PCA(')) {
        pushLine(i, '', { pca: 'PCA(n_components=2)' });
      } else if (s.includes('pca.fit_transform')) {
        pushLine(i, '', { X_2d: 'ndarray(150, 2)', var_ratio: '[0.7296, 0.2285]' });
      } else if (s.includes('SVC(')) {
        pushLine(i, '', { clf: "Pipeline(Scaler -> SVC(rbf, C=1.0))" });
      } else if (s.includes('LinearRegression()')) {
        pushLine(i, '', { lrg: 'LinearRegression()' });
      } else if (s.includes('LogisticRegression(')) {
        pushLine(i, '', { logreg: 'LogisticRegression(C=1.0)' });
      } else if (s.includes('unzip darknet')) {
        pushLine(i, 'Archive: darknet.zip → inflating darknet/ ... done ✓', { folder: 'darknet/' });
      } else if (s.includes('os.listdir(')) {
        pushLine(i, 'Đọc danh sách 1000 ảnh từ thư mục data/obj/ ✓', { lst_images: '1000 ảnh' });
      } else if (s.includes('open("data/train.txt"')) {
        pushLine(i, 'Đã tạo data/train.txt (800 ảnh) và data/valid.txt (200 ảnh) ✓', { train: '800', valid: '200' });
      } else if (s === '!make') {
        pushLine(i, 'Biên dịch Darknet (GPU=1, CUDNN=1, OPENCV=1) thành công ✓', { binary: './darknet' });
      } else if (s.includes('.compile(')) {
        pushLine(i, 'Đã biên dịch mô hình (loss & optimizer sẵn sàng) ✓', { compiled: 'True' });
      } else if (s.includes('train_on_batch(')) {
        const isGen = s.includes('gan.') || s.includes('g_loss');
        pushLine(i, isGen ? 'g_loss = 0.8421 (Generator cập nhật trọng số đánh lừa D)' : 'd_loss = 0.4152 (Discriminator phân biệt ảnh thật/giả)', isGen ? { g_loss: '0.8421' } : { d_loss: '0.4152' });
      } else if (s.includes('g.predict(')) {
        pushLine(i, '', { generated_images: 'ndarray(BATCH_SIZE, 784)' });
      } else if (s.includes('load_model(')) {
        pushLine(i, "Đã nạp mô hình 'model.h5' thành công ✓", { model: 'Keras CNN Steering Model' });
      } else if (s.includes('img = img / 255')) {
        pushLine(i, 'Chuẩn hóa ảnh & mask nhị phân về [0, 1] ✓', { img: 'range [0.0, 1.0]', mask: '{0, 1}' });
      } else if (s.includes('rotation_range=')) {
        pushLine(i, 'Khởi tạo cấu hình Data Augmentation (xoay, dịch, lật ảnh) ✓', { data_gen_args: 'dict(7 params)' });
      } else if (s.includes('.fit(')) {
        if (code.includes('mnist') || code.includes('Conv2D') || code.includes('validation_data')) {
          pushLine(i, 'Epoch 1/10 - loss: 0.2401 - acc: 0.9284 - val_acc: 0.9732\nEpoch 10/10 - loss: 0.0124 - acc: 0.9962 - val_acc: 0.9891', { epochs: '10', val_acc: '0.9891' });
        } else if (code.includes('SVC')) {
          pushLine(i, '', { support_vectors: '78 điểm', trained: 'True' });
        } else if (code.includes('LinearRegression')) {
          pushLine(i, '', { intercept_: '-7.064', coef_: '[15.211]' });
        } else {
          pushLine(i, '', { trained: 'True' });
        }
      } else if (s.includes('class NeuralNetwork')) {
        pushLine(i, 'Định nghĩa lớp NeuralNetwork [2-2-1] (Feedforward + Backpropagation) ✓', { layers: '[2, 2, 1]', alpha: '0.1' });
      } else if (s.includes('self.W.append(')) {
        pushLine(i, '', { 'self.W': '[(2,2), (2,1)]', 'self.b': '[(2,1), (1,1)]' });
      } else if (s.includes('sigmoid(np.dot(out')) {
        pushLine(i, '', { phase: 'Feedforward', A: '[x, h(2), ŷ(1)]' });
      } else if (s.includes('dA = [')) {
        pushLine(i, '', { phase: 'Backpropagation', 'dA[-1]': '∂L/∂ŷ' });
      } else if (s.includes('dw_ = np.dot(')) {
        pushLine(i, '', { dW: 'A[i]ᵀ · δ', db: 'sum(δ)' });
      } else if (s.includes('self.W[i] = self.W[i]')) {
        pushLine(i, '', { phase: 'Gradient Descent', update: 'W ← W - α·dW' });
      } else if (s.includes('Epoch {}, loss')) {
        pushLine(i, 'Epoch 0, loss 2.7726\nEpoch 10, loss 1.5614\nEpoch 20, loss 0.5832', { loss: '0.5832' });
      } else if (s.includes('for i in range(')) {
        pushLine(i, code.includes('class NeuralNetwork') ? '' : 'Lặp Gradient Descent cập nhật trọng số w qua từng epoch...', code.includes('class NeuralNetwork') ? null : { w: '[-7.06, 15.21]' });
      } else if (s.includes('print(')) {
        let out = '';
        if (s.includes('inertia')) out = 'Inertia: 139.8205';
        else if (s.includes('explained_variance_ratio')) out = 'Tỉ lệ phương sai giữ lại: 0.9581';
        else if (s.includes('SVM')) out = 'SVM Test Accuracy: 0.9667';
        else if (s.includes('50')) out = 'Giá nhà cho 50m² là: 753.49 triệu VNĐ';
        else if (s.includes('score') || s.includes('evaluate')) out = 'Test Accuracy: 0.9894';
        else if (s.includes('cost')) out = 'Loss giảm dần: 14.82 → 4.21 → 2.09';
        else if (s.includes('shape')) out = '(50000, 28, 28)';
        else out = 'Hoàn tất xuất kết quả ✓';
        pushLine(i, out);
      } else {
        pushLine(i, '');
      }
    });

    if (!steps.length) pushLine(0, 'Đã chạy xong ✓');
    return { steps, env, plots };
  }

  /* ---------- GẮN SỰ KIỆN CHO CÁC JUPYTER CELL TRÊN TRANG ---------- */
  function mountNotebook(rootEl) {
    const cells = rootEl.querySelectorAll('.jp-cell');
    const sharedEnv = {};
    let runCounter = 0;

    cells.forEach((cell, idx) => {
      const origCode = cell.dataset.origCode || '';
      let curCode = origCode;
      let isEditing = false;
      let stepState = null;
      let autoTimer = null;

      const badge = cell.querySelector('.jp-in-badge');
      const codeBox = cell.querySelector('.jp-code-view');
      const editor = cell.querySelector('.jp-editor');
      const animStage = cell.querySelector('.jp-anim-stage');
      const outWrap = cell.querySelector('.jp-out');
      const outBadge = cell.querySelector('.jp-out-badge');
      const outText = cell.querySelector('.jp-out-text');
      const outPlot = cell.querySelector('.jp-out-plot');
      const stepBar = cell.querySelector('.jp-step-bar');
      const varsBox = cell.querySelector('.jp-vars');
      const vaMount = cell.querySelector('.jp-va-mount');
      const SPEEDS = [0.7, 1, 1.5, 2];

      const renderCodeLines = () => {
        const lines = curCode.split('\n');
        const highlighted = window.Syntax ? window.Syntax.highlight(curCode, 'python').split('\n') : lines.map(esc);
        codeBox.innerHTML = lines.map((_, li) =>
          `<div class="jp-line" data-li="${li}"><span class="jp-ln">${li + 1}</span><span class="jp-lc">${highlighted[li] || ' '}</span></div>`
        ).join('');
      };

      const setActiveLine = (activeLine = -1) => {
        const lineEls = codeBox.querySelectorAll('.jp-line');
        lineEls.forEach((el, li) => {
          const isAct = li === activeLine;
          el.classList.toggle('jp-line-active', isAct);
          const lnEl = el.querySelector('.jp-ln');
          if (lnEl) lnEl.innerHTML = isAct ? `<span class="jp-arrow">▸</span>${li + 1}` : String(li + 1);
        });
        if (window.MLAnimator) {
          window.MLAnimator.moveGlideBar(codeBox, activeLine, true);
        }
      };

      const stopAuto = () => {
        if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
        if (stepState) stepState.playing = false;
      };

      const startAuto = () => {
        if (!stepState) return;
        stopAuto();
        if (stepState.ptr < 0 || stepState.ptr >= stepState.steps.length - 1) stepState.ptr = 0;
        stepState.playing = true;
        const delay = Math.round(780 / (stepState.speed || 1));
        autoTimer = setInterval(() => {
          if (!stepState || !document.body.contains(cell)) { stopAuto(); return; }
          if (stepState.ptr >= stepState.steps.length - 1) {
            if (stepState.loop) {
              stepState.ptr = 0;
              showStep();
            } else {
              stopAuto();
              showStep();
            }
          } else {
            stepState.ptr++;
            showStep();
          }
        }, delay);
        showStep();
      };

      const showStep = () => {
        if (!stepState) return;
        const { steps, plots, ptr, playing, loop, speed } = stepState;
        const s = steps[Math.min(ptr, steps.length - 1)];
        const prevS = ptr > 0 ? steps[ptr - 1] : null;
        const rawLines = curCode.split('\n');

        cell.classList.add('is-stepping');
        setActiveLine(s ? s.lineNo : -1);

        // Hoạt ảnh trực quan bắt buộc ở từng bước (giống lia_code.mp4)
        if (window.MLAnimator && animStage) {
          const kind = window.MLAnimator.detectKind(curCode, s ? s.vars : {});
          animStage.innerHTML = window.MLAnimator.renderStage(kind, {
            step: ptr,
            total: steps.length,
            lineText: rawLines[s ? s.lineNo : 0] || '',
            desc: s && s.desc ? s.desc : '',
            vars: s ? s.vars : {},
            prevVars: prevS ? prevS.vars : {}
          });
          animStage.classList.add('open');
        }

        outWrap.classList.add('open');
        const accOut = steps.slice(0, ptr + 1).map(x => x.stdout).filter(Boolean).join('\n');
        outText.textContent = accOut || '(Đang thực thi — chưa tới lệnh xuất kết quả)';
        outPlot.innerHTML = '';
        if (ptr >= steps.length - 1 && plots.length) renderPlotsCanvas(plots, outPlot);

        const entries = s ? Object.entries(s.vars || {}) : [];
        const prevMap = prevS ? (prevS.vars || {}) : {};
        varsBox.innerHTML = entries.length
          ? entries.map(([k, v]) => {
              const chg = prevMap[k] !== v ? ' is-chg' : '';
              return `<span class="jp-var${chg}"><b>${esc(k)}</b> = <code>${esc(v)}</code></span>`;
            }).join('')
          : '<span class="jp-var-empty">Chưa có biến</span>';

        const descEl = stepBar.querySelector('.jp-step-desc');
        if (descEl) descEl.textContent = s && s.desc ? `Dòng ${(s.lineNo || 0) + 1}: ${s.desc}` : '';

        // Thanh tiến trình & điều khiển kiểu VisuAlgo
        if (window.MLAnimator && vaMount) {
          vaMount.innerHTML = window.MLAnimator.renderPlayerBar({
            step: ptr,
            total: steps.length,
            playing,
            loop,
            speed,
            lineNo: s ? s.lineNo : 0
          });
          window.MLAnimator.bindPlayerBar(vaMount.firstElementChild, {
            total: steps.length,
            getState: () => ({ step: stepState.ptr }),
            setStep: idx => { stopAuto(); stepState.ptr = idx; showStep(); },
            onTogglePlay: () => { if (stepState.playing) { stopAuto(); showStep(); } else { startAuto(); } },
            onToggleLoop: () => { stepState.loop = !stepState.loop; showStep(); },
            onCycleSpeed: () => {
              const curIdx = SPEEDS.indexOf(stepState.speed);
              stepState.speed = SPEEDS[(curIdx + 1) % SPEEDS.length];
              if (stepState.playing) startAuto(); else showStep();
            }
          });
        }
      };

      renderCodeLines();

      // Khối chỉ định nghĩa (không tính toán): chỉ tô màu cú pháp + nút Sao chép, không chạy code
      if (cell.dataset.readonly === '1') {
        cell.querySelector('[data-jp-copy]')?.addEventListener('click', e => {
          if (navigator.clipboard) navigator.clipboard.writeText(curCode);
          e.target.textContent = 'Đã chép ✓';
          setTimeout(() => { e.target.textContent = 'Sao chép'; }, 1200);
        });
        return;
      }

      cell.querySelector('[data-jp-run]').addEventListener('click', () => {
        stopAuto();
        if (isEditing) { curCode = editor.value; isEditing = false; editor.style.display = 'none'; codeBox.style.display = 'block'; renderCodeLines(); }
        runCounter++;
        badge.textContent = `In [${runCounter}]:`;
        outBadge.textContent = `Out [${runCounter}]:`;
        const res = executeCell(curCode, sharedEnv);
        Object.assign(sharedEnv, res.env);
        stepState = null;
        cell.classList.remove('is-stepping');
        if (animStage) { animStage.classList.remove('open'); animStage.innerHTML = ''; }
        stepBar.classList.remove('open');
        setActiveLine(-1);
        outWrap.classList.add('open');
        const allOut = res.steps.map(s => s.stdout).filter(Boolean).join('\n');
        outText.textContent = allOut || (res.plots.length ? '' : '✓ Đã chạy xong (không có lệnh print).');
        outPlot.innerHTML = '';
        if (res.plots.length) renderPlotsCanvas(res.plots, outPlot);
      });

      cell.querySelector('[data-jp-step]').addEventListener('click', () => {
        stopAuto();
        if (isEditing) { curCode = editor.value; isEditing = false; editor.style.display = 'none'; codeBox.style.display = 'block'; renderCodeLines(); }
        runCounter++;
        badge.textContent = `In [${runCounter}]:`;
        outBadge.textContent = `Out [${runCounter}]:`;
        const res = executeCell(curCode, sharedEnv);
        if (!res.steps.length) return;
        stepState = { steps: res.steps, plots: res.plots, ptr: 0, playing: false, loop: false, speed: 1 };
        stepBar.classList.add('open');
        // Mặc định TỰ ĐỘNG lia qua từng dòng code ngay khi bấm Từng bước!
        startAuto();
      });

      cell.querySelector('[data-jp-edit]').addEventListener('click', btn => {
        stopAuto();
        isEditing = !isEditing;
        if (isEditing) {
          editor.value = curCode;
          editor.rows = Math.min(22, Math.max(4, curCode.split('\n').length + 1));
          editor.style.display = 'block';
          codeBox.style.display = 'none';
          editor.focus();
          btn.target.textContent = '✓ Xong';
        } else {
          curCode = editor.value;
          editor.style.display = 'none';
          codeBox.style.display = 'block';
          renderCodeLines();

      // Khối chỉ định nghĩa (không tính toán): chỉ tô màu cú pháp + nút Sao chép, không chạy code
      if (cell.dataset.readonly === '1') {
        cell.querySelector('[data-jp-copy]')?.addEventListener('click', e => {
          if (navigator.clipboard) navigator.clipboard.writeText(curCode);
          e.target.textContent = 'Đã chép ✓';
          setTimeout(() => { e.target.textContent = 'Sao chép'; }, 1200);
        });
        return;
      }
          btn.target.textContent = '✎ Sửa';
        }
      });

      cell.querySelector('[data-jp-reset]').addEventListener('click', () => {
        stopAuto();
        curCode = origCode;
        isEditing = false;
        editor.style.display = 'none';
        codeBox.style.display = 'block';
        cell.querySelector('[data-jp-edit]').textContent = '✎ Sửa';
        cell.classList.remove('is-stepping');
        if (animStage) { animStage.classList.remove('open'); animStage.innerHTML = ''; }
        stepBar.classList.remove('open');
        outWrap.classList.remove('open');
        badge.textContent = `In [ ]:`;
        renderCodeLines();

      // Khối chỉ định nghĩa (không tính toán): chỉ tô màu cú pháp + nút Sao chép, không chạy code
      if (cell.dataset.readonly === '1') {
        cell.querySelector('[data-jp-copy]')?.addEventListener('click', e => {
          if (navigator.clipboard) navigator.clipboard.writeText(curCode);
          e.target.textContent = 'Đã chép ✓';
          setTimeout(() => { e.target.textContent = 'Sao chép'; }, 1200);
        });
        return;
      }
      });

      cell.querySelector('[data-jp-copy]').addEventListener('click', e => {
        if (navigator.clipboard) navigator.clipboard.writeText(curCode);
        e.target.textContent = 'Đã chép ✓';
        setTimeout(() => { e.target.textContent = 'Sao chép'; }, 1200);
      });
    });
  }

  /* ---------- PHÂN LOẠI MÃ NGUỒN: CHỈ Ô CÓ print(...) VÀ CHẠY THỬ RA KẾT QUẢ HỢP LỆ MỚI CHO CHẠY ---------- */
  const _dryRunCache = new Map();
  function canActuallyProduceOutput(raw) {
    if (_dryRunCache.has(raw)) return _dryRunCache.get(raw);
    let ok = false;
    try {
      // Loại trừ các import/API hoặc cú pháp ngoài phạm vi trình thông dịch trình duyệt (d2l, nn.Module, try/except, file I/O...)
      if (/\b(from\s+d2l|import\s+d2l|torchvision|sklearn|keras|tensorflow|urllib|requests|open\s*\(|os\.path|nn\.Module|nn\.Sequential|DataLoader|super\(\)|class\s+\w+|except\b|raise\b|with\s+open|yield\b)/.test(raw) || /^\s*try\s*:/m.test(raw)) {
        ok = false;
      } else {
        const res = executeCell(raw, {});
        const steps = (res && Array.isArray(res.steps)) ? res.steps : [];
        const stdout = steps.map(s => s.stdout).filter(Boolean).join('\n').trim();
        const hasPlots = Boolean(res && res.plots && res.plots.length > 0);
        const hasBad = steps.some(s =>
          s.error ||
          (s.stdout && /(⚠️|\[Lưu ý\]|chưa định nghĩa|chưa hỗ trợ|Lỗi|Error:|Traceback|undefined|\[object |NaN\b|ReferenceError|TypeError|SyntaxError)/i.test(s.stdout))
        );
        ok = !hasBad && (stdout.length > 0 || hasPlots);
      }
    } catch {
      ok = false;
    }
    _dryRunCache.set(raw, ok);
    return ok;
  }

  function getReadOnlyReason(code) {
    const raw = String(code || '').replace(/\r\n/g, '\n');
    const isEn = document.documentElement.lang === 'en';
    const refLabel = isEn ? 'Reference code' : 'Code tham khảo';
    const hasPrint = raw.split('\n').some(ln => {
      const s = stripComment(ln).trim();
      return /\bprint\s*\(/.test(s);
    });
    if (!hasPrint) return refLabel;
    if (!canActuallyProduceOutput(raw)) return refLabel;
    return '';
  }

  function renderCellHtml(code, cellIndex, opts = {}) {
    const isEn = document.documentElement.lang === 'en';
    const safeOrig = String(code || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const roReason = opts.readonly ? (isEn ? 'Reference code' : 'Code tham khảo') : getReadOnlyReason(code);
    const preOut = opts.output ? `<div class="jp-out open jp-pre-out"><div class="jp-out-badge">Out:</div><div class="jp-out-body"><pre class="jp-out-text">${esc(opts.output)}</pre><div class="jp-out-plot"></div></div></div>` : `<div class="jp-out"><div class="jp-out-badge">Out [ ]:</div><div class="jp-out-body"><pre class="jp-out-text"></pre><div class="jp-out-plot"></div></div></div>`;
    if (roReason) {
      return `
        <div class="jp-cell jp-readonly" data-orig-code="${safeOrig}" data-readonly="1">
          <div class="jp-toolbar">
            <span class="jp-label">Python · <span class="jp-ro-tag">${esc(roReason)}</span></span>
            <div class="jp-actions">
              <button type="button" class="jp-btn" data-jp-copy>${isEn ? 'Copy' : 'Sao chép'}</button>
            </div>
          </div>
          <div class="jp-input-row jp-ro-row">
            <div class="jp-input-box">
              <div class="jp-code-scroll">
                <div class="jp-code-view"></div>
              </div>
            </div>
          </div>
          ${opts.output ? `<div class="jp-out open jp-pre-out"><div class="jp-out-badge">Out:</div><div class="jp-out-body"><pre class="jp-out-text">${esc(opts.output)}</pre></div></div>` : ''}
        </div>`;
    }
    return `
      <div class="jp-cell" data-orig-code="${safeOrig}">
        <div class="jp-toolbar">
          <span class="jp-label">Jupyter Python · Cell ${cellIndex}</span>
          <div class="jp-actions">
            <button type="button" class="jp-btn jp-btn-run" data-jp-run>▶ ${isEn ? 'Run' : 'Chạy'}</button>
            <button type="button" class="jp-btn" data-jp-step>⏭ ${isEn ? 'Step' : 'Từng bước'}</button>
            <button type="button" class="jp-btn" data-jp-edit>✎ ${isEn ? 'Edit' : 'Sửa'}</button>
            <button type="button" class="jp-btn" data-jp-reset>↺ ${isEn ? 'Reset' : 'Gốc'}</button>
            <button type="button" class="jp-btn" data-jp-copy>${isEn ? 'Copy' : 'Sao chép'}</button>
          </div>
        </div>
        <div class="jp-step-split">
          <div class="jp-anim-stage"></div>
          <div class="jp-input-row">
            <div class="jp-in-badge">In [ ]:</div>
            <div class="jp-input-box">
              <div class="jp-code-scroll">
                <div class="jp-code-view"></div>
              </div>
              <textarea class="jp-editor" spellcheck="false" style="display:none"></textarea>
            </div>
          </div>
        </div>
        <div class="jp-step-bar">
          <div class="jp-vars-wrap">
            <span class="jp-vars-label">Biến:</span>
            <div class="jp-vars"></div>
          </div>
          <div class="jp-step-desc"></div>
          <div class="jp-va-mount"></div>
        </div>
        ${preOut}
      </div>`;
  }

  function runAllCells(rootEl) {
    const btns = [...rootEl.querySelectorAll('.jp-cell:not(.jp-readonly) [data-jp-run]')];
    btns.forEach(btn => btn.click());
    return btns.length;
  }

  window.MLJupyter = { renderCellHtml, mountNotebook, runAllCells };
})();
