#!/usr/bin/env python3
"""Build fixed, book-grounded lesson guide drafts and curated page mappings."""

from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CHUNKS_PATH = ROOT / "data" / "ocr-chunks.jsonl"
CURRICULUM_PATH = ROOT / "corpus" / "curriculum-index.json"
PACKAGES_PATH = ROOT / "public" / "data" / "lesson-packages.json"
PUBLIC_CHUNKS_PATH = ROOT / "public" / "data" / "ocr-chunks.jsonl"

# Last printed content page shown in each book's table of contents. The final
# scanned PDF page is the back cover for all twelve supplied files.
EXPECTED_PRINTED_END = {
    "hoa10": 119, "hoa11": 185, "hoa12": 145,
    "ly10": 136, "ly11": 114, "ly12": 123,
    "toan10_tap1": 103, "toan10_tap2": 99,
    "toan11_tap1": 131, "toan11_tap2": 111,
    "toan12_tap1": 100, "toan12_tap2": 95,
}

# Printed-page offsets are based on the visible page numbers at the front-matter
# and TOC pages. Citations shown in EduMind continue to use the physical PDF page.
BOOKS = {
    "hoa10": {
        "subject": "hoa", "grade": 10, "volume": None, "offset": 1, "bookTitle": "Hóa học 10",
        "chapters": [
            (1, "Chương 1 · Cấu tạo nguyên tử", [(1, "Thành phần của nguyên tử", 13), (2, "Nguyên tố hóa học", 17), (3, "Cấu trúc lớp vỏ electron nguyên tử", 21), (4, "Ôn tập chương 1", 26)]),
            (2, "Chương 2 · Bảng tuần hoàn các nguyên tố hóa học và định luật tuần hoàn", [(5, "Cấu tạo của bảng tuần hoàn các nguyên tố hóa học", 30), (6, "Xu hướng biến đổi một số tính chất của nguyên tử các nguyên tố trong một chu kì và trong một nhóm", 34), (7, "Xu hướng biến đổi thành phần và một số tính chất của hợp chất trong một chu kì", 40), (8, "Định luật tuần hoàn. Ý nghĩa của bảng tuần hoàn các nguyên tố hóa học", 43), (9, "Ôn tập chương 2", 45)]),
            (3, "Chương 3 · Liên kết hóa học", [(10, "Quy tắc octet", 49), (11, "Liên kết ion", 51), (12, "Liên kết cộng hóa trị", 55), (13, "Liên kết hydrogen và tương tác van der Waals", 64), (14, "Ôn tập chương 3", 68)]),
            (4, "Chương 4 · Phản ứng oxi hóa – khử", [(15, "Phản ứng oxi hóa – khử", 71), (16, "Ôn tập chương 4", 78)]),
            (5, "Chương 5 · Năng lượng hóa học", [(17, "Biến thiên enthalpy trong các phản ứng hóa học", 81), (18, "Ôn tập chương 5", 89)]),
            (6, "Chương 6 · Tốc độ phản ứng", [(19, "Tốc độ phản ứng", 92), (20, "Ôn tập chương 6", 101)]),
            (7, "Chương 7 · Nguyên tố nhóm halogen", [(21, "Nhóm halogen", 104), (22, "Hydrogen halide – Muối halide", 112), (23, "Ôn tập chương 7", 117)]),
        ],
    },
    "hoa11": {
        "subject": "hoa", "grade": 11, "volume": None, "offset": 2, "bookTitle": "Hóa học 11",
        "chapters": [
            (1, "Chương 1 · Cân bằng hóa học", [(1, "Khái niệm về cân bằng hóa học", 6), (2, "Cân bằng trong dung dịch nước", 16), (3, "Ôn tập chương 1", 27)]),
            (2, "Chương 2 · Nitrogen – Sulfur", [(4, "Nitrogen", 29), (5, "Ammonia – Muối ammonium", 33), (6, "Một số hợp chất của nitrogen với oxygen", 38), (7, "Sulfur và sulfur dioxide", 42), (8, "Sulfuric acid và muối sulfate", 48), (9, "Ôn tập chương 2", 55)]),
            (3, "Chương 3 · Đại cương về hóa học hữu cơ", [(10, "Hợp chất hữu cơ và hóa học hữu cơ", 57), (11, "Phương pháp tách biệt và tinh chế hợp chất hữu cơ", 63), (12, "Công thức phân tử hợp chất hữu cơ", 70), (13, "Cấu tạo hóa học hợp chất hữu cơ", 74), (14, "Ôn tập chương 3", 80)]),
            (4, "Chương 4 · Hydrocarbon", [(15, "Alkane", 82), (16, "Hydrocarbon không no", 92), (17, "Arene (hydrocarbon thơm)", 102), (18, "Ôn tập chương 4", 110)]),
            (5, "Chương 5 · Dẫn xuất halogen – Alcohol – Phenol", [(19, "Dẫn xuất halogen", 112), (20, "Alcohol", 119), (21, "Phenol", 129), (22, "Ôn tập chương 5", 134)]),
            (6, "Chương 6 · Hợp chất carbonyl – Carboxylic acid", [(23, "Hợp chất carbonyl", 136), (24, "Carboxylic acid", 145), (25, "Ôn tập chương 6", 153)]),
        ],
    },
    "hoa12": {
        "subject": "hoa", "grade": 12, "volume": None, "offset": 2, "bookTitle": "Hóa học 12",
        "chapters": [
            (1, "Chương 1 · Ester – Lipid", [(1, "Ester – Lipid", 6), (2, "Xà phòng và chất giặt rửa", 14), (3, "Ôn tập chương 1", 18)]),
            (2, "Chương 2 · Carbohydrate", [(4, "Giới thiệu về carbohydrate. Glucose và fructose", 20), (5, "Saccharose và maltose", 25), (6, "Tinh bột và cellulose", 28), (7, "Ôn tập chương 2", 33)]),
            (3, "Chương 3 · Hợp chất chứa nitrogen", [(8, "Amine", 35), (9, "Amino acid và peptide", 41), (10, "Protein và enzyme", 46), (11, "Ôn tập chương 3", 49)]),
            (4, "Chương 4 · Polymer", [(12, "Đại cương về polymer", 51), (13, "Vật liệu polymer", 56), (14, "Ôn tập chương 4", 65)]),
            (5, "Chương 5 · Pin điện và điện phân", [(15, "Thế điện cực và nguồn điện hóa học", 67), (16, "Điện phân", 78), (17, "Ôn tập chương 5", 85)]),
            (6, "Chương 6 · Đại cương về kim loại", [(18, "Cấu tạo và liên kết trong tinh thể kim loại", 87), (19, "Tính chất vật lí và tính chất hóa học của kim loại", 89), (20, "Kim loại trong tự nhiên và phương pháp tách kim loại", 94), (21, "Hợp kim", 99), (22, "Sự ăn mòn kim loại", 102), (23, "Ôn tập chương 6", 106)]),
            (7, "Chương 7 · Nguyên tố nhóm IA và nhóm IIA", [(24, "Nguyên tố nhóm IA", 108), (25, "Nguyên tố nhóm IIA", 116), (26, "Ôn tập chương 7", 126)]),
            (8, "Chương 8 · Dãy kim loại chuyển tiếp thứ nhất và phức chất", [(27, "Đại cương về kim loại chuyển tiếp dãy thứ nhất", 128), (28, "Sơ lược về phức chất", 134), (29, "Một số tính chất và ứng dụng của phức chất", 138), (30, "Ôn tập chương 8", 142)]),
        ],
    },
    "ly10": {
        "subject": "ly", "grade": 10, "volume": None, "offset": 1, "bookTitle": "Vật lí 10",
        "chapters": [
            (1, "Chương I · Mở đầu", [(1, "Làm quen với Vật lí", 7), (2, "Các quy tắc an toàn trong phòng thực hành Vật lí", 12), (3, "Thực hành tính sai số trong phép đo. Ghi kết quả đo", 17)]),
            (2, "Chương II · Động học", [(4, "Độ dịch chuyển và quãng đường đi được", 21), (5, "Tốc độ và vận tốc", 26), (6, "Thực hành: Đo tốc độ của vật chuyển động", 30), (7, "Đồ thị độ dịch chuyển – thời gian", 34), (8, "Chuyển động biến đổi. Gia tốc", 37), (9, "Chuyển động thẳng biến đổi đều", 40), (10, "Sự rơi tự do", 44), (11, "Thực hành: Đo gia tốc rơi tự do", 47), (12, "Chuyển động ném", 49)]),
            (3, "Chương III · Động lực học", [(13, "Tổng hợp và phân tích lực. Cân bằng lực", 56), (14, "Định luật 1 Newton", 60), (15, "Định luật 2 Newton", 63), (16, "Định luật 3 Newton", 67), (17, "Trọng lực và lực căng", 69), (18, "Lực ma sát", 72), (19, "Lực cản và lực nâng", 77), (20, "Một số ví dụ về cách giải các bài toán thuộc phần động lực học", 80), (21, "Moment lực. Cân bằng của vật rắn", 83), (22, "Thực hành: Tổng hợp lực", 86)]),
            (4, "Chương IV · Năng lượng, công, công suất", [(23, "Năng lượng. Công cơ học", 91), (24, "Công suất", 96), (25, "Động năng, thế năng", 99), (26, "Cơ năng và định luật bảo toàn cơ năng", 102), (27, "Hiệu suất", 106)]),
            (5, "Chương V · Động lượng", [(28, "Động lượng", 110), (29, "Định luật bảo toàn động lượng", 113), (30, "Thực hành: Xác định động lượng của vật trước và sau va chạm", 116)]),
            (6, "Chương VI · Chuyển động tròn", [(31, "Động học của chuyển động tròn đều", 120), (32, "Lực hướng tâm và gia tốc hướng tâm", 123)]),
            (7, "Chương VII · Biến dạng của vật rắn. Áp suất chất lỏng", [(33, "Biến dạng của vật rắn", 128), (34, "Khối lượng riêng. Áp suất chất lỏng", 131)]),
        ],
    },
    "ly11": {
        "subject": "ly", "grade": 11, "volume": None, "offset": 2, "bookTitle": "Vật lí 11",
        "chapters": [
            (1, "Chương 1 · Dao động", [(1, "Dao động điều hòa", 6), (2, "Mô tả dao động điều hòa", 10), (3, "Vận tốc, gia tốc trong dao động điều hòa", 14), (4, "Bài tập về dao động điều hòa", 17), (5, "Động năng. Thế năng. Sự chuyển hóa giữa động năng và thế năng trong dao động điều hòa", 20), (6, "Dao động tắt dần. Dao động cưỡng bức. Hiện tượng cộng hưởng", 24), (7, "Bài tập về sự chuyển năng lượng trong dao động điều hòa", 28)]),
            (2, "Chương 2 · Sóng", [(8, "Mô tả sóng", 32), (9, "Sóng ngang, sóng dọc, sự truyền năng lượng của sóng cơ", 37), (10, "Thực hành: Đo tần số của sóng âm", 41), (11, "Sóng điện từ", 45), (12, "Giao thoa sóng", 48), (13, "Sóng dừng", 52), (14, "Bài tập về sóng", 55), (15, "Thực hành: Đo tốc độ truyền âm", 58)]),
            (3, "Chương 3 · Điện trường", [(16, "Lực tương tác giữa hai điện tích", 61), (17, "Khái niệm điện trường", 65), (18, "Điện trường đều", 71), (19, "Thế năng điện", 76), (20, "Điện thế", 79), (21, "Tụ điện", 83)]),
            (4, "Chương 4 · Dòng điện. Mạch điện", [(22, "Cường độ dòng điện", 91), (23, "Điện trở. Định luật Ohm", 95), (24, "Nguồn điện", 102), (25, "Năng lượng điện và công suất điện", 106), (26, "Thực hành: Đo suất điện động và điện trở trong của pin điện hóa", 111)]),
        ],
    },
    "ly12": {
        "subject": "ly", "grade": 12, "volume": None, "offset": 2, "bookTitle": "Vật lí 12",
        "chapters": [
            (1, "Chương I · Vật lí nhiệt", [(1, "Cấu trúc của chất. Sự chuyển thể", 6), (2, "Nội năng. Định luật I của nhiệt động lực học", 10), (3, "Nhiệt độ. Thang nhiệt độ – Nhiệt kế", 15), (4, "Nhiệt dung riêng", 20), (5, "Nhiệt nóng chảy riêng", 24), (6, "Nhiệt hóa hơi riêng", 27), (7, "Bài tập về vật lí nhiệt", 30)]),
            (2, "Chương II · Khí lí tưởng", [(8, "Mô hình động học phân tử chất khí", 34), (9, "Định luật Boyle", 37), (10, "Định luật Charles", 41), (11, "Phương trình trạng thái của khí lí tưởng", 45), (12, "Áp suất khí theo mô hình động học phân tử. Quan hệ giữa động năng phân tử và nhiệt độ", 48), (13, "Bài tập về khí lí tưởng", 52)]),
            (3, "Chương III · Từ trường", [(14, "Từ trường", 56), (15, "Lực từ tác dụng lên dây dẫn mang dòng điện. Cảm ứng từ", 61), (16, "Từ thông. Hiện tượng cảm ứng điện từ", 66), (17, "Máy phát điện xoay chiều", 72), (18, "Ứng dụng hiện tượng cảm ứng điện từ", 78), (19, "Điện từ trường. Mô hình sóng điện từ", 82), (20, "Bài tập về từ trường", 86)]),
            (4, "Chương IV · Vật lí hạt nhân", [(21, "Cấu trúc hạt nhân", 91), (22, "Phản ứng hạt nhân và năng lượng liên kết", 96), (23, "Hiện tượng phóng xạ", 104), (24, "Công nghiệp hạt nhân", 114), (25, "Bài tập về vật lí hạt nhân", 119)]),
        ],
    },
    "toan10_tap1": {
        "subject": "toan", "grade": 10, "volume": 1, "offset": 1, "bookTitle": "Toán 10 · Tập 1",
        "chapters": [
            (1, "Chương I · Mệnh đề và tập hợp", [(1, "Mệnh đề", 5), (2, "Tập hợp và các phép toán trên tập hợp", 12)]),
            (2, "Chương II · Bất phương trình và hệ bất phương trình bậc nhất hai ẩn", [(3, "Bất phương trình bậc nhất hai ẩn", 22), (4, "Hệ bất phương trình bậc nhất hai ẩn", 26)]),
            (3, "Chương III · Hệ thức lượng trong tam giác", [(5, "Giá trị lượng giác của một góc từ 0° đến 180°", 33), (6, "Hệ thức lượng trong tam giác", 38)]),
            (4, "Chương IV · Vectơ", [(7, "Các khái niệm mở đầu", 46), (8, "Tổng và hiệu của hai vectơ", 51), (9, "Tích của một vectơ với một số", 55), (10, "Vectơ trong mặt phẳng tọa độ", 60), (11, "Tích vô hướng của hai vectơ", 66)]),
            (5, "Chương V · Các số đặc trưng của mẫu số liệu không ghép nhóm", [(12, "Số gần đúng và sai số", 73), (13, "Các số đặc trưng đo xu thế trung tâm", 78), (14, "Các số đặc trưng đo độ phân tán", 84)]),
        ],
    },
    "toan10_tap2": {
        "subject": "toan", "grade": 10, "volume": 2, "offset": 1, "bookTitle": "Toán 10 · Tập 2",
        "chapters": [
            (6, "Chương VI · Hàm số, đồ thị và ứng dụng", [(15, "Hàm số", 4), (16, "Hàm số bậc hai", 11), (17, "Dấu của tam thức bậc hai", 19), (18, "Phương trình quy về phương trình bậc hai", 25)]),
            (7, "Chương VII · Phương pháp tọa độ trong mặt phẳng", [(19, "Phương trình đường thẳng", 30), (20, "Vị trí tương đối giữa hai đường thẳng. Góc và khoảng cách", 36), (21, "Đường tròn trong mặt phẳng tọa độ", 43), (22, "Ba đường conic", 48)]),
            (8, "Chương VIII · Đại số tổ hợp", [(23, "Quy tắc đếm", 60), (24, "Hoán vị, chỉnh hợp và tổ hợp", 66), (25, "Nhị thức Newton", 72)]),
            (9, "Chương IX · Tính xác suất theo định nghĩa cổ điển", [(26, "Biến cố và định nghĩa cổ điển của xác suất", 77), (27, "Thực hành tính xác suất theo định nghĩa cổ điển", 83)]),
        ],
    },
    "toan11_tap1": {
        "subject": "toan", "grade": 11, "volume": 1, "offset": 2, "bookTitle": "Toán 11 · Tập 1",
        "chapters": [
            (1, "Chương I · Hàm số lượng giác và phương trình lượng giác", [(1, "Giá trị lượng giác của góc lượng giác", 5), (2, "Công thức lượng giác", 17), (3, "Hàm số lượng giác", 22), (4, "Phương trình lượng giác cơ bản", 31)]),
            (2, "Chương II · Dãy số, cấp số cộng và cấp số nhân", [(5, "Dãy số", 42), (6, "Cấp số cộng", 48), (7, "Cấp số nhân", 52)]),
            (3, "Chương III · Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm", [(8, "Mẫu số liệu ghép nhóm", 58), (9, "Các số đặc trưng đo xu thế trung tâm", 62)]),
            (4, "Chương IV · Quan hệ song song trong không gian", [(10, "Đường thẳng và mặt phẳng trong không gian", 70), (11, "Hai đường thẳng song song", 78), (12, "Đường thẳng và mặt phẳng song song", 84), (13, "Hai mặt phẳng song song", 88), (14, "Phép chiếu song song", 95)]),
            (5, "Chương V · Giới hạn. Hàm số liên tục", [(15, "Giới hạn của dãy số", 104), (16, "Giới hạn của hàm số", 111), (17, "Hàm số liên tục", 119)]),
        ],
    },
    "toan11_tap2": {
        "subject": "toan", "grade": 11, "volume": 2, "offset": 2, "bookTitle": "Toán 11 · Tập 2",
        "chapters": [
            (6, "Chương VI · Hàm số mũ và hàm số lôgarit", [(18, "Lũy thừa với số mũ thực", 4), (19, "Lôgarit", 10), (20, "Hàm số mũ và hàm số lôgarit", 16), (21, "Phương trình, bất phương trình mũ và lôgarit", 20)]),
            (7, "Chương VII · Quan hệ vuông góc trong không gian", [(22, "Hai đường thẳng vuông góc", 27), (23, "Đường thẳng vuông góc với mặt phẳng", 31), (24, "Phép chiếu vuông góc. Góc giữa đường thẳng và mặt phẳng", 38), (25, "Hai mặt phẳng vuông góc", 44), (26, "Khoảng cách", 54), (27, "Thể tích", 61)]),
            (8, "Chương VIII · Các quy tắc tính xác suất", [(28, "Biến cố hợp, biến cố giao, biến cố độc lập", 66), (29, "Công thức cộng xác suất", 72), (30, "Công thức nhân xác suất cho hai biến cố độc lập", 76)]),
            (9, "Chương IX · Đạo hàm", [(31, "Định nghĩa và ý nghĩa của đạo hàm", 81), (32, "Các quy tắc tính đạo hàm", 88), (33, "Đạo hàm cấp hai", 95)]),
        ],
    },
    "toan12_tap1": {
        "subject": "toan", "grade": 12, "volume": 1, "offset": 2, "bookTitle": "Toán 12 · Tập 1",
        "chapters": [
            (1, "Chương I · Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số", [(1, "Tính đơn điệu và cực trị của hàm số", 5), (2, "Giá trị lớn nhất và giá trị nhỏ nhất của hàm số", 15), (3, "Đường tiệm cận của đồ thị hàm số", 20), (4, "Khảo sát sự biến thiên và vẽ đồ thị của hàm số", 26), (5, "Ứng dụng đạo hàm để giải quyết một số vấn đề liên quan đến thực tiễn", 33)]),
            (2, "Chương II · Vectơ và hệ trục tọa độ trong không gian", [(6, "Vectơ trong không gian", 45), (7, "Hệ trục tọa độ trong không gian", 60), (8, "Biểu thức tọa độ của các phép toán vectơ", 67)]),
            (3, "Chương III · Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm", [(9, "Khoảng biến thiên và khoảng tứ phân vị", 75), (10, "Phương sai và độ lệch chuẩn", 80)]),
        ],
    },
    "toan12_tap2": {
        "subject": "toan", "grade": 12, "volume": 2, "offset": 2, "bookTitle": "Toán 12 · Tập 2",
        "chapters": [
            (4, "Chương IV · Nguyên hàm và tích phân", [(11, "Nguyên hàm", 4), (12, "Tích phân", 12), (13, "Ứng dụng hình học của tích phân", 19)]),
            (5, "Chương V · Phương pháp tọa độ trong không gian", [(14, "Phương trình mặt phẳng", 29), (15, "Phương trình đường thẳng trong không gian", 41), (16, "Công thức tính góc trong không gian", 50), (17, "Phương trình mặt cầu", 54)]),
            (6, "Chương VI · Xác suất có điều kiện", [(18, "Xác suất có điều kiện", 64), (19, "Công thức xác suất toàn phần và công thức Bayes", 72)]),
        ],
    },
}

TOPICS = {
    "toan": [
        (("menh de",), "Một câu nghe rất chắc chắn vẫn có thể sai. Dấu hiệu nào giúp ta xác định một mệnh đề đúng hay sai?", "Bài học biến câu khẳng định thành đối tượng có thể kiểm tra giá trị đúng hoặc sai, rồi dùng điều đó làm nền cho lập luận toán học.", "Chọn một câu trong đời sống và thử xác định rõ điều kiện để nó đúng hoặc sai."),
        (("tap hop",), "Nếu hai danh sách được viết theo cách khác nhau, làm sao chứng minh chúng chứa đúng cùng những phần tử?", "Tập hợp mô tả một nhóm đối tượng bằng các phần tử hoặc điều kiện; phép toán tập hợp giúp diễn đạt phần chung và phần riêng một cách chính xác.", "Tự tạo hai tập hợp nhỏ rồi biểu diễn phần chung và phần chỉ thuộc một tập."),
        (("bat phuong trinh",), "Một con số thỏa điều kiện đã đủ chưa, hay nghiệm có thể là cả một miền?", "Nghiệm của bất phương trình là các giá trị làm điều kiện đúng; với hai ẩn, miền nghiệm giúp nhìn trực quan phần thỏa đồng thời các ràng buộc.", "Thử kiểm tra một điểm nằm trong miền và một điểm nằm ngoài miền trên hình vẽ của sách."),
        (("he thuc luong", "luong giac"), "Một tam giác không vuông vẫn cất giữ những quan hệ giúp tìm cạnh hoặc góc còn thiếu. Em sẽ bắt đầu từ dữ kiện nào?", "Các tỉ số lượng giác và hệ thức trong tam giác nối độ lớn góc với độ dài cạnh, giúp suy ra đại lượng chưa biết từ dữ kiện đã có.", "Đổi một cạnh hoặc góc đã cho trong ví dụ rồi dự đoán đại lượng nào bị ảnh hưởng."),
        (("vector", "vecto"), "Hai lần dịch chuyển cùng độ dài nhưng khác hướng có thể cho cùng kết quả không?", "Vectơ mang cả độ lớn và hướng; các phép toán vectơ giúp mô tả tổng hợp dịch chuyển và quan hệ hình học bằng quy tắc có thể kiểm tra.", "Vẽ hai vectơ theo hai hướng khác nhau, cộng chúng bằng hình rồi so với cách viết tọa độ."),
        (("mau so lieu", "so lieu", "phuong sai", "do lech chuan", "tu phan vi", "so dac trung"), "Hai nhóm có thể cùng giá trị trung bình mà mức độ phân tán vẫn khác. Dữ liệu đang kể hai câu chuyện nào?", "Số đặc trưng trung tâm cho biết vị trí điển hình; số đặc trưng phân tán cho biết dữ liệu trải rộng hay tập trung quanh vị trí ấy.", "So sánh hai dãy số nhỏ có cùng trung bình nhưng độ trải rộng khác nhau."),
        (("ham so",), "Khi một đại lượng phụ thuộc vào đại lượng khác, làm sao biểu diễn mối liên hệ ấy đủ rõ để dự đoán?", "Hàm số mô tả cách mỗi giá trị đầu vào tương ứng với giá trị đầu ra; bảng, biểu thức và đồ thị cho những góc nhìn bổ sung về cùng mối quan hệ.", "Chọn hai điểm trên đồ thị trong sách và giải thích chúng nói gì về sự phụ thuộc."),
        (("tam thuc bac hai", "ham so bac hai"), "Một parabol cắt trục ở đâu, và hình dạng ấy hé lộ điều gì về dấu của biểu thức?", "Đồ thị bậc hai giúp kết nối nghiệm, dấu của tam thức và miền giá trị; điều kiện của hệ số quyết định cách đọc kết quả.", "Dự đoán dấu của biểu thức ở hai phía nghiệm rồi kiểm tra bằng một giá trị thử."),
        (("duong thang", "mat phang", "mat cau", "duong tron", "conic", "khoang cach", "goc giua", "chieu vuong goc"), "Một điểm, một hướng và một điều kiện ràng buộc có thể xác định vị trí hình học ra sao? Hãy thử biến hình vẽ thành dữ kiện.", "Phương pháp tọa độ mã hóa vị trí và hướng bằng các thành phần số; phương trình trở thành cách kiểm tra điểm có thuộc đối tượng hình học hay không.", "Thay tọa độ một điểm vào điều kiện của sách rồi tự giải thích kết quả có ý nghĩa hình học gì."),
        (("quy tac dem", "hoan vi", "chinh hop", "to hop", "nhi thuc newton"), "Làm sao đếm hết lựa chọn mà không bỏ sót hoặc đếm trùng? Trước tiên, em cần biết thứ tự có quan trọng không.", "Các quy tắc đếm tổ chức cách liệt kê lựa chọn; phân biệt có xét thứ tự hay không giúp chọn đúng mô hình đếm.", "Đếm một tình huống nhỏ bằng liệt kê trước, sau đó xem quy tắc nào rút gọn được."),
        (("xac suat", "bien co",), "Trước một kết quả ngẫu nhiên, làm sao ước lượng cơ hội bằng lập luận thay vì cảm giác?", "Xác suất gắn khả năng xảy ra với không gian kết quả và cách đếm phù hợp; các công thức chỉ dùng khi điều kiện tương ứng được thỏa mãn.", "Liệt kê không gian kết quả của một tình huống nhỏ và tự kiểm tra xem có trường hợp nào bị đếm trùng."),
        (("day so", "cap so cong", "cap so nhan"), "Một quy luật lặp lại từ số hạng này sang số hạng khác—em có thể dùng nó để dự đoán một số hạng rất xa không?", "Dãy số sắp các giá trị theo thứ tự; cấp số cộng giữ hiệu không đổi, còn cấp số nhân giữ tỉ số không đổi.", "Tìm quy luật ở vài số hạng đầu rồi dự đoán số tiếp theo trước khi đối chiếu công thức."),
        (("lu thua", "logarit",), "Nếu biết kết quả của phép lũy thừa mà cần tìm số mũ, ta đảo ngược phép tính như thế nào?", "Lũy thừa và lôgarit là hai cách nhìn ngược chiều về cùng quan hệ cơ số, số mũ và giá trị; điều kiện của cơ số cần được giữ chính xác.", "Thử đổi vai trò của cơ số, số mũ và kết quả trong một ví dụ đơn giản."),
        (("gioi han", "lien tuc"), "Ta có thể tiến gần một giá trị mà không chạm tới—vậy điều gì đang tiến tới, và điều gì có thể xảy ra ngay tại điểm đó?", "Giới hạn mô tả xu hướng của hàm hoặc dãy khi biến tiến gần một giá trị; tính liên tục xem xét sự khớp nối giữa xu hướng ấy và giá trị tại điểm.", "So sánh đồ thị khi tiến đến một điểm từ hai phía rồi nêu điều kiện để không có bước nhảy."),
        (("dao ham", "cuc tri", "don dieu", "tiep can", "khao sat",), "Trong một khoảnh khắc rất ngắn, làm sao đo tốc độ thay đổi mà không nhìn cả quãng thời gian?", "Đạo hàm mô tả tốc độ thay đổi tức thời và độ dốc tiếp tuyến; từ đó có thể đọc chiều biến thiên và tìm các điểm cực trị khi đủ điều kiện.", "Đọc dấu đạo hàm trong một khoảng rồi dự đoán đồ thị đi lên hay đi xuống."),
        (("nguyen ham", "tich phan",), "Nếu biết tốc độ thay đổi của một đại lượng, ta có thể lần ngược để tìm lượng tích lũy không?", "Nguyên hàm và tích phân nối tốc độ thay đổi với lượng tích lũy; hình học giúp diễn giải tích phân như diện tích có hướng trong các điều kiện phù hợp.", "Chia một khoảng thành vài phần nhỏ, ước lượng diện tích rồi so với ý nghĩa tích phân trong sách."),
    ],
    "ly": [
        (("dao dong",), "Vì sao xích đu đi qua vị trí thấp nhất nhưng không dừng lại ngay?", "Dao động mô tả chuyển động lặp lại quanh vị trí cân bằng; các đại lượng như li độ, chu kì và tần số kể lại cách chuyển động thay đổi theo thời gian.", "Dự đoán điều gì thay đổi khi giảm độ lệch ban đầu, rồi đối chiếu mô tả trong sách."),
        (("song",), "Khi gợn sóng lan ra, nước đi cùng gợn sóng hay chủ yếu dao động quanh chỗ cũ?", "Sóng truyền sự biến đổi và năng lượng qua môi trường; mô tả phương truyền, phương dao động và tần số giúp phân biệt các dạng sóng.", "Quan sát hình sóng, chỉ ra hướng truyền và hướng dao động rồi dự đoán chúng có song song không."),
        (("dien truong", "dien tich", "tu dien", "dien the", "the nang dien"), "Hai điện tích có thể tác dụng lên nhau khi không chạm. Điều gì giúp mô tả ảnh hưởng trong khoảng không gian giữa chúng?", "Điện trường mô tả tác dụng điện tại mỗi vị trí; các khái niệm thế năng và điện thế cho thêm cách nhìn về năng lượng của điện tích.", "So sánh hai vị trí trong sơ đồ điện trường và dự đoán lực hoặc năng lượng đổi thế nào."),
        (("dong dien", "mach dien", "dien tro", "nguon dien", "cong suat dien"), "Một mạch kín làm đèn sáng, nhưng điều gì trong mạch cho biết dòng điện có thể duy trì?", "Mạch điện liên kết dòng điện, điện trở, nguồn và năng lượng; sơ đồ và đơn vị giúp kiểm tra một lập luận định lượng.", "Lần theo sơ đồ mạch, dự đoán đại lượng nào đổi khi thay một phần tử rồi giải thích bằng quan hệ trong sách."),
        (("nhiet", "noi nang", "chuyen the",), "Cùng một chất có thể nóng lên hoặc chuyển thể. Ở cấp hạt, điều gì đang thay đổi?", "Vật lí nhiệt nối nhiệt độ, truyền năng lượng và cấu trúc vi mô; khi chuyển thể, cần phân biệt thay đổi nhiệt độ với thay đổi trạng thái.", "So sánh hai đoạn trên đường đun nóng và xác định đoạn nào nhiệt độ đổi, đoạn nào trạng thái đổi."),
        (("khi li tuong", "boyle", "charles", "ap suat khi", "khi",), "Trong bình kín, vì sao những va chạm vô hình của phân tử lại tạo nên áp suất đo được?", "Mô hình động học phân tử giải thích áp suất và nhiệt độ qua chuyển động vi mô; các định luật khí liên hệ những đại lượng vĩ mô trong điều kiện xác định.", "Giữ một đại lượng không đổi, dự đoán đại lượng còn lại đổi thế nào rồi kiểm tra điều kiện của định luật."),
        (("tu truong", "cam ung tu", "tu thong", "cam ung dien tu", "may phat dien", "dien tu truong"), "Dòng điện không nhìn thấy từ trường; ta nhận ra từ trường bằng dấu hiệu nào?", "Từ trường được mô tả qua tác dụng lực; khi từ thông qua mạch thay đổi, hiện tượng cảm ứng điện từ nối chuyển động với dòng điện cảm ứng.", "Dự đoán điều gì đổi khi đảo chiều chuyển động tương đối giữa nam châm và cuộn dây."),
        (("hat nhan", "phong xa", "phan ung hat nhan", "cong nghiep hat nhan"), "Một hạt nhân nhỏ bé có thể gắn với những biến đổi năng lượng lớn như thế nào?", "Vật lí hạt nhân xem xét cấu trúc, liên kết và biến đổi của hạt nhân; cần phân biệt từng quá trình và đọc đúng kí hiệu trong sách.", "So sánh sơ đồ trước–sau của một biến đổi hạt nhân và chỉ ra đại lượng nào được bảo toàn."),
        (("luc", "newton", "ma sat", "trong luc", "luc can", "luc nang", "moment"), "Một vật đổi chuyển động khi có tương tác. Làm sao xác định lực nào thật sự làm thay đổi trạng thái của vật?", "Động lực học nối hợp lực với sự thay đổi chuyển động; sơ đồ lực và chiều dương giúp đọc dấu và giải thích kết quả.", "Vẽ các lực trong tình huống sách, rồi dự đoán hướng gia tốc trước khi tính."),
        (("chuyen dong", "toc do", "van toc", "gia toc", "roi tu do", "do dich chuyen", "do thi"), "Nếu biết vị trí của vật ở nhiều thời điểm, làm sao kể được hành trình và dự đoán bước tiếp theo?", "Động học mô tả chuyển động bằng độ dịch chuyển, vận tốc và gia tốc; đồ thị cho phép đọc tốc độ thay đổi mà không chỉ nhìn từng con số.", "Chọn hai thời điểm trên đồ thị và giải thích độ dốc hoặc khoảng cách giữa chúng nói gì."),
        (("nang luong", "cong co hoc", "cong suat", "hieu suat", "dong nang", "the nang", "co nang"), "Hai cách làm có thể đưa vật đến cùng trạng thái nhưng cần thời gian hoặc công khác nhau. Ta so sánh chúng bằng gì?", "Công và năng lượng theo dõi sự truyền, chuyển hóa; công suất xét tốc độ thực hiện công, còn hiệu suất so sánh phần có ích với phần đưa vào.", "Theo dấu năng lượng trước–sau một tình huống trong sách và chỉ ra phần chuyển hóa."),
        (("dong luong", "va cham"), "Trong va chạm, từng vật có thể đổi vận tốc; đại lượng nào vẫn giúp nối trạng thái trước và sau?", "Động lượng gắn khối lượng với vận tốc; định luật bảo toàn động lượng áp dụng cho hệ thỏa điều kiện về ngoại lực.", "Vẽ chiều chuyển động trước va chạm, chọn chiều dương rồi dự đoán dấu của các đại lượng sau va chạm."),
        (("ap suat", "bien dang", "khoi luong rieng"), "Một lực ép trên diện tích nhỏ khác gì lực ấy trải đều trên diện tích lớn?", "Biến dạng và áp suất phụ thuộc cách lực tác dụng lên vật; xác định diện tích tiếp xúc, hướng lực và đơn vị giúp giải thích đúng.", "Đổi diện tích tiếp xúc trong ví dụ và dự đoán áp suất thay đổi ra sao."),
    ],
    "hoa": [
        (("nguyen tu", "electron", "nguyen to hoa hoc"), "Không thể nhìn trực tiếp các hạt cấu tạo nguyên tử; dấu vết nào trong thí nghiệm giúp ta suy ra chúng?", "Bài học dùng mô hình hạt và bằng chứng thực nghiệm để nối cấu tạo nguyên tử với nguyên tố; kí hiệu và số liệu cần được đọc đúng như sách.", "Từ một quan sát trong sách, nói rõ điều gì là bằng chứng và điều gì là kết luận của mô hình."),
        (("bang tuan hoan", "tuan hoan",), "Vì sao các nguyên tố được sắp xếp theo một trật tự mà tính chất có thể lặp lại thành xu hướng?", "Bảng tuần hoàn sắp xếp nguyên tố theo cấu tạo nguyên tử và cho phép nhận ra quy luật biến đổi tính chất trong chu kì, nhóm.", "Chọn hai nguyên tố cùng nhóm và một cặp cùng chu kì, dự đoán điểm giống/khác trước khi đọc bảng."),
        (("lien ket", "octet",), "Các nguyên tử kết hợp theo cách nào để tạo nên chất có tính chất riêng?", "Bài học liên hệ electron hóa trị với cách hình thành liên kết; cần phân biệt sự chuyển electron và sự dùng chung electron theo đúng mô hình.", "Vẽ sơ đồ electron của các chất trong ví dụ rồi giải thích vì sao cách biểu diễn phù hợp."),
        (("oxi hoa", "khu", "redox"), "Trong phản ứng oxi hóa–khử, electron đi từ đâu đến đâu? Dấu hiệu nào giúp nhận ra sự trao đổi ấy?", "Phản ứng oxi hóa–khử gắn với sự thay đổi số oxi hóa; xác định chất nhường và nhận electron giúp đọc chiều biến đổi.", "Theo dõi số oxi hóa của một nguyên tố trước–sau trong phương trình sách."),
        (("enthalpy", "nang luong hoa hoc",), "Phản ứng làm môi trường ấm lên hay lạnh đi—năng lượng đang truyền theo hướng nào?", "Biến thiên enthalpy mô tả sự trao đổi nhiệt của phản ứng trong điều kiện xác định; dấu và đơn vị phải được hiểu theo quy ước của sách.", "Dựa vào sơ đồ năng lượng, dự đoán môi trường nhận hay nhường nhiệt rồi kiểm tra dấu."),
        (("toc do phan ung",), "Cùng phản ứng nhưng điều kiện khác nhau có thể làm chất biến đổi nhanh chậm khác nhau. Yếu tố nào đang tác động?", "Tốc độ phản ứng mô tả mức biến đổi theo thời gian; so sánh từng điều kiện riêng giúp tìm yếu tố làm tốc độ thay đổi.", "Chọn một yếu tố trong thí nghiệm và dự đoán kết quả khi chỉ thay đổi yếu tố đó."),
        (("halogen", "hydrogen halide", "muoi halide"), "Các nguyên tố cùng một nhóm vừa có nét giống nhau vừa có khác biệt. Xu hướng nào giúp giải thích điều đó?", "Cấu tạo electron lớp ngoài liên hệ với tính chất nhóm halogen và hợp chất của chúng; so sánh phải dựa trên cùng một tiêu chí.", "Lập bảng so sánh hai chất trong bài theo một tính chất rồi giải thích bằng cấu tạo."),
        (("can bang hoa hoc", "can bang trong dung dich"), "Phản ứng thuận và nghịch vẫn diễn ra; khi nào ta gọi hệ đã đạt trạng thái cân bằng?", "Cân bằng hóa học là trạng thái động trong đó các quá trình thuận và nghịch cùng tồn tại; điều kiện hệ và nồng độ cần được đọc chính xác.", "Phân biệt dấu hiệu quan sát được với mô hình vi mô của trạng thái cân bằng."),
        (("nitrogen", "sulfur", "sulfuric acid", "ammonia"), "Nitrogen và sulfur xuất hiện trong nhiều chất quen thuộc. Chúng biến đổi ra sao khi gặp điều kiện phản ứng khác nhau?", "Bài học nối trạng thái tự nhiên, cấu tạo và phản ứng đặc trưng của nitrogen hoặc sulfur; mỗi tính chất cần đi cùng phương trình và điều kiện đúng.", "Chọn một chất trong bài, lần theo chất đầu–sản phẩm và đánh dấu điều kiện phản ứng."),
        (("huu co", "hydrocarbon", "alkane", "arene", "alcohol", "phenol", "carbonyl", "carboxylic", "dẫn xuất halogen"), "Chỉ một thay đổi nhỏ trong cấu trúc phân tử cũng có thể làm tính chất đổi. Nhóm nguyên tử nào đang tạo nên khác biệt?", "Hóa học hữu cơ liên hệ công thức, cấu tạo và nhóm chức; cùng một thành phần nguyên tố có thể sắp xếp khác nhau và cho tính chất khác nhau.", "So sánh hai công thức cấu tạo trong sách, chỉ ra phần giống nhau và phần làm chúng khác tính chất."),
        (("ester", "lipid", "xa phong", "chat giat rua"), "Một số chất gắn với mùi hương, chất béo hay khả năng làm sạch. Cấu trúc nào giúp giải thích công dụng khác nhau ấy?", "Bài học nối nhóm chức và cấu tạo phân tử với tính chất, ứng dụng của ester, lipid hoặc chất giặt rửa; cần phân biệt từng loại chất.", "Dựa vào cấu trúc được vẽ trong sách, dự đoán phần nào tương tác với nước và phần nào với dầu."),
        (("carbohydrate", "glucose", "fructose", "saccharose", "maltose", "tinh bot", "cellulose"), "Glucose, đường đôi và tinh bột đều thuộc carbohydrate, nhưng chúng khác nhau ở đâu trong cấu trúc và vai trò?", "Carbohydrate gồm các nhóm chất có cấu trúc và tính chất khác nhau; công thức, liên kết và phản ứng giúp nhận diện từng đại diện.", "So sánh hai carbohydrate theo số đơn vị cấu tạo hoặc phản ứng nhận biết được nêu trong sách."),
        (("amine", "amino acid", "peptide", "protein", "enzyme"), "Nitrogen tham gia vào nhiều phân tử hữu cơ quan trọng. Nhóm chức nào tạo nên đặc điểm riêng của chúng?", "Các hợp chất chứa nitrogen được nhận biết qua nhóm chức và cấu tạo; mối liên hệ cấu trúc–tính chất giúp phân biệt amine, amino acid, peptide và protein.", "Lấy một cấu trúc trong bài, khoanh vùng nhóm chức rồi nêu điều nó giúp nhận biết."),
        (("polymer", "vat lieu polymer"), "Khi nhiều mắt xích nhỏ nối thành chuỗi dài, tính chất vật liệu thay đổi ra sao?", "Polymer là các đại phân tử hình thành từ những đơn vị lặp; cấu trúc và cách sắp xếp liên hệ với tính chất, ứng dụng vật liệu.", "So sánh hai vật liệu polymer trong sách và tìm một đặc điểm cấu trúc có thể giải thích công dụng."),
        (("dien phan", "the dien cuc", "nguon dien hoa hoc", "pin dien"), "Một phản ứng hóa học có thể tạo dòng điện, hoặc dòng điện làm phản ứng xảy ra. Điều gì đổi chiều giữa hai quá trình?", "Điện hóa học nối phản ứng oxi hóa–khử với sự chuyển electron; pin và điện phân khác nhau ở chiều chuyển hóa năng lượng và điều kiện tác động.", "Vẽ chiều electron theo sơ đồ trong sách rồi kiểm tra vai trò của từng điện cực."),
        (("kim loai", "hop kim", "an mon", "phuc chat", "chuyen tiep", "nhom ia", "nhom iia"), "Tính chất của kim loại vừa liên quan đến cấu trúc, vừa quyết định cách con người khai thác và sử dụng chúng. Ta nối hai ý ấy thế nào?", "Bài học ghép cấu tạo, tính chất và ứng dụng; khi so sánh các kim loại, cần giữ cùng điều kiện và phân biệt hiện tượng với giải thích ở cấp hạt.", "Chọn một kim loại hoặc hợp kim trong bài, nối một tính chất với một ứng dụng được sách nêu."),
    ],
}


def fold(value: str) -> str:
    value = value.lower().replace("đ", "d")
    return "".join(c for c in unicodedata.normalize("NFD", value) if unicodedata.category(c) != "Mn")


def slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", fold(value)).strip("-")[:80]


def topic_for(subject: str, title: str) -> tuple[str, str, str]:
    folded = fold(title)
    if "on tap" in folded:
        if subject == "toan":
            return (f"Thử tự tạo một ví dụ trong {title}: dữ kiện nào giúp chọn đúng công cụ, và điều kiện nào dễ bị quên?", "Phần ôn tập giúp nối các quy tắc thành một mạch giải; cần nêu lý do chọn phép biến đổi và kiểm tra điều kiện của kết luận.", "Chọn một bài tập, viết điều đã biết, điều cần tìm và giải thích bước đầu tiên trước khi tính.")
        if subject == "ly":
            return (f"Trong {title}, em sẽ dùng mô hình nào để rút gọn tình huống mà vẫn giữ đúng điều kiện của sách?", "Phần bài tập nối hiện tượng, đại lượng và mô hình; sơ đồ, đơn vị cùng giả thiết giúp kiểm tra từng bước suy luận.", "Phác sơ đồ, ghi dữ kiện có đơn vị và dự đoán hướng kết quả trước khi thay số.")
        return (f"Thử nối các ý trong {title}: nếu bỏ một mắt xích, em sẽ vướng ở đâu?", "Phần ôn tập giúp ghép cấu tạo, tính chất và phản ứng; mỗi phương trình cần đúng chất, điều kiện và chiều biến đổi theo sách.", "Chọn một chất, lập chuỗi biến đổi ngắn từ các phản ứng trong bài rồi kiểm tra điều kiện từng bước.")
    if "thuc hanh" in folded:
        if subject == "ly":
            return (f"Trước khi làm {title.lower()}, em dự đoán sẽ đo đại lượng nào và cần kiểm soát điều gì để kết quả đáng tin?", "Thực hành đi từ mục tiêu đo, dụng cụ và quy trình đến ghi số liệu; sai số và đơn vị phải được giữ rõ.", "Viết trước một bảng gồm đại lượng, đơn vị và lần đo; sau đó nêu một nguồn sai số có thể gặp.")
        if subject == "toan":
            return (f"Trong {title.lower()}, dữ liệu nào cần được ghi nhận để phép tính có ý nghĩa?", "Hoạt động thực hành nối cách thu thập dữ liệu với định nghĩa và phép tính trong bài; cần nêu rõ không gian kết quả hoặc giả thiết.", "Liệt kê kết quả có thể xảy ra trước khi tính, rồi giải thích cách xác định kết quả thuận lợi.")
    if "bai tap" in folded:
        return (f"Trước khi giải {title.lower()}, em hãy đoán bước nào sẽ biến dữ kiện thành quan hệ cần dùng.", "Bài tập rèn cách chọn mô hình, nêu điều kiện và kiểm tra kết quả; mỗi bước cần có lý do chứ không chỉ thay số.", "Khoanh dữ kiện, xác định đại lượng cần tìm và giải thích vì sao chọn công cụ của bài này.")
    # More precise hooks take priority over the broader subject-level patterns
    # below. This keeps fixed lesson packages distinct even when a chapter
    # contains several related ideas (for example, speed versus acceleration).
    specific = {
        "toan": [
            (("bat phuong trinh bac nhat hai an",), "Nếu mỗi cặp số là một điểm trên mặt phẳng, những điểm nào thỏa bất phương trình?", "Ta chuyển điều kiện bậc nhất thành một miền nghiệm trên mặt phẳng; dấu và đường biên quyết định điểm nào được nhận.", "Thử một điểm ở mỗi phía đường biên rồi thay tọa độ vào bất phương trình để kiểm tra."),
            (("he bat phuong trinh",), "Hai ràng buộc cùng lúc thu hẹp lựa chọn ra sao? Hãy hình dung phần giao của các miền nghiệm.", "Nghiệm của hệ phải thỏa đồng thời từng bất phương trình; miền chung biểu diễn tập các lựa chọn hợp lệ.", "Chọn một điểm trong miền giao và kiểm tra lần lượt từng điều kiện."),
            (("gia tri luong giac",), "Một góc quay trên nửa đường tròn có thể cho ta biết tọa độ nào?", "Các giá trị lượng giác gắn góc với tọa độ trên đường tròn lượng giác theo quy ước của bài.", "Dự đoán dấu của sin và cos ở một góc thuộc góc phần tư khác rồi đối chiếu hình trong sách."),
            (("cac khai niem mo dau",), "Khi hai mũi tên cùng dài nhưng khác hướng, chúng có thể mô tả cùng một sự dịch chuyển không?", "Bài mở đầu xây dựng cách biểu diễn có hướng; độ dài, phương và chiều là các dấu hiệu cần tách bạch.", "Vẽ hai mũi tên bằng nhau ở hai vị trí khác nhau và nêu điều kiện để xem chúng là cùng một vectơ."),
            (("tich cua mot vecto",), "Nếu phóng to một vectơ lên gấp vài lần, điều gì đổi và điều gì vẫn giữ nguyên?", "Nhân vectơ với một số làm thay đổi độ lớn và có thể đổi chiều theo dấu của số đó.", "Vẽ vectơ và một bội dương, một bội âm để so sánh độ dài, phương, chiều."),
            (("tich vo huong",), "Hai hướng tạo với nhau một góc; phép tính nào giúp đo mức độ chúng cùng hướng?", "Tích vô hướng liên hệ độ dài hai vectơ với góc giữa chúng và hỗ trợ nhận biết vuông góc.", "Dự đoán dấu tích vô hướng khi góc nhọn, vuông hoặc tù rồi kiểm tra bằng hình."),
            (("so gan dung",), "Một phép đo cho kết quả ước lượng: làm sao biết sai số ấy có đáng kể với mục tiêu bài toán?", "Số gần đúng đi kèm độ chính xác và sai số; cách làm tròn cần phù hợp với dữ kiện và yêu cầu.", "So sánh hai cách làm tròn cùng một số và giải thích cách nào giữ đủ độ chính xác."),
            (("so dac trung do xu the trung tam", "trung vi", "mau so lieu ghep nhom"), "Một nhóm dữ liệu có thể được kể bằng một con số điển hình nào—và con số ấy có đại diện tốt không?", "Các số đo xu thế trung tâm tóm tắt vị trí điển hình của dữ liệu; cần đọc cách tính và dạng dữ liệu trước khi chọn.", "Tạo một dãy nhỏ có một giá trị ngoại lệ rồi quan sát số trung bình và trung vị thay đổi ra sao."),
            (("do phan tan", "phuong sai", "do lech chuan", "khoang bien thien", "tu phan vi"), "Hai lớp cùng điểm trung bình nhưng kết quả có thể tập trung rất khác nhau; đo độ khác biệt ấy bằng gì?", "Khoảng biến thiên, khoảng tứ phân vị, phương sai và độ lệch chuẩn mô tả độ phân tán theo những cách khác nhau.", "So sánh hai dãy có cùng trung bình rồi dự đoán dãy nào có độ lệch chuẩn lớn hơn."),
            (("ham so bac hai",), "Đỉnh của parabol đổi vị trí thế nào khi hệ số thay đổi? Hãy dự đoán trước khi nhìn đồ thị.", "Hàm số bậc hai được nhận diện qua đồ thị parabol; hệ số và nghiệm giúp đọc chiều mở, giao điểm và đỉnh.", "Thay một hệ số trong biểu thức mẫu rồi phác nhanh dự đoán về chiều mở của parabol."),
            (("dau cua tam thuc",), "Biết hai nghiệm của tam thức, ta có thể lần ra dấu trên từng khoảng mà không thử vô hạn giá trị không?", "Dấu tam thức bậc hai liên hệ với hệ số đầu và vị trí các nghiệm; bảng xét dấu hệ thống hóa kết luận theo khoảng.", "Chọn một giá trị thử trong mỗi khoảng tạo bởi nghiệm để kiểm tra bảng dấu."),
            (("phuong trinh quy ve",), "Một phương trình trông không bậc hai có thể ẩn chứa một phép đặt ẩn phụ quen thuộc nào?", "Đưa phương trình về dạng đã biết cần biến đổi tương đương và giữ điều kiện của ẩn ban đầu.", "Thử nhận ra biểu thức lặp lại trong một ví dụ rồi ghi điều kiện trước khi đặt ẩn phụ."),
            (("gia tri lon nhat", "gia tri nho nhat"), "Trong miền cho trước, hàm số đạt đỉnh cao nhất hoặc thấp nhất ở đâu?", "Giá trị lớn nhất, nhỏ nhất phụ thuộc miền xét và cách hàm biến thiên; phải kiểm tra cả các điểm biên phù hợp.", "Đánh dấu miền xét trên hình, dự đoán vị trí đạt cực trị rồi đối chiếu các giá trị ứng viên."),
            (("duong tiem can",), "Đồ thị có thể tiến sát một đường mà không chạm tới; đường ấy nói gì về hành vi của hàm số?", "Tiệm cận mô tả xu hướng của đồ thị trong những giới hạn nhất định; cần phân biệt tiệm cận đứng, ngang hoặc xiên theo sách.", "Nhìn một đồ thị trong bài, chỉ ra phía mà đường cong tiến gần đường thẳng được xét."),
            (("khao sat su bien thien",), "Từ dấu đạo hàm, ta dựng được câu chuyện đi lên, đi xuống và cực trị của đồ thị như thế nào?", "Khảo sát hàm số sắp xếp tập xác định, biến thiên, cực trị và các đặc điểm đồ thị theo một trình tự có lý do.", "Tự viết thứ tự các bước khảo sát rồi giải thích vì sao cần kiểm tra tập xác định trước."),
            (("vectơ trong khong gian", "he truc toa do trong khong gian", "toa do cua cac phep toan vectơ"), "Trong không gian, thêm một trục tọa độ giúp mô tả vị trí và hướng chính xác hơn thế nào?", "Vectơ và hệ trục tọa độ trong không gian biểu diễn điểm, hướng và phép toán bằng ba thành phần theo quy ước.", "Từ một điểm có tọa độ, nêu ý nghĩa từng thành phần khi dịch chuyển song song với mỗi trục."),
            (("cong thuc tinh goc trong khong gian",), "Một góc trong hình không gian thường khó nhìn trực tiếp; ta đưa nó về góc giữa những đối tượng nào?", "Đo góc trong không gian cần chọn đúng hai đường thẳng hoặc vectơ đại diện theo định nghĩa của bài.", "Vẽ lại hai hướng tạo góc trên hình, rồi xác định góc cần tính thuộc loại nào."),
            (("the tich",), "Nếu giữ nguyên đáy mà thay đổi chiều cao, thể tích khối biến đổi ra sao?", "Thể tích lượng hóa phần không gian một khối chiếm; công thức phụ thuộc loại khối và các kích thước tương ứng.", "Đổi một kích thước trong ví dụ theo hệ số đơn giản và dự đoán thể tích trước khi tính."),
            (("xac suat co dieu kien",), "Khi đã biết một biến cố xảy ra, không gian những khả năng còn lại thay đổi thế nào?", "Xác suất có điều kiện xét khả năng của biến cố trong phạm vi thông tin mới; cần xác định đúng biến cố điều kiện.", "Vẽ sơ đồ hoặc bảng kết quả, rồi khoanh không gian đã được điều kiện hóa."),
            (("bayes", "xac suat toan phan"), "Ta biết kết quả quan sát được, nhưng muốn lần ngược về nguyên nhân: cần ghép những xác suất nào?", "Công thức xác suất toàn phần chia tình huống thành các trường hợp; công thức Bayes đảo chiều suy luận khi có điều kiện phù hợp.", "Tách các nguyên nhân thành nhóm không giao nhau trước khi thử tính một xác suất ngược."),
            (("dao ham cap hai",), "Nếu đạo hàm thứ nhất kể tốc độ thay đổi, đạo hàm lần nữa cho ta manh mối gì về sự đổi thay ấy?", "Đạo hàm cấp hai mô tả sự biến thiên của đạo hàm cấp một; ý nghĩa cụ thể cần gắn với hàm số và miền xét.", "Theo dõi dấu đạo hàm cấp hai trên một khoảng rồi nêu dự đoán về độ cong theo cách sách trình bày."),
            (("quy tac nhan xac suat", "cong thuc nhan xac suat"), "Hai biến cố xảy ra nối tiếp hoặc độc lập: thông tin về biến cố trước ảnh hưởng phép tính ra sao?", "Quy tắc nhân xác suất dựa trên quan hệ giữa các biến cố; chỉ dùng công thức độc lập khi điều kiện độc lập được bảo đảm.", "So sánh một ví dụ có và không có hoàn lại để dự đoán hai lần thử có độc lập không."),
            (("xac suat",), "Trước khi bấm công thức, ta phải liệt kê những kết quả nào và kiểm tra chúng có đồng khả năng không?", "Xác suất cổ điển dựa trên không gian kết quả hữu hạn đồng khả năng; cách đếm quyết định tử số và mẫu số.", "Liệt kê một tình huống nhỏ, đánh dấu kết quả thuận lợi rồi kiểm tra điều kiện đồng khả năng."),
        ],
        "ly": [
            (("do dich chuyen", "quang duong"), "Đi hết một vòng rồi về chỗ cũ: quãng đường có thể khác không trong khi độ dịch chuyển bằng không không?", "Quãng đường đo chiều dài đường đi, còn độ dịch chuyển nối vị trí đầu với vị trí cuối và có hướng.", "Vẽ một hành trình quay về điểm xuất phát và so sánh hai đại lượng."),
            (("toc do va van toc",), "Hai bạn đi cùng quãng đường nhưng theo hướng khác nhau: mô tả nào giữ được thông tin về hướng?", "Tốc độ chỉ độ nhanh chậm; vận tốc còn gắn với hướng và sự thay đổi vị trí theo thời gian.", "Đọc một ví dụ trong sách, phân biệt thông tin nào đủ cho tốc độ và thông tin nào cần cho vận tốc."),
            (("do thi do dich chuyen",), "Trên đồ thị độ dịch chuyển–thời gian, độ dốc đổi thì chuyển động đang kể điều gì?", "Đồ thị biểu diễn mối liên hệ giữa độ dịch chuyển và thời gian; độ dốc gắn với vận tốc theo quy ước của bài.", "Chọn hai đoạn đồ thị có độ dốc khác nhau, dự đoán đoạn nào vật chuyển động nhanh hơn."),
            (("gia toc",), "Vận tốc tăng, giảm hay đổi hướng—đại lượng nào mô tả tốc độ thay đổi ấy?", "Gia tốc mô tả sự biến thiên vận tốc theo thời gian; dấu và đơn vị phải gắn với chiều dương được chọn.", "Chọn chiều dương trong ví dụ rồi dự đoán dấu gia tốc khi vật chậm dần."),
            (("roi tu do",), "Khi vật rơi, điều gì khiến khoảng cách đi được trong các khoảng thời gian bằng nhau không còn bằng nhau?", "Rơi tự do là chuyển động chịu tác dụng của trọng lực trong điều kiện mô hình hóa của sách; gia tốc rơi tự do là điểm cần chú ý.", "So sánh các mốc thời gian trên hình hoặc bảng trong sách và dự đoán vận tốc thay đổi thế nào."),
            (("chuyen dong nem",), "Một vật vừa tiến ngang vừa rơi xuống: có thể tách chuyển động ấy thành hai hướng để suy luận không?", "Chuyển động ném được phân tích theo các phương vuông góc trong điều kiện và giả thiết nêu ở bài.", "Vẽ hai thành phần chuyển động riêng rồi dự đoán quỹ đạo tổng hợp."),
            (("dinh luat 1 newton",), "Vì sao một vật đang chuyển động có thể tiếp tục chuyển động dù lực đẩy ban đầu đã ngừng?", "Định luật I Newton liên hệ trạng thái chuyển động với hợp lực bằng không; cần phân biệt lực tác dụng và quán tính.", "Nêu các lực trong một tình huống cân bằng rồi dự đoán vật đứng yên hay chuyển động thẳng đều."),
            (("dinh luat 2 newton",), "Cùng một lực tác dụng lên hai vật khác khối lượng sẽ tạo ra thay đổi chuyển động giống nhau không?", "Định luật II Newton nối hợp lực, khối lượng và gia tốc; các đại lượng vectơ cần thống nhất chiều.", "Giữ lực không đổi, dự đoán gia tốc khi khối lượng tăng rồi kiểm tra quan hệ trong sách."),
            (("dinh luat 3 newton",), "Khi tay đẩy tường, tường có đẩy lại không—vì sao cặp lực ấy không triệt tiêu nhau trên cùng một vật?", "Định luật III Newton mô tả lực tương tác thành cặp cùng độ lớn, ngược chiều và tác dụng lên hai vật khác nhau.", "Trong ví dụ, xác định vật chịu từng lực để tránh đặt cả hai lực lên một vật."),
            (("ma sat",), "Một vật trượt chậm lại trên sàn: bề mặt tiếp xúc đang góp phần thế nào vào sự đổi chuyển động?", "Lực ma sát xuất hiện trong tương tác tiếp xúc; hướng và độ lớn cần xác định theo trạng thái tương đối của các bề mặt.", "Đổi hướng chuyển động trong một hình mẫu rồi dự đoán chiều lực ma sát."),
            (("moment luc",), "Đẩy cánh cửa gần bản lề hay xa bản lề dễ làm cửa quay hơn? Khoảng cách nào đang tạo khác biệt?", "Moment lực đặc trưng cho tác dụng làm quay và phụ thuộc lực cùng cánh tay đòn theo định nghĩa trong sách.", "So sánh hai cách tác dụng lực lên cùng cánh cửa và chỉ ra yếu tố làm moment đổi."),
            (("cong suat",), "Hai máy làm cùng một công nhưng hoàn thành trong thời gian khác nhau: máy nào truyền năng lượng nhanh hơn?", "Công suất đặc trưng cho tốc độ thực hiện công hoặc truyền năng lượng; cần giữ đúng đơn vị và khoảng thời gian.", "Tạo hai tình huống cùng công, khác thời gian rồi dự đoán công suất tương đối."),
            (("dong nang", "the nang"), "Vật đang chuyển động hoặc đang ở vị trí cao—năng lượng của nó được mô tả theo những cách nào?", "Động năng gắn với chuyển động, thế năng gắn với vị trí hoặc tương tác; cách chọn mốc cần theo bài.", "Theo dõi một vật đi xuống, dự đoán dạng năng lượng nào tăng và dạng nào giảm."),
            (("chuyen dong tron deu",), "Tốc độ có thể không đổi mà vận tốc vẫn đổi; điều này xảy ra thế nào khi vật đi theo đường tròn?", "Trong chuyển động tròn đều, hướng vận tốc thay đổi liên tục dù độ lớn không đổi.", "Vẽ hai vectơ vận tốc ở hai vị trí trên quỹ đạo và so sánh hướng."),
            (("dao dong tat dan", "cong huong"), "Vì sao một dao động có thể nhỏ dần, còn một tác động đúng nhịp lại làm biên độ tăng mạnh?", "Dao động tắt dần, cưỡng bức và cộng hưởng liên hệ với sự truyền năng lượng; điều kiện cộng hưởng cần nêu chính xác.", "So sánh tần số tác động với tần số riêng trong một ví dụ rồi dự đoán biên độ."),
            (("giao thoa song",), "Hai gợn sóng gặp nhau: có nơi dao động mạnh hơn và nơi gần như yên lặng không?", "Giao thoa là kết quả chồng chất sóng trong điều kiện thích hợp; vị trí cực đại, cực tiểu phụ thuộc hiệu đường đi.", "Đếm các đường cực đại hoặc cực tiểu trong hình và giải thích sự khác nhau."),
            (("song dung",), "Có thể có điểm trên dây gần như đứng yên trong khi những điểm bên cạnh dao động mạnh?", "Sóng dừng hình thành các nút và bụng; điều kiện chiều dài và bước sóng cần đọc theo mô hình của sách.", "Chỉ vị trí nút, bụng trên hình rồi dự đoán điều gì xảy ra khi đổi chiều dài dây."),
            (("dinh luat boyle",), "Nén một lượng khí ở nhiệt độ không đổi: áp suất phản ứng ra sao khi thể tích thu hẹp?", "Định luật Boyle liên hệ áp suất và thể tích của một lượng khí trong điều kiện nhiệt độ không đổi.", "Dự đoán xu hướng thay đổi trước, sau đó kiểm tra biến nào được giữ cố định."),
            (("dinh luat charles",), "Làm nóng khí trong điều kiện áp suất không đổi, thể tích sẽ biến đổi thế nào?", "Định luật Charles mô tả quan hệ giữa thể tích và nhiệt độ tuyệt đối của một lượng khí khi áp suất không đổi.", "Kiểm tra nhiệt độ đang dùng là Celsius hay Kelvin trong một ví dụ của sách."),
            (("phong xa",), "Một mẫu phóng xạ giảm dần theo thời gian: quy luật ấy giúp dự đoán còn lại bao nhiêu như thế nào?", "Phóng xạ là quá trình biến đổi hạt nhân tự phát; chu kì bán rã mô tả tốc độ giảm theo mô hình trong sách.", "Đánh dấu các khoảng bán rã liên tiếp trên trục thời gian và dự đoán phần còn lại."),
        ],
        "hoa": [
            (("electron", "cau truc lop vo"), "Các electron được sắp xếp theo lớp ra sao, và cách sắp xếp ấy hé lộ vị trí nguyên tố thế nào?", "Cấu hình electron biểu diễn sự phân bố electron theo quy tắc của bài; lớp ngoài cùng gợi ý mối liên hệ với bảng tuần hoàn.", "Đọc cấu hình một nguyên tử trong sách, xác định electron lớp ngoài cùng rồi đối chiếu nhóm."),
            (("lien ket ion",), "Một nguyên tử nhường electron, nguyên tử khác nhận electron—lực hút nào giữ các ion lại với nhau?", "Liên kết ion gắn với sự hình thành ion trái dấu và lực hút tĩnh điện; sơ đồ electron giúp lần theo sự chuyển electron.", "Vẽ quá trình tạo ion theo ví dụ sách và kiểm tra điện tích sau khi nhường/nhận."),
            (("lien ket cong hoa tri",), "Khi hai nguyên tử cùng góp electron, cặp electron chung giúp chúng gắn kết ra sao?", "Liên kết cộng hóa trị hình thành khi các nguyên tử dùng chung một hay nhiều cặp electron theo mô hình bài học.", "So sánh sơ đồ electron của một liên kết đơn và một liên kết khác được nêu trong sách."),
            (("lien ket hydrogen", "van der waals"), "Có những lực hút giữa phân tử không tạo liên kết hóa học mới nhưng vẫn ảnh hưởng tính chất; chúng làm gì?", "Liên kết hydrogen và tương tác van der Waals là các tương tác cần phân biệt về điều kiện và mức độ theo bài.", "Dựa trên sơ đồ phân tử trong sách, chỉ ra vị trí có thể xuất hiện tương tác được mô tả."),
            (("can bang trong dung dich",), "Trong dung dịch, chất tan có thể tồn tại dưới dạng phân tử hay ion—dấu hiệu nào giúp nhận biết?", "Cân bằng trong dung dịch nước liên hệ sự điện li, nồng độ và các quá trình thuận nghịch; điều kiện bài toán rất quan trọng.", "Viết các tiểu phân có mặt theo sơ đồ trong sách trước khi dự đoán chiều biến đổi."),
            (("nitrogen",), "Nitrogen khá bền trong không khí, nhưng trong tự nhiên và công nghiệp nó vẫn chuyển hóa; điều kiện nào mở đường?", "Bài về nitrogen xem xét trạng thái, tính chất và phản ứng đặc trưng được sách chọn; phương trình và điều kiện cần được trích đúng.", "Lần theo một phản ứng của nitrogen trong sách, ghi chất đầu, sản phẩm và điều kiện."),
            (("ammonia", "ammonium"), "Một phân tử NH₃ nhận proton có thể tạo ion ammonium; điều gì thay đổi trong cấu tạo và tính chất?", "Ammonia và muối ammonium có tính chất cần phân biệt; công thức, phản ứng và điều kiện phải đối chiếu với sách.", "So sánh NH₃ và ion ammonium trong một phản ứng được nêu, chú ý điện tích và chất tham gia."),
            (("sulfuric acid", "sulfate"), "Một acid vừa có thể thể hiện tính acid, vừa có phản ứng đặc trưng khác; bằng chứng nào phân biệt chúng?", "Tính chất của sulfuric acid và muối sulfate phụ thuộc nồng độ, điều kiện và chất phản ứng như sách trình bày.", "Chọn một phương trình trong bài và khoanh điều kiện cần để phản ứng xảy ra."),
            (("phuong phap tach biet", "tinh che"), "Hỗn hợp có nhiều chất; chọn cách tách dựa trên khác biệt nào về tính chất?", "Các phương pháp tách và tinh chế khai thác sự khác nhau về tính chất vật lí hoặc hóa học của các thành phần.", "Ghép từng phương pháp trong sách với tính chất mà phương pháp đó tận dụng."),
            (("cong thuc phan tu",), "Từ thành phần phần trăm và khối lượng mol, làm sao thu hẹp những công thức có thể có?", "Công thức phân tử cho biết số nguyên tử mỗi nguyên tố trong phân tử; dữ kiện thực nghiệm giúp xác định công thức phù hợp.", "Ghi riêng dữ kiện thành phần và dữ kiện khối lượng mol trước khi lập công thức."),
            (("cau tao hoa hoc",), "Cùng công thức phân tử nhưng các nguyên tử có thể nối khác nhau; tính chất có vì thế đổi không?", "Cấu tạo hóa học mô tả trật tự liên kết giữa các nguyên tử; sự khác nhau cấu tạo có thể liên quan đến đồng phân và tính chất.", "Đối chiếu hai công thức cấu tạo trong sách, đánh dấu điểm khác nhau trước khi kết luận."),
            (("alkane",), "Một hydrocarbon no có những liên kết nào, và điều đó dự đoán phản ứng đặc trưng ra sao?", "Alkane thuộc nhóm hydrocarbon no mạch hở; cấu tạo và phản ứng cần được mô tả theo ví dụ, điều kiện của sách.", "Nhìn một công thức alkane, đếm số nguyên tử carbon rồi thử dự đoán dạng phản ứng được học."),
            (("hydrocarbon khong no",), "Một liên kết bội tạo thêm khả năng phản ứng nào so với hydrocarbon no?", "Hydrocarbon không no có liên kết bội; cấu tạo này là dấu hiệu quan trọng để nhận biết phản ứng cộng trong phạm vi bài.", "So sánh hai công thức có và không có liên kết bội rồi dự đoán chất nào làm mất màu thuốc thử được sách nêu."),
            (("arene",), "Vòng thơm có cấu trúc riêng; vì sao không nên suy tính chất của nó như một alkene thông thường?", "Arene là hydrocarbon thơm với hệ liên kết đặc trưng; cần dùng đúng mô hình và phản ứng mà sách giới thiệu.", "Đọc sơ đồ vòng trong sách và chỉ ra một điểm khác với liên kết đôi trong mạch hở."),
            (("alcohol",), "Nhóm –OH gắn vào phân tử carbon tạo nên dấu hiệu gì để nhận ra alcohol?", "Alcohol được nhận diện qua nhóm chức và cấu tạo; vị trí nhóm chức liên quan đến cách gọi tên, tính chất theo chương trình.", "Tìm nhóm chức trong một công thức sách đưa ra rồi giải thích vì sao chất được xếp vào alcohol."),
            (("phenol",), "Cùng có nhóm –OH, phenol và alcohol khác nhau ở môi trường cấu tạo nào quanh nhóm chức?", "Phenol có nhóm hydroxyl gắn trực tiếp với vòng thơm; điểm cấu tạo này giúp phân biệt với alcohol.", "So sánh vị trí nhóm –OH ở hai công thức, sau đó dự đoán vì sao tính chất có thể khác."),
            (("carbonyl",), "Nhóm C=O nằm trong phân tử; vị trí gắn với carbon khác nhau giúp phân biệt aldehyde và ketone ra sao?", "Hợp chất carbonyl cần được nhận diện theo cấu tạo nhóm chức và loại nguyên tử liên kết với carbonyl carbon.", "Dựa vào công thức cấu tạo trong sách, xác định chất thuộc loại nào và nêu dấu hiệu."),
            (("carboxylic acid",), "Nhóm carboxyl có thể giải thích tính acid và phản ứng của hợp chất hữu cơ thế nào?", "Carboxylic acid được nhận biết qua nhóm –COOH; tính chất và phản ứng cần đi kèm điều kiện cùng phương trình chuẩn.", "Khoanh nhóm –COOH trong ví dụ rồi nối cấu tạo với một phản ứng sách trình bày."),
            (("ester",), "Một phản ứng tạo ester có thể nối acid và alcohol thành phân tử mới; dấu hiệu cấu tạo nào cho thấy điều đó?", "Ester chứa nhóm chức đặc trưng; bài học liên hệ cấu tạo, phản ứng điều chế và tính chất được nêu trong sách.", "Tìm nhóm chức ester trong công thức mẫu và phân biệt phần gốc acid với phần gốc alcohol."),
            (("glucose", "fructose"), "Hai monosaccharide quen thuộc có cùng công thức phân tử nhưng khác nhau thế nào trong biểu diễn và phản ứng?", "Glucose và fructose là các carbohydrate cần phân biệt qua cấu tạo, tính chất và thí nghiệm nhận biết trong bài.", "Đặt hai công thức cạnh nhau, khoanh điểm giống và điểm khác trước khi dự đoán phản ứng."),
            (("tinh bot", "cellulose"), "Cùng tạo từ nhiều mắt xích đường, tinh bột và cellulose có cấu trúc hay vai trò giống nhau hoàn toàn không?", "Tinh bột và cellulose là polysaccharide có cấu trúc và tính chất riêng; cần bám sơ đồ và phản ứng nêu trong sách.", "So sánh hai đại phân tử theo mắt xích hoặc liên kết được minh họa trong bài."),
            (("amino acid", "peptide"), "Một amino acid vừa có nhóm acid vừa có nhóm amino; đặc điểm ấy mở ra kiểu liên kết nào?", "Amino acid và peptide được mô tả qua nhóm chức và liên kết peptide; cấu tạo giúp lần theo phản ứng tạo chuỗi.", "Tìm nhóm amino, carboxyl và liên kết peptide trong sơ đồ bài học."),
            (("protein", "enzyme"), "Một chuỗi amino acid gấp cuộn thành protein; hình dạng ấy liên quan gì đến vai trò của enzyme?", "Protein có cấu trúc và tính chất đa dạng; enzyme là chất xúc tác sinh học với vai trò phụ thuộc cấu trúc.", "Dựa vào ví dụ sách, nối một đặc điểm cấu trúc với vai trò hoặc tính chất được nêu."),
            (("dien phan",), "Khi dòng điện đi qua chất điện li, phản ứng xảy ra ở hai điện cực theo dấu hiệu nào?", "Điện phân dùng dòng điện để thúc đẩy biến đổi hóa học; sản phẩm ở điện cực phụ thuộc chất điện li và điều kiện.", "Theo sơ đồ điện phân trong sách, lần theo chiều electron và xác định từng điện cực."),
            (("an mon",), "Một miếng kim loại để lâu ngoài môi trường bị biến đổi; nước, oxygen hay tiếp xúc kim loại khác đóng vai trò gì?", "Ăn mòn kim loại là sự phá hủy kim loại do tác động môi trường; cơ chế và cách hạn chế cần theo đúng trường hợp.", "Chọn một cách chống ăn mòn trong sách và giải thích yếu tố môi trường nào được ngăn lại."),
            (("hop kim",), "Vì sao pha thêm một nguyên tố có thể làm kim loại phù hợp hơn cho một công dụng?", "Hợp kim là vật liệu kim loại gồm nhiều nguyên tố; thành phần và cấu trúc liên quan đến tính chất sử dụng.", "Nối một tính chất của hợp kim được nêu trong sách với ứng dụng tương ứng."),
        ],
    }
    for keys, lead, core, transfer in specific[subject]:
        if any(fold(key) in folded for key in keys):
            return lead, core, transfer
    for keys, lead, core, transfer in TOPICS[subject]:
        if any(fold(key) in folded for key in keys):
            return lead, core, transfer
    if "on tap" in folded or "bai tap" in folded:
        return (
            f"Thử nối các ý trong {title}: nếu bỏ một mắt xích, em sẽ vướng ở đâu?",
            "Bài học giúp em gom các ý đã học thành một mạch lập luận; hãy tự giải thích vì sao mỗi bước cần thiết trước khi làm bài tập.",
            "Chọn một bài tập trong phần ôn tập, nêu dữ kiện, điều cần tìm và lý do chọn cách làm.",
        )
    fallback = {
        "toan": (f"Trước khi áp dụng quy tắc của {title}, em hãy thử dự đoán kết quả từ một trường hợp nhỏ.", "Ta đi từ điều kiện của bài đến biểu diễn hoặc quan hệ toán học, rồi kiểm tra kết luận bằng một trường hợp cụ thể.", "Đổi một dữ kiện trong ví dụ và tự dự đoán kết quả mới trước khi tính."),
        "ly": (f"Trong {title}, đại lượng nào em nghĩ sẽ thay đổi trước khi hiện tượng đổi? Hãy đưa ra dự đoán.", "Ta lần từ hiện tượng đến mô hình; xác định đại lượng, đơn vị và điều kiện rồi mới dùng quan hệ vật lí.", "Thay đổi một điều kiện trong ví dụ và giải thích đại lượng nào sẽ đổi."),
        "hoa": (f"Khi gặp {title}, em sẽ tìm dấu hiệu nào để giải thích điều đang xảy ra ở cấp hạt?", "Ta nối điều quan sát được với cấu tạo hạt và cách biểu diễn hóa học; công thức và điều kiện cần bám theo sách.", "Chọn một chất hoặc hiện tượng trong bài, mô tả điều quan sát được rồi nối với biểu diễn trong sách."),
    }
    return fallback[subject]


def make_lesson(book_id: str, book: dict, chapter_no: int, chapter_title: str, lesson: tuple,
                chunks_by_page: dict[int, list[dict]], max_content_pdf_page: int,
                next_printed_page: int | None, expected_end_pdf_page: int) -> dict:
    number, title, printed_page = lesson
    pdf_page = printed_page + book["offset"]
    subject = book["subject"]
    lead, core, transfer = topic_for(subject, title)
    lead = f"Trong {book['bookTitle']}, ở bài “{title}”, {lead[0].lower() + lead[1:]}"
    range_end_pdf_page = min(
        max_content_pdf_page,
        expected_end_pdf_page,
        (next_printed_page - 1 + book["offset"]) if next_printed_page is not None else expected_end_pdf_page,
    )
    source_chunks = [
        chunk
        for page in range(pdf_page, range_end_pdf_page + 1)
        for chunk in chunks_by_page.get(page, [])
    ]
    max_printed_page = max_content_pdf_page - book["offset"]
    if pdf_page > max_content_pdf_page:
        availability = "missing"
        status = "source_missing"
        lead = f"Trong {book['bookTitle']}, bài {title} có trong mục lục nhưng không có trang trong PDF hiện được cung cấp. Em thử dự đoán bài này sẽ giúp giải đáp câu hỏi nào?"
        core = "Chưa thể biên soạn phần giải thích bám sách vì PDF đã bị cắt trước trang mở đầu của bài. Cần bổ sung bản PDF đầy đủ rồi mới đối chiếu nội dung."
        transfer = "Sau khi có đủ trang sách, hãy tìm một định nghĩa, ví dụ hoặc hình minh họa làm căn cứ cho ý chính của bài."
    elif printed_page <= max_printed_page and next_printed_page is not None and next_printed_page > max_printed_page:
        availability = "partial"
        status = "source_partial"
    else:
        availability = "available"
        status = "draft_needs_scan_review"
    if availability == "missing":
        steps = [
            {"title": "Dự đoán", "text": lead},
            {"title": "Chờ nguồn sách", "text": "Các trang của bài chưa có trong PDF hiện được cung cấp. Không nên suy diễn nội dung sách từ mục lục; khi có bản đầy đủ, ta sẽ lần theo định nghĩa, ví dụ và hình minh họa ở đúng trang."},
            {"title": "Mở lại bài", "text": transfer},
        ]
    elif availability == "partial":
        steps = [
            {"title": "Dự đoán", "text": lead},
            {"title": "Tìm dấu vết trong phần còn lại", "text": f"Đọc trích đoạn OCR ở PDF trang {pdf_page} và đối chiếu ảnh scan. Bản PDF dừng trước khi bài kế tiếp bắt đầu, nên phần hiện có chưa bao quát trọn bài {title}."},
            {"title": "Tự kiểm tra", "text": transfer},
        ]
    else:
        steps = [
            {"title": "Dự đoán", "text": lead},
            {"title": "Tìm dấu vết trong sách", "text": f"Mở PDF trang {pdf_page}, khoanh dữ kiện, hình vẽ hoặc định nghĩa mà sách dùng để mở bài {title.lower()}. Hãy giải thích vì sao chúng liên quan đến câu hỏi."},
            {"title": "Tự kiểm tra", "text": transfer},
        ]
    return {
        "id": f"{book_id}-bai-{number:02d}",
        "bookId": book_id,
        "bookTitle": book["bookTitle"],
        "subject": subject,
        "grade": book["grade"],
        "volume": book["volume"],
        "chapterId": f"{book_id}-chuong-{chapter_no:02d}",
        "chapterTitle": chapter_title,
        "lessonNumber": number,
        "lessonTitle": title,
        "printedPageCandidate": printed_page,
        "pdfPageStart": pdf_page,
        "duration": "8 phút",
        "status": status,
        "sourceAvailability": availability,
        "sourceNotice": (
            "Không có trang bài học trong PDF hiện tại; cần bổ sung bản đầy đủ."
            if availability == "missing" else
            "PDF bị cắt trong phạm vi bài này; trích đoạn hiện có chưa đủ để đại diện toàn bài."
            if availability == "partial" else
            "Có trang OCR được gắn với bài; văn bản và ánh xạ trang vẫn cần đối chiếu ảnh scan."
        ),
        "fixedGuide": True,
        "sourceChunkIds": [chunk["chunkId"] for chunk in source_chunks],
        "lead": lead,
        "coreIdea": core,
        "steps": steps,
        "interactive": {"type": "guided-prompt", "prompt": transfer},
        "misconceptions": [
            "Đọc kết luận trước khi kiểm tra điều kiện và dữ kiện của bài.",
            "Nhớ tên quy tắc nhưng chưa giải thích được vì sao bước suy luận hợp lệ.",
        ] if subject == "toan" else (
            ["Nhầm điều quan sát được với mô hình dùng để giải thích hiện tượng.", "Quên đơn vị hoặc điều kiện khi so sánh đại lượng."] if subject == "ly" else
            ["Nhầm hiện tượng quan sát được với cách mô tả ở cấp hạt.", "Tự sửa công thức hoặc điều kiện phản ứng khi OCR chưa được đối chiếu."]
        ),
        "sourceReviewStatus": "source_missing" if availability == "missing" else (
            "source_partial_needs_complete_pdf" if availability == "partial" else "ocr_and_page_mapping_need_scan_review"
        ),
    }


def main() -> None:
    all_chunks = [json.loads(line) for line in CHUNKS_PATH.read_text(encoding="utf-8").splitlines() if line.strip()]
    by_book: dict[str, list[dict]] = {}
    for chunk in all_chunks:
        by_book.setdefault(chunk["bookId"], []).append(chunk)
    curriculum = {"version": 2, "source": "TOC transcribed from local scans; source coverage checked against supplied PDF page counts", "books": []}
    coverage_report = {"version": 1, "source": "300 DPI PSM 3 OCR; one final back-cover page excluded from lesson coverage", "books": []}
    lessons = []
    source_ids: set[str] = set()

    for book_id, book in BOOKS.items():
        chunks_by_page: dict[int, list[dict]] = {}
        for chunk in by_book.get(book_id, []):
            chunks_by_page.setdefault(chunk["pdfPage"], []).append(chunk)
        pdf_page_count = max((chunk["pdfPage"] for chunk in by_book.get(book_id, [])), default=0)
        max_content_pdf_page = max(0, pdf_page_count - 1)
        max_printed_page = max_content_pdf_page - book["offset"]
        expected_end_pdf_page = EXPECTED_PRINTED_END[book_id] + book["offset"]
        flattened_lessons = [lesson for _, _, lessons_in_chapter in book["chapters"] for lesson in lessons_in_chapter]
        book_lessons = []
        for chapter_no, chapter_title, chapter_lessons in book["chapters"]:
            for lesson_tuple in chapter_lessons:
                later_pages = [row[2] for row in flattened_lessons if row[2] > lesson_tuple[2]]
                next_printed_page = min(later_pages) if later_pages else None
                lesson = make_lesson(book_id, book, chapter_no, chapter_title, lesson_tuple,
                                     chunks_by_page, max_content_pdf_page, next_printed_page,
                                     expected_end_pdf_page)
                lessons.append(lesson)
                book_lessons.append({
                    "lessonId": lesson["id"],
                    "lessonNumber": lesson["lessonNumber"],
                    "lessonTitle": lesson["lessonTitle"],
                    "chapterId": lesson["chapterId"],
                    "chapterTitle": lesson["chapterTitle"],
                    "printedPageCandidate": lesson["printedPageCandidate"],
                    "pdfPageStart": lesson["pdfPageStart"],
                    "sourceChunkIds": lesson["sourceChunkIds"],
                    "sourceAvailability": lesson["sourceAvailability"],
                    "status": lesson["status"],
                })
                source_ids.update(lesson["sourceChunkIds"])

        book_chunks = by_book.get(book_id, [])
        for chunk in book_chunks:
            chunk_page = chunk["pdfPage"]
            match = None
            for chapter_no, chapter_title, chapter_lessons in book["chapters"]:
                for number, title, printed_page in chapter_lessons:
                    start_page = printed_page + book["offset"]
                    if start_page <= chunk_page and (match is None or start_page > match[0]):
                        match = (start_page, chapter_no, chapter_title, number, title)
            chunk["chapterId"] = None
            chunk["chapterTitle"] = None
            chunk["lessonId"] = None
            chunk["lessonTitle"] = None
            chunk["structureStatus"] = "unmapped_front_matter_or_needs_review"
            if match and chunk_page <= min(max_content_pdf_page, expected_end_pdf_page):
                _, chapter_no, chapter_title, number, title = match
                chunk["chapterId"] = f"{book_id}-chuong-{chapter_no:02d}"
                chunk["chapterTitle"] = chapter_title
                chunk["lessonId"] = f"{book_id}-bai-{number:02d}"
                chunk["lessonTitle"] = title
                chunk["structureStatus"] = "toc_page_range_candidate_needs_review"
            elif chunk_page > max_content_pdf_page:
                chunk["structureStatus"] = "back_cover_or_back_matter_not_mapped_to_lesson"

        book_row = {
            "bookId": book_id,
            "bookTitle": book["bookTitle"],
            "subject": book["subject"],
            "grade": book["grade"],
            "volume": book["volume"],
            "printedToPdfPageOffsetCandidate": book["offset"],
            "pdfPageCount": pdf_page_count,
            "maxContentPdfPage": max_content_pdf_page,
            "expectedPrintedEnd": EXPECTED_PRINTED_END[book_id],
            "availablePrintedEnd": max_printed_page,
            "coverageStatus": "complete_scan_range" if max_printed_page >= EXPECTED_PRINTED_END[book_id] else "pdf_truncated_before_book_end",
            "chapters": [
                {"chapterId": f"{book_id}-chuong-{chapter_no:02d}", "chapterTitle": title, "lessons": [
                    {"lessonNumber": n, "lessonTitle": lesson_title, "printedPageCandidate": page, "pdfPageStart": page + book["offset"]}
                    for n, lesson_title, page in chapter_lessons
                ]}
                for chapter_no, title, chapter_lessons in book["chapters"]
            ],
            "lessonCount": len(book_lessons),
            "sourceMissingLessonCount": sum(item["status"] == "source_missing" for item in book_lessons),
            "sourcePartialLessonCount": sum(item["status"] == "source_partial" for item in book_lessons),
            "status": "toc_candidate_page_ranges_need_scan_review",
        }
        curriculum["books"].append(book_row)
        coverage_report["books"].append({
            "bookId": book_id,
            "bookTitle": book["bookTitle"],
            "pdfPageCount": pdf_page_count,
            "backCoverPdfPage": pdf_page_count,
            "maxContentPdfPage": max_content_pdf_page,
            "printedToPdfOffsetCandidate": book["offset"],
            "expectedLastPrintedPage": EXPECTED_PRINTED_END[book_id],
            "availableLastPrintedPageEstimate": max_printed_page,
            "missingPrintedPagesEstimate": max(0, EXPECTED_PRINTED_END[book_id] - max_printed_page),
            "coverageStatus": book_row["coverageStatus"],
            "lessonCount": len(book_lessons),
            "lessonsWithSourceMissing": book_row["sourceMissingLessonCount"],
            "lessonsWithPartialSource": book_row["sourcePartialLessonCount"],
            "linkedOcrChunkReferences": sum(len(item["sourceChunkIds"]) for item in book_lessons),
            "sourceMissingLessonIds": [item["lessonId"] for item in book_lessons if item["status"] == "source_missing"],
            "sourcePartialLessonIds": [item["lessonId"] for item in book_lessons if item["status"] == "source_partial"],
        })

        # Apply the curated lesson/chapter labels to the full local draft corpus.
        book_path = ROOT / "corpus" / "books" / f"{book_id}.json"
        if book_path.exists():
            existing = json.loads(book_path.read_text(encoding="utf-8"))
            existing["chunks"] = book_chunks
            existing["curriculumStatus"] = book_row["status"]
            book_path.write_text(json.dumps(existing, ensure_ascii=False, indent=2), encoding="utf-8")

    # Keep all full-text OCR chunks private under data/. The static app receives
    # only the lesson-linked page excerpts needed for the fixed guides.
    CHUNKS_PATH.write_text("\n".join(json.dumps(row, ensure_ascii=False) for row in all_chunks) + "\n", encoding="utf-8")
    CURRICULUM_PATH.write_text(json.dumps(curriculum, ensure_ascii=False, indent=2), encoding="utf-8")
    (ROOT / "corpus" / "source-coverage.json").write_text(json.dumps(coverage_report, ensure_ascii=False, indent=2), encoding="utf-8")
    PACKAGES_PATH.parent.mkdir(parents=True, exist_ok=True)
    PACKAGES_PATH.write_text(json.dumps({
        "version": 3,
        "notice": "Có lời dẫn cố định dạng bản biên tập cho từng bài. Nguồn OCR, mục lục và ánh xạ trang vẫn là bản nháp cần đối chiếu ảnh scan; các bài không có trang nguồn được đánh dấu riêng.",
        "lessons": lessons,
    }, ensure_ascii=False, indent=2), encoding="utf-8")

    by_id = {chunk["chunkId"]: chunk for chunk in all_chunks}
    public_chunks = []
    for chunk_id in sorted(source_ids):
        chunk = dict(by_id[chunk_id])
        chunk["ocrStatus"] = "needs_review"
        public_chunks.append(chunk)
    PUBLIC_CHUNKS_PATH.parent.mkdir(parents=True, exist_ok=True)
    PUBLIC_CHUNKS_PATH.write_text("\n".join(json.dumps(row, ensure_ascii=False) for row in public_chunks) + ("\n" if public_chunks else ""), encoding="utf-8")

    print(f"Built {len(lessons)} fixed guide drafts across {len(BOOKS)} books.")
    print(f"Mapped {len(all_chunks)} local chunks; published {len(public_chunks)} lesson-linked OCR excerpts, all needs_review.")
    print("No OCR chunk is marked verified; AI source citations stay gated until source review.")


if __name__ == "__main__":
    main()
