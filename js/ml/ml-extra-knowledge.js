/* =========================================================================
 * NGUỒN TRI THỨC BỔ SUNG (STANFORD CS229 · MML BOOK · CS114 UIT)
 * - 27.14 K-Nearest Neighbors (KNN) và Độ đo khoảng cách
 * - 27.15 Cây quyết định (Decision Tree), Entropy, Information Gain và Gini
 * - 27.16 Học kết hợp (Ensemble): Random Forest, Gradient Boosting và XGBoost
 * - Ngân hàng Câu hỏi Trắc nghiệm Tự chấm (ML.quizzes) theo từng chuyên đề
 * ========================================================================= */
(function () {
  window.ML = window.ML || { parts: [], lessons: [] };

  const EXTRA_CS_LESSONS = [
    {
      chapter: 27.14, id: 'cs-27-14', part: 'part-27', num: '27.14',
      title: 'K-Láng giềng gần nhất (KNN) và Độ đo khoảng cách',
      titleEn: 'K-Nearest Neighbors (KNN) and Distance Metrics',
      syllabusTag: 'CS229 · CS114 · Classical ML', core: true,
      sections: [
        {
          num: '27.14.1', title: 'Học lười (Lazy Learning), Khoảng cách Minkowski và Lời nguyền số chiều',
          titleEn: 'Lazy Learning, Minkowski Distances and Curse of Dimensionality',
          blocks: [
            {
              type: 'p',
              text: '**K-Nearest Neighbors (KNN)** là thuật toán học có giám sát phi tham số điển hình: không xây dựng hàm phân tách tường minh khi huấn luyện (*lazy learning*), mà lưu trữ tập huấn luyện và dự đoán mẫu mới $\\mathbf{x}$ bằng bầu chọn đa số (phân loại) hoặc trung bình (hồi quy) của $K$ điểm gần nhất theo khoảng cách Minkowski (Phương trình (27.14.1)).',
              textEn: '**K-Nearest Neighbors (KNN)** is a non-parametric lazy learner: instead of fitting explicit weights, it classifies or regresses a query point $\\mathbf{x}$ by majority vote or average over its $K$ nearest training neighbors under the Minkowski metric (Equation 27.14.1).'
            },
            { type: 'math', eqId: 'eq-27-14-1', eqNum: '27.14.1', tex: 'd_p(\\mathbf{x}, \\mathbf{z}) = \\left(\\sum_{j=1}^{d} |x_j - z_j|^p\\right)^{1/p}, \\qquad \\hat{y}(\\mathbf{x}) = \\arg\\max_{c} \\sum_{i \\in \\mathcal{N}_K(\\mathbf{x})} w_i \\,\\mathbb{I}(y_i = c).' },
            {
              type: 'p',
              text: 'Chọn $K$ quá nhỏ (ví dụ $K=1$) dễ **Overfitting** theo nhiễu; chọn $K$ quá lớn gây **Underfitting** làm mờ ranh giới lớp. Vì khoảng cách rất nhạy với thang đo đặc trưng, **chuẩn hóa Z-Score / Min-Max** là bắt buộc trước khi chạy KNN. Ở số chiều $d$ rất lớn, khoảng cách giữa điểm gần nhất và xa nhất tiến gần nhau (*Curse of Dimensionality*), đòi hỏi giảm chiều PCA hoặc dùng chỉ mục xấp xỉ HNSW/FAISS.',
              textEn: 'Small $K$ (e.g. $K=1$) overfits noise while large $K$ oversmooths boundaries. Always normalize features before KNN. In high dimensions, distances concentrate (**Curse of Dimensionality**), motivating PCA or approximate nearest-neighbor indexes (HNSW/FAISS).'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `# Tính khoảng cách Euclid từ điểm truy vấn q = (2, 2) tới 4 mẫu huấn luyện và dự đoán KNN (K=3)
pts = [(1.0, 1.0, 0), (2.2, 1.8, 0), (2.5, 2.4, 1), (6.0, 5.0, 1)]
q = (2.0, 2.0)
dists = sorted([(((x - q[0])**2 + (y - q[1])**2)**0.5, lbl) for x, y, lbl in pts])
top3 = [lbl for _, lbl in dists[:3]]
pred = 1 if sum(top3) >= 2 else 0
print("Top-3 neighbor labels:", top3, "| KNN Prediction:", pred)`,
              output: `Top-3 neighbor labels: [0, 1, 0] | KNN Prediction: 0`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 27.15, id: 'cs-27-15', part: 'part-27', num: '27.15',
      title: 'Cây quyết định (Decision Tree), Entropy và Gini',
      titleEn: 'Decision Trees, Entropy, Information Gain and Gini Impurity',
      syllabusTag: 'CS229 · CS114 · Trees', core: true,
      sections: [
        {
          num: '27.15.1', title: 'Tiêu chí chia nhánh CART (Gini) và ID3/C4.5 (Information Gain)',
          titleEn: 'Splitting Criteria: Gini Impurity (CART) and Information Gain (ID3/C4.5)',
          blocks: [
            {
              type: 'p',
              text: '**Cây quyết định (Decision Tree)** phân hoạch đệ quy không gian đặc trưng bằng các câu hỏi nhị phân $x_j \\le t$ sao cho các nút con thuần nhất nhất có thể. Hai độ đo tạp chất (impurity) phổ biến nhất là **Entropy Shannon** $H(S)$ và **Chỉ số Gini** $G(S)$ (Phương trình (27.15.1)); thuật toán chọn cặp $(j, t)$ tối đa hóa độ giảm tạp chất **Information Gain** (Phương trình (27.15.2)).',
              textEn: '**Decision Trees** recursively partition feature space via axis-aligned splits $x_j \\le t$ to maximize child node purity, measured by **Shannon Entropy** $H(S)$ or **Gini Impurity** $G(S)$ (Equation 27.15.1), selecting splits that maximize **Information Gain** (Equation 27.15.2).'
            },
            { type: 'math', eqId: 'eq-27-15-1', eqNum: '27.15.1', tex: 'G(S) = 1 - \\sum_{c=1}^{C} p_c^2, \\qquad H(S) = -\\sum_{c=1}^{C} p_c \\log_2 p_c.' },
            { type: 'math', eqId: 'eq-27-15-2', eqNum: '27.15.2', tex: '\\mathrm{IG}(S; j, t) = I(S) - \\frac{|S_L|}{|S|} I(S_L) - \\frac{|S_R|}{|S|} I(S_R).' },
            {
              type: 'p',
              text: 'Ưu điểm lớn nhất của cây quyết định là **khả năng diễn giải cao** và **không cần chuẩn hóa thang đo đặc trưng**. Nhược điểm là phương sai cao (dễ quá khớp nếu không giới hạn `max_depth`, `min_samples_leaf` hoặc cắt tỉa hậu kỳ Cost-Complexity Pruning) — lý do dẫn đến các mô hình tổ hợp mạnh mẽ ở [Mục 27.16](#/lesson/cs-27-16).',
              textEn: 'Trees are highly interpretable and scale-invariant, but suffer high variance unless regularized (`max_depth`, `min_samples_leaf`, pruning) or combined into ensembles ([Section 27.16](#/lesson/cs-27-16)).'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `# Tính Gini Impurity trước và sau 1 phép chia nhị phân
def gini(counts):
    tot = sum(counts)
    return 1.0 - sum((c / tot) ** 2 for c in counts)

g_root = gini([5, 5])
g_left = gini([4, 1])
g_right = gini([1, 4])
gain = g_root - 0.5 * g_left - 0.5 * g_right
print("Root Gini:", g_root, "| Child Gini:", g_left, "| Gini Gain:", gain)`,
              output: `Root Gini: 0.5 | Child Gini: 0.32 | Gini Gain: 0.18`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 27.16, id: 'cs-27-16', part: 'part-27', num: '27.16',
      title: 'Học kết hợp: Random Forest, Gradient Boosting và XGBoost',
      titleEn: 'Ensemble Learning: Random Forest, Gradient Boosting and XGBoost',
      syllabusTag: 'CS229 · Tabular SOTA', core: true,
      sections: [
        {
          num: '27.16.1', title: 'Bagging (giảm Variance) vs. Boosting (giảm Bias) và Mục tiêu bậc hai XGBoost',
          titleEn: 'Bagging (Variance Reduction) vs. Boosting (Bias Reduction) and XGBoost Objective',
          blocks: [
            {
              type: 'p',
              text: 'Trong khi Deep Learning thống trị ảnh, âm thanh và văn bản, **Gradient Boosted Decision Trees (XGBoost, LightGBM, CatBoost)** vẫn là vua của **dữ liệu bảng (tabular data)**. Hai cơ chế tổ hợp bổ trợ nhau: **Bagging / Random Forest** huấn luyện song song $M$ cây độc lập trên các mẫu Bootstrap + tập con đặc trưng ngẫu nhiên để **giảm Phương sai (Variance)**; còn **Gradient Boosting** huấn luyện tuần tự từng cây mới $f_m$ khớp với **gradient âm (phần dư)** của hàm mất mát để **giảm Độ lệch (Bias)**.',
              textEn: 'While deep networks dominate vision and language, **Gradient Boosted Trees (XGBoost, LightGBM, CatBoost)** remain state of the art on **tabular data**. **Random Forests** average parallel bootstrapped trees to cut **Variance**, whereas **Gradient Boosting** fits trees sequentially to negative loss gradients to cut **Bias**.'
            },
            { type: 'math', eqId: 'eq-27-16-1', eqNum: '27.16.1', tex: '\\mathcal{L}^{(t)} \\approx \\sum_{i=1}^{n}\\left[g_i f_t(\\mathbf{x}_i) + \\frac{1}{2} h_i f_t(\\mathbf{x}_i)^2\\right] + \\gamma T + \\frac{1}{2}\\lambda \\sum_{j=1}^{T} w_j^2, \\qquad w_j^* = -\\frac{\\sum_{i\\in I_j} g_i}{\\sum_{i\\in I_j} h_i + \\lambda}.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `# Tính trọng số lá tối ưu w* của XGBoost cho 1 nút lá có tổng g_i = -4.2, tổng h_i = 2.0, lambda = 1.0
G, H, lam = -4.2, 2.0, 1.0
w_star = -G / (H + lam)
gain_term = 0.5 * (G * G) / (H + lam)
print("XGBoost optimal leaf weight w*:", w_star, "| Leaf score:", gain_term)`,
              output: `XGBoost optimal leaf weight w*: 1.4 | Leaf score: 2.94`
            }
          ],
          subsections: []
        }
      ]
    }
  ];

  const existing = new Set((ML.lessons || []).map(l => l.id));
  EXTRA_CS_LESSONS.forEach(l => { if (!existing.has(l.id)) ML.lessons.push(l); });

  /* ===================== NGÂN HÀNG TRẮC NGHIỆM TỰ CHẤM (CS114 và D2L) ===================== */
  ML.quizzes = [
    {
      id: 'quiz-basics',
      title: 'Kiểm tra nhanh 1: Kiến thức cơ sở, Linear và Classification',
      titleEn: 'Quick Quiz 1: Preliminaries, Linear and Classification',
      questions: [
        {
          q: 'Vì sao chuẩn hóa $L_2$ (Weight Decay) trong hồi quy tuyến tính tương đương với ước lượng MAP dưới tiên nghiệm nào?',
          qEn: 'L2 Weight Decay in linear regression corresponds to MAP estimation under which weight prior?',
          options: ['Phân phối Laplace (tạo thưa)', 'Phân phối Chuẩn (Gaussian) trung bình 0', 'Phân phối Đều (Uniform)', 'Phân phối Poisson'],
          optionsEn: ['Laplace prior (sparse)', 'Zero-mean Gaussian prior', 'Uniform prior', 'Poisson prior'],
          answer: 1,
          explain: 'Log mật độ phân phối Gaussian $\\mathcal{N}(0, \\sigma^2\\mathbf{I})$ tỉ lệ với $-\\frac{1}{2\\sigma^2}\\|\\mathbf{w}\\|_2^2$, tương đương chính xác hình phạt $L_2$.',
          explainEn: 'The log-density of $\\mathcal{N}(0, \\sigma^2\\mathbf{I})$ is proportional to $-\\|\\mathbf{w}\\|_2^2$, matching $L_2$ regularization.'
        },
        {
          q: 'Với 2 vector khác không $\\mathbf{x}, \\mathbf{y} \\in \\mathbb{R}^d$, khi $\\mathbf{x}^\\top \\mathbf{y} = 0$ thì góc $\\theta$ giữa chúng bằng bao nhiêu?',
          qEn: 'For nonzero vectors $\\mathbf{x}, \\mathbf{y} \\in \\mathbb{R}^d$, what does $\\mathbf{x}^\\top \\mathbf{y} = 0$ imply about their angle $\\theta$?',
          options: ['$0^\\circ$ (cùng phương)', '$45^\\circ$', '$90^\\circ$ (trực giao)', '$180^\\circ$ (ngược phương)'],
          optionsEn: ['$0^\\circ$ (aligned)', '$45^\\circ$', '$90^\\circ$ (orthogonal)', '$180^\\circ$ (opposed)'],
          answer: 2,
          explain: 'Do $\\cos\\theta = \\frac{\\mathbf{x}^\\top\\mathbf{y}}{\\|\\mathbf{x}\\|\\|\\mathbf{y}\\|} = 0 \\Rightarrow \\theta = 90^\\circ$ (hai vector vuông góc).',
          explainEn: 'Since $\\cos\\theta = \\mathbf{x}^\\top\\mathbf{y}/(\\|\\mathbf{x}\\|\\|\\mathbf{y}\\|) = 0$, the vectors are orthogonal ($90^\\circ$).'
        },
        {
          q: 'Trong bài toán phát hiện gian lận ngân hàng (chỉ 0.5% giao dịch là gian lận), thước đo nào đáng tin cậy nhất?',
          qEn: 'For imbalanced fraud detection (0.5% positive rate), which evaluation metric is most informative?',
          options: ['Accuracy thuần', 'Precision, Recall, F1 và PR-AUC', 'MSE', 'R-squared'],
          optionsEn: ['Raw Accuracy', 'Precision, Recall, F1 and PR-AUC', 'MSE', 'R-squared'],
          answer: 1,
          explain: 'Mô hình đoán toàn bộ "không gian lận" vẫn đạt 99.5% Accuracy nhưng Recall = 0; cần dùng Precision/Recall/F1 và PR-AUC.',
          explainEn: 'A majority-class predictor gets 99.5% accuracy with 0% recall; Precision/Recall/F1 and PR-AUC reveal true performance.'
        }
      ]
    },
    {
      id: 'quiz-dl-modern',
      title: 'Kiểm tra nhanh 2: CNN, Optimization, Transformer và Generative AI',
      titleEn: 'Quick Quiz 2: CNN, Optimization, Transformers and Generative AI',
      questions: [
        {
          q: 'Ảnh đầu vào $32\\times 32$ đi qua tầng `Conv2d` với kernel $K=3$, padding $P=1$, stride $S=2$ cho đầu ra kích thước bao nhiêu?',
          qEn: 'An input of size $32\\times 32$ passed through `Conv2d(K=3, P=1, S=2)` produces what spatial size?',
          options: ['$32\\times 32$', '$16\\times 16$', '$15\\times 15$', '$8\\times 8$'],
          optionsEn: ['$32\\times 32$', '$16\\times 16$', '$15\\times 15$', '$8\\times 8$'],
          answer: 1,
          explain: '$H_{\\text{out}} = \\lfloor (32 + 2\\cdot 1 - 3)/2 \\rfloor + 1 = \\lfloor 31/2 \\rfloor + 1 = 15 + 1 = 16$.',
          explainEn: '$H_{\\text{out}} = \\lfloor (32 + 2 - 3)/2 \\rfloor + 1 = 16$.'
        },
        {
          q: 'Trong Scaled Dot-Product Attention $\\mathrm{softmax}(\\mathbf{Q}\\mathbf{K}^\\top / \\sqrt{d_k})\\mathbf{V}$, vì sao cần chia cho $\\sqrt{d_k}$?',
          qEn: 'Why do we divide $\\mathbf{Q}\\mathbf{K}^\\top$ by $\\sqrt{d_k}$ in Scaled Dot-Product Attention?',
          options: ['Giảm số tham số của mạng', 'Giữ phương sai tích vô hướng ổn định, tránh bão hòa Softmax làm triệt tiêu gradient', 'Tăng tốc nhân ma trận lên $\\sqrt{d_k}$ lần', 'Thay thế Positional Encoding'],
          optionsEn: ['Reduce parameter count', 'Keep dot-product variance ~1 so Softmax does not saturate with vanishing gradients', 'Speed up matmul by $\\sqrt{d_k}$', 'Replace Positional Encoding'],
          answer: 1,
          explain: 'Khi $d_k$ lớn, phương sai của $\\mathbf{q}^\\top\\mathbf{k}$ tỉ lệ với $d_k$, đẩy Softmax về gần 0/1 nơi đạo hàm xấp xỉ 0.',
          explainEn: 'Without scaling, dot-product variance grows as $d_k$, pushing Softmax into near-zero gradient regions.'
        },
        {
          q: 'So với Random Forest (Bagging), điểm khác biệt bản chất của Gradient Boosting (XGBoost) là gì?',
          qEn: 'What distinguishes Gradient Boosting (XGBoost) from Random Forest (Bagging)?',
          options: ['Boosting xây cây tuần tự khớp phần dư/gradient âm để giảm Bias, còn Bagging xây cây song song độc lập để giảm Variance', 'Boosting chỉ dùng cho phân loại ảnh', 'Random Forest luôn có Bias thấp hơn Boosting', 'XGBoost không cần hàm mất mát khả vi'],
          optionsEn: ['Boosting builds trees sequentially on negative gradients to reduce Bias; Bagging averages parallel trees to reduce Variance', 'Boosting only works on images', 'Random Forest always has lower Bias', 'XGBoost does not use differentiable losses'],
          answer: 0,
          explain: 'Bagging lấy trung bình nhiều cây sâu độc lập để hạ phương sai; Boosting cộng dồn tuần tự các cây nông sửa sai số của bước trước để hạ độ lệch.',
          explainEn: 'Bagging reduces variance via parallel averaging; Boosting reduces bias via sequential residual fitting.'
        }
      ]
    }
  ];
})();
