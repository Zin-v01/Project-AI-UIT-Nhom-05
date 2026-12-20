/* =========================================================================
 * KHO TRI THỨC và BỘ MÁY TRA CỨU MACHINE LEARNING (js/ml/knowledge.js)
 * Tuân thủ 3 nguyên tắc tra cứu:
 *  1. Tra cứu theo nội dung bài học (Phần và mục con trong sách + CS114)
 *  2. Tra cứu theo phân loại kiến thức:
 *     - Khái niệm (concept)
 *     - Tính chất (property)
 *     - Dạng bài tập + Phương pháp giải (exercise)
 *  3. Tra cứu theo kiến thức liên quan (Tiên quyết · Liên quan · Mở rộng)
 * ========================================================================= */
(function () {
  const norm = s => String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();

  /* Mở rộng từ viết tắt <-> tên đầy đủ (ưu tiên tương đương từ khóa gốc) */
  const ABBREV_FULL = {
    'cnn': ['convolutional neural network', 'mang tich chap'],
    'rnn': ['recurrent neural network', 'mang hoi quy'],
    'lstm': ['long short-term memory', 'long short term memory', 'bo nho dai ngan'],
    'gru': ['gated recurrent unit'],
    'mlp': ['multilayer perceptron', 'multi-layer perceptron', 'mang no-ron da tang'],
    'nn': ['neural network', 'mang no-ron'],
    'dl': ['deep learning', 'hoc sau'],
    'ml': ['machine learning', 'may hoc', 'hoc may'],
    'ai': ['artificial intelligence', 'tri tue nhan tao'],
    'svm': ['support vector machine', 'may vector ho tro'],
    'knn': ['k-nearest neighbors', 'k nearest neighbors', 'k lang gieng gan nhat'],
    'pca': ['principal component analysis', 'phan tich thanh phan chinh'],
    'svd': ['singular value decomposition', 'phan tich gia tri ky di'],
    'gan': ['generative adversarial network', 'mang sinh doi khang'],
    'vae': ['variational autoencoder', 'tu ma hoa bien phan'],
    'ae': ['autoencoder', 'tu ma hoa'],
    'nlp': ['natural language processing', 'xu ly ngon ngu tu nhien'],
    'llm': ['large language model', 'mo hinh ngon ngu lon'],
    'rag': ['retrieval-augmented generation', 'retrieval augmented generation', 'tao sinh tang cuong truy xuat'],
    'lora': ['low-rank adaptation', 'low rank adaptation'],
    'bpe': ['byte pair encoding', 'ma hoa cap byte'],
    'gd': ['gradient descent', 'ha gradient'],
    'sgd': ['stochastic gradient descent', 'ha gradient ngau nhien'],
    'bn': ['batch normalization', 'chuan hoa theo lo'],
    'ln': ['layer normalization', 'chuan hoa lop'],
    'moe': ['mixture of experts', 'hon hop chuyen gia'],
    'rlhf': ['reinforcement learning from human feedback'],
    'hnsw': ['hierarchical navigable small world'],
    'mle': ['maximum likelihood estimation', 'uoc luong hop ly cuc dai'],
    'map': ['maximum a posteriori'],
    'kl': ['kl divergence', 'kullback-leibler', 'phan ky kl'],
    'mse': ['mean squared error', 'sai so binh phuong trung binh'],
    'mae': ['mean absolute error', 'sai so tuyet doi trung binh'],
    'ce': ['cross-entropy', 'cross entropy'],
    'bce': ['binary cross-entropy', 'binary cross entropy'],
    'roc': ['receiver operating characteristic'],
    'auc': ['area under the curve'],
    'iou': ['intersection over union'],
    'nms': ['non-maximum suppression', 'non maximum suppression'],
    'ner': ['named entity recognition', 'nhan dien thuc the'],
    'cv': ['computer vision', 'cross-validation', 'cross validation', 'thi giac may tinh'],
    'gbdt': ['gradient boosting', 'gradient boosted decision trees'],
    'rf': ['random forest', 'rung ngau nhien'],
    'mha': ['multi-head attention', 'multi head attention'],
    'ffn': ['feed-forward network', 'feed forward network'],
    'pe': ['positional encoding', 'ma hoa vi tri'],
    'rcnn': ['r-cnn', 'faster r-cnn', 'fast r-cnn'],
    'vit': ['vision transformer'],
    'bert': ['bidirectional encoder representations from transformers'],
    'gpt': ['generative pre-trained transformer', 'decoder-only']
  };

  /* Mở rộng từ đồng nghĩa Việt <-> Anh và thuật ngữ viết tắt */
  const SYNONYMS = {
    'deep learning': ['hoc sau', 'dl', 'neural network', 'cnn', 'rnn', 'lstm', 'gan', 'backpropagation'],
    'dl': ['deep learning', 'hoc sau', 'neural network'],
    'hoc sau': ['deep learning', 'dl', 'neural network'],
    'machine learning': ['may hoc', 'hoc may', 'ml', 'supervised', 'unsupervised', 'regression', 'classification'],
    'ml': ['machine learning', 'may hoc', 'hoc may'],
    'may hoc': ['machine learning', 'ml'],
    'cnn': ['convolutional neural network', 'mang tich chap', 'convolution', 'pooling', 'lenet', 'vgg', 'resnet', 'mnist', 'xu ly anh'],
    'rnn': ['recurrent neural network', 'mang hoi quy', 'chuoi', 'sequence', 'bptt', 'lstm', 'gru'],
    'lstm': ['long short term memory', 'long short-term memory', 'rnn', 'vanishing gradient', 'cell state', 'forget gate'],
    'gru': ['gated recurrent unit', 'rnn', 'lstm'],
    'mlp': ['multilayer perceptron', 'neural network', 'mang no-ron', 'hidden layer'],
    'transformer': ['attention', 'seq2seq', 'self-attention', 'query key value', 'encoder decoder', 'nlp', 'llm'],
    'attention': ['transformer', 'seq2seq', 'query key value', 'self-attention', 'chu y'],
    'linear regression': ['hoi quy tuyen tinh', 'mse', 'mae', 'gradient descent', 'normal equation'],
    'logistic regression': ['hoi quy logistic', 'phan loai nhi phan', 'sigmoid', 'binary cross entropy', 'chain rule'],
    'sigmoid': ['logistic regression', 'activation', 'ham kich hoat', 'vanishing gradient'],
    'gradient descent': ['gd', 'toi uu', 'dao ham', 'learning rate', 'mini-batch', 'sgd'],
    'gd': ['gradient descent', 'ha gradient', 'sgd', 'toi uu'],
    'sgd': ['stochastic gradient descent', 'gradient descent', 'mini-batch'],
    'backpropagation': ['lan truyen nguoc', 'chain rule', 'neural network', 'gradient'],
    'neural network': ['mang no-ron', 'nn', 'mlp', 'feedforward', 'xor', 'hidden layer', 'backpropagation'],
    'nn': ['neural network', 'mang no-ron', 'mlp'],
    'overfitting': ['qua khop', 'high variance', 'dropout', 'regularization', 'data augmentation', 'bias variance'],
    'underfitting': ['chua khop', 'high bias', 'bias variance'],
    'svm': ['support vector machine', 'may vector ho tro', 'margin', 'kernel', 'hinge loss'],
    'knn': ['k-nearest neighbors', 'k nearest neighbors', 'k lang gieng gan nhat'],
    'kmeans': ['k-means', 'clustering', 'gom cum', 'unsupervised'],
    'k-means': ['kmeans', 'clustering', 'gom cum', 'unsupervised'],
    'pca': ['principal component analysis', 'giam chieu', 'dimensionality reduction', 'unsupervised', 'covariance'],
    'svd': ['singular value decomposition', 'phan tich gia tri ky di', 'pca'],
    'gan': ['generative adversarial network', 'mang sinh doi khang', 'dcgan', 'cgan', 'generator', 'discriminator'],
    'vae': ['variational autoencoder', 'autoencoder', 'kl divergence'],
    'nlp': ['natural language processing', 'xu ly ngon ngu', 'word2vec', 'tokenization', 'bert', 'transformer'],
    'llm': ['large language model', 'mo hinh ngon ngu lon', 'transformer', 'gpt', 'kv cache', 'rag', 'lora'],
    'rag': ['retrieval-augmented generation', 'retrieval augmented generation', 'vector search', 'embeddings'],
    'lora': ['low-rank adaptation', 'fine-tuning', 'peft'],
    'bpe': ['byte pair encoding', 'tokenization'],
    'bn': ['batch normalization', 'chuan hoa'],
    'ln': ['layer normalization', 'chuan hoa'],
    'moe': ['mixture of experts', 'router'],
    'yolo': ['object detection', 'faster r-cnn', 'bien so xe', 'bounding box'],
    'rcnn': ['r-cnn', 'faster r-cnn', 'fast r-cnn', 'object detection'],
    'unet': ['u-net', 'image segmentation', 'phan vung anh'],
    'u-net': ['unet', 'image segmentation', 'phan vung anh'],
    'word2vec': ['word embedding', 'nlp', 'skip-gram', 'cbow'],
    'python': ['numpy', 'matplotlib', 'list', 'slicing', 'dictionary', 'colab', 'anaconda', 'pytorch', 'tensor'],
    'tensor': ['pytorch', 'ndarray', 'broadcasting', 'reshape', 'slicing', 'data manipulation', 'autograd'],
    'pytorch': ['tensor', 'autograd', 'd2l', 'broadcasting', 'torch', 'deep learning'],
    'autograd': ['pytorch', 'gradient', 'backward', 'dao ham tu dong', 'chain rule'],
    'broadcasting': ['tensor', 'numpy', 'pytorch', 'shape', 'data manipulation']
  };

  /* Đồ thị tri thức các chủ đề ML/DL */
  const TOPICS = {
    'deep-learning': {
      title: 'Deep Learning (Học sâu)',
      lessonId: 'bai-0',
      keywords: ['deep learning', 'hoc sau', 'dl', 'ai', 'machine learning'],
      prereqs: ['linear-regression', 'logistic-regression', 'neural-network'],
      related: ['cnn', 'rnn', 'transformer', 'optimization', 'gan']
    },
    'python-env': {
      title: 'Môi trường Colab, Python và NumPy',
      lessonId: 'bai-2',
      keywords: ['python', 'colab', 'anaconda', 'jupyter', 'numpy', 'matplotlib', 'list', 'slicing', 'broadcasting'],
      prereqs: [],
      related: ['linear-regression', 'logistic-regression', 'deep-learning']
    },
    'linear-regression': {
      title: 'Linear Regression và Gradient Descent',
      lessonId: 'bai-3',
      keywords: ['linear regression', 'hoi quy tuyen tinh', 'gradient descent', 'mse', 'mae', 'l1', 'l2', 'normal equation', 'loss'],
      prereqs: ['python-env'],
      related: ['logistic-regression', 'optimization', 'svm']
    },
    'logistic-regression': {
      title: 'Logistic Regression và Hàm Sigmoid',
      lessonId: 'bai-4',
      keywords: ['logistic regression', 'sigmoid', 'binary cross entropy', 'chain rule', 'phan loai', 'classification'],
      prereqs: ['linear-regression'],
      related: ['neural-network', 'svm', 'optimization']
    },
    'svm': {
      title: 'Support Vector Machine (SVM)',
      lessonId: 'bai-4b',
      keywords: ['svm', 'support vector machine', 'margin', 'hinge loss', 'kernel', 'rbf'],
      prereqs: ['logistic-regression'],
      related: ['linear-regression', 'unsupervised']
    },
    'unsupervised': {
      title: 'Unsupervised Learning (K-Means và PCA)',
      lessonId: 'bai-4c',
      keywords: ['unsupervised', 'k-means', 'kmeans', 'clustering', 'gom cum', 'pca', 'giam chieu'],
      prereqs: ['python-env'],
      related: ['svm', 'recsys-anomaly']
    },
    'neural-network': {
      title: 'Neural Network và Backpropagation',
      lessonId: 'bai-5',
      keywords: ['neural network', 'mang no-ron', 'feedforward', 'xor', 'backpropagation', 'lan truyen nguoc', 'mlp', 'deep learning'],
      prereqs: ['logistic-regression'],
      related: ['cnn', 'rnn', 'optimization', 'deep-learning']
    },
    'cnn': {
      title: 'Convolutional Neural Network (CNN)',
      lessonId: 'bai-8',
      keywords: ['cnn', 'convolutional neural network', 'convolution', 'tich chap', 'pooling', 'max pooling', 'kernel', 'padding', 'stride', 'vgg', 'mnist', 'keras', 'deep learning', 'computer vision'],
      prereqs: ['neural-network'],
      related: ['transfer-learning', 'object-detection', 'segmentation', 'gan', 'optimization']
    },
    'transfer-learning': {
      title: 'Transfer Learning và Data Augmentation',
      lessonId: 'bai-11',
      keywords: ['transfer learning', 'fine tuning', 'feature extractor', 'data augmentation', 'vgg16'],
      prereqs: ['cnn'],
      related: ['optimization', 'object-detection', 'segmentation']
    },
    'optimization': {
      title: 'Kỹ thuật tối ưu DL (Bias–Variance, Dropout, BatchNorm, Activation)',
      lessonId: 'bai-12',
      keywords: ['overfitting', 'underfitting', 'bias', 'variance', 'dropout', 'batch normalization', 'relu', 'leaky relu', 'vanishing gradient', 'mini-batch', 'vectorization', 'regularization', 'deep learning'],
      prereqs: ['neural-network'],
      related: ['cnn', 'rnn', 'transfer-learning', 'logistic-regression']
    },
    'object-detection': {
      title: 'Object Detection (Faster R-CNN và YOLO)',
      lessonId: 'bai-13',
      keywords: ['object detection', 'faster r-cnn', 'r-cnn', 'roi pooling', 'rpn', 'yolo', 'darknet', 'bien so xe', 'bounding box'],
      prereqs: ['cnn'],
      related: ['segmentation', 'transfer-learning']
    },
    'segmentation': {
      title: 'Image Segmentation với U-Net',
      lessonId: 'bai-15',
      keywords: ['segmentation', 'image segmentation', 'u-net', 'unet', 'semantic segmentation', 'skip connection'],
      prereqs: ['cnn'],
      related: ['object-detection', 'transfer-learning']
    },
    'rnn': {
      title: 'Recurrent Neural Network (RNN) và LSTM',
      lessonId: 'bai-16',
      keywords: ['rnn', 'recurrent neural network', 'lstm', 'long short term memory', 'bptt', 'sequence', 'time series', 'vanishing gradient', 'cell state', 'nlp', 'deep learning'],
      prereqs: ['neural-network'],
      related: ['transformer', 'word-embedding', 'optimization']
    },
    'word-embedding': {
      title: 'Word Embedding (Word2Vec) và Image Captioning',
      lessonId: 'bai-18',
      keywords: ['word embedding', 'word2vec', 'skip-gram', 'image captioning', 'nlp', 'inception', 'flickr8k'],
      prereqs: ['cnn', 'rnn'],
      related: ['transformer']
    },
    'transformer': {
      title: 'Seq2Seq, Cơ chế Attention và Nền tảng Transformer',
      lessonId: 'bai-19',
      keywords: ['transformer', 'attention', 'self-attention', 'seq2seq', 'encoder decoder', 'query key value', 'dich may', 'nlp', 'llm', 'deep learning'],
      prereqs: ['rnn', 'word-embedding'],
      related: ['deep-learning', 'optimization', 'gan']
    },
    'gan': {
      title: 'Generative Adversarial Networks (GAN, DCGAN, cGAN)',
      lessonId: 'bai-20',
      keywords: ['gan', 'dcgan', 'cgan', 'generative', 'generator', 'discriminator', 'transposed convolution', 'deep learning'],
      prereqs: ['cnn', 'neural-network'],
      related: ['deep-learning', 'optimization']
    },
    'recsys-anomaly': {
      title: 'Recommendation System và Anomaly Detection',
      lessonId: 'bai-23',
      keywords: ['recommendation', 'collaborative filtering', 'content-based', 'anomaly detection', 'gaussian', 'ceiling analysis', 'reinforcement learning'],
      prereqs: ['unsupervised', 'linear-regression'],
      related: ['deep-learning']
    }
  };

  /* Các đơn vị tri thức chuẩn hóa theo 3 phân loại: concept | property | exercise */
  const KNOWLEDGE_ITEMS = [
    /* ---------- DEEP LEARNING ---------- */
    {
      id: 'k-dl-c1', type: 'concept', topic: 'deep-learning', lessonId: 'bai-0',
      title: 'Khái niệm Deep Learning và Quan hệ AI – ML – DL',
      tags: ['Deep Learning', 'Machine Learning', 'AI'],
      body: 'Deep Learning (Học sâu) là một nhánh con của Machine Learning sử dụng các mạng nơ-ron nhân tạo nhiều tầng ẩn (deep neural networks) để tự động trích xuất đặc trưng phân cấp từ dữ liệu thô (ảnh, văn bản, âm thanh) mà không cần thiết kế đặc trưng thủ công.',
      tex: '\\text{AI} \\supset \\text{Machine Learning} \\supset \\text{Deep Learning}'
    },
    {
      id: 'k-dl-p1', type: 'property', topic: 'deep-learning', lessonId: 'bai-0',
      title: 'Tính chất và Động lực phát triển của Deep Learning',
      tags: ['Deep Learning', 'Big Data', 'GPU'],
      body: 'Hiệu năng mô hình Deep Learning tiếp tục tăng khi lượng dữ liệu (Big Data) tăng lên, vượt trội các thuật toán ML truyền thống trên dữ liệu phi cấu trúc (ảnh, chuỗi văn bản, âm thanh); đòi hỏi năng lực tính toán song song trên GPU/TPU và dễ gặp Overfitting nếu dữ liệu ít.'
    },
    {
      id: 'k-dl-e1', type: 'exercise', topic: 'deep-learning', lessonId: 'bai-0',
      title: 'Dạng bài: Phân biệt bài toán Supervised (Regression / Classification) vs Unsupervised',
      tags: ['Machine Learning', 'Deep Learning', 'Quiz 01'],
      problem: 'Cho một mô tả bài toán thực tế (dự đoán giá nhà, phân loại spam, gom cụm khách hàng, giảm chiều dữ liệu PCA), xác định loại thuật toán học máy tương ứng.',
      method: [
        'Bước 1: Kiểm tra tập dữ liệu huấn luyện có nhãn đầu ra y hay không. Có nhãn → Supervised; Không nhãn → Unsupervised.',
        'Bước 2: Nếu Supervised, kiểm tra kiểu giá trị của nhãn y: số thực liên tục → Regression; nhãn rời rạc (0/1 hoặc K lớp) → Classification.',
        'Bước 3: Nếu Unsupervised: chia nhóm tương đồng → Clustering (K-Means); nén số chiều giữ thông tin → Dimensionality Reduction (PCA).'
      ]
    },

    /* ---------- LINEAR REGRESSION AND GRADIENT DESCENT ---------- */
    {
      id: 'k-lr-c1', type: 'concept', topic: 'linear-regression', lessonId: 'bai-3',
      title: 'Khái niệm Linear Regression, Loss Function (MSE / MAE) và Gradient Descent',
      tags: ['Linear Regression', 'Gradient Descent', 'MSE', 'MAE'],
      body: 'Linear Regression mô hình hóa quan hệ tuyến tính giữa đầu vào x và đầu ra số thực liên tục y bằng đường/siêu phẳng. Gradient Descent lặp bước cập nhật tham số ngược chiều đạo hàm để cực tiểu hóa hàm mất mát.',
      tex: '\\hat{y} = \\mathbf{X}\\mathbf{w}, \\qquad J(\\mathbf{w}) = \\frac{1}{2N}\\|\\mathbf{y} - \\mathbf{X}\\mathbf{w}\\|_2^2, \\qquad \\mathbf{w} \\leftarrow \\mathbf{w} - \\eta \\nabla_{\\mathbf{w}} J'
    },
    {
      id: 'k-lr-p1', type: 'property', topic: 'linear-regression', lessonId: 'bai-3',
      title: 'Tính chất so sánh L1 Loss (MAE) và L2 Loss (MSE) với Outlier và Normal Equation',
      tags: ['Linear Regression', 'L1 Loss', 'L2 Loss', 'Outlier'],
      body: 'MSE (L2) trơn, dễ tính đạo hàm và cực tiểu tại giá trị trung bình (Mean) nhưng rất nhạy cảm với ngoại lai (outlier) vì sai số bị bình phương. MAE (L1) cực tiểu tại trung vị (Median) nên bền vững hơn với outlier nhưng không khả vi tại 0. Ngoài Gradient Descent, Linear Regression có nghiệm đóng chính xác bằng Đại số tuyến tính:',
      tex: '\\mathbf{w} = (\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T\\mathbf{y}'
    },
    {
      id: 'k-lr-e1', type: 'exercise', topic: 'linear-regression', lessonId: 'bai-3',
      title: 'Dạng bài: Tính đạo hàm, thực hiện 1 bước Gradient Descent và Giải nghiệm Normal Equation',
      tags: ['Linear Regression', 'Gradient Descent', 'Bài tập'],
      problem: 'Cho tập điểm (xᵢ, yᵢ), tham số khởi tạo (w₀, w₁) và tốc độ học η. Tính giá trị Loss MSE, đạo hàm và cập nhật trọng số sau 1 bước Gradient Descent.',
      method: [
        'Bước 1: Tính giá trị dự đoán ŷᵢ = w₀ + w₁·xᵢ và sai số eᵢ = ŷᵢ − yᵢ cho từng điểm.',
        'Bước 2: Tính hàm mất mát J = (1/2N) ∑ eᵢ².',
        'Bước 3: Tính gradient ∂J/∂w₀ = (1/N) ∑ eᵢ và ∂J/∂w₁ = (1/N) ∑ eᵢ·xᵢ.',
        'Bước 4: Cập nhật đồng thời w₀ ← w₀ − η·(∂J/∂w₀) và w₁ ← w₁ − η·(∂J/∂w₁).'
      ]
    },

    /* ---------- LOGISTIC REGRESSION AND SIGMOID ---------- */
    {
      id: 'k-log-c1', type: 'concept', topic: 'logistic-regression', lessonId: 'bai-4',
      title: 'Khái niệm Logistic Regression, Hàm Sigmoid và Binary Cross-Entropy',
      tags: ['Logistic Regression', 'Sigmoid', 'Binary Cross-Entropy'],
      body: 'Logistic Regression là thuật toán phân loại nhị phân (0/1) dự đoán xác suất bằng cách đưa tổ hợp tuyến tính z = wᵀx + b qua hàm Sigmoid σ(z) ∈ (0, 1) và tối ưu hàm mất mát Binary Cross-Entropy.',
      tex: '\\hat{y} = \\sigma(z) = \\frac{1}{1 + e^{-z}}, \\qquad L = -\\big[y\\ln\\hat{y} + (1-y)\\ln(1-\\hat{y})\\big]'
    },
    {
      id: 'k-log-p1', type: 'property', topic: 'logistic-regression', lessonId: 'bai-4',
      title: 'Tính chất hàm Sigmoid, Chain Rule và Đường phân chia tuyến tính',
      tags: ['Sigmoid', 'Logistic Regression', 'XOR'],
      body: 'Hàm Sigmoid khả vi mọi nơi với đạo hàm σ\'(z) = σ(z)(1 − σ(z)), triệt tiêu mẫu số khi kết hợp Binary Cross-Entropy cho gradient gọn gàng ∇w L = (ŷ − y)x. Ranh giới quyết định tại ngưỡng t là đường thẳng wᵀx + b = −ln(1/t − 1), nên Logistic Regression không giải được bài toán phi tuyến như XOR.'
    },
    {
      id: 'k-log-e1', type: 'exercise', topic: 'logistic-regression', lessonId: 'bai-4',
      title: 'Dạng bài: Tính 1 bước Forward – Loss – Gradient Descent của Logistic Regression',
      tags: ['Logistic Regression', 'Sigmoid', 'Tính'],
      problem: 'Cho vector đặc trưng x, nhãn y ∈ {0,1}, trọng số w, bias b và learning rate η. Tính xác suất ŷ, Binary Cross-Entropy Loss, gradient và cập nhật w_new, b_new.',
      method: [
        'Bước 1 (Forward): Tính z = wᵀx + b rồi tính ŷ = 1 / (1 + e⁻ᶻ).',
        'Bước 2 (Loss): Nếu y = 1 thì L = −ln(ŷ); nếu y = 0 thì L = −ln(1 − ŷ).',
        'Bước 3 (Gradient): Tính δ = ŷ − y, suy ra ∇w L = δ·x và ∂L/∂b = δ.',
        'Bước 4 (Update): w_new = w − η·∇w L, b_new = b − η·δ rồi kiểm tra lại L_new < L.'
      ]
    },

    /* ---------- NEURAL NETWORK AND BACKPROPAGATION ---------- */
    {
      id: 'k-nn-c1', type: 'concept', topic: 'neural-network', lessonId: 'bai-5',
      title: 'Khái niệm Neural Network, Feedforward và Backpropagation',
      tags: ['Neural Network', 'Backpropagation', 'Feedforward', 'Deep Learning'],
      body: 'Mạng nơ-ron nhiều lớp (MLP) gồm Input layer, các Hidden layers và Output layer. Feedforward tính xuôi từ đầu vào ra dự đoán; Backpropagation áp dụng Chain Rule lan truyền đạo hàm ngược từ lớp cuối về lớp đầu để cập nhật toàn bộ trọng số W, b.',
      tex: '\\mathbf{Z}^{(l)} = \\mathbf{A}^{(l-1)}\\mathbf{W}^{(l)} + \\mathbf{b}^{(l)}, \\qquad \\mathbf{A}^{(l)} = \\sigma(\\mathbf{Z}^{(l)})'
    },
    {
      id: 'k-nn-p1', type: 'property', topic: 'neural-network', lessonId: 'bai-5',
      title: 'Tính chất phi tuyến và Khả năng giải bài toán XOR của Hidden Layer',
      tags: ['Neural Network', 'Activation', 'XOR'],
      body: 'Hàm kích hoạt bắt buộc phải phi tuyến (non-linear); nếu dùng hàm tuyến tính thì chồng bao nhiêu lớp cũng suy biến về 1 phép tuyến tính duy nhất. Chỉ cần thêm 1 Hidden Layer với 2 node phi tuyến, mạng đã kết hợp được NOT(AND) và OR để giải hoàn hảo bài toán XOR.'
    },
    {
      id: 'k-nn-e1', type: 'exercise', topic: 'neural-network', lessonId: 'bai-6',
      title: 'Dạng bài: Tính kích thước ma trận trọng số và đạo hàm Backpropagation',
      tags: ['Backpropagation', 'Neural Network', 'Bài tập'],
      problem: 'Cho kiến trúc mạng [n₀, n₁, ..., n_L] và tập dữ liệu N mẫu. Xác định số lượng tham số (weights + bias) và viết công thức cập nhật gradient cho lớp l.',
      method: [
        'Bước 1: Giữa lớp (l−1) và lớp l có ma trận W⁽ˡ⁾ kích thước n_{l−1} × n_l và vector bias b⁽ˡ⁾ kích thước n_l → số tham số = n_{l−1}·n_l + n_l.',
        'Bước 2: Quy tắc lan truyền ngược: đi qua hàm activation dùng nhân từng phần tử (⊙); đi qua nhân ma trận dùng tích ma trận kèm chuyển vị (.T) sao cho khớp chiều ma trận gốc.',
        'Bước 3: δ⁽ˡ⁾ = (∂J/∂A⁽ˡ⁾) ⊙ σ\'(Z⁽ˡ⁾) ⇒ ∂J/∂W⁽ˡ⁾ = (A⁽ˡ⁻¹⁾)ᵀ·δ⁽ˡ⁾ và ∂J/∂A⁽ˡ⁻¹⁾ = δ⁽ˡ⁾·(W⁽ˡ⁾)ᵀ.'
      ]
    },

    /* ---------- CNN ---------- */
    {
      id: 'k-cnn-c1', type: 'concept', topic: 'cnn', lessonId: 'bai-8',
      title: 'Khái niệm Convolutional Neural Network (CNN) và Phép tích chập',
      tags: ['CNN', 'Convolution', 'Pooling', 'Deep Learning'],
      body: 'CNN (Mạng nơ-ron tích chập) là kiến trúc Deep Learning chuyên xử lý dữ liệu dạng lưới như hình ảnh, gồm 3 khối chính: Convolutional Layer (trượt bộ lọc Kernel trích xuất đặc trưng không gian), Pooling Layer (giảm kích thước Feature Map) và Fully Connected + Softmax (phân loại).',
      tex: 'W_{\\text{out}} = \\left\\lfloor \\frac{W - K + 2P}{S} \\right\\rfloor + 1'
    },
    {
      id: 'k-cnn-p1', type: 'property', topic: 'cnn', lessonId: 'bai-8',
      title: 'Tính chất của CNN: Chia sẻ trọng số, Bất biến cục bộ và Cấu trúc VGG',
      tags: ['CNN', 'VGG-16', 'Pooling', 'Feature Map'],
      body: 'Nhờ chia sẻ trọng số (parameter sharing) và kết nối cục bộ, CNN giảm hàng nghìn lần số tham số so với Fully Connected trên ảnh. Các lớp nông học cạnh/màu sắc, lớp sâu học bộ phận/vật thể; càng vào sâu chiều dài/rộng (H, W) giảm dần còn độ sâu kênh (D) tăng dần. Max-Pooling không có tham số cần học.'
    },
    {
      id: 'k-cnn-e1', type: 'exercise', topic: 'cnn', lessonId: 'bai-8',
      title: 'Dạng bài: Tính kích thước Feature Map đầu ra, số tham số lớp Conv2D và tính Convolution',
      tags: ['CNN', 'Convolution', 'Bài tập', 'Tính'],
      problem: 'Cho ảnh/tensor đầu vào kích thước H × W × C_in đi qua lớp Conv2D gồm D bộ lọc kích thước K × K, Padding P, Stride S (và MaxPool 2×2). Tính kích thước đầu ra và tổng số tham số.',
      method: [
        'Bước 1 (Kích thước): Tính H_out = ⌊(H − K + 2P)/S⌋ + 1 và W_out = ⌊(W − K + 2P)/S⌋ + 1; số kênh đầu ra là D.',
        'Bước 2 (Số tham số): Mỗi bộ lọc có kích thước K × K × C_in cộng 1 bias ⇒ Tổng tham số = (K · K · C_in + 1) · D.',
        'Bước 3 (Tính 1 ô): Đặt cửa sổ K × K tại vị trí (r, c), nhân từng cặp phần tử tương ứng rồi cộng tất cả (cộng thêm bias nếu có), sau đó qua ReLU = max(0, giá trị).'
      ]
    },

    /* ---------- OPTIMIZATION / OVERFITTING / ACTIVATION ---------- */
    {
      id: 'k-opt-c1', type: 'concept', topic: 'optimization', lessonId: 'bai-12',
      title: 'Khái niệm Bias–Variance, Overfitting, Dropout và Batch Normalization',
      tags: ['Overfitting', 'Bias', 'Variance', 'Dropout', 'BatchNorm', 'ReLU'],
      body: 'Overfitting (High Variance) xảy ra khi mô hình học quá sát dữ liệu train nhưng sai nhiều trên validation/test. Dropout tắt ngẫu nhiên p% node mỗi bước train; Batch Normalization chuẩn hóa phân phối đầu ra mỗi mini-batch về trung bình 0, phương sai 1 với 2 tham số học được γ, β.',
      tex: '\\hat{x}^{(i)} = \\frac{x^{(i)} - \\mu_B}{\\sqrt{\\sigma_B^2 + \\epsilon}}, \\qquad z^{(i)} = \\gamma \\hat{x}^{(i)} + \\beta'
    },
    {
      id: 'k-opt-p1', type: 'property', topic: 'optimization', lessonId: 'bai-12',
      title: 'Tính chất các hàm Activation và Hiện tượng Vanishing Gradient',
      tags: ['Activation', 'ReLU', 'Sigmoid', 'Vanishing Gradient'],
      body: 'Sigmoid có đạo hàm tối đa 0.25 nên qua L lớp sâu tích đạo hàm (0.25)^L tiến về 0 (Vanishing Gradient). ReLU(x) = max(0, x) có đạo hàm bằng 1 ở miền dương giúp train nhanh và tránh Vanishing Gradient (khuyến nghị mặc định); Leaky ReLU khắc phục Dying ReLU ở miền âm.'
    },
    {
      id: 'k-opt-e1', type: 'exercise', topic: 'optimization', lessonId: 'bai-12',
      title: 'Dạng bài: Chẩn đoán High Bias (Underfitting) vs High Variance (Overfitting) từ Train/Val Error',
      tags: ['Overfitting', 'Underfitting', 'Bias-Variance', 'Bài tập'],
      problem: 'Cho cặp giá trị Train Error và Validation Error (hoặc Accuracy) của mô hình, chẩn đoán vấn đề và đề xuất biện pháp cải thiện.',
      method: [
        'Bước 1: So sánh Train Error với ngưỡng mục tiêu (~0–1%). Nếu Train Error cao (vd 15%) → High Bias (Underfitting) → tăng độ phức tạp mô hình, thêm đặc trưng, train thêm epochs.',
        'Bước 2: So sánh khoảng cách (Val Error − Train Error). Nếu chênh lệch lớn (vd Train 1%, Val 11%) → High Variance (Overfitting) → tăng dữ liệu / Data Augmentation, thêm Regularization (L2, Dropout 0.2–0.5), giảm độ phức tạp.'
      ]
    },

    /* ---------- RNN AND LSTM ---------- */
    {
      id: 'k-rnn-c1', type: 'concept', topic: 'rnn', lessonId: 'bai-16',
      title: 'Khái niệm Recurrent Neural Network (RNN) và Long Short-Term Memory (LSTM)',
      tags: ['RNN', 'LSTM', 'Sequence', 'Deep Learning', 'NLP'],
      body: 'RNN là mạng nơ-ron hồi quy xử lý dữ liệu dạng chuỗi/thời gian (văn bản, video, chuỗi giá) bằng cách duy trì trạng thái ẩn sₜ truyền qua từng bước thời gian với bộ trọng số chia sẻ (U, W, V). LSTM cải tiến RNN bằng Cell State cₜ và 3 cổng (Forget, Input, Output) để lưu giữ ngữ cảnh dài.',
      tex: '\\mathbf{s}_t = \\tanh(\\mathbf{U}\\mathbf{x}_t + \\mathbf{W}\\mathbf{s}_{t-1}), \\qquad \\mathbf{c}_t = \\mathbf{f}_t \\odot \\mathbf{c}_{t-1} + \\mathbf{i}_t \\odot \\tilde{\\mathbf{c}}_t'
    },
    {
      id: 'k-rnn-p1', type: 'property', topic: 'rnn', lessonId: 'bai-17',
      title: 'Tính chất 4 mô hình RNN và Cơ chế chống Vanishing Gradient của LSTM',
      tags: ['RNN', 'LSTM', 'BPTT', 'Vanishing Gradient'],
      body: 'RNN chia thành 4 dạng: One-to-One, One-to-Many (Image Captioning), Many-to-One (Phân loại cảm xúc/hành động video), Many-to-Many (Dịch máy). Khi chuỗi dài, RNN thuần bị Vanishing Gradient nặng do nhân lặp ma trận W qua thời gian (BPTT); đường Cell State cộng tuyến tính của LSTM giúp đạo hàm truyền ngược ổn định hơn nhiều.'
    },
    {
      id: 'k-rnn-e1', type: 'exercise', topic: 'rnn', lessonId: 'bai-16',
      title: 'Dạng bài: Xác định kiến trúc RNN/LSTM phù hợp cho bài toán chuỗi và NLP',
      tags: ['RNN', 'LSTM', 'NLP', 'Bài tập'],
      problem: 'Cho một bài toán thực tế (dự báo giá Bitcoin, phân loại bình luận, tạo mô tả ảnh, dịch máy), chọn dạng kiến trúc RNN (One/Many-to-One/Many) và lý do chọn LSTM thay RNN thuần.',
      method: [
        'Bước 1: Đếm số bước thời gian đầu vào và đầu ra để xếp vào 1 trong 4 dạng (vd: bình luận nhiều từ → 1 nhãn là Many-to-One; 1 ảnh → câu nhiều từ là One-to-Many).',
        'Bước 2: Nếu chuỗi dài hoặc cần nhớ thông tin ở xa (câu văn dài, chuỗi thời gian nhiều ngày) → ưu tiên LSTM / Bidirectional LSTM hoặc Attention/Transformer để tránh Vanishing Gradient.'
      ]
    },

    /* ---------- TRANSFORMER, SEQ2SEQ AND ATTENTION ---------- */
    {
      id: 'k-tr-c1', type: 'concept', topic: 'transformer', lessonId: 'bai-19',
      title: 'Khái niệm Seq2Seq, Cơ chế Attention và Kiến trúc Transformer',
      tags: ['Transformer', 'Attention', 'Seq2Seq', 'Query Key Value', 'NLP', 'Deep Learning'],
      body: 'Mô hình Seq2Seq (Encoder–Decoder) giải bài toán đầu vào và đầu ra có độ dài khác nhau (như dịch máy). Cơ chế Attention cho phép mỗi vị trí tập trung có trọng số động lên toàn bộ các vị trí đầu vào thông qua bộ ba Query (Q), Key (K), Value (V). Kiến trúc Transformer (Vaswani et al., 2017) loại bỏ hoàn toàn vòng lặp tuần tự RNN, xây dựng toàn bộ Encoder–Decoder dựa trên Multi-Head Self-Attention (nền tảng của GPT, BERT, LLM hiện đại).',
      tex: '\\text{Attention}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V'
    },
    {
      id: 'k-tr-p1', type: 'property', topic: 'transformer', lessonId: 'bai-19',
      title: 'Tính chất vượt trội của Attention và Transformer so với RNN/Seq2Seq',
      tags: ['Transformer', 'Attention', 'Self-Attention', 'RNN'],
      body: '1) Xóa bỏ nút cổ chai Context Vector cố định của Seq2Seq truyền thống. 2) Tính toán song song toàn bộ các token trong câu trên GPU (nhanh hơn nhiều so với xử lý tuần tự từng từ của RNN/LSTM). 3) Học trực tiếp quan hệ phụ thuộc xa giữa hai từ bất kỳ trong câu với độ dài đường truyền O(1); tuy nhiên độ phức tạp bộ nhớ tỉ lệ bậc hai O(n²) theo độ dài chuỗi.'
    },
    {
      id: 'k-tr-e1', type: 'exercise', topic: 'transformer', lessonId: 'bai-19',
      title: 'Dạng bài: Tính trọng số Attention (Query – Key – Value) và Vector ngữ cảnh',
      tags: ['Transformer', 'Attention', 'Tính', 'Bài tập'],
      problem: 'Cho vector truy vấn q và các cặp (kᵢ, vᵢ) của câu nguồn. Tính điểm tương đồng, trọng số chú ý αᵢ sau Softmax và vector đầu ra Context.',
      method: [
        'Bước 1: Tính điểm tương đồng (dot-product) scoreᵢ = q · kᵢ (chia √d_k trong Scaled Dot-Product Attention của Transformer).',
        'Bước 2: Áp dụng hàm Softmax lên các điểm scoreᵢ để thu trọng số chuẩn hóa αᵢ = exp(scoreᵢ) / ∑ exp(scoreⱼ) (tổng bằng 1).',
        'Bước 3: Tính tổ hợp tuyến tính đầu ra Context = ∑ αᵢ · vᵢ.'
      ]
    },

    /* ---------- SVM ---------- */
    {
      id: 'k-svm-c1', type: 'concept', topic: 'svm', lessonId: 'bai-4b',
      title: 'Khái niệm Support Vector Machine (SVM), Maximum Margin và Kernel Trick',
      tags: ['SVM', 'Margin', 'Kernel', 'Hinge Loss'],
      body: 'SVM tìm siêu phẳng phân tách hai lớp sao cho khoảng cách lề (margin = 2/‖w‖₂) tới các điểm gần nhất (Support Vectors) đạt cực đại; dùng Kernel Trick (RBF, Poly) để phân loại dữ liệu phi tuyến.',
      tex: '\\min_{\\mathbf{w}, b} \\; \\frac{1}{2}\\|\\mathbf{w}\\|_2^2 + C\\sum_{i=1}^{N}\\max(0, 1 - y_i(\\mathbf{w}^T\\mathbf{x}_i + b))'
    },
    {
      id: 'k-svm-p1', type: 'property', topic: 'svm', lessonId: 'bai-4b',
      title: 'Tính chất tham số C trong Soft-Margin SVM và Ảnh hưởng thang đo',
      tags: ['SVM', 'Regularization', 'Overfitting'],
      body: 'C lớn phạt nặng sai số → lề hẹp, dễ Overfitting; C nhỏ cho lề rộng hơn → tăng Regularization. SVM rất nhạy cảm với thang đo đặc trưng nên luôn phải chuẩn hóa bằng StandardScaler trước khi huấn luyện.'
    },
    {
      id: 'k-svm-e1', type: 'exercise', topic: 'svm', lessonId: 'bai-4b',
      title: 'Dạng bài: Tính độ rộng lề (Margin) và Phân tích ảnh hưởng của C và nhân RBF',
      tags: ['SVM', 'Bài tập'],
      problem: 'Cho siêu phẳng phân chia wᵀx + b = 0, tính độ rộng lề và xác định các điểm Support Vectors.',
      method: [
        'Bước 1: Tính chuẩn Euclid ‖w‖₂ = √(w₁² + w₂² + ...).',
        'Bước 2: Độ rộng lề toàn phần bằng 2 / ‖w‖₂; các điểm thỏa mãn yᵢ(wᵀxᵢ + b) = 1 chính là Support Vectors.'
      ]
    },

    /* ---------- UNSUPERVISED: K-MEANS AND PCA ---------- */
    {
      id: 'k-unsup-c1', type: 'concept', topic: 'unsupervised', lessonId: 'bai-4c',
      title: 'Khái niệm K-Means Clustering và Giảm chiều dữ liệu PCA',
      tags: ['K-Means', 'PCA', 'Unsupervised', 'Clustering'],
      body: 'K-Means gom N điểm dữ liệu không nhãn vào K cụm cực tiểu hóa tổng bình phương khoảng cách tới tâm cụm μₖ. PCA chiếu dữ liệu từ d chiều xuống k chiều dọc theo các trục vector riêng có phương sai lớn nhất.',
      tex: 'J_{\\text{KMeans}} = \\sum_{k=1}^{K}\\sum_{\\mathbf{x}\\in C_k}\\|\\mathbf{x} - \\boldsymbol{\\mu}_k\\|_2^2, \\qquad \\mathbf{Z} = \\tilde{\\mathbf{X}}\\mathbf{U}_k'
    },
    {
      id: 'k-unsup-p1', type: 'property', topic: 'unsupervised', lessonId: 'bai-4c',
      title: 'Tính chất hội tụ của K-Means và Quy tắc chọn số chiều k trong PCA',
      tags: ['K-Means', 'PCA', 'Elbow'],
      body: 'K-Means luôn hội tụ nhưng phụ thuộc khởi tạo (nên dùng k-means++) và cần chọn K bằng phương pháp Elbow. Trong PCA, cần chuẩn hóa zero-mean trước và chọn k nhỏ nhất sao cho tỉ lệ phương sai giữ lại ≥ 95%–99%.'
    },
    {
      id: 'k-unsup-e1', type: 'exercise', topic: 'unsupervised', lessonId: 'bai-4c',
      title: 'Dạng bài: Mô phỏng từng bước lặp K-Means bằng tay',
      tags: ['K-Means', 'Tính', 'Bài tập'],
      problem: 'Cho tập điểm 2D và K tâm cụm khởi tạo ban đầu. Thực hiện 2 vòng lặp K-Means tìm cụm và tâm cụm mới.',
      method: [
        'Bước 1 (Assignment): Tính khoảng cách Euclid từ mỗi điểm đến K tâm, gán điểm vào cụm có tâm gần nhất.',
        'Bước 2 (Update): Tính tọa độ tâm mới của từng cụm bằng trung bình cộng tọa độ các điểm thuộc cụm đó.',
        'Bước 3: Lặp lại cho đến khi không có điểm nào đổi cụm.'
      ]
    },

    /* ---------- GAN ---------- */
    {
      id: 'k-gan-c1', type: 'concept', topic: 'gan', lessonId: 'bai-20',
      title: 'Khái niệm GAN (Generator vs Discriminator), DCGAN và cGAN',
      tags: ['GAN', 'DCGAN', 'cGAN', 'Generative Model'],
      body: 'GAN là mô hình sinh gồm hai mạng huấn luyện đối kháng: Generator G sinh dữ liệu giả từ vector nhiễu z nhằm đánh lừa Discriminator D, còn D học phân biệt dữ liệu thật và giả. DCGAN dùng CNN + Transposed Convolution; cGAN thêm nhãn điều kiện y để kiểm soát lớp ảnh sinh ra.',
      tex: '\\min_G \\max_D V(D, G) = \\mathbb{E}[\\ln D(x)] + \\mathbb{E}[\\ln(1 - D(G(z)))]'
    },
    {
      id: 'k-gan-p1', type: 'property', topic: 'gan', lessonId: 'bai-21',
      title: 'Tính chất huấn luyện luân phiên và Mẹo ổn định DCGAN',
      tags: ['GAN', 'DCGAN', 'Transposed Convolution'],
      body: 'Khi train D phải đóng băng G và ngược lại. Để DCGAN ổn định: dùng ReLU trong Generator (tầng cuối dùng tanh đưa về [-1, 1] trùng thang đo ảnh đầu vào), dùng LeakyReLU trong Discriminator và áp dụng Batch Normalization.'
    }
  ];

  /* Bộ máy tra cứu đa nguyên tắc */
  function buildSearchEngine(lessons) {
    // Chỉ mục nội dung bài học (Phần và mục con)
    const lessonEntries = [];
    const fullIdx = window.MLFullSearchIndex || {};
    lessons.forEach(l => {
      const fMeta = fullIdx[l.id] || {};
      const secText = (l.sections || []).map(s =>
        `${s.num} ${s.title} ${s.titleEn || ''} ${(s.subsections || []).map(ss => `${ss.num} ${ss.title} ${ss.titleEn || ''}`).join(' ')}`
      ).join(' ');
      const fullKw = `${fMeta.kw || ''} ${fMeta.snipVi || ''} ${fMeta.snipEn || ''}`;
      lessonEntries.push({
        kind: 'lesson',
        lessonId: l.id,
        part: l.part,
        label: l.num,
        title: l.title,
        titleEn: l.titleEn || l.title,
        snipVi: fMeta.snipVi || '',
        snipEn: fMeta.snipEn || '',
        sub: `${(l.sections || []).filter(s => !s.num.endsWith('.0')).length} mục bài`,
        href: `#/lesson/${l.id}`,
        haystack: norm(`${l.num} ${l.title} ${l.titleEn || ''} ${l.syllabusTag || ''} ${secText} ${fullKw}`)
      });
      (l.sections || []).forEach((s, si) => {
        if (s.num.endsWith('.0')) return;
        const bodySample = (s.blocks || []).filter(b => b.type === 'p').slice(0, 2).map(b => `${b.text || ''} ${b.textEn || ''}`).join(' ');
        lessonEntries.push({
          kind: 'section',
          lessonId: l.id,
          part: l.part,
          label: s.num,
          title: s.title,
          titleEn: s.titleEn || s.title,
          sub: `${l.num}. ${l.title}`,
          href: `#/lesson/${l.id}?sec=sec-${si}`,
          haystack: norm(`${s.num} ${s.title} ${s.titleEn || ''} ${l.num} ${l.title} ${l.titleEn || ''} ${bodySample}`)
        });
        (s.subsections || []).forEach((ss, ssi) => {
          lessonEntries.push({
            kind: 'section',
            lessonId: l.id,
            part: l.part,
            label: ss.num,
            title: ss.title,
            titleEn: ss.titleEn || ss.title,
            sub: `${l.num}. ${l.title}`,
            href: `#/lesson/${l.id}?sec=sec-${si}-${ssi}`,
            haystack: norm(`${ss.num} ${ss.title} ${ss.titleEn || ''} ${s.title} ${l.title} ${l.titleEn || ''}`)
          });
        });
      });
    });

    function expandQuery(rawQ) {
      const q = norm(rawQ);
      if (!q) return { q: '', tokens: [], terms: [], fullNames: [], expansions: [] };
      const tokens = q.split(' ').filter(Boolean);
      const terms = new Set([q, ...tokens]);
      const fullNames = [];
      const expansions = [];
      const checkKeys = new Set([q, ...tokens]);
      checkKeys.forEach(k => {
        if (ABBREV_FULL[k]) {
          ABBREV_FULL[k].forEach(fn => {
            const nf = norm(fn);
            if (!fullNames.includes(nf)) fullNames.push(nf);
            if (!terms.has(nf)) { terms.add(nf); expansions.push(fn); }
          });
        }
      });
      for (const [key, list] of Object.entries(SYNONYMS)) {
        if (q === key || (q.length >= 3 && (q.includes(key) || key.includes(q)))) {
          list.forEach(syn => {
            const ns = norm(syn);
            if (!terms.has(ns)) { terms.add(ns); expansions.push(syn); }
          });
        }
      }
      return { q, tokens, terms: [...terms], fullNames, expansions: expansions.slice(0, 10) };
    }

    function detectIntent(q) {
      if (/\b(khai niem|la gi|dinh nghia|concept)\b/.test(q)) return 'concept';
      if (/\b(tinh chat|uu diem|nhuoc diem|so sanh|dac diem|property)\b/.test(q)) return 'property';
      if (/\b(bai tap|phuong phap|cach giai|tinh tay|vi du|exercise)\b/.test(q)) return 'exercise';
      return '';
    }

    function fuzzyWordMatch(token, haystack) {
      if (token.length < 4) return false;
      const words = haystack.split(/[^a-z0-9]+/);
      const maxDist = token.length >= 7 ? 2 : 1;
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        if (Math.abs(w.length - token.length) > maxDist || w.length < 4) continue;
        if (w[0] !== token[0]) continue;
        let diff = 0, a = 0, b = 0;
        while (a < token.length && b < w.length && diff <= maxDist) {
          if (token[a] === w[b]) { a++; b++; }
          else {
            diff++;
            if (token.length > w.length) a++;
            else if (w.length > token.length) b++;
            else { a++; b++; }
          }
        }
        diff += (token.length - a) + (w.length - b);
        if (diff <= maxDist) return true;
      }
      return false;
    }

    function scoreText(haystack, titleNorm, qInfo) {
      let sc = 0;
      if (titleNorm.includes(qInfo.q)) sc += 24;
      if (haystack.includes(qInfo.q)) sc += 12;
      for (const fn of (qInfo.fullNames || [])) {
        if (titleNorm.includes(fn)) sc += 22;
        else if (haystack.includes(fn)) sc += 11;
      }
      for (const tk of qInfo.tokens) {
        if (tk.length < 2) continue;
        if (titleNorm.includes(tk)) sc += 7;
        else if (haystack.includes(tk)) sc += 3;
        else if (fuzzyWordMatch(tk, titleNorm)) sc += 5;
        else if (fuzzyWordMatch(tk, haystack)) sc += 2;
      }
      for (const ex of qInfo.expansions) {
        const nex = norm(ex);
        if (titleNorm.includes(nex)) sc += 6;
        else if (haystack.includes(nex)) sc += 2;
      }
      return sc;
    }

    function search(rawQuery) {
      const qInfo = expandQuery(rawQuery);
      if (!qInfo.q) return { query: rawQuery, intent: '', fullNames: [], expansions: [], lessons: [], concepts: [], properties: [], exercises: [], relatedTopics: [], matchedTopics: [] };

      const intent = detectIntent(qInfo.q);

      // 1. Tra cứu theo nội dung bài học (ưu tiên khớp Tiêu đề & tên đầy đủ viết tắt trước, sau đó đến Nội dung)
      const matchedLessons = [];
      const seenHref = new Set();
      for (const e of lessonEntries) {
        const tNorm = norm(`${e.title} ${e.titleEn || ''}`);
        const sc = scoreText(e.haystack, tNorm, qInfo);
        if (sc >= 4 && !seenHref.has(e.href)) {
          seenHref.add(e.href);
          const isTitleMatch = tNorm.includes(qInfo.q) ||
            (qInfo.fullNames || []).some(fn => tNorm.includes(fn)) ||
            (qInfo.tokens.length > 0 && qInfo.tokens.every(tk => tk.length < 2 || tNorm.includes(tk))) ||
            qInfo.tokens.some(tk => tk.length >= 3 && (tNorm.includes(tk) || fuzzyWordMatch(tk, tNorm)));
          matchedLessons.push({ ...e, score: sc, matchTier: isTitleMatch ? 'title' : 'content' });
        }
      }
      matchedLessons.sort((a, b) => {
        if (a.matchTier !== b.matchTier) return a.matchTier === 'title' ? -1 : 1;
        return b.score - a.score;
      });

      // 2. Tra cứu theo phân loại kiến thức (Khái niệm, Tính chất, Bài tập + Phương pháp giải)
      const concepts = [], properties = [], exercises = [];
      for (const k of KNOWLEDGE_ITEMS) {
        const hay = norm(`${k.title} ${(k.tags || []).join(' ')} ${k.body || ''} ${k.problem || ''} ${(k.method || []).join(' ')}`);
        const sc = scoreText(hay, norm(k.title), qInfo);
        if (sc >= 4) {
          const item = { ...k, score: sc };
          if (k.type === 'concept') concepts.push(item);
          else if (k.type === 'property') properties.push(item);
          else if (k.type === 'exercise') exercises.push(item);
        }
      }
      concepts.sort((a, b) => b.score - a.score);
      properties.sort((a, b) => b.score - a.score);
      exercises.sort((a, b) => b.score - a.score);

      // 3. Tra cứu theo kiến thức liên quan (Tiên quyết + Liên quan + Mở rộng)
      const matchedTopics = [];
      for (const [tid, t] of Object.entries(TOPICS)) {
        const hay = norm(`${t.title} ${t.keywords.join(' ')}`);
        const sc = scoreText(hay, norm(t.title), qInfo);
        if (sc >= 5) matchedTopics.push({ id: tid, ...t, score: sc });
      }
      matchedTopics.sort((a, b) => b.score - a.score);

      const prereqMap = new Map();
      const relMap = new Map();
      const matchedIds = new Set(matchedTopics.slice(0, 2).map(t => t.id));
      matchedTopics.slice(0, 2).forEach(t => {
        (t.prereqs || []).forEach(pid => { if (!matchedIds.has(pid) && TOPICS[pid]) prereqMap.set(pid, TOPICS[pid]); });
        (t.related || []).forEach(rid => { if (!matchedIds.has(rid) && TOPICS[rid]) relMap.set(rid, TOPICS[rid]); });
      });

      return {
        query: rawQuery,
        intent,
        fullNames: qInfo.fullNames || [],
        expansions: qInfo.expansions,
        lessons: matchedLessons.slice(0, 48),
        concepts: concepts.slice(0, 8),
        properties: properties.slice(0, 8),
        exercises: exercises.slice(0, 8),
        matchedTopics: matchedTopics.slice(0, 3),
        prereqs: [...prereqMap.entries()].map(([id, t]) => ({ id, ...t })),
        related: [...relMap.entries()].map(([id, t]) => ({ id, ...t }))
      };
    }

    function suggest(rawQuery, limit = 8) {
      const res = search(rawQuery);
      const out = [];
      res.concepts.slice(0, 2).forEach(c => out.push({ badge: 'Khái niệm', cls: 'b-concept', title: c.title, sub: 'Phân loại kiến thức', href: `#/search?q=${encodeURIComponent(rawQuery)}&tab=concept` }));
      res.properties.slice(0, 1).forEach(p => out.push({ badge: 'Tính chất', cls: 'b-prop', title: p.title, sub: 'Phân loại kiến thức', href: `#/search?q=${encodeURIComponent(rawQuery)}&tab=property` }));
      res.exercises.slice(0, 1).forEach(e => out.push({ badge: 'Bài tập', cls: 'b-ex', title: e.title, sub: 'Phương pháp giải', href: `#/search?q=${encodeURIComponent(rawQuery)}&tab=exercise` }));
      res.lessons.slice(0, 6).forEach(l => out.push({ badge: l.label, cls: 'b-lesson', title: l.title, sub: l.sub, href: l.href }));
      return out.slice(0, limit);
    }

    return { search, suggest, TOPICS, KNOWLEDGE_ITEMS };
  }

  window.MLKnowledge = { buildSearchEngine, TOPICS, KNOWLEDGE_ITEMS };
})();
