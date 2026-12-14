/* =========================================================================
 * LENSA ML CATALOG – TOÀN BỘ 108 BÀI MINH HỌA (17 DANH MỤC), 27 BITES & 4 GAMES
 * Mô phỏng 100% cấu trúc học tập trực quan của Lensa ML (song ngữ VI / EN)
 * ========================================================================= */
(function () {
  const TRACKS = [
    { id: 'foundations', nameVi: 'Nền tảng Toán học', nameEn: 'Foundations', color: '#38bdf8' },
    { id: 'core-ml', nameVi: 'Học máy Cốt lõi', nameEn: 'Core ML', color: '#fbbf24' },
    { id: 'deep-learning', nameVi: 'Học sâu', nameEn: 'Deep Learning', color: '#a78bfa' },
    { id: 'llms-genai', nameVi: 'LLM & AI Tạo sinh', nameEn: 'LLMs & GenAI', color: '#2dd4bf' },
    { id: 'ai-engineering', nameVi: 'Kỹ thuật AI', nameEn: 'AI Engineering', color: '#f472b6' }
  ];

  const CATEGORIES = [
    { id: 'neural-nets', nameVi: 'MẠNG NƠ-RON', nameEn: 'NEURAL NETS', track: 'deep-learning', color: '#818cf8' },
    { id: 'optimization', nameVi: 'TỐI ƯU HÓA', nameEn: 'OPTIMIZATION', track: 'core-ml', color: '#38bdf8' },
    { id: 'evaluation', nameVi: 'ĐÁNH GIÁ MÔ HÌNH', nameEn: 'EVALUATION', track: 'core-ml', color: '#4ade80' },
    { id: 'classic-ml', nameVi: 'HỌC MÁY CỔ ĐIỂN', nameEn: 'CLASSIC ML', track: 'core-ml', color: '#fbbf24' },
    { id: 'calculus', nameVi: 'GIẢI TÍCH', nameEn: 'CALCULUS', track: 'foundations', color: '#fb923c' },
    { id: 'linear-alg', nameVi: 'ĐẠI SỐ TUYẾN TÍNH', nameEn: 'LINEAR ALG.', track: 'foundations', color: '#38bdf8' },
    { id: 'probability', nameVi: 'XÁC SUẤT & THỐNG KÊ', nameEn: 'PROBABILITY', track: 'foundations', color: '#2dd4bf' },
    { id: 'learning', nameVi: 'HUẤN LUYỆN MẠNG SÂU', nameEn: 'LEARNING', track: 'deep-learning', color: '#a78bfa' },
    { id: 'architectures', nameVi: 'KIẾN TRÚC SÂU', nameEn: 'ARCHITECTURES', track: 'deep-learning', color: '#f472b6' },
    { id: 'attention', nameVi: 'CƠ CHẾ ATTENTION', nameEn: 'ATTENTION', track: 'llms-genai', color: '#818cf8' },
    { id: 'nlp', nameVi: 'XỬ LÝ NGÔN NGỮ (NLP)', nameEn: 'NLP', track: 'llms-genai', color: '#2dd4bf' },
    { id: 'vision', nameVi: 'THỊ GIÁC MÁY TÍNH', nameEn: 'VISION', track: 'deep-learning', color: '#fb923c' },
    { id: 'genai', nameVi: 'AI TẠO SINH', nameEn: 'GENAI', track: 'llms-genai', color: '#f472b6' },
    { id: 'applied', nameVi: 'ỨNG DỤNG & ĐẶC TRƯNG', nameEn: 'APPLIED', track: 'core-ml', color: '#4ade80' },
    { id: 'llm-inference', nameVi: 'SUY LUẬN LLM', nameEn: 'LLM INFERENCE', track: 'ai-engineering', color: '#38bdf8' },
    { id: 'llm-training', nameVi: 'HUẤN LUYỆN LLM', nameEn: 'LLM TRAINING', track: 'ai-engineering', color: '#a78bfa' },
    { id: 'production', nameVi: 'VẬN HÀNH THỰC TẾ', nameEn: 'IN PRODUCTION', track: 'ai-engineering', color: '#fbbf24' }
  ];

  // Compact schema: [slug, cat, en, vi, engine, variant, lessonId, prereqs, formula]
  const RAW_EXPLAINERS = [
    // 1. NEURAL NETS (6)
    ['neural-net', 'neural-nets', 'Neural Networks', 'Mạng Nơ-ron Nhân tạo', 'neural-net', 'full', 'bai-5', [], 'h = \\sigma(Wx + b),\\; \\hat{y} = \\sigma(w^\\top h + b_2)'],
    ['forward-prop', 'neural-nets', 'Forward Propagation', 'Lan truyền xuôi (Forward Pass)', 'neural-net', 'forward', 'bai-5', ['neural-net'], 'a^{(l)} = \\sigma(W^{(l)} a^{(l-1)} + b^{(l)})'],
    ['perceptron', 'neural-nets', 'The Perceptron', 'Bộ phân loại Perceptron', 'neural-net', 'perceptron', 'bai-5', [], '\\hat{y} = \\text{sign}(w^\\top x + b)'],
    ['bias-decision-boundaries', 'neural-nets', 'Bias & Decision Boundaries', 'Độ lệch Bias & Biên quyết định', 'neural-net', 'boundary', 'bai-4', ['perceptron'], 'w_1 x_1 + w_2 x_2 + b = 0'],
    ['softmax', 'neural-nets', 'Softmax, Logits & Temperature', 'Softmax, Logits & Nhiệt độ T', 'nlp-llm', 'sampling', 'bai-3-4', ['forward-prop'], 'P(y_i) = \\frac{e^{z_i/T}}{\\sum_j e^{z_j/T}}'],
    ['classification-regression', 'neural-nets', 'Classification vs Regression', 'Phân loại và Hồi quy', 'classic-ml', 'cls-reg', 'bai-3', [], '\\hat{y}_{\\text{reg}} \\in \\mathbb{R},\\quad \\hat{y}_{\\text{cls}} \\in \\{0,1\\}'],

    // 2. OPTIMIZATION (5)
    ['loss-functions', 'optimization', 'Loss Functions', 'Hàm mất mát (Loss Functions)', 'gradient-descent', 'loss', 'bai-3', ['classification-regression'], '\\mathcal{L}_{\\text{MSE}} = \\frac{1}{n}\\sum(y_i - \\hat{y}_i)^2'],
    ['gradient-descent', 'optimization', 'Gradient Descent', 'Hạ Gradient (Gradient Descent)', 'gradient-descent', 'full', 'bai-12b', ['loss-functions', 'derivative'], '\\theta_{t+1} = \\theta_t - \\alpha \\nabla_\\theta \\mathcal{L}(\\theta_t)'],
    ['hyperparameters', 'optimization', 'Hyperparameters', 'Siêu tham số (Hyperparameters)', 'gradient-descent', 'lr', 'bai-12b', ['gradient-descent'], '\\alpha,\\; B,\\; \\lambda,\\; d_{\\text{hidden}}'],
    ['feature-scaling', 'optimization', 'Feature Scaling', 'Chuẩn hóa Đặc trưng (Feature Scaling)', 'gradient-descent', 'contour', 'bai-2-3', ['gradient-descent'], 'x_{\\text{norm}} = \\frac{x - \\mu}{\\sigma}'],
    ['epochs-batching', 'optimization', 'Epochs & Batching', 'Epoch & Chia lô (Mini-Batch)', 'gradient-descent', 'batch', 'bai-12b', ['gradient-descent'], '\\text{steps/epoch} = \\lceil N / B \\rceil'],

    // 3. EVALUATION (8)
    ['model-evaluation', 'evaluation', 'Model Evaluation & Metrics', 'Đánh giá Mô hình & Chỉ số (ROC/F1)', 'evaluation', 'roc', 'bai-4', ['classification-regression'], 'F_1 = \\frac{2 \\cdot \\text{Prec} \\cdot \\text{Rec}}{\\text{Prec} + \\text{Rec}}'],
    ['train-val-test', 'evaluation', 'Train, Validation & Test Sets', 'Tập Huấn luyện, Kiểm định & Kiểm thử', 'evaluation', 'split', 'bai-2-6', [], 'D = D_{\\text{train}} \\cup D_{\\text{val}} \\cup D_{\\text{test}}'],
    ['bias-variance-tradeoff', 'evaluation', 'Bias-Variance Tradeoff', 'Đánh đổi Độ chệch – Phương sai', 'evaluation', 'bias-var', 'bai-2-6', ['train-val-test'], '\\mathbb{E}[(y-\\hat{f})^2] = \\text{Bias}^2 + \\text{Var} + \\sigma^2'],
    ['cross-validation', 'evaluation', 'Cross-Validation', 'Kiểm định chéo K-Fold', 'evaluation', 'kfold', 'bai-2-6', ['train-val-test'], '\\text{CV}_K = \\frac{1}{K}\\sum_{k=1}^K \\mathcal{L}_k'],
    ['learning-curves', 'evaluation', 'Learning Curves', 'Đường cong Học tập (Learning Curves)', 'evaluation', 'curves', 'bai-2-6', ['bias-variance-tradeoff'], 'J_{\\text{train}}(m) \\uparrow,\\; J_{\\text{val}}(m) \\downarrow'],
    ['curse-of-dimensionality', 'evaluation', 'Curse of Dimensionality', 'Lời nguyền Chiều dữ liệu', 'evaluation', 'curse', 'bai-4c', [], 'V_{\\text{ball}}(d) / V_{\\text{cube}}(d) \\to 0'],
    ['class-imbalance', 'evaluation', 'Class Imbalance & Resampling', 'Mất cân bằng lớp & Lấy mẫu lại', 'evaluation', 'imbalance', 'bai-4', ['model-evaluation'], '\\text{PR-AUC} \\gg \\text{Accuracy}_{\\text{naive}}'],
    ['feature-selection', 'evaluation', 'Feature Selection', 'Chọn lọc Đặc trưng', 'evaluation', 'feat-sel', 'd2l-3-6', ['bias-variance-tradeoff'], 'I(X_j; Y) = \\sum p(x,y)\\log\\frac{p(x,y)}{p(x)p(y)}'],

    // 4. CLASSIC ML (8)
    ['decision-trees', 'classic-ml', 'Decision Trees & Splitting', 'Cây Quyết định & Phân hoạch Gini/Entropy', 'classic-ml', 'dtree', 'cs-27-15', [], 'G = 1 - \\sum_k p_k^2'],
    ['knn', 'classic-ml', 'K-Nearest Neighbors', 'K-Láng giềng Gần nhất (KNN)', 'classic-ml', 'knn', 'cs-27-14', ['norms-distances'], '\\hat{y}(x) = \\text{mode}\\{y_i : i \\in \\mathcal{N}_K(x)\\}'],
    ['svm', 'classic-ml', 'Support Vector Machines', 'Máy Vector Hỗ trợ (SVM)', 'classic-ml', 'svm', 'bai-4b', ['bias-decision-boundaries'], '\\min \\frac{1}{2}\\|w\\|^2 \\;\\text{s.t.}\\; y_i(w^\\top x_i + b) \\ge 1'],
    ['naive-bayes', 'classic-ml', 'Naive Bayes Classifier', 'Bộ phân loại Naive Bayes', 'probability', 'bayes', 'd2l-24-3', ['bayes-theorem'], 'P(y|x) \\propto P(y)\\prod_j P(x_j|y)'],
    ['k-means', 'classic-ml', 'K-Means Clustering', 'Phân cụm K-Means (Voronoi)', 'classic-ml', 'kmeans', 'bai-4c', ['norms-distances'], '\\min \\sum_{k=1}^K \\sum_{x \\in C_k} \\|x - \\mu_k\\|^2'],
    ['bagging-random-forests', 'classic-ml', 'Bagging & Random Forests', 'Bagging & Rừng Ngẫu nhiên', 'classic-ml', 'forest', 'cs-27-16', ['decision-trees'], '\\hat{f}_{\\text{RF}}(x) = \\frac{1}{B}\\sum_{b=1}^B T_b(x)'],
    ['gradient-boosting', 'classic-ml', 'Gradient Boosting', 'Tăng cường Gradient (GBDT)', 'classic-ml', 'boosting', 'cs-27-16', ['decision-trees', 'gradient-descent'], 'F_m(x) = F_{m-1}(x) + \\eta h_m(x)'],
    ['ensemble-stacking', 'classic-ml', 'Ensemble Methods & Stacking', 'Học Kết hợp & Stacking', 'classic-ml', 'stacking', 'cs-27-16', ['bagging-random-forests', 'gradient-boosting'], '\\hat{y} = g(\\hat{f}_1(x), \\dots, \\hat{f}_M(x))'],

    // 5. CALCULUS (7)
    ['derivative', 'calculus', 'Derivatives', 'Đạo hàm & Độ dốc tiếp tuyến', 'calculus', 'derivative', 'bai-2e', [], "f'(x) = \\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}"],
    ['chain-rule', 'calculus', 'The Chain Rule', 'Quy tắc Dây chuyền (Chain Rule)', 'calculus', 'chain-rule', 'bai-2f', ['derivative'], '\\frac{dL}{dx} = \\frac{dL}{dy} \\cdot \\frac{dy}{dx}'],
    ['matrix-calculus', 'calculus', 'Matrix Calculus & Jacobians', 'Giải tích Ma trận & Jacobian', 'calculus', 'jacobian', 'bai-2e', ['chain-rule', 'linear-algebra'], 'J_{ij} = \\frac{\\partial f_i}{\\partial x_j}'],
    ['convex-optimization', 'calculus', 'Convexity, Minima & Saddle Points', 'Tính lồi, Cực tiểu & Điểm yên ngựa', 'calculus', 'convex', 'bai-2e', ['derivative'], 'f(\\lambda x + (1-\\lambda)y) \\le \\lambda f(x) + (1-\\lambda)f(y)'],
    ['constrained-optimization', 'calculus', 'Constrained Optimization', 'Tối ưu có Ràng buộc (Lagrange)', 'calculus', 'lagrange', 'bai-4b', ['convex-optimization'], '\\mathcal{L}(x,\\lambda) = f(x) + \\lambda g(x)'],
    ['partial-derivatives', 'calculus', 'Partial Derivatives & Gradients', 'Đạo hàm riêng & Vector Gradient', 'calculus', 'gradient', 'bai-2e', ['derivative'], '\\nabla f(x,y) = \\left[\\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y}\\right]^\\top'],
    ['logarithms-exponentials', 'calculus', 'Logarithms & Exponentials', 'Hàm Logarit & Hàm Mũ', 'calculus', 'logexp', 'bai-2e', [], '\\log(ab) = \\log a + \\log b,\\; \\frac{d}{dx}e^x = e^x'],

    // 6. LINEAR ALGEBRA (5)
    ['linear-algebra', 'linear-alg', 'Linear Algebra', 'Đại số Tuyến tính & Phép biến đổi', 'linear-alg', 'transform', 'bai-2d', [], 'y = Ax = x_1 a_1 + x_2 a_2'],
    ['tensor-operations', 'linear-alg', 'Tensors, Broadcasting & Reshaping', 'Tensor, Broadcasting & Định dạng lại', 'linear-alg', 'tensor', 'bai-2d', ['linear-algebra'], '(B, 1, D) + (1, T, D) \\to (B, T, D)'],
    ['eigenvalues', 'linear-alg', 'Eigenvalues & Eigenvectors', 'Trị riêng & Vector riêng', 'linear-alg', 'eigen', 'bai-2d', ['linear-algebra'], 'Av = \\lambda v'],
    ['norms-distances', 'linear-alg', 'Norms & Distance Metrics', 'Chuẩn L1/L2 & Độ đo Khoảng cách', 'linear-alg', 'norms', 'bai-2d', ['linear-algebra'], '\\|x\\|_p = \\left(\\sum |x_i|^p\\right)^{1/p}'],
    ['svd', 'linear-alg', 'Singular Value Decomposition', 'Phân tích Giá trị Kỳ dị (SVD)', 'linear-alg', 'svd', 'bai-4c', ['eigenvalues'], 'A = U \\Sigma V^\\top'],

    // 7. PROBABILITY (8)
    ['probability', 'probability', 'Probability & Distributions', 'Xác suất & Các phân phối chuẩn', 'probability', 'dist', 'bai-2g', [], '\\mathcal{N}(x|\\mu,\\sigma^2) = \\frac{1}{\\sqrt{2\\pi\\sigma^2}}e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}'],
    ['bayes-theorem', 'probability', "Bayes' Theorem", 'Định lý Bayes & Hậu nghiệm', 'probability', 'bayes', 'd2l-24-3', ['probability'], 'P(A|B) = \\frac{P(B|A)P(A)}{P(B)}'],
    ['information-theory', 'probability', 'Entropy & Cross-Entropy', 'Entropy & Cross-Entropy', 'probability', 'entropy', 'bai-2g', ['logarithms-exponentials'], 'H(p,q) = -\\sum_x p(x)\\log q(x)'],
    ['kl-divergence', 'probability', 'KL Divergence', 'Phân kỳ Kullback-Leibler (KL)', 'probability', 'kl', 'bai-2g', ['information-theory'], 'D_{KL}(P\\|Q) = \\sum_x P(x)\\log\\frac{P(x)}{Q(x)}'],
    ['statistics-essentials', 'probability', 'Statistics Essentials', 'Thống kê Cốt lõi (Mean, Var, Cov)', 'probability', 'stats', 'bai-2g', ['probability'], '\\text{Var}(X) = \\mathbb{E}[(X-\\mu)^2]'],
    ['mle-map', 'probability', 'MLE & MAP Estimation', 'Ước lượng Hợp lý cực đại MLE & MAP', 'probability', 'mle', 'd2l-24-3', ['bayes-theorem'], '\\hat{\\theta}_{\\text{MAP}} = \\arg\\max_\\theta P(D|\\theta)P(\\theta)'],
    ['sampling-monte-carlo', 'probability', 'Sampling & Monte Carlo', 'Lấy mẫu & Phương pháp Monte Carlo', 'probability', 'montecarlo', 'bai-2g', ['probability'], '\\mathbb{E}[f(X)] \\approx \\frac{1}{N}\\sum_{i=1}^N f(x_i)'],
    ['hypothesis-testing', 'probability', 'Hypothesis Testing', 'Kiểm định Giả thuyết & p-value', 'probability', 'hypo', 'bai-2g', ['statistics-essentials'], 'p = P(|T| \\ge |t_{\\text{obs}}| \\mid H_0)'],

    // 8. LEARNING (9)
    ['backprop', 'learning', 'Backpropagation', 'Lan truyền ngược (Backpropagation)', 'deep-learning', 'backprop', 'bai-6', ['forward-prop', 'chain-rule'], '\\delta^{(l)} = ((W^{(l+1)})^\\top \\delta^{(l+1)}) \\odot \\sigma\'(z^{(l)})'],
    ['activation-functions', 'learning', 'Activation Functions', 'Hàm Kích hoạt (ReLU, GELU, Sigmoid)', 'deep-learning', 'activation', 'bai-5', ['forward-prop'], '\\text{ReLU}(z)=\\max(0,z),\\; \\text{GELU}(z)=z\\Phi(z)'],
    ['overfitting', 'learning', 'Overfitting & Underfitting', 'Quá khớp & Dưới khớp', 'evaluation', 'bias-var', 'bai-2-6', ['train-val-test'], 'J_{\\text{train}} \\ll J_{\\text{val}}'],
    ['regularization', 'learning', 'Regularization', 'Điều chuẩn (L1, L2 & Dropout)', 'deep-learning', 'reg', 'd2l-3-5', ['overfitting'], '\\mathcal{L}_{\\text{reg}} = \\mathcal{L} + \\lambda\\|w\\|_2^2'],
    ['optimizers', 'learning', 'Optimizers', 'Bộ tối ưu (SGD, Momentum, AdamW)', 'deep-learning', 'optimizers', 'bai-12b', ['gradient-descent'], 'm_t = \\beta_1 m_{t-1} + (1-\\beta_1)g_t'],
    ['batch-normalization', 'learning', 'Batch Normalization', 'Chuẩn hóa Theo lô (BatchNorm)', 'deep-learning', 'batchnorm', 'd2l-6-5', ['feature-scaling'], '\\hat{x} = \\frac{x-\\mu_B}{\\sqrt{\\sigma_B^2+\\epsilon}},\\; y = \\gamma\\hat{x}+\\beta'],
    ['weight-initialization', 'learning', 'Weight Initialization', 'Khởi tạo Trọng số (Xavier / He)', 'deep-learning', 'init', 'bai-6', ['backprop'], '\\text{Var}(W) = \\frac{2}{n_{\\text{in}}}'],
    ['gradient-problems', 'learning', 'Vanishing & Exploding Gradients', 'Triệt tiêu & Bùng nổ Gradient', 'deep-learning', 'grad-prob', 'bai-6', ['backprop'], '\\prod_{l=1}^L W^{(l)}\\sigma\'(z^{(l)}) \\to 0 \\text{ or } \\infty'],
    ['learning-rate-scheduling', 'learning', 'Learning Rate Scheduling', 'Lập lịch Tốc độ học (Warmup + Cosine)', 'deep-learning', 'lr-sched', 'bai-12b', ['optimizers'], '\\alpha_t = \\alpha_{\\min} + \\frac{1}{2}(\\alpha_{\\max}-\\alpha_{\\min})(1+\\cos\\frac{\\pi t}{T})'],

    // 9. ARCHITECTURES (6)
    ['cnn', 'architectures', 'Convolutional Neural Networks', 'Mạng Tích chập (CNN)', 'architectures', 'cnn', 'bai-8', ['backprop'], '(I * K)[i,j] = \\sum_m \\sum_n I[i+m,j+n]K[m,n]'],
    ['rnn', 'architectures', 'Recurrent Neural Networks', 'Mạng Hồi quy (RNN)', 'architectures', 'rnn', 'bai-16', ['backprop'], 'h_t = \\tanh(W_{xh}x_t + W_{hh}h_{t-1} + b)'],
    ['lstm', 'architectures', 'LSTMs', 'Mạng Bộ nhớ Dài-Ngắn (LSTM)', 'architectures', 'lstm', 'bai-17', ['rnn', 'gradient-problems'], 'c_t = f_t \\odot c_{t-1} + i_t \\odot \\tilde{c}_t'],
    ['autoencoders', 'architectures', 'Autoencoders & VAEs', 'Autoencoder & VAE', 'architectures', 'vae', 'bai-20', ['kl-divergence'], '\\mathcal{L}_{\\text{VAE}} = \\text{Recon} + D_{KL}(q(z|x)\\|p(z))'],
    ['gans', 'architectures', 'GANs', 'Mạng Sinh Đối kháng (GAN)', 'architectures', 'gan', 'bai-20', ['backprop'], '\\min_G \\max_D \\mathbb{E}[\\log D(x)] + \\mathbb{E}[\\log(1-D(G(z)))]'],
    ['skip-connections', 'architectures', 'Skip Connections & ResNets', 'Kết nối tắt & ResNet', 'architectures', 'resnet', 'd2l-6-6', ['cnn', 'gradient-problems'], 'y = \\mathcal{F}(x, W) + x'],

    // 10. ATTENTION (6)
    ['attention-mechanisms', 'attention', 'How Self-Attention Works', 'Cơ chế Self-Attention hoạt động ra sao', 'attention', 'full', 'bai-19b', ['softmax'], '\\text{Attn}(Q,K,V) = \\text{softmax}\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V'],
    ['multi-head-attention', 'attention', 'Multi-Head Attention', 'Attention Đa đầu (Multi-Head)', 'attention', 'multihead', 'bai-19b', ['attention-mechanisms'], '\\text{MHA} = \\text{Concat}(\\text{head}_1,\\dots,\\text{head}_h)W^O'],
    ['cross-attention', 'attention', 'Cross-Attention', 'Attention Chéo (Cross-Attention)', 'attention', 'cross', 'bai-19b', ['attention-mechanisms'], 'Q = X_{\\text{dec}}W_Q,\\; K,V = X_{\\text{enc}}W_{K,V}'],
    ['positional-encoding', 'attention', 'Positional Encoding', 'Mã hóa Vị trí (Sinusoidal & RoPE)', 'attention', 'pos-enc', 'bai-19b', ['attention-mechanisms'], 'PE_{(pos,2i)} = \\sin(pos / 10000^{2i/d})'],
    ['transformers', 'attention', 'The Transformer Architecture', 'Kiến trúc Transformer', 'attention', 'transformer', 'bai-19b', ['multi-head-attention', 'positional-encoding', 'skip-connections'], 'x' + "'" + ' = \\text{LN}(x + \\text{MHA}(x))'],
    ['decoder-only', 'attention', 'Decoder-Only Transformers', 'Transformer Chỉ Giải mã (GPT/Llama)', 'attention', 'causal', 'd2l-11-2', ['transformers'], 'M_{ij} = -\\infty \\;\\text{for}\\; j > i'],

    // 11. NLP (11)
    ['tokenization-bpe', 'nlp', 'Tokenization & BPE', 'Tách Token & Mã hóa BPE', 'nlp-llm', 'bpe', 'd2l-18-1', [], '\\text{merge}(a,b) = \\arg\\max \\text{freq}(a,b)'],
    ['tf-idf', 'nlp', 'TF-IDF', 'Trọng số Từ vựng TF-IDF', 'nlp-llm', 'tfidf', 'd2l-18-1', [], '\\text{tfidf}(t,d) = \\text{tf}(t,d) \\cdot \\log\\frac{N}{\\text{df}(t)}'],
    ['bag-of-words', 'nlp', 'Bag of Words', 'Mô hình Túi từ (Bag of Words)', 'nlp-llm', 'bow', 'd2l-18-1', [], 'v_d = [\\text{count}(w_1,d), \\dots, \\text{count}(w_V,d)]'],
    ['word2vec', 'nlp', 'Word2Vec & Word Embeddings', 'Word2Vec & Vector Nhúng từ', 'nlp-llm', 'embed', 'd2l-18-1', ['softmax'], '\\vec{\\text{king}} - \\vec{\\text{man}} + \\vec{\\text{woman}} \\approx \\vec{\\text{queen}}'],
    ['cbow', 'nlp', 'CBOW', 'Mô hình CBOW (Ngữ cảnh → Từ)', 'nlp-llm', 'cbow', 'd2l-18-1', ['word2vec'], 'P(w_t \\mid w_{t-c}, \\dots, w_{t+c})'],
    ['skip-gram', 'nlp', 'Skip-gram', 'Mô hình Skip-gram (Từ → Ngữ cảnh)', 'nlp-llm', 'skipgram', 'd2l-18-1', ['word2vec'], '\\prod_{-c\\le j\\le c} P(w_{t+j} \\mid w_t)'],
    ['text-classification', 'nlp', 'Text Classification & Sentiment', 'Phân loại Văn bản & Cảm xúc', 'nlp-llm', 'sentiment', 'd2l-18-4', ['word2vec'], 'P(y=\\text{pos} \\mid x) = \\sigma(w^\\top \\bar{e}_x + b)'],
    ['seq2seq', 'nlp', 'Seq2Seq & Beam Search', 'Seq2Seq & Tìm kiếm Chùm (Beam Search)', 'nlp-llm', 'beam', 'd2l-8-5', ['lstm'], '\\hat{y} = \\arg\\max_{y_{1:T}} \\sum_t \\log P(y_t|y_{<t},x)'],
    ['ner', 'nlp', 'Named Entity Recognition', 'Nhận diện Thực thể Tên (NER)', 'nlp-llm', 'ner', 'd2l-18-4', ['tokenization-bpe'], 'y_t \\in \\{\\text{B-PER}, \\text{I-LOC}, \\text{B-ORG}, \\text{O}\\}'],
    ['language-modeling', 'nlp', 'Language Modeling', 'Mô hình hóa Ngôn ngữ (Next-Token)', 'nlp-llm', 'lm', 'd2l-11-2', ['softmax'], 'P(x_{1:T}) = \\prod_{t=1}^T P(x_t \\mid x_{<t})'],
    ['bert-masked-lm', 'nlp', 'BERT & Masked Language Modeling', 'BERT & Mô hình Ngôn ngữ Che mặt nạ', 'nlp-llm', 'bert', 'd2l-18-7', ['transformers'], 'P(x_{\\text{[MASK]}} \\mid x_{\\setminus M})'],

    // 12. VISION (4)
    ['pooling', 'vision', 'Pooling & Downsampling', 'Gộp (Max/Avg Pooling) & Giảm mẫu', 'architectures', 'pooling', 'bai-8', ['cnn'], 'Y[i,j] = \\max_{m,n} X[si+m, sj+n]'],
    ['object-detection', 'vision', 'Object Detection', 'Phát hiện Đối tượng (IoU & NMS)', 'architectures', 'detect', 'bai-9b', ['cnn'], '\\text{IoU} = \\frac{|A \\cap B|}{|A \\cup B|}'],
    ['image-segmentation', 'vision', 'Image Segmentation', 'Phân đoạn Ảnh (U-Net / Mask)', 'architectures', 'seg', 'bai-9b', ['cnn'], '\\text{Dice} = \\frac{2|P \\cap G|}{|P| + |G|}'],
    ['data-augmentation', 'vision', 'Data Augmentation', 'Tăng cường Dữ liệu Ảnh', 'architectures', 'augment', 'bai-8', ['overfitting'], 'x\' = T_{\\theta}(x),\\; T \\in \\{\\text{Flip, Crop, Rotate}\\}'],

    // 13. GENAI (4)
    ['diffusion-models', 'genai', 'Diffusion Models', 'Mô hình Khuếch tán (Diffusion)', 'architectures', 'diffusion', 'bai-22b', ['probability'], 'x_t = \\sqrt{\\bar{\\alpha}_t}x_0 + \\sqrt{1-\\bar{\\alpha}_t}\\epsilon'],
    ['rlhf', 'genai', 'RLHF', 'Học Tăng cường từ Phản hồi Người (RLHF)', 'nlp-llm', 'rlhf', 'd2l-11-3', ['kl-divergence', 'decoder-only'], '\\max_\\pi \\mathbb{E}[r(x,y)] - \\beta D_{KL}(\\pi\\|\\pi_{\\text{ref}})'],
    ['lora', 'genai', 'LoRA & Parameter-Efficient Fine-Tuning', 'Tinh chỉnh Hiệu quả Tham số (LoRA)', 'nlp-llm', 'lora', 'd2l-11-3', ['svd', 'decoder-only'], 'W\' = W_0 + \\frac{\\alpha}{r} B A,\\; r \\ll d'],
    ['rag', 'genai', 'Retrieval-Augmented Generation', 'Tạo sinh Tăng cường Truy xuất (RAG)', 'nlp-llm', 'rag', 'd2l-11-3', ['embeddings', 'decoder-only'], 'P(y|x) = \\sum_{d \\in \\text{Top-}k} P(d|x)P(y|x,d)'],

    // 14. APPLIED (5)
    ['feature-extraction', 'applied', 'Feature Extraction', 'Trích xuất Đặc trưng', 'evaluation', 'feat-sel', 'bai-2-3', [], '\\phi: \\mathcal{X}_{\\text{raw}} \\to \\mathbb{R}^d'],
    ['data-preprocessing', 'applied', 'Data Preprocessing', 'Tiền xử lý & Làm sạch Dữ liệu', 'gradient-descent', 'contour', 'bai-2-3', ['feature-scaling'], 'x \\mapsto \\text{Impute} \\to \\text{Encode} \\to \\text{Scale}'],
    ['embeddings', 'applied', 'Embeddings', 'Không gian Vector Nhúng (Embeddings)', 'nlp-llm', 'embed', 'd2l-18-1', ['norms-distances'], '\\cos(u,v) = \\frac{u \\cdot v}{\\|u\\|\\|v\\|}'],
    ['transfer-learning', 'applied', 'Transfer Learning', 'Học Chuyển giao (Pretrain → Finetune)', 'architectures', 'resnet', 'bai-9', ['cnn'], '\\theta_{\\text{target}} = \\text{Finetune}(\\theta_{\\text{pretrained}})'],
    ['dimensionality-reduction', 'applied', 'Dimensionality Reduction', 'Giảm chiều Dữ liệu (PCA / t-SNE)', 'classic-ml', 'pca', 'bai-4c', ['svd', 'eigenvalues'], 'Z = X W_k,\\; W_k = [v_1,\\dots,v_k]'],

    // 15. LLM INFERENCE (8)
    ['llm-sampling', 'llm-inference', 'Sampling: Temperature, Top-k & Top-p', 'Lấy mẫu: Temperature, Top-k & Top-p', 'nlp-llm', 'sampling', 'd2l-11-2', ['softmax', 'decoder-only'], '\\sum_{w \\in V_p} P(w|x) \\ge p'],
    ['kv-cache', 'llm-inference', 'KV Cache', 'Bộ nhớ đệm KV Cache', 'kv-cache', 'full', 'd2l-11-2', ['decoder-only'], '\\text{Mem} = 2 \\cdot L \\cdot H_{kv} \\cdot d_h \\cdot S \\cdot B \\cdot \\text{bytes}'],
    ['quantization', 'llm-inference', 'Quantization', 'Lượng tử hóa Mô hình (FP16 → INT4)', 'nlp-llm', 'quant', 'd2l-11-2', ['kv-cache'], 'q = \\text{round}(x / s) + z'],
    ['mixture-of-experts', 'llm-inference', 'Mixture of Experts', 'Hỗn hợp Chuyên gia (MoE)', 'nlp-llm', 'moe', 'd2l-11-2', ['transformers'], 'y = \\sum_{i \\in \\text{Top-}k} G(x)_i E_i(x)'],
    ['speculative-decoding', 'llm-inference', 'Speculative Decoding', 'Giải mã Suy đoán (Draft + Verify)', 'nlp-llm', 'speculative', 'd2l-11-2', ['kv-cache'], 'p_{\\text{accept}} = \\min\\left(1, \\frac{p_{\\text{target}}(x)}{p_{\\text{draft}}(x)}\\right)'],
    ['flash-attention', 'llm-inference', 'FlashAttention', 'FlashAttention (IO-Aware Tiling)', 'nlp-llm', 'flash', 'bai-19b', ['attention-mechanisms'], 'O(N^2) \\text{ HBM} \\longrightarrow O(N) \\text{ SRAM Tiling}'],
    ['continuous-batching', 'llm-inference', 'Continuous Batching', 'Xử lý lô Liên tục (Continuous Batching)', 'nlp-llm', 'cont-batch', 'd2l-11-2', ['kv-cache'], '\\text{Slot}_{t+1} \\leftarrow \\text{NewReq on EOS}'],
    ['structured-outputs', 'llm-inference', 'Structured Outputs', 'Đầu ra Có cấu trúc (JSON Grammar)', 'nlp-llm', 'structured', 'd2l-11-2', ['llm-sampling'], 'z_i^{\\text{masked}} = -\\infty \\;\\text{if } t_i \\notin \\text{Valid}(G)'],

    // 16. LLM TRAINING (4)
    ['mixed-precision', 'llm-training', 'Mixed Precision Training', 'Huấn luyện Độ chính xác Hỗn hợp (BF16)', 'nlp-llm', 'quant', 'd2l-11-2', ['backprop'], 'W_{\\text{FP32}} \\leftarrow W_{\\text{FP32}} - \\alpha \\cdot \\nabla_{\\text{BF16}}'],
    ['distributed-training', 'llm-training', 'Distributed Training', 'Huấn luyện Phân tán (DP · TP · PP)', 'nlp-llm', 'dist-train', 'd2l-11-2', ['epochs-batching'], 'g_{\\text{sync}} = \\frac{1}{N}\\text{AllReduce}(g_1,\\dots,g_N)'],
    ['scaling-laws', 'llm-training', 'Scaling Laws', 'Định luật Mở rộng (Chinchilla)', 'nlp-llm', 'scaling', 'd2l-11-2', ['language-modeling'], 'L(N,D) = E + A N^{-\\alpha} + B D^{-\\beta}'],
    ['knowledge-distillation', 'llm-training', 'Knowledge Distillation', 'Chưng cất Tri thức (Teacher → Student)', 'nlp-llm', 'distill', 'd2l-11-2', ['kl-divergence', 'softmax'], '\\mathcal{L} = (1-\\alpha)\\mathcal{L}_{\\text{CE}} + \\alpha T^2 D_{KL}(p_T\\|q_S)'],

    // 17. IN PRODUCTION (4)
    ['vector-search', 'production', 'Vector Search & HNSW', 'Tìm kiếm Vector & Chỉ mục HNSW', 'nlp-llm', 'hnsw', 'd2l-18-1', ['embeddings'], '\\text{ANN}(q) \\approx \\arg\\max_{v \\in \\mathcal{D}} \\cos(q,v)'],
    ['chunking-reranking', 'production', 'Chunking & Reranking for RAG', 'Phân đoạn & Xếp hạng lại cho RAG', 'nlp-llm', 'rag', 'd2l-11-3', ['rag', 'vector-search'], '\\text{Score}(q,c) = f_{\\text{cross-enc}}(q,c)'],
    ['model-calibration', 'production', 'Model Calibration', 'Hiệu chỉnh Xác suất Mô hình (ECE)', 'evaluation', 'calib', 'bai-4', ['model-evaluation'], '\\text{ECE} = \\sum_m \\frac{|B_m|}{n}|\\text{acc}(B_m) - \\text{conf}(B_m)|'],
    ['data-drift', 'production', 'Data Drift & Model Monitoring', 'Trôi dạt Dữ liệu & Giám sát Mô hình', 'evaluation', 'drift', 'd2l-3-6', ['kl-divergence'], '\\text{PSI} = \\sum (p_i - q_i)\\ln(p_i/q_i)']
  ];

  const EXPLAINERS = RAW_EXPLAINERS.map((r, idx) => ({
    index: idx + 1,
    slug: r[0],
    cat: r[1],
    titleEn: r[2],
    titleVi: r[3],
    engine: r[4],
    variant: r[5],
    lessonId: r[6],
    prereqs: r[7],
    formula: r[8]
  }));

  const BY_SLUG = {};
  EXPLAINERS.forEach(e => { BY_SLUG[e.slug] = e; });

  // 27 Bites (2-minute visual explainers matching Lensa ML)
  const BITES = [
    { id: 'bf16-vs-fp16', tag: 'comparisons', slug: 'mixed-precision', titleEn: 'bf16 vs fp16', titleVi: 'bf16 và fp16 khác nhau thế nào?', subVi: 'Cùng 16-bit nhưng bf16 giữ nguyên dải động 8-bit mũ của fp32 để tránh tràn số gradient.', subEn: 'Same 16 bits, but bf16 keeps fp32’s 8-bit exponent range to avoid gradient overflow.' },
    { id: 'cont-vs-static', tag: 'comparisons', slug: 'continuous-batching', titleEn: 'Continuous vs static batching', titleVi: 'Continuous vs Static Batching', subVi: 'Chèn ngay yêu cầu mới khi một chuỗi kết thúc thay vì chờ câu dài nhất trong lô.', subEn: 'Insert new requests the moment a sequence finishes instead of waiting for the longest one.' },
    { id: 'moe-vs-dense', tag: 'comparisons', slug: 'mixture-of-experts', titleEn: 'MoE vs dense models', titleVi: 'Mô hình MoE vs Dense', subVi: 'Chỉ kích hoạt 2/8 chuyên gia cho mỗi token giúp tăng dung lượng mà giữ nguyên FLOPs.', subEn: 'Activate only 2 of 8 experts per token for massive capacity at constant FLOPs.' },
    { id: 'adam-vs-sgd', tag: 'comparisons', slug: 'optimizers', titleEn: 'Adam vs SGD', titleVi: 'Adam vs SGD', subVi: 'Adam tự điều chỉnh bước học từng tham số; SGD + Momentum thường tổng quát hóa tốt ở thị giác.', subEn: 'Adam adapts per-parameter step sizes; SGD + Momentum often generalizes cleanly in vision.' },
    { id: 'bagging-vs-boosting', tag: 'comparisons', slug: 'gradient-boosting', titleEn: 'Bagging vs boosting', titleVi: 'Bagging vs Boosting', subVi: 'Bagging giảm phương sai bằng chạy song song; Boosting giảm độ chệch bằng sửa sai tuần tự.', subEn: 'Bagging cuts variance in parallel; Boosting cuts bias sequentially by fitting residuals.' },
    { id: 'bias-vs-variance', tag: 'comparisons', slug: 'bias-variance-tradeoff', titleEn: 'Bias vs variance', titleVi: 'Độ chệch (Bias) vs Phương sai (Variance)', subVi: 'Mô hình quá đơn giản lệch mục tiêu (Bias cao); quá phức tạp nhảy loạn theo nhiễu (Variance cao).', subEn: 'Too simple misses the pattern (high bias); too complex chases noise (high variance).' },
    { id: 'l1-vs-l2', tag: 'comparisons', slug: 'regularization', titleEn: 'L1 vs L2 regularization', titleVi: 'Điều chuẩn L1 (Lasso) vs L2 (Ridge)', subVi: 'Đường đồng mức hình thoi của L1 đẩy trọng số về đúng 0; hình tròn L2 chỉ co nhỏ mượt.', subEn: 'L1’s diamond corners push weights to exact zero; L2’s circle shrinks smoothly.' },
    { id: 'rag-vs-ft', tag: 'comparisons', slug: 'rag', titleEn: 'RAG vs fine-tuning', titleVi: 'RAG vs Fine-tuning', subVi: 'RAG bơm tri thức động dễ cập nhật; Fine-tuning thay đổi văn phong và hành vi cốt lõi.', subEn: 'RAG injects fresh external knowledge; Fine-tuning teaches style and internal behavior.' },
    { id: 'temp-vs-topp', tag: 'comparisons', slug: 'llm-sampling', titleEn: 'Temperature vs top-p', titleVi: 'Temperature vs Top-p (Nucleus)', subVi: 'Temperature làm phẳng/nhọn toàn phân phối; Top-p cắt bỏ phần đuôi xác suất nhỏ.', subEn: 'Temperature reshapes the whole distribution; Top-p dynamically trims the low-prob tail.' },
    { id: 'vanishing-grad', tag: 'in-1-picture', slug: 'gradient-problems', titleEn: 'Why gradients vanish', titleVi: 'Vì sao Gradient bị triệt tiêu?', subVi: 'Nhân liên tiếp đạo hàm Sigmoid (≤ 0.25) qua nhiều lớp khiến tín hiệu tiến nhanh về 0.', subEn: 'Multiplying Sigmoid derivatives (≤ 0.25) across layers shrinks gradients exponentially to 0.' },
    { id: 'residual-highway', tag: 'in-1-picture', slug: 'skip-connections', titleEn: 'The residual gradient highway', titleVi: 'Cao tốc Gradient của ResNet', subVi: 'Phép cộng y = F(x) + x tạo nhánh đạo hàm bằng 1 đi thẳng về các lớp đầu.', subEn: 'Adding y = F(x) + x creates an unimpeded identity gradient path back to early layers.' },
    { id: 'kv-cache-bill', tag: 'in-1-picture', slug: 'kv-cache', titleEn: 'Where GPU VRAM goes', titleVi: 'VRAM GPU thực sự đi đâu khi chạy LLM?', subVi: 'Khi ngữ cảnh dài và batch lớn, KV Cache nhanh chóng vượt kích thước trọng số mô hình.', subEn: 'At long contexts and large batches, KV Cache rapidly outgrows model weights.' },
    { id: 'attention-mask', tag: 'in-1-picture', slug: 'decoder-only', titleEn: 'Why causal masks use −∞', titleVi: 'Vì sao mặt nạ nhân quả dùng −∞?', subVi: 'Trước Softmax, −∞ biến thành e^(−∞) = 0, ngăn token hiện tại nhìn trộm tương lai.', subEn: 'Before Softmax, −∞ becomes e^(−∞) = 0, strictly blocking future token leakage.' },
    { id: 'relu-dead', tag: 'plain-words', slug: 'activation-functions', titleEn: 'The dying ReLU problem', titleVi: 'Hiện tượng "chết" nơ-ron ReLU', subVi: 'Nếu đầu vào luôn âm, đạo hàm bằng 0 mãi mãi khiến trọng số không bao giờ cập nhật nữa.', subEn: 'If pre-activations stay negative, zero gradient permanently freezes that neuron.' },
    { id: 'cross-entropy-bits', tag: 'plain-words', slug: 'information-theory', titleEn: 'Cross-entropy as surprise', titleVi: 'Cross-Entropy là thước đo sự "bất ngờ"', subVi: 'Đoán đúng với xác suất 0.99 chỉ tốn 0.01 bit bất ngờ; đoán 0.01 bị phạt cực nặng.', subEn: 'Predicting 0.99 on the true class costs almost 0 loss; predicting 0.01 incurs a steep penalty.' },
    { id: 'lora-rank', tag: 'applied', slug: 'lora', titleEn: 'How LoRA cuts 99% parameters', titleVi: 'LoRA cắt giảm 99% tham số huấn luyện ra sao?', subVi: 'Thay ma trận d×d bằng tích hai ma trận mỏng d×r và r×d (với r = 8 hoặc 16).', subEn: 'Replace a d×d update with two thin d×r and r×d adapters (r = 8 or 16).' },
    { id: 'flash-tiling', tag: 'applied', slug: 'flash-attention', titleEn: 'FlashAttention SRAM tiling', titleVi: 'Chia gạch SRAM trong FlashAttention', subVi: 'Tính Softmax trực tuyến ngay trên SRAM siêu nhanh thay vì ghi ma trận N×N ra HBM.', subEn: 'Compute tiled online Softmax inside fast SRAM without materializing the N×N HBM matrix.' },
    { id: 'hnsw-layers', tag: 'applied', slug: 'vector-search', titleEn: 'HNSW skip-list highways', titleVi: 'Đường cao tốc đa tầng của HNSW', subVi: 'Nhảy bước dài ở tầng trên để định vị nhanh vùng lân cận, rồi dò tinh ở tầng đáy.', subEn: 'Take long hops on upper graph layers to reach the neighborhood, then refine on layer 0.' },
    { id: 'prec-vs-rec', tag: 'comparisons', slug: 'model-evaluation', titleEn: 'Precision vs Recall', titleVi: 'Precision vs Recall', subVi: 'Precision hỏi: báo đúng bao nhiêu %? Recall hỏi: bắt sót bao nhiêu % ca thật?', subEn: 'Precision asks: of flagged items, how many are true? Recall: of all true items, how many did we catch?' },
    { id: 'pca-vs-tsne', tag: 'comparisons', slug: 'dimensionality-reduction', titleEn: 'PCA vs t-SNE', titleVi: 'PCA vs t-SNE', subVi: 'PCA bảo toàn phương sai toàn cục tuyến tính; t-SNE giữ cấu trúc cụm cục bộ phi tuyến.', subEn: 'PCA preserves global linear variance; t-SNE reveals local nonlinear neighborhoods.' },
    { id: 'scaling-chinchilla', tag: 'in-1-picture', slug: 'scaling-laws', titleEn: 'Chinchilla optimal ratio', titleVi: 'Tỉ lệ vàng Chinchilla (20 token / tham số)', subVi: 'Muốn tối ưu ngân sách FLOPs, hãy tăng đồng đều cả số tham số lẫn lượng token huấn luyện.', subEn: 'For compute-optimal training, scale parameters and training tokens proportionally (~20:1).' },
    { id: 'batchnorm-shift', tag: 'plain-words', slug: 'batch-normalization', titleEn: 'Why BatchNorm speeds up training', titleVi: 'Vì sao BatchNorm giúp hội tụ nhanh?', subVi: 'Giữ đầu vào mỗi lớp quanh trung bình 0, phương sai 1 để bề mặt hàm mất mát tròn đều hơn.', subEn: 'Normalizing layer activations smooths the loss landscape so larger learning rates work safely.' },
    { id: 'spec-decode', tag: 'applied', slug: 'speculative-decoding', titleEn: '2–3× faster decoding with zero loss', titleVi: 'Tăng tốc LLM 2–3× không đổi phân phối', subVi: 'Mô hình nhỏ nháp 4 token, mô hình lớn kiểm chứng song song chỉ trong 1 lượt forward.', subEn: 'A small draft model proposes k tokens; the large model verifies all k in one parallel pass.' },
    { id: 'quant-int4', tag: 'applied', slug: 'quantization', titleEn: 'Fitting 70B models on consumer GPUs', titleVi: 'Đưa mô hình 70B lên GPU cá nhân bằng INT4', subVi: 'Giảm từ 16-bit xuống 4-bit cắt giảm 4× bộ nhớ băng thông mà giữ gần trọn độ chính xác.', subEn: 'Compressing weights from FP16 to INT4 cuts memory bandwidth 4× with minimal perplexity drop.' },
    { id: 'cosine-sim', tag: 'in-1-picture', slug: 'embeddings', titleEn: 'Why embeddings use cosine similarity', titleVi: 'Vì sao Embedding dùng độ tương đồng Cosine?', subVi: 'Cosine đo góc giữa hai vector, bất biến với độ dài câu hay tần suất xuất hiện.', subEn: 'Cosine measures vector angle, staying invariant to document length or magnitude.' },
    { id: 'bayes-prior', tag: 'plain-words', slug: 'bayes-theorem', titleEn: 'Updating beliefs with Bayes', titleVi: 'Cập nhật niềm tin theo định lý Bayes', subVi: 'Hậu nghiệm = Tiên nghiệm × Khả năng hợp lý: bằng chứng mới liên tục tinh chỉnh xác suất.', subEn: 'Posterior ∝ Prior × Likelihood: each new observation refines your probability estimate.' },
    { id: 'drift-monitor', tag: 'applied', slug: 'data-drift', titleEn: 'Catching silent model decay', titleVi: 'Phát hiện sớm suy giảm mô hình (Data Drift)', subVi: 'Dù code không đổi, phân phối dữ liệu thực tế dịch chuyển sẽ âm thầm làm giảm độ chính xác.', subEn: 'Even with unchanged code, shifting input distributions silently erode production accuracy.' }
  ];

  const GAMES = [
    {
      id: 'gradient-golf',
      titleVi: 'Gradient Golf',
      titleEn: 'Gradient Golf',
      descVi: 'Đánh bóng trên bề mặt hàm mất mát 2D: chọn hướng dốc và tốc độ học α để đưa bóng vào lỗ cực tiểu trong ít bước nhất.',
      descEn: 'Putt across a 2D loss surface: pick direction and learning rate α to reach the global minimum in the fewest steps.',
      badge: '5 Hố · Tối ưu hóa',
      badgeEn: '5 Holes · Optimization',
      color: '#4ade80'
    },
    {
      id: 'overfit-tailor',
      titleVi: 'Overfit Tailor',
      titleEn: 'Overfit Tailor',
      descVi: 'Chỉnh bậc đa thức và hệ số điều chuẩn λ để đường cong ôm sát quy luật ẩn mà không học thuộc nhiễu tập kiểm thử.',
      descEn: 'Tune polynomial degree and regularization λ to fit noisy data without blowing up held-out test error.',
      badge: '3 Vòng · Bias–Variance',
      badgeEn: '3 Rounds · Bias–Variance',
      color: '#fbbf24'
    },
    {
      id: 'spotlight',
      titleVi: 'Spotlight Attention',
      titleEn: 'Spotlight Attention',
      descVi: 'Điều khiển chùm sáng Self-Attention hướng tới đúng các token khóa để giải mã ngữ nghĩa đại từ trong câu.',
      descEn: 'Aim Self-Attention beams onto the right key tokens to resolve ambiguous pronouns and context.',
      badge: '4 Vòng · Transformer',
      badgeEn: '4 Rounds · Transformer',
      color: '#818cf8'
    },
    {
      id: 'llm-kitchen',
      titleVi: 'LLM Kitchen',
      titleEn: 'LLM Kitchen',
      descVi: 'Mô phỏng bộ lập lịch GPU: so sánh Static Batching vs Continuous Batching và quản lý bộ nhớ KV Cache.',
      descEn: 'GPU request scheduler simulator: compare Static vs Continuous Batching and keep KV Cache under VRAM limits.',
      badge: '3 Ca · Phục vụ LLM',
      badgeEn: '3 Shifts · LLM Serving',
      color: '#38bdf8'
    }
  ];

  // Map ML Study lesson IDs -> Lensa ML slug
  const LESSON_TO_LENSA = {
    'bai-2d': 'linear-algebra',
    'd2l-21-1': 'norms-distances',
    'bai-2e': 'derivative',
    'bai-2f': 'chain-rule',
    'bai-2g': 'probability',
    'd2l-24-1': 'probability',
    'd2l-24-3': 'bayes-theorem',
    'bai-3': 'loss-functions',
    'bai-2-3': 'feature-scaling',
    'bai-2-5': 'gradient-descent',
    'bai-2-6': 'bias-variance-tradeoff',
    'd2l-3-5': 'regularization',
    'd2l-4-5': 'overfitting',
    'bai-4': 'bias-decision-boundaries',
    'bai-4d': 'model-evaluation',
    'bai-3-4': 'softmax',
    'bai-4b': 'svm',
    'bai-4c': 'k-means',
    'd2l-21-2': 'dimensionality-reduction',
    'cs-27-14': 'knn',
    'cs-27-15': 'decision-trees',
    'cs-27-16': 'bagging-random-forests',
    'bai-5': 'neural-net',
    'd2l-4-4': 'forward-prop',
    'd2l-4-6': 'activation-functions',
    'bai-6': 'backprop',
    'bai-7': 'cnn',
    'bai-8': 'cnn',
    'bai-9': 'transfer-learning',
    'd2l-6-5': 'batch-normalization',
    'd2l-6-6': 'skip-connections',
    'bai-9b': 'object-detection',
    'bai-12b': 'gradient-descent',
    'd2l-9-2': 'optimizers',
    'd2l-9-4': 'optimizers',
    'd2l-9-5': 'learning-rate-scheduling',
    'bai-16': 'rnn',
    'bai-17': 'lstm',
    'd2l-8-4': 'rnn',
    'd2l-8-5': 'seq2seq',
    'd2l-12-1': 'lstm',
    'bai-19': 'attention-mechanisms',
    'bai-19b': 'attention-mechanisms',
    'd2l-10-3': 'multi-head-attention',
    'bai-14-1': 'decoder-only',
    'd2l-11-2': 'kv-cache',
    'd2l-11-3': 'rag',
    'bai-20': 'gans',
    'bai-21': 'gans',
    'bai-22': 'autoencoders',
    'd2l-16-2': 'gans',
    'bai-22b': 'diffusion-models',
    'd2l-17-2': 'diffusion-models',
    'd2l-18-1': 'word2vec',
    'd2l-18-4': 'text-classification',
    'd2l-18-7': 'bert-masked-lm',
    'd2l-3-6': 'feature-selection',
    'd2l-4-7': 'data-drift',
    'd2l-28-1': 'probability',
    'd2l-28-3': 'mle-map'
  };

  window.LensaCatalog = {
    TRACKS,
    CATEGORIES,
    EXPLAINERS,
    BY_SLUG,
    BITES,
    GAMES,
    LESSON_TO_LENSA
  };
})();
