/* =========================================================================
 * D2L FULL CONTENT — TOÁN CHO HỌC SÂU / MATHEMATICS FOR DEEP LEARNING
 * ĐẦY ĐỦ 100% 6 CHƯƠNG (21–26) · 51 MỤC TỪ D2L.AI và VI.D2L.AI · SONG NGỮ VI/EN
 * ========================================================================= */
(function () {
  window.ML = window.ML || { parts: [], lessons: [] };

  function buildMathLesson(cfg) {
    const num = cfg.num;
    const chap = parseFloat(num.split('.').map((p, i) => i === 0 ? p : p.padStart(2, '0')).join('.'));
    const blocks = [];
    if (cfg.p1 || cfg.p1En) blocks.push({ type: 'p', text: cfg.p1, textEn: cfg.p1En });
    if (cfg.eq1) blocks.push({ type: 'math', eqId: `eq-${num.replace(/\./g, '-')}-1`, eqNum: `${num}.1`, tex: cfg.eq1 });
    if (cfg.p2 || cfg.p2En) blocks.push({ type: 'p', text: cfg.p2, textEn: cfg.p2En });
    if (cfg.eq2) blocks.push({ type: 'math', eqId: `eq-${num.replace(/\./g, '-')}-2`, eqNum: `${num}.2`, tex: cfg.eq2 });
    if (cfg.svg) blocks.push({ type: 'svg', id: cfg.svg, figId: `fig-${num.replace(/\./g, '-')}-1`, caption: cfg.cap, captionEn: cfg.capEn });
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
        title: 'Tóm tắt và Điểm cốt lõi',
        titleEn: 'Summary and Key Takeaways',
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
      syllabusTag: `D2L ${num} · Math for DL`,
      core: Boolean(cfg.core),
      sections: secs
    };
  }

  const MATH_SPECS = [
    /* ==================== CHƯƠNG 21: ĐẠI SỐ TUYẾN TÍNH (21.1 – 21.6) ==================== */
    {
      part: 'part-21', num: '21.1', core: true,
      title: 'Vector, góc và phép chiếu', titleEn: 'Vectors, Angles, and Projections',
      secTitle: 'Ý nghĩa hình học của tích vô hướng, góc và phép chiếu trực giao',
      secTitleEn: 'Geometric Meaning of Dot Products, Angles and Orthogonal Projection',
      p1: 'Trong không gian $\\mathbb{R}^d$, tích vô hướng $\\mathbf{x}^\\top \\mathbf{y} = \\|\\mathbf{x}\\|_2\\|\\mathbf{y}\\|_2 \\cos\\theta$ liên kết trực tiếp đại số với hình học (xem lại [Hình 1.3.5](#/lesson/bai-2d)). **Phép chiếu trực giao** của vector $\\mathbf{y}$ lên phương $\\mathbf{x}$ (Phương trình (21.1.1)) phân tách $\\mathbf{y}$ thành thành phần song song $\\mathrm{proj}_{\\mathbf{x}}(\\mathbf{y})$ và phần dư vuông góc $\\mathbf{r} = \\mathbf{y} - \\mathrm{proj}_{\\mathbf{x}}(\\mathbf{y})$ — chính là nguyên lý nền tảng của hồi quy tuyến tính bình phương tối thiểu và quá trình trực giao hóa Gram–Schmidt.',
      p1En: 'In $\\mathbb{R}^d$, the inner product $\\mathbf{x}^\\top \\mathbf{y} = \\|\\mathbf{x}\\|_2\\|\\mathbf{y}\\|_2 \\cos\\theta$ unifies algebra with geometry. The **orthogonal projection** of $\\mathbf{y}$ onto $\\mathbf{x}$ (Equation 21.1.1) decomposes $\\mathbf{y}$ into parallel and orthogonal components—the foundation of least-squares regression and Gram–Schmidt orthogonalization.',
      eq1: '\\mathrm{proj}_{\\mathbf{x}}(\\mathbf{y}) = \\frac{\\mathbf{x}^{\\top}\\mathbf{y}}{\\|\\mathbf{x}\\|_2^2}\\mathbf{x}, \\qquad (\\mathbf{y} - \\mathrm{proj}_{\\mathbf{x}}(\\mathbf{y})) \\perp \\mathbf{x}.',
      code: `import torch
x = torch.tensor([3.0, 0.0])
y = torch.tensor([2.0, 4.0])
proj = (torch.dot(x, y) / torch.dot(x, x)) * x
resid = y - proj
print("Projection:", proj, "| Residual:", resid, "| Dot(x, resid):", torch.dot(x, resid).item())`,
      output: `Projection: tensor([2., 0.]) | Residual: tensor([0., 4.]) | Dot(x, resid): 0.0`,
      summary: 'Phép chiếu trực giao tìm điểm gần $\\mathbf{y}$ nhất nằm trên không gian con sinh bởi $\\mathbf{x}$, khiến sai số dư luôn vuông góc với không gian con.',
      summaryEn: 'Orthogonal projection finds the closest point in a subspace to $\\mathbf{y}$, ensuring the residual is perpendicular to the subspace.'
    },
    {
      part: 'part-21', num: '21.2', core: false,
      title: 'Ma trận dưới góc nhìn ánh xạ tuyến tính', titleEn: 'Matrices as Linear Maps',
      secTitle: 'Biến đổi không gian, Hạng ma trận (Rank) và Định thức (Determinant)',
      secTitleEn: 'Linear Transformations, Matrix Rank and Determinants',
      p1: 'Mỗi ma trận $\\mathbf{A} \\in \\mathbb{R}^{m\\times n}$ đại diện cho một **ánh xạ tuyến tính** $T(\\mathbf{x}) = \\mathbf{A}\\mathbf{x}$ biến lưới tọa độ thành các hình bình hành mới. **Định thức** $|\\det(\\mathbf{A})|$ đo hệ số co giãn thể tích (diện tích trong 2D) của phép biến đổi; khi $\\det(\\mathbf{A}) = 0$, không gian bị ép xuống chiều thấp hơn và ma trận không khả nghịch.',
      p1En: 'Every matrix $\\mathbf{A} \\in \\mathbb{R}^{m\\times n}$ encodes a **linear map** $T(\\mathbf{x}) = \\mathbf{A}\\mathbf{x}$. Its **determinant** $|\\det(\\mathbf{A})|$ measures the volume scaling factor; $\\det(\\mathbf{A}) = 0$ signifies dimensional collapse and non-invertibility.',
      eq1: '\\mathrm{Vol}(\\mathbf{A}(\\mathcal{S})) = |\\det(\\mathbf{A})|\\cdot\\mathrm{Vol}(\\mathcal{S}), \\qquad \\mathrm{rank}(\\mathbf{A}) + \\mathrm{nullity}(\\mathbf{A}) = n.',
      code: `a, b, c, d = 3.0, 1.0, 0.0, 2.0
det_A = a * d - b * c
print("Area scaling |det(A)| =", abs(det_A))`,
      output: `Area scaling |det(A)| = 6.0`,
      summary: 'Hiểu ma trận như phép xoay, kéo giãn và chiếu giúp lý giải trực quan các tầng tuyến tính `nn.Linear` và phép đổi biến trong mật độ xác suất (Normalizing Flows).',
      summaryEn: 'Viewing matrices as rotations, scalings, and projections demystifies `nn.Linear` layers and change-of-variables in normalizing flows.'
    },
    {
      part: 'part-21', num: '21.3', core: true,
      title: 'Phân rã trị riêng', titleEn: 'Eigendecompositions',
      secTitle: 'Trị riêng, Vector riêng và Định lý phổ cho ma trận đối xứng',
      secTitleEn: 'Eigenvalues, Eigenvectors and Spectral Theorem for Symmetric Matrices',
      p1: 'Vector khác không $\\mathbf{v}$ là **vector riêng** của ma trận vuông $\\mathbf{A}$ ứng với **trị riêng** $\\lambda$ nếu $\\mathbf{A}\\mathbf{v} = \\lambda\\mathbf{v}$ (chỉ co giãn mà không đổi phương). Với mọi ma trận đối xứng thực $\\mathbf{A} = \\mathbf{A}^\\top$ (như ma trận hiệp phương sai hay ma trận Hessian), Định lý Phổ bảo đảm tồn tại cơ sở trực chuẩn các vector riêng để phân rã theo Phương trình (21.3.1):',
      p1En: 'A nonzero vector $\\mathbf{v}$ is an **eigenvector** of square matrix $\\mathbf{A}$ with **eigenvalue** $\\lambda$ if $\\mathbf{A}\\mathbf{v} = \\lambda\\mathbf{v}$. By the Spectral Theorem, every real symmetric matrix $\\mathbf{A} = \\mathbf{A}^\\top$ admits an orthogonal eigendecomposition (Equation 21.3.1):',
      eq1: '\\mathbf{A} = \\mathbf{Q}\\mathbf{\\Lambda}\\mathbf{Q}^{\\top} = \\sum_{i=1}^{n} \\lambda_i \\mathbf{q}_i \\mathbf{q}_i^{\\top}, \\qquad \\mathbf{Q}^{\\top}\\mathbf{Q} = \\mathbf{I}.',
      code: `import torch
A = torch.tensor([[2.0, 1.0], [1.0, 2.0]])
v1 = torch.tensor([1.0, 1.0])
v2 = torch.tensor([1.0, -1.0])
print("A v1 (lambda=3):", torch.mv(A, v1))
print("A v2 (lambda=1):", torch.mv(A, v2))`,
      output: `A v1 (lambda=3): tensor([3., 3.])\nA v2 (lambda=1): tensor([ 1., -1.])`,
      summary: 'Phân rã trị riêng cho phép tính lũy thừa ma trận $\\mathbf{A}^k = \\mathbf{Q}\\mathbf{\\Lambda}^k\\mathbf{Q}^\\top$ tức thời và phân tích tính ổn định của RNN cũng như độ cong Hessian.',
      summaryEn: 'Eigendecomposition enables fast matrix powers $\\mathbf{A}^k$ and underpins stability analysis in RNNs and second-order optimization.'
    },
    {
      part: 'part-21', num: '21.4', core: false,
      title: 'Phổ trong thực tế', titleEn: 'Spectra in Practice',
      secTitle: 'Phương pháp lũy thừa (Power Iteration), Số điều kiện và Phổ trọng số mạng sâu',
      secTitleEn: 'Power Iteration, Condition Numbers and Deep Network Weight Spectra',
      p1: 'Khi ma trận có kích thước hàng triệu chiều, ta không tính toàn bộ phổ mà dùng **Phương pháp lũy thừa (Power Iteration)** (Phương trình (21.4.1)) lặp nhân $\\mathbf{A}$ và chuẩn hóa để hội tụ nhanh về vector riêng ứng với trị riêng lớn nhất $|\\lambda_1|$ — kỹ thuật cốt lõi trong thuật toán PageRank và chuẩn hóa phổ **Spectral Normalization** cho GAN.',
      p1En: 'For massive matrices, **Power Iteration** (Equation 21.4.1) extracts the dominant eigenvector and spectral norm $\\|\\mathbf{A}\\|_2 = |\\lambda_1|$ in $O(k \\cdot \\text{nnz})$ time—powering PageRank and **Spectral Normalization** in GANs.',
      eq1: '\\mathbf{v}^{(t+1)} = \\frac{\\mathbf{A}\\mathbf{v}^{(t)}}{\\|\\mathbf{A}\\mathbf{v}^{(t)}\\|_2}, \\qquad \\kappa(\\mathbf{A}) = \\frac{\\sigma_{\\max}(\\mathbf{A})}{\\sigma_{\\min}(\\mathbf{A})}.',
      code: `import torch
A = torch.tensor([[2.0, 1.0], [1.0, 2.0]])
v = torch.tensor([1.0, 0.2])
for _ in range(6):
    Av = torch.mv(A, v)
    v = Av / torch.norm(Av)
lam = torch.dot(v, torch.mv(A, v))
print("Estimated dominant eigenvalue:", lam.item(), "| v:", v)`,
      output: `Estimated dominant eigenvalue: 2.9999 | v: tensor([0.7071, 0.7071])`,
      summary: 'Số điều kiện $\\kappa(\\mathbf{A})$ quyết định tốc độ hội tụ của hạ gradient và độ nhạy với sai số làm tròn dấu phẩy động.',
      summaryEn: 'The condition number $\\kappa(\\mathbf{A})$ governs both gradient descent convergence speed and floating-point sensitivity.'
    },
    {
      part: 'part-21', num: '21.5', core: true,
      title: 'Phân tích giá trị suy biến và xấp xỉ hạng thấp', titleEn: 'Singular Value Decomposition and Low-Rank Approximation',
      secTitle: 'SVD cho ma trận bất kỳ và Định lý Eckart–Young–Mirsky',
      secTitleEn: 'SVD for Rectangular Matrices and Eckart–Young–Mirsky Low-Rank Approximation',
      p1: '**Phân tích giá trị suy biến (SVD)** mở rộng phân rã phổ cho mọi ma trận chữ nhật $\\mathbf{A} \\in \\mathbb{R}^{m\\times n}$: mọi biến đổi tuyến tính đều gồm 3 bước hình học là xoay ($\\mathbf{V}^\\top$), co giãn theo các trục vuông góc ($\\mathbf{\\Sigma}$) và xoay lần nữa ($\\mathbf{U}$) (Hình 21.5.1, Phương trình (21.5.1)). Theo **Định lý Eckart–Young**, giữ lại $k$ giá trị suy biến lớn nhất cho ta xấp xỉ hạng $k$ tối ưu nhất theo cả chuẩn Frobenius lẫn chuẩn phổ — cơ sở của PCA, nén ảnh và LoRA.',
      p1En: '**Singular Value Decomposition (SVD)** factorizes any rectangular matrix $\\mathbf{A} \\in \\mathbb{R}^{m\\times n}$ into rotation, axis scaling, and rotation (Figure 21.5.1, Equation 21.5.1). By the **Eckart–Young theorem**, truncating to the top-$k$ singular values yields the optimal rank-$k$ approximation.',
      eq1: '\\mathbf{A} = \\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^{\\top}, \\qquad \\mathbf{A}_k = \\sum_{i=1}^{k} \\sigma_i \\mathbf{u}_i \\mathbf{v}_i^{\\top} = \\arg\\min_{\\mathrm{rank}(\\mathbf{B})\\le k} \\|\\mathbf{A} - \\mathbf{B}\\|_F.',
      svg: 'eigenvector-svd', cap: 'Hình 21.5.1: Ý nghĩa hình học của SVD — biến đường tròn đơn vị thành hình elip với bán trục bằng các giá trị suy biến $\\sigma_i$.', capEn: 'Figure 21.5.1: Geometric interpretation of SVD mapping the unit circle to an ellipse with semi-axes $\\sigma_i$.',
      code: `sigma = [12.0, 4.0, 0.5, 0.1]
energy_all = sum(s * s for s in sigma)
energy_top2 = sigma[0]**2 + sigma[1]**2
print("Rank-2 energy retained (%):", 100.0 * energy_top2 / energy_all)`,
      output: `Rank-2 energy retained (%): 99.8378`,
      summary: 'SVD là công cụ đa năng nhất của đại số tuyến tính số: tìm giả nghịch đảo Moore–Penrose, giảm chiều PCA và nén trọng số mạng nơ-ron hạng thấp.',
      summaryEn: 'SVD is the Swiss-army knife of numerical linear algebra: computing pseudoinverses, PCA, and low-rank neural weight compression.'
    },
    {
      part: 'part-21', num: '21.6', core: false,
      title: 'Đọc thêm (Đại số tuyến tính)', titleEn: 'Further Reading (Linear Algebra)',
      secTitle: 'Tài liệu mở rộng về Đại số tuyến tính số và Hình học phổ',
      secTitleEn: 'Extended Readings on Numerical Linear Algebra and Spectral Geometry',
      p1: 'Để đào sâu thêm về đại số tuyến tính trong Học sâu, bạn nên kết hợp đọc [Mục 1.3 Đại số tuyến tính](#/lesson/bai-2d) cùng các giáo trình kinh điển như *Introduction to Linear Algebra* (Gilbert Strang), *Matrix Computations* (Golub và Van Loan) và *Numerical Linear Algebra* (Trefethen và Bau), đặc biệt các chủ đề phân rã QR, phân rã Cholesky và phân tích nhiễu phổ Weyl.',
      p1En: 'To deepen your mastery alongside [Section 1.3 Linear Algebra](#/lesson/bai-2d), consult Strang (*Introduction to Linear Algebra*), Golub and Van Loan (*Matrix Computations*), and Trefethen and Bau (*Numerical Linear Algebra*), focusing on QR, Cholesky, and spectral perturbation theory.',
      summary: 'Nắm vững phép chiếu, phổ trị riêng và SVD giúp bạn đọc hiểu mượt mà mọi chứng minh trong các chương Giải tích, Tối ưu hóa và Quá trình Gauss.',
      summaryEn: 'Mastery of projections, spectra, and SVD unlocks proofs across optimization, probability, and Gaussian processes.'
    },

    /* ==================== CHƯƠNG 22: GIẢI TÍCH VÀ VI PHÂN TỰ ĐỘNG (22.1 – 22.8) ==================== */
    {
      part: 'part-22', num: '22.1', core: false,
      title: 'Giải tích một biến', titleEn: 'Single Variable Calculus',
      secTitle: 'Đạo hàm, Khai triển Taylor và Điểm dừng cục bộ',
      secTitleEn: 'Derivatives, Taylor Expansions and Local Extrema',
      p1: 'Đạo hàm $f\'(x)$ đo tốc độ biến thiên tức thời và độ dốc tiếp tuyến tại $x$ (xem [Hình 1.4.1](#/lesson/bai-2e)). **Khai triển Taylor** ở Phương trình (22.1.1) xấp xỉ bất kỳ hàm khả vi trơn nào quanh $x_0$ bằng đa thức: hạng tử bậc 1 quyết định hướng hạ gradient, còn hạng tử bậc 2 quyết định độ cong và bước học tối ưu.',
      p1En: 'The derivative $f\'(x)$ gives instantaneous slope, while the **Taylor series** (Equation 22.1.1) approximates smooth functions locally: first-order terms direct gradient descent and second-order terms govern curvature.',
      eq1: 'f(x + \\epsilon) = f(x) + f^{\\prime}(x)\\epsilon + \\frac{1}{2}f^{\\prime\\prime}(x)\\epsilon^2 + O(\\epsilon^3).',
      code: `x, eps = 1.0, 0.05
f = lambda t: 3*t*t - 4*t
approx = f(x) + (6*x - 4)*eps + 0.5*6*(eps**2)
print("Exact f(1.05):", f(x + eps), "| 2nd-order Taylor:", approx)`,
      output: `Exact f(1.05): -0.8925 | 2nd-order Taylor: -0.8925`,
      summary: 'Khai triển Taylor bậc 1 và bậc 2 là cầu nối giữa giải tích vi phân và thiết kế mọi thuật toán tối ưu hóa.',
      summaryEn: 'First- and second-order Taylor approximations bridge calculus and optimization algorithm design.'
    },
    {
      part: 'part-22', num: '22.2', core: true,
      title: 'Giải tích nhiều biến', titleEn: 'Multivariable Calculus',
      secTitle: 'Gradient, Đạo hàm theo hướng, Ma trận Jacobian và Hessian',
      secTitleEn: 'Gradients, Directional Derivatives, Jacobians and Hessians',
      p1: 'Với hàm nhiều biến $f: \\mathbb{R}^n \\to \\mathbb{R}$, **vector Gradient** $\\nabla f(\\mathbf{x})$ chỉ theo hướng hàm tăng nhanh nhất, còn với ánh xạ vector $\\mathbf{f}: \\mathbb{R}^n \\to \\mathbb{R}^m$, **ma trận Jacobian** $\\mathbf{J}_{ij} = \\partial f_i / \\partial x_j$ chứa toàn bộ đạo hàm riêng bậc nhất. Đạo hàm bậc hai tạo thành **ma trận Hessian** đối xứng $\\mathbf{H}_{ij} = \\frac{\\partial^2 f}{\\partial x_i \\partial x_j}$ (Phương trình (22.2.1)).',
      p1En: 'For $f: \\mathbb{R}^n \\to \\mathbb{R}$, the **gradient** $\\nabla f(\\mathbf{x})$ points along steepest ascent; for vector maps $\\mathbf{f}: \\mathbb{R}^n \\to \\mathbb{R}^m$, first derivatives form the **Jacobian** $\\mathbf{J}$ and second derivatives form the symmetric **Hessian** $\\mathbf{H}$ (Equation 22.2.1).',
      eq1: 'f(\\mathbf{x} + \\boldsymbol{\\epsilon}) \\approx f(\\mathbf{x}) + \\boldsymbol{\\epsilon}^{\\top}\\nabla f(\\mathbf{x}) + \\frac{1}{2}\\boldsymbol{\\epsilon}^{\\top}\\mathbf{H}_f(\\mathbf{x})\\boldsymbol{\\epsilon}.',
      code: `import torch
# Kiểm chứng gradient của f(x, y) = x^2 + 3xy + 2y^2 tại (1, 2)
x = torch.tensor([1.0, 2.0], requires_grad=True)
y = x[0]*x[0] + 3*x[0]*x[1] + 2*x[1]*x[1]
y.backward()
print("f(1, 2) =", y.item(), "| Gradient:", x.grad)`,
      output: `f(1, 2) = 15.0 | Gradient: tensor([ 8., 11.])`,
      summary: 'Gradient xác định hướng dốc nhất, Jacobian lan truyền sai số giữa các tầng vector, và Hessian mô tả độ cong cục bộ của bề mặt mất mát.',
      summaryEn: 'Gradients give steepest directions, Jacobians propagate sensitivities across layers, and Hessians characterize local loss curvature.'
    },
    {
      part: 'part-22', num: '22.3', core: true,
      title: 'Quy tắc dây chuyền trên đồ thị tính toán', titleEn: 'The Chain Rule on Computational Graphs',
      secTitle: 'Lan truyền xuôi (JVP) và Lan truyền ngược (VJP) trên DAG',
      secTitleEn: 'Forward-Mode (JVP) vs. Reverse-Mode (VJP) on DAGs',
      p1: 'Mọi mạng nơ-ron là một đồ thị có hướng không chu trình (DAG). Khi đầu vào có hàng tỷ tham số nhưng hàm mất mát là một **số vô hướng** ($\\mathcal{L} \\in \\mathbb{R}$), việc nhân chuỗi ma trận Jacobian từ cuối ngược về đầu (**Reverse-Mode / Vector-Jacobian Product – VJP**, Phương trình (22.3.1)) tính đủ toàn bộ gradient chỉ trong **1 lượt quét ngược**, thay vì hàng tỷ lượt như chế độ xuôi.',
      p1En: 'Neural networks form DAGs mapping billions of parameters to a **scalar loss**. Multiplying Jacobians from output back to input (**Reverse-Mode / VJP**, Equation 22.3.1) computes every parameter gradient in a single backward sweep.',
      eq1: '\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}_i} = \\sum_{j \\in \\mathrm{children}(i)} \\left(\\frac{\\partial \\mathbf{x}_j}{\\partial \\mathbf{x}_i}\\right)^{\\top} \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}_j}.',
      svg: 'autograd-graph', cap: 'Hình 22.3.1: Lan truyền xuôi ghi đồ thị tính toán và lan truyền ngược tích lũy gradient bằng quy tắc dây chuyền VJP.', capEn: 'Figure 22.3.1: Forward pass recording the DAG and reverse-mode VJP backpropagation.',
      summary: 'Lan truyền ngược (Backpropagation) thực chất là áp dụng quy tắc dây chuyền theo chế độ ngược (VJP) trên đồ thị tính toán với quy hoạch động lưu các giá trị trung gian.',
      summaryEn: 'Backpropagation is reverse-mode automatic differentiation (VJP) using dynamic programming over cached intermediate activations.'
    },
    {
      part: 'part-22', num: '22.4', core: false,
      title: 'Giải tích ma trận', titleEn: 'Matrix Calculus',
      secTitle: 'Quy ước mẫu số và Đạo hàm theo ma trận trọng số',
      secTitleEn: 'Denominator Layout and Derivatives with Respect to Weight Matrices',
      p1: 'Trong Học sâu, ta thường đạo hàm hàm mất mát vô hướng $\\mathcal{L}$ trực tiếp theo toàn bộ ma trận trọng số $\\mathbf{W}$ sao cho $\\nabla_{\\mathbf{W}} \\mathcal{L}$ có cùng kích thước với $\\mathbf{W}$ (Phương trình (22.4.1)). Nhờ đó phép cập nhật $\\mathbf{W} \\leftarrow \\mathbf{W} - \\eta \\nabla_{\\mathbf{W}}\\mathcal{L}$ viết gọn dưới dạng đại số ma trận vectorized tốc độ cao.',
      p1En: 'Deep learning computes gradients directly with respect to weight matrices $\\mathbf{W}$ so $\\nabla_{\\mathbf{W}}\\mathcal{L}$ matches the shape of $\\mathbf{W}$ (Equation 22.4.1), yielding clean vectorized updates.',
      eq1: '\\nabla_{\\mathbf{x}}(\\mathbf{a}^{\\top}\\mathbf{x}) = \\mathbf{a}, \\qquad \\nabla_{\\mathbf{x}}(\\mathbf{x}^{\\top}\\mathbf{A}\\mathbf{x}) = (\\mathbf{A} + \\mathbf{A}^{\\top})\\mathbf{x}, \\qquad \\nabla_{\\mathbf{W}}(\\mathbf{u}^{\\top}\\mathbf{W}\\mathbf{v}) = \\mathbf{u}\\mathbf{v}^{\\top}.',
      code: `import torch
u = torch.tensor([[2.0], [3.0]])
v = torch.tensor([[1.0], [4.0]])
grad_W = torch.mm(u, v.T)
print("d(u^T W v)/dW = u v^T:\n", grad_W)`,
      output: `d(u^T W v)/dW = u v^T:\n tensor([[ 2.,  8.],\n        [ 3., 12.]])`,
      summary: 'Quy tắc đạo hàm ma trận giúp suy diễn công thức lan truyền ngược cho tầng tuyến tính, tích chập và Attention mà không cần bung chỉ số từng phần tử.',
      summaryEn: 'Matrix calculus identities let you derive backward passes for linear, conv, and attention layers cleanly without elementwise index clutter.'
    },
    {
      part: 'part-22', num: '22.5', core: true,
      title: 'Vi phân tự động', titleEn: 'Automatic Differentiation',
      secTitle: 'Khác biệt giữa Vi phân ký hiệu, Vi phân số và Autograd hiện đại',
      secTitleEn: 'Symbolic vs. Numerical Differentiation vs. Modern Autograd',
      p1: '**Vi phân tự động (AD)** không mắc sai số cắt cụt/làm tròn như sai phân hữu hạn $\\frac{f(x+h)-f(x)}{h}$ và không bị phình to biểu thức như vi phân ký hiệu. PyTorch xây dựng đồ thị tính toán động (Define-by-Run), cho phép lấy đạo hàm chính xác tới độ chính xác máy qua cả vòng lặp `for` và nhánh rẽ `if/else` (xem thêm [Mục 1.5](#/lesson/bai-2f)).',
      p1En: '**Automatic Differentiation (AD)** avoids both finite-difference truncation error and symbolic expression swell. PyTorch uses dynamic define-by-run tapes, differentiating accurately through Python control flow (see [Section 1.5](#/lesson/bai-2f)).',
      code: `import torch
x = torch.tensor(2.0, requires_grad=True)
y = x * x * x + 2 * x
y.backward()
print("Autograd dy/dx at x=2 (exact 3x^2+2 = 14):", x.grad.item())`,
      output: `Autograd dy/dx at x=2 (exact 3x^2+2 = 14): 14.0`,
      summary: 'Autograd kết hợp tốc độ tính toán của chương trình số với độ chính xác tuyệt đối của quy tắc dây chuyền giải tích.',
      summaryEn: 'Autograd combines numerical speed with exact analytical chain-rule precision.'
    },
    {
      part: 'part-22', num: '22.6', core: false,
      title: 'Giải tích tích phân', titleEn: 'Integral Calculus',
      secTitle: 'Tích phân Riemann, Định lý cơ bản và Công thức đổi biến Jacobian',
      secTitleEn: 'Riemann Integrals, Fundamental Theorem and Change of Variables',
      p1: 'Tích phân là nền tảng của xác suất liên tục (tính xác suất, kỳ vọng, chuẩn hóa hàm mật độ $Z = \\int \\tilde{p}(x)dx$). Khi biến đổi biến ngẫu nhiên liên tục qua ánh xạ khả nghịch $\\mathbf{y} = g(\\mathbf{x})$, yếu tố thể tích biến đổi theo định thức **Jacobian** ở Phương trình (22.6.1) — công thức trung tâm của Normalizing Flows và tích phân Gaussian.',
      p1En: 'Integration underlies continuous probability, expectations, and partition functions. Under an invertible transformation $\\mathbf{y} = g(\\mathbf{x})$, densities transform via the **Jacobian determinant** (Equation 22.6.1)—the backbone of Normalizing Flows.',
      eq1: '\\int_{g(\\mathcal{D})} f(\\mathbf{y})\\,d\\mathbf{y} = \\int_{\\mathcal{D}} f(g(\\mathbf{x}))\\,\\left|\\det \\mathbf{J}_g(\\mathbf{x})\\right|\\,d\\mathbf{x}.',
      code: `# Xấp xỉ tích phân int_0^1 x^2 dx = 1/3 bằng quy tắc trung điểm
N = 100
dx = 1.0 / N
area = sum(((i + 0.5) * dx) ** 2 * dx for i in range(N))
print("Midpoint approx of int_0^1 x^2 dx:", area, "| Exact: 0.333333")`,
      output: `Midpoint approx of int_0^1 x^2 dx: 0.333325 | Exact: 0.333333`,
      summary: 'Định lý cơ bản nối liền tích phân với nguyên hàm, còn công thức đổi biến Jacobian quản lý mật độ xác suất qua các phép biến đổi phi tuyến.',
      summaryEn: 'The Fundamental Theorem connects integration to differentiation, while Jacobian change-of-variables governs transformed densities.'
    },
    {
      part: 'part-22', num: '22.7', core: true,
      title: 'Kỳ vọng và gradient của kỳ vọng', titleEn: 'Expectations and Their Gradients',
      secTitle: 'Thủ thuật tái tham số hóa (Reparameterization Trick) và REINFORCE',
      secTitleEn: 'The Reparameterization Trick vs. Score-Function (REINFORCE) Estimators',
      p1: 'Trong VAE và Học tăng cường, ta cần tính gradient $\\nabla_\\theta \\mathbb{E}_{z \\sim q_\\theta(z)}[f(z)]$ khi tham số $\\theta$ nằm ngay trong phân phối lấy mẫu. Hai phương pháp kinh điển (Phương trình (22.7.1)) là: **Score-Function / REINFORCE** (áp dụng cho cả biến rời rạc nhưng phương sai cao) và **Reparameterization Trick** ($z = \\mu_\\theta + \\sigma_\\theta \\epsilon$ với $\\epsilon \\sim \\mathcal{N}(0, 1)$, đưa tính ngẫu nhiên ra ngoài đồ thị gradient nên phương sai rất thấp).',
      p1En: 'In VAEs and RL, we differentiate $\\mathbb{E}_{z \\sim q_\\theta}[f(z)]$ with respect to distribution parameters $\\theta$. The two canonical estimators (Equation 22.7.1) are **REINFORCE** (general, higher variance) and the **Reparameterization Trick** ($z = \\mu_\\theta + \\sigma_\\theta \\epsilon$, low variance for continuous distributions).',
      eq1: '\\nabla_\\theta \\mathbb{E}_{q_\\theta}[f(z)] = \\mathbb{E}_{q_\\theta}\\!\\left[f(z)\\nabla_\\theta \\log q_\\theta(z)\\right] = \\mathbb{E}_{\\epsilon \\sim \\mathcal{N}(0,1)}\\!\\left[\\nabla_\\theta f(\\mu_\\theta + \\sigma_\\theta \\epsilon)\\right].',
      code: `import torch
mu = torch.tensor(1.5, requires_grad=True)
sigma = torch.tensor(0.5, requires_grad=True)
eps = 0.8
z = mu + sigma * eps
loss = z * z
loss.backward()
print("d(z^2)/d(mu):", mu.grad.item(), "| d(z^2)/d(sigma):", sigma.grad.item())`,
      output: `d(z^2)/d(mu): 3.8 | d(z^2)/d(sigma): 3.04`,
      summary: 'Reparameterization Trick là chìa khóa cho phép huấn luyện VAE bằng backpropagation chuẩn, còn REINFORCE đặt nền móng cho Policy Gradient và PPO.',
      summaryEn: 'Reparameterization enables low-variance backprop in VAEs, while score-function estimators power Policy Gradient and PPO.'
    },
    {
      part: 'part-22', num: '22.8', core: false,
      title: 'Đọc thêm (Giải tích và AD)', titleEn: 'Further Reading (Calculus and AD)',
      secTitle: 'Tài liệu tham khảo mở rộng về Vi phân tự động và Matrix Cookbook',
      secTitleEn: 'Further Readings on Automatic Differentiation and The Matrix Cookbook',
      p1: 'Tham khảo thêm *The Matrix Cookbook* (Petersen và Pedersen), bài khảo sát *Automatic Differentiation in Machine Learning* (Baydin et al., 2018) và *Monte Carlo Gradient Estimation in Machine Learning* (Mohamed et al., 2020) để đào sâu về đạo hàm bậc cao và ước lượng gradient Monte Carlo.',
      p1En: 'See *The Matrix Cookbook* (Petersen and Pedersen), Baydin et al. (2018) on automatic differentiation, and Mohamed et al. (2020) on Monte Carlo gradient estimation.',
      summary: 'Hiểu sâu đồ thị tính toán, giải tích ma trận và ước lượng gradient kỳ vọng giúp bạn tự cài đặt các tầng tùy biến và hàm mất mát xác suất trong PyTorch.',
      summaryEn: 'Deep fluency in computational graphs, matrix calculus, and expectation gradients equips you to author custom PyTorch autograd functions and probabilistic losses.'
    },

    /* ==================== CHƯƠNG 23: TỐI ƯU HÓA (23.1 – 23.9) ==================== */
    {
      part: 'part-23', num: '23.1', core: true,
      title: 'Hạ gradient và độ cong', titleEn: 'Gradient Descent and Curvature',
      secTitle: 'Hội tụ trên hàm bậc hai, Hằng số Lipschitz L và Số điều kiện',
      secTitleEn: 'Quadratic Convergence, Lipschitz Smoothness L and Condition Number',
      p1: 'Với hàm trơn $L$-Lipschitz ($\\nabla^2 f \\preceq L\\mathbf{I}$) và lồi mạnh $\\mu$ ($\\nabla^2 f \\succeq \\mu\\mathbf{I}$), hạ gradient với tốc độ học $\\eta = 1/L$ hội tụ theo cấp số nhân với tốc độ phụ thuộc vào **số điều kiện** $\\kappa = L/\\mu$ (Phương trình (23.1.1)). Khi $\\kappa \\gg 1$ (thung lũng hẹp kéo dài), hạ gradient dao động mạnh qua lại giữa hai thành thung lũng.',
      p1En: 'On $L$-smooth, $\\mu$-strongly convex objectives, gradient descent with step size $\\eta = 1/L$ converges linearly at a rate governed by the **condition number** $\\kappa = L/\\mu$ (Equation 23.1.1); ill-conditioned valleys ($\\kappa \\gg 1$) induce zig-zagging.',
      eq1: 'f(\\mathbf{x}_t) - f(\\mathbf{x}^*) \\le \\left(1 - \\frac{\\mu}{L}\\right)^t \\big(f(\\mathbf{x}_0) - f(\\mathbf{x}^*)\\big).',
      code: `mu, L = 1.0, 20.0
rate = 1.0 - mu / L
print("Condition number kappa:", L / mu, "| Residual after 50 steps:", rate ** 50)`,
      output: `Condition number kappa: 20.0 | Residual after 50 steps: 0.076945`,
      summary: 'Tốc độ học tối đa ổn định là $\\eta < 2/L$; chuẩn hóa đầu vào và BatchNorm/LayerNorm cải thiện mạnh số điều kiện $\\kappa$ của bề mặt mất mát.',
      summaryEn: 'Stability demands $\\eta < 2/L$; feature scaling and normalization layers directly reduce the condition number $\\kappa$.'
    },
    {
      part: 'part-23', num: '23.2', core: false,
      title: 'Phương pháp độ cong: Newton, tựa Newton và miền tin cậy', titleEn: 'Curvature Methods: Newton, Quasi-Newton, and Trust Regions',
      secTitle: 'Bước Newton, L-BFGS và Phương pháp miền tin cậy (Trust Region)',
      secTitleEn: 'Newton Step, L-BFGS and Trust-Region Methods',
      p1: '**Phương pháp Newton** (Phương trình (23.2.1)) nhân nghịch đảo ma trận Hessian $\\mathbf{H}^{-1}$ để biến thung lũng méo thành hình cầu và hội tụ bậc hai gần cực tiểu. Vì tính và nghịch đảo $\\mathbf{H}$ tốn $O(d^3)$, các phương pháp **tựa Newton (BFGS / L-BFGS)** xấp xỉ $\\mathbf{H}^{-1}$ chỉ từ lịch sử chênh lệch gradient, còn **Trust Region** giới hạn bước nhảy trong bán kính tin cậy (nguồn cảm hứng của TRPO/PPO trong Deep RL).',
      p1En: '**Newton\'s method** (Equation 23.2.1) preconditions gradients by $\\mathbf{H}^{-1}$ for quadratic local convergence. **Quasi-Newton (L-BFGS)** approximates $\\mathbf{H}^{-1}$ from gradient secant pairs, while **Trust-Region** methods cap step norms (inspiring TRPO/PPO).',
      eq1: '\\mathbf{x}_{t+1} = \\mathbf{x}_t - \\big[\\mathbf{H}_f(\\mathbf{x}_t)\\big]^{-1} \\nabla f(\\mathbf{x}_t).',
      code: `# 3 bước Newton tìm nghiệm cực tiểu f(x) = x^4 - 4x (f'=4x^3-4, f''=12x^2)
x = 2.0
for step in range(3):
    x = x - (4*x**3 - 4) / (12*x**2)
    print("Newton step", step + 1, "-> x =", x)`,
      output: `Newton step 1 -> x = 1.416667\nNewton step 2 -> x = 1.110534\nNewton step 3 -> x = 1.010637`,
      summary: 'Phương pháp bậc hai bất biến với co giãn tọa độ và hội tụ cực nhanh nhưng đòi hỏi xấp xỉ hạng thấp hoặc đường chéo khi số tham số lên tới hàng triệu.',
      summaryEn: 'Second-order methods are affine-invariant and fast locally, requiring low-rank or diagonal approximations at deep-learning scale.'
    },
    {
      part: 'part-23', num: '23.3', core: true,
      title: 'Tính lồi', titleEn: 'Convexity',
      secTitle: 'Tập lồi, Hàm lồi, Bất đẳng thức Jensen và Điểm yên ngựa',
      secTitleEn: 'Convex Sets, Convex Functions, Jensen Inequality and Saddle Points',
      p1: 'Hàm $f$ là **hàm lồi (convex)** nếu mọi dây cung nối hai điểm trên đồ thị luôn nằm trên đồ thị (Phương trình (23.3.1), Hình 23.3.1), tương đương ma trận Hessian nửa xác định dương $\\mathbf{H} \\succeq 0$. Với hàm lồi, **mọi cực tiểu địa phương đều là cực tiểu toàn cục**. Ngược lại, trong mạng nơ-ron sâu phi lồi, hầu hết điểm dừng có đạo hàm bằng 0 là **điểm yên ngựa (saddle points)** chứ không phải cực tiểu xấu.',
      p1En: 'A function $f$ is **convex** if chords lie above its graph (Equation 23.3.1, Figure 23.3.1), equivalently $\\mathbf{H} \\succeq 0$, guaranteeing that every local minimum is global. Non-convex deep networks instead abound in **saddle points**.',
      eq1: 'f\\big(\\lambda \\mathbf{x} + (1 - \\lambda)\\mathbf{y}\\big) \\le \\lambda f(\\mathbf{x}) + (1 - \\lambda) f(\\mathbf{y}), \\qquad \\forall \\lambda \\in [0, 1].',
      svg: 'convex-saddle', cap: 'Hình 23.3.1: Dây cung Jensen của hàm lồi ($\\mathbf{H} \\succeq 0$) so với điểm yên ngựa phi lồi ($\\lambda_1 > 0, \\lambda_2 < 0$).', capEn: 'Figure 23.3.1: Jensen chord of a convex function versus a non-convex saddle point.',
      summary: 'Bất đẳng thức Jensen $f(\\mathbb{E}[X]) \\le \\mathbb{E}[f(X)]$ là công cụ chứng minh chủ lực cho tính không âm của phân kỳ KL và chặn dưới ELBO.',
      summaryEn: 'Jensen\'s inequality $f(\\mathbb{E}[X]) \\le \\mathbb{E}[f(X)]$ directly proves non-negativity of KL divergence and the variational ELBO.'
    },
    {
      part: 'part-23', num: '23.4', core: true,
      title: 'Phương pháp gradient ngẫu nhiên', titleEn: 'Stochastic Gradient Methods',
      secTitle: 'SGD, Mini-Batch, Phương sai nhiễu và Giảm phương sai',
      secTitleEn: 'SGD, Mini-Batches, Gradient Noise and Learning Rate Decay',
      p1: 'Thay vì tính gradient trên toàn bộ $n$ mẫu mỗi bước, **SGD** ước lượng không chệch gradient từ một mini-batch $\\mathcal{B}$ kích thước $B$, làm giảm phương sai nhiễu theo tỉ lệ $1/B$ (Phương trình (23.4.1)). Để hội tụ về đúng cực tiểu bất chấp nhiễu lấy mẫu, tốc độ học $\\eta_t$ cần thỏa điều kiện Robbins–Monro: $\\sum \\eta_t = \\infty$ và $\\sum \\eta_t^2 < \\infty$ (hoặc lịch trình Cosine Annealing).',
      p1En: 'Rather than full-dataset gradients, **mini-batch SGD** uses an unbiased batch estimate whose variance scales as $1/B$ (Equation 23.4.1). Convergence requires decaying step sizes (Robbins–Monro or Cosine Annealing).',
      eq1: '\\mathbf{g}_t = \\frac{1}{|\\mathcal{B}_t|} \\sum_{i \\in \\mathcal{B}_t} \\nabla f_i(\\mathbf{x}_t), \\qquad \\mathrm{Var}(\\mathbf{g}_t) = \\frac{\\sigma^2}{|\\mathcal{B}_t|}.',
      code: `sigma2 = 4.0
for B in [1, 16, 64, 256]:
    print("Batch size B =", B, "| Grad variance:", sigma2 / B)`,
      output: `Batch size B = 1 | Grad variance: 4.0\nBatch size B = 16 | Grad variance: 0.25\nBatch size B = 64 | Grad variance: 0.0625\nBatch size B = 256 | Grad variance: 0.015625`,
      summary: 'Nhiễu mini-batch không chỉ giúp tăng tốc tính toán trên GPU mà còn đóng vai trò điều chuẩn ngầm giúp SGD thoát khỏi điểm yên ngựa và cực tiểu nhọn.',
      summaryEn: 'Mini-batch noise enables GPU throughput and acts as implicit regularization helping SGD escape saddle points and sharp minima.'
    },
    {
      part: 'part-23', num: '23.5', core: true,
      title: 'Các phương pháp thích nghi', titleEn: 'Adaptive Methods',
      secTitle: 'AdaGrad, RMSProp, Adam và Tách suy giảm trọng số AdamW',
      secTitleEn: 'AdaGrad, RMSProp, Adam and Decoupled Weight Decay (AdamW)',
      p1: 'Các bộ tối ưu thích nghi tự động điều chỉnh tốc độ học riêng cho từng tọa độ dựa trên lịch sử bình phương gradient: **AdaGrad** tích lũy toàn bộ (dễ tắt tốc độ học), **RMSProp** dùng trung bình trượt hàm mũ, còn **AdamW** kết hợp động lượng bậc 1, chuẩn hóa bậc 2 có hiệu chỉnh độ lệch và **tách riêng Weight Decay** khỏi bước chia thích nghi (Phương trình (23.5.1)) — bộ tối ưu mặc định cho hầu hết mọi Transformer hiện đại.',
      p1En: 'Adaptive optimizers scale per-coordinate step sizes using running squared gradients: **AdaGrad**, **RMSProp**, and **AdamW** (Equation 23.5.1), which decouples weight decay from adaptive preconditioning and is the standard optimizer for Transformers.',
      eq1: '\\mathbf{x}_t = (1 - \\eta\\lambda)\\mathbf{x}_{t-1} - \\eta\\frac{\\hat{\\mathbf{m}}_t}{\\sqrt{\\hat{\\mathbf{v}}_t} + \\epsilon}.',
      code: `x, m, v, g = 1.0, 0.0, 0.0, 0.5
b1, b2, lr, wd, eps = 0.9, 0.999, 0.01, 0.01, 1e-8
m = b1 * m + (1 - b1) * g
v = b2 * v + (1 - b2) * (g * g)
m_hat, v_hat = m / (1 - b1), v / (1 - b2)
x_new = (1 - lr * wd) * x - lr * m_hat / (v_hat ** 0.5 + eps)
print("AdamW updated x:", x_new)`,
      output: `AdamW updated x: 0.9899`,
      summary: 'AdamW khắc phục nhược điểm điều chuẩn L2 không đồng đều của Adam gốc và ổn định vượt trội khi huấn luyện mạng Transformer/LLM.',
      summaryEn: 'AdamW fixes L2 coupling in standard Adam and delivers superior generalization across Transformer and LLM training.'
    },
    {
      part: 'part-23', num: '23.6', core: false,
      title: 'Tối ưu hóa có ràng buộc', titleEn: 'Constrained Optimization',
      secTitle: 'Hạ gradient chiếu (PGD), Nhân tử Lagrange và Điều kiện KKT',
      secTitleEn: 'Projected Gradient Descent, Lagrange Multipliers and KKT Conditions',
      p1: 'Khi nghiệm $\\mathbf{x}$ phải thuộc tập ràng buộc $\\mathcal{C}$ (ví dụ $\\|\\mathbf{x}\\|_2 \\le r$ trong cắt chuẩn gradient, hoặc simplex xác suất $\\sum x_i = 1, x_i \\ge 0$), ta sử dụng **Projected Gradient Descent** $\\mathbf{x}_{t+1} = \\Pi_{\\mathcal{C}}(\\mathbf{x}_t - \\eta\\nabla f(\\mathbf{x}_t))$ hoặc xây dựng **hàm Lagrange** (Phương trình (23.6.1)) với các điều kiện tối ưu cần **Karush–Kuhn–Tucker (KKT)**.',
      p1En: 'When parameters must lie in a feasible set $\\mathcal{C}$, we apply **Projected Gradient Descent** or introduce **Lagrange multipliers** (Equation 23.6.1) governed by the **KKT optimality conditions**.',
      eq1: '\\mathcal{L}(\\mathbf{x}, \\boldsymbol{\\lambda}, \\boldsymbol{\\nu}) = f(\\mathbf{x}) + \\sum_i \\lambda_i g_i(\\mathbf{x}) + \\sum_j \\nu_j h_j(\\mathbf{x}), \\qquad \\lambda_i \\ge 0,\\; \\lambda_i g_i(\\mathbf{x}) = 0.',
      code: `import torch
# Chiếu bước gradient lên hình cầu L2 bán kính r = 1.0
x = torch.tensor([1.2, 1.6])
r = 1.0
norm_x = torch.norm(x).item()
x_proj = x * (r / norm_x) if norm_x > r else x
print("Original norm:", norm_x, "| Projected x:", x_proj)`,
      output: `Original norm: 2.0 | Projected x: tensor([0.6000, 0.8000])`,
      summary: 'Điều kiện KKT tổng quát hóa $\\nabla f = 0$ sang bài toán có ràng buộc bất đẳng thức và là cơ sở toán học của SVM cùng bài toán đối ngẫu.',
      summaryEn: 'KKT conditions generalize $\\nabla f = 0$ to constrained problems, forming the theoretical foundation of SVMs and duality.'
    },
    {
      part: 'part-23', num: '23.7', core: false,
      title: 'Đối ngẫu', titleEn: 'Duality',
      secTitle: 'Đối ngẫu Lagrange, Đối ngẫu yếu/mạnh và Điều kiện Slater',
      secTitleEn: 'Lagrange Duality, Weak/Strong Duality and Slater\'s Condition',
      p1: 'Hàm đối ngẫu Lagrange $g(\\boldsymbol{\\lambda}, \\boldsymbol{\\nu}) = \\inf_{\\mathbf{x}} \\mathcal{L}(\\mathbf{x}, \\boldsymbol{\\lambda}, \\boldsymbol{\\nu})$ luôn là hàm lõm bất kể bài toán gốc có lồi hay không, và luôn cung cấp cận dưới cho nghiệm gốc (**Đối ngẫu yếu**: $d^* \\le p^*$, Phương trình (23.7.1)). Khi bài toán gốc lồi và thỏa điều kiện Slater, ta đạt **Đối ngẫu mạnh** ($d^* = p^*$), cho phép giải SVM trong không gian kernel vô hạn chiều.',
      p1En: 'The Lagrange dual $g(\\boldsymbol{\\lambda}, \\boldsymbol{\\nu}) = \\inf_{\\mathbf{x}} \\mathcal{L}$ is always concave and lower-bounds the primal optimum (**weak duality**, Equation 23.7.1). Under convexity and Slater\'s condition, **strong duality** holds ($d^* = p^*$).',
      eq1: 'd^* = \\max_{\\boldsymbol{\\lambda} \\ge 0,\\, \\boldsymbol{\\nu}} \\min_{\\mathbf{x}} \\mathcal{L}(\\mathbf{x}, \\boldsymbol{\\lambda}, \\boldsymbol{\\nu}) \\le \\min_{\\mathbf{x}} \\max_{\\boldsymbol{\\lambda} \\ge 0,\\, \\boldsymbol{\\nu}} \\mathcal{L}(\\mathbf{x}, \\boldsymbol{\\lambda}, \\boldsymbol{\\nu}) = p^*.',
      summary: 'Đối ngẫu biến đổi bài toán tối ưu gốc khó giải thành bài toán lồi dễ xử lý hơn, đồng thời mở ra công thức Kernel Trick và phân kỳ Wasserstein đối ngẫu.',
      summaryEn: 'Duality converts constrained primals into tractable convex duals, enabling kernel methods and Wasserstein duals.'
    },
    {
      part: 'part-23', num: '23.8', core: false,
      title: 'Tính ổn định số và tính điều kiện', titleEn: 'Numerical Stability and Conditioning',
      secTitle: 'Tràn số mũ, Log-Sum-Exp Trick và Triệt tiêu/Bùng nổ Gradient',
      secTitleEn: 'Floating-Point Overflow, Log-Sum-Exp Trick and Conditioning',
      p1: 'Máy tính dùng số thực dấu phẩy động hữu hạn (FP32, FP16, BF16). Khi tính $\\mathrm{softmax}(\\mathbf{z})$ hoặc $\\log\\sum_i e^{z_i}$ với $z_i = 1000$, phép lũy thừa tràn số thành `inf/nan`. Thủ thuật **Log-Sum-Exp** (Phương trình (23.8.1)) trừ giá trị cực đại $m = \\max_i z_i$ trước khi tính mũ, bảo đảm ổn định số tuyệt đối.',
      p1En: 'Finite-precision arithmetic (FP32/FP16/BF16) overflows when exponentiating large logits. The **Log-Sum-Exp trick** (Equation 23.8.1) shifts by $m = \\max_i z_i$ before exponentiation for exact numerical stability.',
      eq1: '\\log\\sum_{i=1}^{n} e^{z_i} = m + \\log\\sum_{i=1}^{n} e^{z_i - m}, \\qquad m = \\max_i z_i.',
      code: `import torch
z = torch.tensor([1000.0, 1001.0, 999.0])
m = 1001.0
lse = m + torch.log(torch.exp(z - m).sum()).item()
print("Stable LogSumExp:", lse)`,
      output: `Stable LogSumExp: 1001.4076`,
      summary: 'Luôn ưu tiên các hàm hợp nhất ổn định số như `F.cross_entropy` và `BCEWithLogitsLoss` thay vì tự gọi `log(softmax(x))`.',
      summaryEn: 'Always prefer fused numerically stable primitives like `F.cross_entropy` and `BCEWithLogitsLoss` over naive `log(softmax(x))`.'
    },
    {
      part: 'part-23', num: '23.9', core: false,
      title: 'Đọc thêm (Tối ưu hóa)', titleEn: 'Further Reading (Optimization)',
      secTitle: 'Tài liệu mở rộng về Tối ưu lồi và Tối ưu phi lồi trong Học sâu',
      secTitleEn: 'Extended Readings on Convex and Non-Convex Optimization',
      p1: 'Đọc thêm *Convex Optimization* (Boyd và Vandenberghe — kinh điển về tập lồi, KKT và đối ngẫu), *Introductory Lectures on Convex Optimization* (Nesterov) và liên hệ thực hành tại [Mục 9.1 SGD, Momentum và Adam](#/lesson/bai-12b).',
      p1En: 'Consult Boyd and Vandenberghe (*Convex Optimization*), Nesterov (*Introductory Lectures*), and hands-on deep learning optimizers in [Section 9.1](#/lesson/bai-12b).',
      summary: 'Sự kết hợp giữa giải tích độ cong, nhiễu SGD, tiền điều kiện thích nghi và ổn định số quyết định khả năng huấn luyện các mô hình tỷ tham số.',
      summaryEn: 'Curvature, stochastic noise, adaptive preconditioning, and numerical conditioning jointly govern billion-parameter training.'
    },

    /* ==================== CHƯƠNG 24: XÁC SUẤT VÀ HỌC THỐNG KÊ (24.1 – 24.12) ==================== */
    {
      part: 'part-24', num: '24.1', core: true,
      title: 'Biến ngẫu nhiên', titleEn: 'Random Variables',
      secTitle: 'Không gian xác suất, PMF/PDF, Kỳ vọng và Phương sai',
      secTitleEn: 'Probability Spaces, PMF/PDF, Expectation and Variance',
      p1: 'Biến ngẫu nhiên ánh xạ kết cục ngẫu nhiên sang số thực, được đặc trưng bởi hàm khối xác suất (PMF) cho biến rời rạc hoặc hàm mật độ (PDF) cho biến liên tục. **Kỳ vọng** mang tính tuyến tính ($\\mathbb{E}[aX + bY] = a\\mathbb{E}[X] + b\\mathbb{E}[Y]$ ngay cả khi $X, Y$ phụ thuộc), còn **Phương sai** và **Hiệp phương sai** đo mức độ phân tán và tương quan tuyến tính (Phương trình (24.1.1)).',
      p1En: 'Random variables map outcomes to real numbers via PMFs or PDFs. **Expectation** is always linear, while **variance** and **covariance** quantify spread and linear dependence (Equation 24.1.1).',
      eq1: '\\mathrm{Var}(X) = \\mathbb{E}[X^2] - (\\mathbb{E}[X])^2, \\qquad \\mathrm{Cov}(X, Y) = \\mathbb{E}[XY] - \\mathbb{E}[X]\\mathbb{E}[Y].',
      code: `import torch
x = torch.tensor([1.0, 2.0, 3.0, 4.0])
mean = x.mean().item()
var = ((x - mean) ** 2).mean().item()
print("E[X]:", mean, "| Var(X):", var)`,
      output: `E[X]: 2.5 | Var(X): 1.25`,
      summary: 'Mọi mô hình học máy xác suất đều đặt mô hình hóa dữ liệu và bất định dựa trên kỳ vọng, phương sai và hiệp phương sai của biến ngẫu nhiên.',
      summaryEn: 'Expectation, variance, and covariance form the vocabulary for modeling uncertainty across statistical machine learning.'
    },
    {
      part: 'part-24', num: '24.2', core: false,
      title: 'Phân phối đồng thời và biến đổi biến', titleEn: 'Joint Distributions and Transformations',
      secTitle: 'Biên hóa, Quy tắc nhân, Định lý Bayes và Mật độ sau biến đổi',
      secTitleEn: 'Marginalization, Product Rule, Bayes Theorem and Transformed Densities',
      p1: 'Mọi suy luận xác suất đa biến đều dựa trên hai phép toán cơ bản: **quy tắc tổng (biên hóa)** $p(x) = \\int p(x, y)dy$ và **quy tắc tích** $p(x, y) = p(y\\mid x)p(x)$, dẫn thẳng tới **Định lý Bayes** ở Phương trình (24.2.1). Khi biến đổi $\\mathbf{y} = f(\\mathbf{x})$ bằng ánh xạ khả nghịch, mật độ mới được tính bởi $p_Y(\\mathbf{y}) = p_X(f^{-1}(\\mathbf{y})) |\\det \\mathbf{J}_{f^{-1}}(\\mathbf{y})|$.',
      p1En: 'Multivariate probabilistic inference rests on the **sum rule** (marginalization) and **product rule**, yielding **Bayes\' theorem** (Equation 24.2.1), alongside Jacobian change-of-variables for invertible transformations.',
      eq1: 'p(\\theta \\mid \\mathcal{D}) = \\frac{p(\\mathcal{D} \\mid \\theta)\\,p(\\theta)}{\\int p(\\mathcal{D} \\mid \\theta^{\\prime})\\,p(\\theta^{\\prime})\\,d\\theta^{\\prime}}.',
      summary: 'Định lý Bayes cập nhật niềm tin tiên nghiệm $p(\\theta)$ thành hậu nghiệm $p(\\theta\\mid\\mathcal{D})$ sau khi quan sát dữ liệu.',
      summaryEn: 'Bayes\' rule updates prior beliefs $p(\\theta)$ into posteriors $p(\\theta\\mid\\mathcal{D})$ given observed data.'
    },
    {
      part: 'part-24', num: '24.3', core: true,
      title: 'Phân phối xác suất', titleEn: 'Distributions',
      secTitle: 'Bernoulli, Categorical, Poisson, Chuẩn đa biến và Định lý Giới hạn Trung tâm',
      secTitleEn: 'Bernoulli, Categorical, Poisson, Multivariate Gaussian and CLT',
      p1: 'Các hàm mất mát kinh điển tương ứng trực tiếp với log-hợp lý của các phân phối xác suất: **Bernoulli** → Binary Cross-Entropy; **Categorical** → Softmax Cross-Entropy; **Gaussian (Chuẩn)** → MSE. Hàm mật độ chuẩn đa biến $\\mathcal{N}(\\boldsymbol{\\mu}, \\mathbf{\\Sigma})$ (Phương trình (24.3.1)) giữ vai trò trung tâm nhờ **Định lý Giới hạn Trung tâm (CLT)** và tính đóng dưới phép biên hóa/điều kiện hóa.',
      p1En: 'Standard losses correspond to negative log-likelihoods: **Bernoulli** → BCE, **Categorical** → Cross-Entropy, **Gaussian** → MSE. The multivariate Gaussian (Equation 24.3.1) is central due to the CLT and closed-form marginals/conditionals.',
      eq1: '\\mathcal{N}(\\mathbf{x} \\mid \\boldsymbol{\\mu}, \\mathbf{\\Sigma}) = \\frac{1}{(2\\pi)^{d/2}|\\mathbf{\\Sigma}|^{1/2}} \\exp\\!\\left(-\\frac{1}{2}(\\mathbf{x}-\\boldsymbol{\\mu})^{\\top}\\mathbf{\\Sigma}^{-1}(\\mathbf{x}-\\boldsymbol{\\mu})\\right).',
      code: `# Mật độ chuẩn 1D N(0, 1) tại x = 0 và x = 1
import math
pdf0 = (1.0 / (2 * 3.14159265) ** 0.5) * (2.718281828 ** 0.0)
pdf1 = (1.0 / (2 * 3.14159265) ** 0.5) * (2.718281828 ** (-0.5))
print("N(0,1) at x=0:", pdf0, "| at x=1:", pdf1)`,
      output: `N(0,1) at x=0: 0.398942 | at x=1: 0.241971`,
      summary: 'Lựa chọn phân phối đầu ra phù hợp với bản chất dữ liệu tự động xác định kiến trúc tầng cuối và hàm mất mát đúng đắn.',
      summaryEn: 'Choosing the right output distribution automatically dictates both the final activation and loss function.'
    },
    {
      part: 'part-24', num: '24.4', core: false,
      title: 'Họ phân phối mũ', titleEn: 'The Exponential Family',
      secTitle: 'Tham số tự nhiên, Thống kê đủ và Hàm log-phân hoạch A(η)',
      secTitleEn: 'Natural Parameters, Sufficient Statistics and Log-Partition Function A(η)',
      p1: 'Hầu hết các phân phối quen thuộc (Bernoulli, Categorical, Gaussian, Poisson, Gamma, Dirichlet) đều là trường hợp đặc biệt của **Họ phân phối mũ** (Phương trình (24.4.1)). Điểm kỳ diệu là đạo hàm bậc 1 của hàm log-phân hoạch $A(\\boldsymbol{\\eta})$ bằng đúng kỳ vọng của thống kê đủ ($\\nabla A(\\boldsymbol{\\eta}) = \\mathbb{E}[T(\\mathbf{x})]$), còn đạo hàm bậc 2 bằng ma trận hiệp phương sai $\\mathrm{Cov}(T(\\mathbf{x})) \\succeq 0$ — bảo đảm $A(\\boldsymbol{\\eta})$ luôn lồi!',
      p1En: 'Bernoulli, Categorical, Gaussian, Poisson, and Dirichlet all belong to the **Exponential Family** (Equation 24.4.1). Crucially, $\\nabla A(\\boldsymbol{\\eta}) = \\mathbb{E}[T(\\mathbf{x})]$ and $\\nabla^2 A(\\boldsymbol{\\eta}) = \\mathrm{Cov}(T(\\mathbf{x})) \\succeq 0$, proving convexity of the log-partition function.',
      eq1: 'p(\\mathbf{x} \\mid \\boldsymbol{\\eta}) = h(\\mathbf{x})\\exp\\!\\left(\\boldsymbol{\\eta}^{\\top} T(\\mathbf{x}) - A(\\boldsymbol{\\eta})\\right).',
      summary: 'Họ phân phối mũ thống nhất Mô hình tuyến tính tổng quát (GLM), tiên nghiệm liên hợp Bayes và nguyên lý Entropy cực đại.',
      summaryEn: 'The exponential family unifies GLMs, conjugate Bayesian priors, and the Maximum Entropy principle.'
    },
    {
      part: 'part-24', num: '24.5', core: false,
      title: 'Thống kê', titleEn: 'Statistics',
      secTitle: 'Ước lượng không chệch, Khoảng tin cậy, Kiểm định giả thuyết và Bootstrap',
      secTitleEn: 'Unbiased Estimators, Confidence Intervals, Hypothesis Testing and Bootstrap',
      p1: 'Thống kê suy luận đánh giá độ tin cậy của ước lượng $\\hat{\\theta}$ rút từ mẫu hữu hạn $n$ thông qua **độ chệch (Bias)**, **phương sai** và sai số bình phương trung bình $\\mathrm{MSE}(\\hat{\\theta}) = \\mathrm{Bias}^2 + \\mathrm{Var}$ (Phương trình (24.5.1)). Khi không biết phân phối giải tích của thống kê, **Bootstrap** lấy mẫu lại có hoàn lại nhiều lần để ước lượng trực tiếp khoảng tin cậy cho độ chính xác mô hình.',
      p1En: 'Statistical inference assesses finite-sample estimators via **Bias**, **Variance**, and $\\mathrm{MSE} = \\mathrm{Bias}^2 + \\mathrm{Var}$ (Equation 24.5.1), using **Bootstrap** resampling for non-parametric confidence intervals.',
      eq1: '\\mathrm{MSE}(\\hat{\\theta}) = \\mathbb{E}\\!\\left[(\\hat{\\theta} - \\theta)^2\\right] = \\big(\\mathbb{E}[\\hat{\\theta}] - \\theta\\big)^2 + \\mathrm{Var}(\\hat{\\theta}).',
      code: `samples = [0.81, 0.84, 0.82, 0.85, 0.83]
m = sum(samples) / len(samples)
s2 = sum((v - m) ** 2 for v in samples) / (len(samples) - 1)
se = (s2 / len(samples)) ** 0.5
print("Mean acc:", m, "| 95% CI half-width (~1.96*SE):", 1.96 * se)`,
      output: `Mean acc: 0.83 | 95% CI half-width (~1.96*SE): 0.013859`,
      summary: 'Luôn báo cáo sai số chuẩn / khoảng tin cậy khi so sánh hai mô hình Học sâu thay vì chỉ so sánh một con số điểm đơn lẻ.',
      summaryEn: 'Always report standard errors or confidence intervals when comparing models rather than single-run point scores.'
    },
    {
      part: 'part-24', num: '24.6', core: true,
      title: 'Hợp lý cực đại', titleEn: 'Maximum Likelihood',
      secTitle: 'Nguyên lý MLE, Log-Likelihood và Kết nối với MAP / Regularization',
      secTitleEn: 'Maximum Likelihood Estimation (MLE) and MAP Regularization',
      p1: '**Ước lượng Hợp lý Cực đại (MLE)** chọn tham số $\\theta$ tối đa hóa xác suất sinh ra tập dữ liệu quan sát $\\mathcal{D} = \\{x_1,\\dots,x_n\\}$ (Phương trình (24.6.1)), tương đương cực tiểu hóa **Negative Log-Likelihood (NLL)**. Khi cộng thêm tiên nghiệm Gauss $\\log p(\\theta) = -\\frac{\\lambda}{2}\\|\\theta\\|_2^2$, ta thu được **MAP** — giải thích nguồn gốc xác suất của L2 Weight Decay!',
      p1En: '**Maximum Likelihood Estimation (MLE)** maximizes the data probability (Equation 24.6.1), equivalently minimizing Negative Log-Likelihood. Adding a Gaussian prior yields **MAP estimation**, which is precisely $L_2$ weight decay.',
      eq1: '\\hat{\\theta}_{\\mathrm{MLE}} = \\arg\\max_{\\theta} \\sum_{i=1}^{n} \\log p(x_i \\mid \\theta), \\qquad \\hat{\\theta}_{\\mathrm{MAP}} = \\arg\\max_{\\theta} \\left[\\sum_{i=1}^{n}\\log p(x_i \\mid \\theta) + \\log p(\\theta)\\right].',
      code: `# MLE của xác suất mặt ngửa p khi tung đồng xu 10 lần được 7 mặt ngửa
k, n = 7.0, 10.0
p_mle = k / n
print("MLE p_hat =", p_mle)`,
      output: `MLE p_hat = 0.7`,
      summary: 'Hầu hết quy trình huấn luyện mạng nơ-ron (MSE, Cross-Entropy, Weight Decay) đều là ứng dụng trực tiếp của MLE và MAP.',
      summaryEn: 'MSE, Cross-Entropy, and Weight Decay all arise directly from MLE and MAP estimation.'
    },
    {
      part: 'part-24', num: '24.7', core: true,
      title: 'Biến tiềm ẩn, EM và ELBO', titleEn: 'Latent Variables, EM, and the ELBO',
      secTitle: 'Mô hình hỗn hợp Gauss (GMM), Thuật toán EM và Cận dưới biến phân ELBO',
      secTitleEn: 'Gaussian Mixture Models, Expectation-Maximization and the Variational ELBO',
      p1: 'Khi dữ liệu có cấu trúc ẩn $\\mathbf{z}$ (như nhãn cụm trong GMM hoặc mã ẩn trong **VAE**), log-hợp lý biên $\\log p_\\theta(\\mathbf{x}) = \\log \\int p_\\theta(\\mathbf{x}, \\mathbf{z})d\\mathbf{z}$ không tính trực tiếp được. Áp dụng bất đẳng thức Jensen với phân phối xấp xỉ $q_\\phi(\\mathbf{z}\\mid\\mathbf{x})$ cho ta **Evidence Lower Bound (ELBO)** ở Phương trình (24.7.1):',
      p1En: 'With latent variables $\\mathbf{z}$ (as in GMMs or **VAEs**), marginal log-likelihood $\\log\\int p_\\theta(\\mathbf{x},\\mathbf{z})d\\mathbf{z}$ is intractable. Jensen\'s inequality yields the **Evidence Lower Bound (ELBO)** (Equation 24.7.1):',
      eq1: '\\log p_\\theta(\\mathbf{x}) \\ge \\mathrm{ELBO}(\\theta, \\phi) = \\mathbb{E}_{q_\\phi(\\mathbf{z}\\mid\\mathbf{x})}\\!\\left[\\log p_\\theta(\\mathbf{x} \\mid \\mathbf{z})\\right] - D_{\\mathrm{KL}}\\big(q_\\phi(\\mathbf{z}\\mid\\mathbf{x}) \\,\\|\\, p(\\mathbf{z})\\big).',
      code: `recon_logp = -12.4
kl_div = 2.1
elbo = recon_logp - kl_div
print("ELBO = E[log p(x|z)] - KL(q||p) =", elbo)`,
      output: `ELBO = E[log p(x|z)] - KL(q||p) = -14.5`,
      summary: 'Thuật toán EM tối ưu luân phiên E-step (khớp $q = p(\\mathbf{z}\\mid\\mathbf{x})$) và M-step (tối đa ELBO theo $\\theta$); VAE tối ưu đồng thời ELBO bằng SGD và Reparameterization Trick.',
      summaryEn: 'EM alternates exact E-steps and M-steps on the ELBO, while VAEs optimize the ELBO jointly via SGD and reparameterization.'
    },
    {
      part: 'part-24', num: '24.8', core: false,
      title: 'Tính toán Bayes', titleEn: 'Bayesian Computation',
      secTitle: 'Xấp xỉ Laplace, Suy luận biến phân (VI) và Lấy mẫu MCMC / HMC',
      secTitleEn: 'Laplace Approximation, Variational Inference and MCMC / Hamiltonian MC',
      p1: 'Để tính tích phân hậu nghiệm Bayes $p(y^* \\mid x^*, \\mathcal{D}) = \\int p(y^*\\mid x^*,\\theta)p(\\theta\\mid\\mathcal{D})d\\theta$ ở số chiều cao, ta có ba trường phái lớn: **Laplace Approximation** (xấp xỉ hậu nghiệm bằng phân phối chuẩn quanh điểm MAP dùng Hessian), **Variational Inference (VI)** (tối ưu ELBO trong họ phân phối đơn giản), và **MCMC / HMC / Langevin Dynamics** (lấy mẫu trực tiếp từ phân phối hậu nghiệm mà không cần biết hằng số chuẩn hóa).',
      p1En: 'High-dimensional Bayesian posteriors are approximated via three families: **Laplace approximation** (Gaussian around MAP), **Variational Inference** (optimizing ELBO), and **MCMC / HMC / Langevin sampling** using unnormalized log-densities.',
      eq1: 'p(\\theta \\mid \\mathcal{D}) \\approx \\mathcal{N}\\!\\left(\\hat{\\theta}_{\\mathrm{MAP}},\\; \\big[-\\nabla^2 \\log p(\\hat{\\theta}_{\\mathrm{MAP}}, \\mathcal{D})\\big]^{-1}\\right).',
      summary: 'Tính toán Bayes đánh đổi giữa tốc độ (Laplace, VI) và tính chính xác tiệm cận không chệch (MCMC / HMC).',
      summaryEn: 'Bayesian computation trades off speed (Laplace, VI) against asymptotic exactness (MCMC / HMC).'
    },
    {
      part: 'part-24', num: '24.9', core: false,
      title: 'Bất đẳng thức tập trung', titleEn: 'Concentration Inequalities',
      secTitle: 'Markov, Chebyshev và Bất đẳng thức Hoeffding',
      secTitleEn: 'Markov, Chebyshev and Hoeffding Inequalities',
      p1: '**Bất đẳng thức tập trung** định lượng tốc độ hội tụ của trung bình mẫu $\\bar{X}_n$ về kỳ vọng thật $\\mu$ khi $n$ tăng. Với biến ngẫu nhiên độc lập bị chặn $X_i \\in [a, b]$, **Bất đẳng thức Hoeffding** (Phương trình (24.9.1)) cho thấy xác suất sai lệch quá $\\epsilon$ giảm **theo hàm mũ** của $n$:',
      p1En: '**Concentration inequalities** quantify how fast sample means $\\bar{X}_n$ converge to true expectations $\\mu$. For bounded i.i.d. variables $X_i \\in [a, b]$, **Hoeffding\'s inequality** (Equation 24.9.1) guarantees exponential tail decay in $n$:',
      eq1: 'P\\big(|\\bar{X}_n - \\mu| \\ge \\epsilon\\big) \\le 2\\exp\\!\\left(-\\frac{2n\\epsilon^2}{(b - a)^2}\\right).',
      code: `n, eps = 500, 0.05
bound = 2.0 * (2.718281828 ** (-2.0 * n * eps * eps))
print("Hoeffding bound for P(|mean - mu| >= 0.05) at n=500:", bound)`,
      output: `Hoeffding bound for P(|mean - mu| >= 0.05) at n=500: 0.16417`,
      summary: 'Bất đẳng thức Hoeffding là viên gạch đầu tiên để chứng minh độ phức tạp mẫu (sample complexity) trong lý thuyết học thống kê.',
      summaryEn: 'Hoeffding\'s bound is the primary building block for finite-sample generalization guarantees.'
    },
    {
      part: 'part-24', num: '24.10', core: false,
      title: 'Hội tụ đều và khái quát hóa', titleEn: 'Uniform Convergence and Generalization',
      secTitle: 'Chặn PAC, Chiều VC và Độ phức tạp Rademacher',
      secTitleEn: 'PAC Bounds, VC Dimension and Rademacher Complexity',
      p1: 'Do mô hình $\\hat{h}$ được chọn *sau khi nhìn thấy tập huấn luyện*, ta cần **hội tụ đều** đồng thời trên toàn bộ lớp giả thuyết $\\mathcal{H}$. Với lớp hữu hạn $|\\mathcal{H}|$, bất đẳng thức hợp kết hợp Hoeffding cho chặn khái quát hóa ở Phương trình (24.10.1); với lớp vô hạn, ta thay $\\log|\\mathcal{H}|$ bằng **chiều VC** hoặc **độ phức tạp Rademacher**.',
      p1En: 'Because the learned hypothesis $\\hat{h}$ depends on the training sample, generalization requires **uniform convergence** over $\\mathcal{H}$ (Equation 24.10.1), measured for infinite classes by **VC dimension** or **Rademacher complexity**.',
      eq1: 'R(\\hat{h}) - \\hat{R}_n(\\hat{h}) \\le \\sqrt{\\frac{\\log|\\mathcal{H}| + \\log(2/\\delta)}{2n}} \\quad \\text{với xác suất } \\ge 1 - \\delta.',
      summary: 'Khoảng cách khái quát hóa tỉ lệ thuận với căn bậc hai độ phức tạp lớp mô hình và tỉ lệ nghịch với $\\sqrt{n}$.',
      summaryEn: 'Classical generalization gaps scale with the square root of hypothesis complexity divided by $\\sqrt{n}$.'
    },
    {
      part: 'part-24', num: '24.11', core: false,
      title: 'Bayes ngây thơ', titleEn: 'Naive Bayes',
      secTitle: 'Giả thiết độc lập có điều kiện và Làm mịn Laplace',
      secTitleEn: 'Conditional Independence Assumption and Laplace Smoothing',
      p1: 'Bộ phân loại **Naive Bayes** giả định các đặc trưng $x_1,\\dots,x_d$ độc lập có điều kiện khi biết nhãn lớp $y$ (Phương trình (24.11.1)), giảm số tham số từ $O(2^d)$ xuống chỉ còn $O(d)$. Làm mịn Laplace (cộng $1$ vào tử số và $K$ vào mẫu số) ngăn xác suất bằng $0$ khi gặp từ chưa từng xuất hiện trong tập huấn luyện.',
      p1En: '**Naive Bayes** assumes features are conditionally independent given class $y$ (Equation 24.11.1), slashing parameters from $O(2^d)$ to $O(d)$, while Laplace smoothing prevents zero-probability underflow on unseen tokens.',
      eq1: '\\hat{y} = \\arg\\max_{y} \\left[\\log P(y) + \\sum_{j=1}^{d} \\log P(x_j \\mid y)\\right].',
      code: `# Ước lượng P(word|spam) với Laplace smoothing (alpha=1, V=1000)
count_w, total_words, V = 0.0, 500.0, 1000.0
p_smooth = (count_w + 1.0) / (total_words + V)
print("Laplace-smoothed P(unseen | spam):", p_smooth)`,
      output: `Laplace-smoothed P(unseen | spam): 0.000667`,
      summary: 'Dù giả thiết độc lập đơn giản, Naive Bayes cực nhanh, khó quá khớp và vẫn là đường cơ sở (baseline) xuất sắc cho lọc thư rác và phân loại văn bản.',
      summaryEn: 'Despite its simplicity, Naive Bayes is fast, resistant to overfitting, and a strong baseline for text classification.'
    },
    {
      part: 'part-24', num: '24.12', core: false,
      title: 'Đọc thêm (Xác suất và Thống kê)', titleEn: 'Further Reading (Probability and Statistics)',
      secTitle: 'Giáo trình kinh điển về Học máy xác suất',
      secTitleEn: 'Classic References on Probabilistic Machine Learning',
      p1: 'Tham khảo thêm *Probabilistic Machine Learning: An Introduction* (Kevin Murphy), *Pattern Recognition and Machine Learning* (Christopher Bishop) và *Understanding Machine Learning* (Shalev-Shwartz và Ben-David) cùng [Mục 1.6 Xác suất và thống kê](#/lesson/bai-2g).',
      p1En: 'See Murphy (*Probabilistic Machine Learning*), Bishop (*PRML*), Shalev-Shwartz and Ben-David (*Understanding Machine Learning*), and [Section 1.6](#/lesson/bai-2g).',
      summary: 'Tư duy xác suất hợp nhất toàn bộ Học sâu dưới lăng kính ước lượng phân phối, bất định và khái quát hóa.',
      summaryEn: 'Probabilistic modeling unifies deep learning under distribution estimation, uncertainty, and generalization.'
    },

    /* ==================== CHƯƠNG 25: LÝ THUYẾT THÔNG TIN VÀ PHÂN KỲ (25.1 – 25.8) ==================== */
    {
      part: 'part-25', num: '25.1', core: true,
      title: 'Entropy, entropy chéo và phân kỳ KL', titleEn: 'Entropy, Cross-Entropy, and KL Divergence',
      secTitle: 'Độ bất ngờ Shannon, Phân kỳ Kullback–Leibler và Bất đẳng thức Gibbs',
      secTitleEn: 'Shannon Entropy, Kullback–Leibler Divergence and Gibbs\' Inequality',
      p1: '**Entropy Shannon** $H(P) = -\\sum_x P(x)\\log P(x)$ đo số bit trung bình tối thiểu để mã hóa mẫu từ $P$. **Cross-Entropy** $H(P, Q)$ đo độ dài mã khi dùng phân phối mô hình $Q$ thay cho $P$, còn **Phân kỳ KL** $D_{\\mathrm{KL}}(P\\|Q) = H(P, Q) - H(P) \\ge 0$ (Phương trình (25.1.1), Hình 25.1.1) đo lượng bit lãng phí thêm — bằng $0$ khi và chỉ khi $P = Q$.',
      p1En: '**Shannon Entropy** $H(P)$ measures minimum average coding length, **Cross-Entropy** $H(P, Q)$ measures coding length under model $Q$, and **KL Divergence** $D_{\\mathrm{KL}}(P\\|Q) = H(P, Q) - H(P) \\ge 0$ (Equation 25.1.1, Figure 25.1.1) quantifies excess bits.',
      eq1: 'H(P, Q) = H(P) + D_{\\mathrm{KL}}(P \\| Q), \\qquad D_{\\mathrm{KL}}(P \\| Q) = \\sum_{x} P(x)\\log\\frac{P(x)}{Q(x)} \\ge 0.',
      svg: 'kl-entropy-info', cap: 'Hình 25.1.1: Biểu đồ Venn liên hệ Entropy $H(X), H(Y)$, Thông tin tương hỗ $I(X;Y)$ và trực quan Phân kỳ KL $D_{\\mathrm{KL}}(P\\|Q)$.', capEn: 'Figure 25.1.1: Information-theoretic Venn diagram and KL divergence between $P$ and $Q$.',
      code: `import numpy as np
p = np.array([0.7, 0.2, 0.1])
q = np.array([0.5, 0.3, 0.2])
H_p = -np.sum(p * np.log(p))
CE = -np.sum(p * np.log(q))
print("H(P):", H_p, "| Cross-Entropy H(P,Q):", CE, "| KL(P||Q):", CE - H_p)`,
      output: `H(P): 0.801819 | Cross-Entropy H(P,Q): 0.886927 | KL(P||Q): 0.085108`,
      summary: 'Vì $H(P)$ cố định theo dữ liệu, cực tiểu hóa Cross-Entropy Loss trong phân loại và LLM tương đương tuyệt đối với cực tiểu hóa $D_{\\mathrm{KL}}(P\\|Q)$.',
      summaryEn: 'Minimizing Cross-Entropy Loss is mathematically equivalent to minimizing forward KL divergence $D_{\\mathrm{KL}}(P\\|Q)$.'
    },
    {
      part: 'part-25', num: '25.2', core: true,
      title: 'Mã hóa, nén dữ liệu và perplexity', titleEn: 'Codes, Compression, and Perplexity',
      secTitle: 'Định lý mã hóa nguồn Shannon, Mã Huffman và Perplexity của LLM',
      secTitleEn: 'Shannon Source Coding Theorem, Huffman Codes and LLM Perplexity',
      p1: 'Định lý mã hóa nguồn của Shannon khẳng định không mã tiền tố không mất mát nào có độ dài trung bình nhỏ hơn $H_2(P)$ bit/ký hiệu. Đối với mô hình ngôn ngữ tự hồi quy, **Perplexity (PPL)** (Phương trình (25.2.1)) bằng $e^{H(P, Q)}$ — diễn giải trực quan là *số lượng từ lựa chọn trung bình* mà mô hình còn phân vân ở mỗi bước sinh token.',
      p1En: 'Shannon\'s source coding theorem bounds lossless compression by $H_2(P)$ bits/symbol. For language models, **Perplexity** (Equation 25.2.1) equals $\\exp(\\text{Cross-Entropy})$—the effective branching factor at each token prediction.',
      eq1: '\\mathrm{PPL} = \\exp\\!\\left(-\\frac{1}{T}\\sum_{t=1}^{T} \\log P_\\theta(x_t \\mid x_{<t})\\right).',
      code: `avg_nll = 2.302585
ppl = 2.718281828 ** avg_nll
print("Avg NLL (nats):", avg_nll, "| Perplexity (PPL):", ppl)`,
      output: `Avg NLL (nats): 2.302585 | Perplexity (PPL): 10.0`,
      summary: 'Huấn luyện LLM chính là nén văn bản: mô hình có Perplexity càng thấp thì khả năng nén và dự đoán ngôn ngữ càng chính xác.',
      summaryEn: 'Language modeling is compression: lower cross-entropy and perplexity directly equate to tighter lossless coding.'
    },
    {
      part: 'part-25', num: '25.3', core: false,
      title: 'Phân kỳ f', titleEn: 'f-Divergences',
      secTitle: 'Họ phân kỳ tổng quát: KL xuôi, KL ngược, Jensen–Shannon và Total Variation',
      secTitleEn: 'Unified f-Divergence Family: Forward/Reverse KL, JS and Total Variation',
      p1: 'Với mọi hàm lồi $f$ thỏa $f(1) = 0$, **phân kỳ $f$** định nghĩa ở Phương trình (25.3.1) bao quát toàn bộ các độ đo khác biệt phân phối quan trọng: KL xuôi ($f(u) = u\\log u$, xu hướng phủ kín mode — *mean-seeking*), KL ngược ($f(u) = -\\log u$, xu hướng chọn một mode — *mode-seeking*), Jensen–Shannon (hàm mục tiêu GAN gốc), và Total Variation ($f(u) = \\frac{1}{2}|u - 1|$).',
      p1En: 'For any convex $f$ with $f(1) = 0$, **f-divergences** (Equation 25.3.1) unify forward KL (mean-seeking), reverse KL (mode-seeking), Jensen–Shannon (original GAN), and Total Variation.',
      eq1: 'D_f(P \\| Q) = \\int q(x)\\,f\\!\\left(\\frac{p(x)}{q(x)}\\right)dx \\ge f(1) = 0.',
      summary: 'Lựa chọn KL xuôi hay KL ngược quyết định hành vi của mô hình sinh khi phân phối dữ liệu có nhiều đỉnh (multimodal).',
      summaryEn: 'Forward vs. reverse KL dictates whether generative models cover all modes or lock onto a single sharp mode.'
    },
    {
      part: 'part-25', num: '25.4', core: false,
      title: 'Hàm kiểm thử và vận chuyển tối ưu', titleEn: 'Test Functions and Transport',
      secTitle: 'Integral Probability Metrics (MMD) và Khoảng cách Wasserstein (Earth Mover)',
      secTitleEn: 'Integral Probability Metrics (MMD) and Wasserstein Optimal Transport',
      p1: 'Khi hai phân phối $P$ và $Q$ nằm trên các đa tạp thấp chiều không giao nhau (như ảnh thật và ảnh sinh ở đầu quá trình huấn luyện GAN), phân kỳ KL trở thành $+\\infty$ và mất gradient. **Khoảng cách Wasserstein-1** (Phương trình (25.4.1)) đo công vận chuyển khối xác suất nhỏ nhất và có dạng đối ngẫu Kantorovich–Rubinstein trên họ hàm 1-Lipschitz — nền tảng của **WGAN** và **Flow Matching**.',
      p1En: 'When $P$ and $Q$ have disjoint supports, KL diverges to $+\\infty$. **Wasserstein-1 distance** (Equation 25.4.1) measures minimum transport cost and admits the Kantorovich–Rubinstein dual over 1-Lipschitz critics, powering **WGAN** and **Optimal Transport Flow Matching**.',
      eq1: 'W_1(P, Q) = \\inf_{\\gamma \\in \\Pi(P, Q)} \\mathbb{E}_{(x,y)\\sim\\gamma}[\\|x - y\\|] = \\sup_{\\|f\\|_L \\le 1} \\big(\\mathbb{E}_{P}[f(x)] - \\mathbb{E}_{Q}[f(y)]\\big).',
      summary: 'Khoảng cách Wasserstein vẫn liên tục và có gradient mượt ngay cả khi tập hỗ trợ của hai phân phối rời nhau hoàn toàn.',
      summaryEn: 'Wasserstein distances remain smooth with informative gradients even when distribution supports do not overlap.'
    },
    {
      part: 'part-25', num: '25.5', core: false,
      title: 'Phép so sánh dựa trên hàm điểm', titleEn: 'Score-Based Comparisons',
      secTitle: 'Hàm điểm Stein (Score Function) và Phân kỳ Fisher',
      secTitleEn: 'Stein Score Functions and Fisher Divergence',
      p1: '**Hàm điểm (Score function)** $\\mathbf{s}_p(\\mathbf{x}) = \\nabla_{\\mathbf{x}} \\log p(\\mathbf{x})$ hoàn toàn **độc lập với hằng số chuẩn hóa $Z$** của phân phối năng lượng $p(\\mathbf{x}) = e^{-E(\\mathbf{x})}/Z$. Do đó **Phân kỳ Fisher** (Phương trình (25.5.1)) cho phép huấn luyện trực tiếp các mô hình sinh dựa trên điểm số và mô hình khuếch tán (Diffusion Models).',
      p1En: 'The **score function** $\\nabla_{\\mathbf{x}} \\log p(\\mathbf{x})$ is invariant to the intractable normalizing constant $Z$. **Fisher Divergence** (Equation 25.5.1) therefore enables score matching and diffusion model training without computing $Z$.',
      eq1: 'D_F(P \\| Q) = \\frac{1}{2}\\,\\mathbb{E}_{\\mathbf{x}\\sim P}\\!\\left[\\big\\|\\nabla_{\\mathbf{x}}\\log p(\\mathbf{x}) - \\nabla_{\\mathbf{x}}\\log q(\\mathbf{x})\\big\\|_2^2\\right].',
      summary: 'Học trường vector điểm số $\\nabla_{\\mathbf{x}} \\log p(\\mathbf{x})$ tránh hoàn toàn bài toán tính hằng số phân hoạch bất khả thi.',
      summaryEn: 'Learning the score vector field bypasses intractable partition functions completely.'
    },
    {
      part: 'part-25', num: '25.6', core: true,
      title: 'Thông tin tương hỗ', titleEn: 'Mutual Information',
      secTitle: 'Định nghĩa I(X; Y), Bất đẳng thức xử lý dữ liệu và Nút cổ chai thông tin',
      secTitleEn: 'Mutual Information I(X; Y), Data Processing Inequality and Information Bottleneck',
      p1: '**Thông tin tương hỗ** $I(X; Y)$ (Phương trình (25.6.1)) đo lượng bất định của $X$ giảm đi khi biết $Y$ — bằng đúng $D_{\\mathrm{KL}}(P_{X,Y} \\| P_X P_Y)$ nên $I(X;Y) = 0$ khi và chỉ khi $X, Y$ độc lập hoàn toàn (mạnh hơn hệ số tương quan tuyến tính). Theo **Bất đẳng thức xử lý dữ liệu (DPI)**, với xích Markov $X \\to Z \\to Y$, ta luôn có $I(X; Y) \\le I(X; Z)$: xử lý dữ liệu không bao giờ tự sinh thêm thông tin mới.',
      p1En: '**Mutual Information** $I(X; Y)$ (Equation 25.6.1) measures total statistical dependence via $D_{\\mathrm{KL}}(P_{X,Y} \\| P_X P_Y)$. By the **Data Processing Inequality**, Markov chains $X \\to Z \\to Y$ satisfy $I(X; Y) \\le I(X; Z)$.',
      eq1: 'I(X; Y) = H(X) - H(X \\mid Y) = D_{\\mathrm{KL}}\\big(P_{X,Y} \\,\\|\\, P_X \\otimes P_Y\\big) \\ge 0.',
      summary: 'Nguyên lý Information Bottleneck tìm biểu diễn nén tối đa $I(X; Z)$ nhỏ nhưng giữ nguyên thông tin dự đoán nhãn $I(Z; Y)$ lớn.',
      summaryEn: 'The Information Bottleneck seeks compressed representations minimizing $I(X; Z)$ while preserving predictive information $I(Z; Y)$.'
    },
    {
      part: 'part-25', num: '25.7', core: false,
      title: 'Ước lượng thông tin tương hỗ', titleEn: 'Estimating Mutual Information',
      secTitle: 'Chặn biến phân Donsker–Varadhan (MINE) và Học tương phản InfoNCE',
      secTitleEn: 'Donsker–Varadhan (MINE) and Contrastive InfoNCE Lower Bounds',
      p1: 'Ước lượng $I(X; Y)$ ở chiều cao rất khó nếu ước lượng trực tiếp mật độ. Thay vào đó, **InfoNCE** (Phương trình (25.7.1)) sử dụng $K$ mẫu âm trong mini-batch để tạo chặn dưới ổn định cho $I(X; Y)$ — chính là cơ sở lý thuyết của học tự giám sát tương phản **SimCLR** và **CLIP** ([Mục 11.5](#/lesson/bai-16-4)).',
      p1En: 'Direct density estimation fails in high dimensions, so **InfoNCE** (Equation 25.7.1) uses $K$ negative samples to optimize a low-variance lower bound on $I(X; Y)$—underpinning **SimCLR** and **CLIP**.',
      eq1: 'I(X; Y) \\ge \\log K - \\mathcal{L}_{\\text{InfoNCE}}.',
      summary: 'Cực tiểu hóa hàm mất mát tương phản InfoNCE tương đương với tối đa hóa chặn dưới của thông tin tương hỗ giữa các góc nhìn dữ liệu.',
      summaryEn: 'Minimizing InfoNCE contrastive loss maximizes a lower bound on mutual information between paired views.'
    },
    {
      part: 'part-25', num: '25.8', core: false,
      title: 'Đọc thêm (Lý thuyết thông tin)', titleEn: 'Further Reading (Information Theory)',
      secTitle: 'Sách kinh điển về Lý thuyết thông tin và Vận chuyển tối ưu',
      secTitleEn: 'Classic References on Information Theory and Optimal Transport',
      p1: 'Tham khảo *Elements of Information Theory* (Cover và Thomas), *Information Theory, Inference, and Learning Algorithms* (David MacKay) và *Computational Optimal Transport* (Peyré và Cuturi).',
      p1En: 'Consult Cover and Thomas (*Elements of Information Theory*), MacKay (*Information Theory, Inference, and Learning Algorithms*), and Peyré and Cuturi (*Computational Optimal Transport*).',
      summary: 'Lý thuyết thông tin cung cấp ngôn ngữ chung cho hàm mất mát phân loại, nén mô hình ngôn ngữ, VAE, học tương phản và vận chuyển tối ưu.',
      summaryEn: 'Information theory provides a unified foundation for losses, compression, VAEs, contrastive learning, and optimal transport.'
    },

    /* ==================== CHƯƠNG 26: ĐỘNG LỰC HỌC — ODE, SDE và DÒNG SINH (26.1 – 26.8) ==================== */
    {
      part: 'part-26', num: '26.1', core: false,
      title: 'Phương trình vi phân thường', titleEn: 'Ordinary Differential Equations',
      secTitle: 'Trường vector, Bài toán giá trị đầu (IVP) và Liên hệ với ResNet',
      secTitleEn: 'Vector Fields, Initial Value Problems and The Continuous Limit of ResNet',
      p1: 'Một **Phương trình vi phân thường (ODE)** $\\frac{d\\mathbf{h}(t)}{dt} = f(\\mathbf{h}(t), t)$ (Phương trình (26.1.1)) mô tả quỹ đạo tiến hóa liên tục của trạng thái theo thời gian $t$. Đáng chú ý, khối **ResNet** $\\mathbf{h}_{t+1} = \\mathbf{h}_t + f_\\theta(\\mathbf{h}_t)$ chính là phép rời rạc hóa Euler bước $\\Delta t = 1$ của một phương trình ODE liên tục!',
      p1En: 'An **Ordinary Differential Equation (ODE)** (Equation 26.1.1) specifies continuous-time state trajectories. Remarkably, a **ResNet** block $\\mathbf{h}_{t+1} = \\mathbf{h}_t + f_\\theta(\\mathbf{h}_t)$ is simply an Euler discretization ($\Delta t = 1$) of an ODE.',
      eq1: '\\frac{d\\mathbf{h}(t)}{dt} = f_\\theta(\\mathbf{h}(t), t), \\qquad \\mathbf{h}(T) = \\mathbf{h}(0) + \\int_{0}^{T} f_\\theta(\\mathbf{h}(t), t)\\,dt.',
      summary: 'Mạng dư ResNet và dòng chảy chuẩn hóa liên tục đều là những dạng biểu diễn của bài toán giá trị đầu ODE.',
      summaryEn: 'Residual networks and continuous normalizing flows are both instances of ODE initial value problems.'
    },
    {
      part: 'part-26', num: '26.2', core: false,
      title: 'Bộ giải số', titleEn: 'Numerical Solvers',
      secTitle: 'Phương pháp Euler, Heun và Runge–Kutta bậc 4 (RK4)',
      secTitleEn: 'Euler\'s Method, Heun and 4th-Order Runge–Kutta (RK4)',
      p1: 'Vì hầu hết ODE phi tuyến không có nghiệm đóng, ta tích phân số theo bước $\\Delta t$: **Euler** sai số cục bộ $O(\\Delta t^2)$, còn **Runge–Kutta bậc 4 (RK4)** (Phương trình (26.2.1)) đánh giá trường vector tại 4 điểm trung gian đạt sai số toàn cục $O(\\Delta t^4)$ — giúp bộ lấy mẫu Diffusion (DDIM, DPM-Solver) sinh ảnh sắc nét chỉ trong 10–25 bước.',
      p1En: 'Nonlinear ODEs are integrated numerically: **Euler** has $O(\\Delta t)$ global error, while **RK4** (Equation 26.2.1) evaluates four slopes per step to achieve $O(\\Delta t^4)$ accuracy—enabling fast Diffusion/Flow samplers in 10–25 steps.',
      eq1: '\\mathbf{h}_{n+1} = \\mathbf{h}_n + \\frac{\\Delta t}{6}(k_1 + 2k_2 + 2k_3 + k_4).',
      code: `# Giải dh/dt = -h với h(0)=1 tại t=1 (nghiệm đúng e^-1 = 0.367879) bằng Euler vs RK4
h_eu, h_rk, dt = 1.0, 1.0, 0.25
for _ in range(4):
    h_eu = h_eu + dt * (-h_eu)
    k1 = -h_rk
    k2 = -(h_rk + 0.5 * dt * k1)
    k3 = -(h_rk + 0.5 * dt * k2)
    k4 = -(h_rk + dt * k3)
    h_rk = h_rk + (dt / 6.0) * (k1 + 2*k2 + 2*k3 + k4)
print("Euler:", h_eu, "| RK4:", h_rk, "| Exact e^-1: 0.367879")`,
      output: `Euler: 0.316406 | RK4: 0.367882 | Exact e^-1: 0.367879`,
      summary: 'Bộ giải bậc cao (Heun, RK4, DPM-Solver) đánh đổi vài lần gọi mạng mỗi bước để giảm mạnh tổng số bước lấy mẫu cần thiết.',
      summaryEn: 'Higher-order solvers (Heun, RK4, DPM-Solver) dramatically cut total sampling steps for the same numerical accuracy.'
    },
    {
      part: 'part-26', num: '26.3', core: true,
      title: 'ODE nơ-ron, liên hợp và dòng liên tục', titleEn: 'Neural ODEs, Adjoints, and Continuous Flows',
      secTitle: 'Phương pháp độ nhạy liên hợp O(1) bộ nhớ và Công thức vết tức thời',
      secTitleEn: 'O(1)-Memory Adjoint Sensitivity and Instantaneous Change of Variables',
      p1: '**Neural ODE** (Hình 26.3.1) tham số hóa đạo hàm theo thời gian bằng mạng nơ-ron $f_\\theta$ và tính gradient bằng **phương pháp liên hợp (Adjoint Method)** (Phương trình (26.3.1)) tích phân ngược theo thời gian với bộ nhớ $O(1)$ không phụ thuộc số bước giải. Hơn nữa, log-mật độ biến thiên theo **vết Jacobian** $\\frac{\\partial \\log p}{\\partial t} = -\\mathrm{Tr}(\\frac{\\partial f_\\theta}{\\partial \\mathbf{h}})$, tạo nên Dòng chuẩn hóa liên tục (CNF).',
      p1En: '**Neural ODEs** (Figure 26.3.1) parameterize dynamics with $f_\\theta$ and backpropagate in $O(1)$ memory via the **Adjoint Method** (Equation 26.3.1). Log-densities evolve via the instantaneous trace formula $\\frac{\\partial \\log p}{\\partial t} = -\\mathrm{Tr}(\\partial f_\\theta / \\partial \\mathbf{h})$.',
      eq1: '\\frac{d\\mathbf{a}(t)}{dt} = -\\mathbf{a}(t)^{\\top} \\frac{\\partial f_\\theta(\\mathbf{h}(t), t)}{\\partial \\mathbf{h}}, \\qquad \\frac{d\\mathcal{L}}{d\\theta} = -\\int_{T}^{0} \\mathbf{a}(t)^{\\top}\\frac{\\partial f_\\theta}{\\partial \\theta}\\,dt.',
      svg: 'neural-ode-flow', cap: 'Hình 26.3.1: Quỹ đạo vận chuyển liên tục của Neural ODE / Flow Matching biến phân phối dữ liệu $p_0$ sang chuẩn tắc $\\mathcal{N}(0, \\mathbf{I})$ và ngược lại.', capEn: 'Figure 26.3.1: Continuous transport trajectories mapping data $p_0$ to Gaussian noise and back.',
      summary: 'Phương pháp liên hợp mở rộng backpropagation sang hệ động lực thời gian liên tục mà không cần lưu toàn bộ các trạng thái trung gian.',
      summaryEn: 'The adjoint method generalizes backpropagation to continuous time with constant memory.'
    },
    {
      part: 'part-26', num: '26.4', core: false,
      title: 'Phương trình vi phân ngẫu nhiên', titleEn: 'Stochastic Differential Equations',
      secTitle: 'Chuyển động Brown, SDE xuôi/ngược Anderson và Rời rạc Euler–Maruyama',
      secTitleEn: 'Brownian Motion, Forward/Reverse-Time SDEs and Euler–Maruyama',
      p1: 'Bổ sung số hạng nhiễu chuyển động Brown $g(t)d\\mathbf{w}$ vào ODE cho ta **Phương trình vi phân ngẫu nhiên (SDE)** (Phương trình (26.4.1)). Định lý đảo ngược thời gian của Anderson chứng minh mọi quá trình khuếch tán xuôi đều có một **SDE ngược thời gian** phụ thuộc duy nhất vào hàm điểm $\\nabla_{\\mathbf{x}} \\log p_t(\\mathbf{x})$ — cầu nối lý thuyết hợp nhất DDPM và Score-Based Generative Modeling.',
      p1En: 'Adding Brownian motion $g(t)d\\mathbf{w}$ yields **Stochastic Differential Equations (SDEs)** (Equation 26.4.1). Anderson\'s theorem shows the reverse-time SDE depends solely on the score $\\nabla_{\\mathbf{x}}\\log p_t(\\mathbf{x})$, unifying diffusion and score-based models.',
      eq1: 'd\\mathbf{x} = \\mathbf{f}(\\mathbf{x}, t)\\,dt + g(t)\\,d\\mathbf{w}, \\qquad d\\mathbf{x} = \\big[\\mathbf{f}(\\mathbf{x}, t) - g(t)^2\\nabla_{\\mathbf{x}}\\log p_t(\\mathbf{x})\\big]dt + g(t)\\,d\\bar{\\mathbf{w}}.',
      summary: 'Quá trình thêm nhiễu xuôi là SDE biến dữ liệu về nhiễu trắng; sinh mẫu là giải SDE ngược thời gian bằng mạng ước lượng hàm điểm.',
      summaryEn: 'Forward noising is an SDE to noise; generation integrates the reverse-time SDE using a learned score network.'
    },
    {
      part: 'part-26', num: '26.5', core: false,
      title: 'Phương trình Fokker–Planck và dòng xác suất', titleEn: 'The Fokker–Planck Equation and Probability Flow',
      secTitle: 'Tiến hóa mật độ p_t(x) và Probability Flow ODE tất định',
      secTitleEn: 'Density Evolution and The Deterministic Probability Flow ODE',
      p1: '**Phương trình Fokker–Planck** mô tả sự tiến hóa của mật độ xác suất $p_t(\\mathbf{x})$ dưới tác động của SDE. Bằng cách viết lại vế khuếch tán bậc hai thành dạng phân kỳ vận tốc, ta thu được **Probability Flow ODE** (Phương trình (26.5.1)) — một ODE tất định có **cùng mật độ biên $p_t(\\mathbf{x})$** tại mọi thời điểm $t$, cho phép tính chính xác log-likelihood và chỉnh sửa ảnh thuận nghịch.',
      p1En: 'The **Fokker–Planck equation** governs density evolution $p_t(\\mathbf{x})$ under an SDE and directly yields the deterministic **Probability Flow ODE** (Equation 26.5.1) sharing identical marginals $p_t(\\mathbf{x})$ at every $t$.',
      eq1: 'd\\mathbf{x} = \\left[\\mathbf{f}(\\mathbf{x}, t) - \\frac{1}{2}g(t)^2\\nabla_{\\mathbf{x}}\\log p_t(\\mathbf{x})\\right]dt.',
      summary: 'Probability Flow ODE biến bất kỳ mô hình khuếch tán SDE nào thành một dòng chảy tất định nhanh và khả nghịch.',
      summaryEn: 'The Probability Flow ODE turns any stochastic diffusion model into a fast, invertible deterministic flow.'
    },
    {
      part: 'part-26', num: '26.6', core: true,
      title: 'Khớp hàm điểm và mô hình khuếch tán', titleEn: 'Score Matching and Diffusion Models',
      secTitle: 'Denoising Score Matching (DSM) và Tương đương với DDPM',
      secTitleEn: 'Denoising Score Matching and Equivalence to DDPM Noise Prediction',
      p1: 'Vì không biết $\\nabla_{\\mathbf{x}}\\log p_t(\\mathbf{x})$ thật, **Denoising Score Matching (DSM)** (Vincent, 2011) chứng minh rằng cực tiểu hóa sai số bình phương với hàm điểm có điều kiện Gauss $\\nabla_{\\mathbf{x}_t} \\log q(\\mathbf{x}_t \\mid \\mathbf{x}_0) = -\\boldsymbol{\\epsilon}/\\sigma_t$ (Phương trình (26.6.1)) có cùng nghiệm tối ưu với khớp hàm điểm thật — lý giải vì sao mạng dự đoán nhiễu $\\boldsymbol{\\epsilon}_\\theta$ trong DDPM ([Mục 17.1](#/lesson/bai-22b)) chính là bộ ước lượng hàm điểm.',
      p1En: '**Denoising Score Matching** proves that regressing onto the tractable Gaussian conditional score $-\\boldsymbol{\\epsilon}/\\sigma_t$ (Equation 26.6.1) shares the exact minimizer of true score matching, explaining why DDPM noise prediction learns the score.',
      eq1: '\\mathcal{L}_{\\text{DSM}}(\\theta) = \\mathbb{E}_{t, \\mathbf{x}_0, \\boldsymbol{\\epsilon}}\\left[\\lambda(t)\\left\\|\\mathbf{s}_\\theta(\\mathbf{x}_t, t) + \\frac{\\boldsymbol{\\epsilon}}{\\sigma_t}\\right\\|_2^2\\right].',
      code: `sigma_t, eps = 0.5, 1.2
target_score = -eps / sigma_t
print("Conditional Gaussian score -eps/sigma_t:", target_score)`,
      output: `Conditional Gaussian score -eps/sigma_t: -2.4`,
      summary: 'Dự đoán nhiễu $\\boldsymbol{\\epsilon}_\\theta$, dự đoán điểm số $\\mathbf{s}_\\theta$ và dự đoán ảnh sạch $\\hat{\\mathbf{x}}_0$ là ba cách tham số hóa tương đương toán học của cùng một mục tiêu khuếch tán.',
      summaryEn: 'Noise prediction, score prediction, and clean-data prediction are mathematically equivalent parameterizations of denoising diffusion.'
    },
    {
      part: 'part-26', num: '26.7', core: true,
      title: 'Khớp dòng và vận chuyển tối ưu', titleEn: 'Flow Matching and Optimal Transport',
      secTitle: 'Conditional Flow Matching (CFM) và Đường thẳng vận chuyển Rectified Flow',
      secTitleEn: 'Conditional Flow Matching and Straight-Line Optimal Transport Paths',
      p1: '**Flow Matching** (Lipman et al., 2023) huấn luyện trực tiếp trường vận tốc $\\mathbf{v}_\\theta(\\mathbf{x}_t, t)$ dọc theo đường nội suy tuyến tính $\\mathbf{x}_t = (1-t)\\mathbf{x}_0 + t\\mathbf{x}_1$ từ dữ liệu $\\mathbf{x}_0$ sang nhiễu $\\mathbf{x}_1$ với mục tiêu hồi quy đơn giản ở Phương trình (26.7.1). Vì quỹ đạo gần thẳng hơn nhiều so với đường cong Diffusion truyền thống, **Flow Matching** (dùng trong Stable Diffusion 3 & Flux) sinh ảnh siêu nhanh chỉ trong vài bước ODE.',
      p1En: '**Flow Matching** directly regresses a neural velocity field $\\mathbf{v}_\\theta(\\mathbf{x}_t, t)$ along straight conditional paths $\\mathbf{x}_t = (1-t)\\mathbf{x}_0 + t\\mathbf{x}_1$ (Equation 26.7.1). Straighter trajectories allow Stable Diffusion 3 and Flux to sample in very few ODE steps.',
      eq1: '\\mathcal{L}_{\\text{CFM}}(\\theta) = \\mathbb{E}_{t, \\mathbf{x}_0, \\mathbf{x}_1}\\!\\left[\\big\\|\\mathbf{v}_\\theta\\big((1-t)\\mathbf{x}_0 + t\\mathbf{x}_1,\\, t\\big) - (\\mathbf{x}_1 - \\mathbf{x}_0)\\big\\|_2^2\\right].',
      code: `import torch
x0 = torch.tensor([1.0, 2.0])
x1 = torch.tensor([-1.0, 0.0])
t = 0.3
x_t = (1 - t) * x0 + t * x1
v_target = x1 - x0
print("Interpolant x_t:", x_t, "| Target velocity:", v_target)`,
      output: `Interpolant x_t: tensor([0.4000, 1.4000]) | Target velocity: tensor([-2., -2.])`,
      summary: 'Flow Matching đơn giản hóa huấn luyện mô hình sinh liên tục bằng bài toán hồi quy trường vận tốc tuyến tính và tạo ra quỹ đạo lấy mẫu thẳng vượt trội.',
      summaryEn: 'Flow Matching replaces complex diffusion schedules with simple velocity regression along straight optimal-transport paths.'
    },
    {
      part: 'part-26', num: '26.8', core: false,
      title: 'Đọc thêm (Động lực học và Dòng sinh)', titleEn: 'Further Reading (Dynamics and Flows)',
      secTitle: 'Các bài báo nền tảng về Neural ODE, SDE Diffusion và Flow Matching',
      secTitleEn: 'Key Papers on Neural ODEs, Score SDEs and Flow Matching',
      p1: 'Đọc thêm các công trình đặt nền móng: Chen et al. (2018) *Neural Ordinary Differential Equations*, Song et al. (2021) *Score-Based Generative Modeling through SDEs*, Lipman et al. (2023) *Flow Matching for Generative Modeling* và Liu et al. (2023) *Rectified Flow*.',
      p1En: 'Explore Chen et al. (2018) on Neural ODEs, Song et al. (2021) on Score-Based SDEs, Lipman et al. (2023) on Flow Matching, and Liu et al. (2023) on Rectified Flow.',
      summary: 'Hệ phương trình vi phân (ODE/SDE) đã trở thành ngôn ngữ thống nhất cho thế hệ mô hình sinh ảnh, video và phân tử hiện đại nhất.',
      summaryEn: 'Differential equations (ODEs and SDEs) form the unified mathematical backbone of modern image, video, and molecular generative models.'
    }
  ];

  const existing = new Set((ML.lessons || []).map(l => l.id));
  MATH_SPECS.forEach(spec => {
    const lesson = buildMathLesson(spec);
    if (!existing.has(lesson.id)) ML.lessons.push(lesson);
  });
})();
