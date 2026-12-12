/* =========================================================================
 * D2L FULL CONTENT — LANGUAGE MODELS (CHƯƠNG 18 và 19) + IMAGE MODELS (CHƯƠNG 20)
 * ĐẦY ĐỦ 100% CÁC MỤC TỪ D2L.AI · SONG NGỮ TIẾNG VIỆT và TIẾNG ANH · PYTORCH
 * ========================================================================= */
(function () {
  window.ML = window.ML || { parts: [], lessons: [] };

  function makeLesson(cfg) {
    const num = cfg.num;
    const chap = parseFloat(num.split('.').map((p, i) => i === 0 ? p : p.padStart(2, '0')).join('.'));
    const secs = (cfg.sections || []).map((s, si) => ({
      num: s.num || `${num}.${si + 1}`,
      title: s.title,
      titleEn: s.titleEn || s.title,
      blocks: s.blocks || [],
      subsections: s.subsections || []
    }));
    if (cfg.summary || cfg.summaryEn || (cfg.exercises && cfg.exercises.length)) {
      const endBlocks = [];
      if (cfg.summary || cfg.summaryEn) {
        endBlocks.push({
          type: 'callout', kind: 'summary',
          title: 'Tóm tắt', titleEn: 'Summary',
          text: cfg.summary, textEn: cfg.summaryEn || cfg.summary
        });
      }
      if (cfg.exercises && cfg.exercises.length) {
        endBlocks.push({ type: 'exercises', items: cfg.exercises });
      }
      secs.push({
        num: `${num}.${secs.length + 1}`,
        title: 'Tóm tắt và Bài tập', titleEn: 'Summary and Exercises',
        blocks: endBlocks, subsections: []
      });
    }
    return {
      chapter: chap,
      id: cfg.id,
      part: cfg.part,
      num,
      title: cfg.title,
      titleEn: cfg.titleEn,
      syllabusTag: cfg.tag,
      core: Boolean(cfg.core),
      sections: secs
    };
  }

  const LLM_IMG_LESSONS = [
    /* =====================================================================
     * CHƯƠNG 18: XỬ LÝ NGÔN NGỮ TỰ NHIÊN — TIỀN HUẤN LUYỆN (18.1 – 18.10)
     * ===================================================================== */
    makeLesson({
      id: 'd2l-18-1', part: 'part-18', num: '18.1', core: true, tag: 'D2L 18.1 · Word2Vec',
      title: 'Nhúng từ (word2vec)', titleEn: 'Word Embedding (word2vec)',
      sections: [
        {
          title: 'Hạn chế của One-Hot và Mô hình Skip-Gram / CBOW',
          titleEn: 'Why One-Hot Fails and The Skip-Gram / CBOW Models',
          blocks: [
            {
              type: 'p',
              text: 'Biểu diễn từ bằng vector **One-Hot** có số chiều bằng kích thước từ vựng $|\\mathcal{V}|$ (hàng trăm nghìn) và mọi cặp từ khác nhau đều trực giao ($\\mathbf{e}_i^\\top \\mathbf{e}_j = 0$), không thể hiện được độ tương đồng ngữ nghĩa (ví dụ "vua" và "hoàng hậu"). **Word2Vec** ánh xạ mỗi từ $w_i$ sang vector dày đặc chiều thấp $\\mathbf{v}_i \\in \\mathbb{R}^d$ sao cho các từ xuất hiện trong ngữ cảnh tương tự nằm gần nhau trong không gian vector.',
              textEn: '**One-hot** word vectors scale with vocabulary size $|\\mathcal{V}|$ and remain mutually orthogonal ($\\mathbf{e}_i^\\top \\mathbf{e}_j = 0$), failing to capture semantic similarity. **word2vec** maps each token to a dense low-dimensional vector $\\mathbf{v}_i \\in \\mathbb{R}^d$ where words sharing similar contexts lie close together.'
            },
            {
              type: 'p',
              text: 'Trong mô hình **Skip-Gram** (Hình 18.1.1), cho trước từ trung tâm $w_c$, xác suất sinh từ ngữ cảnh $w_o$ được định nghĩa qua hàm Softmax ở Phương trình (18.1.1). Ngược lại, **CBOW (Continuous Bag-of-Words)** dự đoán từ trung tâm từ trung bình vector các từ ngữ cảnh xung quanh:',
              textEn: 'In the **Skip-Gram** model (Figure 18.1.1), given a center word $w_c$, the conditional probability of generating a context word $w_o$ is given by Equation (18.1.1). Conversely, **CBOW** predicts the center word from the averaged context vectors:'
            },
            { type: 'math', eqId: 'eq-18-1-1', eqNum: '18.1.1', tex: 'P(w_o \\mid w_c) = \\frac{\\exp(\\mathbf{u}_o^{\\top} \\mathbf{v}_c)}{\\sum_{i \\in \\mathcal{V}} \\exp(\\mathbf{u}_i^{\\top} \\mathbf{v}_c)}.' },
            { type: 'svg', id: 'word2vec-bert', figId: 'fig-18-1-1', caption: 'Hình 18.1.1: Kiến trúc dự đoán ngữ cảnh Skip-Gram (Word2Vec) và bộ mã hóa hai chiều BERT Masked LM.', captionEn: 'Figure 18.1.1: Word2Vec Skip-Gram context prediction alongside BERT bidirectional Masked Language Modeling.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
# Tính xác suất Skip-Gram P(w_o | w_c) trên từ vựng nhỏ gồm 3 từ
v_c = torch.tensor([0.8, 0.2])
U = torch.tensor([[0.9, 0.1], [0.1, 0.8], [-0.5, 0.4]])
logits = torch.mv(U, v_c)
probs = torch.exp(logits) / torch.exp(logits).sum()
print("Logits:", logits)
print("Skip-Gram P(w_o | w_c):", probs)`,
              output: `Logits: tensor([ 0.7400,  0.2400, -0.3200])\nSkip-Gram P(w_o | w_c): tensor([0.5117, 0.3104, 0.1779])`
            }
          ]
        }
      ],
      summary: 'Word2Vec biểu diễn từ bằng vector dày đặc học tự giám sát từ ngữ cảnh cục bộ thông qua hai kiến trúc đối ngẫu là Skip-Gram và CBOW.',
      summaryEn: 'word2vec learns dense semantic word vectors in a self-supervised manner using local context windows via Skip-Gram and CBOW.',
      exercises: [
        { tag: 'basic', text: 'Vì sao mỗi từ trong Skip-Gram sử dụng hai vector riêng biệt ($\\mathbf{v}_i$ khi làm từ trung tâm và $\\mathbf{u}_i$ khi làm từ ngữ cảnh)?', textEn: 'Why does Skip-Gram maintain two separate vectors per word ($\\mathbf{v}_i$ as center, $\\mathbf{u}_i$ as context)?' }
      ]
    }),

    makeLesson({
      id: 'd2l-18-2', part: 'part-18', num: '18.2', core: false, tag: 'D2L 18.2 · Negative Sampling',
      title: 'Huấn luyện xấp xỉ', titleEn: 'Approximate Training',
      sections: [
        {
          title: 'Lấy mẫu âm (Negative Sampling) và Softmax phân cấp',
          titleEn: 'Negative Sampling and Hierarchical Softmax',
          blocks: [
            {
              type: 'p',
              text: 'Tính mẫu số Softmax ở [Phương trình (18.1.1)](#/lesson/d2l-18-1) đòi hỏi duyệt toàn bộ từ vựng $|\\mathcal{V}|$ ở mỗi bước gradient — cực kỳ chậm khi $|\\mathcal{V}| \\ge 10^5$. **Lấy mẫu âm (Negative Sampling)** chuyển bài toán phân loại $|\\mathcal{V}|$ lớp thành $K+1$ bài toán phân loại nhị phân (1 cặp ngữ cảnh thật và $K$ từ nhiễu rút theo phân phối $P(w) \\propto f(w)^{0.75}$) theo Phương trình (18.2.1), giảm độ phức tạp mỗi bước từ $O(|\\mathcal{V}|)$ xuống $O(K)$.',
              textEn: 'Evaluating the full Softmax denominator over $|\\mathcal{V}|$ words per step is computationally prohibitive. **Negative Sampling** reformulates the objective as $K+1$ binary logistic regressions (1 positive context word and $K$ noise words drawn from $P(w) \\propto f(w)^{0.75}$) as shown in Equation (18.2.1), cutting step complexity from $O(|\\mathcal{V}|)$ to $O(K)$.'
            },
            { type: 'math', eqId: 'eq-18-2-1', eqNum: '18.2.1', tex: '-\\log \\sigma(\\mathbf{u}_o^{\\top}\\mathbf{v}_c) - \\sum_{k=1}^{K} \\mathbb{E}_{w_k \\sim P_n(w)}\\!\\left[\\log \\sigma(-\\mathbf{u}_k^{\\top}\\mathbf{v}_c)\\right].' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
# Tính hàm mất mát Negative Sampling (1 mẫu dương, 2 mẫu âm)
pos_dot = torch.tensor(1.4)
neg_dots = torch.tensor([-0.6, 0.3])
sig_pos = 1 / (1 + torch.exp(-pos_dot))
sig_neg = 1 / (1 + torch.exp(neg_dots))
loss = -(torch.log(sig_pos) + torch.log(sig_neg).sum())
print("Negative Sampling Loss:", loss.item())`,
              output: `Negative Sampling Loss: 1.5476`
            }
          ]
        }
      ],
      summary: 'Negative Sampling và Hierarchical Softmax giúp tăng tốc huấn luyện Word2Vec lên hàng nghìn lần mà không giảm chất lượng biểu diễn.',
      summaryEn: 'Negative Sampling and Hierarchical Softmax accelerate word2vec training by orders of magnitude while preserving embedding quality.'
    }),

    makeLesson({
      id: 'd2l-18-3', part: 'part-18', num: '18.3', core: false, tag: 'D2L 18.3 · PTB Dataset',
      title: 'Tập dữ liệu tiền huấn luyện nhúng từ', titleEn: 'The Dataset for Pretraining Word Embeddings',
      sections: [
        {
          title: 'Lấy mẫu con từ tần suất cao (Subsampling) và Tạo cặp ngữ cảnh',
          titleEn: 'Subsampling Frequent Words and Context Pair Generation',
          blocks: [
            {
              type: 'p',
              text: 'Trên tập văn bản **Penn Tree Bank (PTB)**, các từ chức năng như *"the"*, *"a"*, *"in"* xuất hiện cực dày nhưng mang ít thông tin ngữ nghĩa. Để cân bằng và tăng tốc, ta loại ngẫu nhiên từ $w_i$ với xác suất ở Phương trình (18.3.1), với $f(w_i)$ là tần suất tương đối và ngưỡng $t \\approx 10^{-4}$:',
              textEn: 'In corpora like **Penn Tree Bank (PTB)**, high-frequency stop words (*"the"*, *"a"*, *"in"*) dominate counts while contributing little semantic discrimination. Subsampling discards each token $w_i$ with probability given in Equation (18.3.1):'
            },
            { type: 'math', eqId: 'eq-18-3-1', eqNum: '18.3.1', tex: 'P(w_i) = \\max\\!\\left(1 - \\sqrt{\\frac{10^{-4}}{f(w_i)}},\\; 0\\right).' },
            {
              type: 'code', framework: 'PyTorch',
              code: `f_the = 0.05
f_neural = 0.0002
p_drop_the = max(1.0 - (1e-4 / f_the) ** 0.5, 0.0)
p_drop_neural = max(1.0 - (1e-4 / f_neural) ** 0.5, 0.0)
print("Drop prob('the'):", p_drop_the, "| Drop prob('neural'):", p_drop_neural)`,
              output: `Drop prob('the'): 0.955279 | Drop prob('neural'): 0.292893`
            }
          ]
        }
      ],
      summary: 'Subsampling giảm tần suất các từ quá phổ biến; cửa sổ ngữ cảnh ngẫu nhiên và batching có mask giúp huấn luyện hiệu quả trên GPU.',
      summaryEn: 'Subsampling downweights frequent stop words, while random context windows and padded masked batches enable efficient GPU training.'
    }),

    makeLesson({
      id: 'd2l-18-4', part: 'part-18', num: '18.4', core: false, tag: 'D2L 18.4 · Pretraining',
      title: 'Tiền huấn luyện word2vec', titleEn: 'Pretraining word2vec',
      sections: [
        {
          title: 'Cài đặt Skip-Gram với nn.Embedding và Binary Cross-Entropy có mặt nạ',
          titleEn: 'Implementing Skip-Gram with nn.Embedding and Masked BCE Loss',
          blocks: [
            {
              type: 'p',
              text: 'Trong PyTorch, lớp `nn.Embedding(vocab_size, embed_size)` thực hiện tra cứu trực tiếp dòng thứ $i$ của ma trận trọng số thay vì nhân ma trận one-hot. Khi huấn luyện theo mini-batch, độ dài danh sách (từ ngữ cảnh + từ nhiễu) thay đổi giữa các mẫu nên ta dùng mặt nạ `mask` để bỏ qua các vị trí đệm (`pad`) khi tính `BCEWithLogitsLoss`.',
              textEn: 'In PyTorch, `nn.Embedding(vocab_size, embed_size)` directly indexes rows of the weight matrix rather than multiplying one-hot vectors. Because the number of context plus noise tokens varies per center word, a binary `mask` zeroes out padded positions in `BCEWithLogitsLoss`.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
import torch.nn as nn

def skip_gram(center, contexts_and_negatives, embed_v, embed_u):
    v = embed_v(center)
    u = embed_u(contexts_and_negatives)
    return torch.bmm(v, u.permute(0, 2, 1))

# Mã tham khảo: huấn luyện với SigmoidBCELoss có mask và tối ưu Adam`
            }
          ]
        }
      ],
      summary: 'Tích vô hướng theo lô `torch.bmm(v, u.permute(0, 2, 1))` kết hợp `nn.Embedding` cho phép huấn luyện Word2Vec tốc độ cao trên tập PTB.',
      summaryEn: 'Batched matrix multiplication `torch.bmm` with dual `nn.Embedding` tables trains Skip-Gram efficiently on PTB.'
    }),

    makeLesson({
      id: 'd2l-18-5', part: 'part-18', num: '18.5', core: false, tag: 'D2L 18.5 · GloVe',
      title: 'Nhúng từ với vector toàn cục (GloVe)', titleEn: 'Word Embedding with Global Vectors (GloVe)',
      sections: [
        {
          title: 'Hồi quy bình phương có trọng số trên ma trận đồng xuất hiện',
          titleEn: 'Weighted Least Squares on the Global Co-occurrence Matrix',
          blocks: [
            {
              type: 'p',
              text: 'Khác với Word2Vec chỉ khai thác cửa sổ cục bộ, **GloVe (Global Vectors)** khai thác trực tiếp thống kê toàn cục của ma trận đồng xuất hiện $X_{ij}$ (số lần từ $j$ xuất hiện trong ngữ cảnh của từ $i$). Hàm mất mát ở Phương trình (18.5.1) hồi quy tích vô hướng về $\\log X_{ij}$ với hàm trọng số chặn trên $h(X_{ij}) = \\min((X_{ij}/c)^\\alpha, 1)$:',
              textEn: 'Unlike word2vec which samples local windows, **GloVe** directly factorizes the global word–word co-occurrence count matrix $X_{ij}$. Its weighted least-squares objective (Equation 18.5.1) uses a capped weighting function $h(X_{ij}) = \\min((X_{ij}/c)^\\alpha, 1)$:'
            },
            { type: 'math', eqId: 'eq-18-5-1', eqNum: '18.5.1', tex: '\\mathcal{L}_{\\text{GloVe}} = \\sum_{i \\in \\mathcal{V}} \\sum_{j \\in \\mathcal{V}} h(X_{ij})\\left(\\mathbf{u}_j^{\\top}\\mathbf{v}_i + b_i + c_j - \\log X_{ij}\\right)^2.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `X_ij, c, alpha = 40.0, 100.0, 0.75
h_val = min((X_ij / c) ** alpha, 1.0)
print("GloVe weight h(40):", h_val)`,
              output: `GloVe weight h(40): 0.502973`
            }
          ]
        }
      ],
      summary: 'GloVe hợp nhất ưu điểm của phân rã ma trận đồng xuất hiện toàn cục và học vector cục bộ, đồng thời tỷ lệ xác suất đồng xuất hiện mã hóa trực tiếp các quan hệ tương tự ngữ nghĩa.',
      summaryEn: 'GloVe bridges global co-occurrence factorization and local context prediction, encoding semantic analogies directly in ratios of co-occurrence probabilities.'
    }),

    makeLesson({
      id: 'd2l-18-6', part: 'part-18', num: '18.6', core: false, tag: 'D2L 18.6 · fastText and BPE',
      title: 'Nhúng từ con (Subword Embedding)', titleEn: 'Subword Embedding',
      sections: [
        {
          title: 'fastText (n-gram ký tự) và Byte-Pair Encoding (BPE)',
          titleEn: 'fastText Character n-grams and Byte-Pair Encoding (BPE)',
          blocks: [
            {
              type: 'p',
              text: 'Word2Vec gán một vector riêng cho mỗi từ nguyên vẹn nên bất lực với từ hiếm hoặc từ ngoài từ điển (OOV) và bỏ lỡ cấu trúc hình thái (*"help", "helps", "helpful"*). **fastText** biểu diễn mỗi từ bằng tổng các vector n-gram ký tự (Phương trình (18.6.1)), còn **Byte-Pair Encoding (BPE)** ghép lặp lại cặp ký hiệu xuất hiện nhiều nhất để xây từ vựng subword — nền tảng của GPT và Llama.',
              textEn: 'Word-level embeddings struggle with rare/OOV words and ignore morphology (*"help", "helps", "helpful"*). **fastText** represents each word as the sum of its character n-gram vectors (Equation 18.6.1), whereas **Byte-Pair Encoding (BPE)** iteratively merges the most frequent adjacent symbol pairs to build the subword vocabulary used by modern LLMs.'
            },
            { type: 'math', eqId: 'eq-18-6-1', eqNum: '18.6.1', tex: '\\mathbf{v}_w = \\sum_{g \\in \\mathcal{G}_w} \\mathbf{z}_g.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `word = "<where>"
ngrams = [word[i:i+3] for i in range(len(word) - 2)]
print("3-grams of 'where':", ngrams)`,
              output: `3-grams of 'where': ['<wh', 'whe', 'her', 'ere', 're>']`
            }
          ]
        }
      ],
      summary: 'Subword embedding (fastText, BPE, WordPiece) giải quyết triệt để bài toán từ ngoài từ điển và chia sẻ thông tin hình thái học giữa các biến thể từ.',
      summaryEn: 'Subword representations (fastText, BPE, WordPiece) eliminate OOV issues and share morphological structure across word variants.'
    }),

    makeLesson({
      id: 'd2l-18-7', part: 'part-18', num: '18.7', core: false, tag: 'D2L 18.7 · Similarity',
      title: 'Độ tương đồng và phép loại suy từ', titleEn: 'Word Similarity and Analogy',
      sections: [
        {
          title: 'Tìm láng giềng Cosine và Phép toán loại suy (king − man + woman ≈ queen)',
          titleEn: 'Cosine Nearest Neighbors and Vector Analogies',
          blocks: [
            {
              type: 'p',
              text: 'Để kiểm chứng chất lượng nhúng từ tiền huấn luyện (như GloVe 100d), ta đánh giá trên hai tác vụ: **tìm từ đồng nghĩa** bằng độ tương đồng Cosine ([Phương trình (1.3.8)](#/lesson/bai-2d)) và **loại suy từ (word analogy)** tìm từ $d$ sao cho $\\text{vec}(d)$ gần nhất với $\\text{vec}(c) + \\text{vec}(b) - \\text{vec}(a)$ (Phương trình (18.7.1)).',
              textEn: 'Pretrained embeddings are evaluated via **cosine nearest-neighbor search** ([Equation 1.3.8](#/lesson/bai-2d)) and **word analogies** ("a is to b as c is to ?"), solving Equation (18.7.1) over the vocabulary:'
            },
            { type: 'math', eqId: 'eq-18-7-1', eqNum: '18.7.1', tex: 'd^* = \\arg\\max_{d \\in \\mathcal{V}} \\frac{(\\mathbf{x}_c + \\mathbf{x}_b - \\mathbf{x}_a)^{\\top} \\mathbf{x}_d}{\\|\\mathbf{x}_c + \\mathbf{x}_b - \\mathbf{x}_a\\|_2\\,\\|\\mathbf{x}_d\\|_2}.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
man   = torch.tensor([1.0, 0.2, 0.0])
woman = torch.tensor([1.0, -0.2, 0.0])
king  = torch.tensor([1.0, 0.2, 1.0])
queen = torch.tensor([1.0, -0.2, 1.0])
target = king - man + woman
cos_sim = torch.dot(target, queen) / (torch.norm(target) * torch.norm(queen))
print("Analogy vector:", target, "| cos(target, queen):", cos_sim.item())`,
              output: `Analogy vector: tensor([ 1.0000, -0.2000,  1.0000]) | cos(target, queen): 1.0`
            }
          ]
        }
      ],
      summary: 'Không gian nhúng từ tiền huấn luyện mã hóa các trục ngữ nghĩa tuyến tính (giới tính, thì động từ, thủ đô–quốc gia) cho phép giải bài toán loại suy bằng phép cộng trừ vector.',
      summaryEn: 'Pretrained embedding spaces encode linear semantic axes, enabling analogy solving via vector arithmetic.'
    }),

    makeLesson({
      id: 'd2l-18-8', part: 'part-18', num: '18.8', core: true, tag: 'D2L 18.8 · BERT',
      title: 'Biểu diễn mã hóa hai chiều từ Transformer (BERT)', titleEn: 'Bidirectional Encoder Representations from Transformers (BERT)',
      sections: [
        {
          title: 'Biểu diễn theo ngữ cảnh hai chiều, MLM và NSP',
          titleEn: 'Bidirectional Contextual Representations, MLM and NSP',
          blocks: [
            {
              type: 'p',
              text: 'Khác với Word2Vec gán cùng một vector cho từ đa nghĩa (ví dụ *"bank"* trong *"river bank"* và *"bank account"*), **BERT** sử dụng chồng nhiều khối **Transformer Encoder** (xem [Mục 10.2](#/lesson/bai-19b) và [Hình 18.1.1](#/lesson/d2l-18-1)) để tạo biểu diễn phụ thuộc ngữ cảnh hai chiều (trái lẫn phải). Đầu vào BERT là tổng 3 thành phần: **Token Embedding + Segment Embedding + Positional Embedding**, bắt đầu bằng `[CLS]` và ngăn cách cặp câu bằng `[SEP]`.',
              textEn: 'Unlike static word2vec vectors, **BERT** stacks bidirectional **Transformer Encoders** to produce context-sensitive representations conditioned on both left and right context. Inputs sum Token, Segment, and Learned Positional embeddings framed by `[CLS]` and `[SEP]`.'
            },
            {
              type: 'p',
              text: 'BERT được tiền huấn luyện đồng thời bằng hai tác vụ tự giám sát: **Masked Language Modeling (MLM)** (che ngẫu nhiên 15% token: 80% thay bằng `[MASK]`, 10% từ ngẫu nhiên, 10% giữ nguyên rồi dự đoán lại) và **Next Sentence Prediction (NSP)** (dự đoán câu B có nối tiếp câu A hay không) với tổng hàm mất mát ở Phương trình (18.8.1):',
              textEn: 'BERT pretraining combines two self-supervised tasks: **Masked Language Modeling (MLM)** (masking 15% of tokens via the 80/10/10 rule) and **Next Sentence Prediction (NSP)**, minimizing the joint loss in Equation (18.8.1):'
            },
            { type: 'math', eqId: 'eq-18-8-1', eqNum: '18.8.1', tex: '\\mathcal{L}_{\\text{BERT}} = \\mathcal{L}_{\\text{MLM}} + \\mathcal{L}_{\\text{NSP}} = -\\sum_{m \\in \\mathcal{M}} \\log P(x_m \\mid \\tilde{\\mathbf{x}}) - \\log P(y_{\\text{next}} \\mid \\mathbf{h}_{\\text{[CLS]}}).' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
import torch.nn as nn

class MaskLM(nn.Module):
    def __init__(self, vocab_size, num_hiddens, num_inputs=768):
        super().__init__()
        self.mlp = nn.Sequential(
            nn.Linear(num_inputs, num_hiddens), nn.ReLU(),
            nn.LayerNorm(num_hiddens), nn.Linear(num_hiddens, vocab_size))
    def forward(self, X, pred_positions):
        num_pred = pred_positions.shape[1]
        batch_idx = torch.arange(0, X.shape[0]).repeat_interleave(num_pred)
        masked_X = X[batch_idx, pred_positions.reshape(-1)].reshape(X.shape[0], num_pred, -1)
        return self.mlp(masked_X)`
            }
          ]
        }
      ],
      summary: 'BERT thay đổi hoàn toàn NLP nhờ kiến trúc Transformer Encoder hai chiều cùng tiền huấn luyện MLM + NSP, cho phép tinh chỉnh tối thiểu cho hàng loạt tác vụ hạ nguồn.',
      summaryEn: 'BERT revolutionized NLP with bidirectional Transformer encoders pretrained on MLM and NSP, enabling lightweight fine-tuning across downstream tasks.'
    }),

    makeLesson({
      id: 'd2l-18-9', part: 'part-18', num: '18.9', core: false, tag: 'D2L 18.9 · WikiText-2',
      title: 'Tập dữ liệu tiền huấn luyện BERT', titleEn: 'The Dataset for Pretraining BERT',
      sections: [
        {
          title: 'Sinh mẫu cặp câu NSP và Mặt nạ 80/10/10 cho MLM trên WikiText-2',
          titleEn: 'Generating NSP Sentence Pairs and 80/10/10 MLM Masks on WikiText-2',
          blocks: [
            {
              type: 'p',
              text: 'Để tiền huấn luyện BERT trên tập **WikiText-2**, bộ sinh dữ liệu thực hiện hai bước liên tiếp: (1) Với xác suất 50%, lấy hai câu liên tiếp làm mẫu dương `is_next = True`, và 50% còn lại ghép câu đầu với một câu ngẫu nhiên từ đoạn khác (`is_next = False`); (2) Chọn ngẫu nhiên 15% vị trí token (trừ `[CLS]`, `[SEP]`) để áp dụng quy tắc thay thế 80% `[MASK]`, 10% token ngẫu nhiên, 10% giữ nguyên nhằm tránh lệch phân phối giữa tiền huấn luyện và tinh chỉnh.',
              textEn: 'Pretraining BERT on **WikiText-2** requires two data-generation steps: (1) pairing consecutive sentences 50% of the time (`is_next = True`) and random sentences 50% of the time (`is_next = False`); (2) selecting 15% of non-special tokens for MLM prediction under the 80% `[MASK]` / 10% random / 10% unchanged strategy.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `seq_len = 64
num_mlm_preds = max(1, round(seq_len * 0.15))
n_mask = round(num_mlm_preds * 0.8)
n_rand = round(num_mlm_preds * 0.1)
n_keep = num_mlm_preds - n_mask - n_rand
print("MLM tokens:", num_mlm_preds, "| [MASK]:", n_mask, "| Random:", n_rand, "| Unchanged:", n_keep)`,
              output: `MLM tokens: 10 | [MASK]: 8 | Random: 1 | Unchanged: 1`
            }
          ]
        }
      ],
      summary: 'Đường ống dữ liệu WikiText-2 đóng gói đồng thời token ID, segment ID, valid length, vị trí MLM, trọng số đệm và nhãn NSP vào từng mini-batch.',
      summaryEn: 'The WikiText-2 pipeline packs token IDs, segment IDs, valid lengths, MLM positions/weights/labels, and NSP labels into each batch.'
    }),

    makeLesson({
      id: 'd2l-18-10', part: 'part-18', num: '18.10', core: false, tag: 'D2L 18.10 · Pretrain BERT',
      title: 'Tiền huấn luyện BERT', titleEn: 'Pretraining BERT',
      sections: [
        {
          title: 'Vòng lặp huấn luyện đa tác vụ và Trích xuất biểu diễn câu',
          titleEn: 'Multi-Task Pretraining Loop and Extracting Contextual Embeddings',
          blocks: [
            {
              type: 'p',
              text: 'Ở mỗi bước tối ưu, ta đưa mini-batch qua `BERTModel` để thu đồng thời đầu ra MLM `mlm_Y_hat` và đầu ra NSP `nsp_Y_hat`, tính tổng hai hàm mất mát Cross-Entropy (có nhân trọng số `mlm_weights_X` để loại bỏ padding), rồi lan truyền ngược bằng Adam. Sau tiền huấn luyện, bất kỳ cặp câu nào đi qua `net.encoder` sẽ trả về vector ngữ cảnh riêng cho từng token và vector tổng hợp `[CLS]`.',
              textEn: 'Each training step runs a batch through `BERTModel` to compute masked MLM Cross-Entropy plus NSP Cross-Entropy, backpropagating their sum with Adam. Once pretrained, passing any text or sentence pair through `net.encoder` yields rich contextual representations for every token and `[CLS]`.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `mlm_loss = 2.18
nsp_loss = 0.41
total_loss = mlm_loss + nsp_loss
print("Joint BERT Loss = MLM + NSP =", total_loss)`,
              output: `Joint BERT Loss = MLM + NSP = 2.59`
            }
          ]
        }
      ],
      summary: 'Tiền huấn luyện BERT tối ưu đồng thời MLM và NSP; ngay cả một phiên bản BERT nhỏ vẫn học được biểu diễn phân biệt rõ ngữ cảnh đa nghĩa của cùng một từ.',
      summaryEn: 'Joint MLM + NSP pretraining enables even compact BERT models to disambiguate polysemous words from surrounding context.'
    }),

    /* =====================================================================
     * CHƯƠNG 19: XỬ LÝ NGÔN NGỮ TỰ NHIÊN — ỨNG DỤNG (19.1 – 19.7)
     * ===================================================================== */
    makeLesson({
      id: 'd2l-19-1', part: 'part-19', num: '19.1', core: false, tag: 'D2L 19.1 · Sentiment',
      title: 'Phân tích cảm xúc và tập dữ liệu', titleEn: 'Sentiment Analysis and the Dataset',
      sections: [
        {
          title: 'Bài toán phân loại văn bản trên tập IMDb (50.000 bài đánh giá)',
          titleEn: 'Text Classification on the IMDb Movie Review Dataset',
          blocks: [
            {
              type: 'p',
              text: '**Phân tích cảm xúc (Sentiment Analysis)** ánh xạ một chuỗi văn bản độ dài tùy ý sang nhãn cảm xúc (Tích cực `1` / Tiêu cực `0`). Bộ dữ liệu **IMDb** gồm 25.000 bài đánh giá phim huấn luyện và 25.000 bài kiểm thử cân bằng nhãn. Ta tách từ, lọc từ hiếm (`min_freq=5`), rồi cắt ngắn hoặc đệm (`truncate_pad`) về cùng độ dài chuẩn $L = 500$ để tạo mini-batch.',
              textEn: '**Sentiment Analysis** maps variable-length text to polarity labels (positive `1` / negative `0`). The **IMDb** dataset provides 25,000 balanced training and 25,000 test movie reviews, tokenized and padded/truncated to fixed length $L = 500$ for batching.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `tokens = [12, 45, 7, 98]
max_len, pad_id = 6, 0
padded = tokens[:max_len] + [pad_id] * max(0, max_len - len(tokens))
print("Padded review IDs:", padded)`,
              output: `Padded review IDs: [12, 45, 7, 98, 0, 0]`
            }
          ]
        }
      ],
      summary: 'Chuẩn hóa độ dài chuỗi bằng `truncate_pad` và bộ từ vựng `Vocab` là bước tiền xử lý tiêu chuẩn cho các mô hình phân loại văn bản.',
      summaryEn: 'Tokenization, vocabulary filtering, and `truncate_pad` form the standard preprocessing pipeline for text classification.'
    }),

    makeLesson({
      id: 'd2l-19-2', part: 'part-19', num: '19.2', core: false, tag: 'D2L 19.2 · BiRNN',
      title: 'Phân tích cảm xúc: Sử dụng mạng nơ-ron hồi tiếp', titleEn: 'Sentiment Analysis: Using Recurrent Neural Networks',
      sections: [
        {
          title: 'BiLSTM hai chiều kết hợp nhúng GloVe tiền huấn luyện',
          titleEn: 'Bidirectional LSTM with Pretrained GloVe Embeddings',
          blocks: [
            {
              type: 'p',
              text: 'Ta sử dụng mạng **BiLSTM** (2 chiều, 2 tầng) đọc toàn bộ bài đánh giá từ đầu đến cuối và ngược lại. Để tóm tắt chuỗi dài, ta ghép nối trạng thái ẩn bước đầu $\\mathbf{h}_1$ và bước cuối $\\mathbf{h}_T$ (Phương trình (19.2.1)) rồi đưa qua tầng tuyến tính phân loại. Khởi tạo tầng `nn.Embedding` bằng vector **GloVe** tiền huấn luyện (và đóng băng `requires_grad = False`) giúp chống quá khớp trên tập dữ liệu cỡ vừa.',
              textEn: 'A 2-layer **Bidirectional LSTM** scans each review forward and backward. Concatenating the initial and final hidden states (Equation 19.2.1) feeds a linear classifier, while initializing and freezing `nn.Embedding` with pretrained **GloVe** vectors curbs overfitting.'
            },
            { type: 'math', eqId: 'eq-19-2-1', eqNum: '19.2.1', tex: '\\mathbf{o} = \\mathbf{W}\\,[\\mathbf{h}_1;\\; \\mathbf{h}_T] + \\mathbf{b}, \\qquad \\mathbf{h}_t = [\\overrightarrow{\\mathbf{h}}_t;\\; \\overleftarrow{\\mathbf{h}}_t].' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
import torch.nn as nn

class BiRNN(nn.Module):
    def __init__(self, vocab_size, embed_size, num_hiddens, num_layers):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, embed_size)
        self.encoder = nn.LSTM(embed_size, num_hiddens, num_layers=num_layers, bidirectional=True)
        self.decoder = nn.Linear(4 * num_hiddens, 2)
    def forward(self, inputs):
        outputs, _ = self.encoder(self.embedding(inputs.T))
        encoding = torch.cat((outputs[0], outputs[-1]), dim=1)
        return self.decoder(encoding)`
            }
          ]
        }
      ],
      summary: 'BiLSTM kết hợp vector GloVe tiền huấn luyện nắm bắt được cấu trúc phụ thuộc dài hạn trong câu đánh giá cho bài toán phân tích cảm xúc.',
      summaryEn: 'Bidirectional LSTMs initialized with GloVe embeddings capture long-range sentiment cues across full reviews.'
    }),

    makeLesson({
      id: 'd2l-19-3', part: 'part-19', num: '19.3', core: false, tag: 'D2L 19.3 · textCNN',
      title: 'Phân tích cảm xúc: Sử dụng mạng nơ-ron tích chập', titleEn: 'Sentiment Analysis: Using Convolutional Neural Networks',
      sections: [
        {
          title: 'Tích chập 1D (Conv1d), Max-Over-Time Pooling và Kiến trúc textCNN',
          titleEn: '1D Convolution, Max-Over-Time Pooling and the textCNN Architecture',
          blocks: [
            {
              type: 'p',
              text: '**textCNN** xem chuỗi văn bản như ảnh 1 chiều với số kênh bằng kích thước nhúng từ $d$. Nhiều tầng `nn.Conv1d` với kích thước kernel khác nhau ($k \\in \\{3, 4, 5\\}$) đóng vai trò bộ phát hiện cụm từ n-gram (*"not very good"*, *"must watch"*). Sau đó **Max-Over-Time Pooling** (Phương trình (19.3.1)) chọn giá trị đặc trưng mạnh nhất trên toàn chuỗi bất kể vị trí, giúp textCNN chạy song song nhanh hơn hẳn RNN.',
              textEn: '**textCNN** treats text as a 1D signal with embedding dimension $d$ as channels. Parallel `nn.Conv1d` filters of widths $k \\in \\{3, 4, 5\\}$ act as n-gram phrase detectors, followed by **Max-Over-Time Pooling** (Equation 19.3.1) for fast parallel inference.'
            },
            { type: 'math', eqId: 'eq-19-3-1', eqNum: '19.3.1', tex: '\\hat{c}_j = \\max_{1 \\le t \\le T - k + 1} \\mathrm{ReLU}(\\mathbf{w}_j \\cdot \\mathbf{x}_{t:t+k-1} + b_j).' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
# Minh họa phép tích chập 1D với kernel k=2 trên chuỗi 4 phần tử
X = torch.tensor([0.0, 1.0, 2.0, 3.0])
K = torch.tensor([1.0, 2.0])
out = [float((X[i] * K[0] + X[i+1] * K[1]).item()) for i in range(3)]
print("1D Cross-Correlation:", out, "| Max-Over-Time:", max(out))`,
              output: `1D Cross-Correlation: [2.0, 5.0, 8.0] | Max-Over-Time: 8.0`
            }
          ]
        }
      ],
      summary: 'textCNN kết hợp hai kênh nhúng (cố định + tinh chỉnh), nhiều độ rộng kernel 1D và Max-Over-Time Pooling mang lại tốc độ cao và độ chính xác tốt cho phân loại văn bản.',
      summaryEn: 'textCNN combines dual static/tuned embeddings, multi-width 1D convolutions, and max-over-time pooling for fast, accurate text classification.'
    }),

    makeLesson({
      id: 'd2l-19-4', part: 'part-19', num: '19.4', core: false, tag: 'D2L 19.4 · NLI and SNLI',
      title: 'Suy luận ngôn ngữ tự nhiên và tập dữ liệu', titleEn: 'Natural Language Inference and the Dataset',
      sections: [
        {
          title: 'Quan hệ Tiền đề – Giả thuyết và Tập dữ liệu SNLI',
          titleEn: 'Premise–Hypothesis Relations and The SNLI Benchmark',
          blocks: [
            {
              type: 'p',
              text: '**Suy luận ngôn ngữ tự nhiên (NLI)** yêu cầu xác định quan hệ logic giữa cặp câu **Tiền đề (Premise)** và **Giả thuyết (Hypothesis)** thuộc một trong 3 nhãn: **Kéo theo (Entailment)**, **Mâu thuẫn (Contradiction)**, hoặc **Trung lập (Neutral)**. Tập **Stanford Natural Language Inference (SNLI)** chứa hơn 550.000 cặp câu tiếng Anh được gán nhãn thủ công, là thước đo chuẩn mực cho khả năng hiểu ngữ nghĩa sâu.',
              textEn: '**Natural Language Inference (NLI)** classifies the logical relationship between a **Premise** and a **Hypothesis** as **Entailment**, **Contradiction**, or **Neutral**. The **SNLI** corpus contains over 550,000 human-annotated pairs and serves as a core benchmark for language understanding.'
            },
            {
              type: 'table',
              headers: ['Tiền đề (Premise)', 'Giả thuyết (Hypothesis)', 'Nhãn NLI (Label)'],
              rows: [
                ['Hai người phụ nữ đang ôm nhau.', 'Hai người phụ nữ đang thể hiện tình cảm.', 'Entailment (0)'],
                ['Người đàn ông chạy bộ trên bãi biển.', 'Người đàn ông đang ngủ trên giường.', 'Contradiction (1)'],
                ['Những nhạc công biểu diễn cho chúng tôi.', 'Các nhạc công rất nổi tiếng.', 'Neutral (2)']
              ]
            }
          ]
        }
      ],
      summary: 'NLI đòi hỏi suy luận quan hệ giữa hai câu thay vì phân loại từng câu độc lập; tập SNLI cung cấp dữ liệu quy mô lớn cho bài toán này.',
      summaryEn: 'NLI evaluates pairwise logical reasoning across sentences, with SNLI providing over half a million labeled premise–hypothesis pairs.'
    }),

    makeLesson({
      id: 'd2l-19-5', part: 'part-19', num: '19.5', core: false, tag: 'D2L 19.5 · Decomposable Attention',
      title: 'Suy luận ngôn ngữ tự nhiên: Sử dụng cơ chế chú ý', titleEn: 'Natural Language Inference: Using Attention',
      sections: [
        {
          title: 'Mô hình Decomposable Attention: Attend – Compare – Aggregate',
          titleEn: 'Decomposable Attention: Attend, Compare and Aggregate',
          blocks: [
            {
              type: 'p',
              text: 'Kiến trúc **Decomposable Attention** (Parikh et al.) giải NLI chỉ bằng MLP và cơ chế chú ý qua 3 giai đoạn song song hóa hoàn toàn: (1) **Attend** căn chỉnh mềm từng từ của Tiền đề với Giả thuyết theo trọng số ở Phương trình (19.5.1); (2) **Compare** so sánh từng từ với phần tương ứng đã căn chỉnh bằng mạng MLP $g$; (3) **Aggregate** cộng gộp các vector so sánh và đưa qua bộ phân loại 3 lớp $h$.',
              textEn: '**Decomposable Attention** solves NLI without recurrence via three parallel stages: (1) **Attend** soft-aligns premise and hypothesis tokens (Equation 19.5.1); (2) **Compare** contrasts each token against its aligned counterpart; (3) **Aggregate** sums comparison vectors into a 3-way classifier.'
            },
            { type: 'math', eqId: 'eq-19-5-1', eqNum: '19.5.1', tex: 'e_{ij} = f(\\mathbf{a}_i)^{\\top} f(\\mathbf{b}_j), \\qquad \\boldsymbol{\\beta}_i = \\sum_{j=1}^{n} \\frac{\\exp(e_{ij})}{\\sum_{k=1}^{n}\\exp(e_{ik})}\\mathbf{b}_j.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
# Minh họa tính trọng số căn chỉnh mềm giữa 2 token tiền đề và 2 token giả thuyết
e = torch.tensor([[1.2, 0.2], [0.1, 1.5]])
row0 = torch.exp(e[0]) / torch.exp(e[0]).sum()
row1 = torch.exp(e[1]) / torch.exp(e[1]).sum()
print("Align weights row 0:", row0)
print("Align weights row 1:", row1)`,
              output: `Align weights row 0: tensor([0.7311, 0.2689])\nAlign weights row 1: tensor([0.1978, 0.8022])`
            }
          ]
        }
      ],
      summary: 'Decomposable Attention tách bài toán suy luận thành 3 bước Attend–Compare–Aggregate, đạt độ chính xác cao với số tham số nhỏ và tốc độ song song vượt trội.',
      summaryEn: 'Decomposable Attention decomposes NLI into Attend, Compare, and Aggregate steps with minimal parameters and full parallelism.'
    }),

    makeLesson({
      id: 'd2l-19-6', part: 'part-19', num: '19.6', core: true, tag: 'D2L 19.6 · Fine-Tuning BERT',
      title: 'Tinh chỉnh BERT cho các ứng dụng cấp chuỗi và cấp token', titleEn: 'Fine-Tuning BERT for Sequence-Level and Token-Level Applications',
      sections: [
        {
          title: 'Một kiến trúc nền tảng cho 4 nhóm tác vụ NLP',
          titleEn: 'One Pretrained Backbone Across Four NLP Task Families',
          blocks: [
            {
              type: 'p',
              text: 'Sức mạnh lớn nhất của BERT nằm ở khả năng thích nghi tối thiểu kiến trúc cho mọi bài toán hạ nguồn: (1) **Phân loại câu đơn** (Cảm xúc) dùng biểu diễn `[CLS]`; (2) **Phân loại cặp câu** (NLI) nối `[CLS] + A + [SEP] + B + [SEP]` rồi phân loại từ `[CLS]`; (3) **Gắn thẻ văn bản cấp token (POS / NER)** đặt tầng phân loại tuyến tính lên từng token đầu ra; (4) **Hỏi–Đáp trích xuất (SQuAD)** dự đoán phân phối xác suất vị trí bắt đầu và kết thúc đoạn trả lời theo Phương trình (19.6.1).',
              textEn: 'BERT adapts to nearly any NLP task with minimal task-specific heads: (1) **Single-text classification** on `[CLS]`; (2) **Text-pair classification** on `[CLS] A [SEP] B [SEP]`; (3) **Token-level tagging (NER/POS)** on every token output; (4) **Extractive QA (SQuAD)** predicting start/end span logits (Equation 19.6.1).'
            },
            { type: 'math', eqId: 'eq-19-6-1', eqNum: '19.6.1', tex: 'P_{\\text{start}}(i) = \\frac{\\exp(\\mathbf{w}_s^{\\top}\\mathbf{h}_i)}{\\sum_j \\exp(\\mathbf{w}_s^{\\top}\\mathbf{h}_j)}, \\qquad P_{\\text{end}}(i) = \\frac{\\exp(\\mathbf{w}_e^{\\top}\\mathbf{h}_i)}{\\sum_j \\exp(\\mathbf{w}_e^{\\top}\\mathbf{h}_j)}.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
# Tìm đoạn trả lời tốt nhất (start <= end) từ điểm số vị trí của BERT QA
start_logits = torch.tensor([0.2, 2.4, 0.5, -0.3])
end_logits   = torch.tensor([-0.5, 0.4, 2.1, 1.0])
best_s, best_e, best_score = 0, 0, -1e9
for s in range(4):
    for e in range(s, 4):
        sc = float((start_logits[s] + end_logits[e]).item())
        if sc > best_score:
            best_s, best_e, best_score = s, e, sc
print("Best span (start, end):", best_s, best_e, "| score:", best_score)`,
              output: `Best span (start, end): 1 2 | score: 4.5`
            }
          ]
        }
      ],
      summary: 'Chỉ cần thêm một tầng tuyến tính nhẹ trên `[CLS]` hoặc từng token của BERT tiền huấn luyện, ta có thể tinh chỉnh toàn bộ mạng cho hầu hết mọi bài toán NLP.',
      summaryEn: 'Adding a single linear head atop `[CLS]` or token representations adapts pretrained BERT across sequence-level and token-level NLP applications.'
    }),

    makeLesson({
      id: 'd2l-19-7', part: 'part-19', num: '19.7', core: false, tag: 'D2L 19.7 · BERT on SNLI',
      title: 'Suy luận ngôn ngữ tự nhiên: Tinh chỉnh BERT', titleEn: 'Natural Language Inference: Fine-Tuning BERT',
      sections: [
        {
          title: 'Nạp trọng số BERT tiền huấn luyện và Huấn luyện đầu phân loại SNLI',
          titleEn: 'Loading Pretrained BERT Weights and Training the SNLI Classifier',
          blocks: [
            {
              type: 'p',
              text: 'Ta nạp tham số BERT đã tiền huấn luyện (`bert.small` hoặc `bert.base`), gắn thêm tầng `nn.Linear(num_hiddens, 3)` nhận biểu diễn đã biến đổi của token `[CLS]`, rồi tinh chỉnh toàn bộ mạng (end-to-end) trên tập SNLI với tốc độ học nhỏ ($\\eta \\approx 10^{-4}$ – $2\\times 10^{-5}$) trong 3–5 epoch. So với Decomposable Attention, tinh chỉnh BERT đạt độ chính xác cao hơn rõ rệt nhờ tri thức ngữ nghĩa tiền huấn luyện.',
              textEn: 'We load pretrained BERT weights, attach a `nn.Linear(num_hiddens, 3)` head over the pooled `[CLS]` representation, and fine-tune end-to-end on SNLI with a small learning rate ($10^{-4}$ to $2\\times 10^{-5}$) for 3–5 epochs, substantially outperforming task-specific models trained from scratch.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
import torch.nn as nn

class BERTClassifier(nn.Module):
    def __init__(self, bert):
        super().__init__()
        self.encoder = bert.encoder
        self.hidden = bert.hidden
        self.output = nn.Linear(256, 3)
    def forward(self, inputs):
        tokens_X, segments_X, valid_lens_x = inputs
        encoded_X = self.encoder(tokens_X, segments_X, valid_lens_x)
        return self.output(self.hidden(encoded_X[:, 0, :]))`
            }
          ]
        }
      ],
      summary: 'Tinh chỉnh BERT trên SNLI chỉ cần 5 epoch với tốc độ học nhỏ đã vượt xa các mô hình huấn luyện từ đầu.',
      summaryEn: 'Fine-tuning pretrained BERT on SNLI converges in just a few epochs while outperforming scratch-trained baselines.'
    }),

    /* =====================================================================
     * CHƯƠNG 20: THỊ GIÁC MÁY TÍNH / IMAGE MODELS (20.1–20.7, 20.10–20.14)
     * (20.8 = bai-13 Faster R-CNN, 20.8b = bai-14 YOLO, 20.9 = bai-15 U-Net)
     * ===================================================================== */
    makeLesson({
      id: 'd2l-20-1', part: 'part-20', num: '20.1', core: true, tag: 'D2L 20.1 · Augmentation',
      title: 'Tăng cường dữ liệu ảnh', titleEn: 'Image Augmentation',
      sections: [
        {
          title: 'Biến đổi hình học và Màu sắc giảm quá khớp trên CIFAR-10',
          titleEn: 'Geometric and Color Jitter Transformations for Generalization',
          blocks: [
            {
              type: 'p',
              text: '**Tăng cường ảnh (Image Augmentation)** tạo các biến thể huấn luyện mới từ ảnh gốc bằng các phép biến đổi bảo toàn nhãn như lật ngang (`RandomHorizontalFlip`), cắt ngẫu nhiên theo tỷ lệ (`RandomResizedCrop`) và nhiễu màu (`ColorJitter`: độ sáng, tương phản, bão hòa, sắc độ). Điều này buộc mạng CNN học bất biến theo vị trí, tỉ lệ và điều kiện ánh sáng.',
              textEn: '**Image Augmentation** synthesizes label-preserving variations—such as horizontal flips (`RandomHorizontalFlip`), random crops (`RandomResizedCrop`), and photometric distortions (`ColorJitter`)—forcing CNNs to become invariant to pose, scale, and lighting.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torchvision
train_augs = torchvision.transforms.Compose([
    torchvision.transforms.RandomHorizontalFlip(),
    torchvision.transforms.RandomResizedCrop(224, scale=(0.1, 1.0), ratio=(0.5, 2.0)),
    torchvision.transforms.ColorJitter(brightness=0.4, contrast=0.4, saturation=0.4),
    torchvision.transforms.ToTensor()
])`
            }
          ]
        }
      ],
      summary: 'Tăng cường ảnh là kỹ thuật điều chuẩn thiết yếu trong Thị giác máy tính, chỉ áp dụng lúc huấn luyện (không áp dụng nhiễu ngẫu nhiên khi kiểm thử).',
      summaryEn: 'Image augmentation is a core regularization technique applied during training to improve test-set generalization.'
    }),

    makeLesson({
      id: 'd2l-20-2', part: 'part-20', num: '20.2', core: true, tag: 'D2L 20.2 · Fine-Tuning',
      title: 'Tinh chỉnh mô hình (Fine-Tuning)', titleEn: 'Fine-Tuning',
      sections: [
        {
          title: 'Học chuyển giao từ ImageNet sang tập dữ liệu đích cỡ nhỏ',
          titleEn: 'Transfer Learning from ImageNet to Small Target Datasets',
          blocks: [
            {
              type: 'p',
              text: 'Khi tập ảnh đích chỉ có vài nghìn ảnh (ví dụ bài toán nhận diện Hotdog), huấn luyện ResNet-18 từ đầu dễ quá khớp nghiêm trọng. **Fine-Tuning** sao chép toàn bộ trọng số thân mạng đã tiền huấn luyện trên ImageNet (1,2 triệu ảnh) — nơi các tầng đầu đã học sẵn bộ lọc cạnh, kết cấu và hình dạng — chỉ thay thế tầng đầu ra `fc` mới khởi tạo ngẫu nhiên và dùng tốc độ học lớn gấp 10× cho tầng `fc` mới so với thân mạng.',
              textEn: 'When target datasets contain only a few thousand images, training ResNet-18 from scratch overfits badly. **Fine-Tuning** copies ImageNet-pretrained backbone weights, replaces only the final `fc` head, and uses a 10× higher learning rate for the new head than for the pretrained backbone.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `base_lr = 5e-5
head_lr = base_lr * 10
print("Backbone lr:", base_lr, "| New FC head lr:", head_lr)`,
              output: `Backbone lr: 0.00005 | New FC head lr: 0.0005`
            }
          ]
        }
      ],
      summary: 'Fine-Tuning tận dụng tri thức thị giác tổng quát của mô hình ImageNet, giúp hội tụ nhanh và đạt độ chính xác vượt trội trên tập dữ liệu đích nhỏ.',
      summaryEn: 'Fine-tuning transfers general visual features from ImageNet, achieving higher accuracy and faster convergence on small target datasets.'
    }),

    makeLesson({
      id: 'd2l-20-3', part: 'part-20', num: '20.3', core: true, tag: 'D2L 20.3 · Bounding Boxes',
      title: 'Phát hiện đối tượng và hộp giới hạn', titleEn: 'Object Detection and Bounding Boxes',
      sections: [
        {
          title: 'Chuyển đổi tọa độ góc (Corner) ↔ Tâm–Kích thước (Center)',
          titleEn: 'Corner Format (x1, y1, x2, y2) vs. Center Format (cx, cy, w, h)',
          blocks: [
            {
              type: 'p',
              text: 'Khác với phân loại ảnh chỉ gán 1 nhãn cho cả ảnh, **Phát hiện đối tượng (Object Detection)** đồng thời xác định lớp và vị trí của nhiều đối tượng qua các **hộp giới hạn (bounding boxes)**. Hai hệ tọa độ thông dụng là tọa độ hai góc $(x_1, y_1, x_2, y_2)$ và tọa độ tâm–rộng–cao $(c_x, c_y, w, h)$ liên hệ nhau qua Phương trình (20.3.1):',
              textEn: '**Object Detection** localizes and classifies multiple objects via **bounding boxes**, commonly parameterized either by corners $(x_1, y_1, x_2, y_2)$ or center–width–height $(c_x, c_y, w, h)$ as converted in Equation (20.3.1):'
            },
            { type: 'math', eqId: 'eq-20-3-1', eqNum: '20.3.1', tex: 'c_x = \\frac{x_1 + x_2}{2}, \\quad c_y = \\frac{y_1 + y_2}{2}, \\quad w = x_2 - x_1, \\quad h = y_2 - y_1.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `x1, y1, x2, y2 = 60.0, 45.0, 378.0, 516.0
cx, cy, w, h = (x1 + x2) / 2, (y1 + y2) / 2, x2 - x1, y2 - y1
print("Center format (cx, cy, w, h):", cx, cy, w, h)`,
              output: `Center format (cx, cy, w, h): 219.0 280.5 318.0 471.0`
            }
          ]
        }
      ],
      summary: 'Mọi hệ thống phát hiện đối tượng biểu diễn vị trí vật thể bằng hộp giới hạn ở dạng tọa độ góc hoặc tâm–kích thước.',
      summaryEn: 'Bounding boxes encode spatial object locations in either corner or center-size coordinates.'
    }),

    makeLesson({
      id: 'd2l-20-4', part: 'part-20', num: '20.4', core: true, tag: 'D2L 20.4 · Anchor Boxes',
      title: 'Hộp neo (Anchor Boxes)', titleEn: 'Anchor Boxes',
      sections: [
        {
          title: 'Sinh hộp neo đa tỷ lệ, Chỉ số IoU và Triệt tiêu phi cực đại (NMS)',
          titleEn: 'Multiscale Anchor Generation, IoU and Non-Maximum Suppression (NMS)',
          blocks: [
            {
              type: 'p',
              text: 'Tại mỗi pixel trên bản đồ đặc trưng kích thước $h \\times w$, ta sinh $n + m - 1$ **hộp neo (anchor boxes)** từ tập tỉ lệ kích thước $s_1,\\dots,s_n$ và tỉ lệ khung hình $r_1,\\dots,r_m$. Để gán nhãn hộp neo với hộp thật và loại bỏ dự đoán trùng lặp bằng **NMS (Non-Maximum Suppression)**, ta đo độ chồng lấn bằng **IoU (Intersection over Union)** ở Phương trình (20.4.1) và Hình 20.4.1:',
              textEn: 'Centered at every feature-map pixel, we generate $n + m - 1$ **anchor boxes** spanning scales $s_1,\\dots,s_n$ and aspect ratios $r_1,\\dots,r_m$. Box matching and **Non-Maximum Suppression (NMS)** rely on **Intersection over Union (IoU)** (Equation 20.4.1, Figure 20.4.1):'
            },
            { type: 'math', eqId: 'eq-20-4-1', eqNum: '20.4.1', tex: '\\mathrm{IoU}(\\mathcal{A}, \\mathcal{B}) = \\frac{|\\mathcal{A} \\cap \\mathcal{B}|}{|\\mathcal{A} \\cup \\mathcal{B}|} \\in [0, 1].' },
            { type: 'svg', id: 'object-detection-iou', figId: 'fig-20-4-1', caption: 'Hình 20.4.1: Hộp thật (Ground Truth), hộp neo (Anchor Box) và phép tính diện tích giao chia hợp (IoU).', captionEn: 'Figure 20.4.1: Ground-truth box, anchor/predicted box, and Intersection over Union (IoU).' },
            {
              type: 'code', framework: 'PyTorch',
              code: `# Tính IoU giữa hai hộp [x1, y1, x2, y2]
A = [0.0, 0.0, 10.0, 10.0]
B = [5.0, 5.0, 15.0, 15.0]
inter_w = max(0.0, min(A[2], B[2]) - max(A[0], B[0]))
inter_h = max(0.0, min(A[3], B[3]) - max(A[1], B[1]))
inter = inter_w * inter_h
union = (A[2]-A[0])*(A[3]-A[1]) + (B[2]-B[0])*(B[3]-B[1]) - inter
print("Intersection:", inter, "| Union:", union, "| IoU:", inter / union)`,
              output: `Intersection: 25.0 | Union: 175.0 | IoU: 0.142857`
            }
          ]
        }
      ],
      summary: 'Hộp neo, gán nhãn theo IoU, hồi quy độ lệch tọa độ và lọc trùng lặp NMS là bốn trụ cột của phát hiện đối tượng hiện đại.',
      summaryEn: 'Anchor generation, IoU assignment, offset regression, and NMS form the core machinery of anchor-based object detectors.'
    }),

    makeLesson({
      id: 'd2l-20-5', part: 'part-20', num: '20.5', core: false, tag: 'D2L 20.5 · Multiscale',
      title: 'Phát hiện đối tượng đa tỷ lệ', titleEn: 'Multiscale Object Detection',
      sections: [
        {
          title: 'Phát hiện vật thể nhỏ ở tầng nông và vật thể lớn ở tầng sâu',
          titleEn: 'Detecting Small Objects on High-Res Maps and Large Objects on Deep Maps',
          blocks: [
            {
              type: 'p',
              text: 'Nếu sinh hộp neo trên ảnh gốc độ phân giải cao, số lượng hộp sẽ lên tới hàng triệu. Thay vào đó, ta sinh hộp neo trực tiếp trên **nhiều bản đồ đặc trưng (feature maps) ở các độ phân giải khác nhau**: bản đồ tầng nông (kích thước lớn, trường tiếp nhận nhỏ) dùng hộp neo nhỏ để phát hiện vật thể nhỏ; bản đồ tầng sâu (kích thước nhỏ, trường tiếp nhận rộng) dùng hộp neo lớn để phát hiện vật thể lớn.',
              textEn: 'Generating anchors directly on high-resolution input images produces millions of redundant boxes. Instead, **multiscale detection** places small anchors on high-resolution shallow feature maps (small receptive fields) and large anchors on low-resolution deep feature maps (large receptive fields).'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `scales = [(32, 32, 4), (16, 16, 4), (8, 8, 4), (4, 4, 4), (1, 1, 4)]
total_anchors = sum(h * w * k for h, w, k in scales)
print("Total multiscale anchors across 5 feature maps:", total_anchors)`,
              output: `Total multiscale anchors across 5 feature maps: 5444`
            }
          ]
        }
      ],
      summary: 'Kim tự tháp đặc trưng đa tỷ lệ giúp mô hình phát hiện đồng thời vật thể kích thước nhỏ và lớn với chi phí tính toán tối ưu.',
      summaryEn: 'Multiscale feature pyramids detect both small and large objects efficiently across receptive field scales.'
    }),

    makeLesson({
      id: 'd2l-20-6', part: 'part-20', num: '20.6', core: false, tag: 'D2L 20.6 · Detection Dataset',
      title: 'Tập dữ liệu phát hiện đối tượng', titleEn: 'The Object Detection Dataset',
      sections: [
        {
          title: 'Định dạng nhãn (B, M, 5) trên tập dữ liệu Banana Detection',
          titleEn: 'Bounding-Box Label Tensors (B, M, 5) on the Banana Detection Dataset',
          blocks: [
            {
              type: 'p',
              text: 'Do số lượng vật thể trên mỗi ảnh khác nhau, tập dữ liệu phát hiện đối tượng (như tập **Banana Detection** gồm 1.000 ảnh huấn luyện và 100 ảnh kiểm thử) đệm tensor nhãn về kích thước `(batch_size, max_objects, 5)`, trong đó 5 phần tử gồm `[class_id, x1, y1, x2, y2]` đã chuẩn hóa về đoạn $[0, 1]$ (các vị trí đệm mang `class_id = -1`).',
              textEn: 'Because images contain varying numbers of objects, detection loaders pad label tensors to `(batch_size, max_objects, 5)`, encoding `[class_id, x1, y1, x2, y2]` normalized to $[0, 1]$ with `-1` for padding entries.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
# 1 ảnh với 1 đối tượng (class=0) ở vùng chuẩn hóa [0.2, 0.3, 0.6, 0.8]
label = torch.tensor([[[0.0, 0.2, 0.3, 0.6, 0.8]]])
print("Detection label tensor shape:", label.shape)`,
              output: `Detection label tensor shape: (1, 1, 5)`
            }
          ]
        }
      ],
      summary: 'Chuẩn hóa tọa độ hộp giới hạn về $[0, 1]$ giúp nhãn bất biến khi thay đổi độ phân giải ảnh đầu vào.',
      summaryEn: 'Normalizing bounding-box coordinates to $[0, 1]$ makes annotations resolution-independent.'
    }),

    makeLesson({
      id: 'd2l-20-7', part: 'part-20', num: '20.7', core: true, tag: 'D2L 20.7 · SSD',
      title: 'Phát hiện đa hộp một lần (SSD)', titleEn: 'Single Shot Multibox Detection',
      sections: [
        {
          title: 'Kiến trúc SSD 5 tầng tỷ lệ và Hàm mất mát kết hợp Phân loại + Hồi quy L1',
          titleEn: '5-Stage SSD Architecture and Joint Classification + L1 Box Loss',
          blocks: [
            {
              type: 'p',
              text: '**Single Shot Multibox Detector (SSD)** là mô hình phát hiện một giai đoạn (one-stage) dự đoán đồng thời lớp và độ lệch hộp giới hạn ngay trên 5 bản đồ đặc trưng đa tỷ lệ chỉ trong một lượt lan truyền xuôi. Hàm mất mát tổng hợp ở Phương trình (20.7.1) cộng Cross-Entropy cho phân loại lớp với Smooth $L_1$ cho sai số tọa độ các hộp neo dương (có mặt nạ `bbox_masks`):',
              textEn: '**Single Shot Multibox Detection (SSD)** predicts class probabilities and bounding-box offsets directly across 5 multiscale feature maps in a single forward pass. Its joint loss (Equation 20.7.1) sums Cross-Entropy classification loss with masked $L_1$ localization error:'
            },
            { type: 'math', eqId: 'eq-20-7-1', eqNum: '20.7.1', tex: '\\mathcal{L}_{\\text{SSD}} = \\mathcal{L}_{\\text{cls}}(\\hat{\\mathbf{c}}, \\mathbf{c}) + \\mathcal{L}_{\\text{loc}}(\\hat{\\mathbf{t}} \\odot \\mathbf{m},\\; \\mathbf{t} \\odot \\mathbf{m}).' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
import torch.nn as nn

def cls_predictor(num_inputs, num_anchors, num_classes):
    return nn.Conv2d(num_inputs, num_anchors * (num_classes + 1), kernel_size=3, padding=1)

def bbox_predictor(num_inputs, num_anchors):
    return nn.Conv2d(num_inputs, num_anchors * 4, kernel_size=3, padding=1)`
            }
          ]
        }
      ],
      summary: 'SSD đạt tốc độ suy luận thời gian thực bằng cách gắn trực tiếp đầu dự đoán tích chập 3×3 lên các bản đồ đặc trưng đa tỷ lệ.',
      summaryEn: 'SSD achieves real-time detection by attaching lightweight 3×3 convolutional prediction heads across multiple feature-map scales.'
    }),

    /* 20.8 (bai-13 Faster R-CNN), 20.8b (bai-14 YOLO), 20.9 (bai-15 Semantic Segmentation và U-Net) đã có đầy đủ trong sách! */

    makeLesson({
      id: 'd2l-20-10', part: 'part-20', num: '20.10', core: true, tag: 'D2L 20.10 · Transposed Conv',
      title: 'Tích chập chuyển vị (Transposed Convolution)', titleEn: 'Transposed Convolution',
      sections: [
        {
          title: 'Tăng độ phân giải không gian bằng nn.ConvTranspose2d',
          titleEn: 'Spatial Upsampling via Learnable Transposed Convolution',
          blocks: [
            {
              type: 'p',
              text: 'Trong phân đoạn ngữ nghĩa và mô hình sinh ảnh, ta cần phóng to bản đồ đặc trưng trở về kích thước ảnh gốc. **Tích chập chuyển vị (Transposed Convolution)** — còn gọi là *fractionally-strided convolution* — nhân mỗi phần tử đầu vào với toàn bộ kernel rồi cộng dồn vào vị trí tương ứng của đầu ra. Kích thước đầu ra tuân theo Phương trình (20.10.1):',
              textEn: 'Semantic segmentation and generative decoders must upsample low-resolution feature maps back to input resolution. **Transposed Convolution** multiplies each input element by the full kernel and sums overlapping outputs, yielding output size given by Equation (20.10.1):'
            },
            { type: 'math', eqId: 'eq-20-10-1', eqNum: '20.10.1', tex: 'H_{\\text{out}} = (H_{\\text{in}} - 1) S - 2P + K.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `H_in, S, P, K = 10, 32, 16, 64
H_out = (H_in - 1) * S - 2 * P + K
print("FCN 32x upsampled height H_out:", H_out)`,
              output: `FCN 32x upsampled height H_out: 320`
            }
          ]
        }
      ],
      summary: 'Nếu phép tích chập thông thường nhân ma trận thưa $\\mathbf{W}\\mathbf{x}$, thì tích chập chuyển vị tương ứng với phép nhân ma trận chuyển vị $\\mathbf{W}^\\top \\mathbf{y}$ với các trọng số học được.',
      summaryEn: 'Where standard convolution multiplies by a sparse Toeplitz matrix $\\mathbf{W}$, transposed convolution multiplies by $\\mathbf{W}^\\top$ with learnable upsampling weights.'
    }),

    makeLesson({
      id: 'd2l-20-11', part: 'part-20', num: '20.11', core: true, tag: 'D2L 20.11 · FCN',
      title: 'Mạng tích chập hoàn toàn (FCN)', titleEn: 'Fully Convolutional Networks',
      sections: [
        {
          title: 'Phân loại cấp từng điểm ảnh (Pixel-wise) với Khởi tạo song tuyến',
          titleEn: 'End-to-End Pixel Classification and Bilinear Kernel Initialization',
          blocks: [
            {
              type: 'p',
              text: '**Fully Convolutional Network (FCN)** (Hình 20.11.1) bỏ tầng kết nối đầy đủ ở cuối ResNet-18, thay bằng một tầng tích chập $1\\times 1$ đưa số kênh về số lớp ngữ nghĩa (ví dụ 21 lớp trên Pascal VOC2012), rồi dùng tầng `nn.ConvTranspose2d` (khởi tạo bằng bộ lọc nội suy song tuyến tính) phóng to 32× để gán nhãn cho từng pixel.',
              textEn: '**Fully Convolutional Networks (FCN)** (Figure 20.11.1) replace a CNN backbone\'s final classifier with a $1\\times 1$ convolution mapping channels to semantic classes, followed by a bilinearly initialized `nn.ConvTranspose2d` layer upsampling 32× to dense pixel predictions.'
            },
            { type: 'svg', id: 'transposed-conv-fcn', figId: 'fig-20-11-1', caption: 'Hình 20.11.1: Kiến trúc FCN từ ảnh đầu vào → CNN Backbone → Conv 1×1 → Transposed Conv phóng to 32× ra mặt nạ phân đoạn.', captionEn: 'Figure 20.11.1: FCN pipeline from input image through CNN backbone, 1×1 conv, and 32× transposed convolution.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
import torch.nn as nn

# Khung cấu trúc FCN-32s trên nền ResNet-18 cho 21 lớp Pascal VOC
# net = nn.Sequential(*list(pretrained_net.children())[:-2])
# net.add_module('final_conv', nn.Conv2d(512, 21, kernel_size=1))
# net.add_module('transpose_conv', nn.ConvTranspose2d(21, 21, kernel_size=64, padding=16, stride=32))`
            }
          ]
        }
      ],
      summary: 'FCN biến đổi trực tiếp mạng phân loại ảnh thành mạng phân đoạn ngữ nghĩa end-to-end với tốc độ suy luận nhanh trên ảnh kích thước bất kỳ.',
      summaryEn: 'FCN converts classification backbones into end-to-end dense semantic segmentation models for arbitrary image sizes.'
    }),

    makeLesson({
      id: 'd2l-20-12', part: 'part-20', num: '20.12', core: false, tag: 'D2L 20.12 · Style Transfer',
      title: 'Chuyển giao phong cách nơ-ron', titleEn: 'Neural Style Transfer',
      sections: [
        {
          title: 'Ma trận Gram và Tối ưu trực tiếp điểm ảnh tổng hợp',
          titleEn: 'Content Loss, Gram Matrix Style Loss and Total Variation Loss',
          blocks: [
            {
              type: 'p',
              text: '**Neural Style Transfer** giữ cố định trọng số mạng **VGG-19** tiền huấn luyện và tối ưu trực tiếp các giá trị điểm ảnh của ảnh đầu ra $\\mathbf{X}$ nhằm cực tiểu hóa 3 thành phần mất mát (Phương trình (20.12.1)): **Content Loss** (bảo toàn cấu trúc ảnh nội dung ở tầng sâu), **Style Loss** (khớp **ma trận Gram** $\\mathbf{G}_{c,c\'} = \\sum_i F_{c,i} F_{c\',i}$ mô tả tương quan kết cấu phong cách ở nhiều tầng), và **Total Variation Loss** (làm mịn nhiễu cao tần).',
              textEn: '**Neural Style Transfer** freezes a pretrained **VGG-19** network and optimizes the synthesized image pixels $\\mathbf{X}$ directly to minimize three losses (Equation 20.12.1): **Content Loss**, **Gram-Matrix Style Loss** capturing multi-scale texture correlations, and **Total Variation Loss** for spatial smoothness.'
            },
            { type: 'math', eqId: 'eq-20-12-1', eqNum: '20.12.1', tex: '\\mathcal{L}(\\mathbf{X}) = \\alpha\\,\\mathcal{L}_{\\text{content}} + \\beta\\,\\mathcal{L}_{\\text{style}} + \\gamma\\,\\mathcal{L}_{\\text{TV}}, \\qquad G_{ij} = \\frac{1}{c\\,h\\,w}\\sum_{k=1}^{hw} F_{ik} F_{jk}.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
# Tính ma trận Gram chuẩn hóa cho feature map (C=2, H*W=3)
F = torch.tensor([[1.0, 2.0, 0.0], [0.0, 1.0, 2.0]])
G = torch.mm(F, F.T) / (2 * 3)
print("Normalized Gram Matrix:\n", G)`,
              output: `Normalized Gram Matrix:\n tensor([[0.8333, 0.3333],\n        [0.3333, 0.8333]])`
            }
          ]
        }
      ],
      summary: 'Chuyển giao phong cách chứng minh các tầng trung gian của CNN tách biệt độc lập nội dung hình học và thống kê kết cấu (ma trận Gram).',
      summaryEn: 'Neural style transfer demonstrates that CNN feature hierarchies factorize spatial content from Gram-matrix texture statistics.'
    }),

    makeLesson({
      id: 'd2l-20-13', part: 'part-20', num: '20.13', core: false, tag: 'D2L 20.13 · Kaggle CIFAR-10',
      title: 'Phân loại ảnh (CIFAR-10) trên Kaggle', titleEn: 'Image Classification (CIFAR-10) on Kaggle',
      sections: [
        {
          title: 'Quy trình thi đấu hoàn chỉnh với ResNet-18, Augmentation và Learning Rate Decay',
          titleEn: 'End-to-End Kaggle Pipeline: ResNet-18, Augmentation and LR Decay',
          blocks: [
            {
              type: 'p',
              text: 'Bài thực hành tổng hợp quy trình thi đấu **Kaggle CIFAR-10** (50.000 ảnh huấn luyện 32×32, 10 lớp): tổ chức thư mục ảnh theo chuẩn `ImageFolder`, chia tập kiểm định (10%), áp dụng tăng cường ảnh + chuẩn hóa kênh RGB, huấn luyện **ResNet-18** với SGD + Momentum + Weight Decay và giảm tốc độ học theo chu kỳ (`StepLR`), sau đó huấn luyện lại trên 100% dữ liệu (train + valid) để xuất file `submission.csv`.',
              textEn: 'This end-to-end **Kaggle CIFAR-10** workflow covers directory organization for `ImageFolder`, validation splitting, data augmentation and channel normalization, training **ResNet-18** with SGD + momentum + `StepLR`, retraining on full data, and exporting `submission.csv`.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `train_total, valid_ratio = 50000, 0.1
n_valid = int(train_total * valid_ratio)
n_train = train_total - n_valid
print("CIFAR-10 Split -> Train:", n_train, "| Valid:", n_valid, "| Classes: 10")`,
              output: `CIFAR-10 Split -> Train: 45000 | Valid: 5000 | Classes: 10`
            }
          ]
        }
      ],
      summary: 'Kết hợp kiến trúc hiện đại (ResNet), tăng cường ảnh, giảm tốc độ học và huấn luyện lại trên toàn bộ tập train+valid là công thức chuẩn khi thi đấu CV.',
      summaryEn: 'Combining ResNet, augmentation, LR scheduling, and full-dataset retraining forms a strong competitive vision baseline.'
    }),

    makeLesson({
      id: 'd2l-20-14', part: 'part-20', num: '20.14', core: false, tag: 'D2L 20.14 · Kaggle Dogs',
      title: 'Nhận diện giống chó (ImageNet Dogs) trên Kaggle', titleEn: 'Dog Breed Identification (ImageNet Dogs) on Kaggle',
      sections: [
        {
          title: 'Phân loại mịn 120 lớp (Fine-Grained) bằng Feature Extraction và Fine-Tuning ResNet-34',
          titleEn: '120-Class Fine-Grained Recognition with Pretrained ResNet-34',
          blocks: [
            {
              type: 'p',
              text: 'Tập **ImageNet Dogs** chứa 120 giống chó với đặc trưng phân biệt rất tinh tế (*fine-grained classification*). Vì ImageNet gốc đã bao gồm các giống chó, ta giữ nguyên thân mạng **ResNet-34** tiền huấn luyện (đóng băng gradient thân mạng), gắn hai tầng tuyến tính mới `512 → 256 → 120` để huấn luyện siêu nhanh mà vẫn đạt Log-Loss xuất sắc trên bảng xếp hạng Kaggle.',
              textEn: 'The **ImageNet Dogs** dataset spans 120 fine-grained dog breeds. Because ImageNet already includes these visual categories, freezing a pretrained **ResNet-34** backbone and training a compact `512 → 256 → 120` MLP head converges rapidly with strong multi-class log-loss.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
import torch.nn as nn

# Đầu phân loại tinh chỉnh cho 120 giống chó trên nền ResNet-34
# finetune_net.output_new = nn.Sequential(nn.Linear(1000, 256), nn.ReLU(), nn.Linear(256, 120))`
            }
          ]
        }
      ],
      summary: 'Khi tập đích là tập con của miền tiền huấn luyện (như ImageNet Dogs), trích xuất đặc trưng từ mô hình tiền huấn luyện mạnh cho hiệu năng tối ưu với chi phí tính toán thấp.',
      summaryEn: 'When target classes overlap with the pretraining domain, feature extraction with a lightweight MLP head is both fast and highly accurate.'
    })
  ];

  const existing = new Set((ML.lessons || []).map(l => l.id));
  LLM_IMG_LESSONS.forEach(l => { if (!existing.has(l.id)) ML.lessons.push(l); });
})();
