# [Project AI-UIT] - Nhóm 05

**Hệ thống học tập môn Máy Học & Học Sâu tương tác (ML Study · CS114)**  
**Đồ án môn Trí tuệ nhân tạo** (`CS106.G11.CN2.TTNT` · Trường Đại học Công nghệ Thông tin – ĐHQG TP.HCM)  
**Giảng viên hướng dẫn:** PGS.TS. Nguyễn Đình Hiển  
**Trang web trực tuyến (GitHub Pages):** https://zin-v01.github.io/Project-AI-UIT-Nhom-05/  
**Kho mã nguồn (GitHub):** https://github.com/Zin-v01/Project-AI-UIT-Nhom-05

---

## Nhóm thực hiện – Nhóm 05

| STT | Họ và tên | MSSV | Lớp | Vai trò |
| :---: | :--- | :---: | :---: | :--- |
| 1 | Đồng Phú Vinh | `26210109` | CS106.G11.CN2.TTNT | Nhóm trưởng |
| 2 | Lê Hoàng Lâm | `26210042` | CS106.G11.CN2.TTNT | Thành viên |
| 3 | Nguyễn Thanh Toàn | `26210091` | CS106.G11.CN2.TTNT | Thành viên |
| 4 | Nguyễn Đình Nhật | `26210056` | CS106.G11.CN2.TTNT | Thành viên |

---

## Tính năng chính của trang web

1. **Giáo trình Máy Học & Học Sâu song ngữ (Tiếng Việt / English):**
   - Tổng hợp có hệ thống chương trình môn Máy Học (`CS114`) và *Dive into Deep Learning* gồm các học phần chính (*Mở đầu*, *Cơ bản*, *Chủ đề nâng cao*, *Language Models*, *Image Models*) cùng học phần bổ trợ (*Toán cho học sâu*, *Công cụ cho học sâu*, *Attic*).
   - Hiển thị công thức toán học chuẩn **KaTeX** (hỗ trợ sao chép mã LaTeX), liên kết chéo hình ảnh/phương trình và chế độ **Sáng / Tối** toàn trang.
2. **Phòng thí nghiệm Minh họa Trực quan 6 bước (`#/explainers`):**
   - **108 bài minh họa tương tác** chia theo **17 danh mục**, kèm vòng tiến độ hoàn thành, thanh lộ trình, **27 Bites** tóm tắt nhanh, **4 Trò chơi tương tác** (*Gradient Golf*, *Overfit Tailor*, *Spotlight Attention*, *LLM Kitchen*) và **Bản đồ khái niệm**.
   - Hỗ trợ chuyển bước **Tự động** (mặc định khi mở, có tạm dừng và chỉnh tốc độ) hoặc **Thủ công**, đồng bộ hoàn toàn chế độ **Sáng / Tối**, và nút **Ẩn / Hiện minh họa** ngay trong bài học.
   - Kết hợp mô phỏng trực quan, **mã nguồn Python chạy từng dòng đồng bộ** và **các bước tính toán thủ công bằng KaTeX** ngay trong bài giảng.
3. **Trình chiếu HTML Slides tương tác & Xuất tài liệu đa định dạng:**
   - Trình chiếu **HTML Slides** trực tiếp trong trình duyệt với **bút vẽ 7 màu**, **tẩy xóa**, **chế độ Bảng trắng / Bảng đen (Whiteboard / Chalkboard)** và **chế độ Thuyết trình (Presenter Mode)** có xem trước slide kế tiếp, đồng hồ bấm giờ, đồng hồ thực tế và ghi chú.
   - Chuyển đổi trực tiếp mã nguồn giữa 4 framework (`PyTorch`, `TensorFlow`, `JAX`, `MXNet`); xuất **PDF Slides**, **PowerPoint (`.pptx`)**, **LaTeX (`.tex`)** và **Jupyter Notebook (`.ipynb`)** chạy trên Colab / Kaggle.
4. **Tìm kiếm thông minh (`Ctrl + K` / `/`) & Quản lý lịch sử tìm kiếm:**
   - Tra cứu toàn văn bài học, khái niệm, tính chất và bài tập có hỗ trợ gõ gần đúng (fuzzy search).
   - Lưu lịch sử tìm kiếm gần đây và cho phép **xóa từng mục** hoặc **xóa toàn bộ lịch sử** ở thanh tìm kiếm, Command Palette (`Ctrl + K`) và trang kết quả `#/search`.
5. **Theo dõi tiến độ học tập & Đồng bộ dữ liệu:**
   - Đánh dấu hoàn thành bài học bằng nút tick cho mọi bài học (tổng tiến độ tính theo các học phần chính, không tính 3 mục tham khảo *Toán cho học sâu*, *Công cụ cho học sâu*, *Attic*).
   - Hỗ trợ Lưu bài (Bookmarks), Ghi chú cá nhân, Trắc nghiệm tự chấm, Sao lưu JSON ngoại tuyến và tùy chọn đồng bộ đám mây qua Supabase.

---

## Tài liệu & Giáo trình tham khảo

- **Giáo trình môn Máy Học (CS114)** – Trường Đại học Công nghệ Thông tin, ĐHQG TP.HCM.
- **Dive into Deep Learning (D2L)** – Aston Zhang, Zachary C. Lipton, Mu Li, Alexander J. Smola ([d2l.ai](https://d2l.ai/)).
- **Deep Learning** – Ian Goodfellow, Yoshua Bengio, Aaron Courville ([deeplearningbook.org](https://www.deeplearningbook.org/)).
- **Pattern Recognition and Machine Learning** – Christopher M. Bishop.
- **Deep Learning Cơ Bản** – Nguyễn Thanh Tuấn ([nttuan8.com](https://nttuan8.com/)).
- **Machine Learning Cơ Bản** – Vũ Hữu Tiệp ([machinelearningcoban.com](https://machinelearningcoban.com/)).

---

## Trang web minh họa & Công cụ tham khảo

- **Lensa ML** – Minh họa trực quan các khái niệm Machine Learning & AI Engineering từng bước: https://lensaml.com/
- **Seeing Theory** – Trực quan hóa Xác suất & Thống kê (Brown University): https://seeing-theory.brown.edu/
- **TensorFlow Playground** – Bàn thí nghiệm Mạng Nơ-ron Đa tầng tương tác: https://playground.tensorflow.org/
- **CNN Explainer** – Trực quan hóa mạng tích chập Tiny-VGG: https://poloclub.github.io/cnn-explainer/
- **Explainer Tools / CreateMotion / MotionVideo** – Tham khảo phong cách chuyển động minh họa trực quan:
  - https://explainertools.com/creators/
  - https://createmotion.io/explore/explainers-education/
  - https://motionvideo.me/category/explainer
- **KaTeX** – Hiển thị công thức toán học LaTeX tốc độ cao trên trình duyệt: https://katex.org/

---

## Cấu trúc chính

```text
DoAn_AI/
├── index.html          # Trang chính ứng dụng SPA
├── css/                # Giao diện Sáng / Tối (ml.css) và Phòng thí nghiệm trực quan (lensa.css)
├── js/ml/              # Ứng dụng SPA, tra cứu, 108 minh họa trực quan, HTML Slides và xuất tài liệu
├── data/               # Nội dung bài học đầy đủ và chỉ mục tìm kiếm
├── notebooks/          # Notebook (.ipynb) mở trực tiếp trên Colab và Kaggle
├── assets/             # Hình ảnh giáo trình và sơ đồ minh họa
└── supabase/           # Schema CSDL (tùy chọn đồng bộ đám mây)
```

---

## Chạy cục bộ

Mở trực tiếp file `index.html` trên trình duyệt, hoặc chạy qua máy chủ tĩnh cục bộ:

```powershell
python -m http.server 8000
```

Truy cập `http://localhost:8000`.
