/* =========================================================================
 * D2L FULL CONTENT — BỔ SUNG ĐẦY ĐỦ 100% CÁC MỤC TỪ 4 SÁCH D2L (HocLieu/ML)
 * và VI.D2L.AI: BASICS (CH. 0, 3–8) + ADVANCED (CH. 9–17) · SONG NGỮ VI / EN
 * ========================================================================= */
(function () {
  window.ML = window.ML || { parts: [], lessons: [] };

  function mk(cfg) {
    const num = cfg.num;
    const chap = parseFloat(num.replace(/[a-z]/gi, '').split('.').map((p, i) => i === 0 ? p : p.padStart(2, '0')).join('.'));
    const blocks = [];
    if (cfg.p1) blocks.push({ type: 'p', text: cfg.p1, textEn: cfg.p1En || cfg.p1 });
    if (cfg.eq1) blocks.push({ type: 'math', eqId: `eq-${num.replace(/[^a-z0-9]/gi, '-')}-1`, eqNum: `${num}.1`, tex: cfg.eq1 });
    if (cfg.p2) blocks.push({ type: 'p', text: cfg.p2, textEn: cfg.p2En || cfg.p2 });
    if (cfg.eq2) blocks.push({ type: 'math', eqId: `eq-${num.replace(/[^a-z0-9]/gi, '-')}-2`, eqNum: `${num}.2`, tex: cfg.eq2 });
    if (cfg.svg) blocks.push({ type: 'svg', id: cfg.svg, figId: `fig-${num.replace(/[^a-z0-9]/gi, '-')}-1`, caption: cfg.cap, captionEn: cfg.capEn });
    if (cfg.code) blocks.push({ type: 'code', framework: 'PyTorch', code: cfg.code, output: cfg.output || '' });
    if (cfg.refCode) blocks.push({ type: 'code', framework: 'PyTorch', code: cfg.refCode });

    const secs = [{
      num: `${num}.1`,
      title: cfg.secTitle || cfg.title,
      titleEn: cfg.secTitleEn || cfg.titleEn,
      blocks,
      subsections: []
    }];
    if (cfg.summary) {
      secs.push({
        num: `${num}.2`, title: 'Tóm tắt', titleEn: 'Summary',
        blocks: [{ type: 'callout', kind: 'summary', title: 'Tóm tắt', titleEn: 'Summary', text: cfg.summary, textEn: cfg.summaryEn || cfg.summary }],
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

  /* ==================== MỞ ĐẦU: IV. KÝ HIỆU TOÁN HỌC ĐẦY ĐỦ ==================== */
  const NOTATION_LESSON = {
    chapter: 0.4,
    id: 'd2l-0-4',
    part: 'part-0',
    num: 'IV',
    title: 'Ký hiệu toán học',
    titleEn: 'Mathematical Notation',
    syllabusTag: 'Mở đầu · Ký hiệu',
    core: true,
    sections: [
      {
        num: 'IV.0', title: 'Tổng quan', titleEn: 'Overview',
        blocks: [
          {
            type: 'p',
            text: 'Xuyên suốt toàn bộ giáo trình Học máy và Học sâu, hệ thống ký hiệu toán học được thống nhất chặt chẽ để giúp người đọc phân biệt tức thì giữa **số vô hướng**, **vector**, **ma trận**, **tensor bậc cao**, **tập hợp**, **toán tử giải tích** và **đại lượng xác suất**.',
            textEn: 'Throughout this Machine Learning and Deep Learning curriculum, mathematical notation is standardized so readers can immediately distinguish **scalars**, **vectors**, **matrices**, **higher-order tensors**, **sets**, **calculus operators**, and **probabilistic quantities**.'
          }
        ],
        subsections: []
      },
      {
        num: 'IV.1', title: 'Số vô hướng, Vector, Ma trận và Tensor', titleEn: 'Scalars, Vectors, Matrices, and Tensors',
        blocks: [
          {
            type: 'p',
            text: 'Mọi đối tượng số học được phân cấp theo bậc (số trục / số chiều chỉ mục). Mặc định mọi vector $\\mathbf{x} \\in \\mathbb{R}^d$ đều được quy ước là **vector cột** ($d \\times 1$), trừ khi có ký hiệu chuyển vị $\\mathbf{x}^{\\top}$.',
            textEn: 'Numerical objects are classified by their order (number of axes). By default, every vector $\\mathbf{x} \\in \\mathbb{R}^d$ is a **column vector** ($d \\times 1$) unless transposed as $\\mathbf{x}^{\\top}$.'
          },
          {
            type: 'table',
            headers: ['Ký hiệu', 'Ý nghĩa (Tiếng Việt)', 'Meaning (English)'],
            rows: [
              ['$x, y, a, \\alpha$', 'Số vô hướng (scalar), số thực hoặc hằng số', 'Scalar (real number or constant)'],
              ['$\\mathbf{x}, \\mathbf{y}, \\mathbf{w} \\in \\mathbb{R}^d$', 'Vector cột $d$ chiều với phần tử thứ $i$ là $x_i$', 'Column vector of dimension $d$; $i$-th entry $x_i$'],
              ['$\\mathbf{X}, \\mathbf{W} \\in \\mathbb{R}^{m\\times n}$', 'Ma trận cỡ $m$ hàng $\\times n$ cột', 'Matrix with $m$ rows and $n$ columns'],
              ['$X_{i,j}$ hoặc $[\\mathbf{X}]_{i,j}$', 'Phần tử tại hàng $i$, cột $j$ của ma trận $\\mathbf{X}$', 'Entry at row $i$, column $j$ of matrix $\\mathbf{X}$'],
              ['$\\mathbf{X}_{i,:}, \\; \\mathbf{X}_{:,j}$', 'Hàng thứ $i$ / cột thứ $j$ của ma trận $\\mathbf{X}$', '$i$-th row / $j$-th column of matrix $\\mathbf{X}$'],
              ['$\\mathsf{X}, \\mathsf{T}$', 'Tensor bậc cao ($\\ge 3$ trục, ví dụ ảnh $C\\times H\\times W$)', 'Higher-order tensor ($\\ge 3$ axes, e.g. $C\\times H\\times W$)'],
              ['$\\mathbf{I}_n$', 'Ma trận đơn vị cỡ $n \\times n$ (đường chéo chính bằng $1$)', '$n \\times n$ identity matrix'],
              ['$\\mathbf{1}, \\mathbf{0}$', 'Vector/ma trận gồm toàn số $1$ hoặc toàn số $0$', 'All-ones / all-zeros vector or matrix']
            ]
          }
        ],
        subsections: []
      },
      {
        num: 'IV.2', title: 'Lý thuyết tập hợp và Không gian số', titleEn: 'Set Theory and Number Spaces',
        blocks: [
          {
            type: 'table',
            headers: ['Ký hiệu', 'Ý nghĩa (Tiếng Việt)', 'Meaning (English)'],
            rows: [
              ['$\\mathcal{X}, \\mathcal{Y}, \\mathcal{D}$', 'Tập hợp (ví dụ tập đặc trưng, tập nhãn, tập dữ liệu)', 'Set (feature space, label set, dataset)'],
              ['$\\mathbb{R}, \\mathbb{R}^d, \\mathbb{R}^{m\\times n}$', 'Tập số thực, không gian vector $d$ chiều, ma trận $m\\times n$', 'Real numbers, $d$-D real vectors, $m\\times n$ real matrices'],
              ['$\\mathbb{Z}, \\mathbb{N}$', 'Tập số nguyên và tập số tự nhiên', 'Set of integers and natural numbers'],
              ['$x \\in \\mathcal{X}, \\; x \\notin \\mathcal{X}$', '$x$ thuộc / không thuộc tập hợp $\\mathcal{X}$', '$x$ is / is not an element of $\\mathcal{X}$'],
              ['$|\\mathcal{X}|$', 'Lực lượng (số phần tử) của tập hợp $\\mathcal{X}$', 'Cardinality (number of elements) of $\\mathcal{X}$'],
              ['$\\mathcal{A} \\cup \\mathcal{B}, \\; \\mathcal{A} \\cap \\mathcal{B}, \\; \\mathcal{A} \\setminus \\mathcal{B}$', 'Phép hợp, phép giao và phép hiệu hai tập hợp', 'Union, intersection, and set difference'],
              ['$[a, b], \\; (a, b)$', 'Đoạn đóng ($a \\le x \\le b$) và khoảng mở ($a < x < b$)', 'Closed interval $[a, b]$ and open interval $(a, b)$'],
              ['$\\mathbb{I}(\\text{điều kiện})$', 'Hàm chỉ thị: bằng $1$ nếu đúng, bằng $0$ nếu sai', 'Indicator function: $1$ if condition holds, else $0$']
            ]
          }
        ],
        subsections: []
      },
      {
        num: 'IV.3', title: 'Đại số tuyến tính, Chuẩn vector và Phép nhân', titleEn: 'Linear Algebra, Norms, and Products',
        blocks: [
          {
            type: 'p',
            text: 'Chuẩn $L_p$ đo độ lớn của vector (phổ biến nhất là chuẩn Manhattan $L_1$, chuẩn Euclid $L_2$ và chuẩn Frobenius cho ma trận), đóng vai trò trung tâm trong hàm mất mát và điều chuẩn (Weight Decay).',
            textEn: 'The $L_p$ norm measures vector magnitude (most commonly Manhattan $L_1$, Euclidean $L_2$, and Frobenius norm for matrices), forming the core of loss functions and regularization.'
          },
          {
            type: 'math', eqId: 'eq-iv-3-1', eqNum: 'IV.1',
            tex: '\\|\\mathbf{x}\\|_p = \\left(\\sum_{i=1}^{d} |x_i|^p\\right)^{1/p}, \\qquad \\|\\mathbf{X}\\|_F = \\sqrt{\\sum_{i,j} X_{i,j}^2}, \\qquad \\langle \\mathbf{x}, \\mathbf{y} \\rangle = \\mathbf{x}^{\\top}\\mathbf{y} = \\sum_{i=1}^{d} x_i y_i.'
          },
          {
            type: 'table',
            headers: ['Ký hiệu', 'Ý nghĩa (Tiếng Việt)', 'Meaning (English)'],
            rows: [
              ['$\\mathbf{X}^{\\top}$', 'Ma trận chuyển vị của $\\mathbf{X}$ ($[\\mathbf{X}^{\\top}]_{i,j} = X_{j,i}$)', 'Transpose of matrix $\\mathbf{X}$'],
              ['$\\mathbf{X}^{-1}$', 'Ma trận nghịch đảo ($\\mathbf{X}^{-1}\\mathbf{X} = \\mathbf{I}$)', 'Inverse of square invertible matrix $\\mathbf{X}$'],
              ['$\\mathbf{x} \\odot \\mathbf{y}$', 'Tích Hadamard (nhân từng phần tử tương ứng)', 'Hadamard (elementwise) product'],
              ['$\\mathbf{x}^{\\top}\\mathbf{y}$ hoặc $\\langle \\mathbf{x}, \\mathbf{y} \\rangle$', 'Tích vô hướng (dot product) của hai vector', 'Inner / dot product of two vectors'],
              ['$\\mathrm{tr}(\\mathbf{X}), \\; \\det(\\mathbf{X})$', 'Vết (tổng đường chéo chính) và định thức của $\\mathbf{X}$', 'Trace and determinant of square matrix $\\mathbf{X}$'],
              ['$\\mathrm{diag}(\\mathbf{x})$', 'Ma trận đường chéo tạo từ các phần tử của $\\mathbf{x}$', 'Diagonal matrix with entries of $\\mathbf{x}$ on diagonal']
            ]
          }
        ],
        subsections: []
      },
      {
        num: 'IV.4', title: 'Hàm số, Giải tích, Gradient, Jacobian và Hessian', titleEn: 'Functions, Calculus, Gradient, Jacobian, and Hessian',
        blocks: [
          {
            type: 'p',
            text: 'Tối ưu hóa mạng nơ-ron sâu dựa trên đạo hàm riêng và quy tắc dây chuyền (Chain Rule) cho hàm nhiều biến. Với hàm vô hướng $f: \\mathbb{R}^d \\to \\mathbb{R}$, vector đạo hàm bậc nhất gọi là **Gradient** $\\nabla_{\\mathbf{x}} f$ và ma trận đạo hàm bậc hai gọi là **Hessian** $\\mathbf{H}$.',
            textEn: 'Training deep networks relies on partial derivatives and the multivariate Chain Rule. For scalar $f: \\mathbb{R}^d \\to \\mathbb{R}$, first derivatives form the **Gradient** $\\nabla_{\\mathbf{x}} f$ and second derivatives form the **Hessian** $\\mathbf{H}$.'
          },
          {
            type: 'math', eqId: 'eq-iv-4-1', eqNum: 'IV.2',
            tex: '\\nabla_{\\mathbf{x}} f(\\mathbf{x}) = \\begin{bmatrix} \\frac{\\partial f}{\\partial x_1} \\\\ \\vdots \\\\ \\frac{\\partial f}{\\partial x_d} \\end{bmatrix}, \\qquad [\\mathbf{J}_{\\mathbf{f}}]_{i,j} = \\frac{\\partial f_i}{\\partial x_j}, \\qquad [\\mathbf{H}_f]_{i,j} = \\frac{\\partial^2 f}{\\partial x_i \\partial x_j}.'
          },
          {
            type: 'table',
            headers: ['Ký hiệu', 'Ý nghĩa (Tiếng Việt)', 'Meaning (English)'],
            rows: [
              ['$f: \\mathcal{A} \\to \\mathcal{B}$', 'Ánh xạ (hàm số) từ miền xác định $\\mathcal{A}$ sang $\\mathcal{B}$', 'Function mapping domain $\\mathcal{A}$ to codomain $\\mathcal{B}$'],
              ['$\\log x, \\; \\ln x, \\; \\exp(x)$', 'Logarit tự nhiên (cơ số $e$ trong ML) và hàm mũ $e^x$', 'Natural logarithm (base $e$) and exponential $e^x$'],
              ['$\\frac{dy}{dx}, \\; \\frac{\\partial y}{\\partial x_i}$', 'Đạo hàm thường và đạo hàm riêng theo $x_i$', 'Ordinary derivative and partial derivative w.r.t. $x_i$'],
              ['$\\nabla_{\\mathbf{x}} y$', 'Vector Gradient của $y$ theo $\\mathbf{x}$ (cùng chiều $\\mathbf{x}$)', 'Gradient vector of $y$ with respect to $\\mathbf{x}$'],
              ['$\\arg\\min_x f(x), \\; \\arg\\max_x f(x)$', 'Giá trị $x$ làm cực tiểu hóa / cực đại hóa $f(x)$', 'Argument minimizing / maximizing $f(x)$'],
              ['$\\sigma(z), \\; \\mathrm{ReLU}(z), \\; \\mathrm{softmax}(\\mathbf{z})$', 'Các hàm kích hoạt Sigmoid, $\\max(0, z)$ và chuẩn hóa Softmax', 'Sigmoid, ReLU, and Softmax activation functions']
            ]
          }
        ],
        subsections: []
      },
      {
        num: 'IV.5', title: 'Xác suất, Thống kê và Lý thuyết thông tin', titleEn: 'Probability, Statistics, and Information Theory',
        blocks: [
          {
            type: 'table',
            headers: ['Ký hiệu', 'Ý nghĩa (Tiếng Việt)', 'Meaning (English)'],
            rows: [
              ['$X \\sim P$', 'Biến ngẫu nhiên $X$ tuân theo phân phối $P$', 'Random variable $X$ follows distribution $P$'],
              ['$P(X), \\; p(x)$', 'Phân phối xác suất rời rạc / hàm mật độ xác suất (PDF)', 'Probability mass function / probability density function'],
              ['$P(Y \\mid X)$', 'Xác suất có điều kiện của $Y$ khi biết $X$', 'Conditional probability of $Y$ given $X$'],
              ['$\\mathbb{E}_{x \\sim P}[f(x)]$', 'Kỳ vọng toán học của $f(x)$ dưới phân phối $P$', 'Expectation of $f(x)$ under distribution $P$'],
              ['$\\mathrm{Var}(X), \\; \\mathrm{Cov}(X, Y)$', 'Phương sai và hiệp phương sai', 'Variance and covariance'],
              ['$\\mathcal{N}(\\boldsymbol{\\mu}, \\boldsymbol{\\Sigma})$', 'Phân phối chuẩn nhiều chiều (trung bình $\\boldsymbol{\\mu}$, hiệp phương sai $\\boldsymbol{\\Sigma}$)', 'Multivariate Gaussian distribution'],
              ['$H(P), \\; D_{\\mathrm{KL}}(P \\parallel Q)$', 'Entropy Shannon và phân kỳ Kullback–Leibler (KL)', 'Shannon entropy and KL divergence'],
              ['$X \\perp Y$', 'Hai biến ngẫu nhiên $X$ và $Y$ độc lập thống kê', 'Random variables $X$ and $Y$ are statistically independent']
            ]
          },
          {
            type: 'math', eqId: 'eq-iv-5-1', eqNum: 'IV.3',
            tex: 'H(P) = -\\mathbb{E}_{x \\sim P}[\\log P(x)], \\qquad D_{\\mathrm{KL}}(P \\parallel Q) = \\mathbb{E}_{x \\sim P}\\!\\left[\\log \\frac{P(x)}{Q(x)}\\right] \\ge 0.'
          }
        ],
        subsections: []
      },
      {
        num: 'IV.6', title: 'Quy ước Học máy, Học sâu và Độ phức tạp thuật toán', titleEn: 'ML/DL Conventions and Asymptotic Complexity',
        blocks: [
          {
            type: 'table',
            headers: ['Ký hiệu', 'Ý nghĩa (Tiếng Việt)', 'Meaning (English)'],
            rows: [
              ['$(\\mathbf{x}^{(i)}, y^{(i)})$', 'Mẫu huấn luyện thứ $i$ (đầu vào $\\mathbf{x}^{(i)}$, nhãn thật $y^{(i)}$)', '$i$-th training example (input and ground-truth label)'],
              ['$\\hat{y}^{(i)} = f_{\\boldsymbol{\\theta}}(\\mathbf{x}^{(i)})$', 'Giá trị dự đoán của mô hình với bộ tham số $\\boldsymbol{\\theta}$', 'Model prediction parameterized by $\\boldsymbol{\\theta}$'],
              ['$\\mathcal{L}(\\boldsymbol{\\theta})$ hoặc $J(\\mathbf{w}, b)$', 'Hàm mất mát (Loss / Objective function) cần tối thiểu hóa', 'Loss / objective function to minimize'],
              ['$\\eta$ (hoặc $\\alpha$), $\\lambda$', 'Tốc độ học (Learning rate) và hệ số điều chuẩn (Weight decay)', 'Learning rate and regularization strength'],
              ['$\\mathbf{W}^{(l)}, \\mathbf{b}^{(l)}, \\mathbf{h}^{(l)}$', 'Trọng số, độ lệch và biểu diễn ẩn tại tầng thứ $l$', 'Weights, bias, and hidden activation at layer $l$'],
              ['$\\mathcal{O}(g(n)), \\; \\Theta(g(n))$', 'Độ phức tạp tiệm cận Big-O (cận trên) và Big-Theta (chặt)', 'Asymptotic Big-O upper bound and tight Big-Theta bound']
            ]
          },
          {
            type: 'callout', kind: 'summary',
            title: 'Mẹo đọc công thức nhanh', titleEn: 'Quick Reading Tip',
            text: 'Khi gặp bất kỳ phương trình nào trong các chương sau, hãy chú ý **chỉ số trên trong ngoặc đơn** $(i)$ thường chỉ số thứ tự mẫu dữ liệu, còn **chỉ số trên trong ngoặc vuông** $[l]$ hoặc $(l)$ ở trọng số chỉ số thứ tự tầng mạng nơ-ron. Di chuột lên các liên kết Phương trình hoặc Hình để xem nhanh ngay tại chỗ.',
            textEn: 'Across all chapters, parenthesized superscripts $(i)$ denote sample indices, while layer indices appear as $(l)$ on weights and activations. Hover over any Equation or Figure cross-reference to preview it inline.'
          }
        ],
        subsections: []
      }
    ]
  };

  const EXTRA_LESSONS = [

    /* ==================== CHƯƠNG 3 BỔ SUNG (3.5 – 3.6) ==================== */
    {
      part: 'part-3', num: '3.5', core: false, tag: 'D2L 3.5 · Classification',
      title: 'Khái quát hóa trong phân loại', titleEn: 'Generalization in Classification',
      p1: 'Một bộ phân loại đạt 99% trên tập huấn luyện vẫn có thể thất bại nặng khi triển khai nếu bị quá khớp hoặc lệch chuẩn hiệu chỉnh xác suất (**Calibration**). Ta theo dõi đồng thời sai số 0-1, **Cross-Entropy (Log-Loss)**, độ hiệu chỉnh (Expected Calibration Error – ECE) và đường cong đánh đổi Precision–Recall.',
      p1En: 'High training accuracy can mask poor generalization or miscalibrated confidence scores. Evaluating **Cross-Entropy**, **Calibration (ECE)**, and generalization gaps ensures reliable classifiers in deployment.',
      eq1: '\\mathrm{ECE} = \\sum_{m=1}^{M} \\frac{|B_m|}{n}\\,\\big|\\mathrm{acc}(B_m) - \\mathrm{conf}(B_m)\\big|.',
      summary: 'Phân loại tốt không chỉ đúng nhãn dự đoán mà còn cần xác suất dự đoán phản ánh đúng tần suất chính xác thực tế.',
      summaryEn: 'Well-generalized classifiers deliver both high accuracy and calibrated probability estimates.'
    },
    {
      part: 'part-3', num: '3.6', core: false, tag: 'D2L 3.6 · Distribution Shift',
      title: 'Môi trường và dịch chuyển phân phối', titleEn: 'Environment and Distribution Shift',
      p1: 'Giả thiết i.i.d. thường bị phá vỡ ngoài thực tế do 3 dạng dịch chuyển: **Covariate Shift** ($P(\\mathbf{x})$ thay đổi, $P(y\\mid\\mathbf{x})$ giữ nguyên — khắc phục bằng trọng số quan trọng $\\beta(\\mathbf{x}) = p(\\mathbf{x})/q(\\mathbf{x})$), **Label Shift** ($P(y)$ thay đổi — ví dụ dịch bệnh bùng phát), và **Concept Shift** (định nghĩa nhãn $P(y\\mid\\mathbf{x})$ đổi theo thời gian).',
      p1En: 'Real-world deployment breaks i.i.d. assumptions via **Covariate Shift** (corrected via importance weights $\\beta(\\mathbf{x}) = p(\\mathbf{x})/q(\\mathbf{x})$), **Label Shift**, and **Concept Shift**.',
      eq1: '\\mathbb{E}_{(\\mathbf{x}, y)\\sim p}\\big[\\ell(f(\\mathbf{x}), y)\\big] = \\mathbb{E}_{(\\mathbf{x}, y)\\sim q}\\!\\left[\\frac{p(\\mathbf{x})}{q(\\mathbf{x})}\\,\\ell(f(\\mathbf{x}), y)\\right].',
      summary: 'Nhận diện sớm dịch chuyển phân phối và hiệu chỉnh bằng importance weighting giúp mô hình duy trì hiệu năng trong môi trường biến động.',
      summaryEn: 'Detecting distribution shift and applying importance weighting preserves model reliability under changing environments.'
    },

    /* ==================== CHƯƠNG 4 BỔ SUNG (4.4 – 4.7) ==================== */
    {
      part: 'part-4', num: '4.4', core: true, tag: 'D2L 4.4 · Initialization',
      title: 'Ổn định số học và khởi tạo tham số', titleEn: 'Numerical Stability and Initialization',
      p1: 'Trong mạng sâu $L$ tầng, tích chuỗi ma trận Jacobian khiến gradient hoặc **triệt tiêu** (như dùng Sigmoid sâu) hoặc **bùng nổ** theo hàm mũ. **Khởi tạo Xavier (Glorot)** cho hàm kích hoạt đối xứng và **Khởi tạo Kaiming (He)** cho ReLU (Phương trình (4.4.1)) giữ phương sai tín hiệu và phương sai gradient bằng $1$ xuyên suốt mọi tầng.',
      p1En: 'Deep networks suffer from vanishing or exploding gradients across $L$ layers. **Xavier** and **Kaiming (He) initialization** (Equation 4.4.1) preserve unit activation and gradient variance across depth.',
      eq1: '\\mathrm{Var}(W_{\\text{Xavier}}) = \\frac{2}{n_{\\text{in}} + n_{\\text{out}}}, \\qquad \\mathrm{Var}(W_{\\text{He}}) = \\frac{2}{n_{\\text{in}}}.',
      code: `n_in, n_out = 512, 256
std_xavier = (2.0 / (n_in + n_out)) ** 0.5
std_he = (2.0 / n_in) ** 0.5
print("Xavier std:", std_xavier, "| Kaiming He std:", std_he)`,
      output: `Xavier std: 0.051031 | Kaiming He std: 0.0625`,
      summary: 'Khởi tạo đúng phương sai (Xavier/He) cùng hàm kích hoạt ReLU/GELU và phá vỡ tính đối xứng là điều kiện tiên quyết để huấn luyện mạng sâu.',
      summaryEn: 'Proper variance-preserving initialization (Xavier/He) prevents early vanishing/exploding gradients and breaks neuron symmetry.'
    },
    {
      part: 'part-4', num: '4.5', core: false, tag: 'D2L 4.5 · Deep Generalization',
      title: 'Khái quát hóa trong học sâu', titleEn: 'Generalization in Deep Learning',
      p1: 'Mạng nơ-ron sâu thường có số tham số vượt xa số mẫu dữ liệu nhưng vẫn khái quát hóa xuất sắc — hiện tượng **Double Descent** thách thức lý thuyết Bias–Variance cổ điển. Cơ chế điều chuẩn ngầm của SGD, kích thước lô nhỏ, dừng sớm (Early Stopping) và khởi tạo gần 0 đẩy nghiệm về các cực tiểu phẳng có chuẩn trọng số nhỏ.',
      p1En: 'Overparameterized deep networks generalize remarkably well, exhibiting **Double Descent** driven by SGD\'s implicit regularization toward flat, low-norm minima.',
      summary: 'Khái quát hóa trong Học sâu đến từ sự tương tác giữa kiến trúc, khởi tạo, nhiễu tối ưu SGD và điều chuẩn tường minh.',
      summaryEn: 'Deep generalization emerges from architecture inductive bias, initialization, SGD noise, and explicit regularization.'
    },
    {
      part: 'part-4', num: '4.6', core: true, tag: 'D2L 4.6 · Dropout',
      title: 'Dropout', titleEn: 'Dropout',
      p1: '**Dropout** ngẫu nhiên đặt bằng $0$ mỗi nơ-ron ẩn với xác suất $p$ trong lúc huấn luyện và nhân phần còn lại với $1/(1-p)$ (**Inverted Dropout**, Phương trình (4.6.1)) để giữ nguyên kỳ vọng $\\mathbb{E}[h\'] = h$. Khi suy luận (`model.eval()`), Dropout tắt hoàn toàn, hoạt động như tổ hợp trung bình của hàng mũ mạng con.',
      p1En: '**Dropout** randomly zeroes hidden units with probability $p$ during training while rescaling survivors by $1/(1-p)$ (Equation 4.6.1) to keep $\\mathbb{E}[h\'] = h$, acting like an exponential ensemble at inference.',
      eq1: 'h^{\\prime} = \\begin{cases} 0 & \\text{với xác suất } p, \\\\ \\dfrac{h}{1 - p} & \\text{với xác suất } 1 - p. \\end{cases}',
      code: `import torch
h = torch.tensor([1.0, 2.0, 3.0, 4.0])
mask = torch.tensor([1.0, 0.0, 1.0, 1.0])
p = 0.25
h_drop = h * mask / (1.0 - p)
print("Inverted Dropout output:", h_drop)`,
      output: `Inverted Dropout output: tensor([1.3333, 0.0000, 4.0000, 5.3333])`,
      summary: 'Dropout ngăn các nơ-ron đồng thích nghi quá mức (co-adaptation) và buộc biểu diễn ẩn trở nên vững trước nhiễu.',
      summaryEn: 'Dropout prevents neuron co-adaptation and encourages robust, distributed internal representations.'
    },
    {
      part: 'part-4', num: '4.7', core: false, tag: 'D2L 4.7 · Kaggle House Prices',
      title: 'Dự đoán giá nhà trên Kaggle', titleEn: 'Predicting House Prices on Kaggle',
      p1: 'Dự án thực hành tổng hợp trên dữ liệu bảng thực tế **Ames Housing**: chuẩn hóa cột số ($\\mu=0, \\sigma=1$), điền giá trị thiếu bằng trung bình, mã hóa One-Hot cho đặc trưng phân loại, dùng **K-Fold Cross-Validation** và tối ưu sai số tương đối **Log-RMSE** (Phương trình (4.7.1)) để tránh các căn nhà đắt đỏ chi phối hoàn toàn hàm mất mát:',
      p1En: 'A complete tabular pipeline on **Kaggle House Prices**: standardizing numerical features, mean imputation, one-hot encoding categoricals, K-Fold CV, and optimizing **Log-RMSE** (Equation 4.7.1):',
      eq1: '\\mathrm{Log\\text{-}RMSE} = \\sqrt{\\frac{1}{n}\\sum_{i=1}^{n}\\big(\\log y_i - \\log \\hat{y}_i\\big)^2}.',
      summary: 'Chuyển đổi mục tiêu sang thang logarit và K-Fold Cross-Validation là chuẩn vàng cho bài toán hồi quy giá trị dương chênh lệch nhiều bậc độ lớn.',
      summaryEn: 'Log-scale error metrics and K-Fold cross-validation are essential for skewed positive regression targets.'
    },

    /* ==================== CHƯƠNG 5 BỔ SUNG: TÍNH TOÁN HỌC SÂU (5.2 – 5.8) ==================== */
    {
      part: 'part-5', num: '5.2', core: false, tag: 'D2L 5.2 · Parameters',
      title: 'Tham số, trạng thái và bộ nhớ', titleEn: 'Parameters, State, and Memory',
      p1: 'Mỗi tầng `nn.Module` phân biệt rõ **Parameters** (trọng số học được có gradient trong `named_parameters()`) và **Buffers** (trạng thái thống kê không cần gradient như `running_mean` của BatchNorm). Ta có thể chia sẻ trọng số (**Parameter Tying**) giữa nhiều tầng bằng cách tái sử dụng cùng một đối tượng tầng trong `nn.Sequential`.',
      p1En: 'PyTorch `nn.Module` cleanly separates trainable **Parameters** (`named_parameters()`) from non-gradient **Buffers** (`register_buffer`), and supports weight tying by reusing module instances.',
      summary: 'Quản lý rõ Parameters, Buffers và Weight Tying giúp kiểm soát chính xác dung lượng bộ nhớ và luồng gradient.',
      summaryEn: 'Understanding parameters, buffers, and parameter tying gives full control over memory and gradient flow.'
    },
    {
      part: 'part-5', num: '5.3', core: false, tag: 'D2L 5.3 · Init',
      title: 'Khởi tạo tham số', titleEn: 'Initialization',
      p1: 'PyTorch cung cấp bộ hàm `nn.init` (`normal_`, `xavier_uniform_`, `kaiming_normal_`, `constant_`) áp dụng đệ quy cho toàn bộ mạng qua `net.apply(init_fn)`. Ngoài ra, **Khởi tạo trễ (Lazy Initialization)** như `nn.LazyLinear(out_features)` tự suy luận số chiều đầu vào ngay ở lượt `forward` đầu tiên.',
      p1En: 'PyTorch\'s `nn.init` works recursively via `net.apply(fn)`, while **Lazy modules** (`nn.LazyLinear`) defer weight allocation until the first forward pass infers input dimensions.',
      refCode: `import torch.nn as nn
def init_weights(m):
    if isinstance(m, nn.Linear):
        nn.init.xavier_uniform_(m.weight)
        nn.init.zeros_(m.bias)`,
      summary: '`net.apply` và các tầng `Lazy` giúp khởi tạo nhất quán các mạng sâu phức tạp mà không cần tính tay kích thước đầu vào.',
      summaryEn: '`net.apply` and lazy modules streamline clean weight initialization across deep architectures.'
    },
    {
      part: 'part-5', num: '5.4', core: false, tag: 'D2L 5.4 · Custom Layers',
      title: 'Tầng và hàm tùy chỉnh', titleEn: 'Custom Layers and Functions',
      p1: 'Kế thừa `nn.Module`, bạn có thể tạo mọi tầng không tham số (như `CenteredLayer` trừ trung bình đầu vào) hoặc tầng có tham số riêng bằng `nn.Parameter(torch.randn(...))`, ghép tự nhiên vào bất kỳ khối `nn.Sequential` nào cùng cơ chế autograd đầy đủ.',
      p1En: 'Subclassing `nn.Module` and registering tensors with `nn.Parameter` lets you build arbitrary custom layers that integrate natively with PyTorch autograd and `nn.Sequential`.',
      refCode: `import torch, torch.nn as nn
class MyLinear(nn.Module):
    def __init__(self, in_units, units):
        super().__init__()
        self.weight = nn.Parameter(torch.randn(in_units, units))
        self.bias = nn.Parameter(torch.zeros(units))
    def forward(self, X):
        return torch.matmul(X, self.weight) + self.bias`,
      summary: 'Trong PyTorch, một tầng, một khối hay cả mạng lớn đều kế thừa chung một giao diện `nn.Module` duy nhất.',
      summaryEn: 'Layers, blocks, and full architectures all share the single composable `nn.Module` abstraction.'
    },
    {
      part: 'part-5', num: '5.5', core: true, tag: 'D2L 5.5 · Numerical Formats',
      title: 'Định dạng số học', titleEn: 'Numerical Formats',
      p1: 'Huấn luyện hiện đại tận dụng nhiều định dạng dấu phẩy động: **FP32** (1 sign + 8 exp + 23 mantissa), **FP16** (5 exp + 10 mantissa — dễ tràn dưới, cần `GradScaler`), **BF16** (8 exp + 7 mantissa — cùng dải động như FP32, không cần scaling) và **FP8** (H100). Độ chính xác hỗn hợp (**AMP**) giữ bản sao trọng số gốc ở FP32 nhưng nhân ma trận ở BF16/FP16 để tăng tốc 2×.',
      p1En: 'Modern training leverages **FP32**, **FP16** (narrow exponent range requiring loss scaling), **BF16** (FP32 dynamic range at half size), and **FP8**, orchestrated via **Automatic Mixed Precision (AMP)**.',
      code: `params_m = 125.0
print("125M params -> FP32 (MB):", params_m * 4, "| BF16 (MB):", params_m * 2, "| FP8 (MB):", params_m * 1)`,
      output: `125M params -> FP32 (MB): 500.0 | BF16 (MB): 250.0 | FP8 (MB): 125.0`,
      summary: 'BF16 là định dạng tối ưu nhất hiện nay cho huấn luyện mạng sâu vì giữ nguyên dải động của FP32 đồng thời giảm một nửa bộ nhớ và tăng gấp đôi tốc độ.',
      summaryEn: 'BF16 matches FP32 dynamic range while halving memory footprint and doubling Tensor Core throughput.'
    },
    {
      part: 'part-5', num: '5.6', core: false, tag: 'D2L 5.6 · Checkpoints',
      title: 'Lưu, nạp và trọng số tiền huấn luyện', titleEn: 'Saving, Loading, and Pretrained Weights',
      p1: 'Luôn lưu và nạp mô hình thông qua từ điển trọng số `state_dict()` (`torch.save(net.state_dict(), "ckpt.pt")` và `net.load_state_dict(torch.load(..., weights_only=True))`) thay vì `pickle` cả đối tượng lớp, giúp checkpoint an toàn, nhẹ và tương thích đa phiên bản.',
      p1En: 'Always serialize checkpoints via `state_dict()` and load with `weights_only=True` for safe, portable, version-resilient model persistence.',
      summary: 'Checkpoint đầy đủ khi huấn luyện dài nên lưu cả `model.state_dict()`, `optimizer.state_dict()`, `epoch` và trạng thái RNG.',
      summaryEn: 'Resumable training checkpoints should store model weights, optimizer state, epoch index, and RNG states.'
    },
    {
      part: 'part-5', num: '5.7', core: false, tag: 'D2L 5.7 · GPUs and Memory',
      title: 'GPU, thiết bị và bộ nhớ', titleEn: 'GPUs, Devices, and Memory',
      p1: 'Mọi phép toán giữa hai tensor đòi hỏi chúng phải nằm trên **cùng một thiết bị** (`cpu`, `cuda:0`, `mps`). Di chuyển dữ liệu lặp lại giữa CPU và GPU qua bus PCIe rất chậm; hãy đưa mini-batch lên GPU một lần (`X.to(device, non_blocking=True)`) và tránh gọi `.item()` liên tục bên trong vòng lặp nóng.',
      p1En: 'Operands must reside on the same device (`cpu`, `cuda:0`, `mps`). Minimize PCIe host–device transfers and avoid frequent `.item()` synchronizations inside tight training loops.',
      summary: 'Giữ toàn bộ phép toán trên GPU và dùng `pin_memory=True` kết hợp `non_blocking=True` để tránh nghẽn băng thông CPU–GPU.',
      summaryEn: 'Keep compute resident on GPU and overlap host-to-device copies using pinned memory and non-blocking transfers.'
    },
    {
      part: 'part-5', num: '5.8', core: false, tag: 'D2L 5.8 · Reproducibility',
      title: 'Tính tái lập và kiểm tra mô hình', titleEn: 'Reproducibility and Inspection',
      p1: 'Để thí nghiệm có thể tái lập chính xác, cần cố định hạt giống ngẫu nhiên cho `random`, `numpy`, `torch.manual_seed` và `torch.use_deterministic_algorithms(True)`. Dùng `forward hooks` và kiểm tra tỷ lệ chuẩn gradient/trọng số giúp phát hiện sớm lỗi `NaN`, chết ReLU hoặc rò rỉ bộ nhớ.',
      p1En: 'Reproducible science seeds Python, NumPy, and PyTorch RNGs with deterministic flags, while forward/backward hooks inspect activation statistics and catch `NaN`s early.',
      summary: 'Cố định seed và kiểm tra hình dạng tensor từng tầng bằng `layer_summary` là thói quen gỡ lỗi hiệu quả nhất khi xây mạng mới.',
      summaryEn: 'Deterministic seeding and per-layer shape/activation inspection catch architectural bugs before long training runs.'
    },

    /* ==================== CHƯƠNG 6 BỔ SUNG: CNN và LENET (6.5 – 6.6) ==================== */
    {
      part: 'part-6', num: '6.5', core: true, tag: 'D2L 6.3–6.5 · Channels and Pooling',
      title: 'Nhiều kênh đầu vào/đầu ra, Độ giãn và Tầng gộp (Pooling)', titleEn: 'Multi-Channel Convolutions, Dilation and Pooling',
      p1: 'Ảnh màu RGB có $c_i = 3$ kênh đầu vào và mỗi tầng CNN tạo $c_o$ bản đồ đặc trưng bằng bộ kernel 4 chiều kích thước $c_o \\times c_i \\times k_h \\times k_w$. **Tích chập $1\\times 1$** đóng vai trò MLP chia sẻ trên từng pixel để trộn thông tin giữa các kênh, còn **Max / Average Pooling** làm giảm độ nhạy với dịch chuyển nhỏ của ảnh và thu gọn độ phân giải không gian.',
      p1En: 'Multi-channel convolutions apply a 4D kernel $(c_o, c_i, k_h, k_w)$; $1\\times 1$ convolutions mix cross-channel features pointwise, while **Max/Average Pooling** provides local translation invariance and spatial downsampling.',
      code: `c_in, c_out, kh, kw = 64, 128, 3, 3
params_3x3 = c_in * c_out * kh * kw
params_1x1 = c_in * c_out * 1 * 1
print("Conv 3x3 params:", params_3x3, "| Conv 1x1 params:", params_1x1)`,
      output: `Conv 3x3 params: 73728 | Conv 1x1 params: 8192`,
      summary: 'Số kênh biểu diễn chiều sâu ngữ nghĩa (nhiều bộ lọc song song), còn tầng Pooling/Stride giảm kích thước không gian theo chiều sâu mạng.',
      summaryEn: 'Channels expand semantic richness while strided convolutions and pooling progressively trade spatial resolution for receptive field.'
    },
    {
      part: 'part-6', num: '6.6', core: true, tag: 'D2L 6.6 · LeNet (Slide Mẫu)',
      title: 'LeNet (Kiến trúc CNN kinh điển)', titleEn: 'LeNet',
      secTitle: 'Bộ mã hóa tích chập LeNet-5 và So sánh trực tiếp với MLP trên Fashion-MNIST',
      secTitleEn: 'The LeNet Architecture: Convolutional Encoder + Dense Head vs. Flattened MLP',
      p1: 'Theo đúng tài liệu và bộ slide `lenet.pptx`, **LeNet** (Yann LeCun, 1998) chia làm hai phần rõ rệt: (1) **Convolutional Encoder** gồm 2 khối `Conv2d → Sigmoid/ReLU → AvgPool2d` (`1×28×28 → padding 2 → 6×28×28 → 6×14×14 → 16×10×10 → 16×5×5`) giúp trao đổi độ phân giải không gian lấy số kênh ngữ nghĩa; (2) **Dense Head** gồm 3 tầng tuyến tính `400 → 120 → 84 → 10`.',
      p1En: 'Following `lenet.pptx`, **LeNet** splits into a two-block **convolutional encoder** (`Conv(6, 5×5, pad=2) → AvgPool(2) → Conv(16, 5×5) → AvgPool(2)`) trading spatial resolution for channels, followed by a 3-layer **dense head** (`400 → 120 → 84 → 10`).',
      p2: 'So với MLP Chương 4 duỗi phẳng ảnh $28\\times 28$ thành vector 784 chiều (tốn ~203.000 tham số nhưng phá hủy cấu trúc không gian 2D), **LeNet** chỉ dùng **~61.700 tham số** (ít hơn 3,3×) nhờ chia sẻ trọng số tích chập và đạt độ chính xác cao vượt trội trên Fashion-MNIST!',
      p2En: 'Compared to a flattened MLP (~203K parameters that discard 2D spatial locality), **LeNet** uses only **~61.7K parameters** (3.3× fewer) via weight sharing while achieving superior Fashion-MNIST accuracy.',
      code: `# Theo dõi chính xác kích thước tensor và số tham số qua từng tầng LeNet
p_conv1 = 6 * 1 * 5 * 5 + 6
p_conv2 = 16 * 6 * 5 * 5 + 16
p_fc1 = 400 * 120 + 120
p_fc2 = 120 * 84 + 84
p_fc3 = 84 * 10 + 10
print("Conv encoder params:", p_conv1 + p_conv2, "| Dense head params:", p_fc1 + p_fc2 + p_fc3, "| Total LeNet:", p_conv1+p_conv2+p_fc1+p_fc2+p_fc3)`,
      output: `Conv encoder params: 2572 | Dense head params: 59134 | Total LeNet: 61706`,
      refCode: `import torch.nn as nn
LeNet = nn.Sequential(
    nn.LazyConv2d(6, kernel_size=5, padding=2), nn.Sigmoid(),
    nn.AvgPool2d(kernel_size=2, stride=2),
    nn.LazyConv2d(16, kernel_size=5), nn.Sigmoid(),
    nn.AvgPool2d(kernel_size=2, stride=2),
    nn.Flatten(),
    nn.LazyLinear(120), nn.Sigmoid(),
    nn.LazyLinear(84), nn.Sigmoid(),
    nn.LazyLinear(10))`,
      summary: 'LeNet đặt nền móng thiết kế cho mọi mạng CNN hiện đại: giảm dần kích thước $(H, W)$ đồng thời tăng dần số kênh $C$ qua từng khối tích chập + gộp.',
      summaryEn: 'LeNet established the enduring CNN template: shrinking spatial dimensions while expanding channel depth across blocks.'
    },

    /* ==================== CHƯƠNG 7 BỔ SUNG: MODERN CNN (7.3 – 7.8) ==================== */
    {
      part: 'part-7', num: '7.3', core: true, tag: 'D2L 7.3 · Normalization',
      title: 'Tầng chuẩn hóa (BatchNorm, LayerNorm, RMSNorm)', titleEn: 'Normalization Layers',
      p1: '**Batch Normalization** chuẩn hóa từng kênh theo trung bình và phương sai mini-batch (Phương trình (7.3.1)), giúp tăng tốc hội tụ và cho phép dùng tốc độ học lớn hơn trên CNN. Với mô hình chuỗi và Transformer nơi batch nhỏ hoặc độ dài thay đổi, **LayerNorm** và **RMSNorm** chuẩn hóa theo chiều đặc trưng của từng token độc lập.',
      p1En: '**BatchNorm** normalizes each channel across the mini-batch (Equation 7.3.1) for CNNs, while **LayerNorm** and **RMSNorm** normalize per-token features independently in Transformers and LLMs.',
      eq1: '\\mathrm{BN}(\\mathbf{x}) = \\boldsymbol{\\gamma} \\odot \\frac{\\mathbf{x} - \\hat{\\boldsymbol{\\mu}}_{\\mathcal{B}}}{\\sqrt{\\hat{\\boldsymbol{\\sigma}}_{\\mathcal{B}}^2 + \\epsilon}} + \\boldsymbol{\\beta}.',
      summary: 'BatchNorm thống trị thị giác máy tính (CNN), còn LayerNorm/RMSNorm là trụ cột ổn định huấn luyện của Transformer và LLM.',
      summaryEn: 'BatchNorm excels in CNNs, whereas LayerNorm and RMSNorm stabilize Transformer and LLM training.'
    },
    {
      part: 'part-7', num: '7.4', core: true, tag: 'D2L 7.4 · ResNet',
      title: 'Mạng phần dư (ResNet và DenseNet)', titleEn: 'Residual Networks',
      p1: 'Thêm tầng vào mạng thường có thể làm *tăng* ngay cả sai số huấn luyện (vấn đề thoái hóa) nếu lớp hàm lớn hơn không chứa lớp hàm nhỏ hơn (**Nested Function Classes**). **ResNet** giải quyết bằng kết nối tắt $\\mathbf{y} = f(\\mathbf{x}) + \\mathbf{x}$ (Hình 7.4.1), giúp tầng dễ dàng học ánh xạ đồng nhất $f(\\mathbf{x}) = 0$ và mở đường cao tốc gradient trực tiếp về các tầng đầu.',
      p1En: '**ResNet** ensures nested function classes via skip connections $\\mathbf{y} = f(\\mathbf{x}) + \\mathbf{x}$ (Figure 7.4.1), making identity mappings trivial to learn and providing unimpeded gradient highways.',
      svg: 'resnet-block', cap: 'Hình 7.4.1: Khối tích chập thường so với Khối phần dư (Residual Block) với đường tắt đồng nhất $+\\mathbf{x}$.', capEn: 'Figure 7.4.1: Plain block versus Residual block with identity shortcut $+\\mathbf{x}$.',
      summary: 'Kết nối phần dư là một trong những phát minh có sức ảnh hưởng lớn nhất lịch sử Học sâu, xuất hiện từ ResNet đến mọi khối Transformer.',
      summaryEn: 'Residual connections are foundational across deep learning, from deep ConvNets to every modern Transformer block.'
    },
    {
      part: 'part-7', num: '7.5', core: false, tag: 'D2L 7.5 · EfficientNet',
      title: 'Mạng tích chập hiệu quả (MobileNet và EfficientNet)', titleEn: 'Efficient Convnets',
      p1: 'Để chạy CNN thời gian thực trên điện thoại và thiết bị biên, **MobileNet** tách tích chập chuẩn thành **Depthwise Convolution** (lọc không gian từng kênh riêng) + **Pointwise $1\\times 1$ Convolution** (trộn kênh), giảm FLOPs tới **8–9 lần** (Phương trình (7.5.1)). **EfficientNet** tiếp tục áp dụng **Compound Scaling** tăng cân đối cả độ sâu, độ rộng và độ phân giải ảnh.',
      p1En: '**MobileNet** factorizes standard convolutions into depthwise + pointwise $1\\times 1$ layers, cutting FLOPs by 8–9× (Equation 7.5.1), while **EfficientNet** scales depth, width, and resolution jointly.',
      eq1: '\\frac{\\text{FLOPs}_{\\text{DSC}}}{\\text{FLOPs}_{\\text{Conv}}} = \\frac{1}{c_o} + \\frac{1}{k^2} \\approx \\frac{1}{9} \\;\\; (k = 3).',
      code: `c_in, c_out, k = 64, 128, 3
std_cost = c_in * c_out * k * k
dsc_cost = c_in * k * k + c_in * c_out
print("Standard Conv ops:", std_cost, "| Depthwise-Separable ops:", dsc_cost, "| Speedup:", std_cost / dsc_cost)`,
      output: `Standard Conv ops: 73728 | Depthwise-Separable ops: 8768 | Speedup: 8.408759`,
      summary: 'Tích chập tách chiều sâu (Depthwise Separable Conv) và cổ chai đảo ngược (Inverted Residual) là tiêu chuẩn cho thị giác máy tính di động.',
      summaryEn: 'Depthwise-separable convolutions and inverted residuals power modern mobile and edge vision models.'
    },
    {
      part: 'part-7', num: '7.6', core: false, tag: 'D2L 7.6 · Training Recipes',
      title: 'Công thức huấn luyện hiện đại cho mạng tích chập', titleEn: 'Modern Training Recipes for Convnets',
      p1: 'Cùng một kiến trúc ResNet-50 năm 2015 tăng độ chính xác Top-1 ImageNet từ 76% lên hơn **80%** chỉ nhờ nâng cấp **công thức huấn luyện hiện đại**: AdamW, Cosine Annealing có Warmup, **Label Smoothing**, **Mixup / CutMix**, **RandAugment**, Stochastic Depth (DropPath) và EMA (Exponential Moving Average) của trọng số.',
      p1En: 'Modern recipes—AdamW, cosine warmup, **Label Smoothing**, **Mixup/CutMix**, **RandAugment**, Stochastic Depth, and weight EMA—boost a 2015 ResNet-50 by +4% Top-1 ImageNet accuracy without changing a single layer.',
      summary: 'Công thức tối ưu hóa và tăng cường dữ liệu hiện đại đóng góp hiệu năng lớn không kém cải tiến kiến trúc mạng.',
      summaryEn: 'Training recipes and strong regularizers contribute as much accuracy as architectural innovations.'
    },
    {
      part: 'part-7', num: '7.7', core: false, tag: 'D2L 7.7 · ConvNeXt',
      title: 'ConvNeXt: hiện đại hóa ResNet từng bước', titleEn: 'ConvNeXt: Modernizing a ResNet Step by Step',
      p1: '**ConvNeXt** (Liu et al., 2022) chứng minh mạng thuần tích chập vẫn cạnh tranh sòng phẳng với Swin Transformer bằng cách hiện đại hóa ResNet theo 5 bước: stem "patchify" $4\\times 4$ stride 4, tỷ lệ tầng `3:3:9:3`, **Depthwise Conv kernel lớn $7\\times 7$**, cổ chai đảo ngược (Inverted Bottleneck), thay ReLU/BN bằng **GELU + LayerNorm**.',
      p1En: '**ConvNeXt** modernizes ResNet step by step—patchify stem, 7×7 depthwise convolutions, inverted bottlenecks, GELU, and LayerNorm—matching Vision Transformers with pure convolutions.',
      summary: 'ConvNeXt chứng minh nhiều lợi thế tưởng của Transformer thực chất đến từ thiết kế vĩ mô (macro design), kernel lớn và công thức huấn luyện hiện đại.',
      summaryEn: 'ConvNeXt reveals that macro design, large depthwise kernels, and modern recipes explain much of ViT\'s performance.'
    },
    {
      part: 'part-7', num: '7.8', core: false, tag: 'D2L 7.8 · RegNet',
      title: 'Không gian thiết kế mạng tích chập (RegNet)', titleEn: 'Convolutional Network Design Spaces',
      p1: 'Thay vì tối ưu thủ công một kiến trúc đơn lẻ, **AnyNet → RegNet** khảo sát phân phối của cả một **không gian thiết kế** (độ sâu, độ rộng, tỷ lệ cổ chai, kích thước nhóm) và rút ra quy luật đơn giản: độ rộng kênh nên tăng tuyến tính mượt mà theo độ sâu mạng.',
      p1En: 'Rather than hand-tuning single models, **RegNet** analyzes distributions over architectural design spaces, discovering simple quantized linear width-scaling laws across stages.',
      summary: 'Tối ưu hóa không gian thiết kế giúp tìm ra họ mô hình dễ mở rộng từ thiết bị di động tới máy chủ đám mây.',
      summaryEn: 'Design-space exploration uncovers scalable model families spanning mobile to server compute regimes.'
    },

    /* ==================== CHƯƠNG 8 BỔ SUNG: SEQUENCE và LANGUAGE MODELS (8.4 – 8.6) ==================== */
    {
      part: 'part-8', num: '8.4', core: true, tag: 'D2L 8.3 · Language Models (Slide Mẫu)',
      title: 'Mô hình ngôn ngữ thống kê và n-Gram', titleEn: 'Language Models and Statistical n-Grams',
      secTitle: 'Quy tắc dây chuyền xác suất, Cắt cụt Markov n-Gram và Bức tường độ thưa (Sparsity Wall)',
      secTitleEn: 'Chain-Rule Factorization, Markov Truncation and The Sparsity Wall',
      p1: 'Theo đúng tài liệu và bộ slide `language-model.pptx`, **Mô hình ngôn ngữ (Language Model)** ước lượng xác suất đồng thời của một chuỗi token $x_1,\\dots,x_T$ bằng quy tắc dây chuyền (Phương trình (8.4.1)). Vì không gian tiền tố bùng nổ theo hàm mũ ($|\\mathcal{V}|^T$ — chỉ với $|\\mathcal{V}| = 1024$ và $T = 10$ đã vượt $10^{30}$ chuỗi), mô hình **n-Gram** áp dụng giả thiết Markov bậc $n-1$ chỉ phụ thuộc $n-1$ token liền trước:',
      p1En: 'Following `language-model.pptx`, a **Language Model** factorizes joint sequence probability via the chain rule (Equation 8.4.1). To avoid exponential prefix explosion ($|\\mathcal{V}|^T$), **n-gram models** apply $(n-1)$-order Markov truncation:',
      eq1: 'P(x_1, \\dots, x_T) = \\prod_{t=1}^{T} P(x_t \\mid x_1, \\dots, x_{t-1}) \\approx \\prod_{t=1}^{T} P(x_t \\mid x_{t-n+1}, \\dots, x_{t-1}).',
      p2: 'Tuy nhiên, bảng đếm n-Gram vấp phải **Bức tường độ thưa (Sparsity Wall)** và **Ảo giác ghi nhớ (Memorization Illusion)**: khi $n$ tăng lên 4–5, hầu hết chuỗi ngữ cảnh mới trên tập kiểm thử có số đếm bằng $0$ (khiến Perplexity $\\to \\infty$), trong khi mẫu sinh ra lại sao chép nguyên văn dữ liệu huấn luyện! Chính bế tắc này thúc đẩy bước nhảy vọt sang mô hình ngôn ngữ nơ-ron (RNN & Transformer) biểu diễn ngữ cảnh trong không gian vector liên tục.',
      p2En: 'Count-based n-grams hit the **Sparsity Wall** and **Memorization Illusion**: at higher $n$, unseen test contexts suffer zero counts while generated samples copy training passages verbatim—motivating neural language models (RNNs and Transformers).',
      code: `vocab = 1024
for n in [1, 2, 3, 4]:
    print("n-gram order n =", n, "| Possible contexts |V|^(n-1) =", vocab ** (n - 1))`,
      output: `n-gram order n = 1 | Possible contexts |V|^(n-1) = 1\nn-gram order n = 2 | Possible contexts |V|^(n-1) = 1024\nn-gram order n = 3 | Possible contexts |V|^(n-1) = 1048576\nn-gram order n = 4 | Possible contexts |V|^(n-1) = 1073741824`,
      summary: 'Mô hình ngôn ngữ n-Gram giúp hiểu bản chất phân phối chuỗi và Perplexity, đồng thời cho thấy lý do bắt buộc phải dùng biểu diễn liên tục của mạng nơ-ron.',
      summaryEn: 'Statistical n-grams illuminate chain-rule modeling and perplexity while exposing the sparsity bottleneck solved by neural LMs.'
    },
    {
      part: 'part-8', num: '8.5', core: false, tag: 'D2L 8.5 · BPTT',
      title: 'Lan truyền ngược qua thời gian (BPTT)', titleEn: 'Backpropagation Through Time',
      p1: 'Khi khai triển RNN theo $T$ bước thời gian, đạo hàm $\\frac{\\partial \\mathbf{h}_T}{\\partial \\mathbf{h}_1}$ chứa lũy thừa ma trận $\\mathbf{W}_{hh}^{T-1}$ (Phương trình (8.5.1)). Nếu trị riêng lớn nhất $< 1$, gradient **triệt tiêu** (quên ngữ cảnh xa); nếu $> 1$, gradient **bùng nổ** — khắc phục bằng **Gradient Clipping** $\\mathbf{g} \\leftarrow \\min(1, \\theta/\\|\\mathbf{g}\\|)\\mathbf{g}$ và **Truncated BPTT**.',
      p1En: 'Unrolling RNNs over $T$ steps multiplies gradients by $\\mathbf{W}_{hh}^{T-1}$ (Equation 8.5.1), causing vanishing or exploding gradients mitigated by **Gradient Clipping** and **Truncated BPTT**.',
      eq1: '\\frac{\\partial \\mathbf{h}_t}{\\partial \\mathbf{w}_h} = \\frac{\\partial f}{\\partial \\mathbf{w}_h} + \\sum_{i=1}^{t-1} \\left(\\prod_{j=i+1}^{t} \\frac{\\partial \\mathbf{h}_j}{\\partial \\mathbf{h}_{j-1}}\\right) \\frac{\\partial f(\\mathbf{x}_i, \\mathbf{h}_{i-1}, \\mathbf{w}_h)}{\\partial \\mathbf{w}_h}.',
      summary: 'Cắt chuẩn gradient xử lý bùng nổ gradient tức thời, còn kiến trúc có cổng (LSTM/GRU) và cơ chế Attention xử lý triệt tiêu gradient dài hạn.',
      summaryEn: 'Gradient clipping cures exploding gradients, while gating (LSTM/GRU) and Attention overcome vanishing long-range gradients.'
    },
    {
      part: 'part-8', num: '8.6', core: true, tag: 'D2L 8.6 · Decoding',
      title: 'Giải mã và sinh văn bản', titleEn: 'Decoding and Generation',
      p1: 'Từ phân phối dự đoán token kế tiếp $P(x_t \\mid x_{<t})$, chiến lược giải mã quyết định chất lượng văn bản sinh ra: **Greedy Search** (chọn $\\arg\\max$ — nhanh nhưng dễ lặp), **Beam Search** (giữ $k$ chuỗi xác suất cao nhất), và lấy mẫu ngẫu nhiên có kiểm soát bằng **Temperature $\\tau$** (Phương trình (8.6.1)), **Top-$k$** và **Nucleus Sampling (Top-$p$)**.',
      p1En: 'Decoding strategies govern text fluency and diversity: **Greedy Search**, **Beam Search**, **Temperature scaling $\\tau$** (Equation 8.6.1), **Top-$k$**, and **Top-$p$ (Nucleus) Sampling**.',
      eq1: 'P_\\tau(x_t = i \\mid x_{<t}) = \\frac{\\exp(z_i / \\tau)}{\\sum_j \\exp(z_j / \\tau)}.',
      code: `import torch
logits = torch.tensor([2.0, 1.0, 0.1])
for tau in [0.5, 1.0, 2.0]:
    p = torch.exp(logits / tau) / torch.exp(logits / tau).sum()
    print("Temperature", tau, "-> probs:", p)`,
      output: `Temperature 0.5 -> probs: tensor([0.8634, 0.1168, 0.0193])\nTemperature 1.0 -> probs: tensor([0.6590, 0.2424, 0.0986])\nTemperature 2.0 -> probs: tensor([0.4835, 0.2933, 0.1870])`,
      summary: 'Nhiệt độ $\\tau < 1$ làm phân phối nhọn và chắc chắn hơn; $\\tau > 1$ tăng độ sáng tạo; Top-$p$ cắt đuôi nhiễu động theo từng ngữ cảnh.',
      summaryEn: 'Lower temperature sharpens predictions, higher temperature increases diversity, and Top-$p$ adaptively prunes low-probability tails.'
    },

    /* ==================== CHƯƠNG 9 BỔ SUNG: OPTIMIZATION (9.2 – 9.11) ==================== */
    {
      part: 'part-9', num: '9.2', core: false, tag: 'D2L 9.2 · Minibatch SGD',
      title: 'Hạ gradient ngẫu nhiên và theo minibatch', titleEn: 'Stochastic and Minibatch Gradient Descent',
      p1: 'Mini-batch SGD cân bằng giữa hiệu năng nhân ma trận vector hóa trên GPU và nhiễu ngẫu nhiên giúp thoát cực tiểu xấu. Xem phân tích toán học đầy đủ tại [Mục 23.4](#/lesson/d2l-23-4).',
      p1En: 'Minibatch SGD balances GPU vectorization efficiency against stochastic noise; see full analysis in [Section 23.4](#/lesson/d2l-23-4).',
      summary: 'Kích thước lô vừa phải khai thác trọn vẹn nhân ma trận song song GPU trong khi vẫn duy trì độ khái quát tốt.',
      summaryEn: 'Well-chosen minibatches maximize GPU throughput while preserving strong generalization.'
    },
    {
      part: 'part-9', num: '9.3', core: false, tag: 'D2L 9.3 · Test Models',
      title: 'Hai mô hình thử nghiệm tối ưu hóa', titleEn: 'Two Test Models',
      p1: 'Để so sánh công bằng các bộ tối ưu (SGD, Momentum, AdamW, Muon), D2L sử dụng hai bài kiểm chuẩn xuyên suốt: (1) hàm bậc hai điều kiện xấu (kiểm tra hành vi độ cong) và (2) huấn luyện mạng nơ-ron thực tế trên dữ liệu ảnh/ngôn ngữ.',
      p1En: 'D2L benchmarks optimizers systematically on both ill-conditioned quadratics and real deep neural networks to separate curvature effects from stochastic noise.',
      summary: 'Một bộ tối ưu tốt phải đồng thời vượt qua thung lũng điều kiện xấu lẫn nhiễu mini-batch cao.',
      summaryEn: 'Strong optimizers must handle both anisotropic curvature and high stochastic gradient noise.'
    },
    {
      part: 'part-9', num: '9.4', core: false, tag: 'D2L 9.4 · Momentum',
      title: 'Động lượng (Momentum và Nesterov)', titleEn: 'Momentum',
      p1: 'Động lượng tích lũy trung bình trượt hàm mũ của gradient quá khứ ($\\beta \\approx 0.9$), triệt tiêu dao động ngược chiều qua hai vách thung lũng đồng thời tăng tốc dọc theo đáy thung lũng. **Nesterov Accelerated Gradient** tính gradient tại vị trí "nhìn trước" $\\mathbf{x}_t - \\eta\\beta\\mathbf{v}_{t-1}$.',
      p1En: 'Momentum accumulates an exponential moving average of gradients to damp transverse oscillations and accelerate along flat directions; Nesterov evaluates the gradient at the lookahead point.',
      summary: 'Động lượng đạt tốc độ hội tụ tối ưu $O(1/t^2)$ trên hàm lồi trơn và là thành phần cốt lõi trong cả SGD lẫn Adam.',
      summaryEn: 'Momentum achieves optimal $O(1/t^2)$ convex convergence and powers both SGD+M and Adam.'
    },
    {
      part: 'part-9', num: '9.5', core: true, tag: 'D2L 9.5 · Adam and AdamW',
      title: 'Adam và AdamW', titleEn: 'Adam and AdamW',
      p1: '**AdamW** kết hợp mô-men bậc 1, chuẩn hóa theo căn bậc hai mô-men bậc 2 và suy giảm trọng số tách rời (decoupled weight decay). Chi tiết công thức cập nhật và code kiểm chứng nằm tại [Mục 9.1](#/lesson/bai-12b) và [Mục 23.5](#/lesson/d2l-23-5).',
      p1En: '**AdamW** combines first/second moment estimates with decoupled weight decay, detailed in [Section 9.1](#/lesson/bai-12b) and [Section 23.5](#/lesson/d2l-23-5).',
      summary: 'AdamW là bộ tối ưu mặc định tin cậy nhất cho Transformer, Vision Transformer và Diffusion Models.',
      summaryEn: 'AdamW is the default workhorse optimizer for Transformers, ViTs, and Diffusion models.'
    },
    {
      part: 'part-9', num: '9.6', core: true, tag: 'D2L 9.6 · Muon',
      title: 'Bộ tối ưu Muon (MomentUm Orthogonalized)', titleEn: 'Muon',
      p1: '**Muon** là bộ tối ưu thế hệ mới dành cho các ma trận trọng số 2D của tầng ẩn: thay vì chia từng phần tử như Adam, Muon **trực giao hóa ma trận động lượng $\\mathbf{M}_t$** bằng phép lặp **Newton–Schulz** (Phương trình (9.6.1)) để đưa toàn bộ giá trị suy biến của bước cập nhật về $1$ — giúp cập nhật đồng đều mọi phương phổ và huấn luyện LLM nhanh hơn AdamW đáng kể!',
      p1En: '**Muon** orthogonalizes 2D hidden-layer momentum matrices $\\mathbf{M}_t$ via fast **Newton–Schulz iterations** (Equation 9.6.1), equalizing singular values across all directions for faster LLM convergence than AdamW.',
      eq1: '\\mathbf{U}_t = \\mathrm{NewtonSchulz}_5(\\mathbf{M}_t) \\approx \\mathbf{U}\\mathbf{V}^{\\top} \\;\\;(\\text{khi } \\mathbf{M}_t = \\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^{\\top}), \\qquad \\mathbf{W}_{t+1} = \\mathbf{W}_t - \\eta \\mathbf{U}_t.',
      summary: 'Muon khai thác cấu trúc ma trận của trọng số mạng sâu thay vì xem chúng như vector phẳng, mở ra hướng tối ưu hóa theo chuẩn phổ hiệu quả cao.',
      summaryEn: 'Muon exploits matrix geometry via spectral orthogonalization, delivering state-of-the-art efficiency on modern Transformer training.'
    },
    {
      part: 'part-9', num: '9.7', core: false, tag: 'D2L 9.7 · LR Schedules',
      title: 'Lịch tốc độ học (Warmup, Cosine và WSD)', titleEn: 'Schedules',
      p1: 'Lịch tốc độ học gồm giai đoạn **Linear Warmup** (ổn định phương sai Adam ở các bước đầu) theo sau bởi **Cosine Annealing** (Phương trình (9.7.1)) hoặc **WSD (Warmup–Stable–Decay)** cho phép tiếp tục huấn luyện LLM mà không cần cố định trước tổng số bước.',
      p1En: 'Modern schedules pair **Linear Warmup** with **Cosine Annealing** (Equation 9.7.1) or **Warmup–Stable–Decay (WSD)** for flexible continual pretraining.',
      eq1: '\\eta_t = \\eta_{\\min} + \\frac{1}{2}(\\eta_{\\max} - \\eta_{\\min})\\left(1 + \\cos\\!\\left(\\frac{\\pi t}{T}\\right)\\right).',
      summary: 'Warmup + Cosine / WSD decay giúp đạt hội tụ ổn định và hạ sâu mức mất mát cuối kỳ.',
      summaryEn: 'Warmup followed by Cosine or WSD decay stabilizes early training and lowers final validation loss.'
    },
    {
      part: 'part-9', num: '9.8', core: false, tag: 'D2L 9.8 · Batch Size',
      title: 'Kích thước batch và Critical Batch Size', titleEn: 'Batch Size',
      p1: 'Khi tăng kích thước lô $B$, thời gian tính giảm tuyến tính cho tới ngưỡng **Critical Batch Size** $B_{\\text{crit}}$ (xác định bởi tỉ số nhiễu gradient). Vượt quá $B_{\\text{crit}}$, tăng $B$ không giảm thêm số bước cập nhật và ta cần điều chỉnh tốc độ học theo quy tắc căn bậc hai ($\\eta \\propto \\sqrt{B}$ cho Adam) hoặc tuyến tính ($\\eta \\propto B$ cho SGD).',
      p1En: 'Increasing batch size speeds up training up to the **Critical Batch Size** $B_{\\text{crit}}$; beyond it, step counts plateau and learning rates scale as $\\sqrt{B}$ (Adam) or linearly (SGD).',
      summary: 'Critical Batch Size đo giới hạn song song hóa dữ liệu hiệu quả của một bài toán huấn luyện.',
      summaryEn: 'The critical batch size defines the practical limit of pure data-parallel scaling.'
    },
    {
      part: 'part-9', num: '9.9', core: false, tag: 'D2L 9.9 · μP Scaling',
      title: 'Mở rộng quy mô (μP · Maximal Update Parametrization)', titleEn: 'Scaling Up',
      p1: '**$\\mu$P (Maximal Update Parametrization)** chuẩn hóa quy luật co giãn của khởi tạo và tốc độ học theo độ rộng mạng $n$ sao cho tốc độ học tối ưu tìm được trên mô hình nhỏ (40M tham số) **chuyển giao trực tiếp (zero-shot transfer)** sang mô hình khổng lồ (10B+ tham số) mà không phải tinh chỉnh lại!',
      p1En: '**$\\mu$P (Maximal Update Parametrization)** scales initialization and learning rates with width $n$ so hyperparameters tuned on small proxy models transfer zero-shot to massive models.',
      summary: '$\\mu$P tiết kiệm hàng triệu đô la chi phí dò siêu tham số khi mở rộng quy mô mô hình nền tảng.',
      summaryEn: '$\\mu$P enables zero-shot hyperparameter transfer from small proxy networks to frontier-scale models.'
    },
    {
      part: 'part-9', num: '9.10', core: false, tag: 'D2L 9.10 · Practice',
      title: 'Thực hành tối ưu hóa và Đọc thêm (9.10–9.11)', titleEn: 'Optimization Practice and Further Reading',
      p1: 'Bảng kiểm thực hành tối ưu hóa: (1) Kiểm tra quá khớp thành công trên 1 mini-batch nhỏ trước; (2) Dùng AdamW (`betas=(0.9, 0.95)`, `wd=0.1`) + Warmup + Cosine/WSD + Gradient Clipping `1.0`; (3) Theo dõi chuẩn gradient và mức loss trên thang log.',
      p1En: 'Practical checklist: overfit a single batch first, default to AdamW + warmup + cosine/WSD + grad clipping `1.0`, and monitor gradient norms and activation scales.',
      summary: 'Chẩn đoán có hệ thống (1-batch overfit, theo dõi grad norm) giải quyết 90% lỗi huấn luyện không hội tụ.',
      summaryEn: 'Systematic diagnostics (single-batch overfit and gradient-norm monitoring) resolve most training failures.'
    },

    /* ==================== CHƯƠNG 10 BỔ SUNG: ATTENTION (10.3 – 10.8) ==================== */
    {
      part: 'part-10', num: '10.3', core: true, tag: 'D2L 10.3 · Multi-Head',
      title: 'Tự chú ý và chú ý đa đầu (Multi-Head Self-Attention)', titleEn: 'Self-Attention and Multiple Heads',
      p1: '**Multi-Head Self-Attention** chiếu cùng một chuỗi $\\mathbf{X}$ qua $h$ không gian con độc lập $(\\mathbf{W}_i^Q, \\mathbf{W}_i^K, \\mathbf{W}_i^V)$ (Phương trình (10.3.1)), cho phép mỗi đầu (head) chuyên biệt hóa vào một loại quan hệ khác nhau (cú pháp gần, đồng tham chiếu xa, quan hệ ngữ nghĩa) rồi ghép nối lại.',
      p1En: '**Multi-Head Self-Attention** projects $\\mathbf{X}$ into $h$ parallel subspaces (Equation 10.3.1), allowing different heads to attend simultaneously to local syntax, long-range coreference, and semantic relations.',
      eq1: '\\mathrm{MultiHead}(\\mathbf{Q}, \\mathbf{K}, \\mathbf{V}) = \\mathrm{Concat}(\\mathrm{head}_1, \\dots, \\mathrm{head}_h)\\mathbf{W}^O.',
      summary: 'Chú ý đa đầu giữ nguyên chi phí tính toán tương đương 1 đầu lớn nhưng tăng mạnh khả năng biểu diễn song song.',
      summaryEn: 'Multi-head attention matches single-head FLOPs while capturing diverse relational patterns in parallel.'
    },
    {
      part: 'part-10', num: '10.4', core: true, tag: 'D2L 10.4 · RoPE and Positional',
      title: 'Thông tin vị trí (Sinusoidal, ALiBi và RoPE)', titleEn: 'Positional Information',
      p1: 'Vì Self-Attention bất biến theo hoán vị thứ tự token, ta cần mã hóa vị trí: từ **Sinusoidal** cộng vào đầu vào (Transformer 2017), **ALiBi** trừ độ lệch tuyến tính vào điểm chú ý, cho đến **RoPE (Rotary Positional Embedding)** xoay cặp tọa độ của $\\mathbf{q}_m, \\mathbf{k}_n$ góc $m\\theta, n\\theta$ để tích vô hướng chỉ phụ thuộc khoảng cách tương đối $m - n$ (Phương trình (10.4.1)).',
      p1En: 'Self-Attention is permutation-equivariant and requires positional encoding: **Sinusoidal**, **ALiBi**, and **RoPE** (Equation 10.4.1), which rotates $\\mathbf{q}_m, \\mathbf{k}_n$ so their dot product depends purely on relative offset $m - n$.',
      eq1: '(\\mathbf{R}_m \\mathbf{q}_m)^{\\top}(\\mathbf{R}_n \\mathbf{k}_n) = \\mathbf{q}_m^{\\top}\\mathbf{R}_{n-m}\\mathbf{k}_n.',
      summary: 'RoPE là tiêu chuẩn mã hóa vị trí của hầu hết mọi LLM hiện đại nhờ tính tương đối sạch đẹp và hỗ trợ kéo dài ngữ cảnh.',
      summaryEn: 'RoPE is the standard positional encoding in modern LLMs due to clean relative-distance geometry and context-length extrapolation.'
    },
    {
      part: 'part-10', num: '10.5', core: false, tag: 'D2L 10.5 · FlashAttention',
      title: 'Chi phí tính toán của cơ chế chú ý và FlashAttention', titleEn: 'The Cost of Attention',
      p1: 'Ma trận chú ý $\\mathbf{Q}\\mathbf{K}^\\top$ có kích thước $L \\times L$, đòi hỏi $O(L^2)$ bộ nhớ HBM nếu lưu tường minh. **FlashAttention** chia $\\mathbf{Q}, \\mathbf{K}, \\mathbf{V}$ thành từng khối nhỏ nằm gọn trong bộ nhớ **SRAM** siêu nhanh trên chip và tính **Online Softmax** theo khối, tính chính xác 100% phép chú ý với chỉ **$O(L)$ bộ nhớ** và nhanh gấp 2–4×.',
      p1En: 'Materializing the $L \\times L$ attention matrix costs $O(L^2)$ HBM memory. **FlashAttention** tiles $\\mathbf{Q}, \\mathbf{K}, \\mathbf{V}$ in fast on-chip SRAM with online softmax, computing exact attention in $O(L)$ memory and 2–4× faster.',
      summary: 'FlashAttention tối ưu theo phần cứng (IO-aware), giải quyết nút cổ chai băng thông bộ nhớ mà không xấp xỉ kết quả toán học.',
      summaryEn: 'FlashAttention is an IO-aware exact algorithm eliminating HBM bottlenecks without approximation.'
    },
    {
      part: 'part-10', num: '10.6', core: false, tag: 'D2L 10.6 · Linear Attention',
      title: 'Chú ý cửa sổ trượt và chú ý tuyến tính', titleEn: 'Windowed and Linear Attention',
      p1: '**Sliding Window Attention** (Mistral) giới hạn mỗi token chỉ nhìn $W$ token gần nhất ($O(LW)$), còn **Linear Attention** thay $\\exp(\\mathbf{q}^\\top\\mathbf{k})$ bằng ánh xạ đặc trưng $\\phi(\\mathbf{q})^\\top\\phi(\\mathbf{k})$ và đổi thứ tự nhân kết hợp $\\phi(\\mathbf{Q})(\\phi(\\mathbf{K})^\\top\\mathbf{V})$ để đạt độ phức tạp $O(L d^2)$ tuyến tính theo độ dài chuỗi.',
      p1En: '**Sliding Window Attention** attends within a local span $W$, while **Linear Attention** reorders $\\phi(\\mathbf{Q})(\\phi(\\mathbf{K})^\\top\\mathbf{V})$ to achieve $O(L d^2)$ sequence complexity.',
      summary: 'Chú ý cửa sổ trượt và chú ý tuyến tính kết nối trực tiếp cơ chế Attention với mô hình hồi tiếp trạng thái (SSM).',
      summaryEn: 'Windowed and linear attention bridge Transformers directly with linear-time state-space recurrences.'
    },
    {
      part: 'part-10', num: '10.7', core: false, tag: 'D2L 10.7–10.8 · Circuits',
      title: 'Mạch chú ý (Induction Heads) và Đọc thêm', titleEn: 'Attention Circuits and Further Reading',
      p1: 'Nghiên cứu **Mechanistic Interpretability** phát hiện bên trong Transformer 2 tầng tự hình thành **Induction Heads** (đầu chú ý quy nạp): tầng 1 chép thông tin token đứng trước (`previous-token head`), tầng 2 tìm lần xuất hiện trước của token hiện tại và sao chép token kế tiếp — cơ chế cốt lõi giải thích khả năng **In-Context Learning** của LLM.',
      p1En: 'Mechanistic interpretability revealed **Induction Heads** across two attention layers (a previous-token head composing with a match-and-copy head), explaining how LLMs perform **In-Context Learning**.',
      summary: 'Cơ chế chú ý không chỉ là phép trộn trọng số mờ mà tự tổ chức thành các mạch thuật toán thực thi học trong ngữ cảnh.',
      summaryEn: 'Attention heads self-organize into algorithmic circuits such as induction heads driving in-context learning.'
    },

    /* ==================== CHƯƠNG 11 BỔ SUNG: TRANSFORMERS (11.2 – 11.4, 11.7 – 11.8) ==================== */
    {
      part: 'part-11', num: '11.2', core: true, tag: 'D2L 11.2 · GPT',
      title: 'Mô hình ngôn ngữ chỉ dùng bộ giải mã (GPT)', titleEn: 'Decoder-Only Language Models (GPT)',
      p1: 'Kiến trúc **GPT** xếp chồng $L$ khối **Pre-Norm Transformer Decoder** với mặt nạ nhân quả tam giác trên (`causal mask`), sử dụng chuẩn hóa **RMSNorm**, kích hoạt có cổng **SwiGLU** (Phương trình (11.2.1)) và mục tiêu dự đoán token kế tiếp (Next-Token Prediction) trên hàng nghìn tỷ token.',
      p1En: '**GPT** stacks $L$ **Pre-Norm** causal Transformer blocks equipped with **RMSNorm**, **SwiGLU** feed-forward layers (Equation 11.2.1), and next-token cross-entropy pretraining.',
      eq1: '\\mathrm{SwiGLU}(\\mathbf{x}) = \\big(\\mathrm{SiLU}(\\mathbf{x}\\mathbf{W}_1) \\odot (\\mathbf{x}\\mathbf{W}_3)\\big)\\mathbf{W}_2.',
      summary: 'Pre-Norm + RMSNorm + RoPE + SwiGLU là công thức kiến trúc chuẩn của thế hệ LLM hiện đại (Llama, Qwen, Gemma).',
      summaryEn: 'Pre-Norm, RMSNorm, RoPE, and SwiGLU form the canonical architecture of modern open-weights LLMs.'
    },
    {
      part: 'part-11', num: '11.3', core: true, tag: 'D2L 11.3 · GQA and MLA',
      title: 'Bộ nhớ đệm KV và các kỹ thuật thu gọn bộ đệm (MQA, GQA, MLA)', titleEn: 'The KV Cache and Cache Reduction',
      p1: 'Khi sinh văn bản dài, dung lượng **KV-Cache** phình to nhanh hơn cả trọng số mô hình và làm nghẽn băng thông bộ nhớ GPU. Các kỹ thuật nén KV-Cache gồm **MQA** (1 cặp K/V dùng chung mọi đầu Q), **GQA (Grouped-Query Attention)** (chia nhóm $g$ đầu Q chung 1 đầu KV, giảm bộ nhớ $h/g$ lần), và **MLA (Multi-Head Latent Attention)** nén K/V xuống vector ẩn chiều thấp.',
      p1En: 'Autoregressive decoding is memory-bandwidth bound by the **KV Cache**. **MQA**, **GQA (Grouped-Query Attention)**, and **MLA (Multi-Head Latent Attention)** compress KV caches by 4–16× with negligible quality loss.',
      code: `n_q_heads, n_kv_heads = 32, 8
print("GQA-8 KV Cache compression factor:", n_q_heads / n_kv_heads, "x")`,
      output: `GQA-8 KV Cache compression factor: 4.0 x`,
      summary: 'GQA và MLA giúp mở rộng cửa sổ ngữ cảnh lên hàng trăm nghìn token và tăng vọt thông lượng phục vụ LLM.',
      summaryEn: 'GQA and MLA enable long-context inference and dramatically higher serving batch sizes.'
    },
    {
      part: 'part-11', num: '11.4', core: false, tag: 'D2L 11.4 · Cross-Attention',
      title: 'Bộ mã hóa, bộ giải mã và chú ý chéo', titleEn: 'Encoders, Decoders, and Cross-Attention',
      p1: 'Trong kiến trúc **Encoder–Decoder** (dịch máy, T5, Whisper, mô hình ảnh–văn bản), bộ mã hóa xử lý đầu vào hai chiều tạo chuỗi biểu diễn $(\\mathbf{K}_{\\text{enc}}, \\mathbf{V}_{\\text{enc}})$, còn bộ giải mã dùng tầng **Cross-Attention** truy vấn từ $\\mathbf{Q}_{\\text{dec}}$ sang $(\\mathbf{K}_{\\text{enc}}, \\mathbf{V}_{\\text{enc}})$ để căn chỉnh đầu ra với đầu vào.',
      p1En: 'In **Encoder–Decoder** Transformers (T5, Whisper, multimodal models), **Cross-Attention** lets decoder queries $\\mathbf{Q}_{\\text{dec}}$ attend over encoder keys/values $(\\mathbf{K}_{\\text{enc}}, \\mathbf{V}_{\\text{enc}})$.',
      summary: 'Cross-Attention là cầu nối tự nhiên giúp hợp nhất các phương thức dữ liệu khác nhau (âm thanh→văn bản, ảnh→văn bản, văn bản→ảnh).',
      summaryEn: 'Cross-attention bridges distinct modalities across translation, ASR, vision-language, and text-to-image models.'
    },
    {
      part: 'part-11', num: '11.7', core: true, tag: 'D2L 11.7–11.8 · MoE',
      title: 'Hỗn hợp chuyên gia (Mixture of Experts · MoE) và Đọc thêm', titleEn: 'Mixture of Experts (MoE) and Further Reading',
      p1: '**Mixture of Experts (MoE)** thay thế tầng FFN dày đặc bằng $E$ mạng chuyên gia song song kèm một bộ định tuyến **Router** chỉ kích hoạt **Top-$k$ chuyên gia** (ví dụ $k=2$ trong $E=8$ hoặc $64$) cho mỗi token (Phương trình (11.7.1)). Nhờ đó mô hình đạt dung lượng tri thức khổng lồ với chi phí FLOPs mỗi token chỉ bằng một phần nhỏ!',
      p1En: '**Mixture of Experts (MoE)** replaces dense FFNs with $E$ expert FFNs and a sparse **Top-$k$ Router** (Equation 11.7.1), decoupling total parameter capacity from per-token inference FLOPs.',
      eq1: '\\mathbf{y} = \\sum_{i \\in \\mathrm{TopK}(G(\\mathbf{x}))} G(\\mathbf{x})_i \\, E_i(\\mathbf{x}), \\qquad G(\\mathbf{x}) = \\mathrm{softmax}(\\mathbf{x}\\mathbf{W}_g).',
      code: `total_experts, active_k = 8, 2
print("Active FFN compute fraction:", active_k / total_experts)`,
      output: `Active FFN compute fraction: 0.25`,
      summary: 'MoE kết hợp tổn thất cân bằng tải (load-balancing loss) giúp mở rộng năng lực LLM lên hàng trăm tỷ tham số ở chi phí suy luận tối ưu.',
      summaryEn: 'Sparse MoE with load balancing scales frontier LLMs to hundreds of billions of parameters at low active FLOPs.'
    },

    /* ==================== CHƯƠNG 12 BỔ SUNG: STATE SPACE MODELS (12.1–12.3, 12.5–12.9) ==================== */
    {
      part: 'part-12', num: '12.1', core: false, tag: 'D2L 12.1–12.2 · GRU and Seq2Seq',
      title: 'Mạng hồi tiếp có cổng (GRU/LSTM) và Học chuỗi sang chuỗi', titleEn: 'Gated Recurrent Networks and Sequence-to-Sequence',
      p1: '**GRU** (cổng đặt lại $r_t$ và cổng cập nhật $z_t$) cùng **LSTM** (ô nhớ $c_t$) điều tiết luồng thông tin qua thời gian để giữ ngữ cảnh dài, và tạo nền tảng cho khung **Sequence-to-Sequence (Encoder–Decoder)** dịch chuỗi có độ dài đầu vào và đầu ra khác nhau.',
      p1En: '**GRUs** and **LSTMs** use learned gates to regulate memory retention across long horizons, powering classical **Seq2Seq** encoder–decoder translation.',
      summary: 'Cơ chế cổng phụ thuộc đầu vào là ý tưởng tiên phong sau này được tái sinh trong Selective SSM (Mamba) và Gated DeltaNet.',
      summaryEn: 'Input-dependent gating directly inspired modern Selective SSMs (Mamba) and Gated DeltaNet.'
    },
    {
      part: 'part-12', num: '12.3', core: false, tag: 'D2L 12.3 · Parallel Scan',
      title: 'Truy hồi tuyến tính và phép quét song song (Parallel Scan)', titleEn: 'Linear Recurrences and Parallel Scans',
      p1: 'Bỏ hàm phi tuyến khỏi bước chuyển trạng thái $\\mathbf{h}_t = a_t \\mathbf{h}_{t-1} + b_t$ tạo ra **truy hồi tuyến tính có tính kết hợp**. Nhờ thuật toán **Parallel Prefix Scan (Blelloch)**, ta tính song song toàn bộ $L$ trạng thái ẩn trên GPU chỉ trong độ sâu **$O(\\log L)$** thay vì chờ tuần tự $O(L)$!',
      p1En: 'Removing nonlinearities from state transitions yields associative **linear recurrences** $\\mathbf{h}_t = a_t \\mathbf{h}_{t-1} + b_t$, computable across length $L$ in $O(\\log L)$ parallel depth via **Parallel Prefix Scan**.',
      summary: 'Tính kết hợp của phép truy hồi tuyến tính phá vỡ nút cổ chai huấn luyện tuần tự của RNN truyền thống.',
      summaryEn: 'Associativity in linear recurrences eliminates the sequential training bottleneck of classical RNNs.'
    },
    {
      part: 'part-12', num: '12.5', core: true, tag: 'D2L 12.5–12.9 · Mamba and Hybrid',
      title: 'SSM có chọn lọc (Mamba), Quy tắc Delta và Kiến trúc lai', titleEn: 'Selective SSMs (Mamba), Matrix-State, Delta Rule and Hybrids',
      p1: '**Mamba (Selective SSM)** cho phép các tham số rời rạc $(\\Delta_t, \\mathbf{B}_t, \\mathbf{C}_t)$ phụ thuộc trực tiếp vào token đầu vào $\\mathbf{x}_t$ để chọn lọc nhớ hoặc quên thông tin theo nội dung. Mở rộng hơn nữa, **Matrix-State Recurrences** và **DeltaNet (Delta Rule)** lưu trạng thái dưới dạng ma trận bộ nhớ kết hợp nhanh (fast weights), còn **Kiến trúc lai (Hybrid: Jamba / Griffin)** xen kẽ tầng SSM $O(L)$ với vài tầng Self-Attention để đạt độ chính xác truy xuất hoàn hảo.',
      p1En: '**Mamba (Selective SSM)** makes $(\\Delta_t, \\mathbf{B}_t, \\mathbf{C}_t)$ input-dependent for content-aware filtering; **DeltaNet** updates matrix states via the delta rule, and **Hybrid models** interleave SSM layers with periodic Attention layers.',
      summary: 'Kiến trúc lai SSM + Attention kết hợp tốc độ tuyến tính bộ nhớ $O(1)$ của SSM với khả năng sao chép/truy xuất chính xác của Attention.',
      summaryEn: 'Hybrid SSM–Attention architectures unite $O(1)$-state linear efficiency with exact associative recall.'
    },

    /* ==================== CHƯƠNG 13 BỔ SUNG: COMPUTATIONAL PERFORMANCE (13.1–13.4, 13.6–13.9) ==================== */
    {
      part: 'part-13', num: '13.1', core: true, tag: 'D2L 13.1–13.4 · Roofline and Compile',
      title: 'Mô hình hiệu năng Roofline, Biên dịch đồ thị và Bộ nhớ', titleEn: 'The Roofline Performance Model, Compilation and Precision',
      p1: '**Mô hình Roofline** phân loại mọi phép toán Học sâu theo **Cường độ số học (Arithmetic Intensity)** $I = \\text{FLOPs} / \\text{Bytes}$ (Phương trình (13.1.1)): phép nhân ma trận lớn bị giới hạn bởi tính toán (**Compute-bound**), còn chuẩn hóa/kích hoạt và suy luận LLM batch 1 bị giới hạn bởi băng thông bộ nhớ (**Memory-bound**). `torch.compile` hợp nhất nhiều toán tử elementwise thành một kernel duy nhất để giảm đọc/ghi HBM.',
      p1En: 'The **Roofline Model** classifies operators by **Arithmetic Intensity** $I = \\text{FLOPs}/\\text{Bytes}$ (Equation 13.1.1): large GEMMs are compute-bound while elementwise ops and batch-1 decoding are memory-bandwidth bound, mitigated by operator fusion in `torch.compile`.',
      eq1: '\\mathrm{Perf}_{\\max} = \\min\\!\\left(\\text{Peak FLOP/s},\\; I \\times \\text{Memory Bandwidth}\\right).',
      code: `peak_tflops, bw_tbps = 989.0, 3.35
ridge_point = peak_tflops / bw_tbps
print("H100 Roofline Ridge Point (FLOPs/Byte):", ridge_point)`,
      output: `H100 Roofline Ridge Point (FLOPs/Byte): 295.22388`,
      summary: 'Mọi phép toán có cường độ số học dưới điểm gãy (ridge point) của GPU đều hưởng lợi trực tiếp từ hợp nhất kernel (operator fusion) và lượng tử hóa.',
      summaryEn: 'Any kernel below the GPU ridge point benefits directly from operator fusion and lower-precision weights.'
    },
    {
      part: 'part-13', num: '13.7', core: false, tag: 'D2L 13.6–13.9 · FSDP and Case Study',
      title: 'Song song dữ liệu, Phân mảnh trạng thái (FSDP/ZeRO) và Tối ưu Transformer', titleEn: 'Data Parallelism, State Sharding (FSDP) and Optimizing a Transformer',
      p1: 'Huấn luyện mô hình $\\Psi$ tham số bằng Mixed-Precision Adam tiêu tốn khoảng **$16\\Psi$ byte** (2B trọng số BF16 + 2B gradient + 12B trạng thái Adam FP32). **FSDP / ZeRO-3** phân mảnh cả 3 thành phần này đều ra $N$ GPU; kết hợp FlashAttention, `torch.compile`, BF16 và Activation Checkpointing tạo nên quy trình tối ưu Transformer hoàn chỉnh.',
      p1En: 'Mixed-precision Adam requires ~$16\\Psi$ bytes per parameter. **FSDP / ZeRO-3** shards weights, gradients, and optimizer states across $N$ GPUs, pairing with FlashAttention, BF16, and activation checkpointing.',
      code: `params_b = 7.0
adam_mem_gb = params_b * 16.0
print("7B Adam total state (GB):", adam_mem_gb, "| Per GPU on 8xGPU FSDP (GB):", adam_mem_gb / 8.0)`,
      output: `7B Adam total state (GB): 112.0 | Per GPU on 8xGPU FSDP (GB): 14.0`,
      summary: 'FSDP + Activation Checkpointing + FlashAttention + `torch.compile` biến việc huấn luyện mô hình hàng chục tỷ tham số trở nên khả thi.',
      summaryEn: 'FSDP, activation checkpointing, FlashAttention, and `torch.compile` unlock multi-billion-parameter training.'
    },

    /* ==================== CHƯƠNG 14 BỔ SUNG: REINFORCEMENT LEARNING (14.2 – 14.9) ==================== */
    {
      part: 'part-14', num: '14.2', core: false, tag: 'D2L 14.2–14.3 · DP and TD',
      title: 'Quy hoạch động và Học sai phân thời gian (TD, SARSA, Q-Learning)', titleEn: 'Dynamic Programming and Temporal-Difference Learning',
      p1: 'Khi biết mô hình chuyển trạng thái $P(s\'\\mid s, a)$, **Quy hoạch động** giải chính xác MDP bằng **Value Iteration** và **Policy Iteration**. Khi không biết mô hình môi trường, **Học sai phân thời gian (TD Learning)** cập nhật trực tiếp từ sai số TD $\\delta_t = r_t + \\gamma V(s_{t+1}) - V(s_t)$: **SARSA** là thuật toán *on-policy*, còn **Q-Learning** là *off-policy* học trực tiếp $Q^*$.',
      p1En: 'With known dynamics, **Dynamic Programming** solves MDPs via Value/Policy Iteration; model-free **TD Learning** bootstraps from TD errors $\\delta_t$ via on-policy **SARSA** and off-policy **Q-Learning**.',
      summary: 'Bootstrapping (cập nhật ước lượng từ ước lượng kế tiếp) giúp TD Learning học trực tuyến từng bước mà không cần chờ kết thúc màn chơi.',
      summaryEn: 'TD bootstrapping learns online at every step without waiting for episode termination.'
    },
    {
      part: 'part-14', num: '14.4', core: false, tag: 'D2L 14.4–14.6 · Exploration and Control',
      title: 'Khám phá (Exploration), Học từ minh họa và Điều khiển tối ưu (LQR/MPC)', titleEn: 'Exploration, Imitation Learning and Optimal Control (LQR/MPC)',
      p1: 'Đánh đổi **Khám phá – Khai thác (Exploration vs. Exploitation)** được giải bằng $\\epsilon$-greedy, **UCB (Upper Confidence Bound)** (Phương trình (14.4.1)) và **Thompson Sampling**. Trong robot học, **Behavior Cloning / DAgger** học từ quỹ đạo chuyên gia, còn **LQR & MPC** tối ưu điều khiển liên tục theo mô hình động lực học.',
      p1En: 'Exploration vs. exploitation is governed by $\\epsilon$-greedy, **UCB** (Equation 14.4.1), and Thompson Sampling, while **Imitation Learning (DAgger)** and **LQR/MPC** address continuous robotics control.',
      eq1: 'a_t = \\arg\\max_a \\left[\\hat{Q}_t(a) + c\\sqrt{\\frac{\\ln t}{N_t(a)}}\\right].',
      summary: 'Nguyên lý lạc quan trước sự bất định (UCB) và hoạch định lại theo chân trời trượt (MPC) là trụ cột của ra quyết định tuần tự.',
      summaryEn: 'Optimism under uncertainty (UCB) and receding-horizon planning (MPC) underpin sequential decision-making.'
    },
    {
      part: 'part-14', num: '14.7', core: true, tag: 'D2L 14.7–14.9 · Policy Gradient',
      title: 'Gradient chính sách (REINFORCE), Baseline và Xấp xỉ hàm', titleEn: 'Policy Gradient, Baselines and Function Approximation',
      p1: '**Định lý Policy Gradient** (Phương trình (14.7.1)) tối ưu trực tiếp chính sách tham số hóa $\\pi_\\theta(a\\mid s)$ cho cả không gian hành động liên tục. Trừ đi một **Baseline** $b(s) = V(s)$ (tạo hàm lợi thế $A(s, a) = Q(s, a) - V(s)$) **giảm mạnh phương sai gradient mà không làm chệch kỳ vọng**.',
      p1En: 'The **Policy Gradient Theorem** (Equation 14.7.1) optimizes parameterized policies $\\pi_\\theta(a\\mid s)$ directly, while subtracting a state **baseline** $V(s)$ dramatically cuts variance without introducing bias.',
      eq1: '\\nabla_\\theta J(\\theta) = \\mathbb{E}_{\\pi_\\theta}\\!\\left[\\sum_{t} \\nabla_\\theta \\log \\pi_\\theta(a_t \\mid s_t)\\,\\big(G_t - V(s_t)\\big)\\right].',
      summary: 'Policy Gradient với Advantage Baseline là cầu nối trực tiếp sang Actor-Critic, PPO và căn chỉnh LLM (RLHF/GRPO).',
      summaryEn: 'Advantage-based Policy Gradient directly leads to Actor-Critic, PPO, and LLM alignment (RLHF/GRPO).'
    },

    /* ==================== CHƯƠNG 15 BỔ SUNG: DEEP RL (15.1, 15.3–15.9) ==================== */
    {
      part: 'part-15', num: '15.1', core: false, tag: 'D2L 15.1 · Actor-Critic and GAE',
      title: 'Phương pháp Actor-Critic và Ước lượng lợi thế GAE', titleEn: 'Actor-Critic Methods and Multi-Step Returns',
      p1: 'Kiến trúc **Actor–Critic** huấn luyện đồng thời **Actor** $\\pi_\\theta$ (chọn hành động) và **Critic** $V_\\phi$ (ước lượng giá trị làm baseline). **GAE (Generalized Advantage Estimation)** kết hợp sai số TD nhiều bước với tham số chiết khấu $\\lambda \\in [0, 1]$ để cân bằng mượt giữa độ chệch và phương sai.',
      p1En: '**Actor–Critic** pairs a policy network $\\pi_\\theta$ with a learned value critic $V_\\phi$, using **GAE($\\lambda$)** to balance multi-step bias and variance.',
      summary: 'Actor–Critic cùng GAE là nền tảng tiêu chuẩn của PPO và hầu hết các thuật toán Deep RL hiện đại.',
      summaryEn: 'Actor–Critic with GAE forms the backbone of PPO and modern on-policy Deep RL.'
    },
    {
      part: 'part-15', num: '15.3', core: true, tag: 'D2L 15.3 and 15.8 · RLHF, DPO and GRPO',
      title: 'Tối ưu chính sách điều chuẩn KL và Học tăng cường cho sinh chuỗi (RLHF / DPO / GRPO)', titleEn: 'KL-Regularized Policy Optimization and RL for Sequence Generation',
      p1: 'Để căn chỉnh mô hình ngôn ngữ lớn theo sở thích con người hoặc phần thưởng suy luận mà không bị "hack phần thưởng" (reward hacking), ta thêm số hạng phạt **phân kỳ KL** với mô hình tham chiếu $\\pi_{\\text{ref}}$ (Phương trình (15.3.1)). **DPO (Direct Preference Optimization)** loại bỏ hoàn toàn mạng phần thưởng bằng nghiệm đóng, còn **GRPO** dùng trung bình nhóm mẫu làm baseline để huấn luyện các mô hình suy luận (Reasoning LLMs).',
      p1En: 'Aligning LLMs adds a **KL penalty** toward reference policy $\\pi_{\\text{ref}}$ (Equation 15.3.1) to prevent reward hacking. **DPO** optimizes preferences directly without a reward model, while **GRPO** uses group-relative baselines for reasoning models.',
      eq1: '\\max_{\\pi_\\theta} \\; \\mathbb{E}_{x, y\\sim\\pi_\\theta}\\big[r(x, y)\\big] - \\beta\\,D_{\\mathrm{KL}}\\big(\\pi_\\theta(\\cdot\\mid x) \\,\\|\\, \\pi_{\\text{ref}}(\\cdot\\mid x)\\big).',
      summary: 'Điều chuẩn KL giữ LLM không xa rời ngôn ngữ tự nhiên trong khi tối đa hóa chất lượng suy luận và tính an toàn.',
      summaryEn: 'KL regularization preserves fluent language capabilities while steering LLMs toward reasoning and human preferences.'
    },
    {
      part: 'part-15', num: '15.5', core: false, tag: 'D2L 15.4–15.7 · SAC and Offline RL',
      title: 'Soft Actor-Critic (SAC), Mô hình thế giới và Offline RL', titleEn: 'Soft Actor-Critic, Learned Models and Offline RL',
      p1: '**Soft Actor-Critic (SAC)** tối đa hóa đồng thời phần thưởng và **Entropy chính sách** $\\mathcal{H}(\\pi)$ giúp khám phá tự nhiên và cực kỳ hiệu quả mẫu trên điều khiển liên tục. **Model-Based RL** (MuZero/Dreamer) học mô hình thế giới để hoạch định trong tưởng tượng, còn **Offline RL (CQL)** học hoàn toàn từ tập nhật ký tĩnh mà không tương tác trực tuyến.',
      p1En: '**Soft Actor-Critic (SAC)** maximizes reward plus policy entropy for sample-efficient continuous control, while **World Models** enable latent planning and **Offline RL** learns safely from static datasets.',
      summary: 'SAC, World Models và Offline RL mở rộng Học tăng cường sâu sang robot thực tế, y tế và hệ thống khuyến nghị.',
      summaryEn: 'SAC, world models, and offline RL bring Deep RL to robotics, healthcare, and industrial decision systems.'
    },

    /* ==================== CHƯƠNG 16 BỔ SUNG: GANs (16.2 – 16.4, 16.7 – 16.8) ==================== */
    {
      part: 'part-16', num: '16.2', core: false, tag: 'D2L 16.2–16.4 · WGAN-GP and Convergence',
      title: 'Phân kỳ đối kháng, Mục tiêu tương đối và Phạt Gradient (WGAN-GP / R1)', titleEn: 'Adversarial Divergences, Relativistic Objectives and Gradient Penalties',
      p1: 'GAN gốc cực tiểu hóa phân kỳ Jensen–Shannon nên dễ gặp **Mode Collapse** và triệt tiêu gradient. **WGAN-GP** thay bằng khoảng cách Wasserstein kèm hình phạt gradient 1-Lipschitz (Phương trình (16.2.1)), còn **R1 Gradient Penalty** và **Relativistic GAN (R3GAN)** bảo đảm hội tụ cục bộ ổn định cho tạo ảnh độ phân giải cao.',
      p1En: 'Original GANs minimize JS divergence and suffer vanishing gradients. **WGAN-GP** (Equation 16.2.1), **R1 regularization**, and **Relativistic GANs** enforce Lipschitz smoothness for stable high-resolution convergence.',
      eq1: '\\mathcal{L}_{\\mathrm{GP}} = \\lambda\\,\\mathbb{E}_{\\hat{\\mathbf{x}}}\\!\\left[\\big(\\|\\nabla_{\\hat{\\mathbf{x}}} D(\\hat{\\mathbf{x}})\\|_2 - 1\\big)^2\\right].',
      summary: 'Điều chuẩn gradient (GP / R1) và chuẩn hóa phổ (Spectral Norm) là chìa khóa ổn định cuộc chơi minimax giữa Generator và Discriminator.',
      summaryEn: 'Gradient penalties and spectral normalization stabilize adversarial minimax dynamics.'
    },

    /* ==================== CHƯƠNG 17 BỔ SUNG: DIFFUSION MODELS (17.2 – 17.10) ==================== */
    {
      part: 'part-17', num: '17.2', core: true, tag: 'D2L 17.2–17.5 · Sampling and CFG',
      title: 'Đường đi Gauss, Lấy mẫu DDIM và Dẫn hướng không phân loại (CFG)', titleEn: 'Gaussian Paths, ODE/SDE Samplers and Classifier-Free Guidance',
      p1: 'Cả Diffusion (VP/VE) lẫn Flow Matching đều là trường hợp đặc biệt của **đường đi nhiễu Gauss** $\\mathbf{x}_t = \\alpha_t \\mathbf{x}_0 + \\sigma_t \\boldsymbol{\\epsilon}$. Để điều khiển sinh ảnh sắc nét khớp đúng câu lệnh văn bản $c$, **Classifier-Free Guidance (CFG)** (Phương trình (17.2.1)) ngoại suy trường điểm có điều kiện ra xa trường điểm không điều kiện với hệ số $w > 1$:',
      p1En: 'Diffusion and Flow Matching share the unified Gaussian path $\\mathbf{x}_t = \\alpha_t \\mathbf{x}_0 + \\sigma_t \\boldsymbol{\\epsilon}$. **Classifier-Free Guidance (CFG)** (Equation 17.2.1) sharpens prompt alignment by extrapolating conditional and unconditional predictions:',
      eq1: '\\tilde{\\boldsymbol{\\epsilon}}_\\theta(\\mathbf{x}_t, c) = \\boldsymbol{\\epsilon}_\\theta(\\mathbf{x}_t, \\varnothing) + w\\,\\big(\\boldsymbol{\\epsilon}_\\theta(\\mathbf{x}_t, c) - \\boldsymbol{\\epsilon}_\\theta(\\mathbf{x}_t, \\varnothing)\\big).',
      summary: 'CFG cùng bộ giải ODE bậc cao (DDIM, DPM-Solver) biến mô hình khuếch tán thành công cụ tạo và chỉnh sửa ảnh/video độ chân thực cao.',
      summaryEn: 'CFG paired with high-order ODE samplers delivers photorealistic text-conditioned generation and inversion.'
    },
    {
      part: 'part-17', num: '17.7', core: true, tag: 'D2L 17.6–17.10 · Latent Diffusion, DiT and Few-Step',
      title: 'Khuếch tán tiềm ẩn (LDM / DiT), Sinh ít bước và Khuếch tán rời rạc', titleEn: 'Latent Diffusion (DiT), Few-Step Consistency and Discrete Diffusion',
      p1: '**Latent Diffusion (Stable Diffusion)** nén ảnh $512\\times 512$ qua **VAE** xuống không gian ẩn $64\\times 64$ trước khi khuếch tán để giảm hàng chục lần tính toán, còn **DiT (Diffusion Transformer)** thay U-Net bằng khối Transformer có điều chế `adaLN-Zero` (nền tảng của Sora, SD3, Flux). **Consistency Models / Distillation** nén quá trình sinh xuống chỉ **1–4 bước**, và **Discrete Diffusion** mở rộng sang dữ liệu văn bản/DNA rời rạc.',
      p1En: '**Latent Diffusion** diffuses inside compact VAE latents while **DiT (Diffusion Transformers)** replace U-Nets with scalable `adaLN-Zero` Transformer blocks. **Consistency Models** distill sampling to 1–4 steps, and **Discrete Diffusion** handles tokens and biological sequences.',
      summary: 'Latent Diffusion + DiT + Flow Matching + Chưng cất ít bước đại diện cho đỉnh cao kiến trúc sinh đa phương thức hiện nay.',
      summaryEn: 'Latent Diffusion, DiT, Flow Matching, and few-step distillation represent the frontier of multimodal generative AI.'
    }
  ];

  const existing = new Set((ML.lessons || []).map(l => l.id));
  if (!existing.has(NOTATION_LESSON.id)) {
    ML.lessons.push(NOTATION_LESSON);
    existing.add(NOTATION_LESSON.id);
  }
  EXTRA_LESSONS.forEach(cfg => {
    const lesson = mk(cfg);
    if (!existing.has(lesson.id)) ML.lessons.push(lesson);
  });
})();
