/* =========================================================================
 * CÁC PHẦN BỔ SUNG THEO ĐỀ CƯƠNG CS114 (UIT)
 * Định dạng block thống nhất với sách: văn bản, LaTeX (KaTeX) và Jupyter cell
 * ========================================================================= */
window.ML = window.ML || { parts: [], lessons: [] };

ML.lessons.push(
  {
    chapter: 0,
    id: 'bai-0',
    part: 'part-0',
    num: 'Phần 0',
    title: 'Nhập môn Machine Learning và ML Pipeline',
    syllabusTag: 'T1–T9',
    core: true,
    pdfPage: 3,
    pdfEndPage: 5,
    pdfDoc: 'book-dl-v2',
    sections: [
      {
        num: '0.1',
        title: 'Machine Learning và Deep Learning là gì?',
        page: 3,
        blocks: [
          { type: 'p', text: 'Machine Learning (Máy học) là nhánh của Trí tuệ nhân tạo (AI) cho phép máy tính tự học quy luật từ dữ liệu thay vì con người phải lập trình tường minh từng câu lệnh. Deep Learning (Học sâu) là một nhánh con của Machine Learning sử dụng mạng nơ-ron nhiều lớp, đạt kết quả đột phá nhờ hai yếu tố: bùng nổ dữ liệu lớn (Big Data) và sự phát triển mạnh mẽ của phần cứng GPU.' },
          { type: 'ul', items: [
            'Lập trình thông thường: Đầu vào là (Dữ liệu + Quy luật do người viết) → Đầu ra là Kết quả.',
            'Machine Learning: Đầu vào là (Dữ liệu + Kết quả mẫu) → Đầu ra là Mô hình (quy luật tự học được).'
          ]}
        ],
        subsections: []
      },
      {
        num: '0.2',
        title: 'Phân loại thuật toán: Supervised vs Unsupervised',
        page: 4,
        blocks: [
          { type: 'ul', items: [
            'Supervised Learning (Học có giám sát): Dữ liệu có nhãn đầu ra y. Gồm Regression (đầu ra số thực liên tục: dự đoán giá nhà) và Classification (đầu ra lớp rời rạc: phân loại spam, nhận dạng chữ số MNIST).',
            'Unsupervised Learning (Học không giám sát): Dữ liệu không có nhãn y. Gồm Clustering (gom cụm K-Means) và Dimensionality Reduction (giảm chiều PCA).'
          ]}
        ],
        subsections: []
      },
      {
        num: '0.3',
        title: 'Quy trình xây dựng ứng dụng ML (Pipeline) và Feature Engineering',
        page: 5,
        blocks: [
          { type: 'ul', items: [
            '1. Thu thập và khảo sát dữ liệu (EDA), làm sạch nhiễu và giá trị thiếu.',
            '2. Chế tác đặc trưng (Feature Engineering) và chuẩn hóa thang đo dữ liệu.',
            '3. Chia tập dữ liệu thành Training Set, Validation Set và Test Set.',
            '4. Chọn mô hình phù hợp, huấn luyện và tinh chỉnh siêu tham số (Hyperparameter Tuning) trên Validation Set.',
            '5. Đánh giá khách quan trên Test Set và phân tích lỗi sai (Error Analysis) để cải thiện mô hình.'
          ]}
        ],
        subsections: []
      }
    ]
  },
  {
    chapter: 4.5,
    id: 'bai-4b',
    part: 'part-2',
    num: 'Phần 4B',
    title: 'Support Vector Machine (SVM)',
    syllabusTag: 'T29–T30, TH-B2',
    core: true,
    pdfPage: 6,
    pdfEndPage: 7,
    pdfDoc: 'syllabus-cs114',
    sections: [
      {
        num: '4B.1',
        title: 'Siêu phẳng cực đại lề (Maximum Margin)',
        blocks: [
          { type: 'p', text: 'Với bài toán phân loại nhị phân có nhãn $y_i \\in \\{-1, +1\\}$, SVM tìm siêu phẳng $\\mathbf{w}^T\\mathbf{x} + b = 0$ sao cho khoảng cách (lề – margin) tới các điểm gần nhất của hai lớp (Support Vectors) là lớn nhất.' },
          { type: 'math', tex: '\\text{Margin} = \\frac{2}{\\|\\mathbf{w}\\|_2} \\quad \\Longrightarrow \\quad \\min_{\\mathbf{w}, b} \\frac{1}{2}\\|\\mathbf{w}\\|_2^2 \\quad \\text{với } y_i(\\mathbf{w}^T\\mathbf{x}_i + b) \\ge 1', label: 'Hard-Margin SVM' }
        ],
        subsections: []
      },
      {
        num: '4B.2',
        title: 'Soft-Margin SVM, Hinge Loss và Kernel Trick',
        blocks: [
          { type: 'p', text: 'Khi dữ liệu có nhiễu hoặc chồng lấn, ta dùng Soft-Margin với hệ số phạt $C > 0$ và hàm mất mát Hinge Loss. Khi dữ liệu phi tuyến, Kernel Trick ánh xạ ngầm dữ liệu lên không gian chiều cao hơn qua hàm nhân $K(\\mathbf{x}, \\mathbf{x}\')$ (như RBF / Polynomial).' },
          { type: 'math', tex: '\\min_{\\mathbf{w}, b} \\; \\frac{1}{2}\\|\\mathbf{w}\\|_2^2 + C \\sum_{i=1}^{N} \\max\\big(0,\\; 1 - y_i(\\mathbf{w}^T\\mathbf{x}_i + b)\\big)', label: 'Soft-Margin & Hinge Loss' },
          { type: 'math', tex: 'K_{\\text{RBF}}(\\mathbf{x}, \\mathbf{x}\') = \\exp\\!\\left(-\\gamma \\|\\mathbf{x} - \\mathbf{x}\'\\|_2^2\\right)', label: 'RBF Kernel' },
          { type: 'viz', id: 'svm-worked' },
          { type: 'code', code: `from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.svm import SVC

X, y = make_moons(n_samples=300, noise=0.2, random_state=42)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

clf = make_pipeline(StandardScaler(), SVC(kernel='rbf', C=1.0, gamma='scale'))
clf.fit(X_train, y_train)
print('SVM Test Accuracy:', clf.score(X_test, y_test))` }
        ],
        subsections: []
      }
    ]
  },
  {
    chapter: 4.6,
    id: 'bai-4c',
    part: 'part-2',
    num: 'Phần 4C',
    title: 'Unsupervised Learning: K-Means và PCA',
    syllabusTag: 'T31–T33',
    core: true,
    pdfPage: 7,
    pdfEndPage: 7,
    pdfDoc: 'syllabus-cs114',
    sections: [
      {
        num: '4C.1',
        title: 'Gom cụm K-Means Clustering',
        blocks: [
          { type: 'p', text: 'Thuật toán K-Means phân hoạch tập dữ liệu không nhãn thành $K$ cụm sao cho tổng bình phương khoảng cách từ mỗi điểm dữ liệu đến tâm cụm $\\boldsymbol{\\mu}_k$ là nhỏ nhất. Lặp luân phiên 2 bước: gán điểm vào tâm gần nhất và cập nhật lại vị trí tâm cụm bằng trung bình cộng.' },
          { type: 'math', tex: 'J = \\sum_{k=1}^{K} \\sum_{\\mathbf{x}_i \\in C_k} \\|\\mathbf{x}_i - \\boldsymbol{\\mu}_k\\|_2^2', label: 'Hàm mục tiêu K-Means' }
        ],
        subsections: []
      },
      {
        num: '4C.2',
        title: 'Giảm chiều dữ liệu PCA (Principal Component Analysis)',
        blocks: [
          { type: 'p', text: 'PCA chiếu dữ liệu $d$ chiều xuống $k < d$ chiều sao cho bảo toàn tối đa phương sai (thông tin) dựa trên các vector riêng ứng với $k$ trị riêng lớn nhất của ma trận hiệp phương sai.' },
          { type: 'math', tex: '\\mathbf{\\Sigma} = \\frac{1}{N} \\tilde{\\mathbf{X}}^T \\tilde{\\mathbf{X}}, \\qquad \\mathbf{Z} = \\tilde{\\mathbf{X}} \\mathbf{U}_k', label: 'Phép chiếu PCA' },
          { type: 'viz', id: 'kmeans-pca' },
          { type: 'code', code: `from sklearn.datasets import load_iris
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA

X, _ = load_iris(return_X_y=True)
X_scaled = StandardScaler().fit_transform(X)

kmeans = KMeans(n_clusters=3, init='k-means++', n_init=10, random_state=42)
labels = kmeans.fit_predict(X_scaled)
print('Inertia:', kmeans.inertia_)

pca = PCA(n_components=2)
X_2d = pca.fit_transform(X_scaled)
print('Tỉ lệ phương sai giữ lại:', pca.explained_variance_ratio_.sum())` }
        ],
        subsections: []
      }
    ]
  },
  {
    chapter: 23,
    id: 'bai-23',
    part: 'part-8',
    num: 'Phần 23',
    title: 'Recommendation System, Anomaly Detection và Đồ án CS114',
    syllabusTag: 'T37–T45, TH-B3',
    core: true,
    pdfPage: 7,
    pdfEndPage: 8,
    pdfDoc: 'syllabus-cs114',
    sections: [
      {
        num: '23.1',
        title: 'Recommendation System (Hệ thống gợi ý)',
        blocks: [
          { type: 'ul', items: [
            'Content-based Filtering: Dự đoán mức yêu thích dựa trên đặc trưng sản phẩm và hồ sơ người dùng.',
            'Collaborative Filtering (Lọc cộng tác): Học đồng thời vector ẩn của người dùng và sản phẩm từ ma trận đánh giá (rating) lịch sử.'
          ]},
          { type: 'math', tex: '\\hat{y}_{i,j} = (\\boldsymbol{\\theta}^{(j)})^T \\mathbf{x}^{(i)}', label: 'Dự đoán điểm đánh giá' }
        ],
        subsections: []
      },
      {
        num: '23.2',
        title: 'Anomaly Detection (Phát hiện bất thường)',
        blocks: [
          { type: 'p', text: 'Ước lượng phân phối xác suất chuẩn (Gaussian) trên các mẫu bình thường và cảnh báo bất thường khi xác suất đồng thời nhỏ hơn ngưỡng $\\varepsilon$ (tối ưu ngưỡng bằng F1-score trên Validation Set).' },
          { type: 'math', tex: 'p(\\mathbf{x}) = \\prod_{j=1}^{n} \\frac{1}{\\sqrt{2\\pi}\\,\\sigma_j} \\exp\\!\\left(-\\frac{(x_j - \\mu_j)^2}{2\\sigma_j^2}\\right) < \\varepsilon', label: 'Gaussian Anomaly Detection' },
          { type: 'viz', id: 'recsys-anomaly' }
        ],
        subsections: []
      },
      {
        num: '23.3',
        title: 'Đồ án cuối kỳ (Ceiling Analysis) và Chủ đề nâng cao',
        blocks: [
          { type: 'ul', items: [
            'Ceiling Analysis: Thay lần lượt từng thành phần trong Pipeline bằng nhãn đúng 100% để biết thành phần nào đem lại mức tăng độ chính xác lớn nhất.',
            'Large Scale ML: Tối ưu huấn luyện dữ liệu cực lớn bằng Stochastic/Mini-batch GD, Online Learning và MapReduce.',
            'Reinforcement Learning: Tác nhân tương tác với môi trường nhằm tối đa hóa phần thưởng dài hạn.'
          ]}
        ],
        subsections: []
      }
    ]
  }
);
