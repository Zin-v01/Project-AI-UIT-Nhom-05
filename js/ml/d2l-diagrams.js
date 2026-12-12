/* =========================================================================
 * HÌNH MINH HỌA VECTOR CHUẨN HỌC THUẬT D2L.AI (TIKZ / MATPLOTLIB STYLE)
 * - Nền trong suốt/trắng sạch, không đóng khung thô
 * - Bảng màu chuẩn sách D2L: xanh thép #2b6cb0, cam đất #c86d1f, lục #2f855a
 * - Phông chữ toán học serif (Cambria Math / STIX / Times New Roman)
 * ========================================================================= */
(function () {
  const SERIF = 'Cambria Math, STIX Two Math, Georgia, Times New Roman, serif';

  const MARKERS = `
    <defs>
      <marker id="d2lBlueArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M0,1.2 L9,5 L0,8.8 z" fill="#2b6cb0"/>
      </marker>
      <marker id="d2lOchreArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M0,1.2 L9,5 L0,8.8 z" fill="#c86d1f"/>
      </marker>
      <marker id="d2lDarkArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M0,1.5 L9,5 L0,8.5 z" fill="#1e293b"/>
      </marker>
      <marker id="d2lGreenArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M0,1.2 L9,5 L0,8.8 z" fill="#2f855a"/>
      </marker>
    </defs>`;

  const DIAGRAMS = {
    /* Figure 1.3.5 (Ảnh 1): Vector projection ||y|| cos(theta) */
    'dot-projection': `
      <svg viewBox="0 0 360 220" class="d2l-svg d2l-svg-clean" role="img" aria-label="Phép chiếu trực giao vector y lên x">
        ${MARKERS}
        <!-- Vector x (steel blue) -->
        <line x1="78" y1="168" x2="294" y2="112" stroke="#2b6cb0" stroke-width="3" marker-end="url(#d2lBlueArr)"/>
        <text x="306" y="114" font-family="${SERIF}" font-size="18" font-weight="700" fill="#2b6cb0">x</text>
        <!-- Vector y (ochre) -->
        <line x1="78" y1="168" x2="178" y2="42" stroke="#c86d1f" stroke-width="3" marker-end="url(#d2lOchreArr)"/>
        <text x="176" y="28" font-family="${SERIF}" font-size="18" font-weight="700" fill="#8b4513">y</text>
        <!-- Dashed perpendicular projection line -->
        <line x1="178" y1="42" x2="205" y2="135" stroke="#475569" stroke-width="1.6" stroke-dasharray="5 4"/>
        <!-- Right angle symbol -->
        <path d="M193,138 L190,126 L202,123" fill="none" stroke="#475569" stroke-width="1.4"/>
        <!-- Angle arc theta -->
        <path d="M118,158 A42,42 0 0,0 105,134" fill="none" stroke="#1e293b" stroke-width="1.4"/>
        <text x="122" y="143" font-family="${SERIF}" font-style="italic" font-size="16" fill="#1e293b">θ</text>
        <!-- Green measure bracket ||y|| cos theta -->
        <g stroke="#2f855a" stroke-width="2.2">
          <line x1="84" y1="184" x2="210" y2="151"/>
          <line x1="82" y1="178" x2="86" y2="190"/>
          <line x1="208" y1="145" x2="212" y2="157"/>
        </g>
        <text x="155" y="196" text-anchor="middle" transform="rotate(-14.5 155 196)" font-family="${SERIF}" font-size="16" fill="#2f855a">‖<tspan font-weight="700">y</tspan>‖ cos <tspan font-style="italic">θ</tspan></text>
      </svg>`,

    /* Figure 1.3.6 (Ảnh 1 popup): Four unit vector angles cos(0), cos(60), cos(90), cos(180) */
    'cosine-angles': `
      <svg viewBox="0 0 640 128" class="d2l-svg d2l-svg-clean" role="img" aria-label="Tích vô hướng hai vector đơn vị theo góc theta">
        ${MARKERS}
        <!-- 0 deg -->
        <g transform="translate(80,96)">
          <text x="0" y="-72" text-anchor="middle" font-family="${SERIF}" font-size="13.5" fill="#1e293b"><tspan font-weight="700">u</tspan><tspan baseline-shift="super" font-size="9">⊤</tspan><tspan font-weight="700">v</tspan> = cos 0° = 1</text>
          <path d="M-46,0 A46,46 0 0,1 46,0" fill="none" stroke="#cbd5e1" stroke-width="1.3"/>
          <line x1="0" y1="2" x2="44" y2="2" stroke="#2b6cb0" stroke-width="2.6" marker-end="url(#d2lBlueArr)"/>
          <line x1="0" y1="-2" x2="44" y2="-2" stroke="#c86d1f" stroke-width="2.6" marker-end="url(#d2lOchreArr)"/>
          <text x="54" y="12" font-family="${SERIF}" font-size="13" font-weight="700" fill="#2b6cb0">u</text>
          <text x="54" y="-4" font-family="${SERIF}" font-size="13" font-weight="700" fill="#c86d1f">v</text>
        </g>
        <!-- 60 deg -->
        <g transform="translate(240,96)">
          <text x="0" y="-72" text-anchor="middle" font-family="${SERIF}" font-size="13.5" fill="#1e293b"><tspan font-weight="700">u</tspan><tspan baseline-shift="super" font-size="9">⊤</tspan><tspan font-weight="700">v</tspan> = cos 60° = 0.5</text>
          <path d="M-46,0 A46,46 0 0,1 46,0" fill="none" stroke="#cbd5e1" stroke-width="1.3"/>
          <path d="M18,0 A18,18 0 0,0 9,-15.5" fill="none" stroke="#475569" stroke-width="1.1"/>
          <text x="19" y="-6" font-family="${SERIF}" font-size="11" fill="#1e293b">60°</text>
          <line x1="0" y1="0" x2="44" y2="0" stroke="#2b6cb0" stroke-width="2.6" marker-end="url(#d2lBlueArr)"/>
          <line x1="0" y1="0" x2="22" y2="-38" stroke="#c86d1f" stroke-width="2.6" marker-end="url(#d2lOchreArr)"/>
          <text x="53" y="4" font-family="${SERIF}" font-size="13" font-weight="700" fill="#2b6cb0">u</text>
          <text x="27" y="-42" font-family="${SERIF}" font-size="13" font-weight="700" fill="#c86d1f">v</text>
        </g>
        <!-- 90 deg -->
        <g transform="translate(400,96)">
          <text x="0" y="-72" text-anchor="middle" font-family="${SERIF}" font-size="13.5" fill="#1e293b"><tspan font-weight="700">u</tspan><tspan baseline-shift="super" font-size="9">⊤</tspan><tspan font-weight="700">v</tspan> = cos 90° = 0</text>
          <path d="M-46,0 A46,46 0 0,1 46,0" fill="none" stroke="#cbd5e1" stroke-width="1.3"/>
          <path d="M9,0 L9,-9 L0,-9" fill="none" stroke="#475569" stroke-width="1.2"/>
          <line x1="0" y1="0" x2="44" y2="0" stroke="#2b6cb0" stroke-width="2.6" marker-end="url(#d2lBlueArr)"/>
          <line x1="0" y1="0" x2="0" y2="-44" stroke="#c86d1f" stroke-width="2.6" marker-end="url(#d2lOchreArr)"/>
          <text x="53" y="4" font-family="${SERIF}" font-size="13" font-weight="700" fill="#2b6cb0">u</text>
          <text x="-4" y="-50" font-family="${SERIF}" font-size="13" font-weight="700" fill="#c86d1f">v</text>
        </g>
        <!-- 180 deg -->
        <g transform="translate(560,96)">
          <text x="0" y="-72" text-anchor="middle" font-family="${SERIF}" font-size="13.5" fill="#1e293b"><tspan font-weight="700">u</tspan><tspan baseline-shift="super" font-size="9">⊤</tspan><tspan font-weight="700">v</tspan> = cos 180° = −1</text>
          <path d="M-46,0 A46,46 0 0,1 46,0" fill="none" stroke="#cbd5e1" stroke-width="1.3"/>
          <path d="M12,0 A12,12 0 0,0 -12,0" fill="none" stroke="#475569" stroke-width="1.1"/>
          <text x="0" y="-17" text-anchor="middle" font-family="${SERIF}" font-size="11" fill="#1e293b">180°</text>
          <line x1="0" y1="0" x2="44" y2="0" stroke="#2b6cb0" stroke-width="2.6" marker-end="url(#d2lBlueArr)"/>
          <line x1="0" y1="0" x2="-44" y2="0" stroke="#c86d1f" stroke-width="2.6" marker-end="url(#d2lOchreArr)"/>
          <text x="53" y="4" font-family="${SERIF}" font-size="13" font-weight="700" fill="#2b6cb0">u</text>
          <text x="-58" y="4" font-family="${SERIF}" font-size="13" font-weight="700" fill="#c86d1f">v</text>
        </g>
      </svg>`,

    /* Figure 1.3.7 (Ảnh 3): L1 norm vs L2 norm on 3x4 grid */
    'l1-l2-norm': `
      <svg viewBox="0 0 430 270" class="d2l-svg d2l-svg-clean" role="img" aria-label="So sánh chuẩn L1 và L2 trên lưới tọa độ">
        ${MARKERS}
        <!-- Subtle 3x4 coordinate grid (each cell = 42px) -->
        <g stroke="#cbd5e1" stroke-width="1">
          ${[0, 1, 2, 3].map(i => `<line x1="${106 + i * 42}" y1="64" x2="${106 + i * 42}" y2="232"/>`).join('')}
          ${[0, 1, 2, 3, 4].map(j => `<line x1="106" y1="${64 + j * 42}" x2="232" y2="${64 + j * 42}"/>`).join('')}
        </g>
        <!-- Axes -->
        <line x1="88" y1="64" x2="274" y2="64" stroke="#1e293b" stroke-width="1.8" marker-end="url(#d2lDarkArr)"/>
        <line x1="106" y1="254" x2="106" y2="28" stroke="#1e293b" stroke-width="1.8" marker-end="url(#d2lDarkArr)"/>
        <!-- L1 Manhattan path (ochre) -->
        <polyline points="106,64 232,64 232,232" fill="none" stroke="#c86d1f" stroke-width="3.6" stroke-linejoin="round"/>
        <text x="169" y="46" text-anchor="middle" font-family="${SERIF}" font-size="18" fill="#8b4513">3</text>
        <text x="247" y="154" font-family="${SERIF}" font-size="18" fill="#8b4513">4</text>
        <text x="242" y="44" font-family="${SERIF}" font-size="18" fill="#8b4513">‖<tspan font-weight="700">x</tspan>‖<tspan baseline-shift="sub" font-size="12">1</tspan> = 3 + 4 = 7</text>
        <!-- L2 Euclidean vector (steel blue) -->
        <line x1="106" y1="64" x2="230" y2="229" stroke="#2b6cb0" stroke-width="3.4" marker-end="url(#d2lBlueArr)"/>
        <text x="115" y="218" font-family="${SERIF}" font-size="18" fill="#2b6cb0">‖<tspan font-weight="700">x</tspan>‖<tspan baseline-shift="sub" font-size="12">2</tspan> = 5</text>
        <!-- Endpoint x = (3, -4) -->
        <circle cx="232" cy="232" r="3.5" fill="#1e293b"/>
        <text x="244" y="238" font-family="${SERIF}" font-size="18" fill="#1e293b"><tspan font-weight="700">x</tspan> = (3, −4)</text>
      </svg>`,

    /* Tensor Rank Ladder (D2L 1.1) */
    'tensor-rank-ladder': `
      <svg viewBox="0 0 680 185" class="d2l-svg d2l-svg-clean" role="img" aria-label="Bậc Tensor từ 0D đến 4D">
        ${MARKERS}
        <!-- 0D -->
        <g transform="translate(18,22)">
          <text x="48" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#2b6cb0">0D · Scalar</text>
          <rect x="26" y="42" width="44" height="36" rx="4" fill="#ebf4ff" stroke="#2b6cb0" stroke-width="1.6"/>
          <text x="48" y="65" text-anchor="middle" font-family="${SERIF}" font-size="15" font-weight="700" fill="#1e293b">3.5</text>
          <text x="48" y="106" text-anchor="middle" font-size="11" font-family="monospace" fill="#475569">shape: ()</text>
          <text x="48" y="124" text-anchor="middle" font-size="10.5" fill="#64748b">Vô hướng / Loss</text>
        </g>
        <!-- 1D -->
        <g transform="translate(142,22)">
          <text x="58" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#2b6cb0">1D · Vector</text>
          <g transform="translate(6,46)">
            ${[0, 1, 2, 3].map(i => `<rect x="${i * 26}" y="0" width="26" height="28" fill="#ebf4ff" stroke="#2b6cb0" stroke-width="1.4"/><text x="${i * 26 + 13}" y="19" text-anchor="middle" font-family="${SERIF}" font-size="13">${i}</text>`).join('')}
          </g>
          <text x="58" y="106" text-anchor="middle" font-size="11" font-family="monospace" fill="#475569">shape: (4,)</text>
          <text x="58" y="124" text-anchor="middle" font-size="10.5" fill="#64748b">1 mẫu đặc trưng</text>
        </g>
        <!-- 2D -->
        <g transform="translate(284,22)">
          <text x="54" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#2f855a">2D · Matrix</text>
          <g transform="translate(15,30)">
            ${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${c * 26}" y="${r * 20}" width="26" height="20" fill="${r % 2 ? '#e6f4ea' : '#f0fdf4'}" stroke="#2f855a" stroke-width="1.2"/>`).join('')).join('')}
          </g>
          <text x="54" y="106" text-anchor="middle" font-size="11" font-family="monospace" fill="#475569">shape: (3, 3)</text>
          <text x="54" y="124" text-anchor="middle" font-size="10.5" fill="#64748b">Bảng / Ma trận W</text>
        </g>
        <!-- 3D -->
        <g transform="translate(422,22)">
          <text x="52" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#c86d1f">3D · Tensor</text>
          <g transform="translate(18,32)">
            <rect x="14" y="0" width="52" height="42" rx="2" fill="#fff7ed" stroke="#c86d1f"/>
            <rect x="7" y="7" width="52" height="42" rx="2" fill="#ffedd5" stroke="#c86d1f"/>
            <rect x="0" y="14" width="52" height="42" rx="2" fill="#fed7aa" stroke="#9a3412"/>
            <text x="26" y="40" text-anchor="middle" font-size="10.5" font-weight="700" fill="#7c2d12">C×H×W</text>
          </g>
          <text x="52" y="106" text-anchor="middle" font-size="11" font-family="monospace" fill="#475569">(3, 224, 224)</text>
          <text x="52" y="124" text-anchor="middle" font-size="10.5" fill="#64748b">1 ảnh RGB</text>
        </g>
        <!-- 4D -->
        <g transform="translate(556,22)">
          <text x="52" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">4D · Batch</text>
          <g transform="translate(18,30)">
            <rect x="18" y="0" width="44" height="36" rx="2" fill="#f1f5f9" stroke="#64748b"/>
            <rect x="12" y="6" width="44" height="36" rx="2" fill="#e2e8f0" stroke="#475569"/>
            <rect x="6" y="12" width="44" height="36" rx="2" fill="#cbd5e1" stroke="#334155"/>
            <rect x="0" y="18" width="44" height="36" rx="2" fill="#2b6cb0" stroke="#1e3a8a"/>
            <text x="22" y="40" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">N×C×H×W</text>
          </g>
          <text x="52" y="106" text-anchor="middle" font-size="11" font-family="monospace" fill="#475569">(B,3,H,W)</text>
          <text x="52" y="124" text-anchor="middle" font-size="10.5" fill="#64748b">Mini-batch ảnh</text>
        </g>
        <line x1="112" y1="82" x2="136" y2="82" stroke="#2b6cb0" stroke-width="1.6" marker-end="url(#d2lBlueArr)"/>
        <line x1="258" y1="82" x2="282" y2="82" stroke="#2b6cb0" stroke-width="1.6" marker-end="url(#d2lBlueArr)"/>
        <line x1="396" y1="82" x2="420" y2="82" stroke="#2b6cb0" stroke-width="1.6" marker-end="url(#d2lBlueArr)"/>
        <line x1="530" y1="82" x2="554" y2="82" stroke="#2b6cb0" stroke-width="1.6" marker-end="url(#d2lBlueArr)"/>
      </svg>`,

    /* Reshape and Slicing (D2L 1.1) */
    'tensor-reshape-slice': `
      <svg viewBox="0 0 680 176" class="d2l-svg d2l-svg-clean" role="img" aria-label="Reshape và Indexing trên Tensor">
        ${MARKERS}
        <text x="16" y="20" font-size="12" font-weight="700" fill="#1e293b">1. x = torch.arange(12)  (shape: (12,))</text>
        <g transform="translate(16,30)">
          ${Array.from({ length: 12 }, (_, i) => {
            const fill = i < 4 ? '#ebf4ff' : (i < 8 ? '#fff7ed' : '#f0fdf4');
            const st = i < 4 ? '#2b6cb0' : (i < 8 ? '#c86d1f' : '#2f855a');
            return `<rect x="${i * 53}" y="0" width="49" height="26" rx="3" fill="${fill}" stroke="${st}"/><text x="${i * 53 + 24.5}" y="17" text-anchor="middle" font-family="${SERIF}" font-size="12.5" font-weight="700" fill="#1e293b">${i}</text>`;
          }).join('')}
        </g>
        <line x1="150" y1="62" x2="150" y2="86" stroke="#2b6cb0" stroke-width="1.8" marker-end="url(#d2lBlueArr)"/>
        <text x="162" y="79" font-size="11" font-family="monospace" font-weight="700" fill="#2b6cb0">X = x.reshape(3, 4)  (row-major view)</text>
        <g transform="translate(46,92)">
          ${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => {
            const v = r * 4 + c;
            const fill = r === 0 ? '#ebf4ff' : (r === 1 ? '#fff7ed' : '#f0fdf4');
            const st = r === 0 ? '#2b6cb0' : (r === 1 ? '#c86d1f' : '#2f855a');
            const hi = r >= 1 && r < 3;
            return `<rect x="${c * 44}" y="${r * 24}" width="40" height="21" rx="3" fill="${fill}" stroke="${hi ? '#c86d1f' : st}" stroke-width="${hi ? '1.8' : '1.1'}"/><text x="${c * 44 + 20}" y="${r * 24 + 14.5}" text-anchor="middle" font-family="${SERIF}" font-size="12" font-weight="700">${v}</text>`;
          }).join('')).join('')}
        </g>
        <line x1="230" y1="136" x2="302" y2="136" stroke="#c86d1f" stroke-width="1.8" marker-end="url(#d2lOchreArr)"/>
        <text x="266" y="126" text-anchor="middle" font-size="11" font-family="monospace" font-weight="700" fill="#c86d1f">X[1:3]</text>
        <g transform="translate(314,98)">
          <text x="0" y="16" font-size="12" font-weight="700" fill="#1e293b">Chỉ mục &amp; Cắt lát (Indexing &amp; Slicing)</text>
          <text x="0" y="37" font-size="11" font-family="monospace" fill="#334155">X[-1]   → [8, 9, 10, 11]  (hàng cuối)</text>
          <text x="0" y="56" font-size="11" font-family="monospace" fill="#334155">X[1:3]  → hàng 1 và 2 · shape (2, 4)</text>
        </g>
      </svg>`,

    /* Broadcasting (D2L 1.1) */
    'tensor-broadcasting': `
      <svg viewBox="0 0 680 156" class="d2l-svg d2l-svg-clean" role="img" aria-label="Cơ chế Broadcasting trong PyTorch">
        <g transform="translate(24,34)">
          <text x="21" y="-10" text-anchor="middle" font-size="11" font-family="monospace" font-weight="700" fill="#2b6cb0">a (3,1)</text>
          ${[0, 1, 2].map(r => `<rect x="0" y="${r * 32}" width="42" height="28" rx="3" fill="#dbeafe" stroke="#2b6cb0"/><text x="21" y="${r * 32 + 19}" text-anchor="middle" font-family="${SERIF}" font-size="13" font-weight="700">${r}</text>`).join('')}
        </g>
        <text x="90" y="88" text-anchor="middle" font-family="${SERIF}" font-size="20" fill="#475569">+</text>
        <g transform="translate(114,66)">
          <text x="44" y="-10" text-anchor="middle" font-size="11" font-family="monospace" font-weight="700" fill="#2f855a">b (1,2)</text>
          <rect x="0" y="0" width="42" height="28" rx="3" fill="#dcfce7" stroke="#2f855a"/><text x="21" y="19" text-anchor="middle" font-family="${SERIF}" font-size="13" font-weight="700">0</text>
          <rect x="46" y="0" width="42" height="28" rx="3" fill="#dcfce7" stroke="#2f855a"/><text x="67" y="19" text-anchor="middle" font-family="${SERIF}" font-size="13" font-weight="700">1</text>
        </g>
        <text x="232" y="88" text-anchor="middle" font-size="18" fill="#2b6cb0">⇒</text>
        <g transform="translate(260,34)">
          <text x="44" y="-10" text-anchor="middle" font-size="10.5" fill="#2b6cb0">Mở rộng cột</text>
          ${[0, 1, 2].map(r => `
            <rect x="0" y="${r * 32}" width="42" height="28" rx="3" fill="#dbeafe" stroke="#2b6cb0"/><text x="21" y="${r * 32 + 19}" text-anchor="middle" font-family="${SERIF}" font-size="13" font-weight="700">${r}</text>
            <rect x="46" y="${r * 32}" width="42" height="28" rx="3" fill="#eff6ff" stroke="#60a5fa" stroke-dasharray="3 2"/><text x="67" y="${r * 32 + 19}" text-anchor="middle" font-family="${SERIF}" font-size="13" fill="#2b6cb0">${r}</text>
          `).join('')}
        </g>
        <text x="372" y="88" text-anchor="middle" font-family="${SERIF}" font-size="20" fill="#475569">+</text>
        <g transform="translate(396,34)">
          <text x="44" y="-10" text-anchor="middle" font-size="10.5" fill="#2f855a">Mở rộng hàng</text>
          ${[0, 1, 2].map(r => `
            <rect x="0" y="${r * 32}" width="42" height="28" rx="3" fill="${r ? '#f0fdf4' : '#dcfce7'}" stroke="${r ? '#4ade80' : '#2f855a'}" ${r ? 'stroke-dasharray="3 2"' : ''}/><text x="21" y="${r * 32 + 19}" text-anchor="middle" font-family="${SERIF}" font-size="13">0</text>
            <rect x="46" y="${r * 32}" width="42" height="28" rx="3" fill="${r ? '#f0fdf4' : '#dcfce7'}" stroke="${r ? '#4ade80' : '#2f855a'}" ${r ? 'stroke-dasharray="3 2"' : ''}/><text x="67" y="${r * 32 + 19}" text-anchor="middle" font-family="${SERIF}" font-size="13">1</text>
          `).join('')}
        </g>
        <text x="510" y="88" text-anchor="middle" font-family="${SERIF}" font-size="20" fill="#1e293b">=</text>
        <g transform="translate(538,34)">
          <text x="48" y="-10" text-anchor="middle" font-size="11" font-family="monospace" font-weight="700" fill="#c86d1f">a + b (3,2)</text>
          ${[[0, 1], [1, 2], [2, 3]].map((row, r) => `
            <rect x="0" y="${r * 32}" width="46" height="28" rx="3" fill="#fff7ed" stroke="#c86d1f"/><text x="23" y="${r * 32 + 19}" text-anchor="middle" font-family="${SERIF}" font-size="13.5" font-weight="700">${row[0]}</text>
            <rect x="50" y="${r * 32}" width="46" height="28" rx="3" fill="#fff7ed" stroke="#c86d1f"/><text x="73" y="${r * 32 + 19}" text-anchor="middle" font-family="${SERIF}" font-size="13.5" font-weight="700">${row[1]}</text>
          `).join('')}
        </g>
      </svg>`,

    /* Calculus Tangent Line (D2L 1.4): f(x) = 3x^2 - 4x and tangent y = 2x - 3 at x=1 */
    'calculus-tangent': `
      <svg viewBox="0 0 460 220" class="d2l-svg d2l-svg-clean" role="img" aria-label="Đường tiếp tuyến tại x=1 của f(x)=3x^2-4x">
        ${MARKERS}
        <!-- Grid -->
        <g stroke="#e2e8f0" stroke-width="1">
          ${[0, 1, 2, 3].map(i => `<line x1="${70 + i * 110}" y1="24" x2="${70 + i * 110}" y2="188"/>`).join('')}
          ${[0, 1, 2, 3, 4].map(j => `<line x1="56" y1="${32 + j * 38}" x2="418" y2="${32 + j * 38}"/>`).join('')}
        </g>
        <!-- Axes -->
        <line x1="56" y1="146" x2="424" y2="146" stroke="#1e293b" stroke-width="1.5" marker-end="url(#d2lDarkArr)"/>
        <line x1="70" y1="192" x2="70" y2="18" stroke="#1e293b" stroke-width="1.5" marker-end="url(#d2lDarkArr)"/>
        <!-- Curve f(x) = 3x^2 - 4x for x in [0, 3] mapped to x=[70..400], y=[-2..15] -->
        <path d="${Array.from({ length: 61 }, (_, i) => {
          const x = i * 0.05;
          const y = 3 * x * x - 4 * x;
          const px = 70 + x * 110;
          const py = 146 - y * 8.5;
          return (i ? 'L' : 'M') + px.toFixed(1) + ',' + Math.max(18, py).toFixed(1);
        }).join(' ')}" fill="none" stroke="#2b6cb0" stroke-width="2.6"/>
        <!-- Tangent line y = 2x - 3 at x=1 -->
        <line x1="70" y1="${(146 - (-3) * 8.5).toFixed(1)}" x2="400" y2="${(146 - 3 * 8.5).toFixed(1)}" stroke="#c86d1f" stroke-width="2.2" stroke-dasharray="6 4"/>
        <!-- Point (1, -1) -->
        <circle cx="180" cy="${(146 - (-1) * 8.5).toFixed(1)}" r="4.5" fill="#2f855a" stroke="#fff" stroke-width="1.5"/>
        <text x="192" y="168" font-family="${SERIF}" font-size="13.5" fill="#2f855a">(1, −1) · <tspan font-style="italic">f'</tspan>(1) = 2</text>
        <!-- Legend -->
        <line x1="94" y1="36" x2="122" y2="36" stroke="#2b6cb0" stroke-width="2.6"/>
        <text x="128" y="40" font-family="${SERIF}" font-size="13" fill="#1e293b"><tspan font-style="italic">f</tspan>(<tspan font-style="italic">x</tspan>) = 3<tspan font-style="italic">x</tspan>² − 4<tspan font-style="italic">x</tspan></text>
        <line x1="94" y1="56" x2="122" y2="56" stroke="#c86d1f" stroke-width="2.2" stroke-dasharray="6 4"/>
        <text x="128" y="60" font-family="${SERIF}" font-size="13" fill="#1e293b">Tiếp tuyến: <tspan font-style="italic">y</tspan> = 2<tspan font-style="italic">x</tspan> − 3</text>
        <text x="424" y="164" font-family="${SERIF}" font-style="italic" font-size="14" fill="#1e293b">x</text>
      </svg>`,

    /* Autograd Graph (D2L 1.5) */
    'autograd-graph': `
      <svg viewBox="0 0 680 144" class="d2l-svg d2l-svg-clean" role="img" aria-label="Đồ thị tính toán Autograd trong PyTorch">
        ${MARKERS}
        <rect x="18" y="30" width="128" height="50" rx="6" fill="#ebf4ff" stroke="#2b6cb0" stroke-width="1.5"/>
        <text x="82" y="51" text-anchor="middle" font-family="${SERIF}" font-size="13.5" font-weight="700" fill="#1e293b">x = [0, 1, 2, 3]</text>
        <text x="82" y="69" text-anchor="middle" font-size="10" font-family="monospace" fill="#2b6cb0">requires_grad=True</text>

        <rect x="196" y="30" width="132" height="50" rx="6" fill="#ffffff" stroke="#64748b" stroke-width="1.5"/>
        <text x="262" y="51" text-anchor="middle" font-family="${SERIF}" font-size="13.5" font-weight="700">u = xᵀx</text>
        <text x="262" y="69" text-anchor="middle" font-size="10.5" font-family="monospace" fill="#475569">0²+1²+2²+3² = 14</text>

        <rect x="378" y="30" width="118" height="50" rx="6" fill="#f0fdf4" stroke="#2f855a" stroke-width="1.5"/>
        <text x="437" y="51" text-anchor="middle" font-family="${SERIF}" font-size="13.5" font-weight="700" fill="#14532d">y = 2u</text>
        <text x="437" y="69" text-anchor="middle" font-size="10.5" font-family="monospace" fill="#2f855a">tensor(28.)</text>

        <rect x="546" y="30" width="116" height="50" rx="6" fill="#fff7ed" stroke="#c86d1f" stroke-width="1.5"/>
        <text x="604" y="51" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7c2d12">y.backward()</text>
        <text x="604" y="69" text-anchor="middle" font-family="${SERIF}" font-size="12" fill="#c86d1f">dy/dy = 1</text>

        <line x1="148" y1="55" x2="192" y2="55" stroke="#2b6cb0" stroke-width="2" marker-end="url(#d2lBlueArr)"/>
        <line x1="330" y1="55" x2="374" y2="55" stroke="#2b6cb0" stroke-width="2" marker-end="url(#d2lBlueArr)"/>
        <line x1="498" y1="55" x2="542" y2="55" stroke="#2b6cb0" stroke-width="2" marker-end="url(#d2lBlueArr)"/>
        <text x="340" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2b6cb0">Lan truyền xuôi (Forward Pass) → ghi lại đồ thị tính toán động</text>

        <path d="M546,88 C520,118 156,118 90,85" fill="none" stroke="#c86d1f" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#d2lOchreArr)"/>
        <text x="340" y="131" text-anchor="middle" font-family="${SERIF}" font-size="13" font-weight="700" fill="#c86d1f">← Lan truyền ngược (Backward): ∇ₓy = 4x = [0., 4., 8., 12.]</text>
      </svg>`,

    /* Probability Law of Large Numbers (D2L 1.6) */
    'probability-lln': `
      <svg viewBox="0 0 520 190" class="d2l-svg d2l-svg-clean" role="img" aria-label="Luật số lớn tung xúc xắc 6 mặt">
        ${MARKERS}
        <g stroke="#e2e8f0" stroke-width="1">
          <line x1="60" y1="40" x2="486" y2="40"/><line x1="60" y1="95" x2="486" y2="95"/><line x1="60" y1="150" x2="486" y2="150"/>
        </g>
        <line x1="60" y1="164" x2="492" y2="164" stroke="#1e293b" stroke-width="1.5" marker-end="url(#d2lDarkArr)"/>
        <line x1="60" y1="164" x2="60" y2="20" stroke="#1e293b" stroke-width="1.5" marker-end="url(#d2lDarkArr)"/>
        <!-- Theoretical p = 1/6 = 0.167 -->
        <line x1="60" y1="95" x2="486" y2="95" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="6 4"/>
        <text x="488" y="99" font-family="${SERIF}" font-size="12" fill="#1e293b">1/6</text>
        <!-- Simulated convergence paths -->
        <path d="M68,46 L110,126 L160,82 L220,104 L300,91 L390,97 L480,95" fill="none" stroke="#2b6cb0" stroke-width="2"/>
        <path d="M68,142 L110,74 L160,114 L220,86 L300,100 L390,93 L480,96" fill="none" stroke="#c86d1f" stroke-width="2"/>
        <path d="M68,108 L110,98 L160,72 L220,96 L300,94 L390,96 L480,94" fill="none" stroke="#2f855a" stroke-width="2"/>
        <text x="275" y="183" text-anchor="middle" font-size="11.5" fill="#475569">Số nhóm thử nghiệm (n = 1 → 500)</text>
        <text x="22" y="95" text-anchor="middle" transform="rotate(-90 22 95)" font-size="11.5" fill="#475569">Xác suất ước lượng</text>
      </svg>`,

    /* Residual Block (D2L Ch. 7 ResNet) */
    'resnet-block': `
      <svg viewBox="0 0 540 190" class="d2l-svg d2l-svg-clean" role="img" aria-label="So sánh khối thường và khối Residual (ResNet)">
        ${MARKERS}
        <!-- Left: Plain Block -->
        <g transform="translate(65,16)">
          <text x="65" y="12" text-anchor="middle" font-size="12" font-weight="700" fill="#475569">Khối thường (Plain)</text>
          <text x="65" y="166" text-anchor="middle" font-family="${SERIF}" font-size="14" font-weight="700">x</text>
          <line x1="65" y1="150" x2="65" y2="128" stroke="#1e293b" stroke-width="1.6" marker-end="url(#d2lDarkArr)"/>
          <rect x="18" y="94" width="94" height="30" rx="5" fill="#ebf4ff" stroke="#2b6cb0" stroke-width="1.4"/>
          <text x="65" y="113" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">Conv + BN + ReLU</text>
          <line x1="65" y1="94" x2="65" y2="74" stroke="#1e293b" stroke-width="1.6" marker-end="url(#d2lDarkArr)"/>
          <rect x="18" y="42" width="94" height="28" rx="5" fill="#ebf4ff" stroke="#2b6cb0" stroke-width="1.4"/>
          <text x="65" y="60" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">Conv + BN</text>
          <line x1="65" y1="42" x2="65" y2="24" stroke="#1e293b" stroke-width="1.6" marker-end="url(#d2lDarkArr)"/>
          <text x="98" y="34" font-family="${SERIF}" font-size="13" fill="#475569">f(x)</text>
        </g>
        <!-- Right: Residual Block -->
        <g transform="translate(290,16)">
          <text x="85" y="12" text-anchor="middle" font-size="12" font-weight="700" fill="#2f855a">Khối Residual (ResNet)</text>
          <text x="65" y="166" text-anchor="middle" font-family="${SERIF}" font-size="14" font-weight="700">x</text>
          <line x1="65" y1="150" x2="65" y2="128" stroke="#1e293b" stroke-width="1.6" marker-end="url(#d2lDarkArr)"/>
          <rect x="18" y="96" width="94" height="28" rx="5" fill="#ebf4ff" stroke="#2b6cb0" stroke-width="1.4"/>
          <text x="65" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">Conv 3×3 + ReLU</text>
          <line x1="65" y1="96" x2="65" y2="78" stroke="#1e293b" stroke-width="1.6" marker-end="url(#d2lDarkArr)"/>
          <rect x="18" y="50" width="94" height="24" rx="5" fill="#ebf4ff" stroke="#2b6cb0" stroke-width="1.4"/>
          <text x="65" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">Conv 3×3 + BN</text>
          <line x1="65" y1="50" x2="65" y2="39" stroke="#1e293b" stroke-width="1.6"/>
          <circle cx="65" cy="30" r="10" fill="#f0fdf4" stroke="#2f855a" stroke-width="1.8"/>
          <text x="65" y="34" text-anchor="middle" font-size="14" font-weight="800" fill="#2f855a">+</text>
          <!-- Identity skip connection -->
          <path d="M65,142 L152,142 L152,30 L78,30" fill="none" stroke="#c86d1f" stroke-width="2.2" marker-end="url(#d2lOchreArr)"/>
          <text x="160" y="92" font-family="${SERIF}" font-size="12.5" font-weight="700" fill="#c86d1f">Skip: x</text>
          <text x="128" y="24" font-family="${SERIF}" font-size="13" font-weight="700" fill="#2f855a">f(x) + x</text>
        </g>
      </svg>`,

    /* Transformer Layer (D2L Ch. 11) */
    'transformer-block': `
      <svg viewBox="0 0 680 162" class="d2l-svg d2l-svg-clean" role="img" aria-label="Kiến trúc khối Transformer">
        ${MARKERS}
        <rect x="14" y="48" width="108" height="54" rx="6" fill="#ebf4ff" stroke="#2b6cb0" stroke-width="1.5"/>
        <text x="68" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">Token + Pos</text>
        <text x="68" y="88" text-anchor="middle" font-size="10" fill="#2b6cb0">Embedding</text>

        <rect x="148" y="38" width="140" height="74" rx="6" fill="#fff7ed" stroke="#c86d1f" stroke-width="1.5"/>
        <text x="218" y="63" text-anchor="middle" font-size="11" font-weight="700" fill="#7c2d12">Multi-Head</text>
        <text x="218" y="79" text-anchor="middle" font-size="11" font-weight="700" fill="#7c2d12">Self-Attention</text>
        <text x="218" y="98" text-anchor="middle" font-family="${SERIF}" font-size="11" fill="#c86d1f">softmax(QKᵀ/√d)V</text>

        <rect x="314" y="48" width="94" height="54" rx="6" fill="#f0fdf4" stroke="#2f855a" stroke-width="1.5"/>
        <text x="361" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="#14532d">Add &amp; Norm</text>
        <text x="361" y="88" text-anchor="middle" font-size="10" fill="#2f855a">LayerNorm</text>

        <rect x="434" y="42" width="108" height="66" rx="6" fill="#ebf4ff" stroke="#2b6cb0" stroke-width="1.5"/>
        <text x="488" y="70" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">Position-wise</text>
        <text x="488" y="87" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">FFN (MLP)</text>

        <rect x="568" y="48" width="96" height="54" rx="6" fill="#f8fafc" stroke="#475569" stroke-width="1.5"/>
        <text x="616" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="#1e293b">Linear +</text>
        <text x="616" y="88" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2b6cb0">Softmax</text>

        <line x1="122" y1="75" x2="144" y2="75" stroke="#1e293b" stroke-width="1.6" marker-end="url(#d2lDarkArr)"/>
        <line x1="288" y1="75" x2="310" y2="75" stroke="#1e293b" stroke-width="1.6" marker-end="url(#d2lDarkArr)"/>
        <line x1="408" y1="75" x2="430" y2="75" stroke="#1e293b" stroke-width="1.6" marker-end="url(#d2lDarkArr)"/>
        <line x1="542" y1="75" x2="564" y2="75" stroke="#1e293b" stroke-width="1.6" marker-end="url(#d2lDarkArr)"/>
        <path d="M134,75 L134,20 L361,20 L361,44" fill="none" stroke="#2f855a" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#d2lGreenArr)"/>
        <text x="248" y="14" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2f855a">Residual Connection (x + Sublayer(x))</text>
      </svg>`,

    /* Diffusion and RL MDP Loop (D2L Ch. 14-17) */
    'diffusion-rl-loop': `
      <svg viewBox="0 0 660 154" class="d2l-svg d2l-svg-clean" role="img" aria-label="Mô hình khuếch tán Diffusion và vòng lặp Học tăng cường MDP">
        ${MARKERS}
        <!-- Left: RL MDP -->
        <g transform="translate(18,12)">
          <text x="145" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#2b6cb0">Học tăng cường (MDP)</text>
          <rect x="92" y="28" width="106" height="32" rx="6" fill="#ebf4ff" stroke="#2b6cb0" stroke-width="1.5"/>
          <text x="145" y="48" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e3a8a">Agent · π(a|s)</text>
          <rect x="78" y="96" width="134" height="32" rx="6" fill="#f0fdf4" stroke="#2f855a" stroke-width="1.5"/>
          <text x="145" y="116" text-anchor="middle" font-size="11.5" font-weight="700" fill="#14532d">Environment</text>
          <path d="M200,44 L250,44 L250,112 L216,112" fill="none" stroke="#c86d1f" stroke-width="1.8" marker-end="url(#d2lOchreArr)"/>
          <text x="256" y="82" font-family="${SERIF}" font-size="12.5" font-weight="700" fill="#c86d1f">Action aₜ</text>
          <path d="M76,112 L34,112 L34,44 L88,44" fill="none" stroke="#2b6cb0" stroke-width="1.8" marker-end="url(#d2lBlueArr)"/>
          <text x="2" y="82" font-family="${SERIF}" font-size="12" font-weight="700" fill="#2b6cb0">sₜ₊₁, rₜ</text>
        </g>
        <!-- Right: Diffusion -->
        <g transform="translate(344,12)">
          <text x="150" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#c86d1f">Diffusion (DDPM)</text>
          <rect x="14" y="54" width="64" height="46" rx="6" fill="#f0fdf4" stroke="#2f855a" stroke-width="1.5"/>
          <text x="46" y="82" text-anchor="middle" font-family="${SERIF}" font-size="14" font-weight="700">x₀</text>
          <rect x="118" y="54" width="64" height="46" rx="6" fill="#fff7ed" stroke="#c86d1f" stroke-width="1.5"/>
          <text x="150" y="82" text-anchor="middle" font-family="${SERIF}" font-size="14" font-weight="700">xₜ</text>
          <rect x="222" y="54" width="70" height="46" rx="6" fill="#f1f5f9" stroke="#64748b" stroke-width="1.5"/>
          <text x="257" y="82" text-anchor="middle" font-family="${SERIF}" font-size="13.5" font-weight="700">x_T ~ N</text>
          <path d="M80,66 Q100,48 116,66" fill="none" stroke="#c86d1f" stroke-width="1.7" marker-end="url(#d2lOchreArr)"/>
          <path d="M184,66 Q204,48 220,66" fill="none" stroke="#c86d1f" stroke-width="1.7" marker-end="url(#d2lOchreArr)"/>
          <text x="150" y="42" text-anchor="middle" font-size="10.5" font-weight="700" fill="#c86d1f">Thêm nhiễu q(xₜ|xₜ₋₁) →</text>
          <path d="M220,88 Q204,108 184,88" fill="none" stroke="#2b6cb0" stroke-width="1.7" marker-end="url(#d2lBlueArr)"/>
          <path d="M116,88 Q100,108 80,88" fill="none" stroke="#2b6cb0" stroke-width="1.7" marker-end="url(#d2lBlueArr)"/>
          <text x="150" y="122" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2b6cb0">← Khử nhiễu p_θ(xₜ₋₁|xₜ)</text>
        </g>
      </svg>`,

    /* Word2Vec Skip-Gram and BERT Masked LM (Ch. 18) */
    'word2vec-bert': `
      <svg viewBox="0 0 680 185" class="d2l-svg d2l-svg-clean" role="img" aria-label="Skip-Gram Word2Vec và BERT Masked Language Modeling">
        ${MARKERS}
        <!-- Left: Skip-Gram -->
        <g transform="translate(18,14)">
          <text x="135" y="14" text-anchor="middle" font-size="12.5" font-weight="700" fill="#2b6cb0">Skip-Gram (Word2Vec)</text>
          <rect x="85" y="116" width="100" height="32" rx="6" fill="#ebf4ff" stroke="#2b6cb0" stroke-width="1.6"/>
          <text x="135" y="136" text-anchor="middle" font-family="${SERIF}" font-size="13" font-weight="700" fill="#1e3a8a">w_c (center)</text>
          ${[{x: 0, lbl: 'w_{c-2}'}, {x: 72, lbl: 'w_{c-1}'}, {x: 144, lbl: 'w_{c+1}'}, {x: 216, lbl: 'w_{c+2}'}].map(o => `
            <rect x="${o.x}" y="34" width="60" height="28" rx="5" fill="#fff7ed" stroke="#c86d1f" stroke-width="1.4"/>
            <text x="${o.x + 30}" y="52" text-anchor="middle" font-family="${SERIF}" font-size="11.5" font-weight="700" fill="#7c2d12">${o.lbl}</text>
            <line x1="135" y1="114" x2="${o.x + 30}" y2="66" stroke="#2b6cb0" stroke-width="1.5" marker-end="url(#d2lBlueArr)"/>
          `).join('')}
          <text x="135" y="166" text-anchor="middle" font-family="${SERIF}" font-size="11.5" fill="#475569">P(w_o | w_c) = softmax(u_oᵀ v_c)</text>
        </g>
        <!-- Right: BERT MLM -->
        <g transform="translate(345,14)">
          <text x="155" y="14" text-anchor="middle" font-size="12.5" font-weight="700" fill="#2f855a">BERT (Bidirectional Encoder · MLM)</text>
          <rect x="18" y="66" width="274" height="36" rx="7" fill="#f0fdf4" stroke="#2f855a" stroke-width="1.6"/>
          <text x="155" y="88" text-anchor="middle" font-size="11.5" font-weight="700" fill="#14532d">Transformer Encoder (Self-Attention 2 chiều)</text>
          ${['[CLS]', 'the', '[MASK]', 'sat'].map((t, i) => `
            <rect x="${18 + i * 70}" y="122" width="62" height="26" rx="4" fill="${t === '[MASK]' ? '#fef3c7' : '#f8fafc'}" stroke="${t === '[MASK]' ? '#c86d1f' : '#94a3b8'}"/>
            <text x="${49 + i * 70}" y="139" text-anchor="middle" font-size="10.5" font-family="monospace" font-weight="700" fill="#1e293b">${t}</text>
            <line x1="${49 + i * 70}" y1="120" x2="${49 + i * 70}" y2="104" stroke="#2f855a" stroke-width="1.4" marker-end="url(#d2lGreenArr)"/>
          `).join('')}
          <line x1="189" y1="64" x2="189" y2="48" stroke="#c86d1f" stroke-width="1.6" marker-end="url(#d2lOchreArr)"/>
          <rect x="148" y="24" width="82" height="22" rx="4" fill="#fff7ed" stroke="#c86d1f"/>
          <text x="189" y="39" text-anchor="middle" font-size="10.5" font-weight="700" fill="#7c2d12">pred: "cat"</text>
          <text x="155" y="166" text-anchor="middle" font-size="11" fill="#475569">Input = Token Emb + Segment Emb + Position Emb</text>
        </g>
      </svg>`,

    /* Object Detection Bounding Box and IoU (Ch. 20) */
    'object-detection-iou': `
      <svg viewBox="0 0 640 190" class="d2l-svg d2l-svg-clean" role="img" aria-label="Hộp giới hạn, Anchor Boxes và chỉ số IoU">
        ${MARKERS}
        <!-- Left: Anchor and GT Box -->
        <g transform="translate(26,18)">
          <rect x="0" y="0" width="230" height="150" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4"/>
          <rect x="44" y="28" width="112" height="92" fill="rgba(43,108,176,0.14)" stroke="#2b6cb0" stroke-width="2.2"/>
          <text x="48" y="22" font-size="11" font-weight="700" fill="#2b6cb0">Ground Truth (B_gt)</text>
          <rect x="78" y="46" width="112" height="84" fill="rgba(200,109,31,0.14)" stroke="#c86d1f" stroke-width="2.2" stroke-dasharray="5 3"/>
          <text x="108" y="143" font-size="11" font-weight="700" fill="#c86d1f">Anchor / Pred (B_p)</text>
          <rect x="78" y="46" width="78" height="74" fill="rgba(47,133,90,0.28)" stroke="#2f855a" stroke-width="1.6"/>
          <text x="117" y="88" text-anchor="middle" font-size="11.5" font-weight="700" fill="#14532d">A ∩ B</text>
        </g>
        <!-- Right: IoU Formula Visual -->
        <g transform="translate(298,28)">
          <text x="155" y="18" text-anchor="middle" font-family="${SERIF}" font-size="15" font-weight="700" fill="#1e293b">Intersection over Union (IoU)</text>
          <rect x="65" y="40" width="60" height="40" fill="rgba(47,133,90,0.3)" stroke="#2f855a" stroke-width="1.8"/>
          <text x="155" y="65" font-family="${SERIF}" font-size="14" fill="#1e293b">Area(A ∩ B)</text>
          <line x1="48" y1="90" x2="262" y2="90" stroke="#1e293b" stroke-width="1.6"/>
          <rect x="60" y="102" width="44" height="32" fill="rgba(43,108,176,0.18)" stroke="#2b6cb0" stroke-width="1.5"/>
          <rect x="76" y="110" width="44" height="32" fill="rgba(200,109,31,0.18)" stroke="#c86d1f" stroke-width="1.5"/>
          <text x="148" y="128" font-family="${SERIF}" font-size="14" fill="#1e293b">Area(A ∪ B)</text>
          <text x="155" y="158" text-anchor="middle" font-size="11" fill="#475569">IoU ∈ [0, 1] · NMS loại bỏ hộp trùng lặp khi IoU &gt; ngưỡng</text>
        </g>
      </svg>`,

    /* Transposed Convolution and FCN (Ch. 20) */
    'transposed-conv-fcn': `
      <svg viewBox="0 0 660 156" class="d2l-svg d2l-svg-clean" role="img" aria-label="Mạng FCN và Tích chập chuyển vị Transposed Convolution">
        ${MARKERS}
        <rect x="16" y="34" width="84" height="84" rx="5" fill="#ebf4ff" stroke="#2b6cb0" stroke-width="1.5"/>
        <text x="58" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e3a8a">Input Image</text>
        <text x="58" y="88" text-anchor="middle" font-size="10" font-family="monospace" fill="#475569">3×H×W</text>
        <line x1="102" y1="76" x2="140" y2="76" stroke="#1e293b" stroke-width="1.8" marker-end="url(#d2lDarkArr)"/>

        <rect x="144" y="46" width="108" height="60" rx="6" fill="#f0fdf4" stroke="#2f855a" stroke-width="1.5"/>
        <text x="198" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#14532d">CNN Backbone</text>
        <text x="198" y="88" text-anchor="middle" font-size="10" fill="#475569">stride 32↓</text>
        <line x1="254" y1="76" x2="292" y2="76" stroke="#1e293b" stroke-width="1.8" marker-end="url(#d2lDarkArr)"/>

        <rect x="296" y="54" width="90" height="44" rx="6" fill="#fff7ed" stroke="#c86d1f" stroke-width="1.5"/>
        <text x="341" y="73" text-anchor="middle" font-size="11" font-weight="700" fill="#7c2d12">1×1 Conv</text>
        <text x="341" y="88" text-anchor="middle" font-size="9.5" font-family="monospace" fill="#475569">C_cls×H/32×W/32</text>
        <line x1="388" y1="76" x2="426" y2="76" stroke="#c86d1f" stroke-width="1.8" marker-end="url(#d2lOchreArr)"/>

        <rect x="430" y="42" width="106" height="68" rx="6" fill="#fef3c7" stroke="#c86d1f" stroke-width="1.6"/>
        <text x="483" y="70" text-anchor="middle" font-size="11" font-weight="700" fill="#7c2d12">Transposed Conv</text>
        <text x="483" y="86" text-anchor="middle" font-size="10" fill="#475569">Upsample 32↑</text>
        <line x1="538" y1="76" x2="566" y2="76" stroke="#2b6cb0" stroke-width="1.8" marker-end="url(#d2lBlueArr)"/>

        <rect x="570" y="34" width="76" height="84" rx="5" fill="#dbeafe" stroke="#2b6cb0" stroke-width="1.5"/>
        <text x="608" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">Pixel Mask</text>
        <text x="608" y="88" text-anchor="middle" font-size="10" font-family="monospace" fill="#475569">C×H×W</text>
      </svg>`,

    /* Eigendecomposition and SVD Geometry (Ch. 21) */
    'eigenvector-svd': `
      <svg viewBox="0 0 640 190" class="d2l-svg d2l-svg-clean" role="img" aria-label="Biến đổi hình tròn đơn vị thành hình elip qua phân rã SVD">
        ${MARKERS}
        <!-- Unit circle -->
        <g transform="translate(115,96)">
          <line x1="-80" y1="0" x2="80" y2="0" stroke="#94a3b8" stroke-width="1.2"/>
          <line x1="0" y1="76" x2="0" y2="-76" stroke="#94a3b8" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="52" fill="rgba(43,108,176,0.08)" stroke="#2b6cb0" stroke-width="2"/>
          <line x1="0" y1="0" x2="36" y2="-36" stroke="#2b6cb0" stroke-width="2.4" marker-end="url(#d2lBlueArr)"/>
          <line x1="0" y1="0" x2="-36" y2="-36" stroke="#c86d1f" stroke-width="2.4" marker-end="url(#d2lOchreArr)"/>
          <text x="42" y="-36" font-family="${SERIF}" font-size="13" font-weight="700" fill="#2b6cb0">v₁</text>
          <text x="-52" y="-36" font-family="${SERIF}" font-size="13" font-weight="700" fill="#c86d1f">v₂</text>
          <text x="0" y="84" text-anchor="middle" font-size="11.5" fill="#475569">Đường tròn đơn vị ||x||₂ = 1</text>
        </g>
        <!-- Arrow A = U Sigma V^T -->
        <line x1="226" y1="96" x2="352" y2="96" stroke="#1e293b" stroke-width="2" marker-end="url(#d2lDarkArr)"/>
        <text x="289" y="82" text-anchor="middle" font-family="${SERIF}" font-size="14" font-weight="700" fill="#1e293b">A = U Σ Vᵀ</text>
        <text x="289" y="114" text-anchor="middle" font-size="10.5" fill="#475569">Xoay Vᵀ → Co giãn Σ → Xoay U</text>
        <!-- Ellipse -->
        <g transform="translate(490,96)">
          <line x1="-115" y1="0" x2="115" y2="0" stroke="#94a3b8" stroke-width="1.2"/>
          <line x1="0" y1="76" x2="0" y2="-76" stroke="#94a3b8" stroke-width="1.2"/>
          <ellipse cx="0" cy="0" rx="88" ry="36" transform="rotate(-22)" fill="rgba(47,133,90,0.1)" stroke="#2f855a" stroke-width="2"/>
          <line x1="0" y1="0" x2="80" y2="-32" stroke="#2b6cb0" stroke-width="2.5" marker-end="url(#d2lBlueArr)"/>
          <line x1="0" y1="0" x2="-14" y2="-33" stroke="#c86d1f" stroke-width="2.5" marker-end="url(#d2lOchreArr)"/>
          <text x="84" y="-38" font-family="${SERIF}" font-size="13" font-weight="700" fill="#2b6cb0">σ₁u₁</text>
          <text x="-40" y="-38" font-family="${SERIF}" font-size="13" font-weight="700" fill="#c86d1f">σ₂u₂</text>
          <text x="0" y="84" text-anchor="middle" font-size="11.5" fill="#475569">Ảnh elip {Ax : ||x||₂ = 1}</text>
        </g>
      </svg>`,

    /* Convex Bowl vs Saddle Point (Ch. 23) */
    'convex-saddle': `
      <svg viewBox="0 0 640 182" class="d2l-svg d2l-svg-clean" role="img" aria-label="Hàm lồi và Điểm yên ngựa trong tối ưu hóa">
        ${MARKERS}
        <!-- Left: Convex function + Jensen chord -->
        <g transform="translate(24,14)">
          <text x="132" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#2b6cb0">Hàm lồi (Convex · H ≽ 0)</text>
          <line x1="20" y1="142" x2="250" y2="142" stroke="#94a3b8" stroke-width="1.2"/>
          <path d="M36,34 Q132,190 228,34" fill="none" stroke="#2b6cb0" stroke-width="2.6"/>
          <line x1="56" y1="68" x2="212" y2="62" stroke="#c86d1f" stroke-width="2" stroke-dasharray="5 3"/>
          <circle cx="56" cy="68" r="4" fill="#c86d1f"/><circle cx="212" cy="62" r="4" fill="#c86d1f"/>
          <circle cx="132" cy="112" r="4.5" fill="#2f855a"/>
          <text x="132" y="158" text-anchor="middle" font-family="${SERIF}" font-size="11.5" fill="#475569">f(λx + (1−λ)y) ≤ λf(x) + (1−λ)f(y)</text>
        </g>
        <!-- Right: Saddle point -->
        <g transform="translate(342,14)">
          <text x="132" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#c86d1f">Điểm yên ngựa (Saddle: λ₁ &gt; 0, λ₂ &lt; 0)</text>
          <line x1="20" y1="142" x2="250" y2="142" stroke="#94a3b8" stroke-width="1.2"/>
          <path d="M40,44 Q132,146 224,44" fill="none" stroke="#2b6cb0" stroke-width="2.2"/>
          <path d="M40,136 Q132,54 224,136" fill="none" stroke="#c86d1f" stroke-width="2.2" stroke-dasharray="6 3"/>
          <circle cx="132" cy="95" r="5" fill="#dc2626" stroke="#fff" stroke-width="1.5"/>
          <text x="144" y="92" font-family="${SERIF}" font-size="12" font-weight="700" fill="#dc2626">∇f = 0</text>
          <text x="132" y="158" text-anchor="middle" font-family="${SERIF}" font-size="11.5" fill="#475569">f(x, y) = x² − y² · Cực tiểu theo x, cực đại theo y</text>
        </g>
      </svg>`,

    /* Information Theory Venn and KL (Ch. 25) */
    'kl-entropy-info': `
      <svg viewBox="0 0 640 178" class="d2l-svg d2l-svg-clean" role="img" aria-label="Sơ đồ Entropy H(X), H(Y) và Thông tin tương hỗ I(X;Y)">
        <g transform="translate(46,16)">
          <text x="130" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">Biểu đồ Venn Lý thuyết Thông tin</text>
          <circle cx="98" cy="88" r="54" fill="rgba(43,108,176,0.16)" stroke="#2b6cb0" stroke-width="2"/>
          <circle cx="162" cy="88" r="54" fill="rgba(200,109,31,0.16)" stroke="#c86d1f" stroke-width="2"/>
          <text x="72" y="92" text-anchor="middle" font-family="${SERIF}" font-size="13" font-weight="700" fill="#1e3a8a">H(X|Y)</text>
          <text x="130" y="92" text-anchor="middle" font-family="${SERIF}" font-size="13.5" font-weight="700" fill="#14532d">I(X;Y)</text>
          <text x="188" y="92" text-anchor="middle" font-family="${SERIF}" font-size="13" font-weight="700" fill="#7c2d12">H(Y|X)</text>
          <text x="130" y="156" text-anchor="middle" font-family="${SERIF}" font-size="12" fill="#475569">H(X,Y) = H(X|Y) + I(X;Y) + H(Y|X)</text>
        </g>
        <g transform="translate(348,22)">
          <text x="125" y="12" text-anchor="middle" font-size="12" font-weight="700" fill="#2b6cb0">Phân kỳ KL: D_KL(P || Q) ≥ 0</text>
          <line x1="16" y1="126" x2="240" y2="126" stroke="#94a3b8" stroke-width="1.3"/>
          <path d="M24,126 C56,124 72,34 102,34 C132,34 148,124 220,126" fill="rgba(43,108,176,0.14)" stroke="#2b6cb0" stroke-width="2.2"/>
          <path d="M40,126 C88,124 122,52 152,52 C182,52 204,124 236,126" fill="rgba(200,109,31,0.14)" stroke="#c86d1f" stroke-width="2.2" stroke-dasharray="5 3"/>
          <text x="98" y="28" font-family="${SERIF}" font-size="12.5" font-weight="700" fill="#2b6cb0">P(x)</text>
          <text x="162" y="46" font-family="${SERIF}" font-size="12.5" font-weight="700" fill="#c86d1f">Q(x)</text>
          <text x="125" y="148" text-anchor="middle" font-family="${SERIF}" font-size="11.5" fill="#475569">H(P,Q) = H(P) + D_KL(P || Q)</text>
        </g>
      </svg>`,

    /* Neural ODE and Probability Flow (Ch. 26) */
    'neural-ode-flow': `
      <svg viewBox="0 0 650 164" class="d2l-svg d2l-svg-clean" role="img" aria-label="Quỹ đạo liên tục Neural ODE và Dòng xác suất Diffusion">
        ${MARKERS}
        <line x1="48" y1="132" x2="606" y2="132" stroke="#1e293b" stroke-width="1.4" marker-end="url(#d2lDarkArr)"/>
        <text x="54" y="150" font-family="${SERIF}" font-size="12" fill="#2f855a">t = 0 (Dữ liệu p₀)</text>
        <text x="530" y="150" font-family="${SERIF}" font-size="12" fill="#c86d1f">t = 1 (Nhiễu N(0,I))</text>
        <path d="M72,102 C180,96 240,34 340,56 C430,74 490,40 578,52" fill="none" stroke="#2b6cb0" stroke-width="2.5"/>
        <path d="M72,62 C180,72 250,112 340,86 C430,62 490,94 578,84" fill="none" stroke="#2f855a" stroke-width="2.2"/>
        <path d="M72,82 C190,46 270,74 350,70 C440,66 500,66 578,68" fill="none" stroke="#c86d1f" stroke-width="2" stroke-dasharray="5 3"/>
        <circle cx="72" cy="102" r="4.5" fill="#2b6cb0"/><circle cx="578" cy="52" r="4.5" fill="#2b6cb0"/>
        <circle cx="72" cy="62" r="4.5" fill="#2f855a"/><circle cx="578" cy="84" r="4.5" fill="#2f855a"/>
        <text x="325" y="24" text-anchor="middle" font-family="${SERIF}" font-size="13.5" font-weight="700" fill="#1e293b">dh/dt = f_θ(h(t), t) · Quỹ đạo vận chuyển liên tục (Neural ODE / Flow Matching)</text>
      </svg>`,

    /* Gaussian Process Posterior (Ch. 28 Attic) */
    'gp-posterior': `
      <svg viewBox="0 0 640 190" class="d2l-svg d2l-svg-clean" role="img" aria-label="Phân phối hậu nghiệm của Quá trình Gauss với dải tin cậy ±2σ">
        ${MARKERS}
        <line x1="48" y1="156" x2="600" y2="156" stroke="#1e293b" stroke-width="1.4" marker-end="url(#d2lDarkArr)"/>
        <line x1="48" y1="164" x2="48" y2="18" stroke="#1e293b" stroke-width="1.4" marker-end="url(#d2lDarkArr)"/>
        <!-- ±2 sigma shaded band pinching at observed points (140,95), (275,58), (425,112), (515,74) -->
        <path d="M60,52 C100,48 124,84 140,95 C180,104 230,30 275,58 C335,34 385,78 425,112 C465,104 495,60 515,74 C548,46 572,38 590,34 L590,132 C572,126 548,118 515,74 C495,94 465,134 425,112 C385,146 335,118 275,58 C230,96 180,136 140,95 C124,114 100,144 60,142 Z" fill="rgba(43,108,176,0.17)"/>
        <!-- Posterior mean curve -->
        <path d="M60,96 C100,96 124,96 140,95 C186,92 232,64 275,58 C335,50 385,112 425,112 C465,112 495,78 515,74 C548,68 572,82 590,84" fill="none" stroke="#2b6cb0" stroke-width="2.6"/>
        <!-- Observed training points -->
        <circle cx="140" cy="95" r="5.2" fill="#c86d1f" stroke="#fff" stroke-width="1.6"/>
        <circle cx="275" cy="58" r="5.2" fill="#c86d1f" stroke="#fff" stroke-width="1.6"/>
        <circle cx="425" cy="112" r="5.2" fill="#c86d1f" stroke="#fff" stroke-width="1.6"/>
        <circle cx="515" cy="74" r="5.2" fill="#c86d1f" stroke="#fff" stroke-width="1.6"/>
        <text x="325" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">Hậu nghiệm GP: Trung bình μ(x*) &amp; Dải bất định ±2σ(x*) thu hẹp tại điểm quan sát</text>
        <text x="588" y="174" font-family="${SERIF}" font-style="italic" font-size="13" fill="#1e293b">x</text>
      </svg>`,

    /* ASHA / Successive Halving (Ch. 29 Attic) */
    'asha-hyperband': `
      <svg viewBox="0 0 640 176" class="d2l-svg d2l-svg-clean" role="img" aria-label="Cắt giảm một nửa bất đồng bộ ASHA trong tối ưu hóa siêu tham số">
        ${MARKERS}
        <text x="320" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1e293b">Successive Halving / ASHA (Đa độ trung thực · η = 3)</text>
        <!-- Rungs -->
        ${[{x: 70, lbl: 'Rung 1 (1 epoch)', n: 9, keep: 3}, {x: 270, lbl: 'Rung 2 (3 epochs)', n: 3, keep: 1}, {x: 470, lbl: 'Rung 3 (9 epochs)', n: 1, keep: 1}].map(r => `
          <rect x="${r.x}" y="34" width="126" height="114" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4"/>
          <text x="${r.x + 63}" y="52" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2b6cb0">${r.lbl}</text>
          <text x="${r.x + 63}" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#1e293b">${r.n} cấu hình</text>
          <text x="${r.x + 63}" y="112" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2f855a">Giữ top ${r.keep}</text>
          <text x="${r.x + 63}" y="132" text-anchor="middle" font-size="9.5" fill="#c86d1f">Dừng sớm ${r.n - r.keep} cấu hình</text>
        `).join('')}
        <line x1="198" y1="90" x2="266" y2="90" stroke="#2f855a" stroke-width="2.2" marker-end="url(#d2lGreenArr)"/>
        <line x1="398" y1="90" x2="466" y2="90" stroke="#2f855a" stroke-width="2.2" marker-end="url(#d2lGreenArr)"/>
      </svg>`,

    /* Matrix Factorization for Recommender Systems (Ch. 30 Attic) */
    'matrix-factorization': `
      <svg viewBox="0 0 640 164" class="d2l-svg d2l-svg-clean" role="img" aria-label="Phân rã ma trận R ≈ P Qᵀ trong Hệ thống gợi ý">
        <g transform="translate(26,28)">
          <rect x="0" y="0" width="132" height="96" rx="5" fill="#f8fafc" stroke="#2b6cb0" stroke-width="1.6"/>
          <text x="66" y="42" text-anchor="middle" font-family="${SERIF}" font-size="15" font-weight="700" fill="#1e3a8a">R (m × n)</text>
          <text x="66" y="64" text-anchor="middle" font-size="10.5" fill="#475569">Ma trận đánh giá thưa</text>
          <text x="66" y="82" text-anchor="middle" font-size="10" font-family="monospace" fill="#64748b">5, ?, 3, ?, 4 ...</text>
        </g>
        <text x="184" y="82" text-anchor="middle" font-family="${SERIF}" font-size="22" font-weight="700" fill="#1e293b">≈</text>
        <g transform="translate(212,28)">
          <rect x="0" y="0" width="66" height="96" rx="5" fill="#ebf4ff" stroke="#2b6cb0" stroke-width="1.6"/>
          <text x="33" y="46" text-anchor="middle" font-family="${SERIF}" font-size="14" font-weight="700" fill="#1e3a8a">P</text>
          <text x="33" y="66" text-anchor="middle" font-size="10" font-family="monospace" fill="#2b6cb0">m × k</text>
          <text x="33" y="114" text-anchor="middle" font-size="10.5" fill="#475569">User Latent</text>
        </g>
        <text x="298" y="82" text-anchor="middle" font-family="${SERIF}" font-size="18" fill="#475569">×</text>
        <g transform="translate(318,28)">
          <rect x="0" y="0" width="132" height="54" rx="5" fill="#fff7ed" stroke="#c86d1f" stroke-width="1.6"/>
          <text x="66" y="25" text-anchor="middle" font-family="${SERIF}" font-size="14" font-weight="700" fill="#7c2d12">Qᵀ (k × n)</text>
          <text x="66" y="42" text-anchor="middle" font-size="10" fill="#c86d1f">Item Latent Factors</text>
        </g>
        <g transform="translate(474,34)">
          <rect x="0" y="0" width="144" height="84" rx="7" fill="#f0fdf4" stroke="#2f855a" stroke-width="1.5"/>
          <text x="72" y="28" text-anchor="middle" font-size="11" font-weight="700" fill="#14532d">Dự đoán điểm số</text>
          <text x="72" y="52" text-anchor="middle" font-family="${SERIF}" font-size="13.5" font-weight="700" fill="#1e293b">R̂_ui = p_uᵀq_i + b_u + b_i</text>
          <text x="72" y="72" text-anchor="middle" font-size="10" fill="#475569">k ≪ min(m, n)</text>
        </g>
      </svg>`
  };

  window.MLD2LDiagrams = DIAGRAMS;
})();
