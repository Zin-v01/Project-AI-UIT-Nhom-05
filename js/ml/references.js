/* =========================================================================
 * DANH MỤC TÀI LIỆU THAM KHẢO [1]–[28] và LIÊN KẾT GITHUB TỪ SÁCH
 * "Deep Learning cơ bản – v2" (Nguyễn Thanh Tuấn)
 * ========================================================================= */
window.ML = window.ML || { parts: [], lessons: [] };

ML.references = {
  1:  { title: 'A brief survey of tensors (Berton Earnshaw)', url: 'https://www.slideshare.net/BertonEarnshaw/a-brief-survey-of-tensors' },
  2:  { title: 'A Gentle Introduction to Transfer Learning for Deep Learning', url: 'https://machinelearningmastery.com/transfer-learning-for-deep-learning/' },
  3:  { title: 'Deep Learning: The Latest Trend in AI and ML (Qubole)', url: 'https://www.qubole.com/blog/deep-learning-the-latest-trend-in-ai-and-ml' },
  4:  { title: 'CS231n: Convolutional Neural Networks (CNNs / ConvNets)', url: 'http://cs231n.github.io/convolutional-networks/' },
  5:  { title: 'Deep Learning Framework Power Scores 2018', url: 'https://towardsdatascience.com/deep-learning-framework-power-scores-2018-23607ddf297a' },
  6:  { title: 'End to End Learning for Self-Driving Cars (NVIDIA)', url: 'https://images.nvidia.com/content/tegra/automotive/images/2016/solutions/pdf/end-to-end-dl-using-px.pdf' },
  7:  { title: 'Ross Girshick (2015) – Fast R-CNN (ICCV)', url: 'https://doi.org/10.1109/ICCV.2015.169' },
  8:  { title: 'Ross Girshick et al. (2014) – Rich Feature Hierarchies for Object Detection (R-CNN, CVPR)', url: 'https://doi.org/10.1109/CVPR.2014.81' },
  9:  { title: 'How LSTM networks solve the problem of vanishing gradients', url: 'https://medium.com/datadriveninvestor/how-do-lstm-networks-solve-the-problem-of-vanishing-gradients-a6784971a577' },
  10: { title: 'Image Captioning in Deep Learning', url: 'https://towardsdatascience.com/image-captioning-in-deep-learning-9cd23fb4d8d2' },
  11: { title: 'Intersection over Union (IoU) for Object Detection (PyImageSearch)', url: 'https://www.pyimagesearch.com/2016/11/07/intersection-over-union-iou-for-object-detection/' },
  12: { title: 'Kernel (Image Processing) – Wikipedia', url: 'https://en.wikipedia.org/wiki/Kernel_(image_processing)' },
  13: { title: 'Machine Learning – Andrew Ng (Coursera)', url: 'https://www.coursera.org/learn/machine-learning' },
  14: { title: 'Neurons and Nerves – Ask A Biologist (ASU)', url: 'https://askabiologist.asu.edu/neuron-anatomy' },
  15: { title: 'Alireza Norouzi et al. (2014) – Medical Image Segmentation Methods', url: 'https://doi.org/10.1080/02564602.2014.906861' },
  16: { title: 'Alexey Novikov et al. (2018) – Fully Convolutional Architectures for Chest Radiographs', url: 'https://doi.org/10.1109/TMI.2018.2806086' },
  17: { title: 'R-CNN, Fast R-CNN, Faster R-CNN, YOLO — Object Detection Algorithms', url: 'https://towardsdatascience.com/r-cnn-fast-r-cnn-faster-r-cnn-yolo-object-detection-algorithms-36d53571365e' },
  18: { title: 'Shaoqing Ren et al. (2015) – Faster R-CNN (TPAMI)', url: 'https://doi.org/10.1109/TPAMI.2016.2577031' },
  19: { title: 'RGB Color Model – Wikipedia', url: 'https://en.wikipedia.org/wiki/RGB_color_model' },
  20: { title: 'Deep Learning cơ bản – Nguyễn Thanh Tuấn (GitHub)', url: 'https://github.com/nttuan8/DL_Tutorial' },
  21: { title: 'Adrian Rosebrock – Deep Learning for Computer Vision with Python', url: 'https://pyimagesearch.com/deep-learning-computer-vision-python-book/' },
  22: { title: 'Run Faster R-CNN Using TensorFlow Detection API', url: 'https://data-sci.info/2017/06/27/run-faster-rcnn-tensorflow-detection-api/' },
  23: { title: 'Selective Search for Object Detection (LearnOpenCV)', url: 'https://www.learnopencv.com/selective-search-for-object-detection-cpp-python/' },
  24: { title: 'Semi-Supervised Learning with GANs', url: 'https://towardsdatascience.com/semi-supervised-learning-with-gans-9f3cb128c5e' },
  25: { title: 'Simple RNN vs GRU vs LSTM', url: 'https://medium.com/@saurabh.rathor092/simple-rnn-vs-gru-vs-lstm-difference-lies-in-more-flexible-control-5f33e07b1e57' },
  26: { title: 'Nitish Srivastava et al. (2014) – Dropout (JMLR)', url: 'https://jmlr.org/papers/v15/srivastava14a.html' },
  27: { title: 'Understanding Semantic Segmentation with U-Net', url: 'https://towardsdatascience.com/understanding-semantic-segmentation-with-unet-6be4f42d4b47' },
  28: { title: 'Probability (Xác suất) – Wikipedia', url: 'https://en.wikipedia.org/wiki/Probability' }
};

ML.githubRepo = 'https://github.com/nttuan8/DL_Tutorial';

ML.fileLinks = {
  'data_linear.csv': 'https://github.com/nttuan8/DL_Tutorial/blob/master/L1/data_linear.csv',
  'data_square.csv': 'https://github.com/nttuan8/DL_Tutorial/blob/master/L1/data_square.csv',
  'dataset.csv':     'https://github.com/nttuan8/DL_Tutorial/blob/master/L2/dataset.csv',
  'LicensePlateDetection': 'https://github.com/phamvanhanh6720/LicensePlateDetection',
  'StyleGAN':        'https://github.com/NVlabs/stylegan',
  'StarGAN':         'https://github.com/yunjey/stargan',
  'CycleGAN':        'https://github.com/junyanz/CycleGAN',
  'StackGAN':        'https://github.com/hanzhanggit/StackGAN',
  'BigGAN':          'https://arxiv.org/abs/1809.11096',
  'SRGAN':           'https://arxiv.org/pdf/1609.04802.pdf',
  'Age-cGAN':        'https://arxiv.org/pdf/1702.01983.pdf',
  'MidiNet':         'https://arxiv.org/pdf/1703.10847.pdf',
  'labelImg':        'https://github.com/tzutalin/labelImg',
  'Darknet':         'https://github.com/AlexeyAB/darknet',
  'paperswithcode':  'https://paperswithcode.com',
  'conv_arithmetic': 'https://github.com/vdumoulin/conv_arithmetic'
};
