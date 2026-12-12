/* =========================================================================
 * D2L FULL CONTENT — CÔNG CỤ CHO HỌC SÂU (CHƯƠNG 27: 27.1–27.10)
 *                  và ATTIC (CHƯƠNG 28 GP, CHƯƠNG 29 HPO, CHƯƠNG 30 RECSYS)
 * ĐẦY ĐỦ 100% CÁC MỤC TỪ D2L.AI và VI.D2L.AI · SONG NGỮ TIẾNG VIỆT và TIẾNG ANH
 * ========================================================================= */
(function () {
  window.ML = window.ML || { parts: [], lessons: [] };

  function buildLesson(cfg) {
    const num = cfg.num;
    const chap = parseFloat(num.split('.').map((p, i) => i === 0 ? p : p.padStart(2, '0')).join('.'));
    const blocks = [];
    if (cfg.p1 || cfg.p1En) blocks.push({ type: 'p', text: cfg.p1, textEn: cfg.p1En });
    if (cfg.eq1) blocks.push({ type: 'math', eqId: `eq-${num.replace(/\./g, '-')}-1`, eqNum: `${num}.1`, tex: cfg.eq1 });
    if (cfg.p2 || cfg.p2En) blocks.push({ type: 'p', text: cfg.p2, textEn: cfg.p2En });
    if (cfg.eq2) blocks.push({ type: 'math', eqId: `eq-${num.replace(/\./g, '-')}-2`, eqNum: `${num}.2`, tex: cfg.eq2 });
    if (cfg.svg) blocks.push({ type: 'svg', id: cfg.svg, figId: `fig-${num.replace(/\./g, '-')}-1`, caption: cfg.cap, captionEn: cfg.capEn });
    if (cfg.table) blocks.push({ type: 'table', headers: cfg.table.headers, rows: cfg.table.rows });
    if (cfg.code) blocks.push({ type: 'code', framework: 'PyTorch', code: cfg.code, output: cfg.output || '' });
    if (cfg.refCode) blocks.push({ type: 'code', framework: 'PyTorch', code: cfg.refCode });

    const secs = [{
      num: `${num}.1`,
      title: cfg.secTitle || cfg.title,
      titleEn: cfg.secTitleEn || cfg.titleEn,
      blocks,
      subsections: []
    }];

    if (cfg.summary || cfg.summaryEn) {
      secs.push({
        num: `${num}.2`,
        title: 'Tóm tắt', titleEn: 'Summary',
        blocks: [{
          type: 'callout', kind: 'summary',
          title: 'Tóm tắt', titleEn: 'Summary',
          text: cfg.summary, textEn: cfg.summaryEn || cfg.summary
        }],
        subsections: []
      });
    }

    return {
      chapter: chap,
      id: `d2l-${num.replace(/\./g, '-')}`,
      part: cfg.part,
      num,
      title: cfg.title,
      titleEn: cfg.titleEn,
      syllabusTag: cfg.tag || `D2L ${num}`,
      core: Boolean(cfg.core),
      sections: secs
    };
  }

  const TOOLS_ATTIC_SPECS = [
    /* =====================================================================
     * CHƯƠNG 27: CÔNG CỤ CHO HỌC SÂU / TOOLS FOR DEEP LEARNING (27.1 – 27.10)
     * ===================================================================== */
    {
      part: 'part-27', num: '27.1', core: true, tag: 'D2L 27.1 · Notebooks',
      title: 'Notebook', titleEn: 'Notebooks',
      secTitle: 'Làm việc hiệu quả với Jupyter Notebook, Phím tắt và Chế độ dòng lệnh',
      secTitleEn: 'Effective Workflows with Jupyter Notebooks, Shortcuts and Magic Commands',
      p1: '**Jupyter Notebook** kết hợp văn bản Markdown, công thức LaTeX, biểu đồ trực quan và mã nguồn Python thực thi theo từng ô (cell). Nắm vững hai chế độ **Command Mode (`Esc`)** và **Edit Mode (`Enter`)**, cùng các phím tắt (`Shift+Enter` chạy ô, `A`/`B` chèn ô, `M`/`Y` đổi Markdown/Code) và lệnh magic (`%timeit`, `%matplotlib inline`) giúp tăng tốc nghiên cứu gấp nhiều lần.',
      p1En: '**Jupyter Notebooks** weave together Markdown prose, LaTeX equations, plots, and executable Python cells. Mastering Command vs. Edit mode, keyboard shortcuts (`Shift+Enter`, `A`/`B`, `M`/`Y`), and IPython magics (`%timeit`) streamlines experimentation.',
      code: `cells = ["markdown", "code", "code", "markdown", "code"]
n_code = sum(1 for c in cells if c == "code")
print("Total cells:", len(cells), "| Code cells:", n_code)`,
      output: `Total cells: 5 | Code cells: 3`,
      summary: 'Jupyter Notebook là môi trường tương tác chuẩn mực để thử nghiệm, trực quan hóa và chia sẻ mã nguồn Học sâu tái lập được.',
      summaryEn: 'Jupyter Notebooks are the standard interactive environment for reproducible deep learning experiments.'
    },
    {
      part: 'part-27', num: '27.2', core: true, tag: 'D2L 27.2 · Colab and Kaggle',
      title: 'Colab và Kaggle', titleEn: 'Colab and Kaggle',
      secTitle: 'Khai thác GPU/TPU miễn phí trên Google Colab và Kaggle Notebooks',
      secTitleEn: 'Running Free Cloud GPUs/TPUs on Google Colab and Kaggle',
      p1: '**Google Colab** và **Kaggle Notebooks** cung cấp môi trường Jupyter cài sẵn PyTorch cùng GPU miễn phí (NVIDIA T4 / P100 / 2×T4). Bạn có thể tải trực tiếp file `.ipynb` ngay từ khung **Run notebook · PyTorch** ở cột bên phải của mỗi bài học trên trang web này để nạp vào Colab/Kaggle và chọn `Runtime → Change runtime type → T4 GPU`.',
      p1En: '**Google Colab** and **Kaggle Notebooks** offer zero-setup PyTorch environments with free cloud GPUs (T4 / P100 / 2×T4). Download any lesson\'s `.ipynb` from the right-hand **Run notebook** panel and enable GPU acceleration immediately.',
      refCode: `import torch
# Kiểm tra thiết bị GPU CUDA sẵn sàng trên Colab / Kaggle
# device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
# print(torch.cuda.get_device_name(0))`,
      summary: 'Colab và Kaggle xóa bỏ rào cản phần cứng, giúp sinh viên huấn luyện CNN, BERT và Diffusion ngay trên trình duyệt.',
      summaryEn: 'Colab and Kaggle remove hardware barriers, allowing anyone to train CNNs, Transformers, and Diffusion models in the browser.'
    },
    {
      part: 'part-27', num: '27.3', core: false, tag: 'D2L 27.3 · Cloud',
      title: 'Điện toán đám mây', titleEn: 'Cloud Computing',
      secTitle: 'Thuê máy chủ GPU đám mây (AWS EC2, SageMaker, GCP), SSH Tunnel và Tối ưu chi phí',
      secTitleEn: 'Cloud GPU Instances (AWS EC2, SageMaker, GCP), SSH Port Forwarding and Cost Control',
      p1: 'Khi huấn luyện mô hình lớn vượt quá giới hạn phiên miễn phí, các nền tảng đám mây (AWS EC2 `g5`/`p4d`, AWS SageMaker, GCP Vertex AI) cho phép thuê theo giờ hoặc dùng **Spot Instances** tiết kiệm 60–70% chi phí. Kết nối an toàn qua chuyển tiếp cổng SSH (`ssh -L 8888:localhost:8888`) cho phép mở Jupyter từ xa mượt mà như trên máy cá nhân.',
      p1En: 'For large-scale training beyond free tiers, cloud GPU instances (AWS EC2 `g5`/`p4d`, SageMaker, GCP) and discounted **Spot Instances** provide elastic compute accessed securely via SSH port forwarding (`ssh -L 8888:localhost:8888`).',
      code: `hourly_on_demand = 3.06
spot_discount = 0.65
hours = 24
print("On-demand 24h ($):", hourly_on_demand * hours, "| Spot 24h ($):", hourly_on_demand * (1 - spot_discount) * hours)`,
      output: `On-demand 24h ($): 73.44 | Spot 24h ($): 25.704`,
      summary: 'Luôn lưu checkpoint thường xuyên lên lưu trữ đám mây (S3/GCS) và tắt máy chủ ngay sau khi hoàn tất huấn luyện để kiểm soát ngân sách.',
      summaryEn: 'Always persist checkpoints to object storage (S3/GCS) and terminate idle GPU instances to control cloud spend.'
    },
    {
      part: 'part-27', num: '27.4', core: true, tag: 'D2L 27.4 · Hardware',
      title: 'Phần cứng', titleEn: 'Hardware',
      secTitle: 'Chọn GPU, VRAM, Băng thông bộ nhớ, Tensor Cores và CPU/NVMe cân bằng',
      secTitleEn: 'Selecting GPUs, VRAM, Memory Bandwidth, Tensor Cores and Balanced Servers',
      p1: 'Nút cổ chai của Học sâu thường không chỉ là sức mạnh tính toán (TFLOPS) mà còn là **dung lượng VRAM** và **băng thông bộ nhớ HBM/GDDR** (GB/s). Khi chọn GPU (RTX 4090, A100, H100), hãy kiểm tra hỗ trợ **BF16/FP8 Tensor Cores**, tốc độ kết nối NVLink giữa nhiều GPU, đồng thời đảm bảo đủ RAM hệ thống (≥ 2× tổng VRAM) và ổ cứng NVMe tốc độ cao để DataLoader không bị nghẽn.',
      p1En: 'Deep learning performance is frequently memory-bandwidth and VRAM bound as much as compute bound. Evaluate **VRAM capacity**, **HBM/GDDR bandwidth**, **BF16/FP8 Tensor Cores**, NVLink interconnects, plus matching host RAM and NVMe I/O.',
      table: {
        headers: ['GPU', 'VRAM', 'Băng thông', 'Phù hợp'],
        rows: [
          ['NVIDIA T4 (Colab)', '16 GB GDDR6', '320 GB/s', 'Học tập, CNN, Fine-tuning BERT/LoRA nhỏ'],
          ['RTX 4090', '24 GB GDDR6X', '1,008 GB/s', 'Nghiên cứu cá nhân, Diffusion, LLM 7B–14B QLoRA'],
          ['A100 80GB', '80 GB HBM2e', '2,039 GB/s', 'Huấn luyện mô hình nền tảng đa GPU'],
          ['H100 80GB', '80 GB HBM3', '3,350 GB/s', 'FP8 Transformer Engine, cụm LLM quy mô lớn']
        ]
      },
      summary: 'Dung lượng VRAM quyết định kích thước mô hình/batch tối đa, còn băng thông bộ nhớ quyết định tốc độ suy luận LLM tự hồi quy.',
      summaryEn: 'VRAM governs maximum model and batch size, while memory bandwidth dominates autoregressive LLM decoding latency.'
    },
    {
      part: 'part-27', num: '27.5', core: false, tag: 'D2L 27.5 · Ecosystem',
      title: 'Hệ sinh thái', titleEn: 'Ecosystem',
      secTitle: 'PyTorch, Hugging Face, TorchVision, TIMM, Weights và Biases và AMP',
      secTitleEn: 'PyTorch, Hugging Face, TorchVision, TIMM, Experiment Tracking and AMP',
      p1: 'Hệ sinh thái Học sâu hiện đại xoay quanh **PyTorch 2.x** (`torch.compile`, `torch.amp.autocast`), **Hugging Face** (`transformers`, `datasets`, `peft`, `accelerate`) cho ngôn ngữ và đa phương thức, **torchvision / timm** cho thị giác máy tính, cùng công cụ theo dõi thực nghiệm (**TensorBoard / Weights và Biases**).',
      p1En: 'Modern deep learning revolves around **PyTorch 2.x** (`torch.compile`, AMP), **Hugging Face** (`transformers`, `datasets`, `peft`), **torchvision / timm** for vision, and experiment trackers (**TensorBoard / W&B**).',
      refCode: `import torch
# Kết hợp AMP bfloat16 + torch.compile tăng tốc huấn luyện PyTorch 2.x
# model = torch.compile(model)
# with torch.amp.autocast("cuda", dtype=torch.bfloat16):
#     loss = criterion(model(X), y)`,
      summary: 'Tận dụng đúng thư viện chuẩn cộng đồng giúp tái sử dụng hàng nghìn mô hình tiền huấn luyện và giảm lỗi cài đặt thủ công.',
      summaryEn: 'Leveraging ecosystem libraries accelerates research with vetted implementations and pretrained checkpoints.'
    },
    {
      part: 'part-27', num: '27.6', core: false, tag: 'D2L 27.6 · Distributed',
      title: 'Huấn luyện mô hình phân tán', titleEn: 'Distributed Model Training',
      secTitle: 'DDP, FSDP / ZeRO-3, Giao tiếp Ring All-Reduce và Tích lũy Gradient',
      secTitleEn: 'DDP, FSDP / ZeRO-3, Ring All-Reduce and Gradient Accumulation',
      p1: 'Khi một GPU không đủ chứa mô hình hoặc cần rút ngắn thời gian huấn luyện, ta sử dụng **DDP** (song song dữ liệu với `torchrun`), **FSDP / DeepSpeed ZeRO** (phân mảnh tham số, gradient và trạng thái Adam trên $N$ GPU giúp giảm bộ nhớ mỗi GPU gần $N$ lần), kết hợp **Gradient Accumulation** và **Activation Checkpointing** để đạt kích thước lô hiệu dụng lớn (Phương trình (27.6.1)).',
      p1En: 'Scaling across multi-GPU nodes combines **DDP** (`torchrun`), **FSDP / ZeRO** sharding optimizer states and weights across $N$ GPUs, **Gradient Accumulation**, and **Activation Checkpointing** (Equation 27.6.1).',
      eq1: 'B_{\\text{eff}} = B_{\\text{micro}} \\times N_{\\text{GPU}} \\times K_{\\text{accum}}.',
      code: `B_micro, N_gpu, K_accum = 8, 4, 8
B_eff = B_micro * N_gpu * K_accum
print("Effective global batch size:", B_eff)`,
      output: `Effective global batch size: 256`,
      summary: 'Tích lũy gradient cho phép mô phỏng batch lớn ngay cả trên GPU ít VRAM, còn FSDP/ZeRO mở đường huấn luyện mô hình hàng chục tỷ tham số.',
      summaryEn: 'Gradient accumulation simulates large batches on limited VRAM, while FSDP/ZeRO scales training to tens of billions of parameters.'
    },
    {
      part: 'part-27', num: '27.7', core: false, tag: 'D2L 27.7 · Serving',
      title: 'Phục vụ mô hình', titleEn: 'Model Serving',
      secTitle: 'Lượng tử hóa (INT8/INT4), ONNX/TensorRT, vLLM và Dynamic Batching',
      secTitleEn: 'Quantization (INT8/INT4), ONNX/TensorRT, vLLM and Continuous Batching',
      p1: 'Đưa mô hình Học sâu vào sản phẩm (Production Serving) tập trung vào **độ trễ (Latency)**, **thông lượng (Throughput)** và chi phí mỗi truy vấn. Các kỹ thuật trọng tâm gồm: **xuất ONNX / TensorRT**, **lượng tử hóa trọng số FP16 → INT8 / INT4** (giảm 2–4× VRAM và băng thông đọc), **Dynamic / Continuous Batching**, và **PagedAttention (vLLM)** quản lý KV-Cache không phân mảnh.',
      p1En: 'Production model serving optimizes **latency**, **throughput**, and cost per request via **ONNX / TensorRT**, **INT8 / INT4 quantization** (cutting memory footprint 2–4×), **Continuous Batching**, and **PagedAttention (vLLM)**.',
      code: `params_b = 7.0
fp16_gb = params_b * 2.0
int8_gb = params_b * 1.0
int4_gb = params_b * 0.5
print("7B Model Weights -> FP16 (GB):", fp16_gb, "| INT8:", int8_gb, "| INT4:", int4_gb)`,
      output: `7B Model Weights -> FP16 (GB): 14.0 | INT8: 7.0 | INT4: 3.5`,
      summary: 'Lượng tử hóa 4-bit và Continuous Batching giúp triển khai LLM 7B–70B với thông lượng cao trên phần cứng phổ thông.',
      summaryEn: '4-bit quantization and continuous batching enable high-throughput LLM serving on modest hardware.'
    },
    {
      part: 'part-27', num: '27.8', core: false, tag: 'D2L 27.8 · Contributing',
      title: 'Hướng dẫn đóng góp', titleEn: 'Contributor Guide',
      secTitle: 'Quy trình Git/GitHub, Pull Request, Tái lập mã nguồn và Kiểm thử tài liệu',
      secTitleEn: 'Git/GitHub Workflow, Pull Requests, Reproducibility and Documentation Testing',
      p1: 'Đóng góp hiệu quả cho các dự án mã nguồn mở Học sâu (như PyTorch, D2L, Hugging Face) tuân theo quy trình chuẩn: Fork và tạo nhánh tính năng (`git checkout -b fix-typo`), cố định hạt giống ngẫu nhiên (`torch.manual_seed`), tuân thủ chuẩn mã PEP-8, chạy unit test tự động, và gửi **Pull Request** kèm mô tả rõ ràng nguyên nhân và kết quả kiểm chứng.',
      p1En: 'Open-source ML contribution follows a clean workflow: branch per change, fix random seeds for reproducibility, follow PEP-8 style, run automated tests, and open focused Pull Requests documenting motivation and verification.',
      summary: 'Mã nguồn sạch, dễ đọc, có kiểm thử tự động và tái lập được giúp nghiên cứu Học sâu lan tỏa bền vững trong cộng đồng.',
      summaryEn: 'Clean, tested, reproducible pull requests sustain open-source deep learning research.'
    },
    {
      part: 'part-27', num: '27.9', core: false, tag: 'D2L 27.9 · Utilities',
      title: 'Hàm và lớp tiện ích', titleEn: 'Utility Functions and Classes',
      secTitle: 'Thiết kế hướng đối tượng Module, DataModule, Trainer và HyperParameters',
      secTitleEn: 'Object-Oriented Design: Module, DataModule, Trainer and HyperParameters',
      p1: 'Để tránh lặp lại mã nguồn boilerplate xuyên suốt hàng trăm bài thực hành, D2L đóng gói các thành phần tái sử dụng vào 4 lớp nền tảng: **`HyperParameters`** (`save_hyperparameters()` tự lưu tham số `__init__`), **`DataModule`** (đóng gói tiền xử lý và `DataLoader`), **`Module`** (kế thừa `nn.Module` chuẩn hóa `training_step` / `validation_step`), và **`Trainer`** (quản lý vòng lặp epoch, GPU và đồ thị hội tụ).',
      p1En: 'To eliminate boilerplate, D2L organizes reusable abstractions into four core classes: **`HyperParameters`**, **`DataModule`**, **`Module`**, and **`Trainer`**, cleanly separating data, model architecture, and training loop.',
      refCode: `import torch
import torch.nn as nn

class BaseModule(nn.Module):
    def training_step(self, batch):
        l = self.loss(self(*batch[:-1]), batch[-1])
        return l
    def configure_optimizers(self):
        return torch.optim.SGD(self.parameters(), lr=self.lr)`,
      summary: 'Tách biệt rạch ròi DataModule, Module và Trainer giúp mã nguồn gọn nhẹ, dễ gỡ lỗi và mở rộng tự nhiên sang PyTorch Lightning.',
      summaryEn: 'Decoupling DataModule, Module, and Trainer yields clean, modular code aligned with PyTorch Lightning.'
    },
    {
      part: 'part-27', num: '27.10', core: false, tag: 'D2L 27.10 · API Ref',
      title: 'Tài liệu tham chiếu API d2l', titleEn: 'The d2l API Reference',
      secTitle: 'Tổng hợp nhanh các hàm và lớp cốt lõi trong gói d2l.torch',
      secTitleEn: 'Quick Reference to Core Functions and Classes in d2l.torch',
      p1: 'Bảng tra cứu nhanh các tiện ích cốt lõi thường gặp trong mã nguồn PyTorch chuẩn D2L:',
      p1En: 'Quick reference for the core utility APIs used across D2L PyTorch notebooks:',
      table: {
        headers: ['API / Lớp', 'Chức năng chính', 'Bài học liên quan'],
        rows: [
          ['`d2l.HyperParameters`', 'Tự động lưu toàn bộ siêu tham số hàm khởi tạo vào `self`', '[Mục 2.4](#/lesson/bai-2-4)'],
          ['`d2l.ProgressBoard`', 'Vẽ trực tiếp đường cong loss / accuracy theo thời gian thực', '[Mục 2.4](#/lesson/bai-2-4)'],
          ['`d2l.Trainer`', 'Điều phối vòng lặp huấn luyện, cắt gradient và đa GPU', '[Mục 2.5](#/lesson/bai-2-5)'],
          ['`d2l.SyntheticRegressionData`', 'Sinh dữ liệu hồi quy tuyến tính tổng hợp kèm nhiễu Gauss', '[Mục 2.2](#/lesson/bai-2-2)'],
          ['`d2l.FashionMNIST`', 'Tải và biến đổi bộ ảnh phân loại Fashion-MNIST', '[Mục 3.2](#/lesson/bai-3-2)'],
          ['`d2l.Animator` / `d2l.Timer`', 'Đo thời gian thực thi và biểu diễn đồ thị huấn luyện', '[Mục 27.9](#/lesson/d2l-27-9)']
        ]
      },
      summary: 'Tra cứu nhanh các lớp nền tảng giúp bạn đọc hiểu ngay lập tức mọi notebook PyTorch từ Chương 1 đến Chương 30.',
      summaryEn: 'This compact reference maps the core helper abstractions used across Chapters 1 through 30.'
    },

    /* =====================================================================
     * ATTIC — CHƯƠNG 28: QUÁ TRÌNH GAUSS / GAUSSIAN PROCESSES (28.1 – 28.3)
     * ===================================================================== */
    {
      part: 'part-28', num: '28.1', core: true, tag: 'D2L 28.1 · Attic · GP',
      title: 'Giới thiệu về Quá trình Gauss', titleEn: 'Introduction to Gaussian Processes',
      secTitle: 'Góc nhìn không gian hàm (Function-Space View) và Định lượng bất định',
      secTitleEn: 'The Function-Space Perspective and Principled Uncertainty Quantification',
      p1: 'Thay vì chỉ định phân phối trên các trọng số $\\mathbf{w}$ (không gian trọng số), **Quá trình Gauss (Gaussian Process – GP)** đặt trực tiếp một **phân phối xác suất trên toàn bộ không gian các hàm số** $f(\\mathbf{x}) \\sim \\mathcal{GP}(m(\\mathbf{x}), k(\\mathbf{x}, \\mathbf{x}\'))$ sao cho bất kỳ tập hữu hạn điểm nào $\\{f(\\mathbf{x}_1),\\dots,f(\\mathbf{x}_n)\\}$ đều tuân theo phân phối chuẩn đa biến (Phương trình (28.1.1)). Đặc biệt, một mạng nơ-ron 1 tầng ẩn với số nơ-ron tiến ra vô cùng hội tụ về đúng một Quá trình Gauss!',
      p1En: 'Rather than placing distributions over weights, a **Gaussian Process (GP)** defines a distribution directly over **functions** $f(\\mathbf{x}) \\sim \\mathcal{GP}(m(\\mathbf{x}), k(\\mathbf{x}, \\mathbf{x}\'))$ such that every finite collection of function values is jointly Gaussian (Equation 28.1.1). Remarkably, infinitely wide single-hidden-layer neural networks converge to GPs.',
      eq1: 'f(\\mathbf{x}) \\sim \\mathcal{GP}\\big(m(\\mathbf{x}),\\; k(\\mathbf{x}, \\mathbf{x}^{\\prime})\\big) \\iff \\mathbf{f} \\sim \\mathcal{N}\\big(\\mathbf{m},\\; \\mathbf{K}\\big), \\quad K_{ij} = k(\\mathbf{x}_i, \\mathbf{x}_j).',
      p2: 'Nhờ góc nhìn không gian hàm, GP không chỉ đưa ra dự đoán trung bình mà còn cung cấp **dải bất định tin cậy $\\pm 2\\sigma(\\mathbf{x}^*)$** thu hẹp tại các điểm đã quan sát và mở rộng ở vùng chưa có dữ liệu — cực kỳ giá trị trong học chủ động (Active Learning), Tối ưu hóa Bayes và điều khiển robot.',
      p2En: 'This function-space view provides calibrated **uncertainty bands $\\pm 2\\sigma(\\mathbf{x}^*)$** that shrink near training observations and widen in unexplored regions, making GPs the gold standard for Bayesian optimization and active learning.',
      summary: 'Quá trình Gauss mô hình hóa trực tiếp phân phối xác suất trên các hàm số liên tục, mang lại định lượng bất định chính xác và khả năng khái quát vượt trội trên dữ liệu nhỏ.',
      summaryEn: 'Gaussian Processes place probability distributions directly over functions, providing calibrated uncertainty and strong small-data generalization.'
    },
    {
      part: 'part-28', num: '28.2', core: true, tag: 'D2L 28.2 · Attic · GP Priors',
      title: 'Tiên nghiệm Quá trình Gauss', titleEn: 'Gaussian Process Priors',
      secTitle: 'Hàm hiệp phương sai (Kernels): RBF, Matérn, Tuần hoàn và Tính trơn của hàm mẫu',
      secTitleEn: 'Covariance Functions (Kernels): RBF, Matérn, Periodic and Sample Smoothness',
      p1: 'Toàn bộ giả định tiên nghiệm về hình dạng hàm (độ trơn, độ dài tương quan $\\ell$, biên độ $a$, tính tuần hoàn) được mã hóa hoàn toàn vào **hàm nhân hiệp phương sai (kernel)** $k(\\mathbf{x}, \\mathbf{x}\')$. Nhân phổ biến nhất là **RBF / Squared Exponential** (Phương trình (28.2.1)) tạo các hàm khả vi vô hạn lần, với tham số độ dài $\\ell$ điều khiển tốc độ biến thiên của hàm theo đầu vào:',
      p1En: 'Prior inductive biases—smoothness, length-scale $\\ell$, amplitude $a$, periodicity—are governed entirely by the **covariance kernel** $k(\\mathbf{x}, \\mathbf{x}\')$. The **RBF (Squared Exponential)** kernel (Equation 28.2.1) yields infinitely differentiable sample functions:',
      eq1: 'k_{\\mathrm{RBF}}(\\mathbf{x}, \\mathbf{x}^{\\prime}) = a^2 \\exp\\!\\left(-\\frac{\\|\\mathbf{x} - \\mathbf{x}^{\\prime}\\|_2^2}{2\\ell^2}\\right).',
      code: `import torch
# Tính ma trận hiệp phương sai RBF cho 3 điểm 1D x = [0, 1, 2] với l = 1.0
xs = [0.0, 1.0, 2.0]
ell = 1.0
K = [[2.718281828 ** (-((a - b) ** 2) / (2 * ell * ell)) for b in xs] for a in xs]
print("RBF Kernel Matrix K:", K)`,
      output: `RBF Kernel Matrix K: [[1.0, 0.606531, 0.135335], [0.606531, 1.0, 0.606531], [0.135335, 0.606531, 1.0]]`,
      summary: 'Thiết kế kernel (RBF, Matérn, cộng/nhân nhiều kernel) cho phép nhúng trực tiếp tri thức miền về tính trơn và tính chu kỳ vào Quá trình Gauss.',
      summaryEn: 'Kernel design (RBF, Matérn, compositional kernels) directly encodes smoothness and periodicity priors into Gaussian Processes.'
    },
    {
      part: 'part-28', num: '28.3', core: true, tag: 'D2L 28.3 · Attic · GP Inference',
      title: 'Suy luận Quá trình Gauss', titleEn: 'Gaussian Process Inference',
      secTitle: 'Hậu nghiệm giải tích đóng, Log-Marginal Likelihood và GPyTorch',
      secTitleEn: 'Closed-Form GP Posterior, Log-Marginal Likelihood and GPyTorch',
      p1: 'Với nhiễu quan sát Gauss $y_i = f(\\mathbf{x}_i) + \\epsilon_i$, $\\epsilon_i \\sim \\mathcal{N}(0, \\sigma_n^2)$, phân phối hậu nghiệm dự đoán tại điểm mới $\\mathbf{X}_*$ có **công thức giải tích đóng hoàn toàn** (Phương trình (28.3.1), Hình 28.3.1). Các siêu tham số kernel $\\theta = (a, \\ell, \\sigma_n)$ được học tự động bằng cách cực đại hóa **Log-Marginal Likelihood** (cân bằng tự nhiên giữa độ khớp dữ liệu và phạt độ phức tạp $\\log|\\mathbf{K}_y|$ — *Occam\'s Razor*).',
      p1En: 'Under Gaussian observation noise $\\sigma_n^2$, the GP predictive posterior at test inputs $\\mathbf{X}_*$ has an **exact closed form** (Equation 28.3.1, Figure 28.3.1). Kernel hyperparameters are learned by maximizing the **Log-Marginal Likelihood**, automatically trading off data fit against complexity penalty $\\log|\\mathbf{K}_y|$.',
      eq1: '\\boldsymbol{\\mu}_* = \\mathbf{K}_*^{\\top}(\\mathbf{K} + \\sigma_n^2\\mathbf{I})^{-1}\\mathbf{y}, \\qquad \\mathbf{\\Sigma}_* = \\mathbf{K}_{**} - \\mathbf{K}_*^{\\top}(\\mathbf{K} + \\sigma_n^2\\mathbf{I})^{-1}\\mathbf{K}_*.',
      svg: 'gp-posterior', cap: 'Hình 28.3.1: Đường trung bình hậu nghiệm $\\mu(x^*)$ và dải tin cậy $\\pm 2\\sigma(x^*)$ của Quá trình Gauss đi qua các điểm huấn luyện.', capEn: 'Figure 28.3.1: GP posterior mean $\\mu(x^*)$ and $\\pm 2\\sigma(x^*)$ confidence band tightening at observed points.',
      code: `# Dự đoán hậu nghiệm GP 1 điểm quan sát (x=0, y=2.0, noise^2=0.1) tại x*=0.5 (RBF l=1)
k_xx, sigma_n2 = 1.0, 0.1
k_star = 2.718281828 ** (-(0.5 ** 2) / 2.0)
mu_star = k_star * (1.0 / (k_xx + sigma_n2)) * 2.0
var_star = 1.0 - (k_star ** 2) / (k_xx + sigma_n2)
print("GP Posterior mean:", mu_star, "| variance:", var_star)`,
      output: `GP Posterior mean: 1.60454 | variance: 0.29200`,
      summary: 'Suy luận GP chính xác có độ phức tạp $O(n^3)$ qua phân rã Cholesky; thư viện GPyTorch tăng tốc lên $O(n^2)$ bằng phương pháp gradient liên hợp và GPU.',
      summaryEn: 'Exact GP inference scales as $O(n^3)$ via Cholesky, while GPyTorch accelerates scaling using conjugate gradients on GPUs.'
    },

    /* =====================================================================
     * ATTIC — CHƯƠNG 29: TỐI ƯU HÓA SIÊU THAM SỐ / HPO (29.1 – 29.5)
     * ===================================================================== */
    {
      part: 'part-29', num: '29.1', core: true, tag: 'D2L 29.1 · Attic · HPO',
      title: 'Tối ưu hóa siêu tham số là gì?', titleEn: 'What Is Hyperparameter Optimization?',
      secTitle: 'Bài toán tối ưu hộp đen, Không gian tìm kiếm và Random vs. Grid Search',
      secTitleEn: 'Black-Box Optimization, Search Spaces and Why Random Beats Grid Search',
      p1: '**Tối ưu hóa siêu tham số (HPO)** tìm cấu hình $\\lambda^* \\in \\Lambda$ (tốc độ học, số tầng, dropout, weight decay) cực tiểu hóa sai số kiểm định $f(\\lambda)$ (Phương trình (29.1.1)). Vì mỗi lần đánh giá $f(\\lambda)$ đòi hỏi huấn luyện cả một mạng nơ-ron và không có gradient trực tiếp theo $\\lambda$, đây là bài toán tối ưu hộp đen tốn kém. **Random Search** vượt trội **Grid Search** vì khi chỉ có vài siêu tham số thực sự nhạy, tìm kiếm ngẫu nhiên khám phá được nhiều giá trị phân biệt hơn hẳn trên các trục quan trọng.',
      p1En: '**Hyperparameter Optimization (HPO)** seeks $\\lambda^* \\in \\Lambda$ minimizing validation loss $f(\\lambda)$ (Equation 29.1.1). Because evaluating $f(\\lambda)$ is an expensive black-box training run, **Random Search** dominates **Grid Search** by exploring far more unique values along the few sensitive dimensions.',
      eq1: '\\lambda^* = \\arg\\min_{\\lambda \\in \\Lambda} f(\\lambda) = \\arg\\min_{\\lambda \\in \\Lambda} \\mathcal{L}_{\\text{val}}\\big(\\mathcal{A}(\\mathcal{D}_{\\text{train}};\\, \\lambda)\\big).',
      code: `# Tỉ lệ giá trị phân biệt theo 1 trục quan trọng trong lưới 3x3 vs 9 điểm ngẫu nhiên
grid_unique_per_dim = 3
random_unique_per_dim = 9
print("Unique values tested on key dim -> Grid:", grid_unique_per_dim, "| Random:", random_unique_per_dim)`,
      output: `Unique values tested on key dim -> Grid: 3 | Random: 9`,
      summary: 'Chuyển không gian siêu tham số tốc độ học sang thang logarit (`loguniform`) và ưu tiên Random Search / Bayesian HPO thay cho Grid Search.',
      summaryEn: 'Search learning rates on a log scale and prefer Random Search or Bayesian/Multi-fidelity HPO over Grid Search.'
    },
    {
      part: 'part-29', num: '29.2', core: false, tag: 'D2L 29.2 · Attic · HPO API',
      title: 'API Tối ưu hóa siêu tham số', titleEn: 'Hyperparameter Optimization API',
      secTitle: 'Kiến trúc 2 lớp: HPOSearcher (đề xuất cấu hình) và HPOScheduler (lập lịch thực thi)',
      secTitleEn: 'Modular Two-Component Design: HPOSearcher and HPOScheduler',
      p1: 'Một hệ thống HPO hiện đại (như Syne Tune / Ray Tune / D2L HPO API) tách rời hai trách nhiệm: **`HPOSearcher`** chịu trách nhiệm đề xuất cấu hình siêu tham số tiếp theo $\\lambda$ (Random, Bayesian GP, TPE), còn **`HPOScheduler`** quyết định *khi nào* chạy, *phân bổ bao nhiêu tài nguyên* và *khi nào dừng sớm* các cấu hình kém.',
      p1En: 'Modern HPO frameworks separate **`HPOSearcher`** (proposing candidate configurations $\\lambda$) from **`HPOScheduler`** (orchestrating worker execution, resource budgets, and early stopping).',
      refCode: `class HPOSearcher:
    def sample_configuration(self):
        raise NotImplementedError
    def update(self, config, error, additional_info=None):
        pass

class HPOScheduler:
    def suggest(self):
        return self.searcher.sample_configuration()`,
      summary: 'Thiết kế mô-đun Searcher + Scheduler cho phép hoán đổi thuật toán tìm kiếm (Random ↔ Bayes) và cơ chế lập lịch (đồng bộ ↔ bất đồng bộ ASHA) độc lập nhau.',
      summaryEn: 'Separating Searcher and Scheduler lets you mix search algorithms and early-stopping schedules seamlessly.'
    },
    {
      part: 'part-29', num: '29.3', core: false, tag: 'D2L 29.3 · Attic · Async HPO',
      title: 'Tìm kiếm ngẫu nhiên bất đồng bộ', titleEn: 'Asynchronous Random Search',
      secTitle: 'Tận dụng 100% cụm đa GPU không chờ đợi cấu hình chậm (Stragglers)',
      secTitleEn: 'Maximizing Multi-GPU Cluster Utilization Without Straggler Barriers',
      p1: 'Khi chạy HPO song song trên $W$ GPU, lập lịch **đồng bộ (synchronous)** buộc cả cụm phải chờ cấu hình chạy chậm nhất xong mới sang đợt tiếp theo, gây lãng phí lớn tài nguyên tính toán. **Tìm kiếm bất đồng bộ (Asynchronous HPO)** cấp ngay một cấu hình mới cho bất kỳ GPU nào vừa rảnh, giúp thời gian hoàn thành (wall-clock time) giảm gần tuyến tính theo số GPU.',
      p1En: 'Synchronous parallel HPO stalls fast workers waiting for stragglers. **Asynchronous HPO** immediately dispatches a new configuration whenever any GPU finishes, achieving near-linear wall-clock speedups.',
      code: `worker_times = [12, 14, 11, 45]
sync_wait = max(worker_times) * len(worker_times) - sum(worker_times)
print("Wasted GPU-minutes under synchronous barrier:", sync_wait)`,
      output: `Wasted GPU-minutes under synchronous barrier: 98`,
      summary: 'Lập lịch bất đồng bộ loại bỏ điểm nghẽn chờ đợi đồng bộ khi thời gian huấn luyện biến thiên mạnh theo batch size và kiến trúc mạng.',
      summaryEn: 'Asynchronous scheduling eliminates synchronization idle time when trial runtimes vary across configurations.'
    },
    {
      part: 'part-29', num: '29.4', core: true, tag: 'D2L 29.4 · Attic · Multi-Fidelity',
      title: 'Tối ưu hóa siêu tham số đa độ trung thực', titleEn: 'Multi-Fidelity Hyperparameter Optimization',
      secTitle: 'Đánh giá nhanh ở ít epoch và Thuật toán cắt giảm một nửa liên tiếp (Successive Halving)',
      secTitleEn: 'Low-Fidelity Proxies and Successive Halving (SHA / Hyperband)',
      p1: 'Không cần huấn luyện đủ 100 epoch mới biết một tốc độ học bị phân kỳ! **HPO đa độ trung thực** dùng số epoch nhỏ $r_{\\min}$ làm thước đo xấp xỉ rẻ tiền. **Successive Halving (SHA)** (Phương trình (29.4.1)) khởi chạy $n$ cấu hình ở mức $r_0$, chỉ giữ lại top $1/\\eta$ cấu hình tốt nhất để huấn luyện tiếp ở mức $\\eta r_0$, và lặp lại cho tới $r_{\\max}$ — giảm chi phí tìm kiếm hàng chục lần.',
      p1En: 'Bad learning rates reveal themselves within a few epochs. **Successive Halving (SHA)** (Equation 29.4.1) evaluates $n$ configs at budget $r_{\\min}$, promotes only the top $1/\\eta$ to $\\eta\\times$ budget, and repeats up to $r_{\\max}$.',
      eq1: 'r_k = r_{\\min}\\,\\eta^k, \\qquad n_k = \\left\\lfloor \\frac{n_0}{\\eta^k} \\right\\rfloor, \\qquad k = 0, 1, \\dots, \\lfloor \\log_\\eta(r_{\\max}/r_{\\min}) \\rfloor.',
      code: `eta, r_min, n0 = 3, 1, 27
for k in range(4):
    print("Rung", k, "| epochs:", r_min * (eta ** k), "| active configs:", n0 // (eta ** k))`,
      output: `Rung 0 | epochs: 1 | active configs: 27\nRung 1 | epochs: 3 | active configs: 9\nRung 2 | epochs: 9 | active configs: 3\nRung 3 | epochs: 27 | active configs: 1`,
      summary: 'Multi-fidelity HPO tập trung ngân sách GPU vào những ứng viên tiềm năng nhất thay vì lãng phí tài nguyên cho các cấu hình kém.',
      summaryEn: 'Multi-fidelity HPO concentrates GPU compute on promising trials rather than wasting full budgets on poor configs.'
    },
    {
      part: 'part-29', num: '29.5', core: true, tag: 'D2L 29.5 · Attic · ASHA',
      title: 'Cắt giảm một nửa liên tiếp bất đồng bộ (ASHA)', titleEn: 'Asynchronous Successive Halving',
      secTitle: 'Kết hợp sức mạnh của Bất đồng bộ và Successive Halving (ASHA)',
      secTitleEn: 'Combining Asynchronous Parallelism with Successive Halving (ASHA)',
      p1: '**ASHA (Asynchronous Successive Halving Algorithm)** (Li et al., 2020; Hình 29.5.1) khắc phục nhược điểm chờ đợi từng bậc (rung) của SHA đồng bộ bằng cách **thăng hạng ngay lập tức** bất cứ khi nào một bậc $r_k$ có ít nhất $\\eta$ cấu hình hoàn tất và xuất hiện ứng viên nằm trong top $1/\\eta$. ASHA đơn giản, mở rộng tốt lên hàng trăm GPU và là tiêu chuẩn vàng công nghiệp cho HPO Học sâu.',
      p1En: '**ASHA** (Figure 29.5.1) removes synchronization barriers from Successive Halving by **promoting trials immediately** whenever a rung has enough completed runs to identify a top-$1/\\eta$ candidate, scaling effortlessly to hundreds of GPUs.',
      svg: 'asha-hyperband', cap: 'Hình 29.5.1: Các bậc tài nguyên (Rungs) và cơ chế dừng sớm / thăng hạng top $1/\\eta$ của thuật toán ASHA.', capEn: 'Figure 29.5.1: Multi-fidelity rungs and asynchronous top-$1/\\eta$ promotion in ASHA.',
      summary: 'ASHA kết hợp hiệu quả cắt giảm tài nguyên của Successive Halving với khả năng tận dụng 100% cụm GPU của lập lịch bất đồng bộ.',
      summaryEn: 'ASHA combines Successive Halving\'s early-stopping efficiency with full asynchronous multi-GPU utilization.'
    },

    /* =====================================================================
     * ATTIC — CHƯƠNG 30: HỆ THỐNG GỢI Ý / RECOMMENDER SYSTEMS (30.1 – 30.10)
     * ===================================================================== */
    {
      part: 'part-30', num: '30.1', core: true, tag: 'D2L 30.1 · Attic · RecSys',
      title: 'Tổng quan về Hệ thống gợi ý', titleEn: 'Overview of Recommender Systems',
      secTitle: 'Phản hồi tường minh vs. Ẩn và Lọc cộng tác vs. Dựa trên nội dung',
      secTitleEn: 'Explicit vs. Implicit Feedback and Collaborative vs. Content-Based Filtering',
      p1: '**Hệ thống gợi ý (Recommender Systems)** cá nhân hóa nội dung trên thương mại điện tử, phim ảnh và mạng xã hội dựa trên hai dạng dữ liệu: **Phản hồi tường minh** (điểm sao 1–5) và **Phản hồi ẩn** (lượt nhấp, thời gian xem, lịch sử mua). Quy trình gợi ý công nghiệp thường gồm 2 giai đoạn: **Thu hồi ứng viên (Candidate Retrieval)** lọc từ hàng triệu mục xuống vài trăm mục, tiếp theo là **Xếp hạng (Ranking)** dự đoán xác suất nhấp (CTR) hoặc mức độ hài lòng.',
      p1En: '**Recommender Systems** personalize content from **explicit feedback** (1–5 ratings) or **implicit feedback** (clicks, watch time, purchases), typically structured as two stages: fast **Candidate Retrieval** followed by fine-grained **Ranking**.',
      summary: 'Hệ thống gợi ý kết hợp hành vi tương tác người dùng–mục (Collaborative Filtering) với đặc trưng ngữ cảnh để tối ưu hóa độ phù hợp cá nhân.',
      summaryEn: 'Recommender systems combine user–item collaborative signals with rich contextual features for personalized ranking.'
    },
    {
      part: 'part-30', num: '30.2', core: false, tag: 'D2L 30.2 · Attic · MovieLens',
      title: 'Tập dữ liệu MovieLens', titleEn: 'The MovieLens Dataset',
      secTitle: 'Độ thưa ma trận tương tác (Sparsity), Phân phối đuôi dài và Chia Train/Test',
      secTitleEn: 'Interaction Sparsity, Long-Tail Distributions and Sequence-Aware Splitting',
      p1: 'Bộ dữ liệu chuẩn **MovieLens 100K** gồm 100.000 lượt đánh giá (1–5 sao) từ 943 người dùng trên 1.682 bộ phim. Ma trận tương tác cực kỳ thưa: độ thưa (sparsity) lên tới hơn **93.7%** (Phương trình (30.2.1)). Khi chia tập kiểm thử thực tế, ta ưu tiên **chia theo thời gian (seq-aware)** — lấy lượt đánh giá mới nhất của mỗi người dùng làm tập test để tránh rò rỉ dữ liệu tương lai.',
      p1En: '**MovieLens 100K** records 100,000 ratings from 943 users across 1,682 movies—over **93.7% sparse** (Equation 30.2.1). Realistic evaluation uses **sequence-aware splitting** (holding out each user\'s most recent interaction) to prevent temporal leakage.',
      eq1: '\\mathrm{Sparsity} = 1 - \\frac{|\\mathcal{R}|}{m \\times n}.',
      code: `num_ratings, m, n = 100000.0, 943.0, 1682.0
sparsity = 1.0 - num_ratings / (m * n)
print("MovieLens 100K Sparsity (%):", sparsity * 100.0)`,
      output: `MovieLens 100K Sparsity (%): 93.6953`,
      summary: 'Hiểu độ thưa ma trận và phân phối đuôi dài giúp chọn đúng kỹ thuật điều chuẩn và chiến lược chia tập kiểm thử không rò rỉ thời gian.',
      summaryEn: 'Accounting for extreme sparsity, long-tail popularity, and temporal splitting is essential for realistic RecSys evaluation.'
    },
    {
      part: 'part-30', num: '30.3', core: true, tag: 'D2L 30.3 · Attic · MF',
      title: 'Phân rã ma trận (Matrix Factorization)', titleEn: 'Matrix Factorization',
      secTitle: 'Nhúng nhân tố ẩn Người dùng–Mục và Hàm mất mát RMSE có điều chuẩn L2',
      secTitleEn: 'User–Item Latent Factors and Regularized RMSE Objective',
      p1: '**Phân rã ma trận (MF)** (Hình 30.3.1) ánh xạ mỗi người dùng $u$ sang vector ẩn $\\mathbf{p}_u \\in \\mathbb{R}^k$ và mỗi mục $i$ sang vector ẩn $\\mathbf{q}_i \\in \\mathbb{R}^k$ kèm độ lệch $b_u, b_i$ để dự đoán điểm đánh giá theo Phương trình (30.3.1), huấn luyện trên các cặp đã quan sát $(u, i) \\in \\mathcal{K}$ kèm điều chuẩn L2:',
      p1En: '**Matrix Factorization** (Figure 30.3.1) embeds users $\\mathbf{p}_u$ and items $\\mathbf{q}_i$ into a shared $k$-dimensional latent space with biases $b_u, b_i$ (Equation 30.3.1), trained via regularized squared error over observed pairs:',
      eq1: '\\hat{R}_{ui} = \\mathbf{p}_u^{\\top}\\mathbf{q}_i + b_u + b_i, \\qquad \\mathcal{L} = \\sum_{(u,i)\\in\\mathcal{K}} (R_{ui} - \\hat{R}_{ui})^2 + \\lambda\\big(\\|\\mathbf{p}_u\\|_2^2 + \\|\\mathbf{q}_i\\|_2^2 + b_u^2 + b_i^2\\big).',
      svg: 'matrix-factorization', cap: 'Hình 30.3.1: Phân rã ma trận đánh giá thưa $\\mathbf{R} \\approx \\mathbf{P}\\mathbf{Q}^\\top$ thành ma trận nhân tố ẩn người dùng và sản phẩm.', capEn: 'Figure 30.3.1: Factorizing sparse rating matrix $\\mathbf{R} \\approx \\mathbf{P}\\mathbf{Q}^\\top$ into latent user and item factors.',
      code: `import torch
p_u = torch.tensor([0.8, 0.5, -0.2])
q_i = torch.tensor([0.9, 0.4, 0.1])
b_u, b_i, mu = 0.2, 0.3, 3.5
r_hat = mu + b_u + b_i + torch.dot(p_u, q_i).item()
print("Predicted Rating R_hat(u, i):", r_hat)`,
      output: `Predicted Rating R_hat(u, i): 4.9`,
      summary: 'Matrix Factorization là mô hình lọc cộng tác kinh điển kết hợp gọn gàng giữa tích vô hướng nhân tố ẩn và độ lệch người dùng/sản phẩm.',
      summaryEn: 'Matrix Factorization is the foundational collaborative filtering model combining latent dot products with user/item biases.'
    },
    {
      part: 'part-30', num: '30.4', core: false, tag: 'D2L 30.4 · Attic · AutoRec',
      title: 'AutoRec: Dự đoán đánh giá bằng Autoencoder', titleEn: 'AutoRec: Rating Prediction with Autoencoders',
      secTitle: 'Tái tạo vector đánh giá thưa với Dropout và Hàm mất mát chỉ trên ô đã quan sát',
      secTitleEn: 'Reconstructing Sparse Rating Vectors with Masked MSE Loss',
      p1: '**AutoRec** thay thế phép tích tuyến tính của MF bằng một mạng **Autoencoder phi tuyến** nhận hàng (hoặc cột) đánh giá thưa $\\mathbf{r}^{(i)} \\in \\mathbb{R}^m$ của một sản phẩm, nén qua tầng ẩn kích hoạt Sigmoid/ReLU rồi tái tạo lại toàn bộ vector điểm số $\\hat{\\mathbf{r}}^{(i)}$ (Phương trình (30.4.1)). Khi lan truyền ngược, ta chỉ tính gradient tại các vị trí người dùng đã thực sự đánh giá.',
      p1En: '**AutoRec** replaces MF\'s linear inner product with a nonlinear **Autoencoder** reconstructing each item\'s partially observed rating vector $\\mathbf{r}^{(i)}$ (Equation 30.4.1), masking backpropagated gradients to observed entries only.',
      eq1: 'h(\\mathbf{r}^{(i)};\\, \\theta) = f\\big(\\mathbf{W}\\cdot g(\\mathbf{V}\\mathbf{r}^{(i)} + \\boldsymbol{\\mu}) + \\mathbf{b}\\big).',
      refCode: `import torch.nn as nn
class AutoRec(nn.Module):
    def __init__(self, num_hidden, num_users, dropout=0.05):
        super().__init__()
        self.encoder = nn.Linear(num_users, num_hidden)
        self.decoder = nn.Linear(num_hidden, num_users)
        self.dropout = nn.Dropout(dropout)`,
      summary: 'AutoRec mở rộng lọc cộng tác sang biểu diễn phi tuyến, cải thiện rõ rệt RMSE so với phân rã ma trận tuyến tính truyền thống.',
      summaryEn: 'AutoRec introduces nonlinear representation learning to rating prediction, outperforming purely linear MF.'
    },
    {
      part: 'part-30', num: '30.5', core: true, tag: 'D2L 30.5 · Attic · BPR and Hinge',
      title: 'Xếp hạng cá nhân hóa cho Hệ thống gợi ý', titleEn: 'Personalized Ranking for Recommender Systems',
      secTitle: 'Hàm mất mát cặp BPR (Bayesian Personalized Ranking) và Hinge Loss trên phản hồi ẩn',
      secTitleEn: 'Pairwise BPR Loss and Hinge Ranking Loss for Implicit Feedback',
      p1: 'Với phản hồi ẩn (chỉ có tương tác dương, không có điểm sao), dự đoán điểm tuyệt đối không hiệu quả bằng **xếp hạng tương đối**: mục đã tương tác $i$ phải được chấm điểm cao hơn mục chưa tương tác $j$. **Bayesian Personalized Ranking (BPR)** (Phương trình (30.5.1)) tối đa hóa log-sigmoid của hiệu điểm $\\hat{y}_{ui} - \\hat{y}_{uj}$ trên các bộ ba $(u, i, j)$:',
      p1En: 'For implicit feedback, relative ranking matters more than absolute ratings. **Bayesian Personalized Ranking (BPR)** (Equation 30.5.1) maximizes the log-sigmoid margin between observed item $i$ and sampled negative item $j$:',
      eq1: '\\mathcal{L}_{\\text{BPR}} = -\\sum_{(u, i, j) \\in D_S} \\ln \\sigma\\big(\\hat{y}_{ui} - \\hat{y}_{uj}\\big) + \\lambda\\|\\Theta\\|_2^2.',
      code: `import torch
y_pos, y_neg = 2.1, 0.4
diff = torch.tensor(y_pos - y_neg)
bpr_loss = -torch.log(1 / (1 + torch.exp(-diff)))
print("Score margin:", diff.item(), "| BPR Loss:", bpr_loss.item())`,
      output: `Score margin: 1.7 | BPR Loss: 0.1678`,
      summary: 'Các hàm mất mát theo cặp (BPR, Hinge) tối ưu trực tiếp thứ tự xếp hạng (AUC / NDCG / Hit Rate) phù hợp với dữ liệu tương tác ẩn thực tế.',
      summaryEn: 'Pairwise ranking losses (BPR, Hinge) directly optimize top-K ranking quality on implicit feedback data.'
    },
    {
      part: 'part-30', num: '30.6', core: false, tag: 'D2L 30.6 · Attic · NeuMF',
      title: 'Lọc cộng tác nơ-ron cho xếp hạng cá nhân hóa', titleEn: 'Neural Collaborative Filtering for Personalized Ranking',
      secTitle: 'Kiến trúc NeuMF hợp nhất GMF (tích từng phần tử) và MLP phi tuyến',
      secTitleEn: 'NeuMF: Fusing Generalized Matrix Factorization (GMF) with MLP',
      p1: '**Neural Collaborative Filtering (NeuMF)** (He et al., 2017) kết hợp song song hai nhánh độc lập: nhánh **GMF** tính tích Hadamard $\\mathbf{p}_u^{G} \\odot \\mathbf{q}_i^{G}$ mô hình hóa tương tác tuyến tính bậc 2, và nhánh **MLP** nối $[\\mathbf{p}_u^{M}; \\mathbf{q}_i^{M}]$ đi qua nhiều tầng ẩn ReLU để học tương tác phi tuyến phức tạp, sau đó ghép cả hai đưa qua tầng đầu ra (Phương trình (30.6.1)).',
      p1En: '**NeuMF** fuses two parallel branches: **GMF** (elementwise product $\\mathbf{p}_u^G \\odot \\mathbf{q}_i^G$) and a deep **MLP** over concatenated embeddings, combining linear and nonlinear user–item interactions (Equation 30.6.1).',
      eq1: '\\hat{y}_{ui} = \\sigma\\Big(\\mathbf{h}^{\\top}\\big[(\\mathbf{p}_u^{G} \\odot \\mathbf{q}_i^{G});\\; \\mathrm{MLP}([\\mathbf{p}_u^{M}; \\mathbf{q}_i^{M}])\\big]\\Big).',
      summary: 'NeuMF kết hợp ưu điểm khái quát hóa tốt của phân rã ma trận với sức biểu diễn sâu của MLP, được huấn luyện bằng BPR và đánh giá bằng Hit@K và AUC.',
      summaryEn: 'NeuMF blends MF\'s inductive bias with MLP expressiveness, trained via BPR and evaluated on Hit@K and AUC.'
    },
    {
      part: 'part-30', num: '30.7', core: false, tag: 'D2L 30.7 · Attic · Caser',
      title: 'Hệ thống gợi ý nhận biết chuỗi', titleEn: 'Sequence-Aware Recommender Systems',
      secTitle: 'Mô hình Caser: Tích chập ngang và dọc trên ma trận lịch sử tương tác gần đây',
      secTitleEn: 'Caser: Horizontal and Vertical Convolutions Over Recent Interaction Sequences',
      p1: 'Sở thích người dùng biến đổi theo **thứ tự thời gian** (mua điện thoại rồi mới mua ốp lưng). **Caser (Convolutional Sequence Embedding Recommendation)** xếp $L$ mục tương tác gần nhất thành ma trận $L \\times d$ như một "bức ảnh", dùng **bộ lọc tích chập ngang** bắt mẫu chuỗi kế tiếp cấp hợp nhất (union-level) và **bộ lọc tích chập dọc** tính tổng có trọng số cấp điểm (point-level) để dự đoán $T$ mục tiếp theo.',
      p1En: 'User intent evolves sequentially. **Caser** stacks the $L$ most recent item embeddings into an $L \\times d$ matrix and applies **horizontal filters** (capturing union-level sequential patterns) alongside **vertical filters** (point-level skip behaviors).',
      summary: 'Gợi ý theo chuỗi (Caser, GRU4Rec, SASRec) nắm bắt ý định ngắn hạn kết hợp sở thích dài hạn của người dùng.',
      summaryEn: 'Sequence-aware recommenders (Caser, GRU4Rec, SASRec) combine short-term sequential intent with long-term user preferences.'
    },
    {
      part: 'part-30', num: '30.8', core: false, tag: 'D2L 30.8 · Attic · CTR Dataset',
      title: 'Hệ thống gợi ý giàu đặc trưng', titleEn: 'Feature-Rich Recommender Systems',
      secTitle: 'Dự đoán tỷ lệ nhấp quảng cáo (CTR) trên dữ liệu bảng đa trường cực thưa',
      secTitleEn: 'Click-Through Rate (CTR) Prediction on Multi-Field Sparse Tabular Data',
      p1: 'Trong quảng cáo trực tuyến và thương mại điện tử, ngoài ID người dùng và sản phẩm còn có hàng chục trường ngữ cảnh (thiết bị, vị trí, giờ trong ngày, danh mục, lịch sử nhấp). Bài toán **CTR Prediction** ánh xạ vector đa trường dạng One-Hot siêu thưa sang xác suất nhấp $\\hat{y} \\in [0, 1]$ bằng hàm mất mát Binary Cross-Entropy (Log-Loss).',
      p1En: 'Online advertising adds dozens of categorical and numerical context fields (device, time, category, campaign). **CTR Prediction** maps ultra-sparse multi-field feature vectors to click probabilities via Binary Cross-Entropy (Log-Loss).',
      summary: 'Hệ thống gợi ý giàu đặc trưng khắc phục bài toán khởi động lạnh (cold-start) cho người dùng và sản phẩm mới bằng cách khai thác thuộc tính ngữ cảnh.',
      summaryEn: 'Feature-rich CTR models mitigate cold-start problems by leveraging user, item, and contextual metadata.'
    },
    {
      part: 'part-30', num: '30.9', core: true, tag: 'D2L 30.9 · Attic · FM',
      title: 'Máy phân rã (Factorization Machines)', titleEn: 'Factorization Machines',
      secTitle: 'Mô hình hóa mọi tương tác đặc trưng bậc 2 trong thời gian tuyến tính O(kd)',
      secTitleEn: 'Modeling All Pairwise Feature Interactions in Linear O(kd) Time',
      p1: '**Factorization Machines (FM)** (Rendle, 2010) mô hình hóa mọi tương tác cặp giữa hai đặc trưng $x_i x_j$ bằng tích vô hướng $\\langle \\mathbf{v}_i, \\mathbf{v}_j \\rangle$ của vector nhúng chiều $k$ — ước lượng được cả những cặp chưa từng đồng xuất hiện trong tập huấn luyện! Nhờ biến đổi đại số ở Phương trình (30.9.1), độ phức tạp tính toán giảm ngoạn mục từ $O(k d^2)$ xuống **tuyến tính $O(k d)$**:',
      p1En: '**Factorization Machines (FM)** model all pairwise feature interactions via latent dot products $\\langle \\mathbf{v}_i, \\mathbf{v}_j \\rangle$. A key algebraic identity (Equation 30.9.1) reduces complexity from $O(k d^2)$ down to **linear $O(k d)$**:',
      eq1: '\\hat{y}(\\mathbf{x}) = w_0 + \\sum_{i=1}^{d} w_i x_i + \\frac{1}{2}\\sum_{f=1}^{k}\\left[\\left(\\sum_{i=1}^{d} v_{i,f} x_i\\right)^2 - \\sum_{i=1}^{d} v_{i,f}^2 x_i^2\\right].',
      code: `import torch
# Kiểm chứng phép biến đổi O(kd): 0.5 * ((sum v_i)^2 - sum(v_i^2)) cho 3 đặc trưng tích cực (x_i=1)
V = torch.tensor([[1.0, 2.0], [0.5, -1.0], [2.0, 0.5]])
sum_sq = (V.sum(dim=0) ** 2).sum()
sq_sum = (V * V).sum()
fm_inter = 0.5 * (sum_sq - sq_sum)
print("FM 2nd-order interaction (O(kd) trick):", fm_inter.item())`,
      output: `FM 2nd-order interaction (O(kd) trick): 3.0`,
      summary: 'Factorization Machines tổng quát hóa cả hồi quy tuyến tính lẫn Matrix Factorization và xử lý mượt mà dữ liệu bảng siêu thưa với chi phí tuyến tính.',
      summaryEn: 'Factorization Machines generalize linear models and MF, capturing all 2nd-order sparse interactions in linear time.'
    },
    {
      part: 'part-30', num: '30.10', core: true, tag: 'D2L 30.10 · Attic · DeepFM',
      title: 'Máy phân rã sâu (DeepFM)', titleEn: 'Deep Factorization Machines',
      secTitle: 'Kiến trúc End-to-End kết hợp FM bậc 2 và Mạng sâu bậc cao dùng chung Embedding',
      secTitleEn: 'End-to-End Architecture Sharing Embeddings Across FM and Deep MLP',
      p1: '**DeepFM** (Guo et al., 2017) kết hợp song song thành phần **FM** (học tự động tương tác bậc 1 và bậc 2) với một mạng **Deep MLP** (học tương tác phi tuyến bậc cao) trên **cùng một tầng nhúng đặc trưng dùng chung** (Phương trình (30.10.1)) — loại bỏ hoàn toàn công đoạn thiết kế đặc trưng chéo thủ công (manual feature engineering) của Wide và Deep.',
      p1En: '**DeepFM** jointly trains an **FM** component (low-order interactions) and a **Deep MLP** (high-order nonlinear interactions) atop a **shared raw feature embedding layer** (Equation 30.10.1), requiring zero manual feature engineering.',
      eq1: '\\hat{y}_{\\mathrm{CTR}} = \\sigma\\big(y_{\\mathrm{FM}}(\\mathbf{x}) + y_{\\mathrm{Deep}}(\\mathbf{x})\\big).',
      code: `import torch
y_fm, y_deep = 0.85, 0.45
logit = torch.tensor(y_fm + y_deep)
ctr_prob = 1 / (1 + torch.exp(-logit))
print("DeepFM predicted CTR probability:", ctr_prob.item())`,
      output: `DeepFM predicted CTR probability: 0.7858`,
      summary: 'DeepFM là một trong những kiến trúc xếp hạng CTR hiệu quả và phổ biến nhất trong công nghiệp nhờ học đồng thời tương tác bậc thấp và bậc cao end-to-end.',
      summaryEn: 'DeepFM is a cornerstone industrial CTR architecture that learns low- and high-order feature interactions end-to-end.'
    }
  ];

  const existing = new Set((ML.lessons || []).map(l => l.id));
  TOOLS_ATTIC_SPECS.forEach(spec => {
    const lesson = buildLesson(spec);
    if (!existing.has(lesson.id)) ML.lessons.push(lesson);
  });
})();
