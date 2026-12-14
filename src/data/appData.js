// Dữ liệu học tập được giữ lại từ dự án EduMind gốc.
export const SUBJECT_META = {
  toan: { name: 'Toán học', short: 'Toán' },
  ly: { name: 'Vật lí', short: 'Vật lí' },
  hoa: { name: 'Hóa học', short: 'Hóa' },
  van: { name: 'Ngữ văn', short: 'Ngữ văn' }
};

export const CURRICULUM = {
  toan: {
    10: [
      { id: 't10-c1', title: 'Chương I: Mệnh đề và Tập hợp', lessonsCount: 3, sim: 'Sơ đồ Ven tương tác', svgType: 'venn', lessons: ['Bài 1: Mệnh đề', 'Bài 2: Tập hợp và các phép toán trên tập hợp'] },
      { id: 't10-c2', title: 'Chương II: Bất phương trình bậc nhất hai ẩn', lessonsCount: 2, sim: 'Miền nghiệm mặt phẳng', svgType: 'trig', lessons: ['Bài 3: Bất phương trình bậc nhất hai ẩn', 'Bài 4: Hệ bất phương trình bậc nhất hai ẩn'] },
      { id: 't10-c3', title: 'Chương III: Hệ thức lượng trong tam giác', lessonsCount: 2, sim: 'Định lí Côsin trực quan', svgType: 'wave', lessons: ['Bài 5: Giá trị lượng giác từ 0° đến 180°', 'Bài 6: Hệ thức lượng trong tam giác'] }
    ],
    11: [
      { id: 't11-c1', title: 'Chương I: Hàm số lượng giác và phương trình lượng giác', lessonsCount: 5, sim: 'Có mô phỏng tương tác', svgType: 'trig', lessons: ['Bài 1: Giá trị lượng giác của góc lượng giác', 'Bài 2: Công thức lượng giác', 'Bài 3: Hàm số lượng giác', 'Bài 4: Phương trình lượng giác cơ bản'] },
      { id: 't11-c2', title: 'Chương II: Dãy số. Cấp số cộng và cấp số nhân', lessonsCount: 3, sim: 'Có mô phỏng tương tác', svgType: 'wave', lessons: ['Bài 5: Dãy số', 'Bài 6: Cấp số cộng', 'Bài 7: Cấp số nhân'] },
      { id: 't11-c3', title: 'Chương III: Các số đặc trưng đo xu thế trung tâm', lessonsCount: 2, sim: 'Biểu đồ phân bố mẫu', svgType: 'venn', lessons: ['Bài 8: Mẫu số liệu ghép nhóm', 'Bài 9: Các số đặc trưng đo xu thế trung tâm'] }
    ],
    12: [
      { id: 't12-c1', title: 'Chương I: Ứng dụng đạo hàm để khảo sát hàm số', lessonsCount: 5, sim: 'Tiếp tuyến & Cực trị động', svgType: 'trig', lessons: ['Bài 1: Tính đơn điệu và cực trị của hàm số', 'Bài 2: Giá trị lớn nhất và nhỏ nhất'] },
      { id: 't12-c2', title: 'Chương II: Vectơ và hệ trục tọa độ trong không gian', lessonsCount: 3, sim: 'Tọa độ Oxyz trực quan', svgType: 'wave', lessons: ['Bài 6: Vectơ trong không gian', 'Bài 7: Hệ trục tọa độ trong không gian'] },
      { id: 't12-c3', title: 'Chương IV: Nguyên hàm và Tích phân', lessonsCount: 3, sim: 'Diện tích hình thang cong', svgType: 'venn', lessons: ['Bài 11: Nguyên hàm', 'Bài 12: Tích phân'] }
    ]
  },
  ly: {
    10: [
      { id: 'l10-c1', title: 'Chương I: Mở đầu & Sai số phép đo', lessonsCount: 3, sim: 'Thước kẹp & Sai số', svgType: 'wave', lessons: ['Bài 1: Làm quen với Vật lí', 'Bài 3: Thực hành tính sai số'] },
      { id: 'l10-c2', title: 'Chương II: Động học chất điểm', lessonsCount: 4, sim: 'Đồ thị (v-t) & Rơi tự do', svgType: 'trig', lessons: ['Bài 5: Tốc độ và vận tốc', 'Bài 10: Sự rơi tự do'] },
      { id: 'l10-c3', title: 'Chương III: Động lực học', lessonsCount: 5, sim: 'Phân tích lực Vectơ', svgType: 'wave', lessons: ['Bài 14: Định luật 1 Newton', 'Bài 15: Định luật 2 Newton'] }
    ],
    11: [
      { id: 'l11-c1', title: 'Chương I: Dao động điều hòa', lessonsCount: 5, sim: 'Có mô phỏng tương tác', svgType: 'wave', lessons: ['Bài 1: Dao động điều hòa', 'Bài 2: Mô tả dao động điều hòa', 'Bài 3: Vận tốc, gia tốc trong dao động'] },
      { id: 'l11-c2', title: 'Chương II: Sóng cơ và Giao thoa sóng', lessonsCount: 4, sim: 'Có mô phỏng tương tác', svgType: 'trig', lessons: ['Bài 8: Mô tả sóng', 'Bài 12: Giao thoa sóng'] },
      { id: 'l11-c3', title: 'Chương III: Điện trường', lessonsCount: 4, sim: 'Đường sức điện trường', svgType: 'molecule', lessons: ['Bài 16: Lực tương tác giữa hai điện tích', 'Bài 18: Điện trường đều'] }
    ],
    12: [
      { id: 'l12-c1', title: 'Chương I: Vật lí nhiệt', lessonsCount: 4, sim: 'Chuyển động phân tử nhiệt', svgType: 'molecule', lessons: ['Bài 1: Cấu trúc của chất', 'Bài 3: Nội năng & Định luật 1'] },
      { id: 'l12-c2', title: 'Chương II: Khí lí tưởng', lessonsCount: 4, sim: 'Đẳng nhiệt Boyle-Mariotte', svgType: 'wave', lessons: ['Bài 9: Định luật Boyle', 'Bài 10: Định luật Charles'] },
      { id: 'l12-c3', title: 'Chương III: Từ trường', lessonsCount: 4, sim: 'Lực từ & Cảm ứng điện từ', svgType: 'trig', lessons: ['Bài 14: Từ trường', 'Bài 16: Từ thông & Cảm ứng'] }
    ]
  },
  hoa: {
    10: [
      { id: 'h10-c1', title: 'Chương I: Cấu tạo nguyên tử', lessonsCount: 4, sim: 'Mô hình lớp vỏ Electron', svgType: 'molecule', lessons: ['Bài 1: Thành phần của nguyên tử', 'Bài 4: Cấu trúc lớp vỏ electron'] },
      { id: 'h10-c2', title: 'Chương II: Bảng tuần hoàn các nguyên tố', lessonsCount: 3, sim: 'Biến đổi bán kính nguyên tử', svgType: 'venn', lessons: ['Bài 5: Cấu tạo bảng tuần hoàn', 'Bài 6: Xu hướng biến đổi tính chất'] },
      { id: 'h10-c3', title: 'Chương III: Liên kết hóa học', lessonsCount: 4, sim: 'Liên kết Ion & Cộng hóa trị', svgType: 'molecule', lessons: ['Bài 9: Liên kết ion', 'Bài 10: Liên kết cộng hóa trị'] }
    ],
    11: [
      { id: 'h11-c1', title: 'Chương I: Cân bằng hóa học', lessonsCount: 4, sim: 'Có mô phỏng tương tác', svgType: 'molecule', lessons: ['Bài 1: Khái niệm về cân bằng hóa học', 'Bài 2: Cân bằng trong dung dịch nước'] },
      { id: 'h11-c2', title: 'Chương II: Nitrogen và Sulfur', lessonsCount: 4, sim: 'Chu trình Nitrogen', svgType: 'wave', lessons: ['Bài 4: Nitrogen', 'Bài 5: Ammonia và muối ammonium'] },
      { id: 'h11-c3', title: 'Chương III: Đại cương về hóa học hữu cơ', lessonsCount: 3, sim: 'Mô hình phân tử 2D', svgType: 'molecule', lessons: ['Bài 10: Hợp chất hữu cơ', 'Bài 12: Công thức phân tử'] }
    ],
    12: [
      { id: 'h12-c1', title: 'Chương I: Ester – Lipid', lessonsCount: 3, sim: 'Phản ứng Ester hóa', svgType: 'molecule', lessons: ['Bài 1: Ester – Lipid', 'Bài 2: Xà phòng và chất giặt rửa'] },
      { id: 'h12-c2', title: 'Chương II: Carbohydrate', lessonsCount: 3, sim: 'Cấu trúc mạch vòng Glucose', svgType: 'venn', lessons: ['Bài 3: Glucose và Fructose', 'Bài 4: Saccharose và Maltose'] },
      { id: 'h12-c3', title: 'Chương V: Pin điện và Điện phân', lessonsCount: 3, sim: 'Sơ đồ Pin Galvani', svgType: 'wave', lessons: ['Bài 15: Thế điện cực và nguồn điện', 'Bài 16: Điện phân'] }
    ]
  },
  van: {
    10: [
      { id: 'v10-c1', title: 'Bài 1: Sức hấp dẫn của truyện kể', lessonsCount: 4, sim: 'Sơ đồ cốt truyện Thần thoại', svgType: 'book', lessons: ['Đọc hiểu: Chuyện chức phán sự đền Tản Viên', 'Thực hành tiếng Việt'] },
      { id: 'v10-c2', title: 'Bài 2: Vẻ đẹp của thơ ca', lessonsCount: 4, sim: 'Nhịp điệu & Vần thơ', svgType: 'wave', lessons: ['Đọc hiểu: Chùm thơ hai-cư Nhật Bản', 'Đọc hiểu: Thu hứng'] },
      { id: 'v10-c3', title: 'Bài 3: Nghệ thuật thuyết phục trong văn nghị luận', lessonsCount: 3, sim: 'Cấu trúc luận điểm', svgType: 'book', lessons: ['Đọc hiểu: Hiền tài là nguyên khí của quốc gia', 'Viết văn bản nghị luận'] }
    ],
    11: [
      { id: 'v11-c1', title: 'Bài 1: Câu chuyện và điểm nhìn trong truyện kể', lessonsCount: 4, sim: 'Điểm nhìn trần thuật', svgType: 'book', lessons: ['Đọc hiểu: Vợ nhặt (Kim Lân)', 'Đọc hiểu: Chí Phèo (Nam Cao)'] },
      { id: 'v11-c2', title: 'Bài 2: Cấu tứ và hình ảnh trong thơ trữ tình', lessonsCount: 4, sim: 'Mạch cảm xúc thơ', svgType: 'wave', lessons: ['Đọc hiểu: Nhớ đồng (Tố Hữu)', 'Đọc hiểu: Tràng giang (Huy Cận)'] },
      { id: 'v11-c3', title: 'Bài 3: Cấu trúc của văn bản nghị luận', lessonsCount: 3, sim: 'Sơ đồ lập luận', svgType: 'book', lessons: ['Đọc hiểu: Cầu hiền chiếu', 'Thực hành tiếng Việt'] }
    ],
    12: [
      { id: 'v12-c1', title: 'Bài 1: Khả năng lớn lao của tiểu thuyết', lessonsCount: 4, sim: 'Phân tích nhân vật', svgType: 'book', lessons: ['Đọc hiểu: Xuân Tóc Đỏ cứu quốc', 'Đọc hiểu: Nỗi buồn chiến tranh'] },
      { id: 'v12-c2', title: 'Bài 2: Những thế giới thơ', lessonsCount: 4, sim: 'Hình tượng nghệ thuật', svgType: 'wave', lessons: ['Đọc hiểu: Cảm hoài', 'Đọc hiểu: Tây Tiến (Quang Dũng)'] },
      { id: 'v12-c3', title: 'Bài 3: Lập luận trong văn bản nghị luận', lessonsCount: 3, sim: 'Hệ thống dẫn chứng', svgType: 'book', lessons: ['Đọc hiểu: Nhìn về vốn văn hóa dân tộc', 'Viết bài nghị luận xã hội'] }
    ]
  }
};

export const STORAGE_KEY = 'edumind_v2_state';
export const GEMINI_KEY_STORAGE = 'edumind_gemini_api_key';

export const DEFAULT_FLASHCARDS = [
  {
    id: 'fc-trig-1',
    subject: 'toan',
    tag: 'Toán 11 · Chương I',
    front: 'Giá trị $\\sin(\\alpha)$ và $\\cos(\\alpha)$ trên đường tròn lượng giác được xác định như thế nào?',
    back: 'Với điểm $M(x; y)$ biểu diễn góc $\\alpha$ trên đường tròn đơn vị: $\\cos(\\alpha) = x$ (hoành độ) và $\\sin(\\alpha) = y$ (tung độ). Do đó $-1 \\le \\sin(\\alpha), \\cos(\\alpha) \\le 1$.',
    status: 'new'
  },
  {
    id: 'fc-trig-2',
    subject: 'toan',
    tag: 'Toán 11 · Chương I',
    front: 'Công thức nghiệm cơ bản của phương trình $\\sin(x) = \\sin(\\alpha)$ là gì?',
    back: 'Gồm hai họ nghiệm: $x = \\alpha + k2\\pi$ hoặc $x = \\pi - \\alpha + k2\\pi$ ($k \\in \\mathbb{Z}$), tương ứng hai điểm đối xứng nhau qua trục tung $Oy$.',
    status: 'review'
  },
  {
    id: 'fc-phys-1',
    subject: 'ly',
    tag: 'Vật lí 11 · Chương I',
    front: 'Trong dao động điều hòa $x = A\\cos(\\omega t + \\varphi)$, đại lượng $\\omega$ và $\\varphi$ cho biết điều gì?',
    back: '$\\omega$ là tần số góc ($\\text{rad/s}$) quyết định chu kì $T = \\frac{2\\pi}{\\omega}$; $\\varphi$ là pha ban đầu xác định trạng thái tại $t = 0$.',
    status: 'new'
  },
  {
    id: 'fc-chem-1',
    subject: 'hoa',
    tag: 'Hóa học 11 · Chương I',
    front: 'Nguyên lí chuyển dịch cân bằng Le Chatelier phát biểu thế nào?',
    back: 'Một phản ứng thuận nghịch đang ở trạng thái cân bằng, khi chịu tác động từ bên ngoài ($T, P, C$), cân bằng sẽ chuyển dịch theo chiều làm giảm tác động đó.',
    status: 'new'
  },
  {
    id: 'fc-lit-1',
    subject: 'van',
    tag: 'Ngữ văn 11 · Bài 1',
    front: 'Điểm nhìn trần thuật bên trong nhân vật tạo ra hiệu ứng nghệ thuật gì?',
    back: 'Giúp người đọc tiếp cận trực tiếp dòng tâm tư, giằng xé nội tâm và tạo sự đồng cảm sâu sắc hơn so với điểm nhìn bên ngoài.',
    status: 'new'
  }
];

export const DEFAULT_ERROR_LOG = [
  {
    id: 'err-seed-1',
    title: 'Nhầm dấu $\\cos(\\pi - \\alpha)$',
    lessonTag: 'Toán 11 · Chương I · Bài 1',
    subject: 'toan',
    grade: '11',
    chapterIdx: 0,
    lessonIdx: 0,
    category: 'Sai dấu',
    wrongStep: 'cos(π - α) = +cos(α)',
    gap: 'Chưa đối chiếu hoành độ $x$ trên góc phần tư thứ II ($x < 0$ nên $\\cos$ âm).',
    retryTab: 'quiz',
    resolved: false
  },
  {
    id: 'err-seed-2',
    title: 'Quên đổi đơn vị Radian',
    lessonTag: 'Vật lí 11 · Chương I · Bài 1',
    subject: 'ly',
    grade: '11',
    chapterIdx: 0,
    lessonIdx: 0,
    category: 'Đơn vị',
    wrongStep: 'x = 4·cos(π/3) khi máy tính đang ở DEG',
    gap: 'Nhầm lẫn chế độ tính góc Độ (DEG) và Radian (RAD) trong phương trình dao động.',
    retryTab: 'speed',
    resolved: false
  },
  {
    id: 'err-seed-3',
    title: 'Thiếu nghiệm phương trình $\\sin$',
    lessonTag: 'Toán 11 · Chương I · Bài 4',
    subject: 'toan',
    grade: '11',
    chapterIdx: 0,
    lessonIdx: 3,
    category: 'Thiếu họ nghiệm',
    wrongStep: 'Chỉ lấy x = α + k2π (bỏ qua π - α + k2π)',
    gap: 'Bỏ sót họ nghiệm đối xứng qua trục tung $Oy$ là $x = \\pi - \\alpha + k2\\pi$.',
    retryTab: 'debug',
    resolved: false
  }
];

export const LESSON_CONTENT = {
  toan: {
    socratic: 'Hãy tưởng tượng một điểm $M$ chuyển động trên vòng đu quay bán kính $1\\text{ m}$. Nếu vòng quay quay hết một vòng ($360^\\circ$) rồi quay thêm $60^\\circ$, vị trí cuối cùng của $M$ có khác gì so với khi chỉ quay đúng $60^\\circ$ không?',
    core: 'Trên đường tròn lượng giác tâm $O(0;0)$ bán kính $R = 1$, mỗi góc lượng giác $\\alpha$ xác định duy nhất điểm $M(x; y)$ với $\\cos(\\alpha) = x$ và $\\sin(\\alpha) = y$. Khi giải $\\sin(x) = m$, đường ngang $y = m$ cắt đường tròn tại hai điểm đối xứng qua $Oy$: $\\alpha + k2\\pi$ và $\\pi - \\alpha + k2\\pi$.',
    simTitle: 'Mô phỏng: Đường tròn lượng giác & Đồ thị sin(x) / cos(x)',
    simSubtitle: 'Kéo trực tiếp điểm M trên đường tròn, bấm chọn góc đặc biệt hoặc bật đường đối xứng sin(x) = m.'
  },
  ly: {
    socratic: 'Khi một con lắc lò xo hoặc xích đu lên tới điểm biên, vận tốc tức thời bằng $0$ nhưng lực kéo về lại cực đại. Theo bạn, vì sao vật không thể đứng yên ở biên?',
    core: 'Dao động điều hòa có phương trình $x = A\\cos(\\omega t + \\varphi)$ là hình chiếu của chuyển động tròn đều lên trục $Ox$. Vận tốc đạt cực đại tại VTCB ($|v_{\\max}| = \\omega A$), còn lực kéo về $F = -kx$ luôn hướng về VTCB.',
    simTitle: 'Mô phỏng: Con lắc lò xo & Dao động điều hòa x(t)',
    simSubtitle: 'Quan sát con lắc lò xo, vector vận tốc v, lực kéo về F và sự chuyển hóa động năng – thế năng.'
  },
  hoa: {
    socratic: 'Trong hệ cân bằng $2\\text{NO}_2 \\text{ (nâu đỏ)} \\rightleftharpoons \\text{N}_2\\text{O}_4 \\text{ (không màu)}$ ($\\Delta H < 0$), nếu đột ngột ngâm bình vào nước nóng hoặc nén pít-tông, màu sắc khí trong bình thay đổi ra sao?',
    core: 'Theo nguyên lí Le Chatelier, khi tăng nhiệt độ cân bằng chuyển dịch theo chiều thu nhiệt (tạo thêm $\\text{NO}_2$ màu đậm hơn); khi tăng áp suất cân bằng chuyển dịch theo chiều giảm số mol khí (tạo $\\text{N}_2\\text{O}_4$ nhạt màu hơn).',
    simTitle: 'Mô phỏng: Chuyển dịch cân bằng Le Chatelier (2NO₂ ⇌ N₂O₄)',
    simSubtitle: 'Điều chỉnh nhiệt độ T, áp suất P và nồng độ để xem tốc độ thuận/nghịch và màu khí thay đổi.'
  },
  van: {
    socratic: 'Trong cùng một biến cố (như cảnh Tràng đưa người vợ nhặt về nhà giữa nạn đói), nếu chuyển điểm nhìn từ bên ngoài vào nội tâm nhân vật, cảm xúc người đọc thay đổi thế nào?',
    core: 'Điểm nhìn trần thuật và nhịp điệu câu văn là hai ống kính nghệ thuật: điểm nhìn bên trong mở ra chiều sâu tâm lí, còn nhịp câu ngắn/dài điều khiển căng thẳng và cao trào cảm xúc.',
    simTitle: 'Mô phỏng: Đường cong Cao trào & Điểm nhìn Trần thuật',
    simSubtitle: 'Trượt qua các chặng văn bản và thay đổi độ nhập vai điểm nhìn để thấy sự dịch chuyển nhịp điệu cảm xúc.'
  }
};

export const EXERCISES_BY_SUBJECT = {
  toan: {
    quizzes: [
      {
        question: 'Trên đường tròn lượng giác, điểm $M$ biểu diễn góc $\\alpha = 150^\\circ$ nằm ở góc phần tư nào và giá trị $\\sin(150^\\circ)$ bằng bao nhiêu?',
        options: [
          'A. Góc phần tư I, $\\sin(150^\\circ) = \\frac{\\sqrt{3}}{2}$',
          'B. Góc phần tư II, $\\sin(150^\\circ) = \\frac{1}{2}$',
          'C. Góc phần tư II, $\\sin(150^\\circ) = -\\frac{1}{2}$',
          'D. Góc phần tư III, $\\sin(150^\\circ) = -\\frac{\\sqrt{3}}{2}$'
        ],
        correctIndex: 1,
        explanation: 'Chính xác! Vì $90^\\circ < 150^\\circ < 180^\\circ$ nên $M$ thuộc góc phần tư II (tung độ dương): $\\sin(150^\\circ) = \\sin(30^\\circ) = \\frac{1}{2}$.',
        wrongHint: 'Gợi ý: $90^\\circ < 150^\\circ < 180^\\circ$ nên $M$ ở góc phần tư II (trục tung dương, trục hoành âm).',
        errorTitle: 'Nhầm dấu hoặc giá trị $\\sin(150^\\circ)$',
        errorCategory: 'Góc phần tư',
        errorGap: 'Chưa xác định đúng dấu tung độ $y$ ở góc phần tư II ($\\sin > 0$, $\\cos < 0$).',
        simPreset: { subject: 'toan', s1: 150, showSymmetry: false }
      },
      {
        question: 'Trên khoảng $[0; 2\\pi)$, phương trình $\\cos(x) = -\\frac{1}{2}$ có các nghiệm là:',
        options: [
          'A. $x = \\frac{\\pi}{3}$ và $x = \\frac{5\\pi}{3}$',
          'B. $x = \\frac{2\\pi}{3}$ và $x = \\frac{4\\pi}{3}$',
          'C. $x = \\frac{5\\pi}{6}$ và $x = \\frac{7\\pi}{6}$',
          'D. Chỉ có $x = \\frac{2\\pi}{3}$'
        ],
        correctIndex: 1,
        explanation: 'Chuẩn luôn! $\\cos(x) = -\\frac{1}{2}$ ứng với hoành độ $x = -0.5$ tại góc phần tư II ($\\frac{2\\pi}{3} = 120^\\circ$) và III ($\\frac{4\\pi}{3} = 240^\\circ$).',
        wrongHint: 'Hãy nhớ $\\cos(x)$ là hoành độ: âm nằm ở bên trái trục tung (góc phần tư II và III).',
        errorTitle: 'Nhầm nghiệm phương trình $\\cos(x) = -1/2$',
        errorCategory: 'Phương trình lượng giác',
        errorGap: 'Nhầm vị trí hoành độ âm hoặc đối chiếu sai góc đặc biệt $60^\\circ$ sang góc phần tư II, III.',
        simPreset: { subject: 'toan', s1: 120, showCos: true }
      }
    ],
    debug: {
      problemTag: 'Đề: Giải phương trình sin(x) = 1/2',
      steps: [
        { text: 'Bước 1: Ta có $\\frac{1}{2} = \\sin(\\frac{\\pi}{6})$', wrong: false },
        { text: 'Bước 2: Phương trình trở thành $\\sin(x) = \\sin(\\frac{\\pi}{6})$', wrong: false },
        { text: 'Bước 3: Suy ra $x = \\frac{\\pi}{6} + k2\\pi$ hoặc $x = -\\frac{\\pi}{6} + k2\\pi$ ($k \\in \\mathbb{Z}$)', wrong: true },
        { text: 'Bước 4: Kết luận tập nghiệm $S$', wrong: false }
      ],
      successText: 'Phát hiện chuẩn xác! Với $\\sin(x) = \\sin(\\alpha)$, họ nghiệm thứ hai phải là $x = \\pi - \\frac{\\pi}{6} + k2\\pi = \\frac{5\\pi}{6} + k2\\pi$ (đối xứng qua $Oy$), không phải $-\\frac{\\pi}{6}$.',
      wrongHint: 'Bước này đúng rồi! Hãy kiểm tra lại công thức nghiệm thứ hai của phương trình $\\sin(x) = \\sin(\\alpha)$ ở Bước 3.',
      errorTitle: 'Nhầm họ nghiệm $\\sin(x) = \\sin(\\alpha)$ thành $-\\alpha$',
      errorGap: 'Nhầm quy tắc đối xứng của $\\cos$ ($\\pm\\alpha$) sang cho $\\sin$ ($\\alpha$ và $\\pi - \\alpha$).',
      simPreset: { subject: 'toan', s1: 30, showSymmetry: true }
    }
  },
  ly: {
    quizzes: [
      {
        question: 'Một vật dao động điều hòa với $x = 6\\cos(4\\pi t)$ (cm). Chu kì $T$ và tốc độ cực đại là bao nhiêu?',
        options: [
          'A. $T = 0.5\\text{ s}$, $v_{\\max} = 24\\pi\\text{ cm/s}$',
          'B. $T = 2\\text{ s}$, $v_{\\max} = 12\\pi\\text{ cm/s}$',
          'C. $T = 0.5\\text{ s}$, $v_{\\max} = 6\\text{ cm/s}$',
          'D. $T = 4\\text{ s}$, $v_{\\max} = 24\\text{ cm/s}$'
        ],
        correctIndex: 0,
        explanation: 'Chính xác! $T = \\frac{2\\pi}{\\omega} = \\frac{2\\pi}{4\\pi} = 0.5\\text{ s}$ và $v_{\\max} = \\omega A = 4\\pi \\cdot 6 = 24\\pi\\text{ cm/s}$.',
        wrongHint: 'Kiểm tra công thức $T = \\frac{2\\pi}{\\omega}$ và $v_{\\max} = \\omega A$.',
        errorTitle: 'Nhầm công thức chu kì $T$ và $v_{\\max}$',
        errorCategory: 'Công thức dao động',
        errorGap: 'Quên nhân $\\omega$ khi tính $v_{\\max} = \\omega A$ hoặc nhầm $T = \\frac{\\omega}{2\\pi}$.',
        simPreset: { subject: 'ly', s1: 90, s2: 6, s3: 4 }
      }
    ],
    debug: {
      problemTag: 'Đề: Tính li độ x = 4·cos(π/3) cm tại t = 0',
      steps: [
        { text: 'Bước 1: Xác định biên độ $A = 4\\text{ cm}$, pha ban đầu $\\varphi = \\frac{\\pi}{3}\\text{ rad}$', wrong: false },
        { text: 'Bước 2: Bấm máy tính $\\cos(\\pi/3)$ khi máy đang ở chế độ DEG (độ)', wrong: true },
        { text: 'Bước 3: Thay kết quả vào $x = 4\\cdot \\cos(\\varphi)$', wrong: false }
      ],
      successText: 'Chuẩn xác! $\\frac{\\pi}{3}$ đang ở đơn vị Radian; bấm ở chế độ DEG sẽ ra sai số gần $4\\text{ cm}$ thay vì $2\\text{ cm}$.',
      wrongHint: 'Bước này đúng rồi. Hãy để ý đơn vị góc khi bấm máy tính ở Bước 2!',
      errorTitle: 'Bấm Radian ở chế độ DEG',
      errorGap: 'Chưa chuyển máy tính sang chế độ RAD khi tính góc chứa $\\pi$.',
      simPreset: { subject: 'ly', s1: 60, s2: 4 }
    }
  },
  hoa: {
    quizzes: [
      {
        question: 'Cho cân bằng: $2\\text{NO}_2(g) \\text{ (nâu đỏ)} \\rightleftharpoons \\text{N}_2\\text{O}_4(g) \\text{ (không màu)}$, $\\Delta H < 0$. Khi tăng áp suất chung của hệ, cân bằng chuyển dịch theo chiều nào?',
        options: [
          'A. Chiều thuận, màu khí nhạt dần',
          'B. Chiều nghịch, màu khí đậm dần',
          'C. Không chuyển dịch vì $\\Delta H < 0$',
          'D. Dừng phản ứng ngay lập tức'
        ],
        correctIndex: 0,
        explanation: 'Chính xác! Vế trái có 2 mol khí, vế phải có 1 mol khí. Tăng áp suất → chuyển dịch sang chiều giảm số mol khí (chiều thuận), khí nhạt màu dần.',
        wrongHint: 'So sánh tổng số mol khí hai vế: 2 mol $\\text{NO}_2$ và 1 mol $\\text{N}_2\\text{O}_4$.',
        errorTitle: 'Nhầm chiều chuyển dịch khi tăng áp suất',
        errorCategory: 'Le Chatelier',
        errorGap: 'Chưa đếm số mol khí mỗi vế để áp dụng nguyên lí giảm áp suất.',
        simPreset: { subject: 'hoa', s1: 25, s2: 4.5, s3: 1.0 }
      }
    ],
    debug: {
      problemTag: 'Đề: Dự đoán khi tăng nhiệt độ hệ tỏa nhiệt ΔH < 0',
      steps: [
        { text: 'Bước 1: Xác định chiều thuận tỏa nhiệt ($\\Delta H < 0$), chiều nghịch thu nhiệt', wrong: false },
        { text: 'Bước 2: Khi tăng nhiệt độ, hệ phản ứng theo chiều làm tăng thêm nhiệt độ (chiều thuận)', wrong: true },
        { text: 'Bước 3: Kết luận nồng độ các chất sau cân bằng mới', wrong: false }
      ],
      successText: 'Chuẩn rồi! Khi tăng nhiệt độ, cân bằng phải chuyển dịch theo chiều **thu nhiệt** (chiều nghịch) để chống lại sự tăng nhiệt.',
      wrongHint: 'Kiểm tra lại nguyên lí Le Chatelier ở Bước 2: hệ luôn chuyển dịch để GIẢM tác động.',
      errorTitle: 'Ngược chiều chuyển dịch nhiệt độ',
      errorGap: 'Nhầm tăng nhiệt độ làm cân bằng đi theo chiều tỏa nhiệt thay vì thu nhiệt.',
      simPreset: { subject: 'hoa', s1: 85, s2: 2.0, s3: 1.0 }
    }
  },
  van: {
    quizzes: [
      {
        question: 'Khi tác giả dịch chuyển điểm nhìn trần thuật từ bên ngoài vào nội tâm nhân vật, giá trị nổi bật nhất đạt được là gì?',
        options: [
          'A. Làm câu văn ngắn đi một nửa',
          'B. Khắc họa sâu sắc diễn biến tâm lí và khơi gợi sự đồng cảm',
          'C. Xóa bỏ hoàn toàn vai trò của người kể chuyện',
          'D. Chỉ làm thay đổi tên gọi các nhân vật'
        ],
        correctIndex: 1,
        explanation: 'Chính xác! Điểm nhìn bên trong giúp người đọc chạm vào nỗi đau, khát vọng và những biến chuyển tinh tế trong tâm hồn nhân vật.',
        wrongHint: 'Gợi ý: Điểm nhìn là "ống kính" quyết định ta thấy bề ngoài hay chiều sâu tâm lí.',
        errorTitle: 'Hiểu chưa đúng vai trò điểm nhìn trần thuật',
        errorCategory: 'Lí luận văn học',
        errorGap: 'Chưa phân biệt điểm nhìn bên ngoài và điểm nhìn bên trong nhân vật.',
        simPreset: { subject: 'van', s1: 65, s2: 3, s3: 75 }
      }
    ],
    debug: {
      problemTag: 'Đề: Phân tích câu mở đầu đoạn cao trào Vợ nhặt',
      steps: [
        { text: 'Bước 1: Xác định bối cảnh nạn đói 1945 bao trùm không gian truyện', wrong: false },
        { text: 'Bước 2: Nhận xét sự đối lập giữa cái đói và khát vọng sống ấm áp', wrong: false },
        { text: 'Bước 3: Kết luận tác phẩm hoàn toàn dùng giọng điệu bi quan, bế tắc tuyệt đối', wrong: true }
      ],
      successText: 'Chính xác! Kim Lân đặt nhân vật vào tận cùng cái đói nhưng vẫn thắp sáng niềm tin và tình người ấm áp.',
      wrongHint: 'Hãy xem lại tinh thần nhân đạo của Kim Lân ở Bước 3 nhé!',
      errorTitle: 'Đánh giá phiến diện giá trị nhân đạo',
      errorGap: 'Nhìn thấy hiện thực bi thảm nhưng bỏ sót ánh sáng nhân đạo và niềm tin của tác phẩm.',
      simPreset: { subject: 'van', s1: 75, s2: 3, s3: 80 }
    }
  }
};

export const ENGAGING_HOOKS = [
  {
    tag: 'Gợi mở Toán học · Lớp 11',
    grade: '11',
    subject: 'toan',
    svgType: 'trig',
    caption: 'Đu quay lượng giác: quay thêm 360° vẫn về đúng điểm cũ!',
    question: 'Tại sao kim đồng hồ quay hết 12 giờ lại trở về đúng vị trí cũ, giống hệt cách góc lượng giác lặp lại sau mỗi vòng 2π?',
    teaser: 'Mọi hiện tượng tuần hoàn từ nhịp tim, sóng âm đến quỹ đạo hành tinh đều chung một ngôn ngữ. Thử đoán nhanh trước khi mở bài nhé!',
    guesses: [
      { label: 'Vì sin và cos tuần hoàn chu kì 2π', isBest: true },
      { label: 'Vì bán kính đường tròn thay đổi', isBest: false }
    ],
    reveal: 'Chính xác! Vì sau mỗi vòng 2π (360°), điểm biểu diễn M quay về đúng tọa độ (x; y) ban đầu nên giá trị sin và cos lặp lại y hệt.'
  },
  {
    tag: 'Khám phá Vật lí · Lớp 11',
    grade: '11',
    subject: 'ly',
    svgType: 'wave',
    caption: 'Sóng dao động: thế năng và động năng hoán đổi liên tục.',
    question: 'Vì sao khi xích đu lên tới điểm cao nhất thì dừng lại trong tích tắc, nhưng lực kéo nó quay về lại lớn nhất đúng lúc đó?',
    teaser: 'Bí mật nằm ở sự chuyển hóa qua lại giữa thế năng và động năng trong dao động điều hòa. Thử đoán nhanh xem!',
    guesses: [
      { label: 'Vì độ lệch khỏi vị trí cân bằng lớn nhất', isBest: true },
      { label: 'Vì vận tốc đạt cực đại tại biên', isBest: false }
    ],
    reveal: 'Chuẩn luôn! Lực kéo về F = -k·x tỉ lệ thuận với li độ x. Ở biên, vận tốc bằng 0 nhưng độ lệch |x| cực đại nên lực kéo mạnh nhất.'
  },
  {
    tag: 'Tư duy Hóa học · Lớp 11',
    grade: '11',
    subject: 'hoa',
    svgType: 'molecule',
    caption: 'Cân bằng động: hai chiều phản ứng chạy cùng tốc độ.',
    question: 'Nếu một phản ứng hóa học diễn ra đồng thời theo cả hai chiều thuận và nghịch, điều gì khiến nó trông như đang "đứng yên"?',
    teaser: 'Cân bằng hóa học không phải là sự ngừng lại, mà là cuộc đua tốc độ bằng nhau giữa hai chiều!',
    guesses: [
      { label: 'Tốc độ thuận bằng tốc độ nghịch', isBest: true },
      { label: 'Các phân tử ngừng va chạm hoàn toàn', isBest: false }
    ],
    reveal: 'Tuyệt vời! Đó gọi là cân bằng động: phản ứng vẫn diễn ra liên tục ở cấp độ phân tử nhưng lượng chất tạo thành và mất đi bằng nhau.'
  },
  {
    tag: 'Cảm thụ Ngữ văn · Lớp 11',
    grade: '11',
    subject: 'van',
    svgType: 'book',
    caption: 'Điểm nhìn trần thuật: đổi ống kính là đổi cả bầu trời cảm xúc.',
    question: 'Cùng một câu chuyện, nếu thay đổi người kể từ ngôi thứ ba sang chính nhân vật đang giằng xé nội tâm, cảm xúc người đọc đổi khác ra sao?',
    teaser: 'Điểm nhìn trần thuật là chiếc ống kính kỳ diệu của văn chương. Bạn nghĩ điều gì thay đổi rõ nhất?',
    guesses: [
      { label: 'Chiều sâu tâm lí và sự đồng cảm', isBest: true },
      { label: 'Chỉ thay đổi đại từ nhân xưng', isBest: false }
    ],
    reveal: 'Đúng rồi! Chuyển điểm nhìn giúp người đọc bước thẳng vào dòng suy nghĩ, nỗi đau và khát vọng thầm kín của nhân vật.'
  }
];
