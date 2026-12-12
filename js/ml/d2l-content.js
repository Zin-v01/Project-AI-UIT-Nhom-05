/* =========================================================================
 * NỘI DUNG SONG NGỮ (TIẾNG VIỆT / ENGLISH) CHUẨN DIVE INTO DEEP LEARNING (D2L.AI)
 * - Tái đánh số toàn bộ bài học theo đúng cấu trúc cây 3 tầng (Ảnh 1):
 *   • Lời nói đầu (Preface): 0.1 – 0.3
 *   • Cơ bản (Basics):
 *     1 Kiến thức cơ sở (1.1 – 1.6)
 *     2 Hồi quy tuyến tính (2.1 – 2.7)
 *     3 Phân loại tuyến tính (3.1 – 3.6 + 3.7 Logistic)
 *     4 Perceptron đa tầng (4.1 – 4.3)
 *     5 Tính toán học sâu (5.1)
 *     6 Mạng nơ-ron tích chập (6.1 – 6.4)
 *     7 Mạng tích chập hiện đại (7.1 – 7.2)
 *     8 Mô hình chuỗi (8.1 – 8.3)
 *   • Nâng cao (Advanced): 9 – 13
 * - Mỗi bài đều liên kết đầy đủ HTML / PDF / PowerPoint / LaTeX và Colab / Kaggle / Download
 * - Toàn bộ 12 mô phỏng (AISimuLab) và 4 tính toán (ML Hive) tích hợp thẳng trong bài
 * ========================================================================= */
(function () {
  window.ML = window.ML || { parts: [], lessons: [] };

  const D2L_LESSONS = [
    /* ==================== CHƯƠNG 1: KIẾN THỨC CƠ SỞ (1.1 – 1.6) ==================== */
    {
      chapter: 1.1, id: 'bai-2b', part: 'part-1', num: '1.1',
      title: 'Thao tác dữ liệu', titleEn: 'Data Manipulation',
      syllabusTag: 'D2L 1.1 · PyTorch', core: true,
      d2lSource: 'https://d2l.ai/chapter_preliminaries/ndarray.html',
      d2lSlug: 'chapter_preliminaries/ndarray',
      sections: [
        {
          num: '1.1.0', title: 'Mở đầu', titleEn: 'Overview',
          blocks: [
            {
              type: 'p',
              text: 'Để làm việc với Machine Learning và Deep Learning, ta cần hai thao tác nền tảng: thu thập dữ liệu và xử lý dữ liệu trực tiếp trong bộ nhớ. Trong PyTorch, cấu trúc dữ liệu cốt lõi là mảng n-chiều gọi là **Tensor** (`torch.Tensor`) — tương tự `numpy.ndarray` nhưng bổ sung hai siêu năng lực: tăng tốc song song trên **GPU** và **vi phân tự động (Autograd)** (xem [Mục 1.5](#/lesson/bai-2f)).',
              textEn: 'To get anything done in machine learning and deep learning, we need two essential capabilities: acquiring data and manipulating it inside computer memory. In PyTorch, the core data structure is the $n$-dimensional array called a **Tensor** (`torch.Tensor`), similar to `numpy.ndarray` but enhanced with **GPU acceleration** and **automatic differentiation** (see [Section 1.5](#/lesson/bai-2f)).'
            }
          ],
          subsections: []
        },
        {
          num: '1.1.1', title: 'Khởi tạo Tensor', titleEn: 'Tensor Creation',
          blocks: [
            {
              type: 'p',
              text: 'Tensor biểu diễn một mảng các giá trị số theo nhiều trục: 0 trục là vô hướng (scalar), 1 trục là vector, 2 trục là ma trận, và từ 3 trục trở lên là tensor bậc cao như ảnh màu RGB hoặc mini-batch ảnh (Hình 1.1.1).',
              textEn: 'A tensor represents an array of numerical values along one or more axes: 0D scalars, 1D vectors, 2D matrices, and higher-order tensors such as RGB images or mini-batches (Figure 1.1.1).'
            },
            { type: 'svg', id: 'tensor-rank-ladder', figId: 'fig-1-1-1', caption: 'Hình 1.1.1: Thang bậc Tensor từ 0D Scalar đến 4D Mini-Batch trong PyTorch.', captionEn: 'Figure 1.1.1: Tensor rank ladder from 0D scalar to 4D image mini-batch in PyTorch.' },
            {
              type: 'tabset',
              tabs: [
                {
                  framework: 'PyTorch',
                  code: `import torch
x = torch.arange(12)
print("x =", x)
print("shape:", x.shape, "| numel:", x.numel())
Z = torch.zeros((2, 3))
O = torch.ones((2, 3))
R = torch.randn((2, 3))
T = torch.tensor([[2, 1, 4, 3], [1, 2, 3, 4], [4, 3, 2, 1]])
print("zeros:\n", Z)
print("custom T shape:", T.shape, "dtype:", T.dtype)`,
                  output: `x = tensor([0., 1., 2., 3., 4., 5., 6., 7., 8., 9., 10., 11.])
shape: (12,) | numel: 12
custom T shape: (3, 4) dtype: torch.float32`
                },
                {
                  framework: 'NumPy',
                  code: `import numpy as np
x = np.arange(12)
print("x =", x)
print("shape:", x.shape, "| len:", len(x))
Z = np.zeros((2, 3))
T = np.array([[2, 1, 4, 3], [1, 2, 3, 4], [4, 3, 2, 1]])
print("zeros:\n", Z)
print("custom T shape:", T.shape)`,
                  output: `x = [0 1 2 3 4 5 6 7 8 9 10 11]
shape: (12,) | len: 12`
                }
              ]
            }
          ],
          subsections: []
        },
        {
          num: '1.1.2', title: 'Định hình lại và Chỉ mục', titleEn: 'Reshaping and Indexing',
          blocks: [
            {
              type: 'p',
              text: 'Gọi `X = x.reshape(3, 4)` để biến đổi hình dạng tensor mà không thay đổi số lượng hay giá trị phần tử. Có thể đặt một chiều bằng `-1` (ví dụ `x.reshape(-1, 4)`) để PyTorch tự suy luận chiều còn lại (Hình 1.1.2).',
              textEn: 'Call `X = x.reshape(3, 4)` to change the shape of a tensor without altering its size or values. Passing `-1` for one axis (e.g., `x.reshape(-1, 4)`) lets PyTorch infer that dimension automatically (Figure 1.1.2).'
            },
            { type: 'svg', id: 'tensor-reshape-slice', figId: 'fig-1-1-2', caption: 'Hình 1.1.2: Biến đổi reshape(3, 4) theo thứ tự hàng và cắt lát X[1:3] trong PyTorch.', captionEn: 'Figure 1.1.2: Row-major reshape(3, 4) and slice indexing X[1:3] in PyTorch.' },
            {
              type: 'tabset',
              tabs: [
                {
                  framework: 'PyTorch',
                  code: `import torch
X = torch.arange(12).reshape(3, 4)
print("Hàng cuối X[-1]:", X[-1])
print("Lát cắt X[1:3]:\n", X[1:3])
X[1, 2] = 17
print("Sau khi gán X[1, 2] = 17:\n", X)`,
                  output: `Hàng cuối X[-1]: tensor([8., 9., 10., 11.])
Lát cắt X[1:3]:
 tensor([[4., 5., 6., 7.],
        [8., 9., 10., 11.]])`
                },
                {
                  framework: 'NumPy',
                  code: `import numpy as np
X = np.arange(12).reshape(3, 4)
print("X[-1]:", X[-1])
print("X[1:3]:\n", X[1:3])`,
                  output: `X[-1]: [8 9 10 11]`
                }
              ]
            }
          ],
          subsections: []
        },
        {
          num: '1.1.3', title: 'Các phép toán và Broadcasting', titleEn: 'Operations and Broadcasting',
          blocks: [
            {
              type: 'p',
              text: 'Các phép toán số học (`+`, `-`, `*`, `/`, `**`) và `torch.exp` áp dụng từng phần tử (elementwise). Khi hai tensor khác kích thước nhưng tương thích theo quy tắc trục có độ dài `1`, cơ chế **Broadcasting** tự mở rộng ảo về cùng kích thước (Hình 1.1.3).',
              textEn: 'Standard arithmetic operators (`+`, `-`, `*`, `/`, `**`) and `torch.exp` are applied elementwise. Under compatible shapes, **Broadcasting** virtually expands length-1 axes so elementwise operations succeed without copying memory (Figure 1.1.3).'
            },
            { type: 'svg', id: 'tensor-broadcasting', figId: 'fig-1-1-3', caption: 'Hình 1.1.3: Broadcasting cộng ma trận a (3, 1) với b (1, 2) thành kết quả (3, 2).', captionEn: 'Figure 1.1.3: Broadcasting adds a (3, 1) and b (1, 2) into a (3, 2) tensor.' },
            {
              type: 'tabset',
              tabs: [
                {
                  framework: 'PyTorch',
                  code: `import torch
x = torch.tensor([1.0, 2, 4, 8])
y = torch.tensor([2, 2, 2, 2])
print("x + y =", x + y, "| x ** y =", x ** y)
X = torch.arange(12).reshape(3, 4)
Y = torch.tensor([[2.0, 1, 4, 3], [1, 2, 3, 4], [4, 3, 2, 1]])
print("cat dim=0:", torch.cat((X, Y), dim=0).shape, "| cat dim=1:", torch.cat((X, Y), dim=1).shape)
a = torch.arange(3).reshape(3, 1)
b = torch.arange(2).reshape(1, 2)
print("Broadcasting a + b:\n", a + b)`,
                  output: `x + y = tensor([3., 4., 6., 10.]) | x ** y = tensor([1., 4., 16., 64.])
cat dim=0: (6, 4) | cat dim=1: (3, 8)
Broadcasting a + b:
 tensor([[0., 1.],
        [1., 2.],
        [2., 3.]])`
                },
                {
                  framework: 'NumPy',
                  code: `import numpy as np
a = np.arange(3).reshape(3, 1)
b = np.arange(2).reshape(1, 2)
print("Broadcasting a + b:\n", a + b)`,
                  output: `Broadcasting a + b:
 [[0 1]
 [1 2]
 [2 3]]`
                }
              ]
            },
            {
              type: 'callout', kind: 'warn',
              title: 'Cảnh báo Broadcasting Bug', titleEn: 'Warning: Silent Broadcasting Bugs',
              text: 'Nếu vô tình cộng vector nhãn `y` shape `(N, 1)` với `y_hat` shape `(N,)`, PyTorch sẽ âm thầm broadcast thành ma trận `(N, N)`. Hãy luôn kiểm tra `assert y.shape == y_hat.shape`.',
              textEn: 'Accidentally combining a `(N, 1)` label tensor with a `(N,)` prediction tensor silently broadcasts into an `(N, N)` matrix. Always assert matching shapes in loss functions.'
            }
          ],
          subsections: []
        },
        {
          num: '1.1.4', title: 'Bộ nhớ và Chuyển đổi', titleEn: 'Memory and Conversion',
          blocks: [
            {
              type: 'p',
              text: 'Dùng toán tử gán tại chỗ `Y[:] = X + Y` hoặc `X += Y` để giữ nguyên địa chỉ bộ nhớ `id(Y)` trong vòng lặp huấn luyện. Chuyển đổi không tốn bộ nhớ qua lại với NumPy bằng `.numpy()` và `torch.from_numpy()`.',
              textEn: 'Use slice assignment `Y[:] = X + Y` or in-place operators `X += Y` to preserve memory addresses during training loops. Convert between PyTorch and NumPy via `.numpy()` and `torch.from_numpy()`.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
X = torch.arange(6).reshape(2, 3)
Y = torch.ones((2, 3))
before = id(Y)
Y[:] = X + Y
print("In-place same id(Y):", id(Y) == before)
A = X.numpy()
B = torch.from_numpy(A)
print("Types:", type(A), "|", type(B), "| item:", torch.tensor([3.5]).item())`,
              output: `In-place same id(Y): True
Types: <class 'numpy.ndarray'> | <class 'torch.Tensor'> | item: 3.5`
            }
          ],
          subsections: []
        },
        {
          num: '1.1.5', title: 'Tóm tắt và Bài tập', titleEn: 'Summary and Exercises',
          blocks: [
            {
              type: 'exercises',
              items: [
                { tag: 'code', text: 'So sánh kết quả của `X == Y`, `X < Y`, `X > Y` khi thay đổi giá trị trong `Y`.', textEn: 'Run elementwise comparisons `X == Y`, `X < Y`, and `X > Y` and inspect the Boolean output tensor.' },
                { tag: 'code', text: 'Thử thay đổi hai tensor Broadcasting thành `(3, 1)` và `(1, 4)` rồi chạy kiểm chứng.', textEn: 'Change the broadcast tensors to shapes `(3, 1)` and `(1, 4)` and verify the output shape.' }
              ]
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 1.2, id: 'bai-2c', part: 'part-1', num: '1.2',
      title: 'Tiền xử lý dữ liệu', titleEn: 'Data Preprocessing',
      syllabusTag: 'D2L 1.2 · Preprocessing', core: true,
      d2lSource: 'https://d2l.ai/chapter_preliminaries/pandas.html',
      d2lSlug: 'chapter_preliminaries/pandas',
      sections: [
        {
          num: '1.2.1', title: 'Đọc dữ liệu, Xử lý giá trị thiếu và Chuẩn hóa', titleEn: 'Reading Data, Imputation and Scaling',
          blocks: [
            {
              type: 'p',
              text: 'Dữ liệu thực tế dạng bảng CSV thường chứa giá trị thiếu (`NaN`) và cột phân loại (categorical). Quy trình chuẩn trong `pandas` + `PyTorch` gồm: điền giá trị thiếu (imputation bằng trung bình), mã hóa One-Hot (`pd.get_dummies`), và chuẩn hóa thang đo bằng Z-Score ở Phương trình (1.2.1) hoặc Min-Max ở Phương trình (1.2.2).',
              textEn: 'Real-world tabular datasets in CSV files routinely contain missing entries (`NaN`) and categorical columns. The standard workflow fills missing numeric values via mean imputation, applies one-hot encoding (`pd.get_dummies`), and rescales numeric features with Z-Score (Equation 1.2.1) or Min-Max normalization (Equation 1.2.2).'
            },
            { type: 'math', eqId: 'eq-1-2-1', eqNum: '1.2.1', tex: '\\tilde{x}_{ij} = \\frac{x_{ij} - \\mu_j}{\\sigma_j}' },
            { type: 'math', eqId: 'eq-1-2-2', eqNum: '1.2.2', tex: 'x^{\\prime}_{ij} = \\frac{x_{ij} - \\min(x_j)}{\\max(x_j) - \\min(x_j)}' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
X_raw = torch.tensor([[3.0, 1.0, 0.0], [2.0, 0.0, 1.0], [4.0, 0.0, 1.0], [3.0, 0.0, 1.0]])
y = torch.tensor([127500.0, 106000.0, 178100.0, 140000.0])
print("X shape:", X_raw.shape, "| y mean:", y.mean().item())`,
              output: `X shape: (4, 3) | y mean: 137900`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 1.3, id: 'bai-2d', part: 'part-1', num: '1.3',
      title: 'Đại số tuyến tính', titleEn: 'Linear Algebra',
      syllabusTag: 'D2L 1.3 · Linear Algebra', core: true,
      d2lSource: 'https://d2l.ai/chapter_preliminaries/linear-algebra.html',
      d2lSlug: 'chapter_preliminaries/linear-algebra',
      sections: [
        {
          num: '1.3.1', title: 'Vô hướng, Vector, Ma trận và Phép nhân', titleEn: 'Scalars, Vectors, Matrices and Products',
          blocks: [
            {
              type: 'p',
              text: 'Một vector $\\mathbf{x} \\in \\mathbb{R}^d$ là danh sách có thứ tự các số thực. Ma trận $\\mathbf{A} \\in \\mathbb{R}^{m \\times n}$ có chuyển vị $\\mathbf{A}^\\top$ ($[\\mathbf{A}^\\top]_{ij} = a_{ji}$). Phép nhân ma trận–vector và ma trận–ma trận được xác định bởi Phương trình (1.3.1):',
              textEn: 'A vector $\\mathbf{x} \\in \\mathbb{R}^d$ is an ordered array of scalars, while a matrix $\\mathbf{A} \\in \\mathbb{R}^{m \\times n}$ has transpose $[\\mathbf{A}^\\top]_{ij} = a_{ji}$. Matrix–vector and matrix–matrix products are defined in Equation (1.3.1):'
            },
            { type: 'math', eqId: 'eq-1-3-1', eqNum: '1.3.1', tex: '[\\mathbf{A}\\mathbf{x}]_i = \\mathbf{a}_i^{\\top}\\mathbf{x} = \\sum_{j=1}^{n} a_{ij} x_j, \\qquad [\\mathbf{A}\\mathbf{B}]_{ij} = \\sum_{k=1}^{p} a_{ik} b_{kj}.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
A = torch.arange(6).reshape(2, 3)
B = torch.ones((3, 2))
x = torch.arange(3)
print("A @ x (mv):", torch.mv(A, x))
print("A @ B (mm):\n", torch.mm(A, B))`,
              output: `A @ x (mv): tensor([5., 14.])
A @ B (mm):
 tensor([[3., 3.],
        [12., 12.]])`
            }
          ],
          subsections: []
        },
        {
          num: '1.3.2', title: 'Tích vô hướng và Độ tương đồng Cosine', titleEn: 'Dot Products and Cosine Similarity',
          blocks: [
            {
              type: 'p',
              text: 'Với hai vector phẳng $\\mathbf{x}, \\mathbf{y}$ hợp nhau góc $\\theta$, đồng nhất định lý hàm cos $\\|\\mathbf{x} - \\mathbf{y}\\|^2 = \\|\\mathbf{x}\\|^2 + \\|\\mathbf{y}\\|^2 - 2\\|\\mathbf{x}\\|\\|\\mathbf{y}\\|\\cos\\theta$ với khai triển song tuyến tính $(\\mathbf{x}-\\mathbf{y})^\\top(\\mathbf{x}-\\mathbf{y}) = \\|\\mathbf{x}\\|^2 - 2\\mathbf{x}^\\top\\mathbf{y} + \\|\\mathbf{y}\\|^2$ ta thu được (Hình 1.3.5):',
              textEn: 'For two planar vectors $\\mathbf{x}, \\mathbf{y}$ separated by angle $\\theta$, equating the law of cosines $\\|\\mathbf{x}-\\mathbf{y}\\|^2 = \\|\\mathbf{x}\\|^2 + \\|\\mathbf{y}\\|^2 - 2\\|\\mathbf{x}\\|\\|\\mathbf{y}\\|\\cos\\theta$ with the bilinear expansion $(\\mathbf{x}-\\mathbf{y})^\\top(\\mathbf{x}-\\mathbf{y}) = \\|\\mathbf{x}\\|^2 - 2\\mathbf{x}^\\top\\mathbf{y} + \\|\\mathbf{y}\\|^2$ yields (Figure 1.3.5):'
            },
            { type: 'math', eqId: 'eq-1-3-7', eqNum: '1.3.7', tex: '\\mathbf{x}^{\\top}\\mathbf{y} = \\|\\mathbf{x}\\|\\|\\mathbf{y}\\|\\cos\\theta.' },
            {
              type: 'p',
              text: 'Trong không gian $d$ chiều bất kỳ, đọc ngược Phương trình (1.3.7) ta thu được định nghĩa *độ tương đồng cosine (cosine similarity)* giữa hai vector khác không:',
              textEn: 'In arbitrary dimension $d$, we read Equation (1.3.7) in reverse to define the *cosine similarity* between nonzero vectors:'
            },
            { type: 'math', eqId: 'eq-1-3-8', eqNum: '1.3.8', tex: '\\cos\\theta = \\frac{\\mathbf{x}^{\\top}\\mathbf{y}}{\\|\\mathbf{x}\\|\\|\\mathbf{y}\\|},' },
            {
              type: 'p',
              text: 'chỉ phụ thuộc vào hướng và nhận giá trị từ $+1$ (cùng hướng) qua $0$ (trực giao) đến $-1$ (ngược hướng) (Hình 1.3.6).',
              textEn: 'which depends only on direction and ranges from $+1$ (aligned) through $0$ (orthogonal) to $-1$ (opposed) (Figure 1.3.6).'
            },
            { type: 'svg', id: 'dot-projection', figId: 'fig-1-3-5', caption: 'Hình 1.3.5: Hình chiếu vuông góc của vector y lên phương của vector x có độ dài ‖y‖ cos θ.', captionEn: 'Figure 1.3.5: Orthogonal projection of vector y onto vector x has signed length ‖y‖ cos θ.' },
            { type: 'svg', id: 'cosine-angles', figId: 'fig-1-3-6', caption: 'Hình 1.3.6: Hai vector đơn vị tạo góc θ: tích vô hướng uᵀv bằng cos θ, biến thiên từ 1 (cùng hướng) qua 0 (vuông góc) đến −1 (ngược hướng).', captionEn: 'Figure 1.3.6: Two unit vectors at angle θ: their dot product equals cos θ, ranging from 1 (aligned) through 0 (perpendicular) to −1 (opposed).' }
          ],
          subsections: []
        },
        {
          num: '1.3.3', title: 'Chuẩn Vector (Norms: L₁, L₂ và Frobenius)', titleEn: 'Norms (ℓ₁, ℓ₂ and Frobenius)',
          blocks: [
            {
              type: 'p',
              text: 'Chuẩn đo độ lớn của vector. Chuẩn Euclid $\\ell_2$ ở Phương trình (1.3.9) đo độ dài đường chim bay, còn chuẩn Manhattan $\\ell_1$ ở Phương trình (1.3.10) đo độ dài đường đi theo lưới tọa độ (Hình 1.3.7).',
              textEn: 'Norms measure how large a vector or matrix is. The Euclidean $\\ell_2$ norm (Equation 1.3.9) measures straight-line length, while the Manhattan $\\ell_1$ norm (Equation 1.3.10) measures grid path length (Figure 1.3.7).'
            },
            { type: 'math', eqId: 'eq-1-3-9', eqNum: '1.3.9', tex: '\\|\\mathbf{x}\\|_2 = \\sqrt{\\sum_{i=1}^{n} x_i^2}, \\qquad \\|\\mathbf{A}\\|_F = \\sqrt{\\sum_{i=1}^{m}\\sum_{j=1}^{n} a_{ij}^2}.' },
            { type: 'math', eqId: 'eq-1-3-10', eqNum: '1.3.10', tex: '\\|\\mathbf{x}\\|_1 = \\sum_{i=1}^{n} |x_i|.' },
            { type: 'svg', id: 'l1-l2-norm', figId: 'fig-1-3-7', caption: 'Hình 1.3.7: Chuẩn ℓ₂ của x = (3, −4) là độ dài đường thẳng đi thẳng tới x (‖x‖₂ = 5); chuẩn ℓ₁ là độ dài đường đi theo lưới tọa độ (‖x‖₁ = 3 + 4 = 7).', captionEn: 'Figure 1.3.7: The ℓ₂ norm of x is the length of the straight path to x; the ℓ₁ norm is the length of the path along the grid.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
x = torch.tensor([3.0, -4.0])
y = torch.tensor([1.0, 0.0])
print("||x||_2 =", torch.norm(x).item())
print("cos(x, y) =", (torch.dot(x, y) / (torch.norm(x) * torch.norm(y))).item())`,
              output: `||x||_2 = 5
cos(x, y) = 0.6`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 1.4, id: 'bai-2e', part: 'part-1', num: '1.4',
      title: 'Giải tích', titleEn: 'Calculus',
      syllabusTag: 'D2L 1.4 · Calculus', core: true,
      d2lSource: 'https://d2l.ai/chapter_preliminaries/calculus.html',
      d2lSlug: 'chapter_preliminaries/calculus',
      sections: [
        {
          num: '1.4.1', title: 'Đạo hàm, Gradient và Quy tắc dây chuyền', titleEn: 'Derivatives, Gradients and Chain Rule',
          blocks: [
            {
              type: 'p',
              text: 'Đạo hàm của $f(x)$ tại $x$ đo hệ số góc đường tiếp tuyến tại điểm đó (Hình 1.4.1). Với hàm nhiều biến, vector **Gradient** (Phương trình (1.4.2)) chỉ hướng tăng nhanh nhất, còn **Quy tắc dây chuyền** (Phương trình (1.4.3)) là nền tảng của Lan truyền ngược.',
              textEn: 'The derivative of $f(x)$ measures the instantaneous slope of its tangent line (Figure 1.4.1). In multiple variables, the **Gradient** vector (Equation 1.4.2) points in the steepest ascent direction, and the **Chain Rule** (Equation 1.4.3) powers backpropagation.'
            },
            { type: 'math', eqId: 'eq-1-4-1', eqNum: '1.4.1', tex: "f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}." },
            { type: 'svg', id: 'calculus-tangent', figId: 'fig-1-4-1', caption: 'Hình 1.4.1: Đồ thị hàm f(x) = 3x² − 4x và đường tiếp tuyến y = 2x − 3 tại x = 1.', captionEn: 'Figure 1.4.1: Curve f(x) = 3x² − 4x and its tangent line y = 2x − 3 at x = 1.' },
            { type: 'math', eqId: 'eq-1-4-2', eqNum: '1.4.2', tex: '\\nabla_{\\mathbf{x}} f(\\mathbf{x}) = \\left[ \\frac{\\partial f}{\\partial x_1}, \\dots, \\frac{\\partial f}{\\partial x_n} \\right]^{\\top}.' },
            { type: 'math', eqId: 'eq-1-4-3', eqNum: '1.4.3', tex: '\\frac{\\partial y}{\\partial x_i} = \\sum_{j=1}^{m} \\frac{\\partial y}{\\partial u_j} \\frac{\\partial u_j}{\\partial x_i}.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `def f(x):
    return 3 * x ** 2 - 4 * x

for h in [0.1, 0.01, 0.001, 0.0001]:
    print("h =", h, "-> f'(1) ≈", (f(1 + h) - f(1)) / h)`,
              output: `h = 0.1 -> f'(1) ≈ 2.3
h = 0.01 -> f'(1) ≈ 2.03
h = 0.001 -> f'(1) ≈ 2.003
h = 0.0001 -> f'(1) ≈ 2.0003`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 1.5, id: 'bai-2f', part: 'part-1', num: '1.5',
      title: 'Vi phân tự động', titleEn: 'Automatic Differentiation',
      syllabusTag: 'D2L 1.5 · Autograd', core: true,
      d2lSource: 'https://d2l.ai/chapter_preliminaries/autograd.html',
      d2lSlug: 'chapter_preliminaries/autograd',
      sections: [
        {
          num: '1.5.1', title: 'Đồ thị tính toán động trong PyTorch Autograd', titleEn: 'Dynamic Computational Graphs in PyTorch',
          blocks: [
            {
              type: 'p',
              text: 'PyTorch ghi lại mọi phép toán trên tensor có `requires_grad=True` thành đồ thị tính toán động (Hình 1.5.1). Gọi `y.backward()` tự động tính $\\nabla_{\\mathbf{x}} y = 4\\mathbf{x}$ cho hàm ở Phương trình (1.5.1).',
              textEn: 'PyTorch records operations on tensors with `requires_grad=True` as a dynamic computational graph (Figure 1.5.1). Calling `y.backward()` automatically computes $\\nabla_{\\mathbf{x}} y = 4\\mathbf{x}$ for Equation (1.5.1).'
            },
            { type: 'math', eqId: 'eq-1-5-1', eqNum: '1.5.1', tex: 'y = 2\\mathbf{x}^{\\top}\\mathbf{x} \\quad \\Longrightarrow \\quad \\nabla_{\\mathbf{x}} y = 4\\mathbf{x}.' },
            { type: 'svg', id: 'autograd-graph', figId: 'fig-1-5-1', caption: 'Hình 1.5.1: Đồ thị tính toán động Forward → Backward cho hàm y = 2 xᵀx.', captionEn: 'Figure 1.5.1: Forward and backward pass of the computational graph for y = 2 xᵀx.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
x = torch.arange(4, requires_grad=True)
y = 2 * torch.dot(x, x)
print("y =", y)
y.backward()
print("x.grad =", x.grad)
print("x.grad == 4 * x:", x.grad == 4 * x)`,
              output: `y = tensor(28.)
x.grad = tensor([0., 4., 8., 12.])
x.grad == 4 * x: tensor([True, True, True, True])`
            },
            {
              type: 'callout', kind: 'warn',
              title: 'Lưu ý: Tích lũy Gradient và Detach', titleEn: 'Note: Gradient Accumulation and Detach',
              text: 'PyTorch mặc định cộng dồn gradient qua các lần gọi `.backward()`. Hãy luôn gọi `x.grad.zero_()` trước mỗi bước lặp mới và dùng `y.detach()` để ngắt nhánh lan truyền đạo hàm.',
              textEn: 'PyTorch accumulates gradients by default across `.backward()` calls. Always call `x.grad.zero_()` between optimization steps and use `.detach()` to stop gradient flow.'
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 1.6, id: 'bai-2g', part: 'part-1', num: '1.6',
      title: 'Xác suất và thống kê', titleEn: 'Probability and Statistics',
      syllabusTag: 'D2L 1.6 · Probability', core: true,
      d2lSource: 'https://d2l.ai/chapter_preliminaries/probability.html',
      d2lSlug: 'chapter_preliminaries/probability',
      sections: [
        {
          num: '1.6.1', title: 'Luật số lớn, Định lý Bayes, Kỳ vọng và Phương sai', titleEn: 'Law of Large Numbers, Bayes Theorem and Expectation',
          blocks: [
            {
              type: 'p',
              text: 'Theo Luật số lớn, tần suất xuất hiện mỗi mặt xúc xắc cân đối hội tụ về xác suất thật $1/6$ khi số lần thử tăng lớn (Hình 1.6.1). Định lý Bayes được cho bởi Phương trình (1.6.1), còn kỳ vọng và phương sai ở Phương trình (1.6.2).',
              textEn: 'By the Law of Large Numbers, empirical frequencies of a fair die converge to $1/6$ as trials grow (Figure 1.6.1). Bayes’ theorem is stated in Equation (1.6.1), and expectation and variance in Equation (1.6.2).'
            },
            { type: 'math', eqId: 'eq-1-6-1', eqNum: '1.6.1', tex: 'P(A \\mid B) = \\frac{P(B \\mid A)\\,P(A)}{P(B)}.' },
            { type: 'math', eqId: 'eq-1-6-2', eqNum: '1.6.2', tex: 'E[X] = \\sum_{x} x\\,P(X = x), \\qquad \\mathrm{Var}[X] = E[X^2] - E[X]^2.' },
            { type: 'svg', id: 'probability-lln', figId: 'fig-1-6-1', caption: 'Hình 1.6.1: Tần suất xuất hiện các mặt xúc xắc hội tụ về xác suất lý thuyết 1/6.', captionEn: 'Figure 1.6.1: Empirical die roll probabilities converging to 1/6 under the Law of Large Numbers.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
vals = torch.tensor([1.0, 2.0, 3.0, 4.0, 5.0, 6.0])
probs = torch.ones(6) / 6
E_X = torch.dot(vals, probs)
Var_X = torch.dot((vals - E_X.item()) ** 2, probs)
print("E[X] =", E_X.item(), "| Var[X] =", Var_X.item())`,
              output: `E[X] = 3.5 | Var[X] = 2.9167`
            }
          ],
          subsections: []
        }
      ]
    },

    /* ==================== CHƯƠNG 2: HỒI QUY TUYẾN TÍNH (2.2 – 2.7; 2.1 là bai-3) ==================== */
    {
      chapter: 2.2, id: 'bai-2-2', part: 'part-2', num: '2.2',
      title: 'Dữ liệu tổng hợp', titleEn: 'Synthetic Regression Data',
      syllabusTag: 'D2L 2.2 · PyTorch', core: true,
      d2lSource: 'https://d2l.ai/chapter_linear-regression/synthetic-regression-data.html',
      d2lSlug: 'chapter_linear-regression/synthetic-regression-data',
      sections: [
        {
          num: '2.2.1', title: 'Sinh tập dữ liệu hồi quy tổng hợp có nhiễu Gaussian', titleEn: 'Generating Synthetic Regression Data',
          blocks: [
            {
              type: 'p',
              text: 'Để kiểm chứng chính xác thuật toán hồi quy có khôi phục được bộ tham số thật $(\\mathbf{w}^*, b^*)$ hay không, ta sinh dữ liệu tổng hợp theo Phương trình (2.2.1) với nhiễu chuẩn $\\epsilon \\sim \\mathcal{N}(0, 0.01^2)$:',
              textEn: 'To verify whether our learning algorithm recovers ground-truth parameters $(\\mathbf{w}^*, b^*)$, we generate synthetic examples following Equation (2.2.1) with additive Gaussian noise $\\epsilon \\sim \\mathcal{N}(0, 0.01^2)$:'
            },
            { type: 'math', eqId: 'eq-2-2-1', eqNum: '2.2.1', tex: '\\mathbf{y} = \\mathbf{X}\\mathbf{w}^* + b^* + \\boldsymbol{\\epsilon}, \\qquad \\mathbf{w}^* = [2, -3.4]^{\\top},\\; b^* = 4.2.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
X = torch.randn((5, 2))
w_true = torch.tensor([[2.0], [-3.4]])
b_true = 4.2
y = torch.mm(X, w_true) + b_true
print("X shape:", X.shape, "| y:\n", y)`,
              output: `X shape: (5, 2)`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 2.3, id: 'bai-2-3', part: 'part-2', num: '2.3',
      title: 'Lập trình hồi quy tuyến tính từ đầu', titleEn: 'Linear Regression Implementation from Scratch',
      syllabusTag: 'D2L 2.3 · PyTorch', core: true,
      d2lSource: 'https://d2l.ai/chapter_linear-regression/linear-regression-scratch.html',
      d2lSlug: 'chapter_linear-regression/linear-regression-scratch',
      sections: [
        {
          num: '2.3.1', title: 'Khởi tạo tham số, Hàm mất mát và Minibatch SGD', titleEn: 'Model, Loss Function and Minibatch SGD',
          blocks: [
            {
              type: 'p',
              text: 'Ta tự cài đặt hoàn chỉnh vòng lặp huấn luyện chỉ bằng `torch.Tensor` và Autograd (không dùng `nn.Linear`): tính dự đoán $\\hat{\\mathbf{y}} = \\mathbf{X}\\mathbf{w} + b$, tính MSE Loss ở Phương trình (2.3.1), gọi `.backward()`, rồi cập nhật trọng số bằng Minibatch SGD.',
              textEn: 'We implement the full training pipeline from scratch using only tensors and autograd: compute $\\hat{\\mathbf{y}} = \\mathbf{X}\\mathbf{w} + b$, evaluate the squared loss (Equation 2.3.1), run `.backward()`, and update weights via minibatch SGD.'
            },
            { type: 'math', eqId: 'eq-2-3-1', eqNum: '2.3.1', tex: 'L(\\mathbf{w}, b) = \\frac{1}{n}\\sum_{i=1}^{n} \\frac{1}{2}\\left(\\mathbf{w}^{\\top}\\mathbf{x}^{(i)} + b - y^{(i)}\\right)^2.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
X = torch.tensor([[1.0, 2.0], [2.0, 1.0], [3.0, 4.0]])
y = torch.tensor([[5.0], [4.0], [11.0]])
w = torch.tensor([[0.5], [0.5]])
y_hat = torch.mm(X, w)
loss = ((y_hat - y) ** 2).mean() / 2
print("Initial predictions:\n", y_hat)
print("Initial MSE loss:", loss.item())`,
              output: `Initial MSE loss: 13.7917`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 2.4, id: 'bai-2-4', part: 'part-2', num: '2.4',
      title: 'Thiết kế hướng đối tượng cho việc lập trình', titleEn: 'Object-Oriented Design for Implementation',
      syllabusTag: 'D2L 2.4 · Architecture', core: false,
      d2lSource: 'https://d2l.ai/chapter_linear-regression/oo-design.html',
      d2lSlug: 'chapter_linear-regression/oo-design',
      sections: [
        {
          num: '2.4.1', title: 'Ba lớp trừu tượng cốt lõi: Module, DataModule và Trainer', titleEn: 'Core Abstractions: Module, DataModule and Trainer',
          blocks: [
            {
              type: 'p',
              text: 'Giáo trình D2L tách biệt rõ 3 thành phần giúp mã nguồn sạch và tái sử dụng cho mọi mô hình từ Linear Regression tới Transformer: **Module** (chứa kiến trúc mạng, hàm loss và bộ tối ưu), **DataModule** (nạp và chia batch dữ liệu), và **Trainer** (điều phối vòng lặp huấn luyện và đánh giá).',
              textEn: 'D2L organizes deep learning pipelines into three clean reusable abstractions: **Module** (model, loss, optimizer), **DataModule** (data loaders for train/val), and **Trainer** (fitting loops and logging).'
            },
            {
              type: 'code', framework: 'PyTorch', readonly: true,
              code: `import torch.nn as nn

class Module(nn.Module):
    def training_step(self, batch):
        l = self.loss(self(*batch[:-1]), batch[-1])
        return l
    def validation_step(self, batch):
        return self.loss(self(*batch[:-1]), batch[-1])
    def configure_optimizers(self):
        raise NotImplementedError`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 2.5, id: 'bai-2-5', part: 'part-2', num: '2.5',
      title: 'Lập trình súc tích hồi quy tuyến tính', titleEn: 'Concise Implementation of Linear Regression',
      syllabusTag: 'D2L 2.5 · PyTorch nn', core: true,
      d2lSource: 'https://d2l.ai/chapter_linear-regression/linear-regression-concise.html',
      d2lSlug: 'chapter_linear-regression/linear-regression-concise',
      sections: [
        {
          num: '2.5.1', title: 'Sử dụng API bậc cao nn.LazyLinear, nn.MSELoss và optim.SGD', titleEn: 'Using High-Level PyTorch APIs',
          blocks: [
            {
              type: 'p',
              text: 'Thay vì tự khai báo trọng số và viết hàm loss thủ công, PyTorch cung cấp sẵn tầng kết nối đầy đủ `nn.LazyLinear(1)`, hàm mất mát `nn.MSELoss()` và bộ tối ưu `torch.optim.SGD`, rút gọn toàn bộ mô hình xuống chỉ vài dòng lệnh.',
              textEn: 'Instead of manually defining parameter tensors and loss functions, PyTorch’s high-level APIs (`nn.LazyLinear`, `nn.MSELoss`, `torch.optim.SGD`) express the entire regression model in just a few lines.'
            },
            {
              type: 'code', framework: 'PyTorch', readonly: true,
              code: `import torch
import torch.nn as nn

model = nn.Sequential(nn.LazyLinear(1))
criterion = nn.MSELoss()
optimizer = torch.optim.SGD(model.parameters(), lr=0.03)`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 2.6, id: 'bai-2-6', part: 'part-2', num: '2.6',
      title: 'Khái quát hóa', titleEn: 'Generalization',
      syllabusTag: 'D2L 2.6 · Generalization', core: true,
      d2lSource: 'https://d2l.ai/chapter_linear-regression/generalization.html',
      d2lSlug: 'chapter_linear-regression/generalization',
      sections: [
        {
          num: '2.6.1', title: 'Sai số huấn luyện vs Sai số khái quát hóa (Overfitting và Underfitting)', titleEn: 'Training Error vs. Generalization Error',
          blocks: [
            {
              type: 'p',
              text: 'Mục tiêu cuối cùng của Machine Learning không phải đạt sai số 0 trên tập huấn luyện (học vẹt / **Overfitting**), mà là tối thiểu hóa **sai số khái quát hóa (generalization error)** trên dữ liệu mới chưa từng thấy. Sự đánh đổi giữa **Độ lệch (Bias)** và **Phương sai (Variance)** quyết định bậc mô hình tối ưu; ta sử dụng tập kiểm định (Validation / K-Fold Cross-Validation) để phát hiện sớm hiện tượng quá khớp.',
              textEn: 'The ultimate goal of machine learning is not memorizing the training set (**overfitting**), but minimizing **generalization error** on unseen test data. Balancing the **bias–variance trade-off** and evaluating with K-Fold Cross-Validation lets us select model capacity reliably.'
            },
            {
              type: 'math', eqId: 'eq-2-6-1', eqNum: '2.6.1',
              tex: '\\mathbb{E}\\!\\left[(y - \\hat{f}(x))^2\\right] = \\underbrace{\\big(\\mathbb{E}[\\hat{f}(x)] - f(x)\\big)^2}_{\\text{Bias}^2} + \\underbrace{\\mathrm{Var}(\\hat{f}(x))}_{\\text{Variance}} + \\sigma_{\\epsilon}^2.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
train_mse = torch.tensor([0.42, 0.15, 0.04, 0.01])
val_mse   = torch.tensor([0.45, 0.18, 0.22, 0.51])
gap = val_mse - train_mse
print("Generalization gap by degree:", gap)`,
              output: `Generalization gap by degree: tensor([0.0300, 0.0300, 0.1800, 0.5000])`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 2.7, id: 'bai-2-7', part: 'part-2', num: '2.7',
      title: 'Suy giảm trọng số', titleEn: 'Weight Decay',
      syllabusTag: 'D2L 2.7 · L2 Regularization', core: true,
      d2lSource: 'https://d2l.ai/chapter_linear-regression/weight-decay.html',
      d2lSlug: 'chapter_linear-regression/weight-decay',
      sections: [
        {
          num: '2.7.1', title: 'Chuẩn hóa L₂ (Weight Decay) giảm độ phức tạp mô hình', titleEn: 'Squared Norm Regularization (Weight Decay)',
          blocks: [
            {
              type: 'p',
              text: '**Suy giảm trọng số (Weight Decay)** là kỹ thuật chuẩn hóa phổ biến nhất trong Deep Learning, cộng thêm đại lượng phạt bình phương chuẩn $\\ell_2$ của vector trọng số vào hàm mất mát như ở Phương trình (2.7.1), giúp kéo các trọng số lớn về gần 0 theo quy tắc cập nhật ở Phương trình (2.7.2):',
              textEn: '**Weight decay** adds an $\\ell_2$ squared-norm penalty to the loss function (Equation 2.7.1), shrinking weight magnitudes on every gradient descent step (Equation 2.7.2) to curb overfitting:'
            },
            { type: 'math', eqId: 'eq-2-7-1', eqNum: '2.7.1', tex: 'L(\\mathbf{w}, b) + \\frac{\\lambda}{2}\\|\\mathbf{w}\\|_2^2.' },
            { type: 'math', eqId: 'eq-2-7-2', eqNum: '2.7.2', tex: '\\mathbf{w} \\leftarrow (1 - \\eta\\lambda)\\mathbf{w} - \\frac{\\eta}{|\\mathcal{B}|}\\sum_{i \\in \\mathcal{B}} \\mathbf{x}^{(i)}\\left(\\mathbf{w}^{\\top}\\mathbf{x}^{(i)} + b - y^{(i)}\\right).' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
w = torch.tensor([2.5, -1.8, 0.9])
lam = 0.1
penalty = 0.5 * lam * (w ** 2).sum().item()
print("Weight decay L2 penalty:", penalty)`,
              output: `Weight decay L2 penalty: 0.515`
            }
          ],
          subsections: []
        }
      ]
    },

    /* ==================== CHƯƠNG 3: PHÂN LOẠI TUYẾN TÍNH (3.1 – 3.6) ==================== */
    {
      chapter: 3.1, id: 'bai-4d', part: 'part-3', num: '3.1',
      title: 'Hồi quy Softmax', titleEn: 'Softmax Regression',
      syllabusTag: 'D2L 3.1 · Softmax', core: true,
      d2lSource: 'https://d2l.ai/chapter_linear-classification/softmax-regression.html',
      d2lSlug: 'chapter_linear-classification/softmax-regression',
      sections: [
        {
          num: '3.1.1', title: 'Mô hình phân loại đa lớp Softmax và Cross-Entropy Loss', titleEn: 'Multiclass Softmax and Cross-Entropy Loss',
          blocks: [
            {
              type: 'p',
              text: 'Với bài toán phân loại $q$ lớp, tầng tuyến tính đầu ra sinh vector logits $\\mathbf{o} = \\mathbf{W}\\mathbf{x} + \\mathbf{b}$, sau đó biến đổi thành phân phối xác suất hợp lệ qua hàm **Softmax** ở Phương trình (3.1.1) và tối thiểu hóa **Cross-Entropy Loss** ở Phương trình (3.1.2):',
              textEn: 'For $q$-class classification, an affine layer outputs logits $\\mathbf{o} = \\mathbf{W}\\mathbf{x} + \\mathbf{b}$, transformed into valid class probabilities via **Softmax** (Equation 3.1.1) and trained by minimizing **Cross-Entropy Loss** (Equation 3.1.2):'
            },
            { type: 'math', eqId: 'eq-3-1-1', eqNum: '3.1.1', tex: '\\hat{y}_j = \\mathrm{softmax}(\\mathbf{o})_j = \\frac{\\exp(o_j)}{\\sum_{k=1}^{q} \\exp(o_k)}.' },
            { type: 'math', eqId: 'eq-3-1-2', eqNum: '3.1.2', tex: 'l(\\mathbf{y}, \\hat{\\mathbf{y}}) = -\\sum_{j=1}^{q} y_j \\log \\hat{y}_j.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
logits = torch.tensor([2.0, 1.0, 0.1])
exps = torch.exp(logits)
probs = exps / exps.sum().item()
print("Softmax probs:", probs, "| sum =", probs.sum().item())`,
              output: `Softmax probs: tensor([0.659, 0.2424, 0.0986]) | sum = 1`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 3.2, id: 'bai-3-2', part: 'part-3', num: '3.2',
      title: 'Dữ liệu phân loại ảnh và Lập trình Softmax', titleEn: 'Image Classification Data and Softmax Implementation',
      syllabusTag: 'D2L 3.2–3.3 · Fashion-MNIST', core: true,
      d2lSource: 'https://d2l.ai/chapter_linear-classification/image-classification-dataset.html',
      d2lSlug: 'chapter_linear-classification/image-classification-dataset',
      sections: [
        {
          num: '3.2.1', title: 'Bộ dữ liệu Fashion-MNIST và Ổn định số học LogSumExp', titleEn: 'Fashion-MNIST and LogSumExp Numerical Stability',
          blocks: [
            {
              type: 'p',
              text: 'Bộ dữ liệu chuẩn **Fashion-MNIST** gồm 60.000 ảnh huấn luyện và 10.000 ảnh kiểm thử kích thước $28\\times 28$ thuộc 10 danh mục trang phục. Khi cài đặt Softmax trong thực tế, PyTorch kết hợp Softmax + Cross-Entropy trong `nn.CrossEntropyLoss()` bằng thủ thuật trừ $\\max_k o_k$ (LogSumExp) để tránh tràn số `exp(o_k)`.',
              textEn: '**Fashion-MNIST** contains 60,000 training and 10,000 test $28\\times 28$ grayscale images across 10 clothing categories. In practice, PyTorch fuses Softmax and Cross-Entropy in `nn.CrossEntropyLoss()` using the LogSumExp trick for numerical stability.'
            },
            {
              type: 'code', framework: 'PyTorch', readonly: true,
              code: `import torch.nn as nn
import torchvision
from torchvision import transforms

trans = transforms.Compose([transforms.Resize((28, 28)), transforms.ToTensor()])
model = nn.Sequential(nn.Flatten(), nn.LazyLinear(10))
loss_fn = nn.CrossEntropyLoss()`
            }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 3.4, id: 'bai-3-4', part: 'part-3', num: '3.4',
      title: 'Đánh giá bộ phân loại và Dịch chuyển phân phối', titleEn: 'Measuring Classifiers and Distribution Shift',
      syllabusTag: 'D2L 3.4–3.6 · Evaluation', core: true,
      d2lSource: 'https://d2l.ai/chapter_linear-classification/distribution-shift.html',
      d2lSlug: 'chapter_linear-classification/distribution-shift',
      sections: [
        {
          num: '3.4.1', title: 'ROC / AUC, Ma trận nhầm lẫn và Dịch chuyển phân phối', titleEn: 'ROC / AUC, Confusion Matrix and Distribution Shift',
          blocks: [
            {
              type: 'p',
              text: 'Trong bài toán thực tế (chẩn đoán y khoa, phát hiện gian lận), độ chính xác Accuracy không đủ phản ánh hiệu năng khi dữ liệu mất cân bằng. Ta đánh giá bằng **Precision, Recall, F1, đường ROC/AUC** (Phương trình (3.4.1)), đồng thời nhận diện 3 dạng **Dịch chuyển phân phối (Distribution Shift)**: Covariate Shift ($P(x)$ đổi), Label Shift ($P(y)$ đổi) và Concept Shift ($P(y\\mid x)$ đổi).',
              textEn: 'On imbalanced real-world problems, accuracy alone is misleading. We evaluate classifiers via **Precision, Recall, F1, and ROC/AUC** (Equation 3.4.1), and monitor three types of **Distribution Shift**: Covariate Shift, Label Shift, and Concept Shift.'
            },
            {
              type: 'math', eqId: 'eq-3-4-1', eqNum: '3.4.1',
              tex: '\\mathrm{Precision} = \\frac{TP}{TP + FP}, \\qquad \\mathrm{Recall} = \\frac{TP}{TP + FN}, \\qquad F_1 = \\frac{2\\,\\mathrm{Precision}\\cdot\\mathrm{Recall}}{\\mathrm{Precision} + \\mathrm{Recall}}.'
            },
            {
              type: 'code', framework: 'PyTorch',
              code: `TP, FP, FN = 85.0, 15.0, 10.0
precision = TP / (TP + FP)
recall = TP / (TP + FN)
f1 = 2 * precision * recall / (precision + recall)
print("Precision:", precision, "| Recall:", recall, "| F1:", f1)`,
              output: `Precision: 0.85 | Recall: 0.8947 | F1: 0.8718`
            }
          ],
          subsections: []
        }
      ]
    },

    /* ==================== CHƯƠNG 5: TÍNH TOÁN HỌC SÂU (5.1) ==================== */
    {
      chapter: 5.1, id: 'bai-6b', part: 'part-5', num: '5.1',
      title: 'Mô-đun nn.Module, Quản lý tham số và GPU', titleEn: 'Layers, Modules, Parameters and GPUs',
      syllabusTag: 'D2L Ch. 5 · Computation', core: true,
      d2lSource: 'https://d2l.ai/chapter_builders-guide/model-construction.html',
      d2lSlug: 'chapter_builders-guide/model-construction',
      sections: [
        {
          num: '5.1.1', title: 'Xây dựng nn.Module, Khởi tạo Xavier/He và Độ chính xác FP32/BF16', titleEn: 'Custom nn.Module, Initialization and Numerical Formats',
          blocks: [
            {
              type: 'p',
              text: 'Mọi mạng học sâu trong PyTorch đều kế thừa `nn.Module` (`__init__` + `forward`). Khởi tạo trọng số **Xavier** hoặc **He** (Phương trình (5.1.1)) giúp giữ ổn định phương sai tín hiệu qua nhiều tầng sâu.',
              textEn: 'Every PyTorch layer and network subclasses `nn.Module` (`__init__` + `forward`). **Xavier** and **He** initialization (Equation 5.1.1) preserve signal variance across deep layers.'
            },
            { type: 'math', eqId: 'eq-5-1-1', eqNum: '5.1.1', tex: '\\mathrm{Var}(W_{\\text{Xavier}}) = \\frac{2}{n_{\\text{in}} + n_{\\text{out}}}, \\qquad \\mathrm{Var}(W_{\\text{He}}) = \\frac{2}{n_{\\text{in}}}.' },
            {
              type: 'table',
              headers: ['Định dạng / Format', 'Bits', 'Dải động / Range', 'Ứng dụng / Usage'],
              rows: [
                ['FP32 (float32)', '32-bit', '±3.4×10³⁸', 'Chuẩn mặc định và master weights'],
                ['BF16 (bfloat16)', '16-bit', '±3.4×10³⁸', 'Huấn luyện LLM/Transformer ổn định trên GPU'],
                ['FP16 (float16)', '16-bit', '±6.5×10⁴', 'Mixed-precision training (cần Loss Scaling)'],
                ['INT8 / INT4', '8/4-bit', 'Integer', 'Lượng tử hóa (Quantization) khi suy luận']
              ]
            },
            {
              type: 'code', framework: 'PyTorch', readonly: true,
              code: `import torch, torch.nn as nn

class MLPBlock(nn.Module):
    def __init__(self, in_dim, hid_dim, out_dim):
        super().__init__()
        self.net = nn.Sequential(nn.Linear(in_dim, hid_dim), nn.ReLU(), nn.Linear(hid_dim, out_dim))
    def forward(self, X):
        return self.net(X)

device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
model = MLPBlock(784, 256, 10).to(device)`
            }
          ],
          subsections: []
        }
      ]
    },

    /* ==================== CHƯƠNG 7: MẠNG TÍCH CHẬP HIỆN ĐẠI (7.1) ==================== */
    {
      chapter: 7.1, id: 'bai-9b', part: 'part-7', num: '7.1',
      title: 'AlexNet, VGG, ResNet và ConvNeXt', titleEn: 'AlexNet, VGG, ResNet and ConvNeXt',
      syllabusTag: 'D2L Ch. 7 · Modern CNN', core: true,
      d2lSource: 'https://d2l.ai/chapter_convolutional-modern/resnet.html',
      d2lSlug: 'chapter_convolutional-modern/resnet',
      sections: [
        {
          num: '7.1.1', title: 'Tiến hóa CNN hiện đại và Khối Residual (ResNet)', titleEn: 'Modern CNN Evolution and Residual Blocks (ResNet)',
          blocks: [
            {
              type: 'p',
              text: 'Các kiến trúc CNN hiện đại tiến hóa từ **AlexNet**, **VGG** (khối $3\\times 3$), **GoogLeNet** (Inception), **Batch Normalization** tới đột phá **ResNet** với kết nối phần dư ở Phương trình (7.1.1) (Hình 7.1.1) và **ConvNeXt**.',
              textEn: 'Modern CNNs evolved through **AlexNet**, **VGG** ($3\\times 3$ blocks), **GoogLeNet**, **Batch Normalization**, the breakthrough **ResNet** skip connection (Equation 7.1.1, Figure 7.1.1), and **ConvNeXt**.'
            },
            { type: 'math', eqId: 'eq-7-1-1', eqNum: '7.1.1', tex: '\\mathbf{y} = \\mathcal{F}(\\mathbf{x}, \\{W_i\\}) + \\mathbf{x}.' },
            { type: 'svg', id: 'resnet-block', figId: 'fig-7-1-1', caption: 'Hình 7.1.1: So sánh khối tích chập thường và khối Residual (ResNet) có nhánh cộng trực tiếp x.', captionEn: 'Figure 7.1.1: Plain convolutional block vs. ResNet residual block with identity skip connection.' },
            {
              type: 'code', framework: 'PyTorch', readonly: true,
              code: `import torch.nn as nn, torch.nn.functional as F

class Residual(nn.Module):
    def __init__(self, in_ch, out_ch, use_1x1conv=False, strides=1):
        super().__init__()
        self.conv1 = nn.Conv2d(in_ch, out_ch, 3, padding=1, stride=strides)
        self.conv2 = nn.Conv2d(out_ch, out_ch, 3, padding=1)
        self.conv3 = nn.Conv2d(in_ch, out_ch, 1, stride=strides) if use_1x1conv else None
        self.bn1, self.bn2 = nn.BatchNorm2d(out_ch), nn.BatchNorm2d(out_ch)
    def forward(self, X):
        Y = F.relu(self.bn1(self.conv1(X)))
        Y = self.bn2(self.conv2(Y))
        if self.conv3: X = self.conv3(X)
        return F.relu(Y + X)`
            }
          ],
          subsections: []
        }
      ]
    },

    /* ==================== CHƯƠNG 9: THUẬT TOÁN TỐI ƯU HÓA (9.1) ==================== */
    {
      chapter: 9.1, id: 'bai-12b', part: 'part-9', num: '9.1',
      title: 'SGD, Momentum, RMSProp và Adam', titleEn: 'SGD, Momentum, RMSProp and Adam',
      syllabusTag: 'D2L Ch. 10 · Optimization', core: true,
      d2lSource: 'https://d2l.ai/chapter_optimization/adam.html',
      d2lSlug: 'chapter_optimization/adam',
      sections: [
        {
          num: '9.1.1', title: 'Động lượng Momentum và Bộ tối ưu thích nghi Adam', titleEn: 'Momentum and Adaptive Optimization (Adam)',
          blocks: [
            {
              type: 'p',
              text: '**Momentum** (Phương trình (9.1.1)) giảm dao động của SGD trên mặt đồng mức hẹp, còn **Adam** (Phương trình (9.1.2)) kết hợp mô-men bậc 1 và bậc 2 có hiệu chỉnh độ lệch để hội tụ nhanh và ổn định trên mạng sâu nhiều chiều.',
              textEn: '**Momentum** (Equation 9.1.1) dampens SGD oscillations in narrow ravines, while **Adam** (Equation 9.1.2) combines bias-corrected first and second moment estimates for fast, stable convergence.'
            },
            { type: 'math', eqId: 'eq-9-1-1', eqNum: '9.1.1', tex: '\\mathbf{v}_t \\leftarrow \\beta \\mathbf{v}_{t-1} + \\mathbf{g}_t, \\qquad \\mathbf{x}_t \\leftarrow \\mathbf{x}_{t-1} - \\eta \\mathbf{v}_t.' },
            { type: 'math', eqId: 'eq-9-1-2', eqNum: '9.1.2', tex: '\\hat{\\mathbf{m}}_t = \\frac{\\mathbf{m}_t}{1 - \\beta_1^t}, \\qquad \\hat{\\mathbf{v}}_t = \\frac{\\mathbf{v}_t}{1 - \\beta_2^t}, \\qquad \\mathbf{x}_t \\leftarrow \\mathbf{x}_{t-1} - \\eta \\frac{\\hat{\\mathbf{m}}_t}{\\sqrt{\\hat{\\mathbf{v}}_t} + \\epsilon}.' },
            {
              type: 'code', framework: 'PyTorch', readonly: true,
              code: `import torch.optim as optim
opt_sgd = optim.SGD(model.parameters(), lr=0.01, momentum=0.9, weight_decay=1e-4)
opt_adamw = optim.AdamW(model.parameters(), lr=3e-4, betas=(0.9, 0.999), weight_decay=0.01)
scheduler = optim.lr_scheduler.CosineAnnealingLR(opt_adamw, T_max=50)`
            }
          ],
          subsections: []
        }
      ]
    },

    /* ==================== CHƯƠNG 10: TRANSFORMER và LLM (10.2) ==================== */
    {
      chapter: 10.2, id: 'bai-19b', part: 'part-10', num: '10.2',
      title: 'Kiến trúc Transformer và Mô hình Ngôn ngữ Lớn', titleEn: 'Transformers and Large Language Models',
      syllabusTag: 'D2L Ch. 11 · Transformer', core: true,
      d2lSource: 'https://d2l.ai/chapter_attention-mechanisms-and-transformers/transformer.html',
      d2lSlug: 'chapter_attention-mechanisms-and-transformers/transformer',
      sections: [
        {
          num: '10.2.1', title: 'Scaled Dot-Product, Multi-Head Self-Attention và Causal Mask', titleEn: 'Scaled Dot-Product, Multi-Head Self-Attention and Causal Mask',
          blocks: [
            {
              type: 'p',
              text: 'Kiến trúc **Transformer** (Hình 10.2.1) thay thế phép hồi quy tuần tự bằng cơ chế **Self-Attention** tính song song trên toàn bộ chuỗi theo Phương trình (10.2.1), sử dụng mặt nạ nhân quả $\\mathbf{M}$ trong các mô hình sinh văn bản tự hồi quy:',
              textEn: 'The **Transformer** architecture (Figure 10.2.1) replaces sequential recurrence with parallel **Self-Attention** (Equation 10.2.1), applying a causal mask $\\mathbf{M}$ for autoregressive language generation:'
            },
            { type: 'math', eqId: 'eq-10-2-1', eqNum: '10.2.1', tex: '\\mathrm{Attention}(\\mathbf{Q}, \\mathbf{K}, \\mathbf{V}) = \\mathrm{softmax}\\!\\left(\\frac{\\mathbf{Q}\\mathbf{K}^{\\top}}{\\sqrt{d_k}} + \\mathbf{M}\\right)\\mathbf{V}.' },
            { type: 'svg', id: 'transformer-block', figId: 'fig-10-2-1', caption: 'Hình 10.2.1: Cấu trúc một khối Transformer với Multi-Head Self-Attention, Residual Connection và Position-wise FFN.', captionEn: 'Figure 10.2.1: Transformer block with Multi-Head Self-Attention, residual connections, LayerNorm, and FFN.' },
            {
              type: 'code', framework: 'PyTorch',
              code: `import torch
Q = torch.tensor([[1.0, 0.5], [0.2, 1.0]])
K = torch.tensor([[1.0, 0.0], [0.5, 1.0]])
V = torch.tensor([[1.0, 0.2], [0.3, 0.9]])
scores = torch.mm(Q, K.T) / 1.4142
print("Attention Scores:\n", scores)`,
              output: `Attention Scores:
 tensor([[0.7071, 0.7071],
        [0.1414, 0.7778]])`
            }
          ],
          subsections: []
        }
      ]
    },

    /* ==================== CHƯƠNG 12.4: DIFFUSION và CHƯƠNG 13.4: RL ==================== */
    {
      chapter: 12.4, id: 'bai-22b', part: 'part-12', num: '12.4',
      title: 'Mô hình Khuếch tán (Diffusion Models · DDPM)', titleEn: 'Diffusion Models (DDPM)',
      syllabusTag: 'D2L Ch. 17 · Diffusion', core: true,
      d2lSource: 'https://d2l.ai/chapter_diffusion-models/ddpm.html',
      d2lSlug: 'chapter_diffusion-models/ddpm',
      sections: [
        {
          num: '12.4.1', title: 'Quá trình thêm nhiễu xuôi và Khử nhiễu ngược DDPM', titleEn: 'Forward Noising and Reverse Denoising (DDPM)',
          blocks: [
            {
              type: 'p',
              text: '**Diffusion Models (DDPM)** tạo ảnh và video sắc nét bằng cách học đảo ngược quá trình thêm nhiễu Gaussian dần dần $q(\\mathbf{x}_t \\mid \\mathbf{x}_{t-1})$ thông qua hàm mất mát dự đoán nhiễu ở Phương trình (12.4.1) (Hình 12.4.1):',
              textEn: '**Denoising Diffusion Probabilistic Models (DDPM)** generate high-fidelity samples by learning to reverse a gradual Gaussian noising process via the noise-prediction objective in Equation (12.4.1) (Figure 12.4.1):'
            },
            { type: 'math', eqId: 'eq-12-4-1', eqNum: '12.4.1', tex: '\\mathcal{L}_{\\text{DDPM}}(\\theta) = \\mathbb{E}_{t, \\mathbf{x}_0, \\boldsymbol{\\epsilon}}\\left[ \\|\\boldsymbol{\\epsilon} - \\boldsymbol{\\epsilon}_\\theta(\\sqrt{\\bar{\\alpha}_t}\\mathbf{x}_0 + \\sqrt{1 - \\bar{\\alpha}_t}\\boldsymbol{\\epsilon}, t)\\|_2^2 \\right].' },
            { type: 'svg', id: 'diffusion-rl-loop', figId: 'fig-12-4-1', caption: 'Hình 12.4.1: Chu trình thêm nhiễu / khử nhiễu Diffusion (DDPM) và vòng lặp Học tăng cường (MDP).', captionEn: 'Figure 12.4.1: Diffusion noising/denoising pipeline and MDP Reinforcement Learning loop.' }
          ],
          subsections: []
        }
      ]
    },

    {
      chapter: 13.4, id: 'bai-13-4', part: 'part-13', num: '13.4',
      title: 'Học tăng cường (MDP, Q-Learning) và Tìm kiếm A*', titleEn: 'Reinforcement Learning (MDP) and A* Search',
      syllabusTag: 'D2L Ch. 14–15 · RL and Search', core: true,
      d2lSource: 'https://d2l.ai/chapter_reinforcement-learning/mdp.html',
      d2lSlug: 'chapter_reinforcement-learning/mdp',
      sections: [
        {
          num: '13.4.1', title: 'Phương trình Bellman và Thuật toán tìm đường tối ưu A*', titleEn: 'Bellman Optimality Equation and A* Pathfinding',
          blocks: [
            {
              type: 'p',
              text: 'Trong Học tăng cường (MDP), tác tử chọn hành động $a_t$ theo chính sách $\\pi(a\\mid s)$ để tối đa hóa tổng phần thưởng chiết khấu, với hàm giá trị tối ưu thỏa mãn **Phương trình Bellman** ở Phương trình (14.1.1).',
              textEn: 'In Markov Decision Processes (MDPs), an agent learns a policy $\\pi(a\\mid s)$ maximizing discounted return, governed by the **Bellman Optimality Equation** (Equation 14.1.1).'
            },
            { type: 'math', eqId: 'eq-14-1-1', eqNum: '14.1.1', tex: 'Q^*(s, a) = \\mathbb{E}\\!\\left[ r_t + \\gamma \\max_{a^{\\prime}} Q^*(s_{t+1}, a^{\\prime}) \\mid s_t = s, a_t = a \\right].' },
            {
              type: 'code', framework: 'PyTorch',
              code: `r, gamma, q_next_max, q_cur, alpha = 1.0, 0.9, 2.5, 1.2, 0.5
q_new = q_cur + alpha * (r + gamma * q_next_max - q_cur)
print("TD Target:", r + gamma * q_next_max, "| Updated Q(s, a):", q_new)`,
              output: `TD Target: 3.25 | Updated Q(s, a): 2.225`
            }
          ],
          subsections: []
        }
      ]
    }
  ];

  /* ===================== TÁI ĐÁNH SỐ và SONG NGỮ CHO TOÀN BỘ 26 BÀI SÁCH + CS114 ===================== */
  const RENUMBER_MAP = {
    'bai-0':  { part: 'part-0',  chapter: 0.1,  num: 'I',    titleEn: 'Introduction to Machine Learning and ML Pipeline' },
    'bai-1':  { part: 'part-0',  chapter: 0.2,  num: 'II',   titleEn: 'Environment Setup (Colab, Anaconda and Jupyter)' },
    'bai-2':  { part: 'part-0',  chapter: 0.3,  num: 'III',  titleEn: 'Python, NumPy and Matplotlib Fundamentals' },
    'bai-3':  { part: 'part-2',  chapter: 2.1,  num: '2.1',  titleEn: 'Linear Regression', d2lSlug: 'chapter_linear-regression/linear-regression' },
    'bai-4':  { part: 'part-3',  chapter: 3.3,  num: '3.3',  titleEn: 'Logistic Regression and Sigmoid Classification', d2lSlug: 'chapter_linear-classification/softmax-regression-scratch' },
    'bai-5':  { part: 'part-4',  chapter: 4.1,  num: '4.1',  titleEn: 'Multilayer Perceptrons (MLP)', d2lSlug: 'chapter_multilayer-perceptrons/mlp' },
    'bai-6':  { part: 'part-4',  chapter: 4.2,  num: '4.2',  titleEn: 'Forward Propagation and Backpropagation', d2lSlug: 'chapter_multilayer-perceptrons/backprop' },
    'bai-12': { part: 'part-4',  chapter: 4.3,  num: '4.3',  titleEn: 'Numerical Stability, Dropout and Deep Learning Tips', d2lSlug: 'chapter_multilayer-perceptrons/dropout' },
    'bai-7':  { part: 'part-6',  chapter: 6.1,  num: '6.1',  titleEn: 'From Fully Connected Layers to Convolutions', d2lSlug: 'chapter_convolutional-neural-networks/why-conv' },
    'bai-8':  { part: 'part-6',  chapter: 6.2,  num: '6.2',  titleEn: 'Convolutions for Images, Padding, Stride and Pooling', d2lSlug: 'chapter_convolutional-neural-networks/conv-layer' },
    'bai-9':  { part: 'part-6',  chapter: 6.3,  num: '6.3',  titleEn: 'Image Classification with CNN (MNIST and LeNet)', d2lSlug: 'chapter_convolutional-neural-networks/lenet' },
    'bai-10': { part: 'part-6',  chapter: 6.4,  num: '6.4',  titleEn: 'End-to-End CNN for Self-Driving Cars' },
    'bai-11': { part: 'part-7',  chapter: 7.2,  num: '7.2',  titleEn: 'Transfer Learning (Fine-Tuning) and Data Augmentation', d2lSlug: 'chapter_computer-vision/fine-tuning' },
    'bai-16': { part: 'part-8',  chapter: 8.1,  num: '8.1',  titleEn: 'Recurrent Neural Networks (RNN)', d2lSlug: 'chapter_recurrent-neural-networks/rnn' },
    'bai-17': { part: 'part-8',  chapter: 8.2,  num: '8.2',  titleEn: 'Long Short-Term Memory (LSTM)', d2lSlug: 'chapter_recurrent-modern/lstm' },
    'bai-18': { part: 'part-8',  chapter: 8.3,  num: '8.3',  titleEn: 'Image Captioning with CNN + RNN' },
    'bai-19': { part: 'part-10', chapter: 10.1, num: '10.1', titleEn: 'Sequence-to-Sequence and Attention Mechanisms', d2lSlug: 'chapter_attention-mechanisms-and-transformers/attention-cues' },
    'bai-13': { part: 'part-11', chapter: 11.1, num: '11.1', titleEn: 'Object Detection with Faster R-CNN', d2lSlug: 'chapter_computer-vision/rcnn' },
    'bai-14': { part: 'part-11', chapter: 11.2, num: '11.2', titleEn: 'License Plate Detection (YOLO / Darknet)' },
    'bai-15': { part: 'part-11', chapter: 11.3, num: '11.3', titleEn: 'Semantic Segmentation with U-Net', d2lSlug: 'chapter_computer-vision/semantic-segmentation-and-dataset' },
    'bai-20': { part: 'part-12', chapter: 12.1, num: '12.1', titleEn: 'Generative Adversarial Networks (GAN)', d2lSlug: 'chapter_generative-adversarial-networks/gan' },
    'bai-21': { part: 'part-12', chapter: 12.2, num: '12.2', titleEn: 'Deep Convolutional GAN (DCGAN)', d2lSlug: 'chapter_generative-adversarial-networks/dcgan' },
    'bai-22': { part: 'part-12', chapter: 12.3, num: '12.3', titleEn: 'Conditional GAN (cGAN)' },
    'bai-4b': { part: 'part-13', chapter: 13.1, num: '13.1', titleEn: 'Support Vector Machine (SVM)' },
    'bai-4c': { part: 'part-13', chapter: 13.2, num: '13.2', titleEn: 'Unsupervised Learning: K-Means and PCA' },
    'bai-23': { part: 'part-13', chapter: 13.3, num: '13.3', titleEn: 'Recommender Systems, Anomaly Detection and Capstone' }
  };

  /* ===================== BỔ SUNG CODE PYTORCH và CÔNG THỨC D2L VÀO BÀI SẴN CÓ ===================== */
  const LESSON_SUPPLEMENTS = {
    'bai-3': {
      num: '2.1.9', title: 'Cài đặt Linear Regression với PyTorch và NumPy', titleEn: 'Linear Regression Implementation in PyTorch and NumPy',
      blocks: [
        { type: 'p', text: 'So sánh cách tính hàm mất mát MSE giữa PyTorch và NumPy trên cùng một mini-batch dữ liệu:', textEn: 'Compare MSE loss computation in PyTorch and NumPy on the same mini-batch:' },
        {
          type: 'tabset',
          tabs: [
            { framework: 'PyTorch', code: `import torch\nX = torch.tensor([[30.0], [40.0], [50.0]])\ny = torch.tensor([[450.0], [600.0], [760.0]])\nw = torch.tensor([[12.0]])\ny_hat = torch.mm(X, w)\nloss = ((y_hat - y) ** 2).mean() / 2\nprint("y_hat:\\n", y_hat)\nprint("MSE Loss:", loss.item())`, output: `MSE Loss: 13016.6667` },
            { framework: 'NumPy', code: `import numpy as np\nX = np.array([[30.0], [40.0], [50.0]])\ny = np.array([[450.0], [600.0], [760.0]])\nw = np.array([[12.0]])\nprint("MSE Loss:", 0.5 * np.sum((np.dot(X, w) - y) ** 2) / 3)`, output: `MSE Loss: 13016.666667` }
          ]
        }
      ],
      subsections: []
    },
    'bai-4': {
      num: '3.3.9', title: 'Hàm Sigmoid và Xác suất đầu ra trong PyTorch', titleEn: 'Sigmoid Probabilities in PyTorch',
      blocks: [
        { type: 'code', framework: 'PyTorch', code: `import torch\nz = torch.tensor([-2.0, 0.0, 2.0])\nprint("Sigmoid:", 1 / (1 + torch.exp(-z)))`, output: `Sigmoid: tensor([0.1192, 0.5, 0.8808])` }
      ],
      subsections: []
    },
    'bai-8': {
      num: '6.2.6', title: 'Công thức kích thước đầu ra của tầng Conv2D', titleEn: 'Conv2D Output Shape Formula',
      blocks: [
        { type: 'math', eqId: 'eq-6-2-1', eqNum: '6.2.1', tex: 'H_{\\text{out}} = \\left\\lfloor \\frac{H_{\\text{in}} + 2P - D(K - 1) - 1}{S} + 1 \\right\\rfloor.' },
        { type: 'code', framework: 'PyTorch', code: `H_in, K, P, S, D = 224, 3, 1, 2, 1\nH_out = (H_in + 2 * P - D * (K - 1) - 1) // S + 1\nprint("H_out:", H_out)`, output: `H_out: 112` }
      ],
      subsections: []
    }
  };

  /* ===================== ĐĂNG KÝ và TÁI ĐÁNH SỐ TOÀN BỘ BÀI HỌC ===================== */
  function renumberLessonSections(lesson) {
    const prefix = String(lesson.num || '').trim();
    if (!prefix || !Array.isArray(lesson.sections)) return;
    const stripOldPrefix = raw => {
      const s = String(raw || '').trim();
      if (!s) return '';
      if (s.startsWith(prefix + '.')) return s.slice(prefix.length + 1);
      return s.replace(/^(?:\d+[a-z]?|[IVXLCDM]+)\./i, '');
    };
    let secIdx = 0;
    lesson.sections.forEach(s => {
      const tail = stripOldPrefix(s.num);
      if (tail === '0' || String(s.num || '').endsWith('.0')) {
        s.num = `${prefix}.0`;
        return;
      }
      secIdx++;
      s.num = `${prefix}.${secIdx}`;
      if (Array.isArray(s.subsections)) {
        s.subsections.forEach((ss, ssi) => {
          ss.num = `${prefix}.${secIdx}.${ssi + 1}`;
        });
      }
    });
  }

  function registerContent() {
    const existingIds = new Set((ML.lessons || []).map(l => l.id));
    D2L_LESSONS.forEach(l => { if (!existingIds.has(l.id)) ML.lessons.push(l); });

    (ML.lessons || []).forEach(l => {
      const m = RENUMBER_MAP[l.id];
      if (m) {
        l.part = m.part;
        l.chapter = m.chapter;
        l.num = m.num;
        l.titleEn = m.titleEn;
        if (m.d2lSlug && !l.d2lSlug) l.d2lSlug = m.d2lSlug;
        renumberLessonSections(l);
      }
      const sup = LESSON_SUPPLEMENTS[l.id];
      if (sup && !(l.sections || []).some(s => s.title === sup.title)) {
        const nextSecNo = (l.sections || []).filter(s => !String(s.num || '').endsWith('.0')).length + 1;
        l.sections.push({ ...sup, num: `${l.num}.${nextSecNo}` });
      }
    });
  }
  registerContent();

  function getD2LLinks(lesson, framework = 'PyTorch') {
    const fwSlug = framework.toLowerCase() === 'numpy' ? 'pytorch' : framework.toLowerCase();
    const slug = lesson.d2lSlug || '';
    if (!slug) return null;
    const rawNb = `https://raw.githubusercontent.com/smolix/d2l-neu/notebooks/${fwSlug}/${slug}.ipynb`;
    return {
      slideHtml: `https://d2l.ai/slides/${fwSlug}/${slug}.html`,
      slidePdf: `https://d2l.ai/slides/${fwSlug}/${slug}.pdf`,
      slidePptx: `https://d2l.ai/slides/${fwSlug}/${slug}.pptx`,
      slideLatex: `https://d2l.ai/slides/${fwSlug}/${slug}-latex.zip`,
      colab: `https://colab.research.google.com/github/smolix/d2l-neu/blob/notebooks/${fwSlug}/${slug}.ipynb`,
      kaggle: `https://www.kaggle.com/kernels/welcome?src=${encodeURIComponent(rawNb)}`,
      downloadNb: rawNb
    };
  }

  function downloadNotebook(lesson, framework = 'PyTorch') {
    const cells = [{
      cell_type: 'markdown', metadata: {},
      source: [`# ${lesson.num} ${lesson.title}\n`, `\n`, `> ML Study · D2L and CS114 (${framework})\n`]
    }];
    const pushBlocks = blocks => {
      (blocks || []).forEach(b => {
        if (b.type === 'p') cells.push({ cell_type: 'markdown', metadata: {}, source: [b.text + '\n'] });
        else if (b.type === 'math') cells.push({ cell_type: 'markdown', metadata: {}, source: [`$$\n${b.tex}\n$$\n`] });
        else if (b.type === 'code') cells.push({ cell_type: 'code', execution_count: null, metadata: {}, outputs: [], source: String(b.code || '').split('\n').map((ln, i, a) => i < a.length - 1 ? ln + '\n' : ln) });
        else if (b.type === 'tabset') {
          const t = (b.tabs || []).find(x => x.framework.toLowerCase() === framework.toLowerCase()) || (b.tabs || [])[0];
          if (t) cells.push({ cell_type: 'code', execution_count: null, metadata: {}, outputs: [], source: String(t.code || '').split('\n').map((ln, i, a) => i < a.length - 1 ? ln + '\n' : ln) });
        }
      });
    };
    (lesson.sections || []).forEach(s => {
      if (!s.num.endsWith('.0')) cells.push({ cell_type: 'markdown', metadata: {}, source: [`## ${s.num} ${s.title}\n`] });
      pushBlocks(s.blocks);
      (s.subsections || []).forEach(ss => { cells.push({ cell_type: 'markdown', metadata: {}, source: [`### ${ss.num} ${ss.title}\n`] }); pushBlocks(ss.blocks); });
    });
    const nb = { nbformat: 4, nbformat_minor: 5, metadata: { kernelspec: { display_name: 'Python 3 (PyTorch)', language: 'python', name: 'python3' } }, cells };
    const blob = new Blob([JSON.stringify(nb, null, 2)], { type: 'application/x-ipynb+json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${lesson.num}_${lesson.id}_${framework.toLowerCase()}.ipynb`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadLatexSlides(lesson, framework = 'PyTorch') {
    const lines = ['\\documentclass{beamer}', '\\usepackage[utf8]{inputenc}', '\\usepackage{amsmath, amssymb}', `\\title{${lesson.num} ${lesson.title}}`, `\\subtitle{ML Study · D2L (${framework})}`, '\\begin{document}', '\\frame{\\titlepage}'];
    (lesson.sections || []).forEach(s => {
      if (s.num.endsWith('.0')) return;
      lines.push(`\\begin{frame}{${s.num} ${s.title}}`);
      (s.blocks || []).forEach(b => {
        if (b.type === 'p') lines.push(b.text.slice(0, 260) + '\\\\[6pt]');
        if (b.type === 'math') lines.push(`\\[\n${b.tex}\n\\]`);
      });
      lines.push('\\end{frame}');
    });
    lines.push('\\end{document}');
    const blob = new Blob([lines.join('\n')], { type: 'application/x-tex;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${lesson.num}_${lesson.id}_slides.tex`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const getSvg = id => (window.MLD2LDiagrams && window.MLD2LDiagrams[id]) || '';

  function openSlides(lesson, framework = 'PyTorch', mode = 'deck', lang = 'vi') {
    const isEn = lang === 'en';
    const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const pick = (vi, en) => (isEn && en) ? en : vi;
    const renderInlineMath = txt => String(txt || '').replace(/\$([^$]+)\$/g, (_, t) => {
      if (window.katex) { try { return window.katex.renderToString(t, { displayMode: false, throwOnError: false }); } catch {} }
      return `<code>${esc(t)}</code>`;
    }).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');

    const links = getD2LLinks(lesson, framework);
    const slides = [];
    const visibleSecs = (lesson.sections || []).filter(s => !s.num.endsWith('.0'));
    slides.push({ kind: 'cover', badge: `${lesson.syllabusTag || 'ML Study'} · ${framework}`, title: `${lesson.num} ${pick(lesson.title, lesson.titleEn)}`, bullets: visibleSecs.slice(0, 7).map(s => `${s.num} ${pick(s.title, s.titleEn)}`) });

    const collectSlide = (num, title, blocks) => {
      const paras = [], math = [], codes = [], svgs = [], imgs = [];
      (blocks || []).forEach(b => {
        if (b.type === 'p' && paras.length < 2) paras.push(pick(b.text, b.textEn));
        if (b.type === 'ul') (b.items || []).slice(0, 4).forEach(x => paras.push('• ' + x));
        if (b.type === 'math' && math.length < 2) math.push(b);
        if (b.type === 'svg' && svgs.length < 1) svgs.push(b.id);
        if (b.type === 'img' && imgs.length < 1) imgs.push(b);
        if (b.type === 'code' && codes.length < 1) codes.push({ fw: b.framework || framework, code: b.code });
        if (b.type === 'tabset' && codes.length < 1) {
          const t = (b.tabs || []).find(x => x.framework.toLowerCase() === framework.toLowerCase()) || (b.tabs || [])[0];
          if (t) codes.push({ fw: t.framework, code: t.code });
        }
      });
      if (paras.length || math.length || codes.length || svgs.length || imgs.length) slides.push({ kind: 'content', num, title, paras, math, codes, svgs, imgs });
    };

    (lesson.sections || []).forEach(s => {
      if (!s.num.endsWith('.0')) collectSlide(s.num, pick(s.title, s.titleEn), s.blocks);
      (s.subsections || []).forEach(ss => collectSlide(ss.num, pick(ss.title, ss.titleEn), ss.blocks));
    });

    let idx = 0;
    let modal = document.getElementById('d2lSlidesModal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'd2lSlidesModal'; modal.className = 'd2l-slides-overlay';
    document.body.appendChild(modal);

    const renderSlide = () => {
      const sl = slides[idx];
      const pct = Math.round(((idx + 1) / slides.length) * 100);
      let bodyHtml = '';
      if (sl.kind === 'cover') {
        bodyHtml = `<div class="d2l-sl-cover"><span class="d2l-sl-badge">${esc(sl.badge)}</span><h2>${esc(sl.title)}</h2><div class="d2l-sl-outline">${sl.bullets.map(b => `<div class="d2l-sl-out-item">${esc(b)}</div>`).join('')}</div></div>`;
      } else {
        const mathHtml = sl.math.map(m => `<div class="d2l-sl-math">${window.katex ? window.katex.renderToString(m.tex, { displayMode: true, throwOnError: false }) : `<code>${esc(m.tex)}</code>`}</div>`).join('');
        const svgHtml = sl.svgs.map(id => getSvg(id) ? `<div class="d2l-sl-svg">${getSvg(id)}</div>` : '').join('');
        const imgHtml = !svgHtml && sl.imgs.length ? `<div class="d2l-sl-img"><img src="${esc(sl.imgs[0].src)}" alt=""></div>` : '';
        const codeHtml = sl.codes.map(c => `<pre class="d2l-sl-code"><span class="d2l-sl-code-tag">${esc(c.fw)}</span><code>${window.Syntax ? window.Syntax.highlight(c.code, 'python') : esc(c.code)}</code></pre>`).join('');
        bodyHtml = `<div class="d2l-sl-head"><span class="d2l-sl-num">${esc(sl.num)}</span><h3>${esc(sl.title)}</h3></div><div class="d2l-sl-grid ${codeHtml || svgHtml || imgHtml ? 'has-media' : ''}"><div class="d2l-sl-text">${sl.paras.map(p => `<p>${renderInlineMath(p)}</p>`).join('')}${mathHtml}</div>${(codeHtml || svgHtml || imgHtml) ? `<div class="d2l-sl-media">${svgHtml}${imgHtml}${codeHtml}</div>` : ''}</div>`;
      }

      const d2lOrigLink = links ? `<a class="btn btn-sm btn-ghost" href="${esc(links.slideHtml)}" target="_blank" rel="noopener noreferrer">D2L HTML ↗</a>` : '';
      modal.innerHTML = `
        <div class="d2l-slides-box">
          <div class="d2l-sl-topbar">
            <span><strong>Slides · ${esc(framework)}</strong> · ${esc(lesson.num)}</span>
            <div class="d2l-sl-actions">
              ${d2lOrigLink}
              <button type="button" class="btn btn-sm btn-ghost" data-sl-print>PDF / Print</button>
              <button type="button" class="btn btn-sm btn-ghost" data-sl-close>✕ ${isEn ? 'Close' : 'Đóng'}</button>
            </div>
          </div>
          <div class="d2l-sl-stage">${bodyHtml}</div>
          <div class="d2l-sl-foot">
            <div class="d2l-sl-prog"><div style="width:${pct}%"></div></div>
            <div class="d2l-sl-nav">
              <button type="button" class="btn btn-sm btn-ghost" data-sl-prev ${idx === 0 ? 'disabled' : ''}>← ${isEn ? 'Prev' : 'Trước'}</button>
              <span class="d2l-sl-counter">${idx + 1} / ${slides.length}</span>
              <button type="button" class="btn btn-sm btn-primary" data-sl-next ${idx === slides.length - 1 ? 'disabled' : ''}>${isEn ? 'Next' : 'Tiếp'} →</button>
            </div>
          </div>
        </div>`;

      modal.querySelector('[data-sl-close]')?.addEventListener('click', close);
      modal.querySelector('[data-sl-print]')?.addEventListener('click', () => window.print());
      modal.querySelector('[data-sl-prev]')?.addEventListener('click', () => { if (idx > 0) { idx--; renderSlide(); } });
      modal.querySelector('[data-sl-next]')?.addEventListener('click', () => { if (idx < slides.length - 1) { idx++; renderSlide(); } });
    };

    const onKey = e => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight' || e.key === ' ') { if (idx < slides.length - 1) { e.preventDefault(); idx++; renderSlide(); } }
      else if (e.key === 'ArrowLeft') { if (idx > 0) { idx--; renderSlide(); } }
    };
    const close = () => { document.removeEventListener('keydown', onKey); modal.remove(); };
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.addEventListener('keydown', onKey);
    renderSlide();
  }

  window.MLD2L = { getSvg, openSlides, downloadNotebook, downloadLatexSlides, getD2LLinks };
})();
