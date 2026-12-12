# ML Study – Hệ thống học tập môn Máy Học (Machine Learning)

**Đồ án môn Trí tuệ nhân tạo** (`CS106.G11.CN2.TTNT`)  
**Giảng viên hướng dẫn:** PGS.TS. Nguyễn Đình Hiển  
**Trang web trực tuyến:** https://zin-v01.github.io/ml-study/

## Nhóm thực hiện – Nhóm 05

| STT | Họ và tên | MSSV | Lớp | Vai trò |
| :---: | :--- | :---: | :---: | :--- |
| 1 | Đồng Phú Vinh | `26210109` | CS106.G11.CN2.TTNT | Nhóm trưởng |
| 2 | Lê Hoàng Lâm | `26210042` | CS106.G11.CN2.TTNT | Thành viên |
| 3 | Nguyễn Thanh Toàn | `26210091` | CS106.G11.CN2.TTNT | Thành viên |

## Tính năng chính

- **Bài giảng Máy Học và Học Sâu song ngữ (VI / EN):** Tổng hợp đầy đủ giáo trình môn Máy Học (CS114) và *Dive into Deep Learning* gồm phần Mở đầu (`I`–`IV`, kèm bảng *Ký hiệu toán học*) và 31 chương lý thuyết kèm công thức **KaTeX**.
- **Minh họa tương tác nhúng trong bài học:** Trực quan hóa trực tiếp các thuật toán trọng tâm (Linear/Logistic Regression, Backpropagation, Conv2D, Bộ tối ưu, Self-Attention, SVM, K-Means/PCA, Gaussian Processes, Diffusion) với chế độ Sáng/Tối.
- **Mã nguồn đa framework và Xuất tài liệu nội bộ:** Chuyển đổi trực tiếp giữa `PyTorch`, `TensorFlow`, `JAX`, `MXNet`; trình chiếu Slides (`HTML`, `PDF`) trực tiếp ngay trong trang web, xuất `PowerPoint (.pptx)`, `LaTeX (.tex)` và `Jupyter Notebook (.ipynb)` theo đúng ngôn ngữ và framework đang chọn.
- **Tìm kiếm thông minh (`Ctrl + K`):** Tra cứu toàn văn bài học, khái niệm, tính chất, bài tập có hỗ trợ gõ gần đúng.
- **Theo dõi học tập:** Đánh dấu hoàn thành bài học (thủ công hoặc tự động khi đọc hết trang), Lưu bài, Ghi chú cá nhân, Trắc nghiệm tự chấm và Sao lưu / Đồng bộ dữ liệu.

## Cấu trúc chính

```text
DoAn_AI/
├── index.html          # Trang chính ứng dụng
├── css/ml.css          # Giao diện Sáng / Tối và Responsive
├── js/ml/              # Ứng dụng SPA, tra cứu, minh họa và xuất tài liệu
├── data/               # Nội dung bài học đầy đủ và chỉ mục tìm kiếm
├── notebooks/          # Notebook (.ipynb) mở trực tiếp trên Colab và Kaggle
├── assets/             # Hình ảnh giáo trình và sơ đồ minh họa
└── supabase/           # Schema CSDL (tùy chọn đồng bộ đám mây)
```

## Chạy cục bộ

Mở trực tiếp file `index.html` trên trình duyệt, hoặc chạy qua máy chủ tĩnh cục bộ:

```powershell
python -m http.server 8000
```

Truy cập `http://localhost:8000`.
