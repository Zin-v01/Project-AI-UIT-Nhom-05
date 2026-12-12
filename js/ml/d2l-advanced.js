/* =========================================================================
 * CÁC CHƯƠNG NÂNG CAO (CHƯƠNG 11–17) và TÀI LIỆU THAM KHẢO (CHƯƠNG 31)
 * SONG NGỮ VI / EN · 100% NỘI BỘ (KHÔNG NHÚNG AISIMULAB / ML HIVE)
 * ========================================================================= */
(function () {
  window.ML = window.ML || { parts: [], lessons: [] };

  const ADV_LESSONS = [
    /* ==================== CHƯƠNG 11: TRANSFORMERS ==================== */
    {
      chapter: 11.01, id: 'bai-14-1', part: 'part-11', num: '11.1',
      title: 'Kiến trúc Transformer và LLM: BPE, RoPE và KV-Cache',
      titleEn: 'The Transformer Block, GPT Decoders, RoPE and KV-Cache',
      syllabusTag: 'D2L Ch. 11 · Transformers', core: true,
      sections: [
        {
          num: '11.1.1', title: 'Mã hóa Subword BPE, Mã hóa vị trí xoay RoPE và Bộ nhớ KV-Cache',
          titleEn: 'Byte-Pair Encoding (BPE), Rotary Positional Embeddings and KV-Cache',
          blocks: [
            {
              type: 'p',
              text: 'Các mô hình ngôn ngữ lớn hiện đại (Gemini, GPT, Llama) sử dụng kiến trúc **Decoder-only Transformer** với ba cải tiến trọng yếu: **BPE Tokenization** (tách từ thành đơn vị con tối ưu vốn từ vựng), **RoPE (Rotary Positional Embedding)** xoay cặp tọa độ Query/Key theo góc vị trí để tổng quát hóa độ dài ngữ cảnh, và **KV-Cache** lưu lại Key/Value các token trước để giảm độ phức tạp mỗi bước sinh từ $O(L^2)$ xuống $O(L)$ (Phương trình (11.1.1)).',
              textEn: 'Modern Large Language Models (Gemini, GPT, Llama) adopt **Decoder-only Transformers** enhanced with **BPE tokenization**, **Rotary Positional Embeddings (RoPE)** for relative position encoding, and **KV-Cache** to avoid redundant recomputation during autoregressive decoding (Equation 11.1.1).'
            },
            { type: 'math', eqId: 'eq-11-1-1', eqNum: '11.1.1', tex: '\\mathrm{KV\\_Bytes} = 2 \\times n_{\\text{layers}} \\times n_{\\text{kv\\_heads}} \\times d_{\\text{head}} \\times L_{\\text{ctx}} \\times B \\times b_{\\text{dtype}}.' },
            { type: 'svg', id: 'transformer-block', figId: 'fig-11-1-1', caption: 'Hình 11.1.1: Khối Transformer chuẩn với Multi-Head Self-Attention, kết nối phần dư (Residual) và FFN.', captionEn: 'Figure 11.1.1: Standard Transformer block with Multi-Head Self-Attention, residual connections, and position-wise FFN.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `n_layers, n_kv_heads, d_head, L_ctx, B, bytes_fp16 = 32, 8, 128, 4096, 1, 2
kv_mb = (2 * n_layers * n_kv_heads * d_head * L_ctx * B * bytes_fp16) / (1024 * 1024)
print("KV-Cache VRAM (MB) for 4k context (GQA-8):", kv_mb)`,
              output: `KV-Cache VRAM (MB) for 4k context (GQA-8): 512.0`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 11.05, id: 'bai-16-4', part: 'part-11', num: '11.5',
      title: 'Vision Transformer (ViT), CLIP và Mô hình Đa phương thức',
      titleEn: 'Vision Transformer (ViT), CLIP and Multimodal Models',
      syllabusTag: 'D2L 11.5 · ViT and CLIP', core: true,
      sections: [
        {
          num: '11.5.1', title: 'Chia ảnh thành Patch Tokens (ViT) và Học tương phản Ảnh–Văn bản (CLIP)',
          titleEn: 'Patch Embedding (ViT) and Contrastive Language–Image Pretraining (CLIP)',
          blocks: [
            {
              type: 'p',
              text: '**Vision Transformer (ViT)** chia ảnh $H \\times W$ thành $N = (H/P)(W/P)$ miếng ảnh (patches) kích thước $P \\times P$, trải phẳng thành chuỗi vector và đưa trực tiếp vào Transformer Encoder (xem [Mục 10.2](#/lesson/bai-19b)). Trong khi đó, **CLIP** huấn luyện đồng thời bộ mã hóa ảnh và văn bản bằng hàm mất mát tương phản InfoNCE ở Phương trình (11.5.1) để căn chỉnh ảnh và mô tả vào chung không gian nhúng.',
              textEn: '**Vision Transformer (ViT)** splits an $H\\times W$ image into $N=(H/P)(W/P)$ patches of size $P\\times P$ and feeds them as token embeddings into a standard Transformer Encoder. **CLIP** jointly trains image and text encoders with contrastive InfoNCE loss (Equation 11.5.1) into a shared multimodal embedding space.'
            },
            { type: 'math', eqId: 'eq-11-5-1', eqNum: '11.5.1', tex: '\\mathcal{L}_{\\text{InfoNCE}} = -\\frac{1}{B}\\sum_{i=1}^{B} \\log \\frac{\\exp(\\mathrm{sim}(\\mathbf{v}_i, \\mathbf{t}_i) / \\tau)}{\\sum_{j=1}^{B} \\exp(\\mathrm{sim}(\\mathbf{v}_i, \\mathbf{t}_j) / \\tau)}.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `H, W, P = 224, 224, 16
num_patches = (H // P) * (W // P)
patch_dim = 3 * P * P
print("ViT-B/16 patches N =", num_patches, "| raw patch dim =", patch_dim)`,
              output: `ViT-B/16 patches N = 196 | raw patch dim = 768`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 11.06, id: 'bai-14-2', part: 'part-11', num: '11.6',
      title: 'Định luật mở rộng (Scaling Laws), MoE và Tinh chỉnh LoRA',
      titleEn: 'Scaling Laws, Mixture of Experts (MoE) and LoRA Fine-Tuning',
      syllabusTag: 'D2L 11.6–11.7 · Scaling and MoE', core: true,
      sections: [
        {
          num: '11.6.1', title: 'Định luật Chinchilla, Tinh chỉnh hạng thấp LoRA và Căn chỉnh DPO',
          titleEn: 'Chinchilla Scaling Laws, LoRA Adaptation and Alignment',
          blocks: [
            {
              type: 'p',
              text: '**Định luật mở rộng Chinchilla** chỉ ra rằng khi ngân sách tính toán tăng lên, số lượng tham số $N$ và số lượng token huấn luyện $D$ cần tăng cân đối ($D \\approx 20N$). Để thích nghi nhanh mô hình nền tảng mà không huấn luyện lại toàn bộ, **LoRA (Low-Rank Adaptation)** đóng băng trọng số gốc $\\mathbf{W}_0 \\in \\mathbb{R}^{d \\times k}$ và chỉ học tích hai ma trận hạng thấp $\\mathbf{B}\\mathbf{A}$ (Phương trình (11.6.1)) với $r \\ll \\min(d, k)$, giảm tới hơn 99% số tham số cần cập nhật.',
              textEn: '**Chinchilla Scaling Laws** show that compute-optimal pretraining scales parameter count $N$ and training tokens $D$ in tandem ($D \\approx 20N$). For parameter-efficient adaptation, **LoRA** freezes pretrained weights $\\mathbf{W}_0$ and trains a low-rank update $\\mathbf{B}\\mathbf{A}$ (Equation 11.6.1) with $r \\ll \\min(d, k)$, slashing trainable parameters by over 99%.'
            },
            { type: 'math', eqId: 'eq-11-6-1', eqNum: '11.6.1', tex: '\\mathbf{h} = \\mathbf{W}_0 \\mathbf{x} + \\frac{\\alpha}{r}\\,\\mathbf{B}\\mathbf{A}\\mathbf{x}, \\qquad \\mathbf{A} \\in \\mathbb{R}^{r \\times k},\\; \\mathbf{B} \\in \\mathbb{R}^{d \\times r}.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `d, k, r = 4096, 4096, 16
full_params = d * k
lora_params = r * (d + k)
print("Full params:", full_params, "| LoRA params:", lora_params, "| Ratio (%):", (lora_params / full_params) * 100)`,
              output: `Full params: 16777216 | LoRA params: 131072 | Ratio (%): 0.78125`
            }
          ],
          subsections: []
        }
      ]
    },

    /* ==================== CHƯƠNG 12: STATE SPACE MODELS ==================== */
    {
      chapter: 12.04, id: 'bai-11-1', part: 'part-12', num: '12.4',
      title: 'Mô hình Không gian Trạng thái (SSM và Mamba)',
      titleEn: 'State Space Models (SSM) and Selective Scan (Mamba)',
      syllabusTag: 'D2L Ch. 12 · SSM', core: false,
      sections: [
        {
          num: '12.4.1', title: 'Hệ phương trình không gian trạng thái và Cơ chế chọn lọc Mamba',
          titleEn: 'Linear State Space Equations and Selective Scan (Mamba)',
          blocks: [
            {
              type: 'p',
              text: 'Khác với Self-Attention có độ phức tạp bậc hai $O(L^2)$ theo độ dài chuỗi $L$, **Mô hình Không gian Trạng thái (SSM)** ánh xạ chuỗi đầu vào $x(t)$ sang đầu ra $y(t)$ qua trạng thái ẩn $h(t)$ theo Phương trình (12.4.1), giúp đạt độ phức tạp tuyến tính $O(L)$ khi suy luận đồng thời vẫn huấn luyện song song được qua phép tích chập hoặc Parallel Scan.',
              textEn: 'Unlike Self-Attention with quadratic $O(L^2)$ sequence complexity, **State Space Models (SSMs)** map input sequences $x(t)$ to outputs $y(t)$ via a latent state $h(t)$ (Equation 12.4.1), achieving linear $O(L)$ inference while preserving parallel training via parallel scan.'
            },
            { type: 'math', eqId: 'eq-12-4-1', eqNum: '12.4.1', tex: '\\mathbf{h}_t = \\bar{\\mathbf{A}}\\mathbf{h}_{t-1} + \\bar{\\mathbf{B}}x_t, \\qquad y_t = \\mathbf{C}\\mathbf{h}_t.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `A_bar, B_bar, C = 0.85, 0.40, 1.20
h = 0.0
for t, x_t in enumerate([1.0, 0.5, -0.2, 0.8]):
    h = A_bar * h + B_bar * x_t
    y_t = C * h
    print("t =", t, "| h_t =", h, "| y_t =", y_t)`,
              output: `t = 0 | h_t = 0.4 | y_t = 0.48`
            }
          ],
          subsections: []
        }
      ]
    },

    /* ==================== CHƯƠNG 13: COMPUTATIONAL PERFORMANCE ==================== */
    {
      chapter: 13.05, id: 'bai-11-2', part: 'part-13', num: '13.5',
      title: 'Hiệu năng tính toán, Đa GPU và Huấn luyện phân tán',
      titleEn: 'Computational Performance, Multi-GPU and Distributed Training',
      syllabusTag: 'D2L Ch. 13 · Performance', core: false,
      sections: [
        {
          num: '13.5.1', title: 'Data Parallelism (DDP), Sharding (FSDP/ZeRO) và Biên dịch đồ thị',
          titleEn: 'Data Parallelism (DDP), Sharding (FSDP) and Compilation',
          blocks: [
            {
              type: 'p',
              text: 'Để huấn luyện mô hình hàng tỷ tham số trên cụm nhiều GPU, ta kết hợp 3 chiến lược song song hóa: **Data Parallelism (DDP)** (mỗi GPU giữ bản sao mô hình và xử lý một mini-batch riêng rồi đồng bộ gradient qua `All-Reduce`), **Tensor / Pipeline Parallelism** (chia nhỏ các tầng trên nhiều GPU), và **FSDP / ZeRO** (phân mảnh trạng thái tối ưu hóa, gradient và tham số).',
              textEn: 'Scaling deep learning across GPU clusters relies on **Distributed Data Parallel (DDP)** (synchronizing gradients via `All-Reduce`), **Tensor and Pipeline Parallelism** (sharding layers across GPUs), and **FSDP / ZeRO** for sharding optimizer states, gradients, and parameters.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
import torch.nn as nn
from torch.nn.parallel import DistributedDataParallel as DDP

# Mã tham khảo chuẩn khởi tạo DDP trên nhiều GPU
# model = DDP(MyModel().cuda(), device_ids=[local_rank])`
            }
          ],
          subsections: []
        }
      ]
    },

    /* ==================== CHƯƠNG 15: DEEP REINFORCEMENT LEARNING ==================== */
    {
      chapter: 15.02, id: 'bai-12-2', part: 'part-15', num: '15.2',
      title: 'Học tăng cường sâu: DQN, Actor-Critic và PPO',
      titleEn: 'Deep Reinforcement Learning: DQN, Actor-Critic and PPO',
      syllabusTag: 'D2L Ch. 15 · Deep RL', core: false,
      sections: [
        {
          num: '15.2.1', title: 'Deep Q-Network (DQN) và Proximal Policy Optimization (PPO)',
          titleEn: 'Deep Q-Networks and Proximal Policy Optimization (PPO)',
          blocks: [
            {
              type: 'p',
              text: 'Khi không gian trạng thái quá lớn (như ảnh màn hình trò chơi hoặc văn bản trong RLHF), bảng Q truyền thống không thể lưu trữ hết. **DQN** dùng mạng nơ-ron xấp xỉ $Q_\\theta(s, a)$ kèm Experience Replay và Target Network. Các thuật toán **Policy Gradient** hiện đại như **PPO** cực đại hóa mục tiêu cắt ngưỡng ở Phương trình (15.2.1) để đảm bảo mỗi bước cập nhật chính sách không thay đổi quá đột ngột:',
              textEn: 'When state spaces are vast, **DQN** approximates $Q_\\theta(s, a)$ with neural networks, Experience Replay, and target networks. Modern policy-gradient methods such as **PPO** maximize the clipped surrogate objective (Equation 15.2.1) for stable policy updates:'
            },
            { type: 'math', eqId: 'eq-15-2-1', eqNum: '15.2.1', tex: 'L^{\\mathrm{CLIP}}(\\theta) = \\mathbb{E}_t\\!\\left[ \\min\\!\\big(r_t(\\theta)\\hat{A}_t,\\; \\mathrm{clip}(r_t(\\theta), 1 - \\epsilon, 1 + \\epsilon)\\hat{A}_t\\big) \\right].' },
            {
              type: 'code', framework: 'PyTorch',
              code: `ratio, adv, eps = 1.35, 0.8, 0.2
clipped = min(max(ratio, 1 - eps), 1 + eps)
ppo_obj = min(ratio * adv, clipped * adv)
print("Ratio:", ratio, "| Clipped:", clipped, "| PPO objective:", ppo_obj)`,
              output: `Ratio: 1.35 | Clipped: 1.2 | PPO objective: 0.96`
            }
          ],
          subsections: []
        }
      ]
    },

    /* ==================== CHƯƠNG 31: TÀI LIỆU THAM KHẢO (100% NỘI BỘ) ==================== */
    {
      chapter: 31.01, id: 'bai-20-1', part: 'part-31', num: '31.1',
      title: 'Danh mục Tài liệu tham khảo và Trích dẫn',
      titleEn: 'Bibliography and References',
      syllabusTag: 'References', core: false,
      sections: [
        {
          num: '31.1.1', title: 'Các công trình nghiên cứu và Giáo trình nền tảng',
          titleEn: 'Foundational Papers and Textbooks',
          blocks: [
            {
              type: 'p',
              text: 'Tổng hợp các bài báo khoa học kinh điển và giáo trình nền tảng được trích dẫn xuyên suốt hệ thống bài học Machine Learning và Deep Learning (CS114 và Dive into Deep Learning):',
              textEn: 'Key foundational papers and textbooks referenced throughout this Machine Learning and Deep Learning curriculum:'
            },
            {
              type: 'table',
              headers: ['Chủ đề / Topic', 'Công trình / Tác giả', 'Năm', 'Bài học liên quan'],
              rows: [
                ['Linear và Logistic ML', 'Andrew Ng – Machine Learning (Stanford)', '2012', '[Mục 2.1](#/lesson/bai-3), [Mục 3.3](#/lesson/bai-4)'],
                ['AlexNet, VGG và ResNet', 'Krizhevsky (2012) · He, Zhang, Ren và Sun (CVPR)', '2012–2016', '[Mục 7.1](#/lesson/bai-9b)'],
                ['Adam và Optimization', 'Kingma và Ba – Adam: Stochastic Optimization', '2015', '[Mục 9.1](#/lesson/bai-12b), [Mục 23.5](#/lesson/d2l-23-5)'],
                ['Transformer và ViT', 'Vaswani et al. (2017) · Dosovitskiy et al. (2021)', '2017–2021', '[Mục 10.2](#/lesson/bai-19b), [Mục 11.5](#/lesson/bai-16-4)'],
                ['Word2Vec, GloVe và BERT', 'Mikolov (2013) · Pennington (2014) · Devlin (2018)', '2013–2018', '[Mục 18.1](#/lesson/d2l-18-1), [Mục 18.8](#/lesson/d2l-18-8)'],
                ['SSD, Faster R-CNN và FCN', 'Liu (2016) · Ren (2015) · Long và Shelhamer (2015)', '2015–2016', '[Mục 20.7](#/lesson/d2l-20-7), [Mục 20.8](#/lesson/bai-13)'],
                ['GAN và Diffusion (DDPM)', 'Goodfellow (2014) · Ho et al. (2020) · Song (2021)', '2014–2021', '[Mục 16.1](#/lesson/bai-20), [Mục 26.6](#/lesson/d2l-26-6)'],
                ['GP, ASHA và RecSys', 'Rasmussen và Williams · Li et al. (ASHA) · Rendle (FM)', '2006–2020', '[Mục 28.1](#/lesson/d2l-28-1), [Mục 29.5](#/lesson/d2l-29-5), [Mục 30.9](#/lesson/d2l-30-9)']
              ]
            }
          ],
          subsections: []
        }
      ]
    }
  ];

  const existing = new Set((ML.lessons || []).map(l => l.id));
  ADV_LESSONS.forEach(l => { if (!existing.has(l.id)) ML.lessons.push(l); });

  /* Cập nhật lại vị trí chương khớp 100% số chương D2L.ai cho RL, GAN, Diffusion, CV và CS114 */
  const REMAP_ADV = {
    'bai-13-4': { part: 'part-14', chapter: 14.01, num: '14.1' },
    'bai-20':   { part: 'part-16', chapter: 16.01, num: '16.1' },
    'bai-21':   { part: 'part-16', chapter: 16.05, num: '16.5' },
    'bai-22':   { part: 'part-16', chapter: 16.06, num: '16.6' },
    'bai-22b':  { part: 'part-17', chapter: 17.01, num: '17.1' },
    'bai-13':   { part: 'part-20', chapter: 20.08, num: '20.8',  titleEn: 'Region-based CNNs (R-CNNs and Faster R-CNN)' },
    'bai-14':   { part: 'part-20', chapter: 20.085, num: '20.8b', titleEn: 'YOLO and Darknet License Plate Detection (CS114)' },
    'bai-15':   { part: 'part-20', chapter: 20.09, num: '20.9',  titleEn: 'Semantic Segmentation, Datasets and U-Net' },
    'bai-4b':   { part: 'part-27', chapter: 27.11, num: '27.11', titleEn: 'Support Vector Machine (SVM · CS114)' },
    'bai-4c':   { part: 'part-27', chapter: 27.12, num: '27.12', titleEn: 'Unsupervised Learning: K-Means and PCA (CS114)' },
    'bai-23':   { part: 'part-27', chapter: 27.13, num: '27.13', titleEn: 'Anomaly Detection and CS114 Capstone Pipeline' }
  };

  (ML.lessons || []).forEach(l => {
    const r = REMAP_ADV[l.id];
    if (r) {
      l.part = r.part;
      l.chapter = r.chapter;
      l.num = r.num;
      if (r.titleEn) l.titleEn = r.titleEn;
    }
  });
})();
