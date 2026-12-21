/* =========================================================================
 * KHO TRI THỨC và BỘ MÁY TRA CỨU MACHINE LEARNING (js/ml/knowledge.js)
 * Tuân thủ 3 nguyên tắc tra cứu:
 *  1. Tra cứu theo nội dung bài học (Phần và mục con trong sách + CS114)
 *  2. Tra cứu theo phân loại kiến thức (tích hợp mở rộng ngữ nghĩa & đồ thị tri thức):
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

  /* Từ dừng (stopwords) tránh nhiễu khi chấm điểm từng từ đơn lẻ */
  const STOPWORDS = new Set([
    'he', 'thong', 'la', 'gi', 'cua', 'trong', 've', 'cho', 'cac', 'mot', 'nhung',
    'cach', 'lam', 'sao', 'de', 'voi', 'tu', 'va', 'hoac', 'tai', 'tim', 'hieu',
    'kien', 'thuc', 'bai', 'toan', 'phuong', 'phap', 'thuat', 'mo', 'hinh', 'co',
    'ban', 'nang', 'cao', 'khi', 'nao', 'nhu', 'the', 'ung', 'dung', 'sau', 'hoc',
    'xu', 'ly', 'nhan', 'dien', 'du', 'doan', 'tao', 'moi', 'chong', 'tinh', 'chat',
    'khai', 'niem', 'tap', 'may', 'loai', 'phan', 'nhieu', 'hay', 'nhat',
    'the', 'of', 'in', 'to', 'for', 'and', 'or', 'is', 'are', 'what', 'how', 'system', 'systems', 'about', 'with'
  ]);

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
    'rl': ['reinforcement learning', 'hoc tang cuong'],
    'rlhf': ['reinforcement learning from human feedback'],
    'ppo': ['proximal policy optimization'],
    'dqn': ['deep q-network', 'deep q network'],
    'mdp': ['markov decision process', 'qua trinh quyet dinh markov'],
    'ddpm': ['diffusion model', 'mo hinh khuech tan'],
    'ssm': ['state space model', 'mo hinh khong gian trang thai'],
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
    'dt': ['decision tree', 'cay quyet dinh'],
    'mha': ['multi-head attention', 'multi head attention'],
    'ffn': ['feed-forward network', 'feed forward network'],
    'pe': ['positional encoding', 'ma hoa vi tri'],
    'rcnn': ['r-cnn', 'faster r-cnn', 'fast r-cnn'],
    'vit': ['vision transformer'],
    'bert': ['bidirectional encoder representations from transformers'],
    'gpt': ['generative pre-trained transformer', 'decoder-only']
  };

  /* Mở rộng từ đồng nghĩa Việt <-> Anh, ngôn ngữ tự nhiên <-> thuật ngữ chuyên ngành */
  const SYNONYMS = {
    'he thong hoc sau': ['deep learning', 'hoc sau', 'neural network', 'cnn', 'rnn', 'transformer', 'backpropagation', 'gan', 'diffusion'],
    'deep learning': ['hoc sau', 'dl', 'neural network', 'cnn', 'rnn', 'lstm', 'transformer', 'gan', 'backpropagation'],
    'dl': ['deep learning', 'hoc sau', 'neural network'],
    'hoc sau': ['deep learning', 'dl', 'neural network', 'cnn', 'rnn', 'transformer', 'backpropagation'],
    'mang than kinh': ['neural network', 'mang no-ron', 'mlp', 'deep learning', 'backpropagation'],
    'machine learning': ['may hoc', 'hoc may', 'ml', 'supervised', 'unsupervised', 'regression', 'classification'],
    'ml': ['machine learning', 'may hoc', 'hoc may'],
    'may hoc': ['machine learning', 'hoc may', 'ml'],
    'hoc may': ['machine learning', 'may hoc', 'ml'],
    'xu ly anh': ['cnn', 'computer vision', 'object detection', 'image segmentation', 'transfer learning', 'vit'],
    'nhan dien anh': ['cnn', 'computer vision', 'phan loai anh', 'transfer learning'],
    'nhan dien vat the': ['object detection', 'yolo', 'faster r-cnn', 'bounding box', 'cnn'],
    'phat hien vat the': ['object detection', 'yolo', 'faster r-cnn', 'bounding box', 'cnn'],
    'phan vung anh': ['image segmentation', 'u-net', 'fcn', 'cnn'],
    'cnn': ['convolutional neural network', 'mang tich chap', 'convolution', 'pooling', 'lenet', 'vgg', 'resnet', 'mnist', 'xu ly anh'],
    'rnn': ['recurrent neural network', 'mang hoi quy', 'chuoi', 'sequence', 'bptt', 'lstm', 'gru'],
    'lstm': ['long short term memory', 'long short-term memory', 'rnn', 'vanishing gradient', 'cell state', 'forget gate'],
    'gru': ['gated recurrent unit', 'rnn', 'lstm'],
    'mlp': ['multilayer perceptron', 'neural network', 'mang no-ron', 'hidden layer'],
    'transformer': ['attention', 'seq2seq', 'self-attention', 'query key value', 'encoder decoder', 'nlp', 'llm'],
    'attention': ['transformer', 'seq2seq', 'query key value', 'self-attention', 'chu y'],
    'linear regression': ['hoi quy tuyen tinh', 'mse', 'mae', 'gradient descent', 'normal equation'],
    'du doan gia': ['linear regression', 'hoi quy tuyen tinh', 'mse', 'gradient descent'],
    'logistic regression': ['hoi quy logistic', 'phan loai nhi phan', 'sigmoid', 'binary cross entropy', 'chain rule'],
    'loc thu rac': ['logistic regression', 'classification', 'phan loai nhi phan', 'svm'],
    'sigmoid': ['logistic regression', 'activation', 'ham kich hoat', 'vanishing gradient'],
    'gradient descent': ['gd', 'toi uu', 'dao ham', 'learning rate', 'mini-batch', 'sgd'],
    'gd': ['gradient descent', 'ha gradient', 'sgd', 'toi uu'],
    'sgd': ['stochastic gradient descent', 'gradient descent', 'mini-batch'],
    'backpropagation': ['lan truyen nguoc', 'chain rule', 'neural network', 'gradient'],
    'neural network': ['mang no-ron', 'nn', 'mlp', 'feedforward', 'xor', 'hidden layer', 'backpropagation'],
    'nn': ['neural network', 'mang no-ron', 'mlp'],
    'overfitting': ['qua khop', 'hoc vet', 'high variance', 'dropout', 'regularization', 'data augmentation', 'bias variance'],
    'hoc vet': ['overfitting', 'qua khop', 'dropout', 'regularization', 'bias variance'],
    'underfitting': ['chua khop', 'high bias', 'bias variance'],
    'svm': ['support vector machine', 'may vector ho tro', 'margin', 'kernel', 'hinge loss'],
    'knn': ['k-nearest neighbors', 'k nearest neighbors', 'k lang gieng gan nhat'],
    'cay quyet dinh': ['decision tree', 'entropy', 'gini', 'information gain', 'random forest'],
    'decision tree': ['cay quyet dinh', 'entropy', 'gini', 'information gain', 'random forest', 'xgboost'],
    'random forest': ['rung ngau nhien', 'bagging', 'decision tree', 'ensemble', 'xgboost'],
    'xgboost': ['gradient boosting', 'gbdt', 'random forest', 'ensemble', 'tabular'],
    'kmeans': ['k-means', 'clustering', 'gom cum', 'unsupervised'],
    'k-means': ['kmeans', 'clustering', 'gom cum', 'unsupervised'],
    'gom cum': ['k-means', 'clustering', 'unsupervised', 'phan cum'],
    'pca': ['principal component analysis', 'giam chieu', 'dimensionality reduction', 'unsupervised', 'covariance'],
    'svd': ['singular value decomposition', 'phan tich gia tri ky di', 'pca'],
    'gan': ['generative adversarial network', 'mang sinh doi khang', 'dcgan', 'cgan', 'generator', 'discriminator'],
    'tao anh': ['gan', 'diffusion', 'dcgan', 'generative', 'mo hinh sinh'],
    'diffusion': ['mo hinh khuech tan', 'ddpm', 'score matching', 'generative', 'tao anh'],
    'khuech tan': ['diffusion', 'ddpm', 'generative', 'mo hinh sinh'],
    'vae': ['variational autoencoder', 'autoencoder', 'kl divergence'],
    'nlp': ['natural language processing', 'xu ly ngon ngu', 'word2vec', 'tokenization', 'bert', 'transformer'],
    'xu ly ngon ngu': ['nlp', 'transformer', 'rnn', 'lstm', 'word2vec', 'bert', 'llm'],
    'dich may': ['seq2seq', 'attention', 'transformer', 'nlp', 'rnn'],
    'llm': ['large language model', 'mo hinh ngon ngu lon', 'transformer', 'gpt', 'kv cache', 'rag', 'lora'],
    'chatbot': ['llm', 'transformer', 'attention', 'gpt', 'nlp'],
    'rag': ['retrieval-augmented generation', 'retrieval augmented generation', 'vector search', 'embeddings'],
    'lora': ['low-rank adaptation', 'fine-tuning', 'peft'],
    'bpe': ['byte pair encoding', 'tokenization'],
    'bn': ['batch normalization', 'chuan hoa'],
    'ln': ['layer normalization', 'chuan hoa'],
    'moe': ['mixture of experts', 'router'],
    'hoc tang cuong': ['reinforcement learning', 'mdp', 'q-learning', 'dqn', 'ppo', 'reward', 'policy'],
    'reinforcement learning': ['hoc tang cuong', 'rl', 'mdp', 'q-learning', 'dqn', 'ppo'],
    'he thong goi y': ['recommendation', 'collaborative filtering', 'matrix factorization', 'content-based'],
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

  /* Bản đồ lĩnh vực ngữ nghĩa (Semantic Domains):
   * Giúp người dùng tìm bằng cụm từ tổng quát / ngôn ngữ tự nhiên
   * (vd: "Hệ thống học sâu", "Xử lý ảnh", "Tạo ảnh mới", "Chống học vẹt")
   * mà không cần biết trước tên thuật toán chuyên ngành (CNN, RNN, Transformer, PPO...). */
  const SEMANTIC_DOMAINS = [
    {
      id: 'deep-learning-system',
      title: 'Hệ thống Học sâu (Deep Learning)',
      titleEn: 'Deep Learning Systems',
      summary: 'Hệ thống học sâu sử dụng mạng nơ-ron nhiều tầng để tự động học đặc trưng từ dữ liệu thô (ảnh, văn bản, chuỗi thời gian, âm thanh). Dưới đây là các nhánh kiến trúc cốt lõi, kỹ thuật tối ưu và bài tập liên quan để bạn bắt đầu và đào sâu:',
      triggers: [
        'he thong hoc sau', 'hoc sau', 'deep learning', 'mang no ron', 'mang than kinh',
        'mo hinh hoc sau', 'kien truc hoc sau', 'thuat toan hoc sau', 'deep neural network',
        'tri tue nhan tao', 'he thong ai'
      ],
      coreTopics: ['deep-learning', 'neural-network', 'optimization'],
      branchTopics: [
        { id: 'cnn', role: 'Xử lý ảnh & Thị giác máy tính' },
        { id: 'rnn', role: 'Dữ liệu chuỗi & Thời gian (RNN/LSTM)' },
        { id: 'transformer', role: 'Cơ chế Attention, NLP & Nền tảng LLM' },
        { id: 'gan', role: 'Mô hình sinh dữ liệu & tạo ảnh đối kháng' },
        { id: 'diffusion', role: 'Mô hình khuếch tán sinh ảnh hiện đại' },
        { id: 'reinforcement-learning', role: 'Học tăng cường & Ra quyết định tuần tự' }
      ],
      suggestedQueries: ['CNN', 'Backpropagation', 'Transformer', 'RNN và LSTM', 'Overfitting và Dropout', 'GAN', 'Diffusion']
    },
    {
      id: 'computer-vision',
      title: 'Thị giác máy tính & Xử lý ảnh (Computer Vision)',
      titleEn: 'Computer Vision & Image Processing',
      summary: 'Các bài toán nhận diện, phân loại, phát hiện vật thể và phân vùng ảnh thường sử dụng Mạng nơ-ron tích chập (CNN), Transfer Learning, Faster R-CNN/YOLO và U-Net:',
      triggers: [
        'xu ly anh', 'thi giac may tinh', 'computer vision', 'nhan dien anh', 'phan loai anh',
        'nhan dien vat the', 'phat hien vat the', 'nhan dien khuon mat', 'phan vung anh',
        'tach nen', 'bien so xe', 'xe tu lai', 'doc anh'
      ],
      coreTopics: ['cnn', 'transfer-learning', 'object-detection', 'segmentation'],
      branchTopics: [
        { id: 'neural-network', role: 'Nền tảng Mạng nơ-ron & Backpropagation' },
        { id: 'optimization', role: 'Chống Overfitting, Data Augmentation & BatchNorm' },
        { id: 'gan', role: 'Tạo ảnh & Chuyển đổi phong cách ảnh' },
        { id: 'diffusion', role: 'Sinh ảnh độ phân giải cao (Diffusion)' }
      ],
      suggestedQueries: ['CNN', 'Transfer Learning', 'Object Detection', 'U-Net Segmentation', 'Data Augmentation']
    },
    {
      id: 'nlp-llm',
      title: 'Xử lý Ngôn ngữ Tự nhiên & Mô hình Ngôn ngữ Lớn (NLP / LLM)',
      titleEn: 'Natural Language Processing & LLMs',
      summary: 'Để máy hiểu, dịch, phân tích cảm xúc hoặc sinh văn bản (như Chatbot/GPT), lộ trình kiến thức đi từ biểu diễn từ (Word2Vec), mô hình chuỗi (RNN/LSTM) đến Attention, Transformer và LLM:',
      triggers: [
        'xu ly ngon ngu', 'ngon ngu tu nhien', 'nlp', 'mo hinh ngon ngu', 'llm',
        'dich may', 'chatbot', 'chatgpt', 'hieu van ban', 'sinh van ban', 'tao van ban',
        'phan tich cam xuc', 'tom tat van ban', 'xu ly chuoi'
      ],
      coreTopics: ['transformer', 'llm', 'rnn', 'word-embedding'],
      branchTopics: [
        { id: 'neural-network', role: 'Nền tảng Mạng nơ-ron đa tầng' },
        { id: 'optimization', role: 'Tối ưu huấn luyện & Chống Vanishing Gradient' },
        { id: 'deep-learning', role: 'Tổng quan Học sâu' }
      ],
      suggestedQueries: ['Transformer', 'Attention', 'RNN và LSTM', 'Word2Vec', 'BERT và GPT', 'LoRA']
    },
    {
      id: 'classical-ml',
      title: 'Học máy cổ điển & Dữ liệu bảng (Supervised Learning)',
      titleEn: 'Classical Machine Learning & Tabular Data',
      summary: 'Với dữ liệu dạng bảng có nhãn (dự đoán giá nhà, phân loại email rác, chấm điểm tín dụng), các thuật toán học máy cổ điển hiệu quả nhất gồm Hồi quy tuyến tính, Logistic Regression, SVM, KNN, Cây quyết định và Random Forest/XGBoost:',
      triggers: [
        'hoc may', 'may hoc', 'he thong hoc may', 'machine learning', 'hoc co giam sat',
        'supervised', 'du doan gia', 'du doan so', 'du lieu bang', 'tabular',
        'phan loai nhi phan', 'loc thu rac', 'email rac', 'hoi quy'
      ],
      coreTopics: ['linear-regression', 'logistic-regression', 'svm', 'tree-ensemble', 'knn'],
      branchTopics: [
        { id: 'unsupervised', role: 'Học không giám sát (K-Means & PCA)' },
        { id: 'optimization', role: 'Đánh giá Bias–Variance & Chống Overfitting' },
        { id: 'deep-learning', role: 'Mở rộng lên Học sâu (Deep Learning)' }
      ],
      suggestedQueries: ['Linear Regression', 'Logistic Regression', 'SVM', 'Decision Tree', 'Random Forest', 'KNN']
    },
    {
      id: 'unsupervised-discovery',
      title: 'Học không giám sát: Gom cụm & Giảm chiều dữ liệu',
      titleEn: 'Unsupervised Learning: Clustering & Dimensionality Reduction',
      summary: 'Khi dữ liệu không có nhãn sẵn (phân khúc khách hàng, phát hiện giao dịch bất thường, nén số chiều đặc trưng), hai hướng tiếp cận nền tảng là Gom cụm (K-Means) và Giảm chiều (PCA):',
      triggers: [
        'hoc khong giam sat', 'khong co nhan', 'du lieu khong nhan', 'unsupervised',
        'gom cum', 'phan cum', 'gom nhom', 'phan khuc khach hang', 'giam chieu',
        'nen du lieu', 'phat hien bat thuong', 'phat hien gian lan'
      ],
      coreTopics: ['unsupervised', 'recsys-anomaly'],
      branchTopics: [
        { id: 'math-dl', role: 'Đại số tuyến tính & Trị riêng cho PCA' },
        { id: 'linear-regression', role: 'So sánh với Học có giám sát' },
        { id: 'knn', role: 'Các độ đo khoảng cách Euclid / Cosine' }
      ],
      suggestedQueries: ['K-Means', 'PCA', 'Anomaly Detection', 'Khoảng cách Euclid']
    },
    {
      id: 'generative-ai',
      title: 'AI Tạo sinh (Generative Models: GAN & Diffusion)',
      titleEn: 'Generative AI (GAN & Diffusion Models)',
      summary: 'Các hệ thống AI có khả năng vẽ tranh, sinh ảnh, tạo dữ liệu mới dựa trên hai trường phái học sâu lớn là Mạng sinh đối kháng (GAN/DCGAN/cGAN) và Mô hình Khuếch tán (Diffusion/DDPM):',
      triggers: [
        'mo hinh sinh', 'ai tao sinh', 'generative', 'tao anh', 'sinh anh',
        've tranh', 'ai ve tranh', 'sinh du lieu', 'tao du lieu', 'khuech tan', 'stable diffusion'
      ],
      coreTopics: ['gan', 'diffusion'],
      branchTopics: [
        { id: 'cnn', role: 'CNN & Transposed Convolution cho ảnh' },
        { id: 'transformer', role: 'Transformer cho sinh văn bản & đa phương thức' },
        { id: 'optimization', role: 'Kỹ thuật ổn định huấn luyện (BatchNorm, LeakyReLU)' }
      ],
      suggestedQueries: ['GAN', 'DCGAN', 'Diffusion Models', 'Transposed Convolution']
    },
    {
      id: 'training-optimization',
      title: 'Tối ưu hóa & Cải thiện hiệu năng mô hình (Chống Overfitting)',
      titleEn: 'Model Optimization & Regularization',
      summary: 'Khi mô hình học vẹt (Overfitting), hội tụ chậm hoặc bị triệt tiêu đạo hàm, cần nắm vững chẩn đoán Bias–Variance, Dropout, Batch Normalization, chọn hàm kích hoạt (ReLU) và bộ tối ưu (SGD, Momentum, Adam):',
      triggers: [
        'chong hoc vet', 'hoc vet', 'qua khop', 'chua khop', 'toi uu hoa', 'toi uu mo hinh',
        'cai thien mo hinh', 'tang do chinh xac', 'triet tieu dao ham', 'chuan hoa du lieu',
        'ham kich hoat', 'regularization', 'huan luyen mang'
      ],
      coreTopics: ['optimization', 'neural-network'],
      branchTopics: [
        { id: 'transfer-learning', role: 'Transfer Learning & Data Augmentation khi ít dữ liệu' },
        { id: 'linear-regression', role: 'Nền tảng Gradient Descent & Hàm mất mát' },
        { id: 'math-dl', role: 'Giải tích, Gradient & Vi phân tự động' }
      ],
      suggestedQueries: ['Overfitting', 'Dropout', 'Batch Normalization', 'ReLU và Vanishing Gradient', 'Gradient Descent']
    },
    {
      id: 'reinforcement-domain',
      title: 'Học tăng cường & Tác nhân ra quyết định (Reinforcement Learning)',
      titleEn: 'Reinforcement Learning & Autonomous Agents',
      summary: 'Học tăng cường huấn luyện tác nhân (agent) tự học chiến lược tối ưu qua tương tác thử–sai với môi trường và tín hiệu phần thưởng, từ MDP, Q-Learning đến DQN và PPO:',
      triggers: [
        'hoc tang cuong', 'reinforcement learning', 'robot tu hoc', 'choi game',
        'ra quyet dinh', 'tac nhan', 'phan thuong', 'q-learning', 'ppo', 'mdp'
      ],
      coreTopics: ['reinforcement-learning'],
      branchTopics: [
        { id: 'neural-network', role: 'Xấp xỉ hàm giá trị bằng Mạng nơ-ron (DQN)' },
        { id: 'optimization', role: 'Tối ưu hóa chính sách bằng Gradient' },
        { id: 'deep-learning', role: 'Tổng quan hệ thống Học sâu' }
      ],
      suggestedQueries: ['MDP và Q-Learning', 'DQN và PPO', 'Neural Network']
    },
    {
      id: 'recommender-system',
      title: 'Hệ thống gợi ý & Phát hiện bất thường',
      titleEn: 'Recommender Systems & Anomaly Detection',
      summary: 'Hệ thống gợi ý (phim, nhạc, sản phẩm thương mại điện tử) sử dụng Lọc cộng tác (Collaborative Filtering), Phân rã ma trận (Matrix Factorization) và Lọc theo nội dung:',
      triggers: [
        'he thong goi y', 'goi y san pham', 'goi y phim', 'de xuat san pham',
        'recommender', 'recommendation', 'loc cong tac', 'collaborative filtering'
      ],
      coreTopics: ['recsys-anomaly'],
      branchTopics: [
        { id: 'unsupervised', role: 'Gom cụm & Giảm chiều dữ liệu người dùng' },
        { id: 'linear-regression', role: 'Tối ưu hóa sai số dự đoán đánh giá' },
        { id: 'math-dl', role: 'Phân rã ma trận & Đại số tuyến tính' }
      ],
      suggestedQueries: ['Recommendation System', 'Anomaly Detection', 'PCA']
    },
    {
      id: 'math-foundations',
      title: 'Nền tảng Toán học cho Học máy & Học sâu',
      titleEn: 'Mathematics for Machine Learning & Deep Learning',
      summary: 'Mọi mô hình học máy và học sâu đều đứng trên 4 trụ cột toán học: Đại số tuyến tính (Vector, Ma trận, Tensor), Giải tích (Gradient, Chain Rule, Autograd), Xác suất–Thống kê và Lý thuyết thông tin (Entropy, KL Divergence):',
      triggers: [
        'toan hoc sau', 'toan cho hoc sau', 'toan hoc may', 'dai so tuyen tinh',
        'giai tich', 'dao ham', 'xac suat', 'thong ke', 'vi phan tu dong', 'ly thuyet thong tin'
      ],
      coreTopics: ['math-dl'],
      branchTopics: [
        { id: 'linear-regression', role: 'Ứng dụng Đại số & Đạo hàm vào Linear Regression' },
        { id: 'neural-network', role: 'Quy tắc dây chuyền (Chain Rule) trong Backpropagation' },
        { id: 'logistic-regression', role: 'Xác suất & Binary Cross-Entropy' }
      ],
      suggestedQueries: ['Đại số tuyến tính', 'Gradient Descent', 'Backpropagation', 'Entropy và Cross-Entropy']
    }
  ];

  /* Đồ thị tri thức các chủ đề ML/DL */
  const TOPICS = {
    'deep-learning': {
      title: 'Deep Learning (Học sâu)',
      lessonId: 'bai-0',
      role: 'Tổng quan hệ thống học sâu & ML Pipeline',
      keywords: ['deep learning', 'hoc sau', 'he thong hoc sau', 'dl', 'ai', 'machine learning', 'ml pipeline'],
      prereqs: ['linear-regression', 'logistic-regression', 'neural-network'],
      related: ['cnn', 'rnn', 'transformer', 'optimization', 'gan', 'diffusion']
    },
    'python-env': {
      title: 'Môi trường Colab, Python và NumPy',
      lessonId: 'bai-2',
      role: 'Công cụ lập trình Python, NumPy & PyTorch',
      keywords: ['python', 'colab', 'anaconda', 'jupyter', 'numpy', 'matplotlib', 'list', 'slicing', 'broadcasting', 'pytorch', 'tensor'],
      prereqs: [],
      related: ['math-dl', 'linear-regression', 'logistic-regression', 'deep-learning']
    },
    'math-dl': {
      title: 'Toán cho Học sâu (Đại số tuyến tính, Giải tích, Xác suất)',
      lessonId: 'bai-2d',
      role: 'Nền tảng ma trận, đạo hàm, autograd và xác suất',
      keywords: ['dai so tuyen tinh', 'linear algebra', 'giai tich', 'calculus', 'autograd', 'vi phan tu dong', 'xac suat', 'probability', 'entropy', 'kl divergence', 'toan hoc sau', 'vector', 'ma tran'],
      prereqs: ['python-env'],
      related: ['linear-regression', 'neural-network', 'optimization']
    },
    'linear-regression': {
      title: 'Linear Regression và Gradient Descent',
      lessonId: 'bai-3',
      role: 'Dự đoán giá trị số liên tục & Tối ưu Gradient Descent',
      keywords: ['linear regression', 'hoi quy tuyen tinh', 'gradient descent', 'mse', 'mae', 'l1', 'l2', 'normal equation', 'loss', 'du doan gia'],
      prereqs: ['python-env', 'math-dl'],
      related: ['logistic-regression', 'optimization', 'svm']
    },
    'logistic-regression': {
      title: 'Logistic Regression và Hàm Sigmoid',
      lessonId: 'bai-4',
      role: 'Phân loại nhị phân & Ước lượng xác suất',
      keywords: ['logistic regression', 'sigmoid', 'binary cross entropy', 'chain rule', 'phan loai', 'classification', 'softmax', 'loc thu rac'],
      prereqs: ['linear-regression'],
      related: ['neural-network', 'svm', 'optimization']
    },
    'knn': {
      title: 'K-Nearest Neighbors (KNN) và Độ đo khoảng cách',
      lessonId: 'cs-27-14',
      role: 'Phân loại phi tham số dựa trên láng giềng gần nhất',
      keywords: ['knn', 'k-nearest neighbors', 'k lang gieng gan nhat', 'minkowski', 'euclid', 'manhattan', 'lazy learning', 'curse of dimensionality'],
      prereqs: ['python-env'],
      related: ['svm', 'unsupervised', 'tree-ensemble']
    },
    'tree-ensemble': {
      title: 'Decision Tree, Random Forest và Gradient Boosting (XGBoost)',
      lessonId: 'cs-27-15',
      role: 'Mô hình cây & Học kết hợp mạnh nhất cho dữ liệu bảng',
      keywords: ['decision tree', 'cay quyet dinh', 'entropy', 'gini', 'information gain', 'random forest', 'rung ngau nhien', 'bagging', 'boosting', 'xgboost', 'gbdt', 'ensemble', 'tabular', 'du lieu bang'],
      prereqs: ['logistic-regression'],
      related: ['svm', 'knn', 'optimization']
    },
    'svm': {
      title: 'Support Vector Machine (SVM)',
      lessonId: 'bai-4b',
      role: 'Tìm siêu phẳng lề cực đại & Kernel Trick',
      keywords: ['svm', 'support vector machine', 'margin', 'hinge loss', 'kernel', 'rbf'],
      prereqs: ['logistic-regression'],
      related: ['linear-regression', 'tree-ensemble', 'unsupervised']
    },
    'unsupervised': {
      title: 'Unsupervised Learning (K-Means và PCA)',
      lessonId: 'bai-4c',
      role: 'Gom cụm dữ liệu không nhãn & Giảm chiều',
      keywords: ['unsupervised', 'hoc khong giam sat', 'k-means', 'kmeans', 'clustering', 'gom cum', 'phan cum', 'pca', 'giam chieu'],
      prereqs: ['python-env', 'math-dl'],
      related: ['svm', 'recsys-anomaly', 'knn']
    },
    'neural-network': {
      title: 'Neural Network (MLP) và Backpropagation',
      lessonId: 'bai-5',
      role: 'Kiến trúc mạng nơ-ron nhiều tầng & Lan truyền ngược',
      keywords: ['neural network', 'mang no-ron', 'mang than kinh', 'feedforward', 'xor', 'backpropagation', 'lan truyen nguoc', 'mlp', 'deep learning', 'hoc sau'],
      prereqs: ['logistic-regression', 'math-dl'],
      related: ['cnn', 'rnn', 'optimization', 'deep-learning']
    },
    'cnn': {
      title: 'Convolutional Neural Network (CNN)',
      lessonId: 'bai-8',
      role: 'Xử lý ảnh & Thị giác máy tính',
      keywords: ['cnn', 'convolutional neural network', 'mang tich chap', 'convolution', 'tich chap', 'pooling', 'max pooling', 'kernel', 'padding', 'stride', 'vgg', 'resnet', 'mnist', 'keras', 'deep learning', 'computer vision', 'xu ly anh'],
      prereqs: ['neural-network'],
      related: ['transfer-learning', 'object-detection', 'segmentation', 'gan', 'optimization']
    },
    'transfer-learning': {
      title: 'Transfer Learning và Data Augmentation',
      lessonId: 'bai-11',
      role: 'Tận dụng mô hình tiền huấn luyện & Tăng cường dữ liệu ảnh',
      keywords: ['transfer learning', 'hoc chuyen giao', 'fine tuning', 'tinh chinh', 'feature extractor', 'data augmentation', 'tang cuong du lieu', 'vgg16'],
      prereqs: ['cnn'],
      related: ['optimization', 'object-detection', 'segmentation']
    },
    'optimization': {
      title: 'Kỹ thuật tối ưu DL (Bias–Variance, Dropout, BatchNorm, Activation)',
      lessonId: 'bai-12',
      role: 'Chống Overfitting, ổn định và tăng tốc huấn luyện',
      keywords: ['overfitting', 'underfitting', 'hoc vet', 'qua khop', 'bias', 'variance', 'dropout', 'batch normalization', 'relu', 'leaky relu', 'vanishing gradient', 'mini-batch', 'adam', 'momentum', 'regularization', 'deep learning'],
      prereqs: ['neural-network'],
      related: ['cnn', 'rnn', 'transfer-learning', 'logistic-regression']
    },
    'object-detection': {
      title: 'Object Detection (Faster R-CNN và YOLO)',
      lessonId: 'bai-13',
      role: 'Phát hiện vị trí & nhận diện nhiều vật thể trong ảnh',
      keywords: ['object detection', 'phat hien vat the', 'nhan dien vat the', 'faster r-cnn', 'r-cnn', 'roi pooling', 'rpn', 'yolo', 'darknet', 'bien so xe', 'bounding box', 'iou', 'nms', 'anchor box'],
      prereqs: ['cnn'],
      related: ['segmentation', 'transfer-learning']
    },
    'segmentation': {
      title: 'Image Segmentation với U-Net',
      lessonId: 'bai-15',
      role: 'Phân vùng ảnh tới từng điểm ảnh (pixel-level)',
      keywords: ['segmentation', 'image segmentation', 'phan vung anh', 'u-net', 'unet', 'semantic segmentation', 'skip connection', 'fcn'],
      prereqs: ['cnn'],
      related: ['object-detection', 'transfer-learning']
    },
    'rnn': {
      title: 'Recurrent Neural Network (RNN) và LSTM',
      lessonId: 'bai-16',
      role: 'Xử lý dữ liệu chuỗi, văn bản & chuỗi thời gian',
      keywords: ['rnn', 'recurrent neural network', 'mang hoi quy', 'lstm', 'long short term memory', 'gru', 'bptt', 'sequence', 'chuoi', 'time series', 'vanishing gradient', 'cell state', 'nlp', 'deep learning'],
      prereqs: ['neural-network'],
      related: ['transformer', 'word-embedding', 'optimization']
    },
    'word-embedding': {
      title: 'Word Embedding (Word2Vec) và Image Captioning',
      lessonId: 'bai-18',
      role: 'Biểu diễn từ dạng vector ngữ nghĩa',
      keywords: ['word embedding', 'word2vec', 'skip-gram', 'cbow', 'glove', 'image captioning', 'nlp', 'inception', 'flickr8k'],
      prereqs: ['cnn', 'rnn'],
      related: ['transformer', 'llm']
    },
    'transformer': {
      title: 'Seq2Seq, Cơ chế Attention và Kiến trúc Transformer',
      lessonId: 'bai-19',
      role: 'Cơ chế chú ý song song — nền tảng của NLP & LLM hiện đại',
      keywords: ['transformer', 'attention', 'self-attention', 'seq2seq', 'encoder decoder', 'query key value', 'dich may', 'nlp', 'llm', 'deep learning', 'vit'],
      prereqs: ['rnn', 'word-embedding'],
      related: ['llm', 'deep-learning', 'optimization', 'gan']
    },
    'llm': {
      title: 'Mô hình Ngôn ngữ Lớn (LLM: BERT, GPT, BPE, LoRA, Scaling Laws)',
      lessonId: 'bai-14-1',
      role: 'Tiền huấn luyện, tinh chỉnh LoRA & suy luận mô hình ngôn ngữ lớn',
      keywords: ['llm', 'large language model', 'mo hinh ngon ngu lon', 'bert', 'gpt', 'bpe', 'rope', 'kv cache', 'lora', 'scaling laws', 'moe', 'chatbot', 'rag'],
      prereqs: ['transformer'],
      related: ['word-embedding', 'optimization', 'reinforcement-learning']
    },
    'gan': {
      title: 'Generative Adversarial Networks (GAN, DCGAN, cGAN)',
      lessonId: 'bai-20',
      role: 'Mô hình sinh ảnh bằng huấn luyện đối kháng',
      keywords: ['gan', 'dcgan', 'cgan', 'generative', 'mo hinh sinh', 'tao anh', 'generator', 'discriminator', 'transposed convolution', 'deep learning'],
      prereqs: ['cnn', 'neural-network'],
      related: ['diffusion', 'deep-learning', 'optimization']
    },
    'diffusion': {
      title: 'Mô hình Khuếch tán (Diffusion Models · DDPM)',
      lessonId: 'bai-22b',
      role: 'Sinh ảnh bằng khử nhiễu từng bước (nền tảng Stable Diffusion)',
      keywords: ['diffusion', 'ddpm', 'mo hinh khuech tan', 'khuech tan', 'score matching', 'denoising', 'tao anh', 'generative', 'deep learning'],
      prereqs: ['cnn', 'optimization'],
      related: ['gan', 'segmentation', 'deep-learning']
    },
    'reinforcement-learning': {
      title: 'Học tăng cường (MDP, Q-Learning, DQN và PPO)',
      lessonId: 'bai-13-4',
      role: 'Tác nhân tự học qua phần thưởng & tương tác môi trường',
      keywords: ['reinforcement learning', 'hoc tang cuong', 'rl', 'mdp', 'q-learning', 'dqn', 'ppo', 'actor-critic', 'policy', 'reward', 'robot', 'choi game'],
      prereqs: ['neural-network', 'math-dl'],
      related: ['optimization', 'llm', 'deep-learning']
    },
    'recsys-anomaly': {
      title: 'Recommendation System và Anomaly Detection',
      lessonId: 'bai-23',
      role: 'Gợi ý cá nhân hóa & Phát hiện bất thường',
      keywords: ['recommendation', 'he thong goi y', 'collaborative filtering', 'content-based', 'matrix factorization', 'anomaly detection', 'phat hien bat thuong', 'gaussian', 'ceiling analysis'],
      prereqs: ['unsupervised', 'linear-regression'],
      related: ['deep-learning', 'math-dl']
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
      title: 'Tính chất và Động lực phát triển của Hệ thống Học sâu',
      tags: ['Deep Learning', 'Big Data', 'GPU'],
      body: 'Hiệu năng mô hình Deep Learning tiếp tục tăng khi lượng dữ liệu (Big Data) tăng lên, vượt trội các thuật toán ML truyền thống trên dữ liệu phi cấu trúc (ảnh, chuỗi văn bản, âm thanh); đòi hỏi năng lực tính toán song song trên GPU/TPU và dễ gặp Overfitting nếu dữ liệu ít.'
    },
    {
      id: 'k-dl-e1', type: 'exercise', topic: 'deep-learning', lessonId: 'bai-0',
      title: 'Dạng bài: Chọn loại thuật toán (Supervised / Unsupervised / Deep Learning) cho bài toán thực tế',
      tags: ['Machine Learning', 'Deep Learning', 'Quiz 01'],
      problem: 'Cho một mô tả bài toán thực tế (dự đoán giá nhà, phân loại ảnh y tế, dịch văn bản, gom cụm khách hàng), xác định hướng tiếp cận và kiến trúc phù hợp.',
      method: [
        'Bước 1: Kiểm tra dữ liệu có nhãn đầu ra y hay không. Có nhãn → Supervised; Không nhãn → Unsupervised; Tương tác nhận thưởng → Reinforcement Learning.',
        'Bước 2: Kiểm tra dạng dữ liệu: Dữ liệu bảng (CSV) → Linear/Logistic Regression, SVM, XGBoost; Dữ liệu ảnh → CNN / ViT; Dữ liệu chuỗi/văn bản → RNN/LSTM hoặc Transformer.',
        'Bước 3: Nếu dữ liệu ít, ưu tiên mô hình cổ điển hoặc Transfer Learning + Data Augmentation để tránh Overfitting.'
      ]
    },

    /* ---------- MATH FOR DL ---------- */
    {
      id: 'k-math-c1', type: 'concept', topic: 'math-dl', lessonId: 'bai-2d',
      title: 'Khái niệm Tensor, Tích vô hướng, Gradient và Vi phân tự động (Autograd)',
      tags: ['Đại số tuyến tính', 'Giải tích', 'Autograd', 'Tensor'],
      body: 'Tensor là mảng n chiều tổng quát hóa số vô hướng, vector và ma trận. Gradient ∇f(x) là vector đạo hàm riêng chỉ hướng tăng nhanh nhất của hàm số; Autograd dựng đồ thị tính toán và áp dụng quy tắc dây chuyền (Chain Rule) để tự động tính gradient cho hàng triệu tham số.',
      tex: '\\nabla_{\\mathbf{x}} f(\\mathbf{x}) = \\left[\\frac{\\partial f}{\\partial x_1}, \\dots, \\frac{\\partial f}{\\partial x_d}\\right]^\\top, \\qquad \\|\\mathbf{x}\\|_2 = \\sqrt{\\sum_{i=1}^{d} x_i^2}'
    },
    {
      id: 'k-math-p1', type: 'property', topic: 'math-dl', lessonId: 'bai-2f',
      title: 'Tính chất của Chế độ truyền ngược (Reverse-Mode Autodiff) và Phân kỳ KL',
      tags: ['Autograd', 'KL Divergence', 'Entropy'],
      body: 'Vi phân chế độ ngược tính đạo hàm của 1 hàm mất mát vô hướng theo d tham số chỉ trong 1 lượt duyệt ngược (chi phí O(1) lần lượt truyền xuôi thay vì O(d)). Trong xác suất, Entropy đo độ bất định còn KL Divergence D_KL(P‖Q) ≥ 0 đo sai khác giữa hai phân phối (không đối xứng).'
    },
    {
      id: 'k-math-e1', type: 'exercise', topic: 'math-dl', lessonId: 'bai-2e',
      title: 'Dạng bài: Tính Gradient hàm đa biến và áp dụng Quy tắc dây chuyền trên đồ thị tính toán',
      tags: ['Giải tích', 'Gradient', 'Chain Rule', 'Bài tập'],
      problem: 'Cho hàm hợp f(w) = ‖Xw − y‖₂² hoặc biểu thức z = (w·x + b)², vẽ đồ thị tính toán và tính ∂f/∂w bằng Chain Rule.',
      method: [
        'Bước 1 (Forward): Tách biểu thức thành các nút phép toán sơ cấp (nhân, cộng, bình phương) và tính giá trị trung gian tại từng nút.',
        'Bước 2 (Backward): Bắt đầu từ ∂f/∂f = 1, nhân dồn đạo hàm cục bộ ngược về biến đầu vào w.',
        'Bước 3 (Kiểm tra chiều): Đảm bảo kích thước ma trận gradient ∂f/∂W luôn trùng khớp với kích thước của ma trận W.'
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

    /* ---------- KNN ---------- */
    {
      id: 'k-knn-c1', type: 'concept', topic: 'knn', lessonId: 'cs-27-14',
      title: 'Khái niệm K-Nearest Neighbors (KNN) và Khoảng cách Minkowski',
      tags: ['KNN', 'Euclid', 'Manhattan', 'Lazy Learning'],
      body: 'KNN là thuật toán học có giám sát phi tham số (lazy learning): không huấn luyện hàm tách tường minh mà lưu toàn bộ dữ liệu và dự đoán mẫu mới bằng bầu chọn đa số (phân loại) hoặc trung bình (hồi quy) của K điểm gần nhất.',
      tex: 'd_p(\\mathbf{x}, \\mathbf{z}) = \\left(\\sum_{j=1}^{d} |x_j - z_j|^p\\right)^{1/p}'
    },
    {
      id: 'k-knn-p1', type: 'property', topic: 'knn', lessonId: 'cs-27-14',
      title: 'Tính chất chọn K, Chuẩn hóa đặc trưng và Lời nguyền số chiều',
      tags: ['KNN', 'Overfitting', 'Curse of Dimensionality'],
      body: 'K nhỏ (vd K=1) dễ Overfitting theo nhiễu; K quá lớn gây Underfitting. KNN cực kỳ nhạy cảm với thang đo nên bắt buộc chuẩn hóa Z-Score/Min-Max trước khi tính khoảng cách, và suy giảm hiệu năng khi số chiều d rất lớn (Curse of Dimensionality).'
    },
    {
      id: 'k-knn-e1', type: 'exercise', topic: 'knn', lessonId: 'cs-27-14',
      title: 'Dạng bài: Tính khoảng cách Euclid/Manhattan và phân loại điểm mới bằng KNN',
      tags: ['KNN', 'Bài tập', 'Tính'],
      problem: 'Cho tập điểm đã gán nhãn trong mặt phẳng 2D và một điểm truy vấn q. Dự đoán nhãn của q với K = 3 theo khoảng cách Euclid.',
      method: [
        'Bước 1: Tính khoảng cách d(q, xᵢ) = √((q₁ − xᵢ₁)² + (q₂ − xᵢ₂)²) từ q tới mọi điểm dữ liệu.',
        'Bước 2: Sắp xếp tăng dần theo khoảng cách và chọn đúng K điểm gần nhất.',
        'Bước 3: Đếm tần suất nhãn trong K điểm đó (hoặc trọng số 1/d) và chọn nhãn chiếm đa số.'
      ]
    },

    /* ---------- DECISION TREE & ENSEMBLE ---------- */
    {
      id: 'k-tree-c1', type: 'concept', topic: 'tree-ensemble', lessonId: 'cs-27-15',
      title: 'Khái niệm Cây quyết định (Decision Tree), Random Forest và Gradient Boosting (XGBoost)',
      tags: ['Decision Tree', 'Random Forest', 'XGBoost', 'Entropy', 'Gini'],
      body: 'Cây quyết định phân hoạch không gian đặc trưng bằng các điều kiện chia nhánh tối ưu độ giảm tạp chất (Information Gain / Gini). Random Forest kết hợp song song nhiều cây (Bagging) để giảm Variance; Gradient Boosting / XGBoost xây cây tuần tự khớp phần dư gradient để giảm Bias.',
      tex: 'G(S) = 1 - \\sum_{c=1}^{C} p_c^2, \\qquad H(S) = -\\sum_{c=1}^{C} p_c \\log_2 p_c'
    },
    {
      id: 'k-tree-p1', type: 'property', topic: 'tree-ensemble', lessonId: 'cs-27-16',
      title: 'Tính chất của Cây quyết định và So sánh Bagging vs Boosting trên dữ liệu bảng',
      tags: ['Decision Tree', 'Random Forest', 'XGBoost', 'Tabular'],
      body: 'Cây quyết định dễ diễn giải, không cần chuẩn hóa thang đo nhưng cây đơn lẻ dễ Overfitting. Bagging (Random Forest) huấn luyện song song giảm phương sai tốt và khó quá khớp; Boosting (XGBoost/LightGBM) đạt độ chính xác hàng đầu trên dữ liệu bảng (tabular) nhưng cần điều chỉnh learning rate và max_depth cẩn thận.'
    },
    {
      id: 'k-tree-e1', type: 'exercise', topic: 'tree-ensemble', lessonId: 'cs-27-15',
      title: 'Dạng bài: Tính Entropy, Chỉ số Gini và Information Gain để chọn thuộc tính chia nhánh',
      tags: ['Decision Tree', 'Gini', 'Entropy', 'Bài tập'],
      problem: 'Cho một nút gốc gồm n₁ mẫu dương và n₀ mẫu âm được chia thành 2 nút con S_L và S_R. Tính Gini Impurity và Information Gain của phép chia.',
      method: [
        'Bước 1: Tính tỷ lệ từng lớp p_c = n_c / |S| tại nút gốc và tính I(S) (Gini hoặc Entropy).',
        'Bước 2: Tính tương tự I(S_L) và I(S_R) cho từng nút con sau khi chia.',
        'Bước 3: Tính IG = I(S) − (|S_L|/|S|)·I(S_L) − (|S_R|/|S|)·I(S_R); chọn phép chia có IG lớn nhất.'
      ]
    },

    /* ---------- NEURAL NETWORK AND BACKPROPAGATION ---------- */
    {
      id: 'k-nn-c1', type: 'concept', topic: 'neural-network', lessonId: 'bai-5',
      title: 'Khái niệm Neural Network (MLP), Feedforward và Backpropagation',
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
      tags: ['CNN', 'Convolution', 'Pooling', 'Deep Learning', 'Xử lý ảnh'],
      body: 'CNN (Mạng nơ-ron tích chập) là kiến trúc Deep Learning chuyên xử lý dữ liệu dạng lưới như hình ảnh, gồm 3 khối chính: Convolutional Layer (trượt bộ lọc Kernel trích xuất đặc trưng không gian), Pooling Layer (giảm kích thước Feature Map) và Fully Connected + Softmax (phân loại).',
      tex: 'W_{\\text{out}} = \\left\\lfloor \\frac{W - K + 2P}{S} \\right\\rfloor + 1'
    },
    {
      id: 'k-cnn-p1', type: 'property', topic: 'cnn', lessonId: 'bai-8',
      title: 'Tính chất của CNN: Chia sẻ trọng số, Bất biến cục bộ và Cấu trúc VGG / ResNet',
      tags: ['CNN', 'VGG-16', 'ResNet', 'Pooling', 'Feature Map'],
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

    /* ---------- TRANSFER LEARNING & DATA AUGMENTATION ---------- */
    {
      id: 'k-tl-c1', type: 'concept', topic: 'transfer-learning', lessonId: 'bai-11',
      title: 'Khái niệm Transfer Learning (Học chuyển giao) và Data Augmentation',
      tags: ['Transfer Learning', 'Fine-Tuning', 'Data Augmentation', 'CNN'],
      body: 'Transfer Learning tái sử dụng trọng số của một mô hình lớn đã huấn luyện sẵn (như VGG, ResNet trên ImageNet) để giải bài toán mới có ít dữ liệu, bằng cách dùng làm Feature Extractor (đóng băng các tầng đầu) hoặc Fine-Tuning (huấn luyện lại tầng cuối với learning rate nhỏ). Data Augmentation tạo thêm mẫu ảnh qua xoay, lật, cắt, đổi sáng.'
    },
    {
      id: 'k-tl-p1', type: 'property', topic: 'transfer-learning', lessonId: 'bai-11',
      title: 'Tính chất khi chọn chiến lược Feature Extraction vs Fine-Tuning',
      tags: ['Transfer Learning', 'Fine-Tuning', 'Overfitting'],
      body: 'Các tầng tích chập đầu học đặc trưng phổ quát (cạnh, góc, kết cấu) nên tái sử dụng được cho hầu hết bài toán ảnh. Khi dữ liệu mới rất ít và tương đồng tập gốc → đóng băng backbone chỉ train classifier; khi dữ liệu nhiều hơn hoặc khác miền (ảnh y tế, vệ tinh) → mở băng các khối cuối và Fine-Tune với tốc độ học nhỏ.'
    },
    {
      id: 'k-tl-e1', type: 'exercise', topic: 'transfer-learning', lessonId: 'bai-11',
      title: 'Dạng bài: Thiết kế quy trình Transfer Learning cho bài toán phân loại ảnh ít dữ liệu',
      tags: ['Transfer Learning', 'Data Augmentation', 'Bài tập'],
      problem: 'Bạn chỉ có 500 ảnh cho 5 loại hoa và muốn đạt độ chính xác cao mà không bị Overfitting. Hãy thiết kế chiến lược huấn luyện.',
      method: [
        'Bước 1: Nạp mô hình tiền huấn luyện (ResNet/VGG) đã bỏ tầng phân loại cuối (include_top=False).',
        'Bước 2: Áp dụng Data Augmentation (lật ngang, xoay nhẹ, zoom, đổi độ sáng) chỉ trên tập Train (không áp dụng cho Val/Test).',
        'Bước 3: Đóng băng backbone, huấn luyện tầng Dense/Softmax mới vài epoch rồi mở băng 1–2 khối cuối Fine-Tune với learning rate nhỏ (vd 1e-4).'
      ]
    },

    /* ---------- OBJECT DETECTION ---------- */
    {
      id: 'k-od-c1', type: 'concept', topic: 'object-detection', lessonId: 'bai-13',
      title: 'Khái niệm Object Detection (Faster R-CNN, YOLO), Bounding Box, IoU và NMS',
      tags: ['Object Detection', 'YOLO', 'Faster R-CNN', 'IoU', 'NMS'],
      body: 'Object Detection vừa phân loại vừa định vị nhiều vật thể trong ảnh bằng khung bao (Bounding Box). Faster R-CNN là kiến trúc 2 giai đoạn (RPN đề xuất vùng + phân loại), còn YOLO là kiến trúc 1 giai đoạn dự đoán trực tiếp lưới ô tốc độ thời gian thực. IoU đo độ chồng lấp hai khung; NMS loại bỏ các khung trùng lặp.',
      tex: '\\text{IoU}(A, B) = \\frac{\\text{Area}(A \\cap B)}{\\text{Area}(A \\cup B)}'
    },
    {
      id: 'k-od-p1', type: 'property', topic: 'object-detection', lessonId: 'bai-13',
      title: 'Tính chất so sánh Two-Stage (Faster R-CNN) vs One-Stage (YOLO / SSD)',
      tags: ['Object Detection', 'YOLO', 'Faster R-CNN'],
      body: 'Faster R-CNN có độ chính xác cao trên vật thể nhỏ nhờ Region Proposal Network (RPN) và RoI Pooling nhưng tốc độ chậm hơn. YOLO/SSD chạy một lượt duy nhất qua mạng nên đạt tốc độ thời gian thực (real-time FPS cao), phù hợp camera giám sát và xe tự lái.'
    },
    {
      id: 'k-od-e1', type: 'exercise', topic: 'object-detection', lessonId: 'bai-13',
      title: 'Dạng bài: Tính chỉ số IoU và thực hiện thuật toán Non-Maximum Suppression (NMS)',
      tags: ['Object Detection', 'IoU', 'NMS', 'Bài tập'],
      problem: 'Cho tọa độ hai khung hình chữ nhật (x₁, y₁, x₂, y₂) và danh sách các khung dự đoán kèm điểm tự tin (confidence). Tính IoU và lọc khung bằng NMS với ngưỡng 0.5.',
      method: [
        'Bước 1: Tìm hình chữ nhật giao: x_l = max(x₁ᴬ, x₁ᴮ), y_t = max(y₁ᴬ, y₁ᴮ), x_r = min(x₂ᴬ, x₂ᴮ), y_b = min(y₂ᴬ, y₂ᴮ).',
        'Bước 2: Diện tích giao = max(0, x_r − x_l) · max(0, y_b − y_t); Diện tích hợp = Area(A) + Area(B) − Giao ⇒ IoU = Giao / Hợp.',
        'Bước 3 (NMS): Sắp xếp khung giảm dần theo confidence, giữ khung cao nhất rồi loại bỏ mọi khung cùng lớp có IoU > ngưỡng, lặp lại đến hết.'
      ]
    },

    /* ---------- IMAGE SEGMENTATION ---------- */
    {
      id: 'k-seg-c1', type: 'concept', topic: 'segmentation', lessonId: 'bai-15',
      title: 'Khái niệm Image Segmentation và Kiến trúc U-Net',
      tags: ['Image Segmentation', 'U-Net', 'Skip Connection', 'Computer Vision'],
      body: 'Image Segmentation (phân vùng ảnh) gán nhãn lớp cho từng điểm ảnh (pixel-level). Kiến trúc U-Net gồm nhánh Encoder (thu nhỏ không gian để nắm ngữ cảnh) đối xứng với nhánh Decoder (phóng đại lại bằng Transposed Conv/Upsampling) kết nối qua Skip Connections để giữ chi tiết biên sắc nét.'
    },
    {
      id: 'k-seg-p1', type: 'property', topic: 'segmentation', lessonId: 'bai-15',
      title: 'Tính chất của Skip Connections trong U-Net và Hàm mất mát Dice Loss',
      tags: ['U-Net', 'Segmentation', 'Skip Connection'],
      body: 'Skip Connections nối thẳng bản đồ đặc trưng độ phân giải cao từ Encoder sang Decoder giúp khôi phục chính xác ranh giới vật thể mảnh (như mạch máu, tế bào trong ảnh y tế). Dice Loss / IoU Loss xử lý tốt tình trạng mất cân bằng lớp nền–vật thể hơn Cross-Entropy thuần.'
    },
    {
      id: 'k-seg-e1', type: 'exercise', topic: 'segmentation', lessonId: 'bai-15',
      title: 'Dạng bài: Phân biệt Classification, Object Detection, Semantic & Instance Segmentation',
      tags: ['Segmentation', 'Computer Vision', 'Bài tập'],
      problem: 'Cho yêu cầu bài toán (đếm số tế bào tách biệt, tách nền chân dung, phát hiện biển số xe), xác định đúng nhóm bài toán thị giác máy tính và kiến trúc tương ứng.',
      method: [
        'Bước 1: Chỉ cần nhãn cho cả ảnh → Classification (CNN/ResNet).',
        'Bước 2: Cần khung bao chữ nhật từng vật thể → Object Detection (YOLO/Faster R-CNN).',
        'Bước 3: Cần mặt nạ từng pixel: gộp chung các vật thể cùng loại → Semantic Segmentation (U-Net/FCN); tách riêng từng cá thể cùng loại → Instance Segmentation (Mask R-CNN).'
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
      title: 'Tính chất các hàm Activation, Hiện tượng Vanishing Gradient và Bộ tối ưu Adam',
      tags: ['Activation', 'ReLU', 'Sigmoid', 'Vanishing Gradient', 'Adam'],
      body: 'Sigmoid có đạo hàm tối đa 0.25 nên qua L lớp sâu tích đạo hàm (0.25)^L tiến về 0 (Vanishing Gradient). ReLU(x) = max(0, x) có đạo hàm bằng 1 ở miền dương giúp train nhanh và tránh Vanishing Gradient (khuyến nghị mặc định); Leaky ReLU khắc phục Dying ReLU. Bộ tối ưu Adam kết hợp Momentum và tốc độ học thích nghi giúp hội tụ ổn định.'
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

    /* ---------- WORD EMBEDDING ---------- */
    {
      id: 'k-emb-c1', type: 'concept', topic: 'word-embedding', lessonId: 'bai-18',
      title: 'Khái niệm Word Embedding (Word2Vec: Skip-Gram & CBOW)',
      tags: ['Word Embedding', 'Word2Vec', 'NLP', 'Skip-Gram'],
      body: 'Word Embedding biểu diễn mỗi từ trong từ điển thành một vector số thực dày đặc chiều thấp sao cho các từ có ngữ nghĩa gần nhau nằm gần nhau trong không gian vector (vd: King − Man + Woman ≈ Queen). Word2Vec huấn luyện bằng Skip-Gram (từ trung tâm đoán ngữ cảnh) hoặc CBOW (ngữ cảnh đoán từ trung tâm).'
    },
    {
      id: 'k-emb-p1', type: 'property', topic: 'word-embedding', lessonId: 'bai-18',
      title: 'Tính chất vượt trội của Word Embedding so với One-Hot Encoding',
      tags: ['Word Embedding', 'One-Hot', 'NLP'],
      body: 'One-Hot tạo vector rất thưa (kích thước bằng cỡ từ điển hàng chục nghìn) và mọi cặp từ đều trực giao nên không thể hiện quan hệ ngữ nghĩa. Word Embedding nén xuống vài trăm chiều, lưu giữ quan hệ tương đồng bằng Cosine Similarity và có thể học không giám sát trên kho văn bản khổng lồ.'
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

    /* ---------- LLM ---------- */
    {
      id: 'k-llm-c1', type: 'concept', topic: 'llm', lessonId: 'bai-14-1',
      title: 'Khái niệm Mô hình Ngôn ngữ Lớn (LLM), Tokenization (BPE), KV-Cache và LoRA',
      tags: ['LLM', 'GPT', 'BERT', 'BPE', 'LoRA', 'Transformer'],
      body: 'LLM là các mạng Transformer quy mô hàng tỷ tham số được tiền huấn luyện dự đoán token kế tiếp (như GPT) hoặc token bị che (như BERT). BPE tách từ thành các mảnh con (subword); KV-Cache lưu lại Key/Value các bước trước để tăng tốc sinh văn bản; LoRA tinh chỉnh hiệu quả bằng cách học thêm ma trận hạng thấp ΔW = B·A.'
    },
    {
      id: 'k-llm-p1', type: 'property', topic: 'llm', lessonId: 'bai-14-2',
      title: 'Tính chất Định luật mở rộng (Scaling Laws) và Ưu điểm của LoRA / MoE',
      tags: ['LLM', 'Scaling Laws', 'LoRA', 'MoE'],
      body: 'Mất mát tiền huấn luyện giảm theo quy luật lũy thừa mượt khi tăng đồng thời tham số N, lượng dữ liệu D và chi phí tính toán C (định luật Chinchilla). LoRA giảm hơn 95% số tham số cần cập nhật khi fine-tune; Mixture of Experts (MoE) chỉ kích hoạt một phần nhỏ chuyên gia cho mỗi token giúp mở rộng dung lượng mà giữ tốc độ suy luận nhanh.'
    },
    {
      id: 'k-llm-e1', type: 'exercise', topic: 'llm', lessonId: 'bai-14-2',
      title: 'Dạng bài: Ước lượng số tham số khối Transformer và số tham số huấn luyện của LoRA',
      tags: ['LLM', 'Transformer', 'LoRA', 'Bài tập'],
      problem: 'Cho một tầng tuyến tính W kích thước d × d (vd 4096 × 4096) và hạng LoRA r = 8. Tính tỷ lệ giảm số tham số cần huấn luyện.',
      method: [
        'Bước 1: Số tham số gốc của ma trận W là d × d = 4096 × 4096 ≈ 16.78 triệu.',
        'Bước 2: LoRA phân rã ΔW = B·A với B ∈ ℝ^{d×r}, A ∈ ℝ^{r×d} ⇒ tổng tham số LoRA là 2·d·r = 2 × 4096 × 8 = 65,536.',
        'Bước 3: Tỷ lệ tham số phải huấn luyện chỉ bằng (2r / d) ≈ 0.39% so với tinh chỉnh toàn phần.'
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
      tags: ['GAN', 'DCGAN', 'cGAN', 'Generative Model', 'Deep Learning'],
      body: 'GAN là mô hình sinh gồm hai mạng huấn luyện đối kháng: Generator G sinh dữ liệu giả từ vector nhiễu z nhằm đánh lừa Discriminator D, còn D học phân biệt dữ liệu thật và giả. DCGAN dùng CNN + Transposed Convolution; cGAN thêm nhãn điều kiện y để kiểm soát lớp ảnh sinh ra.',
      tex: '\\min_G \\max_D V(D, G) = \\mathbb{E}[\\ln D(x)] + \\mathbb{E}[\\ln(1 - D(G(z)))]'
    },
    {
      id: 'k-gan-p1', type: 'property', topic: 'gan', lessonId: 'bai-21',
      title: 'Tính chất huấn luyện luân phiên, Mode Collapse và Mẹo ổn định DCGAN',
      tags: ['GAN', 'DCGAN', 'Transposed Convolution'],
      body: 'Khi train D phải đóng băng G và ngược lại; GAN dễ gặp Mode Collapse (G chỉ sinh vài mẫu lặp lại). Để DCGAN ổn định: dùng ReLU trong Generator (tầng cuối dùng tanh đưa về [-1, 1] trùng thang đo ảnh đầu vào), dùng LeakyReLU trong Discriminator và áp dụng Batch Normalization.'
    },
    {
      id: 'k-gan-e1', type: 'exercise', topic: 'gan', lessonId: 'bai-20',
      title: 'Dạng bài: Phân tích vai trò Loss của Generator và Discriminator trong vòng lặp GAN',
      tags: ['GAN', 'DCGAN', 'Bài tập'],
      problem: 'Trong một bước huấn luyện GAN, nếu Discriminator đạt độ chính xác 100% quá sớm thì điều gì xảy ra với Generator? Đề xuất cách khắc phục.',
      method: [
        'Bước 1: Khi D phân biệt hoàn hảo (D(G(z)) → 0), đạo hàm của log(1 − D(G(z))) bão hòa khiến Generator không nhận được tín hiệu gradient để cải thiện.',
        'Bước 2: Khắc phục bằng hàm mục tiêu không bão hòa: tối đa hóa log D(G(z)) thay vì tối thiểu hóa log(1 − D(G(z))).',
        'Bước 3: Cân bằng tốc độ học của D và G, thêm Label Smoothing hoặc BatchNorm/Spectral Norm.'
      ]
    },

    /* ---------- DIFFUSION MODELS ---------- */
    {
      id: 'k-diff-c1', type: 'concept', topic: 'diffusion', lessonId: 'bai-22b',
      title: 'Khái niệm Mô hình Khuếch tán (Diffusion Models · DDPM) và Khử nhiễu',
      tags: ['Diffusion', 'DDPM', 'Generative Model', 'Deep Learning'],
      body: 'Mô hình khuếch tán gồm hai quá trình: Quá trình thuận (Forward) cộng dần nhiễu Gauss vào ảnh sạch x₀ qua T bước cho tới khi thành nhiễu thuần; Quá trình ngược (Reverse) huấn luyện mạng nơ-ron (thường là U-Net) dự đoán và khử dần nhiễu ở từng bước thời gian t để tạo ra ảnh mới sắc nét.',
      tex: '\\mathbf{x}_t = \\sqrt{\\bar{\\alpha}_t}\\,\\mathbf{x}_0 + \\sqrt{1 - \\bar{\\alpha}_t}\\,\\boldsymbol{\\epsilon}, \\qquad \\mathcal{L}_{\\text{simple}} = \\mathbb{E}\\big[\\|\\boldsymbol{\\epsilon} - \\boldsymbol{\\epsilon}_\\theta(\\mathbf{x}_t, t)\\|_2^2\\big]'
    },
    {
      id: 'k-diff-p1', type: 'property', topic: 'diffusion', lessonId: 'bai-22b',
      title: 'Tính chất của Diffusion Models so với GAN',
      tags: ['Diffusion', 'GAN', 'Generative Model'],
      body: 'So với GAN, Diffusion Models huấn luyện cực kỳ ổn định bằng hàm mất mát MSE đơn giản, không bị Mode Collapse và cho chất lượng/độ đa dạng ảnh vượt trội; nhược điểm là quá trình sinh ảnh (sampling) cần lặp qua nhiều bước khử nhiễu nên chậm hơn GAN một lượt.'
    },
    {
      id: 'k-diff-e1', type: 'exercise', topic: 'diffusion', lessonId: 'bai-22b',
      title: 'Dạng bài: Mô phỏng 1 bước cộng nhiễu thuận và mục tiêu huấn luyện khử nhiễu DDPM',
      tags: ['Diffusion', 'DDPM', 'Bài tập'],
      problem: 'Cho ảnh sạch x₀, bước thời gian t với hệ số tích lũy ᾱ_t = 0.64 và nhiễu chuẩn ε. Viết biểu thức mẫu nhiễu x_t và hàm mất mát huấn luyện mạng ε_θ.',
      method: [
        'Bước 1: Tính hệ số giữ tín hiệu √ᾱ_t = 0.8 và hệ số nhiễu √(1 − ᾱ_t) = 0.6.',
        'Bước 2: Tạo mẫu nhiễu trực tiếp trong 1 bước: x_t = 0.8·x₀ + 0.6·ε (không cần lặp từng bước 1..t).',
        'Bước 3: Đưa (x_t, t) vào mạng U-Net để dự đoán ε̂ = ε_θ(x_t, t) và cập nhật trọng số theo MSE ‖ε − ε̂‖₂².'
      ]
    },

    /* ---------- REINFORCEMENT LEARNING ---------- */
    {
      id: 'k-rl-c1', type: 'concept', topic: 'reinforcement-learning', lessonId: 'bai-13-4',
      title: 'Khái niệm Học tăng cường (RL), Quá trình Quyết định Markov (MDP), Q-Learning và PPO',
      tags: ['Reinforcement Learning', 'MDP', 'Q-Learning', 'PPO', 'Deep RL'],
      body: 'Học tăng cường mô hình hóa bài toán tương tác bằng MDP (Trạng thái S, Hành động A, Phần thưởng R, Chuyển trạng thái P, Hệ số chiết khấu γ). Tác nhân học chính sách π(a|s) cực đại hóa tổng phần thưởng chiết khấu dài hạn thông qua hàm giá trị Q(s, a) (Q-Learning/DQN) hoặc tối ưu chính sách trực tiếp (Actor-Critic, PPO).',
      tex: 'Q(s, a) \\leftarrow Q(s, a) + \\alpha\\Big[r + \\gamma \\max_{a\'} Q(s\', a\') - Q(s, a)\\Big]'
    },
    {
      id: 'k-rl-p1', type: 'property', topic: 'reinforcement-learning', lessonId: 'bai-12-2',
      title: 'Tính chất Cân bằng Khám phá – Khai thác (Exploration vs Exploitation) và Ổn định PPO',
      tags: ['Reinforcement Learning', 'Exploration', 'PPO', 'DQN'],
      body: 'Tác nhân phải cân bằng giữa Exploration (thử hành động mới để tìm phần thưởng cao hơn, vd ε-greedy) và Exploitation (chọn hành động tốt nhất đã biết). Trong Deep RL, PPO cắt ngưỡng tỷ số xác suất (Clipped Objective) để bước cập nhật chính sách không quá lớn gây sụp đổ hiệu năng.'
    },
    {
      id: 'k-rl-e1', type: 'exercise', topic: 'reinforcement-learning', lessonId: 'bai-13-4',
      title: 'Dạng bài: Cập nhật bảng Q-Table bằng phương trình Bellman Q-Learning',
      tags: ['Reinforcement Learning', 'Q-Learning', 'Bài tập'],
      problem: 'Cho Q(s, a) = 2.0, phần thưởng r = 5.0, hệ số chiết khấu γ = 0.9, tốc độ học α = 0.5 và max Q(s\', a\') = 4.0. Tính giá trị Q(s, a) mới.',
      method: [
        'Bước 1: Tính mục tiêu TD (TD Target) = r + γ · max Q(s\', a\') = 5.0 + 0.9 × 4.0 = 8.6.',
        'Bước 2: Tính sai số TD (TD Error) = TD Target − Q(s, a) = 8.6 − 2.0 = 6.6.',
        'Bước 3: Cập nhật Q_new(s, a) = Q(s, a) + α · TD Error = 2.0 + 0.5 × 6.6 = 5.3.'
      ]
    },

    /* ---------- RECOMMENDER SYSTEMS & ANOMALY DETECTION ---------- */
    {
      id: 'k-rec-c1', type: 'concept', topic: 'recsys-anomaly', lessonId: 'bai-23',
      title: 'Khái niệm Hệ thống gợi ý (Collaborative Filtering) và Phát hiện bất thường (Anomaly Detection)',
      tags: ['Recommendation', 'Collaborative Filtering', 'Anomaly Detection'],
      body: 'Hệ thống gợi ý dự đoán mức độ yêu thích của người dùng bằng Lọc theo nội dung (Content-Based) hoặc Lọc cộng tác / Phân rã ma trận (Collaborative Filtering). Phát hiện bất thường ước lượng phân phối xác suất p(x) (thường là Gauss) của dữ liệu bình thường và gắn cờ khi p(x) < ε.'
    },
    {
      id: 'k-rec-p1', type: 'property', topic: 'recsys-anomaly', lessonId: 'bai-23',
      title: 'Tính chất khi chọn Anomaly Detection vs Supervised Classification và Vấn đề Cold-Start',
      tags: ['Anomaly Detection', 'Recommendation', 'Cold-Start'],
      body: 'Dùng Anomaly Detection khi số mẫu bất thường cực ít và kiểu bất thường mới liên tục xuất hiện (gian lận, lỗi cảm biến); dùng Classification khi có đủ mẫu cho cả hai lớp. Hệ thống gợi ý lọc cộng tác gặp vấn đề Cold-Start với người dùng/sản phẩm mới chưa có lịch sử tương tác.'
    },
    {
      id: 'k-rec-e1', type: 'exercise', topic: 'recsys-anomaly', lessonId: 'bai-23',
      title: 'Dạng bài: Đánh giá ngưỡng bất thường p(x) < ε và Dự đoán điểm đánh giá bằng Phân rã ma trận',
      tags: ['Recommendation', 'Anomaly Detection', 'Bài tập'],
      problem: 'Cho vector người dùng u = (1.2, 0.5) và vector phim v = (0.8, 1.0), bias b = 2.5. Dự đoán điểm rating và nêu cách tối ưu u, v trên các ô đã biết.',
      method: [
        'Bước 1: Tính dự đoán r̂ = b + u · v = 2.5 + (1.2 × 0.8 + 0.5 × 1.0) = 3.96.',
        'Bước 2: Tính sai số bình phương có điều chuẩn L2 chỉ trên tập các cặp (user, item) đã có đánh giá thực.',
        'Bước 3: Cập nhật u, v bằng Gradient Descent hoặc Alternating Least Squares (ALS).'
      ]
    }
  ];

  const BROAD_ABBREVS = new Set(['dl', 'ml', 'ai', 'cv', 'nlp', 'rl', 'llm']);

  const SPECIFIC_TERMS = new Set([
    'linear regression', 'logistic regression', 'backpropagation', 'gradient descent',
    'k-means', 'kmeans', 'decision tree', 'random forest', 'xgboost', 'u-net', 'unet',
    'yolo', 'faster r-cnn', 'word2vec', 'transformer', 'attention', 'self-attention',
    'dropout', 'batch normalization', 'layer normalization', 'sigmoid', 'relu', 'softmax',
    'q-learning', 'ddpm', 'bert', 'gpt', 'resnet', 'vgg', 'lenet', 'alexnet', 'dcgan', 'cgan',
    'seq2seq', 'collaborative filtering', 'matrix factorization', 'normal equation',
    'binary cross entropy', 'hinge loss', 'kernel trick', 'positional encoding', 'kv cache',
    'skip-gram', 'cbow', 'glove', 'anchor box', 'roi pooling', 'transposed convolution'
  ]);

  /* Bộ máy tra cứu đa nguyên tắc + mở rộng ngữ nghĩa theo Phân loại kiến thức */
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

    function matchSemanticDomain(q, tokens, expansions) {
      let best = null;
      let bestScore = 0;
      const expandedNorms = expansions.map(norm);

      for (const dom of SEMANTIC_DOMAINS) {
        let sc = 0;
        for (const trig of dom.triggers) {
          if (q === trig) sc += 40 + trig.length;
          else if (q.includes(trig)) sc += 22 + trig.length;
          else if (trig.length >= 5 && q.length >= 4 && trig.includes(q)) sc += 14;
          else if (expandedNorms.some(ex => ex === trig)) sc += 10;
        }
        if (sc > bestScore) {
          bestScore = sc;
          best = dom;
        }
      }
      return bestScore >= 14 ? best : null;
    }

    function expandQuery(rawQ) {
      const q = norm(rawQ);
      if (!q) return { q: '', tokens: [], meaningfulTokens: [], bigrams: [], terms: [], fullNames: [], expansions: [], matchedDomain: null };
      const tokens = q.split(' ').filter(Boolean);
      const meaningfulTokens = tokens.filter(tk => tk.length >= 2 && !STOPWORDS.has(tk));
      const bigrams = [];
      for (let i = 0; i < tokens.length - 1; i++) {
        bigrams.push(`${tokens[i]} ${tokens[i + 1]}`);
      }

      const terms = new Set([q, ...meaningfulTokens, ...bigrams]);
      const fullNames = [];
      const expansions = [];
      const checkKeys = new Set([q, ...tokens, ...bigrams]);

      checkKeys.forEach(k => {
        if (ABBREV_FULL[k]) {
          ABBREV_FULL[k].forEach(fn => {
            const nf = norm(fn);
            if (!fullNames.includes(nf)) fullNames.push(nf);
            if (!terms.has(nf)) { terms.add(nf); expansions.push(fn); }
          });
        }
      });

      // Mở rộng từ đồng nghĩa 2 tầng (an toàn, có giới hạn) để cụm từ phổ thông kéo ra được thuật ngữ lõi
      const addSynonymsFor = keyStr => {
        for (const [key, list] of Object.entries(SYNONYMS)) {
          if (keyStr === key || (keyStr.length >= 4 && key.length >= 4 && (keyStr.includes(key) || key.includes(keyStr)))) {
            list.forEach(syn => {
              const ns = norm(syn);
              if (!terms.has(ns)) { terms.add(ns); expansions.push(syn); }
            });
          }
        }
      };
      addSynonymsFor(q);
      bigrams.forEach(bg => { if (SYNONYMS[bg]) addSynonymsFor(bg); });
      const firstPassExp = expansions.slice(0, 4);
      firstPassExp.forEach(ex => {
        const nex = norm(ex);
        if (SYNONYMS[nex]) {
          SYNONYMS[nex].slice(0, 4).forEach(syn => {
            const ns = norm(syn);
            if (!terms.has(ns)) { terms.add(ns); expansions.push(syn); }
          });
        }
      });

      const matchedDomain = matchSemanticDomain(q, tokens, expansions);

      return {
        q,
        tokens,
        meaningfulTokens: (meaningfulTokens.length || matchedDomain || expansions.length) ? meaningfulTokens : tokens,
        bigrams,
        terms: [...terms],
        fullNames,
        expansions: expansions.slice(0, 12),
        matchedDomain
      };
    }

    function detectIntent(q) {
      if (/\b(khai niem|la gi|dinh nghia|concept)\b/.test(q)) return 'concept';
      if (/\b(tinh chat|uu diem|nhuoc diem|so sanh|dac diem|property)\b/.test(q)) return 'property';
      if (/\b(bai tap|phuong phap|cach giai|tinh tay|vi du|exercise)\b/.test(q)) return 'exercise';
      return '';
    }

    function fuzzyWordMatch(token, haystack) {
      if (token.length < 4 || STOPWORDS.has(token)) return false;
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

    function hasWord(text, word) {
      if (!word) return false;
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(text);
    }

    function scoreText(haystack, titleNorm, qInfo) {
      let sc = 0;
      if (titleNorm.includes(qInfo.q)) sc += 26;
      if (haystack.includes(qInfo.q)) sc += 13;

      for (const bg of (qInfo.bigrams || [])) {
        if (bg.length < 4) continue;
        const parts = bg.split(' ');
        if (parts.every(p => STOPWORDS.has(p))) {
          // Vẫn cộng điểm nếu bigram là cụm từ chuyên môn có nghĩa (như "hoc sau", "xu ly", "hoc may")
          if (!SYNONYMS[bg] && !ABBREV_FULL[bg]) continue;
        }
        if (titleNorm.includes(bg)) sc += 14;
        else if (haystack.includes(bg)) sc += 7;
      }

      for (const fn of (qInfo.fullNames || [])) {
        if (titleNorm.includes(fn)) sc += 22;
        else if (haystack.includes(fn)) sc += 11;
      }

      for (const tk of (qInfo.meaningfulTokens || [])) {
        if (tk.length < 2) continue;
        if (hasWord(titleNorm, tk)) sc += 7;
        else if (hasWord(haystack, tk)) sc += 3;
        else if (fuzzyWordMatch(tk, titleNorm)) sc += 5;
        else if (fuzzyWordMatch(tk, haystack)) sc += 2;
      }

      for (const ex of qInfo.expansions) {
        const nex = norm(ex);
        if (hasWord(titleNorm, nex) || (nex.includes(' ') && titleNorm.includes(nex))) sc += 6;
        else if (hasWord(haystack, nex) || (nex.includes(' ') && haystack.includes(nex))) sc += 2;
      }
      return sc;
    }

    function search(rawQuery) {
      const qInfo = expandQuery(rawQuery);
      if (!qInfo.q) {
        return {
          query: rawQuery, intent: '', isBroadQuery: false, fullNames: [], expansions: [],
          matchedDomain: null, suggestedTopics: [], suggestedQueries: [],
          lessons: [], concepts: [], properties: [], exercises: [],
          matchedTopics: [], prereqs: [], related: []
        };
      }

      const intent = detectIntent(qInfo.q);
      const matchedDomain = qInfo.matchedDomain;

      // 1. Xác định các chủ đề (TOPICS) khớp trực tiếp + chủ đề từ miền ngữ nghĩa
      const matchedTopics = [];
      const matchedTopicScore = new Map();
      for (const [tid, t] of Object.entries(TOPICS)) {
        const hay = norm(`${t.title} ${t.role || ''} ${t.keywords.join(' ')}`);
        let sc = scoreText(hay, norm(t.title), qInfo);
        if (matchedDomain && matchedDomain.coreTopics.includes(tid)) sc += 18;
        if (sc >= 5) {
          matchedTopics.push({ id: tid, ...t, score: sc });
          matchedTopicScore.set(tid, sc);
        }
      }
      matchedTopics.sort((a, b) => b.score - a.score);

      // Xây dựng tập chủ đề đề xuất liên quan (từ Semantic Domain + đồ thị tri thức 1-hop)
      const suggestedTopicMap = new Map(); // tid -> { id, title, lessonId, role, priority, reason }
      const addSuggestedTopic = (tid, role, priority, reason) => {
        if (!TOPICS[tid]) return;
        const existing = suggestedTopicMap.get(tid);
        if (!existing || priority > existing.priority) {
          suggestedTopicMap.set(tid, {
            id: tid,
            title: TOPICS[tid].title,
            lessonId: TOPICS[tid].lessonId,
            role: role || TOPICS[tid].role || '',
            priority,
            reason
          });
        }
      };

      if (matchedDomain) {
        matchedDomain.coreTopics.forEach((tid, idx) => {
          addSuggestedTopic(tid, TOPICS[tid]?.role, 100 - idx, 'Kiến thức cốt lõi');
        });
        matchedDomain.branchTopics.forEach((b, idx) => {
          addSuggestedTopic(b.id, b.role, 80 - idx, b.role || 'Nhánh kiến thức liên quan');
        });
      }

      const topMatchedForGraph = matchedTopics.slice(0, 3);
      topMatchedForGraph.forEach((t, idx) => {
        addSuggestedTopic(t.id, t.role, 95 - idx, 'Chủ đề khớp trực tiếp');
        (t.related || []).forEach((rid, rIdx) => {
          addSuggestedTopic(rid, TOPICS[rid]?.role, 65 - rIdx, `Liên quan đến ${t.title}`);
        });
        (t.prereqs || []).forEach((pid, pIdx) => {
          addSuggestedTopic(pid, TOPICS[pid]?.role, 55 - pIdx, `Nền tảng cho ${t.title}`);
        });
      });

      const boostLessonIds = new Set();
      suggestedTopicMap.forEach(st => { if (st.lessonId) boostLessonIds.add(st.lessonId); });

      // 2. Tra cứu theo nội dung bài học (ưu tiên khớp Tiêu đề & tên đầy đủ viết tắt trước, có boost từ chủ đề ngữ nghĩa)
      const matchedLessons = [];
      const seenHref = new Set();
      for (const e of lessonEntries) {
        const tNorm = norm(`${e.title} ${e.titleEn || ''}`);
        let sc = scoreText(e.haystack, tNorm, qInfo);
        const isSemanticBoost = e.kind === 'lesson' && boostLessonIds.has(e.lessonId);
        if (isSemanticBoost) sc += 10;
        if (sc >= 5 && !seenHref.has(e.href)) {
          seenHref.add(e.href);
          const isTitleMatch = tNorm.includes(qInfo.q) ||
            (qInfo.fullNames || []).some(fn => tNorm.includes(fn)) ||
            (qInfo.meaningfulTokens.length > 0 && qInfo.meaningfulTokens.every(tk => tk.length < 2 || tNorm.includes(tk))) ||
            qInfo.meaningfulTokens.some(tk => tk.length >= 3 && (tNorm.includes(tk) || fuzzyWordMatch(tk, tNorm))) ||
            (isSemanticBoost && matchedDomain !== null);
          matchedLessons.push({ ...e, score: sc, matchTier: isTitleMatch ? 'title' : 'content' });
        }
      }
      matchedLessons.sort((a, b) => {
        if (a.matchTier !== b.matchTier) return a.matchTier === 'title' ? -1 : 1;
        return b.score - a.score;
      });

      // 3. Tra cứu theo Phân loại kiến thức (Khái niệm · Tính chất · Bài tập + Phương pháp giải)
      //    Kết hợp khớp trực tiếp (direct) + mở rộng ngữ nghĩa & đồ thị tri thức (suggested)
      const directByType = { concept: [], property: [], exercise: [] };
      const suggestedByType = { concept: [], property: [], exercise: [] };
      const seenKIds = new Set();
      const domainCoreSet = new Set(matchedDomain ? matchedDomain.coreTopics : []);
      const domainBranchMap = new Map(matchedDomain ? matchedDomain.branchTopics.map(b => [b.id, b.role]) : []);

      // Vòng 1: Khớp trực tiếp theo văn bản / từ khóa (hoặc thuộc chủ đề cốt lõi của miền ngữ nghĩa)
      for (const k of KNOWLEDGE_ITEMS) {
        const hay = norm(`${k.title} ${(k.tags || []).join(' ')} ${k.body || ''} ${k.problem || ''} ${(k.method || []).join(' ')}`);
        const titleN = norm(k.title);
        const rawDirectHit = titleN.includes(qInfo.q) || hay.includes(qInfo.q) ||
          (qInfo.fullNames || []).some(fn => titleN.includes(fn) || hay.includes(fn));
        const sc = scoreText(hay, titleN, qInfo);
        const isCoreTopic = domainCoreSet.has(k.topic);
        const isBranchOnly = domainBranchMap.has(k.topic) && !isCoreTopic && !rawDirectHit;

        if (!isBranchOnly && (isCoreTopic || sc >= (matchedDomain ? 14 : 6))) {
          seenKIds.add(k.id);
          const tInfo = TOPICS[k.topic];
          directByType[k.type].push({
            ...k,
            score: sc + (isCoreTopic ? 20 : 0),
            matchType: 'direct',
            topicTitle: tInfo ? tInfo.title : '',
            suggestReason: ''
          });
        }
      }

      // Vòng 2: Kéo thêm kiến thức liên quan từ Semantic Domain + Đồ thị tri thức (TOPICS)
      // Giúp người dùng tìm "Hệ thống học sâu" vẫn thấy đủ Khái niệm, Tính chất, Bài tập của CNN, RNN, Transformer, Optimization, GAN, Diffusion...
      const orderedSuggestedTopics = [...suggestedTopicMap.values()].sort((a, b) => b.priority - a.priority);
      for (const st of orderedSuggestedTopics) {
        for (const k of KNOWLEDGE_ITEMS) {
          if (k.topic !== st.id || seenKIds.has(k.id)) continue;
          seenKIds.add(k.id);
          suggestedByType[k.type].push({
            ...k,
            score: st.priority,
            matchType: 'suggested',
            topicTitle: st.title,
            suggestReason: st.role || st.reason
          });
        }
      }

      const mergeAndCap = (type, maxTotal = 12) => {
        const direct = directByType[type].sort((a, b) => b.score - a.score);
        const suggested = suggestedByType[type].sort((a, b) => b.score - a.score);
        return [...direct, ...suggested].slice(0, maxTotal);
      };

      const concepts = mergeAndCap('concept', 12);
      const properties = mergeAndCap('property', 12);
      const exercises = mergeAndCap('exercise', 12);

      // 4. Tra cứu theo kiến thức liên quan (Tiên quyết + Liên quan + Mở rộng)
      const prereqMap = new Map();
      const relMap = new Map();
      const matchedIds = new Set(matchedTopics.slice(0, 2).map(t => t.id));
      matchedTopics.slice(0, 2).forEach(t => {
        (t.prereqs || []).forEach(pid => { if (!matchedIds.has(pid) && TOPICS[pid]) prereqMap.set(pid, TOPICS[pid]); });
        (t.related || []).forEach(rid => { if (!matchedIds.has(rid) && TOPICS[rid]) relMap.set(rid, TOPICS[rid]); });
      });
      if (matchedDomain) {
        matchedDomain.branchTopics.forEach(b => {
          if (!matchedIds.has(b.id) && TOPICS[b.id] && !relMap.has(b.id)) {
            relMap.set(b.id, TOPICS[b.id]);
          }
        });
      }

      // Danh sách chủ đề đề xuất khám phá sâu hơn (dùng cho thẻ Discovery Banner)
      const suggestedTopics = orderedSuggestedTopics.slice(0, 8);
      const suggestedQueries = matchedDomain
        ? matchedDomain.suggestedQueries
        : orderedSuggestedTopics.slice(0, 6).map(t => {
            const m = t.title.match(/\(([^)]+)\)/);
            return m ? m[1] : t.title.split(' và ')[0];
          });

      const isSpecificQuery =
        /^\d+(\.\d+)*$/.test(qInfo.q) ||
        (Boolean(ABBREV_FULL[qInfo.q]) && !BROAD_ABBREVS.has(qInfo.q)) ||
        SPECIFIC_TERMS.has(qInfo.q);
      const isBroadQuery = Boolean(
        matchedDomain && !isSpecificQuery && (concepts.length + properties.length + exercises.length) > 0
      );

      return {
        query: rawQuery,
        intent,
        isBroadQuery,
        fullNames: qInfo.fullNames || [],
        expansions: qInfo.expansions,
        matchedDomain: matchedDomain ? {
          id: matchedDomain.id,
          title: matchedDomain.title,
          titleEn: matchedDomain.titleEn,
          summary: matchedDomain.summary
        } : null,
        suggestedTopics,
        suggestedQueries,
        lessons: matchedLessons.slice(0, 48),
        concepts,
        properties,
        exercises,
        matchedTopics: matchedTopics.slice(0, 3),
        prereqs: [...prereqMap.entries()].map(([id, t]) => ({ id, ...t })),
        related: [...relMap.entries()].map(([id, t]) => ({ id, ...t }))
      };
    }

    function suggest(rawQuery, limit = 8) {
      const res = search(rawQuery);
      const out = [];
      if (res.matchedDomain) {
        out.push({
          badge: 'Khám phá',
          cls: 'b-domain',
          title: `${res.matchedDomain.title} — Đề xuất Khái niệm · Tính chất · Bài tập`,
          sub: `${res.concepts.length} khái niệm · ${res.properties.length} tính chất · ${res.exercises.length} bài tập`,
          href: `#/search?q=${encodeURIComponent(rawQuery)}`
        });
      }
      res.concepts.slice(0, 2).forEach(c => out.push({
        badge: 'Khái niệm',
        cls: 'b-concept',
        title: c.title,
        sub: c.matchType === 'suggested' && c.topicTitle ? `Đề xuất liên quan · ${c.topicTitle}` : 'Phân loại kiến thức',
        href: `#/search?q=${encodeURIComponent(rawQuery)}&tab=concept`
      }));
      res.properties.slice(0, 1).forEach(p => out.push({
        badge: 'Tính chất',
        cls: 'b-prop',
        title: p.title,
        sub: p.matchType === 'suggested' && p.topicTitle ? `Đề xuất liên quan · ${p.topicTitle}` : 'Phân loại kiến thức',
        href: `#/search?q=${encodeURIComponent(rawQuery)}&tab=property`
      }));
      res.exercises.slice(0, 1).forEach(e => out.push({
        badge: 'Bài tập',
        cls: 'b-ex',
        title: e.title,
        sub: e.matchType === 'suggested' && e.topicTitle ? `Đề xuất liên quan · ${e.topicTitle}` : 'Phương pháp giải',
        href: `#/search?q=${encodeURIComponent(rawQuery)}&tab=exercise`
      }));
      res.lessons.slice(0, 5).forEach(l => out.push({ badge: l.label, cls: 'b-lesson', title: l.title, sub: l.sub, href: l.href }));
      return out.slice(0, limit);
    }

    return { search, suggest, TOPICS, KNOWLEDGE_ITEMS, SEMANTIC_DOMAINS };
  }

  window.MLKnowledge = { buildSearchEngine, TOPICS, KNOWLEDGE_ITEMS, SEMANTIC_DOMAINS };
})();
