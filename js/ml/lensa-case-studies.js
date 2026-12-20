/* =========================================================================
 * AI SYSTEM DESIGN CASE STUDIES (js/ml/lensa-case-studies.js)
 * Track 6: 3 Interactive 6-Step Engineering Simulations (Bilingual VI / EN)
 * Uses LensaKit.mountInteractive so all sliders drag smoothly at 60fps!
 * ========================================================================= */
(function () {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const kit = () => window.LensaKit;

  function fmtNum(n) {
    if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return String(Math.round(n));
  }

  /* =========================================================================
   * CASE STUDY 1: SERVE AN LLM (6 Interactive Steps)
   * ========================================================================= */
  function buildServeLlmSteps(isEn) {
    const L = (vi, en) => isEn ? en : vi;

    const GPUS = [
      { id: 'rtx4090', name: 'RTX 4090 (24GB)', vram: 24, bw: 1008, tflops: 330, costHr: 0.45 },
      { id: 'l40s', name: 'L40S (48GB)', vram: 48, bw: 864, tflops: 362, costHr: 1.15 },
      { id: 'a100', name: 'A100 80GB', vram: 80, bw: 2039, tflops: 312, costHr: 1.85 },
      { id: 'h100', name: 'H100 80GB', vram: 80, bw: 3350, tflops: 989, costHr: 3.10 }
    ];
    const MODELS = [
      { id: '7b', name: 'Llama-3 8B', paramsB: 8, layers: 32, kvHeads: 8, headDim: 128 },
      { id: '13b', name: 'Llama-2 13B', paramsB: 13, layers: 40, kvHeads: 40, headDim: 128 },
      { id: '70b', name: 'Llama-3 70B', paramsB: 70, layers: 80, kvHeads: 8, headDim: 128 }
    ];
    const PRECS = [
      { id: 'fp16', name: 'FP16 (2B)', bytes: 2, qual: '100%' },
      { id: 'fp8', name: 'FP8 (1B)', bytes: 1, qual: '99.6%' },
      { id: 'int4', name: 'INT4 (0.55B)', bytes: 0.55, qual: '98.2%' }
    ];

    return [
      // Step 1
      {
        title: L('1. Định cỡ Lưu lượng và Ngân sách Token', '1. Traffic and Token Budget'),
        sub: L('Chuyển đổi từ số người dùng đồng thời (QPS) sang tải Prefill và Decode mỗi giây', 'Translate concurrent chat users (QPS) into Prefill and Decode token throughput'),
        caption: L('Kéo thanh trượt QPS, độ dài prompt và output để ước tính tổng lưu lượng token/giây.', 'Drag QPS, prompt length, and output length to estimate total tokens/sec load.'),
        prose: L(
          'Mọi thiết kế hạ tầng LLM đều bắt đầu từ lưu lượng thực tế. Mỗi yêu cầu chat gồm 2 pha rất khác nhau: Prefill (đọc toàn bộ prompt song song — nặng tính toán) và Decode (sinh từng token tuần tự — nặng băng thông bộ nhớ).',
          'Every LLM serving plan starts from workload math. Each chat request splits into two distinct phases: compute-bound Prefill (processing the prompt in parallel) and bandwidth-bound Decode (generating output tokens sequentially).'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { qps: 12, pTok: 1200, oTok: 350, peakX: 2.5 },
            sliders: [
              { key: 'qps', label: L('Lưu lượng trung bình (QPS)', 'Avg Traffic (QPS)'), min: 1, max: 50, step: 1, fmt: v => `${v} req/s` },
              { key: 'pTok', label: L('Độ dài Prompt (tokens)', 'Prompt Length (tokens)'), min: 128, max: 4096, step: 64, fmt: v => `${v}` },
              { key: 'oTok', label: L('Độ dài Output (tokens)', 'Output Length (tokens)'), min: 64, max: 1024, step: 32, fmt: v => `${v}` },
              { key: 'peakX', label: L('Hệ số giờ cao điểm', 'Peak Traffic Multiplier'), min: 1, max: 5, step: 0.5, fmt: v => `${v.toFixed(1)}×` }
            ],
            render(s) {
              const prefTps = s.qps * s.pTok, decTps = s.qps * s.oTok;
              const peakPref = prefTps * s.peakX, peakDec = decTps * s.peakX;
              const totalPeak = peakPref + peakDec;
              const prefShare = (peakPref / totalPeak) * 100, decShare = 100 - prefShare;
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 195">
                  <rect x="20" y="14" width="450" height="168" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <text x="38" y="38" fill="#94a3b8" font-size="11" font-weight="600">${L('Tải Token/giây (Trung bình vs Cao điểm)', 'Token Load / sec (Average vs Peak)')}</text>
                  <text x="38" y="66" fill="#38bdf8" font-size="11">Prefill (Input)</text>
                  <rect x="145" y="54" width="295" height="16" rx="4" fill="#1e293b"/>
                  <rect x="145" y="54" width="${clamp((peakPref / 80000) * 295, 8, 295).toFixed(1)}" height="16" rx="4" fill="#38bdf8"/>
                  <text x="446" y="66" text-anchor="end" fill="#f8fafc" font-size="10.5" font-family="JetBrains Mono">${fmtNum(peakPref)} tok/s</text>
                  <text x="38" y="96" fill="#a78bfa" font-size="11">Decode (Output)</text>
                  <rect x="145" y="84" width="295" height="16" rx="4" fill="#1e293b"/>
                  <rect x="145" y="84" width="${clamp((peakDec / 25000) * 295, 8, 295).toFixed(1)}" height="16" rx="4" fill="#a78bfa"/>
                  <text x="446" y="96" text-anchor="end" fill="#f8fafc" font-size="10.5" font-family="JetBrains Mono">${fmtNum(peakDec)} tok/s</text>
                  <text x="38" y="132" fill="#94a3b8" font-size="11">${L('Tỉ trọng Token Cao điểm', 'Peak Token Share')}</text>
                  <rect x="38" y="142" width="${(prefShare * 4.14).toFixed(1)}" height="22" rx="4" fill="#38bdf8"/>
                  <rect x="${(38 + prefShare * 4.14).toFixed(1)}" y="142" width="${(decShare * 4.14).toFixed(1)}" height="22" rx="4" fill="#a78bfa"/>
                  <text x="${(38 + prefShare * 2.07).toFixed(1)}" y="157" text-anchor="middle" fill="#020617" font-size="10.5" font-weight="700">Prefill ${prefShare.toFixed(0)}%</text>
                  <text x="${(38 + prefShare * 4.14 + decShare * 2.07).toFixed(1)}" y="157" text-anchor="middle" fill="#020617" font-size="10.5" font-weight="700">Decode ${decShare.toFixed(0)}%</text>
                </svg>`,
                kpis: [
                  { lbl: L('Prefill Cao điểm', 'Peak Prefill'), val: `${fmtNum(peakPref)} tok/s`, color: '#38bdf8' },
                  { lbl: L('Decode Cao điểm', 'Peak Decode'), val: `${fmtNum(peakDec)} tok/s`, color: '#a78bfa' },
                  { lbl: L('Tổng Token / Ngày', 'Daily Tokens'), val: fmtNum((prefTps + decTps) * 86400), color: '#4ade80' }
                ]
              };
            }
          });
        }
      },

      // Step 2
      {
        title: L('2. Tính toán VRAM GPU và Lượng tử hóa', '2. GPU VRAM and Quantization Sizing'),
        sub: L('So sánh Trọng số + KV Cache + Activations với dung lượng VRAM thực tế của GPU', 'Compare Model Weights + KV Cache + Activations against physical GPU VRAM'),
        caption: L('Chọn GPU, kích thước mô hình, độ chính xác (FP16/FP8/INT4) và kéo Batch Size để quan sát ngưỡng tràn bộ nhớ (OOM).', 'Switch GPU, model size, precision (FP16/FP8/INT4) and drag batch size to see when OOM happens.'),
        prose: L(
          'Trọng số mô hình chỉ là phần cố định. Khi tăng Batch Size (số người dùng đồng thời) và độ dài ngữ cảnh S, bộ nhớ KV Cache phình to tuyến tính và nhanh chóng chiếm phần lớn VRAM.',
          'Model weights are only the fixed baseline. As concurrent batch size B and context length S grow, KV Cache expands linearly and quickly dominates GPU memory.'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { mIdx: 0, pIdx: 0, gIdx: 2, batch: 32, seqLen: 4096 },
            pills: [
              { key: 'mIdx', items: MODELS.map((x, i) => ({ value: i, label: x.name })) },
              { key: 'pIdx', items: PRECS.map((x, i) => ({ value: i, label: x.name })) },
              { key: 'gIdx', items: GPUS.map((x, i) => ({ value: i, label: x.name })) }
            ],
            sliders: [
              { key: 'batch', label: L('Số yêu cầu đồng thời (Batch B)', 'Concurrent Batch Size (B)'), min: 1, max: 128, step: 1, fmt: v => `B = ${v}` },
              { key: 'seqLen', label: L('Độ dài ngữ cảnh (Seq S)', 'Context Length (S)'), min: 512, max: 16384, step: 512, fmt: v => `${v} tok` }
            ],
            render(s) {
              const m = MODELS[s.mIdx], pr = PRECS[s.pIdx], g = GPUS[s.gIdx];
              const weightGb = m.paramsB * pr.bytes;
              const kvBytesPerTok = 2 * m.layers * m.kvHeads * m.headDim * 2;
              const kvGb = (kvBytesPerTok * s.seqLen * s.batch) / 1e9;
              const actGb = 1.8 + 0.04 * s.batch;
              const totalGb = weightGb + kvGb + actGb;
              const oom = totalGb > g.vram;
              const maxBar = Math.max(g.vram * 1.15, totalGb * 1.05);
              const scale = 390 / maxBar;
              const wW = weightGb * scale, kW = kvGb * scale, aW = actGb * scale;
              const vramX = 48 + g.vram * scale;
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 175">
                  <rect x="20" y="12" width="450" height="150" fill="#0b1222" stroke="${oom ? '#ef4444' : '#1e293b'}" stroke-width="${oom ? 2 : 1}" rx="8"/>
                  <text x="48" y="38" fill="#94a3b8" font-size="11">${L('Phân bổ bộ nhớ VRAM trên 1 GPU', 'Single-GPU VRAM Breakdown')}</text>
                  <text x="448" y="38" text-anchor="end" fill="${oom ? '#ef4444' : '#4ade80'}" font-size="11.5" font-weight="700">${oom ? '⚠ OOM! Cần Quantization / TP' : '✓ Đủ VRAM (' + (g.vram - totalGb).toFixed(1) + ' GB dư)'}</text>
                  <rect x="48" y="58" width="390" height="34" rx="5" fill="#1e293b"/>
                  <rect x="48" y="58" width="${clamp(wW, 2, 390).toFixed(1)}" height="34" rx="4" fill="#38bdf8"/>
                  <rect x="${(48 + wW).toFixed(1)}" y="58" width="${clamp(kW, 2, Math.max(0, 390 - wW)).toFixed(1)}" height="34" fill="#a78bfa"/>
                  <rect x="${(48 + wW + kW).toFixed(1)}" y="58" width="${clamp(aW, 2, Math.max(0, 390 - wW - kW)).toFixed(1)}" height="34" rx="2" fill="#fbbf24"/>
                  <line x1="${clamp(vramX, 48, 444).toFixed(1)}" y1="48" x2="${clamp(vramX, 48, 444).toFixed(1)}" y2="104" stroke="#ef4444" stroke-width="2" stroke-dasharray="4 3"/>
                  <text x="${clamp(vramX, 70, 430).toFixed(1)}" y="118" text-anchor="middle" fill="#ef4444" font-size="10.5" font-family="JetBrains Mono">Limit: ${g.vram} GB</text>
                  <circle cx="56" cy="142" r="4.5" fill="#38bdf8"/><text x="66" y="146" fill="#cbd5e1" font-size="10.5">Weights: ${weightGb.toFixed(1)} GB</text>
                  <circle cx="192" cy="142" r="4.5" fill="#a78bfa"/><text x="202" y="146" fill="#cbd5e1" font-size="10.5">KV Cache: ${kvGb.toFixed(1)} GB</text>
                  <circle cx="338" cy="142" r="4.5" fill="#fbbf24"/><text x="348" y="146" fill="#cbd5e1" font-size="10.5">Act: ${actGb.toFixed(1)} GB</text>
                </svg>`,
                kpis: [
                  { lbl: L('Tổng VRAM cần', 'Total VRAM Needed'), val: `${totalGb.toFixed(1)} GB`, color: oom ? '#ef4444' : '#4ade80' },
                  { lbl: L('Số GPU tối thiểu (TP)', 'Min GPUs (TP)'), val: `${Math.max(1, Math.ceil(totalGb / (g.vram * 0.9)))}×`, color: '#38bdf8' },
                  { lbl: L('Chất lượng giữ lại', 'Quality Retained'), val: pr.qual, color: '#fbbf24' }
                ]
              };
            }
          });
        }
      },

      // Step 3
      {
        title: L('3. Độ trễ TTFT và TPOT theo Giới hạn Roofline', '3. Prefill (TTFT) vs Decode (TPOT) Roofline'),
        sub: L('Prefill bị nghẽn bởi FLOPs tính toán; Decode bị nghẽn bởi băng thông HBM', 'Prefill is compute-bound (FLOPs); Decode is memory-bandwidth-bound (HBM)'),
        caption: L('Tăng Batch Size giúp tăng mạnh thông lượng Decode (tok/s) vì trọng số chỉ cần đọc từ HBM một lần cho cả lô.', 'Raising Batch Size boosts Decode throughput (tok/s) because model weights are read from HBM once per batch.'),
        prose: L(
          'Để sinh 1 token mới, GPU phải đọc toàn bộ trọng số mô hình (ví dụ 16 GB ở FP16) từ HBM vào lõi tính toán. Nếu Batch = 1, GPU tốn thời gian chờ đọc bộ nhớ. Khi gộp Batch lớn hơn, chi phí đọc trọng số được chia đều cho nhiều người dùng.',
          'Generating one token requires streaming the entire model weights from HBM. At Batch = 1, Tensor Cores sit mostly idle waiting on memory bandwidth. Batching amortizes that weight read across all active users.'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { gIdx: 3, batch: 16, pTok: 1024 },
            pills: [{ key: 'gIdx', items: GPUS.map((x, i) => ({ value: i, label: x.name })) }],
            sliders: [
              { key: 'batch', label: 'Batch Size (B)', min: 1, max: 64, step: 1, fmt: v => `B = ${v}` },
              { key: 'pTok', label: L('Độ dài Prompt (Prefill)', 'Prompt Tokens (Prefill)'), min: 128, max: 4096, step: 128, fmt: v => `${v}` }
            ],
            render(s) {
              const g = GPUS[s.gIdx];
              const modelBytes = 16;
              const ttftMs = ((2 * 8e9 * s.pTok) / (g.tflops * 1e12 * 0.55)) * 1000 * (1 + 0.15 * Math.log2(s.batch));
              const tpotMs = ((modelBytes + s.batch * 0.14) / (g.bw * 0.78)) * 1000;
              const userTps = 1000 / tpotMs, sysTps = userTps * s.batch;
              let pathTps = '', pathLat = '';
              for (let b = 1; b <= 64; b += 3) {
                const tp = ((modelBytes + b * 0.14) / (g.bw * 0.78)) * 1000;
                const st = (1000 / tp) * b;
                const x = 52 + ((b - 1) / 63) * 380;
                pathTps += (pathTps ? ' L' : 'M') + `${x.toFixed(1)},${(160 - clamp((st / 5500) * 120, 4, 120)).toFixed(1)}`;
                pathLat += (pathLat ? ' L' : 'M') + `${x.toFixed(1)},${(160 - clamp((tp / 60) * 120, 4, 120)).toFixed(1)}`;
              }
              const curX = 52 + ((s.batch - 1) / 63) * 380;
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 190">
                  <rect x="20" y="12" width="450" height="168" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <line x1="52" y1="160" x2="440" y2="160" stroke="#334155"/>
                  <line x1="52" y1="30" x2="52" y2="160" stroke="#334155"/>
                  <path d="${pathTps}" fill="none" stroke="#4ade80" stroke-width="2.6"/>
                  <path d="${pathLat}" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-dasharray="5 3"/>
                  <line x1="${curX.toFixed(1)}" y1="30" x2="${curX.toFixed(1)}" y2="160" stroke="#818cf8" stroke-width="1.8" stroke-dasharray="3 3"/>
                  <text x="245" y="175" text-anchor="middle" fill="#94a3b8" font-size="10.5">Batch Size (1 → 64)</text>
                  <circle cx="72" cy="28" r="4" fill="#4ade80"/><text x="82" y="32" fill="#4ade80" font-size="10">${L('Thông lượng hệ thống (tok/s)', 'System Throughput')}</text>
                  <circle cx="272" cy="28" r="4" fill="#fbbf24"/><text x="282" y="32" fill="#fbbf24" font-size="10">${L('Độ trễ mỗi token TPOT (ms)', 'Per-Token Latency (TPOT)')}</text>
                </svg>`,
                kpis: [
                  { lbl: 'TTFT (Prefill)', val: `${ttftMs.toFixed(0)} ms`, color: '#38bdf8' },
                  { lbl: 'TPOT (Decode)', val: `${tpotMs.toFixed(1)} ms (${userTps.toFixed(0)} tok/s)`, color: '#fbbf24' },
                  { lbl: L('Tổng Thông lượng', 'System Throughput'), val: `${Math.round(sysTps)} tok/s`, color: '#4ade80' }
                ]
              };
            }
          });
        }
      },

      // Step 4
      {
        title: L('4. Continuous Batching và PagedAttention', '4. Continuous Batching and PagedAttention'),
        sub: L('Loại bỏ thời gian GPU rỗi khi các yêu cầu trong lô có độ dài output chênh lệch', 'Eliminate GPU idle bubbles when requests finish at different lengths'),
        caption: L('Chuyển đổi giữa Static Batching và Continuous Batching và chỉnh độ phân tán độ dài câu trả lời.', 'Toggle Static vs Continuous Batching and adjust output length variance.'),
        prose: L(
          'Trong Static Batching, các slot hoàn thành sớm phải nằm chờ yêu cầu dài nhất trong lô (gây lãng phí tới 40–65% GPU). Continuous Batching chèn ngay yêu cầu mới vào slot vừa trống ở từng bước decode.',
          'Under Static Batching, finished sequences sit idle waiting for the longest sequence in the batch. Continuous Batching inserts queued requests on the very next decode step, multiplying effective throughput.'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { mode: 'cont', variance: 70 },
            pills: [{ key: 'mode', items: [{ value: 'stat', label: 'Static Batching' }, { value: 'cont', label: 'Continuous Batching (vLLM)' }] }],
            sliders: [{ key: 'variance', label: L('Độ chênh lệch độ dài câu trả lời', 'Output Length Variance'), min: 10, max: 100, step: 1, fmt: v => `${v}%` }],
            render(s) {
              const continuous = s.mode === 'cont';
              const baseLens = [18, 42, 26, 60];
              const lens = baseLens.map(l => clamp(Math.round(35 + (l - 35) * (s.variance / 65)), 12, 68));
              const maxL = Math.max(...lens);
              const staticUtil = (lens.reduce((acc, x) => acc + x, 0) / (maxL * 4)) * 100;
              const contUtil = clamp(94 - s.variance * 0.06, 84, 96);
              const util = continuous ? contUtil : staticUtil;
              const speedup = contUtil / staticUtil;
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 180">
                  <rect x="20" y="12" width="450" height="156" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  ${lens.map((l, r) => {
                    const y = 30 + r * 32, w1 = (l / 72) * 355, maxW = (maxL / 72) * 355, remW = Math.max(0, 355 - w1 - 6);
                    return `
                      <text x="34" y="${y + 15}" fill="#94a3b8" font-size="10.5" font-family="JetBrains Mono">Slot ${r + 1}</text>
                      <rect x="86" y="${y}" width="${w1.toFixed(1)}" height="22" rx="4" fill="#4f46e5"/>
                      <text x="${(86 + w1 / 2).toFixed(1)}" y="${y + 15}" text-anchor="middle" fill="#f8fafc" font-size="10">Req #${r + 1}</text>
                      ${!continuous
                        ? `<rect x="${(86 + w1 + 2).toFixed(1)}" y="${y}" width="${Math.max(0, maxW - w1 - 2).toFixed(1)}" height="22" rx="4" fill="rgba(239,68,68,0.18)" stroke="#ef4444" stroke-dasharray="3 3"/>`
                        : (remW > 18 ? `<rect x="${(86 + w1 + 6).toFixed(1)}" y="${y}" width="${remW.toFixed(1)}" height="22" rx="4" fill="#10b981"/><text x="${(86 + w1 + 6 + remW / 2).toFixed(1)}" y="${y + 15}" text-anchor="middle" fill="#020617" font-size="10" font-weight="700">Req #${r + 5}</text>` : '')}`;
                  }).join('')}
                </svg>`,
                kpis: [
                  { lbl: L('Hiệu suất GPU Slot', 'GPU Slot Utilization'), val: `${util.toFixed(1)}%`, color: continuous ? '#4ade80' : '#ef4444' },
                  { lbl: L('Tăng tốc thông lượng', 'Throughput Gain'), val: `${continuous ? speedup.toFixed(2) : '1.00'}×`, color: '#38bdf8' },
                  { lbl: L('Mảnh vỡ KV (PagedAttn)', 'KV Waste Saved'), val: continuous ? '~62% → <4%' : '~55% wasted', color: '#fbbf24' }
                ]
              };
            }
          });
        }
      },

      // Step 5
      {
        title: L('5. Hoạch định Cụm GPU (TP và Replicas)', '5. GPU Fleet and Parallelism (TP vs Replicas)'),
        sub: L('Cân bằng giữa Tensor Parallelism (giảm độ trễ) và Nhân bản Replica (tăng QPS)', 'Balance Tensor Parallelism (lower latency) vs Replicas (higher QPS)'),
        caption: L('Tăng Replicas để đáp ứng QPS cao điểm; tăng TP khi cần giảm độ trễ hoặc mô hình vượt VRAM 1 GPU.', 'Scale Replicas for peak QPS; scale Tensor Parallelism (TP) for lower latency or larger models.'),
        prose: L(
          'Tensor Parallelism (TP) chia 1 bản sao mô hình qua nhiều GPU cùng node (cần NVLink tốc độ cao), giúp giảm độ trễ nhưng có chi phí đồng bộ AllReduce. Replicas nhân bản độc lập giúp tăng thông lượng tuyến tính.',
          'Tensor Parallelism splits one model instance across NVLink-connected GPUs to reduce latency (with AllReduce overhead). Independent Replicas scale QPS linearly without cross-node sync.'
        ),
        render(el) {
          const TPS = [1, 2, 4, 8];
          kit().mountInteractive(el, {
            initial: { tp: 2, replicas: 3, targetQps: 30 },
            sliders: [
              { key: 'tp', label: 'Tensor Parallelism (TP)', min: 0, max: 3, step: 1, map: i => TPS[i], unmap: v => TPS.indexOf(v), fmt: v => `TP = ${v}` },
              { key: 'replicas', label: L('Số bản sao (Replicas)', 'Replicas'), min: 1, max: 6, step: 1, fmt: v => `${v}` },
              { key: 'targetQps', label: L('Mục tiêu QPS cao điểm', 'Target Peak QPS'), min: 10, max: 100, step: 1, fmt: v => `${v} req/s` }
            ],
            render(s) {
              const totalGpus = s.tp * s.replicas;
              const commOverhead = s.tp === 1 ? 1.0 : (s.tp === 2 ? 1.12 : (s.tp === 4 ? 1.28 : 1.48));
              const tpotMs = (28 / s.tp) * commOverhead;
              const capacityQps = 11.5 * (s.tp / commOverhead) * s.replicas;
              const passQps = capacityQps >= s.targetQps, passSla = tpotMs <= 45;
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 175">
                  <rect x="20" y="12" width="450" height="150" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <text x="38" y="34" fill="#94a3b8" font-size="11">${L('Sơ đồ Cụm GPU', 'GPU Cluster Topology')} (${s.replicas} Replicas × TP=${s.tp} = ${totalGpus} GPUs)</text>
                  ${Array.from({ length: Math.min(s.replicas, 6) }, (_, r) => {
                    const rx = 38 + r * 70;
                    return `<rect x="${rx}" y="48" width="60" height="96" rx="6" fill="#0f172a" stroke="#334155"/>
                      <text x="${rx + 30}" y="63" text-anchor="middle" fill="#94a3b8" font-size="9.5">Rep ${r + 1}</text>
                      ${Array.from({ length: s.tp }, (_, g) => `
                        <rect x="${rx + 8}" y="${70 + g * (66 / s.tp)}" width="44" height="${Math.max(10, 56 / s.tp).toFixed(1)}" rx="3" fill="#4f46e5" stroke="#818cf8"/>
                        <text x="${rx + 30}" y="${70 + g * (66 / s.tp) + Math.max(10, 56 / s.tp) / 2 + 3}" text-anchor="middle" fill="#f8fafc" font-size="8.5">GPU</text>
                      `).join('')}`;
                  }).join('')}
                </svg>`,
                kpis: [
                  { lbl: L('Tổng số GPU', 'Total GPUs'), val: `${totalGpus} GPUs`, color: '#38bdf8' },
                  { lbl: L('Năng lực QPS', 'QPS Capacity'), val: `${capacityQps.toFixed(1)} req/s ${passQps ? '✓' : '✗'}`, color: passQps ? '#4ade80' : '#ef4444' },
                  { lbl: 'TPOT vs SLA', val: `${tpotMs.toFixed(1)} ms ${passSla ? '✓' : '✗'}`, color: passSla ? '#4ade80' : '#fbbf24' }
                ]
              };
            }
          });
        }
      },

      // Step 6
      {
        title: L('6. Kinh tế học Đơn vị và Chi phí / 1M Tokens', '6. Unit Economics and Cost per 1M Tokens'),
        sub: L('Tính chi phí GPU hàng tháng và đơn giá trên mỗi 1 triệu token theo mức độ khai thác', 'Compute monthly GPU spend and $/1M tokens as cluster utilization shifts'),
        caption: L('Điều chỉnh số GPU, giá thuê GPU/giờ và mức sử dụng trung bình (Utilization) để thấy tác động mạnh tới giá thành mỗi 1M token.', 'Adjust GPU count, $/GPU-hr, and average utilization to see how strongly utilization drives $/1M tokens.'),
        prose: L(
          'Chi phí thực sự của tự host LLM phụ thuộc nặng vào mức độ khai thác (Utilization) suốt 24 giờ. Nếu cụm GPU chỉ chạy 20% công suất trung bình, giá thực tế mỗi 1 triệu token sẽ đắt gấp 4 lần so với khi chạy 80%!',
          'Self-hosted LLM unit economics hinge on 24/7 utilization. Running a cluster at 20% average utilization makes every million tokens 4× more expensive than running at 80%.'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { gpus: 4, gpuHr: 3.1, util: 55 },
            sliders: [
              { key: 'gpus', label: L('Tổng số GPU', 'Cluster GPUs'), min: 1, max: 16, step: 1, fmt: v => `${v} GPUs` },
              { key: 'gpuHr', label: L('Giá thuê ($/GPU-giờ)', 'GPU Rate ($/hr)'), min: 0.5, max: 4.5, step: 0.1, fmt: v => `$${v.toFixed(2)}/hr` },
              { key: 'util', label: L('Tỉ lệ khai thác 24/7', '24/7 Avg Utilization'), min: 10, max: 90, step: 1, fmt: v => `${v}%` }
            ],
            render(s) {
              const monthlyCost = s.gpus * s.gpuHr * 24 * 30;
              const monthlyTokM = (s.gpus * 1800 * (s.util / 100) * 86400 * 30) / 1e6;
              const costPer1M = monthlyCost / Math.max(1, monthlyTokM);
              const apiCompare = 0.60, cheaper = costPer1M < apiCompare;
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 170">
                  <rect x="20" y="12" width="450" height="146" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <text x="38" y="36" fill="#94a3b8" font-size="11">${L('So sánh Đơn giá / 1M Tokens (Tự Host vs API)', 'Cost per 1M Tokens: Self-Hosted vs Managed API')}</text>
                  <text x="38" y="72" fill="#38bdf8" font-size="11">Self-Hosted</text>
                  <rect x="132" y="58" width="250" height="20" rx="4" fill="#1e293b"/>
                  <rect x="132" y="58" width="${clamp((costPer1M / 1.5) * 250, 8, 250).toFixed(1)}" height="20" rx="4" fill="${cheaper ? '#4ade80' : '#fbbf24'}"/>
                  <text x="454" y="72" text-anchor="end" fill="#f8fafc" font-size="11" font-family="JetBrains Mono">$${costPer1M.toFixed(3)}</text>
                  <text x="38" y="108" fill="#a78bfa" font-size="11">API Benchmark</text>
                  <rect x="132" y="94" width="250" height="20" rx="4" fill="#1e293b"/>
                  <rect x="132" y="94" width="${clamp((apiCompare / 1.5) * 250, 8, 250).toFixed(1)}" height="20" rx="4" fill="#a78bfa"/>
                  <text x="454" y="108" text-anchor="end" fill="#f8fafc" font-size="11" font-family="JetBrains Mono">$${apiCompare.toFixed(3)}</text>
                  <text x="245" y="142" text-anchor="middle" fill="${cheaper ? '#4ade80' : '#fbbf24'}" font-size="11.5" font-weight="600">
                    ${cheaper ? L('✓ Tự host tiết kiệm hơn API ở mức khai thác hiện tại!', '✓ Self-hosting beats API pricing at this utilization!') : L('⚠ Mức khai thác thấp — dùng API theo token sẽ tiết kiệm hơn.', '⚠ Low utilization — pay-per-token API is cheaper here.')}
                  </text>
                </svg>`,
                kpis: [
                  { lbl: L('Chi phí / Tháng', 'Monthly GPU Spend'), val: `$${monthlyCost.toLocaleString('en-US', { maximumFractionDigits: 0 })}`, color: '#38bdf8' },
                  { lbl: L('Đơn giá / 1M Tokens', 'Cost / 1M Tokens'), val: `$${costPer1M.toFixed(3)}`, color: cheaper ? '#4ade80' : '#fbbf24' },
                  { lbl: L('Sản lượng / Tháng', 'Monthly Volume'), val: `${fmtNum(monthlyTokM * 1e6)} tok`, color: '#a78bfa' }
                ]
              };
            }
          });
        }
      }
    ];
  }

  /* =========================================================================
   * CASE STUDY 2: BUILD A RAG SYSTEM (6 Interactive Steps)
   * ========================================================================= */
  function buildRagSystemSteps(isEn) {
    const L = (vi, en) => isEn ? en : vi;

    return [
      {
        title: L('1. Định cỡ Kho tài liệu và Chiến lược Chunking', '1. Corpus Sizing and Chunking Strategy'),
        sub: L('Cân bằng giữa kích thước chunk, phần chồng lấn (overlap) và độ sắc nét của truy xuất', 'Balance chunk size, overlap, total chunk count, and retrieval precision'),
        caption: L('Kéo kích thước chunk (128–2048 tokens) và overlap (0–30%) để quan sát số lượng chunk và độ chính xác ngữ cảnh.', 'Drag chunk size (128–2048 tokens) and overlap (0–30%) to inspect chunk count and context precision.'),
        prose: L(
          'Chunk quá nhỏ làm mất ngữ cảnh xung quanh câu trả lời; chunk quá lớn làm loãng vector nhúng (embedding) khiến truy xuất kém chính xác và tốn cửa sổ ngữ cảnh LLM.',
          'Too-small chunks strip surrounding context; too-large chunks dilute embedding vectors, hurting retrieval precision and bloating LLM prompt tokens.'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { docsK: 50, chunkSz: 512, overlap: 15 },
            sliders: [
              { key: 'docsK', label: L('Số tài liệu (nghìn)', 'Corpus Size (K docs)'), min: 5, max: 200, step: 5, fmt: v => `${v}K docs` },
              { key: 'chunkSz', label: L('Kích thước Chunk (tokens)', 'Chunk Size (tokens)'), min: 128, max: 2048, step: 64, fmt: v => `${v} tok` },
              { key: 'overlap', label: L('Chồng lấn (Overlap %)', 'Overlap (%)'), min: 0, max: 30, step: 5, fmt: v => `${v}%` }
            ],
            render(s) {
              const stride = Math.max(32, s.chunkSz * (1 - s.overlap / 100));
              const chunksPerDoc = Math.ceil(1800 / stride);
              const totalChunks = s.docsK * 1000 * chunksPerDoc;
              const precision = clamp(96 - Math.abs(s.chunkSz - 420) * 0.032 - (s.overlap < 5 ? 6 : 0), 55, 96);
              const completeness = clamp(42 + (s.chunkSz / 2048) * 52 + s.overlap * 0.3, 45, 97);
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 175">
                  <rect x="20" y="12" width="450" height="150" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <text x="38" y="34" fill="#94a3b8" font-size="11">${L('Minh họa Cắt Chunk và Phần Chồng lấn (Overlap)', 'Chunking Window and Overlap Visualization')}</text>
                  ${[0, 1, 2, 3].map(i => {
                    const w = clamp(55 + (s.chunkSz / 2048) * 60, 58, 115), step = w * (1 - s.overlap / 100), x = 38 + i * step;
                    return `<rect x="${x.toFixed(1)}" y="${50 + (i % 2) * 26}" width="${w.toFixed(1)}" height="22" rx="4" fill="${i % 2 ? 'rgba(168,85,247,0.35)' : 'rgba(56,189,248,0.35)'}" stroke="${i % 2 ? '#a855f7' : '#38bdf8'}"/>
                      <text x="${(x + w / 2).toFixed(1)}" y="${65 + (i % 2) * 26}" text-anchor="middle" fill="#f8fafc" font-size="9.5">Chunk ${i + 1}</text>`;
                  }).join('')}
                  <text x="38" y="128" fill="#38bdf8" font-size="10.5">${L('Độ sắc nét truy xuất', 'Retrieval Precision')}: ${precision.toFixed(0)}%</text>
                  <rect x="210" y="118" width="230" height="12" rx="4" fill="#1e293b"/>
                  <rect x="210" y="118" width="${(precision * 2.3).toFixed(1)}" height="12" rx="4" fill="#38bdf8"/>
                  <text x="38" y="150" fill="#4ade80" font-size="10.5">${L('Độ đủ ngữ cảnh', 'Context Completeness')}: ${completeness.toFixed(0)}%</text>
                  <rect x="210" y="140" width="230" height="12" rx="4" fill="#1e293b"/>
                  <rect x="210" y="140" width="${(completeness * 2.3).toFixed(1)}" height="12" rx="4" fill="#4ade80"/>
                </svg>`,
                kpis: [
                  { lbl: L('Tổng số Chunks', 'Total Chunks'), val: fmtNum(totalChunks), color: '#38bdf8' },
                  { lbl: L('Chunks / Tài liệu', 'Chunks / Doc'), val: `${chunksPerDoc}`, color: '#a78bfa' },
                  { lbl: L('Điểm cân bằng F1', 'Chunking F1'), val: `${((2 * precision * completeness) / (precision + completeness)).toFixed(1)}%`, color: '#4ade80' }
                ]
              };
            }
          });
        }
      },

      {
        title: L('2. Định cỡ RAM Chỉ mục Vector (HNSW / Quantization)', '2. Embedding and Vector Index Sizing'),
        sub: L('Tính dung lượng RAM cần thiết cho hàng triệu vector nhúng khi nén từ FP32 xuống SQ8/PQ', 'Calculate RAM footprint for millions of vectors under FP32, FP16, SQ8, and PQ'),
        caption: L('Chọn số chiều embedding (384–3072) và chuẩn lượng tử hóa vector để tối ưu RAM mà vẫn giữ Recall@10 cao.', 'Select embedding dimension and vector quantization to fit RAM budgets while preserving Recall@10.'),
        prose: L(
          'HNSW lưu toàn bộ vector cùng đồ thị liên kết trong RAM để đạt độ trễ vài mili-giây. Với 10 triệu vector 1536 chiều ở FP32, chỉ riêng vector đã tốn 61.4 GB RAM — lượng tử hóa SQ8 hoặc nén PQ giúp giảm 4× đến 16× bộ nhớ.',
          'HNSW keeps vectors and graph edges in RAM for millisecond search. 10M 1536-dim FP32 vectors require 61.4 GB before graph overhead — Scalar Quantization (SQ8) or Product Quantization (PQ) slashes memory 4×–16×.'
        ),
        render(el) {
          const DIMS = [384, 768, 1536, 3072];
          const QUANTS = [
            { name: 'FP32 (4B)', bytes: 4, recall: 99.2 },
            { name: 'FP16 (2B)', bytes: 2, recall: 99.0 },
            { name: 'SQ8 (1B)', bytes: 1, recall: 97.4 },
            { name: 'PQ (0.25B)', bytes: 0.25, recall: 91.5 }
          ];
          kit().mountInteractive(el, {
            initial: { chunksM: 2.0, dimIdx: 1, qIdx: 0 },
            pills: [
              { key: 'dimIdx', items: DIMS.map((d, i) => ({ value: i, label: `${d}d` })) },
              { key: 'qIdx', items: QUANTS.map((x, i) => ({ value: i, label: x.name })) }
            ],
            sliders: [{ key: 'chunksM', label: L('Số lượng Chunks (triệu)', 'Vector Count (Millions)'), min: 0.5, max: 20, step: 0.5, fmt: v => `${v.toFixed(1)}M` }],
            render(s) {
              const dim = DIMS[s.dimIdx], q = QUANTS[s.qIdx];
              const vecGb = (s.chunksM * 1e6 * dim * q.bytes) / 1e9;
              const graphGb = (s.chunksM * 1e6 * 16 * 2 * 4) / 1e9;
              const totalGb = vecGb + graphGb;
              const ramNodes = Math.max(1, Math.ceil(totalGb / 64));
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 165">
                  <rect x="20" y="12" width="450" height="140" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <text x="38" y="36" fill="#94a3b8" font-size="11">${L('Bộ nhớ RAM Chỉ mục HNSW', 'HNSW Vector Index RAM Footprint')} (${s.chunksM.toFixed(1)}M vectors × ${dim}d)</text>
                  <rect x="38" y="54" width="414" height="30" rx="5" fill="#1e293b"/>
                  <rect x="38" y="54" width="${clamp((vecGb / Math.max(16, totalGb)) * 414, 10, 414).toFixed(1)}" height="30" rx="4" fill="#38bdf8"/>
                  <rect x="${(38 + clamp((vecGb / Math.max(16, totalGb)) * 414, 10, 400)).toFixed(1)}" y="54" width="${clamp((graphGb / Math.max(16, totalGb)) * 414, 6, 414).toFixed(1)}" height="30" rx="2" fill="#a78bfa"/>
                  <circle cx="48" cy="112" r="4.5" fill="#38bdf8"/><text x="58" y="116" fill="#cbd5e1" font-size="10.5">Vectors: ${vecGb.toFixed(2)} GB</text>
                  <circle cx="215" cy="112" r="4.5" fill="#a78bfa"/><text x="225" y="116" fill="#cbd5e1" font-size="10.5">HNSW Graph (M=16): ${graphGb.toFixed(2)} GB</text>
                  <text x="38" y="138" fill="#4ade80" font-size="10.5">${L('Khuyến nghị cụm Vector DB', 'Recommended Cluster')}: ${ramNodes}× 64GB RAM node(s)</text>
                </svg>`,
                kpis: [
                  { lbl: L('Tổng RAM Index', 'Total Index RAM'), val: `${totalGb.toFixed(1)} GB`, color: '#38bdf8' },
                  { lbl: 'Recall@10', val: `${q.recall}%`, color: q.recall >= 95 ? '#4ade80' : '#fbbf24' },
                  { lbl: L('Tỉ lệ nén', 'Compression'), val: `${(4 / q.bytes).toFixed(0)}×`, color: '#a78bfa' }
                ]
              };
            }
          });
        }
      },

      {
        title: L('3. Tìm kiếm Lai (BM25 + Dense) và HNSW efSearch', '3. Hybrid Retrieval (BM25 + Dense) and efSearch'),
        sub: L('Kết hợp tìm kiếm từ khóa chính xác (BM25) và ngữ nghĩa (Dense) qua RRF', 'Fuse exact lexical matching (BM25) with semantic Dense search via RRF'),
        caption: L('Chỉnh trọng số Dense α và tham số HNSW efSearch để tối ưu Recall@20 dưới ngân sách độ trễ.', 'Tune Dense weight α and HNSW efSearch to maximize Recall@20 within latency budgets.'),
        prose: L(
          'Dense Embedding hiểu ngữ nghĩa rất tốt nhưng hay bỏ sót mã sản phẩm, tên riêng hoặc thuật ngữ hiếm. Tìm kiếm lai (Hybrid) kết hợp BM25 + Dense bằng Reciprocal Rank Fusion (RRF) thường tăng Recall lên +8% đến +15%.',
          'Dense embeddings capture meaning but miss exact SKUs, error codes, and rare acronyms. Hybrid search fusing BM25 + Dense via RRF routinely boosts Recall@20 by +8% to +15%.'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { alpha: 0.65, ef: 64 },
            sliders: [
              { key: 'alpha', label: L('Trọng số Dense α (0=BM25, 1=Dense)', 'Dense Weight α'), min: 0, max: 1, step: 0.05, fmt: v => `α = ${v.toFixed(2)}` },
              { key: 'ef', label: 'HNSW efSearch', min: 16, max: 256, step: 16, fmt: v => `ef = ${v}` }
            ],
            render(s) {
              const hnswRec = clamp(72 + Math.log2(s.ef) * 3.8, 75, 99);
              const hybridBonus = 4 * s.alpha * (1 - s.alpha) * 11;
              const recall20 = clamp(hnswRec * 0.88 + hybridBonus, 68, 98.5);
              const latMs = 3.2 + s.ef * 0.14 + 4.5;
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 170">
                  <rect x="20" y="12" width="450" height="146" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <rect x="38" y="34" width="118" height="40" rx="6" fill="#1e293b" stroke="#fbbf24"/>
                  <text x="97" y="52" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-weight="700">BM25 Sparse</text>
                  <text x="97" y="66" text-anchor="middle" fill="#94a3b8" font-size="9.5">Weight ${(1 - s.alpha).toFixed(2)}</text>
                  <rect x="38" y="96" width="118" height="40" rx="6" fill="#1e293b" stroke="#38bdf8"/>
                  <text x="97" y="114" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="700">HNSW Dense</text>
                  <text x="97" y="128" text-anchor="middle" fill="#94a3b8" font-size="9.5">Weight ${s.alpha.toFixed(2)} · ef=${s.ef}</text>
                  <line x1="156" y1="54" x2="215" y2="85" stroke="#fbbf24" stroke-width="2"/>
                  <line x1="156" y1="116" x2="215" y2="85" stroke="#38bdf8" stroke-width="2"/>
                  <rect x="215" y="62" width="102" height="46" rx="8" fill="#1e1b4b" stroke="#818cf8" stroke-width="1.8"/>
                  <text x="266" y="82" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">RRF Fusion</text>
                  <text x="266" y="97" text-anchor="middle" fill="#c4b5fd" font-size="9.5">1 / (60 + rank)</text>
                  <line x1="317" y1="85" x2="352" y2="85" stroke="#4ade80" stroke-width="2"/>
                  <rect x="352" y="54" width="100" height="62" rx="8" fill="#052e1c" stroke="#4ade80"/>
                  <text x="402" y="77" text-anchor="middle" fill="#4ade80" font-size="10.5" font-weight="700">Top-K Pool</text>
                  <text x="402" y="96" text-anchor="middle" fill="#f8fafc" font-size="13" font-family="JetBrains Mono">${recall20.toFixed(1)}%</text>
                  <text x="402" y="109" text-anchor="middle" fill="#94a3b8" font-size="9">Recall@20</text>
                </svg>`,
                kpis: [
                  { lbl: 'Hybrid Recall@20', val: `${recall20.toFixed(1)}%`, color: '#4ade80' },
                  { lbl: L('Độ trễ truy xuất', 'Retrieval Latency'), val: `${latMs.toFixed(1)} ms`, color: '#38bdf8' },
                  { lbl: L('Lợi ích Hybrid', 'Hybrid Lift'), val: `+${hybridBonus.toFixed(1)}%`, color: '#fbbf24' }
                ]
              };
            }
          });
        }
      },

      {
        title: L('4. Xếp hạng lại bằng Cross-Encoder (Reranking)', '4. Cross-Encoder Reranking'),
        sub: L('Chấm điểm tương tác sâu trên K ứng viên đầu để chọn ra N đoạn tốt nhất cho LLM', 'Score top-K candidates jointly with the query to pass only the sharpest N chunks to the LLM'),
        caption: L('Tăng K để gom nhiều ứng viên hơn cho Reranker, nhưng để ý độ trễ Cross-Encoder tăng tuyến tính theo K.', 'Increase candidate pool K to feed the reranker more options, trading off linear reranking latency.'),
        prose: L(
          'Bi-Encoder (Embedding) mã hóa câu hỏi và đoạn văn độc lập nên rất nhanh nhưng kém tinh tế. Cross-Encoder đọc đồng thời (Query + Chunk) qua Self-Attention nên xếp hạng cực chuẩn — chỉ cần chạy trên Top-K (ví dụ K=50) rồi lấy N=5 đoạn tốt nhất.',
          'Bi-encoders embed query and document independently (fast, coarse). Cross-encoders attend across query and chunk jointly (accurate, slower) — running them on top-K=50 candidates and keeping N=5 maximizes answer quality.'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { kPool: 50, nKeep: 5 },
            sliders: [
              { key: 'kPool', label: L('Ứng viên đầu vào Reranker (K)', 'Rerank Candidates (K)'), min: 10, max: 150, step: 5, fmt: v => `K = ${v}` },
              { key: 'nKeep', label: L('Số đoạn đưa vào LLM (N)', 'Final Chunks to LLM (N)'), min: 2, max: 15, step: 1, fmt: v => `N = ${v}` }
            ],
            render(s) {
              const k = Math.max(s.nKeep, s.kPool);
              const rerankMs = 14 + k * 1.45;
              const ndcgLift = clamp(4.5 + Math.log2(k / Math.max(1, s.nKeep)) * 3.1, 2, 19.5);
              const tokSaved = (k - s.nKeep) * 512;
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 165">
                  <rect x="20" y="12" width="450" height="140" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <rect x="38" y="34" width="110" height="96" rx="6" fill="#1e293b" stroke="#38bdf8"/>
                  <text x="93" y="72" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="700">K = ${k}</text>
                  <text x="93" y="92" text-anchor="middle" fill="#94a3b8" font-size="10">${L('Ứng viên Bi-Encoder', 'Bi-Encoder Pool')}</text>
                  <polygon points="158,44 295,64 295,100 158,120" fill="rgba(129,140,248,0.22)" stroke="#818cf8" stroke-width="1.8"/>
                  <text x="226" y="79" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">Cross-Encoder</text>
                  <text x="226" y="95" text-anchor="middle" fill="#fbbf24" font-size="10">${rerankMs.toFixed(0)} ms</text>
                  <rect x="310" y="54" width="140" height="56" rx="8" fill="#052e1c" stroke="#4ade80"/>
                  <text x="380" y="77" text-anchor="middle" fill="#4ade80" font-size="12" font-weight="700">Top N = ${s.nKeep}</text>
                  <text x="380" y="96" text-anchor="middle" fill="#cbd5e1" font-size="10">NDCG@N +${ndcgLift.toFixed(1)}%</text>
                </svg>`,
                kpis: [
                  { lbl: L('Độ trễ Rerank', 'Rerank Latency'), val: `${rerankMs.toFixed(0)} ms`, color: rerankMs > 150 ? '#ef4444' : '#fbbf24' },
                  { lbl: 'NDCG Lift', val: `+${ndcgLift.toFixed(1)}%`, color: '#4ade80' },
                  { lbl: L('Token tiết kiệm cho LLM', 'Prompt Tokens Saved'), val: `${fmtNum(tokSaved)} tok`, color: '#38bdf8' }
                ]
              };
            }
          });
        }
      },

      {
        title: L('5. Ghép Prompt và Rủi ro "Lost in the Middle"', '5. Prompt Assembly and Context Budget'),
        sub: L('Theo dõi độ đầy cửa sổ ngữ cảnh, TTFT và độ trung thực của câu trả lời', 'Track context window fill, TTFT, and faithfulness as retrieved chunks grow'),
        caption: L('Tăng số chunk N hoặc kích thước mỗi chunk: ngữ cảnh quá dài làm tăng TTFT và giảm độ chú ý vào các đoạn nằm giữa.', 'Increasing N or chunk tokens inflates TTFT and exposes the "lost in the middle" attention drop.'),
        prose: L(
          'Nhồi quá nhiều đoạn văn vào prompt không chỉ tăng chi phí và thời gian chờ chữ đầu tiên (TTFT) mà còn gây nhiễu khiến LLM bỏ quên thông tin quan trọng nằm ở giữa ngữ cảnh.',
          'Stuffing too many retrieved chunks into the prompt inflates cost and TTFT while causing attention dilution ("lost in the middle"), increasing hallucination risk.'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { nKeep: 6, cTok: 512, outTok: 250 },
            sliders: [
              { key: 'nKeep', label: L('Số Chunks đưa vào Prompt (N)', 'Retrieved Chunks (N)'), min: 2, max: 20, step: 1, fmt: v => `N = ${v}` },
              { key: 'cTok', label: L('Độ dài mỗi Chunk', 'Tokens / Chunk'), min: 128, max: 1536, step: 64, fmt: v => `${v} tok` },
              { key: 'outTok', label: L('Độ dài câu trả lời (Output)', 'Output Tokens'), min: 64, max: 800, step: 32, fmt: v => `${v} tok` }
            ],
            render(s) {
              const sysTok = 350, ctxTok = s.nKeep * s.cTok, totalIn = sysTok + ctxTok, maxWin = 16384;
              const ttftMs = 90 + totalIn * 0.085, decodeMs = s.outTok * 18;
              const faithful = clamp(94 - Math.max(0, s.nKeep - 6) * 2.1 - (s.cTok > 1024 ? 4 : 0), 68, 95);
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 165">
                  <rect x="20" y="12" width="450" height="140" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <text x="38" y="36" fill="#94a3b8" font-size="11">${L('Cửa sổ ngữ cảnh 16K Tokens', '16K Context Window Allocation')} (${totalIn.toLocaleString()} / 16,384)</text>
                  <rect x="38" y="50" width="414" height="28" rx="5" fill="#1e293b"/>
                  <rect x="38" y="50" width="${clamp((sysTok / maxWin) * 414, 12, 414).toFixed(1)}" height="28" rx="4" fill="#fbbf24"/>
                  <rect x="${(38 + clamp((sysTok / maxWin) * 414, 12, 400)).toFixed(1)}" y="50" width="${clamp((ctxTok / maxWin) * 414, 12, 390).toFixed(1)}" height="28" fill="#38bdf8"/>
                  <text x="38" y="106" fill="#cbd5e1" font-size="10.5">${L('Độ trung thực (Faithfulness)', 'Faithfulness Score')}: <tspan fill="${faithful >= 85 ? '#4ade80' : '#fbbf24'}" font-weight="700">${faithful.toFixed(1)}%</tspan></text>
                  <text x="38" y="130" fill="#94a3b8" font-size="10">TTFT: ${ttftMs.toFixed(0)} ms  ·  Decode (${s.outTok} tok): ${(decodeMs / 1000).toFixed(2)} s</text>
                </svg>`,
                kpis: [
                  { lbl: L('Tổng Input Tokens', 'Total Prompt Tokens'), val: `${totalIn.toLocaleString()}`, color: '#38bdf8' },
                  { lbl: 'TTFT', val: `${ttftMs.toFixed(0)} ms`, color: ttftMs > 800 ? '#ef4444' : '#4ade80' },
                  { lbl: L('Độ trung thực', 'Faithfulness'), val: `${faithful.toFixed(1)}%`, color: faithful >= 85 ? '#4ade80' : '#fbbf24' }
                ]
              };
            }
          });
        }
      },

      {
        title: L('6. Biểu đồ Thác nước Độ trễ và Chi phí RAG', '6. End-to-End RAG Latency Waterfall and Cost'),
        sub: L('Nhìn toàn cảnh từng giai đoạn: Embed → Vector Search → Rerank → LLM Prefill → Decode', 'Inspect the complete latency waterfall and cost per 1,000 queries'),
        caption: L('Bật/tắt Semantic Cache hoặc Reranker để xem ngay mức tiết kiệm độ trễ và chi phí mỗi 1,000 truy vấn.', 'Toggle Semantic Cache or Reranker to see instant savings in latency and cost per 1K queries.'),
        prose: L(
          'Trong hệ thống RAG thực tế, trên 80% độ trễ nằm ở pha LLM Generation. Semantic Cache (lưu kết quả câu hỏi tương tự) và tối ưu số chunk N giúp cắt giảm cả độ trễ p95 lẫn chi phí API tới 40–60%.',
          'In production RAG, over 80% of wall-clock latency sits in LLM generation. Semantic caching and tight chunk selection cut both p95 latency and cost per 1K queries by 40–60%.'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { useRerank: true, cacheHit: 25 },
            pills: [{ key: 'useRerank', toggle: true, items: [{ value: true, labelOn: '✓ Reranker ON', labelOff: 'Reranker OFF' }] }],
            sliders: [{ key: 'cacheHit', label: L('Tỉ lệ trúng Semantic Cache (%)', 'Semantic Cache Hit Rate (%)'), min: 0, max: 70, step: 5, fmt: v => `${v}%` }],
            render(s) {
              const stages = [
                { name: 'Query Embed', ms: 18, color: '#38bdf8' },
                { name: 'Hybrid ANN', ms: 24, color: '#818cf8' },
                { name: 'Reranker', ms: s.useRerank ? 85 : 0, color: '#a855f7' },
                { name: 'LLM Prefill', ms: 340, color: '#fbbf24' },
                { name: 'LLM Decode', ms: 1450, color: '#4ade80' }
              ];
              const rawMs = stages.reduce((acc, x) => acc + x.ms, 0);
              const effMs = rawMs * (1 - s.cacheHit / 100) + 22 * (s.cacheHit / 100);
              const cost1k = (s.useRerank ? 2.45 : 2.15) * (1 - s.cacheHit / 100);
              let curX = 38;
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 175">
                  <rect x="20" y="12" width="450" height="150" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <text x="38" y="34" fill="#94a3b8" font-size="11">${L('Biểu đồ Thác nước Độ trễ (Cache Miss)', 'End-to-End Latency Waterfall (Cache Miss)')}: ${rawMs} ms</text>
                  ${stages.map((st, i) => {
                    const w = st.ms ? clamp((st.ms / rawMs) * 320, 12, 320) : 0, y = 46 + i * 22, x = curX;
                    curX += w;
                    return `<text x="36" y="${y + 12}" fill="#cbd5e1" font-size="10">${st.name}</text>
                      <rect x="${(115 + (x - 38)).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="15" rx="3" fill="${st.color}"/>
                      <text x="${(121 + (x - 38) + w).toFixed(1)}" y="${y + 11}" fill="#94a3b8" font-size="9.5" font-family="JetBrains Mono">${st.ms}ms</text>`;
                  }).join('')}
                </svg>`,
                kpis: [
                  { lbl: L('Độ trễ trung bình E2E', 'Avg E2E Latency'), val: `${(effMs / 1000).toFixed(2)} s`, color: '#4ade80' },
                  { lbl: L('Chi phí / 1,000 Queries', 'Cost / 1K Queries'), val: `$${cost1k.toFixed(2)}`, color: '#38bdf8' },
                  { lbl: L('Điểm chất lượng', 'Answer Quality'), val: s.useRerank ? '92 / 100' : '81 / 100', color: '#fbbf24' }
                ]
              };
            }
          });
        }
      }
    ];
  }

  /* =========================================================================
   * CASE STUDY 3: DESIGN A RECOMMENDATION FEED (6 Interactive Steps)
   * ========================================================================= */
  function buildRecFeedSteps(isEn) {
    const L = (vi, en) => isEn ? en : vi;

    return [
      {
        title: L('1. Phễu Gợi ý Đa tầng (1M → K → M → 10)', '1. Multi-Stage Funnel Sizing (1M → 10)'),
        sub: L('Thu hẹp kho 1 triệu mục xuống 10 mục hiển thị trong ngân sách dưới 150 ms', 'Narrow 1M catalog items down to a top-10 feed inside a strict 150 ms SLA'),
        caption: L('Điều chỉnh số ứng viên Retrieval (K) và Ranking (M) để giữ tổng độ trễ dưới 150 ms mà không mất ứng viên tốt.', 'Tune Retrieval K and Ranking M to stay under the 150 ms SLA without starving downstream rankers.'),
        prose: L(
          'Không thể chạy mô hình Ranking nặng trên cả 1 triệu mục trong 150 ms. Mọi hệ thống gợi ý lớn đều dùng phễu 3 tầng: Retrieval siêu nhanh (lọc còn vài trăm), Ranking chính xác (chấm điểm sâu), và Re-ranking (đa dạng hóa).',
          'Scoring 1M items with a deep ranker within 150 ms is impossible. Production feeds use a 3-stage funnel: fast Retrieval (1M → K), heavy Ranking (K → M), and business-aware Re-ranking (M → 10).'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { retK: 500, rankM: 50 },
            sliders: [
              { key: 'retK', label: L('Ứng viên Retrieval (K)', 'Retrieval Pool (K)'), min: 100, max: 1500, step: 50, fmt: v => `K = ${v}` },
              { key: 'rankM', label: L('Ứng viên qua Ranking (M)', 'Ranked Candidates (M)'), min: 15, max: 150, step: 5, fmt: v => `M = ${v}` }
            ],
            render(s) {
              const tRet = 18 + s.retK * 0.035, tRank = 14 + s.retK * 0.14, tRerank = 8 + s.rankM * 0.22;
              const totalMs = tRet + tRank + tRerank, ok = totalMs <= 150;
              const recall = clamp(68 + Math.log10(s.retK) * 11, 72, 98.5);
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 175">
                  <rect x="20" y="12" width="450" height="150" fill="#0b1222" stroke="${ok ? '#1e293b' : '#ef4444'}" rx="8"/>
                  <polygon points="40,36 135,44 135,126 40,134" fill="rgba(56,189,248,0.22)" stroke="#38bdf8"/>
                  <text x="87" y="78" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">1,000,000</text>
                  <text x="87" y="95" text-anchor="middle" fill="#94a3b8" font-size="9.5">Catalog</text>
                  <polygon points="145,44 250,56 250,114 145,126" fill="rgba(129,140,248,0.25)" stroke="#818cf8"/>
                  <text x="197" y="78" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">K = ${s.retK}</text>
                  <text x="197" y="95" text-anchor="middle" fill="#cbd5e1" font-size="9.5">Retrieval (${tRet.toFixed(0)}ms)</text>
                  <polygon points="260,56 360,68 360,102 260,114" fill="rgba(251,191,36,0.22)" stroke="#fbbf24"/>
                  <text x="310" y="78" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="700">M = ${s.rankM}</text>
                  <text x="310" y="95" text-anchor="middle" fill="#cbd5e1" font-size="9.5">Rank (${tRank.toFixed(0)}ms)</text>
                  <rect x="370" y="66" width="84" height="38" rx="6" fill="#052e1c" stroke="#4ade80"/>
                  <text x="412" y="83" text-anchor="middle" fill="#4ade80" font-size="11" font-weight="700">Top 10</text>
                  <text x="412" y="97" text-anchor="middle" fill="#cbd5e1" font-size="9">Rerank (${tRerank.toFixed(0)}ms)</text>
                  <text x="245" y="150" text-anchor="middle" fill="${ok ? '#4ade80' : '#ef4444'}" font-size="11" font-weight="700">
                    Total Latency: ${totalMs.toFixed(0)} ms / 150 ms SLA ${ok ? '✓' : '⚠ Exceeded'}
                  </text>
                </svg>`,
                kpis: [
                  { lbl: L('Tổng Độ trễ SLA', 'Total SLA Latency'), val: `${totalMs.toFixed(0)} ms`, color: ok ? '#4ade80' : '#ef4444' },
                  { lbl: 'Funnel Recall', val: `${recall.toFixed(1)}%`, color: '#38bdf8' },
                  { lbl: L('Tỉ lệ lọc', 'Pruning Ratio'), val: '100,000 : 1', color: '#a78bfa' }
                ]
              };
            }
          });
        }
      },

      {
        title: L('2. Truy xuất Hai Tháp (Two-Tower) và HNSW', '2. Two-Tower Retrieval and HNSW'),
        sub: L('Mã hóa Người dùng và Mục thành vector chung không gian để tìm kiếm ANN cực nhanh', 'Embed User and Item towers into one dot-product space for millisecond ANN search'),
        caption: L('Tăng số chiều embedding hoặc số sở thích đa tháp (Multi-Interest) để nâng Recall@500 và xử lý Cold-Start.', 'Adjust embedding dim and multi-interest user vectors to lift Recall@500 and cold-start coverage.'),
        prose: L(
          'Kiến trúc Two-Tower tách riêng tháp User (chạy online khi user mở app) và tháp Item (tính sẵn offline rồi đánh chỉ mục HNSW). Dùng nhiều vector sở thích cho mỗi user giúp tránh việc "trung bình hóa" làm mờ các gu khác nhau.',
          'Two-Tower decouples the User tower (computed online) from the Item tower (precomputed offline into HNSW). Multi-interest user embeddings capture distinct tastes instead of averaging them into a bland centroid.'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { dim: 128, interests: 3, ef: 64 },
            sliders: [
              { key: 'dim', label: 'Embedding Dim', min: 32, max: 256, step: 32, fmt: v => `${v}d` },
              { key: 'interests', label: L('Số vector sở thích / User', 'User Interest Vectors'), min: 1, max: 5, step: 1, fmt: v => `${v}` },
              { key: 'ef', label: 'HNSW efSearch', min: 16, max: 128, step: 16, fmt: v => `${v}` }
            ],
            render(s) {
              const recall = clamp(74 + Math.log2(s.dim / 32) * 4.5 + (s.interests - 1) * 3.4 + Math.log2(s.ef / 16) * 2.4, 72, 98.4);
              const latMs = 6 + (s.dim / 64) * 3.2 * s.interests + s.ef * 0.08;
              const indexGb = (1e6 * s.dim * 2) / 1e9;
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 165">
                  <rect x="20" y="12" width="450" height="140" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <rect x="42" y="34" width="118" height="96" rx="8" fill="#1e1b4b" stroke="#818cf8"/>
                  <text x="101" y="66" text-anchor="middle" fill="#c4b5fd" font-size="11" font-weight="700">User Tower</text>
                  <text x="101" y="86" text-anchor="middle" fill="#f8fafc" font-size="10">${s.interests}× vec (${s.dim}d)</text>
                  <text x="101" y="106" text-anchor="middle" fill="#94a3b8" font-size="9">Online</text>
                  <circle cx="245" cy="82" r="24" fill="#0f172a" stroke="#4ade80" stroke-width="2"/>
                  <text x="245" y="86" text-anchor="middle" fill="#4ade80" font-size="12" font-weight="700">u · v</text>
                  <line x1="160" y1="82" x2="221" y2="82" stroke="#818cf8" stroke-width="2"/>
                  <line x1="269" y1="82" x2="330" y2="82" stroke="#38bdf8" stroke-width="2"/>
                  <rect x="330" y="34" width="118" height="96" rx="8" fill="#082f49" stroke="#38bdf8"/>
                  <text x="389" y="66" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">Item Tower</text>
                  <text x="389" y="86" text-anchor="middle" fill="#f8fafc" font-size="10">1M × ${s.dim}d HNSW</text>
                  <text x="389" y="106" text-anchor="middle" fill="#94a3b8" font-size="9">Offline (${indexGb.toFixed(2)} GB)</text>
                </svg>`,
                kpis: [
                  { lbl: 'Recall@500', val: `${recall.toFixed(1)}%`, color: '#4ade80' },
                  { lbl: L('Độ trễ Retrieval', 'Retrieval P99'), val: `${latMs.toFixed(1)} ms`, color: latMs > 45 ? '#fbbf24' : '#38bdf8' },
                  { lbl: 'Index RAM (FP16)', val: `${indexGb.toFixed(2)} GB`, color: '#a78bfa' }
                ]
              };
            }
          });
        }
      },

      {
        title: L('3. Mô hình Xếp hạng (GBDT vs DeepFM) và Feature Store', '3. Ranking Model (GBDT vs DeepFM)'),
        sub: L('Dự đoán xác suất Click (pCTR) và Thời gian xem trên K ứng viên', 'Predict multi-task pCTR and watch-time on K candidates with strict latency limits'),
        caption: L('So sánh Logistic, GBDT (LightGBM) và DeepFM/DCN khi thay đổi số lượng đặc trưng từ Feature Store.', 'Compare Logistic, GBDT, and DeepFM/DCN as Feature Store feature count grows.'),
        prose: L(
          'Tầng Ranking kết hợp đặc trưng thời gian thực (lịch sử click 5 phút qua) với đặc trưng chéo (User × Item). GBDT rất mạnh trên bảng số liệu và dễ tối ưu CPU; DeepFM/DCN vượt trội với đặc trưng ID thưa cực lớn nhưng cần GPU.',
          'The ranker fuses real-time session features with cross features. GBDT excels on dense tabular signals on CPU; DeepFM/DCN handles massive sparse IDs and multi-task heads (CTR + watch time) on GPU.'
        ),
        render(el) {
          const MDLS = [
            { name: 'Logistic Regression', baseAuc: 0.742, latFactor: 0.12, hw: 'CPU' },
            { name: 'GBDT (LightGBM)', baseAuc: 0.788, latFactor: 0.36, hw: 'CPU' },
            { name: 'DeepFM / DCN-v2', baseAuc: 0.806, latFactor: 0.58, hw: 'GPU' }
          ];
          kit().mountInteractive(el, {
            initial: { modelIdx: 1, feats: 80 },
            pills: [{ key: 'modelIdx', items: MDLS.map((x, i) => ({ value: i, label: x.name })) }],
            sliders: [{ key: 'feats', label: L('Số đặc trưng từ Feature Store', 'Feature Store Signals'), min: 15, max: 200, step: 5, fmt: v => `${v} features` }],
            render(s) {
              const m = MDLS[s.modelIdx];
              const auc = clamp(m.baseAuc + Math.log10(s.feats / 20) * 0.028, 0.72, 0.845);
              const latMs = 8 + s.feats * m.latFactor;
              const ctrLift = ((auc - 0.742) / 0.01) * 1.4;
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 165">
                  <rect x="20" y="12" width="450" height="140" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <text x="38" y="38" fill="#94a3b8" font-size="11">${L('Đánh đổi AUC vs Độ trễ Ranking (K=500 ứng viên)', 'AUC vs Ranking Latency Tradeoff (K=500)')}</text>
                  <text x="38" y="74" fill="#4ade80" font-size="11">ROC-AUC</text>
                  <rect x="135" y="61" width="265" height="18" rx="4" fill="#1e293b"/>
                  <rect x="135" y="61" width="${clamp(((auc - 0.70) / 0.16) * 265, 10, 265).toFixed(1)}" height="18" rx="4" fill="#4ade80"/>
                  <text x="454" y="74" text-anchor="end" fill="#f8fafc" font-size="11" font-family="JetBrains Mono">${auc.toFixed(3)}</text>
                  <text x="38" y="112" fill="#fbbf24" font-size="11">Latency</text>
                  <rect x="135" y="99" width="265" height="18" rx="4" fill="#1e293b"/>
                  <rect x="135" y="99" width="${clamp((latMs / 130) * 265, 10, 265).toFixed(1)}" height="18" rx="4" fill="${latMs > 80 ? '#ef4444' : '#fbbf24'}"/>
                  <text x="454" y="112" text-anchor="end" fill="#f8fafc" font-size="11" font-family="JetBrains Mono">${latMs.toFixed(0)} ms</text>
                </svg>`,
                kpis: [
                  { lbl: 'Offline AUC', val: auc.toFixed(3), color: '#4ade80' },
                  { lbl: L('Ước tính tăng CTR', 'Est. CTR Lift'), val: `+${ctrLift.toFixed(1)}%`, color: '#38bdf8' },
                  { lbl: L('Phần cứng đề xuất', 'Target Hardware'), val: m.hw, color: '#a78bfa' }
                ]
              };
            }
          });
        }
      },

      {
        title: L('4. Tái xếp hạng: Đa dạng hóa (MMR), Độ mới và Công bằng', '4. Re-Ranking: Diversity, Freshness and Fairness'),
        sub: L('Tránh hiển thị 10 bài cùng một chủ đề bằng thuật toán Maximal Marginal Relevance', 'Prevent monotonous feeds using MMR diversity, freshness decay, and creator fairness'),
        caption: L('Kéo hệ số đa dạng hóa λ để quan sát danh sách Top-6 bài viết thay đổi từ "thuần 1 chủ đề" sang đa dạng cân bằng.', 'Drag the diversity slider λ to watch the Top-6 feed transform from single-topic repetition to balanced variety.'),
        prose: L(
          'Nếu chỉ sắp xếp theo điểm pCTR thuần túy, bảng tin sẽ tràn ngập 1 chủ đề duy nhất khiến người dùng nhanh chán. Tầng Re-ranking áp dụng MMR để cân bằng giữa độ liên quan và độ mới lạ.',
          'Pure pCTR sorting floods the feed with one topic, hurting long-term retention. Re-ranking applies Maximal Marginal Relevance (MMR) to trade a tiny slice of immediate CTR for healthy topic diversity.'
        ),
        render(el) {
          const TOPICS = [
            { name: 'AI', color: '#38bdf8' },
            { name: 'Gaming', color: '#a855f7' },
            { name: 'Music', color: '#f472b6' },
            { name: 'Sports', color: '#4ade80' },
            { name: 'Tech', color: '#fbbf24' }
          ];
          kit().mountInteractive(el, {
            initial: { divW: 0.45, freshW: 0.30 },
            sliders: [
              { key: 'divW', label: L('Trọng số Đa dạng hóa (MMR λ)', 'Diversity Weight (MMR λ)'), min: 0, max: 1, step: 0.05, fmt: v => `λ = ${v.toFixed(2)}` },
              { key: 'freshW', label: L('Ưu tiên Tin mới (Freshness)', 'Freshness Boost'), min: 0, max: 1, step: 0.05, fmt: v => `${(v * 100).toFixed(0)}%` }
            ],
            render(s) {
              const feed = [];
              for (let i = 0; i < 6; i++) {
                const tIdx = s.divW < 0.15 ? 0 : (s.divW < 0.35 ? (i % 2) : (s.divW < 0.65 ? (i % 4) : (i % 5)));
                feed.push({ topic: TOPICS[tIdx], rel: clamp(0.95 - i * 0.04 - s.divW * 0.08, 0.55, 0.96), ageHr: Math.max(1, Math.round(24 * (1 - s.freshW * 0.8) + i * 2)) });
              }
              const uniqTopics = new Set(feed.map(f => f.topic.name)).size;
              const retention = clamp(62 + uniqTopics * 5.8 + s.freshW * 9 - (s.divW > 0.85 ? 8 : 0), 60, 96);
              const immCtr = clamp(8.6 - s.divW * 1.1 + s.freshW * 0.5, 6.2, 9.2);
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 175">
                  <rect x="20" y="12" width="450" height="150" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <text x="38" y="34" fill="#94a3b8" font-size="11">${L('Xem trước Bảng tin Top-6 sau Re-ranking', 'Live Top-6 Feed Preview after MMR Re-Ranking')}</text>
                  ${feed.map((f, i) => {
                    const col = i % 2, row = Math.floor(i / 2), x = 38 + col * 212, y = 44 + row * 37;
                    return `<rect x="${x}" y="${y}" width="202" height="30" rx="5" fill="#0f172a" stroke="${f.topic.color}" stroke-width="1.4"/>
                      <rect x="${x}" y="${y}" width="6" height="30" rx="2" fill="${f.topic.color}"/>
                      <text x="${x + 14}" y="${y + 19}" fill="#f8fafc" font-size="10.5" font-weight="600">#${i + 1} ${f.topic.name}</text>
                      <text x="${x + 194}" y="${y + 19}" text-anchor="end" fill="#94a3b8" font-size="9.5" font-family="JetBrains Mono">p=${f.rel.toFixed(2)} · ${f.ageHr}h</text>`;
                  }).join('')}
                </svg>`,
                kpis: [
                  { lbl: L('Số chủ đề / 6 bài', 'Unique Topics / 6'), val: `${uniqTopics} / 5`, color: '#38bdf8' },
                  { lbl: L('CTR Tức thời', 'Immediate CTR'), val: `${immCtr.toFixed(2)}%`, color: '#fbbf24' },
                  { lbl: L('Giữ chân 7 ngày', '7-Day Retention'), val: `${retention.toFixed(1)}%`, color: '#4ade80' }
                ]
              };
            }
          });
        }
      },

      {
        title: L('5. Vòng lặp Phản hồi và Khám phá (ε-Greedy)', '5. Feedback Loops and Exploration'),
        sub: L('Chống hiện tượng "bong bóng lọc" và thiên lệch vị trí (Position Bias) sau 30 ngày', 'Prevent filter-bubble collapse and position bias over a 30-day feedback loop'),
        caption: L('Giảm tỉ lệ khám phá ε về 0% để thấy hệ thống tự khóa chặt vào 1 nhóm nội dung cũ; nâng ε lên 5–12% giúp khám phá mục mới.', 'Drop exploration ε to 0% to watch filter-bubble collapse; set ε = 5–12% for healthy long-term discovery.'),
        prose: L(
          'Mô hình chỉ học từ những gì nó từng hiển thị. Nếu không dành một phần ngân sách khám phá (ε-greedy hoặc Thompson Sampling), các nội dung mới sẽ không bao giờ có dữ liệu click để vươn lên.',
          'Recommenders train on their own past impressions. Without exploration traffic (ε-greedy / Thompson Sampling), fresh items starve for clicks and the feed collapses into a narrow filter bubble.'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { eps: 8, debias: true },
            pills: [{ key: 'debias', toggle: true, items: [{ value: true, labelOn: '✓ Position Bias Debiasing ON', labelOff: 'Position Debiasing OFF' }] }],
            sliders: [{ key: 'eps', label: L('Ngân sách Khám phá (ε %)', 'Exploration Traffic (ε %)'), min: 0, max: 30, step: 1, fmt: v => `ε = ${v}%` }],
            render(s) {
              let pDisc = '', pSat = '';
              for (let day = 0; day <= 30; day += 2) {
                const x = 48 + (day / 30) * 392;
                const discovery = clamp(30 + s.eps * 4.2 + (s.debias ? 10 : 0) - (s.eps < 3 ? day * 1.4 : day * 0.1), 8, 95);
                const sat = clamp(72 + (s.eps > 0 && s.eps <= 15 ? day * 0.55 : -day * 0.45) + (s.debias ? 6 : -4) - Math.max(0, s.eps - 18) * 1.1, 35, 96);
                pDisc += (pDisc ? ' L' : 'M') + `${x.toFixed(1)},${(156 - discovery * 1.2).toFixed(1)}`;
                pSat += (pSat ? ' L' : 'M') + `${x.toFixed(1)},${(156 - sat * 1.2).toFixed(1)}`;
              }
              const day30Sat = clamp(72 + (s.eps > 0 && s.eps <= 15 ? 16.5 : -13.5) + (s.debias ? 6 : -4) - Math.max(0, s.eps - 18) * 1.1, 35, 96);
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 175">
                  <rect x="20" y="12" width="450" height="150" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <line x1="48" y1="156" x2="442" y2="156" stroke="#334155"/>
                  <path d="${pSat}" fill="none" stroke="#4ade80" stroke-width="2.6"/>
                  <path d="${pDisc}" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5 3"/>
                  <circle cx="66" cy="28" r="4" fill="#4ade80"/><text x="76" y="32" fill="#4ade80" font-size="10">${L('Hài lòng dài hạn (30 ngày)', '30-Day User Satisfaction')}</text>
                  <circle cx="268" cy="28" r="4" fill="#38bdf8"/><text x="278" y="32" fill="#38bdf8" font-size="10">${L('Tỉ lệ khám phá nội dung mới', 'Fresh Content Discovery')}</text>
                </svg>`,
                kpis: [
                  { lbl: L('Hài lòng ngày 30', 'Day-30 Satisfaction'), val: `${day30Sat.toFixed(1)}%`, color: day30Sat >= 80 ? '#4ade80' : '#fbbf24' },
                  { lbl: L('Rủi ro Bong bóng lọc', 'Filter Bubble Risk'), val: s.eps < 3 ? L('Cao', 'High') : (s.eps < 8 ? L('Trung bình', 'Medium') : L('Thấp', 'Low')), color: s.eps < 3 ? '#ef4444' : '#4ade80' },
                  { lbl: 'Position Debiasing', val: s.debias ? 'IPS / Propensity' : 'None', color: '#a78bfa' }
                ]
              };
            }
          });
        }
      },

      {
        title: L('6. Tính Cỡ mẫu và Thời lượng Thử nghiệm A/B', '6. A/B Test Power and Experiment Length'),
        sub: L('Tính số ngày cần chạy A/B test để phát hiện mức tăng CTR nhỏ với ý nghĩa thống kê 95%', 'Compute exact sample size and runtime needed to detect a small CTR lift at 95% confidence'),
        caption: L('Giảm MDE (mức tăng tối thiểu cần phát hiện) xuống một nửa làm cỡ mẫu và số ngày chạy tăng gấp 4 lần!', 'Halving the Minimum Detectable Effect (MDE) quadruples required sample size and runtime!'),
        prose: L(
          'Một mô hình mới cải thiện +0.5% CTR trên hàng triệu người dùng mang lại giá trị khổng lồ, nhưng dừng A/B test quá sớm (peeking) sẽ tạo ra kết quả dương tính giả. Công thức lực kiểm định (Statistical Power) quyết định đúng số ngày cần chạy.',
          'A +1% relative CTR lift is huge at scale, yet stopping an A/B test early causes false positives. Power analysis computes the exact sample size n ∝ 1/Δ² and days required before shipping.'
        ),
        render(el) {
          kit().mountInteractive(el, {
            initial: { dauK: 200, baseCtr: 4.0, mdeRel: 2.0 },
            sliders: [
              { key: 'dauK', label: L('Người dùng hoạt động/ngày (DAU)', 'Daily Active Users (DAU)'), min: 20, max: 1000, step: 20, fmt: v => `${v}K / day` },
              { key: 'baseCtr', label: L('CTR nền (Baseline %)', 'Baseline CTR (%)'), min: 1, max: 12, step: 0.5, fmt: v => `${v.toFixed(1)}%` },
              { key: 'mdeRel', label: L('Mức tăng tối thiểu MDE (% tương đối)', 'Min Detectable Lift MDE (%)'), min: 0.5, max: 8, step: 0.5, fmt: v => `+${v.toFixed(1)}%` }
            ],
            render(s) {
              const p = s.baseCtr / 100, delta = p * (s.mdeRel / 100);
              const nPerArm = Math.ceil((2 * Math.pow(1.96 + 0.84, 2) * p * (1 - p)) / (delta * delta));
              const totalN = nPerArm * 2, days = totalN / (s.dauK * 1000);
              const barW = clamp((days / 30) * 350, 12, 350);
              return {
                svg: `<svg class="lm-svg" viewBox="0 0 490 165">
                  <rect x="20" y="12" width="450" height="140" fill="#0b1222" stroke="#1e293b" rx="8"/>
                  <text x="38" y="38" fill="#94a3b8" font-size="11">${L('Thời lượng A/B Test cần thiết (α = 0.05, Power = 80%)', 'Required A/B Test Runtime (α = 0.05, Power = 80%)')}</text>
                  <rect x="38" y="56" width="350" height="28" rx="5" fill="#1e293b"/>
                  <rect x="38" y="56" width="${barW.toFixed(1)}" height="28" rx="5" fill="${days > 21 ? '#fbbf24' : '#4ade80'}"/>
                  <text x="454" y="75" text-anchor="end" fill="#f8fafc" font-size="12" font-family="JetBrains Mono">${days.toFixed(1)} d</text>
                  <text x="38" y="114" fill="#cbd5e1" font-size="10.5">${L('Cỡ mẫu mỗi nhánh (Control / Treatment)', 'Sample per Arm')}: <tspan fill="#38bdf8" font-family="JetBrains Mono">${nPerArm.toLocaleString()}</tspan></text>
                  <text x="38" y="136" fill="#94a3b8" font-size="10">${L('Lưu ý: Luôn chạy ít nhất 7 ngày (trọn chu kỳ tuần) để tránh nhiễu ngày cuối tuần.', 'Tip: Run at least 7 full days to average out weekday vs weekend behavior.')}</text>
                </svg>`,
                formula: kit().tex('n \\approx \\frac{2(z_{1-\\alpha/2} + z_{1-\\beta})^2 \\, p(1-p)}{\\Delta^2}', false),
                kpis: [
                  { lbl: L('Tổng cỡ mẫu cần', 'Total Sample Needed'), val: fmtNum(totalN), color: '#38bdf8' },
                  { lbl: L('Số ngày chạy tối thiểu', 'Recommended Runtime'), val: `${Math.max(7, Math.ceil(days))} ${L('ngày', 'days')}`, color: days > 21 ? '#fbbf24' : '#4ade80' },
                  { lbl: 'Absolute Δ', val: `+${(delta * 100).toFixed(3)} pp`, color: '#a78bfa' }
                ]
              };
            }
          });
        }
      }
    ];
  }

  function getSteps(exp, isEn) {
    if (!exp) return [];
    if (exp.slug === 'serve-an-llm' || exp.variant === 'serve-llm') return buildServeLlmSteps(isEn);
    if (exp.slug === 'build-a-rag-system' || exp.variant === 'build-rag') return buildRagSystemSteps(isEn);
    if (exp.slug === 'design-a-recommendation-feed' || exp.variant === 'rec-feed') return buildRecFeedSteps(isEn);
    return [];
  }

  window.LensaCaseStudies = { getSteps };
})();
