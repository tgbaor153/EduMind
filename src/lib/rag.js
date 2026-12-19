import books from '../data/books.json';

const EMPTY_INDEX = { status: 'unavailable', lessons: [], chunks: [] };
const MIN_PUBLISHED_OCR_CONFIDENCE = 90;
const CHEMICAL_ELEMENT_SYMBOLS = new Set('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' '));
const SAFE_MIXED_CASE_TOKENS = new Set([
  'pH', 'mL', 'kJ', 'kW', 'kWh', 'pF', 'kV', 'mA', 'mmHg', 'GeoGebra',
  'AutoSave', 'McGraw', 'DiemThi', 'ΔᵣH',
]);
const KNOWN_DAMAGED_CHUNK_IDS = new Set([
  'toan10_tap1-p006-c01',
  'toan10_tap1-p009-c01',
  'toan10_tap1-p079-c01',
  'toan10_tap1-p079-c02',
  'toan11_tap1-p015-c01',
  // These page fragments are too corrupted to repair safely. Other
  // excerpts from the same lessons remain available after normalization.
  'toan10_tap1-p023-c01',
  'toan10_tap1-p025-c01',
  'toan10_tap1-p027-c01',
  'toan10_tap1-p029-c01',
  'toan10_tap1-p030-c02',
  'toan10_tap1-p033-c01',
]);

const publicDataUrl = (fileName) => `${import.meta.env.BASE_URL || '/'}data/${fileName}`;

export function sanitizeOcrText(value = '', chunkId = '') {
  const keepCase = (match, replacement) => {
    if (match === match.toLocaleUpperCase('vi')) return replacement.toLocaleUpperCase('vi');
    if (match[0] === match[0].toLocaleUpperCase('vi')) return replacement[0].toLocaleUpperCase('vi') + replacement.slice(1);
    return replacement;
  };
  const cleaned = String(value)
    .replace(/\r/g, '')
    .replace(/[\u200b\u200c\u200d\ufeff]/g, '')
    .replace(/(^|\n)\s*[iIl1|!'"`~*]{1,3}["”’]\s+(?=\p{Lu})/gu, '$1')
    .replace(/\bAT\s+(?=Galilei\b)/g, '')
    .replace(/Thuậtngữ/g, 'Thuật ngữ')
    .replace(/thuật\s*ngữ/giu, (match) => keepCase(match, 'thuật ngữ'))
    .replace(/(^|\n)(\s*CHƯƠNG)\s*[|!]\s*(?=\p{Lu})/gu, '$1$2 I ')
    .replace(/\bSỐ\s+KHÔI\b/giu, (match) => keepCase(match, 'số khối'))
    .replace(/\bquốc\s+tÉ\b/giu, (match) => keepCase(match, 'quốc tế'))
    .replace(/\bquỹ\s+dao\b/giu, (match) => keepCase(match, 'quỹ đạo'))
    .replace(/\bbê\s+mat\b/giu, (match) => keepCase(match, 'bề mặt'))
    .replace(/\btrạm\s+mặt\s+đắt\b/giu, (match) => keepCase(match, 'trạm mặt đất'))
    .replace(/\bdi\s+chuyền\b/giu, (match) => keepCase(match, 'di chuyển'))
    .replace(/\bđộ\s+dai\b/giu, (match) => keepCase(match, 'độ dài'))
    .replace(/\b(?:các|cac)\s+so\s+dac\s+trung\s+do\s+xu\s+the\s+trung\s+tam\s+cua\s+mau\s+so\s+lieu(?:\s+ghep\s+nhom)?/giu, (match) => keepCase(match, 'các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm'))
    .replace(/\b(?:gia|giá)\s+(?:tri|trị)\b/giu, (match) => keepCase(match, 'giá trị'))
    .replace(/\b(?:so|số)\s+(?:do|đo)\b/giu, (match) => keepCase(match, 'số đo'))
    .replace(/\b(?:moi|mối)\s+(?=(?:phút|kilôgam|lần|ngày|tuần|chiếc|máy)\b)/giu, (match) => keepCase(match, 'mỗi '))
    .replace(/\bva\b/giu, (match) => keepCase(match, 'và'))
    .replace(/(?<![\p{L}\p{N}])số\s+về\s+loại(?=\s+\d)/giu, (match) => keepCase(match, 'số vé loại'))
    .replace(/(?<![\p{L}\p{N}])số\s+lượng\s+về\s+loại(?=\s+\d)/giu, (match) => keepCase(match, 'số lượng vé loại'))
    .replace(/(?<![\p{L}\p{N}])tiền\s+bán\s+về(?=\s+(?:thu|nhỏ))/giu, (match) => keepCase(match, 'tiền bán vé'))
    .replace(/(?<![\p{L}\p{N}])đạt\s+tới\s+thiếu(?=\s+20)/giu, (match) => keepCase(match, 'đạt ít nhất'))
    .replace(/(?<![\p{L}\p{N}])Mối\s+hệ\s+thức\s+liên\s+hệ(?=\s+giữa)/giu, 'Mối liên hệ')
    .replace(/(BẤT PHƯƠNG TRÌNH BẬC NHẤT HAI ẨN)\s+3\s+861\./giu, '$1.')
    .replace(/\s+\./g, '.')
    .replace(/\b(?:bắt|bat|bất)\s+phương\s+trình\b/giu, (match) => keepCase(match, 'bất phương trình'))
    .replace(/\bcặp\s+sb\b/giu, (match) => keepCase(match, 'cặp số'))
    .replace(/\bGiai\b/g, 'Giải')
    .replace(/\bthoả\s+mãn\b/giu, (match) => keepCase(match, 'thỏa mãn'))
    .replace(/\bthoa\s+man\b/giu, (match) => keepCase(match, 'thỏa mãn'))
    .replace(/(?<![\p{L}\p{N}])không\s+kề\s+bên\s+trong(?=\s+và|\s+các)/giu, (match) => keepCase(match, 'không kể phần trong'))
    .replace(/(?<![\p{L}\p{N}])không\s+đồng\s+thời\s+bằng\s+0(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'không đồng thời bằng 0'))
    .replace(/(?<![\p{L}\p{N}])2x\s*°\s*\+\s*3y\s*<\s*1(?![\p{L}\p{N}])/giu, '$x^2 + 3y < 1$')
    .replace(/(?<![\p{L}\p{N}])202\s*\+\s*3y\s*<\s*1(?![\p{L}\p{N}])/giu, '$x^2 + 3y < 1$')
    .replace(/\bax\s*\+\s*by\s*<\s*c\s*\(\s*ax\s*\+\s*by\s*>\s*c\s*,?\s*ax\s*\+\s*by\s*<\s*c\s*,?\s*ax\s*\+\s*by\s*>\s*c\s*\)/giu, '$ax + by < c$ hoặc $ax + by > c$')
    .replace(/\bax\s*\+\s*by\s*<\s*c\s*trên\s+mặt\s+phẳng/giu, '$ax + by < c$ trên mặt phẳng')
    .replace(/\bax\s*,\s*\+\s*by\s*,\s*<\s*c\s*thì/giu, '$ax_1 + by_1 < c$ thì')
    .replace(/\bax\s*,\s*\+\s*by\s*,\s*>\s*c\s*thì/giu, '$ax_1 + by_1 > c$ thì')
    .replace(/\bax\s*,\s*\+\s*by\s*,\s*<\s*c/giu, '$ax_1 + by_1 < c$')
    .replace(/\bax\s*,\s*\+\s*by\s*,\s*>\s*c/giu, '$ax_1 + by_1 > c$')
    .replace(/-\s*Nếuax,\s*\+by,\s*<\s*cthìnửa/giu, '- Nếu $ax_1 + by_1 < c$ thì nửa')
    .replace(/(?<![\p{L}\p{N}])Mối\s+hệ\s+thức(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'mối liên hệ'))
    .replace(/(?<![\p{L}\p{N}])bkhông(?![\p{L}\p{N}])/giu, 'b không')
    .replace(/(?<![\p{L}\p{N}])x\s+va\s+y\s+là\s+các\s+an\s+sẽ/giu, 'x và y là các ẩn số')
    .replace(/Cặp\s+số\s+\(xy;\s*ya\s*\)\s+được\s+gợi\s+là\s+một\s+nghiệm/giu, 'Cặp số $(x_0; y_0)$ được gọi là một nghiệm')
    .replace(/ax\s*,\s*\+\s*by\s*,\s*<\s*c(?![\p{L}\p{N}])/giu, '$ax_0 + by_0 < c$')
    .replace(/(?<![\p{L}\p{N}])Vi3\s*\+\s*2\s*[-−]\s*4\s*=\s*11\s*>\s*5/gu, 'Vì $3 + 2\\cdot4 = 11 > 5$')
    .replace(/(?<![\p{L}\p{N}])Vì\s*0\s*\+\s*2\s*:\s*\(-\s*1\)\s*=\s*-\s*2\s*<\s*5/gu, 'Vì $0 + 2\\cdot(-1) = -2 < 5$')
    .replace(/(?<![\p{L}\p{N}])x\s*va\s*y(?![\p{L}\p{N}])/giu, 'x và y')
    .replace(/(?<![\p{L}\p{N}])an\s+sẽ(?![\p{L}\p{N}])/giu, 'ẩn số')
    .replace(/(?<![\p{L}\p{N}])mở\s+dau(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'mở đầu'))
    .replace(/(?<![\p{L}\p{N}])mở\s+đau(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'mở đầu'))
    .replace(/(?<![\p{L}\p{N}])di\s+tìm(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'đi tìm'))
    .replace(/(?<![\p{L}\p{N}])Lay(?=\s)/gu, 'Lấy')
    .replace(/(?<![\p{L}\p{N}])chang\s+hạn(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'chẳng hạn'))
    .replace(/\)\s*Ạ\s+hoặc/gu, ') hoặc')
    .replace(/chẳng\s+150\s+hạn/giu, 'chẳng hạn')
    .replace(/Hình\s+(\d+(?:\.\d+)?)\s*°/giu, 'Hình $1.')
    .replace(/(?<![\p{L}\p{N}])mối\s+đỉnh(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'mỗi đỉnh'))
    .replace(/(?<![\p{L}\p{N}])Tinh\s+gia\s+trị(?![\p{L}\p{N}])/gu, 'Tính giá trị')
    .replace(/(?<![\p{L}\p{N}])lan\s+lượt(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'lần lượt'))
    .replace(/(?<![\p{L}\p{N}])ban\s+đau(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'ban đầu'))
    .replace(/(?<![\p{L}\p{N}])ước\s+tinh(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'ước tính'))
    .replace(/(?<![\p{L}\p{N}])nhu\s+cau(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'nhu cầu'))
    .replace(/(?<![\p{L}\p{N}])ban\s+dau(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'ban đầu'))
    .replace(/(?<![\p{L}\p{N}])30\s+10\s+triệu\s+đồng/giu, '30 triệu đồng')
    .replace(/(?<![\p{L}\p{N}])x\s+e\s+N(?![\p{L}\p{N}])/gu, '$x \\in \\mathbb{N}$')
    .replace(/(?<![\p{L}\p{N}])y\s+e\s+N(?![\p{L}\p{N}])/gu, '$y \\in \\mathbb{N}$')
    .replace(/(?<![\p{L}\p{N}])Vi7\s*[-−]\s*0\s*\+\s*4\s*[-−]\s*0\s*=\s*0\s*<\s*2\s*400/gu, 'Vì $7\\cdot0 + 4\\cdot0 = 0 < 2\\,400$')
    .replace(/(?<![\p{L}\p{N}])mẫu\s+só\s+liệu/giu, (match) => keepCase(match, 'mẫu số liệu'))
    .replace(/(?<![\p{L}\p{N}])điềm\s+có\s+tọa\s+độ/giu, (match) => keepCase(match, 'điểm có tọa độ'))
    .replace(/(?<![\p{L}\p{N}])điềm\b/giu, (match) => keepCase(match, 'điểm'))
    .replace(/(?<![\p{L}\p{N}])Nêu\s+c\s*#\s*0(?![\p{L}\p{N}])/giu, 'Nếu $c \\ne 0$')
    .replace(/(?<![\p{L}\p{N}])(\d+)\s+về\s+loại(?=\s+\d)/giu, '$1 vé loại')
    .replace(/\$ax_1 \+ by_1 ([<>]) c\$ thì thì/giu, '$ax_1 + by_1 $1 c$ thì')
    .replace(/Vậy, nếu bán được sb về loại 1.*?rạp chiếu phim hoà vốn\./isu, 'Vậy, nếu điểm $(x;y)$ nằm trong miền tam giác $OAB$ và không nằm trên cạnh $AB$, rạp chiếu phim phải bù lỗ. Nếu điểm $(x;y)$ nằm trên đoạn $AB$, rạp hòa vốn.')
    .replace(/\s*\+\s*x2\s*~.*?Hình\s*24\.?/isu, ' Lấy gốc tọa độ $O(0;0)$, ta có $0 + 2\\cdot0 = 0 < 400$. Vậy miền nghiệm là nửa mặt phẳng bờ $x + 2y = 400$ chứa $O$, không kể đường thẳng đó.')
    .replace(/(?<=HAI ẨN)\s+3\s+u95\./giu, '.')
    .replace(/3\s*u95\./gu, '.')
    .replace(/x>0\s+3\s+Ví dụ\s+1\.\s+Cho\s+hệ\s+bất\s+phương\s+trình\s*\{y\s*>0\s*x\+y<150\./giu, 'Ví dụ 1. Cho hệ bất phương trình: $x>0, y>0, x+y<150$.')
    .replace(/x>0 A x\+y<150\. O 150N, x Hình 2\.5\./gu, 'Hình 2.5.')
    .replace(/\n3 ví dụ 2\..*$/isu, '')
    .replace(/\n28\s*>xY\s*$/iu, '')
    .replace(/Giải\s+Gia sử cửa hàng can nhập/giu, 'Giải. Giả sử cửa hàng cần nhập')
    .replace(/\bcan nhập\b/giu, 'cần nhập')
    .replace(/\bban x máy\b/giu, 'bán x máy')
    .replace(/số Từ đó/gu, 'Từ đó')
    .replace(/O jp 7 \| ~ RENE Hình 2\.7/gu, 'Hình 2.7')
    .replace(/^°\s+(?=Nếu)/mu, '- ')
    .replace(/Nêu\s+c\s*#\s*0(?=,)/giu, 'Nếu $c \\ne 0$')
    .replace(/\bta\s+thường(?=\s+chọn)/giu, 'ta thường')
    .replace(/(?<![\p{L}\p{N}])toa\s+độ(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'tọa độ'))
    .replace(/(?<![\p{L}\p{N}])bất\s+phương\s*\|\s*trình(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'bất phương trình'))
    .replace(/(?<![\p{L}\p{N}])thỏa\s+mãn(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'thỏa mãn'))
    .replace(/\bthang\s+d\s*:/giu, (match) => keepCase(match, 'thẳng d:'))
    .replace(/\bđường\.\s+thẳng\b/giu, (match) => keepCase(match, 'đường thẳng'))
    .replace(/\bVAT\s*L[IÍ](?![\p{L}\p{N}])/gu, 'VẬT LÍ')
    .replace(/\bvat\s*li\b/g, 'vật lí')
    .replace(/\b(?:bat|bất)\s+(?:phuong|phương)\s+(?:trinh|trình)\b/giu, (match) => keepCase(match, 'bất phương trình'))
    .replace(/\b(?:bac|bậc)\s+(?:nhat|nhất)\s+hai\s+(?:an|ân|ẩn|&n)\b/giu, (match) => keepCase(match, 'bậc nhất hai ẩn'))
    .replace(/\bhai\s+(?:an|ân)\b/giu, (match) => keepCase(match, 'hai ẩn'))
    .replace(/\bbậc\s+nhât\b/giu, (match) => keepCase(match, 'bậc nhất'))
    .replace(/\b(?:mien|miên|miền)\s+(?:nghiem|nghiệm)\b/giu, (match) => keepCase(match, 'miền nghiệm'))
    .replace(/\btoa\s+(?:do|độ)\b/giu, (match) => keepCase(match, 'tọa độ'))
    .replace(/\bnhư\s+vay\b/giu, (match) => keepCase(match, 'như vậy'))
    .replace(/\bbù\s+16\b/giu, (match) => keepCase(match, 'bù lỗ'))
    .replace(/\bSosánh\b/giu, (match) => keepCase(match, 'So sánh'))
    .replace(/\bnguyên\s+tử\s+khói\b/giu, (match) => keepCase(match, 'nguyên tử khối'))
    .replace(/(?<!\p{L})đơn\s+vi\s+điện\s+tích(?!\p{L})/giu, (match) => keepCase(match, 'đơn vị điện tích'))
    .replace(/(?<!\p{L})đồi\s+với(?!\p{L})/giu, (match) => keepCase(match, 'đối với'))
    .replace(/\bchiêu\s+điện\s+tích\b/giu, (match) => keepCase(match, 'chiều điện tích'))
    .replace(/\btăng\s+dân\b/giu, (match) => keepCase(match, 'tăng dần'))
    .replace(/\bkhí\s+hiêm\b/giu, (match) => keepCase(match, 'khí hiếm'))
    .replace(/(?<!\p{L})điên\s+vào(?!\p{L})/giu, (match) => keepCase(match, 'điền vào'))
    .replace(/\bcầu\s+hình\s+electron\b/giu, (match) => keepCase(match, 'cấu hình electron'))
    .replace(/\bcau\s+hinh\s+electron\b/giu, (match) => keepCase(match, 'cấu hình electron'))
    .replace(/\bkien\s+thuc\b/giu, (match) => keepCase(match, 'kiến thức'))
    .replace(/Người\s+tim\s+ra/g, 'Người tìm ra')
    .replace(/\bcủng\s+cb\b/giu, (match) => keepCase(match, 'củng cố'))
    .replace(/\bPa\s+học\b/giu, (match) => keepCase(match, 'các em học'))
    .replace(/kí hiệu\s+v,\s*3/giu, 'kí hiệu ∀, ∃')
    .replace(/các kí hiệu:\s*v,\s*3/giu, 'các kí hiệu: ∀, ∃')
    .replace(/điều kiện cân và đủ/giu, (match) => keepCase(match, 'điều kiện cần và đủ'))
    .replace(/xuất hiên/giu, (match) => keepCase(match, 'xuất hiện'))
    .replace(/hong hình was/giu, (match) => keepCase(match, 'trong hình vẽ:'))
    .replace(/Có bao nhiêu con vật xuất hiện trong hình vẽ:\s*Có 5 con vật xuất hiện\s*Có 6 con vật xuất hiện trong hình vẽ\.\s*trong hình vẽ\./giu, 'Có bao nhiêu con vật xuất hiện trong hình vẽ? A. Có 5 con vật xuất hiện trong hình vẽ. B. Có 6 con vật xuất hiện trong hình vẽ.')
    .replace(/Mệnh đề\s+°\s*Thiết lập/giu, 'Mệnh đề: Thiết lập')
    .replace(/ứng dung/giu, (match) => keepCase(match, 'ứng dụng'))
    .replace(/do thị/giu, (match) => keepCase(match, 'đồ thị'))
    .replace(/đồ thi/giu, (match) => keepCase(match, 'đồ thị'))
    .replace(/vân để/giu, (match) => keepCase(match, 'vấn đề'))
    .replace(/cực tiều/giu, (match) => keepCase(match, 'cực tiểu'))
    .replace(/cực tiêu/giu, (match) => keepCase(match, 'cực tiểu'))
    .replace(/cực tidy/giu, (match) => keepCase(match, 'cực trị'))
    .replace(/cực tri/giu, (match) => keepCase(match, 'cực trị'))
    .replace(/ham số/giu, (match) => keepCase(match, 'hàm số'))
    .replace(/thuậtngữ/giu, (match) => keepCase(match, 'thuật ngữ'))
    .replace(/kien thức/giu, (match) => keepCase(match, 'kiến thức'))
    .replace(/bang biến thiên/giu, (match) => keepCase(match, 'bảng biến thiên'))
    .replace(/dầu đạo hàm/giu, (match) => keepCase(match, 'dấu đạo hàm'))
    .replace(/đồ thi hàm số/giu, (match) => keepCase(match, 'đồ thị hàm số'))
    .replace(/hàm so/giu, (match) => keepCase(match, 'hàm số'))
    .replace(/chat điểm/giu, (match) => keepCase(match, 'chất điểm'))
    .replace(/chuyền động/giu, (match) => keepCase(match, 'chuyển động'))
    .replace(/thời gian nào thi/giu, (match) => keepCase(match, 'thời gian nào thì'))
    .replace(/s\(f\)/g, 's(t)')
    .replace(/được cho bởi công thức s\(\)\s*=\s*-?\d+f[^.\n]*/giu, 'được cho bởi [công thức bị lỗi OCR, cần đối chiếu bản gốc]')
    .replace(/hinh\s+(\d+(?:\.\d+)?)/giu, (match) => keepCase(match, 'hình ') + match.match(/\d+(?:\.\d+)?$/)[0])
    .replace(/\bLm\s+mm\.\s*\.\s*mm\b/giu, '')
    .replace(/\bVt\s*\|\s*Khoa\b/giu, '')
    .replace(/\bE\s*=\s*m\.c2\b/g, '$E = mc^2$')
    // JavaScript's \b is ASCII-only; these Unicode boundaries make the
    // Vietnamese corrections above work when the typo itself ends in a tone.
    .replace(/(?<![\p{L}\p{N}])toa\s+(?:do|độ)(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'tọa độ'))
    .replace(/(?<![\p{L}\p{N}])độ\s+dai(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'độ dài'))
    .replace(/(?<![\p{L}\p{N}])đơn\s+vi\s+điện\s+tích(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'đơn vị điện tích'))
    .replace(/(?<![\p{L}\p{N}])đồi\s+với(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'đối với'))
    .replace(/(?<![\p{L}\p{N}])điên\s+vào(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'điền vào'))
    .replace(/(?<![\p{L}\p{N}])điều kiện cân và đủ(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'điều kiện cần và đủ'))
    .replace(/(?<![\p{L}\p{N}])ứng dung(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'ứng dụng'))
    .replace(/(?<![\p{L}\p{N}])đồ thi(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'đồ thị'))
    .replace(/(?<![\p{L}\p{N}])hàm so(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'hàm số'))
    .replace(/(?<![\p{L}\p{N}])kien thức(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'kiến thức'))
    .replace(/(?<![\p{L}\p{N}])quốc té(?![\p{L}\p{N}])/giu, (match) => keepCase(match, 'quốc tế'))
    // Repairs that depend on normalizations earlier in the chain.
    .replace(/(BẤT PHƯƠNG TRÌNH BẬC NHẤT HAI ẨN)\s+3\s+861\./giu, '$1.')
    .replace(/-\s*Nếuax,\s*\+by,\s*<\s*cthìnửa/giu, '- Nếu $ax_1 + by_1 < c$ thì nửa')
    .replace(/\$ax_1 \+ by_1 ([<>]) c\$ thì thì/giu, '$ax_1 + by_1 $1 c$ thì')
    .replace(/Vậy, nếu bán được sb về loại 1[\s\S]*?rạp chiếu phim hoà vốn\./iu, 'Vậy, nếu điểm $(x;y)$ nằm trong miền tam giác $OAB$ và không nằm trên cạnh $AB$, rạp chiếu phim phải bù lỗ. Nếu điểm $(x;y)$ nằm trên đoạn $AB$, rạp hòa vốn.')
    .replace(/dẫn đến việc đi tìm miền nghiệm của bất phương Miền nghiệm của bất phương trình bậc nhất hai ẩn này 4 được xác định như sau:/giu, 'dẫn đến việc tìm miền nghiệm của bất phương trình bậc nhất hai ẩn này. Cách xác định miền nghiệm như sau:')
    .replace(/rạp chiều phim/giu, 'rạp chiếu phim')
    .replace(/điều hoà/giu, 'điều hòa')
    .replace(/bù lố/giu, 'bù lỗ')
    .replace(/\bthi rạp\b/giu, 'thì rạp')
    .replace(/\bhoà vốn\b/giu, 'hòa vốn')
    .replace(/tathường/giu, 'ta thường')
    .replace(/Khiđótacó/giu, 'Khi đó ta có')
    .replace(/lày(?=\s)/giu, 'là y')
    .replace(/M,\s*/gu, '$M_1$ ')
    .replace(/toạ độ/giu, 'tọa độ')
    .replace(/đa giác AA,\.\.\.A/gu, 'đa giác $A_1A_2\\ldots A_n$')
    .replace(/lày/giu, 'là y')
    .replace(/x>0,y>0/gu, '$x>0, y>0$')
    .replace(/x>0 y>0 x\+y<100 2x\+y<120/gu, '$x>0, y>0, x+y<100, 2x+y<120$')
    .replace(/1\.BẤT PHƯƠNG/gu, '1. BẤT PHƯƠNG')
    .replace(/\s+\./g, '.')
    .replace(/5-0-7\.-1=-7<0/gu, '$5\\cdot0 - 7\\cdot1 = -7 < 0$')
    .replace(/°\s*Cặp số\s*\(x,\s*y,\)\s+là nghiệm của một hệ bất phương trình bậc nhất hai ẩn khi\s*\(x;\s*y,\)\s+đồng thời là nghiệm của tất cả các bất phương trình trong hệ đó\./giu, 'Một cặp số $(x;y)$ là nghiệm của hệ bất phương trình bậc nhất hai ẩn khi đồng thời thỏa mãn tất cả các bất phương trình trong hệ.')
    .replace(/\btinh huống\b/giu, 'tình huống')
    .replace(/\blằn lượt\b/giu, 'lần lượt')
    .replace(/x>0 A x\+y<150\. O 150N, x/gu, '')
    .replace(/\n28\s*>xY\s*$/iu, '')
    .replace(/O jp 7 \| ~ RENE Hình 2\.7/gu, 'Hình 2.7');

  if (chunkId === 'toan10_tap1-p028-c01') {
    return cleaned.replace(/\n2\. BIỂU DIỄN MIỀN NGHIỆM CỦA HỆ BẤT PHƯƠNG TRÌNH[\s\S]*$/iu, '').trim();
  }
  return cleaned;
}

function parseJsonLines(value) {
  return value.split(/\r?\n/).filter(Boolean).flatMap((line) => {
    try {
      const record = JSON.parse(line);
      return record && typeof record === 'object' ? [record] : [];
    } catch {
      return [];
    }
  });
}

export async function loadRagIndex() {
  try {
    const [lessonResponse, chunkResponse] = await Promise.all([
      fetch(publicDataUrl('lesson-packages.json')),
      fetch(publicDataUrl('ocr-chunks.jsonl')),
    ]);
    if (!lessonResponse.ok || !chunkResponse.ok) return EMPTY_INDEX;

    const [packageData, rawChunks] = await Promise.all([
      lessonResponse.json(),
      chunkResponse.text(),
    ]);
    if (!Array.isArray(packageData?.lessons)) return EMPTY_INDEX;
    return {
      status: 'ready',
      lessons: packageData.lessons.filter((lesson) => lesson && typeof lesson === 'object'),
      chunks: parseJsonLines(rawChunks).map((chunk) => ({
        ...chunk,
        text: sanitizeOcrText(chunk.text || '', chunk.chunkId),
      })),
    };
  } catch {
    return EMPTY_INDEX;
  }
}

function normalize(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi')
    .replace(/đ/g, 'd')
    .replace(/^(?:bai|lesson)\s*\d+\s*[:.\-·]?\s*/i, '')
    .replace(/^(?:chuong|chapter)\s*(?:[ivxlcdm]+|\d+)\s*[:.\-·]?\s*/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function meaningfulTokens(value = '') {
  return normalize(value).split(/\s+/).filter((token) => token && !/^\d+$/.test(token));
}

function tokenCoverage(left, right) {
  const a = new Set(meaningfulTokens(left));
  const b = new Set(meaningfulTokens(right));
  if (!a.size || !b.size) return 0;
  const overlap = [...a].filter((token) => b.has(token)).length;
  return overlap / Math.min(a.size, b.size);
}

function tokenJaccard(left, right) {
  const a = new Set(meaningfulTokens(left));
  const b = new Set(meaningfulTokens(right));
  if (!a.size || !b.size) return 0;
  const overlap = [...a].filter((token) => b.has(token)).length;
  return overlap / new Set([...a, ...b]).size;
}

function sameGrade(left, right) {
  return Number(left) === Number(right);
}

export function isCleanRagChunk(chunk) {
  if (!chunk || chunk.ocrStatus !== 'verified') return false;
  if (typeof chunk.text !== 'string') return false;
  if (KNOWN_DAMAGED_CHUNK_IDS.has(chunk.chunkId)) return false;
  if (typeof chunk.ocrConfidence === 'number' && chunk.ocrConfidence < MIN_PUBLISHED_OCR_CONFIDENCE) return false;
  const text = chunk.text.trim();
  if (text.length < 30) return false;
  const alnum = (text.match(/[a-zA-ZÀ-ỹ0-9]/g) || []).length;
  if (alnum / text.length < 0.45) return false;
  if (/[|~_]{2,}|\.{5,}/.test(text)) return false;
  // A stray OCR bar followed by a variable and ordinary prose is a broken
  // formula/layout fragment (for example, "| x những ràng buộc").
  if (/[|!]\s*x\s+(?=(?:những|các|ràng buộc|trong|bài)\b)/iu.test(text)) return false;
  if (hasRepeatedMixedCaseNoise(text)) return false;

  // OCR confidence alone misses some long, visibly garbled passages. This
  // conservative signal catches text dominated by short fragments without
  // Vietnamese diacritics; curated lesson summaries are used as fallback.
  if (text.length >= 240) {
    const words = text.match(/\p{L}+/gu) || [];
    const shortWordRatio = words.filter((word) => word.length <= 2).length / Math.max(1, words.length);
    const vietnameseWordRatio = words.filter((word) => /[ăâđêôơưĂÂĐÊÔƠƯ]/u.test(word)).length / Math.max(1, words.length);
    if (shortWordRatio >= 0.5 && vietnameseWordRatio < 0.27 && alnum / text.length < 0.62) return false;
  }
  return true;
}

function isChemicalFormulaToken(token) {
  const normalized = token.replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (digit) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(digit)));
  if (!/^[A-Z]/.test(normalized)) return false;
  let index = 0;
  while (index < normalized.length) {
    const match = normalized.slice(index).match(/^([A-Z][a-z]?)(?:\d*)/);
    if (!match || !CHEMICAL_ELEMENT_SYMBOLS.has(match[1])) return false;
    index += match[0].length;
  }
  return index === normalized.length;
}

function hasRepeatedMixedCaseNoise(text) {
  const suspiciousTokens = (text.match(/\p{L}+/gu) || []).filter((token) => {
    if (!/[\p{Ll}][\p{Lu}]/u.test(token)) return false;
    if (SAFE_MIXED_CASE_TOKENS.has(token) || isChemicalFormulaToken(token)) return false;
    if (/^(?:sin|cos|tan|cot|log|ln)[A-Z]$/.test(token)) return false;
    if (/^([a-z])\1$/i.test(token)) return false; // vector/variable pairs such as aA or xX
    return true;
  });
  // One unusual token may be a valid symbol or name. Multiple distinct
  // mixed-case fragments in a passage are a strong sign of OCR corruption.
  return new Set(suspiciousTokens).size >= 2 || suspiciousTokens.length >= 3;
}

export function resolveRagLesson(lessons, { subject, grade, chapter, lesson, appLessonKey }) {
  const candidates = (lessons || []).filter((item) => (
    item?.status === 'ready'
    && item.subject === subject
    && sameGrade(item.grade, grade)
  ));
  const direct = candidates.find((item) => (
    item.appLessonKey === appLessonKey
    || (item.appChapterId === chapter?.id && Number(item.appLessonIndex) === Number(lesson?.index))
  ));
  if (direct) return direct;

  const currentTitle = lesson?.title || '';
  const currentChapter = chapter?.title || '';
  const lessonNumber = currentTitle.match(/^\s*bài\s*(\d+)/i)?.[1];
  if (lessonNumber) {
    const numberedCandidates = candidates.filter((item) => {
      const packageNumber = String(item.id || item.lessonId || '').match(/(?:bai|lesson)[-_]?0*(\d+)/i)?.[1];
      return packageNumber && Number(packageNumber) === Number(lessonNumber);
    });
    if (numberedCandidates.length === 1) {
      const numbered = numberedCandidates[0];
      if (tokenCoverage(currentTitle, numbered.lessonTitle) >= 0.5
        && tokenJaccard(currentChapter, numbered.chapterTitle) >= 0.25) return numbered;
    }
  }

  const exact = candidates.filter((item) => normalize(item.lessonTitle) === normalize(currentTitle));
  if (exact.length === 1) return exact[0];

  const ranked = candidates.map((item) => ({
    item,
    lessonScore: tokenCoverage(currentTitle, item.lessonTitle),
    chapterScore: tokenJaccard(currentChapter, item.chapterTitle),
  })).filter(({ lessonScore, chapterScore }) => lessonScore >= 0.75 && chapterScore >= 0.5)
    .sort((a, b) => (b.lessonScore + b.chapterScore) - (a.lessonScore + a.chapterScore));
  if (!ranked.length) return null;
  const first = ranked[0];
  const second = ranked[1];
  if (second && Math.abs((first.lessonScore + first.chapterScore) - (second.lessonScore + second.chapterScore)) < 0.12) return null;
  return first.item;
}

export function verifiedSourcesForLesson(lesson, chunks) {
  if (!lesson || lesson.status !== 'ready') return [];
  const wanted = new Set(lesson.sourceChunkIds || []);
  const candidates = (chunks || []).filter((chunk) => wanted.has(chunk.chunkId));
  const sources = candidates.filter((chunk) => (
    wanted.has(chunk.chunkId)
    && isCleanRagChunk(chunk)
    && chunk.subject === lesson.subject
    && sameGrade(chunk.grade, lesson.grade)
    && (!lesson.bookId || !chunk.bookId || chunk.bookId === lesson.bookId)
    && (!lesson.chapterId || !chunk.chapterId || chunk.chapterId === lesson.chapterId)
    && (!lesson.id || !chunk.lessonId || chunk.lessonId === lesson.id)
  ));
  const summaryParts = [String(lesson.coreIdea || '').trim()];
  const steps = (lesson.steps || [])
    .filter((step) => String(step?.text || '').trim())
    .map((step, index) => `Bước ${index + 1}${step.title ? ` · ${step.title}` : ''}: ${String(step.text).trim()}`);
  if (steps.length) summaryParts.push(`Các bước học:\n${steps.join('\n')}`);
  if (String(lesson.realWorldExample || '').trim()) summaryParts.push(`Ví dụ liên hệ:\n${String(lesson.realWorldExample).trim()}`);
  if (lesson.misconceptions?.length) summaryParts.push(`Điểm cần tránh nhầm:\n${lesson.misconceptions.slice(0, 3).join('\n')}`);
  const summary = summaryParts.filter(Boolean).join('\n\n');
  if (!summary) return sources;

  const curatedSummary = {
    chunkId: `${lesson.id || 'lesson'}::curated-summary`,
    sourceType: 'curated-summary',
    ocrStatus: 'curated',
    subject: lesson.subject,
    grade: lesson.grade,
    bookId: lesson.bookId,
    chapterId: lesson.chapterId,
    chapterTitle: lesson.chapterTitle,
    lessonId: lesson.id,
    lessonTitle: lesson.lessonTitle,
    sectionTitle: 'Tóm lược kiến thức đã chuẩn hóa',
    text: summary,
    omittedSourceCount: Math.max(0, candidates.length - sources.length),
    missingSourceCount: Math.max(0, wanted.size - candidates.length),
  };

  // Keep EduMind's reviewed narrative available even when every linked OCR
  // chunk passes the automated checks. OCR confidence is not a proofread.
  return [curatedSummary, ...sources];
}

const STOP_WORDS = new Set('va la cua cho trong voi mot nhung cac em minh ban bai hoc nao nay gi nhu the nao tai sao hay duoc de tu khi den co khong giai thich lai tom tat noi dung tong quan'.split(' '));

function contentTokens(value = '') {
  return meaningfulTokens(value).filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function queryTokens(value = '') {
  return [...new Set(contentTokens(value))];
}

function scoreSource(source, tokens, tokenWeights) {
  const body = contentTokens(`${source.sectionTitle || ''} ${source.text || ''}`);
  if (!body.length || !tokens.length) return { score: 0, matchRatio: 0 };
  const frequencies = new Map();
  body.forEach((token) => frequencies.set(token, (frequencies.get(token) || 0) + 1));
  let score = 0;
  let matchedWeight = 0;
  let matchedTokenCount = 0;
  tokens.forEach((token, index) => {
    const frequency = frequencies.get(token) || 0;
    if (frequency) {
      const weight = tokenWeights[index];
      matchedWeight += weight;
      matchedTokenCount += 1;
      score += weight * Math.min(2, 1 + Math.log2(frequency));
    }
  });
  const bodyBigrams = new Set(body.slice(1).map((token, index) => `${body[index]} ${token}`));
  const queryBigrams = tokens.slice(1).map((token, index) => `${tokens[index]} ${token}`);
  const matchedPhraseCount = queryBigrams.filter((phrase) => bodyBigrams.has(phrase)).length;
  const totalWeight = tokenWeights.reduce((sum, weight) => sum + weight, 0);
  return {
    score: score / Math.sqrt(body.length),
    matchRatio: totalWeight ? matchedWeight / totalWeight : 0,
    matchedTokenCount,
    matchedPhraseCount,
  };
}

export function retrieveVerifiedSources(lesson, chunks, query, limit = 4) {
  const sources = verifiedSourcesForLesson(lesson, chunks);
  if (!sources.length) return [];
  const tokens = queryTokens(query);
  const tokenWeights = tokens.map((token) => {
    const documentFrequency = sources.reduce((count, source) => (
      count + (new Set(contentTokens(`${source.sectionTitle || ''} ${source.text || ''}`)).has(token) ? 1 : 0)
    ), 0);
    const documentCount = sources.length;
    const inverseFrequency = Math.log(1 + ((documentCount - documentFrequency + 0.5) / (documentFrequency + 0.5)));
    return 1 + inverseFrequency;
  });
  const ranked = sources.map((source, index) => ({ source, index, ...scoreSource(source, tokens, tokenWeights) }))
    .sort((a, b) => b.score - a.score || a.index - b.index);
  if (!tokens.length) return ranked.slice(0, limit).map(({ source }) => source);
  const requiredPhrases = tokens.length >= 5 ? 2 : tokens.length >= 3 ? 1 : 0;
  const matched = ranked.filter((item) => (
    item.score > 0
    && item.matchRatio >= 0.75
    && item.matchedTokenCount >= Math.min(2, tokens.length)
    && item.matchedPhraseCount >= requiredPhrases
  )).slice(0, limit);
  return matched.map(({ source }) => source);
}

function parseRagTarget(query, defaults = {}) {
  const raw = String(query || '');
  const folded = raw.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  const lessonNumber = folded.match(/\b(?:bai|lesson)\s*0*(\d+)\b/)?.[1];
  const chapterLabel = folded.match(/\b(?:chuong|chapter)\s*(iv|iii|ii|i|viii|vii|vi|ix|x|\d+)\b/)?.[1];
  const gradeLabel = folded.match(/\blop\s*(10|11|12)\b/)?.[1]
    || folded.match(/\b(?:toan|vat li|vat ly|li|ly|hoa|hoa hoc|van|ngu van)\s*(10|11|12)\b/)?.[1];
  let subject = '';
  if (/\btoan(?: hoc)?\b/.test(folded)) subject = 'toan';
  else if (/\b(?:vat li|vat ly|vat li hoc|vat ly hoc|mon li|mon ly)\b|\bly\s*(?:lop\s*)?(?:10|11|12)\b/.test(folded)) subject = 'ly';
  else if (/\bhoa(?: hoc)?\b|\bmon hoa\b/.test(folded)) subject = 'hoa';
  else if (/\b(?:ngu van|van hoc|mon van|van)\b/.test(folded)) subject = 'van';

  return {
    lessonNumber: lessonNumber ? Number(lessonNumber) : null,
    chapterNumber: chapterLabel ? (Number(chapterLabel) || romanToNumber(chapterLabel)) : null,
    grade: gradeLabel || (lessonNumber || chapterLabel ? String(defaults.grade || '') : ''),
    subject: subject || (lessonNumber || chapterLabel ? String(defaults.subject || '') : ''),
  };
}

function romanToNumber(value = '') {
  const values = { i: 1, v: 5, x: 10, l: 50, c: 100, d: 500, m: 1000 };
  const roman = String(value).toLowerCase();
  if (!/^[ivxlcdm]+$/.test(roman)) return 0;
  let total = 0;
  for (let index = 0; index < roman.length; index += 1) {
    const current = values[roman[index]];
    const next = values[roman[index + 1]] || 0;
    total += current < next ? -current : current;
  }
  return total;
}

function chapterNumber(title = '') {
  const label = String(title).match(/\b(?:chương|chapter)\s*(iv|iii|ii|i|viii|vii|vi|ix|x|\d+)\b/i)?.[1];
  return label ? Number(label) || romanToNumber(label) : 0;
}

export function findRagLessonsForQuery(lessons, query, defaults = {}) {
  const target = parseRagTarget(query, defaults);
  if (!target.lessonNumber && !target.chapterNumber) return [];
  return (lessons || []).filter((lesson) => (
    lesson?.status === 'ready'
    && (!target.subject || lesson.subject === target.subject)
    && (!target.grade || sameGrade(lesson.grade, target.grade))
    && (!target.lessonNumber || Number(lesson.lessonNumber) === target.lessonNumber)
    && (!target.chapterNumber || chapterNumber(lesson.chapterTitle) === target.chapterNumber)
  ));
}

export function retrieveGlobalVerifiedSources(lessons, chunks, query, limit = 4) {
  const sourceLessonById = new Map();
  const sources = [];
  for (const lesson of lessons || []) {
    if (lesson?.status !== 'ready') continue;
    for (const source of verifiedSourcesForLesson(lesson, chunks)) {
      if (!sourceLessonById.has(source.chunkId)) {
        sourceLessonById.set(source.chunkId, lesson);
        sources.push(source);
      }
    }
  }
  const tokens = queryTokens(query);
  if (!sources.length || !tokens.length) return [];
  const tokenWeights = tokens.map((token) => {
    const documentFrequency = sources.reduce((count, source) => (
      count + (new Set(contentTokens(`${source.sectionTitle || ''} ${source.text || ''}`)).has(token) ? 1 : 0)
    ), 0);
    return 1 + Math.log(1 + ((sources.length - documentFrequency + 0.5) / (documentFrequency + 0.5)));
  });
  const ranked = sources.map((source, index) => ({
    source,
    lesson: sourceLessonById.get(source.chunkId),
    index,
    ...scoreSource(source, tokens, tokenWeights),
  })).sort((a, b) => b.score - a.score || a.index - b.index);
  const requiredPhrases = tokens.length >= 5 ? 2 : tokens.length >= 3 ? 1 : 0;
  return ranked.filter((item) => (
    item.score > 0
    && item.matchRatio >= 0.75
    && item.matchedTokenCount >= Math.min(2, tokens.length)
    && item.matchedPhraseCount >= requiredPhrases
  )).slice(0, limit);
}

export function formatRagSources(sources) {
  return sources.map((source, index) => {
    const location = [source.chapterTitle, source.lessonTitle, source.sectionTitle].filter(Boolean).join(' · ');
    return `[${index + 1}] ${citationForSource(source)}${location ? ` · ${location}` : ''}\n${source.text.trim()}`;
  }).join('\n\n');
}

export function citationForSource(source) {
  if (source?.sourceType === 'curated-summary') return 'Tóm lược kiến thức đã chuẩn hóa · EduMind (không phải trích đoạn SGK)';
  const book = source.bookTitle || books.find((item) => item.id === source.bookId)?.title || source.bookId || 'SGK Kết nối tri thức';
  const page = Number.isInteger(Number(source.printedPage)) && Number(source.printedPage) > 0
    ? `tr. ${source.printedPage}`
    : Number.isInteger(Number(source.pdfPage)) && Number(source.pdfPage) > 0
      ? `PDF tr. ${source.pdfPage}`
      : 'chưa xác minh trang';
  return `${book} · ${page}`;
}
