/* =========================================================================
 * CẤU TRÚC NHÓM CHƯƠNG và ĐỀ CƯƠNG MÔN HỌC CS114 – MACHINE LEARNING
 * ========================================================================= */
window.ML = window.ML || { parts: [], lessons: [], syllabus: null, docs: [] };

ML.docs = [
  {
    id: 'book-dl-v2',
    badge: 'Giáo trình chính',
    title: 'Sách Deep Learning cơ bản – v2',
    author: 'Nguyễn Thanh Tuấn · 301 trang',
    file: 'HocLieu/ML/Sách Deep Learning cơ bản - v2.pdf',
    pages: 301,
    quickJumps: [
      { label: 'Mục lục', page: 9 },
      { label: 'Phần 1 · Cài đặt', page: 19 },
      { label: 'Phần 2 · Python', page: 33 },
      { label: 'Phần 3 · Linear', page: 47 },
      { label: 'Phần 4 · Logistic', page: 65 },
      { label: 'Phần 5 · Neural Net', page: 83 },
      { label: 'Phần 6 · Backprop', page: 97 },
      { label: 'Phần 8 · CNN', page: 123 },
      { label: 'Phần 9 · Keras MNIST', page: 139 },
      { label: 'Phần 12 · DL Tips', page: 177 },
      { label: 'Phần 16 · RNN', page: 227 },
      { label: 'Phần 20 · GAN', page: 265 }
    ]
  },
  {
    id: 'syllabus-cs114',
    badge: 'Đề cương môn học',
    title: 'Đề cương CS114 – Machine Learning (Máy Học)',
    author: 'ĐH Công nghệ Thông tin – ĐHQG TP.HCM · 9 trang',
    file: 'HocLieu/ML/DeCuongMonHoc.pdf',
    pages: 9,
    quickJumps: [
      { label: 'Mục tiêu và Đầu ra', page: 2 },
      { label: 'Đánh giá và Tài liệu', page: 3 },
      { label: 'Tiết T1 – T6', page: 4 },
      { label: 'Tiết T7 – T18 và TH-B1', page: 5 },
      { label: 'Tiết T19 – T30', page: 6 },
      { label: 'Tiết T31 – T43 và TH-B2, B3', page: 7 },
      { label: 'Tiết T45 và MOOC', page: 8 }
    ]
  },
  {
    id: 'd2l-basics',
    badge: 'D2L · PyTorch',
    title: 'Dive into Deep Learning – Basics (PyTorch)',
    author: 'Aston Zhang, Zachary C. Lipton, Mu Li, Alexander J. Smola · 612 trang',
    file: 'HocLieu/ML/Dive-into-Deep-Learning-basics-pytorch.pdf',
    pages: 612,
    quickJumps: [{ label: 'Ch. 1–8', page: 11 }]
  },
  {
    id: 'd2l-advanced',
    badge: 'D2L · PyTorch',
    title: 'Dive into Deep Learning – Advanced (PyTorch)',
    author: 'D2L Authors · Optimization, Transformers, SSM, RL, GAN, Diffusion · 1,146 trang',
    file: 'HocLieu/ML/Dive-into-Deep-Learning-advanced-pytorch.pdf',
    pages: 1146,
    quickJumps: [{ label: 'Ch. 9–17', page: 15 }]
  },
  {
    id: 'd2l-llm',
    badge: 'D2L · PyTorch',
    title: 'Dive into Deep Learning – Language Models (PyTorch)',
    author: 'D2L Authors · Word2Vec, GloVe, BERT, Sentiment, NLI · 108 trang',
    file: 'HocLieu/ML/Dive-into-Deep-Learning-language-models-pytorch.pdf',
    pages: 108,
    quickJumps: [{ label: 'Ch. 18–19', page: 7 }]
  },
  {
    id: 'd2l-math',
    badge: 'D2L · PyTorch',
    title: 'Dive into Deep Learning – Mathematics for Deep Learning (PyTorch)',
    author: 'D2L Authors · Linear Algebra, Calculus, Optimization, Probability, Info Theory, ODE/SDE · 1,048 trang',
    file: 'HocLieu/ML/Dive-into-Deep-Learning-mathematics-for-deep-learning-pytorch.pdf',
    pages: 1048,
    quickJumps: [{ label: 'Ch. 21–26', page: 11 }]
  },
  {
    id: 'pptx-lenet',
    badge: 'Slide mẫu PPTX',
    title: 'D2L Slide Mẫu: LeNet (lenet.pptx)',
    author: '19 slides · Widescreen 16:9 · PyTorch',
    file: 'HocLieu/ML/lenet.pptx',
    pages: 19,
    quickJumps: []
  },
  {
    id: 'pptx-lm',
    badge: 'Slide mẫu PPTX',
    title: 'D2L Slide Mẫu: Language Models (language-model.pptx)',
    author: '22 slides · Widescreen 16:9 · PyTorch',
    file: 'HocLieu/ML/language-model.pptx',
    pages: 22,
    quickJumps: []
  }
];

ML.groups = [
  { id: 'grp-preface',  title: 'Mở đầu',              titleEn: 'Preface',                       defaultOpen: false },
  { id: 'grp-basics',   title: 'Cơ bản',              titleEn: 'Basics',                        defaultOpen: false },
  { id: 'grp-advanced', title: 'Chủ đề nâng cao',     titleEn: 'Advanced',                      defaultOpen: false },
  { id: 'grp-llm',      title: 'Language Models',     titleEn: 'Language Models',               defaultOpen: false, enOnly: true },
  { id: 'grp-img',      title: 'Image Models',        titleEn: 'Image Models',                  defaultOpen: false, enOnly: true },
  { id: 'grp-math',     title: 'Toán cho học sâu',    titleEn: 'Mathematics for Deep Learning', defaultOpen: false },
  { id: 'grp-tools',    title: 'Công cụ cho học sâu', titleEn: 'Tools for Deep Learning',       defaultOpen: false },
  { id: 'grp-attic',    title: 'Attic',               titleEn: 'Attic',                         defaultOpen: false, enOnly: true },
  { id: 'grp-refs',     title: 'Tài liệu tham khảo',  titleEn: 'References',                    defaultOpen: false }
];

ML.parts = [
  { id: 'part-0',  group: 'grp-preface',  num: '0',  code: 'Mở đầu', codeEn: 'Preface', title: 'Nhập môn và Môi trường lập trình',                       titleEn: 'Introduction and Environment Setup' },
  { id: 'part-1',  group: 'grp-basics',   num: '1',  code: '1',      codeEn: '1',       title: 'Kiến thức cơ sở',                                       titleEn: 'Preliminaries' },
  { id: 'part-2',  group: 'grp-basics',   num: '2',  code: '2',      codeEn: '2',       title: 'Hồi quy tuyến tính',                                    titleEn: 'Linear Regression' },
  { id: 'part-3',  group: 'grp-basics',   num: '3',  code: '3',      codeEn: '3',       title: 'Phân loại tuyến tính',                                  titleEn: 'Linear Classification' },
  { id: 'part-4',  group: 'grp-basics',   num: '4',  code: '4',      codeEn: '4',       title: 'Perceptron đa tầng',                                    titleEn: 'Multilayer Perceptrons' },
  { id: 'part-5',  group: 'grp-basics',   num: '5',  code: '5',      codeEn: '5',       title: 'Tính toán học sâu',                                     titleEn: 'Deep Learning Computation' },
  { id: 'part-6',  group: 'grp-basics',   num: '6',  code: '6',      codeEn: '6',       title: 'Mạng nơ-ron tích chập (CNN)',                           titleEn: 'Convolutional Neural Networks' },
  { id: 'part-7',  group: 'grp-basics',   num: '7',  code: '7',      codeEn: '7',       title: 'Mạng tích chập hiện đại',                               titleEn: 'Modern Convolutional Neural Networks' },
  { id: 'part-8',  group: 'grp-basics',   num: '8',  code: '8',      codeEn: '8',       title: 'Mô hình chuỗi (Sequence Models)',                       titleEn: 'Sequence Models' },
  { id: 'part-9',  group: 'grp-advanced', num: '9',  code: '9',      codeEn: '9',       title: 'Thuật toán tối ưu hóa',                                 titleEn: 'Optimization Algorithms' },
  { id: 'part-10', group: 'grp-advanced', num: '10', code: '10',     codeEn: '10',      title: 'Cơ chế chú ý (Attention)',                              titleEn: 'Attention' },
  { id: 'part-11', group: 'grp-advanced', num: '11', code: '11',     codeEn: '11',      title: 'Transformers',                                          titleEn: 'Transformers' },
  { id: 'part-12', group: 'grp-advanced', num: '12', code: '12',     codeEn: '12',      title: 'Mô hình không gian trạng thái (SSM)',                   titleEn: 'State Space Models' },
  { id: 'part-13', group: 'grp-advanced', num: '13', code: '13',     codeEn: '13',      title: 'Hiệu năng tính toán',                                   titleEn: 'Computational Performance' },
  { id: 'part-14', group: 'grp-advanced', num: '14', code: '14',     codeEn: '14',      title: 'Học tăng cường (RL)',                                   titleEn: 'Reinforcement Learning' },
  { id: 'part-15', group: 'grp-advanced', num: '15', code: '15',     codeEn: '15',      title: 'Học tăng cường sâu (Deep RL)',                          titleEn: 'Deep Reinforcement Learning' },
  { id: 'part-16', group: 'grp-advanced', num: '16', code: '16',     codeEn: '16',      title: 'Mạng sinh đối nghịch (GAN)',                            titleEn: 'Generative Adversarial Networks' },
  { id: 'part-17', group: 'grp-advanced', num: '17', code: '17',     codeEn: '17',      title: 'Mô hình khuếch tán (Diffusion Models)',                 titleEn: 'Diffusion Models' },
  { id: 'part-18', group: 'grp-llm',      num: '18', code: '18',     codeEn: '18',      title: 'Xử lý ngôn ngữ tự nhiên: Tiền huấn luyện',              titleEn: 'Natural Language Processing: Pretraining' },
  { id: 'part-19', group: 'grp-llm',      num: '19', code: '19',     codeEn: '19',      title: 'Xử lý ngôn ngữ tự nhiên: Ứng dụng',                     titleEn: 'Natural Language Processing: Applications' },
  { id: 'part-20', group: 'grp-img',      num: '20', code: '20',     codeEn: '20',      title: 'Thị giác máy tính (Computer Vision)',                   titleEn: 'Computer Vision' },
  { id: 'part-21', group: 'grp-math',     num: '21', code: '21',     codeEn: '21',      title: 'Đại số tuyến tính',                                     titleEn: 'Linear Algebra' },
  { id: 'part-22', group: 'grp-math',     num: '22', code: '22',     codeEn: '22',      title: 'Giải tích và vi phân tự động',                          titleEn: 'Calculus and Automatic Differentiation' },
  { id: 'part-23', group: 'grp-math',     num: '23', code: '23',     codeEn: '23',      title: 'Tối ưu hóa',                                            titleEn: 'Optimization' },
  { id: 'part-24', group: 'grp-math',     num: '24', code: '24',     codeEn: '24',      title: 'Xác suất và học thống kê',                              titleEn: 'Probability and Statistical Learning' },
  { id: 'part-25', group: 'grp-math',     num: '25', code: '25',     codeEn: '25',      title: 'Lý thuyết thông tin và phân kỳ',                        titleEn: 'Information Theory and Divergences' },
  { id: 'part-26', group: 'grp-math',     num: '26', code: '26',     codeEn: '26',      title: 'Động lực học: phương trình vi phân và dòng sinh',       titleEn: 'Dynamics: Differential Equations and Generative Flows' },
  { id: 'part-27', group: 'grp-tools',    num: '27', code: '27',     codeEn: '27',      title: 'Công cụ cho học sâu',                                   titleEn: 'Tools for Deep Learning' },
  { id: 'part-28', group: 'grp-attic',    num: '28', code: '28',     codeEn: '28',      title: 'Quá trình Gauss (Gaussian Processes)',                  titleEn: 'Gaussian Processes' },
  { id: 'part-29', group: 'grp-attic',    num: '29', code: '29',     codeEn: '29',      title: 'Tối ưu hóa siêu tham số (Hyperparameter Optimization)', titleEn: 'Hyperparameter Optimization' },
  { id: 'part-30', group: 'grp-attic',    num: '30', code: '30',     codeEn: '30',      title: 'Hệ thống gợi ý (Recommender Systems)',                  titleEn: 'Recommender Systems' },
  { id: 'part-31', group: 'grp-refs',     num: '31', code: '31',     codeEn: '31',      title: 'Danh mục Tài liệu tham khảo',                           titleEn: 'Bibliography and References' }
];

ML.syllabus = {
  code: 'CS114',
  name: 'Machine Learning – Máy Học',
  school: 'Trường Đại học Công nghệ Thông tin – ĐHQG TP.HCM',
  objectives: [
    'Nắm vững khái niệm, thuật ngữ và các thuật toán máy học cốt lõi: Regression, Classification, Regularization, SVM, Neural Network, Clustering, Dimensionality Reduction.',
    'Vận dụng đầy đủ các bước xây dựng một ứng dụng máy học hoàn chỉnh (ML Pipeline) cho Computer Vision và Natural Language Processing.',
    'Sử dụng thành thạo Python cùng các thư viện NumPy, Pandas, Matplotlib, Scikit-learn và Keras.'
  ],
  outcomes: [
    'Hiểu và diễn giải được mô hình toán học, cách hoạt động của các thuật toán máy học.',
    'Đánh giá ưu/nhược điểm và độ chính xác của mô hình; chỉ ra các yếu tố ảnh hưởng (Bias/Variance, Overfitting, Hyperparameters).',
    'Lựa chọn thuật toán phù hợp nhất cho bài toán thực tế.',
    'Cài đặt ứng dụng máy học giải quyết bài toán Computer Vision, NLP bằng Python (Scikit-learn, Keras).'
  ],
  assessment: [
    { label: 'Điểm quá trình', desc: 'Bài thực hành lập trình, trả lời câu hỏi và bài kiểm tra ngắn trong quá trình học.' },
    { label: 'Điểm cuối kỳ thực hành', desc: 'Báo cáo đồ án cuối kỳ (Capstone Project) và mã nguồn lưu trên GitHub.' },
    { label: 'Điểm cuối kỳ lý thuyết', desc: 'Bài thi trên giấy gồm trắc nghiệm và tự luận (chỉ được sử dụng tài liệu giấy).' }
  ],
  practiceReqs: [
    'Sử dụng Google Colab hoặc IDE như Jupyter Notebook, Spyder, PyCharm, VS Code.',
    'Nộp bài thực hành qua hệ thống chấm tự động WeCode (khmt.uit.edu.vn/wecode/cs114x/).',
    'Sử dụng GitHub để lưu trữ bài tập và đồ án cuối kỳ.'
  ],
  schedule: [
    { period: 'T1', title: 'Tổ chức lớp và Giới thiệu môn học', topics: ['Mục tiêu, chuẩn đầu ra, cách đánh giá', 'WeCode, tài liệu và phương pháp tự học'], lessons: ['bai-0'] },
    { period: 'T2 – T6', title: 'Giới thiệu về Máy học', topics: ['Định nghĩa và Ứng dụng ML', 'ML vs Lập trình thông thường', 'Supervised vs Unsupervised và Quiz 01'], lessons: ['bai-0'] },
    { period: 'T7 – T9', title: 'ML Pipeline và Feature Engineering', topics: ['Quy trình xây dựng ứng dụng ML', 'Thách thức ML, AutoML và Chế tác đặc trưng'], lessons: ['bai-0', 'bai-12'] },
    { period: 'TH-B1', title: 'Thực hành 1: Môi trường và Python', topics: ['Google Colab, Jupyter Notebook, Anaconda', 'Python cơ bản, NumPy, SciPy, Pandas, Matplotlib'], lessons: ['bai-1', 'bai-2'] },
    { period: 'T10 – T18', title: 'Ứng dụng minh họa và Triển khai', topics: ['Classification CV (MNIST), NLP (bình luận), Regression (giá nhà)', 'Thu thập, khảo sát, chia Train/Test, đánh giá'], lessons: ['bai-3', 'bai-9', 'bai-18'] },
    { period: 'T19 – T24', title: 'Regression', topics: ['Model Representation, Hypothesis, Cost Function', 'Gradient Descent và Giải bằng Đại số tuyến tính'], lessons: ['bai-3'] },
    { period: 'T25 – T28', title: 'Logistic Regression và Regularization', topics: ['Sigmoid, Binary Cross-Entropy, Chain Rule', 'Overfitting vs Underfitting, Regularization, Hyperparameters'], lessons: ['bai-4', 'bai-12'] },
    { period: 'T29 – T30', title: 'Support Vector Machine (SVM)', topics: ['Maximum Margin, Support Vectors', 'Soft-Margin, Hinge Loss and Kernel Trick'], lessons: ['bai-4b'] },
    { period: 'TH-B2', title: 'Thực hành 2: Supervised Learning', topics: ['Cài đặt Linear Regression, Logistic Regression, SVM'], lessons: ['bai-3', 'bai-4', 'bai-4b'] },
    { period: 'T31 – T33', title: 'Unsupervised Learning', topics: ['Clustering – K-Means', 'Dimensionality Reduction – PCA'], lessons: ['bai-4c'] },
    { period: 'T34 – T36', title: 'Neural Network và Deep Learning', topics: ['Feedforward Neural Network và Bài toán XOR', 'Backpropagation và CNN cơ bản'], lessons: ['bai-5', 'bai-6', 'bai-8'] },
    { period: 'T37 – T39', title: 'Recommendation và Anomaly Detection', topics: ['Content-based và Collaborative Filtering', 'Gaussian Anomaly Detection'], lessons: ['bai-23'] },
    { period: 'TH-B3', title: 'Thực hành 3: RecSys và Anomaly', topics: ['Cài đặt Recommendation System và Anomaly Detection'], lessons: ['bai-23'] },
    { period: 'T40 – T42', title: 'Đồ án cuối kỳ (Capstone Project)', topics: ['CV, NLP, Speech Recognition', 'Thiết kế Pipeline và Ceiling Analysis'], lessons: ['bai-10', 'bai-11', 'bai-13', 'bai-14', 'bai-15', 'bai-23'] },
    { period: 'T43 – T45', title: 'Advanced Topics (Seminar)', topics: ['Large Scale ML, Reinforcement Learning, Attention and GAN'], lessons: ['bai-19', 'bai-20', 'bai-23'] }
  ],
  references: [
    { title: 'Hands-On Machine Learning with Scikit-Learn và TensorFlow – Aurélien Géron', url: 'https://github.com/ageron/handson-ml' },
    { title: 'Introduction to Machine Learning with Python – A. Müller và S. Guido', url: 'https://github.com/amueller/introduction_to_ml_with_python' },
    { title: 'Dive into Deep Learning – Chương 1: Kiến thức cơ sở (Nội bộ)', url: '#/lesson/bai-2b' },
    { title: 'Python Data Science Handbook – Jake VanderPlas', url: 'https://jakevdp.github.io/PythonDataScienceHandbook/' }
  ],
  moocs: [
    { title: 'Machine Learning – Stanford (Andrew Ng)', url: 'https://www.coursera.org/learn/machine-learning' },
    { title: 'Machine Learning with Python – IBM', url: 'https://www.coursera.org/learn/machine-learning-with-python/' },
    { title: 'Applied Machine Learning in Python – Univ. of Michigan', url: 'https://www.coursera.org/learn/python-machine-learning' },
    { title: 'Introduction to Machine Learning – Duke Univ.', url: 'https://www.coursera.org/learn/machine-learning-duke' },
    { title: 'Machine Learning Foundations – Univ. of Washington', url: 'https://www.coursera.org/learn/ml-foundations' }
  ],
  quiz01: [
    {
      q: 'Dự đoán giá nhà (triệu VNĐ) dựa trên diện tích và số phòng ngủ từ tập dữ liệu lịch sử đã có giá bán.',
      options: ['Supervised – Regression', 'Supervised – Classification', 'Unsupervised – Clustering'],
      answer: 0,
      explain: 'Đầu ra là số thực liên tục có nhãn sẵn → Học có giám sát (Supervised – Regression).'
    },
    {
      q: 'Phân loại email là Spam hay Không phải Spam dựa trên tập email đã được gán nhãn.',
      options: ['Supervised – Regression', 'Supervised – Classification', 'Unsupervised – PCA'],
      answer: 1,
      explain: 'Nhãn đầu ra nhị phân rời rạc (0/1) → Học có giám sát (Supervised – Classification).'
    },
    {
      q: 'Phân nhóm 100.000 khách hàng theo hành vi mua sắm mà không có nhãn định sẵn.',
      options: ['Supervised – Classification', 'Unsupervised – Clustering', 'Supervised – Regression'],
      answer: 1,
      explain: 'Không có nhãn đầu ra, tự gom cụm theo độ tương đồng (K-Means) → Unsupervised – Clustering.'
    },
    {
      q: 'Nén ảnh 784 chiều (28×28) xuống 50 chiều chính để trực quan hóa không dùng nhãn.',
      options: ['Unsupervised – Dimensionality Reduction (PCA)', 'Supervised – Regression', 'Supervised – Classification'],
      answer: 0,
      explain: 'Giảm số chiều dữ liệu dựa trên phương sai (PCA) không dùng nhãn → Unsupervised Learning.'
    }
  ]
};
